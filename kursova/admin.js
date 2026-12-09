let adminProducts = [];

async function initAdmin() {
    try {
        const response = await fetch("admin.php", { cache: "no-store" });
        const data = await response.json();

        if (data.status === "ok") {
            adminProducts = data.products;

            const catSelect = document.getElementById("prod-category");
            if (catSelect && data.categories.length > 0) {
                let optionsHtml = "";
                for (let i = 0; i < data.categories.length; i++) {
                    const cat = data.categories[i];
                    optionsHtml += `<option value="${cat.catid}">${cat.catname}</option>`;
                }
                catSelect.innerHTML = optionsHtml;
            }
        }
    } catch (e) {
        console.error("Помилка завантаження даних з БД:", e);
    }
    showTable();
}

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
                        <button class="btn-edit" onclick="editAmount(${item.goodsid})">Редагувати</button>
                        <button class="btn-delete" onclick="deleteProduct(${item.goodsid})">Вид.</button>
                    </div>
                </td>
            </tr>
        `;
    }
}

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

async function editAmount(goodsid) {
    let product = null;
    for (let i = 0; i < adminProducts.length; i++) {
        if (Number(adminProducts[i].goodsid) === Number(goodsid)) {
            product = adminProducts[i];
            break;
        }
    }

    if (!product) return;

    const newAmount = prompt(`Нова кількість на складі для "${product.namemodel}":`, product.amount);
    if (newAmount === null || newAmount.trim() === "" || isNaN(newAmount) || Number(newAmount) < 0) {
        return;
    }

    const newPrice = prompt(`Нова ціна (грн) для "${product.namemodel}":`, product.price);
    if (newPrice === null || newPrice.trim() === "" || isNaN(newPrice) || Number(newPrice) < 0) {
        return;
    }

    const formData = new FormData();
    formData.append("action", "update");
    formData.append("goodsid", goodsid);
    formData.append("amount", Number(newAmount));
    formData.append("price", Number(newPrice));

    const response = await fetch("admin.php", {
        method: "POST",
        body: formData
    });
    const result = await response.json();

    if (result.status === "ok") {
        initAdmin();
    } else {
        alert("Помилка при оновленні запису!");
    }
}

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

initAdmin();