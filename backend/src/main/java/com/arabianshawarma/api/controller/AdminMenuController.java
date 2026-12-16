package com.arabianshawarma.api.controller;

import com.arabianshawarma.api.dto.MenuItemResponse;
import com.arabianshawarma.api.exception.ApiException;
import com.arabianshawarma.api.model.MenuItemEntity;
import com.arabianshawarma.api.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/menu")
public class AdminMenuController {

    private final MenuItemRepository menuItemRepository;

    public AdminMenuController(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @GetMapping
    public ResponseEntity<List<MenuItemResponse>> listAllMenuItems() {
        List<MenuItemResponse> items = menuItemRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(items);
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<MenuItemResponse> updateAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        Boolean available = body.get("available");
        if (available == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "'available' boolean field is required.");
        }
        MenuItemEntity item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MENU_ITEM_NOT_FOUND", "Menu item not found."));
        item.setAvailable(available);
        MenuItemEntity saved = menuItemRepository.save(item);
        return ResponseEntity.ok(toResponse(saved));
    }

    private MenuItemResponse toResponse(MenuItemEntity entity) {
        return new MenuItemResponse(
                entity.getId(),
                entity.getSlug(),
                entity.getItemName(),
                entity.getCategory(),
                entity.getCategoryLabel(),
                entity.getDescription(),
                entity.getPrice(),
                entity.getImagePath(),
                entity.isAvailable()
        );
    }
}
