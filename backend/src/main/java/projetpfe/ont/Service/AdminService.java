package projetpfe.ont.Service;

import projetpfe.ont.Entite.Reservation;
import projetpfe.ont.Entite.User;
import projetpfe.ont.Repository.ReservationRepository;
import projetpfe.ont.Repository.UserRepository;
import projetpfe.ont.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;
    private final PasswordEncoder passwordEncoder;
    private final ConfLfhService confLfhService;
    // ==========================================
    // GESTION DES UTILISATEURS (CRUD)
    // ==========================================

    public List<UserAdminDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToUserDTO)
                .collect(Collectors.toList());
    }

    public UserAdminDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return convertToUserDTO(user);
    }

    @Transactional
    public UserAdminDTO createUser(UserCreateRequest request) {
        // Vérifications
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
        user.setRole(parseRole(request.getRole()));
        user.setEnabled(true);

        User saved = userRepository.save(user);
        return convertToUserDTO(saved);
    }

    @Transactional
    public UserAdminDTO updateUser(Long id, UserUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        user.setFullname(request.getFullname());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setTelephone(request.getTelephone());
        user.setOrganisation(request.getOrganisation());
        user.setAdresse(request.getAdresse());
        user.setRole(parseRole(request.getRole()));

        if (request.getEnabled() != null) {
            user.setEnabled(request.getEnabled());
        }

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User saved = userRepository.save(user);
        return convertToUserDTO(saved);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        userRepository.delete(user);
    }

    @Transactional
    public void toggleUserStatus(Long id, boolean enabled) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        user.setEnabled(enabled);
        userRepository.save(user);
    }

    @Transactional
    public void changeUserRole(Long id, String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        user.setRole(parseRole(role));
        userRepository.save(user);
    }

    // ==========================================
    // GESTION DES RÉSERVATIONS
    // ==========================================

    public List<ReservationResponseDTO> getAllReservations() {
        return reservationRepository.findAllOrderByDateCreationDesc().stream()
                .map(this::convertToReservationDTO)
                .collect(Collectors.toList());
    }

    public ReservationResponseDTO getReservationById(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
        return convertToReservationDTO(reservation);
    }

    @Transactional
    public ReservationResponseDTO updateReservationStatus(Long id, String statut) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        Reservation.StatutReservation newStatut = Reservation.StatutReservation.valueOf(statut);
        reservation.setStatut(newStatut);

        // ✅ Si DAC valide → passer EN_TRAITEMENT et créer une ConfLfh
        if (newStatut == Reservation.StatutReservation.VALIDEE) {
            reservation.setValidationStatus(Reservation.ValidationStatus.EN_TRAITEMENT);
            reservationRepository.save(reservation);
            // Créer automatiquement la fiche LFH
            confLfhService.createForReservation(id);
        } else {
            // REFUSEE ou autre
            if (newStatut == Reservation.StatutReservation.REFUSEE) {
                reservation.setValidationStatus(Reservation.ValidationStatus.REFUSEE_DAC);
            }
            reservationRepository.save(reservation);
        }

        return convertToReservationDTO(reservation);
    }


    @Transactional
    public void deleteReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
        reservationRepository.delete(reservation);
    }

    // ==========================================
    // STATISTIQUES DASHBOARD
    // ==========================================

    public DashboardStatsDTO getDashboardStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();

        // Statistiques utilisateurs
        stats.setTotalUsers(userRepository.count());
        stats.setTotalClients(userRepository.countByRole(User.Role.CLIENT));
        stats.setTotalAdmins(userRepository.countByRole(User.Role.ADMIN_DAC));
        stats.setTotalTechniciens(userRepository.countByRole(User.Role.TECHNICIEN));
        stats.setTotalLabos(userRepository.countByRole(User.Role.LABO_FH));
        stats.setActiveUsers(userRepository.findByEnabled(true).size());
        stats.setInactiveUsers(userRepository.findByEnabled(false).size());

        // Statistiques réservations
        stats.setPendingReservations(reservationRepository.countByStatutEnum(Reservation.StatutReservation.EN_ATTENTE));
        stats.setValidatedReservations(reservationRepository.countByStatutEnum(Reservation.StatutReservation.VALIDEE));
        stats.setRefusedReservations(reservationRepository.countByStatutEnum(Reservation.StatutReservation.REFUSEE));
        stats.setCancelledReservations(reservationRepository.countByStatutEnum(Reservation.StatutReservation.ANNULEE));
        // Statistiques mensuelles
        List<Object[]> monthlyData = reservationRepository.getMonthlyStats();
        List<DashboardStatsDTO.MonthlyStatsDTO> monthlyStats = new ArrayList<>();
        for (Object[] data : monthlyData) {
            DashboardStatsDTO.MonthlyStatsDTO ms = new DashboardStatsDTO.MonthlyStatsDTO();
            ms.setMonth((String) data[0]);
            ms.setCount(((Number) data[1]).longValue());
            ms.setRevenue(((Number) data[2]).doubleValue());
            monthlyStats.add(ms);
        }
        stats.setMonthlyStats(monthlyStats);

        return stats;
    }

    // ==========================================
    // CONVERSION METHODS
    // ==========================================

    private UserAdminDTO convertToUserDTO(User user) {
        UserAdminDTO dto = new UserAdminDTO();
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

    private ReservationResponseDTO convertToReservationDTO(Reservation reservation) {
        ReservationResponseDTO dto = new ReservationResponseDTO();
        dto.setId(reservation.getId());
        dto.setReference(reservation.getReference());
        dto.setDateReservation(reservation.getDateReservation());
        dto.setHeureReservation(reservation.getHeureReservation());
        dto.setDureeHeures(reservation.getDureeHeures());
        dto.setDestination(reservation.getDestination());
        dto.setCoutTotal(reservation.getCoutTotal());
        dto.setTarifHoraire(reservation.getTarifHoraire());
        dto.setStatut(reservation.getStatut() != null ? reservation.getStatut().toString() : null);
        dto.setValidationStatus(reservation.getValidationStatus() != null
                ? reservation.getValidationStatus().toString() : null);
        dto.setDateCreation(reservation.getDateCreation());
        dto.setNotes(reservation.getNotes());

        // ✅ Transmission fields (replaces old serviceType)
        if (reservation.getTransmission() != null) {
            dto.setTransmissionId(reservation.getTransmission().getId());
            dto.setTransmissionNom(reservation.getTransmission().getNomTrans()); // adjust getter name if needed
        }

        if (reservation.getUser() != null) {
            dto.setClientId(reservation.getUser().getId());
            dto.setClientNom(reservation.getUser().getFullname());
            dto.setClientOrganisation(reservation.getUser().getOrganisation());
        }

        return dto;
    }
    private User.Role parseRole(String role) {
        try {
            return User.Role.valueOf(role);
        } catch (IllegalArgumentException e) {
            return User.Role.CLIENT;
        }
    }
}