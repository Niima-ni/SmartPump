package ma.smartpump.controle.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.controle.entity.ControlePompe;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class ControlePompeRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public List<ControlePompe> trouverTous() {
        return entityManager.createQuery(
                """
                SELECT c
                FROM ControlePompe c
                JOIN FETCH c.tournee
                JOIN FETCH c.tournee.station
                JOIN FETCH c.pompe
                ORDER BY c.dateControle DESC
                """,
                ControlePompe.class
            )
            .getResultList();
    }

    public Optional<ControlePompe> trouverParId(Long id) {
        return entityManager.createQuery(
                """
                SELECT c
                FROM ControlePompe c
                JOIN FETCH c.tournee
                JOIN FETCH c.tournee.station
                JOIN FETCH c.pompe
                WHERE c.id = :id
                """,
                ControlePompe.class
            )
            .setParameter("id", id)
            .getResultStream()
            .findFirst();
    }

    public List<ControlePompe> trouverParTournee(
        Long tourneeId
    ) {
        return entityManager.createQuery(
                """
                SELECT c
                FROM ControlePompe c
                JOIN FETCH c.tournee
                JOIN FETCH c.tournee.station
                JOIN FETCH c.pompe
                WHERE c.tournee.id = :tourneeId
                ORDER BY c.dateControle ASC
                """,
                ControlePompe.class
            )
            .setParameter("tourneeId", tourneeId)
            .getResultList();
    }

    public Optional<ControlePompe> trouverParTourneeEtPompe(
        Long tourneeId,
        Long pompeId
    ) {
        return entityManager.createQuery(
                """
                SELECT c
                FROM ControlePompe c
                WHERE c.tournee.id = :tourneeId
                AND c.pompe.id = :pompeId
                """,
                ControlePompe.class
            )
            .setParameter("tourneeId", tourneeId)
            .setParameter("pompeId", pompeId)
            .getResultStream()
            .findFirst();
    }

    public long compterParTournee(Long tourneeId) {
        return entityManager.createQuery(
                """
                SELECT COUNT(c)
                FROM ControlePompe c
                WHERE c.tournee.id = :tourneeId
                """,
                Long.class
            )
            .setParameter("tourneeId", tourneeId)
            .getSingleResult();
    }

    public ControlePompe enregistrer(
        ControlePompe controle
    ) {
        entityManager.persist(controle);
        entityManager.flush();

        return controle;
    }

    public ControlePompe modifier(
        ControlePompe controle
    ) {
        ControlePompe controleModifie =
            entityManager.merge(controle);

        entityManager.flush();

        return controleModifie;
    }

    public void supprimer(ControlePompe controle) {
        ControlePompe controleGere =
            entityManager.contains(controle)
                ? controle
                : entityManager.merge(controle);

        entityManager.remove(controleGere);
    }
}