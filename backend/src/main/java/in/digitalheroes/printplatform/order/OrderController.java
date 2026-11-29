package in.digitalheroes.printplatform.order;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderRepository orders;
  public OrderController(OrderRepository orders) { this.orders = orders; }
  @PostMapping public PrintOrder create(@Valid @RequestBody CreateOrderRequest request) {
    return orders.save(new PrintOrder("DH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(), request.customerName(), request.customerEmail(), request.productSlug(), request.quantity(), request.totalPaise()));
  }
  @GetMapping public List<PrintOrder> all() { return orders.findAll(); }
  @PatchMapping("/{id}/status") public PrintOrder updateStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
    PrintOrder order = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    if (status == OrderStatus.PRODUCTION && !order.isProofApproved()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Proof must be approved before production");
    order.setStatus(status); return orders.save(order);
  }
  @PatchMapping("/{id}/proof-approval") public PrintOrder approveProof(@PathVariable Long id) {
    PrintOrder order = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    order.approveProof(); order.setStatus(OrderStatus.PROOF); return orders.save(order);
  }
}
