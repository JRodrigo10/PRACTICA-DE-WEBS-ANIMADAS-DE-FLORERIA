from decimal import Decimal

from django.core.management.base import BaseCommand

from shop.models import Category, Product


class Command(BaseCommand):
    help = 'Seed Luminosa with sample categories and products'

    def handle(self, *args, **options):
        Category.objects.all().delete()
        Product.objects.all().delete()

        categories = {
            'arreglos': Category.objects.create(
                name='Arreglos',
                slug='arreglos',
                description='Composiciones curadas para cada momento.',
            ),
            'temporada': Category.objects.create(
                name='Temporada',
                slug='temporada',
                description='Flores de estación, seleccionadas a mano.',
            ),
            'eventos': Category.objects.create(
                name='Eventos',
                slug='eventos',
                description='Instalaciones florales para celebraciones.',
            ),
        }

        products = [
            {
                'category': categories['arreglos'],
                'name': 'Orquídea Blanca',
                'slug': 'orquidea-blanca',
                'tagline': 'Pureza en cada pétalo.',
                'description': (
                    'Orquídeas blancas de importación con ranúnculos '
                    'en tono blush, atadas con cinta de seda. '
                    'Presentación en caja de regalo con tarjeta personalizada.'
                ),
                'price': Decimal('145.00'),
                'image': 'shop/images/bouquet-orchid.png',
                'featured': True,
            },
            {
                'category': categories['arreglos'],
                'name': 'Rosa Profunda',
                'slug': 'rosa-profunda',
                'tagline': 'Intensidad y elegancia.',
                'description': (
                    'Rosas rojas y rosadas en gradación cromática, '
                    'con follaje de eucalipto plateado. '
                    'Ideal para aniversarios y gestos significativos.'
                ),
                'price': Decimal('128.00'),
                'image': 'shop/images/bouquet-roses.png',
                'featured': True,
            },
            {
                'category': categories['temporada'],
                'name': 'Brisa de Temporada',
                'slug': 'brisa-temporada',
                'tagline': 'Lo mejor del mes.',
                'description': (
                    'Anémonas lavanda y blancas con ramas de eucalipto. '
                    'Selección semanal según disponibilidad del mercado.'
                ),
                'price': Decimal('98.00'),
                'image': 'shop/images/bouquet-seasonal.png',
                'featured': True,
            },
            {
                'category': categories['eventos'],
                'name': 'Mesa de Gala',
                'slug': 'mesa-de-gala',
                'tagline': 'Centros para ocasiones especiales.',
                'description': (
                    'Arreglo horizontal para mesa de comedor o evento. '
                    'Peonías, rosas garden y follaje texturizado. '
                    'Consulta disponibilidad con 72 horas de anticipación.'
                ),
                'price': Decimal('220.00'),
                'image': 'shop/images/hero-flowers.png',
                'featured': False,
            },
        ]

        for data in products:
            Product.objects.create(**data)

        self.stdout.write(self.style.SUCCESS('Datos de ejemplo creados.'))
