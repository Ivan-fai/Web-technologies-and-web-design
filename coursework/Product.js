//product data model
class Product {
    constructor(id, name,catid, category, manufacturer,amount,image_path,price,description) {
        this.id = id;
        this.name = name;
        this.catid = catid
        this.category = category;
        this.manufacturer = manufacturer;
        this.amount = amount;
        this.image_path = image_path;
        this.price = price;
        this.description = description;
    }
}

//shopping cart management
class Basket {
    products = [];

    //fetch saved cart items from database
    async loadFromServer() {
        try {
            const response = await fetch("bucket.php?action=load", { cache: "no-store" });
            if (!response.ok) return;
            const data = await response.json();

            if (data.status === "ok") {
                this.products = data.items.map(item => ({
                    id: Number(item.id),
                    name: item.name,
                    category: item.category,
                    price: Number(item.price),
                    quantity: Number(item.quantity)
                }));

                for (const bItem of this.products) {
                    const storeProd = store.products.find(p => p.id === bItem.id);
                    if (storeProd) {
                        storeProd.amount = Math.max(0, storeProd.amount - bItem.quantity);
                    }
                }
                this.showBasket();
                store.showProducts();
            }
        } catch (e) {
            console.error("Помилка завантаження кошика:", e);
        }
    }

    //add one unit of product to cart
    async add(product) {
        const formData = new FormData();
        formData.append("action", "add");
        formData.append("goods_id", product.id);

        const response = await fetch("bucket.php", { method: "POST", body: formData });
        const result = await response.json();

        if (result.status !== "ok") {
            alert(result.message || "Помилка додавання в кошик");
            return false;
        }

        const existing = this.products.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            this.products.push({
                id: product.id,
                name: product.name,
                category: product.category,
                price: Number(product.price),
                quantity: 1
            });
        }

        this.showBasket();
        return true;
    }

    //remove one unit of product from cart
    async remove(index) {
        const item = this.products[index];
        if (!item) return;

        const formData = new FormData();
        formData.append("action", "remove");
        formData.append("goods_id", item.id);

        const response = await fetch("bucket.php", { method: "POST", body: formData });
        const result = await response.json();

        if (result.status !== "ok") return;

        store.returnFromBasket(item.id);

        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            this.products.splice(index, 1);
        }

        this.showBasket();
    }

    //confirm order and update stock on server
    async checkout() {
        if (this.products.length === 0) return;

        const formData = new FormData();
        formData.append("action", "checkout");

        const response = await fetch("bucket.php", { method: "POST", body: formData });
        const result = await response.json();

        if (result.status === "ok") {
            alert("Замовлення успішно оформлено, дякуємо за покупку");
            this.products = [];
            this.showBasket();

            await start();//reloading data from db
        } else {
            alert(result.message || "Помилка при оформленні замовлення");
        }
    }

    //show cart items and total price
    showBasket() {
        const basketContainer = document.getElementById('basket-list');
        basketContainer.innerHTML = '';

        let totalCount = 0;
        let totalSum = 0;

        for (let i = 0; i < this.products.length; i++) {
            const item = this.products[i];
            const itemSum = item.price * item.quantity;
            totalCount += item.quantity;
            totalSum += itemSum;

            basketContainer.innerHTML += `
                <div class="basket-item">
                    <span>
                        <p>${item.name} (${item.category}) - ${item.price} грн * ${item.quantity} шт. = ${itemSum} грн</p>
                    </span>
                    <button class="basket-remove-btn" onclick="store.basket.remove(${i})">Прибрати 1 шт. з кошика</button>
                </div>
            `;
        }

        if (this.products.length > 0) {
            basketContainer.innerHTML += `
                <div style="margin-top: 20px; text-align: right; border-top: 1px solid #333; padding-top: 15px;">
                    <p style="font-size: 18px; margin-bottom: 12px;">Разом до сплати: <b>${totalSum} грн</b></p>
                    <button class="details-buy-btn" style="width: auto; padding: 12px 28px;" onclick="store.basket.checkout()">
                        Зробити замовлення
                    </button>
                </div>
            `;
        } else {
            basketContainer.innerHTML = '<p style="color: #B0B0B0;">Ваш кошик поки порожній.</p>';
        }

        document.getElementById('basket-count').textContent = totalCount;
    }
}

//catalog state, filtering and showing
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
            let product = new Product(
                item.id,
                item.name,
                item.catid,
                item.category,
                item.manufacturer,
                item.amount,
                item.image_path,
                item.price,
                item.description
            );
            this.products.push(product);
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

    async addToBasket(productId) {
        const foundProduct = this.products.find(item => item.id === productId);

        if (foundProduct && foundProduct.amount > 0) {
            const added = await this.basket.add(foundProduct);
            if (added) {
                foundProduct.amount -= 1;
                this.showProducts();
            }
        }
    }

    returnFromBasket(productId) {
        for (const item of this.products) {
            if (item.id === productId) {
                item.amount += 1;
                break;
            }
        }
        this.showProducts();
    }

//show filtered product cards
showProducts() {
    const storeContainer = document.getElementById('store-grid');
    storeContainer.innerHTML = '';

    const isAllCategories = (this.currentCategory === 'all');
    const isAllManufacturers = (this.currentManufacturer === 'all');
    const hasSearchQuery = (this.searchQuery !== '');

    //filter items
    const filteredProducts = this.products.filter(item => {
        if (!isAllCategories && item.catid !== this.currentCategory) {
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
        const realIndex = this.products.indexOf(item);

        storeContainer.innerHTML += `
            <div class="card">
                <img src="${item.image_path}" alt="${item.name}">
                <h3>${item.name}</h3>
                <ul>
                    <li>Категорія: <b>${item.category}</b></li>
                    <li>Виробник: <b>${item.manufacturer}</b></li>
                    <li>Ціна: <b>${item.price} грн</b></li>
                    <li>В наявності: <b>${item.amount} шт.</b></li>
                </ul>
                <button class="details-btn" onclick="store.showProductDetails(${realIndex})">
                    Детальніше
                </button>
                <button onclick="store.addToBasket(${item.id})"
                    ${item.amount === 0 ? 'disabled' : ''}>
                    ${item.amount === 0 ? 'Немає в наявності' : 'Додати до кошика'}
                </button>
            </div>
        `;
    }
    }

    //show full product details view
    showProductDetails(index) {
        const item = this.products[index];
        if (!item) return;

        const detailsContainer = document.getElementById('product-details');

        detailsContainer.innerHTML = `
            <div class="details-card">
                <button class="back-catalog-btn" onclick="switchTab('content')">
                    Повернутися до каталогу
                </button>

                <div class="details-top">
                    <div class="details-info">
                        <h2>${item.name}</h2>
                        <ul class="details-specs">
                            <li><span>Категорія:</span> <b>${item.category}</b></li>
                            <li><span>Виробник:</span> <b>${item.manufacturer}</b></li>
                            <li><span>Наявність на складі:</span> <b>${item.amount} шт.</b></li>
                            <li><span>Артикул товару:</span> <b>FIT-00${item.id}</b></li>
                            <li><span>Ціна:</span> <b>${item.price} грн</b></li>
                            <li><span>Гарантія:</span> <b>12 місяців</b></li>
                        </ul>

                        <button class="details-buy-btn" onclick="store.addToBasket(${item.id}).then(() => store.showProductDetails(${index}))"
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
                    <p>${item.description || 'Опис товару відсутній.'}</p>
                </div>
            </div>
        `;

        switchTab('details');
    }
}

//initialize store data on page load
async function start() {
    try {
        const response = await fetch("load_products.php", { cache: "no-store" });
        if (!response.ok) return;
        const productsData = await response.json();
        store.fillStoreWithProducts(productsData);
        store.showProducts();
        await store.basket.loadFromServer()
    } catch (e) {
        console.log("Can't load products", e);
    }
}

const store = new Store();
start();