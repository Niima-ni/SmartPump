package ma.smartpump.pompe.dto;

import ma.smartpump.pompe.entity.EtatPompe;

import java.time.LocalDate;

public class PompeResponse {

    private Long id;
    private String numeroPompe;
    private String nomPompe;
    private String marque;
    private String modele;
    private LocalDate dateInstallation;
    private EtatPompe etatPompe;
    private Double dureeFonctionnement;
    private Double debit;
    private Long stationId;
    private String nomStation;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getMarque() {
        return marque;
    }

    public void setMarque(String marque) {
        this.marque = marque;
    }

    public String getModele() {
        return modele;
    }

    public void setModele(String modele) {
        this.modele = modele;
    }

    public LocalDate getDateInstallation() {
        return dateInstallation;
    }

    public void setDateInstallation(
        LocalDate dateInstallation
    ) {
        this.dateInstallation = dateInstallation;
    }

    public EtatPompe getEtatPompe() {
        return etatPompe;
    }

    public void setEtatPompe(EtatPompe etatPompe) {
        this.etatPompe = etatPompe;
    }

    public Double getDureeFonctionnement() {
        return dureeFonctionnement;
    }

    public void setDureeFonctionnement(
        Double dureeFonctionnement
    ) {
        this.dureeFonctionnement = dureeFonctionnement;
    }

    public Double getDebit() {
        return debit;
    }

    public void setDebit(Double debit) {
        this.debit = debit;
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
}