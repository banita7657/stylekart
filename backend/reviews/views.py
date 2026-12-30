from django.db.models import Avg
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order, OrderItem
from products.models import Product
from products.pagination import ProductPagination

from .models import Review
from .serializers import ReviewSerializer


def has_bought(user, product):
   
    return OrderItem.objects.filter(
        order__user=user,
        order__status=Order.Status.DELIVERED,
        product=product,
    ).exists()


class ReviewPagination(ProductPagination):
    page_size = 5


class ProductReviewsView(ListAPIView):

    serializer_class = ReviewSerializer
    permission_classes = [AllowAny]
    pagination_class = ReviewPagination
    filter_backends = []

    def list(self, request, *args, **kwargs):
        product = get_object_or_404(Product, slug=kwargs["slug"], is_active=True)
        reviews = Review.objects.filter(product=product).select_related("user")

        page = self.paginate_queryset(reviews)
        response = self.get_paginated_response(self.get_serializer(page, many=True).data)

        average = reviews.aggregate(value=Avg("rating"))["value"]
        response.data["average_rating"] = round(average, 1) if average else None
        response.data["can_review"] = False
        response.data["my_review"] = None

        if request.user.is_authenticated:
            response.data["can_review"] = has_bought(request.user, product)
            my_review = reviews.filter(user=request.user).first()
            if my_review:
                response.data["my_review"] = self.get_serializer(my_review).data
        return response


class MyReviewView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request, slug):
        product = get_object_or_404(Product, slug=slug, is_active=True)
        if not has_bought(request.user, product):
            raise PermissionDenied(
            )

        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review, created = Review.objects.update_or_create(
            user=request.user, product=product, defaults=serializer.validated_data
        )
        return Response(
            ReviewSerializer(review).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, slug):
        review = get_object_or_404(Review, user=request.user, product__slug=slug)
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
    
    