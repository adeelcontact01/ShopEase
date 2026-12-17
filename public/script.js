
// Shopping Cart
let cart = JSON.parse(localStorage.getItem("shopEaseCart")) || [];
let products = [];

// Load products from Backend API
async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        console.log("Available Categories:", products.map(p => p.category));

        displayProducts();

        console.log("Products loaded:", products);

    } catch (error) {
        console.error("Error loading products:", error);
    }
}


// Display products on website
function displayProducts(filteredProducts = products) {
    const productGrid = document.querySelector(".product-grid");

    if (!productGrid) return;

    productGrid.innerHTML = "";

    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image || "https://placehold.co/400x300?text=No+Image";
        image.alt = product.name;

        image.onerror = function () {
            this.src = "https://placehold.co/400x300?text=Image+Not+Found";
        };

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "Rs. " + product.price.toLocaleString();

        const detailsButton = document.createElement("button");
        detailsButton.textContent = "View Details";
        detailsButton.className = "details-button";

        detailsButton.addEventListener("click", () => {
            window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
        });

        const button = document.createElement("button");
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(product.name, product.price);
        });

        card.append(image, title, price, detailsButton, button);
        productGrid.appendChild(card);
    });
}

// Filter Products by Category
function filterCategory(category) {
    const filteredProducts = products.filter(product =>
        (product.category || "").toLowerCase() === category.toLowerCase()
    );

    displayProducts(filteredProducts);

    document.querySelector(".product-grid")?.scrollIntoView({
        behavior: "smooth"
    });
}


        // View Details Button
        const detailsButton = document.createElement("button");
        detailsButton.textContent = "View Details";
        detailsButton.className = "details-button";

        detailsButton.addEventListener("click", () => {
            window.location.href = `product.html?id=${encodeURIComponent(product.id)}`;
        });

        


// Add product to cart

function addToCart(name, price) {
    const existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    localStorage.setItem("shopEaseCart", JSON.stringify(cart));

    updateCart();
}


// Update cart display
function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    let totalItems = 0;
    let totalPrice = 0;

    cartItems.innerHTML = "";

    cart.forEach((item, index) => {
        totalItems += item.quantity;
        totalPrice += item.price * item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <h3>${item.name}</h3>
                <p>Price: Rs. ${item.price.toLocaleString()}</p>
                <p>
                    Quantity:
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    ${item.quantity}
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </p>
                <button onclick="removeProduct(${index})">
                    Remove
                </button>
            </div>
            <hr>
        `;
    });

    cartCount.textContent = totalItems;

    cartTotal.textContent =
        "Total: Rs. " + totalPrice.toLocaleString();
}

// Change product quantity
function changeQuantity(index, change) {
    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}

// Remove product
function removeProduct(index) {
    cart.splice(index, 1);
    updateCart();
}

// Open and close cart
function toggleCart() {
    const panel = document.getElementById("cart-panel");

    panel.hidden = !panel.hidden;

    updateCart();
}

// Load products when page opens
document.addEventListener("DOMContentLoaded", () => {
    cart = JSON.parse(localStorage.getItem("shopEaseCart")) || [];

    loadProducts();
    updateCart();

    updateCustomerNavigation();
});


// Update Customer Navigation
async function updateCustomerNavigation() {

    try {
        const response = await fetch("/api/customer/check");

        const data = await response.json();

        const loginLink = document.getElementById("loginLink");
        const registerLink = document.getElementById("registerLink");
        const myOrdersLink = document.getElementById("myOrdersLink");
        const logoutButton = document.getElementById("logoutButton");

        if (!loginLink || !registerLink || !myOrdersLink || !logoutButton) {
            return;
        }

        if (response.ok && data.authenticated) {

            loginLink.hidden = true;
            registerLink.hidden = true;

            myOrdersLink.hidden = false;
            logoutButton.hidden = false;

        } else {

            loginLink.hidden = false;
            registerLink.hidden = false;

            myOrdersLink.hidden = true;
            logoutButton.hidden = true;
        }

    } catch (error) {
        console.log("Unable to check customer login status.");
    }
}


// Go to Checkout Page
function goToCheckout() {
    const savedCart = JSON.parse(localStorage.getItem("shopEaseCart")) || [];

    if (savedCart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    window.location.href = "/checkout.html";
}

// Customer Logout Function
async function logoutCustomer() {
    try {
        const response = await fetch("/api/customer/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (response.ok) {
            alert(data.message);
            window.location.href = "login.html";
        } else {
            alert("Logout failed. Please try again.");
        }

    } catch (error) {
        alert("Something went wrong. Please try again.");
    }
}




function filterCategory(category) {

    if (category === "Home") {
        displayProducts(products);
    } else {
        const filteredProducts = products.filter(product =>
            (product.category || "").trim().toLowerCase() ===
            category.trim().toLowerCase()
        );

        displayProducts(filteredProducts);
    }

    const productsSection = document.getElementById("products");

    if (productsSection) {
        productsSection.scrollIntoView({
            behavior: "smooth"
        });
    }
}


