package com.arabianshawarma.api.service;

import com.arabianshawarma.api.repository.OrderRepository;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Component
public class OrderReferenceGenerator {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyMMdd");
    private final SecureRandom random = new SecureRandom();
    private final OrderRepository orderRepository;

    public OrderReferenceGenerator(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public String generateUniqueReference() {
        String datePart = LocalDate.now().format(DATE_FORMAT);
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder suffix = new StringBuilder(4);
            for (int i = 0; i < 4; i++) {
                suffix.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
            }
            String candidate = "AS-" + datePart + "-" + suffix;
            if (!orderRepository.existsByOrderReference(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate a unique order reference.");
    }
}
