package ma.smartpump.intervention.entity;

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
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.time.LocalDateTime;

@Entity
@Table(name = "interventions")
public class Intervention {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_intervention")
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
    private StatutIntervention statut;

    @Column(
        name = "compte_rendu",
        length = 2000
    )
    private String compteRendu;

    @Column(
        name = "diagnostic",
        length = 2000
    )
    private String diagnostic;

    @Column(
        name = "travaux_realises",
        length = 3000
    )
    private String travauxRealises;

    @Column(
        name = "outils_utilises",
        length = 1500
    )
    private String outilsUtilises;

    @Column(
        name = "pieces_remplacees",
        length = 1500
    )
    private String piecesRemplacees;

    @Column(
        name = "mesures_avant",
        length = 1500
    )
    private String mesuresAvant;

    @Column(
        name = "mesures_apres",
        length = 1500
    )
    private String mesuresApres;

    @Column(
        name = "anomalies_observees",
        length = 2000
    )
    private String anomaliesObservees;

    @Column(
        name = "recommandations",
        length = 2000
    )
    private String recommandations;

    @Column(
        name = "etat_final_pompe",
        length = 100
    )
    private String etatFinalPompe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_pompe",
        nullable = false
    )
    private Pompe pompe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_technicien",
        nullable = false
    )
    private Utilisateur technicien;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "id_createur",
        nullable = false
    )
    private Utilisateur createur;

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

    public Intervention() {
    }

    @PrePersist
    public void avantCreation() {
        LocalDateTime maintenant = LocalDateTime.now();

        dateCreation = maintenant;
        dateModification = maintenant;

        if (statut == null) {
            statut = StatutIntervention.PLANIFIEE;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    public StatutIntervention getStatut() {
        return statut;
    }

    public void setStatut(StatutIntervention statut) {
        this.statut = statut;
    }

    public String getCompteRendu() {
        return compteRendu;
    }

    public void setCompteRendu(String compteRendu) {
        this.compteRendu = compteRendu;
    }

    public String getDiagnostic() {
        return diagnostic;
    }

    public void setDiagnostic(String diagnostic) {
        this.diagnostic = diagnostic;
    }

    public String getTravauxRealises() {
        return travauxRealises;
    }

    public void setTravauxRealises(String travauxRealises) {
        this.travauxRealises = travauxRealises;
    }

    public String getOutilsUtilises() {
        return outilsUtilises;
    }

    public void setOutilsUtilises(String outilsUtilises) {
        this.outilsUtilises = outilsUtilises;
    }

    public String getPiecesRemplacees() {
        return piecesRemplacees;
    }

    public void setPiecesRemplacees(String piecesRemplacees) {
        this.piecesRemplacees = piecesRemplacees;
    }

    public String getMesuresAvant() {
        return mesuresAvant;
    }

    public void setMesuresAvant(String mesuresAvant) {
        this.mesuresAvant = mesuresAvant;
    }

    public String getMesuresApres() {
        return mesuresApres;
    }

    public void setMesuresApres(String mesuresApres) {
        this.mesuresApres = mesuresApres;
    }

    public String getAnomaliesObservees() {
        return anomaliesObservees;
    }

    public void setAnomaliesObservees(String anomaliesObservees) {
        this.anomaliesObservees = anomaliesObservees;
    }

    public String getRecommandations() {
        return recommandations;
    }

    public void setRecommandations(String recommandations) {
        this.recommandations = recommandations;
    }

    public String getEtatFinalPompe() {
        return etatFinalPompe;
    }

    public void setEtatFinalPompe(String etatFinalPompe) {
        this.etatFinalPompe = etatFinalPompe;
    }

    public Pompe getPompe() {
        return pompe;
    }

    public void setPompe(Pompe pompe) {
        this.pompe = pompe;
    }

    public Utilisateur getTechnicien() {
        return technicien;
    }

    public void setTechnicien(Utilisateur technicien) {
        this.technicien = technicien;
    }

    public Utilisateur getCreateur() {
        return createur;
    }

    public void setCreateur(Utilisateur createur) {
        this.createur = createur;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public LocalDateTime getDateModification() {
        return dateModification;
    }
}