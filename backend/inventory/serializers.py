from rest_framework import serializers
from .models import Department, Section, Asset

class SectionSerializer(serializers.ModelSerializer):
    class Meta: model = Section; fields = ["id", "name", "department"]

class DepartmentSerializer(serializers.ModelSerializer):
    sections = SectionSerializer(many=True, read_only=True)
    class Meta: model = Department; fields = ["id", "name", "sections"]

class AssetSerializer(serializers.ModelSerializer):
    section_name = serializers.CharField(source="section.__str__", read_only=True)
    class Meta: model = Asset; fields = "__all__"
