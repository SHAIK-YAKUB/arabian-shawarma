package com.arabianshawarma.api.dto;

import java.math.BigDecimal;

public record MenuItemResponse(
        Long id,
        String slug,
        String itemName,
        String category,
        String categoryLabel,
        String description,
        BigDecimal price,
        String imagePath,
        boolean available
) {}
