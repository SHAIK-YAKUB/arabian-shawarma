package com.arabianshawarma.api.controller;

import com.arabianshawarma.api.dto.MenuItemResponse;
import com.arabianshawarma.api.exception.ApiException;
import com.arabianshawarma.api.model.MenuItemEntity;
import com.arabianshawarma.api.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/menu")
public class MenuController {

    private final MenuItemRepository menuItemRepository;

    public MenuController(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @GetMapping
    public ResponseEntity<List<MenuItemResponse>> listAvailableMenuItems() {
        List<MenuItemResponse> items = menuItemRepository.findByAvailableTrueOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(items);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<MenuItemResponse> getMenuItemBySlug(@PathVariable String slug) {
        MenuItemEntity entity = menuItemRepository.findBySlug(slug.trim())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "MENU_ITEM_NOT_FOUND",
                        "Menu item '" + slug + "' was not found."
                ));
        return ResponseEntity.ok(toResponse(entity));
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
