package com.example.bousobonavera.config;
import org.springframework.beans.factory.annotation.Value;import org.springframework.context.annotation.*;import org.springframework.web.servlet.config.annotation.*;import java.util.*;
@Configuration public class CorsConfig implements WebMvcConfigurer{@Value("${app.cors.allowed-origins}") String origins; public void addCorsMappings(CorsRegistry r){r.addMapping("/api/**").allowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).toArray(String[]::new)).allowedMethods("GET","POST","OPTIONS").allowedHeaders("Authorization","Content-Type");}}
