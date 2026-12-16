package com.arabianshawarma.api.dto;

public record AdminLoginResponse(
        String token,
        String tokenType,
        long expiresInMs,
        String username,
        String role
) {}
