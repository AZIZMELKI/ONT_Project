package projetpfe.ont.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private boolean success;
    private String token;
    private String message;
    private String role;
    private String username;
    private String email;
    private Long userId;
}