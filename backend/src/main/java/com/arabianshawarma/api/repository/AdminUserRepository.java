package com.arabianshawarma.api.repository;

import com.arabianshawarma.api.model.AdminUserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUserEntity, Long> {

    Optional<AdminUserEntity> findByUsernameIgnoreCase(String username);
}
