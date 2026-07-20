package ma.smartpump.station.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ma.smartpump.station.entity.EtatStation;

public class StationCreationRequest {

    @NotBlank(message = "Le nom de la station est obligatoire")
    @Size(
        max = 100,
        message = "Le nom ne doit pas depasser 100 caracteres"
    )
    private String nomStation;

    @NotBlank(message = "La localisation est obligatoire")
    @Size(
        max = 180,
        message = "La localisation ne doit pas depasser 180 caracteres"
    )
    private String localisation;

    @NotNull(message = "La capacite est obligatoire")
    @DecimalMin(
        value = "0.0",
        inclusive = false,
        message = "La capacite doit etre superieure a zero"
    )
    private Double capacite;

    @NotNull(message = "L'etat de la station est obligatoire")
    private EtatStation etatStation;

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