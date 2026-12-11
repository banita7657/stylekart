from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import AddressViewSet, CheckoutView, OrderViewSet

router = SimpleRouter()
router.register("addresses", AddressViewSet, basename="address")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("orders/checkout/", CheckoutView.as_view(), name="checkout"),
] + router.urls

 