// TechnicienRequestDTO.java
package projetpfe.ont.dto;

import lombok.Data;

@Data
public class TechnicienRequestDTO {
    private String email;
    private String password;
    private String nom;
    private String departementCode;
}