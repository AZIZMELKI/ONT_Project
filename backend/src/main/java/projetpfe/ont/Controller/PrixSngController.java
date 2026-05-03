package projetpfe.ont.Controller;

import projetpfe.ont.Service.PrixSngService;
import projetpfe.ont.dto.PrixSngRequestDTO;
import projetpfe.ont.dto.PrixSngResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prix-sng")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class PrixSngController {

    private final PrixSngService prixSngService;

    // ─── Routes fixes AVANT /{id} ─────────────────────────────────────────────

    @GetMapping("/by-transmission/{transmissionId}")
    public ResponseEntity<List<PrixSngResponseDTO>> getByTransmission(
            @PathVariable Long transmissionId) {
        return ResponseEntity.ok(prixSngService.getByTransmission(transmissionId));
    }

    // ─── COLLECTION ───────────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<PrixSngResponseDTO>> getAll() {
        return ResponseEntity.ok(prixSngService.getAll());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody PrixSngRequestDTO request) {
        try {
            return ResponseEntity.ok(prixSngService.create(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── ITEM PAR ID (en dernier) ─────────────────────────────────────────────

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(prixSngService.getById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @RequestBody PrixSngRequestDTO request) {
        try {
            return ResponseEntity.ok(prixSngService.update(id, request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            prixSngService.delete(id);
            Map<String, String> res = new HashMap<>();
            res.put("success", "true");
            res.put("message", "PrixSng supprimé avec succès");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    private Map<String, String> error(String message) {
        Map<String, String> res = new HashMap<>();
        res.put("error", message);
        return res;
    }
}