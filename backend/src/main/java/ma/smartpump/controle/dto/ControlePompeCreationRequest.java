package ma.smartpump.controle.dto;

public class ControlePompeCreationRequest {

    private Long tourneeId;
    private Long pompeId;

    private Double heuresFonctionnement;
    private Double cosPhi;
    private Double courant;
    private Double temperature;
    private Double vibration;
    private Double debitMesure;

    private Boolean anomalieObservee;
    private String typeAnomalie;
    private String descriptionAnomalie;
    private String graviteAnomalie;

    private String observations;

    public ControlePompeCreationRequest() {
    }

    public Long getTourneeId() {
        return tourneeId;
    }

    public void setTourneeId(Long tourneeId) {
        this.tourneeId = tourneeId;
    }

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
    }

    public Double getHeuresFonctionnement() {
        return heuresFonctionnement;
    }

    public void setHeuresFonctionnement(
        Double heuresFonctionnement
    ) {
        this.heuresFonctionnement = heuresFonctionnement;
    }

    public Double getCosPhi() {
        return cosPhi;
    }

    public void setCosPhi(Double cosPhi) {
        this.cosPhi = cosPhi;
    }

    public Double getCourant() {
        return courant;
    }

    public void setCourant(Double courant) {
        this.courant = courant;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public Double getVibration() {
        return vibration;
    }

    public void setVibration(Double vibration) {
        this.vibration = vibration;
    }

    public Double getDebitMesure() {
        return debitMesure;
    }

    public void setDebitMesure(Double debitMesure) {
        this.debitMesure = debitMesure;
    }

    public Boolean getAnomalieObservee() {
        return anomalieObservee;
    }

    public void setAnomalieObservee(
        Boolean anomalieObservee
    ) {
        this.anomalieObservee = anomalieObservee;
    }

    public String getTypeAnomalie() {
        return typeAnomalie;
    }

    public void setTypeAnomalie(String typeAnomalie) {
        this.typeAnomalie = typeAnomalie;
    }

    public String getDescriptionAnomalie() {
        return descriptionAnomalie;
    }

    public void setDescriptionAnomalie(
        String descriptionAnomalie
    ) {
        this.descriptionAnomalie = descriptionAnomalie;
    }

    public String getGraviteAnomalie() {
        return graviteAnomalie;
    }

    public void setGraviteAnomalie(
        String graviteAnomalie
    ) {
        this.graviteAnomalie = graviteAnomalie;
    }

    public String getObservations() {
        return observations;
    }

    public void setObservations(String observations) {
        this.observations = observations;
    }
}