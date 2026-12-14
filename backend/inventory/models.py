from django.db import models

class Department(models.Model):
    name = models.CharField(max_length=120, unique=True)
    def __str__(self): return self.name

class Section(models.Model):
    department = models.ForeignKey(Department, related_name="sections", on_delete=models.CASCADE)
    name = models.CharField(max_length=120)
    class Meta: unique_together = ("department", "name")
    def __str__(self): return f"{self.department} / {self.name}"

class Asset(models.Model):
    TYPES = [("tv", "TV"), ("ip_phone", "IP Phone"), ("printer_scanner", "Printer / Scanner"), ("pc", "PC")]
    section = models.ForeignKey(Section, related_name="assets", null=True, blank=True, on_delete=models.SET_NULL)
    asset_type = models.CharField(max_length=20, choices=TYPES)
    tag = models.CharField(max_length=60, blank=True, db_index=True)
    hostname = models.CharField(max_length=80, blank=True, db_index=True)
    location = models.CharField(max_length=120, blank=True)
    details = models.JSONField(default=dict)
    observed_status = models.CharField(max_length=200, blank=True)
    has_issue = models.BooleanField(default=False)
    remarks = models.TextField(default="None")
    recommendation = models.TextField(default="None")
    needs_review = models.BooleanField(default=False, db_index=True)
    review_note = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)