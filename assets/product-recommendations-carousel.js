(() => {
  function initRecommendationsCarousel(section) {
    if (section.dataset.initialized === 'true') return;

    section.dataset.initialized = 'true';

    const productId = section.dataset.productId;
    const limit = section.dataset.limit || 4;
    const intent = section.dataset.intent || 'related';
    console.log(
      'PRODUCT:', productId,
      '| LIMIT:', limit,
      '| INTENT:', intent
    );
    const currency = section.dataset.currency || 'UAH';
    const locale = section.dataset.locale || 'uk-UA';

    const track = section.querySelector(
      '[data-recommendations-track]'
    );

    const status = section.querySelector(
      '[data-recommendations-status]'
    );

    const prevButton = section.querySelector(
      '[data-carousel-prev]'
    );

    const nextButton = section.querySelector(
      '[data-carousel-next]'
    );

    if (!productId || !track) {
      section.hidden = true;
      return;
    }

    const formatPrice = (price) => {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency
      }).format(price / 100);
    };

    function createProductCard(product) {
      const card = document.createElement('article');
      card.className = 'recommendations-carousel__card';

      const link = document.createElement('a');
      link.className = 'recommendations-carousel__link';
      link.href = product.url;

      const imageWrapper = document.createElement('div');
      imageWrapper.className =
        'recommendations-carousel__image-wrapper';

      const image = document.createElement('img');
      image.className = 'recommendations-carousel__image';
      image.alt = product.title;
      image.loading = 'lazy';
      image.decoding = 'async';

      const imageUrl =
        product.featured_image ||
        (product.images && product.images[0]);

      if (imageUrl) {
        image.src = imageUrl;
      } else {
        imageWrapper.classList.add(
          'recommendations-carousel__image-wrapper--empty'
        );
      }

      imageWrapper.appendChild(image);

      const info = document.createElement('div');
      info.className = 'recommendations-carousel__info';

      const title = document.createElement('h3');
      title.className = 'recommendations-carousel__product-title';
      title.textContent = product.title;

      const price = document.createElement('p');
      price.className = 'recommendations-carousel__price';
      price.textContent = formatPrice(product.price);

      info.append(title, price);
      link.append(imageWrapper, info);
      card.appendChild(link);

      return card;
    }

    function updateButtons() {
      const maxScroll =
        track.scrollWidth - track.clientWidth;

      prevButton.disabled = track.scrollLeft <= 0;
      nextButton.disabled =
        track.scrollLeft >= maxScroll - 2;
    }

    prevButton.addEventListener('click', () => {
      track.scrollBy({
        left: -track.clientWidth * 0.8,
        behavior: 'smooth'
      });
    });

    nextButton.addEventListener('click', () => {
      track.scrollBy({
        left: track.clientWidth * 0.8,
        behavior: 'smooth'
      });
    });

    track.addEventListener('scroll', updateButtons, {
      passive: true
    });

    window.addEventListener('resize', updateButtons);

    async function loadRecommendations() {
      try {
        const root = window.Shopify?.routes?.root || '/';

        const url = new URL(
          `${root}recommendations/products.json`,
          window.location.origin
        );

        url.searchParams.set('product_id', productId);
        url.searchParams.set('limit', limit);
        url.searchParams.set('intent', intent);

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            `Recommendations request failed: ${response.status}`
          );
        }

        const data = await response.json();

        const products = data.products || [];

        console.log('RECOMMENDATIONS:', products.length);

        console.table(
          products.map((p) => ({
            title: p.title,
            id: p.id,
            price: p.price,
            available: p.available,
            url: p.url
          }))
        );

        console.log('Product ID:', productId);
        console.log('Recommendations count:', products.length);
        console.table(
            products.map((product) => ({
                title: product.title,
                id: product.id,
                url: product.url
            }))
        );

        if (products.length === 0) {
          section.hidden = true;
          return;
        }

        const fragment = document.createDocumentFragment();

        products.forEach((product) => {
          fragment.appendChild(createProductCard(product));
        });

        track.replaceChildren(fragment);

        section.hidden = false;
        status.textContent = '';

        requestAnimationFrame(updateButtons);
      } catch (error) {
        console.error(
          'Product recommendations error:',
          error
        );

        section.hidden = true;
      }
    }

    loadRecommendations();
  }

  function initAllRecommendations() {
    document
      .querySelectorAll('[data-product-recommendations]')
      .forEach(initRecommendationsCarousel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initAllRecommendations
    );
  } else {
    initAllRecommendations();
  }

  document.addEventListener(
    'shopify:section:load',
    (event) => {
      const section = event.target.querySelector(
        '[data-product-recommendations]'
      );

      if (section) {
        initRecommendationsCarousel(section);
      }
    }
  );
})();