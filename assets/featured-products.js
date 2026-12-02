if (!window.featuredProductsScriptLoaded) {
  window.featuredProductsScriptLoaded = true;

  const sortProducts = (section, sortValue) => {
    const grid = section.querySelector('[data-featured-grid]');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('[data-product-card]'));

    if (sortValue === 'price-low') {
      cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    } else if (sortValue === 'price-high') {
      cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    } else if (sortValue === 'title-ascending') {
      cards.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title));
    }

    // best-selling: залишаємо порядок, отриманий від Shopify
    cards.forEach((card) => grid.appendChild(card));
  };

  // Сортування
  document.addEventListener('change', async (event) => {
    const select = event.target.closest('[data-featured-sort]');
    if (!select) return;

    const section = select.closest('[data-section-id]');
    if (!section) return;

    const sectionId = section.dataset.sectionId;
    const sortValue = select.value;

    const params = new URLSearchParams(window.location.search);
    params.set('sections', sectionId);

    // Значення sort_by передаємо також Shopify
    const shopifySort = {
      'best-selling': 'best-selling',
      'price-low': 'price-ascending',
      'price-high': 'price-descending',
      'title-ascending': 'title-ascending'
    };

    params.set('sort_by', shopifySort[sortValue] || 'best-selling');

    try {
      const response = await fetch(
        `${window.location.pathname}?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('Не вдалося оновити секцію товарів');
      }

      const sectionsHTML = await response.json();
      const renderedHTML = sectionsHTML[sectionId];

      if (!renderedHTML) {
        throw new Error('Shopify не повернув HTML секції');
      }

      const parser = new DOMParser();
      const parsedDocument = parser.parseFromString(renderedHTML, 'text/html');

      const newSection = parsedDocument.querySelector(
        `[data-section-id="${sectionId}"]`
      );

      if (!newSection) {
        throw new Error('Не знайдено секцію у відповіді Shopify');
      }

      section.replaceWith(newSection);

      // Переносимо вибране сортування в оновлену секцію
      const newSelect = newSection.querySelector('[data-featured-sort]');
      if (newSelect) {
        newSelect.value = sortValue;
      }

      sortProducts(newSection, sortValue);
    } catch (error) {
      console.error('Помилка сортування:', error);
    }
  });

  // Додавання товару в кошик
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-featured-add]');
    if (!button) return;

    const variantId = button.dataset.variantId;
    if (!variantId) return;

    button.disabled = true;

    try {
      const root = window.Shopify?.routes?.root || '/';

      const response = await fetch(`${root}cart/add.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          id: Number(variantId),
          quantity: 1,
          sections: 'cart-icon-bubble,cart-drawer',
          sections_url: window.location.pathname
        })
      });

      const cartData = await response.json();

      if (!response.ok) {
        throw new Error(cartData.description || 'Не вдалося додати товар');
      }

      // Оновлюємо значок кошика
      if (cartData.sections?.['cart-icon-bubble']) {
        const parser = new DOMParser();
        const parsed = parser.parseFromString(
          cartData.sections['cart-icon-bubble'],
          'text/html'
        );

        const newBubble = parsed.querySelector('#shopify-section-cart-icon-bubble');
        const oldBubble = document.querySelector('#shopify-section-cart-icon-bubble');

        if (newBubble && oldBubble) {
          oldBubble.replaceWith(newBubble);
        }
      }

      // Якщо Dawn Cart Drawer має renderContents — передаємо йому відповідь Shopify
      const cartDrawer = document.querySelector('cart-drawer');

      if (cartDrawer && typeof cartDrawer.renderContents === 'function') {
        cartDrawer.renderContents(cartData);
      } else if (cartData.sections?.['cart-drawer']) {
        // Запасний варіант: замінити HTML секції міні-кошика
        const parser = new DOMParser();
        const parsed = parser.parseFromString(
          cartData.sections['cart-drawer'],
          'text/html'
        );

        const newDrawer = parsed.querySelector('#shopify-section-cart-drawer');
        const oldDrawer = document.querySelector('#shopify-section-cart-drawer');

        if (newDrawer && oldDrawer) {
          oldDrawer.replaceWith(newDrawer);
        }
      }

      document.dispatchEvent(
        new CustomEvent('cart:updated', { detail: cartData })
      );
    } catch (error) {
      console.error('Помилка додавання до кошика:', error);
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
}