from decimal import Decimal

from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart
from products.models import Product

from .models import Address, Order, OrderItem
from .serializers import (
    AddressSerializer,
    CheckoutSerializer,
    OrderDetailSerializer,
    OrderListSerializer,
)


class AddressViewSet(viewsets.ModelViewSet):
    """List, create, update and delete MY addresses."""

    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        is_first_address = not Address.objects.filter(user=self.request.user).exists()
        if is_first_address:
            address = serializer.save(user=self.request.user, is_default=True)
        else:
            address = serializer.save(user=self.request.user)
        self.keep_only_one_default(address)

    def perform_update(self, serializer):
        address = serializer.save()
        self.keep_only_one_default(address)

    def keep_only_one_default(self, address):
        if address.is_default:
            Address.objects.filter(user=address.user).exclude(pk=address.pk).update(
                is_default=False
            )


class CheckoutView(APIView):
    """POST /api/orders/checkout/ -> turn my cart into an order (Cash on Delivery)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        address = Address.objects.get(
            pk=serializer.validated_data["address_id"], user=request.user
        )
        payment_method = serializer.validated_data["payment_method"]

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_items = list(cart.items.order_by("product_id"))
        if not cart_items:
            return Response(
                {"detail": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # 1) Lock each product row, then check it is still available
            for item in cart_items:
                product = Product.objects.select_for_update().get(pk=item.product_id)
                if not product.is_active:
                    return Response(
                        {"detail": f"'{product.name}' is no longer available. Please remove it from your cart."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if item.quantity > product.stock:
                    return Response(
                        {"detail": f"Only {product.stock} of '{product.name}' left in stock. Please update your cart."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                item.product = product

            # 2) Create the order with a copy of the address
            total = sum(
                (item.product.price * item.quantity for item in cart_items), Decimal("0.00")
            )
            order = Order.objects.create(
                user=request.user,
                full_name=address.full_name,
                phone=address.phone,
                address_line=address.address_line,
                city=address.city,
                state=address.state,
                pincode=address.pincode,
                payment_method=payment_method,
                total_amount=total,
            )

            # 3) Copy each cart item into the order and reduce stock
            for item in cart_items:
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    product_name=item.product.name,
                    price=item.product.price,
                    size=item.size,
                    quantity=item.quantity,
                )
                item.product.stock -= item.quantity
                item.product.save(update_fields=["stock"])

            # 4) Empty the cart
            cart.items.all().delete()

        order = Order.objects.prefetch_related("items__product__images").get(pk=order.pk)
        data = OrderDetailSerializer(order, context={"request": request}).data
        return Response(data, status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/orders/ (my orders) and GET /api/orders/<id>/ (one of my orders)."""

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related(
            "items__product__images"
        )

    def get_serializer_class(self):
        if self.action == "retrieve":
            return OrderDetailSerializer
        return OrderListSerializer