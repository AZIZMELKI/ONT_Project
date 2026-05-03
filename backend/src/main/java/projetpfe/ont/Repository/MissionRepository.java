package projetpfe.ont.Repository;

import projetpfe.ont.Entite.Mission;
import projetpfe.ont.Entite.Technicien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MissionRepository extends JpaRepository<Mission, Long> {

    // Missions d'un technicien
    List<Mission> findByTechnicienOrderByDateCreationDesc(Technicien technicien);

    // Mission liée à une réservation
    Optional<Mission> findByReservationId(Long reservationId);

    // Missions par état
    List<Mission> findByEtat(Integer etat);

    // Missions d'un technicien par état
    List<Mission> findByTechnicienAndEtat(Technicien technicien, Integer etat);

    @Query("SELECT m FROM Mission m ORDER BY m.dateCreation DESC")
    List<Mission> findAllOrderByDateCreationDesc();

    @Query("SELECT COUNT(m) FROM Mission m WHERE m.technicien = :tech AND m.etat = 0")
    long countMissionsEnCoursForTechnicien(@Param("tech") Technicien technicien);
}