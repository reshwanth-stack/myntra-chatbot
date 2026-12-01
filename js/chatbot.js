
// ======================================================
// MYNTRA-STYLE SHOPPING CHATBOT
// Main chatbot engine
// ======================================================

// This file expects these existing project functions/data:
// products, siteConfig, normalizeText, detectIntent,
// extractEntities, searchProducts, productSearchReply,
// escapeHTML, formatPrice, buildOffersReply,
// buildPolicyReply, buildSizeReply, buildTrackingReply,
// buildSupportReply, buildFallbackReply, buildAngryReply,
// applyCouponCode, checkProductAvailability,
// openCartPanel, openProductDetails, applyChatbotFilters,
// buildCartReply, getProductById, addToCart, removeFromCart,
// getCartTotal, cart and other helpers in your existing files.


// ======================================================
// CHAT CONTEXT
// ======================================================

const chatContext = {
    lastSearch: {},
    lastProducts: [],
    pendingTracking: false,
    lastIntent: null
};

const CHAT_STORAGE_KEY = "myntraChatHistory";

let chatHistory = [];


// ======================================================
// SAFE HTML HELPER
// ======================================================

function chatbotEscape(value) {
    if (typeof escapeHTML === "function") {
        return escapeHTML(String(value ?? ""));
    }

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ======================================================
// CHAT WINDOW
// ======================================================

function openChat() {
    const chatWindow = document.getElementById("chatWindow");
    const chatInput = document.getElementById("chatInput");

    if (chatWindow) {
        chatWindow.classList.add("open");
    }

    if (chatInput) {
        chatInput.focus();
    }
}

function closeChat() {
    const chatWindow = document.getElementById("chatWindow");

    if (chatWindow) {
        chatWindow.classList.remove("open");
    }
}


// ======================================================
// TIME
// ======================================================

function getTime() {
    return new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ======================================================
// CHAT HISTORY
// ======================================================

function saveChatHistory() {
    try {
        localStorage.setItem(
            CHAT_STORAGE_KEY,
            JSON.stringify(chatHistory.slice(-100))
        );
    } catch (error) {
        console.warn("Could not save chatbot history.", error);
    }
}


function addMessage(content, sender = "bot", save = true, isHTML = false) {
    const container = document.getElementById("chatMessages");

    if (!container) return null;

    const message = document.createElement("div");
    message.className = `message ${sender}`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // Only chatbot-generated content should be HTML.
    // User messages are always displayed as plain text.
    if (sender === "bot" && isHTML) {
        bubble.innerHTML = content;
    } else {
        bubble.textContent = content;
    }

    const time = document.createElement("div");
    time.className = "message-time";
    time.textContent = getTime();

    message.append(bubble, time);
    container.appendChild(message);

    container.scrollTop = container.scrollHeight;

    if (save) {
        chatHistory.push({
            content: String(content),
            sender,
            isHTML: sender === "bot" && isHTML,
            time: time.textContent
        });

        saveChatHistory();
    }

    return message;
}


function loadChatHistory() {
    const container = document.getElementById("chatMessages");

    if (!container) return;

    try {
        const saved = JSON.parse(
            localStorage.getItem(CHAT_STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(saved)) return;

        chatHistory = saved.filter(item =>
            item &&
            typeof item.content === "string" &&
            ["user", "bot"].includes(item.sender)
        ).slice(-100);

        chatHistory.forEach(item => {
            const message = document.createElement("div");
            message.className = `message ${item.sender}`;

            const bubble = document.createElement("div");
            bubble.className = "message-bubble";

            if (item.sender === "bot" && item.isHTML) {
                bubble.innerHTML = item.content;
            } else {
                bubble.textContent = item.content;
            }

            const time = document.createElement("div");
            time.className = "message-time";
            time.textContent = item.time || "";

            message.append(bubble, time);
            container.appendChild(message);
        });

        container.scrollTop = container.scrollHeight;

    } catch (error) {
        console.warn("Could not restore chatbot history.", error);

        chatHistory = [];
        localStorage.removeItem(CHAT_STORAGE_KEY);
    }
}


// ======================================================
// TYPING INDICATOR
// ======================================================

function showTyping() {
    const container = document.getElementById("chatMessages");

    if (!container || document.getElementById("typingIndicator")) {
        return;
    }

    const typing = document.createElement("div");
    typing.className = "message bot";
    typing.id = "typingIndicator";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble typing-indicator";

    for (let i = 0; i < 3; i++) {
        bubble.appendChild(document.createElement("span"));
    }

    typing.appendChild(bubble);
    container.appendChild(typing);

    container.scrollTop = container.scrollHeight;
}


function hideTyping() {
    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}


// ======================================================
// QUICK REPLIES
// ======================================================

function renderQuickReplies(options = []) {
    const container = document.getElementById("quickReplies");

    if (!container) return;

    container.replaceChildren();

    options.forEach(option => {
        const button = document.createElement("button");

        button.className = "quick-reply";
        button.type = "button";
        button.textContent = option;

        button.addEventListener("click", () => {
            handleUserMessage(option);
        });

        container.appendChild(button);
    });
}


function getQuickReplies(intent) {
    const replies = {
        greeting: [
            "Show offers",
            "Men's shirts",
            "How to login?",
            "Track order"
        ],

        search: [
            "Show cheaper ones",
            "Sort by rating",
            "Show my cart",
            "How to return?"
        ],

        offers: [
            "Apply coupon WELCOME10",
            "Show products",
            "Shipping details"
        ],

        cart: [
            "What's my total?",
            "Open cart",
            "Checkout"
        ],

        return: [
            "Exchange policy",
            "How to get refund?",
            "Contact support"
        ],

        tracking: [
            "Track order",
            "Cancel my order",
            "Contact support"
        ],

        account: [
            "How to register?",
            "How to login?",
            "Contact support"
        ],

        unknown: [
            "Show offers",
            "Browse products",
            "How to login?",
            "Return policy"
        ]
    };

    return replies[intent] || [
        "Browse products",
        "Show offers",
        "Show my cart",
        "Contact support"
    ];
}


// ======================================================
// PRODUCT RESPONSE NORMALIZER
// ======================================================

function normalizeProductResponse(result) {
    // The existing productSearchReply() should return an object.
    // This also supports a direct HTML string if your older
    // response builder returns one.

    if (typeof result === "string") {
        return {
            html: result,
            isHTML: true,
            products: chatContext.lastProducts
        };
    }

    if (!result || typeof result !== "object") {
        return {
            html: "Sorry, I couldn't display those products. Please try another search.",
            isHTML: false,
            products: []
        };
    }

    return {
        ...result,
        isHTML: true,
        products: Array.isArray(result.products)
            ? result.products
            : chatContext.lastProducts
    };
}


// ======================================================
// PRODUCT SEARCH RESPONSE
// ======================================================

function showProductResults(foundProducts) {
    if (!Array.isArray(foundProducts) || foundProducts.length === 0) {
        chatContext.lastProducts = [];

        return {
            html: "Sorry, I couldn't find matching products. Try another category, brand or price range.",
            isHTML: false,
            products: [],
            quickReplies: [
                "Men's shirts",
                "Women's kurtas",
                "Show offers"
            ]
        };
    }

    chatContext.lastProducts = foundProducts;

    const response = normalizeProductResponse(
        productSearchReply(foundProducts)
    );

    response.products = foundProducts;
    response.isHTML = true;

    return response;
}


// ======================================================
// WEBSITE GUIDANCE
// ======================================================

function getWebsiteGuideReply(topic) {
    const guides = {

        login: `
            <strong>How to log in</strong><br><br>
            1. Open the Login or Account option on the website.<br>
            2. Enter your registered email or username, if requested.<br>
            3. Enter your password.<br>
            4. Select Login or Sign In.<br><br>
            If you are new, choose Register or Create Account first.
        `,

        register: `
            <strong>How to create an account</strong><br><br>
            1. Open the Register or Sign Up option.<br>
            2. Enter the requested account details.<br>
            3. Create your password.<br>
            4. Submit the registration form.<br><br>
            Follow any confirmation instructions shown by the website.
        `,

        account: `
            <strong>Your account</strong><br><br>
            Use the Login or Account option on the website to access your account.<br><br>
            From your account area, look for available options such as profile details,
            saved addresses and order history.
        `,

        wishlist: `
            <strong>How to use your wishlist</strong><br><br>
            1. Browse the products.<br>
            2. Open a product you like.<br>
            3. Select the wishlist or heart option if available.<br>
            4. Open your wishlist to view saved products.<br><br>
            If the wishlist feature is not available in this demo, you can use the cart
            to keep products temporarily.
        `,

        orders: `
            <strong>How to view your orders</strong><br><br>
            1. Open your Account or Profile section.<br>
            2. Look for My Orders or Order History.<br>
            3. Select an order to view its details.<br><br>
            This project uses sample order information. It does not connect to real
            customer orders.
        `,

        tracking: `
            <strong>How to track an order</strong><br><br>
            1. Open My Orders or Order History, if available.<br>
            2. Select the order you want to track.<br>
            3. Check the order status and delivery information.<br><br>
            You can also enter a sample order ID such as MYN12345 in this demo.
        `,

        cancel: `
            <strong>How to cancel an order</strong><br><br>
            1. Open My Orders, if available.<br>
            2. Select the order.<br>
            3. Look for a Cancel Order option.<br>
            4. Follow the instructions shown on the website.<br><br>
            Actual cancellation is not connected in this frontend-only demo.
            Please contact support for help with a real order.
        `,

        refund: `
            <strong>How to request a refund</strong><br><br>
            1. Check the order's return or cancellation options.<br>
            2. Follow the website's return or cancellation instructions.<br>
            3. Check the refund information provided for that order.<br><br>
            The actual refund timeline depends on the store's configured policy and
            payment provider. This demo cannot issue real refunds.
        `,

        return: `
            <strong>How to return a product</strong><br><br>
            1. Open your order details, if available.<br>
            2. Select the product you want to return.<br>
            3. Look for the Return option.<br>
            4. Choose the reason and follow the instructions.<br><br>
            Please check the store's return policy for eligibility and time limits.
        `,

        exchange: `
            <strong>How to exchange a product</strong><br><br>
            1. Open your order details, if available.<br>
            2. Select the product.<br>
            3. Look for the Exchange option.<br>
            4. Select the available replacement size or product.<br>
            5. Follow the instructions shown.<br><br>
            Exchange availability depends on the store's policy and stock.
        `,

        payment: `
            <strong>How to pay</strong><br><br>
            1. Add your products to the cart.<br>
            2. Open your cart.<br>
            3. Select the checkout option, if available.<br>
            4. Choose one of the payment methods displayed.<br>
            5. Follow the payment instructions.<br><br>
            Available payment methods are listed in the store's payment policy.
        `,

        cart: `
            <strong>How to use your shopping cart</strong><br><br>
            1. Browse products.<br>
            2. Select a product and choose your size.<br>
            3. Click Add to Cart.<br>
            4. Open the cart icon to review your products.<br>
            5. Change quantities or remove products if needed.<br><br>
            You can also ask me to show your cart.
        `,

        checkout: `
            <strong>How to checkout</strong><br><br>
            1. Add products to your cart.<br>
            2. Open your cart.<br>
            3. Review the products, sizes and quantities.<br>
            4. Select Proceed to Checkout, if available.<br>
            5. Follow the next steps shown on the website.<br><br>
            This is a frontend demo and does not process real payments.
        `,

        contact: `
            <strong>How to contact support</strong><br><br>
            You can use the support contact details configured for this store.
            Ask me for Contact Support to view the available details.
        `
    };

    return guides[topic] || `
        I can guide you through shopping, your account, orders,
        returns, refunds, payments and delivery. What would you like help with?
    `;
}


// ======================================================
// WEBSITE HELP INTENT DETECTION
// This supplements your existing nlp.js.
// ======================================================

function detectWebsiteHelp(text) {
    const message = normalizeText(text);

    const patterns = [
        {
            topic: "login",
            regex: /\b(login|log in|sign in|signin|password|forgot password|cannot login|can't login)\b/
        },
        {
            topic: "register",
            regex: /\b(register|registration|sign up|signup|create account|new account)\b/
        },
        {
            topic: "account",
            regex: /\b(my account|account details|profile|edit profile|account settings)\b/
        },
        {
            topic: "wishlist",
            regex: /\b(wishlist|wish list|save for later|saved products|heart button)\b/
        },
        {
            topic: "orders",
            regex: /\b(my orders|order history|previous orders|past orders|order details)\b/
        },
        {
            topic: "tracking",
            regex: /\b(track|tracking|where is my order|order status|delivery status)\b/
        },
        {
            topic: "cancel",
            regex: /\b(cancel|cancellation|cancel order)\b/
        },
        {
            topic: "refund",
            regex: /\b(refund|money back|refund status|refund time|refund amount)\b/
        },
        {
            topic: "return",
            regex: /\b(return|return product|send back|return item)\b/
        },
        {
            topic: "exchange",
            regex: /\b(exchange|replace size|change size|replacement)\b/
        },
        {
            topic: "payment",
            regex: /\b(payment|pay|cash on delivery|cod|upi|credit card|debit card)\b/
        },
        {
            topic: "cart",
            regex: /\b(add to cart|shopping cart|shopping bag|how to add|remove item)\b/
        },
        {
            topic: "checkout",
            regex: /\b(checkout|check out|place order|buy now)\b/
        },
        {
            topic: "contact",
            regex: /\b(contact|customer care|customer support|help desk|support email|support phone)\b/
        }
    ];

    for (const item of patterns) {
        if (item.regex.test(message)) {
            return item.topic;
        }
    }

    return null;
}


// ======================================================
// MAIN MESSAGE HANDLER
// ======================================================

function handleUserMessage(input) {
    const message = String(input || "").trim().slice(0, 500);

    if (!message) return;

    addMessage(message, "user", true, false);

    const inputField = document.getElementById("chatInput");

    if (inputField) {
        inputField.value = "";
    }

    showTyping();

    setTimeout(() => {
        hideTyping();

        try {
            const response = generateBotResponse(message);

            // Bot responses are generated by our own trusted
            // response functions. Product-card HTML must be
            // rendered as HTML, not as plain text.
            addMessage(
                response.html || "Sorry, I couldn't understand that.",
                "bot",
                true,
                response.isHTML === true
            );

            if (Array.isArray(response.products)) {
                chatContext.lastProducts = response.products;
            }

            renderQuickReplies(response.quickReplies || []);

        } catch (error) {
            console.error("Chatbot response error:", error);

            addMessage(
                "Sorry, something went wrong while processing that request. Please try again or contact support.",
                "bot",
                true,
                false
            );

            renderQuickReplies([
                "Browse products",
                "Show my cart",
                "Contact support"
            ]);
        }

    }, 450);
}


// ======================================================
// GENERATE BOT RESPONSE
// ======================================================

function generateBotResponse(input) {
    const text = normalizeText(input);
    const intent = detectIntent(input);
    const entities = extractEntities(input);

    chatContext.lastIntent = intent;


    // --------------------------------------------------
    // ORDER ID FOLLOW-UP
    // --------------------------------------------------

    if (chatContext.pendingTracking) {
        const orderMatch = input.match(/\bMYN\d{5}\b/i);

        if (!orderMatch) {
            return {
                html: "Please enter a valid sample order ID in this format: MYN12345.",
                isHTML: false,
                quickReplies: ["MYN12345", "Contact support"]
            };
        }

        chatContext.pendingTracking = false;

        return {
            html: buildTrackingReply(orderMatch[0]),
            isHTML: true,
            quickReplies: getQuickReplies("tracking")
        };
    }


    // --------------------------------------------------
    // TRACKING ORDER ID
    // --------------------------------------------------

    if (/\bMYN\d{5}\b/i.test(input)) {
        chatContext.pendingTracking = false;

        return {
            html: buildTrackingReply(input),
            isHTML: true,
            quickReplies: getQuickReplies("tracking")
        };
    }


    // --------------------------------------------------
    // WEBSITE GUIDANCE
    // --------------------------------------------------

    const websiteTopic = detectWebsiteHelp(input);

    if (websiteTopic) {
        if (websiteTopic === "tracking") {
            chatContext.pendingTracking = true;

            return {
                html: `
                    Sure! I can help you check a sample order.<br><br>
                    Please enter your order ID.<br>
                    Example: <strong>MYN12345</strong>
                `,
                isHTML: true,
                quickReplies: ["MYN12345", "Contact support"]
            };
        }

        if (websiteTopic === "contact") {
            return {
                html: buildSupportReply(),
                isHTML: true,
                quickReplies: ["Return policy", "Refund help"]
            };
        }

        if (websiteTopic === "return" || websiteTopic === "exchange") {
            return {
                html: buildPolicyReply(websiteTopic),
                isHTML: true,
                quickReplies: [
                    "How to get refund?",
                    "Contact support"
                ]
            };
        }

        if (websiteTopic === "payment") {
            return {
                html: buildPolicyReply("payment"),
                isHTML: true,
                quickReplies: [
                    "Shipping details",
                    "How to checkout?"
                ]
            };
        }

        if (websiteTopic === "cart") {
            if (/\b(open|show|view)\b/i.test(input)) {
                openCartPanel();
            }

            return {
                html: getWebsiteGuideReply("cart"),
                isHTML: true,
                quickReplies: [
                    "Show my cart",
                    "Checkout",
                    "Browse products"
                ]
            };
        }

        if (websiteTopic === "checkout") {
            openCartPanel();

            return {
                html: getWebsiteGuideReply("checkout"),
                isHTML: true,
                quickReplies: [
                    "Show my cart",
                    "Show offers"
                ]
            };
        }

        return {
            html: getWebsiteGuideReply(websiteTopic),
            isHTML: true,
            quickReplies: [
                "Track order",
                "Return policy",
                "Contact support"
            ]
        };
    }


    // --------------------------------------------------
    // GREETING
    // --------------------------------------------------

    if (intent === "greeting") {
        return {
            html: `
                Hello! Welcome to
                <strong>${chatbotEscape(siteConfig.storeName)}</strong>! 👋<br><br>
                I'm your shopping assistant. I can help you:<br><br>
                • Find products and offers<br>
                • Choose sizes and check prices<br>
                • Manage your shopping cart<br>
                • Understand returns and refunds<br>
                • Get help with orders and delivery<br>
                • Learn how to use the website<br><br>
                What would you like help with?
            `,
            isHTML: true,
            quickReplies: getQuickReplies("greeting")
        };
    }


    // --------------------------------------------------
    // THANKS
    // --------------------------------------------------

    if (intent === "thanks") {
        return {
            html: "You're welcome! 😊 Happy shopping!",
            isHTML: false,
            quickReplies: [
                "Browse products",
                "Show offers",
                "Contact support"
            ]
        };
    }


    // --------------------------------------------------
    // GOODBYE
    // --------------------------------------------------

    if (intent === "goodbye") {
        return {
            html: "Goodbye! Thank you for shopping with us. Have a wonderful day!",
            isHTML: false,
            quickReplies: [
                "Browse products",
                "Show offers"
            ]
        };
    }


    // --------------------------------------------------
    // ANGRY CUSTOMER
    // --------------------------------------------------

    if (intent === "angry") {
        return {
            html: buildAngryReply(),
            isHTML: true,
            quickReplies: [
                "Return policy",
                "Refund help",
                "Contact support"
            ]
        };
    }


    // --------------------------------------------------
    // OFFERS
    // --------------------------------------------------

    if (intent === "offers") {
        return {
            html: buildOffersReply(),
            isHTML: true,
            quickReplies: [
                "Apply coupon WELCOME10",
                "Show products",
                "Shipping details"
            ]
        };
    }


    // --------------------------------------------------
    // COUPON
    // --------------------------------------------------

    if (intent === "applyCoupon") {
        if (!entities.coupon) {
            return {
                html: "Please enter a coupon code. For example: Apply coupon WELCOME10.",
                isHTML: false,
                quickReplies: [
                    "Show offers",
                    "Apply coupon WELCOME10"
                ]
            };
        }

        const result = applyCouponCode(entities.coupon);

        return {
            html: result.message,
            isHTML: false,
            quickReplies: [
                "What's my total?",
                "Open cart"
            ]
        };
    }


    // --------------------------------------------------
    // RETURN / EXCHANGE
    // --------------------------------------------------

    if (intent === "return" || intent === "exchange") {
        return {
            html: buildPolicyReply(intent),
            isHTML: true,
            quickReplies: [
                "Refund help",
                "Contact support"
            ]
        };
    }


    // --------------------------------------------------
    // SHIPPING
    // --------------------------------------------------

    if (intent === "shipping") {
        return {
            html: buildPolicyReply("shipping"),
            isHTML: true,
            quickReplies: [
                "Payment methods",
                "Show offers"
            ]
        };
    }


    // --------------------------------------------------
    // PAYMENT
    // --------------------------------------------------

    if (intent === "payment") {
        return {
            html: buildPolicyReply("payment"),
            isHTML: true,
            quickReplies: [
                "Shipping details",
                "Open cart"
            ]
        };
    }


    // --------------------------------------------------
    // SIZE GUIDE
    // --------------------------------------------------

    if (intent === "size") {
        return {
            html: buildSizeReply(
                entities.category,
                entities.size
            ),
            isHTML: true,
            quickReplies: [
                "Men's shirts",
                "Women's kurtas"
            ]
        };
    }


    // --------------------------------------------------
    // ORDER TRACKING
    // --------------------------------------------------

    if (intent === "tracking") {
        chatContext.pendingTracking = true;

        return {
            html: `
                Sure! Please enter your sample order ID.<br><br>
                Example: <strong>MYN12345</strong>
            `,
            isHTML: true,
            quickReplies: [
                "MYN12345",
                "Contact support"
            ]
        };
    }


    // --------------------------------------------------
    // CATEGORIES
    // --------------------------------------------------

    if (intent === "categories") {
        return {
            html: buildPolicyReply("categories"),
            isHTML: true,
            quickReplies: [
                "Men's shirts",
                "Women's kurtas",
                "Show products"
            ]
        };
    }


    // --------------------------------------------------
    // BRANDS
    // --------------------------------------------------

    if (intent === "brands") {
        return {
            html: buildPolicyReply("brands"),
            isHTML: true,
            quickReplies: [
                "Show products",
                "Show offers"
            ]
        };
    }


    // --------------------------------------------------
    // SUPPORT
    // --------------------------------------------------

    if (intent === "support") {
        return {
            html: buildSupportReply(),
            isHTML: true,
            quickReplies: [
                "Return policy",
                "Refund help"
            ]
        };
    }


    // --------------------------------------------------
    // HELP
    // --------------------------------------------------

    if (intent === "help") {
        return {
            html: `
                <strong>Here's what I can help you with:</strong><br><br>
                1. Search for products<br>
                2. Find products by category, brand or price<br>
                3. Check sizes and availability<br>
                4. View offers and coupons<br>
                5. Add or remove cart items<br>
                6. Understand delivery and payment<br>
                7. Learn about returns, exchanges and refunds<br>
                8. Get help with login and registration<br>
                9. Check sample order tracking<br>
                10. Contact customer support<br><br>
                Just type your question in everyday language.
            `,
            isHTML: true,
            quickReplies: [
                "How to login?",
                "Track order",
                "Return policy",
                "Show products"
            ]
        };
    }


    // --------------------------------------------------
    // PRODUCT PRICE
    // --------------------------------------------------

    if (intent === "productPrice") {
        const product = findProductByName(text);

        if (!product) {
            return {
                html: "Please provide the product name so I can check its price.",
                isHTML: false,
                quickReplies: [
                    "Men's shirts",
                    "Women's kurtas"
                ]
            };
        }

        return {
            html: `
                <strong>${chatbotEscape(product.name)}</strong><br>
                Brand: ${chatbotEscape(product.brand)}<br>
                Price: ${formatPrice(product.price)}<br>
                Original price: ${formatPrice(product.originalPrice)}<br>
                Discount: ${product.discount}%
            `,
            isHTML: true,
            quickReplies: [
                "Add first one to cart",
                "Check availability"
            ]
        };
    }


    // --------------------------------------------------
    // PRODUCT AVAILABILITY
    // --------------------------------------------------

    if (intent === "availability") {
        return {
            html: checkProductAvailability(input, entities),
            isHTML: true,
            quickReplies: [
                "Show similar products",
                "Size guide"
            ]
        };
    }


    // --------------------------------------------------
    // CART
    // --------------------------------------------------

    if (intent === "cart") {
        if (/\b(open|show|view)\s+(my\s+)?(cart|bag)\b/i.test(input)) {
            openCartPanel();
        }

        return {
            html: buildCartReply(),
            isHTML: true,
            quickReplies: getQuickReplies("cart")
        };
    }


    // --------------------------------------------------
    // REMOVE FROM CART
    // --------------------------------------------------

    if (intent === "removeCart") {
        const item = findCartItemFromMessage(input);

        if (!item) {
            return {
                html: "I couldn't identify that item in your cart. Please open your cart to view the available products.",
                isHTML: false,
                quickReplies: [
                    "Open cart",
                    "Show my cart"
                ]
            };
        }

        removeFromCart(item.id, item.size);

        const product = getProductById(item.id);

        return {
            html: `Removed ${chatbotEscape(product ? product.name : "the item")} from your cart.`,
            isHTML: true,
            quickReplies: [
                "Show my cart",
                "Browse products"
            ]
        };
    }


    // --------------------------------------------------
    // ADD TO CART
    // --------------------------------------------------

    if (intent === "positionAction" || intent === "addCart") {
        const product = getProductFromPosition(input);

        if (product) {
            // Open details so the user can select the size.
            openProductDetails(product.id);

            return {
                html: `
                    You're adding <strong>${chatbotEscape(product.name)}</strong>.<br><br>
                    Please select your preferred size in the product details window,
                    then click Add to Cart.
                `,
                isHTML: true,
                quickReplies: [
                    "Show my cart",
                    "Browse products"
                ]
            };
        }

        if (chatContext.lastProducts.length === 1) {
            const onlyProduct = chatContext.lastProducts[0];

            openProductDetails(onlyProduct.id);

            return {
                html: `
                    Please select your preferred size for
                    <strong>${chatbotEscape(onlyProduct.name)}</strong>
                    in the product details window.
                `,
                isHTML: true,
                quickReplies: [
                    "Show my cart"
                ]
            };
        }

        return {
            html: "Which product would you like to add? You can say 'add first one to cart' or 'add second one to cart'.",
            isHTML: false,
            quickReplies: [
                "Add first one to cart",
                "Add second one to cart"
            ]
        };
    }


    // --------------------------------------------------
    // CHECKOUT
    // --------------------------------------------------

    if (intent === "checkout") {
        openCartPanel();

        return {
            html: cart.length
                ? `Your cart is ready. Your current total is ${formatPrice(getCartTotal())}. Review your products in the cart and select Proceed to Checkout if available.`
                : "Your cart is empty. Add products before proceeding to checkout.",
            isHTML: false,
            quickReplies: [
                "Show products",
                "Show offers"
            ]
        };
    }


    // --------------------------------------------------
    // CHEAPER PRODUCTS
    // --------------------------------------------------

    if (intent === "cheaper") {
        const base = chatContext.lastProducts.length
            ? chatContext.lastProducts
            : products;

        const cheapest = [...base].sort(
            (a, b) => a.price - b.price
        );

        return {
            ...showProductResults(cheapest),
            quickReplies: [
                "Sort by rating",
                "Only black",
                "Show my cart"
            ]
        };
    }


    // --------------------------------------------------
    // SORT PRODUCTS
    // --------------------------------------------------

    if (intent === "sort") {
        const base = chatContext.lastProducts.length
            ? chatContext.lastProducts
            : products;

        const sort = entities.sort || "rating";

        const sorters = {
            low: (a, b) => a.price - b.price,
            high: (a, b) => b.price - a.price,
            rating: (a, b) => b.rating - a.rating,
            discount: (a, b) => b.discount - a.discount
        };

        const sorted = [...base].sort(
            sorters[sort] || sorters.rating
        );

        if (base === products) {
            applyChatbotFilters({ sort });
        }

        return {
            ...showProductResults(sorted),
            quickReplies: [
                "Show cheaper ones",
                "Show my cart"
            ]
        };
    }


    // --------------------------------------------------
    // GENERAL PRODUCT SEARCH
    // --------------------------------------------------

    if (intent === "search" || intent === "unknown") {
        const hasEntities = Object.values(entities).some(
            value => value !== null &&
                value !== undefined &&
                value !== ""
        );

        const isFollowUp =
            chatContext.lastProducts.length > 0 &&
            /\b(only|also|under|below|above|cheaper|show|sort|more)\b/i.test(text);

        const searchEntities = isFollowUp
            ? { ...chatContext.lastSearch, ...entities }
            : { ...entities };

        if (isFollowUp) {
            if (!entities.category) {
                searchEntities.category =
                    chatContext.lastSearch.category;
            }

            if (!entities.brand) {
                searchEntities.brand =
                    chatContext.lastSearch.brand;
            }
        }

        if (intent === "unknown" && !hasEntities && !isFollowUp) {
            return {
                html: buildFallbackReply(),
                isHTML: true,
                quickReplies: getQuickReplies("unknown")
            };
        }

        chatContext.lastSearch = { ...searchEntities };

        const foundProducts = searchProducts(
            searchEntities,
            input
        );

        applyChatbotFilters({
            category: searchEntities.category || "All",
            brand: searchEntities.brand || "All",
            maxPrice: searchEntities.maxPrice || 100000,
            minRating: searchEntities.rating || 0,
            sort: searchEntities.sort || "default",
            search: ""
        });

        return {
            ...showProductResults(foundProducts),
            quickReplies: getQuickReplies("search")
        };
    }


    // --------------------------------------------------
    // FALLBACK
    // --------------------------------------------------

    return {
        html: buildFallbackReply(),
        isHTML: true,
        quickReplies: getQuickReplies("unknown")
    };
}


// ======================================================
// FIND PRODUCT IN CART
// ======================================================

function findCartItemFromMessage(input) {
    const text = normalizeText(input);

    const product = products.find(p =>
        text.includes(p.name.toLowerCase())
    );

    if (product) {
        return cart.find(item => item.id === product.id) || null;
    }

    const keywords = [
        "shirt", "tshirt", "jeans", "shoes",
        "dress", "kurta", "top", "hoodie",
        "watch", "bag", "wallet", "sunglasses",
        "sandals", "scarf"
    ];

    const keyword = keywords.find(word =>
        new RegExp(`\\b${word}\\b`).test(text)
    );

    if (keyword) {
        const matchingItems = cart.filter(item => {
            const matchingProduct = getProductById(item.id);

            return matchingProduct &&
                matchingProduct.name.toLowerCase().includes(keyword);
        });

        return matchingItems[0] || null;
    }

    return null;
}


// ======================================================
// FIND PRODUCT BY POSITION OR NAME
// ======================================================

function getProductFromPosition(input) {
    const text = normalizeText(input);

    const positions = {
        first: 1,
        "1st": 1,
        second: 2,
        "2nd": 2,
        third: 3,
        "3rd": 3,
        fourth: 4,
        "4th": 4,
        fifth: 5,
        "5th": 5
    };

    for (const [word, number] of Object.entries(positions)) {
        if (new RegExp(`\\b${word}\\b`).test(text)) {
            return chatContext.lastProducts[number - 1] || null;
        }
    }

    const product = products.find(p =>
        text.includes(p.name.toLowerCase())
    );

    return product || null;
}


// ======================================================
// FIND PRODUCT BY NAME
// ======================================================

function findProductByName(text) {
    const normalized = normalizeText(text);

    return products.find(product =>
        normalized.includes(product.name.toLowerCase())
    ) || null;
}


// ======================================================
// PRODUCT CARD BUTTON HANDLER
// ======================================================

function handleProductCardAction(event) {
    const button = event.target.closest("[data-chat-action]");

    if (!button) return;

    const id = Number(button.dataset.productId);
    const action = button.dataset.chatAction;

    const product = getProductById(id);

    if (!product) return;

    if (action === "add" || action === "details") {
        openProductDetails(id);
    }
}


// ======================================================
// CLEAR CHAT
// ======================================================

function clearChat() {
    chatHistory = [];

    chatContext.lastProducts = [];
    chatContext.lastSearch = {};
    chatContext.pendingTracking = false;
    chatContext.lastIntent = null;

    localStorage.removeItem(CHAT_STORAGE_KEY);

    const container = document.getElementById("chatMessages");

    if (container) {
        container.replaceChildren();
    }

    addMessage(
        `Hello! Welcome to ${chatbotEscape(siteConfig.storeName)}! 👋 How can I help you today?`,
        "bot",
        true,
        true
    );

    renderQuickReplies([
        "Show offers",
        "Men's shirts",
        "How to login?",
        "Return policy"
    ]);
}


// ======================================================
// INITIALIZE CHATBOT
// ======================================================

document.addEventListener("DOMContentLoaded", () => {
    const chatToggle = document.getElementById("chatToggle");
    const closeButton = document.getElementById("closeChat");
    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");
    const clearButton = document.getElementById("clearChat");

    // Check that chatbot HTML elements exist.
    if (
        !chatToggle ||
        !closeButton ||
        !chatForm ||
        !chatInput ||
        !chatMessages
    ) {
        console.warn(
            "Chatbot elements are missing. Check the IDs in index.html."
        );

        return;
    }

    // Open and close.
    chatToggle.addEventListener("click", () => {
        const chatWindow = document.getElementById("chatWindow");

        if (chatWindow.classList.contains("open")) {
            closeChat();
        } else {
            openChat();
        }
    });

    closeButton.addEventListener("click", closeChat);

    // Send message.
    chatForm.addEventListener("submit", event => {
        event.preventDefault();
        handleUserMessage(chatInput.value);
    });

    // Restore history.
    loadChatHistory();

    // Welcome message.
    if (chatHistory.length === 0) {
        addMessage(
            `
                Hello! Welcome to
                <strong>${chatbotEscape(siteConfig.storeName)}</strong>! 👋<br><br>
                I'm your shopping assistant. I can help you find products,
                manage your cart, understand store policies and learn how
                to use the website.<br><br>
                What can I help you with today?
            `,
            "bot",
            true,
            true
        );
    }

    // Initial quick replies.
    renderQuickReplies([
        "Show offers",
        "Men's shirts",
        "How to login?",
        "Return policy",
        "Track order"
    ]);

    // Product card buttons.
    chatMessages.addEventListener(
        "click",
        handleProductCardAction
    );

    // Clear history.
    if (clearButton) {
        clearButton.addEventListener("click", clearChat);
    }

    console.log("Shopping chatbot initialized successfully.");
});
