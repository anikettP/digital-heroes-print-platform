package in.digitalheroes.printplatform.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Product {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String slug;
  private String name;
  private String division;
  private String description;
  private int basePricePaise;
  private int minimumQuantity;
  private boolean variableDataSupported;

  protected Product() { }

  public Product(String slug, String name, String division, String description, int basePricePaise, int minimumQuantity, boolean variableDataSupported) {
    this.slug = slug; this.name = name; this.division = division; this.description = description;
    this.basePricePaise = basePricePaise; this.minimumQuantity = minimumQuantity; this.variableDataSupported = variableDataSupported;
  }
  public Long getId() { return id; }
  public String getSlug() { return slug; }
  public String getName() { return name; }
  public String getDivision() { return division; }
  public String getDescription() { return description; }
  public int getBasePricePaise() { return basePricePaise; }
  public int getMinimumQuantity() { return minimumQuantity; }
  public boolean isVariableDataSupported() { return variableDataSupported; }
}
