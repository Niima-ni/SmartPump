package ma.smartpump.anomalie.dto;

import ma.smartpump.anomalie.entity.GraviteAnomalie;
import ma.smartpump.anomalie.entity.StatutAnomalie;
import ma.smartpump.anomalie.entity.TypeDetectionAnomalie;

import java.time.LocalDateTime;

public class AnomalieResponse {

    private Long id;
    private String titre;
    private String description;
    private TypeDetectionAnomalie typeDetection;
    private GraviteAnomalie gravite;
    private StatutAnomalie statut;
    private Double valeurMesuree;
    private Double valeurSeuil;
    private String unite;
    private Long pompeId;
    private String numeroPompe;
    private String nomPompe;
    private Long tourneeId;
    private Long controleId;
    private Long interventionId;
    private LocalDateTime dateDetection;
    private LocalDateTime dateModification;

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

    public Long getPompeId() {
        return pompeId;
    }

    public void setPompeId(Long pompeId) {
        this.pompeId = pompeId;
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

    public Long getTourneeId() {
        return tourneeId;
    }

    public void setTourneeId(Long tourneeId) {
        this.tourneeId = tourneeId;
    }

    public Long getControleId() {
        return controleId;
    }

    public void setControleId(Long controleId) {
        this.controleId = controleId;
    }

    public Long getInterventionId() {
        return interventionId;
    }

    public void setInterventionId(Long interventionId) {
        this.interventionId = interventionId;
    }

    public LocalDateTime getDateDetection() {
        return dateDetection;
    }

    public void setDateDetection(
        LocalDateTime dateDetection
    ) {
        this.dateDetection = dateDetection;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }

    public void setDateModification(
        LocalDateTime dateModification
    ) {
        this.dateModification = dateModification;
    }
}