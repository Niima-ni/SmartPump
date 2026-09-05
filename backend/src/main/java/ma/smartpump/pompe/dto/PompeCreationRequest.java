package ma.smartpump.pompe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import ma.smartpump.pompe.entity.EtatPompe;

import java.time.LocalDate;

public class PompeCreationRequest {

    @NotBlank(
        message = "Le numero de la pompe est obligatoire"
    )
    @Size(
        max = 50,
        message =
            "Le numero ne doit pas depasser 50 caracteres"
    )
    private String numeroPompe;

    @NotBlank(
        message = "Le nom de la pompe est obligatoire"
    )
    @Size(
        max = 100,
        message =
            "Le nom ne doit pas depasser 100 caracteres"
    )
    private String nomPompe;

    @NotBlank(
        message = "La marque est obligatoire"
    )
    @Size(
        max = 100,
        message =
            "La marque ne doit pas depasser 100 caracteres"
    )
    private String marque;

    @NotBlank(
        message = "Le modele est obligatoire"
    )
    @Size(
        max = 100,
        message =
            "Le modele ne doit pas depasser 100 caracteres"
    )
    private String modele;

    @NotBlank(
        message = "Le type de pompe est obligatoire"
    )
    @Size(
        max = 100,
        message =
            "Le type ne doit pas depasser 100 caracteres"
    )
    private String typePompe;

    @NotNull(
        message =
            "La date d'installation est obligatoire"
    )
    @PastOrPresent(
        message =
            "La date d'installation ne peut pas etre future"
    )
    private LocalDate dateInstallation;

    @NotNull(
        message = "L'etat de la pompe est obligatoire"
    )
    private EtatPompe etatPompe;

    @NotNull(
        message = "La duree maximale est obligatoire"
    )
    @Positive(
        message =
            "La duree maximale doit etre superieure a zero"
    )
    private Double dureeMaximaleHeures;

    @NotNull(
        message = "Le debit nominal est obligatoire"
    )
    @Positive(
        message =
            "Le debit nominal doit etre superieur a zero"
    )
    private Double debitNominal;

    @NotNull(
        message =
            "La frequence de maintenance est obligatoire"
    )
    @Positive(
        message =
            "La frequence doit etre superieure a zero"
    )
    private Integer frequenceMaintenanceJours;

    @NotNull(
        message = "La station est obligatoire"
    )
    @Positive(
        message =
            "L'identifiant de la station est invalide"
    )
    private Long stationId;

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
        this.dureeMaximaleHeures =
            dureeMaximaleHeures;
    }

    public Double getDebitNominal() {
        return debitNominal;
    }

    public void setDebitNominal(
        Double debitNominal
    ) {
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
}