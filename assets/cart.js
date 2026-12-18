/* Kartora cart drawer — AJAX add-to-cart with graceful fallback */
(function () {
  var drawer = document.getElementById('CartDrawer');
  if (!drawer) return;
  function openDrawer() { drawer.hidden = false; }
  function closeDrawer() { drawer.hidden = true; }
  drawer.querySelectorAll('[data-cart-close]').forEach(function (el) {
    el.addEventListener('click', closeDrawer);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });
  function refreshCart() {
    return fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
      document.querySelectorAll('[data-cart-count]').forEach(function (el) {
        el.textContent = cart.item_count;
      });
      var subtotal = drawer.querySelector('[data-cart-subtotal]');
      if (subtotal) subtotal.textContent = (cart.total_price / 100).toLocaleString(undefined, {
        style: 'currency', currency: cart.currency
      });
    });
  }
  document.querySelectorAll('form[action$="/cart/add"]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      fetch('/cart/add.js', { method: 'POST', body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error('add failed'); return refreshCart(); })
        .then(openDrawer)
        .catch(function () { form.submit(); });
    });
  });
  var cartLink = document.querySelector('[data-cart-open]');
  if (cartLink) cartLink.addEventListener('click', function (e) {
    if (document.body.dataset.cartType === 'page') return;
    e.preventDefault(); refreshCart().then(openDrawer);
  });
})();
