/**
 * Souss Bio-Pack — Commercial Website Logic
 * Cart (B2B samples) + Waste Valorization Calculator
 */

(function () {
  'use strict';

  // ===== Cart State =====
  let cart = [];

  // ===== DOM =====
  const cartBtn      = document.getElementById('cartBtn');
  const cartCount    = document.getElementById('cartCount');
  const cartDrawer   = document.getElementById('cartDrawer');
  const cartOverlay  = document.getElementById('cartOverlay');
  const closeCart    = document.getElementById('closeCart');
  const cartItems    = document.getElementById('cartItems');
  const cartEmpty    = document.getElementById('cartEmpty');
  const cartFooter   = document.getElementById('cartFooter');
  const cartTotal    = document.getElementById('cartTotal');
  const submitCart   = document.getElementById('submitCart');
  const calcBtn      = document.getElementById('calcBtn');
  const closeBanner  = document.getElementById('closeBanner');
  const alertBanner  = document.getElementById('alertBanner');
  const menuBtn      = document.getElementById('menuBtn');
  const mobileNav    = document.getElementById('mobileNav');
  const toast        = document.getElementById('toast');
  const toastMsg     = document.getElementById('toastMsg');

  // ===== Init Lucide Icons =====
  lucide.createIcons();

  // ===== Toast =====
  let toastTimer;
  function showToast(message) {
    toastMsg.textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 3500);
  }

  // ===== Cart Logic =====
  function addToCart(name, price, img) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
      existingItem.qty += 1000;
    } else {
      cart.push({ name, price: parseFloat(price), img, qty: 1000 });
    }
    loadCart();
    showToast(`تمت إضافة 1,000 قطعة عينة من "${name}" لسلتك.`);
    openCart();
  }

  function updateQty(index, direction) {
    cart[index].qty += direction * 500;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    loadCart();
  }

  function removeFromCart(index) {
    const name = cart[index].name;
    cart.splice(index, 1);
    loadCart();
    showToast(`تم حذف "${name}" من السلة.`);
  }

  function loadCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    // Update badge
    if (totalItems > 0) {
      cartCount.textContent = cart.length;
      cartCount.classList.remove('hidden');
    } else {
      cartCount.classList.add('hidden');
    }

    // Render items
    const existingItems = cartItems.querySelectorAll('.cart-item');
    existingItems.forEach(el => el.remove());

    if (cart.length === 0) {
      cartEmpty.classList.remove('hidden');
      cartFooter.classList.add('hidden');
      return;
    }

    cartEmpty.classList.add('hidden');
    cartFooter.classList.remove('hidden');
    cartTotal.textContent = totalPrice.toLocaleString('ar-MA') + ' درهم';

    cart.forEach((item, index) => {
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <img src="${item.img}" alt="${item.name}" class="cart-item-img"
          onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100&q=60'">
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-olive-900 truncate">${item.name}</p>
          <p class="text-xs text-olive-500 mt-0.5">${item.price} درهم/قطعة</p>
          <div class="flex items-center gap-2 mt-2">
            <button class="qty-btn" data-index="${index}" data-dir="-1" aria-label="تقليل">−</button>
            <span class="text-sm font-bold text-olive-800 font-inter min-w-[70px] text-center">${item.qty.toLocaleString()}</span>
            <button class="qty-btn" data-index="${index}" data-dir="1" aria-label="زيادة">+</button>
            <button class="mr-auto text-red-400 hover:text-red-600 p-1" data-remove="${index}" aria-label="حذف">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;
      cartItems.appendChild(el);
    });

    // Bind qty buttons
    cartItems.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        updateQty(parseInt(btn.dataset.index), parseInt(btn.dataset.dir));
      });
    });
    cartItems.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        removeFromCart(parseInt(btn.dataset.remove));
      });
    });
  }

  function openCart() {
    cartDrawer.classList.remove('-translate-x-full');
    cartOverlay.classList.remove('hidden');
    requestAnimationFrame(() => cartOverlay.classList.remove('opacity-0'));
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    cartDrawer.classList.add('-translate-x-full');
    cartOverlay.classList.add('opacity-0');
    setTimeout(() => cartOverlay.classList.add('hidden'), 300);
    document.body.style.overflow = '';
  }

  // ===== Calculator Logic =====
  function calculateImpact() {
    const wasteType = document.getElementById('waste-type').value;
    const amount = parseFloat(document.getElementById('waste-amount').value);

    if (isNaN(amount) || amount <= 0) {
      showToast('يرجى إدخال كمية صحيحة من النفايات!');
      return;
    }

    let boxRatio = 12000;
    let co2SavingFactor = 1.2;
    let wasteDisposalSavings = 150;

    if (wasteType === 'cactus') {
      boxRatio = 9000;
      co2SavingFactor = 0.95;
    } else if (wasteType === 'olive') {
      boxRatio = 15000;
      co2SavingFactor = 1.4;
    }

    const totalBoxes = Math.round(amount * boxRatio);
    const totalCO2 = Math.round(amount * co2SavingFactor * 1000);
    const totalSavings = Math.round(amount * wasteDisposalSavings);

    document.getElementById('results-box').classList.remove('hidden');
    document.getElementById('res-boxes').textContent = totalBoxes.toLocaleString('ar-MA') + ' قطعة';
    document.getElementById('res-co2').textContent = totalCO2.toLocaleString('ar-MA') + ' كجم';
    document.getElementById('res-waste').textContent = totalSavings.toLocaleString('ar-MA') + ' درهم';

    showToast('تم حساب الأثر البيئي والاقتصادي بنجاح!');
  }

  // ===== Page Navigation =====
  const pages = document.querySelectorAll('.page');
  const navLinks = document.querySelectorAll('.nav-link');
  const pageTitles = {
    home:       'Souss Bio-Pack — الرئيسية',
    produits:   'كتالوج المنتجات — Souss Bio-Pack',
    calculateur:'حاسبة التثمين — Souss Bio-Pack',
    avantages:  'لماذا نحن؟ — Souss Bio-Pack',
    apropos:    'عن المشروع — Souss Bio-Pack'
  };

  function navigateTo(pageId) {
    const target = document.getElementById(`page-${pageId}`);
    if (!target) return;

    pages.forEach(p => p.classList.remove('active'));
    target.classList.add('active');

    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageId);
    });

    document.title = pageTitles[pageId] || 'Souss Bio-Pack';
    window.scrollTo({ top: 0, behavior: 'instant' });

    mobileNav.classList.add('hidden');
    menuBtn.classList.remove('open');

    lucide.createIcons();
  }

  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(el.dataset.page);
    });
  });

  // ===== Event Listeners =====

  // Add to cart buttons
  document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.name, btn.dataset.price, btn.dataset.img);
    });
  });

  cartBtn.addEventListener('click', openCart);
  closeCart.addEventListener('click', closeCartDrawer);
  cartOverlay.addEventListener('click', closeCartDrawer);

  submitCart.addEventListener('click', () => {
    if (cart.length === 0) return;
    showToast('تم إرسال طلب العينات! سنتواصل معكم قريباً.');
    cart = [];
    loadCart();
    closeCartDrawer();
  });

  calcBtn.addEventListener('click', calculateImpact);

  closeBanner.addEventListener('click', () => {
    alertBanner.style.display = 'none';
  });

  menuBtn.addEventListener('click', () => {
    mobileNav.classList.toggle('hidden');
    menuBtn.classList.toggle('open');
  });

  // Init
  loadCart();
  navigateTo('home');

})();
