from django.urls import path

from . import views

app_name = 'shop'

urlpatterns = [
    path('', views.home, name='home'),
    path('catalogo/', views.catalog, name='catalog'),
    path('flor/<slug:slug>/', views.product_detail, name='product_detail'),
    path('contacto/', views.contact, name='contact'),
]
