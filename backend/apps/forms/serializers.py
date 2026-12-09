from rest_framework import serializers

from apps.cms.models import Document
from apps.investment.models import Sector

from .models import (
    AdvisoryRequest,
    ContactSubmission,
    InvestmentRange,
    ProjectApplication,
    ProjectApplicationStatus,
    ResourceDownloadLead,
)


class SubmissionSerializerMixin:
    read_only_fields = (
        "id",
        "status",
        "crm_synced",
        "crm_record_id",
        "created_at",
        "updated_at",
    )


class ContactSubmissionSerializer(SubmissionSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = (
            "id",
            "full_name",
            "email",
            "phone",
            "company",
            "country",
            "message",
            "source",
            "status",
            "crm_synced",
            "crm_record_id",
            "created_at",
            "updated_at",
        )
        read_only_fields = SubmissionSerializerMixin.read_only_fields


class ProjectApplicationSerializer(serializers.ModelSerializer):
    """Formulario público «Postula tu proyecto» (mismos campos que el formulario de WordPress)."""

    first_name = serializers.CharField(max_length=100, write_only=True)
    last_name = serializers.CharField(max_length=100, write_only=True)
    company_name = serializers.CharField(source="company", max_length=200, write_only=True)
    project_description = serializers.CharField(source="details", max_length=150, write_only=True)
    sector = serializers.SlugRelatedField(
        source="sector_ref", slug_field="slug", queryset=Sector.objects.filter(is_active=True), write_only=True
    )
    company_fax = serializers.CharField(required=False, allow_blank=True, write_only=True)
    status = serializers.CharField(read_only=True)
    locale = serializers.ChoiceField(choices=("es", "en"), required=False, default="es", write_only=True)

    class Meta:
        model = ProjectApplication
        fields = (
            "locale",
            "first_name",
            "last_name",
            "company_name",
            "job_title",
            "email",
            "website",
            "country",
            "project_name",
            "sector",
            "honduras_presence",
            "project_type",
            "project_description",
            "investment_range",
            "feasibility_studies",
            "project_stage",
            "consent",
            "company_fax",
            "status",
            "reference_code",
            "created_at",
        )
        read_only_fields = ("reference_code", "created_at")
        _required = {"required": True, "allow_blank": False, "write_only": True}
        extra_kwargs = {
            "job_title": {**_required, "max_length": 150},
            "email": {"required": True, "max_length": 254, "write_only": True},
            "website": {"required": False, "allow_blank": True, "write_only": True},
            "country": {**_required, "max_length": 120},
            "project_name": {"required": False, "allow_blank": True, "max_length": 255, "write_only": True},
            "honduras_presence": _required,
            "project_type": _required,
            "investment_range": _required,
            "feasibility_studies": _required,
            "project_stage": _required,
            "consent": {"required": True, "write_only": True},
        }

    def to_internal_value(self, data):
        if not hasattr(data, "keys"):
            raise serializers.ValidationError("Se esperaba un objeto JSON.")
        unknown = set(data.keys()) - set(self.fields)
        if "status" in data:
            unknown.add("status")
        if unknown:
            raise serializers.ValidationError({key: "Campo no permitido." for key in sorted(unknown)})
        return super().to_internal_value(data)

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Debe aceptar el consentimiento de contacto.")
        return value

    def validate_investment_range(self, value):
        if value == InvestmentRange.UNDER_10M:
            raise serializers.ValidationError("Seleccione un rango de inversión válido.")
        return value

    def validate(self, attrs):
        if attrs.pop("company_fax", "").strip():
            raise serializers.ValidationError({"company_fax": "Solicitud inválida."})
        first = attrs.pop("first_name").strip()
        last = attrs.pop("last_name").strip()
        attrs["full_name"] = f"{first} {last}".strip()
        return attrs

    def create(self, validated_data):
        validated_data.pop("locale", None)
        sector = validated_data["sector_ref"]
        return ProjectApplication.objects.create(
            **validated_data,
            source="website_project_submission",
            status=ProjectApplicationStatus.NEW,
            sector=sector.slug,
            message="",
        )


class AdvisoryRequestSerializer(SubmissionSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = AdvisoryRequest
        fields = (
            "id",
            "full_name",
            "email",
            "phone",
            "company",
            "country",
            "message",
            "advisory_type",
            "sector",
            "source",
            "status",
            "crm_synced",
            "crm_record_id",
            "created_at",
            "updated_at",
        )
        read_only_fields = SubmissionSerializerMixin.read_only_fields


class ResourceDownloadLeadSerializer(SubmissionSerializerMixin, serializers.ModelSerializer):
    document_id = serializers.PrimaryKeyRelatedField(
        source="document",
        queryset=Document.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = ResourceDownloadLead
        fields = (
            "id",
            "full_name",
            "email",
            "phone",
            "company",
            "country",
            "resource_name",
            "document_id",
            "details",
            "source",
            "status",
            "crm_synced",
            "crm_record_id",
            "created_at",
            "updated_at",
        )
        read_only_fields = SubmissionSerializerMixin.read_only_fields


class GatedResourceDownloadSerializer(serializers.Serializer):
    strapi_document_id = serializers.RegexField(r"^[a-z0-9]{1,64}$")
    locale = serializers.ChoiceField(choices=("es", "en"))
    full_name = serializers.CharField(max_length=200, required=False)
    email = serializers.EmailField(max_length=254, required=False)
    company = serializers.CharField(max_length=200, required=False)
    country = serializers.CharField(max_length=120, required=False)
    details = serializers.CharField(max_length=1000, required=False)
    consent = serializers.BooleanField(required=False)
    remember_token = serializers.CharField(max_length=256, required=False)
    website = serializers.CharField(max_length=255, required=False, allow_blank=True, write_only=True)

    def validate(self, attrs):
        if attrs.get("website"):
            raise serializers.ValidationError("Invalid submission.")
        if attrs.get("remember_token"):
            return attrs

        fields = ("full_name", "email", "company", "country", "details", "consent")
        errors = {field: "This field is required." for field in fields if not attrs.get(field)}
        if errors:
            raise serializers.ValidationError(errors)
        return attrs
