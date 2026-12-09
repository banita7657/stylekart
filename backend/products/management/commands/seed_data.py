from decimal import Decimal
from io import BytesIO

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw, ImageFont

from products.models import Category, Product, ProductImage

# Background colour (Red, Green, Blue) for each category's placeholder images
CATEGORY_COLORS = {
    "Men": (37, 99, 235),
    "Women": (219, 39, 119),
    "Kids": (234, 179, 8),
    "Footwear": (22, 163, 74),
    "Accessories": (124, 58, 237),
}

# (category, name, price, sizes, stock, description)
PRODUCTS = [
    ("Men", "Classic Cotton T-Shirt", "499.00", "S,M,L,XL", 50, "Soft 100% cotton crew-neck t-shirt for everyday wear."),
    ("Men", "Slim Fit Denim Jeans", "1299.00", "30,32,34,36", 30, "Stretchable slim-fit jeans with a mid-rise waist."),
    ("Men", "Casual Linen Shirt", "999.00", "S,M,L,XL", 25, "Breathable linen shirt, perfect for summer days."),
    ("Women", "Floral Print Kurta", "899.00", "XS,S,M,L", 40, "Straight-cut cotton kurta with a floral print."),
    ("Women", "High-Rise Skinny Jeans", "1199.00", "26,28,30,32", 20, "High-rise skinny jeans with a comfortable stretch."),
    ("Women", "Ribbed Knit Top", "599.00", "XS,S,M,L", 35, "Fitted ribbed top that pairs well with anything."),
    ("Kids", "Kids Graphic T-Shirt", "349.00", "2-3Y,4-5Y,6-7Y", 60, "Fun printed t-shirt made from soft cotton."),
    ("Kids", "Kids Denim Shorts", "499.00", "2-3Y,4-5Y,6-7Y", 30, "Easy pull-on denim shorts for active kids."),
    ("Kids", "Kids Hooded Sweatshirt", "799.00", "4-5Y,6-7Y,8-9Y", 0, "Warm fleece hoodie with a front pocket."),
    ("Footwear", "Canvas Sneakers", "1499.00", "6,7,8,9,10", 25, "Lightweight canvas sneakers with a cushioned sole."),
    ("Footwear", "Casual Sandals", "699.00", "6,7,8,9", 40, "Comfortable sandals with adjustable straps."),
    ("Footwear", "Running Shoes", "1999.00", "7,8,9,10", 15, "Breathable running shoes with good grip."),
    ("Accessories", "Leather Belt", "599.00", "S,M,L", 45, "Genuine leather belt with a metal buckle."),
    ("Accessories", "Canvas Tote Bag", "449.00", "", 50, "Roomy canvas tote bag for shopping or college."),
    ("Accessories", "Analog Wrist Watch", "1799.00", "", 10, "Minimal analog watch with a leather strap."),
]


def make_placeholder_image(text, color):
    image = Image.new("RGB", (600, 800), color)
    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default(size=36)
    draw.text((300, 400), text, fill="white", font=font, anchor="mm")

    buffer = BytesIO()
    image.save(buffer, format="JPEG")
    return ContentFile(buffer.getvalue())


class Command(BaseCommand):
    help = "Add sample categories, products and placeholder images"

    def handle(self, *args, **options):
        for category_name in CATEGORY_COLORS:
            Category.objects.get_or_create(name=category_name)
        self.stdout.write(f"Categories ready: {Category.objects.count()}")

        created_count = 0
        for category_name, name, price, sizes, stock, description in PRODUCTS:
            category = Category.objects.get(name=category_name)
            product, created = Product.objects.get_or_create(
                name=name,
                defaults={
                    "category": category,
                    "price": Decimal(price),
                    "sizes": sizes,
                    "stock": stock,
                    "description": description,
                },
            )

            if created:
                created_count += 1
                image_file = make_placeholder_image(name, CATEGORY_COLORS[category_name])
                product_image = ProductImage(product=product, is_main=True, alt_text=name)
                product_image.image.save(f"{product.slug}.jpg", image_file, save=True)

        self.stdout.write(self.style.SUCCESS(f"Done! {created_count} new products added."))