package com.ecommerce.closetculture.controller;

import org.springframework.web.bind.annotation.RestController;
import com.ecommerce.closetculture.service.TokenService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import com.ecommerce.closetculture.payload.auth.UserLoginDTO;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/auth")
@Tag(name = "Auth Controller", description = "Entry point for a account")
public class AuthController {

    @Autowired
    AuthenticationManager authManager;

    @Autowired
    private TokenService tokenService;
    
    @PostMapping("/token")
    public ResponseEntity<String> getToken(@RequestBody UserLoginDTO userCredential) {
        
        try{            
            Authentication loginData = new UsernamePasswordAuthenticationToken(userCredential.getUsername(), userCredential.getPassword());
            Authentication authenticated = authManager.authenticate(loginData);
                return ResponseEntity.ok(tokenService.generateToken(authenticated));
        }catch(Exception err){
            err.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Token cannot be generated :(, Check your login credential");
        }
    }

}
