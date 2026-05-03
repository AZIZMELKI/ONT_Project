package projetpfe.ont.Repository;

import org.springframework.data.repository.query.Param;
import projetpfe.ont.Entite.ConfLfh;
import projetpfe.ont.Entite.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConfLfhRepository extends JpaRepository<ConfLfh, Long> {

    Optional<ConfLfh> findByReservation(Reservation reservation);

    Optional<ConfLfh> findByReservationId(Long reservationId);

    @Query("SELECT c FROM ConfLfh c ORDER BY c.dateCreation DESC")
    List<ConfLfh> findAllOrderByDateCreationDesc();

    @Query("SELECT c FROM ConfLfh c WHERE c.statut = :statut ORDER BY c.dateCreation DESC")
    List<ConfLfh> findByStatut(@org.springframework.data.repository.query.Param("statut") ConfLfh.StatutConfLfh statut);

    long countByStatut(ConfLfh.StatutConfLfh statut);
    // Dans ConfLfhRepository.java, ajoute cette méthode :

    // Récupérer les fiches LFH d'un technicien spécifique
    @Query("SELECT c FROM ConfLfh c WHERE c.technicien.id = :technicienId ORDER BY c.dateCreation DESC")
    List<ConfLfh> findByTechnicienId(@Param("technicienId") Long technicienId);
}