from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Image, Place


class ImageInline(admin.StackedInline):
    model = Image
    extra = 1
    fields = ("image", "position", "image_preview")
    readonly_fields = ("image_preview",)

    class Media:
        css = {"all": ("admin/css/drag-drop.css",)}
        js = ("admin/js/drag-drop.js",)

    def image_preview(self, obj):
        if obj.pk and obj.image:
            return format_html(
                '<img src="{}" style="max-height: 300px; max-width: 400px; display: block; margin: 10px 0;" />',
                obj.image.url,
            )
        return "Появится после сохранения"

    image_preview.short_description = "Предпросмотр"


@admin.register(Place)
class PlaceAdmin(admin.ModelAdmin):
    list_display = ("title", "lat", "lng", "images_count")
    list_editable = ("lat", "lng")
    search_fields = ("title",)
    inlines = [ImageInline]
    fieldsets = (
        (
            None,
            {
                "fields": ("title", ("lat", "lng")),
                "description": (
                    "Координаты можно не вводить вручную: найдите место в строке поиска "
                    "над полями или кликните по спутниковой карте. Маркер можно перетащить."
                ),
            },
        ),
        ("Описание", {"fields": ("description_short", "description_long")}),
        (
            "Видео",
            {
                "fields": ("video_url", "video_file"),
                "description": "Показывается в подробной карточке. Достаточно ссылки или файла.",
            },
        ),
        (
            "Моё место",
            {
                "fields": ("my_block",),
                "description": "Этот блок показывается внизу карточки места на карте.",
            },
        ),
    )

    class Media:
        css = {
            "all": (
                "https://unpkg.com/leaflet@1.6.0/dist/leaflet.css",
                "admin/css/place-map.css",
            )
        }
        js = (
            "https://unpkg.com/leaflet@1.6.0/dist/leaflet.js",
            "admin/js/place-map.js",
        )

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_images_count=Count("images"))

    def images_count(self, obj):
        return obj._images_count

    images_count.short_description = "Фотографии"
    images_count.admin_order_field = "_images_count"


@admin.register(Image)
class ImageAdmin(admin.ModelAdmin):
    list_display = ("place", "position", "image_preview")
    list_filter = ("place",)

    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="max-height: 80px; max-width: 80px;" />',
                obj.image.url,
            )
        return "Нет изображения"

    image_preview.short_description = "Превью"
