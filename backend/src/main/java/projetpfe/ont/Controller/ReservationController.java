package projetpfe.ont.Controller;

import projetpfe.ont.Service.ReservationService;
import projetpfe.ont.dto.ReservationRequestDTO;
import projetpfe.ont.dto.ReservationResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class ReservationController {

    private final ReservationService reservationService;

    // ─── Toutes les routes fixes AVANT /{id} ──────────────────────────────────

    // ✅ Calendrier dynamique : slots occupés entre deux dates
    @GetMapping("/occupied-slots")
    public ResponseEntity<Map<String, List<Long>>> getOccupiedSlots(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        if (from == null) from = LocalDate.now();
        if (to == null)   to   = from.plusMonths(3);

        return ResponseEntity.ok(reservationService.getOccupiedSlots(from, to));
    }

    // ✅ Transmissions occupées pour une date précise
    @GetMapping("/occupied-on-date")
    public ResponseEntity<List<Long>> getOccupiedTransmissionsOnDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(reservationService.getOccupiedTransmissionsOnDate(date));
    }

    // ✅ Vérifier si une transmission est disponible à une date
    @GetMapping("/check-availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Long transmissionId) {
        boolean available = reservationService.isTransmissionAvailable(date, transmissionId);
        Map<String, Object> res = new HashMap<>();
        res.put("available", available);
        res.put("date", date);
        res.put("transmissionId", transmissionId);
        res.put("message", available ? "Disponible" : "Déjà réservé pour ce jour");
        return ResponseEntity.ok(res);
    }

    // ✅ Créer une réservation
    @PostMapping("/create/{userId}")
    public ResponseEntity<?> createReservation(
            @PathVariable Long userId,
            @RequestBody ReservationRequestDTO request) {
        try {
            ReservationResponseDTO saved = reservationService.createReservation(userId, request);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // ✅ Réservations d'un utilisateur
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserReservations(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(reservationService.getUserReservations(userId));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // ✅ Toutes les réservations (admin)
    @GetMapping("/all")
    public ResponseEntity<List<ReservationResponseDTO>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    // ✅ Référence
    @GetMapping("/reference/{reference}")
    public ResponseEntity<?> getByReference(@PathVariable String reference) {
        try {
            return ResponseEntity.ok(reservationService.getReservationByReference(reference));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // ✅ Nombre de réservations d'un user
    @GetMapping("/count/{userId}")
    public ResponseEntity<Map<String, Long>> countUserReservations(@PathVariable Long userId) {
        Map<String, Long> res = new HashMap<>();
        res.put("count", reservationService.countUserReservations(userId));
        return ResponseEntity.ok(res);
    }

    // ─── Routes avec /{id} EN DERNIER ─────────────────────────────────────────

    // ✅ Mettre à jour statut (admin)
    @PutMapping("/{reservationId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long reservationId,
            @RequestParam String statut) {
        try {
            return ResponseEntity.ok(reservationService.updateStatus(reservationId, statut));
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    // ✅ Annuler (client)
    @DeleteMapping("/{reservationId}/cancel/{userId}")
    public ResponseEntity<?> cancelReservation(
            @PathVariable Long reservationId,
            @PathVariable Long userId) {
        try {
            reservationService.cancelReservation(reservationId, userId);
            Map<String, String> res = new HashMap<>();
            res.put("success", "true");
            res.put("message", "Réservation annulée");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}