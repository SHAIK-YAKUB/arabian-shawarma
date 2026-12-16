package com.arabianshawarma.api.repository;

import com.arabianshawarma.api.model.PaymentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<PaymentEntity, Long> {

    boolean existsByTransactionReferenceIgnoreCase(String transactionReference);

    Optional<PaymentEntity> findByOrderId(Long orderId);
}
