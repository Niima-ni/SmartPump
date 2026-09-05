package ma.smartpump.suivi.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.suivi.dto.SuiviJournalierResponse;
import ma.smartpump.suivi.entity.SuiviJournalierStation;

@ApplicationScoped
public class SuiviJournalierMapper {

    public SuiviJournalierResponse versResponse(
        SuiviJournalierStation suivi
    ) {
        if (suivi == null) {
            return null;
        }

        SuiviJournalierResponse response =
            new SuiviJournalierResponse();

        response.setId(suivi.getId());
        response.setDateSuivi(suivi.getDateSuivi());

        response.setIndexCompteurPrecedent(
            suivi.getIndexCompteurPrecedent()
        );
        response.setIndexCompteurActuel(
            suivi.getIndexCompteurActuel()
        );
        response.setEnergieActiveConsommee(
            suivi.getEnergieActiveConsommee()
        );
        response.setEnergieReactive(
            suivi.getEnergieReactive()
        );
        response.setTempsMarcheTotal(
            suivi.getTempsMarcheTotal()
        );
        response.setVolumeEauPompee(
            suivi.getVolumeEauPompee()
        );
        response.setVolumeEstime(
            suivi.getVolumeEstime()
        );

        response.setObservations(
            suivi.getObservations()
        );
        response.setEvenementsParticuliers(
            suivi.getEvenementsParticuliers()
        );

        response.setDateValidation(
            suivi.getDateValidation()
        );
        response.setDateCreation(
            suivi.getDateCreation()
        );
        response.setDateModification(
            suivi.getDateModification()
        );

        if (suivi.getTournee() != null) {
            response.setTourneeId(
                suivi.getTournee().getId()
            );
            response.setTitreTournee(
                suivi.getTournee().getTitre()
            );

            if (suivi.getTournee().getStation() != null) {
                response.setStationId(
                    suivi
                        .getTournee()
                        .getStation()
                        .getId()
                );
                response.setNomStation(
                    suivi
                        .getTournee()
                        .getStation()
                        .getNomStation()
                );
            }
        }

        if (suivi.getValidateur() != null) {
            response.setValidateurId(
                suivi.getValidateur().getId()
            );
           response.setNomValidateur(
    suivi.getValidateur().getPrenom()
        + " "
        + suivi.getValidateur().getNom()
);
        }

        return response;
    }
}