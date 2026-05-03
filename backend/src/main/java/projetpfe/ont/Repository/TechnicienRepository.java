package projetpfe.ont.Repository;

import projetpfe.ont.Entite.Technicien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TechnicienRepository extends JpaRepository<Technicien, Long> {

    Optional<Technicien> findByEmail(String email);

    List<Technicien> findByEnabled(boolean enabled);

    boolean existsByEmail(String email);
    // Ajouter dans TechnicienRepository :
    List<Technicien> findByEnabledTrue();

}