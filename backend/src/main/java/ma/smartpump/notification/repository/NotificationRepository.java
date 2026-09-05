package ma.smartpump.notification.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.notification.entity.Notification;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class NotificationRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public void enregistrer(Notification notification) {
        entityManager.persist(notification);
    }

    public List<Notification> trouverParDestinataire(
        Long destinataireId
    ) {
        return entityManager.createQuery(
                """
                SELECT n
                FROM Notification n
                JOIN FETCH n.destinataire
                WHERE n.destinataire.id = :destinataireId
                ORDER BY n.dateCreation DESC
                """,
                Notification.class
            )
            .setParameter("destinataireId", destinataireId)
            .getResultList();
    }

    public Optional<Notification> trouverParIdEtDestinataire(
        Long id,
        Long destinataireId
    ) {
        return entityManager.createQuery(
                """
                SELECT n
                FROM Notification n
                JOIN FETCH n.destinataire
                WHERE n.id = :id
                AND n.destinataire.id = :destinataireId
                """,
                Notification.class
            )
            .setParameter("id", id)
            .setParameter("destinataireId", destinataireId)
            .getResultStream()
            .findFirst();
    }

    public long compterNonLues(Long destinataireId) {
        return entityManager.createQuery(
                """
                SELECT COUNT(n)
                FROM Notification n
                WHERE n.destinataire.id = :destinataireId
                AND n.lue = false
                """,
                Long.class
            )
            .setParameter("destinataireId", destinataireId)
            .getSingleResult();
    }

    public int marquerToutesCommeLues(Long destinataireId) {
        return entityManager.createQuery(
                """
                UPDATE Notification n
                SET n.lue = true
                WHERE n.destinataire.id = :destinataireId
                AND n.lue = false
                """
            )
            .setParameter("destinataireId", destinataireId)
            .executeUpdate();
    }

    public boolean existeParCleUnique(String cleUnique) {
        Long nombre = entityManager.createQuery(
                """
                SELECT COUNT(n)
                FROM Notification n
                WHERE n.cleUnique = :cleUnique
                """,
                Long.class
            )
            .setParameter("cleUnique", cleUnique)
            .getSingleResult();

        return nombre > 0;
    }

    public int supprimerPourPompe(Long pompeId) {
        int nombre = entityManager.createQuery(
            """
            DELETE FROM Notification n
            WHERE n.referenceType = 'POMPE'
              AND n.referenceId = :pompeId
            """
        ).setParameter("pompeId", pompeId).executeUpdate();

        nombre += entityManager.createQuery(
            """
            DELETE FROM Notification n
            WHERE n.referenceType = 'ANOMALIE'
              AND n.referenceId IN (
                  SELECT a.id FROM Anomalie a
                  WHERE a.pompe.id = :pompeId
              )
            """
        ).setParameter("pompeId", pompeId).executeUpdate();

        nombre += entityManager.createQuery(
            """
            DELETE FROM Notification n
            WHERE n.referenceType = 'INTERVENTION'
              AND n.referenceId IN (
                  SELECT i.id FROM Intervention i
                  WHERE i.pompe.id = :pompeId
              )
            """
        ).setParameter("pompeId", pompeId).executeUpdate();

        return nombre;
    }

    public int supprimerParReference(
        String referenceType,
        Long referenceId
    ) {
        return entityManager.createQuery(
            """
            DELETE FROM Notification n
            WHERE n.referenceType = :referenceType
              AND n.referenceId = :referenceId
            """
        )
        .setParameter("referenceType", referenceType)
        .setParameter("referenceId", referenceId)
        .executeUpdate();
    }
}