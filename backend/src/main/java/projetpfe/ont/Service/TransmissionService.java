package projetpfe.ont.Service;

import projetpfe.ont.Entite.Transmission;
import projetpfe.ont.Repository.TransmissionRepository;
import projetpfe.ont.Repository.PrixSngRepository;
import projetpfe.ont.dto.TransmissionRequestDTO;
import projetpfe.ont.dto.TransmissionResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransmissionService {

    private final TransmissionRepository transmissionRepository;
    private final PrixSngRepository      prixSngRepository;

    // ─── READ ─────────────────────────────────────────────────────────────────

    public List<TransmissionResponseDTO> getAll() {
        return transmissionRepository.findAll()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public TransmissionResponseDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @Transactional
    public TransmissionResponseDTO create(TransmissionRequestDTO req) {
        validate(req);

        if (transmissionRepository.existsByNomTrans(req.getNomTrans().trim()))
            throw new RuntimeException("Une transmission avec le nom '"
                    + req.getNomTrans() + "' existe déjà");

        Transmission t = new Transmission();
        t.setNomTrans(req.getNomTrans().trim());
        return toDTO(transmissionRepository.save(t));
    }

    // ─── UPDATE ───────────────────────────────────────────────────────────────

    @Transactional
    public TransmissionResponseDTO update(Long id, TransmissionRequestDTO req) {
        validate(req);
        Transmission t = findOrThrow(id);

        if (!t.getNomTrans().equals(req.getNomTrans().trim())
                && transmissionRepository.existsByNomTrans(req.getNomTrans().trim()))
            throw new RuntimeException("Une transmission avec le nom '"
                    + req.getNomTrans() + "' existe déjà");

        t.setNomTrans(req.getNomTrans().trim());
        return toDTO(transmissionRepository.save(t));
    }

    // ─── DELETE ───────────────────────────────────────────────────────────────

    @Transactional
    public void delete(Long id) {
        Transmission t = findOrThrow(id);

        // Supprimer d'abord les prix liés pour éviter une contrainte FK
        prixSngRepository.deleteByTransmissionId(id);
        transmissionRepository.delete(t);
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────

    public Transmission findOrThrow(Long id) {
        return transmissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Transmission non trouvée avec l'ID : " + id));
    }

    private void validate(TransmissionRequestDTO req) {
        if (req.getNomTrans() == null || req.getNomTrans().trim().isEmpty())
            throw new RuntimeException("Le nom de la transmission est obligatoire");
    }

    public TransmissionResponseDTO toDTO(Transmission t) {
        TransmissionResponseDTO dto = new TransmissionResponseDTO();
        dto.setId(t.getId());
        dto.setNomTrans(t.getNomTrans());
        return dto;
    }
}