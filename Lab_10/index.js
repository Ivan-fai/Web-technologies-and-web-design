const productsContainer = document.getElementById('products');
const categoriesContainer = document.getElementById('categories');
const currentTitle = document.getElementById('current-title');
const statusText = document.getElementById('status-text');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');

function showProducts(products) {
    let html = '';

    for (const item of products) {
        html += `
            <article class="card" onclick="fetchProductById(${item.id})">
                <img src="${item.thumbnail}" alt="${item.title}" loading="lazy">
                <div class="card-info">
                    <span class="card-category">${item.category}</span>
                    <h3 class="card-title">${item.title}</h3>
                    <div class="card-bottom">
                        <span class="price">$${item.price}</span>
                        <span> Rating: ${item.rating}</span>
                    </div>
                </div>
            </article>
        `;
    }

    productsContainer.innerHTML = html;
}

function fetchProducts(categorySlug = null, categoryName = 'All products') {
    statusText.textContent = 'Завантаження...';
    currentTitle.textContent = categoryName;

    let url = '';
    if (categorySlug) {
        url = `https://dummyjson.com/products/category/${categorySlug}`;
    } else {
        url = 'https://dummyjson.com/products';
    }

    fetch(url)
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            showProducts(data.products);
            statusText.textContent = `Товарів: ${data.products.length}`;

            if (!categorySlug) {
                const items = document.querySelectorAll('.category-item');
                for (const el of items) {
                    el.classList.remove('active');
                }
            }
        })
        .catch(function (error) {
            statusText.textContent = 'Помилка завантаження';
            console.error(error);
        });
}

async function fetchProductById(id) {
    try {
        modalBody.innerHTML = '<p>Завантаження деталей товару...</p>';
        modal.classList.remove('hidden');

        const res = await fetch(`https://dummyjson.com/products/${id}`);
        const product = await res.json();

        modalBody.innerHTML = `
            <img src="${product.images[0] || product.thumbnail}" alt="${product.title}" class="modal-img">
            <h2>${product.title}</h2>
            <p class="modal-brand">Бренд: ${product.brand || 'Не вказано'} | В наявності: ${product.stock} шт.</p>
            <p class="modal-desc">${product.description}</p>
            <div class="modal-footer">
                <span class="price">$${product.price}</span>
                <span>Знижка: -${product.discountPercentage}%</span>
            </div>
        `;
    } catch (error) {
        modalBody.innerHTML = '<p>Не вдалося завантажити інформацію про товар.</p>';
        console.error(error);
    }
}

function selectCategory(element, slug, name) {
    const items = document.querySelectorAll('.category-item');
    for (const el of items) {
        el.classList.remove('active');
    }
    element.classList.add('active');
    fetchProducts(slug, name);
}

async function fetchCategories() {
    fetch('https://dummyjson.com/products/categories')
        .then(function (res) {
            return res.json();
        })
        .then(function (categories) {
            let html = '';
            for (const category of categories) {
                html += `
                    <li class="category-item" onclick="selectCategory(this, '${category.slug}', '${category.name}')">
                        ${category.name}
                    </li>
                `;
            }
            categoriesContainer.innerHTML = html;
        })
        .catch(function (error) {
            console.error(error);
        });
}

function closeModal() {
    modal.classList.add('hidden');
}

fetchCategories();