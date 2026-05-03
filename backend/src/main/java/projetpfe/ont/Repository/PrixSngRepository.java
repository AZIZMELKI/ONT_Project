package projetpfe.ont.Repository;

import projetpfe.ont.Entite.PrixSng;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrixSngRepository extends JpaRepository<PrixSng, Long> {

    // Tous les prix d'une transmission donnée
    List<PrixSng> findByTransmissionId(Long transmissionId);

    // Vérifier si un prix existe déjà pour cette transmission
    boolean existsByTransmissionId(Long transmissionId);

    // Supprimer tous les prix d'une transmission (utile avant de supprimer la transmission)
    void deleteByTransmissionId(Long transmissionId);
}