package ma.smartpump.tournee.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.tournee.dto.TourneeResponse;
import ma.smartpump.tournee.entity.Tournee;

@ApplicationScoped
public class TourneeMapper {

    public TourneeResponse versResponse(Tournee tournee) {
        if (tournee == null) {
            return null;
        }

        TourneeResponse response = new TourneeResponse();

        response.setId(tournee.getId());
        response.setTitre(tournee.getTitre());
        response.setDatePrevue(tournee.getDatePrevue());
        response.setDateDebut(tournee.getDateDebut());
        response.setDateFin(tournee.getDateFin());
        response.setStatut(tournee.getStatut());
        response.setObservationsGenerales(
            tournee.getObservationsGenerales()
        );
        response.setDateCreation(tournee.getDateCreation());
        response.setDateModification(
            tournee.getDateModification()
        );

        if (tournee.getStation() != null) {
            response.setStationId(
                tournee.getStation().getId()
            );
            response.setNomStation(
                tournee.getStation().getNomStation()
            );
        }

        if (tournee.getResponsable() != null) {
            response.setResponsableId(
                tournee.getResponsable().getId()
            );
            response.setNomResponsable(
                tournee.getResponsable().getNom()
            );
            response.setPrenomResponsable(
                tournee.getResponsable().getPrenom()
            );
        }

        if (tournee.getAgentControle() != null) {
            response.setAgentControleId(
                tournee.getAgentControle().getId()
            );
            response.setNomAgentControle(
                tournee.getAgentControle().getNom()
            );
            response.setPrenomAgentControle(
                tournee.getAgentControle().getPrenom()
            );
        }

        return response;
    }
}