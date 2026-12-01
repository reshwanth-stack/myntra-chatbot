
// =========================================
// SHOPPING WEBSITE LOGIC
// =========================================

// Current website filters.
let activeFilters = {
    category: "All",
    brand: "All",
    maxPrice: 100000,
    minRating: 0,
    search: "",
    sort: "default"
};

// Load cart from browser storage.
let cart = JSON.parse(localStorage.getItem("myntraCart") || "[]");

// Currently applied coupon.
let appliedCoupon = null;

// Currently selected product and size.
let selectedProduct = null;
let selectedSize = null;


// =========================================
// HELPER FUNCTIONS
// =========================================

// Format numbers as Indian currency.
function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

// Find product using its ID.
function getProductById(id) {
    return products.find(product => product.id === Number(id));
}

// Save cart data in localStorage.
function saveCart() {
    localStorage.setItem("myntraCart", JSON.stringify(cart));
    updateCartCount();
}

// Scroll to the product section.
function scrollToProducts() {
    document.getElementById("productsSection")
        .scrollIntoView({ behavior: "smooth" });
}


// =========================================
// INITIALIZATION
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    populateBrands();
    renderProducts();
    updateCartCount();
    setupWebsiteEvents();
    renderCart();
});


// =========================================
// BRAND FILTER OPTIONS
// =========================================

function populateBrands() {
    const select = document.getElementById("brandFilter");

    siteConfig.brands.forEach(brand => {
        const option = document.createElement("option");
        option.value = brand;
        option.textContent = brand;
        select.appendChild(option);
    });
}


// =========================================
// PRODUCT FILTERING
// =========================================

function getFilteredProducts() {
    let result = [...products];

    if (activeFilters.category !== "All") {
        result = result.filter(
            p => p.category === activeFilters.category
        );
    }

    if (activeFilters.brand !== "All") {
        result = result.filter(
            p => p.brand.toLowerCase() ===
                activeFilters.brand.toLowerCase()
        );
    }

    result = result.filter(
        p => p.price <= activeFilters.maxPrice
    );

    result = result.filter(
        p => p.rating >= activeFilters.minRating
    );

    if (activeFilters.search) {
        const search = activeFilters.search.toLowerCase();

        result = result.filter(p =>
            `${p.name} ${p.brand} ${p.category} ${p.color}`
                .toLowerCase().includes(search)
        );
    }

    switch (activeFilters.sort) {
        case "low":
            result.sort((a, b) => a.price - b.price);
            break;

        case "high":
            result.sort((a, b) => b.price - a.price);
            break;

        case "rating":
            result.sort((a, b) => b.rating - a.rating);
            break;

        case "discount":
            result.sort((a, b) => b.discount - a.discount);
            break;
    }

    return result;
}


// =========================================
// RENDER PRODUCTS
// =========================================

function renderProducts(list = getFilteredProducts()) {
    const grid = document.getElementById("productGrid");

    grid.replaceChildren();

    document.getElementById("productCountText").textContent =
        `${list.length} products found`;

    document.getElementById("emptyMessage").hidden =
        list.length !== 0;

    list.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src = product.image;
        image.alt = product.name;
        image.onerror = () => {
            image.onerror = null;
            image.src = "https://placehold.co/400x500?text=Fashion";
        };

        image.addEventListener("click", () => {
            openProductDetails(product.id);
        });

        const info = document.createElement("div");
        info.className = "product-info";

        const brand = document.createElement("p");
        brand.className = "product-brand";
        brand.textContent = product.brand;

        const name = document.createElement("p");
        name.className = "product-name";
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-price";

        const currentPrice = document.createElement("strong");
        currentPrice.textContent = formatPrice(product.price);

        const oldPrice = document.createElement("span");
        oldPrice.className = "old-price";
        oldPrice.textContent = formatPrice(product.originalPrice);

        const discount = document.createElement("span");
        discount.className = "discount";
        discount.textContent = `${product.discount}% OFF`;

        price.append(currentPrice, oldPrice, discount);

        const rating = document.createElement("span");
        rating.className = "rating";
        rating.textContent = `★ ${product.rating}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const addButton = document.createElement("button");
        addButton.className = "add-btn";
        addButton.textContent = "Add to Bag";
        addButton.addEventListener("click", () => {
            openProductDetails(product.id);
        });

        const detailsButton = document.createElement("button");
        detailsButton.className = "details-btn";
        detailsButton.textContent = "Details";
        detailsButton.addEventListener("click", () => {
            openProductDetails(product.id);
        });

        actions.append(addButton, detailsButton);

        info.append(brand, name, price, rating, actions);
        card.append(image, info);
        grid.appendChild(card);
    });
}


// =========================================
// APPLY FILTERS
// =========================================

function applyFilters() {
    renderProducts();
}

// Update website filters using chatbot results.
function applyChatbotFilters(filters = {}) {
    activeFilters = {
        ...activeFilters,
        ...filters
    };

    document.getElementById("categoryFilter").value =
        activeFilters.category;

    document.getElementById("brandFilter").value =
        activeFilters.brand;

    document.getElementById("priceFilter").value =
        activeFilters.maxPrice;

    document.getElementById("ratingFilter").value =
        activeFilters.minRating;

    document.getElementById("searchInput").value =
        activeFilters.search;

    document.getElementById("sortFilter").value =
        activeFilters.sort;

    renderProducts();
}


// Reset all filters.
function resetFilters() {
    activeFilters = {
        category: "All",
        brand: "All",
        maxPrice: 100000,
        minRating: 0,
        search: "",
        sort: "default"
    };

    document.getElementById("categoryFilter").value = "All";
    document.getElementById("brandFilter").value = "All";
    document.getElementById("priceFilter").value = "100000";
    document.getElementById("ratingFilter").value = "0";
    document.getElementById("searchInput").value = "";
    document.getElementById("sortFilter").value = "default";

    document.querySelectorAll(".nav-category").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );
    });

    renderProducts();
}


// =========================================
// PRODUCT DETAILS
// =========================================

function openProductDetails(id) {
    selectedProduct = getProductById(id);

    if (!selectedProduct) return;

    selectedSize = null;

    const product = selectedProduct;
    const container = document.getElementById("productDetail");

    container.replaceChildren();

    const layout = document.createElement("div");
    layout.className = "detail-layout";

    const image = document.createElement("img");
    image.className = "detail-image";
    image.src = product.image;
    image.alt = product.name;
    image.onerror = () => {
        image.onerror = null;
        image.src = "https://placehold.co/400x500?text=Fashion";
    };

    const info = document.createElement("div");

    const brand = document.createElement("h3");
    brand.textContent = product.brand;

    const name = document.createElement("p");
    name.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = `Category: ${product.category}`;

    const color = document.createElement("p");
    color.textContent = `Color: ${product.color}`;

    const price = document.createElement("h3");
    price.className = "detail-price";
    price.textContent =
        `${formatPrice(product.price)} | ${product.discount}% OFF`;

    const oldPrice = document.createElement("p");
    oldPrice.className = "old-price";
    oldPrice.textContent = formatPrice(product.originalPrice);

    const rating = document.createElement("p");
    rating.textContent = `★ ${product.rating} / 5`;

    const sizeTitle = document.createElement("p");
    sizeTitle.textContent = "Select Size:";

    const sizeOptions = document.createElement("div");
    sizeOptions.className = "size-options";

    product.sizes.forEach(size => {
        const button = document.createElement("button");
        button.className = "size-option";
        button.textContent = size;

        button.addEventListener("click", () => {
            selectedSize = size;

            sizeOptions.querySelectorAll("button").forEach(item => {
                item.classList.toggle(
                    "selected",
                    item.textContent === size
                );
            });
        });

        sizeOptions.appendChild(button);
    });

    const addButton = document.createElement("button");
    addButton.className = "primary-btn full-btn";
    addButton.textContent = "Add to Cart";

    addButton.addEventListener("click", () => {
        if (!selectedSize) {
            alert("Please select a size first.");
            return;
        }

        addToCart(product.id, selectedSize);
        closeProductDetails();
    });

    info.append(
        brand, name, category, color, price,
        oldPrice, rating, sizeTitle, sizeOptions, addButton
    );

    layout.append(image, info);
    container.appendChild(layout);

    document.getElementById("productModal").classList.add("open");
}

function closeProductDetails() {
    document.getElementById("productModal").classList.remove("open");
}


// =========================================
// CART OPERATIONS
// =========================================

// Add product and selected size to cart.
function addToCart(id, size, quantity = 1) {
    const product = getProductById(id);

    if (!product || !product.sizes.includes(size)) return;

    const existing = cart.find(item =>
        item.id === product.id && item.size === size
    );

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            size,
            quantity
        });
    }

    saveCart();
    renderCart();
}

// Remove a cart item.
function removeFromCart(id, size) {
    cart = cart.filter(item =>
        !(item.id === Number(id) && item.size === size)
    );

    saveCart();
    renderCart();
}

// Change quantity.
function changeQuantity(id, size, change) {
    const item = cart.find(item =>
        item.id === Number(id) && item.size === size
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id, size);
        return;
    }

    saveCart();
    renderCart();
}

// Calculate number of units in cart.
function getCartCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// Calculate subtotal.
function getCartSubtotal() {
    return cart.reduce((total, item) => {
        const product = getProductById(item.id);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

// Calculate discount.
function getCartDiscount() {
    if (!appliedCoupon) return 0;

    const coupon = siteConfig.coupons[appliedCoupon];

    if (!coupon) return 0;

    const subtotal = getCartSubtotal();

    if (coupon.type === "percentage") {
        return Math.round(subtotal * coupon.discount / 100);
    }

    return Math.min(coupon.discount, subtotal);
}

// Calculate shipping.
function getShippingFee() {
    const subtotal = getCartSubtotal();

    if (subtotal === 0 ||
        subtotal >= siteConfig.shipping.freeShippingThreshold) {
        return 0;
    }

    return siteConfig.shipping.fee;
}

// Calculate final amount.
function getCartTotal() {
    return Math.max(
        0,
        getCartSubtotal() - getCartDiscount() + getShippingFee()
    );
}


// =========================================
// RENDER CART
// =========================================

function updateCartCount() {
    document.getElementById("cartCount").textContent =
        getCartCount();
}

function renderCart() {
    const container = document.getElementById("cartItems");
    container.replaceChildren();

    if (cart.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Your shopping bag is empty.";
        container.appendChild(empty);
    }

    cart.forEach(item => {
        const product = getProductById(item.id);

        if (!product) return;

        const row = document.createElement("div");
        row.className = "cart-item";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.onerror = () => {
            image.onerror = null;
            image.src = "https://placehold.co/100x120?text=Fashion";
        };

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.textContent = product.name;

        const size = document.createElement("p");
        size.textContent = `Size: ${item.size}`;

        const price = document.createElement("p");
        price.textContent = formatPrice(product.price * item.quantity);

        const controls = document.createElement("div");
        controls.className = "quantity-control";

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.addEventListener("click", () =>
            changeQuantity(item.id, item.size, -1)
        );

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () =>
            changeQuantity(item.id, item.size, 1)
        );

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";
        remove.addEventListener("click", () =>
            removeFromCart(item.id, item.size)
        );

        controls.append(minus, quantity, plus, remove);
        info.append(name, size, price, controls);
        row.append(image, info);
        container.appendChild(row);
    });

    document.getElementById("cartSubtotal").textContent =
        formatPrice(getCartSubtotal());

    document.getElementById("cartDiscount").textContent =
        formatPrice(getCartDiscount());

    document.getElementById("cartShipping").textContent =
        formatPrice(getShippingFee());

    document.getElementById("cartTotal").textContent =
        formatPrice(getCartTotal());
}


// =========================================
// COUPON VALIDATION
// =========================================

function applyCouponCode(code) {
    const normalized = String(code || "").trim().toUpperCase();

    if (!normalized) {
        return { success: false, message: "Enter a coupon code." };
    }

    if (!siteConfig.coupons[normalized]) {
        return { success: false, message: "Invalid coupon code." };
    }

    if (getCartCount() === 0) {
        return { success: false, message: "Add products to your cart first." };
    }

    appliedCoupon = normalized;
    renderCart();

    return {
        success: true,
        message: `${normalized} applied successfully! You saved ${formatPrice(getCartDiscount())}.`
    };
}


// =========================================
// CART PANEL
// =========================================

function openCartPanel() {
    renderCart();

    document.getElementById("cartPanel").classList.add("open");
    document.getElementById("cartOverlay").classList.add("open");
}

function closeCartPanel() {
    document.getElementById("cartPanel").classList.remove("open");
    document.getElementById("cartOverlay").classList.remove("open");
}


// =========================================
// CHECKOUT SIMULATION
// =========================================

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const orderNumber = "DEMO" +
        Math.floor(10000 + Math.random() * 90000);

    document.getElementById("checkoutDetails").textContent =
        `Your demo order ${orderNumber} has been placed successfully. Total: ${formatPrice(getCartTotal())}. No real payment was taken.`;

    cart = [];
    appliedCoupon = null;

    saveCart();
    renderCart();
    closeCartPanel();

    document.getElementById("checkoutModal").classList.add("open");
}


// =========================================
// WEBSITE EVENT LISTENERS
// =========================================

function setupWebsiteEvents() {

    document.getElementById("searchInput").addEventListener("input", e => {
        activeFilters.search = e.target.value.trim();
        renderProducts();
    });

    document.getElementById("categoryFilter").addEventListener("change", e => {
        activeFilters.category = e.target.value;
        renderProducts();
    });

    document.getElementById("brandFilter").addEventListener("change", e => {
        activeFilters.brand = e.target.value;
        renderProducts();
    });

    document.getElementById("priceFilter").addEventListener("change", e => {
        activeFilters.maxPrice = Number(e.target.value);
        renderProducts();
    });

    document.getElementById("ratingFilter").addEventListener("change", e => {
        activeFilters.minRating = Number(e.target.value);
        renderProducts();
    });

    document.getElementById("sortFilter").addEventListener("change", e => {
        activeFilters.sort = e.target.value;
        renderProducts();
    });

    document.getElementById("resetFilters").addEventListener(
        "click", resetFilters
    );

    document.querySelectorAll(".nav-category").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".nav-category").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            applyChatbotFilters({
                category: button.dataset.category
            });
        });
    });

    document.getElementById("openCart").addEventListener(
        "click", openCartPanel
    );

    document.getElementById("closeCart").addEventListener(
        "click", closeCartPanel
    );

    document.getElementById("cartOverlay").addEventListener(
        "click", closeCartPanel
    );

    document.getElementById("closeProductModal").addEventListener(
        "click", closeProductDetails
    );

    document.getElementById("applyCoupon").addEventListener("click", () => {
        const code = document.getElementById("couponInput").value;
        const result = applyCouponCode(code);

        document.getElementById("couponMessage").textContent =
            result.message;
    });

    document.getElementById("checkoutButton").addEventListener(
        "click", checkout
    );

    document.getElementById("closeCheckout").addEventListener("click", () => {
        document.getElementById("checkoutModal").classList.remove("open");
    });
}
