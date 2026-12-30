from rest_framework import serializers

from products.models import Product
from products.serializers import ProductListSerializer

from .models import Cart, CartItem


class CartProductSerializer(ProductListSerializer):

    class Meta(ProductListSerializer.Meta):
        fields = [
            "id", "name", "slug", "price", "mrp", "discount_percent",
            "main_image", "stock", "in_stock",
        ]


class CartItemSerializer(serializers.ModelSerializer):
    product = CartProductSerializer(read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "product", "size", "quantity", "subtotal"]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_mrp = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    coupon_code = serializers.CharField(source="coupon.code", default="", read_only=True)
    coupon_problem = serializers.CharField(read_only=True)
    coupon_discount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Cart
        fields = [
            "id", "items", "total_items", "total_price", "total_mrp",
            "coupon_code", "coupon_problem", "coupon_discount", "final_price",
        ]


class AddToCartSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    size = serializers.CharField(allow_blank=True, default="")
    quantity = serializers.IntegerField(min_value=1, default=1)

    def validate(self, attrs):
        try:
            product = Product.objects.get(pk=attrs["product_id"], is_active=True)
        except Product.DoesNotExist:
            raise serializers.ValidationError({"product_id": "Product not found."})

        size = attrs["size"].strip()
        available_sizes = product.size_list

        if available_sizes and size not in available_sizes:
            raise serializers.ValidationError({"size": "Please select a valid size."})
        if not available_sizes:
            size = ""

        attrs["product"] = product
        attrs["size"] = size
        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1)