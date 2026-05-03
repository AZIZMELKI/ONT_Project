// TechnicienLoginResponse.java
package projetpfe.ont.dto;

import lombok.Data;

@Data
public class TechnicienLoginResponse {
    private boolean success;
    private String message;
    private Long id;
    private String email;
    private String nom;
    private String role;
}