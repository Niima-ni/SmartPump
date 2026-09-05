package ma.smartpump.suivi.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.suivi.entity.SuiviJournalierStation;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class SuiviJournalierRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public List<SuiviJournalierStation> trouverTous() {
        return entityManager
            .createQuery(
                """
                SELECT s
                FROM SuiviJournalierStation s
                JOIN FETCH s.tournee
                JOIN FETCH s.tournee.station
                LEFT JOIN FETCH s.validateur
                ORDER BY s.dateSuivi DESC, s.id DESC
                """,
                SuiviJournalierStation.class
            )
            .getResultList();
    }

    public Optional<SuiviJournalierStation> trouverParId(
        Long id
    ) {
        return entityManager
            .createQuery(
                """
                SELECT s
                FROM SuiviJournalierStation s
                JOIN FETCH s.tournee
                JOIN FETCH s.tournee.station
                LEFT JOIN FETCH s.validateur
                WHERE s.id = :id
                """,
                SuiviJournalierStation.class
            )
            .setParameter("id", id)
            .getResultStream()
            .findFirst();
    }

    public Optional<SuiviJournalierStation> trouverParTournee(
        Long tourneeId
    ) {
        return entityManager
            .createQuery(
                """
                SELECT s
                FROM SuiviJournalierStation s
                JOIN FETCH s.tournee
                JOIN FETCH s.tournee.station
                LEFT JOIN FETCH s.validateur
                WHERE s.tournee.id = :tourneeId
                """,
                SuiviJournalierStation.class
            )
            .setParameter("tourneeId", tourneeId)
            .getResultStream()
            .findFirst();
    }

    public List<SuiviJournalierStation> trouverParStation(
        Long stationId
    ) {
        return entityManager
            .createQuery(
                """
                SELECT s
                FROM SuiviJournalierStation s
                JOIN FETCH s.tournee
                JOIN FETCH s.tournee.station
                LEFT JOIN FETCH s.validateur
                WHERE s.tournee.station.id = :stationId
                ORDER BY s.dateSuivi DESC, s.id DESC
                """,
                SuiviJournalierStation.class
            )
            .setParameter("stationId", stationId)
            .getResultList();
    }

    public SuiviJournalierStation enregistrer(
        SuiviJournalierStation suivi
    ) {
        entityManager.persist(suivi);
        entityManager.flush();
        return suivi;
    }

    public SuiviJournalierStation modifier(
        SuiviJournalierStation suivi
    ) {
        SuiviJournalierStation suiviModifie =
            entityManager.merge(suivi);

        entityManager.flush();

        return suiviModifie;
    }
}