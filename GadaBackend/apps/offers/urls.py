from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import HeroSlideViewSet, OfferViewSet

router = DefaultRouter()
router.register('hero-slides', HeroSlideViewSet, basename='hero-slide')
router.register('', OfferViewSet, basename='offer')

urlpatterns = [
    path('', include(router.urls)),
]
