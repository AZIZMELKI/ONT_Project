// UserAdminDTO.java
package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserAdminDTO {
    private Long id;
    private String fullname;
    private String username;
    private String email;
    private String telephone;
    private String organisation;
    private String adresse;
    private String role;
    private LocalDateTime createdAt;
    private boolean enabled;
}