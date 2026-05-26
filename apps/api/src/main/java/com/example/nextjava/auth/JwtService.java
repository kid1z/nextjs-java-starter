package com.example.nextjava.auth;

import com.example.nextjava.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final JwtProperties properties;
  private final SecretKey key;

  public JwtService(JwtProperties properties) {
    this.properties = properties;
    this.key = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
  }

  public TokenDetails createAccessToken(long userId, String email) {
    var now = Instant.now();
    var expiresAt = now.plusSeconds(properties.accessTokenExpirationMinutes() * 60);

    var token = Jwts.builder()
        .issuer(properties.issuer())
        .subject(String.valueOf(userId))
        .id(UUID.randomUUID().toString())
        .claim("type", TokenType.ACCESS.value)
        .claim("email", email)
        .issuedAt(Date.from(now))
        .expiration(Date.from(expiresAt))
        .signWith(key)
        .compact();

    return new TokenDetails(token, expiresAt);
  }

  public TokenDetails createRefreshToken(long userId, String email) {
    var now = Instant.now();
    var expiresAt = now.plusSeconds(properties.refreshTokenExpirationDays() * 24 * 60 * 60);

    var token = Jwts.builder()
        .issuer(properties.issuer())
        .subject(String.valueOf(userId))
        .id(UUID.randomUUID().toString())
        .claim("type", TokenType.REFRESH.value)
        .claim("email", email)
        .issuedAt(Date.from(now))
        .expiration(Date.from(expiresAt))
        .signWith(key)
        .compact();

    return new TokenDetails(token, expiresAt);
  }

  public Claims parseClaims(String token) {
    return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
  }

  public boolean isAccessToken(Claims claims) {
    return TokenType.ACCESS.value.equals(claims.get("type", String.class));
  }

  public boolean isRefreshToken(Claims claims) {
    return TokenType.REFRESH.value.equals(claims.get("type", String.class));
  }

  public record TokenDetails(String token, Instant expiresAt) {}

  private enum TokenType {
    ACCESS("access"),
    REFRESH("refresh");

    private final String value;

    TokenType(String value) {
      this.value = value;
    }
  }
}
