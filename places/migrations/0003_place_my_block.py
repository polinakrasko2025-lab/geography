import ckeditor.fields
from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("places", "0002_alter_place_description_long_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="place",
            name="my_block",
            field=ckeditor.fields.RichTextField(
                blank=True,
                help_text="Свободный блок внизу карточки: вставьте сюда свой текст, фото или ссылку.",
                verbose_name="Моё место (свой блок в карточке)",
            ),
        ),
    ]
