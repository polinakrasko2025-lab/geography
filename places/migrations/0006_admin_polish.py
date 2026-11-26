from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("places", "0005_place_video"),
    ]

    operations = [
        migrations.AlterModelOptions(
            name="image",
            options={
                "ordering": ["position", "id"],
                "verbose_name": "фото",
                "verbose_name_plural": "фото",
            },
        ),
        migrations.AlterModelOptions(
            name="place",
            options={
                "ordering": ["id"],
                "verbose_name": "место",
                "verbose_name_plural": "места",
            },
        ),
        migrations.AlterField(
            model_name="image",
            name="position",
            field=models.PositiveIntegerField(
                default=0,
                help_text="Меньше число — раньше. Фото с наименьшим числом — главное.",
                verbose_name="Порядок",
            ),
        ),
        migrations.AlterField(
            model_name="place",
            name="lat",
            field=models.FloatField(default=53.16, verbose_name="Широта"),
        ),
        migrations.AlterField(
            model_name="place",
            name="lng",
            field=models.FloatField(default=24.47, verbose_name="Долгота"),
        ),
    ]
