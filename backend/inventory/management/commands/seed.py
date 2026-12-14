from django.core.management.base import BaseCommand
from inventory.models import Department, Section
DATA = {"Information Technology": ["Systems", "Network"], "Customer Service": ["Counter", "Hotline"],
        "Finance": ["Billing", "Cashiering"], "Engineering": ["Planning", "Operations"]}
class Command(BaseCommand):
    def handle(self, *a, **k):
        for d, ss in DATA.items():
            dep, _ = Department.objects.get_or_create(name=d)
            for s in ss: Section.objects.get_or_create(department=dep, name=s)
        self.stdout.write("Seeded.")
