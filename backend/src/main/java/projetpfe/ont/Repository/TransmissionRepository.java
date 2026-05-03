package projetpfe.ont.Repository;

import projetpfe.ont.Entite.Transmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TransmissionRepository extends JpaRepository<Transmission, Long> {

    Optional<Transmission> findByNomTrans(String nomTrans);

    boolean existsByNomTrans(String nomTrans);
}