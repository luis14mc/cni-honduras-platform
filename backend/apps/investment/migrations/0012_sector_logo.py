from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("investment", "0011_portfolio_territorial_fields")]

    operations = [
        migrations.AddField(
            model_name="sector", name="logo",
            field=models.ImageField(
                blank=True, null=True, upload_to="sectors/%Y/%m/",
                validators=[FileExtensionValidator(["png", "webp"])],
                help_text="Logo público del sector en PNG o WebP.",
            ),
        ),
        migrations.AlterField(
            model_name="sector", name="color_hex",
            field=models.CharField(
                blank=True, default="", max_length=7,
                validators=[RegexValidator(r"\A#[0-9A-Fa-f]{6}\Z", "Use un color hexadecimal de seis dígitos, por ejemplo #252A58.")],
            ),
        ),
        migrations.AlterField(
            model_name="sector", name="slug",
            field=models.SlugField(
                max_length=170, unique=True, db_index=True,
                help_text="El slug forma parte de las URLs del sector. Revíselo antes de crear el sector.",
            ),
        ),
    ]
