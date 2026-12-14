from rest_framework.routers import DefaultRouter
from . import views
r = DefaultRouter()
r.register("departments", views.DepartmentViewSet); r.register("sections", views.SectionViewSet)
r.register("assets", views.AssetViewSet)
urlpatterns = r.urls
