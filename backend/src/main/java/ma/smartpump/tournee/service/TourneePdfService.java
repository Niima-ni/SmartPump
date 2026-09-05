package ma.smartpump.tournee.service;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.controle.entity.ControlePompe;
import ma.smartpump.controle.repository.ControlePompeRepository;
import ma.smartpump.tournee.entity.StatutTournee;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.repository.TourneeRepository;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@ApplicationScoped
public class TourneePdfService {

    private static final Color BLEU_PRINCIPAL =
        new Color(0, 119, 182);

    private static final Color BLEU_CLAIR =
        new Color(225, 239, 246);

    private static final Color GRIS_CLAIR =
        new Color(245, 247, 250);

    private static final Color ROUGE_CLAIR =
        new Color(255, 235, 238);

    private static final DateTimeFormatter FORMAT_DATE =
        DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm");

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private ControlePompeRepository controlePompeRepository;

    @Transactional
    public byte[] genererRapport(Long tourneeId) {
        if (tourneeId == null) {
            throw new BadRequestException(
                "L'identifiant de la tournée est obligatoire"
            );
        }

        Tournee tournee = tourneeRepository
            .trouverParId(tourneeId)
            .orElseThrow(() ->
                new NotFoundException(
                    "Tournée introuvable avec l'identifiant : "
                        + tourneeId
                )
            );

        if (tournee.getStatut() != StatutTournee.TERMINEE) {
            throw new BadRequestException(
                "Le rapport PDF est disponible uniquement "
                    + "pour une tournée terminée"
            );
        }

        List<ControlePompe> controles =
            controlePompeRepository.trouverParTournee(tourneeId);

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

            ajouterEntete(document, tournee);
            ajouterInformationsGenerales(document, tournee);
            ajouterResume(document, controles);
            ajouterControles(document, controles);
            ajouterPiedDePage(document);

        } catch (DocumentException exception) {
            throw new IllegalStateException(
                "Impossible de générer le rapport PDF de la tournée",
                exception
            );
        } finally {
            if (document.isOpen()) {
                document.close();
            }
        }

        return sortie.toByteArray();
    }

    private void ajouterEntete(
        Document document,
        Tournee tournee
    ) throws DocumentException {
        Paragraph marque = new Paragraph(
            "SMARTPUMP",
            police(21, Font.BOLD, BLEU_PRINCIPAL)
        );
        marque.setAlignment(Element.ALIGN_CENTER);
        marque.setSpacingAfter(3);
        document.add(marque);

        Paragraph titre = new Paragraph(
            "RAPPORT DE TOURNÉE DE CONTRÔLE",
            police(14, Font.BOLD, Color.DARK_GRAY)
        );
        titre.setAlignment(Element.ALIGN_CENTER);
        titre.setSpacingAfter(4);
        document.add(titre);

        Paragraph reference = new Paragraph(
            "Tournée N° "
                + tournee.getId()
                + " — "
                + texte(tournee.getTitre()),
            police(10, Font.NORMAL, Color.GRAY)
        );
        reference.setAlignment(Element.ALIGN_CENTER);
        reference.setSpacingAfter(16);
        document.add(reference);
    }

    private void ajouterInformationsGenerales(
        Document document,
        Tournee tournee
    ) throws DocumentException {
        ajouterTitreSection(
            document,
            "1. Informations générales"
        );

        PdfPTable table = new PdfPTable(
            new float[] {1.1f, 2.2f, 1.1f, 2.2f}
        );
        table.setWidthPercentage(100);
        table.setSpacingAfter(14);

        ajouterInformation(
            table,
            "Station",
            tournee.getStation() == null
                ? null
                : tournee.getStation().getNomStation()
        );

        ajouterInformation(
            table,
            "Statut",
            tournee.getStatut() == null
                ? null
                : tournee.getStatut().name()
        );

        ajouterInformation(
            table,
            "Responsable",
            nomCompletResponsable(tournee)
        );

        ajouterInformation(
            table,
            "Agent de contrôle",
            nomCompletAgent(tournee)
        );

        ajouterInformation(
            table,
            "Date prévue",
            formaterDate(tournee.getDatePrevue())
        );

        ajouterInformation(
            table,
            "Date de début",
            formaterDate(tournee.getDateDebut())
        );

        ajouterInformation(
            table,
            "Date de fin",
            formaterDate(tournee.getDateFin())
        );

        ajouterInformation(
            table,
            "Référence",
            "TOURNEE-" + tournee.getId()
        );

        document.add(table);

        ajouterBlocTexte(
            document,
            "2. Observations générales",
            tournee.getObservationsGenerales()
        );
    }

    private void ajouterResume(
        Document document,
        List<ControlePompe> controles
    ) throws DocumentException {
        long nombreAnomalies = controles
            .stream()
            .filter(controle ->
                Boolean.TRUE.equals(
                    controle.getAnomalieObservee()
                )
            )
            .count();

        ajouterTitreSection(
            document,
            "3. Résumé des contrôles"
        );

        PdfPTable table = new PdfPTable(
            new float[] {1, 1}
        );
        table.setWidthPercentage(100);
        table.setSpacingAfter(14);

        ajouterInformation(
            table,
            "Pompes contrôlées",
            String.valueOf(controles.size())
        );

        ajouterInformation(
            table,
            "Anomalies observées",
            String.valueOf(nombreAnomalies)
        );

        document.add(table);
    }

    private void ajouterControles(
        Document document,
        List<ControlePompe> controles
    ) throws DocumentException {
        ajouterTitreSection(
            document,
            "4. Détails des contrôles"
        );

        if (controles.isEmpty()) {
            ajouterBlocTexte(
                document,
                "Contrôles",
                "Aucun contrôle enregistré pour cette tournée."
            );
            return;
        }

        int numero = 1;

        for (ControlePompe controle : controles) {
            String pompe = controle.getPompe() == null
                ? "Pompe non renseignée"
                : texte(controle.getPompe().getNumeroPompe())
                    + " - "
                    + texte(controle.getPompe().getNomPompe());

            Paragraph titreControle = new Paragraph(
                numero + ". Pompe " + pompe,
                police(11, Font.BOLD, BLEU_PRINCIPAL)
            );
            titreControle.setSpacingBefore(6);
            titreControle.setSpacingAfter(6);
            document.add(titreControle);

            PdfPTable table = new PdfPTable(
                new float[] {1.4f, 2.1f, 1.4f, 2.1f}
            );
            table.setWidthPercentage(100);
            table.setSpacingAfter(10);

            ajouterInformation(
                table,
                "Date du contrôle",
                formaterDate(controle.getDateControle())
            );

            ajouterInformation(
                table,
                "Heures de marche",
                valeur(controle.getHeuresFonctionnement(), " h")
            );

            ajouterInformation(
                table,
                "Cos Phi",
                valeur(controle.getCosPhi(), "")
            );

            ajouterInformation(
                table,
                "Courant",
                valeur(controle.getCourant(), " A")
            );

            ajouterInformation(
                table,
                "Température",
                valeur(controle.getTemperature(), " °C")
            );

            ajouterInformation(
                table,
                "Vibration",
                valeur(controle.getVibration(), " mm/s")
            );

            ajouterInformation(
                table,
                "Débit mesuré",
                valeur(controle.getDebitMesure(), " m³/h")
            );

            ajouterInformation(
                table,
                "Anomalie",
                Boolean.TRUE.equals(
                    controle.getAnomalieObservee()
                )
                    ? "Oui"
                    : "Non"
            );

            document.add(table);

            if (Boolean.TRUE.equals(
                controle.getAnomalieObservee()
            )) {
                ajouterBlocAnomalie(document, controle);
            }

            ajouterBlocTexte(
                document,
                "Observations de la pompe",
                controle.getObservations()
            );

            numero++;
        }
    }

    private void ajouterBlocAnomalie(
        Document document,
        ControlePompe controle
    ) throws DocumentException {
        Paragraph titre = new Paragraph(
            "Anomalie observée",
            police(10, Font.BOLD, Color.RED)
        );
        titre.setSpacingBefore(2);
        titre.setSpacingAfter(5);
        document.add(titre);

        PdfPTable table = new PdfPTable(
            new float[] {1.2f, 2.8f}
        );
        table.setWidthPercentage(100);
        table.setSpacingAfter(10);

        ajouterInformationAnomalie(
            table,
            "Type",
            controle.getTypeAnomalie()
        );

        ajouterInformationAnomalie(
            table,
            "Gravité",
            controle.getGraviteAnomalie()
        );

        ajouterInformationAnomalie(
            table,
            "Description",
            controle.getDescriptionAnomalie()
        );

        ajouterInformationAnomalie(
            table,
            "Action",
            "À examiner par le responsable de maintenance"
        );

        document.add(table);
    }

    private void ajouterTitreSection(
        Document document,
        String titre
    ) throws DocumentException {
        Paragraph paragraphe = new Paragraph(
            titre,
            police(12, Font.BOLD, BLEU_PRINCIPAL)
        );
        paragraphe.setSpacingBefore(4);
        paragraphe.setSpacingAfter(7);
        document.add(paragraphe);
    }

    private void ajouterBlocTexte(
        Document document,
        String titre,
        String contenu
    ) throws DocumentException {
        Paragraph paragrapheTitre = new Paragraph(
            titre,
            police(11, Font.BOLD, BLEU_PRINCIPAL)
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
        cellule.setMinimumHeight(36);
        cellule.setBackgroundColor(GRIS_CLAIR);
        cellule.setBorderColor(Color.LIGHT_GRAY);

        table.addCell(cellule);
        document.add(table);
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

    private void ajouterInformationAnomalie(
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
        celluleLibelle.setPadding(7);
        celluleLibelle.setBackgroundColor(ROUGE_CLAIR);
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

    private void ajouterPiedDePage(
        Document document
    ) throws DocumentException {
        Paragraph pied = new Paragraph(
            "Rapport SmartPump — Généré le "
                + LocalDateTime.now().format(FORMAT_DATE),
            police(8, Font.ITALIC, Color.GRAY)
        );
        pied.setAlignment(Element.ALIGN_CENTER);
        pied.setSpacingBefore(12);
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

    private String nomCompletResponsable(
        Tournee tournee
    ) {
        if (tournee.getResponsable() == null) {
            return "Non renseigné";
        }

        return construireNomComplet(
            tournee.getResponsable().getPrenom(),
            tournee.getResponsable().getNom()
        );
    }

    private String nomCompletAgent(
        Tournee tournee
    ) {
        if (tournee.getAgentControle() == null) {
            return "Non renseigné";
        }

        return construireNomComplet(
            tournee.getAgentControle().getPrenom(),
            tournee.getAgentControle().getNom()
        );
    }

    private String construireNomComplet(
        String prenom,
        String nom
    ) {
        String nomComplet =
            (prenom == null ? "" : prenom.trim())
                + " "
                + (nom == null ? "" : nom.trim());

        return nomComplet.isBlank()
            ? "Non renseigné"
            : nomComplet.trim();
    }

    private String formaterDate(
        LocalDateTime date
    ) {
        return date == null
            ? "Non renseignée"
            : date.format(FORMAT_DATE);
    }

    private String valeur(
        Double valeur,
        String unite
    ) {
        return valeur == null
            ? "Non renseigné"
            : valeur + unite;
    }

    private String texte(String valeur) {
        return valeur == null || valeur.isBlank()
            ? "Non renseigné"
            : valeur.trim();
    }
}