package ma.smartpump.anomalie.entity;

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
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import ma.smartpump.controle.entity.ControlePompe;
import ma.smartpump.intervention.entity.Intervention;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.tournee.entity.Tournee;

import java.time.LocalDateTime;

@Entity
@Table(name = "anomalies")
public class Anomalie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_anomalie")
    private Long id;

    @Column(
        name = "titre",
        nullable = false,
        length = 150
    )
    private String titre;

    @Column(
        name = "description",
        nullable = false,
        length = 1000
    )
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "type_detection",
        nullable = false,
        length = 50
    )
    private TypeDetectionAnomalie typeDetection;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "gravite",
        nullable = false,
        length = 30
    )
    private GraviteAnomalie gravite;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "statut",
        nullable = false,
        length = 40
    )
    private StatutAnomalie statut;

    @Column(name = "valeur_mesuree")
    private Double valeurMesuree;

    @Column(name = "valeur_seuil")
    private Double valeurSeuil;

    @Column(name = "unite", length = 30)
    private String unite;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_pompe",
        nullable = false
    )
    private Pompe pompe;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_tournee")
    private Tournee tournee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_controle")
    private ControlePompe controle;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "id_intervention",
        unique = true
    )
    private Intervention intervention;

    @Column(
        name = "date_detection",
        nullable = false,
        updatable = false
    )
    private LocalDateTime dateDetection;

    @Column(
        name = "date_modification",
        nullable = false
    )
    private LocalDateTime dateModification;

    public Anomalie() {
    }

    @PrePersist
    public void avantCreation() {
        LocalDateTime maintenant = LocalDateTime.now();

        dateDetection = maintenant;
        dateModification = maintenant;

        if (statut == null) {
            statut = StatutAnomalie.NOUVELLE;
        }
    }

    @PreUpdate
    public void avantModification() {
        dateModification = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TypeDetectionAnomalie getTypeDetection() {
        return typeDetection;
    }

    public void setTypeDetection(
        TypeDetectionAnomalie typeDetection
    ) {
        this.typeDetection = typeDetection;
    }

    public GraviteAnomalie getGravite() {
        return gravite;
    }

    public void setGravite(GraviteAnomalie gravite) {
        this.gravite = gravite;
    }

    public StatutAnomalie getStatut() {
        return statut;
    }

    public void setStatut(StatutAnomalie statut) {
        this.statut = statut;
    }

    public Double getValeurMesuree() {
        return valeurMesuree;
    }

    public void setValeurMesuree(Double valeurMesuree) {
        this.valeurMesuree = valeurMesuree;
    }

    public Double getValeurSeuil() {
        return valeurSeuil;
    }

    public void setValeurSeuil(Double valeurSeuil) {
        this.valeurSeuil = valeurSeuil;
    }

    public String getUnite() {
        return unite;
    }

    public void setUnite(String unite) {
        this.unite = unite;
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

    public ControlePompe getControle() {
        return controle;
    }

    public void setControle(ControlePompe controle) {
        this.controle = controle;
    }

    public Intervention getIntervention() {
        return intervention;
    }

    public void setIntervention(
        Intervention intervention
    ) {
        this.intervention = intervention;
    }

    public LocalDateTime getDateDetection() {
        return dateDetection;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }
}