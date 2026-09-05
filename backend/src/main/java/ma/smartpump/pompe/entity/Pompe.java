package ma.smartpump.pompe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import ma.smartpump.station.entity.StationPompage;

import java.time.LocalDate;

@Entity
@Table(name = "pompes")
public class Pompe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pompe")
    private Long id;

    @Column(
        name = "numero_pompe",
        nullable = false,
        unique = true,
        length = 50
    )
    private String numeroPompe;

    @Column(
        name = "nom_pompe",
        nullable = false,
        length = 100
    )
    private String nomPompe;

    @Column(
        name = "marque",
        nullable = false,
        length = 100
    )
    private String marque;

    @Column(
        name = "modele",
        nullable = false,
        length = 100
    )
    private String modele;

    @Column(name = "date_installation", nullable = false)
    private LocalDate dateInstallation;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "etat_pompe",
        nullable = false,
        length = 30
    )
    private EtatPompe etatPompe;

    @Column(
        name = "type_pompe",
        nullable = false,
        length = 100
    )
    private String typePompe;

    @Column(
        name = "duree_maximale_heures",
        nullable = false
    )
    private Double dureeMaximaleHeures;

    @Column(
        name = "heures_fonctionnement_actuelles",
        nullable = false
    )
    private Double heuresFonctionnementActuelles = 0.0;

    @Column(
        name = "seuil_preventif_heures",
        nullable = false
    )
    private Double seuilPreventifHeures;

    @Column(
        name = "debit_nominal",
        nullable = false
    )
    private Double debitNominal;

    @Column(
        name = "frequence_maintenance_jours",
        nullable = false
    )
    private Integer frequenceMaintenanceJours;

    @Column(name = "photo_nom", length = 255)
    private String photoNom;

    @Column(name = "date_retrait")
    private LocalDate dateRetrait;

    @Column(
        name = "motif_remplacement",
        length = 500
    )
    private String motifRemplacement;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_pompe_remplacement",
        unique = true
    )
    private Pompe remplaceePar;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_station",
        nullable = false
    )
    private StationPompage station;

    public Pompe() {
    }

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

    public String getTypePompe() {
        return typePompe;
    }

    public void setTypePompe(String typePompe) {
        this.typePompe = typePompe;
    }

    public Double getDureeMaximaleHeures() {
        return dureeMaximaleHeures;
    }

    public void setDureeMaximaleHeures(
        Double dureeMaximaleHeures
    ) {
        this.dureeMaximaleHeures = dureeMaximaleHeures;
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

    public Double getSeuilPreventifHeures() {
        return seuilPreventifHeures;
    }

    public void setSeuilPreventifHeures(
        Double seuilPreventifHeures
    ) {
        this.seuilPreventifHeures = seuilPreventifHeures;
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

    public String getPhotoNom() {
        return photoNom;
    }

    public void setPhotoNom(String photoNom) {
        this.photoNom = photoNom;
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

    public Pompe getRemplaceePar() {
        return remplaceePar;
    }

    public void setRemplaceePar(Pompe remplaceePar) {
        this.remplaceePar = remplaceePar;
    }

    public StationPompage getStation() {
        return station;
    }

    public void setStation(StationPompage station) {
        this.station = station;
    }
}