from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import WishlistItem
from .serializers import WishlistAddSerializer, WishlistItemSerializer


def wishlist_response(request, status_code=status.HTTP_200_OK):
    items = (
        WishlistItem.objects.filter(user=request.user, product__is_active=True)
        .select_related("product__category")
        .prefetch_related("product__images")
    )
    serializer = WishlistItemSerializer(items, many=True, context={"request": request})
    return Response(serializer.data, status=status_code)


class WishlistView(APIView):
    """GET /api/wishlist/ -> my wishlist.  POST /api/wishlist/ -> add a product."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return wishlist_response(request)

    def post(self, request):
        serializer = WishlistAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        _, created = WishlistItem.objects.get_or_create(
            user=request.user, product_id=serializer.validated_data["product_id"]
        )
        return wishlist_response(
            request, status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )


class WishlistItemDeleteView(APIView):
    """DELETE /api/wishlist/<product_id>/ -> remove a product from my wishlist."""

    permission_classes = [IsAuthenticated]

    def delete(self, request, product_id):
        item = get_object_or_404(WishlistItem, user=request.user, product_id=product_id)
        item.delete()
        return wishlist_response(request)