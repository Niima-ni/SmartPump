package ma.smartpump.intervention.service;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.intervention.entity.Intervention;
import ma.smartpump.intervention.entity.StatutIntervention;
import ma.smartpump.intervention.repository.InterventionRepository;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@ApplicationScoped
public class InterventionPdfService {

    private static final Color BLEU_PRINCIPAL =
        new Color(0, 119, 182);

    private static final Color BLEU_CLAIR =
        new Color(225, 239, 246);

    private static final Color GRIS_CLAIR =
        new Color(245, 247, 250);

    private static final DateTimeFormatter FORMAT_DATE =
        DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");

    @Inject
    private InterventionRepository interventionRepository;

    @Transactional
    public byte[] genererRapport(Long interventionId) {
        if (interventionId == null) {
            throw new BadRequestException(
                "L'identifiant de l'intervention est obligatoire"
            );
        }

        Intervention intervention = interventionRepository
            .trouverParId(interventionId)
            .orElseThrow(() ->
                new NotFoundException(
                    "Intervention introuvable avec l'identifiant : "
                        + interventionId
                )
            );

        if (intervention.getStatut()
            != StatutIntervention.TERMINEE) {
            throw new BadRequestException(
                "Le rapport PDF est disponible uniquement "
                    + "pour une intervention terminée"
            );
        }

        ByteArrayOutputStream sortie =
            new ByteArrayOutputStream();

        Document document = new Document(
            PageSize.A4,
            42,
            42,
            40,
            40
        );

        try {
            PdfWriter.getInstance(document, sortie);
            document.open();

            ajouterPremierePage(document, intervention);
            document.newPage();
            ajouterDeuxiemePage(document, intervention);

        } catch (DocumentException exception) {
            throw new IllegalStateException(
                "Impossible de générer le rapport PDF",
                exception
            );
        } finally {
            if (document.isOpen()) {
                document.close();
            }
        }

        return sortie.toByteArray();
    }

    private void ajouterPremierePage(
        Document document,
        Intervention intervention
    ) throws DocumentException {
        ajouterEntete(
            document,
            intervention,
            "FICHE D'INTERVENTION"
        );

        ajouterSection(
            document,
            "1. Informations générales",
            creerTableInformations(intervention)
        );

        ajouterBlocTexte(
            document,
            "2. Description de l'intervention",
            intervention.getDescription()
        );

        ajouterBlocTexte(
            document,
            "3. Diagnostic constaté",
            intervention.getDiagnostic()
        );

        ajouterBlocTexte(
            document,
            "4. Travaux réalisés",
            intervention.getTravauxRealises()
        );

        ajouterPiedDePage(
            document,
            "Rapport SmartPump — Page 1 sur 2"
        );
    }

    private void ajouterDeuxiemePage(
        Document document,
        Intervention intervention
    ) throws DocumentException {
        ajouterEntete(
            document,
            intervention,
            "RAPPORT TECHNIQUE"
        );

        PdfPTable colonnes = new PdfPTable(
            new float[] {1, 1}
        );
        colonnes.setWidthPercentage(100);
        colonnes.setSpacingAfter(12);

        colonnes.addCell(
            creerCelluleBloc(
                "5. Outils utilisés",
                intervention.getOutilsUtilises()
            )
        );

        colonnes.addCell(
            creerCelluleBloc(
                "6. Pièces remplacées",
                intervention.getPiecesRemplacees()
            )
        );

        colonnes.addCell(
            creerCelluleBloc(
                "7. Mesures avant",
                intervention.getMesuresAvant()
            )
        );

        colonnes.addCell(
            creerCelluleBloc(
                "8. Mesures après",
                intervention.getMesuresApres()
            )
        );

        document.add(colonnes);

        ajouterBlocTexte(
            document,
            "9. Anomalies observées",
            intervention.getAnomaliesObservees()
        );

        ajouterBlocTexte(
            document,
            "10. Recommandations",
            intervention.getRecommandations()
        );

        ajouterBlocTexte(
            document,
            "11. Compte rendu général",
            intervention.getCompteRendu()
        );

        ajouterEtatFinal(document, intervention);

        ajouterPiedDePage(
            document,
            "Rapport SmartPump — Page 2 sur 2"
        );
    }

    private void ajouterEntete(
        Document document,
        Intervention intervention,
        String sousTitre
    ) throws DocumentException {
        Paragraph marque = new Paragraph(
            "SMARTPUMP",
            police(21, Font.BOLD, BLEU_PRINCIPAL)
        );
        marque.setAlignment(Element.ALIGN_CENTER);
        marque.setSpacingAfter(3);
        document.add(marque);

        Paragraph titre = new Paragraph(
            sousTitre,
            police(14, Font.BOLD, Color.DARK_GRAY)
        );
        titre.setAlignment(Element.ALIGN_CENTER);
        titre.setSpacingAfter(4);
        document.add(titre);

        Paragraph reference = new Paragraph(
            "Intervention N° "
                + intervention.getId()
                + " — "
                + texte(intervention.getTitre()),
            police(10, Font.NORMAL, Color.GRAY)
        );
        reference.setAlignment(Element.ALIGN_CENTER);
        reference.setSpacingAfter(16);
        document.add(reference);
    }

    private PdfPTable creerTableInformations(
        Intervention intervention
    ) {
        PdfPTable table = new PdfPTable(
            new float[] {1.1f, 2.2f, 1.1f, 2.2f}
        );
        table.setWidthPercentage(100);
        table.setSpacingAfter(14);

        ajouterInformation(
            table,
            "Pompe",
            intervention.getPompe() == null
                ? null
                : intervention.getPompe().getNomPompe()
        );

        ajouterInformation(
            table,
            "Statut",
            intervention.getStatut() == null
                ? null
                : intervention.getStatut().name()
        );

        ajouterInformation(
            table,
            "Technicien",
            nomComplet(intervention)
        );

        ajouterInformation(
            table,
            "Date prévue",
            formaterDate(intervention.getDatePrevue())
        );

        ajouterInformation(
            table,
            "Date de début",
            formaterDate(intervention.getDateDebut())
        );

        ajouterInformation(
            table,
            "Date de fin",
            formaterDate(intervention.getDateFin())
        );

        return table;
    }

    private void ajouterInformation(
        PdfPTable table,
        String libelle,
        String valeur
    ) {
        PdfPCell celluleLibelle = new PdfPCell(
            new Phrase(
                libelle,
                police(9, Font.BOLD, Color.DARK_GRAY)
            )
        );
        celluleLibelle.setBackgroundColor(BLEU_CLAIR);
        celluleLibelle.setPadding(7);
        celluleLibelle.setBorderColor(Color.LIGHT_GRAY);

        PdfPCell celluleValeur = new PdfPCell(
            new Phrase(
                texte(valeur),
                police(9, Font.NORMAL, Color.DARK_GRAY)
            )
        );
        celluleValeur.setPadding(7);
        celluleValeur.setBorderColor(Color.LIGHT_GRAY);

        table.addCell(celluleLibelle);
        table.addCell(celluleValeur);
    }

    private void ajouterSection(
        Document document,
        String titre,
        PdfPTable contenu
    ) throws DocumentException {
        Paragraph paragrapheTitre = new Paragraph(
            titre,
            police(12, Font.BOLD, BLEU_PRINCIPAL)
        );
        paragrapheTitre.setSpacingAfter(7);

        document.add(paragrapheTitre);
        document.add(contenu);
    }

    private void ajouterBlocTexte(
        Document document,
        String titre,
        String contenu
    ) throws DocumentException {
        Paragraph paragrapheTitre = new Paragraph(
            titre,
            police(12, Font.BOLD, BLEU_PRINCIPAL)
        );
        paragrapheTitre.setSpacingBefore(4);
        paragrapheTitre.setSpacingAfter(6);
        document.add(paragrapheTitre);

        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100);
        table.setSpacingAfter(12);

        PdfPCell cellule = new PdfPCell(
            new Phrase(
                texte(contenu),
                police(9, Font.NORMAL, Color.DARK_GRAY)
            )
        );
        cellule.setPadding(9);
        cellule.setMinimumHeight(48);
        cellule.setBackgroundColor(GRIS_CLAIR);
        cellule.setBorderColor(Color.LIGHT_GRAY);

        table.addCell(cellule);
        document.add(table);
    }

    private PdfPCell creerCelluleBloc(
        String titre,
        String contenu
    ) {
        PdfPCell cellule = new PdfPCell();
        cellule.setPadding(9);
        cellule.setMinimumHeight(82);
        cellule.setBorderColor(Color.LIGHT_GRAY);

        Paragraph paragrapheTitre = new Paragraph(
            titre,
            police(10, Font.BOLD, BLEU_PRINCIPAL)
        );
        paragrapheTitre.setSpacingAfter(6);
        cellule.addElement(paragrapheTitre);

        cellule.addElement(
            new Paragraph(
                texte(contenu),
                police(9, Font.NORMAL, Color.DARK_GRAY)
            )
        );

        return cellule;
    }

    private void ajouterEtatFinal(
        Document document,
        Intervention intervention
    ) throws DocumentException {
        PdfPTable table = new PdfPTable(
            new float[] {1.2f, 2.8f}
        );
        table.setWidthPercentage(100);
        table.setSpacingBefore(5);
        table.setSpacingAfter(15);

        PdfPCell titre = new PdfPCell(
            new Phrase(
                "État final de la pompe",
                police(11, Font.BOLD, Color.WHITE)
            )
        );
        titre.setBackgroundColor(BLEU_PRINCIPAL);
        titre.setPadding(9);

        PdfPCell valeur = new PdfPCell(
            new Phrase(
                texte(intervention.getEtatFinalPompe()),
                police(11, Font.BOLD, BLEU_PRINCIPAL)
            )
        );
        valeur.setPadding(9);
        valeur.setBackgroundColor(BLEU_CLAIR);

        table.addCell(titre);
        table.addCell(valeur);

        document.add(table);
    }

    private void ajouterPiedDePage(
        Document document,
        String contenu
    ) throws DocumentException {
        Paragraph pied = new Paragraph(
            contenu,
            police(8, Font.ITALIC, Color.GRAY)
        );
        pied.setAlignment(Element.ALIGN_CENTER);
        pied.setSpacingBefore(10);
        document.add(pied);
    }

    private Font police(
        float taille,
        int style,
        Color couleur
    ) {
        return FontFactory.getFont(
            FontFactory.HELVETICA,
            taille,
            style,
            couleur
        );
    }

    private String nomComplet(
        Intervention intervention
    ) {
        if (intervention.getTechnicien() == null) {
            return "Non renseigné";
        }

        String prenom =
            intervention.getTechnicien().getPrenom();
        String nom =
            intervention.getTechnicien().getNom();

        return (
            (prenom == null ? "" : prenom.trim())
                + " "
                + (nom == null ? "" : nom.trim())
        ).trim();
    }

    private String formaterDate(
        java.time.LocalDateTime date
    ) {
        return date == null
            ? "Non renseignée"
            : date.format(FORMAT_DATE);
    }

    private String texte(String valeur) {
        return valeur == null || valeur.isBlank()
            ? "Non renseigné"
            : valeur.trim();
    }
}