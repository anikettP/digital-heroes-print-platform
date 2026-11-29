package in.digitalheroes.printplatform.order;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
public record CreateOrderRequest(@NotBlank String customerName, @Email String customerEmail, @NotBlank String productSlug, @Min(1) int quantity, @Min(1) int totalPaise) { }
