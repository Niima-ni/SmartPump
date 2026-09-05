package ma.smartpump.releve.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ReleveJournalierCreationRequest {

    @NotNull(message = "La date du releve est obligatoire")
    @PastOrPresent(
        message = "La date du releve ne peut pas etre future"
    )
    private LocalDate dateReleve;

    @NotNull(
        message = "L'index du jour precedent est obligatoire"
    )
    @PositiveOrZero(
        message = "L'index du jour precedent doit etre positif ou nul"
    )
    @Digits(
        integer = 10,
        fraction = 2,
        message = "L'index precedent doit avoir au maximum 2 decimales"
    )
    private BigDecimal indexJourPrecedent;

    @NotNull(message = "L'index du jour actuel est obligatoire")
    @PositiveOrZero(
        message = "L'index du jour actuel doit etre positif ou nul"
    )
    @Digits(
        integer = 10,
        fraction = 2,
        message = "L'index actuel doit avoir au maximum 2 decimales"
    )
    private BigDecimal indexJourActuel;

    @NotNull(message = "Le cos phi est obligatoire")
    @DecimalMin(
        value = "0.000",
        message = "Le cos phi doit etre superieur ou egal a 0"
    )
    @DecimalMax(
        value = "1.000",
        message = "Le cos phi doit etre inferieur ou egal a 1"
    )
    @Digits(
        integer = 1,
        fraction = 3,
        message = "Le cos phi doit avoir au maximum 3 decimales"
    )
    private BigDecimal cosPhi;

    @Size(
        max = 1000,
        message = "L'observation ne doit pas depasser 1000 caracteres"
    )
    private String observation;

    @NotNull(message = "La pompe est obligatoire")
    @Positive(message = "L'identifiant de la pompe est invalide")
    private Long pompeId;

    @NotNull(message = "La tournee est obligatoire")
    @Positive(
        message = "L'identifiant de la tournee est invalide"
    )
    private Long tourneeId;

    @NotNull(message = "L'agent de controle est obligatoire")
    @Positive(
        message = "L'identifiant de l'agent de controle est invalide"
    )
    private Long agentControleId;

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

    public BigDecimal getCosPhi() {
        return cosPhi;
    }

    public void setCosPhi(BigDecimal cosPhi) {
        this.cosPhi = cosPhi;
    }

    public String getObservation() {
        return observation;
    }

    public void setObservation(String observation) {
        this.observation = observation;
    }

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
    }

    public Long getTourneeId() {
        return tourneeId;
    }

    public void setTourneeId(Long tourneeId) {
        this.tourneeId = tourneeId;
    }

    public Long getAgentControleId() {
        return agentControleId;
    }

    public void setAgentControleId(Long agentControleId) {
        this.agentControleId = agentControleId;
    }
}