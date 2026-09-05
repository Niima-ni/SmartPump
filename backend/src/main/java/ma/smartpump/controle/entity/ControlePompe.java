package ma.smartpump.controle.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.tournee.entity.Tournee;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "controles_pompes",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_controle_tournee_pompe",
            columnNames = {
                "id_tournee",
                "id_pompe"
            }
        )
    }
)
public class ControlePompe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_controle")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_tournee",
        nullable = false
    )
    private Tournee tournee;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_pompe",
        nullable = false
    )
    private Pompe pompe;

    @Column(
        name = "heures_fonctionnement",
        nullable = false
    )
    private Double heuresFonctionnement;

    @Column(
        name = "cos_phi",
        nullable = false
    )
    private Double cosPhi;

    @Column(
        name = "courant",
        nullable = false
    )
    private Double courant;

    @Column(
        name = "temperature",
        nullable = false
    )
    private Double temperature;

    @Column(
        name = "vibration",
        nullable = false
    )
    private Double vibration;

    @Column(
        name = "debit_mesure",
        nullable = false
    )
    private Double debitMesure;

    @Column(
        name = "anomalie_observee",
        nullable = false
    )
    private Boolean anomalieObservee;

    @Column(
        name = "type_anomalie",
        length = 100
    )
    private String typeAnomalie;

    @Column(
        name = "description_anomalie",
        columnDefinition = "TEXT"
    )
    private String descriptionAnomalie;

    @Column(
        name = "gravite_anomalie",
        length = 30
    )
    private String graviteAnomalie;

    @Column(
        name = "observations",
        columnDefinition = "TEXT"
    )
    private String observations;

    @Column(
        name = "date_controle",
        nullable = false,
        updatable = false
    )
    private LocalDateTime dateControle;

    public ControlePompe() {
    }

    @PrePersist
    public void avantCreation() {
        if (dateControle == null) {
            dateControle = LocalDateTime.now();
        }

        if (anomalieObservee == null) {
            anomalieObservee = false;
        }
    }

    public Long getId() {
        return id;
    }

    public Tournee getTournee() {
        return tournee;
    }

    public void setTournee(Tournee tournee) {
        this.tournee = tournee;
    }

    public Pompe getPompe() {
        return pompe;
    }

    public void setPompe(Pompe pompe) {
        this.pompe = pompe;
    }

    public Double getHeuresFonctionnement() {
        return heuresFonctionnement;
    }

    public void setHeuresFonctionnement(
        Double heuresFonctionnement
    ) {
        this.heuresFonctionnement = heuresFonctionnement;
    }

    public Double getCosPhi() {
        return cosPhi;
    }

    public void setCosPhi(Double cosPhi) {
        this.cosPhi = cosPhi;
    }

    public Double getCourant() {
        return courant;
    }

    public void setCourant(Double courant) {
        this.courant = courant;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public Double getVibration() {
        return vibration;
    }

    public void setVibration(Double vibration) {
        this.vibration = vibration;
    }

    public Double getDebitMesure() {
        return debitMesure;
    }

    public void setDebitMesure(Double debitMesure) {
        this.debitMesure = debitMesure;
    }

    public Boolean getAnomalieObservee() {
        return anomalieObservee;
    }

    public void setAnomalieObservee(
        Boolean anomalieObservee
    ) {
        this.anomalieObservee = anomalieObservee;
    }

    public String getTypeAnomalie() {
        return typeAnomalie;
    }

    public void setTypeAnomalie(String typeAnomalie) {
        this.typeAnomalie = typeAnomalie;
    }

    public String getDescriptionAnomalie() {
        return descriptionAnomalie;
    }

    public void setDescriptionAnomalie(
        String descriptionAnomalie
    ) {
        this.descriptionAnomalie = descriptionAnomalie;
    }

    public String getGraviteAnomalie() {
        return graviteAnomalie;
    }

    public void setGraviteAnomalie(
        String graviteAnomalie
    ) {
        this.graviteAnomalie = graviteAnomalie;
    }

    public String getObservations() {
        return observations;
    }

    public void setObservations(String observations) {
        this.observations = observations;
    }

    public LocalDateTime getDateControle() {
        return dateControle;
    }
}