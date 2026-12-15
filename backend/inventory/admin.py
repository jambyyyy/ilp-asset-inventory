from django.contrib import admin
from .models import Department, Section, Asset

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)

@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ("name", "department")
    list_filter = ("department",)
    search_fields = ("name", "department__name")

@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ("asset_type", "tag", "hostname", "location", "section", "observed_status", "needs_review", "updated_at")
    list_filter = ("asset_type", "needs_review", "observed_status", "location", "section__department")
    search_fields = ("tag", "hostname", "location", "section__name", "section__department__name", "remarks")
    list_editable = ("needs_review",)
    list_per_page = 50