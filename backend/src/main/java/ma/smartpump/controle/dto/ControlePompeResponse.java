package ma.smartpump.controle.dto;

import java.time.LocalDateTime;

public class ControlePompeResponse {

    private Long id;

    private Long tourneeId;
    private String titreTournee;

    private Long stationId;
    private String nomStation;

    private Long agentControleId;

    private Long pompeId;
    private String numeroPompe;
    private String nomPompe;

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
    private LocalDateTime dateControle;

    public ControlePompeResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTourneeId() {
        return tourneeId;
    }

    public void setTourneeId(Long tourneeId) {
        this.tourneeId = tourneeId;
    }

    public String getTitreTournee() {
        return titreTournee;
    }

    public void setTitreTournee(String titreTournee) {
        this.titreTournee = titreTournee;
    }

    public Long getStationId() {
        return stationId;
    }

    public void setStationId(Long stationId) {
        this.stationId = stationId;
    }

    public String getNomStation() {
        return nomStation;
    }

    public void setNomStation(String nomStation) {
        this.nomStation = nomStation;
    }

    public Long getAgentControleId() {
        return agentControleId;
    }

    public void setAgentControleId(Long agentControleId) {
        this.agentControleId = agentControleId;
    }

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
    }

    public String getNumeroPompe() {
        return numeroPompe;
    }

    public void setNumeroPompe(String numeroPompe) {
        this.numeroPompe = numeroPompe;
    }

    public String getNomPompe() {
        return nomPompe;
    }

    public void setNomPompe(String nomPompe) {
        this.nomPompe = nomPompe;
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

    public LocalDateTime getDateControle() {
        return dateControle;
    }

    public void setDateControle(
        LocalDateTime dateControle
    ) {
        this.dateControle = dateControle;
    }
}