package ma.smartpump.station.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.station.entity.StationPompage;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class StationRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public List<StationPompage> trouverToutes() {
        return entityManager.createQuery(
            """
            SELECT s
            FROM StationPompage s
            ORDER BY s.nomStation
            """,
            StationPompage.class
        ).getResultList();
    }

    public Optional<StationPompage> trouverParId(Long id) {
        return Optional.ofNullable(
            entityManager.find(StationPompage.class, id)
        );
    }

    public boolean existeParNom(String nomStation) {
        Long nombre = entityManager.createQuery(
            """
            SELECT COUNT(s)
            FROM StationPompage s
            WHERE LOWER(s.nomStation) = LOWER(:nomStation)
            """,
            Long.class
        )
        .setParameter("nomStation", nomStation.trim())
        .getSingleResult();

        return nombre > 0;
    }

    public boolean existeParNomSaufId(
        String nomStation,
        Long id
    ) {
        Long nombre = entityManager.createQuery(
            """
            SELECT COUNT(s)
            FROM StationPompage s
            WHERE LOWER(s.nomStation) = LOWER(:nomStation)
            AND s.id <> :id
            """,
            Long.class
        )
        .setParameter("nomStation", nomStation.trim())
        .setParameter("id", id)
        .getSingleResult();

        return nombre > 0;
    }

    public void enregistrer(StationPompage station) {
        entityManager.persist(station);
    }

    public void supprimer(StationPompage station) {
        entityManager.remove(station);
    }
}