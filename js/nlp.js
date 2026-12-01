
/* =========================================
   NATURAL LANGUAGE PROCESSING
   Myntra Fashion Store Chatbot
========================================= */


/* =========================================
   1. NORMALIZE USER INPUT
========================================= */

function normalizeText(text) {
    return String(text || "")
        .slice(0, 500)
        .toLowerCase()
        .replace(/['’]/g, " ")
        .replace(/[^\p{L}\p{N}\s₹.-]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
}


/* =========================================
   2. MATCH COMPLETE WORDS / PHRASES
========================================= */

function hasPhrase(text, phrase) {
    const normalizedText = normalizeText(text);
    const normalizedPhrase = normalizeText(phrase);

    if (!normalizedText || !normalizedPhrase) return false;

    return (` ${normalizedText} `).includes(
        ` ${normalizedPhrase} `
    );
}


function hasAnyPhrase(text, phrases) {
    return phrases.some(phrase => hasPhrase(text, phrase));
}


/* =========================================
   3. LEVENSHTEIN DISTANCE
========================================= */

function levenshtein(a, b) {
    const matrix = Array.from(
        { length: b.length + 1 },
        () => Array(a.length + 1).fill(0)
    );

    for (let i = 0; i <= a.length; i++) {
        matrix[0][i] = i;
    }

    for (let j = 0; j <= b.length; j++) {
        matrix[j][0] = j;
    }

    for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;

            matrix[j][i] = Math.min(
                matrix[j][i - 1] + 1,
                matrix[j - 1][i] + 1,
                matrix[j - 1][i - 1] + cost
            );
        }
    }

    return matrix[b.length][a.length];
}


/* =========================================
   4. FUZZY MATCHING
========================================= */

function fuzzyMatch(word, candidates) {
    if (!word || word.length < 3) return null;

    const normalizedWord = normalizeText(word);

    const exact = candidates.find(candidate =>
        normalizeText(candidate) === normalizedWord
    );

    if (exact) return exact;

    let best = null;
    let bestDistance = Infinity;

    candidates.forEach(candidate => {
        const target = normalizeText(candidate);

        const distance = levenshtein(
            normalizedWord,
            target
        );

        const allowedDistance =
            normalizedWord.length >= 7 ? 2 : 1;

        if (
            distance <= allowedDistance &&
            distance < bestDistance
        ) {
            best = candidate;
            bestDistance = distance;
        }
    });

    return best;
}


function containsFuzzyWord(text, candidates) {
    const words = normalizeText(text).split(/\s+/);

    for (const word of words) {
        const result = fuzzyMatch(word, candidates);

        if (result) return result;
    }

    return null;
}


/* =========================================
   5. INTENT KEYWORDS
========================================= */

const intentKeywords = {

    greeting: [
        "hello",
        "hi",
        "hey",
        "hii",
        "good morning",
        "good afternoon",
        "good evening",
        "howdy"
    ],

    thanks: [
        "thanks",
        "thank you",
        "thankyou",
        "appreciate it"
    ],

    goodbye: [
        "bye",
        "goodbye",
        "see you",
        "take care"
    ],

    offers: [
        "offer",
        "offers",
        "coupon",
        "discount",
        "promo",
        "sale",
        "deal",
        "deals"
    ],

    return: [
        "return",
        "refund",
        "money back",
        "send back",
        "return my money",
        "get my money back"
    ],

    exchange: [
        "exchange",
        "replace",
        "replacement",
        "change size",
        "different size"
    ],

    shipping: [
        "shipping",
        "delivery",
        "deliver",
        "shipping fee",
        "shipping charge",
        "delivery time",
        "arrive",
        "when will",
        "how long will"
    ],

    payment: [
        "payment",
        "pay",
        "upi",
        "credit card",
        "debit card",
        "cash on delivery",
        "cod",
        "net banking",
        "payment method",
        "payment options"
    ],

    size: [
        "size",
        "sizing",
        "size guide",
        "size chart",
        "measurements",
        "what size",
        "fit"
    ],

    tracking: [
        "track order",
        "tracking",
        "where is my order",
        "order status",
        "track my order",
        "track package",
        "where is my package"
    ],

    orderHelp: [
        "my orders",
        "order history",
        "past orders",
        "previous orders",
        "view orders",
        "order details"
    ],

    cancelOrder: [
        "cancel order",
        "cancel my order",
        "stop my order",
        "cancel purchase"
    ],

    login: [
        "login",
        "log in",
        "sign in",
        "signin",
        "how to login",
        "how do i login",
        "cannot login",
        "can't login",
        "forgot password",
        "reset password"
    ],

    account: [
        "my account",
        "account details",
        "profile",
        "my profile",
        "create account",
        "register",
        "sign up",
        "signup",
        "account settings"
    ],

    wishlist: [
        "wishlist",
        "wish list",
        "saved products",
        "favourite products",
        "favorite products"
    ],

    cart: [
        "cart",
        "shopping bag",
        "bag",
        "total",
        "subtotal",
        "how many items",
        "items in my cart"
    ],

    addCart: [
        "add to cart",
        "add to bag",
        "add it",
        "add this",
        "buy this",
        "buy it"
    ],

    removeCart: [
        "remove from cart",
        "remove from bag",
        "delete from cart",
        "remove item",
        "remove shoes"
    ],

    checkout: [
        "checkout",
        "place order",
        "buy now",
        "complete purchase",
        "proceed to payment"
    ],

    support: [
        "contact",
        "support",
        "customer care",
        "help desk",
        "phone number",
        "email address",
        "talk to someone",
        "customer service"
    ],

    help: [
        "what can you do",
        "how can you help",
        "help me",
        "website help",
        "website features"
    ],

    categories: [
        "categories",
        "category list",
        "what categories",
        "show categories"
    ],

    brands: [
        "brands",
        "brand list",
        "available brands",
        "what brands"
    ],

    search: [
        "show me",
        "find",
        "search",
        "looking for",
        "want",
        "display",
        "browse",
        "shirts",
        "shirt",
        "shoes",
        "shoe",
        "kurta",
        "kurtas",
        "dress",
        "dresses",
        "jeans",
        "sneakers",
        "watch",
        "watches",
        "handbag",
        "tshirt",
        "t shirt",
        "clothes",
        "products",
        "footwear",
        "sandals",
        "hoodie",
        "hoodies",
        "wallet",
        "sunglasses",
        "tops",
        "top",
        "cargo",
        "pants",
        "shorts",
        "scarf"
    ]
};


/* =========================================
   6. INTENT DETECTION
========================================= */

function detectIntent(input) {
    const text = normalizeText(input);

    if (!text) return "empty";


    // Frustration detection.

    if (
        /\b(worst|useless|angry|furious|terrible|hate|disappointed|frustrated|ridiculous)\b/i.test(text)
    ) {
        return "angry";
    }


    // Coupon application.

    if (
        /\b(apply|use)\s+(my\s+)?(coupon|code)\b/i.test(text)
    ) {
        return "applyCoupon";
    }


    // Open cart.

    if (
        /\b(open|show|view)\s+(my\s+)?(cart|bag)\b/i.test(text)
    ) {
        return "cart";
    }


    // Product price.

    if (
        /\b(price of|how much is|cost of|price for)\b/i.test(text)
    ) {
        return "productPrice";
    }


    // Product availability.

    if (
        /\b(available|availability|in stock)\b/i.test(text) &&
        /\b(size|sizes|stock|s|m|l|xl|xxl)\b/i.test(text)
    ) {
        return "availability";
    }


    // Sorting.

    if (
        /\b(sort|order)\b.*\b(rating|stars|price|discount)\b/i.test(text)
    ) {
        return "sort";
    }


    // Cheaper products.

    if (
        /\b(cheaper|lower price|less expensive|lowest price)\b/i.test(text)
    ) {
        return "cheaper";
    }


    // Add or remove products by position.

    if (
        /\b(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th)\b/i.test(text) &&
        /\b(add|buy|remove|select)\b/i.test(text)
    ) {
        return "positionAction";
    }


    // Remove from cart.

    if (
        /\b(remove|delete)\b/i.test(text) &&
        /\b(cart|bag|shoes|shoe|shirt|dress|jeans|kurta|item)\b/i.test(text)
    ) {
        return "removeCart";
    }


    // Add to cart.

    if (
        /\b(add|buy)\b/i.test(text) &&
        /\b(cart|bag|first|second|third|shirt|shoes|dress|jeans|kurta)\b/i.test(text)
    ) {
        return "addCart";
    }


    // Order ID.

    if (/\bMYN\d{5}\b/i.test(text)) {
        return "tracking";
    }


    // Specific website intents.
    // These are checked before product searches.

    const priorityIntents = [
        "cancelOrder",
        "orderHelp",
        "tracking",
        "login",
        "account",
        "wishlist",
        "return",
        "exchange",
        "shipping",
        "payment",
        "size",
        "support",
        "offers",
        "categories",
        "brands",
        "checkout",
        "cart",
        "help",
        "thanks",
        "goodbye"
    ];

    for (const intent of priorityIntents) {
        const keywords = intentKeywords[intent] || [];

        if (hasAnyPhrase(text, keywords)) {
            return intent;
        }
    }


    // Greeting detection.
    // Complete-word matching prevents "shirts" from
    // being mistaken for "hi".

    if (hasAnyPhrase(text, intentKeywords.greeting)) {
        return "greeting";
    }


    // Fuzzy greeting detection.

    if (
        containsFuzzyWord(text, ["hello", "hey", "hii"])
    ) {
        return "greeting";
    }


    // Product search.
    // Check this before returning unknown.

    if (hasAnyPhrase(text, intentKeywords.search)) {
        return "search";
    }


    // Category matching.

    if (
        containsFuzzyWord(text, siteConfig.categories)
    ) {
        return "search";
    }


    // Brand matching.

    if (
        containsFuzzyWord(text, siteConfig.brands)
    ) {
        return "search";
    }


    // Exact product name matching.

    if (
        products.some(product =>
            hasPhrase(text, product.name)
        )
    ) {
        return "search";
    }


    // Gender + clothing combinations.

    if (
        /\b(men|mens|man|male|women|womens|woman|ladies|female|kids|children)\b/i.test(text) &&
        /\b(shirt|shirts|t shirt|tshirt|jeans|dress|dresses|kurta|kurtas|hoodie|hoodies|top|tops|pants|shorts|clothes)\b/i.test(text)
    ) {
        return "search";
    }


    return "unknown";
}


/* =========================================
   7. ENTITY EXTRACTION
========================================= */

function extractEntities(input) {
    const text = normalizeText(input);

    const entities = {
        category: null,
        brand: null,
        color: null,
        maxPrice: null,
        minPrice: null,
        rating: null,
        size: null,
        sort: null,
        productName: null,
        coupon: null
    };


    /* -------------------------------------
       CATEGORY
    ------------------------------------- */

    const category = containsFuzzyWord(
        text,
        siteConfig.categories
    );

    if (category) {
        entities.category = category;
    }


    // Men's clothing.

    if (
        /\b(men|mens|man|male)\b/i.test(text)
    ) {
        entities.category = "Men";
    }


    // Women's clothing.

    if (
        /\b(women|womens|woman|ladies|female)\b/i.test(text)
    ) {
        entities.category = "Women";
    }


    // Kids' clothing.

    if (
        /\b(kid|kids|children|child)\b/i.test(text)
    ) {
        entities.category = "Kids";
    }


    // Footwear.

    if (
        /\b(shoes|shoe|sneakers|sneaker|sandals|sandal|footwear|boots)\b/i.test(text)
    ) {
        entities.category = "Footwear";
    }


    // Accessories.

    if (
        /\b(watch|watches|wallet|handbag|bag|accessories|sunglasses|scarf)\b/i.test(text)
    ) {
        entities.category = "Accessories";
    }


    /* -------------------------------------
       BRAND
    ------------------------------------- */

    const brand = siteConfig.brands.find(item =>
        hasPhrase(text, item)
    );

    if (brand) {
        entities.brand = brand;
    }


    /* -------------------------------------
       COLOR
    ------------------------------------- */

    const colors = [
        "black",
        "white",
        "blue",
        "red",
        "green",
        "pink",
        "yellow",
        "grey",
        "gray",
        "brown"
    ];

    const color = colors.find(item =>
        hasPhrase(text, item)
    );

    if (color) {
        entities.color =
            color === "gray"
                ? "Grey"
                : color.charAt(0).toUpperCase() + color.slice(1);
    }


    /* -------------------------------------
       PRICE
    ------------------------------------- */

    const priceMatch = text.match(
        /(?:under|below|less than|upto|up to|within|max(?:imum)?(?: price)?|not more than)\s*₹?\s*(\d[\d,]*)/i
    );

    const minPriceMatch = text.match(
        /(?:above|over|more than|greater than|minimum(?: price)?)\s*₹?\s*(\d[\d,]*)/i
    );

    if (priceMatch) {
        entities.maxPrice = Number(
            priceMatch[1].replace(/,/g, "")
        );
    }

    if (minPriceMatch) {
        entities.minPrice = Number(
            minPriceMatch[1].replace(/,/g, "")
        );
    }


    /* -------------------------------------
       RATING
    ------------------------------------- */

    const ratingMatch = text.match(
        /(?:above|over|at least|minimum|min|greater than)\s*(\d(?:\.\d)?)\s*(?:stars?|rating)/i
    );

    if (ratingMatch) {
        entities.rating = Number(ratingMatch[1]);
    } else {
        const genericRating = text.match(
            /(\d(?:\.\d)?)\s*\+?\s*(?:stars?|rating)/i
        );

        if (genericRating) {
            entities.rating = Number(genericRating[1]);
        }
    }


    /* -------------------------------------
       SIZE
    ------------------------------------- */

    const sizeMatch = text.match(
        /\b(XXL|XL|XS|FREE|10Y|[3-9]Y|[SML]|10|[3-9]|[2-9][02468])\b/i
    );

    if (sizeMatch) {
        entities.size = sizeMatch[1].toUpperCase();
    }


    /* -------------------------------------
       SORTING
    ------------------------------------- */

    if (
        /\b(cheaper|low to high|lowest price|price low to high)\b/i.test(text)
    ) {
        entities.sort = "low";
    } else if (
        /\b(expensive|high to low|highest price|price high to low)\b/i.test(text)
    ) {
        entities.sort = "high";
    } else if (
        /\b(rating|stars|top rated|best rated)\b/i.test(text)
    ) {
        entities.sort = "rating";
    } else if (
        /\b(discount|offers|percentage off|biggest discount)\b/i.test(text)
    ) {
        entities.sort = "discount";
    }


    /* -------------------------------------
       COUPON
    ------------------------------------- */

    const couponMatch = text.match(
        /\b[A-Z0-9]{4,15}\b/i
    );

    if (couponMatch) {
        entities.coupon = couponMatch[0].toUpperCase();
    }


    /* -------------------------------------
       EXACT PRODUCT NAME
    ------------------------------------- */

    const matchingProduct = products.find(product =>
        hasPhrase(text, product.name)
    );

    if (matchingProduct) {
        entities.productName = matchingProduct.name;

        if (!entities.category) {
            entities.category = matchingProduct.category;
        }
    }


    return entities;
}
