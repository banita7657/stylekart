import django_filters
from .models import Product
import re
import django_filters
from rest_framework.filters import SearchFilter



class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    size = django_filters.CharFilter(method="filter_size")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")

    class Meta:
        model = Product
        fields = ["category", "min_price", "max_price", "size", "in_stock"]

    def filter_size(self, queryset, name, value):
        """size=S,M -> products that come in S or M."""
        sizes = [re.escape(size.strip()) for size in value.split(",") if size.strip()]
        if not sizes:
            return queryset
        # Match a whole size, so "L" does not match "XL"
        return queryset.filter(sizes__iregex=rf"(^|,)\s*({'|'.join(sizes)})\s*(,|$)")

    def filter_in_stock(self, queryset, name, value):
        return queryset.filter(stock__gt=0) if value else queryset


LETTER_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"]


def size_sort_key(size):
    """XS, S, M, L first, then numbers (6, 7, 28), then the rest (2-3Y)."""
    if size.upper() in LETTER_SIZES:
        return (0, LETTER_SIZES.index(size.upper()), size)
    number = re.match(r"\d+", size)
    if size.isdigit():
        return (1, int(size), size)
    return (2, int(number.group()) if number else 999, size)


def word_to_pattern(word):
    if word == "tshirt":
        return r"(^|\W)t\W?shirt"  # tshirt, t-shirt, t shirt

    if len(word) > 4 and word.endswith("ies"):
        return rf"(^|\W){word[:-3]}(y|ie)"
    if word.endswith(("ches", "shes", "sses", "xes")):
        word = word[:-2]
    elif len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        word = word[:-1]

    return rf"(^|\W){word}"


class ProductSearchFilter(SearchFilter):
    def get_search_terms(self, request):
        text = " ".join(super().get_search_terms(request)).lower()
        text = text.replace("'s", "")
        text = re.sub(r"\bt\W?shirts?\b", "tshirt", text)

        words = re.findall(r"\w+", text)
        if text and not words:
            return [re.escape(text)]
        return [word_to_pattern(word) for word in words]
    
    