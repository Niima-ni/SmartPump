package ma.smartpump.intervention.dto;

import ma.smartpump.intervention.entity.StatutIntervention;

import java.time.LocalDateTime;

public class InterventionResponse {

    private Long id;
    private String titre;
    private String description;
    private LocalDateTime datePrevue;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private StatutIntervention statut;
    private String compteRendu;

    private String diagnostic;
    private String travauxRealises;
    private String outilsUtilises;
    private String piecesRemplacees;
    private String mesuresAvant;
    private String mesuresApres;
    private String anomaliesObservees;
    private String recommandations;
    private String etatFinalPompe;

    private Long pompeId;
    private String nomPompe;

    private Long technicienId;
    private String nomTechnicien;

    private Long createurId;
    private String nomCreateur;

    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;

    public InterventionResponse() {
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

    public StatutIntervention getStatut() {
        return statut;
    }

    public void setStatut(StatutIntervention statut) {
        this.statut = statut;
    }

    public String getCompteRendu() {
        return compteRendu;
    }

    public void setCompteRendu(String compteRendu) {
        this.compteRendu = compteRendu;
    }

    public String getDiagnostic() {
        return diagnostic;
    }

    public void setDiagnostic(String diagnostic) {
        this.diagnostic = diagnostic;
    }

    public String getTravauxRealises() {
        return travauxRealises;
    }

    public void setTravauxRealises(String travauxRealises) {
        this.travauxRealises = travauxRealises;
    }

    public String getOutilsUtilises() {
        return outilsUtilises;
    }

    public void setOutilsUtilises(String outilsUtilises) {
        this.outilsUtilises = outilsUtilises;
    }

    public String getPiecesRemplacees() {
        return piecesRemplacees;
    }

    public void setPiecesRemplacees(String piecesRemplacees) {
        this.piecesRemplacees = piecesRemplacees;
    }

    public String getMesuresAvant() {
        return mesuresAvant;
    }

    public void setMesuresAvant(String mesuresAvant) {
        this.mesuresAvant = mesuresAvant;
    }

    public String getMesuresApres() {
        return mesuresApres;
    }

    public void setMesuresApres(String mesuresApres) {
        this.mesuresApres = mesuresApres;
    }

    public String getAnomaliesObservees() {
        return anomaliesObservees;
    }

    public void setAnomaliesObservees(String anomaliesObservees) {
        this.anomaliesObservees = anomaliesObservees;
    }

    public String getRecommandations() {
        return recommandations;
    }

    public void setRecommandations(String recommandations) {
        this.recommandations = recommandations;
    }

    public String getEtatFinalPompe() {
        return etatFinalPompe;
    }

    public void setEtatFinalPompe(String etatFinalPompe) {
        this.etatFinalPompe = etatFinalPompe;
    }

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
    }

    public String getNomPompe() {
        return nomPompe;
    }

    public void setNomPompe(String nomPompe) {
        this.nomPompe = nomPompe;
    }

    public Long getTechnicienId() {
        return technicienId;
    }

    public void setTechnicienId(Long technicienId) {
        this.technicienId = technicienId;
    }

    public String getNomTechnicien() {
        return nomTechnicien;
    }

    public void setNomTechnicien(String nomTechnicien) {
        this.nomTechnicien = nomTechnicien;
    }

    public Long getCreateurId() {
        return createurId;
    }

    public void setCreateurId(Long createurId) {
        this.createurId = createurId;
    }

    public String getNomCreateur() {
        return nomCreateur;
    }

    public void setNomCreateur(String nomCreateur) {
        this.nomCreateur = nomCreateur;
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

    public void setDateModification(LocalDateTime dateModification) {
        this.dateModification = dateModification;
    }
}