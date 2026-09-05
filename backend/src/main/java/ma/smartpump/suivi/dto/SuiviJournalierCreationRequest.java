package ma.smartpump.suivi.dto;

import java.time.LocalDate;

public class SuiviJournalierCreationRequest {

    private Long tourneeId;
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

    public SuiviJournalierCreationRequest() {
    }

    public Long getTourneeId() {
        return tourneeId;
    }

    public void setTourneeId(Long tourneeId) {
        this.tourneeId = tourneeId;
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

    public void setEnergieReactive(
        Double energieReactive
    ) {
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
}