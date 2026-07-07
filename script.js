/* ===== Cart (frontend only) ===== */
(function () {
  'use strict';

  const cartToggle = document.getElementById('cartToggle');
  const cartCountEl = document.getElementById('cartCount');

  // Create drawer
  const drawer = document.createElement('aside');
  drawer.className = 'cart-drawer';
  drawer.innerHTML = `
    <div class="drawer-header">
      <h3>Your Cart</h3>
      <button id="closeCart" aria-label="Close cart">✕</button>
    </div>
    <div class="cart-items" id="cartItems"></div>
    <div class="drawer-footer">
      <div class="cart-total"><span>Total</span><span id="cartTotal">₹0</span></div>
      <button id="checkoutBtn" class="checkout-btn">Proceed to Checkout</button>
      <button id="clearCartBtn" class="clear-cart">Clear Cart</button>
    </div>
  `;
  document.body.appendChild(drawer);

  const cartItemsContainer = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const closeCartBtn = document.getElementById('closeCart');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const clearCartBtn = document.getElementById('clearCartBtn');

  let cart = JSON.parse(localStorage.getItem('sc_cart') || '[]');

  function saveCart() {
    localStorage.setItem('sc_cart', JSON.stringify(cart));
  }

  function getTotal() {
    return cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  function getCount() {
    return cart.reduce((s, i) => s + i.qty, 0);
  }

  function renderCount() {
    if (!cartCountEl) return;
    const count = getCount();
    cartCountEl.textContent = count;
    cartCountEl.style.display = count > 0 ? 'inline-block' : 'none';
  }

  function renderDrawer() {
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<p class="muted" style="padding:12px">Your cart is empty.</p>';
    } else {
      cart.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <img src="${item.img}" alt="${item.name}">
          <div class="meta">
            <h4>${item.name}</h4>
            <p>₹ ${item.price} each</p>
            <div class="qty-controls">
              <button class="qty-decrease" data-idx="${idx}">−</button>
              <span class="qty">${item.qty}</span>
              <button class="qty-increase" data-idx="${idx}">+</button>
              <button class="remove-item" data-idx="${idx}" style="margin-left:8px">Remove</button>
            </div>
          </div>`;
        cartItemsContainer.appendChild(row);
      });
    }
    cartTotalEl.textContent = '₹' + getTotal();
  }

  function openDrawer() {
    drawer.classList.add('open');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
  }

  function addToCart(product) {
    const existing = cart.find(i => i.name === product.name);
    existing ? existing.qty++ : cart.push({ ...product, qty: 1 });
    saveCart(); renderCount(); renderDrawer(); openDrawer();
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    addToCart({
      name: btn.dataset.name,
      price: Number(btn.dataset.price),
      img: btn.dataset.img || ''
    });
  });

  drawer.addEventListener('click', e => {
    const idx = e.target.dataset.idx;
    if (e.target.classList.contains('qty-decrease') && cart[idx]) {
      cart[idx].qty = Math.max(1, cart[idx].qty - 1);
    }
    if (e.target.classList.contains('qty-increase') && cart[idx]) {
      cart[idx].qty++;
    }
    if (e.target.classList.contains('remove-item')) {
      cart.splice(idx, 1);
    }
    saveCart(); renderCount(); renderDrawer();
  });

  if (cartToggle) cartToggle.addEventListener('click', openDrawer);
  closeCartBtn.addEventListener('click', closeDrawer);

  clearCartBtn.addEventListener('click', () => {
    if (confirm('Clear cart?')) {
      cart = []; saveCart(); renderCount(); renderDrawer();
    }
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return alert('Cart is empty');
    window.location.href = 'checkout.html';
  });

  renderCount();
  renderDrawer();
})();

/* ===== Delivery / Pickup (checkout page only) ===== */
(function () {
  const orderTypeRadios = document.querySelectorAll('input[name="orderType"]');
  const deliveryForm = document.getElementById('deliveryForm');
  const city = document.getElementById('city');
  const pincode = document.getElementById('pincode');

  if (!orderTypeRadios.length || !deliveryForm) return;

  function saveOrderType() {
    const selected = document.querySelector('input[name="orderType"]:checked')?.value;
    if (!selected) return;

    localStorage.setItem('orderType', selected);
    deliveryForm.style.display = selected === 'pickup' ? 'none' : 'block';
  }

  function saveAddress() {
    if (!city || !pincode) return;
    localStorage.setItem('deliveryAddress',
      JSON.stringify({ city: city.value, pincode: pincode.value })
    );
  }

  orderTypeRadios.forEach(r => r.addEventListener('change', saveOrderType));
  city && city.addEventListener('input', saveAddress);
  pincode && pincode.addEventListener('input', saveAddress);

  window.addEventListener('load', () => {
    const saved = localStorage.getItem('orderType') || 'delivery';
    const radio = document.querySelector(`input[value="${saved}"]`);
    if (radio) radio.checked = true;
    saveOrderType();
  });
})();

/* ===== Bread Subscription (subscription page only) ===== */
(function () {
  const subType = document.getElementById('subType');
  if (!subType) return;

  document.getElementById('subType').addEventListener('change', function () {
    document.getElementById('subAddress').style.display =
      this.value === 'pickup' ? 'none' : 'block';
  });

  window.subscribeBread = function () {
    const duration = document.getElementById('subDuration').value;
    const type = document.getElementById('subType').value;
    const city = document.getElementById('subCity').value;
    const pincode = document.getElementById('subPincode').value;

    if (type === 'delivery' && (!city || !pincode)) {
      alert('Please enter delivery address');
      return;
    }

    const priceMap = { 1: 350, 3: 999, 6: 1899 };
    localStorage.setItem('breadSubscription', JSON.stringify({
      duration, type, price: priceMap[duration], address: { city, pincode }
    }));

    document.getElementById('subMsg').textContent =
      '✅ Subscription activated successfully!';
  };
})();

// ===== Subscription to Cart =====
const subBtn = document.getElementById('addSubscriptionToCart');

if (subBtn) {
  subBtn.addEventListener('click', function () {
    const duration = document.getElementById('subDuration').value;

    const priceMap = {
      1: 350,
      3: 999,
      6: 1899
    };

    const subscriptionItem = {
      name: `Bread Subscription (${duration} Month${duration > 1 ? 's' : ''})`,
      price: priceMap[duration],
      qty: 1,
      img: 'images/bread.jpg'
    };

    // get existing cart
    let cart = JSON.parse(localStorage.getItem('sc_cart') || '[]');

    cart.push(subscriptionItem);
    localStorage.setItem('sc_cart', JSON.stringify(cart));

    alert('Subscription added to cart!');
  });
}

