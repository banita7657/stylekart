from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from products.models import Product


class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cart"
    )
    coupon = models.ForeignKey(
        "coupons.Coupon", on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    @property
    def total_price(self):
        return sum((item.subtotal for item in self.items.all()), Decimal("0.00"))

    def __str__(self):
        return f"Cart of {self.user.email}"
    
    @property
    def total_mrp(self):
        return sum(
            (item.product.full_price * item.quantity for item in self.items.all()),
            Decimal("0.00"),
        )

    @property
    def coupon_problem(self):
        return self.coupon.get_problem(self.user, self.total_price) if self.coupon else ""

    @property
    def coupon_discount(self):
        if not self.coupon or self.coupon_problem:
            return Decimal("0.00")
        return self.coupon.get_discount(self.total_price)

    @property
    def final_price(self):
        return self.total_price - self.coupon_discount


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    size = models.CharField(max_length=20, blank=True)
    quantity = models.PositiveIntegerField(
        default=1, validators=[MinValueValidator(1)]
    )
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["added_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["cart", "product", "size"], name="unique_cart_product_size"
            )
        ]

    @property
    def subtotal(self):
        return self.product.price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.product.name} ({self.size or 'no size'})"
    
    
    