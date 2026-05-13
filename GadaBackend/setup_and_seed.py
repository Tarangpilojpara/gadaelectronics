"""
Run this after migrations:
    python setup_and_seed.py

Creates superuser + sample products + hero slides.
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gada_electronics.settings')
django.setup()

from apps.users.models import CustomUser
from apps.products.models import Product
from apps.offers.models import HeroSlide

# ── Superuser ──────────────────────────────────────────────
if not CustomUser.objects.filter(email='admin@gadaelectronics.com').exists():
    CustomUser.objects.create_superuser(
        username='admin',
        email='admin@gadaelectronics.com',
        password='Admin@1234',
        first_name='Admin',
        last_name='Gada',
    )
    print('✅ Superuser created → admin@gadaelectronics.com / Admin@1234')
else:
    print('ℹ️  Superuser already exists.')

# ── Hero Slides ────────────────────────────────────────────
slides = [
    {'title': 'Next-Gen Smartphones',  'subtitle': 'Discover the latest phones with cutting-edge technology', 'button_text': 'Shop Phones',   'link': '/products?category=phone',        'order': 1},
    {'title': 'Power Laptops',          'subtitle': 'Unleash your productivity with top performance laptops',  'button_text': 'Shop Laptops',   'link': '/products?category=laptop',       'order': 2},
    {'title': 'Smart Watches',          'subtitle': 'Stay connected and stylish with premium smartwatches',    'button_text': 'Shop Watches',   'link': '/products?category=smart_watch',  'order': 3},
    {'title': 'Premium Headphones',     'subtitle': 'Experience pure sound with our audiophile collection',    'button_text': 'Shop Audio',     'link': '/products?category=headphone',    'order': 4},
    {'title': 'Home Appliances',        'subtitle': 'Smart TVs, ACs and more for your perfect home',          'button_text': 'Shop Now',       'link': '/products?category=tv',           'order': 5},
]
for s in slides:
    HeroSlide.objects.get_or_create(title=s['title'], defaults={**s, 'is_active': True})
print(f'✅ {len(slides)} hero slides ready.')

# ── Sample Products ────────────────────────────────────────
PRODUCTS = [
    dict(name='iPhone 15 Pro',         slug='iphone-15-pro',         category='phone',              brand='Apple',    description='A17 Pro chip, titanium design, 48MP camera system. The most powerful iPhone ever built.', price=134900, discount_price=129900, stock=25, is_featured=True,  rating=4.8, review_count=234),
    dict(name='Samsung Galaxy S24',    slug='samsung-galaxy-s24',    category='phone',              brand='Samsung',  description='Galaxy AI is here. Circle to Search, Live Translate, Generative Edit and more.',          price=79999,  discount_price=74999,  stock=40, is_featured=True,  rating=4.6, review_count=198),
    dict(name='OnePlus 12',            slug='oneplus-12',            category='phone',              brand='OnePlus',  description='Snapdragon 8 Gen 3, Hasselblad camera, 100W SUPERVOOC charging.',                         price=64999,  discount_price=59999,  stock=30, is_featured=False, rating=4.5, review_count=142),
    dict(name='MacBook Air M3',        slug='macbook-air-m3',        category='laptop',             brand='Apple',    description='Supercharged by M3. Up to 18 hours battery. Stunning Liquid Retina display.',              price=114900, discount_price=109900, stock=15, is_featured=True,  rating=4.9, review_count=312),
    dict(name='Dell XPS 15',           slug='dell-xps-15',           category='laptop',             brand='Dell',     description='InfinityEdge OLED, 13th Gen Intel Core i9, RTX 4070, premium build quality.',              price=189990, discount_price=179990, stock=10, is_featured=True,  rating=4.7, review_count=156),
    dict(name='HP Pavilion 15',        slug='hp-pavilion-15',        category='laptop',             brand='HP',       description='AMD Ryzen 5, 16GB RAM, 512GB SSD. Perfect for everyday computing and students.',           price=54990,  discount_price=49990,  stock=35, is_featured=False, rating=4.3, review_count=89),
    dict(name='Sony WH-1000XM5',       slug='sony-wh1000xm5',       category='headphone',          brand='Sony',     description='Industry-leading noise cancelling, 30hr battery, crystal clear hands-free calling.',         price=29990,  discount_price=24990,  stock=60, is_featured=True,  rating=4.8, review_count=445),
    dict(name='boAt Rockerz 550',      slug='boat-rockerz-550',      category='headphone',          brand='boAt',     description='40mm drivers, 20hr playback, foldable design. Best budget wireless headphone.',              price=2499,   discount_price=1799,   stock=120, is_featured=False, rating=4.2, review_count=2341),
    dict(name='Apple Watch Series 9',  slug='apple-watch-series-9',  category='smart_watch',        brand='Apple',    description='Double Tap gesture, brighter always-on display, advanced health sensors.',                  price=41900,  discount_price=38900,  stock=35, is_featured=True,  rating=4.7, review_count=287),
    dict(name='Samsung Galaxy Watch 6',slug='samsung-galaxy-watch-6',category='smart_watch',        brand='Samsung',  description='Advanced health monitoring, BioActive sensor, Wear OS powered.',                            price=26999,  discount_price=23999,  stock=28, is_featured=False, rating=4.5, review_count=178),
    dict(name='Samsung 65" 4K TV',     slug='samsung-65-4k-tv',      category='tv',                 brand='Samsung',  description='Crystal UHD 4K, Dynamic Crystal Color, AirSlim design, Smart TV with Alexa.',              price=84990,  discount_price=74990,  stock=20, is_featured=True,  rating=4.5, review_count=123),
    dict(name='LG 55" OLED TV',        slug='lg-55-oled-tv',         category='tv',                 brand='LG',       description='OLED evo panel, α9 AI Processor 4K, Dolby Vision IQ, webOS 23.',                          price=119990, discount_price=109990, stock=12, is_featured=False, rating=4.8, review_count=94),
    dict(name='Daikin 1.5T Split AC',  slug='daikin-1-5t-ac',        category='ac',                 brand='Daikin',   description='5-star inverter, PM 2.5 filter, auto-cleaning, wifi control. Most energy efficient.',        price=52990,  discount_price=46990,  stock=18, is_featured=False, rating=4.6, review_count=201),
    dict(name='Voltas 1.5T AC',        slug='voltas-1-5t-ac',        category='ac',                 brand='Voltas',   description='4-star rated, copper condenser, 5-in-1 convertible, fast cooling technology.',              price=38990,  discount_price=34990,  stock=22, is_featured=False, rating=4.4, review_count=167),
    dict(name='Samsung 8kg Washer',    slug='samsung-8kg-washer',    category='washing_machine',    brand='Samsung',  description='Ecobubble technology, AI control, hygiene steam, digital inverter motor.',                  price=44990,  discount_price=38990,  stock=15, is_featured=False, rating=4.5, review_count=88),
    dict(name='Logitech MX Master 3S', slug='logitech-mx-master-3s', category='computer_accessory', subcategory='mouse',    brand='Logitech', description='MagSpeed scroll, ultra-quiet clicks, 8K DPI, ergonomic design for pros.', price=10995, discount_price=8995, stock=80, is_featured=False, rating=4.9, review_count=562),
    dict(name='Keychron K2 Keyboard',  slug='keychron-k2',           category='computer_accessory', subcategory='keyboard', brand='Keychron', description='75% layout, hot-swappable, RGB backlight, Mac/Windows compatible.', price=7999,  discount_price=6999,  stock=55, is_featured=False, rating=4.7, review_count=321),
    dict(name='Samsung 1TB SSD T7',    slug='samsung-ssd-t7-1tb',    category='storage',            brand='Samsung',  description='NVMe speed 1050 MB/s, USB 3.2 Gen 2, compact and durable metal body.',                     price=8999,   discount_price=6999,   stock=100, is_featured=False, rating=4.7, review_count=389),
    dict(name='Seagate 2TB HDD',       slug='seagate-2tb-hdd',       category='storage',            brand='Seagate',  description='2TB portable hard drive, USB 3.0, compact design, works with PC and Mac.',                 price=4999,   discount_price=3999,   stock=150, is_featured=False, rating=4.4, review_count=512),
    dict(name='JBL Flip 6',            slug='jbl-flip-6',            category='music',              brand='JBL',      description='Powerful sound, IP67 waterproof, 12hr playtime, PartyBoost multi-speaker.',                 price=11999,  discount_price=9999,   stock=70, is_featured=False, rating=4.6, review_count=678),
]

created_count = 0
for p in PRODUCTS:
    subcategory = p.pop('subcategory', None)
    obj, created = Product.objects.get_or_create(
        slug=p['slug'],
        defaults={**p, 'subcategory': subcategory, 'is_active': True}
    )
    if created:
        created_count += 1

print(f'✅ {created_count} new products created ({len(PRODUCTS)} total checked).')
print()
print('🚀 Setup complete!')
print('   Admin URL : http://localhost:8000/django-admin/')
print('   API URL   : http://localhost:8000/api/')
print('   Login     : admin@gadaelectronics.com / Admin@1234')
