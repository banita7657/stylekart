from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from orders.models import Order
from orders.payments import RAZORPAY_ERRORS, update_payment


class Command(BaseCommand):
    help = "Cancel online orders that were not paid in 30 minutes, and restore their stock"

    def handle(self, *args, **options):
        unpaid = Order.objects.filter(
            payment_method=Order.PaymentMethod.RAZORPAY,
            is_paid=False,
            status=Order.Status.PENDING,
        )
        old_orders = unpaid.filter(created_at__lt=timezone.now() - timedelta(minutes=30))

        cancelled = 0
        for order in list(old_orders):
            try:
                update_payment(order)  # maybe it was paid and we missed it
            except RAZORPAY_ERRORS as error:
                self.stderr.write(f"Skipped order {order.id}: {error}")
                continue

            with transaction.atomic():
                order = unpaid.select_for_update().filter(pk=order.pk).first()
                if order:
                    order.status = Order.Status.CANCELLED
                    order.save()  # this also restores the stock
                    cancelled += 1

        self.stdout.write(f"Cancelled {cancelled} unpaid orders")
        
        