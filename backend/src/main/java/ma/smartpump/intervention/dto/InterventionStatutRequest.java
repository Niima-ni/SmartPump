package ma.smartpump.intervention.dto;

import ma.smartpump.intervention.entity.StatutIntervention;

public class InterventionStatutRequest {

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

    public InterventionStatutRequest() {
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
}