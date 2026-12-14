/* NAADIVEDA image-led campaign rotator — shuffled product and booking banners */
(function () {
  "use strict";
  var imagePool = [
    "/assets/thee-thylam-main.png",
    "/assets/thee-thylam-body-care.png",
    "/assets/thee-thylam-neck-shoulder.png",
    "/assets/thee-thylam-back-care.png",
    "/assets/thee-thylam-relaxation.png",
    "/assets/thee-thylam-muscle-care.png"
  ];
  function shuffled(items) {
    var list = items.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }
  function makeBanner(kind, image) {
    var booking = kind === "booking";
    var a = document.createElement("a");
    a.className = "nd-campaign-banner nd-campaign-" + kind;
    a.href = booking ? "/booking.html" : "/product.html";
    a.setAttribute("aria-label", booking
      ? "Explore NAADIVEDA wellness sessions and book an appointment."
      : "THEE THYLAM 100 millilitre traditional external-use oil, 299 rupees plus 70 rupees delivery. View product.");
    var img = document.createElement("img");
    img.className = "nd-campaign-image";
    img.src = image;
    img.alt = booking ? "NAADIVEDA traditional oil-care wellness session" : "THEE THYLAM traditional herbal oil";
    img.loading = "lazy";
    img.decoding = "async";
    a.appendChild(img);
    var copy = document.createElement("span");
    copy.className = "nd-campaign-copy";
    copy.innerHTML = booking
      ? '<small class="nd-campaign-kicker">NAADIVEDA · PERSONAL WELLNESS</small><strong>Plan Your Wellness Session</strong><span>Explore session details and appointment availability.</span>'
      : '<small class="nd-campaign-kicker">NAADIVEDA · FEATURED OIL</small><strong>THEE THYLAM · 100 mL</strong><span>₹299 · Separate parcel / courier delivery ₹70</span>';
    a.appendChild(copy);
    var action = document.createElement("span");
    action.className = "nd-campaign-action";
    action.textContent = booking ? "Book / Enquire" : "View Product";
    a.appendChild(action);
    return a;
  }
  function init() {
    var site = document.querySelector(".site") || document.body;
    if (site.querySelector(".nd-campaign-banner")) return;
    var images = shuffled(imagePool);
    var isHome = !!site.querySelector(".nadi-hero") && !!site.querySelector(".home-feature-grid");
    if (isHome) {
      var intro = site.querySelector(".home-intro-card");
      var grid = site.querySelector(".home-feature-grid");
      if (intro) intro.insertAdjacentElement("afterend", makeBanner("booking", images[0]));
      if (grid) grid.insertAdjacentElement("afterend", makeBanner("product", images[1]));
      return;
    }
    var page = location.pathname.toLowerCase();
    var sections = Array.prototype.slice.call(site.querySelectorAll("main section, .site main .section, .page-content section, .content-section"))
      .filter(function (section) {
        return !section.closest("footer") && !section.classList.contains("nadi-hero") && section.offsetHeight > 80;
      });
    if (page.indexOf("booking.html") !== -1) {
      var first = sections[0];
      var second = sections[Math.max(0, Math.floor(sections.length / 2))];
      if (first) first.insertAdjacentElement("afterend", makeBanner("product", images[0]));
      if (second && second !== first) second.insertAdjacentElement("afterend", makeBanner("booking", images[1]));
      return;
    }
    if (sections.length >= 2) {
      var one = Math.min(sections.length - 1, Math.floor(sections.length / 3));
      var two = Math.min(sections.length - 1, Math.floor((sections.length * 2) / 3));
      sections[one].insertAdjacentElement("afterend", makeBanner("booking", images[0]));
      sections[two].insertAdjacentElement("afterend", makeBanner("product", images[1]));
    } else {
      var footer = site.querySelector("footer");
      var main = site.querySelector("main");
      var parent = footer && footer.parentNode ? footer.parentNode : (main || site);
      parent.insertBefore(makeBanner("booking", images[0]), footer || null);
      parent.insertBefore(makeBanner("product", images[1]), footer || null);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
