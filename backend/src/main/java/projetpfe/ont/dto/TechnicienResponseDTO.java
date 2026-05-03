// TechnicienResponseDTO.java
package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TechnicienResponseDTO {
    private Long id;
    private String email;
    private String nom;
    private String departementCode;
    private boolean enabled;
    private LocalDateTime createdAt;
}