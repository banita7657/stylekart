from django.urls import path
from rest_framework.routers import SimpleRouter
from .payments import RazorpayWebhookView, StartPaymentView, VerifyPaymentView
from .views import AddressViewSet, CheckoutView, OrderViewSet

router = SimpleRouter()
router.register("addresses", AddressViewSet, basename="address")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("orders/checkout/", CheckoutView.as_view(), name="checkout"),
    path("orders/<int:pk>/pay/", StartPaymentView.as_view(), name="order-pay"),
    path("orders/<int:pk>/verify/", VerifyPaymentView.as_view(), name="order-verify"),
    path("payments/webhook/", RazorpayWebhookView.as_view(), name="razorpay-webhook"),
] + router.urls

 