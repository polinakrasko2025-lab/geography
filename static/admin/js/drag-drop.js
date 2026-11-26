// Перетаскивание файлов в админке (фото места и видео).
// Работает и для форм, добавленных кнопкой «Добавить ещё».
(function () {
    'use strict';

    function initInput(input) {
        // шаблон пустой формы (__prefix__) не трогаем: из него Django клонирует новые строки
        if (input.dataset.dragEnabled || input.name.indexOf('__prefix__') !== -1) {
            return;
        }
        input.dataset.dragEnabled = '1';

        var onlyImages = /image/.test(input.accept || '');
        var what = onlyImages ? 'фото' : 'видеофайл';

        var area = document.createElement('div');
        area.className = 'drag-drop-area';
        area.innerHTML =
            '<div class="drag-drop-text">Перетащите ' + what + ' сюда</div>' +
            '<div class="upload-hint">или нажмите, чтобы выбрать на компьютере</div>' +
            '<div class="file-name"></div>';

        var anchor = input.closest('p.file-upload') || input;
        anchor.parentNode.insertBefore(area, anchor.nextSibling);

        var nameBox = area.querySelector('.file-name');
        var previewUrl = null;

        function clearPreview() {
            var old = area.querySelector('.image-preview');
            if (old) { old.remove(); }
            if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
        }

        function show() {
            clearPreview();
            nameBox.classList.remove('error');
            if (!input.files || !input.files.length) {
                nameBox.textContent = '';
                return;
            }
            var file = input.files[0];
            nameBox.textContent = 'Выбран файл: ' + file.name;
            if (file.type.indexOf('image/') === 0) {
                previewUrl = URL.createObjectURL(file);
                var img = document.createElement('img');
                img.className = 'image-preview';
                img.src = previewUrl;
                area.appendChild(img);
            }
        }

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (name) {
            area.addEventListener(name, function (e) {
                e.preventDefault();
                e.stopPropagation();
            });
        });
        ['dragenter', 'dragover'].forEach(function (name) {
            area.addEventListener(name, function () { area.classList.add('dragover'); });
        });
        ['dragleave', 'drop'].forEach(function (name) {
            area.addEventListener(name, function () { area.classList.remove('dragover'); });
        });

        area.addEventListener('drop', function (e) {
            var files = e.dataTransfer && e.dataTransfer.files;
            if (!files || !files.length) { return; }
            var file = files[0];
            if (onlyImages && file.type.indexOf('image/') !== 0) {
                clearPreview();
                nameBox.textContent = 'Это не изображение: ' + file.name;
                nameBox.classList.add('error');
                return;
            }
            var transfer = new DataTransfer();
            transfer.items.add(file);
            input.files = transfer.files;
            show();
        });

        area.addEventListener('click', function () { input.click(); });
        input.addEventListener('change', show);
    }

    function initAll() {
        document.querySelectorAll('input[type="file"]').forEach(initInput);
    }

    document.addEventListener('DOMContentLoaded', initAll);
    // Django 4.1+: событие приходит при нажатии «Добавить ещё»
    document.addEventListener('formset:added', initAll);
})();
