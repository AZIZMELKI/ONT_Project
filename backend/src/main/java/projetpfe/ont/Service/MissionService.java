package projetpfe.ont.Service;

import projetpfe.ont.Entite.*;
import projetpfe.ont.Repository.*;
import projetpfe.ont.dto.MissionRequestDTO;
import projetpfe.ont.dto.MissionResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MissionService {

    private final MissionRepository    missionRepository;
    private final ReservationRepository reservationRepository;
    private final TechnicienRepository  technicienRepository;
    private final ConfLfhRepository     confLfhRepository;

    // ── Récupérer toutes les missions ─────────────────────────────────────────
    public List<MissionResponseDTO> getAll() {
        return missionRepository.findAllOrderByDateCreationDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ── Missions d'un technicien ──────────────────────────────────────────────
    public List<MissionResponseDTO> getMissionsForTechnicien(Long technicienId) {
        Technicien tech = technicienRepository.findById(technicienId)
                .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));
        return missionRepository.findByTechnicienOrderByDateCreationDesc(tech)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public MissionResponseDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    // ── Créer une mission (technicien lance depuis son affectation) ───────────
    @Transactional
    public MissionResponseDTO createMission(Long technicienId, MissionRequestDTO req) {
        Technicien tech = technicienRepository.findById(technicienId)
                .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));

        Reservation reservation = reservationRepository.findById(req.getReservationId())
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        // Vérifier que cette réservation lui est bien affectée via ConfLfh
        ConfLfh conf = confLfhRepository.findByReservationId(req.getReservationId())
                .orElseThrow(() -> new RuntimeException("Aucune fiche LFH pour cette réservation"));

        if (conf.getTechnicien() == null ||
                !conf.getTechnicien().getId().equals(technicienId)) {
            throw new RuntimeException("Cette réservation ne vous est pas affectée");
        }

        // Vérifier qu'une mission n'existe pas déjà
        if (missionRepository.findByReservationId(req.getReservationId()).isPresent()) {
            throw new RuntimeException("Une mission existe déjà pour cette réservation");
        }

        Mission mission = new Mission();
        mission.setReservation(reservation);
        mission.setTechnicien(tech);
        mission.setClient(reservation.getUser() != null
                ? reservation.getUser().getFullname() : "");
        mission.setTransmission(reservation.getTransmission() != null
                ? reservation.getTransmission().getNomTrans() : "");
        mission.setTypeReservation(reservation.getTransmission() != null
                ? reservation.getTransmission().getNomTrans() : "");
        mission.setDestination(reservation.getDestination());
        mission.setSng(conf.getSng());
        mission.setDateDeb(req.getDateDeb());
        mission.setHeureDeb(LocalTime.parse(req.getHeureDeb()));
        mission.setDateFin(req.getDateFin());
        mission.setHeureFin(LocalTime.parse(req.getHeureFin()));
        mission.setDate(req.getDate());
        mission.setDistance(req.getDistance() != null ? req.getDistance() : 0);
        mission.setDescription(req.getDescription());
        mission.setTotDate(req.getTotDate());
        mission.setCout(req.getCout() != null
                ? req.getCout() : reservation.getCoutTotal().intValue());
        mission.setEtat(0);
        mission.setDepartementCode(tech.getDepartementCode());
        mission.setNbrTerm(req.getNbrTerm() != null ? req.getNbrTerm() : 1);

        return toDTO(missionRepository.save(mission));
    }

    // ── Technicien met à jour sa mission ──────────────────────────────────────
    @Transactional
    public MissionResponseDTO updateMission(Long id, Long technicienId, MissionRequestDTO req) {
        Mission mission = findOrThrow(id);

        if (!mission.getTechnicien().getId().equals(technicienId)) {
            throw new RuntimeException("Non autorisé à modifier cette mission");
        }

        if (req.getDateDeb()     != null) mission.setDateDeb(req.getDateDeb());
        if (req.getHeureDeb()    != null) mission.setHeureDeb(LocalTime.parse(req.getHeureDeb()));
        if (req.getDateFin()     != null) mission.setDateFin(req.getDateFin());
        if (req.getHeureFin()    != null) mission.setHeureFin(LocalTime.parse(req.getHeureFin()));
        if (req.getDistance()    != null) mission.setDistance(req.getDistance());
        if (req.getDescription() != null) mission.setDescription(req.getDescription());
        if (req.getTotDate()     != null) mission.setTotDate(req.getTotDate());
        if (req.getCout()        != null) mission.setCout(req.getCout());
        if (req.getNbrTerm()     != null) mission.setNbrTerm(req.getNbrTerm());

        return toDTO(missionRepository.save(mission));
    }

    // ── Technicien termine sa mission ─────────────────────────────────────────
    @Transactional
    public MissionResponseDTO terminerMission(Long id, Long technicienId) {
        Mission mission = findOrThrow(id);

        if (!mission.getTechnicien().getId().equals(technicienId)) {
            throw new RuntimeException("Non autorisé");
        }

        mission.setEtat(1); // terminée
        return toDTO(missionRepository.save(mission));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Mission findOrThrow(Long id) {
        return missionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mission non trouvée"));
    }

    public MissionResponseDTO toDTO(Mission m) {
        MissionResponseDTO dto = new MissionResponseDTO();
        dto.setId(m.getId());
        dto.setClient(m.getClient());
        dto.setTransmission(m.getTransmission());
        dto.setTypeReservation(m.getTypeReservation());
        dto.setDestination(m.getDestination());
        dto.setSng(m.getSng());
        dto.setDateDeb(m.getDateDeb());
        dto.setHeureDeb(m.getHeureDeb() != null ? m.getHeureDeb().toString() : null);
        dto.setDateFin(m.getDateFin());
        dto.setHeureFin(m.getHeureFin() != null ? m.getHeureFin().toString() : null);
        dto.setDate(m.getDate());
        dto.setDistance(m.getDistance());
        dto.setDescription(m.getDescription());
        dto.setTotDate(m.getTotDate());
        dto.setCout(m.getCout());
        dto.setEtat(m.getEtat());
        dto.setEtatLabel(m.getEtat() == 0 ? "En cours"
                : m.getEtat() == 1 ? "Terminée" : "Annulée");
        dto.setDepartementCode(m.getDepartementCode());
        dto.setNbrTerm(m.getNbrTerm());
        dto.setDateCreation(m.getDateCreation());

        if (m.getTechnicien() != null) {
            dto.setTechnicienId(m.getTechnicien().getId());
            dto.setTechnicienNom(m.getTechnicien().getNom());
        }
        if (m.getReservation() != null) {
            dto.setReservationId(m.getReservation().getId());
        }
        return dto;
    }
}