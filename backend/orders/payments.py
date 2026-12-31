import json
import logging

import razorpay
import requests
from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from razorpay.errors import (
    BadRequestError,
    GatewayError,
    ServerError,
    SignatureVerificationError,
)
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order

logger = logging.getLogger(__name__)

TIMEOUT = 15  # seconds to wait for Razorpay
RAZORPAY_ERRORS = (BadRequestError, GatewayError, ServerError, requests.RequestException)


def get_client():
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


def create_razorpay_order(order):
    """Tell Razorpay how much to collect. The amount is in paise (₹1 = 100)."""
    data = {
        "amount": int(order.total_amount * 100),
        "currency": "INR",
        "receipt": f"order-{order.id}",
    }
    return get_client().order.create(data, timeout=TIMEOUT)["id"]


def update_payment(order):
    """Ask Razorpay if this order is paid. If it is, save that."""
    if order.is_paid or not order.razorpay_order_id:
        return
    payments = get_client().order.payments(order.razorpay_order_id, timeout=TIMEOUT)
    for payment in payments["items"]:
        if payment["status"] == "captured":
            order.mark_paid(payment["id"])
            return


class StartPaymentView(APIView):
    """POST /api/orders/<id>/pay/ -> details needed to open the Razorpay popup."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        with transaction.atomic():
            # Lock the order so a double click cannot create two Razorpay orders
            order = get_object_or_404(
                Order.objects.select_for_update(),
                pk=pk,
                user=request.user,
                payment_method=Order.PaymentMethod.RAZORPAY,
            )
            try:
                update_payment(order)
                if order.is_paid:
                    return Response({"is_paid": True})
                if order.status == Order.Status.CANCELLED:
                    return Response(
                        {"detail": "This order was cancelled."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if not order.razorpay_order_id:
                    order.razorpay_order_id = create_razorpay_order(order)
                    order.save()
            except RAZORPAY_ERRORS:
                logger.exception("Razorpay failed for order %s", order.id)
                return Response(
                    {"detail": "Online payment is not available right now. Please try again."},
                    status=status.HTTP_502_BAD_GATEWAY,
                )

        return Response({
            "is_paid": False,
            "key": settings.RAZORPAY_KEY_ID,
            "razorpay_order_id": order.razorpay_order_id,
            "amount": int(order.total_amount * 100),
            "email": request.user.email,
        })


class VerifyPaymentView(APIView):
    """POST /api/orders/<id>/verify/ -> check what the Razorpay popup sent back."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk, user=request.user)
        try:
            # Use OUR saved Razorpay order id, never the one from the browser
            get_client().utility.verify_payment_signature({
                "razorpay_order_id": order.razorpay_order_id,
                "razorpay_payment_id": request.data.get("razorpay_payment_id", ""),
                "razorpay_signature": request.data.get("razorpay_signature", ""),
            })
        except (SignatureVerificationError, TypeError):
            return Response(
                {"detail": "This payment could not be verified."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            update_payment(order)
        except RAZORPAY_ERRORS:
            # The webhook will confirm the payment later
            logger.exception("Could not check the payment of order %s", order.id)
        return Response({"is_paid": order.is_paid})


class RazorpayWebhookView(APIView):
    """POST /api/payments/webhook/ -> Razorpay calls this, not the browser."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            # The signature is made from the raw body, so check it before reading the JSON
            body = request.body.decode()
            get_client().utility.verify_webhook_signature(
                body,
                request.headers.get("X-Razorpay-Signature", ""),
                settings.RAZORPAY_WEBHOOK_SECRET,
            )
        except (SignatureVerificationError, UnicodeDecodeError, TypeError):
            return Response({"detail": "Invalid signature."}, status=status.HTTP_400_BAD_REQUEST)

        event = json.loads(body)
        if event["event"] == "payment.captured":
            payment = event["payload"]["payment"]["entity"]
            order = Order.objects.filter(
                payment_method=Order.PaymentMethod.RAZORPAY,
                razorpay_order_id=payment["order_id"],
            ).first()
            if order:
                order.mark_paid(payment["id"])
        return Response({"status": "ok"})
    
    
    