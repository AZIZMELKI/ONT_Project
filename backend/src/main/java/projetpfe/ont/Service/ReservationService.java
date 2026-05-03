package projetpfe.ont.Service;

import projetpfe.ont.Entite.PrixSng;
import projetpfe.ont.Entite.Reservation;
import projetpfe.ont.Entite.Transmission;
import projetpfe.ont.Entite.User;
import projetpfe.ont.Repository.PrixSngRepository;
import projetpfe.ont.Repository.ReservationRepository;
import projetpfe.ont.Repository.TransmissionRepository;
import projetpfe.ont.dto.ReservationRequestDTO;
import projetpfe.ont.dto.ReservationResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository  reservationRepository;
    private final TransmissionRepository transmissionRepository;
    private final PrixSngRepository      prixSngRepository;
    private final UserService            userService;

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @Transactional
    public ReservationResponseDTO createReservation(Long userId, ReservationRequestDTO req) {
        User user = userService.getUserEntityById(userId);

        Transmission transmission = transmissionRepository.findById(req.getTransmissionId())
                .orElseThrow(() -> new RuntimeException(
                        "Transmission non trouvée avec l'ID : " + req.getTransmissionId()));

        if (reservationRepository.existsByDateAndTransmission(
                req.getDateReservation(),
                req.getTransmissionId(),
                Reservation.StatutReservation.ANNULEE,
                Reservation.StatutReservation.REFUSEE,
                Reservation.ValidationStatus.REFUSEE_DAC)) {
            throw new RuntimeException(
                    "Le service \"" + transmission.getNomTrans() +
                            "\" est déjà réservé pour le " + req.getDateReservation());
        }

        List<PrixSng> prixList = prixSngRepository.findByTransmissionId(req.getTransmissionId());
        double tarifHoraire = 0.0;
        double coutTotal    = 0.0;

        if (!prixList.isEmpty()) {
            PrixSng prix = prixList.get(0);
            tarifHoraire = prix.getCout();
            coutTotal    = tarifHoraire * req.getDureeHeures();
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setTransmission(transmission);
        reservation.setDateReservation(req.getDateReservation());
        reservation.setHeureReservation(req.getHeureReservation());
        reservation.setDureeHeures(req.getDureeHeures());
        reservation.setDestination(req.getDestination());
        reservation.setTarifHoraire(tarifHoraire);
        reservation.setCoutTotal(coutTotal);
        reservation.setNotes(req.getNotes());

        return toDTO(reservationRepository.save(reservation));
    }

    // ─── READ ─────────────────────────────────────────────────────────────────

    public List<ReservationResponseDTO> getUserReservations(Long userId) {
        User user = userService.getUserEntityById(userId);
        return reservationRepository.findByUserOrderByDateCreationDesc(user)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ReservationResponseDTO> getAllReservations() {
        return reservationRepository.findAllOrderByDateCreationDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public ReservationResponseDTO getReservationByReference(String reference) {
        return toDTO(reservationRepository.findByReference(reference)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée")));
    }

    // ─── CALENDRIER DYNAMIQUE ─────────────────────────────────────────────────

    public Map<String, List<Long>> getOccupiedSlots(LocalDate from, LocalDate to) {
        List<Object[]> rows = reservationRepository.findOccupiedSlotsBetween(
                from, to,
                Reservation.StatutReservation.ANNULEE,
                Reservation.StatutReservation.REFUSEE,
                Reservation.ValidationStatus.REFUSEE_DAC);

        Map<String, List<Long>> result = new HashMap<>();
        for (Object[] row : rows) {
            String dateStr = row[0].toString();
            Long   transId = ((Number) row[1]).longValue();
            result.computeIfAbsent(dateStr, k -> new ArrayList<>()).add(transId);
        }
        return result;
    }

    public boolean isTransmissionAvailable(LocalDate date, Long transmissionId) {
        return !reservationRepository.existsByDateAndTransmission(
                date, transmissionId,
                Reservation.StatutReservation.ANNULEE,
                Reservation.StatutReservation.REFUSEE,
                Reservation.ValidationStatus.REFUSEE_DAC);
    }

    public List<Long> getOccupiedTransmissionsOnDate(LocalDate date) {
        return reservationRepository.findTransmissionIdsReservedOnDate(
                date,
                Reservation.StatutReservation.ANNULEE,
                Reservation.StatutReservation.REFUSEE,
                Reservation.ValidationStatus.REFUSEE_DAC);
    }

    // ─── UPDATE ───────────────────────────────────────────────────────────────

    @Transactional
    public ReservationResponseDTO updateStatus(Long id, String statut) {
        Reservation r = findOrThrow(id);
        r.setStatut(Reservation.StatutReservation.valueOf(statut));
        return toDTO(reservationRepository.save(r));
    }

    @Transactional
    public void cancelReservation(Long reservationId, Long userId) {
        Reservation r = findOrThrow(reservationId);
        User user = userService.getUserEntityById(userId);
        if (!r.getUser().getId().equals(user.getId()))
            throw new RuntimeException("Non autorisé à annuler cette réservation");
        r.setStatut(Reservation.StatutReservation.ANNULEE);
        reservationRepository.save(r);
    }

    // ─── STATS ────────────────────────────────────────────────────────────────

    public long countUserReservations(Long userId) {
        return reservationRepository.countByUser(userService.getUserEntityById(userId));
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────

    private Reservation findOrThrow(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
    }

    public ReservationResponseDTO toDTO(Reservation r) {
        ReservationResponseDTO dto = new ReservationResponseDTO();
        dto.setId(r.getId());
        dto.setReference(r.getReference());
        dto.setDateReservation(r.getDateReservation());
        dto.setHeureReservation(r.getHeureReservation());
        dto.setDureeHeures(r.getDureeHeures());
        dto.setDestination(r.getDestination());
        dto.setCoutTotal(r.getCoutTotal());
        dto.setTarifHoraire(r.getTarifHoraire());
        dto.setStatut(r.getStatut() != null ? r.getStatut().toString() : null);
        dto.setValidationStatus(r.getValidationStatus() != null
                ? r.getValidationStatus().toString() : null);
        dto.setDateCreation(r.getDateCreation());
        dto.setNotes(r.getNotes());

        if (r.getTransmission() != null) {
            dto.setTransmissionId(r.getTransmission().getId());
            dto.setTransmissionNom(r.getTransmission().getNomTrans());
        }
        if (r.getUser() != null) {
            dto.setClientId(r.getUser().getId());
            dto.setClientNom(r.getUser().getFullname());
            dto.setClientOrganisation(r.getUser().getOrganisation());
        }
        return dto;
    }
}