package com.example.nextjava.auth;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.example.nextjava.user.UserMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationMapper authenticationMapper;
    private final TokenHashService tokenHashService;
    private final String internalAuthSecret;

    public AuthController(
            UserMapper userMapper,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationMapper authenticationMapper,
            TokenHashService tokenHashService,
            @Value("${app.auth.internal-secret}") String internalAuthSecret) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationMapper = authenticationMapper;
        this.tokenHashService = tokenHashService;
        this.internalAuthSecret = internalAuthSecret;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        var existingUser = userMapper.findByEmail(request.email());
        if (existingUser != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        userMapper.create(request.email(), passwordEncoder.encode(request.password()), request.name());
        var user = userMapper.findByEmail(request.email());
        return createAuthResponse(user.id(), user.email());
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest request) {
        var user = userMapper.findByEmail(request.email());
        if (user == null || !passwordEncoder.matches(request.password(), user.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return createAuthResponse(user.id(), user.email());
    }

    @PostMapping("/refresh")
    AuthResponse refresh(@Valid @RequestBody RefreshRequest request) {
        try {
            var claims = jwtService.parseClaims(request.refreshToken());
            if (!jwtService.isRefreshToken(claims)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
            }

            var userId = authenticationMapper.findUserIdByActiveRefreshToken(
                    tokenHashService.hash(request.refreshToken()));
            if (userId == null || userId != Long.parseLong(claims.getSubject())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
            }

            var user = userMapper.findById(userId);
            if (user == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
            }

            authenticationMapper.revokeByRefreshTokenHash(tokenHashService.hash(request.refreshToken()));
            return createAuthResponse(user.id(), user.email());
        } catch (RuntimeException exception) {
            if (exception instanceof ResponseStatusException responseStatusException) {
                throw responseStatusException;
            }
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }
    }

    @PostMapping("/social-login")
    String socialLogin(
            @RequestHeader(name = "X-Internal-Auth-Secret", required = false) String secret,
            @Valid @RequestBody SocialLoginRequest request) {
        return "Not implemented yet";
        // if (!internalAuthSecret.equals(secret)) {
        // throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid internal
        // auth secret");
        // }

        // var user = userMapper.findByEmail(request.email());
        // if (user == null) {
        // var name = request.name() == null || request.name().isBlank() ?
        // request.email() : request.name();
        // userMapper.create(
        // request.email(), passwordEncoder.encode(UUID.randomUUID().toString()), name);
        // user = userMapper.findByEmail(request.email());
        // }

        // return createAuthResponse(user.id(), user.email());
    }

    public record RegisterRequest(
            @Email String email, @NotBlank String password, @NotBlank String name) {
    }

    public record LoginRequest(@Email String email, @NotBlank String password) {
    }

    public record RefreshRequest(@JsonProperty("refresh_token") @NotBlank String refreshToken) {
    }

    public record SocialLoginRequest(@Email String email, String name) {
    }

    public record AuthResponse(
            @JsonProperty("access_token") String accessToken,
            @JsonProperty("refresh_token") String refreshToken,
            @JsonProperty("token_type") String tokenType,
            @JsonProperty("expires_in") long expiresIn) {
    }

    private AuthResponse createAuthResponse(long userId, String email) {
        var accessToken = jwtService.createAccessToken(userId, email);
        var refreshToken = jwtService.createRefreshToken(userId, email);

        authenticationMapper.create(
                userId,
                tokenHashService.hash(accessToken.token()),
                tokenHashService.hash(refreshToken.token()),
                accessToken.expiresAt(),
                refreshToken.expiresAt());

        return new AuthResponse(accessToken.token(), refreshToken.token(), "Bearer", 3600);
    }
}
