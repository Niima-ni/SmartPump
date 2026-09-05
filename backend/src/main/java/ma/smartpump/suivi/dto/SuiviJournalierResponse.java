package ma.smartpump.suivi.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class SuiviJournalierResponse {

    private Long id;
    private Long tourneeId;
    private String titreTournee;
    private Long stationId;
    private String nomStation;
    private LocalDate dateSuivi;
    private Double indexCompteurPrecedent;
    private Double indexCompteurActuel;
    private Double energieActiveConsommee;
    private Double energieReactive;
    private Double tempsMarcheTotal;
    private Double volumeEauPompee;
    private Boolean volumeEstime;
    private String observations;
    private String evenementsParticuliers;
    private Long validateurId;
    private String nomValidateur;
    private LocalDateTime dateValidation;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;

    public SuiviJournalierResponse() {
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

    public LocalDate getDateSuivi() {
        return dateSuivi;
    }

    public void setDateSuivi(LocalDate dateSuivi) {
        this.dateSuivi = dateSuivi;
    }

    public Double getIndexCompteurPrecedent() {
        return indexCompteurPrecedent;
    }

    public void setIndexCompteurPrecedent(
        Double indexCompteurPrecedent
    ) {
        this.indexCompteurPrecedent =
            indexCompteurPrecedent;
    }

    public Double getIndexCompteurActuel() {
        return indexCompteurActuel;
    }

    public void setIndexCompteurActuel(
        Double indexCompteurActuel
    ) {
        this.indexCompteurActuel = indexCompteurActuel;
    }

    public Double getEnergieActiveConsommee() {
        return energieActiveConsommee;
    }

    public void setEnergieActiveConsommee(
        Double energieActiveConsommee
    ) {
        this.energieActiveConsommee =
            energieActiveConsommee;
    }

    public Double getEnergieReactive() {
        return energieReactive;
    }

    public void setEnergieReactive(Double energieReactive) {
        this.energieReactive = energieReactive;
    }

    public Double getTempsMarcheTotal() {
        return tempsMarcheTotal;
    }

    public void setTempsMarcheTotal(
        Double tempsMarcheTotal
    ) {
        this.tempsMarcheTotal = tempsMarcheTotal;
    }

    public Double getVolumeEauPompee() {
        return volumeEauPompee;
    }

    public void setVolumeEauPompee(
        Double volumeEauPompee
    ) {
        this.volumeEauPompee = volumeEauPompee;
    }

    public Boolean getVolumeEstime() {
        return volumeEstime;
    }

    public void setVolumeEstime(Boolean volumeEstime) {
        this.volumeEstime = volumeEstime;
    }

    public String getObservations() {
        return observations;
    }

    public void setObservations(String observations) {
        this.observations = observations;
    }

    public String getEvenementsParticuliers() {
        return evenementsParticuliers;
    }

    public void setEvenementsParticuliers(
        String evenementsParticuliers
    ) {
        this.evenementsParticuliers =
            evenementsParticuliers;
    }

    public Long getValidateurId() {
        return validateurId;
    }

    public void setValidateurId(Long validateurId) {
        this.validateurId = validateurId;
    }

    public String getNomValidateur() {
        return nomValidateur;
    }

    public void setNomValidateur(String nomValidateur) {
        this.nomValidateur = nomValidateur;
    }

    public LocalDateTime getDateValidation() {
        return dateValidation;
    }

    public void setDateValidation(
        LocalDateTime dateValidation
    ) {
        this.dateValidation = dateValidation;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(
        LocalDateTime dateCreation
    ) {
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