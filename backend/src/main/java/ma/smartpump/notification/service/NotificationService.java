package ma.smartpump.notification.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.notification.dto.NotificationResponse;
import ma.smartpump.notification.entity.Notification;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.notification.mapper.NotificationMapper;
import ma.smartpump.notification.repository.NotificationRepository;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.util.List;

@ApplicationScoped
public class NotificationService {

    @Inject
    private NotificationRepository notificationRepository;

    @Inject
    private NotificationMapper notificationMapper;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    public List<NotificationResponse> listerParUtilisateur(
        Long utilisateurId
    ) {
        obtenirUtilisateur(utilisateurId);

        return notificationRepository
            .trouverParDestinataire(utilisateurId)
            .stream()
            .map(notificationMapper::versResponse)
            .toList();
    }

    public long compterNonLues(Long utilisateurId) {
        obtenirUtilisateur(utilisateurId);

        return notificationRepository.compterNonLues(
            utilisateurId
        );
    }

    @Transactional
    public NotificationResponse creer(
        Long destinataireId,
        TypeNotification type,
        String titre,
        String message
    ) {
        Utilisateur destinataire =
            obtenirUtilisateur(destinataireId);

        if (type == null) {
            throw new IllegalArgumentException(
                "Le type de notification est obligatoire"
            );
        }

        if (titre == null || titre.isBlank()) {
            throw new IllegalArgumentException(
                "Le titre de la notification est obligatoire"
            );
        }

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                "Le message de la notification est obligatoire"
            );
        }

        Notification notification = new Notification();
        notification.setDestinataire(destinataire);
        notification.setTypeNotification(type);
        notification.setTitre(titre.trim());
        notification.setMessage(message.trim());
        notification.setLue(false);

        notificationRepository.enregistrer(notification);

        return notificationMapper.versResponse(notification);
    }

    @Transactional
    public NotificationResponse creerSiAbsente(
        Long destinataireId,
        TypeNotification type,
        String titre,
        String message,
        String cleUnique,
        String referenceType,
        Long referenceId
    ) {
        if (
            cleUnique != null
                && notificationRepository
                    .existeParCleUnique(cleUnique)
        ) {
            return null;
        }

        Utilisateur destinataire =
            obtenirUtilisateur(destinataireId);

        Notification notification = new Notification();

        notification.setDestinataire(destinataire);
        notification.setTypeNotification(type);
        notification.setTitre(titre.trim());
        notification.setMessage(message.trim());
        notification.setLue(false);
        notification.setCleUnique(cleUnique);
        notification.setReferenceType(referenceType);
        notification.setReferenceId(referenceId);

        notificationRepository.enregistrer(notification);

        return notificationMapper.versResponse(notification);
    }

    @Transactional
    public NotificationResponse marquerCommeLue(
        Long notificationId,
        Long utilisateurId
    ) {
        Notification notification = notificationRepository
            .trouverParIdEtDestinataire(
                notificationId,
                utilisateurId
            )
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Notification introuvable"
                )
            );

        notification.setLue(true);

        return notificationMapper.versResponse(notification);
    }

    @Transactional
    public int marquerToutesCommeLues(Long utilisateurId) {
        obtenirUtilisateur(utilisateurId);

        return notificationRepository
            .marquerToutesCommeLues(utilisateurId);
    }

    @Transactional
    public int supprimerPourPompe(Long pompeId) {
        if (pompeId == null || pompeId <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de la pompe est invalide"
            );
        }

        return notificationRepository.supprimerPourPompe(pompeId);
    }

    @Transactional
    public int supprimerParReference(
        String referenceType,
        Long referenceId
    ) {
        if (
            referenceType == null
            || referenceType.isBlank()
            || referenceId == null
            || referenceId <= 0
        ) {
            throw new IllegalArgumentException(
                "La référence de la notification est invalide"
            );
        }

        return notificationRepository
            .supprimerParReference(
                referenceType.trim().toUpperCase(),
                referenceId
            );
    }

    private Utilisateur obtenirUtilisateur(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de l'utilisateur est invalide"
            );
        }

        return utilisateurRepository.rechercherParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Utilisateur introuvable avec l'identifiant : "
                        + id
                )
            );
    }
}