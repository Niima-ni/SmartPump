package ma.smartpump.suivi.dto;

import jakarta.validation.constraints.NotNull;

public class SuiviValidationRequest {

    @NotNull(message = "Le validateur est obligatoire")
    private Long validateurId;

    public SuiviValidationRequest() {
    }

    public Long getValidateurId() {
        return validateurId;
    }

    public void setValidateurId(Long validateurId) {
        this.validateurId = validateurId;
    }
}