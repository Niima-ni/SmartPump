package ma.smartpump.notification.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.notification.dto.NotificationResponse;
import ma.smartpump.notification.entity.Notification;

@ApplicationScoped
public class NotificationMapper {

    public NotificationResponse versResponse(
        Notification notification
    ) {
        NotificationResponse response =
            new NotificationResponse();

        response.setId(notification.getId());
        response.setTypeNotification(
            notification.getTypeNotification()
        );
        response.setTitre(notification.getTitre());
        response.setMessage(notification.getMessage());
        response.setLue(notification.isLue());
        response.setDateCreation(notification.getDateCreation());
        response.setDestinataireId(
            notification.getDestinataire().getId()
        );
response.setReferenceType(
    notification.getReferenceType()
);
response.setReferenceId(
    notification.getReferenceId()
);
        return response;
    }
}