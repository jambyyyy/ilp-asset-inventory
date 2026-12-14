from rest_framework import serializers
from .models import Department, Section, Asset

class SectionSerializer(serializers.ModelSerializer):
    class Meta: model = Section; fields = ["id", "name", "department"]

class DepartmentSerializer(serializers.ModelSerializer):
    sections = SectionSerializer(many=True, read_only=True)
    class Meta: model = Department; fields = ["id", "name", "sections"]

class AssetSerializer(serializers.ModelSerializer):
    section_name = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()
    def get_section_name(self, o): return o.section.name if o.section else ""
    def get_department_name(self, o): return o.section.department.name if o.section else ""
    class Meta: model = Asset; fields = "__all__"