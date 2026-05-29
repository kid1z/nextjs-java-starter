package com.example.nextjava.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.better-auth.jwt")
public record BetterAuthJwtProperties(String jwkSetUri, String issuer, String audience) {}
