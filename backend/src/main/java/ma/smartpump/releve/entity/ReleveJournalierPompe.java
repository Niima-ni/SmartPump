package ma.smartpump.releve.entity;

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
import jakarta.persistence.UniqueConstraint;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "releves_journaliers_pompes",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_releve_tournee_pompe",
            columnNames = {
                "id_tournee",
                "id_pompe"
            }
        )
    }
)
public class ReleveJournalierPompe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_releve")
    private Long id;

    @Column(name = "date_releve", nullable = false)
    private LocalDate dateReleve;

    @Column(
        name = "index_jour_precedent",
        nullable = false,
        precision = 12,
        scale = 2
    )
    private BigDecimal indexJourPrecedent;

    @Column(
        name = "index_jour_actuel",
        nullable = false,
        precision = 12,
        scale = 2
    )
    private BigDecimal indexJourActuel;

    @Column(
        name = "temps_marche",
        nullable = false,
        precision = 5,
        scale = 2
    )
    private BigDecimal tempsMarche;

    @Column(
        name = "cos_phi",
        nullable = false,
        precision = 4,
        scale = 3
    )
    private BigDecimal cosPhi;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "niveau_cos_phi",
        nullable = false,
        length = 30
    )
    private NiveauCosPhi niveauCosPhi;

    @Column(name = "observation", length = 1000)
    private String observation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pompe", nullable = false)
    private Pompe pompe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_tournee", nullable = false)
    private Tournee tournee;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_agent_controle",
        nullable = false
    )
    private Utilisateur agentControle;

    @Column(
        name = "date_creation",
        nullable = false,
        updatable = false
    )
    private LocalDateTime dateCreation;

    @Column(name = "date_modification", nullable = false)
    private LocalDateTime dateModification;

    public ReleveJournalierPompe() {
    }

    @PrePersist
    public void avantCreation() {
        LocalDateTime maintenant = LocalDateTime.now();
        dateCreation = maintenant;
        dateModification = maintenant;
    }

    @PreUpdate
    public void avantModification() {
        dateModification = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public LocalDate getDateReleve() {
        return dateReleve;
    }

    public void setDateReleve(LocalDate dateReleve) {
        this.dateReleve = dateReleve;
    }

    public BigDecimal getIndexJourPrecedent() {
        return indexJourPrecedent;
    }

    public void setIndexJourPrecedent(
        BigDecimal indexJourPrecedent
    ) {
        this.indexJourPrecedent = indexJourPrecedent;
    }

    public BigDecimal getIndexJourActuel() {
        return indexJourActuel;
    }

    public void setIndexJourActuel(
        BigDecimal indexJourActuel
    ) {
        this.indexJourActuel = indexJourActuel;
    }

    public BigDecimal getTempsMarche() {
        return tempsMarche;
    }

    public void setTempsMarche(BigDecimal tempsMarche) {
        this.tempsMarche = tempsMarche;
    }

    public BigDecimal getCosPhi() {
        return cosPhi;
    }

    public void setCosPhi(BigDecimal cosPhi) {
        this.cosPhi = cosPhi;
    }

    public NiveauCosPhi getNiveauCosPhi() {
        return niveauCosPhi;
    }

    public void setNiveauCosPhi(
        NiveauCosPhi niveauCosPhi
    ) {
        this.niveauCosPhi = niveauCosPhi;
    }

    public String getObservation() {
        return observation;
    }

    public void setObservation(String observation) {
        this.observation = observation;
    }

    public Pompe getPompe() {
        return pompe;
    }

    public void setPompe(Pompe pompe) {
        this.pompe = pompe;
    }

    public Tournee getTournee() {
        return tournee;
    }

    public void setTournee(Tournee tournee) {
        this.tournee = tournee;
    }

    public Utilisateur getAgentControle() {
        return agentControle;
    }

    public void setAgentControle(
        Utilisateur agentControle
    ) {
        this.agentControle = agentControle;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }
}