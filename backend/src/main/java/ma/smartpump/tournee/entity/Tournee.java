package ma.smartpump.tournee.entity;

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
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import ma.smartpump.station.entity.StationPompage;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.time.LocalDateTime;

@Entity
@Table(name = "tournees")
public class Tournee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tournee")
    private Long id;

    @Column(
        name = "titre",
        nullable = false,
        length = 150
    )
    private String titre;

    @Column(
        name = "date_prevue",
        nullable = false
    )
    private LocalDateTime datePrevue;

    @Column(name = "date_debut")
    private LocalDateTime dateDebut;

    @Column(name = "date_fin")
    private LocalDateTime dateFin;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "statut",
        nullable = false,
        length = 30
    )
    private StatutTournee statut;

    @Column(
        name = "observations_generales",
        columnDefinition = "TEXT"
    )
    private String observationsGenerales;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_station",
        nullable = false
    )
    private StationPompage station;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_responsable",
        nullable = false
    )
    private Utilisateur responsable;

    /*
     * Cette relation est facultative :
     * une tournée planifiée peut exister avant son affectation.
     */
    @ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(
    name = "id_AGENT_CONTROLE",
    nullable = true
)
private Utilisateur agentControle;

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

    public Tournee() {
    }

    @PrePersist
    public void avantCreation() {
        LocalDateTime maintenant = LocalDateTime.now();

        dateCreation = maintenant;
        dateModification = maintenant;

        if (statut == null) {
            statut = StatutTournee.PLANIFIEE;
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

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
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

    public StatutTournee getStatut() {
        return statut;
    }

    public void setStatut(StatutTournee statut) {
        this.statut = statut;
    }

    public String getObservationsGenerales() {
        return observationsGenerales;
    }

    public void setObservationsGenerales(
        String observationsGenerales
    ) {
        this.observationsGenerales = observationsGenerales;
    }

    public StationPompage getStation() {
        return station;
    }

    public void setStation(StationPompage station) {
        this.station = station;
    }

    public Utilisateur getResponsable() {
        return responsable;
    }

    public void setResponsable(Utilisateur responsable) {
        this.responsable = responsable;
    }

   public Utilisateur getAgentControle() {
    return agentControle;
}

public void setAgentControle(Utilisateur agentControle) {
    this.agentControle = agentControle;
}

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }
}