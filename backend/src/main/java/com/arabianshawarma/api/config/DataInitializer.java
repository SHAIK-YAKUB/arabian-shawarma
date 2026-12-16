package com.arabianshawarma.api.config;

import com.arabianshawarma.api.model.AdminUserEntity;
import com.arabianshawarma.api.model.MenuItemEntity;
import com.arabianshawarma.api.repository.AdminUserRepository;
import com.arabianshawarma.api.repository.MenuItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds the 16 confirmed poster menu items idempotently (by slug) and provisions
 * the initial owner admin account only when env vars are supplied and no admin exists.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final MenuItemRepository menuItemRepository;
    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.owner.init-username:}")
    private String initOwnerUsername;

    @Value("${app.owner.init-password:}")
    private String initOwnerPassword;

    public DataInitializer(
            MenuItemRepository menuItemRepository,
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.menuItemRepository = menuItemRepository;
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedConfirmedMenu();
        provisionInitialOwnerIfConfigured();
    }

    private void seedConfirmedMenu() {
        List<SeedMenuRecord> confirmedMenu = List.of(
                new SeedMenuRecord("sp-shawarma", "Sp Shawarma", "shawarma", "SHAWARMA",
                        "Signature special chicken shawarma layered generously with roasted rotisserie chicken and creamy garlic toum.",
                        new BigDecimal("120.00"), "/images/special-shawarma.jpg"),
                new SeedMenuRecord("kaju-shawarma", "Kaju Shawarma", "shawarma", "SHAWARMA",
                        "Rich roasted chicken shawarma elevated with golden roasted cashew nuts for crunch and warmth.",
                        new BigDecimal("130.00"), "/images/kaju-shawarma.jpg"),
                new SeedMenuRecord("plate-shawarma", "Plate Shawarma", "shawarma", "SHAWARMA",
                        "Deconstructed shawarma platter served open with generous carved chicken, flatbread, and garlic dip.",
                        new BigDecimal("150.00"), "/images/plate-shawarma.jpg"),
                new SeedMenuRecord("french-fries-shawarma", "French Fries Shawarma", "shawarma", "SHAWARMA",
                        "Savory chicken shawarma wrap stuffed with crisp golden french fries and creamy garlic sauce.",
                        new BigDecimal("150.00"), "/images/french-fries-shawarma.jpg"),
                new SeedMenuRecord("jumbo-shawarma", "Jumbo Shawarma", "shawarma", "SHAWARMA",
                        "Oversized hearty shawarma loaded with extra carved chicken, sauces, and crisp fillings.",
                        new BigDecimal("160.00"), "/images/shawarma-wrap.jpg"),
                new SeedMenuRecord("half-grill-chicken", "Half Grill Chicken", "chicken-grill", "CHICKEN GRILL",
                        "Half portion of smoky charcoal-grilled Arabian spiced chicken seared to juicy perfection.",
                        new BigDecimal("300.00"), "/images/arabian-grill.jpg"),
                new SeedMenuRecord("full-grill-chicken", "Full Grill Chicken", "chicken-grill", "CHICKEN GRILL",
                        "Whole charcoal-grilled spiced chicken with smoky Arabian marinade and charred citrus.",
                        new BigDecimal("560.00"), "/images/arabian-grill.jpg"),
                new SeedMenuRecord("rumali-roti", "Rumali Roti (1 Pc)", "bread", "BREAD",
                        "Paper-thin, soft hand-stretched flatbread folded warm to pair with grill and chicken.",
                        new BigDecimal("25.00"), "/images/rumali-roti.jpg"),
                new SeedMenuRecord("french-fries", "French Fries", "fries", "FRIES",
                        "Classic golden-fried crisp potato fries lightly seasoned with sea salt.",
                        new BigDecimal("80.00"), null),
                new SeedMenuRecord("peri-peri-fries", "Peri Peri Fries", "fries", "FRIES",
                        "Crisp golden fries tossed in zesty, aromatic peri peri chili spice blend.",
                        new BigDecimal("100.00"), null),
                new SeedMenuRecord("cheese-fries", "Cheese Fries", "fries", "FRIES",
                        "Crispy golden french fries drizzled richly with warm, velvety melted cheese sauce.",
                        new BigDecimal("120.00"), "/images/cheese-fries.jpg"),
                new SeedMenuRecord("chicken-stick-kabab", "Chicken Stick Kabab", "chicken", "CHICKEN",
                        "Skewered smoky marinated chicken stick kabab caramelized over hot charcoal embers.",
                        new BigDecimal("120.00"), "/images/chicken-kabab.jpg"),
                new SeedMenuRecord("chicken-lollipops", "Chicken Lollipops (5 Pcs)", "chicken", "CHICKEN",
                        "Five crisp, richly spiced chicken drumette lollipops glazed to perfection.",
                        new BigDecimal("200.00"), "/images/chicken-lollipops.jpg"),
                new SeedMenuRecord("chicken-joint", "Chicken Joint (1 Pc)", "chicken", "CHICKEN",
                        "Single succulent spiced chicken leg joint seared golden with rich seasoning.",
                        new BigDecimal("70.00"), "/images/chicken-joint.jpg"),
                new SeedMenuRecord("full-joint", "Full Joint", "chicken", "CHICKEN",
                        "Hearty full roasted chicken joint portion marinated in bold spices with crisp char.",
                        new BigDecimal("150.00"), "/images/chicken-joint.jpg"),
                new SeedMenuRecord("mutton-haleem", "Mutton Haleem (200 gm)", "special", "SPECIAL",
                        "Slow-cooked rich Mutton Haleem finished with aromatic spices, ghee, and crisp garnish.",
                        new BigDecimal("250.00"), null)
        );

        int inserted = 0;
        for (SeedMenuRecord item : confirmedMenu) {
            if (!menuItemRepository.existsBySlug(item.slug())) {
                MenuItemEntity entity = new MenuItemEntity();
                entity.setSlug(item.slug());
                entity.setItemName(item.itemName());
                entity.setCategory(item.category());
                entity.setCategoryLabel(item.categoryLabel());
                entity.setDescription(item.description());
                entity.setPrice(item.price());
                entity.setImagePath(item.imagePath());
                entity.setAvailable(true);
                menuItemRepository.save(entity);
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("Seeded {} confirmed menu items into menu_items table.", inserted);
        }
    }

    private void provisionInitialOwnerIfConfigured() {
        if (adminUserRepository.count() > 0) {
            return;
        }
        if (initOwnerUsername == null || initOwnerUsername.isBlank()
                || initOwnerPassword == null || initOwnerPassword.isBlank()) {
            log.warn("No admin user exists in admin_users and OWNER_INIT_USERNAME / OWNER_INIT_PASSWORD are not set. Admin login will remain unavailable until provisioned.");
            return;
        }
        AdminUserEntity owner = new AdminUserEntity();
        owner.setUsername(initOwnerUsername.trim());
        owner.setPasswordHash(passwordEncoder.encode(initOwnerPassword));
        owner.setRole("ROLE_ADMIN");
        owner.setEnabled(true);
        adminUserRepository.save(owner);
        log.info("Provisioned initial ROLE_ADMIN owner account '{}'.", owner.getUsername());
    }

    private record SeedMenuRecord(
            String slug,
            String itemName,
            String category,
            String categoryLabel,
            String description,
            BigDecimal price,
            String imagePath
    ) {}
}
