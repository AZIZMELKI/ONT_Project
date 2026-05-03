package projetpfe.ont.Repository;

import projetpfe.ont.Entite.Sng;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SngRepository extends JpaRepository<Sng, Long> {

    Optional<Sng> findBySng(String sng);

    Optional<Sng> findByMatricule(String matricule);

    List<Sng> findByDisponible(Boolean disponible);

    @Query("SELECT s FROM Sng s WHERE " +
            "LOWER(s.sng) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(s.marque) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(s.matricule) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Sng> searchSng(@Param("keyword") String keyword);

    boolean existsBySng(String sng);

    boolean existsByMatricule(String matricule);

    long countByDisponible(Boolean disponible);
}