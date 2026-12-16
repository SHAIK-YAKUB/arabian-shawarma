package com.arabianshawarma.api.security;

import com.arabianshawarma.api.model.AdminUserEntity;
import com.arabianshawarma.api.repository.AdminUserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OwnerUserDetailsService implements UserDetailsService {

    private final AdminUserRepository adminUserRepository;

    public OwnerUserDetailsService(AdminUserRepository adminUserRepository) {
        this.adminUserRepository = adminUserRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        AdminUserEntity admin = adminUserRepository.findByUsernameIgnoreCase(username.trim())
                .orElseThrow(() -> new UsernameNotFoundException("Owner account not found"));

        return User.builder()
                .username(admin.getUsername())
                .password(admin.getPasswordHash())
                .disabled(!admin.isEnabled())
                .authorities(List.of(new SimpleGrantedAuthority(admin.getRole())))
                .build();
    }
}
