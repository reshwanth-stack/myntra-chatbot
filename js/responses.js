
/* =========================================
   CHATBOT RESPONSE BUILDERS
   Myntra Fashion Store
========================================= */

// Escape dynamic content before inserting it into HTML.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// =========================================
// PRODUCT SEARCH
// =========================================

function searchProducts(entities = {}, originalText = "") {
    let result = [...products];

    const text = normalizeText(originalText);

    // Category filter.
    if (entities.category) {
        result = result.filter(product =>
            product.category.toLowerCase() ===
            entities.category.toLowerCase()
        );
    }

    // Brand filter.
    if (entities.brand) {
        result = result.filter(product =>
            product.brand.toLowerCase() ===
            entities.brand.toLowerCase()
        );
    }

    // Color filter.
    if (entities.color) {
        result = result.filter(product =>
            product.color.toLowerCase() ===
            entities.color.toLowerCase()
        );
    }

    // Price filters.
    if (entities.maxPrice !== null && entities.maxPrice !== undefined) {
        result = result.filter(product =>
            product.price <= entities.maxPrice
        );
    }

    if (entities.minPrice !== null && entities.minPrice !== undefined) {
        result = result.filter(product =>
            product.price >= entities.minPrice
        );
    }

    // Rating filter.
    if (entities.rating !== null && entities.rating !== undefined) {
        result = result.filter(product =>
            product.rating >= entities.rating
        );
    }

    // Size filter.
    if (entities.size) {
        result = result.filter(product =>
            product.sizes.some(size =>
                size.toLowerCase() === entities.size.toLowerCase()
            )
        );
    }

    // Product type synonyms.
    const productGroups = [
        {
            words: ["shoes", "shoe", "footwear", "sneakers", "sneaker"],
            matches: ["shoes", "sneakers", "sandals"]
        },
        {
            words: ["running shoes", "running shoe", "runners"],
            matches: ["running shoes"]
        },
        {
            words: ["formal shoes", "formal shoe"],
            matches: ["formal shoes"]
        },
        {
            words: ["sandals", "sandal", "flats"],
            matches: ["sandals"]
        },
        {
            words: ["shirt", "shirts"],
            matches: ["shirt"]
        },
        {
            words: ["tshirt", "t-shirt", "tee", "tees"],
            matches: ["t-shirt"]
        },
        {
            words: ["jeans", "denim"],
            matches: ["jeans"]
        },
        {
            words: ["hoodie", "hoodies"],
            matches: ["hoodie"]
        },
        {
            words: ["kurta", "kurtas"],
            matches: ["kurta"]
        },
        {
            words: ["dress", "dresses"],
            matches: ["dress"]
        },
        {
            words: ["top", "tops"],
            matches: ["top"]
        },
        {
            words: ["watch", "watches"],
            matches: ["watch"]
        },
        {
            words: ["handbag", "handbags", "purse"],
            matches: ["handbag"]
        },
        {
            words: ["wallet", "wallets"],
            matches: ["wallet"]
        },
        {
            words: ["sunglasses", "glasses"],
            matches: ["sunglasses"]
        },
        {
            words: ["scarf", "scarves"],
            matches: ["scarf"]
        },
        {
            words: ["shorts"],
            matches: ["shorts"]
        },
        {
            words: ["cargo", "cargo pants"],
            matches: ["cargo"]
        }
    ];

    // Find a product type mentioned by the user.
    const matchedGroup = productGroups.find(group =>
        group.words.some(word =>
            new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)
        )
    );

    if (matchedGroup) {
        result = result.filter(product => {
            const name = product.name.toLowerCase();

            return matchedGroup.matches.some(keyword =>
                name.includes(keyword)
            );
        });
    }

    // Men's / women's product preference.
    if (/\b(men|mens|man|male|boys)\b/i.test(text)) {
        result = result.filter(product =>
            /\bmen\b/i.test(product.name) ||
            product.category === "Men" ||
            (product.category === "Footwear" &&
                /\bmen\b/i.test(product.name))
        );
    }

    if (/\b(women|womens|woman|ladies|female)\b/i.test(text)) {
        result = result.filter(product =>
            /\bwomen\b/i.test(product.name) ||
            product.category === "Women" ||
            (product.category === "Footwear" &&
                /\bwomen\b/i.test(product.name))
        );
    }

    // Sorting.
    const sorters = {
        low: (a, b) => a.price - b.price,
        high: (a, b) => b.price - a.price,
        rating: (a, b) => b.rating - a.rating,
        discount: (a, b) => b.discount - a.discount
    };

    if (entities.sort && sorters[entities.sort]) {
        result.sort(sorters[entities.sort]);
    }

    return result;
}


// =========================================
// PRODUCT CARD HTML
// =========================================

function createChatProductCard(product) {
    const image = product.image || "";

    return `
        <div class="chat-product">

            <img
                src="${escapeHTML(image)}"
                alt="${escapeHTML(product.name)}"
                loading="lazy"
                onerror="this.onerror=null;this.src='https://placehold.co/120x150?text=Product'"
            >

            <div class="chat-product-info">

                <strong>${escapeHTML(product.brand)}</strong>

                <p>${escapeHTML(product.name)}</p>

                <p>
                    <b>${formatPrice(product.price)}</b>
                    <del>${formatPrice(product.originalPrice)}</del>
                </p>

                <p>
                    ${product.discount}% OFF |
                    ★ ${Number(product.rating).toFixed(1)}
                </p>

                <div class="chat-product-actions">

                    <button
                        type="button"
                        data-chat-action="add"
                        data-product-id="${Number(product.id)}"
                    >
                        Add to Cart
                    </button>

                    <button
                        type="button"
                        class="details-btn"
                        data-chat-action="details"
                        data-product-id="${Number(product.id)}"
                    >
                        View Details
                    </button>

                </div>
            </div>
        </div>
    `;
}


// =========================================
// PRODUCT SEARCH RESPONSE
// =========================================

function productSearchReply(result) {
    if (!result || result.length === 0) {
        return {
            html: `
                <p>Sorry, I couldn't find matching products in our current collection.</p>
                <p>Try another category, brand, colour or price range.</p>
            `,
            products: []
        };
    }

    const visible = result.slice(0, 8);

    return {
        html: `
            <p>
                I found <b>${result.length}</b>
                matching product(s) in our collection.
            </p>

            <div class="chat-product-list">
                ${visible.map(createChatProductCard).join("")}
            </div>

            ${result.length > 8
                ? `<p>Showing the first 8 results.</p>`
                : ""}
        `,
        products: visible
    };
}


// =========================================
// WEBSITE POLICY RESPONSES
// =========================================

function buildPolicyReply(intent) {

    if (intent === "return") {
        return `
            <b>Return Policy</b><br><br>

            You can return eligible products within
            ${siteConfig.returnPolicy.days} days of delivery.

            <br><br>

            ${escapeHTML(siteConfig.returnPolicy.description)}

            <br><br>

            To request a return in this demo website:
            <br>
            1. Open your account or orders section, if available.
            <br>
            2. Select the product.
            <br>
            3. Follow the return instructions.

            <br><br>
            For assistance, contact our support team.
        `;
    }

    if (intent === "exchange") {
        return `
            <b>Exchange Policy</b><br><br>

            Eligible products can be exchanged within
            ${siteConfig.exchangePolicy.days} days of delivery.

            <br><br>

            ${escapeHTML(siteConfig.exchangePolicy.description)}

            <br><br>

            To request an exchange, select the relevant order
            and follow the exchange instructions, if available
            on the website.
        `;
    }

    if (intent === "shipping") {
        return `
            <b>Delivery Information</b><br><br>

            Estimated delivery:
            ${escapeHTML(siteConfig.shipping.deliveryTime)}.

            <br><br>

            Shipping fee:
            ${formatPrice(siteConfig.shipping.fee)}.

            <br><br>

            Free shipping on orders of
            ${formatPrice(siteConfig.shipping.freeShippingThreshold)}
            or more.
        `;
    }

    if (intent === "payment") {
        return `
            <b>Payment Methods</b><br><br>

            We accept:
            ${siteConfig.payment.methods.map(escapeHTML).join(", ")}.

            <br><br>

            Cash on Delivery is
            ${siteConfig.payment.codAvailable
                ? "available in this demo store"
                : "not available"}.
        `;
    }

    if (intent === "categories") {
        return `
            <b>Shop by Category</b><br><br>
            ${siteConfig.categories.map(escapeHTML).join("<br>")}
            <br><br>
            Select a category from the navigation menu to browse products.
        `;
    }

    if (intent === "brands") {
        return `
            <b>Available Brands</b><br><br>
            ${siteConfig.brands.map(escapeHTML).join(", ")}
        `;
    }

    return "I can help you with store information.";
}


// =========================================
// SIZE GUIDE
// =========================================

function buildSizeReply(category, size) {

    if (!category) {
        return `
            I can help you find the right size.

            <br><br>

            Our size guides cover:
            ${siteConfig.categories.map(escapeHTML).join(", ")}.

            <br><br>

            Tell me your category and preferred size.
            For example: "Men's shirt size M".
        `;
    }

    const guide = siteConfig.sizeGuide[category];

    if (!guide) {
        return "I couldn't find a size guide for that category.";
    }

    if (size) {
        const measurement = guide[size];

        if (!measurement) {
            return `
                Size ${escapeHTML(size)} is not listed in our
                ${escapeHTML(category)} size guide.

                <br><br>

                Available sizes:
                ${Object.keys(guide).map(escapeHTML).join(", ")}.
            `;
        }

        return `
            <b>${escapeHTML(category)} - Size ${escapeHTML(size)}</b>
            <br><br>
            ${escapeHTML(measurement)}
        `;
    }

    return `
        <b>${escapeHTML(category)} Size Guide</b>
        <br><br>

        ${Object.entries(guide)
            .map(([key, value]) =>
                `${escapeHTML(key)}: ${escapeHTML(value)}`
            )
            .join("<br>")}
    `;
}


// =========================================
// OFFERS AND COUPONS
// =========================================

function buildOffersReply() {
    const coupons = Object.entries(siteConfig.coupons);

    return `
        <b>Available Demo Coupons</b>
        <br><br>

        ${coupons.map(([code, coupon]) => `
            <div>
                <b>${escapeHTML(code)}</b> -
                ${escapeHTML(coupon.description)}
            </div>
        `).join("<br>")}

        <br>
        Add products to your cart and apply an eligible
        coupon using the cart section.
    `;
}


// =========================================
// ORDER TRACKING
// =========================================

function buildTrackingReply(input) {
    const match = String(input).match(/\bMYN\d{5}\b/i);

    if (!match) {
        return "Please enter your order ID in this format: MYN12345.";
    }

    const orderId = match[0].toUpperCase();
    const order = sampleOrders[orderId];

    if (!order) {
        return `
            I couldn't find order ${escapeHTML(orderId)}
            in our sample order records.

            <br><br>
            Please check your order ID or contact support.
        `;
    }

    return `
        <b>Order Information</b>
        <br><br>

        Order ID: ${escapeHTML(orderId)}
        <br>
        Product: ${escapeHTML(order.product)}
        <br>
        Status: <b>${escapeHTML(order.status)}</b>
        <br>
        Expected delivery:
        ${escapeHTML(order.expectedDelivery)}

        <br><br>
        Note: This is sample tracking information for the demo website.
    `;
}


// =========================================
// CART RESPONSE
// =========================================

function buildCartReply() {
    if (!cart.length) {
        return `
            Your shopping cart is currently empty.

            <br><br>
            Browse our products and select Add to Cart
            to start shopping.
        `;
    }

    const itemList = cart.map(item => {
        const product = getProductById(item.id);

        if (!product) return "";

        return `
            ${escapeHTML(product.name)}
            (${escapeHTML(item.size)})
            × ${Number(item.quantity)}
        `;
    }).filter(Boolean).join("<br>");

    return `
        <b>Your Shopping Cart</b>
        <br><br>

        ${itemList}

        <br><br>

        Items: ${getCartCount()}
        <br>
        Subtotal: ${formatPrice(getCartSubtotal())}
        <br>
        Discount: ${formatPrice(getCartDiscount())}
        <br>
        Shipping: ${formatPrice(getShippingFee())}

        <br><br>

        <b>Total: ${formatPrice(getCartTotal())}</b>
    `;
}


// =========================================
// PRODUCT PRICE LOOKUP
// =========================================

function findProductByName(text) {
    const normalized = normalizeText(text);

    return products.find(product =>
        normalized.includes(product.name.toLowerCase())
    ) || null;
}


// =========================================
// PRODUCT SIZE AVAILABILITY
// =========================================

function checkProductAvailability(input, entities = {}) {
    const product = entities.productName
        ? products.find(p => p.name === entities.productName)
        : findProductByName(input);

    if (!product) {
        return `
            Please mention the product name so I can
            check its available sizes.
        `;
    }

    if (!entities.size) {
        return `
            <b>${escapeHTML(product.name)}</b>
            <br><br>
            Available sizes:
            ${product.sizes.map(escapeHTML).join(", ")}.
        `;
    }

    const available = product.sizes.some(size =>
        size.toLowerCase() === entities.size.toLowerCase()
    );

    return available
        ? `
            Yes! <b>${escapeHTML(product.name)}</b>
            is available in size ${escapeHTML(entities.size)}.
        `
        : `
            Sorry, ${escapeHTML(product.name)}
            is not available in size ${escapeHTML(entities.size)}.

            <br><br>
            Available sizes:
            ${product.sizes.map(escapeHTML).join(", ")}.
        `;
}


// =========================================
// CUSTOMER SUPPORT
// =========================================

function buildSupportReply() {
    return `
        <b>Customer Support</b>
        <br><br>

        Email:
        ${escapeHTML(siteConfig.support.email)}

        <br>
        Phone:
        ${escapeHTML(siteConfig.support.phone)}

        <br>
        Working hours:
        ${escapeHTML(siteConfig.support.hours)}

        <br><br>

        Please contact our team for help with
        orders, returns, exchanges and payment questions.
    `;
}


// =========================================
// LOGIN HELP
// =========================================

function buildLoginReply() {
    return `
        <b>How to Log In</b>
        <br><br>

        1. Open the website navigation menu.
        <br>
        2. Select <b>Login</b>.
        <br>
        3. Enter your registered email and password.
        <br>
        4. Submit the form to access your account.

        <br><br>

        If you are a new user, select Register
        to create an account first.

        <br><br>

        Note: Follow the login features actually available
        on this demo website. Password recovery may not
        be implemented.
    `;
}


// =========================================
// ACCOUNT HELP
// =========================================

function buildAccountReply() {
    return `
        <b>Account Help</b>
        <br><br>

        If registration and login are enabled:

        <br>
        1. Select Register to create an account.
        <br>
        2. Enter the requested account information.
        <br>
        3. Submit the registration form.
        <br>
        4. Log in using your registered credentials.

        <br><br>

        Your account features depend on the functionality
        implemented in this demo website.
    `;
}


// =========================================
// ORDER HISTORY HELP
// =========================================

function buildOrderHelpReply() {
    return `
        <b>Order History</b>
        <br><br>

        To check a previous order, open your account
        and look for the Orders or My Orders section,
        if available.

        <br><br>

        You can also ask me to check a sample order
        by entering an order ID such as MYN12345.

        <br><br>

        This demo uses sample order records and does
        not connect to a real order management system.
    `;
}


// =========================================
// ORDER CANCELLATION HELP
// =========================================

function buildCancelOrderReply() {
    return `
        <b>Order Cancellation</b>
        <br><br>

        If your order is eligible for cancellation,
        open the order details and look for a Cancel Order
        option.

        <br><br>

        If the cancellation option is unavailable,
        contact customer support:

        <br>
        ${escapeHTML(siteConfig.support.email)}
        <br>
        ${escapeHTML(siteConfig.support.phone)}

        <br><br>

        This demo chatbot cannot cancel a real order.
    `;
}


// =========================================
// WISHLIST HELP
// =========================================

function buildWishlistReply() {
    return `
        <b>Wishlist Help</b>
        <br><br>

        A wishlist is used to save products you may
        want to purchase later.

        <br><br>

        If the wishlist feature is available on this
        website, select the wishlist or heart icon
        on a product to save it.

        <br><br>

        Note: This demo may not include a functional
        wishlist yet.
    `;
}


// =========================================
// FALLBACK RESPONSE
// =========================================

function buildFallbackReply() {
    return `
        I'm sorry, I couldn't understand that question.

        <br><br>

        You can ask me about:

        <br>
        • Finding products
        <br>
        • Brands, prices and discounts
        <br>
        • Login and registration
        <br>
        • Orders and tracking
        <br>
        • Returns and refunds
        <br>
        • Exchanges and size guides
        <br>
        • Delivery and payment
        <br>
        • Shopping cart and checkout

        <br><br>

        You can also contact support:

        <br>
        ${escapeHTML(siteConfig.support.email)}
        <br>
        ${escapeHTML(siteConfig.support.phone)}
    `;
}


// =========================================
// ANGRY CUSTOMER RESPONSE
// =========================================

function buildAngryReply() {
    return `
        I'm sorry you're having a frustrating experience.
        I understand your concern and I'll do my best to help.

        <br><br>

        Please tell me whether your issue is about
        an order, payment, delivery, return or product.

        <br><br>

        You can also contact our support team:

        <br>
        Email: ${escapeHTML(siteConfig.support.email)}
        <br>
        Phone: ${escapeHTML(siteConfig.support.phone)}
        <br>
        Hours: ${escapeHTML(siteConfig.support.hours)}
    `;
}
