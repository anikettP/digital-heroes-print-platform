package in.digitalheroes.printplatform.pricing;

import in.digitalheroes.printplatform.catalog.Product;
import in.digitalheroes.printplatform.catalog.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/pricing")
public class PricingController {
  private final ProductRepository products;
  public PricingController(ProductRepository products) { this.products = products; }
  @PostMapping("/quote")
  public PriceQuote quote(@Valid @RequestBody PriceQuoteRequest request) {
    Product product = products.findBySlug(request.productSlug()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    if (request.quantity() < product.getMinimumQuantity()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minimum quantity is " + product.getMinimumQuantity());
    int subtotal = product.getBasePricePaise() * request.quantity();
    int discount = request.quantity() >= 500 ? subtotal / 5 : request.quantity() >= 100 ? subtotal / 10 : 0;
    int taxable = subtotal - discount;
    int gst = Math.round(taxable * 0.18f);
    return new PriceQuote(product.getSlug(), request.quantity(), product.getBasePricePaise(), subtotal, discount, taxable + gst, gst);
  }
}
