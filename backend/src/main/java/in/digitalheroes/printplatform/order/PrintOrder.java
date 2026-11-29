package in.digitalheroes.printplatform.order;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class PrintOrder {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String orderNumber;
  private String customerName;
  private String customerEmail;
  private String productSlug;
  private int quantity;
  private int totalPaise;
  @Enumerated(EnumType.STRING) private OrderStatus status;
  private boolean proofApproved;
  private Instant createdAt;
  protected PrintOrder() { }
  public PrintOrder(String orderNumber, String customerName, String customerEmail, String productSlug, int quantity, int totalPaise) {
    this.orderNumber=orderNumber; this.customerName=customerName; this.customerEmail=customerEmail; this.productSlug=productSlug; this.quantity=quantity; this.totalPaise=totalPaise;
    this.status=OrderStatus.ORDER; this.createdAt=Instant.now();
  }
  public Long getId() { return id; } public String getOrderNumber() { return orderNumber; } public String getCustomerName() { return customerName; }
  public String getCustomerEmail() { return customerEmail; } public String getProductSlug() { return productSlug; } public int getQuantity() { return quantity; }
  public int getTotalPaise() { return totalPaise; } public OrderStatus getStatus() { return status; } public boolean isProofApproved() { return proofApproved; }
  public Instant getCreatedAt() { return createdAt; } public void setStatus(OrderStatus status) { this.status = status; } public void approveProof() { this.proofApproved = true; }
}
