package ma.smartpump.intervention.dto;

import java.time.LocalDateTime;

public class InterventionCreationRequest {

    private String titre;
    private String description;
    private LocalDateTime datePrevue;
    private Long pompeId;
    private Long technicienId;
    private Long createurId;
    private Long anomalieId;

    public InterventionCreationRequest() {
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getDatePrevue() {
        return datePrevue;
    }

    public void setDatePrevue(LocalDateTime datePrevue) {
        this.datePrevue = datePrevue;
    }

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
    }

    public Long getTechnicienId() {
        return technicienId;
    }

    public void setTechnicienId(Long technicienId) {
        this.technicienId = technicienId;
    }

    public Long getCreateurId() {
        return createurId;
    }

    public void setCreateurId(Long createurId) {
        this.createurId = createurId;
    }

    public Long getAnomalieId() {
        return anomalieId;
    }

    public void setAnomalieId(Long anomalieId) {
        this.anomalieId = anomalieId;
    }
}