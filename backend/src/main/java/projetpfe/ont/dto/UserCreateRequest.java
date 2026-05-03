package projetpfe.ont.dto;

import lombok.Data;

@Data
public class UserCreateRequest {
    private String fullname;
    private String username;
    private String email;
    private String password;
    private String telephone;
    private String organisation;
    private String adresse;
    private String role;
}

