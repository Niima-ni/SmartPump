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
        name = "duree_fonctionnement",
        nullable = false
    )
    private Double dureeFonctionnement;

    @Column(name = "debit", nullable = false)
    private Double debit;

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

    public StationPompage getStation() {
        return station;
    }

    public void setStation(StationPompage station) {
        this.station = station;
    }
}