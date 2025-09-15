// Global variables
let currentSlide = 0;
let products = [];
let currentUser = null;
let currentCategory = 'all';
let orderToPlace = null;

// Initialize the application
window.onload = function() {
    initializeApp();
    loadProducts();
    updateCounts();
    checkUserStatus();
    initializeCarousel();
    setupEventListeners();
    loadSampleProducts();
};

// Initialize app with sample data
function initializeApp() {
    // Initialize admin user if not exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (!users.find(u => u.type === 'admin')) {
        users.push({
            id: 1,
            name: 'Admin',
            email: 'admin@redcarpet.com',
            password: 'admin123',
            type: 'admin'
        });
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Load sample products if none exist
function loadSampleProducts() {
    const existingProducts = JSON.parse(localStorage.getItem('products') || '[]');
    if (existingProducts.length === 0) {
        const sampleProducts = [
            {
                id: 1,
                sku: "NK001",
                name: "Elegant Gold Necklace Set",
                description: "Beautiful handcrafted gold necklace set with intricate designs perfect for special occasions.",
                category: "necklace-sets",
                originalPrice: 25000,
                discount: 15,
                quantity: 50,
                image: "https://images.pexels.com/photos/1454171/pexels-photo-1454171.jpeg?auto=compress&cs=tinysrgb&w=400",
                status: "available"
            },
            {
                id: 2,
                sku: "ER001",
                name: "Diamond Earrings",
                description: "Stunning diamond earrings that add sparkle to any outfit.",
                category: "earrings",
                originalPrice: 15000,
                discount: 20,
                quantity: 30,
                image: "https://images.pexels.com/photos/1453927/pexels-photo-1453927.jpeg?auto=compress&cs=tinysrgb&w=400",
                status: "available"
            },
            {
                id: 3,
                sku: "BR001",
                name: "Bridal Jewelry Set",
                description: "Complete bridal jewelry set including necklace, earrings, and bangles.",
                category: "bridal-jewellery",
                originalPrice: 50000,
                discount: 10,
                quantity: 15,
                image: "https://images.pexels.com/photos/1070363/pexels-photo-1070363.jpeg?auto=compress&cs=tinysrgb&w=400",
                status: "available"
            },
            {
                id: 4,
                sku: "SR001",
                name: "Designer Saree",
                description: "Elegant designer saree with beautiful embroidery work.",
                category: "sarees",
                originalPrice: 8000,
                discount: 25,
                quantity: 25,
                image: "https://images.pexels.com/photos/6980303/pexels-photo-6980303.jpeg?auto=compress&cs=tinysrgb&w=400",
                status: "available"
            },
            {
                id: 5,
                sku: "WT001",
                name: "Premium Watch",
                description: "Luxury watch with premium materials and elegant design.",
                category: "watches",
                originalPrice: 12000,
                discount: 30,
                quantity: 20,
                image: "https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=400",
                status: "available"
            }
        ];
        localStorage.setItem('products', JSON.stringify(sampleProducts));
    }
}

// Setup event listeners
function setupEventListeners() {
    // Category navigation
    document.querySelectorAll('.nav-list a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.dataset.category;
            filterProducts(category);
        });
    });

    // User dropdown
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userBtn && userDropdown) {
        userBtn.addEventListener('click', function() {
            userDropdown.classList.toggle('show');
        });
    }

    // Close dropdown when clicking outside
    window.addEventListener('click', function(e) {
        if (!e.target.matches('.user-btn') && !e.target.matches('.user-btn *')) {
            const dropdowns = document.querySelectorAll('.dropdown');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('show');
            });
        }
    });

    // Add product form
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }

    // Order form
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }

    // Add product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', function() {
            document.getElementById('addProductModal').style.display = 'block';
        });
    }

    // Logout functionality
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}

// Initialize carousel
function initializeCarousel() {
    setInterval(function() {
        changeSlide(1);
    }, 5000); // Auto-slide every 5 seconds
}

// Carousel functionality
function changeSlide(direction) {
    const slides = document.querySelectorAll('.carousel-slide');
    const totalSlides = slides.length;
    
    slides[currentSlide].classList.remove('active');
    
    currentSlide += direction;
    
    if (currentSlide >= totalSlides) {
        currentSlide = 0;
    } else if (currentSlide < 0) {
        currentSlide = totalSlides - 1;
    }
    
    slides[currentSlide].classList.add('active');
}

// Load and display products
function loadProducts(category = 'all') {
    products = JSON.parse(localStorage.getItem('products') || '[]');
    displayProducts(products, category);
}

// Filter products by category
function filterProducts(category) {
    currentCategory = category;
    let filteredProducts = products;
    
    if (category !== 'all') {
        filteredProducts = products.filter(product => product.category === category);
    }
    
    displayProducts(filteredProducts, category);
    updateSectionTitle(category);
}

// Display products in grid
function displayProducts(productsToShow, category = 'all') {
    const productsGrid = document.getElementById('productsGrid');
    
    if (!productsGrid) return;
    
    if (productsToShow.length === 0) {
        productsGrid.innerHTML = '<div class="no-products"><h3>No products found in this category</h3></div>';
        return;
    }
    
    productsGrid.innerHTML = productsToShow.map(product => {
        const sellingPrice = product.originalPrice * (1 - product.discount / 100);
        const isOutOfStock = product.status === 'sold-out' || product.quantity === 0;
        
        return `
            <div class="product-card">
                ${currentUser && currentUser.type === 'admin' ? `<div class="admin-sku">SKU: ${product.sku}</div>` : ''}
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                    <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                    ${isOutOfStock ? '<div class="sold-out-overlay">Sold Out</div>' : ''}
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-price">
                        <span class="current-price">₹${sellingPrice.toFixed(2)}</span>
                        ${product.discount > 0 ? `
                            <span class="original-price">₹${product.originalPrice}</span>
                            <span class="discount">${product.discount}% OFF</span>
                        ` : ''}
                    </div>
                    <div class="product-stock">
                        <span class="stock-info">Stock: ${product.quantity} available</span>
                    </div>
                    <div class="product-status">
                        <span class="status-badge ${product.status}">${isOutOfStock ? 'Sold Out' : 'Available'}</span>
                    </div>
                    <div class="product-actions">
                        ${!isOutOfStock ? `
                            <button class="btn btn-outline" onclick="addToCart(${product.id})">Add to Cart</button>
                            <button class="btn btn-primary" onclick="buyNow(${product.id})">Buy Now</button>
                        ` : '<button class="btn btn-outline" disabled>Out of Stock</button>'}
                        <a href="product-detail.html?id=${product.id}" class="btn btn-outline">View Details</a>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Update section title based on category
function updateSectionTitle(category) {
    const sectionTitle = document.getElementById('sectionTitle');
    if (!sectionTitle) return;
    
    const titles = {
        'all': 'Featured Products',
        'new-trending': 'New & Trending',
        'necklace-sets': 'Necklace Sets',
        'earrings': 'Earrings',
        'watches': 'Watches',
        'bridal-jewellery': 'Bridal Jewellery',
        'other-jewellery': 'Other Jewellery',
        'sarees': 'Sarees'
    };
    
    sectionTitle.textContent = titles[category] || 'Products';
}

// Add product to wishlist
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const existingIndex = wishlist.findIndex(item => item.id === productId);
    
    if (existingIndex > -1) {
        wishlist.splice(existingIndex, 1);
        showNotification('Removed from wishlist!', 'info');
    } else {
        wishlist.push(product);
        showNotification('Added to wishlist!', 'success');
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.status === 'sold-out' || product.quantity === 0) {
        showNotification('Product is not available!', 'error');
        return;
    }
    
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.quantity) {
            showNotification('Cannot add more items. Stock limit reached!', 'error');
            return;
        }
        existingItem.quantity += 1;
    } else {
        cart.push({...product, quantity: 1});
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Added to cart!', 'success');
}

// Buy now functionality
function buyNow(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.status === 'sold-out' || product.quantity === 0) {
        showNotification('Product is not available!', 'error');
        return;
    }
    
    // Check if user is logged in
    if (!currentUser) {
        showNotification('Please login to place an order!', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    orderToPlace = [{...product, quantity: 1}];
    document.getElementById('orderModal').style.display = 'block';
    
    // Load order items in modal
    const orderItemsList = document.getElementById('orderItemsList');
    if (orderItemsList) {
        const sellingPrice = product.originalPrice * (1 - product.discount / 100);
        orderItemsList.innerHTML = `
            <div class="order-item">
                <span>${product.name} x 1</span>
                <span>₹${sellingPrice.toFixed(2)}</span>
            </div>
        `;
    }
}

// Handle add product form submission
function handleAddProduct(e) {
    e.preventDefault();
    
    const sku = document.getElementById('productSku').value;
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    // Check if SKU already exists
    const existingProduct = products.find(p => p.sku === sku);
    if (existingProduct) {
        showNotification('SKU already exists! Please use a unique SKU.', 'error');
        return;
    }
    
    const newProduct = {
        id: Date.now(),
        sku: sku,
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        category: document.getElementById('productCategory').value,
        originalPrice: parseFloat(document.getElementById('originalPrice').value),
        discount: parseInt(document.getElementById('discount').value),
        quantity: quantity,
        image: document.getElementById('productImage').value,
        status: quantity > 0 ? 'available' : 'sold-out'
    };
    
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    
    closeModal('addProductModal');
    loadProducts(currentCategory);
    showNotification('Product added successfully!', 'success');
    
    // Reset form
    e.target.reset();
}

// Handle order form submission
function handleOrderSubmit(e) {
    e.preventDefault();
    
    // Check if user is logged in
    if (!currentUser) {
        showNotification('Please login to place an order!', 'error');
        closeModal('orderModal');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    const orderData = {
        id: Date.now(),
        customerName: document.getElementById('customerName').value,
        customerMobile: document.getElementById('customerMobile').value,
        customerEmail: document.getElementById('customerEmail').value,
        customerAddress: document.getElementById('customerAddress').value,
        items: orderToPlace || JSON.parse(localStorage.getItem('cart') || '[]'),
        orderDate: new Date().toISOString(),
        status: 'pending',
        userId: currentUser.id
    };
    
    // Calculate total
    let total = 0;
    orderData.items.forEach(item => {
        const sellingPrice = item.originalPrice * (1 - item.discount / 100);
        total += sellingPrice * item.quantity;
    });
    orderData.total = total;
    
    // Update product quantities
    orderData.items.forEach(orderItem => {
        const productIndex = products.findIndex(p => p.id === orderItem.id);
        if (productIndex !== -1) {
            products[productIndex].quantity -= orderItem.quantity;
            if (products[productIndex].quantity <= 0) {
                products[productIndex].quantity = 0;
                products[productIndex].status = 'sold-out';
            }
        }
    });
    
    // Save updated products
    localStorage.setItem('products', JSON.stringify(products));
    
    // Save order
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart if it was a cart checkout
    if (!orderToPlace) {
        localStorage.removeItem('cart');
        updateCartCount();
    }
    orderToPlace = null;
    
    // Show success modal
    closeModal('orderModal');
    document.getElementById('successModal').style.display = 'block';
    
    // Reset form
    e.target.reset();
    
    // Reload products to show updated quantities
    loadProducts(currentCategory);
}

// Update cart and wishlist counts
function updateCounts() {
    updateCartCount();
    updateWishlistCount();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

function updateWishlistCount() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const wishlistCountElement = document.getElementById('wishlist-count');
    if (wishlistCountElement) {
        wishlistCountElement.textContent = wishlist.length;
    }
}

// Check user status and update UI
function checkUserStatus() {
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    const userNameElement = document.getElementById('userName');
    const loginLink = document.getElementById('loginLink');
    const adminLink = document.getElementById('adminLink');
    const logoutLink = document.getElementById('logoutLink');
    const addProductBtn = document.getElementById('addProductBtn');
    
    if (currentUser) {
        if (userNameElement) userNameElement.textContent = currentUser.name;
        if (loginLink) loginLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'block';
        
        // Show admin features for admin users
        if (currentUser.type === 'admin') {
            if (adminLink) adminLink.style.display = 'block';
            if (addProductBtn) addProductBtn.style.display = 'block';
        }
    } else {
        if (userNameElement) userNameElement.textContent = 'Login';
        if (loginLink) loginLink.style.display = 'block';
        if (adminLink) adminLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
        if (addProductBtn) addProductBtn.style.display = 'none';
    }
}

// Logout functionality
function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    checkUserStatus();
    showNotification('Logged out successfully!', 'success');
    window.location.href = 'index.html';
}

// Modal functionality
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        z-index: 3000;
        font-weight: 500;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Slide in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Slide out and remove
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize products on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
});
function searchProducts() {
    // Get input value
    let input = document.getElementById("searchInput").value.toLowerCase();

    // Get all product items (assuming each product has class 'product-item')
    let products = document.getElementsByClassName("productName");

    for (let i = 0; i < products.length; i++) {
      let productName = products[i].innerText.toLowerCase();

      // Check if product name includes search text
      if (productName.includes(input)) {
        products[i].style.display = ""; // show
      } else {
        products[i].style.display = "none"; // hide
      }
    }
  }

  // Optional: Allow pressing "Enter" to trigger search
  document.getElementById("searchInput").addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
      searchProducts();
    }
  });