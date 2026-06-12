package com.example.bousobonavera.controller;import org.springframework.http.*;import org.springframework.web.bind.annotation.*;import java.util.*;
@RestControllerAdvice public class ErrorController{@ExceptionHandler(Exception.class) public ResponseEntity<?> err(Exception e){return ResponseEntity.status(401).body(Map.of("message",e.getMessage()==null?"Error":e.getMessage()));}}
