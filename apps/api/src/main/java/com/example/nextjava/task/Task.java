package com.example.nextjava.task;

import java.time.OffsetDateTime;

public record Task(
    long id, String title, String status, OffsetDateTime createdAt, OffsetDateTime updatedAt) {}
