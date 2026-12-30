from django.urls import path

from .views import MyReviewView, ProductReviewsView

urlpatterns = [
    path("products/<slug:slug>/reviews/", ProductReviewsView.as_view(), name="product-reviews"),
    path("products/<slug:slug>/my-review/", MyReviewView.as_view(), name="my-review"),
]

