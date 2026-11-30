// =============================================
//   BOCADOS DORADOS - Carrito de Compras
// =============================================

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('bocados_cart') || '[]');
  } catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem('bocados_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cart-count').forEach(el => {
    el.textContent = total;
    el.style.display = total === 0 ? 'none' : 'inline';
  });
}

function changeQty(btn, delta) {
  const controls = btn.closest('.quantity-controls');
  const input = controls.querySelector('.qty-input');
  let val = parseInt(input.value) + delta;
  if (val < 1) val = 1;
  if (val > 99) val = 99;
  input.value = val;
}

function addToCart(name, price, btn) {
  const controls = btn.closest('.product-bottom').querySelector('.qty-input');
  const qty = parseInt(controls ? controls.value : 1);
  let cart = getCart();
  const idx = cart.findIndex(i => i.name === name);
  if (idx >= 0) {
    cart[idx].qty += qty;
  } else {
    cart.push({ name, price, qty });
  }
  saveCart(cart);
  btn.classList.add('added');
  btn.textContent = '✅ Agregado';
  setTimeout(() => {
    btn.classList.remove('added');
    btn.textContent = '🛒 Agregar';
  }, 1500);
  showToast(`✅ ${qty}x ${name} agregado al carrito`);
}

function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- Renderizar carrito en carrito.html ----
function renderCart() {
  const cart = getCart();
  const itemsEl = document.getElementById('cart-items');
  const emptyEl = document.getElementById('cart-empty');
  const summaryEl = document.getElementById('cart-summary-block');
  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    if (summaryEl) summaryEl.style.opacity = '0.5';
    updateSummary(cart);
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (summaryEl) summaryEl.style.opacity = '1';

  itemsEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-row" id="row-${idx}">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">Bs. ${item.price} c/u</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="cartChangeQty(${idx}, -1)">−</button>
        <input type="number" class="qty-input" value="${item.qty}" min="1" max="99"
          onchange="cartSetQty(${idx}, this.value)" />
        <button class="qty-btn" onclick="cartChangeQty(${idx}, 1)">+</button>
      </div>
      <div class="cart-item-total">Bs. ${(item.price * item.qty).toFixed(2)}</div>
      <button class="btn-remove" onclick="removeItem(${idx})">✕</button>
    </div>
  `).join('');

  updateSummary(cart);
}

function updateSummary(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = 5;
  const total = cart.length > 0 ? subtotal + delivery : 0;

  const elSub = document.getElementById('summary-subtotal');
  const elDel = document.getElementById('summary-delivery');
  const elTotal = document.getElementById('summary-total');
  const elCount = document.getElementById('summary-count');

  if (elSub) elSub.textContent = `Bs. ${subtotal.toFixed(2)}`;
  if (elDel) elDel.textContent = cart.length > 0 ? `Bs. ${delivery.toFixed(2)}` : 'Bs. 0.00';
  if (elTotal) elTotal.textContent = `Bs. ${total.toFixed(2)}`;
  if (elCount) elCount.textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function cartChangeQty(idx, delta) {
  let cart = getCart();
  cart[idx].qty = Math.max(1, Math.min(99, cart[idx].qty + delta));
  saveCart(cart);
  renderCart();
}

function cartSetQty(idx, val) {
  let cart = getCart();
  cart[idx].qty = Math.max(1, Math.min(99, parseInt(val) || 1));
  saveCart(cart);
  renderCart();
}

function removeItem(idx) {
  let cart = getCart();
  cart.splice(idx, 1);
  saveCart(cart);
  renderCart();
}

function vaciarCarrito() {
  if (confirm('¿Vaciar el carrito? Esta acción no se puede deshacer.')) {
    saveCart([]);
    renderCart();
  }
}

function irAPagar() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('⚠️ Tu carrito está vacío');
    return;
  }
  const address = document.getElementById('delivery-address');
  const name = document.getElementById('customer-name');
  if (name && !name.value.trim()) {
    name.focus();
    showToast('⚠️ Ingresa tu nombre para continuar');
    return;
  }
  // Guardar datos del pedido para la página de pago
  const orderData = {
    cart,
    name: name ? name.value.trim() : '',
    address: address ? address.value.trim() : '',
    timestamp: new Date().toISOString()
  };
  localStorage.setItem('bocados_order', JSON.stringify(orderData));
  window.open('pago.html', '_blank', 'width=680,height=820,scrollbars=yes,resizable=yes');
}

// ---- Hamburger menu ----
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderCart();

  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
