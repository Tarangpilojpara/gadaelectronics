from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register('admin/list', views.AdminUserViewSet, basename='admin-users')

urlpatterns = [
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('google-auth/', views.google_auth_view, name='google-auth'),
    path('profile/', views.profile_view, name='profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('admin/stats/', views.admin_stats_view, name='admin-stats'),
    path('', include(router.urls)),
]
