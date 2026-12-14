from django.db.models import Q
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

    def get_queryset(self):
        qs, p = super().get_queryset(), self.request.query_params
        if p.get("type"): qs = qs.filter(asset_type=p["type"])
        if p.get("needs_review") == "true": qs = qs.filter(needs_review=True)
        if p.get("q"):
            q = p["q"]
            qs = qs.filter(Q(tag__icontains=q) | Q(hostname__icontains=q) | Q(location__icontains=q) |
                           Q(section__name__icontains=q) | Q(section__department__name__icontains=q) |
                           Q(details__icontains=q))
        return qs

    @action(detail=False, methods=["post"])
    def review(self, request):
        p = request.data
        d = dict(p.get("details", {})); atype = p.get("asset_type")
        section = Section.objects.filter(pk=p.get("section")).first()
        has_issue = bool(p.get("has_issue")); remarks = (p.get("remarks") or "").strip()
        if not has_issue and not remarks: remarks = "None"
        errors = validate_asset(atype, section, d, has_issue, remarks)
        if errors: return Response({"valid": False, "errors": errors}, status=400)
        tag, host = d["tag"].strip(), d.get("hostname", "").strip()
        existing = Asset.objects.filter(asset_type=atype, tag__iexact=tag).first()
        if not existing and host:
            existing = Asset.objects.filter(asset_type=atype, hostname__iexact=host).first()
        fields = dict(section=section, asset_type=atype, tag=tag, hostname=host, location=d.get("location", ""),
                      details=d, observed_status=p.get("observed_status", ""), has_issue=has_issue, remarks=remarks,
                      needs_review=False, review_note="")
        if existing:
            for k, v in fields.items(): setattr(existing, k, v)
            existing.save(); obj, act = existing, "updated"
        else:
            obj, act = Asset.objects.create(**fields), "created"
        return Response({"valid": True, "action": act, "asset": AssetSerializer(obj).data})