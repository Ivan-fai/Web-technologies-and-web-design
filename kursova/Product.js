class Product {
    constructor(name, category, manufacturer) {
        this.name = name;
        this.category = category;
        this.manufacturer = manufacturer;
    }
}

class CardioEquipment extends Product {
    constructor(name, manufacturer, amount, image_path) {
        super(name, 'cardio', manufacturer);
        this.amount = amount;
        this.image_path = image_path;
    }
}

class StrengthEquipment extends Product {
    constructor(name, manufacturer, amount, image_path) {
        super(name, 'strength', manufacturer);
        this.amount = amount;
        this.image_path = image_path;
    }
}

function productFactory(jsonObject) {
    if (jsonObject.category === 'cardio') {
        return new CardioEquipment(jsonObject.name, jsonObject.manufacturer, jsonObject.amount, jsonObject.image_path);
    } else {
        return new StrengthEquipment(jsonObject.name, jsonObject.manufacturer, jsonObject.amount, jsonObject.image_path);
    }
}

class Basket {
    products = [];

    add(product) {
        const currentTime = new Date().toLocaleTimeString();
        const itemWithTime = {
            name: product.name,
            category: product.category,
            addedTime: currentTime
        };
        this.products.push(itemWithTime);
        this.showBasket();
    }

    remove(index) {
        const removedItem = this.products[index];
        if (!removedItem) return;

        store.returnFromBasket(removedItem.name);

        this.products.splice(index, 1);
        this.showBasket();
    }

    showBasket() {
        const basketContainer = document.getElementById('basket-list');
        basketContainer.innerHTML = '';

        for (let i = 0; i < this.products.length; i++) {
            const item = this.products[i];
            const categoryName = item.category === 'cardio' ? 'Кардіо та фітнес' : 'Силове обладнання';

            basketContainer.innerHTML += `
                <div class="basket-item">
                    <span>[${item.addedTime}] ${item.name} (${categoryName})</span>
                    <button class="basket-remove-btn" onclick="store.basket.remove(${i})">Видалити</button>
                </div>
            `;
        }

        document.getElementById('basket-count').textContent = this.products.length;
    }
}

class Store {
    products = [];
    currentCategory = 'all';
    currentManufacturer = 'all';
    searchQuery = '';

    constructor() {
        this.basket = new Basket();
    }

    fillStoreWithProducts(jsonList) {
        this.products = [];
        for (const item of jsonList) {
            let itemProduct = productFactory(item);
            this.products.push(itemProduct);
        }
        this.fillManufacturerFilter();
    }
    
    fillManufacturerFilter() {
        const select = document.getElementById('manufacturer-filter');
        if (!select) return;

        select.innerHTML = '<option value="all">Усі виробники</option>';
        const uniqueManufacturers = [];

        for (const item of this.products) {
            if (item.manufacturer && !uniqueManufacturers.includes(item.manufacturer)) {
                uniqueManufacturers.push(item.manufacturer);
                select.innerHTML += `<option value="${item.manufacturer}">${item.manufacturer}</option>`;
            }
        }
    }

    switchCategory(category, btnElement) {
        this.currentCategory = category;

        const buttons = document.querySelectorAll('.cat-btn');
        for (const btn of buttons) {
            btn.classList.remove('active-cat');
        }
        if (btnElement) {
            btnElement.classList.add('active-cat');
        }

        this.showProducts();
    }

    filterByManufacturer(manufacturer) {
        this.currentManufacturer = manufacturer;
        this.showProducts();
    }

    searchProducts(query) {
        this.searchQuery = query.trim().toLowerCase();
        this.showProducts();
    }

    addToBasket(productName) {
        let foundProduct;

        for (const item of this.products) {
            if (item.name === productName) {
                foundProduct = item;
                break;
            }
        }

        if (foundProduct && foundProduct.amount > 0) {
            foundProduct.amount -= 1;
            this.basket.add(foundProduct);
            this.showProducts();
        }
    }

    returnFromBasket(productName) {
        for (const item of this.products) {
            if (item.name === productName) {
                item.amount += 1;
                break;
            }
        }
        this.showProducts();
    }

    showProducts() {
        const storeContainer = document.getElementById('store-grid');
        storeContainer.innerHTML = '';

        const isAllCategories = (this.currentCategory === 'all');
        const isAllManufacturers = (this.currentManufacturer === 'all');
        const hasSearchQuery = (this.searchQuery !== '');

        //filter items
        const filteredProducts = this.products.filter(item => {
            if (!isAllCategories && item.category !== this.currentCategory) {
                return false;
            }
            if (!isAllManufacturers && item.manufacturer !== this.currentManufacturer) {
                return false;
            }
            if (hasSearchQuery) {
                const productName = item.name.toLowerCase();
                if (!productName.includes(this.searchQuery)) {
                    return false;
                }
            }
            return true;
        });

        if (filteredProducts.length === 0) {
            storeContainer.innerHTML = '<p class="empty-search">За вашим запитом товарів не знайдено.</p>';
            return;
        }

        for (const item of filteredProducts) {
            const categoryLabel = item.category === 'cardio' ? 'Кардіо / Фітнес' : 'Силове';
            const realIndex = this.products.indexOf(item);

            storeContainer.innerHTML += `
                <div class="card">
                    <img src="${item.image_path}" alt="${item.name}">
                    <h3>${item.name}</h3>
                    <ul>
                        <li>Категорія: <b>${categoryLabel}</b></li>
                        <li>Виробник: <b>${item.manufacturer}</b></li>
                        <li>В наявності: <b>${item.amount} шт.</b></li>
                    </ul>
                    <button class="details-btn" onclick="store.showProductDetails(${realIndex})">
                        Детальніше
                    </button>
                    <button onclick="store.addToBasket('${item.name}')"
                     ${item.amount === 0 ? 'disabled' : ''}>
                        ${item.amount === 0 ? 'Немає в наявності' : 'Додати до кошика'}
                    </button>
                </div>
            `;
        }
    }

    showProductDetails(index) {
        const item = this.products[index];
        if (!item) return;

        const detailsContainer = document.getElementById('product-details');
        const categoryLabel = item.category === 'cardio' ? 'Кардіо та фітнес' : 'Силове обладнання';

        detailsContainer.innerHTML = `
            <div class="details-card">
                <button class="back-catalog-btn" onclick="switchTab('content')">
                    Повернутися до каталогу
                </button>

                <div class="details-top">
                    <div class="details-info">
                        <h2>${item.name}</h2>
                        <ul class="details-specs">
                            <li><span>Категорія:</span> <b>${categoryLabel}</b></li>
                            <li><span>Виробник:</span> <b>${item.manufacturer}</b></li>
                            <li><span>Наявність на складі:</span> <b>${item.amount} шт.</b></li>
                            <li><span>Артикул товару:</span> <b>FIT-00${index + 1}</b></li>
                            <li><span>Гарантія:</span> <b>12 місяців</b></li>
                        </ul>

                        <button class="details-buy-btn" onclick="store.addToBasket('${item.name}'); store.showProductDetails(${index})"
                            ${item.amount === 0 ? 'disabled' : ''}>
                            ${item.amount === 0 ? 'Немає в наявності' : 'Додати до кошика'}
                        </button>
                    </div>

                    <div class="details-image">
                        <img src="${item.image_path}" alt="${item.name}">
                    </div>
                </div>

                <div class="details-description">
                    <h3>Опис товару</h3>
                    <p>
                        Професійний спортивний інвентар «${item.name}» від виробника ${item.manufacturer} призначений для регулярних тренувань 
                        у домашніх умовах та фітнес-клубах. Виготовлений із зносостійких матеріалів, 
                        забезпечує комфорт, безпеку та високу ефективність під час виконання вправ.
                    </p>
                </div>
            </div>
        `;

        switchTab('details');
    }
}

async function start() {
    const saved = localStorage.getItem('fitness_products');
    let jsonList;

    if (saved) {
        jsonList = JSON.parse(saved);
    } else {
        jsonList = null;
    }
    if (!jsonList || jsonList.length === 0 || !jsonList[0].manufacturer){
        const response = await fetch('./products.json');
        jsonList = await response.json();
        localStorage.setItem('fitness_products', JSON.stringify(jsonList));
    }

    store.fillStoreWithProducts(jsonList);
    store.showProducts();
}

const store = new Store();
start();