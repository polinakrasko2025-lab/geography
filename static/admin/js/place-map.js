// Выбор координат места на спутниковой карте в админке.
(function () {
    'use strict';

    var DEFAULT_CENTER = [53.16, 24.47]; // Волковыск

    function init() {
        var latInput = document.getElementById('id_lat');
        var lngInput = document.getElementById('id_lng');
        if (!latInput || !lngInput || typeof L === 'undefined') { return; }

        var row = latInput.closest('.form-row');
        if (!row) { return; }

        var box = document.createElement('div');
        box.className = 'place-map-box';
        box.innerHTML =
            '<div class="place-map-search">' +
            '<input type="text" class="place-map-query" placeholder="Найти место, например: Шведская гора, Волковыск">' +
            '<button type="button" class="button place-map-find">Найти</button>' +
            '</div>' +
            '<p class="place-map-status"></p>' +
            '<div id="place-map"></div>';
        row.parentNode.insertBefore(box, row);

        var status = box.querySelector('.place-map-status');
        var query = box.querySelector('.place-map-query');

        function say(text, isError) {
            status.textContent = text || '';
            status.className = 'place-map-status' + (isError ? ' error' : '');
        }

        function num(input) {
            var v = parseFloat(String(input.value).replace(',', '.'));
            return isNaN(v) ? null : v;
        }

        var lat = num(latInput), lng = num(lngInput);
        var hasPoint = lat !== null && lng !== null;
        var start = hasPoint ? [lat, lng] : DEFAULT_CENTER;

        var map = L.map('place-map').setView(start, hasPoint ? 16 : 13);
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Esri, Maxar, Earthstar Geographics',
            maxNativeZoom: 18,
            maxZoom: 20
        }).addTo(map);
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
            maxNativeZoom: 18,
            maxZoom: 20
        }).addTo(map);

        var marker = null;

        function fire(input) {
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }

        function setPoint(latlng, moveMap) {
            var la = Math.round(latlng.lat * 1e6) / 1e6;
            var ln = Math.round(latlng.lng * 1e6) / 1e6;
            latInput.value = la;
            lngInput.value = ln;
            fire(latInput);
            fire(lngInput);
            placeMarker([la, ln]);
            if (moveMap) { map.setView([la, ln], Math.max(map.getZoom(), 16)); }
        }

        function placeMarker(pos) {
            if (marker) {
                marker.setLatLng(pos);
                return;
            }
            marker = L.marker(pos, { draggable: true }).addTo(map);
            marker.on('dragend', function () { setPoint(marker.getLatLng(), false); });
        }

        if (hasPoint) { placeMarker(start); }

        map.on('click', function (e) { setPoint(e.latlng, false); });

        function syncFromInputs() {
            var la = num(latInput), ln = num(lngInput);
            if (la === null || ln === null) { return; }
            if (la < -90 || la > 90 || ln < -180 || ln > 180) {
                say('Широта должна быть от −90 до 90, долгота — от −180 до 180.', true);
                return;
            }
            say('');
            placeMarker([la, ln]);
            map.setView([la, ln], Math.max(map.getZoom(), 16));
        }
        latInput.addEventListener('change', syncFromInputs);
        lngInput.addEventListener('change', syncFromInputs);

        function find() {
            var q = query.value.trim();
            if (!q) { return; }
            say('Ищу…');
            fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=ru&q=' + encodeURIComponent(q))
                .then(function (r) { return r.json(); })
                .then(function (items) {
                    if (!items.length) {
                        say('Ничего не найдено. Попробуйте добавить «Волковыск» или кликните по карте.', true);
                        return;
                    }
                    say('Найдено: ' + items[0].display_name);
                    setPoint({ lat: parseFloat(items[0].lat), lng: parseFloat(items[0].lon) }, true);
                })
                .catch(function () {
                    say('Поиск недоступен. Кликните по карте, чтобы поставить маркер.', true);
                });
        }
        box.querySelector('.place-map-find').addEventListener('click', find);
        query.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); find(); }
        });

        // карта в скрытой вкладке/свёрнутом блоке считает размер неверно
        setTimeout(function () { map.invalidateSize(); }, 200);
    }

    document.addEventListener('DOMContentLoaded', init);
})();
