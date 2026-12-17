document.addEventListener('DOMContentLoaded', () => {
  // --- 1. ЛОГИКА БОКОВОГО МЕНЮ (СЛАЙДЕРА) ---
  const openBtn = document.getElementById('open-slider');
  const closeBtn = document.getElementById('close-slider');
  const overlay = document.getElementById('slider-overlay');
  const slider = document.getElementById('side-slider');
  const sliderLinks = document.querySelectorAll('.slider-nav a');

  if (openBtn && slider) {
    function openSlider() {
      slider.classList.add('active');
      slider.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeSlider() {
      slider.classList.remove('active');
      slider.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', openSlider);
    if (closeBtn) closeBtn.addEventListener('click', closeSlider);
    if (overlay) overlay.addEventListener('click', closeSlider);

    sliderLinks.forEach((link) => {
      link.addEventListener('click', closeSlider);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && slider.classList.contains('active')) {
        closeSlider();
      }
    });
  }

  // --- 2. ЛОГИКА ОТПРАВКИ СООБЩЕНИЙ В TELEGRAM ---
  const BOT_TOKEN = "9058135119:AAGeqK1zFLu0IF_NLdmSCzIl0aodbRC4EvI";
  const CHAT_ID = "641141654";

  async function sendTelegramMessage(text) {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: text,
          parse_mode: "HTML"
        })
      });

      const data = await response.json();

      if (data.ok) {
        console.log("✅ Сообщение отправлено!");
        return true;
      } else {
        console.error("❌ Ошибка Telegram API:", data.description);
        return false;
      }
    } catch (error) {
      console.error("❌ Ошибка сети:", error);
      return false;
    }
  }

  const newsletterForm = document.querySelector('.newsletter');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const emailInput = document.getElementById('email-subscribe');
      const userEmail = emailInput.value;

      const message = `🔔 <b>Новая подписка на акции!</b>\nEmail: ${userEmail}`;

      const success = await sendTelegramMessage(message);

      if (success) {
        alert("Дякуємо за підписку!");
        emailInput.value = "";
      } else {
        alert("Сталася помилка при відправці. Спробуйте пізніше.");
      }
    });
  }

  // --- 3. ФІЛЬТРИ КАТАЛОГУ ---
  const filterButtons = document.querySelectorAll('.filters .chip');
  const productCards = document.querySelectorAll('#product-grid .card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');

      productCards.forEach((card) => {
        const category = card.dataset.category;
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // --- 4. ЛОГІКА КОШИКА (КАШПО) ТА АНІМАЦІЯ КВІТІВ ---
  const openCartBtn = document.getElementById('open-cart');
  const closeCartBtn = document.getElementById('close-cart');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartItemsEl = document.getElementById('cart-items');
  const cartCountEl = document.getElementById('cart-count');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('cart-checkout');
  const cartPageItemsEl = document.getElementById('cart-page-items');
  const cartPageTotalEl = document.getElementById('cart-page-total');

  let cart = JSON.parse(localStorage.getItem('lavander_cart') || '[]');

  function saveCart() {
    localStorage.setItem('lavander_cart', JSON.stringify(cart));
  }

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('active');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('active');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function addItemToCart(title, price, img) {
    const existing = cart.find((item) => item.title === title && item.img === img);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ title, price, img, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartCountEl) cartCountEl.textContent = totalCount;
    if (cartTotalEl) cartTotalEl.textContent = `₴ ${totalPrice}`;
    if (cartPageTotalEl) cartPageTotalEl.textContent = `₴ ${totalPrice}`;

    if (openCartBtn) {
      if (totalCount > 0) {
        openCartBtn.classList.add('has-items');
      } else {
        openCartBtn.classList.remove('has-items');
      }
    }

    const emptyHtml = '<div class="cart-empty">Ваше кашпо поки що порожнє. Додайте товари з каталогу.</div>';
    const itemsHtml = cart.map((item, idx) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.title}">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">₴ ${item.price} × ${item.qty}</div>
          <div class="cart-qty">
            <button type="button" data-action="dec" data-idx="${idx}">-</button>
            <span>${item.qty}</span>
            <button type="button" data-action="inc" data-idx="${idx}">+</button>
          </div>
        </div>
        <button type="button" class="cart-remove" data-action="remove" data-idx="${idx}" aria-label="Видалити">&times;</button>
      </div>
    `).join('');

    if (cartItemsEl) {
      cartItemsEl.innerHTML = cart.length === 0 ? emptyHtml : itemsHtml;
    }

    if (cartPageItemsEl) {
      cartPageItemsEl.innerHTML = cart.length === 0 ? emptyHtml : itemsHtml;
    }
  }

  if (openCartBtn) openCartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer && cartDrawer.classList.contains('active')) {
      closeCart();
    }
  });

  function handleCartItemAction(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;

    if (action === 'inc') cart[idx].qty += 1;
    if (action === 'dec') {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    if (action === 'remove') cart.splice(idx, 1);

    saveCart();
    renderCart();
  }

  if (cartItemsEl) cartItemsEl.addEventListener('click', handleCartItemAction);
  if (cartPageItemsEl) cartPageItemsEl.addEventListener('click', handleCartItemAction);

  function bindFlowerAnimation(btn) {
    btn.addEventListener('mouseenter', () => {
      btn.classList.add('flower-replay');
      void btn.offsetWidth;
      btn.classList.remove('flower-replay');
    });
  }

  document.querySelectorAll('.card .btn-small').forEach((btn) => {
    bindFlowerAnimation(btn);
    btn.addEventListener('click', () => {
      const card = btn.closest('.card');
      if (!card) return;
      const title = card.querySelector('.card-title')?.textContent.trim() || 'Товар';
      const priceText = card.querySelector('.price')?.textContent || '0';
      const price = parseInt(priceText.replace(/\D/g, ''), 10) || 0;
      const img = card.querySelector('.card-thumb')?.getAttribute('src') || 'logo.jpg';

      addItemToCart(title, price, img);

      const originalText = btn.textContent;
      btn.textContent = 'Додано ✓';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('added');
      }, 900);
    });
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Кошик порожній. Додайте спочатку товари!');
        return;
      }
      alert('Заявку прийнято! Очікуйте підтвердження замовлення.');
    });
  }

  // --- 5. СТОРІНКА ДЕТАЛЬНОГО ПЕРЕГЛЯДУ ТОВАРУ, ХАРАКТЕРИСТИКИ ТА ВІДГУКИ ---
  const params = new URLSearchParams(window.location.search);
  const paramTitle = params.get('title');
  const paramPrice = params.get('price');
  const paramImg = params.get('img');
  const paramDesc = params.get('desc');

  const mainProductImg = document.getElementById('main-product-img');
  const thumbBtns = document.querySelectorAll('.thumb-btn');

  if (paramTitle) {
    document.title = `${paramTitle} - Lavander Hill`;
    const titleEl = document.getElementById('product-title');
    const breadcrumbEl = document.getElementById('product-breadcrumb');
    if (titleEl) titleEl.textContent = paramTitle;
    if (breadcrumbEl) breadcrumbEl.textContent = paramTitle;

    const specSizeEl = document.getElementById('spec-size');
    const specTypeEl = document.getElementById('spec-type');
    const specMaterialEl = document.getElementById('spec-material');

    const sizeMatch = paramTitle.match(/(\d+\s*см)/i);
    if (specSizeEl && sizeMatch) {
      specSizeEl.textContent = sizeMatch[1];
    }

    const lowerTitle = paramTitle.toLowerCase();
    if (lowerTitle.includes('монстера') || lowerTitle.includes('саджанець')) {
      if (specTypeEl) specTypeEl.textContent = 'Кімнатна рослина / саджанець';
      if (specMaterialEl) specMaterialEl.textContent = 'Жива рослина у транспортному горщику';
    } else if (lowerTitle.includes('кераміч')) {
      if (specTypeEl) specTypeEl.textContent = 'Кашпо керамічне';
      if (specMaterialEl) specMaterialEl.textContent = 'Глазурована кераміка';
    } else if (lowerTitle.includes('кошик')) {
      if (specTypeEl) specTypeEl.textContent = 'Плетений кошик / кашпо';
      if (specMaterialEl) specMaterialEl.textContent = 'Еко-ротанг (вологостійкий)';
    }
  }

  if (paramPrice) {
    const priceEl = document.getElementById('product-price');
    if (priceEl) priceEl.textContent = `₴ ${paramPrice}`;
  }

  if (paramDesc) {
    const descEl = document.getElementById('product-description');
    if (descEl) descEl.textContent = paramDesc;
  }

  if (paramImg && mainProductImg) {
    mainProductImg.src = paramImg;
    if (thumbBtns.length > 0) {
      thumbBtns[0].dataset.img = paramImg;
      const firstThumbImg = thumbBtns[0].querySelector('img');
      if (firstThumbImg) {
        firstThumbImg.src = paramImg;
      }
    }
  }

  thumbBtns.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      if (!mainProductImg) return;
      mainProductImg.src = thumb.dataset.img;
      thumbBtns.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
    });
  });

  const tabBtns = document.querySelectorAll('.tab-btn');

  function activateTabAndScroll(targetId) {
    tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.target === targetId));
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.target) {
        activateTabAndScroll(btn.dataset.target);
      }
    });
  });

  const reviewsCountLink = document.getElementById('product-reviews-count-link');
  if (reviewsCountLink) {
    reviewsCountLink.addEventListener('click', (e) => {
      e.preventDefault();
      activateTabAndScroll('section-reviews');
    });
  }

  const productAddBtn = document.getElementById('product-add-cart');
  const productBuyNowBtn = document.getElementById('product-buy-now');

  function addCurrentProduct() {
    const title = document.getElementById('product-title')?.textContent.trim() || 'Товар';
    const priceText = document.getElementById('product-price')?.textContent || '0';
    const price = parseInt(priceText.replace(/\D/g, ''), 10) || 0;
    const img = mainProductImg?.getAttribute('src') || 'logo.jpg';
    addItemToCart(title, price, img);
  }

  if (productAddBtn) {
    bindFlowerAnimation(productAddBtn);
    productAddBtn.addEventListener('click', () => {
      addCurrentProduct();
      const originalText = productAddBtn.textContent;
      productAddBtn.textContent = 'Додано ✓';
      productAddBtn.classList.add('added');
      setTimeout(() => {
        productAddBtn.textContent = originalText;
        productAddBtn.classList.remove('added');
      }, 900);
    });
  }

  if (productBuyNowBtn) {
    productBuyNowBtn.addEventListener('click', () => {
      addCurrentProduct();
      openCart();
    });
  }

  // Система оцінок і відгуків (збереження в localStorage по ключу товару)
  const reviewForm = document.getElementById('review-form');
  const reviewsListEl = document.getElementById('reviews-list');
  const starButtons = document.querySelectorAll('#star-rating-input .star-btn');
  const ratingHintEl = document.getElementById('rating-hint');
  const starsDisplayEl = document.getElementById('product-stars-display');
  const tabReviewsBtn = document.getElementById('tab-reviews-btn');

  if (reviewForm && reviewsListEl) {
    const currentProductTitle = document.getElementById('product-title')?.textContent.trim() || 'default';
    const reviewsStorageKey = `lavander_reviews_${currentProductTitle}`;
    let selectedRating = 0;

    function updateStarButtons(rating) {
      starButtons.forEach((btn) => {
        const val = Number(btn.dataset.rating);
        btn.classList.toggle('active', val <= rating);
      });
      if (ratingHintEl) {
        ratingHintEl.textContent = rating > 0
          ? `Обрана оцінка: ${rating} з 5`
          : 'Оберіть оцінку від 1 до 5 зірок';
      }
    }

    starButtons.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        updateStarButtons(Number(btn.dataset.rating));
      });
      btn.addEventListener('mouseleave', () => {
        updateStarButtons(selectedRating);
      });
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.rating);
        updateStarButtons(selectedRating);
      });
    });

    function escapeHtml(str) {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatStars(count) {
      const rounded = Math.max(0, Math.min(5, Math.round(count)));
      return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
    }

    function loadReviews() {
      try {
        return JSON.parse(localStorage.getItem(reviewsStorageKey) || '[]');
      } catch {
        return [];
      }
    }

    function saveReviews(reviews) {
      localStorage.setItem(reviewsStorageKey, JSON.stringify(reviews));
    }

    function renderReviews() {
      const reviews = loadReviews();
      const count = reviews.length;

      if (tabReviewsBtn) {
        tabReviewsBtn.textContent = `Відгуки (${count})`;
      }

      if (count === 0) {
        if (starsDisplayEl) starsDisplayEl.textContent = '☆☆☆☆☆';
        if (reviewsCountLink) reviewsCountLink.textContent = 'Немає оцінок · Залишити відгук';
        reviewsListEl.innerHTML = '<p class="reviews-empty">Відгуків поки немає. Будьте першим, хто оцінить цей товар.</p>';
        return;
      }

      const avg = reviews.reduce((sum, item) => sum + item.rating, 0) / count;
      if (starsDisplayEl) starsDisplayEl.textContent = formatStars(avg);
      if (reviewsCountLink) {
        reviewsCountLink.textContent = `${avg.toFixed(1)} (${count})`;
      }

      reviewsListEl.innerHTML = reviews.map((rev) => `
        <article class="review-card">
          <div class="review-head">
            <div>
              <strong>${escapeHtml(rev.author)}</strong>
              <span class="product-rating" style="margin-left: 8px;">${formatStars(rev.rating)}</span>
            </div>
            <span class="review-date">${escapeHtml(rev.date)}</span>
          </div>
          <p>${escapeHtml(rev.text)}</p>
        </article>
      `).join('');
    }

    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (selectedRating < 1 || selectedRating > 5) {
        alert('Будь ласка, оберіть оцінку від 1 до 5 зірок.');
        return;
      }

      const authorInput = document.getElementById('review-author');
      const textInput = document.getElementById('review-text');
      const author = authorInput?.value.trim() || '';
      const text = textInput?.value.trim() || '';

      if (!author || !text) return;

      const reviews = loadReviews();
      reviews.unshift({
        author,
        rating: selectedRating,
        text,
        date: new Date().toLocaleDateString('uk-UA')
      });

      saveReviews(reviews);
      renderReviews();

      reviewForm.reset();
      selectedRating = 0;
      updateStarButtons(0);
    });

    renderReviews();
  }

  renderCart();
});