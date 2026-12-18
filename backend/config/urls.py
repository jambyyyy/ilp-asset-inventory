from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # ...your existing paths, e.g.
    path('api/v1/inventory/', include('inventory.urls')),
]