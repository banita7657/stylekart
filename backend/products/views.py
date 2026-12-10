from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .filters import ProductFilter
from .models import Category, Product
from .pagination import ProductPagination
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/categories/  and  GET /api/categories/<slug>/"""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]
    authentication_classes = []
    pagination_class = None


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/products/  and  GET /api/products/<slug>/"""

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
    search_fields = ["name", "description", "category__name"]
    ordering_fields = ["price", "created_at", "name"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer
    
    
    