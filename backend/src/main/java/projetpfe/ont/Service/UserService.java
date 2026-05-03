package projetpfe.ont.Service;

import projetpfe.ont.dto.LoginRequest;
import projetpfe.ont.dto.LoginResponse;
import projetpfe.ont.dto.RegisterRequest;
import projetpfe.ont.dto.UserDTO;
import projetpfe.ont.Entite.User;
import projetpfe.ont.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // ==========================================
    // AUTHENTIFICATION
    // ==========================================

    public LoginResponse login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return new LoginResponse(false, null, "Email ou mot de passe incorrect", null, null, null, null);
        }

        User user = userOpt.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new LoginResponse(false, null, "Email ou mot de passe incorrect", null, null, null, null);
        }

        String token = UUID.randomUUID().toString();

        return new LoginResponse(
                true,
                token,
                "Connexion réussie",
                user.getRole().toString(),
                user.getUsername(),
                user.getEmail(),
                user.getId()
        );
    }

    public UserDTO register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé");
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Ce nom d'utilisateur est déjà pris");
        }

        User user = new User();
        user.setFullname(request.getFullname());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setTelephone(request.getTelephone());
        user.setOrganisation(request.getOrganisation());
        user.setAdresse(request.getAdresse());
        user.setRole(User.Role.CLIENT);
        user.setEnabled(true);

        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    // ==========================================
    // CRUD OPERATIONS
    // ==========================================

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return convertToDTO(user);
    }

    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return convertToDTO(user);
    }

    public UserDTO updateUser(Long id, RegisterRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        user.setFullname(request.getFullname());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setTelephone(request.getTelephone());
        user.setOrganisation(request.getOrganisation());
        user.setAdresse(request.getAdresse());

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    // ==========================================
    // UTILS
    // ==========================================

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setFullname(user.getFullname());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setTelephone(user.getTelephone());
        dto.setOrganisation(user.getOrganisation());
        dto.setAdresse(user.getAdresse());
        dto.setRole(user.getRole().toString());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setEnabled(user.isEnabled());
        return dto;
    }

    // ==========================================
// METHODES POUR ENTITE (INTERNE)
// ==========================================

    // Cette méthode retourne l'entité User (pas le DTO)
    public User getUserEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    // Cette méthode retourne l'entité User par email
    public User getUserEntityByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }




}