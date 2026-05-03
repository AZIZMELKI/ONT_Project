package projetpfe.ont.Controller;

import projetpfe.ont.Service.ConfLfhService;
import projetpfe.ont.Service.TechnicienService;
import projetpfe.ont.dto.ConfLfhRequestDTO;
import projetpfe.ont.dto.ConfLfhResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lfh")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ConfLfhController {

    private final ConfLfhService    confLfhService;
    private final TechnicienService technicienService;

    // ── GET toutes les fiches LFH ─────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<ConfLfhResponseDTO>> getAll() {
        return ResponseEntity.ok(confLfhService.getAll());
    }

    // ── GET fiches EN_ATTENTE seulement ───────────────────────────────────────
    @GetMapping("/en-attente")
    public ResponseEntity<List<ConfLfhResponseDTO>> getEnAttente() {
        return ResponseEntity.ok(confLfhService.getAllEnAttente());
    }

    // ── GET une fiche par id ──────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<ConfLfhResponseDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(confLfhService.getById(id));
    }

    // ── PUT — LFH remplit les détails (sng, serie, technicien) ───────────────
    @PutMapping("/{id}/details")
    public ResponseEntity<ConfLfhResponseDTO> updateDetails(
            @PathVariable Long id,
            @RequestBody ConfLfhRequestDTO req) {
        return ResponseEntity.ok(confLfhService.updateDetails(id, req));
    }

    // ── PUT — LFH confirme ────────────────────────────────────────────────────
    @PutMapping("/{id}/confirmer")
    public ResponseEntity<?> confirmer(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(confLfhService.confirmer(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── PUT — LFH refuse ──────────────────────────────────────────────────────
    @PutMapping("/{id}/refuser")
    public ResponseEntity<ConfLfhResponseDTO> refuser(@PathVariable Long id) {
        return ResponseEntity.ok(confLfhService.refuser(id));
    }

    // ── GET — liste des techniciens disponibles ───────────────────────────────
    @GetMapping("/techniciens")
    public ResponseEntity<?> getTechniciens() {
        return ResponseEntity.ok(technicienService.getAllEnabled());
    }

    // Récupérer les affectations par technicien
    @GetMapping("/technicien/{technicienId}")
    public ResponseEntity<List<ConfLfhResponseDTO>> getByTechnicien(@PathVariable Long technicienId) {
        return ResponseEntity.ok(confLfhService.getByTechnicienId(technicienId));
    }

}