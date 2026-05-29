package com.example.nextjava.auth;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CurrentUserController {
  @GetMapping("/current-user")
  CurrentUser currentUser(@AuthenticationPrincipal Jwt jwt) {
    return new CurrentUser(
        jwt.getSubject(), jwt.getClaimAsString("email"), jwt.getClaimAsString("name"));
  }

  public record CurrentUser(String id, String email, String name) {}
}
