package ma.smartpump.anomalie.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.anomalie.entity.Anomalie;
import ma.smartpump.anomalie.entity.StatutAnomalie;
import ma.smartpump.anomalie.entity.TypeDetectionAnomalie;
import ma.smartpump.pompe.entity.EtatPompe;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class AnomalieRepository {

    @PersistenceContext
    private EntityManager entityManager;

    public List<Anomalie> trouverToutes() {
        return entityManager
            .createQuery(
                """
                SELECT a
                FROM Anomalie a
                JOIN FETCH a.pompe
                LEFT JOIN FETCH a.tournee
                LEFT JOIN FETCH a.controle
                LEFT JOIN FETCH a.intervention
                WHERE a.pompe.etatPompe <> :etatRemplacee
                ORDER BY a.dateDetection DESC
                """,
                Anomalie.class
            )
            .setParameter("etatRemplacee", EtatPompe.REMPLACEE)
            .getResultList();
    }

    public Optional<Anomalie> trouverParId(Long id) {
        return entityManager
            .createQuery(
                """
                SELECT a
                FROM Anomalie a
                JOIN FETCH a.pompe
                LEFT JOIN FETCH a.tournee
                LEFT JOIN FETCH a.controle
                LEFT JOIN FETCH a.intervention
                WHERE a.id = :id
                """,
                Anomalie.class
            )
            .setParameter("id", id)
            .getResultStream()
            .findFirst();
    }

    public List<Anomalie> trouverNonTraitees() {
        return entityManager
            .createQuery(
                """
                SELECT a
                FROM Anomalie a
                JOIN FETCH a.pompe
                LEFT JOIN FETCH a.tournee
                LEFT JOIN FETCH a.controle
                LEFT JOIN FETCH a.intervention
                WHERE a.statut <> :statutTraite
                  AND a.pompe.etatPompe <> :etatRemplacee
                ORDER BY a.dateDetection DESC
                """,
                Anomalie.class
            )
            .setParameter("statutTraite", StatutAnomalie.TRAITEE)
            .setParameter("etatRemplacee", EtatPompe.REMPLACEE)
            .getResultList();
    }

    public boolean existeActivePourPompeEtType(
        Long pompeId,
        TypeDetectionAnomalie typeDetection
    ) {
        Long nombre = entityManager
            .createQuery(
                """
                SELECT COUNT(a)
                FROM Anomalie a
                WHERE a.pompe.id = :pompeId
                  AND a.typeDetection = :typeDetection
                  AND a.statut <> :statutTraite
                """,
                Long.class
            )
            .setParameter("pompeId", pompeId)
            .setParameter("typeDetection", typeDetection)
            .setParameter("statutTraite", StatutAnomalie.TRAITEE)
            .getSingleResult();

        return nombre > 0;
    }

    public Anomalie enregistrer(Anomalie anomalie) {
        entityManager.persist(anomalie);
        entityManager.flush();
        return anomalie;
    }

    public Anomalie modifier(Anomalie anomalie) {
        return entityManager.merge(anomalie);
    }

    public int traiterNonTraiteesPourPompe(Long pompeId) {
        return entityManager.createQuery(
            """
            UPDATE Anomalie a
            SET a.statut = :statutTraite
            WHERE a.pompe.id = :pompeId
              AND a.statut <> :statutTraite
            """
        )
        .setParameter("pompeId", pompeId)
        .setParameter("statutTraite", StatutAnomalie.TRAITEE)
        .executeUpdate();
    }

    public Optional<Anomalie> trouverParInterventionId(
        Long interventionId
    ) {
        return entityManager.createQuery(
                """
                SELECT a
                FROM Anomalie a
                JOIN FETCH a.pompe
                LEFT JOIN FETCH a.tournee
                LEFT JOIN FETCH a.controle
                JOIN FETCH a.intervention
                WHERE a.intervention.id = :interventionId
                """,
                Anomalie.class
            )
            .setParameter("interventionId", interventionId)
            .getResultStream()
            .findFirst();
    }
}