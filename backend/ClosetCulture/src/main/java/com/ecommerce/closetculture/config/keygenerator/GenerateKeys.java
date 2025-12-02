package com.ecommerce.closetculture.config.keygenerator;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;

import org.springframework.stereotype.Component;

import com.nimbusds.jose.jwk.RSAKey;


@Component
public class GenerateKeys {

    public final RSAKey rsaKey;

    public GenerateKeys() {
        this.rsaKey = rsaKeyGenerator();  // generate once
    }

    public RSAPublicKey rsaPublicKey;
    public RSAPrivateKey rsaPrivateKey;

    //this create the key pair
    public KeyPair generateKeyPair() {
        try {
            KeyPairGenerator keypair = KeyPairGenerator.getInstance("RSA");
            keypair.initialize(2048);
            return keypair.generateKeyPair();
        } catch (NoSuchAlgorithmException algoErr) {
            algoErr.printStackTrace();
            throw new RuntimeException("no RSA algorithm exist");
        }
    }

    //this creates the rsakey using the above key pair
    public RSAKey rsaKeyGenerator(){

        KeyPair keypair = generateKeyPair();
        rsaPublicKey = (RSAPublicKey)keypair.getPublic();
        rsaPrivateKey = (RSAPrivateKey)keypair.getPrivate();

        return new RSAKey.Builder(rsaPublicKey).privateKey(rsaPrivateKey).build();

    }
}
