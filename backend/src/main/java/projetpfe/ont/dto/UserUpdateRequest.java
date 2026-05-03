package projetpfe.ont.dto;

import lombok.Data;

@Data
public class UserUpdateRequest {
    private String fullname;
    private String username;
    private String email;
    private String password;
    private String telephone;
    private String organisation;
    private String adresse;
    private String role;
    private Boolean enabled;
}