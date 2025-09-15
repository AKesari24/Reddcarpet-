// Admin functionality
let currentTab = 'orders';

window.onload = function() {
    // Check if user is admin
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!currentUser || currentUser.type !== 'admin') {
        alert('Access denied! Admin privileges required.');
        window.location.href = 'login.html';
        return;
    }
    
    loadOrders();
    setupAdminEventListeners();
};

// Setup event listeners for admin panel
function setupAdminEventListeners() {
    // Add product form
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }
}

// Show admin tab
function showAdminTab(tabName) {
    currentTab = tabName;
    
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    // Load content based on tab
    switch(tabName) {
        case 'orders':
            loadOrders();
            break;
        case 'products':
            loadAdminProducts();
            break;
        case 'inventory':
            loadInventory();
            break;
        case 'customers':
            loadCustomers();
            break;
    }
}

// Load orders for admin
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const ordersTable = document.getElementById('ordersTable');
    
    if (!ordersTable) return;
    
    if (orders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="7" style="text-align: center;">No orders found</td></tr>';
        return;
    }
    
    ordersTable.innerHTML = orders.map(order => {
        const orderDate = new Date(order.orderDate).toLocaleDateString();
        const itemsCount = order.items.reduce((total, item) => total + item.quantity, 0);
        const totalAmount = order.total || calculateOrderTotal(order.items);
        
        return `
            <tr>
                <td>#${order.id}</td>
                <td>
                    <div><strong>${order.customerName}</strong></div>
                    <div><small>${order.customerEmail}</small></div>
                    <div><small>${order.customerMobile}</small></div>
                </td>
                <td>
                    <div>${itemsCount} item(s)</div>
                    <small onclick="showOrderDetails(${order.id})" style="color: #8B0000; cursor: pointer;">View Details</small>
                </td>
                <td>₹${totalAmount.toFixed(2)}</td>
                <td>${orderDate}</td>
                <td>
                    <span class="status-badge ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                </td>
                <td>
                    <button class="btn btn-sm btn-success" onclick="confirmOrder(${order.id})">Confirm</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteOrder(${order.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Load products for admin
function loadAdminProducts() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const adminProductsGrid = document.getElementById('adminProductsGrid');
    
    if (!adminProductsGrid) return;
    
    if (products.length === 0) {
        adminProductsGrid.innerHTML = '<div class="no-products"><h3>No products found</h3></div>';
        return;
    }
    
    adminProductsGrid.innerHTML = products.map(product => {
        const sellingPrice = product.originalPrice * (1 - product.discount / 100);
        const isOutOfStock = product.status === 'sold-out';
        
        return `
            <div class="product-card">
                <div class="admin-product-actions">
                    <button class="btn btn-warning" onclick="toggleProductStatus(${product.id})">
                        ${isOutOfStock ? 'Mark Available' : 'Mark Sold Out'}
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
                <div class="admin-sku">SKU: ${product.sku}</div>
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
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
                        <span class="stock-info">Stock: ${product.quantity}</span>
                    </div>
                    <div class="product-status">
                        <span class="status-badge ${product.status}">${isOutOfStock ? 'Sold Out' : 'Available'}</span>
                    </div>
                    <p class="product-description">${product.description.substring(0, 100)}...</p>
                    <div class="product-category">
                        <small>Category: ${product.category.replace('-', ' ')}</small>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Load customers for admin
function loadCustomers() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const customersTable = document.getElementById('customersTable');
    
    if (!customersTable) return;
    
    if (users.length === 0) {
        customersTable.innerHTML = '<tr><td colspan="5" style="text-align: center;">No customers found</td></tr>';
        return;
    }
    
    customersTable.innerHTML = users.map(user => {
        const userOrders = orders.filter(order => order.customerEmail === user.email);
        
        return `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>
                    <span class="status-badge ${user.type === 'admin' ? 'admin' : 'user'}">${user.type}</span>
                </td>
                <td>${userOrders.length}</td>
            </tr>
        `;
    }).join('');
}

// Load inventory for admin
function loadInventory() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const inventoryTable = document.getElementById('inventoryTable');
    
    if (!inventoryTable) return;
    
    if (products.length === 0) {
        inventoryTable.innerHTML = '<tr><td colspan="6" style="text-align: center;">No products found</td></tr>';
        return;
    }
    
    inventoryTable.innerHTML = products.map(product => {
        const isLowStock = product.quantity < 10;
        const isOutOfStock = product.quantity === 0;
        
        return `
            <tr class="${isOutOfStock ? 'out-of-stock' : isLowStock ? 'low-stock' : ''}">
                <td><strong>${product.sku}</strong></td>
                <td>${product.name}</td>
                <td>${product.category.replace('-', ' ')}</td>
                <td>
                    <span class="stock-quantity ${isOutOfStock ? 'zero' : isLowStock ? 'low' : 'normal'}">
                        ${product.quantity}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${isOutOfStock ? 'sold-out' : isLowStock ? 'low-stock' : 'available'}">
                        ${isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="showUpdateStockModal(${product.id})">Update Stock</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Show add product modal
function showAddProductModal() {
    document.getElementById('addProductModal').style.display = 'block';
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Handle add product
function handleAddProduct(e) {
    e.preventDefault();
    
    const sku = document.getElementById('productSku').value;
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    // Check if SKU already exists
    const products = JSON.parse(localStorage.getItem('products') || '[]');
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
    loadAdminProducts();
    if (currentTab === 'inventory') loadInventory();
    showNotification('Product added successfully!', 'success');
    
    // Reset form
    e.target.reset();
}

// Toggle product status
function toggleProductStatus(productId) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex !== -1) {
        products[productIndex].status = products[productIndex].status === 'available' ? 'sold-out' : 'available';
        localStorage.setItem('products', JSON.stringify(products));
        loadAdminProducts();
        showNotification('Product status updated!', 'success');
    }
}

// Delete product
function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        const updatedProducts = products.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(updatedProducts));
        loadAdminProducts();
        showNotification('Product deleted successfully!', 'success');
    }
}

// Update order status
function confirmOrder(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'confirmed';
        localStorage.setItem('orders', JSON.stringify(orders));
        loadOrders();
        showNotification('Order confirmed!', 'success');
    }
}

// Delete order
function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const order = orders.find(o => o.id === orderId);
        
        if (order) {
            // Restore product quantities
            const products = JSON.parse(localStorage.getItem('products') || '[]');
            order.items.forEach(orderItem => {
                const productIndex = products.findIndex(p => p.id === orderItem.id);
                if (productIndex !== -1) {
                    products[productIndex].quantity += orderItem.quantity;
                    if (products[productIndex].quantity > 0) {
                        products[productIndex].status = 'available';
                    }
                }
            });
            localStorage.setItem('products', JSON.stringify(products));
        }
        
        const updatedOrders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('orders', JSON.stringify(updatedOrders));
        loadOrders();
        if (currentTab === 'inventory') loadInventory();
        if (currentTab === 'products') loadAdminProducts();
        showNotification('Order deleted successfully!', 'success');
    }
}

// Show order details
function showOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    let orderDetails = `
        Order ID: #${order.id}
        Customer: ${order.customerName}
        Email: ${order.customerEmail}
        Mobile: ${order.customerMobile}
        Address: ${order.customerAddress}
        Date: ${new Date(order.orderDate).toLocaleDateString()}
        Status: ${order.status}
        
        Items:
    `;
    
    order.items.forEach(item => {
        const sellingPrice = item.originalPrice * (1 - item.discount / 100);
        orderDetails += `\n- ${item.name} x ${item.quantity} = ₹${(sellingPrice * item.quantity).toFixed(2)}`;
    });
    
    const total = order.total || calculateOrderTotal(order.items);
    orderDetails += `\n\nTotal: ₹${total.toFixed(2)}`;
    
    alert(orderDetails);
}

// Calculate order total
function calculateOrderTotal(items) {
    return items.reduce((total, item) => {
        const sellingPrice = item.originalPrice * (1 - item.discount / 100);
        return total + (sellingPrice * item.quantity);
    }, 0);
}

// Show update stock modal
function showUpdateStockModal(productId) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    document.getElementById('stockProductName').value = product.name;
    document.getElementById('currentStock').value = product.quantity;
    document.getElementById('newStock').value = product.quantity;
    
    // Store product ID for form submission
    document.getElementById('updateStockForm').dataset.productId = productId;
    
    document.getElementById('updateStockModal').style.display = 'block';
}

// Handle update stock form
document.addEventListener('DOMContentLoaded', function() {
    const updateStockForm = document.getElementById('updateStockForm');
    if (updateStockForm) {
        updateStockForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const productId = parseInt(this.dataset.productId);
            const newStock = parseInt(document.getElementById('newStock').value);
            
            const products = JSON.parse(localStorage.getItem('products') || '[]');
            const productIndex = products.findIndex(p => p.id === productId);
            
            if (productIndex !== -1) {
                products[productIndex].quantity = newStock;
                products[productIndex].status = newStock > 0 ? 'available' : 'sold-out';
                localStorage.setItem('products', JSON.stringify(products));
                
                closeModal('updateStockModal');
                loadInventory();
                if (currentTab === 'products') loadAdminProducts();
                showNotification('Stock updated successfully!', 'success');
            }
        });
    }
});

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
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
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};