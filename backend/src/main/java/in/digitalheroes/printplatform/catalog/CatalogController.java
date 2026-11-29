package in.digitalheroes.printplatform.catalog;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/products")
public class CatalogController {
  private final ProductRepository products;
  public CatalogController(ProductRepository products) { this.products = products; }
  @GetMapping public List<Product> all() { return products.findAll(); }
  @GetMapping("/{slug}") public Product one(@PathVariable String slug) {
    return products.findBySlug(slug).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
  }
}
