package com.example.bousobonavera.dto;
public class Requests{ public record RegisterRequest(String username,String email,String password,String role){} public record LoginRequest(String email,String password){} public record TransferRequest(String receptor,Double monto){} public record TopupRequest(String email,Double monto){} }
