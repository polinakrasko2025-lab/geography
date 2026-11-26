from ckeditor.fields import RichTextField
from django.db import models


class Place(models.Model):
    title = models.CharField("Название", max_length=200)
    description_short = RichTextField("Краткое описание", blank=True)
    description_long = RichTextField("Полное описание", blank=True)
    my_block = RichTextField(
        "Моё место (свой блок в карточке)",
        blank=True,
        help_text="Свободный блок внизу карточки: вставьте сюда свой текст, фото или ссылку.",
    )
    video_url = models.URLField(
        "Видео (ссылка)",
        blank=True,
        help_text="Ссылка на YouTube, Vimeo, Rutube или прямая ссылка на файл .mp4.",
    )
    video_file = models.FileField(
        "Видео (файл)",
        upload_to="videos/",
        blank=True,
        help_text="Можно загрузить своё видео. Если указан файл, ссылка выше игнорируется.",
    )
    lat = models.FloatField("Широта", default=53.16)
    lng = models.FloatField("Долгота", default=24.47)

    class Meta:
        ordering = ["id"]
        verbose_name = "место"
        verbose_name_plural = "места"

    def __str__(self):
        return self.title


class Image(models.Model):
    place = models.ForeignKey(Place, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField("Изображение", upload_to="places/")
    position = models.PositiveIntegerField(
        "Порядок",
        default=0,
        help_text="Меньше число — раньше. Фото с наименьшим числом — главное.",
    )

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "фото"
        verbose_name_plural = "фото"

    def __str__(self):
        return f"Изображение для {self.place.title}"
