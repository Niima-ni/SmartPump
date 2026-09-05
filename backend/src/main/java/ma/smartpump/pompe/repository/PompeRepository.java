package ma.smartpump.pompe.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.entity.EtatPompe;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class PompeRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public List<Pompe> trouverToutes() {
        return entityManager.createQuery(
            """
            SELECT p
            FROM Pompe p
            JOIN FETCH p.station
            ORDER BY p.numeroPompe
            """,
            Pompe.class
        ).getResultList();
    }

    public List<Pompe> trouverToutesActives() {
        return entityManager.createQuery(
            """
            SELECT p FROM Pompe p
            JOIN FETCH p.station
            WHERE p.etatPompe <> :etatRemplacee
            ORDER BY p.numeroPompe
            """, Pompe.class
        )
        .setParameter("etatRemplacee", EtatPompe.REMPLACEE)
        .getResultList();
    }

    public List<Pompe> trouverActivesParStationId(Long stationId) {
        return entityManager.createQuery(
            """
            SELECT p FROM Pompe p
            JOIN FETCH p.station
            WHERE p.station.id = :stationId
              AND p.etatPompe <> :etatRemplacee
            ORDER BY p.numeroPompe
            """, Pompe.class
        )
        .setParameter("stationId", stationId)
        .setParameter("etatRemplacee", EtatPompe.REMPLACEE)
        .getResultList();
    }

    public List<Pompe> trouverParStationId(
        Long stationId
    ) {
        return entityManager.createQuery(
            """
            SELECT p
            FROM Pompe p
            JOIN FETCH p.station
            WHERE p.station.id = :stationId
            ORDER BY p.numeroPompe
            """,
            Pompe.class
        )
        .setParameter("stationId", stationId)
        .getResultList();
    }

    public List<Pompe> trouverParStation(Long stationId) {
        return trouverActivesParStationId(stationId);
    }

    public Optional<Pompe> trouverParId(Long id) {
        return entityManager.createQuery(
            """
            SELECT p
            FROM Pompe p
            JOIN FETCH p.station
            WHERE p.id = :id
            """,
            Pompe.class
        )
        .setParameter("id", id)
        .getResultStream()
        .findFirst();
    }

    public boolean existeParNumero(String numeroPompe) {
        Long nombre = entityManager.createQuery(
            """
            SELECT COUNT(p)
            FROM Pompe p
            WHERE LOWER(p.numeroPompe) =
                  LOWER(:numeroPompe)
            """,
            Long.class
        )
        .setParameter(
            "numeroPompe",
            numeroPompe.trim()
        )
        .getSingleResult();

        return nombre > 0;
    }

    public boolean existeParNumeroSaufId(
        String numeroPompe,
        Long id
    ) {
        Long nombre = entityManager.createQuery(
            """
            SELECT COUNT(p)
            FROM Pompe p
            WHERE LOWER(p.numeroPompe) =
                  LOWER(:numeroPompe)
            AND p.id <> :id
            """,
            Long.class
        )
        .setParameter(
            "numeroPompe",
            numeroPompe.trim()
        )
        .setParameter("id", id)
        .getSingleResult();

        return nombre > 0;
    }

    public void enregistrer(Pompe pompe) {
        entityManager.persist(pompe);
    }

    public void supprimer(Pompe pompe) {
        entityManager.remove(pompe);
    }
}