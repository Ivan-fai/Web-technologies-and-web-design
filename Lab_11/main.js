$(document).ready(function () {
    let productsData = [];
    let currentCategory = 'all';
    let currentManufacturer = 'all';
    let searchQuery = '';

    $('.nav-link').on('click', function (e) {
        e.preventDefault();
        const targetTab = $(this).data('tab');

        $('.nav-link').removeClass('active-nav');
        $(this).addClass('active-nav');

        $('.page-section').addClass('hidden');
        $(`.tab-${targetTab}`).removeClass('hidden');
    });

    //iніціалізація слайдерів 
    $('.slider-bg').each(function () {
        const $slider = $(this);
        let index = 0;
        const $slides = $slider.find('.photo');
        const $dots = $slider.find('.slider-dots_item');

        function updateSlider(newIndex) {
            if (newIndex >= $slides.length) index = 0;
            else if (newIndex < 0) index = $slides.length - 1;
            else index = newIndex;

            $slides.hide().eq(index).fadeIn(300);
            $dots.removeClass('active').eq(index).addClass('active');
        }

        $slider.find('.prev, .next').on('click', function () {
            const step = Number($(this).data('step'));
            updateSlider(index + step);
        });

        $dots.on('click', function () {
            updateSlider(Number($(this).data('slide')));
        });

        updateSlider(0);
    });

    function saveToStorage() {
        localStorage.setItem('fitness_products_jq', JSON.stringify(productsData));
    }

    function loadProducts() {
        const saved = localStorage.getItem('fitness_products_jq');
        if (saved) {
            productsData = JSON.parse(saved);
            updateManufacturerSelect();
            showProducts();
        } else {
            $.getJSON('./products.json', function (data) {
                productsData = data;
                saveToStorage();
                updateManufacturerSelect();
                showProducts();
            }).fail(function () {
                $('#store-grid').html('<p class="empty-search">Помилка завантаження products.json</p>');
            });
        }
    }

    function updateManufacturerSelect() {
        const $select = $('#manufacturer-filter');
        $select.find('option:not([value="all"])').remove(); 

        const manufacturers = [];
        $.each(productsData, function (_, item) {
            if (item.manufacturer && !manufacturers.includes(item.manufacturer)) {
                manufacturers.push(item.manufacturer);
                $('<option>').val(item.manufacturer).text(item.manufacturer).appendTo($select);
            }
        });
    }

    function showProducts() {
        const $grid = $('#store-grid').empty();

        const filtered = $.grep(productsData, function (item) {
            if (currentCategory !== 'all' && item.category !== currentCategory) {
                return false;
            }
            if (currentManufacturer !== 'all' && item.manufacturer !== currentManufacturer) {
                return false;
            }
            if (searchQuery !== '') {
                const productName = item.name.toLowerCase();
                if (!productName.includes(searchQuery)) {
                    return false;
                }
            }

            return true;
        });

        if (filtered.length === 0) {
            $grid.html('<p class="empty-search">За вашим запитом товарів не знайдено</p>');
            return;
        }
        
        $.each(filtered, function (index, item) {
            const realIndex = productsData.indexOf(item);
            const categoryLabel = item.category === 'cardio' ? 'Кардіо / Фітнес' : 'Силове';

            let $mediaElement;
            if (item.image_path) {
                $mediaElement = $('<img>', { src: item.image_path, alt: item.name });
            } else {
                $mediaElement = $('<div>', { class: 'no-image', text: 'Фото відсутнє' });
            }

            const $card = $('<div>', { class: 'card', 'data-category': item.category });
            $card.append(
                $mediaElement,
                $('<h3>').text(item.name),
                $('<ul>').append(
                    `<li>Категорія: <b>${categoryLabel}</b></li>`,
                    `<li>Виробник: <b>${item.manufacturer}</b></li>`,
                    `<li>В наявності: <b>${item.amount} шт.</b></li>`
                ),
                $('<button>', {
                    class: 'delete-item-btn',
                    'data-index': realIndex,
                    text: 'Видалити запис'
                })
            );

            $grid.append($card);
        });
    }

    $('.cat-btn').on('click', function () {
        $('.cat-btn').removeClass('active-cat');
        $(this).addClass('active-cat');
        currentCategory = $(this).data('category');
        showProducts();
    });

    $('#search-input').on('input', function () {
        searchQuery = $(this).val().trim().toLowerCase();
        showProducts();
    });

    $('#manufacturer-filter').on('change', function () {
        currentManufacturer = $(this).val();
        showProducts();
    });

    $('#reset-filters-btn').on('click', function () {
        currentCategory = 'all';
        currentManufacturer = 'all';
        searchQuery = '';

        $('#search-input').val('');
        $('#manufacturer-filter').val('all');
        $('.cat-btn').removeClass('active-cat').filter('[data-category="all"]').addClass('active-cat');
        showProducts();
    });


    $('#add-product-form').on('submit', function (e) {
    e.preventDefault();

    const newProduct = {
        name: $('#new-name').val().trim(),
        category: $('#new-category').val(),
        manufacturer: $('#new-manufacturer').val().trim(),
        amount: Number($('#new-amount').val()),
        image_path: ''
    };

    productsData.push(newProduct);
    saveToStorage();
    updateManufacturerSelect();
    showProducts();
    this.reset();
    });

    $('#store-grid').on('click', '.delete-item-btn', function () {
        const idx = Number($(this).data('index'));
        productsData.splice(idx, 1);
        saveToStorage();
        updateManufacturerSelect();
        showProducts();
    });

    let fileHandle = null;

    $('#download-json-btn').on('click', async function () {
    const jsonString = JSON.stringify(productsData, null, 2);

    try {
        if (!fileHandle) {
            fileHandle = await window.showSaveFilePicker({
                suggestedName: 'products.json',
                types: [{
                    description: 'JSON File',
                    accept: { 'application/json': ['.json'] }
                }]
            });
        }
        const writable = await fileHandle.createWritable();
        await writable.write(jsonString);
        await writable.close();
    } catch (err) {
        console.log('Збереження скасовано:', err);
    }
    });

    loadProducts();
});