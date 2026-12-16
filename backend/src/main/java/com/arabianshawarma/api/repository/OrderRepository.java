package com.arabianshawarma.api.repository;

import com.arabianshawarma.api.model.OrderEntity;
import com.arabianshawarma.api.model.OrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {

    @EntityGraph(attributePaths = {"items", "payment"})
    Optional<OrderEntity> findByOrderReferenceIgnoreCase(String orderReference);

    @EntityGraph(attributePaths = {"items", "payment"})
    Optional<OrderEntity> findWithDetailsById(Long id);

    boolean existsByOrderReference(String orderReference);

    @EntityGraph(attributePaths = {"items", "payment"})
    List<OrderEntity> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"items", "payment"})
    List<OrderEntity> findByOrderStatusOrderByCreatedAtDesc(OrderStatus orderStatus);
}
