let adminProducts = [];

//download data from json 
async function initAdmin() {
    const saved = localStorage.getItem("fitness_products");
    if (saved) {
        adminProducts = JSON.parse(saved);
    } else {
        const response = await fetch("./products.json");
        adminProducts = await response.json();
        saveProducts();
    }
    showTable();
}

//save data to local storage, in future in my sql
function saveProducts() {
    localStorage.setItem("fitness_products", JSON.stringify(adminProducts));
}

function showTable() {
    const tbody = document.getElementById("admin-table-body");
    tbody.innerHTML = "";

    for (let i = 0; i < adminProducts.length; i++) {
        const item = adminProducts[i];
        const categoryText = item.category === "cardio" ? "Кардіо / Фітнес" : "Силове";

        tbody.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>
                    <div class="img-cell">
                        <img src="${item.image_path}" alt="${item.name}">
                        <span class="img-path">${item.image_path}</span>
                    </div>
                </td>
                <td><b>${item.name}</b></td>
                <td>${item.manufacturer}</td>
                <td>${categoryText}</td>
                <td>${item.amount} шт.</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="editAmount(${i})">Змінити к-сть</button>
                        <button class="btn-delete" onclick="deleteProduct(${i})">Вид.</button>
                    </div>
                </td>
            </tr>
        `;
    }
}

function addNewProduct() {
    document.getElementById("err-prod-name").textContent = "";
    document.getElementById("err-prod-amount").textContent = "";
    document.getElementById("err-prod-img").textContent = "";
    document.getElementById("err-prod-manufacturer").textContent = "";

    const name = document.getElementById("prod-name").value.trim();
    const category = document.getElementById("prod-category").value;
    const amountStr = document.getElementById("prod-amount").value.trim();
    const imagePath = document.getElementById("prod-img").value.trim();
    const manufacturer = document.getElementById("prod-manufacturer").value.trim();

    let isValid = true;

    if (name === "") {
        document.getElementById("err-prod-name").textContent = "*введіть назву товару";
        isValid = false;
    }
    if (amountStr === "" || Number(amountStr) < 0) {
        document.getElementById("err-prod-amount").textContent = "*вкажіть коректну кількість";
        isValid = false;
    }
    if (imagePath === "") {
        document.getElementById("err-prod-img").textContent = "*вкажіть шлях до картинки";
        isValid = false;
    }
    if (manufacturer === "") {
        document.getElementById("err-prod-manufacturer").textContent = "*заповніть поле про фірму виробника";
        isValid = false;
    }

    if (!isValid) return false;

    const newProduct = {
        name: name,
        category: category,
        amount: Number(amountStr),
        image_path: imagePath,
        manufacturer: manufacturer
    };


    adminProducts.unshift(newProduct);
    saveProducts();
    showTable();

    document.getElementById("add-product-form").reset();
    return false;
}

function deleteProduct(index) {
    if (confirm(`Видалити товар "${adminProducts[index].name}"?`)) {
        adminProducts.splice(index, 1);
        saveProducts();
        showTable();
    }
}

function editAmount(index) {
    const newAmount = prompt(`Нова кількість для "${adminProducts[index].name}":`, adminProducts[index].amount);
    if (newAmount !== null && newAmount.trim() !== "" && !isNaN(newAmount) && Number(newAmount) >= 0) {
        adminProducts[index].amount = Number(newAmount);
        saveProducts();
        showTable();
    }
}

initAdmin();