from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from coupons.models import Coupon

from .models import Cart, CartItem
from .serializers import AddToCartSerializer, CartSerializer, UpdateCartItemSerializer


def get_cart_response(request, status_code=status.HTTP_200_OK):

    cart, _ = Cart.objects.get_or_create(user=request.user)
    cart = Cart.objects.prefetch_related("items__product__images").get(pk=cart.pk)
    serializer = CartSerializer(cart, context={"request": request})
    return Response(serializer.data, status=status_code)


class CartView(APIView):
 

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return get_cart_response(request)


class CartItemAddView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data["product"]
        size = serializer.validated_data["size"]
        quantity = serializer.validated_data["quantity"]

        if product.stock == 0:
            return Response(
                {"detail": "Sorry, this product is out of stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart, _ = Cart.objects.get_or_create(user=request.user)
        item = CartItem.objects.filter(cart=cart, product=product, size=size).first()
        current_quantity = item.quantity if item else 0

        if current_quantity + quantity > product.stock:
            return Response(
                {"detail": f"Only {product.stock} left in stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if item:
            item.quantity += quantity
            item.save()
        else:
            CartItem.objects.create(cart=cart, product=product, size=size, quantity=quantity)

        return get_cart_response(request, status.HTTP_201_CREATED)


class CartItemDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def get_item(self, request, pk):
        return get_object_or_404(CartItem, pk=pk, cart__user=request.user)

    def patch(self, request, pk):
        item = self.get_item(request, pk)
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        quantity = serializer.validated_data["quantity"]

        if quantity > item.product.stock:
            return Response(
                {"detail": f"Only {item.product.stock} left in stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        item.quantity = quantity
        item.save()
        return get_cart_response(request)

    def delete(self, request, pk):
        item = self.get_item(request, pk)
        item.delete()
        return get_cart_response(request)
    
class CartCouponView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = str(request.data.get("code", "")).strip().upper()
        if not code:
            return Response(
                {"detail": "Please enter a coupon code."}, status=status.HTTP_400_BAD_REQUEST
            )

        cart, _ = Cart.objects.get_or_create(user=request.user)
        coupon = Coupon.objects.filter(code=code).first()
        if coupon:
            problem = coupon.get_problem(request.user, cart.total_price)
        else:
            problem = "This coupon is not valid."
        if problem:
            return Response({"detail": problem}, status=status.HTTP_400_BAD_REQUEST)

        cart.coupon = coupon
        cart.save()
        return get_cart_response(request)

    def delete(self, request):
        Cart.objects.filter(user=request.user).update(coupon=None)
        return get_cart_response(request)