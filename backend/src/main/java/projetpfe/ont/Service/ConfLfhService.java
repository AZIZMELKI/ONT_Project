package projetpfe.ont.Service;

import projetpfe.ont.Entite.*;
import projetpfe.ont.Repository.*;
import projetpfe.ont.dto.ConfLfhRequestDTO;
import projetpfe.ont.dto.ConfLfhResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConfLfhService {

    private final ConfLfhRepository    confLfhRepository;
    private final ReservationRepository reservationRepository;
    private final TechnicienRepository  technicienRepository;
    private final UserRepository        userRepository;
    private final EmailService          emailService;

    // ── Récupérer toutes les confs en attente pour LFH ────────────────────────
    public List<ConfLfhResponseDTO> getAllEnAttente() {
        return confLfhRepository
                .findByStatut(ConfLfh.StatutConfLfh.EN_ATTENTE)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ConfLfhResponseDTO> getAll() {
        return confLfhRepository.findAllOrderByDateCreationDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public ConfLfhResponseDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    // ── Créé automatiquement par AdminService quand DAC valide ────────────────
    @Transactional
    public ConfLfhResponseDTO createForReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        // Vérifier qu'il n'existe pas déjà
        if (confLfhRepository.findByReservationId(reservationId).isPresent()) {
            throw new RuntimeException("Une confirmation LFH existe déjà pour cette réservation");
        }

        ConfLfh conf = new ConfLfh();
        conf.setReservation(reservation);
        conf.setSng("");
        conf.setSerie("");
        conf.setStatut(ConfLfh.StatutConfLfh.EN_ATTENTE);

        return toDTO(confLfhRepository.save(conf));
    }

    // ── LFH remplit SNG, Série et affecte le technicien ──────────────────────
    @Transactional
    public ConfLfhResponseDTO updateDetails(Long id, ConfLfhRequestDTO req) {
        ConfLfh conf = findOrThrow(id);

        conf.setSng(req.getSng());
        conf.setSerie(req.getSerie());

        if (req.getTechnicienId() != null) {
            Technicien tech = technicienRepository.findById(req.getTechnicienId())
                    .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));
            conf.setTechnicien(tech);
        }

        return toDTO(confLfhRepository.save(conf));
    }

    // ── LFH confirme → notif email + statut TERMINEE ─────────────────────────
    @Transactional
    public ConfLfhResponseDTO confirmer(Long id) {
        ConfLfh conf = findOrThrow(id);

        if (conf.getTechnicien() == null || conf.getSng().isBlank() || conf.getSerie().isBlank()) {
            throw new RuntimeException(
                    "Veuillez remplir SNG, Série et affecter un technicien avant de confirmer");
        }

        conf.setStatut(ConfLfh.StatutConfLfh.CONFIRMEE);
        conf.setDateConfirmation(LocalDateTime.now());

        // Mettre à jour le statut de la réservation → TERMINEE
        Reservation res = conf.getReservation();
        res.setValidationStatus(Reservation.ValidationStatus.TERMINEE);
        reservationRepository.save(res);

        confLfhRepository.save(conf);

        // Envoi email au client
        User client = res.getUser();
        emailService.sendConfirmationEmail(
                client.getEmail(),
                client.getFullname(),
                res.getReference(),
                conf.getTechnicien().getNom(),
                conf.getSng(),
                conf.getSerie()
        );

        return toDTO(conf);
    }

    // ── LFH refuse ────────────────────────────────────────────────────────────
    @Transactional
    public ConfLfhResponseDTO refuser(Long id) {
        ConfLfh conf = findOrThrow(id);

        conf.setStatut(ConfLfh.StatutConfLfh.REFUSEE);
        conf.setDateConfirmation(LocalDateTime.now());

        // Remettre la réservation en REFUSEE_DAC pour le client
        Reservation res = conf.getReservation();
        res.setValidationStatus(Reservation.ValidationStatus.REFUSEE_DAC);
        res.setStatut(Reservation.StatutReservation.REFUSEE);
        reservationRepository.save(res);

        confLfhRepository.save(conf);

        // Envoi email au client
        User client = res.getUser();
        emailService.sendRefusalEmail(
                client.getEmail(),
                client.getFullname(),
                res.getReference()
        );

        return toDTO(conf);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private ConfLfh findOrThrow(Long id) {
        return confLfhRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Confirmation LFH non trouvée"));
    }

    public ConfLfhResponseDTO toDTO(ConfLfh c) {
        ConfLfhResponseDTO dto = new ConfLfhResponseDTO();
        dto.setId(c.getId());
        dto.setSng(c.getSng());
        dto.setSerie(c.getSerie());
        dto.setStatutConfLfh(c.getStatut().toString());
        dto.setDateConfirmation(c.getDateConfirmation());
        dto.setDateCreation(c.getDateCreation());

        if (c.getTechnicien() != null) {
            dto.setTechnicienId(c.getTechnicien().getId());
            dto.setTechnicienNom(c.getTechnicien().getNom());
        }

        Reservation res = c.getReservation();
        if (res != null) {
            dto.setReservationId(res.getId());
            dto.setReservationReference(res.getReference());
            dto.setDateReservation(res.getDateReservation() != null
                    ? res.getDateReservation().toString() : null);
            dto.setHeureReservation(res.getHeureReservation() != null
                    ? res.getHeureReservation().toString() : null);
            dto.setDestination(res.getDestination());
            dto.setCoutTotal(res.getCoutTotal());
            dto.setStatut(res.getStatut() != null ? res.getStatut().toString() : null);
            dto.setValidationStatus(res.getValidationStatus() != null
                    ? res.getValidationStatus().toString() : null);

            if (res.getTransmission() != null) {
                dto.setTransmissionNom(res.getTransmission().getNomTrans());
            }
            if (res.getUser() != null) {
                dto.setClientNom(res.getUser().getFullname());
                dto.setClientEmail(res.getUser().getEmail());
                dto.setClientOrganisation(res.getUser().getOrganisation());
            }
        }

        return dto;
    }

    // Récupérer les affectations d'un technicien
    public List<ConfLfhResponseDTO> getByTechnicienId(Long technicienId) {
        List<ConfLfh> confLfhs = confLfhRepository.findByTechnicienId(technicienId);
        return confLfhs.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}