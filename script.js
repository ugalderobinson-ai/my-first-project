 // ==================== DATA STORAGE ====================
const Storage = {
    get: (key) => {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
    remove: (key) => localStorage.removeItem(key)
};

// ==================== STATE MANAGEMENT ====================
let currentUser = Storage.get('currentUser');
let isAdmin = Storage.get('isAdmin') || false;
let cart = Storage.get('cart') || [];
let currentDesign = {
    type: 'tshirt',
    text: 'YOUR TEXT',
    textColor: '#000000',
    fontFamily: 'Arial Black, Arial, sans-serif',
    fontSize: 40,
    posX: 50,
    posY: 40,
    shirtColor: '#ffffff',
    image: null,
    imageSettings: { size: 50, rotate: 0, posX: 50, posY: 40 }
};
let selectedSize = 'M';
let currentModalProduct = null;
let discount = 0;

// Sample products data with REAL IMAGES
let products = Storage.get('products') || [
    { 
        id: 1, 
        name: 'Classic Black Tee', 
        type: 'tshirt', 
        price: 500, 
        color: '#000000', 
        text: 'CLASSIC', 
        desc: 'Timeless black t-shirt for everyday wear',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'
    },
    { 
        id: 2, 
        name: 'Summer Vibes', 
        type: 'tshirt', 
        price: 550, 
        color: '#ffa500', 
        text: 'SUMMER', 
        desc: 'Bright orange tee perfect for beach days',
        image: 'https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?w=400'
    },
    { 
        id: 3, 
        name: 'Sport Pro Jersey', 
        type: 'jersey', 
        price: 800, 
        color: '#0000ff', 
        text: 'TEAM', 
        desc: 'Professional sports jersey material',
        image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=400'
    },
    { 
        id: 4, 
        name: 'Cozy Hoodie', 
        type: 'hoodie', 
        price: 1200, 
        color: '#808080', 
        text: 'COZY', 
        desc: 'Warm and comfortable hoodie for cold days',
        image: 'https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?w=400'
    },
    { 
        id: 5, 
        name: 'Gym Tank', 
        type: 'tank', 
        price: 400, 
        color: '#ff0000', 
        text: 'BEAST', 
        desc: 'Perfect for workouts and gym sessions',
        image: 'https://images.pexels.com/photos/9558699/pexels-photo-9558699.jpeg?w=400'
    },
    { 
        id: 6, 
        name: 'Formal Long Sleeve', 
        type: 'longsleeve', 
        price: 700, 
        color: '#ffffff', 
        text: 'STYLE', 
        desc: 'Elegant long sleeve for formal occasions',
        image: 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?w=400'
    },
    { 
        id: 7, 
        name: 'Street Style', 
        type: 'tshirt', 
        price: 600, 
        color: '#800080', 
        text: 'STREET', 
        desc: 'Urban style t-shirt for the streets',
        image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=400'
    },
    { 
        id: 8, 
        name: 'Pink Dream', 
        type: 'hoodie', 
        price: 1100, 
        color: '#ffc0cb', 
        text: 'DREAM', 
        desc: 'Soft pink hoodie for a gentle look',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
    },
];

let orders = Storage.get('orders') || [];
let notifications = Storage.get('notifications') || [];
let cancelTargetId = null;
let users = Storage.get('users') || [];
let loginHistory = Storage.get('loginHistory') || [];

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderGallery();
    updateUI();

    // Setup drag and drop for image upload
    const uploadArea = document.getElementById('upload-area');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#667eea';
            uploadArea.style.background = 'rgba(102, 126, 234, 0.05)';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = 'white';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = 'white';

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleImageFile(files[0]);
            }
        });
    }
});

// ==================== NAVIGATION ====================
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.box').forEach(box => {
        box.classList.remove('active');
    });

    // Show target section
    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update nav active state
    document.querySelectorAll('.nav-links span').forEach(span => {
        span.classList.remove('active');
    });

    const navItem = document.getElementById('nav-' + sectionId.split('-')[0]);
    if (navItem) navItem.classList.add('active');

    // Special handling for specific sections
    if (sectionId === 'gallery') renderGallery();
    if (sectionId === 'cart-section') renderCart();
    if (sectionId === 'checkout-section') renderCheckout();
    if (sectionId === 'profile-section') renderProfile();
    if (sectionId === 'admin-dashboard') renderAdminDashboard();
}

// ==================== GALLERY ====================
function renderGallery(filter = 'all') {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = filter === 'all'
        ? products
        : products.filter(p => p.type === filter);

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'design-card';
        card.onclick = () => openQuickView(product);

        // Use real image or fallback to emoji
        const imageHTML = product.image 
            ? `<img src="${product.image}" alt="${product.name}" loading="lazy">`
            : `<div style="font-size: 5rem;">👕</div>`;

        card.innerHTML = `
            <div class="design-preview" style="background: linear-gradient(135deg, ${product.color}22 0%, ${product.color}66 100%);">
                ${imageHTML}
                <span class="shirt-type-badge">${product.type}</span>
            </div>
            <div class="design-info">
                <div class="design-name">${product.name}</div>
                <div class="design-price">₱${product.price}</div>
                <p class="design-desc">${product.desc}</p>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">Add to Cart</button>
            </div>
        `;

        grid.appendChild(card);
    });

    // Show message if no products found
    if (filtered.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #a0aec0; padding: 40px;">No products found in this category.</p>';
    }
}

function filterGallery(type) {
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderGallery(type);
}

// Open product quick view modal
function openQuickView(product) {
    currentModalProduct = product;
    document.getElementById('modal-title').textContent = product.name;
    document.getElementById('modal-desc').textContent = product.desc;
    document.getElementById('modal-price').textContent = '₱' + product.price;

    const preview = document.getElementById('modal-preview');
    preview.style.background = `linear-gradient(135deg, ${product.color}22 0%, ${product.color}66 100%)`;
    
    const imageHTML = product.image 
        ? `<img src="${product.image}" alt="${product.name}" style="max-width: 100%; max-height: 100%; object-fit: contain;">`
        : `<div style="font-size: 5rem;">👕</div><div style="font-size: 2rem; font-weight: 800; color: ${product.color};">${product.text}</div>`;
    
    preview.innerHTML = imageHTML;

    // Reset size selection to M
    document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('selected'));
    const sizeBtns = document.querySelectorAll('.size-btn');
    if (sizeBtns.length > 3) {
        sizeBtns[3].classList.add('selected'); // Select 'L' by default
    }
    selectedSize = 'L';

    document.getElementById('quick-view-modal').classList.add('active');
}

// Close modal
function closeModal(e) {
    if (!e || e.target.id === 'quick-view-modal' || e.target.classList.contains('close-modal')) {
        document.getElementById('quick-view-modal').classList.remove('active');
    }
}

// Select size in modal
function selectSize(btn, size) {
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedSize = size;
}

// Add to cart from modal
function addFromModal() {
    if (currentModalProduct) {
        addToCart(currentModalProduct.id, selectedSize);
        closeModal();
    }
}

// ==================== DESIGNER ====================
function selectShirtType(type) {
    currentDesign.type = type;

    // Update UI
    document.querySelectorAll('.type-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelector(`[data-type="${type}"]`).classList.add('selected');

    // Update price
    const prices = { tshirt: 500, jersey: 800, hoodie: 700, tank: 400, longsleeve: 700 };
    document.getElementById('custom-price').textContent = prices[type];

    // Update shirt SVG based on type
    const path = document.getElementById('shirt-path');
    if (type === 'tank') {
        path.setAttribute('d', "M120,40 C120,40 140,20 150,15 C170,10 230,10 250,15 C260,20 280,40 280,40 L300,70 L280,130 L280,420 C280,420 275,440 260,445 C240,450 160,450 140,445 C125,440 120,420 120,420 L120,130 L100,70 L120,40 Z");
    } else if (type === 'longsleeve') {
        path.setAttribute('d', "M100,40 C100,40 130,20 150,15 C170,10 230,10 250,15 C270,20 300,40 300,40 L350,80 L340,150 L320,140 L310,130 L310,420 C310,420 305,440 285,445 C265,450 135,450 115,445 C95,440 90,420 90,420 L90,130 L80,140 L60,150 L50,80 L100,40 Z");
    } else {
        // Default t-shirt/jersey/hoodie shape
        path.setAttribute('d', "M100,40 C100,40 130,20 150,15 C170,10 230,10 250,15 C270,20 300,40 300,40 L340,70 C340,70 360,85 370,90 C380,95 385,100 380,110 C375,120 365,130 355,140 C345,150 330,145 320,140 C310,135 305,130 305,130 L305,420 C305,420 300,440 280,445 C260,450 140,450 120,445 C100,440 95,420 95,420 L95,130 C95,130 90,135 80,140 C70,145 55,150 45,140 C35,130 25,120 20,110 C15,100 20,95 30,90 C40,85 60,70 60,70 L100,40 Z");
    }
}

function switchDesignTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.design-panel').forEach(panel => panel.classList.remove('active'));

    document.getElementById('tab-' + tab).classList.add('active');
    document.getElementById(tab + '-panel').classList.add('active');
}

function updateTextDesign() {
    const text = document.getElementById('custom-text').value || 'YOUR TEXT';
    const color = document.getElementById('text-color').value;
    const font = document.getElementById('font-family').value;
    const size = document.getElementById('font-size').value;
    const posX = document.getElementById('pos-x').value;
    const posY = document.getElementById('pos-y').value;

    currentDesign.text = text;
    currentDesign.textColor = color;
    currentDesign.fontFamily = font;
    currentDesign.fontSize = parseInt(size);
    currentDesign.posX = parseInt(posX);
    currentDesign.posY = parseInt(posY);

    const display = document.getElementById('shirt-text-display');
    display.textContent = text;
    display.style.color = color;
    display.style.fontFamily = font;
    display.style.fontSize = size + 'px';
    display.style.left = posX + '%';
    display.style.top = posY + '%';

    document.getElementById('font-size-value').textContent = size + 'px';

    // Show text, hide image
    display.style.display = 'flex';
    document.getElementById('uploaded-design').style.display = 'none';
}

function toggleTextStyle(style) {
    const display = document.getElementById('shirt-text-display');
    const btn = document.getElementById('btn-' + style);

    btn.classList.toggle('active');

    if (style === 'bold') {
        display.style.fontWeight = btn.classList.contains('active') ? '900' : '700';
    } else if (style === 'italic') {
        display.style.fontStyle = btn.classList.contains('active') ? 'italic' : 'normal';
    } else if (style === 'uppercase') {
        display.style.textTransform = btn.classList.contains('active') ? 'uppercase' : 'none';
    }
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) handleImageFile(file);
}

function handleImageFile(file) {
    if (file.size > 5 * 1024 * 1024) {
        showToast('File too large! Max 5MB.', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        currentDesign.image = e.target.result;
        const img = document.getElementById('uploaded-design');
        img.src = e.target.result;
        img.style.display = 'block';
        document.getElementById('shirt-text-display').style.display = 'none';
        document.getElementById('image-controls').style.display = 'block';
        updateImageDesign();
        showToast('Image uploaded successfully!');
    };
    reader.readAsDataURL(file);
}

function updateImageDesign() {
    if (!currentDesign.image) return;

    const size = document.getElementById('img-size').value;
    const rotate = document.getElementById('img-rotate').value;
    const posX = document.getElementById('img-pos-x').value;
    const posY = document.getElementById('img-pos-y').value;

    currentDesign.imageSettings = {
        size: parseInt(size),
        rotate: parseInt(rotate),
        posX: parseInt(posX),
        posY: parseInt(posY)
    };

    const img = document.getElementById('uploaded-design');
    img.style.width = size + '%';
    img.style.transform = `rotate(${rotate}deg)`;
    img.style.left = posX + '%';
    img.style.top = posY + '%';
}

function removeImage() {
    currentDesign.image = null;
    document.getElementById('uploaded-design').style.display = 'none';
    document.getElementById('shirt-text-display').style.display = 'flex';
    document.getElementById('image-controls').style.display = 'none';
    document.getElementById('image-upload').value = '';
    showToast('Image removed');
}

function setShirtColor(color) {
    currentDesign.shirtColor = color;
    const path = document.getElementById('shirt-path');
    
    // Update the gradient fill
    const gradient = document.getElementById('shirtGradient');
    if (gradient) {
        const stops = gradient.querySelectorAll('stop');
        stops[0].setAttribute('style', `stop-color:${color};stop-opacity:1`);
        // Create a slightly darker shade for the gradient
        const darker = adjustColor(color, -10);
        stops[1].setAttribute('style', `stop-color:${darker};stop-opacity:1`);
    }
    
    document.getElementById('shirt-color').value = color;
}

// Helper function to adjust color brightness
function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function downloadDesign() {
    const container = document.getElementById('shirt-container');

    if (typeof html2canvas === 'undefined') {
        showToast('Download feature loading...', 'error');
        return;
    }

    html2canvas(container, {
        backgroundColor: null,
        scale: 2
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `shirt-design-${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();
        showToast('Design saved!');
    }).catch(err => {
        console.error('Error:', err);
        showToast('Failed to save design', 'error');
    });
}

function share(platform) {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('Check out my custom shirt design from SHIRT-IT!');

    if (platform === 'fb') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    } else if (platform === 'tw') {
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    }
}

function addCustomToCart() {
    const customProduct = {
        id: 'custom-' + Date.now(),
        name: `Custom ${currentDesign.type.charAt(0).toUpperCase() + currentDesign.type.slice(1)}`,
        type: currentDesign.type,
        price: parseInt(document.getElementById('custom-price').textContent),
        isCustom: true,
        design: { ...currentDesign }
    };

    products.push(customProduct);
    Storage.set('products', products);
    addToCart(customProduct.id);
    showToast('Custom design added to cart!');
}

// ==================== CART ====================
function addToCart(productId, size = 'M') {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId && item.size === size);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: productId,
            size: size,
            quantity: 1,
            price: product.price,
            name: product.name,
            type: product.type
        });
    }

    Storage.set('cart', cart);
    updateCartCount();
    showToast('Added to cart!');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    Storage.set('cart', cart);
    renderCart();
    updateCartCount();
    showToast('Removed from cart');
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

function renderCart() {
    const emptyDiv = document.getElementById('cart-empty');
    const contentDiv = document.getElementById('cart-content');
    const list = document.getElementById('cart-list');

    if (cart.length === 0) {
        emptyDiv.style.display = 'block';
        contentDiv.style.display = 'none';
        return;
    }

    emptyDiv.style.display = 'none';
    contentDiv.style.display = 'block';

    list.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.name}</strong></td>
            <td>Size: ${item.size} | Qty: ${item.quantity}</td>
            <td>₱${itemTotal}</td>
            <td><button onclick="removeFromCart(${index})">Remove</button></td>
        `;
        list.appendChild(row);
    });

    const finalTotal = Math.max(0, total - discount);
    document.getElementById('total-price').textContent = finalTotal;
}

function applyPromo() {
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (code === 'PROMO10') {
        discount = Math.round(subtotal * 0.1);
        showToast('10% discount applied!');
    } else if (code === 'SAVE20') {
        discount = Math.round(subtotal * 0.2);
        showToast('20% discount applied!');
    } else {
        discount = 0;
        showToast('Invalid promo code', 'error');
    }

    renderCart();
}

function goToCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    if (!currentUser) {
        showToast('Please login first', 'error');
        showSection('login-section');
        return;
    }
    showSection('checkout-section');
}

// ==================== CHECKOUT ====================
function renderCheckout() {
    const container = document.getElementById('checkout-items');
    const addressDiv = document.getElementById('checkout-address');

    // Render items
    container.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const div = document.createElement('div');
        div.className = 'order-item';
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                <small>Size: ${item.size} × ${item.quantity}</small>
            </div>
            <strong>₱${itemTotal}</strong>
        `;
        container.appendChild(div);
    });

    // Update totals
    const total = Math.max(0, subtotal - discount);
    document.getElementById('checkout-subtotal').textContent = subtotal;
    document.getElementById('checkout-discount').textContent = discount;
    document.getElementById('checkout-total-price').textContent = total;

    // Render address
    if (currentUser) {
        addressDiv.innerHTML = `
            <strong>${currentUser.firstname} ${currentUser.lastname}</strong><br>
            ${currentUser.street}<br>
            ${currentUser.city}, ${currentUser.province} ${currentUser.zip}<br>
            ${currentUser.country}<br>
            <small>📞 ${currentUser.phone}</small>
        `;
    }
}

function selectPayment(radio) {
    const details = document.getElementById('payment-details');
    details.style.display = radio.value === 'card' ? 'block' : 'none';
}

function placeOrder() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    const total = parseInt(document.getElementById('checkout-total-price').textContent);

    const order = {
        id: 'ORD-' + Date.now(),
        userId: currentUser.email,
        userName: `${currentUser.firstname} ${currentUser.lastname}`,
        items: [...cart],
        total: total,
        status: 'processing',
        date: new Date().toLocaleString(),
        payment: paymentMethod,
        address: {
            street: currentUser.street,
            city: currentUser.city,
            province: currentUser.province,
            zip: currentUser.zip,
            country: currentUser.country
        }
    };

    orders.push(order);
    Storage.set('orders', orders);

    // Clear cart
    cart = [];
    Storage.set('cart', cart);
    discount = 0;
    updateCartCount();

    showToast('Order placed successfully! 🎉');
    setTimeout(() => {
        showSection('profile-section');
    }, 1500);
}

// ==================== NOTIFICATIONS ====================
function pushNotification(title, body, userId) {
    notifications.unshift({
        id: 'N-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        title, body, userId: userId || null,
        createdAt: Date.now(),
        read: false
    });
    notifications = notifications.slice(0, 50);
    Storage.set('notifications', notifications);
    renderNotifications();
}

function userNotifications() {
    if (!currentUser) return [];
    return notifications.filter(n => !n.userId || n.userId === currentUser.email);
}

function renderNotifications() {
    const bell = document.getElementById('nav-notif');
    const countEl = document.getElementById('notif-count');
    const list = document.getElementById('notif-list');
    if (!bell) return;
    if (!currentUser) { bell.style.display = 'none'; return; }
    bell.style.display = 'inline-block';

    const items = userNotifications();
    const unread = items.filter(n => !n.read).length;
    countEl.textContent = unread;
    countEl.style.display = unread > 0 ? 'inline-block' : 'none';

    if (!list) return;
    if (items.length === 0) {
        list.innerHTML = '<p style="padding:20px; text-align:center; color:#a0aec0; font-size:.85rem;">You\'re all caught up.</p>';
    } else {
        list.innerHTML = items.map(n => `
            <div class="notif-item ${n.read ? '' : 'unread'}">
                <div style="display:flex; justify-content:space-between; gap:8px;">
                    <strong style="font-size:.85rem;">${n.title}</strong>
                    <span style="font-size:.7rem; color:#a0aec0;">${timeAgo(n.createdAt)}</span>
                </div>
                <p style="font-size:.8rem; color:#4a5568; margin-top:4px;">${n.body}</p>
            </div>
        `).join('');
    }
}

function timeAgo(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return s + 's ago';
    if (s < 3600) return Math.floor(s/60) + 'm ago';
    if (s < 86400) return Math.floor(s/3600) + 'h ago';
    return Math.floor(s/86400) + 'd ago';
}

function toggleNotifPanel(e) {
    if (e) e.stopPropagation();
    const panel = document.getElementById('notif-panel');
    const open = panel.style.display === 'block';
    panel.style.display = open ? 'none' : 'block';
    if (!open) {
        // mark all read shortly after opening
        setTimeout(() => {
            notifications = notifications.map(n =>
                (!n.userId || (currentUser && n.userId === currentUser.email)) ? { ...n, read: true } : n
            );
            Storage.set('notifications', notifications);
            renderNotifications();
        }, 800);
    }
}

document.addEventListener('click', (e) => {
    const panel = document.getElementById('notif-panel');
    const bell = document.getElementById('nav-notif');
    if (panel && panel.style.display === 'block' && !panel.contains(e.target) && bell && !bell.contains(e.target)) {
        panel.style.display = 'none';
    }
});

// ==================== CANCEL ORDER ====================
function openCancelModal(orderId) {
    cancelTargetId = orderId;
    document.getElementById('cancel-order-id').textContent = orderId;
    document.getElementById('cancel-details').value = '';
    const radios = document.querySelectorAll('input[name="cancel-reason"]');
    if (radios[0]) radios[0].checked = true;
    document.getElementById('cancel-order-modal').classList.add('active');
}

function closeCancelModal() {
    cancelTargetId = null;
    document.getElementById('cancel-order-modal').classList.remove('active');
}

function confirmCancelOrder() {
    if (!cancelTargetId) return;
    const order = orders.find(o => o.id === cancelTargetId);
    if (!order) return closeCancelModal();
    if (order.status === 'delivered' || order.status === 'cancelled') {
        showToast('This order can no longer be cancelled');
        return closeCancelModal();
    }
    const reasonRadio = document.querySelector('input[name="cancel-reason"]:checked');
    const baseReason = reasonRadio ? reasonRadio.value : 'Other';
    const details = document.getElementById('cancel-details').value.trim();
    const finalReason = baseReason === 'Other'
        ? (details || 'Other')
        : baseReason + (details ? ' — ' + details : '');

    order.status = 'cancelled';
    order.cancelReason = finalReason;
    Storage.set('orders', orders);

    pushNotification('❌ Order cancelled', `Order ${order.id} cancelled. Reason: ${finalReason}`, order.userId);
    showToast('Order cancelled');
    closeCancelModal();
    renderProfile();
}

// ==================== AUTH ====================
function signup() {
    const firstname = document.getElementById('signup-firstname').value.trim();
    const lastname = document.getElementById('signup-lastname').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const pass = document.getElementById('signup-pass').value;
    const confirm = document.getElementById('signup-confirm').value;
    const street = document.getElementById('signup-street').value.trim();
    const city = document.getElementById('signup-city').value.trim();
    const province = document.getElementById('signup-province').value.trim();
    const zip = document.getElementById('signup-zip').value.trim();
    const country = document.getElementById('signup-country').value;
    const terms = document.getElementById('signup-terms').checked;

    if (!firstname || !lastname || !email || !phone || !pass || !street || !city || !province || !zip || !country) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    if (pass.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }

    if (pass !== confirm) {
        showToast('Passwords do not match', 'error');
        return;
    }

    if (!terms) {
        showToast('Please agree to the terms', 'error');
        return;
    }

    if (users.find(u => u.email === email)) {
        showToast('Email already registered', 'error');
        return;
    }

    const user = {
        firstname, lastname, email, phone,
        street, city, province, zip, country,
        createdAt: new Date().toISOString()
    };

    users.push(user);
    Storage.set('users', users);

    // Auto login
    currentUser = user;
    Storage.set('currentUser', currentUser);

    logLogin(email, 'customer');

    showToast('Account created successfully!');
    updateUI();
    showSection('profile-section');
}

function login() {
    const email = document.getElementById('login-email').value.trim();

    if (!email) {
        showToast('Please enter your email', 'error');
        return;
    }

    const user = users.find(u => u.email === email);
    if (!user) {
        showToast('User not found', 'error');
        return;
    }

    currentUser = user;
    Storage.set('currentUser', currentUser);

    logLogin(email, 'customer');

    showToast('Welcome back, ' + user.firstname + '!');
    updateUI();
    showSection('profile-section');
}

function logout() {
    currentUser = null;
    Storage.remove('currentUser');
    showToast('Logged out successfully');
    updateUI();
    showSection('hero');
}

function updateUI() {
    const authSpan = document.getElementById('nav-auth');
    const userSpan = document.getElementById('nav-user');
    const adminSpan = document.getElementById('nav-admin');

    if (currentUser) {
        authSpan.style.display = 'none';
        userSpan.style.display = 'inline';
        userSpan.textContent = `👤 ${currentUser.firstname}`;
    } else {
        authSpan.style.display = 'inline';
        userSpan.style.display = 'none';
    }

    if (isAdmin) {
        adminSpan.style.display = 'inline';
    } else {
        adminSpan.style.display = 'none';

    renderNotifications();
}
    if (!currentUser) return;

    document.getElementById('profile-name').textContent = `${currentUser.firstname} ${currentUser.lastname}`;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-phone').textContent = currentUser.phone;
    document.getElementById('profile-address').innerHTML = `
        ${currentUser.street}<br>
        ${currentUser.city}, ${currentUser.province} ${currentUser.zip}<br>
        ${currentUser.country}
    `;

    // Render order history
    const orderList = document.getElementById('order-list');
    const userOrders = orders.filter(o => o.userId === currentUser.email);

    if (userOrders.length === 0) {
        orderList.innerHTML = '<p style="color: #a0aec0; text-align: center; padding: 40px;">No orders yet. Start shopping! 🛍️</p>';
    } else {
        orderList.innerHTML = '';
        userOrders.reverse().forEach(order => {
            const div = document.createElement('div');
            div.className = 'order-item';
            const canCancel = order.status !== 'delivered' && order.status !== 'cancelled';
            const cancelInfo = order.status === 'cancelled' && order.cancelReason
                ? `<div style="font-size:.75rem; color:#f5576c; margin-top:4px;">Reason: ${order.cancelReason}</div>` : '';
            div.innerHTML = `
                <div style="flex:1;">
                    <strong>${order.id}</strong><br>
                    <small>${order.date}</small>
                    ${cancelInfo}
                </div>
                <div style="text-align: right;">
                    <strong style="color: #667eea;">₱${order.total}</strong><br>
                    <span class="status-badge status-${order.status}">${order.status}</span>
                    ${canCancel ? `<br><button class="btn-cancel-order" onclick="openCancelModal('${order.id}')">Cancel order</button>` : ''}
                </div>
            `;
            orderList.appendChild(div);
        });
    }
    renderNotifications();
}

// ==================== ADMIN ====================
function showAdminLogin() {
    document.getElementById('admin-login-modal').classList.add('active');
}

function closeAdminLogin() {
    document.getElementById('admin-login-modal').classList.remove('active');
}

function adminLogin() {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value;

    if (username === 'admin' && password === 'CARROT') {
        isAdmin = true;
        Storage.set('isAdmin', true);
        logLogin(username, 'admin');
        closeAdminLogin();
        updateUI();
        showSection('admin-dashboard');
        showToast('Welcome, Admin!');
    } else {
        showToast('Invalid credentials', 'error');
    }
}

function adminLogout() {
    isAdmin = false;
    Storage.remove('isAdmin');
    updateUI();
    showSection('hero');
    showToast('Admin logged out');
}

function renderAdminDashboard() {
    if (!isAdmin) return;

    // Stats
    document.getElementById('admin-total-users').textContent = users.length;
    document.getElementById('admin-total-orders').textContent = orders.length;

    const revenue = orders.reduce((sum, o) => sum + o.total, 0);
    document.getElementById('admin-total-revenue').textContent = '₱' + revenue.toLocaleString();
    document.getElementById('admin-active-carts').textContent = cart.length;

    // Products
    const productsList = document.getElementById('admin-products-list');
    productsList.innerHTML = '';
    products.forEach(p => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.type}</td>
            <td>₱${p.price}</td>
            <td>
                <button class="admin-btn admin-btn-view" onclick="viewProduct(${typeof p.id === 'string' ? `'${p.id}'` : p.id})">View</button>
                <button class="admin-btn admin-btn-delete" onclick="deleteProduct(${typeof p.id === 'string' ? `'${p.id}'` : p.id})">Delete</button>
            </td>
        `;
        productsList.appendChild(row);
    });

    // Orders
    const ordersList = document.getElementById('admin-orders-list');
    ordersList.innerHTML = '';
    orders.slice().reverse().forEach(o => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${o.id}</td>
            <td>${o.userName}</td>
            <td>${o.items.length} items</td>
            <td>₱${o.total}</td>
            <td><span class="status-badge status-${o.status}">${o.status}</span></td>
            <td>${o.date}</td>
            <td>
                <button class="admin-btn admin-btn-edit" onclick="updateOrderStatus('${o.id}')">Update</button>
            </td>
        `;
        ordersList.appendChild(row);
    });

    // Customers
    const customersList = document.getElementById('admin-customers-list');
    customersList.innerHTML = '';
    users.forEach((u, idx) => {
        const userOrders = orders.filter(o => o.userId === u.email);
        const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${idx + 1}</td>
            <td>${u.firstname} ${u.lastname}</td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td>${userOrders.length}</td>
            <td>₱${totalSpent}</td>
            <td>
                <button class="admin-btn admin-btn-view" onclick="viewCustomer('${u.email}')">View</button>
            </td>
        `;
        customersList.appendChild(row);
    });

    // Login History
    const loginsList = document.getElementById('admin-logins-list');
    loginsList.innerHTML = '';
    loginHistory.slice().reverse().slice(0, 50).forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.time}</td>
            <td>${log.user}</td>
            <td>${log.email}</td>
            <td><span class="status-badge status-${log.type === 'admin' ? 'cancelled' : 'delivered'}">${log.type}</span></td>
        `;
        loginsList.appendChild(row);
    });

    // Active Carts
    const cartsList = document.getElementById('admin-carts-list');
    if (cart.length === 0) {
        cartsList.innerHTML = '<p style="color: #a0aec0; text-align: center; padding: 20px;">No active carts</p>';
    } else {
        cartsList.innerHTML = '';
        cart.forEach((item, idx) => {
            const div = document.createElement('div');
            div.className = 'cart-item-admin';
            div.innerHTML = `
                <div>
                    <strong>${item.name}</strong><br>
                    <small>Size: ${item.size} | Qty: ${item.quantity}</small>
                </div>
                <strong style="color: #667eea;">₱${item.price * item.quantity}</strong>
            `;
            cartsList.appendChild(div);
        });
    }
}

function showAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById('admin-' + tab).classList.add('active');
}

function showAddProductForm() {
    document.getElementById('add-product-form').style.display = 'block';
}

function hideAddProductForm() {
    document.getElementById('add-product-form').style.display = 'none';
}

function addNewProduct() {
    const name = document.getElementById('new-product-name').value;
    const price = parseInt(document.getElementById('new-product-price').value);
    const type = document.getElementById('new-product-type').value;
    const color = document.getElementById('new-product-color').value;
    const text = document.getElementById('new-product-text').value || 'NEW';
    const desc = document.getElementById('new-product-desc').value || 'New product';
    const image = document.getElementById('new-product-image').value || '';

    if (!name || !price) {
        showToast('Please fill in name and price', 'error');
        return;
    }

    const newProduct = {
        id: products.length > 0 ? Math.max(...products.map(p => typeof p.id === 'number' ? p.id : 0)) + 1 : 1,
        name, price, type, color, text, desc, image
    };

    products.push(newProduct);
    Storage.set('products', products);

    hideAddProductForm();
    renderAdminDashboard();
    showToast('Product added!');
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        products = products.filter(p => p.id !== id);
        Storage.set('products', products);
        renderAdminDashboard();
        showToast('Product deleted');
    }
}

function viewProduct(id) {
    const p = products.find(x => x.id === id);
    if (p) alert(`Product: ${p.name}\nType: ${p.type}\nPrice: ₱${p.price}\nDesc: ${p.desc}`);
}

function updateOrderStatus(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const statuses = ['processing', 'shipped', 'delivered', 'cancelled'];
    const currentIdx = statuses.indexOf(order.status);
    const nextStatus = statuses[(currentIdx + 1) % statuses.length];

    order.status = nextStatus;
    if (nextStatus === 'delivered') order.deliveredAt = Date.now();
    Storage.set('orders', orders);

    // In-app notification to the customer when delivered
    if (nextStatus === 'delivered') {
        const itemName = (order.items && order.items[0] && (order.items[0].name || order.items[0].text)) || 'your item';
        pushNotification('📦 Delivered', `Your order ${order.id} (${itemName}) has been delivered. Enjoy!`, order.userId);
    }
    renderAdminDashboard();
    showToast(`Order ${orderId} updated to ${nextStatus}`);
}

function viewCustomer(email) {
    const u = users.find(x => x.email === email);
    if (u) {
        alert(`Customer: ${u.firstname} ${u.lastname}\nEmail: ${u.email}\nPhone: ${u.phone}\nAddress: ${u.street}, ${u.city}`);
    }
}

function logLogin(email, type) {
    loginHistory.push({
        time: new Date().toLocaleString(),
        user: type === 'admin' ? 'Admin' : email.split('@')[0],
        email: email,
        type: type
    });
    Storage.set('loginHistory', loginHistory);
}

// ==================== UTILITIES ====================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = document.getElementById('toast-icon');
    const msg = document.getElementById('toast-message');

    msg.textContent = message;
    icon.textContent = type === 'success' ? '✓' : '✗';
    toast.style.background = type === 'success'
        ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
        : 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)';

    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

