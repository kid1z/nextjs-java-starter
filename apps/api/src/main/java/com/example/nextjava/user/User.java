package com.example.nextjava.user;

import java.time.OffsetDateTime;

public record User(
    long id, String email, String passwordHash, String name, OffsetDateTime createdAt) {}
