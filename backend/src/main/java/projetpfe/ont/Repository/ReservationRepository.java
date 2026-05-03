package projetpfe.ont.Repository;

import projetpfe.ont.Entite.Reservation;
import projetpfe.ont.Entite.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByUserOrderByDateCreationDesc(User user);

    Optional<Reservation> findByReference(String reference);

    List<Reservation> findByStatut(Reservation.StatutReservation statut);

    List<Reservation> findByValidationStatus(Reservation.ValidationStatus validationStatus);

    long countByUser(User user);

    long countByValidationStatus(Reservation.ValidationStatus validationStatus);

    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM Reservation r " +
            "WHERE r.dateReservation = :date " +
            "AND r.transmission.id = :transmissionId " +
            "AND r.statut NOT IN (:annulee, :refusee) " +
            "AND r.validationStatus NOT IN (:refuseeDac)")
    boolean existsByDateAndTransmission(
            @Param("date") LocalDate date,
            @Param("transmissionId") Long transmissionId,
            @Param("annulee") Reservation.StatutReservation annulee,
            @Param("refusee") Reservation.StatutReservation refusee,
            @Param("refuseeDac") Reservation.ValidationStatus refuseeDac);

    @Query("SELECT DISTINCT r.transmission.id FROM Reservation r " +
            "WHERE r.dateReservation = :date " +
            "AND r.statut NOT IN (:annulee, :refusee) " +
            "AND r.validationStatus NOT IN (:refuseeDac)")
    List<Long> findTransmissionIdsReservedOnDate(
            @Param("date") LocalDate date,
            @Param("annulee") Reservation.StatutReservation annulee,
            @Param("refusee") Reservation.StatutReservation refusee,
            @Param("refuseeDac") Reservation.ValidationStatus refuseeDac);

    @Query("SELECT DISTINCT r.dateReservation FROM Reservation r " +
            "WHERE r.statut NOT IN (:annulee, :refusee) " +
            "AND r.validationStatus NOT IN (:refuseeDac) " +
            "AND r.dateReservation >= :from")
    List<LocalDate> findDatesWithActiveReservations(
            @Param("from") LocalDate from,
            @Param("annulee") Reservation.StatutReservation annulee,
            @Param("refusee") Reservation.StatutReservation refusee,
            @Param("refuseeDac") Reservation.ValidationStatus refuseeDac);

    @Query("SELECT r.dateReservation, r.transmission.id FROM Reservation r " +
            "WHERE r.statut NOT IN (:annulee, :refusee) " +
            "AND r.validationStatus NOT IN (:refuseeDac) " +
            "AND r.dateReservation BETWEEN :from AND :to")
    List<Object[]> findOccupiedSlotsBetween(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("annulee") Reservation.StatutReservation annulee,
            @Param("refusee") Reservation.StatutReservation refusee,
            @Param("refuseeDac") Reservation.ValidationStatus refuseeDac);

    @Query("SELECT r FROM Reservation r ORDER BY r.dateCreation DESC")
    List<Reservation> findAllOrderByDateCreationDesc();

    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.statut = :statut")
    long countByStatutEnum(@Param("statut") Reservation.StatutReservation statut);

    @Query("SELECT COUNT(r) FROM Reservation r")
    long countTotalReservations();

    @Query("SELECT COALESCE(SUM(r.coutTotal), 0) FROM Reservation r WHERE r.statut = :statut")
    double sumTotalRevenue(@Param("statut") Reservation.StatutReservation statut);

    @Query("SELECT FUNCTION('DATE_FORMAT', r.dateCreation, '%Y-%m'), " +
            "COUNT(r), COALESCE(SUM(r.coutTotal), 0) " +
            "FROM Reservation r " +
            "GROUP BY FUNCTION('DATE_FORMAT', r.dateCreation, '%Y-%m') " +
            "ORDER BY FUNCTION('DATE_FORMAT', r.dateCreation, '%Y-%m') DESC")
    List<Object[]> getMonthlyStats();
}