package com.ecommerce.closetculture.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.Account;
import com.ecommerce.closetculture.repository.AccountRepository;

@Service
public class AccountService implements UserDetailsService {

    @Autowired
    private AccountRepository accRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // ---------------save a account-----------------------------

    public void save(Account acc) {

        if (acc.getAccId() == null
                || !(acc.getPassword().startsWith("$2a$")
                        || acc.getPassword().startsWith("$2b$")
                        || acc.getPassword().startsWith("$2y$"))) {

            acc.setPassword(passwordEncoder.encode(acc.getPassword()));

            if (acc.getName().contains("ADMIN_CC")) {
                acc.setAuthority("ADMIN");
            } else {
                acc.setAuthority("USER");
            }
        }

        accRepo.save(acc);
    }

    // ---------------find a account by email-----------------------------

    public Optional<Account> findByEmail(String email) {
        return accRepo.findByEmail(email);
    }

    // ---------------delete an account-----------------------------

    public void delete(Account acc) {
        accRepo.delete(acc);
    }

    // ---------------get all account-----------------------------

    public List<Account> findAll() {
        return accRepo.findAll();
    }

    // ---------------get all account-----------------------------

    public Optional<Account> findById(Long id) {
        return accRepo.findById(id);
    }

    // ----------------loadUserByUsername Method----------------------------

    @Override
    public UserDetails loadUserByUsername(String userDetails) {

        Optional<Account> optionalAcc;
        Account acc = null;

        if (userDetails.contains("@")) {
            optionalAcc = accRepo.findByEmail(userDetails);
        } else {
            optionalAcc = accRepo.findByName(userDetails);
        }

        if (!optionalAcc.isPresent()) {
            throw new UsernameNotFoundException("userDetails not found");
        }
        acc = optionalAcc.get();

        List<GrantedAuthority> grantedAuthorities = new ArrayList<>();
        grantedAuthorities.add(new SimpleGrantedAuthority(acc.getAuthority()));

        return new User(
                acc.getEmail(),
                acc.getPassword(),
                grantedAuthorities);
    }
}
