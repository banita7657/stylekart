import re

from rest_framework import serializers

from .models import Address, Order, OrderItem


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id", "full_name", "phone", "address_line",
            "city", "state", "pincode", "is_default",
        ]

    def validate_phone(self, value):
        value = value.strip()
        if not re.fullmatch(r"\d{10}", value):
            raise serializers.ValidationError("Enter a valid 10-digit mobile number.")
        return value

    def validate_pincode(self, value):
        value = value.strip()
        if not re.fullmatch(r"\d{6}", value):
            raise serializers.ValidationError("Enter a valid 6-digit pincode.")
        return value


class CheckoutSerializer(serializers.Serializer):
    address_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(
        choices=Order.PaymentMethod.choices, default=Order.PaymentMethod.COD
    )

    def validate_address_id(self, value):
        user = self.context["request"].user
        if not Address.objects.filter(pk=value, user=user).exists():
            raise serializers.ValidationError("Address not found.")
        return value


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_slug = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            "id", "product_name", "product_slug", "image",
            "price", "size", "quantity", "subtotal",
        ]

    def get_product_slug(self, item):
        return item.product.slug if item.product else None

    def get_image(self, item):
        if not item.product:
            return None
        images = item.product.images.all()
        if not images:
            return None
        url = images[0].image.url
        request = self.context.get("request")
        return request.build_absolute_uri(url) if request else url


class OrderListSerializer(serializers.ModelSerializer):
    """Short order info for the My Orders list."""

    status_display = serializers.CharField(source="get_status_display", read_only=True)
    items_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "status", "status_display", "total_amount", "items_count", "created_at"]

    def get_items_count(self, order):
        return sum(item.quantity for item in order.items.all())


class OrderDetailSerializer(OrderListSerializer):
    """Full order info for the Order Detail and Order Success pages."""

    payment_method_display = serializers.CharField(
        source="get_payment_method_display", read_only=True
    )
    items = OrderItemSerializer(many=True, read_only=True)
    items_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    class Meta(OrderListSerializer.Meta):
        fields = OrderListSerializer.Meta.fields + [
            "payment_method", "payment_method_display", "is_paid",
            "full_name", "phone", "address_line", "city", "state", "pincode",
            "items", "items_total", "coupon_code", "discount_amount", "updated_at",
        ]