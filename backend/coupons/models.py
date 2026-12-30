from decimal import ROUND_HALF_UP, Decimal

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class Coupon(models.Model):
    class DiscountType(models.TextChoices):
        PERCENT = "PERCENT", "Percent (%)"
        FLAT = "FLAT", "Flat amount (₹)"

    code = models.CharField(max_length=20, unique=True, help_text="e.g. SAVE10")
    discount_type = models.CharField(
        max_length=10, choices=DiscountType.choices, default=DiscountType.PERCENT
    )
    value = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(1)],
        help_text="10 means 10% or ₹10, depending on the type",
    )
    max_discount = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(1)],
        help_text="Highest discount in ₹ for a percent coupon. Empty = no limit",
    )
    min_order = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, validators=[MinValueValidator(0)],
        help_text="Smallest cart total that can use this coupon",
    )
    usage_limit = models.PositiveIntegerField(
        null=True, blank=True, help_text="Total orders that can use it. Empty = no limit"
    )
    one_per_customer = models.BooleanField(default=True)
    expires_at = models.DateTimeField(null=True, blank=True, help_text="Empty = never expires")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def clean(self):
        self.code = self.code.strip().upper()
        if self.discount_type == self.DiscountType.PERCENT and self.value and self.value > 100:
            raise ValidationError("A percent coupon cannot be more than 100%.")

    def save(self, *args, **kwargs):
        self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    def used_orders(self):
        return self.orders.exclude(status="CANCELLED")

    def get_problem(self, user, total):
      
        if not self.is_active:
            return "This coupon is not valid."
        if self.expires_at and self.expires_at <= timezone.now():
            return "This coupon has expired."
        if total < self.min_order:
            return f"This coupon needs a minimum order of ₹{self.min_order:.0f}."
        if self.usage_limit is not None and self.used_orders().count() >= self.usage_limit:
            return "This coupon has been fully used."
        if self.one_per_customer and self.used_orders().filter(user=user).exists():
            return "You have already used this coupon."
        return ""

    def get_discount(self, total):
        """Discount in rupees. It is never more than the cart total."""
        if self.discount_type == self.DiscountType.PERCENT:
            discount = (total * self.value / 100).quantize(Decimal("1"), ROUND_HALF_UP)
            if self.max_discount is not None:
                discount = min(discount, self.max_discount)
        else:
            discount = self.value
        return min(discount, total)

    def __str__(self):
        return self.code
    
    