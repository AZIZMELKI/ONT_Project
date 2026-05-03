package projetpfe.ont.Service;

import projetpfe.ont.Entite.Technicien;
import projetpfe.ont.Repository.TechnicienRepository;
import projetpfe.ont.dto.TechnicienRequestDTO;
import projetpfe.ont.dto.TechnicienResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TechnicienService {

    private final TechnicienRepository technicienRepository;
    private final PasswordEncoder passwordEncoder;

    // ========== AUTHENTIFICATION ==========

    public Technicien authenticate(String email, String password) {
        Technicien technicien = technicienRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(password, technicien.getPassword())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }

        if (!technicien.isEnabled()) {
            throw new RuntimeException("Compte désactivé");
        }

        return technicien;
    }

    // ========== CRUD ==========
// Ajouter dans TechnicienService :
    public List<Technicien> getAllEnabled() {
        return technicienRepository.findByEnabledTrue();
    }
    public List<TechnicienResponseDTO> getAllTechniciens() {
        return technicienRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public TechnicienResponseDTO getTechnicienById(Long id) {
        Technicien technicien = technicienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));
        return convertToDTO(technicien);
    }

    @Transactional
    public TechnicienResponseDTO createTechnicien(TechnicienRequestDTO request) {
        // Vérifier si l'email existe déjà
        if (technicienRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé");
        }

        Technicien technicien = new Technicien();
        technicien.setEmail(request.getEmail());
        technicien.setPassword(passwordEncoder.encode(request.getPassword()));
        technicien.setNom(request.getNom());
        technicien.setDepartementCode(request.getDepartementCode());
        technicien.setEnabled(true);

        Technicien saved = technicienRepository.save(technicien);
        return convertToDTO(saved);
    }

    @Transactional
    public TechnicienResponseDTO updateTechnicien(Long id, TechnicienRequestDTO request) {
        Technicien technicien = technicienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));

        technicien.setNom(request.getNom());
        technicien.setDepartementCode(request.getDepartementCode());

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            technicien.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        Technicien saved = technicienRepository.save(technicien);
        return convertToDTO(saved);
    }

    @Transactional
    public void deleteTechnicien(Long id) {
        technicienRepository.deleteById(id);
    }

    @Transactional
    public void toggleTechnicienStatus(Long id, boolean enabled) {
        Technicien technicien = technicienRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technicien non trouvé"));
        technicien.setEnabled(enabled);
        technicienRepository.save(technicien);
    }

    // ========== CONVERSION ==========

    private TechnicienResponseDTO convertToDTO(Technicien technicien) {
        TechnicienResponseDTO dto = new TechnicienResponseDTO();
        dto.setId(technicien.getId());
        dto.setEmail(technicien.getEmail());
        dto.setNom(technicien.getNom());
        dto.setDepartementCode(technicien.getDepartementCode());
        dto.setEnabled(technicien.isEnabled());
        dto.setCreatedAt(technicien.getCreatedAt());
        return dto;
    }
}