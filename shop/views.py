from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render

from .forms import ContactForm
from .models import Category, Product


def home(request):
    featured = Product.objects.filter(featured=True, in_stock=True)[:3]
    return render(request, 'shop/home.html', {'featured': featured})


def catalog(request):
    category_slug = request.GET.get('categoria')
    categories = Category.objects.all()
    products = Product.objects.filter(in_stock=True)

    if category_slug:
        category = get_object_or_404(Category, slug=category_slug)
        products = products.filter(category=category)
    else:
        category = None

    return render(request, 'shop/catalog.html', {
        'categories': categories,
        'products': products,
        'active_category': category,
    })


def product_detail(request, slug):
    product = get_object_or_404(Product, slug=slug, in_stock=True)
    related = Product.objects.filter(
        category=product.category,
        in_stock=True,
    ).exclude(pk=product.pk)[:2]
    return render(request, 'shop/product_detail.html', {
        'product': product,
        'related': related,
    })


def contact(request):
    product = None
    initial_data = {}

    if request.method == 'POST':
        form = ContactForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                'Recibimos tu mensaje. Te responderemos en menos de 24 horas.',
            )
            return redirect('shop:contact')
    else:
        product_slug = request.GET.get('producto')
        if product_slug:
            try:
                product = Product.objects.get(slug=product_slug, in_stock=True)
                empaque = request.GET.get('empaque', 'Envoltura de Papel')
                fecha = request.GET.get('fecha', '')
                nota = request.GET.get('nota', '')
                
                # Formatear la fecha a dd/mm/aaaa
                fecha_str = fecha
                if fecha:
                    try:
                        from datetime import datetime
                        dt = datetime.strptime(fecha, '%Y-%m-%d')
                        fecha_str = dt.strftime('%d/%m/%Y')
                    except ValueError:
                        pass
                
                msg = f"Hola, me gustaría pedir el arreglo '{product.name}'."
                msg += f"\n- Empaque: {empaque}"
                if fecha_str:
                    msg += f"\n- Fecha de entrega: {fecha_str}"
                if nota:
                    msg += f"\n- Dedicatoria en tarjeta: \"{nota}\""
                
                initial_data['message'] = msg
            except Product.DoesNotExist:
                pass
        
        form = ContactForm(initial=initial_data)

    return render(request, 'shop/contact.html', {
        'form': form,
        'product': product,
    })
