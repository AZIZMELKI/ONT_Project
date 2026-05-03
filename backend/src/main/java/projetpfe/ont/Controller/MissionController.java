package projetpfe.ont.Controller;

import projetpfe.ont.Service.MissionService;
import projetpfe.ont.dto.MissionRequestDTO;
import projetpfe.ont.dto.MissionResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/missions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MissionController {

    private final MissionService missionService;

    // Toutes les missions (admin)
    @GetMapping
    public ResponseEntity<List<MissionResponseDTO>> getAll() {
        return ResponseEntity.ok(missionService.getAll());
    }

    // Missions d'un technicien
    @GetMapping("/technicien/{technicienId}")
    public ResponseEntity<List<MissionResponseDTO>> getForTechnicien(
            @PathVariable Long technicienId) {
        return ResponseEntity.ok(missionService.getMissionsForTechnicien(technicienId));
    }

    // Détail d'une mission
    @GetMapping("/{id}")
    public ResponseEntity<MissionResponseDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(missionService.getById(id));
    }

    // Créer une mission
    @PostMapping("/technicien/{technicienId}")
    public ResponseEntity<?> create(
            @PathVariable Long technicienId,
            @RequestBody MissionRequestDTO req) {
        try {
            return ResponseEntity.ok(missionService.createMission(technicienId, req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Mettre à jour une mission
    @PutMapping("/{id}/technicien/{technicienId}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @PathVariable Long technicienId,
            @RequestBody MissionRequestDTO req) {
        try {
            return ResponseEntity.ok(missionService.updateMission(id, technicienId, req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Terminer une mission
    @PutMapping("/{id}/terminer/{technicienId}")
    public ResponseEntity<?> terminer(
            @PathVariable Long id,
            @PathVariable Long technicienId) {
        try {
            return ResponseEntity.ok(missionService.terminerMission(id, technicienId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}