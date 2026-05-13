from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser, AllowAny
from .models import HeroSlide, Offer
from .serializers import HeroSlideSerializer, OfferSerializer


class HeroSlideViewSet(viewsets.ModelViewSet):
    serializer_class = HeroSlideSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [AllowAny()]

    def get_queryset(self):
        try:
            is_staff = self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        except Exception:
            is_staff = False
        if is_staff:
            return HeroSlide.objects.all().order_by('order', 'created_at')
        return HeroSlide.objects.filter(is_active=True).order_by('order', 'created_at')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class OfferViewSet(viewsets.ModelViewSet):
    serializer_class = OfferSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [AllowAny()]

    def get_queryset(self):
        try:
            is_staff = self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        except Exception:
            is_staff = False
        if is_staff:
            return Offer.objects.all().order_by('-created_at')
        return Offer.objects.filter(is_active=True).order_by('-created_at')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context