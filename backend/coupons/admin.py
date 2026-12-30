from django.contrib import admin

from .models import Coupon


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = [
        "code", "discount_type", "value", "min_order", "times_used", "expires_at", "is_active",
    ]
    list_filter = ["is_active", "discount_type"]
    list_editable = ["is_active"]
    search_fields = ["code"]

    @admin.display(description="Times used")
    def times_used(self, coupon):
        return coupon.used_orders().count()