/* NAADIVEDA — lightweight shuffled product promotion, one compact display per page */
(function () {
  "use strict";
  if (document.querySelector(".nd-promo-display")) return;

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

  var site = document.querySelector(".site") || document.body;
  var footer = site.querySelector("footer");
  var sections = Array.prototype.slice.call(site.querySelectorAll("section.section, .page-content, .content-section"))
    .filter(function (section) {
      return !section.closest("footer") &&
        !section.classList.contains("nadi-hero") &&
        section.offsetHeight > 80;
    });

  var ad = document.createElement("a");
  ad.className = "nd-promo-display";
  ad.href = "/product.html";
  ad.setAttribute("aria-label", "THEE THYLAM traditional herbal massage oil, 100 millilitres, 299 rupees, separate delivery charge 70 rupees. View product details.");
  ad.style.setProperty("--nd-promo-image", 'url("' + images[0] + '")');
  ad.innerHTML =
    '<span class="nd-promo-copy">' +
      '<small>NAADIVEDA · FEATURED OIL</small>' +
      '<strong>THEE THYLAM · 100 mL</strong>' +
      '<span>₹299 · Separate parcel / courier delivery ₹70</span>' +
    '</span>' +
    '<span class="nd-promo-cta">View Product</span>';

  if (sections.length > 1) {
    var min = Math.max(0, Math.floor(sections.length * 0.25));
    var max = Math.max(min, sections.length - 2);
    var slot = min + Math.floor(Math.random() * (max - min + 1));
    sections[slot].insertAdjacentElement("afterend", ad);
  } else if (footer) {
    footer.parentNode.insertBefore(ad, footer);
  } else {
    site.appendChild(ad);
  }
})();
