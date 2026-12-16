package com.arabianshawarma.api.model;

public enum PaymentStatus {
    PENDING_COLLECTION,
    PAYMENT_VERIFICATION_PENDING,
    VERIFIED,
    COLLECTED,
    REJECTED
}
