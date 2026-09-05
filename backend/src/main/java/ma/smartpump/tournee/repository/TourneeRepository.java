package ma.smartpump.tournee.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.tournee.entity.Tournee;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class TourneeRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public List<Tournee> trouverToutes() {
        return entityManager.createQuery(
                """
                SELECT t
                FROM Tournee t
                JOIN FETCH t.station
                JOIN FETCH t.responsable
                LEFT JOIN FETCH t.agentControle
                ORDER BY t.datePrevue DESC
                """,
                Tournee.class
            )
            .getResultList();
    }

    public Optional<Tournee> trouverParId(Long id) {
        return entityManager.createQuery(
                """
                SELECT t
                FROM Tournee t
                JOIN FETCH t.station
                JOIN FETCH t.responsable
                LEFT JOIN FETCH t.agentControle
                WHERE t.id = :id
                """,
                Tournee.class
            )
            .setParameter("id", id)
            .getResultStream()
            .findFirst();
    }

    public List<Tournee> trouverParStation(Long stationId) {
        return entityManager.createQuery(
                """
                SELECT t
                FROM Tournee t
                JOIN FETCH t.station
                JOIN FETCH t.responsable
                LEFT JOIN FETCH t.agentControle
                WHERE t.station.id = :stationId
                ORDER BY t.datePrevue DESC
                """,
                Tournee.class
            )
            .setParameter("stationId", stationId)
            .getResultList();
    }

    public List<Tournee> trouverParResponsable(
        Long responsableId
    ) {
        return entityManager.createQuery(
                """
                SELECT t
                FROM Tournee t
                JOIN FETCH t.station
                JOIN FETCH t.responsable
                LEFT JOIN FETCH t.agentControle
                WHERE t.responsable.id = :responsableId
                ORDER BY t.datePrevue DESC
                """,
                Tournee.class
            )
            .setParameter(
                "responsableId",
                responsableId
            )
            .getResultList();
    }

    public List<Tournee> trouverParAgentControle(
        Long agentControleId
    ) {
        return entityManager.createQuery(
                """
                SELECT t
                FROM Tournee t
                JOIN FETCH t.station
                JOIN FETCH t.responsable
                JOIN FETCH t.agentControle
                WHERE t.agentControle.id = :agentControleId
                ORDER BY t.datePrevue DESC
                """,
                Tournee.class
            )
            .setParameter(
                "agentControleId",
                agentControleId
            )
            .getResultList();
    }

    public Tournee enregistrer(Tournee tournee) {
        entityManager.persist(tournee);
        entityManager.flush();
        return tournee;
    }

    public Tournee modifier(Tournee tournee) {
        Tournee tourneeModifiee =
            entityManager.merge(tournee);

        entityManager.flush();

        return tourneeModifiee;
    }

    public void supprimer(Tournee tournee) {
        Tournee tourneeGeree =
            entityManager.contains(tournee)
                ? tournee
                : entityManager.merge(tournee);

        entityManager.remove(tourneeGeree);
    }
}