package ma.smartpump.common.exception;

import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Provider
public class AuthentificationExceptionMapper
        implements ExceptionMapper<AuthentificationException> {

    @Override
    public Response toResponse(AuthentificationException exception) {
        Map<String, Object> erreur = new LinkedHashMap<>();

        erreur.put("timestamp", LocalDateTime.now().toString());
        erreur.put("status", 401);
        erreur.put("message", exception.getMessage());

        return Response
                .status(Response.Status.UNAUTHORIZED)
                .type(MediaType.APPLICATION_JSON)
                .entity(erreur)
                .build();
    }
}