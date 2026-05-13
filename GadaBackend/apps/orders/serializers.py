from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'product_price', 'quantity', 'subtotal']
        read_only_fields = ['subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user', 'user_email', 'status',
            'payment_status', 'payment_method', 'total_amount',
            'discount_amount', 'shipping_amount',
            'shipping_name', 'shipping_email', 'shipping_phone',
            'shipping_address', 'shipping_city', 'shipping_state', 'shipping_pincode',
            'notes', 'items', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'order_number', 'created_at', 'updated_at']

    def get_user_email(self, obj):
        return obj.user.email if obj.user else 'Guest'


class CreateOrderItemSerializer(serializers.Serializer):
    product = serializers.IntegerField(required=False, allow_null=True)
    product_name = serializers.CharField(max_length=255)
    product_price = serializers.DecimalField(max_digits=10, decimal_places=2)
    quantity = serializers.IntegerField(min_value=1, default=1)


class CreateOrderSerializer(serializers.Serializer):
    items = CreateOrderItemSerializer(many=True)
    payment_method = serializers.ChoiceField(choices=['cod', 'online', 'upi'], default='cod')
    shipping_name = serializers.CharField(max_length=255)
    shipping_email = serializers.EmailField()
    shipping_phone = serializers.CharField(max_length=15)
    shipping_address = serializers.CharField()
    shipping_city = serializers.CharField(max_length=100)
    shipping_state = serializers.CharField(max_length=100)
    shipping_pincode = serializers.CharField(max_length=10)
    notes = serializers.CharField(required=False, allow_blank=True, default='')

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must have at least one item.")
        return value

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        user = self.context['request'].user

        # Calculate total
        total = sum(
            item['product_price'] * item['quantity']
            for item in items_data
        )

        order = Order.objects.create(
            user=user,
            total_amount=total,
            **validated_data
        )

        for item_data in items_data:
            product_id = item_data.pop('product', None)
            product_obj = None
            if product_id:
                from apps.products.models import Product
                try:
                    product_obj = Product.objects.get(id=product_id)
                except Product.DoesNotExist:
                    pass

            subtotal = item_data['product_price'] * item_data['quantity']
            OrderItem.objects.create(
                order=order,
                product=product_obj,
                subtotal=subtotal,
                **item_data
            )

        return order
