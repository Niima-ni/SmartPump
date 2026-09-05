package ma.smartpump.controle.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.controle.dto.ControlePompeResponse;
import ma.smartpump.controle.entity.ControlePompe;

@ApplicationScoped
public class ControlePompeMapper {

    public ControlePompeResponse versResponse(
        ControlePompe controle
    ) {
        if (controle == null) {
            return null;
        }

        ControlePompeResponse response =
            new ControlePompeResponse();

        response.setId(controle.getId());

        response.setHeuresFonctionnement(
            controle.getHeuresFonctionnement()
        );
        response.setCosPhi(controle.getCosPhi());
        response.setCourant(controle.getCourant());
        response.setTemperature(controle.getTemperature());
        response.setVibration(controle.getVibration());
        response.setDebitMesure(controle.getDebitMesure());

        response.setAnomalieObservee(
            controle.getAnomalieObservee()
        );
        response.setTypeAnomalie(
            controle.getTypeAnomalie()
        );
        response.setDescriptionAnomalie(
            controle.getDescriptionAnomalie()
        );
        response.setGraviteAnomalie(
            controle.getGraviteAnomalie()
        );

        response.setObservations(
            controle.getObservations()
        );
        response.setDateControle(
            controle.getDateControle()
        );

        if (controle.getTournee() != null) {
            response.setTourneeId(
                controle.getTournee().getId()
            );
            response.setTitreTournee(
                controle.getTournee().getTitre()
            );

            if (controle.getTournee().getStation() != null) {
                response.setStationId(
                    controle
                        .getTournee()
                        .getStation()
                        .getId()
                );
                response.setNomStation(
                    controle
                        .getTournee()
                        .getStation()
                        .getNomStation()
                );
            }

            if (
                controle.getTournee().getAgentControle()
                    != null
            ) {
                response.setAgentControleId(
                    controle
                        .getTournee()
                        .getAgentControle()
                        .getId()
                );
            }
        }

        if (controle.getPompe() != null) {
            response.setPompeId(
                controle.getPompe().getId()
            );
            response.setNumeroPompe(
                controle.getPompe().getNumeroPompe()
            );
            response.setNomPompe(
                controle.getPompe().getNomPompe()
            );
        }

        return response;
    }
}