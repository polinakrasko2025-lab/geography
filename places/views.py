from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from .models import Place


def index(request):
    places = Place.objects.all()

    features = []
    for place in places:
        feature = {
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [place.lng, place.lat]},
            "properties": {
                "title": place.title,
                "placeId": place.id,
                "detailsUrl": f"/places/{place.id}/",
            },
        }
        features.append(feature)

    geojson_data = {"type": "FeatureCollection", "features": features}

    # в шаблоне выводится через json_script — безопасно для любых названий
    context = {"places_geojson": geojson_data}

    return render(request, "index.html", context)


def place_detail(request, pk):
    place = get_object_or_404(Place, pk=pk)

    images = [request.build_absolute_uri(img.image.url) for img in place.images.all()]

    data = {
        "title": place.title,
        "imgs": images,
        "description_short": place.description_short,
        "description_long": place.description_long,
        "my_block": place.my_block,
        "video_url": place.video_url,
        "video_file": (
            request.build_absolute_uri(place.video_file.url) if place.video_file else ""
        ),
        "coordinates": {"lng": place.lng, "lat": place.lat},
    }

    return JsonResponse(data)
