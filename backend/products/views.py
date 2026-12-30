from django.shortcuts import render
from rest_framework import viewsets
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter

from rest_framework.decorators import action
from rest_framework.response import Response
from .filters import ProductFilter, ProductSearchFilter, size_sort_key

from rest_framework.permissions import AllowAny
from .models import Category, Product
from .pagination import ProductPagination
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]
    authentication_classes = []
    pagination_class = None


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    
    queryset = (
        Product.objects.filter(is_active=True)
        .select_related("category")
        .prefetch_related("images")
    )
    lookup_field = "slug"
    permission_classes = [AllowAny]
    authentication_classes = []
    pagination_class = ProductPagination

    filterset_class = ProductFilter
    filter_backends = [DjangoFilterBackend, ProductSearchFilter, OrderingFilter]
    search_fields = ["$name", "$description", "$category__name"]
    
    
    ordering_fields = ["price", "created_at", "name"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer
    
    
    @action(detail=False)
    def sizes(self, request):
        """GET /api/products/sizes/ -> every size in this category or search."""
        products = self.filter_queryset(self.get_queryset())
        sizes = {size for product in products for size in product.size_list}
        return Response(sorted(sizes, key=size_sort_key))
    
    