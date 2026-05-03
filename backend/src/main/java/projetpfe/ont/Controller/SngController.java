package projetpfe.ont.Controller;

import projetpfe.ont.Service.SngService;
import projetpfe.ont.dto.SngRequestDTO;
import projetpfe.ont.dto.SngResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sng")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class SngController {

    private final SngService sngService;

    // =========================================================
    // Routes fixes AVANT /{id} — sinon Spring confond "stats"
    // avec un {id} de type Long → erreur 400
    // =========================================================

    // ─── STATS ───────────────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total",          sngService.countTotal());
        stats.put("disponibles",    sngService.countDisponibles());
        stats.put("nonDisponibles", sngService.countNonDisponibles());
        return ResponseEntity.ok(stats);
    }

    // ─── LISTES FILTRÉES ─────────────────────────────────────
    @GetMapping("/disponibles")
    public ResponseEntity<List<SngResponseDTO>> getSngDisponibles() {
        return ResponseEntity.ok(sngService.getSngDisponibles());
    }

    @GetMapping("/non-disponibles")
    public ResponseEntity<List<SngResponseDTO>> getSngNonDisponibles() {
        return ResponseEntity.ok(sngService.getSngNonDisponibles());
    }

    @GetMapping("/search")
    public ResponseEntity<List<SngResponseDTO>> searchSng(@RequestParam String keyword) {
        return ResponseEntity.ok(sngService.searchSng(keyword));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<?> getSngByCode(@PathVariable String code) {
        try {
            return ResponseEntity.ok(sngService.getSngByCode(code));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── COLLECTION ──────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<SngResponseDTO>> getAllSng() {
        return ResponseEntity.ok(sngService.getAllSng());
    }

    /**
     * ✅ Retourne directement SngResponseDTO (pas de wrapper)
     * → Angular reçoit l'objet Sng directement dans res
     */
    @PostMapping
    public ResponseEntity<?> createSng(@RequestBody SngRequestDTO request) {
        try {
            SngResponseDTO saved = sngService.createSng(request);
            return ResponseEntity.ok(saved);  // ← directement le DTO
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── ITEM PAR ID (en dernier — route variable) ────────────
    @GetMapping("/{id}")
    public ResponseEntity<?> getSngById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(sngService.getSngById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    /**
     * ✅ Retourne directement SngResponseDTO (pas de wrapper)
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateSng(@PathVariable Long id,
                                       @RequestBody SngRequestDTO request) {
        try {
            SngResponseDTO updated = sngService.updateSng(id, request);
            return ResponseEntity.ok(updated);  // ← directement le DTO
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    @PatchMapping("/{id}/disponibilite")
    public ResponseEntity<?> updateDisponibilite(@PathVariable Long id,
                                                 @RequestParam Boolean disponible) {
        try {
            SngResponseDTO updated = sngService.updateDisponibilite(id, disponible);
            return ResponseEntity.ok(updated);  // ← directement le DTO
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSng(@PathVariable Long id) {
        try {
            sngService.deleteSng(id);
            Map<String, String> res = new HashMap<>();
            res.put("success", "true");
            res.put("message", "SNG supprimé avec succès");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── HELPER ──────────────────────────────────────────────
    private Map<String, String> error(String message) {
        Map<String, String> res = new HashMap<>();
        res.put("error", message);
        return res;
    }
}