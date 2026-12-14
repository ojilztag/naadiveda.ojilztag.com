/* NAADIVEDA — shuffled compact product promotions with five rotating local photographs */
(function () {
  "use strict";
  function init() {
    var site = document.querySelector(".site") || document.body;
    if (site.querySelector(".nd-promo-display")) return;

    var images = [
      "/assets/thee-thylam-main.png",
      "/assets/thee-thylam-body-care.png",
      "/assets/thee-thylam-neck-shoulder.png",
      "/assets/thee-thylam-back-care.png",
      "/assets/thee-thylam-relaxation.png"
    ];
    for (var i = images.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = images[i]; images[i] = images[j]; images[j] = temp;
    }

    var sections = Array.prototype.slice.call(
      site.querySelectorAll("section.section, .page-content, .content-section")
    ).filter(function (section) {
      return !section.closest("footer") &&
        !section.classList.contains("nadi-hero") &&
        section.offsetHeight > 100;
    });

    var count = sections.length;
    var slots = [];
    if (count >= 4) {
      slots = [Math.floor(count / 3), Math.min(count - 1, Math.floor((count * 2) / 3))];
      if (slots[0] === slots[1]) slots = [slots[0]];
    } else if (count >= 1) {
      slots = [Math.floor(count / 2)];
    }

    function makePromo(image, index) {
      var ad = document.createElement("a");
      ad.className = "nd-promo-display";
      ad.href = "/product.html";
      ad.setAttribute("aria-label", "THEE THYLAM traditional herbal massage oil, 100 millilitres, 299 rupees, separate delivery charge 70 rupees. View product details.");
      ad.style.setProperty("--nd-promo-image", 'url("' + image + '")');
      ad.innerHTML =
        '<span class="nd-promo-copy">' +
          '<small>NAADIVEDA · FEATURED OIL</small>' +
          '<strong>THEE THYLAM · 100 mL</strong>' +
          '<span>₹299 · Separate delivery charge ₹70</span>' +
        '</span>' +
        '<span class="nd-promo-cta">View Product</span>';
      ad.dataset.promoSlot = String(index + 1);
      return ad;
    }

    if (sections.length) {
      slots.forEach(function (slot, index) {
        var section = sections[Math.min(slot, sections.length - 1)];
        section.insertAdjacentElement("afterend", makePromo(images[index], index));
      });
    } else {
      var footer = site.querySelector("footer");
      var promo = makePromo(images[0], 0);
      if (footer && footer.parentNode) footer.parentNode.insertBefore(promo, footer);
      else site.appendChild(promo);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();