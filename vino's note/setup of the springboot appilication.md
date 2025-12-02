### **setup of the springboot appilication:**



**step 1 --> use spring initializer to download the zip format file with the required dependency**



### **Setup of db:**



**step 1 --> write a configuration for the db connection in the appilication.properties**



### **Setup security:**



**step 1 --> enable web security with the use of annotation @EnableWebSecurity**

**step 2 --> and write the security in the SecurityFilterChain using httpSecurity**



### **To setup swagger:**



**add the dependency**

**<dependency>**

**<groupId>org.springdoc</groupId>**

**<artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>**

**</dependency>**



### **To Setup the token:**



**step 1 --> generate keyPair(RSA)**

**step 2 --> generate rsakey from the keypair**

**step 3 --> create the encoder and decoder**

			**decoder: use nimbusdecoder with publickey**

			 **encode: use nimbusencoder with rsakey**

**step 4 --> tokenservice: getTokenValue using encoder with scope and claims**



### **To setup the login authentication:**



**step 1 -->** 







 

