package ma.smartpump.station.dto;

import ma.smartpump.station.entity.EtatStation;

public class StationResponse {

    private Long id;
    private String nomStation;
    private String localisation;
    private Double capacite;
    private EtatStation etatStation;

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