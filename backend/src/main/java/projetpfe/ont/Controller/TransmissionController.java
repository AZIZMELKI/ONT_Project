package projetpfe.ont.Controller;

import projetpfe.ont.Service.TransmissionService;
import projetpfe.ont.dto.TransmissionRequestDTO;
import projetpfe.ont.dto.TransmissionResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transmission")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class TransmissionController {

    private final TransmissionService transmissionService;

    // ─── GET ALL ──────────────────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<TransmissionResponseDTO>> getAll() {
        return ResponseEntity.ok(transmissionService.getAll());
    }

    // ─── GET BY ID ────────────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(transmissionService.getById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── CREATE ───────────────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<?> create(@RequestBody TransmissionRequestDTO request) {
        try {
            TransmissionResponseDTO saved = transmissionService.create(request);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── UPDATE ───────────────────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @RequestBody TransmissionRequestDTO request) {
        try {
            TransmissionResponseDTO updated = transmissionService.update(id, request);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── DELETE ───────────────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            transmissionService.delete(id);
            Map<String, String> res = new HashMap<>();
            res.put("success", "true");
            res.put("message", "Transmission supprimée avec succès");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    // ─── HELPER ───────────────────────────────────────────────────────────────
    private Map<String, String> error(String message) {
        Map<String, String> res = new HashMap<>();
        res.put("error", message);
        return res;
    }
}