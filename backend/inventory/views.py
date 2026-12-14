from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Department, Section, Asset
from .serializers import DepartmentSerializer, SectionSerializer, AssetSerializer
from .logic import validate_asset

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.prefetch_related("sections"); serializer_class = DepartmentSerializer

class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.all(); serializer_class = SectionSerializer

class AssetViewSet(viewsets.ModelViewSet):
    queryset = Asset.objects.select_related("section__department").order_by("-updated_at")
    serializer_class = AssetSerializer

    @action(detail=False, methods=["post"])
    def review(self, request):
        """Search existing -> update or create -> validate -> save (the flow's back half)."""
        p = request.data
        d = dict(p.get("details", {})); atype = p.get("asset_type")
        section = Section.objects.filter(pk=p.get("section")).first()
        has_issue = bool(p.get("has_issue")); remarks = (p.get("remarks") or "").strip()
        if not has_issue and not remarks: remarks = "None"   # Record Confirmed Condition
        errors = validate_asset(atype, section, d, has_issue, remarks)
        if errors: return Response({"valid": False, "errors": errors}, status=400)
        tag, host = d["tag"].strip(), d.get("hostname", "").strip()
        existing = Asset.objects.filter(asset_type=atype, tag__iexact=tag).first()
        if not existing and host:
            existing = Asset.objects.filter(asset_type=atype, hostname__iexact=host).first()
        fields = dict(section=section, asset_type=atype, tag=tag, hostname=host, location=d.get("location", ""),
                      details=d, observed_status=p.get("observed_status", ""), has_issue=has_issue, remarks=remarks)
        if existing:
            for k, v in fields.items(): setattr(existing, k, v)
            existing.save(); obj, act = existing, "updated"
        else:
            obj, act = Asset.objects.create(**fields), "created"
        return Response({"valid": True, "action": act, "asset": AssetSerializer(obj).data})
