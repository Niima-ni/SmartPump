package ma.smartpump.station.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "stations_pompage")
public class StationPompage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_station")
    private Long id;

    @Column(
        name = "nom_station",
        nullable = false,
        unique = true,
        length = 100
    )
    private String nomStation;

    @Column(
        name = "localisation",
        nullable = false,
        length = 180
    )
    private String localisation;

    @Column(name = "capacite", nullable = false)
    private Double capacite;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "etat_station",
        nullable = false,
        length = 30
    )
    private EtatStation etatStation;

    public StationPompage() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNomStation() {
        return nomStation;
    }

    public void setNomStation(String nomStation) {
        this.nomStation = nomStation;
    }

    public String getLocalisation() {
        return localisation;
    }

    public void setLocalisation(String localisation) {
        this.localisation = localisation;
    }

    public Double getCapacite() {
        return capacite;
    }

    public void setCapacite(Double capacite) {
        this.capacite = capacite;
    }

    public EtatStation getEtatStation() {
        return etatStation;
    }

    public void setEtatStation(EtatStation etatStation) {
        this.etatStation = etatStation;
    }
}