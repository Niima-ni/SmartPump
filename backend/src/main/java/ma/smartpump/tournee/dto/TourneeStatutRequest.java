package ma.smartpump.tournee.dto;

import ma.smartpump.tournee.entity.StatutTournee;

public class TourneeStatutRequest {

    private StatutTournee statut;
    private String observationsGenerales;

    public TourneeStatutRequest() {
    }

    public StatutTournee getStatut() {
        return statut;
    }

    public void setStatut(StatutTournee statut) {
        this.statut = statut;
    }

    public String getObservationsGenerales() {
        return observationsGenerales;
    }

    public void setObservationsGenerales(
        String observationsGenerales
    ) {
        this.observationsGenerales = observationsGenerales;
    }
}