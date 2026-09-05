package ma.smartpump.releve.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.releve.entity.ReleveJournalierPompe;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class ReleveJournalierRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public void enregistrer(
        ReleveJournalierPompe releve
    ) {
        entityManager.persist(releve);
    }

    public List<ReleveJournalierPompe> trouverTous() {
        return entityManager.createQuery(
            """
            SELECT r
            FROM ReleveJournalierPompe r
            JOIN FETCH r.pompe
            JOIN FETCH r.pompe.station
            JOIN FETCH r.tournee
            JOIN FETCH r.agentControle
            ORDER BY r.dateReleve DESC, r.id DESC
            """,
            ReleveJournalierPompe.class
        ).getResultList();
    }

    public Optional<ReleveJournalierPompe> trouverParId(
        Long id
    ) {
        return entityManager.createQuery(
            """
            SELECT r
            FROM ReleveJournalierPompe r
            JOIN FETCH r.pompe
            JOIN FETCH r.pompe.station
            JOIN FETCH r.tournee
            JOIN FETCH r.agentControle
            WHERE r.id = :id
            """,
            ReleveJournalierPompe.class
        )
        .setParameter("id", id)
        .getResultStream()
        .findFirst();
    }

    public List<ReleveJournalierPompe> trouverParPompe(
        Long pompeId
    ) {
        return entityManager.createQuery(
            """
            SELECT r
            FROM ReleveJournalierPompe r
            JOIN FETCH r.pompe
            JOIN FETCH r.pompe.station
            JOIN FETCH r.tournee
            JOIN FETCH r.agentControle
            WHERE r.pompe.id = :pompeId
            ORDER BY r.dateReleve DESC, r.id DESC
            """,
            ReleveJournalierPompe.class
        )
        .setParameter("pompeId", pompeId)
        .getResultList();
    }

    public List<ReleveJournalierPompe> trouverParTournee(
        Long tourneeId
    ) {
        return entityManager.createQuery(
            """
            SELECT r
            FROM ReleveJournalierPompe r
            JOIN FETCH r.pompe
            JOIN FETCH r.pompe.station
            JOIN FETCH r.tournee
            JOIN FETCH r.agentControle
            WHERE r.tournee.id = :tourneeId
            ORDER BY r.pompe.numeroPompe ASC
            """,
            ReleveJournalierPompe.class
        )
        .setParameter("tourneeId", tourneeId)
        .getResultList();
    }

    public boolean existeParTourneeEtPompe(
        Long tourneeId,
        Long pompeId
    ) {
        Long nombre = entityManager.createQuery(
            """
            SELECT COUNT(r)
            FROM ReleveJournalierPompe r
            WHERE r.tournee.id = :tourneeId
            AND r.pompe.id = :pompeId
            """,
            Long.class
        )
        .setParameter("tourneeId", tourneeId)
        .setParameter("pompeId", pompeId)
        .getSingleResult();

        return nombre > 0;
    }

    public Optional<BigDecimal> trouverDernierIndex(
        Long pompeId,
        LocalDate avantDate
    ) {
        return entityManager.createQuery(
            """
            SELECT r.indexJourActuel
            FROM ReleveJournalierPompe r
            WHERE r.pompe.id = :pompeId
            AND r.dateReleve < :avantDate
            ORDER BY r.dateReleve DESC, r.id DESC
            """,
            BigDecimal.class
        )
        .setParameter("pompeId", pompeId)
        .setParameter("avantDate", avantDate)
        .setMaxResults(1)
        .getResultStream()
        .findFirst();
    }

    public void supprimer(
        ReleveJournalierPompe releve
    ) {
        entityManager.remove(releve);
    }
}