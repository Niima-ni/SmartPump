package ma.smartpump.tournee.dto;

import java.time.LocalDateTime;

public class TourneeCreationRequest {

    private String titre;
    private LocalDateTime datePrevue;
    private Long stationId;
    private Long responsableId;
    private String observationsGenerales;

    public TourneeCreationRequest() {
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public LocalDateTime getDatePrevue() {
        return datePrevue;
    }

    public void setDatePrevue(LocalDateTime datePrevue) {
        this.datePrevue = datePrevue;
    }

    public Long getStationId() {
        return stationId;
    }

    public void setStationId(Long stationId) {
        this.stationId = stationId;
    }

    public Long getResponsableId() {
        return responsableId;
    }

    public void setResponsableId(Long responsableId) {
        this.responsableId = responsableId;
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