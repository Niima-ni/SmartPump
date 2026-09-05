package ma.smartpump.intervention.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.intervention.entity.Intervention;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class InterventionRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public void enregistrer(Intervention intervention) {
        entityManager.persist(intervention);
    }

    public Optional<Intervention> trouverParId(Long id) {
    return entityManager.createQuery(
            """
            SELECT i
            FROM Intervention i
            JOIN FETCH i.pompe
            JOIN FETCH i.technicien
            JOIN FETCH i.createur
            WHERE i.id = :id
            """,
            Intervention.class
        )
        .setParameter("id", id)
        .getResultStream()
        .findFirst();
}
    public List<Intervention> trouverToutes() {
        return entityManager.createQuery(
                """
                SELECT i
                FROM Intervention i
                JOIN FETCH i.pompe
                JOIN FETCH i.technicien
                JOIN FETCH i.createur
                ORDER BY i.datePrevue DESC
                """,
                Intervention.class
            )
            .getResultList();
    }

    public List<Intervention> trouverParTechnicien(
        Long technicienId
    ) {
        return entityManager.createQuery(
                """
                SELECT i
                FROM Intervention i
                JOIN FETCH i.pompe
                JOIN FETCH i.technicien
                JOIN FETCH i.createur
                WHERE i.technicien.id = :technicienId
                ORDER BY i.datePrevue DESC
                """,
                Intervention.class
            )
            .setParameter("technicienId", technicienId)
            .getResultList();
    }

    public List<Intervention> trouverParPompe(Long pompeId) {
        return entityManager.createQuery(
                """
                SELECT i
                FROM Intervention i
                JOIN FETCH i.pompe
                JOIN FETCH i.technicien
                JOIN FETCH i.createur
                WHERE i.pompe.id = :pompeId
                ORDER BY i.datePrevue DESC
                """,
                Intervention.class
            )
            .setParameter("pompeId", pompeId)
            .getResultList();
    }

    public void supprimer(Intervention intervention) {
        entityManager.remove(intervention);
    }
}