// ----------------------------
// Global Variables
// ----------------------------
// let allProducts = [];
// let filteredProducts = [];
// let currentPage = 1;
// let itemsPerPage = 12;
// let cart = [];
// let reels = [];
var allProducts = [];
var filteredProducts = [];
var currentPage = 1;
var itemsPerPage = 12;
var cart = [];
var reels = [];

// DOM elements
var productGrid = document.getElementById("product-grid");
var categoryFilter = document.getElementById("category-filter");
var sortBy = document.getElementById("sort-by");
var searchInput = document.getElementById("search-input");
var searchBtn = document.getElementById("search-btn");
var reelsSection = document.getElementById("reels-section");
var reelsBtn = document.getElementById("reels-btn");
var cartBtn = document.getElementById("cart-btn");
var cartDrawer = document.getElementById("cart-drawer");
var cartCloseBtn = document.getElementById("cart-close-btn");
var cartItemsContainer = document.getElementById("cart-items");
var cartTotalPrice = document.getElementById("cart-total-price");
var cartCount = document.getElementById("cart-count");

// ----------------------------
// Fetch Products
// ----------------------------
async function fetchProducts() {
    try {
        const response = await fetch("http://localhost:3000/api/products");

        if (!response.ok) throw new Error("Failed to load products");

        const products = await response.json();
        allProducts = products;
        filteredProducts = [...allProducts];

        // IMPORTANT FIX → render after data loads
        renderProducts();
        renderPagination();
        populateCategories();

    } catch (err) {
        console.error(err);
        productGrid.innerHTML = `<p class="error">Error loading products. Try again.</p>`;
    }
}

// ----------------------------
// Populate Category Dropdown
// ----------------------------
function populateCategories() {
    const categories = [...new Set(allProducts.map(p => p.category))];

    categoryFilter.innerHTML = `<option value="all">All Categories</option>`;
    categories.forEach(cat => {
        if (cat) {
            categoryFilter.innerHTML += `<option value="${cat.toLowerCase()}">${cat}</option>`;
        }
    });
}

// ----------------------------
// Render Products
// ----------------------------
function renderProducts() {
    productGrid.innerHTML = "";

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = "<p>No products found.</p>";
        return;
    }

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    filteredProducts.slice(start, end).forEach(product => {
        // console.log(product.image);
        const img =
            product.image ||
            "/frontend/images/default.png";

        const card = document.createElement("div");
        card.classList.add("product-card");

        card.innerHTML = `
            <img src="${img}" class="product-card-img" alt="${product.name}">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-price">₹${product.price}</p>
            <p class="product-rating">⭐ ${product.rating || "4.5"}</p>
            <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">
                Add to Cart
            </button>
        `;


        card.querySelector(".add-to-cart-btn").addEventListener("click", () => addToCart(product));
        productGrid.appendChild(card);
    });
}

// ----------------------------
// Pagination Controls
// ----------------------------
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    document.getElementById("page-info").textContent =
        `Page ${currentPage} of ${totalPages}`;

    document.getElementById("prev-page-btn").onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            renderProducts();
            renderPagination();
        }
    };

    document.getElementById("next-page-btn").onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderProducts();
            renderPagination();
        }
    };

    document.getElementById("pagination-controls").classList.remove("hidden");
}

// ----------------------------
// Search + Filter + Sort
// ----------------------------
function applyFilters() {
    const query = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    filteredProducts = allProducts.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(query);
        const matchCategory = selectedCategory === "all" || p.category.toLowerCase() === selectedCategory;
        return matchSearch && matchCategory;
    });

    sortProducts();
    currentPage = 1;
    renderProducts();
    renderPagination();
}

function sortProducts() {
    const sort = sortBy.value;

    if (sort === "price-asc") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }
    else if (sort === "price-desc") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }
    else if (sort === "rating-desc") {
        filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
}

// ----------------------------
// Cart Functions
// ----------------------------
function addToCart(product) {
    cart.push(product);
    cartCount.textContent = cart.length;
    renderCart();
}

function renderCart() {
    cartItemsContainer.innerHTML = "";

    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;

        const div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <p>${item.name}</p>
            <p>₹${item.price}</p>
            <button class="remove-btn" data-index="${index}">&times;</button>
        `;

        div.querySelector(".remove-btn").onclick = () => {
            cart.splice(index, 1);
            renderCart();
            cartCount.textContent = cart.length;
        };

        cartItemsContainer.appendChild(div);
    });

    cartTotalPrice.textContent = "₹" + total;
}

// ----------------------------
// Toggle Cart Drawer
// ----------------------------
cartBtn.onclick = () => cartDrawer.classList.remove("hidden");
cartCloseBtn.onclick = () => cartDrawer.classList.add("hidden");

// ----------------------------
// Reels Toggle
// ----------------------------
reelsBtn.onclick = () => reelsSection.classList.toggle("hidden");

// ----------------------------
// Search Button
// ----------------------------
searchBtn.onclick = applyFilters;
searchInput.oninput = applyFilters;
categoryFilter.onchange = applyFilters;
sortBy.onchange = applyFilters;

// ----------------------------
// INIT
// ----------------------------
function init() {
    fetchProducts(); // (Render happens inside fetch)
}

init();




// ----------------------------
// Global Variables
// ----------------------------
// 








// // ----------------------------
// // Global Variables
// // ----------------------------
// let allProducts = [];
// let filteredProducts = [];
// let currentPage = 1;
// let itemsPerPage = 12;
// let cart = [];

// // DOM elements
// const productGrid = document.getElementById("product-grid");
// const categoryFilter = document.getElementById("category-filter");
// const sortBy = document.getElementById("sort-by");
// const searchInput = document.getElementById("search-input");
// const searchBtn = document.getElementById("search-btn");
// const cartBtn = document.getElementById("cart-btn");
// const cartDrawer = document.getElementById("cart-drawer");
// const cartCloseBtn = document.getElementById("cart-close-btn");
// const cartItemsContainer = document.getElementById("cart-items");
// const cartTotalPrice = document.getElementById("cart-total-price");
// const cartCount = document.getElementById("cart-count");

// // ----------------------------
// // Fetch Products from Backend
// // ----------------------------
// async function fetchProducts() {
//     try {
//         const res = await fetch("http://localhost:3000/api/products");
//         const json = await res.json();

//         allProducts = json;
//         filteredProducts = [...allProducts];

//         populateCategories();
//         renderProducts();
//         renderPagination();
//     } 
//     catch (err) {
//         productGrid.innerHTML = "<p>Error loading products</p>";
//         console.error(err);
//     }
// }

// // ----------------------------
// // Populate Category Dropdown
// // ----------------------------
// function populateCategories() {
//     const cats = [...new Set(allProducts.map(p => p.category))];

//     categoryFilter.innerHTML = `<option value="all">All Categories</option>`;
//     cats.forEach(cat => {
//         categoryFilter.innerHTML += `<option value="${cat.toLowerCase()}">${cat}</option>`;
//     });
// }

// // ----------------------------
// // Render Products
// // ----------------------------
// function renderProducts() {
//     productGrid.innerHTML = "";

//     const start = (currentPage - 1) * itemsPerPage;
//     const end = start + itemsPerPage;

//     filteredProducts.slice(start, end).forEach(product => {
//         const card = document.createElement("div");
//         card.className = "product-card";

//         card.innerHTML = `
//             <img src="${product.image}" alt="${product.name}">
//             <h3>${product.name}</h3>
//             <p>₹${product.price}</p>
//             <button class="btn add-to-cart-btn">Add to Cart</button>
//         `;

//         card.querySelector(".add-to-cart-btn").onclick = () => addToCart(product);

//         productGrid.appendChild(card);
//     });
// }

// // ----------------------------
// // Pagination
// // ----------------------------
// function renderPagination() {
//     const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
//     document.getElementById("page-info").textContent = `Page ${currentPage} of ${totalPages}`;

//     document.getElementById("prev-page-btn").onclick = () => {
//         if (currentPage > 1) {
//             currentPage--;
//             renderProducts();
//             renderPagination();
//         }
//     };
//     document.getElementById("next-page-btn").onclick = () => {
//         if (currentPage < totalPages) {
//             currentPage++;
//             renderProducts();
//             renderPagination();
//         }
//     };

//     document.getElementById("pagination-controls").classList.remove("hidden");
// }

// // ----------------------------
// // Filters
// // ----------------------------
// function applyFilters() {
//     const q = searchInput.value.toLowerCase();
//     const cat = categoryFilter.value;

//     filteredProducts = allProducts.filter(p => {
//         const searchMatch = p.name.toLowerCase().includes(q);
//         const catMatch = cat === "all" || p.category.toLowerCase() === cat;
//         return searchMatch && catMatch;
//     });

//     sortProducts();
//     currentPage = 1;
//     renderProducts();
//     renderPagination();
// }

// function sortProducts() {
//     const val = sortBy.value;

//     if (val === "price-asc") filteredProducts.sort((a,b)=>a.price-b.price);
//     if (val === "price-desc") filteredProducts.sort((a,b)=>b.price-a.price);
//     if (val === "rating-desc") filteredProducts.sort((a,b)=>(b.rating||0)-(a.rating||0));
// }

// // ----------------------------
// // Cart
// // ----------------------------
// function addToCart(product) {
//     cart.push(product);
//     cartCount.textContent = cart.length;
//     renderCart();
// }

// function renderCart() {
//     cartItemsContainer.innerHTML = "";
//     let total = 0;

//     cart.forEach((item, index) => {
//         total += item.price;

//         const div = document.createElement("div");
//         div.className = "cart-item";

//         div.innerHTML = `
//             <p>${item.name}</p>
//             <p>₹${item.price}</p>
//             <button class="remove-btn">&times;</button>
//         `;

//         div.querySelector(".remove-btn").onclick = () => {
//             cart.splice(index, 1);
//             cartCount.textContent = cart.length;
//             renderCart();
//         };

//         cartItemsContainer.appendChild(div);
//     });

//     cartTotalPrice.textContent = "₹" + total;
// }

// // Drawer Toggle
// cartBtn.onclick = () => cartDrawer.classList.remove("hidden");
// cartCloseBtn.onclick = () => cartDrawer.classList.add("hidden");

// // ----------------------------
// // Events
// // ----------------------------
// searchBtn.onclick = applyFilters;
// searchInput.oninput = applyFilters;
// categoryFilter.onchange = applyFilters;
// sortBy.onchange = applyFilters;

// // ----------------------------
// // Init
// // ----------------------------
// fetchProducts();
