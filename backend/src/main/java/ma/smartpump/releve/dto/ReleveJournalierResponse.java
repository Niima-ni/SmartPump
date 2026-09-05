package ma.smartpump.releve.dto;

import ma.smartpump.releve.entity.NiveauCosPhi;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReleveJournalierResponse {

    private Long id;
    private LocalDate dateReleve;
    private BigDecimal indexJourPrecedent;
    private BigDecimal indexJourActuel;
    private BigDecimal tempsMarche;
    private BigDecimal cosPhi;
    private NiveauCosPhi niveauCosPhi;
    private String observation;

    private Long pompeId;
    private String numeroPompe;
    private String nomPompe;

    private Long stationId;
    private String nomStation;

    private Long tourneeId;
    private String titreTournee;

    private Long agentControleId;
    private String nomAgentControle;
    private String prenomAgentControle;

    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getDateReleve() {
        return dateReleve;
    }

    public void setDateReleve(LocalDate dateReleve) {
        this.dateReleve = dateReleve;
    }

    public BigDecimal getIndexJourPrecedent() {
        return indexJourPrecedent;
    }

    public void setIndexJourPrecedent(
        BigDecimal indexJourPrecedent
    ) {
        this.indexJourPrecedent = indexJourPrecedent;
    }

    public BigDecimal getIndexJourActuel() {
        return indexJourActuel;
    }

    public void setIndexJourActuel(
        BigDecimal indexJourActuel
    ) {
        this.indexJourActuel = indexJourActuel;
    }

    public BigDecimal getTempsMarche() {
        return tempsMarche;
    }

    public void setTempsMarche(BigDecimal tempsMarche) {
        this.tempsMarche = tempsMarche;
    }

    public BigDecimal getCosPhi() {
        return cosPhi;
    }

    public void setCosPhi(BigDecimal cosPhi) {
        this.cosPhi = cosPhi;
    }

    public NiveauCosPhi getNiveauCosPhi() {
        return niveauCosPhi;
    }

    public void setNiveauCosPhi(
        NiveauCosPhi niveauCosPhi
    ) {
        this.niveauCosPhi = niveauCosPhi;
    }

    public String getObservation() {
        return observation;
    }

    public void setObservation(String observation) {
        this.observation = observation;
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

    public Long getAgentControleId() {
        return agentControleId;
    }

    public void setAgentControleId(
        Long agentControleId
    ) {
        this.agentControleId = agentControleId;
    }

    public String getNomAgentControle() {
        return nomAgentControle;
    }

    public void setNomAgentControle(
        String nomAgentControle
    ) {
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