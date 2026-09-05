package ma.smartpump.suivi.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "suivis_journaliers_stations",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_suivi_tournee",
            columnNames = "id_tournee"
        )
    }
)
public class SuiviJournalierStation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_suivi")
    private Long id;

    /*
     * Une tournee possede au maximum un suivi journalier.
     * La station est accessible avec :
     * tournee.getStation()
     */
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_tournee",
        nullable = false,
        unique = true
    )
    private Tournee tournee;

    @Column(
        name = "date_suivi",
        nullable = false
    )
    private LocalDate dateSuivi;

    @Column(name = "index_compteur_precedent")
    private Double indexCompteurPrecedent;

    @Column(name = "index_compteur_actuel")
    private Double indexCompteurActuel;

    @Column(name = "energie_active_consommee")
    private Double energieActiveConsommee;

    @Column(name = "energie_reactive")
    private Double energieReactive;

    @Column(name = "temps_marche_total")
    private Double tempsMarcheTotal;

    @Column(name = "volume_eau_pompee")
    private Double volumeEauPompee;

    @Column(
        name = "volume_estime",
        nullable = false
    )
    private Boolean volumeEstime;

    @Column(
        name = "observations",
        columnDefinition = "TEXT"
    )
    private String observations;

    @Column(
        name = "evenements_particuliers",
        columnDefinition = "TEXT"
    )
    private String evenementsParticuliers;

    /*
     * Le validateur est facultatif tant que le suivi
     * n'a pas encore ete valide.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_validateur")
    private Utilisateur validateur;

    @Column(name = "date_validation")
    private LocalDateTime dateValidation;

    @Column(
        name = "date_creation",
        nullable = false,
        updatable = false
    )
    private LocalDateTime dateCreation;

    @Column(
        name = "date_modification",
        nullable = false
    )
    private LocalDateTime dateModification;

    public SuiviJournalierStation() {
    }

    @PrePersist
    public void avantCreation() {
        LocalDateTime maintenant = LocalDateTime.now();

        dateCreation = maintenant;
        dateModification = maintenant;

        if (dateSuivi == null) {
            dateSuivi = LocalDate.now();
        }

        if (volumeEstime == null) {
            volumeEstime = false;
        }
    }

    @PreUpdate
    public void avantModification() {
        dateModification = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Tournee getTournee() {
        return tournee;
    }

    public void setTournee(Tournee tournee) {
        this.tournee = tournee;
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

    public Utilisateur getValidateur() {
        return validateur;
    }

    public void setValidateur(Utilisateur validateur) {
        this.validateur = validateur;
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

    public LocalDateTime getDateModification() {
        return dateModification;
    }
}