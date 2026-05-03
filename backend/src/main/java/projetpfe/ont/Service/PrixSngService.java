package projetpfe.ont.Service;

import projetpfe.ont.Entite.PrixSng;
import projetpfe.ont.Entite.Transmission;
import projetpfe.ont.Repository.PrixSngRepository;
import projetpfe.ont.dto.PrixSngRequestDTO;
import projetpfe.ont.dto.PrixSngResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrixSngService {

    private final PrixSngRepository   prixSngRepository;
    private final TransmissionService transmissionService;

    // ─── READ ─────────────────────────────────────────────────────────────────

    public List<PrixSngResponseDTO> getAll() {
        return prixSngRepository.findAll()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public PrixSngResponseDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    public List<PrixSngResponseDTO> getByTransmission(Long transmissionId) {
        return prixSngRepository.findByTransmissionId(transmissionId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @Transactional
    public PrixSngResponseDTO create(PrixSngRequestDTO req) {
        validate(req);
        Transmission transmission = transmissionService.findOrThrow(req.getTransmissionId());

        PrixSng prix = new PrixSng();
        prix.setTransmission(transmission);
        prix.setCout(req.getCout());
        prix.setDuree(req.getDuree());
        return toDTO(prixSngRepository.save(prix));
    }

    // ─── UPDATE ───────────────────────────────────────────────────────────────

    @Transactional
    public PrixSngResponseDTO update(Long id, PrixSngRequestDTO req) {
        validate(req);
        PrixSng prix = findOrThrow(id);
        Transmission transmission = transmissionService.findOrThrow(req.getTransmissionId());

        prix.setTransmission(transmission);
        prix.setCout(req.getCout());
        prix.setDuree(req.getDuree());
        return toDTO(prixSngRepository.save(prix));
    }

    // ─── DELETE ───────────────────────────────────────────────────────────────

    @Transactional
    public void delete(Long id) {
        prixSngRepository.delete(findOrThrow(id));
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────

    private PrixSng findOrThrow(Long id) {
        return prixSngRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PrixSng non trouvé avec l'ID : " + id));
    }

    private void validate(PrixSngRequestDTO req) {
        if (req.getTransmissionId() == null)
            throw new RuntimeException("L'ID de transmission est obligatoire");
        if (req.getCout() == null || req.getCout() <= 0)
            throw new RuntimeException("Le coût doit être un nombre positif");
        if (req.getDuree() == null || req.getDuree() <= 0)
            throw new RuntimeException("La durée doit être un nombre positif");
    }

    public PrixSngResponseDTO toDTO(PrixSng p) {
        PrixSngResponseDTO dto = new PrixSngResponseDTO();
        dto.setId(p.getId());
        dto.setTransmissionId(p.getTransmission().getId());
        dto.setTransmissionNom(p.getTransmission().getNomTrans());
        dto.setCout(p.getCout());
        dto.setDuree(p.getDuree());
        return dto;
    }
}