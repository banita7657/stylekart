from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    reviewer = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ["id", "reviewer", "rating", "comment", "created_at"]

    def get_reviewer(self, review):

        first = review.user.first_name.strip()
        last = review.user.last_name.strip()
        if not first:
            return "Customer"
        return f"{first} {last[0]}." if last else first