package projetpfe.ont.Service;

import projetpfe.ont.Entite.Sng;
import projetpfe.ont.Repository.SngRepository;
import projetpfe.ont.dto.SngRequestDTO;
import projetpfe.ont.dto.SngResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SngService {

    private final SngRepository sngRepository;

    // ─── READ ────────────────────────────────────────────────────────────────

    public List<SngResponseDTO> getAllSng() {
        return sngRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public SngResponseDTO getSngById(Long id) {
        return toDTO(findOrThrow(id));
    }

    public SngResponseDTO getSngByCode(String code) {
        Sng sng = sngRepository.findBySng(code)
                .orElseThrow(() -> new RuntimeException("SNG non trouvé avec le code : " + code));
        return toDTO(sng);
    }

    public List<SngResponseDTO> getSngDisponibles() {
        return sngRepository.findByDisponible(true)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<SngResponseDTO> getSngNonDisponibles() {
        return sngRepository.findByDisponible(false)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<SngResponseDTO> searchSng(String keyword) {
        return sngRepository.searchSng(keyword)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ─── STATS ───────────────────────────────────────────────────────────────

    public long countTotal()          { return sngRepository.count(); }
    public long countDisponibles()    { return sngRepository.countByDisponible(true); }
    public long countNonDisponibles() { return sngRepository.countByDisponible(false); }

    // ─── CREATE ──────────────────────────────────────────────────────────────

    @Transactional
    public SngResponseDTO createSng(SngRequestDTO req) {
        if (sngRepository.existsBySng(req.getSng()))
            throw new RuntimeException("Un SNG avec le code '" + req.getSng() + "' existe déjà");

        if (sngRepository.existsByMatricule(req.getMatricule()))
            throw new RuntimeException("Un SNG avec le matricule '" + req.getMatricule() + "' existe déjà");

        Sng sng = new Sng();
        sng.setSng(req.getSng());
        sng.setMarque(req.getMarque());
        sng.setMatricule(req.getMatricule());
        sng.setDisponible(req.getDisponible() != null ? req.getDisponible() : true);
        sng.setDepartementCode(req.getDepartementCode());

        return toDTO(sngRepository.save(sng));
    }

    // ─── UPDATE ──────────────────────────────────────────────────────────────

    @Transactional
    public SngResponseDTO updateSng(Long id, SngRequestDTO req) {
        Sng sng = findOrThrow(id);

        if (!sng.getSng().equals(req.getSng()) && sngRepository.existsBySng(req.getSng()))
            throw new RuntimeException("Un SNG avec le code '" + req.getSng() + "' existe déjà");

        if (!sng.getMatricule().equals(req.getMatricule()) && sngRepository.existsByMatricule(req.getMatricule()))
            throw new RuntimeException("Un SNG avec le matricule '" + req.getMatricule() + "' existe déjà");

        sng.setSng(req.getSng());
        sng.setMarque(req.getMarque());
        sng.setMatricule(req.getMatricule());
        sng.setDisponible(req.getDisponible() != null ? req.getDisponible() : sng.getDisponible());
        sng.setDepartementCode(req.getDepartementCode());

        return toDTO(sngRepository.save(sng));
    }

    @Transactional
    public SngResponseDTO updateDisponibilite(Long id, Boolean disponible) {
        Sng sng = findOrThrow(id);
        sng.setDisponible(disponible);
        return toDTO(sngRepository.save(sng));
    }

    // ─── DELETE ──────────────────────────────────────────────────────────────

    @Transactional
    public void deleteSng(Long id) {
        sngRepository.delete(findOrThrow(id));
    }

    // ─── HELPERS ─────────────────────────────────────────────────────────────

    private Sng findOrThrow(Long id) {
        return sngRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SNG non trouvé avec l'ID : " + id));
    }

    private SngResponseDTO toDTO(Sng s) {
        SngResponseDTO dto = new SngResponseDTO();
        dto.setIdSng(s.getIdSng());
        dto.setSng(s.getSng());
        dto.setMarque(s.getMarque());
        dto.setMatricule(s.getMatricule());
        dto.setDisponible(s.getDisponible());
        dto.setDisponibiliteTexte(Boolean.TRUE.equals(s.getDisponible()) ? "Disponible" : "Non disponible");
        dto.setDepartementCode(s.getDepartementCode());
        return dto;
    }
}