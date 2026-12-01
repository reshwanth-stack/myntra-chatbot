
/* =========================================
   PRODUCTS DATABASE
   Both website and chatbot use this file.
========================================= */

const products = [
    // MEN
    {
        id: 1,
        name: "Classic Cotton Casual Shirt",
        brand: "Roadster",
        category: "Men",
        color: "Blue",
        price: 899,
        originalPrice: 1499,
        discount: 40,
        rating: 4.3,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },
    {
        id: 2,
        name: "Slim Fit Formal Shirt",
        brand: "HIGHLANDER",
        category: "Men",
        color: "White",
        price: 1199,
        originalPrice: 1999,
        discount: 40,
        rating: 4.5,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },
    {
        id: 3,
        name: "Men Printed T-Shirt",
        brand: "Roadster",
        category: "Men",
        color: "Black",
        price: 499,
        originalPrice: 999,
        discount: 50,
        rating: 4.1,
        sizes: ["S", "M", "L", "XL", "XXL"],
        image: ""
    },
    {
        id: 4,
        name: "Men Denim Jeans",
        brand: "Levis",
        category: "Men",
        color: "Blue",
        price: 1799,
        originalPrice: 2999,
        discount: 40,
        rating: 4.6,
        sizes: ["30", "32", "34", "36"],
        image: ""
    },
    {
        id: 5,
        name: "Men Cotton Hoodie",
        brand: "Puma",
        category: "Men",
        color: "Grey",
        price: 1499,
        originalPrice: 2499,
        discount: 40,
        rating: 4.4,
        sizes: ["M", "L", "XL"],
        image: ""
    },

    // WOMEN
    {
        id: 6,
        name: "Women's Floral Kurta",
        brand: "Anouk",
        category: "Women",
        color: "Pink",
        price: 999,
        originalPrice: 1999,
        discount: 50,
        rating: 4.5,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },
    {
        id: 7,
        name: "Women's Cotton Kurta",
        brand: "Biba",
        category: "Women",
        color: "Black",
        price: 1299,
        originalPrice: 2199,
        discount: 41,
        rating: 4.7,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },
    {
        id: 8,
        name: "Women's Casual Top",
        brand: "H&M",
        category: "Women",
        color: "White",
        price: 699,
        originalPrice: 1199,
        discount: 42,
        rating: 4.2,
        sizes: ["XS", "S", "M", "L"],
        image: ""
    },
    {
        id: 9,
        name: "Women's Denim Jeans",
        brand: "Levis",
        category: "Women",
        color: "Blue",
        price: 1999,
        originalPrice: 3499,
        discount: 43,
        rating: 4.6,
        sizes: ["26", "28", "30", "32"],
        image: ""
    },
    {
        id: 10,
        name: "Women's Party Dress",
        brand: "DressBerry",
        category: "Women",
        color: "Red",
        price: 1599,
        originalPrice: 2999,
        discount: 47,
        rating: 4.4,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },

    // KIDS
    {
        id: 11,
        name: "Kids Printed T-Shirt",
        brand: "H&M",
        category: "Kids",
        color: "Yellow",
        price: 399,
        originalPrice: 699,
        discount: 43,
        rating: 4.2,
        sizes: ["4Y", "6Y", "8Y", "10Y"],
        image: ""
    },
    {
        id: 12,
        name: "Kids Casual Shirt",
        brand: "Roadster",
        category: "Kids",
        color: "Blue",
        price: 599,
        originalPrice: 999,
        discount: 40,
        rating: 4.1,
        sizes: ["4Y", "6Y", "8Y", "10Y"],
        image: ""
    },
    {
        id: 13,
        name: "Kids Floral Dress",
        brand: "Biba",
        category: "Kids",
        color: "Pink",
        price: 899,
        originalPrice: 1499,
        discount: 40,
        rating: 4.6,
        sizes: ["4Y", "6Y", "8Y"],
        image: ""
    },
    {
        id: 14,
        name: "Kids Sports Hoodie",
        brand: "Puma",
        category: "Kids",
        color: "Black",
        price: 1099,
        originalPrice: 1799,
        discount: 39,
        rating: 4.3,
        sizes: ["6Y", "8Y", "10Y"],
        image: ""
    },
    {
        id: 15,
        name: "Kids Denim Shorts",
        brand: "Levis",
        category: "Kids",
        color: "Blue",
        price: 699,
        originalPrice: 1199,
        discount: 42,
        rating: 4.0,
        sizes: ["4Y", "6Y", "8Y", "10Y"],
        image: ""
    },

    // FOOTWEAR
    {
        id: 16,
        name: "Men Running Shoes",
        brand: "Nike",
        category: "Footwear",
        color: "Black",
        price: 2499,
        originalPrice: 3999,
        discount: 38,
        rating: 4.7,
        sizes: ["7", "8", "9", "10"],
        image: ""
    },
    {
        id: 17,
        name: "Women's Casual Sneakers",
        brand: "Puma",
        category: "Footwear",
        color: "White",
        price: 1999,
        originalPrice: 3299,
        discount: 39,
        rating: 4.5,
        sizes: ["5", "6", "7", "8"],
        image: ""
    },
    {
        id: 18,
        name: "Men Sports Sneakers",
        brand: "Adidas",
        category: "Footwear",
        color: "Blue",
        price: 2999,
        originalPrice: 4999,
        discount: 40,
        rating: 4.6,
        sizes: ["7", "8", "9", "10"],
        image: ""
    },
    {
        id: 19,
        name: "Women's Flat Sandals",
        brand: "Bata",
        category: "Footwear",
        color: "Brown",
        price: 799,
        originalPrice: 1299,
        discount: 38,
        rating: 4.1,
        sizes: ["5", "6", "7", "8"],
        image: ""
    },
    {
        id: 20,
        name: "Men Formal Shoes",
        brand: "Bata",
        category: "Footwear",
        color: "Brown",
        price: 1799,
        originalPrice: 2999,
        discount: 40,
        rating: 4.4,
        sizes: ["7", "8", "9", "10"],
        image: ""
    },

    // ACCESSORIES
    {
        id: 21,
        name: "Leather Analog Watch",
        brand: "Fossil",
        category: "Accessories",
        color: "Brown",
        price: 3499,
        originalPrice: 5999,
        discount: 42,
        rating: 4.6,
        sizes: ["FREE"],
        image: ""
    },
    {
        id: 22,
        name: "Women's Handbag",
        brand: "Lavie",
        category: "Accessories",
        color: "Black",
        price: 1499,
        originalPrice: 2499,
        discount: 40,
        rating: 4.5,
        sizes: ["FREE"],
        image: ""
    },
    {
        id: 23,
        name: "Men Leather Wallet",
        brand: "Puma",
        category: "Accessories",
        color: "Black",
        price: 599,
        originalPrice: 999,
        discount: 40,
        rating: 4.2,
        sizes: ["FREE"],
        image: ""
    },
    {
        id: 24,
        name: "Fashion Sunglasses",
        brand: "Ray-Ban",
        category: "Accessories",
        color: "Black",
        price: 1999,
        originalPrice: 3499,
        discount: 43,
        rating: 4.7,
        sizes: ["FREE"],
        image: ""
    },
    {
        id: 25,
        name: "Women's Stylish Scarf",
        brand: "H&M",
        category: "Accessories",
        color: "Red",
        price: 499,
        originalPrice: 899,
        discount: 44,
        rating: 4.0,
        sizes: ["FREE"],
        image: ""
    },

    // ADDITIONAL MEN AND WOMEN PRODUCTS
    {
        id: 26,
        name: "Men Polo T-Shirt",
        brand: "Puma",
        category: "Men",
        color: "Green",
        price: 799,
        originalPrice: 1299,
        discount: 38,
        rating: 4.3,
        sizes: ["S", "M", "L", "XL"],
        image: ""
    },
    {
        id: 27,
        name: "Women's Printed Top",
        brand: "DressBerry",
        category: "Women",
        color: "Green",
        price: 799,
        originalPrice: 1399,
        discount: 43,
        rating: 4.1,
        sizes: ["XS", "S", "M", "L"],
        image: ""
    },
    {
        id: 28,
        name: "Men Black Cargo Pants",
        brand: "HIGHLANDER",
        category: "Men",
        color: "Black",
        price: 1399,
        originalPrice: 2299,
        discount: 39,
        rating: 4.5,
        sizes: ["30", "32", "34", "36"],
        image: ""
    },

    // ADDITIONAL FOOTWEAR
    {
        id: 29,
        name: "Women's Running Shoes",
        brand: "Adidas",
        category: "Footwear",
        color: "Pink",
        price: 2799,
        originalPrice: 4499,
        discount: 38,
        rating: 4.8,
        sizes: ["5", "6", "7", "8"],
        image: ""
    },
    {
        id: 30,
        name: "Kids Sports Shoes",
        brand: "Nike",
        category: "Footwear",
        color: "Red",
        price: 1299,
        originalPrice: 2199,
        discount: 41,
        rating: 4.4,
        sizes: ["3", "4", "5", "6"],
        image: ""
    }
];


/* =========================================
   PRODUCT IMAGE MAPPING
========================================= */

const productImages = {
    // MEN
    1: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop",
    2: "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=400&h=500&fit=crop",
    3: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop",
    4: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop",
    5: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=500&fit=crop",

    // WOMEN
    6: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop",
    7: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=400&h=500&fit=crop",
    8: "https://images.unsplash.com/photo-1566206091558-7f218b696731?w=400&h=500&fit=crop",
    9: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=500&fit=crop",
    10: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=500&fit=crop",

    // KIDS
    11: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&h=500&fit=crop",
    12: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=400&h=500&fit=crop",
    13: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400&h=500&fit=crop",
    14: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=400&h=500&fit=crop",
    15: "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=400&h=500&fit=crop",

    // FOOTWEAR
    16: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop",
    17: "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=400&h=500&fit=crop",
    18: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400&h=500&fit=crop",
    19: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=500&fit=crop",

    // MEN FORMAL SHOES - BROWN LEATHER
    20: "https://admin.mochishoes.com/product/19-179/660/19-179H23.jpg",

    // ACCESSORIES
    21: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=500&fit=crop",
    22: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=500&fit=crop",
    23: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=500&fit=crop",
    24: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&h=500&fit=crop",
    25: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400&h=500&fit=crop",

    // ADDITIONAL PRODUCTS
    26: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop",
    27: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=500&fit=crop",
    28: "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=400&h=500&fit=crop",

    // ADDITIONAL FOOTWEAR
    29: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=400&h=500&fit=crop",
    30: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=400&h=500&fit=crop"
};


// Assign image URLs to products.
products.forEach(product => {
    product.image = productImages[product.id] || "";
});


/* =========================================
   STORE CONFIGURATION
========================================= */

const siteConfig = {
    storeName: "Myntra Fashion Store",

    categories: [
        "Men",
        "Women",
        "Kids",
        "Footwear",
        "Accessories"
    ],

    brands: [
        ...new Set(products.map(product => product.brand))
    ],

    returnPolicy: {
        days: 14,
        description: "Products can be returned within 14 days of delivery, subject to eligibility and product condition."
    },

    exchangePolicy: {
        days: 14,
        description: "Eligible products can be exchanged within 14 days of delivery, subject to size and stock availability."
    },

    shipping: {
        fee: 99,
        freeShippingThreshold: 1999,
        deliveryTime: "3-7 business days"
    },

    payment: {
        methods: [
            "UPI",
            "Credit Card",
            "Debit Card",
            "Net Banking",
            "Cash on Delivery"
        ],
        codAvailable: true
    },

    coupons: {
        WELCOME10: {
            discount: 10,
            type: "percentage",
            description: "10% off your eligible order"
        },

        STYLE20: {
            discount: 20,
            type: "percentage",
            description: "20% off your eligible order"
        },

        FLAT200: {
            discount: 200,
            type: "flat",
            description: "Flat ₹200 off your eligible order"
        }
    },

    support: {
        email: "support@myntra-demo.com",
        phone: "+91 98765 43210",
        hours: "Monday to Saturday, 9 AM to 6 PM"
    },

    sizeGuide: {
        Men: {
            S: "Chest 36 inches",
            M: "Chest 38 inches",
            L: "Chest 40 inches",
            XL: "Chest 42 inches",
            XXL: "Chest 44 inches"
        },

        Women: {
            XS: "Bust 32 inches",
            S: "Bust 34 inches",
            M: "Bust 36 inches",
            L: "Bust 38 inches",
            XL: "Bust 40 inches"
        },

        Kids: {
            "4Y": "Suitable for approximately 4 years",
            "6Y": "Suitable for approximately 6 years",
            "8Y": "Suitable for approximately 8 years",
            "10Y": "Suitable for approximately 10 years"
        },

        Footwear: {
            "5": "Footwear size 5",
            "6": "Footwear size 6",
            "7": "Footwear size 7",
            "8": "Footwear size 8",
            "9": "Footwear size 9",
            "10": "Footwear size 10"
        },

        Accessories: {
            FREE: "One size fits most"
        }
    }
};


/* =========================================
   MOCK ORDER DATABASE
========================================= */

const sampleOrders = {
    MYN12345: {
        status: "Shipped",
        product: "Classic Cotton Casual Shirt",
        expectedDelivery: "5 December 2026"
    },

    MYN67890: {
        status: "Processing",
        product: "Women's Floral Kurta",
        expectedDelivery: "7 December 2026"
    },

    MYN11111: {
        status: "Delivered",
        product: "Men Running Shoes",
        expectedDelivery: "28 November 2026"
    }
};


/* =========================================
   IMAGE DATA VALIDATION
========================================= */

const imageURLs = products.map(product => product.image);
const uniqueImageURLs = new Set(imageURLs);

console.log("Total products:", products.length);
console.log("Products with images:", imageURLs.filter(Boolean).length);
console.log("Unique image URLs:", uniqueImageURLs.size);

if (uniqueImageURLs.size !== products.length) {
    console.warn("Some products are using duplicate image URLs.");
}

if (products.some(product => !product.image)) {
    console.warn("Some products are missing image URLs.");
}
