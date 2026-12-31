from django.contrib import admin
from .models import Address, Order, OrderItem


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["full_name", "user", "city", "pincode", "is_default"]
    search_fields = ["full_name", "phone", "city", "pincode"]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["product", "product_name", "price", "size", "quantity"]
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "full_name", "total_amount", "coupon_code", "payment_method", "is_paid", "status", "created_at"]
    readonly_fields = [
        "coupon", "coupon_code", "discount_amount",
        "is_paid", "paid_at", "razorpay_order_id", "razorpay_payment_id",
    ]
    list_filter = ["status", "payment_method", "is_paid", "created_at"]
    list_editable = ["status"]
    search_fields = ["user__email", "full_name", "phone"]
    inlines = [OrderItemInline]
    
    