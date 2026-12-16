let adminProducts = [];
let adminCategories = [];

//load initial products and categories from server
async function initAdmin() {
    try {
        const response = await fetch("admin.php", { cache: "no-store" });
        const data = await response.json();

        if (response.status === 403) {
            window.location.href = "auth-form.html";
            return;
        }
        
        if (data.status === "ok") {
            document.querySelector(".main").classList.remove("hidden"); 
            adminProducts = data.products;
            adminCategories = data.categories;

            let optionsHtml = "";
            for (const cat of adminCategories) {
                optionsHtml += `<option value="${cat.catid}">${cat.catname}</option>`;
            }

            const catSelect = document.getElementById("prod-category");
            if (catSelect) catSelect.innerHTML = optionsHtml;

            const editCatSelect = document.getElementById("edit-category");
            if (editCatSelect) editCatSelect.innerHTML = optionsHtml;
        }
    } catch (e) {
        console.error("Помилка завантаження даних з БД:", e);
    }
    showTable();
}

//show products table
function showTable() {
    const tbody = document.getElementById("admin-table-body");
    tbody.innerHTML = "";

    for (let i = 0; i < adminProducts.length; i++) {
        const item = adminProducts[i];

        tbody.innerHTML += `
            <tr>
                <td>${item.goodsid}</td>
                <td>
                    <div class="img-cell">
                        <img src="${item.Image}" alt="${item.namemodel}">
                        <span class="img-path">${item.Image}</span>
                    </div>
                </td>
                <td>
                    <b>${item.namemodel}</b>
                    <div style="font-size: 12px; color: #9E9E9E; margin-top: 3px;">${item.description || ""}</div>
                </td>
                <td>${item.manufacturer}</td>
                <td>${item.catname}</td>
                <td>${item.price} грн</td>
                <td>${item.amount} шт.</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="openEditModal(${item.goodsid})">Редагувати</button>
                        <button class="btn-delete" onclick="deleteProduct(${item.goodsid})">Вид.</button>
                    </div>
                </td>
            </tr>
        `;
    }
}

//send new product data to server
async function addProduct(event) {
    event.preventDefault();
    if (!validateProductForm()) return false;

    const form = document.getElementById("add-product-form");
    const formData = new FormData(form);
    formData.append("action", "create");

    const response = await fetch("admin.php", {method: "POST", body: formData});
    const result = await response.json();

    if (result.status === "ok") {
        form.reset();
        alert("Товар додано до бази даних");
        initAdmin();
    } else {
        alert(result.message || "Помилка при додаванні товару");
    }
    return false;
}

//open modal and fill fields with selected product data
function openEditModal(goodsid) {
    const product = adminProducts.find(p => Number(p.goodsid) === Number(goodsid));
    if (!product) return;

    document.getElementById("edit-id-label").textContent = product.goodsid;
    document.getElementById("edit-goodsid").value = product.goodsid;
    document.getElementById("edit-name").value = product.namemodel;
    document.getElementById("edit-category").value = product.catid;
    document.getElementById("edit-manufacturer").value = product.manufacturer;
    document.getElementById("edit-price").value = product.price;
    document.getElementById("edit-amount").value = product.amount;
    document.getElementById("edit-desc").value = product.description || "";
    document.getElementById("edit-img").value = "";

    document.getElementById("edit-modal").classList.remove("hidden");
}

function closeEditModal() {
    document.getElementById("edit-modal").classList.add("hidden");
}

//submit updated product fields
async function saveProductEdit(event) {
    event.preventDefault();

    const formData = new FormData();
    formData.append("action", "update");
    formData.append("goodsid", document.getElementById("edit-goodsid").value);
    formData.append("namemodel", document.getElementById("edit-name").value.trim());
    formData.append("catid", document.getElementById("edit-category").value);
    formData.append("manufacturer", document.getElementById("edit-manufacturer").value.trim());
    formData.append("price", document.getElementById("edit-price").value);
    formData.append("amount", document.getElementById("edit-amount").value);
    formData.append("description", document.getElementById("edit-desc").value.trim());

    const imgFile = document.getElementById("edit-img").files[0];
    if (imgFile) {
        formData.append("prod_img", imgFile);
    }

    const response = await fetch("admin.php", {method: "POST", body: formData});
    const result = await response.json();

    if (result.status === "ok") {
        closeEditModal();
        initAdmin();
    } else {
        alert(result.message || "Помилка при оновленні товару!");
    }
    return false;
}

//validate add product form inputs
function validateProductForm() {
    document.getElementById("err-prod-name").textContent = "";
    document.getElementById("err-prod-amount").textContent = "";
    document.getElementById("err-prod-price").textContent = "";
    document.getElementById("err-prod-img").textContent = "";
    document.getElementById("err-prod-manufacturer").textContent = "";

    const name = document.getElementById("prod-name").value.trim();
    const amountStr = document.getElementById("prod-amount").value.trim();
    const priceStr = document.getElementById("prod-price").value.trim();
    const manufacturer = document.getElementById("prod-manufacturer").value.trim();
    const imgInput = document.getElementById("prod-img");

    let isValid = true;
    if (name === "") {
        document.getElementById("err-prod-name").textContent = "*введіть назву товару";
        isValid = false;
    }
    if (amountStr === "" || Number(amountStr) < 0) {
        document.getElementById("err-prod-amount").textContent = "*вкажіть коректну кількість";
        isValid = false;
    }
    if (priceStr === "" || Number(priceStr) < 0) {
        document.getElementById("err-prod-price").textContent = "*вкажіть коректну ціну";
        isValid = false;
    }
    if (manufacturer === "") {
        document.getElementById("err-prod-manufacturer").textContent = "*заповніть поле про фірму виробника";
        isValid = false;
    }
    if (!imgInput.files || imgInput.files.length === 0) {
        document.getElementById("err-prod-img").textContent = "*оберіть файл зображення";
        isValid = false;
    }

    return isValid;
}

//delete selected product after confirmation
async function deleteProduct(goodsid) {
    let product = null;
    for (let i = 0; i < adminProducts.length; i++) {
        if (Number(adminProducts[i].goodsid) === Number(goodsid)) {
            product = adminProducts[i];
            break;
        }
    }

    if (!product) return;

    if (confirm(`Видалити товар "${product.namemodel}" з бази даних?`)) {
        const formData = new FormData();
        formData.append("action", "delete");
        formData.append("goodsid", goodsid);

        const response = await fetch("admin.php", {
            method: "POST",
            body: formData
        });
        const result = await response.json();

        if (result.status === "ok") {
            initAdmin();
        } else {
            alert("Помилка при видаленні товару!");
        }
    }
}

initAdmin();