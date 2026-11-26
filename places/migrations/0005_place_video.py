from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("places", "0004_seed_shvedskaya_gora"),
    ]

    operations = [
        migrations.AddField(
            model_name="place",
            name="video_url",
            field=models.URLField(
                blank=True,
                help_text="Ссылка на YouTube, Vimeo, Rutube или прямая ссылка на файл .mp4.",
                verbose_name="Видео (ссылка)",
            ),
        ),
        migrations.AddField(
            model_name="place",
            name="video_file",
            field=models.FileField(
                blank=True,
                help_text="Можно загрузить своё видео. Если указан файл, ссылка выше игнорируется.",
                upload_to="videos/",
                verbose_name="Видео (файл)",
            ),
        ),
    ]
