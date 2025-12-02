package com.ecommerce.closetculture.config;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.servers.Server;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "ClosetCulture",
        description = "e-commerce website api",
        version = "1.0.0",
        contact = @Contact(
            name = "Vino R",
            email = "21ai053ds@gmail.com",
            url = "#"
        )
    ),
    servers = @Server(
        url="http://localhost:8080",
        description = "Local server"
    )
)
public class SwaggerConfig {
    
}
