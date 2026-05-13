from django.db import models


class HeroSlide(models.Model):
    title       = models.CharField(max_length=255)
    subtitle    = models.CharField(max_length=255, blank=True, default='')
    image       = models.ImageField(upload_to='hero/', blank=True, null=True)
    link        = models.CharField(max_length=255, blank=True, default='')
    button_text = models.CharField(max_length=100, default='Shop Now')
    bg_color    = models.CharField(max_length=200, blank=True, default='linear-gradient(135deg,#1e40af,#3b82f6)')
    emoji       = models.CharField(max_length=10, blank=True, default='⚡')
    is_active   = models.BooleanField(default=True)
    order       = models.IntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'created_at']
        verbose_name = 'Hero Slide'
        verbose_name_plural = 'Hero Slides'

    def __str__(self):
        return self.title


class Offer(models.Model):
    title            = models.CharField(max_length=255)
    description      = models.TextField(blank=True, default='')
    image            = models.ImageField(upload_to='offers/', blank=True, null=True)
    discount_percent = models.IntegerField(default=0)
    coupon_code      = models.CharField(max_length=50, blank=True, default='')
    category_link    = models.CharField(max_length=100, blank=True, default='', help_text='e.g. phone, laptop, tv')
    is_active        = models.BooleanField(default=True)
    valid_from       = models.DateTimeField()
    valid_to         = models.DateTimeField()
    created_at       = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title