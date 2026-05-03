package projetpfe.ont.Controller;

import projetpfe.ont.Service.TechnicienService;
import projetpfe.ont.dto.TechnicienLoginRequest;
import projetpfe.ont.dto.TechnicienLoginResponse;
import projetpfe.ont.dto.TechnicienRequestDTO;
import projetpfe.ont.dto.TechnicienResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/technicien")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class TechnicienController {

    private final TechnicienService technicienService;

    // ========== AUTHENTIFICATION ==========

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody TechnicienLoginRequest request) {
        try {
            var technicien = technicienService.authenticate(request.getEmail(), request.getPassword());
            TechnicienLoginResponse response = new TechnicienLoginResponse();
            response.setSuccess(true);
            response.setMessage("Connexion réussie");
            response.setId(technicien.getId());
            response.setEmail(technicien.getEmail());
            response.setNom(technicien.getNom());
            response.setRole("TECHNICIEN");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(401).body(error);
        }
    }

    // ========== GESTION DES TECHNICIENS (ADMIN) ==========

    @GetMapping
    public ResponseEntity<List<TechnicienResponseDTO>> getAllTechniciens() {
        return ResponseEntity.ok(technicienService.getAllTechniciens());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TechnicienResponseDTO> getTechnicienById(@PathVariable Long id) {
        return ResponseEntity.ok(technicienService.getTechnicienById(id));
    }

    @PostMapping
    public ResponseEntity<?> createTechnicien(@RequestBody TechnicienRequestDTO request) {
        try {
            TechnicienResponseDTO technicien = technicienService.createTechnicien(request);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Technicien créé avec succès");
            response.put("technicien", technicien);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTechnicien(@PathVariable Long id, @RequestBody TechnicienRequestDTO request) {
        try {
            TechnicienResponseDTO technicien = technicienService.updateTechnicien(id, request);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Technicien modifié avec succès");
            response.put("technicien", technicien);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTechnicien(@PathVariable Long id) {
        try {
            technicienService.deleteTechnicien(id);
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Technicien supprimé avec succès");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> toggleTechnicienStatus(@PathVariable Long id, @RequestParam boolean enabled) {
        try {
            technicienService.toggleTechnicienStatus(id, enabled);
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", enabled ? "Technicien activé" : "Technicien désactivé");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}