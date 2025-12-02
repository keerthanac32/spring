package com.ecommerce.closetculture.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.closetculture.model.Account;
import com.ecommerce.closetculture.payload.account.AddAccountDTO;
import com.ecommerce.closetculture.payload.account.ChangePasswordDTO;
import com.ecommerce.closetculture.payload.account.ForgetPasswordDTO;
import com.ecommerce.closetculture.payload.account.UptAccountDTO;
import com.ecommerce.closetculture.payload.account.ViewAccountDTO;
import com.ecommerce.closetculture.service.AccountService;
import com.ecommerce.closetculture.service.EmailService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@Tag(name = "Account Controller", description = "Account related operations")
@RequestMapping("/account")
public class AccountController {

    @Autowired
    private AccountService accService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // ---------------register a account-----------------------------

    @PostMapping("/register")
    @Operation(summary = "register a account")
    public ResponseEntity<?> registerAccount(@Valid @RequestBody AddAccountDTO register) {

        List<Account> accounts = accService.findAll();

        for (Account acc : accounts) {
            if(acc.getName().equals(register.getName())){
                return ResponseEntity.badRequest().body("Account name already exist, please choose a unique name!");
            }
            if(acc.getEmail().equals(register.getEmail())){
                return ResponseEntity.badRequest().body("Your Account is already exist, please choose a different email!");
            }
        }

        try {
            Account account = new Account();
            account.setName(register.getName());
            account.setEmail(register.getEmail());
            account.setPassword(register.getPassword());
            accService.save(account);
            return ResponseEntity.ok("registered successfully :)");
        } catch (Exception err) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("failed to register! check all the fields :(");
        }

    }

    // ---------------viewing a account-----------------------------

    @GetMapping("/view")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view your account here")
    public ResponseEntity<?> viewAccount(Authentication authentication) {
        Optional<Account> optacc = accService.findByEmail(authentication.getName());

        if (!optacc.isPresent()) {
            return ResponseEntity.badRequest().body("No Such Account Exist!");
        }

        Account acc = optacc.get();
        ViewAccountDTO viewAcc = new ViewAccountDTO(acc.getAccId(), acc.getName(), acc.getEmail(), acc.getAuthority());
        return ResponseEntity.ok().body(viewAcc);
    }

    // ---------------update a account by user-----------------------------

    @PutMapping("/update")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "update your account here")
    public ResponseEntity<?> updateAccount(@Valid @RequestBody UptAccountDTO updateAcc,
            Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());

        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }

        Account acc = optAcc.get();
        List<Account> accounts = accService.findAll();

        for (Account account : accounts) {
            if(account.equals(acc)) continue;
            if(account.getName().equals(updateAcc.getName())){
                return ResponseEntity.badRequest().body("username already exist,try a differrent username");
            }
            if(account.getEmail().equals(updateAcc.getEmail())){
                return ResponseEntity.badRequest().body("Email already exist!");
            }
        }

        acc.setName(updateAcc.getName());
        acc.setEmail(updateAcc.getEmail());
        accService.save(acc);

        return ResponseEntity.ok("Updated Successfully :)");
    }

    // ---------------delete a account-----------------------------

    @DeleteMapping("/delete")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "delete your account here")
    public ResponseEntity<?> deleteAccount(Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());

        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }

        Account acc = optAcc.get();
        accService.delete(acc);

        return ResponseEntity.ok().body("Account deleted successfully :)");
    }

    // ---------------view all account (BY ADMIN)-----------------------------

    @GetMapping("/view-all")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view all accounts here ----> ONLY BY ADMIN")
    public ResponseEntity<?> viewAllAccount() {

        List<Account> list = accService.findAll();
        if (list.isEmpty()) {
            return ResponseEntity.badRequest().body("There is no accounts avilable :(");
        }

        List<ViewAccountDTO> accounts = new ArrayList<>();

        for (Account acc : list) {
            accounts.add(new ViewAccountDTO(acc.getAccId(), acc.getName(), acc.getEmail(), acc.getAuthority()));
        }

        return ResponseEntity.ok().body(accounts);
    }

    // ---------------view any account by id (BY ADMIN)-----------------------------

    @GetMapping("/view-by-id/{accId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view all accounts here ----> ONLY BY ADMIN")
    public ResponseEntity<?> viewAccById(@PathVariable Long accId) {

        Optional<Account> optAcc = accService.findById(accId);
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }

        Account acc = optAcc.get();
        ViewAccountDTO viewAcc = new ViewAccountDTO(acc.getAccId(), acc.getName(), acc.getEmail(), acc.getAuthority());
        return ResponseEntity.ok().body(viewAcc);
    }

    // ---------------view account by mailId-----------------------------
    @GetMapping("/view-by-sub/{mailId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view accounts by mailId here")
    public ResponseEntity<?> viewAccByMailId(@PathVariable String mailId){

        Optional<Account> optAcc = accService.findByEmail(mailId);
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }
        Account acc = optAcc.get();
        
        ViewAccountDTO viewAcc = new ViewAccountDTO(acc.getAccId(), acc.getName(), acc.getEmail(), acc.getAuthority());
        return ResponseEntity.ok().body(viewAcc);
    }

    // ---------------delete any account by id (BY ADMIN)-----------------------

    @DeleteMapping("/delete-by-id/{accId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view all accounts here ----> ONLY BY ADMIN")
    public ResponseEntity<?> deleteAccById(@PathVariable Long accId) {
        Optional<Account> optAcc = accService.findById(accId);

        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }

        Account acc = optAcc.get();
        accService.delete(acc);

        return ResponseEntity.ok().body("Account deleted successfully :)");
    }

    // ---------------change your account password-------------------------------

    @PutMapping("/change-password")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "change password for your account")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordDTO password,
            Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("Account does not exist :(");
        }
        Account acc = optAcc.get();

        if (!passwordEncoder.matches(password.getOldPassword(), acc.getPassword())) {
            return ResponseEntity.badRequest().body("OldPassword is incorrect!");
        }

        acc.setPassword(password.getNewPassword());

        accService.save(acc);

        return ResponseEntity.ok().body("Password Changed Successfully :)");

    }

    // ---------------forget account password-----------------------------------

    @PostMapping("/forget-password")
    @Operation(summary = "forget password")
    public ResponseEntity<?> forgetPassword(@Valid @RequestBody ForgetPasswordDTO password) {

        String tempPassword = RandomStringUtils.random(12, true, true);

        Optional<Account> optAcc = accService.findByEmail(password.getEmail());

        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("No such account Exist :(");
        }

        Account acc = optAcc.get();
        acc.setPassword(tempPassword);
        accService.save(acc);

        emailService.sendPasswordMail(password.getEmail(), "Closet Culture Password Verification", "Secret code:" + tempPassword + "\n\nThis code would be valid for less time, Make it fast");

        return ResponseEntity.ok().body("Check Your mail for password!");

    }

}
