from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from .models import Product, ProductImage, Review
from .serializers import (
    ProductListSerializer, ProductDetailSerializer,
    ProductCreateUpdateSerializer, ProductAdminSerializer, ReviewSerializer
)


class ProductViewSet(viewsets.ModelViewSet):
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'brand', 'category']
    ordering_fields = ['price', 'rating', 'created_at', 'name']
    ordering = ['-created_at']
    lookup_field = 'slug'

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy',
                           'upload_image', 'admin_all']:
            return [IsAdminUser()]
        if self.action == 'add_review':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_queryset(self):
        if self.action == 'admin_all':
            return Product.objects.all().prefetch_related('images')

        qs = Product.objects.filter(is_active=True).prefetch_related('images')

        category = self.request.query_params.get('category')
        subcategory = self.request.query_params.get('subcategory')
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        brand = self.request.query_params.get('brand')
        featured = self.request.query_params.get('featured')

        if category:
            qs = qs.filter(category=category)
        if subcategory:
            qs = qs.filter(subcategory=subcategory)
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)
        if brand:
            qs = qs.filter(brand__icontains=brand)
        if featured:
            qs = qs.filter(is_featured=True)

        return qs

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ProductCreateUpdateSerializer
        if self.action == 'retrieve':
            return ProductDetailSerializer
        if self.action == 'admin_all':
            return ProductAdminSerializer
        return ProductListSerializer

    # GET /api/products/categories_list/
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def categories_list(self, request):
        categories = [
            {'slug': 'phone', 'name': 'Phone', 'icon': '📱'},
            {'slug': 'laptop', 'name': 'Laptop', 'icon': '💻'},
            {'slug': 'computer_accessory', 'name': 'Computer Accessory', 'icon': '🖥️'},
            {'slug': 'storage', 'name': 'Storage Device', 'icon': '💾'},
            {'slug': 'headphone', 'name': 'Headphone', 'icon': '🎧'},
            {'slug': 'tv', 'name': 'TV', 'icon': '📺'},
            {'slug': 'ac', 'name': 'AC', 'icon': '❄️'},
            {'slug': 'washing_machine', 'name': 'Washing Machine', 'icon': '🫧'},
            {'slug': 'music', 'name': 'Music', 'icon': '🎵'},
            {'slug': 'smart_watch', 'name': 'Smart Watch', 'icon': '⌚'},
        ]
        return Response(categories)

    # GET /api/products/featured/
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def featured(self, request):
        qs = Product.objects.filter(is_featured=True, is_active=True).prefetch_related('images')[:8]
        serializer = ProductListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    # GET /api/products/admin_all/
    @action(detail=False, methods=['get'], permission_classes=[IsAdminUser])
    def admin_all(self, request):
        qs = Product.objects.all().prefetch_related('images')
        serializer = ProductAdminSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    # POST /api/products/{slug}/add_review/
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def add_review(self, request, slug=None):
        product = self.get_object()
        data = request.data.copy()

        existing = Review.objects.filter(product=product, user=request.user).first()
        if existing:
            return Response({'error': 'You have already reviewed this product.'}, status=400)

        serializer = ReviewSerializer(data=data)
        if serializer.is_valid():
            serializer.save(product=product, user=request.user)
            # Recalculate rating
            reviews = Review.objects.filter(product=product)
            count = reviews.count()
            avg = sum(r.rating for r in reviews) / count if count else 0
            product.rating = round(avg, 1)
            product.review_count = count
            product.save(update_fields=['rating', 'review_count'])
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # POST /api/products/{slug}/upload_image/
    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def upload_image(self, request, slug=None):
        product = self.get_object()
        image_file = request.FILES.get('image')
        if not image_file:
            return Response({'error': 'No image file provided.'}, status=400)
        is_primary = request.data.get('is_primary', 'false').lower() == 'true'
        if is_primary:
            ProductImage.objects.filter(product=product, is_primary=True).update(is_primary=False)
        img = ProductImage.objects.create(
            product=product, image=image_file, is_primary=is_primary
        )
        return Response({
            'id': img.id,
            'image': request.build_absolute_uri(img.image.url),
            'is_primary': img.is_primary,
        }, status=status.HTTP_201_CREATED)
