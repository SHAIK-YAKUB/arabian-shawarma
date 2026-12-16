package com.arabianshawarma.api.repository;

import com.arabianshawarma.api.model.MenuItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItemEntity, Long> {

    Optional<MenuItemEntity> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<MenuItemEntity> findByAvailableTrueOrderByIdAsc();

    List<MenuItemEntity> findAllByOrderByIdAsc();
}
