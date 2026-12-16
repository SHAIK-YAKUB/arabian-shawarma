package com.arabianshawarma.api;

import com.arabianshawarma.api.config.DataInitializer;
import com.arabianshawarma.api.repository.MenuItemRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
class ArabianShawarmaIntegrationTests {

    @Autowired
    private WebApplicationContext webApplicationContext;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUpMockMvc() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();
    }

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private DataInitializer dataInitializer;

    @Test
    void menuSeedingIsExactAndIdempotent() throws Exception {
        assertThat(menuItemRepository.count()).isEqualTo(16);
        dataInitializer.run();
        assertThat(menuItemRepository.count()).isEqualTo(16);

        mockMvc.perform(get("/api/v1/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(16))
                .andExpect(jsonPath("$[0].itemName").value("Sp Shawarma"))
                .andExpect(jsonPath("$[0].price").value(120.00));
    }

    @Test
    void guestOrderValidationRejectsInvalidPayloads() throws Exception {
        String invalidPayload = """
                {
                  "customerName": "",
                  "phone": "123",
                  "deliveryLocation": "",
                  "streetAddress": "",
                  "paymentMethod": "COD",
                  "items": []
                }
                """;

        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
    }

    @Test
    void codGuestOrderComputesServerTotalAndEnforcesPhoneLookup() throws Exception {
        String payload = """
                {
                  "customerName": "Guest Tester",
                  "phone": "9876543210",
                  "deliveryLocation": "Tolichowki",
                  "streetAddress": "Flat 201, Test Residency",
                  "paymentMethod": "COD",
                  "items": [
                    { "slug": "sp-shawarma", "quantity": 2 },
                    { "slug": "rumali-roti", "quantity": 4 }
                  ]
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subtotal").value(340.00))
                .andExpect(jsonPath("$.deliveryCharge").value(0.00))
                .andExpect(jsonPath("$.totalAmount").value(340.00))
                .andExpect(jsonPath("$.paymentMethod").value("COD"))
                .andExpect(jsonPath("$.paymentStatus").value("PENDING_COLLECTION"))
                .andExpect(jsonPath("$.orderStatus").value("NEW"))
                .andReturn();

        JsonNode created = objectMapper.readTree(result.getResponse().getContentAsString());
        String orderRef = created.get("orderReference").asText();

        // Wrong phone must be denied
        mockMvc.perform(get("/api/v1/orders/reference/" + orderRef)
                        .param("phone", "1111111111"))
                .andExpect(status().isForbidden());

        // Matching phone succeeds
        mockMvc.perform(get("/api/v1/orders/reference/" + orderRef)
                        .param("phone", "9876543210"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderReference").value(orderRef))
                .andExpect(jsonPath("$.maskedPhone").value("******3210"));
    }

    @Test
    void upiOrderRequiresUniqueUtrAndRemainsPendingUntilOwnerVerifies() throws Exception {
        String missingUtrPayload = """
                {
                  "customerName": "UPI Guest",
                  "phone": "9123456789",
                  "deliveryLocation": "Mehdipatnam",
                  "streetAddress": "House 12, Main Road",
                  "paymentMethod": "UPI_QR",
                  "items": [{ "slug": "mutton-haleem", "quantity": 1 }]
                }
                """;

        // 1. Missing UTR rejected
        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(missingUtrPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("UTR_REQUIRED"));

        // 1b. UTR shorter than 6 characters rejected
        String shortUtrPayload = """
                {
                  "customerName": "UPI Guest",
                  "phone": "9123456789",
                  "deliveryLocation": "Mehdipatnam",
                  "streetAddress": "House 12, Main Road",
                  "paymentMethod": "UPI_QR",
                  "transactionReference": "12345",
                  "items": [{ "slug": "mutton-haleem", "quantity": 1 }]
                }
                """;
        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(shortUtrPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("UTR_REQUIRED"));

        // 1c. UTR exceeding 100 characters rejected
        String overlongUtr = "U".repeat(101);
        String longUtrPayload = """
                {
                  "customerName": "UPI Guest",
                  "phone": "9123456789",
                  "deliveryLocation": "Mehdipatnam",
                  "streetAddress": "House 12, Main Road",
                  "paymentMethod": "UPI_QR",
                  "transactionReference": "%s",
                  "items": [{ "slug": "mutton-haleem", "quantity": 1 }]
                }
                """.formatted(overlongUtr);
        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(longUtrPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));

        // 3. Valid UPI order starts as PAYMENT_VERIFICATION_PENDING and orderStatus NEW
        String validUpiPayload = """
                {
                  "customerName": "UPI Guest",
                  "phone": "9123456789",
                  "deliveryLocation": "Mehdipatnam",
                  "streetAddress": "House 12, Main Road",
                  "paymentMethod": "UPI_QR",
                  "transactionReference": "UTR445566778899",
                  "items": [{ "slug": "mutton-haleem", "quantity": 1 }]
                }
                """;

        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validUpiPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.paymentStatus").value("PAYMENT_VERIFICATION_PENDING"))
                .andExpect(jsonPath("$.orderStatus").value("NEW"))
                .andExpect(jsonPath("$.totalAmount").value(250.00));

        // 2. Duplicate UTR (even differing in case) must be rejected with 409 Conflict
        String duplicateCasePayload = validUpiPayload.replace("UTR445566778899", "utr445566778899");
        mockMvc.perform(post("/api/v1/orders/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(duplicateCasePayload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("DUPLICATE_UTR"));

        // Unauthenticated admin access must fail with 401
        mockMvc.perform(get("/api/v1/admin/orders"))
                .andExpect(status().isUnauthorized());

        // Owner login issues JWT
        String loginBody = """
                {
                  "username": "test-owner",
                  "password": "test-owner-password-only"
                }
                """;
        MvcResult loginRes = mockMvc.perform(post("/api/v1/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ROLE_ADMIN"))
                .andReturn();

        String token = objectMapper.readTree(loginRes.getResponse().getContentAsString())
                .get("token").asText();

        MvcResult listRes = mockMvc.perform(get("/api/v1/admin/orders")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].paymentStatus").value("PAYMENT_VERIFICATION_PENDING"))
                .andExpect(jsonPath("$[0].transactionReference").value("UTR445566778899"))
                .andReturn();

        Long orderId = objectMapper.readTree(listRes.getResponse().getContentAsString())
                .get(0).get("id").asLong();

        // 5 & 6. Owner confirms UPI payment -> paymentStatus becomes VERIFIED while orderStatus stays NEW
        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/payment-status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"paymentStatus\":\"VERIFIED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentStatus").value("VERIFIED"))
                .andExpect(jsonPath("$.orderStatus").value("NEW"))
                .andExpect(jsonPath("$.verifiedAt").isNotEmpty());

        // Owner can reject payment -> paymentStatus becomes REJECTED, verifiedAt cleared, orderStatus stays NEW
        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/payment-status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"paymentStatus\":\"REJECTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentStatus").value("REJECTED"))
                .andExpect(jsonPath("$.orderStatus").value("NEW"))
                .andExpect(jsonPath("$.verifiedAt").doesNotExist());

        // Owner updates order status through valid transition
        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"orderStatus\":\"ACCEPTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderStatus").value("ACCEPTED"));
    }
}
