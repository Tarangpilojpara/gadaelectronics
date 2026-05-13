#!/bin/bash
# ============================================================
#   Gada Electronics — Full Stack Setup Script
# ============================================================

set -e
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
echo "  ⚡  GADA ELECTRONICS — Setup Script"
echo "============================================"
echo -e "${NC}"

# ---------- BACKEND ----------
echo -e "${GREEN}[1/4] Setting up Django Backend...${NC}"
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt

# Run migrations
python manage.py makemigrations users
python manage.py makemigrations products
python manage.py makemigrations orders
python manage.py makemigrations offers
python manage.py migrate

# Create superuser
echo -e "${YELLOW}Creating admin superuser...${NC}"
python manage.py shell -c "
from apps.users.models import CustomUser
if not CustomUser.objects.filter(email='admin@gadaelectronics.com').exists():
    u = CustomUser.objects.create_superuser(
        username='admin',
        email='admin@gadaelectronics.com',
        password='Admin@1234',
        first_name='Admin',
        last_name='Gada',
        is_staff=True,
        is_superuser=True
    )
    print('Superuser created: admin@gadaelectronics.com / Admin@1234')
else:
    print('Superuser already exists.')
"

# Load sample data
python manage.py shell -c "
from apps.products.models import Product, ProductImage
from apps.offers.models import HeroSlide
import random

# Hero Slides
slides = [
    {'title': 'Next-Gen Smartphones', 'subtitle': 'Discover the latest phones with cutting-edge technology', 'button_text': 'Shop Phones', 'link': '/products?category=phone', 'order': 1, 'is_active': True},
    {'title': 'Power Laptops', 'subtitle': 'Unleash your productivity with performance laptops', 'button_text': 'Shop Laptops', 'link': '/products?category=laptop', 'order': 2, 'is_active': True},
    {'title': 'Smart Watches', 'subtitle': 'Stay connected with premium smartwatches', 'button_text': 'Shop Watches', 'link': '/products?category=smart_watch', 'order': 3, 'is_active': True},
]
for s in slides:
    HeroSlide.objects.get_or_create(title=s['title'], defaults=s)
print('Hero slides created.')

# Sample Products
sample_products = [
    {'name': 'iPhone 15 Pro', 'slug': 'iphone-15-pro', 'category': 'phone', 'brand': 'Apple', 'description': 'The most powerful iPhone ever with A17 Pro chip, titanium design, and a 48MP main camera.', 'price': 134900, 'discount_price': 129900, 'stock': 25, 'is_featured': True, 'rating': 4.8, 'review_count': 234},
    {'name': 'Samsung Galaxy S24', 'slug': 'samsung-s24', 'category': 'phone', 'brand': 'Samsung', 'description': 'Galaxy AI is here. Circle to Search, Live Translate, and more.', 'price': 79999, 'discount_price': 74999, 'stock': 40, 'is_featured': True, 'rating': 4.6, 'review_count': 198},
    {'name': 'MacBook Air M3', 'slug': 'macbook-air-m3', 'category': 'laptop', 'brand': 'Apple', 'description': 'Supercharged by M3 chip. Up to 18 hours battery life with stunning Liquid Retina display.', 'price': 114900, 'discount_price': 109900, 'stock': 15, 'is_featured': True, 'rating': 4.9, 'review_count': 312},
    {'name': 'Dell XPS 15', 'slug': 'dell-xps-15', 'category': 'laptop', 'brand': 'Dell', 'description': 'InfinityEdge OLED display, 13th Gen Intel Core i9, RTX 4070.', 'price': 189990, 'discount_price': 179990, 'stock': 10, 'is_featured': True, 'rating': 4.7, 'review_count': 156},
    {'name': 'Sony WH-1000XM5', 'slug': 'sony-wh1000xm5', 'category': 'headphone', 'brand': 'Sony', 'description': 'Industry-leading noise canceling with auto NC optimizer and crystal clear hands-free calling.', 'price': 29990, 'discount_price': 24990, 'stock': 60, 'is_featured': True, 'rating': 4.8, 'review_count': 445},
    {'name': 'Apple Watch Series 9', 'slug': 'apple-watch-series-9', 'category': 'smart_watch', 'brand': 'Apple', 'description': 'The most powerful Apple Watch with Double Tap gesture and brighter always-on display.', 'price': 41900, 'discount_price': 38900, 'stock': 35, 'is_featured': True, 'rating': 4.7, 'review_count': 287},
    {'name': 'Samsung 65\" 4K Smart TV', 'slug': 'samsung-65-4k-tv', 'category': 'tv', 'brand': 'Samsung', 'description': 'Crystal UHD 4K Smart TV with Dynamic Crystal Color, AirSlim design and Quantum HDR.', 'price': 84990, 'discount_price': 74990, 'stock': 20, 'is_featured': True, 'rating': 4.5, 'review_count': 123},
    {'name': 'Logitech MX Master 3S', 'slug': 'logitech-mx-master-3s', 'category': 'computer_accessory', 'subcategory': 'mouse', 'brand': 'Logitech', 'description': 'Advanced wireless mouse with MagSpeed scroll wheel, ultra-quiet clicks, and ergonomic design.', 'price': 10995, 'discount_price': 8995, 'stock': 80, 'is_featured': False, 'rating': 4.9, 'review_count': 562},
    {'name': 'Samsung 1TB SSD T7', 'slug': 'samsung-ssd-t7-1tb', 'category': 'storage', 'brand': 'Samsung', 'description': 'Portable SSD with NVMe speed up to 1,050 MB/s, USB 3.2 Gen 2 interface.', 'price': 8999, 'discount_price': 6999, 'stock': 100, 'is_featured': False, 'rating': 4.7, 'review_count': 389},
    {'name': 'Daikin 1.5 Ton AC', 'slug': 'daikin-1-5-ton-ac', 'category': 'ac', 'brand': 'Daikin', 'description': '5-star rated inverter split AC with PM 2.5 filter, auto-cleaning, and wifi control.', 'price': 52990, 'discount_price': 46990, 'stock': 18, 'is_featured': False, 'rating': 4.6, 'review_count': 201},
]

for p_data in sample_products:
    subcategory = p_data.pop('subcategory', None)
    product, created = Product.objects.get_or_create(
        slug=p_data['slug'],
        defaults={**p_data, 'subcategory': subcategory}
    )
    if created:
        print(f'  Created product: {product.name}')
print('Sample products loaded.')
"

echo -e "${GREEN}✅ Backend setup complete!${NC}"
echo ""

deactivate
cd ..

# ---------- FRONTEND ----------
echo -e "${GREEN}[2/4] Installing Frontend dependencies...${NC}"
cd frontend
npm install
echo -e "${GREEN}✅ Frontend ready!${NC}"
cd ..

# ---------- ADMIN ----------
echo -e "${GREEN}[3/4] Installing Admin dependencies...${NC}"
cd admin
npm install
echo -e "${GREEN}✅ Admin ready!${NC}"
cd ..

echo ""
echo -e "${BLUE}============================================"
echo "  ✅  SETUP COMPLETE!"
echo "============================================${NC}"
echo ""
echo -e "${YELLOW}🚀 To start the project, open 3 terminals:${NC}"
echo ""
echo -e "  ${GREEN}Terminal 1 — Backend:${NC}"
echo "    cd backend"
echo "    source venv/bin/activate"
echo "    python manage.py runserver"
echo ""
echo -e "  ${GREEN}Terminal 2 — Frontend:${NC}"
echo "    cd frontend"
echo "    npm start"
echo ""
echo -e "  ${GREEN}Terminal 3 — Admin Panel:${NC}"
echo "    cd admin"
echo "    npm start"
echo ""
echo -e "${YELLOW}📋 URLs:${NC}"
echo "  Frontend:     http://localhost:3000"
echo "  Admin Panel:  http://localhost:3001"
echo "  Backend API:  http://localhost:8000/api"
echo ""
echo -e "${YELLOW}🔑 Admin Login:${NC}"
echo "  Email:    admin@gadaelectronics.com"
echo "  Password: Admin@1234"
echo ""
