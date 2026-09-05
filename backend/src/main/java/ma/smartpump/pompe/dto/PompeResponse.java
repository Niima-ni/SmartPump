package ma.smartpump.pompe.dto;

import ma.smartpump.pompe.entity.EtatPompe;

import java.time.LocalDate;

public class PompeResponse {

    private Long id;
    private String numeroPompe;
    private String nomPompe;
    private String marque;
    private String modele;
    private String typePompe;
    private LocalDate dateInstallation;
    private EtatPompe etatPompe;
    private Double dureeMaximaleHeures;
    private Double seuilPreventifHeures;
    private Double heuresFonctionnementActuelles;
    private Double debitNominal;
    private Integer frequenceMaintenanceJours;
    private Long stationId;
    private String nomStation;
    private String photoUrl;
    private LocalDate dateRetrait;
    private String motifRemplacement;
    private Long remplaceeParId;
    private String remplaceeParNumero;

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

    public String getTypePompe() {
        return typePompe;
    }

    public void setTypePompe(String typePompe) {
        this.typePompe = typePompe;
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

    public Double getDureeMaximaleHeures() {
        return dureeMaximaleHeures;
    }

    public void setDureeMaximaleHeures(
        Double dureeMaximaleHeures
    ) {
        this.dureeMaximaleHeures = dureeMaximaleHeures;
    }

    public Double getSeuilPreventifHeures() {
        return seuilPreventifHeures;
    }

    public void setSeuilPreventifHeures(
        Double seuilPreventifHeures
    ) {
        this.seuilPreventifHeures = seuilPreventifHeures;
    }

    public Double getHeuresFonctionnementActuelles() {
        return heuresFonctionnementActuelles;
    }

    public void setHeuresFonctionnementActuelles(
        Double heuresFonctionnementActuelles
    ) {
        this.heuresFonctionnementActuelles =
            heuresFonctionnementActuelles;
    }

    public Double getDebitNominal() {
        return debitNominal;
    }

    public void setDebitNominal(Double debitNominal) {
        this.debitNominal = debitNominal;
    }

    public Integer getFrequenceMaintenanceJours() {
        return frequenceMaintenanceJours;
    }

    public void setFrequenceMaintenanceJours(
        Integer frequenceMaintenanceJours
    ) {
        this.frequenceMaintenanceJours =
            frequenceMaintenanceJours;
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

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public LocalDate getDateRetrait() {
        return dateRetrait;
    }

    public void setDateRetrait(LocalDate dateRetrait) {
        this.dateRetrait = dateRetrait;
    }

    public String getMotifRemplacement() {
        return motifRemplacement;
    }

    public void setMotifRemplacement(
        String motifRemplacement
    ) {
        this.motifRemplacement = motifRemplacement;
    }

    public Long getRemplaceeParId() {
        return remplaceeParId;
    }

    public void setRemplaceeParId(Long remplaceeParId) {
        this.remplaceeParId = remplaceeParId;
    }

    public String getRemplaceeParNumero() {
        return remplaceeParNumero;
    }

    public void setRemplaceeParNumero(
        String remplaceeParNumero
    ) {
        this.remplaceeParNumero = remplaceeParNumero;
    }
}