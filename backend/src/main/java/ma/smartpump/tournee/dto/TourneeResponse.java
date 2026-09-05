package ma.smartpump.tournee.dto;

import ma.smartpump.tournee.entity.StatutTournee;

import java.time.LocalDateTime;

public class TourneeResponse {

    private Long id;
    private String titre;
    private LocalDateTime datePrevue;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private StatutTournee statut;
    private String observationsGenerales;

    private Long stationId;
    private String nomStation;

    private Long responsableId;
    private String nomResponsable;
    private String prenomResponsable;

    private Long AgentControleId;
    private String nomAgentControle;
    private String prenomAgentControle;

    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;

    public TourneeResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDateTime getDateDebut() {
        return dateDebut;
    }

    public void setDateDebut(LocalDateTime dateDebut) {
        this.dateDebut = dateDebut;
    }

    public LocalDateTime getDateFin() {
        return dateFin;
    }

    public void setDateFin(LocalDateTime dateFin) {
        this.dateFin = dateFin;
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

    public Long getResponsableId() {
        return responsableId;
    }

    public void setResponsableId(Long responsableId) {
        this.responsableId = responsableId;
    }

    public String getNomResponsable() {
        return nomResponsable;
    }

    public void setNomResponsable(String nomResponsable) {
        this.nomResponsable = nomResponsable;
    }

    public String getPrenomResponsable() {
        return prenomResponsable;
    }

    public void setPrenomResponsable(
        String prenomResponsable
    ) {
        this.prenomResponsable = prenomResponsable;
    }

    public Long getAgentControleId() {
        return AgentControleId;
    }

    public void setAgentControleId(Long AgentControleId) {
        this.AgentControleId = AgentControleId;
    }

    public String getNomAgentControle() {
        return nomAgentControle;
    }

    public void setNomAgentControle(String nomAgentControle) {
        this.nomAgentControle = nomAgentControle;
    }

    public String getPrenomAgentControle() {
        return prenomAgentControle;
    }

    public void setPrenomAgentControle(
        String prenomAgentControle
    ) {
        this.prenomAgentControle = prenomAgentControle;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(LocalDateTime dateCreation) {
        this.dateCreation = dateCreation;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }

    public void setDateModification(
        LocalDateTime dateModification
    ) {
        this.dateModification = dateModification;
    }
}