/* ==========================================================================
   Apon — theme.js
   Minimal, dependency-free. Cart drawer, quantity steppers, predictive
   search, facet auto-submit.

   The cart page, the product form, the filters and the search page all work as
   plain forms without JavaScript. The cart drawer is an enhancement: without
   JavaScript the header bag link opens the cart page instead.
   ========================================================================== */

(function () {
  'use strict';

  var doc = document;
  var toastTimer = null;

  var FOCUSABLE =
    'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
    'select:not([disabled]), textarea:not([disabled]), summary, iframe, object, embed, ' +
    '[contenteditable], [tabindex]:not([tabindex="-1"])';

  function showToast(message) {
    var toast = doc.getElementById('StoreToast');
    if (!toast || !message) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 4000);
  }

  /* ------------------------------------------------------------ cart drawer */

  var drawer = {
    el: null,
    lastFocus: null,
    inerted: [],

    get: function () {
      if (!this.el) this.el = doc.getElementById('CartDrawer');
      return this.el;
    },

    panel: function () {
      var el = this.get();
      return el ? el.querySelector('.cart-drawer__panel') : null;
    },

    open: function () {
      var el = this.get();
      if (!el) return;
      this.lastFocus = doc.activeElement;
      el.hidden = false;
      doc.body.classList.add('cart-drawer-open');
      this.setBackgroundInert(true);
      var close = el.querySelector('[data-cart-drawer-close]');
      if (close) close.focus();
    },

    close: function () {
      var el = this.get();
      if (!el) return;
      el.hidden = true;
      doc.body.classList.remove('cart-drawer-open');
      this.setBackgroundInert(false);
      if (this.lastFocus && typeof this.lastFocus.focus === 'function' && doc.contains(this.lastFocus)) {
        this.lastFocus.focus();
      }
      this.lastFocus = null;
    },

    isOpen: function () {
      var el = this.get();
      return Boolean(el && !el.hidden);
    },

    /* Everything outside the drawer's section is inert while it is open, so
       neither the pointer nor the keyboard can reach the page behind it. */
    setBackgroundInert: function (state) {
      var el = this.get();
      if (!el) return;
      var wrapper = el.closest('.shopify-section') || el;
      var children = doc.body.children;

      if (state) {
        this.inerted = [];
        for (var i = 0; i < children.length; i++) {
          var child = children[i];
          if (child === wrapper) continue;
          if (child.id === 'StoreToast') continue;
          if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(child.tagName)) continue;
          if (child.hasAttribute('inert')) continue;
          child.setAttribute('inert', '');
          this.inerted.push(child);
        }
        return;
      }

      for (var j = 0; j < this.inerted.length; j++) {
        this.inerted[j].removeAttribute('inert');
      }
      this.inerted = [];
    },

    focusables: function () {
      var panel = this.panel();
      if (!panel) return [];
      var nodes = panel.querySelectorAll(FOCUSABLE);
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node.hasAttribute('hidden')) continue;
        if (node.getClientRects().length === 0) continue;
        list.push(node);
      }
      return list;
    },

    /* Keeps Tab and Shift+Tab inside the panel. */
    trap: function (event) {
      if (!this.isOpen()) return;
      var list = this.focusables();
      if (!list.length) {
        event.preventDefault();
        return;
      }
      var first = list[0];
      var last = list[list.length - 1];
      var active = doc.activeElement;
      var panel = this.panel();

      if (!panel || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },

    replace: function (html) {
      var el = this.get();
      if (!el || !html) return;
      var hadFocus = el.contains(doc.activeElement);
      var parsed = new DOMParser().parseFromString(html, 'text/html');
      var fresh = parsed.getElementById('CartDrawer');
      if (!fresh) return;
      el.innerHTML = fresh.innerHTML;
      if (hadFocus) {
        var close = el.querySelector('[data-cart-drawer-close]');
        if (close) close.focus();
      }
    }
  };

  function updateCartCount(count) {
    var nodes = doc.querySelectorAll('[data-cart-count]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = count;
    }
    var links = doc.querySelectorAll('[data-cart-link]');
    for (var j = 0; j < links.length; j++) {
      links[j].setAttribute(
        'aria-label',
        count > 0 ? 'Bag, ' + count + ' items' : 'Bag, empty'
      );
    }
  }

  function refreshCartCount() {
    return fetch('/cart.js', { headers: { Accept: 'application/json' } })
      .then(function (response) { return response.json(); })
      .then(function (cart) { updateCartCount(cart.item_count); })
      .catch(function () {});
  }

  function addToCart(form) {
    var data = new FormData(form);
    data.append('sections', 'cart-drawer');
    data.append('sections_url', window.location.pathname);

    var button = form.querySelector('[type="submit"]');
    var wasDisabled = false;
    if (button) {
      wasDisabled = button.disabled;
      button.setAttribute('aria-disabled', 'true');
      button.disabled = true;
      button.dataset.originalLabel = button.textContent;
      button.textContent = 'Adding…';
    }

    return fetch('/cart/add.js', {
      method: 'POST',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: data
    })
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) throw new Error(body.description || body.message || 'Could not add to bag.');
          return body;
        });
      })
      .then(function (body) {
        if (body.sections && body.sections['cart-drawer']) {
          drawer.replace(body.sections['cart-drawer']);
        }
        return refreshCartCount().then(function () {
          if (doc.body.dataset.cartType === 'page') {
            window.location.href = '/cart';
            return;
          }
          drawer.open();
        });
      })
      .catch(function (error) {
        showToast(error.message || 'Could not add to bag.');
      })
      .finally(function () {
        if (button) {
          button.removeAttribute('aria-disabled');
          button.disabled = wasDisabled;
          if (button.dataset.originalLabel) button.textContent = button.dataset.originalLabel;
        }
      });
  }

  function changeLine(line, quantity) {
    return fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line: line, quantity: quantity, sections: 'cart-drawer' })
    })
      .then(function (response) { return response.json(); })
      .then(function (cart) {
        if (cart.sections && cart.sections['cart-drawer']) {
          drawer.replace(cart.sections['cart-drawer']);
        }
        updateCartCount(cart.item_count);
        if (doc.body.classList.contains('template-cart')) {
          window.location.reload();
        }
      })
      .catch(function () {
        showToast('Could not update the bag.');
      });
  }

  /* --------------------------------------------------------------- events */

  doc.addEventListener('submit', function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.matches('[data-cart-add]')) {
      event.preventDefault();
      addToCart(form);
    }
  });

  doc.addEventListener('click', function (event) {
    var target = event.target;

    var openButton = target.closest('[data-cart-drawer-open]');
    if (openButton) {
      event.preventDefault();
      drawer.open();
      return;
    }

    var closeButton = target.closest('[data-cart-drawer-close]');
    if (closeButton) {
      event.preventDefault();
      drawer.close();
      return;
    }

    var step = target.closest('[data-qty-step]');
    if (step) {
      event.preventDefault();
      var wrapper = step.closest('.qty-stepper');
      var input = wrapper && wrapper.querySelector('input');
      if (!input) return;
      var current = parseInt(input.value, 10) || 1;
      var next = step.dataset.qtyStep === 'up' ? current + 1 : Math.max(0, current - 1);
      input.value = next;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    var remove = target.closest('[data-cart-remove]');
    if (remove) {
      event.preventDefault();
      changeLine(parseInt(remove.dataset.cartRemove, 10), 0);
      return;
    }

    var facetsToggle = target.closest('[data-facets-toggle]');
    if (facetsToggle) {
      event.preventDefault();
      var sidebar = doc.getElementById('FacetSidebar');
      if (!sidebar) return;
      var isHidden = sidebar.hasAttribute('hidden');
      if (isHidden) {
        sidebar.removeAttribute('hidden');
      } else {
        sidebar.setAttribute('hidden', '');
      }
      facetsToggle.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    }
  });

  doc.addEventListener('change', function (event) {
    var target = event.target;

    if (target.matches('[data-cart-qty]')) {
      var line = parseInt(target.dataset.cartQty, 10);
      var quantity = parseInt(target.value, 10);
      if (isNaN(quantity) || quantity < 0) return;
      changeLine(line, quantity);
      return;
    }

    if (target.matches('[data-facets-form] input, [data-facets-form] select')) {
      var form = target.closest('form');
      if (form) form.submit();
      return;
    }

    if (target.matches('[data-sort-select]')) {
      var sortForm = target.closest('form');
      if (sortForm) sortForm.submit();
    }
  });

  doc.addEventListener('keydown', function (event) {
    if (event.key === 'Tab') {
      drawer.trap(event);
      return;
    }
    if (event.key !== 'Escape') return;
    if (drawer.isOpen()) {
      drawer.close();
      return;
    }
    var openDetails = doc.querySelectorAll('details[open].header-disclosure');
    for (var i = 0; i < openDetails.length; i++) {
      openDetails[i].removeAttribute('open');
    }
  });

  /* ------------------------------------------------------- variant picker */

  function initVariantPicker() {
    var form = doc.querySelector('[data-product-form]');
    var data = doc.getElementById('ProductVariantsData');
    if (!form || !data) return;

    var variants;
    try {
      variants = JSON.parse(data.textContent);
    } catch (error) {
      return;
    }
    if (!variants || !variants.length) return;

    var selects = form.querySelectorAll('[data-variant-option]');
    var idInput = form.querySelector('input[name="id"]');
    var submit = form.querySelector('[type="submit"]');
    var priceNode = doc.querySelector('[data-product-price] .price__current');
    if (!selects.length || !idInput) return;

    function update() {
      var chosen = [];
      for (var i = 0; i < selects.length; i++) chosen.push(selects[i].value);

      var match = null;
      for (var j = 0; j < variants.length; j++) {
        var options = variants[j].options || [];
        var same = options.length === chosen.length;
        for (var k = 0; same && k < options.length; k++) {
          if (options[k] !== chosen[k]) same = false;
        }
        if (same) {
          match = variants[j];
          break;
        }
      }
      if (!match) return;

      idInput.value = match.id;
      if (priceNode) priceNode.textContent = match.price_formatted;
      if (submit) {
        submit.disabled = !match.available;
        submit.textContent = match.available
          ? submit.dataset.addLabel || 'Add to bag'
          : submit.dataset.soldOutLabel || 'Sold out';
      }
    }

    for (var i = 0; i < selects.length; i++) {
      selects[i].addEventListener('change', update);
    }
  }

  /* ------------------------------------------------------ predictive search */
  function initPredictiveSearch() {
    var inputs = doc.querySelectorAll('[data-predictive-input]');
    for (var i = 0; i < inputs.length; i++) {
      (function (input) {
        var container = input.closest('.predictive-search');
        if (!container) return;
        var results = container.querySelector('[data-predictive-results]');
        var empty = container.querySelector('[data-predictive-empty]');
        var timer = null;

        input.addEventListener('input', function () {
          var term = input.value.trim();
          window.clearTimeout(timer);
          if (term.length < 2) {
            if (results) results.hidden = true;
            if (empty) empty.hidden = true;
            return;
          }
          timer = window.setTimeout(function () {
            fetch(
              '/search/suggest.json?q=' +
                encodeURIComponent(term) +
                '&resources[type]=product,page&resources[limit]=6'
            )
              .then(function (response) { return response.json(); })
              .then(function (data) {
                var products = (data.resources && data.resources.results && data.resources.results.products) || [];
                if (!results) return;
                results.innerHTML = '';
                products.forEach(function (product) {
                  var li = doc.createElement('li');
                  var link = doc.createElement('a');
                  link.className = 'predictive-search__item';
                  link.href = product.url;

                  var thumb = doc.createElement('span');
                  thumb.className = 'predictive-search__thumb';
                  if (product.featured_image && product.featured_image.url) {
                    var img = doc.createElement('img');
                    img.src = product.featured_image.url;
                    img.alt = '';
                    img.loading = 'lazy';
                    img.width = 44;
                    img.height = 55;
                    thumb.appendChild(img);
                  }

                  var title = doc.createElement('span');
                  title.className = 'predictive-search__title';
                  title.textContent = product.title;

                  var price = doc.createElement('span');
                  price.className = 'predictive-search__price';
                  price.textContent = product.price;

                  link.appendChild(thumb);
                  link.appendChild(title);
                  link.appendChild(price);
                  li.appendChild(link);
                  results.appendChild(li);
                });
                results.hidden = products.length === 0;
                if (empty) empty.hidden = products.length !== 0;
              })
              .catch(function () {
                if (results) results.hidden = true;
              });
          }, 250);
        });
      })(inputs[i]);
    }
  }

  /* --------------------------------------------------------------- startup */

  function init() {
    initPredictiveSearch();
    initVariantPicker();

    var drawerEl = doc.getElementById('CartDrawer');
    if (drawerEl) {
      drawerEl.addEventListener('click', function (event) {
        if (event.target === drawerEl || event.target.matches('[data-cart-drawer-overlay]')) {
          drawer.close();
        }
      });
    }

    doc.addEventListener('click', function (event) {
      var details = doc.querySelectorAll('details[open].header-disclosure');
      for (var i = 0; i < details.length; i++) {
        if (!details[i].contains(event.target)) details[i].removeAttribute('open');
      }
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.AponTheme = { drawer: drawer, showToast: showToast };
})();
