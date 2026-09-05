package ma.smartpump.anomalie.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.anomalie.dto.AnomalieResponse;
import ma.smartpump.anomalie.entity.Anomalie;

@ApplicationScoped
public class AnomalieMapper {

    public AnomalieResponse versResponse(
        Anomalie anomalie
    ) {
        AnomalieResponse response =
            new AnomalieResponse();

        response.setId(anomalie.getId());
        response.setTitre(anomalie.getTitre());
        response.setDescription(anomalie.getDescription());

        response.setTypeDetection(
            anomalie.getTypeDetection()
        );

        response.setGravite(anomalie.getGravite());
        response.setStatut(anomalie.getStatut());

        response.setValeurMesuree(
            anomalie.getValeurMesuree()
        );

        response.setValeurSeuil(
            anomalie.getValeurSeuil()
        );

        response.setUnite(anomalie.getUnite());

        if (anomalie.getPompe() != null) {
            response.setPompeId(
                anomalie.getPompe().getId()
            );

            response.setNumeroPompe(
                anomalie.getPompe().getNumeroPompe()
            );

            response.setNomPompe(
                anomalie.getPompe().getNomPompe()
            );
        }

        if (anomalie.getTournee() != null) {
            response.setTourneeId(
                anomalie.getTournee().getId()
            );
        }

        if (anomalie.getControle() != null) {
            response.setControleId(
                anomalie.getControle().getId()
            );
        }

        if (anomalie.getIntervention() != null) {
            response.setInterventionId(
                anomalie.getIntervention().getId()
            );
        }

        response.setDateDetection(
            anomalie.getDateDetection()
        );

        response.setDateModification(
            anomalie.getDateModification()
        );

        return response;
    }
}