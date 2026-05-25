package com.example.nextjava.auth;

import com.example.nextjava.user.UserMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final UserMapper userMapper;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(
    UserMapper userMapper, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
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
    return new AuthResponse(jwtService.createToken(user.id(), user.email()));
  }

  @PostMapping("/login")
  AuthResponse login(@Valid @RequestBody LoginRequest request) {
    var user = userMapper.findByEmail(request.email());
    if (user == null || !passwordEncoder.matches(request.password(), user.passwordHash())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    return new AuthResponse(jwtService.createToken(user.id(), user.email()));
  }

  public record RegisterRequest(
      @Email String email, @NotBlank String password, @NotBlank String name) {}

  public record LoginRequest(@Email String email, @NotBlank String password) {}

  public record AuthResponse(String token) {}
}
