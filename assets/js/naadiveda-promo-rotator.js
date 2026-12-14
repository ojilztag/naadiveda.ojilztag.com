/* NAADIVEDA — one clearly labelled image advertisement rotating through page positions */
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
  var content = [
    {kind:"booking",title:"Plan Your Wellness Session",detail:"Explore session details and appointment availability.",cta:"Book / Enquire",href:"/booking.html",kicker:"NAADIVEDA · PERSONAL WELLNESS"},
    {kind:"product",title:"THEE THYLAM · 100 mL",detail:"₹299 · Separate parcel / courier delivery ₹70",cta:"View Product",href:"/product.html",kicker:"NAADIVEDA · FEATURED OIL"},
    {kind:"booking",title:"Discover NAADIVEDA",detail:"Traditional oil-care perspective and personalised session information.",cta:"Explore",href:"/wellness-services.html",kicker:"NAADIVEDA · WELLNESS"},
    {kind:"product",title:"Traditional Herbal Oil Care",detail:"Explore THEE THYLAM product information and usage details.",cta:"Know More",href:"/product.html",kicker:"THEE THYLAM · PRODUCT"}
  ];
  function shuffle(items) {
    var list=items.slice();
    for(var i=list.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=list[i];list[i]=list[j];list[j]=t;}
    return list;
  }
  function makeBanner(item,image){
    var a=document.createElement("a");
    a.className="nd-campaign-banner nd-campaign-"+item.kind;
    a.href=item.href;
    a.setAttribute("aria-label","Advertisement: "+item.title+". "+item.detail);
    var img=document.createElement("img");
    img.className="nd-campaign-image";img.src=image;img.alt=item.title;
    img.loading="lazy";img.decoding="async";a.appendChild(img);
    var copy=document.createElement("span");copy.className="nd-campaign-copy";
    var kicker=document.createElement("small");kicker.className="nd-campaign-kicker";kicker.textContent=item.kicker;copy.appendChild(kicker);
    var title=document.createElement("strong");title.textContent=item.title;copy.appendChild(title);
    var detail=document.createElement("span");detail.textContent=item.detail;copy.appendChild(detail);
    a.appendChild(copy);
    var action=document.createElement("span");action.className="nd-campaign-action";action.textContent=item.cta;a.appendChild(action);
    return a;
  }
  function init(){
    var site=document.querySelector(".site")||document.body;
    if(site.querySelector(".nd-ad-rotator"))return;
    var anchors=[];
    var hero=site.querySelector(".nadi-hero, .page-masthead, .hero");
    var sections=Array.prototype.slice.call(site.querySelectorAll("main section, .site main .section, .section"))
      .filter(function(s){return !s.closest("footer")&&!s.classList.contains("nadi-hero")&&s.offsetHeight>70;});
    function addSlot(after){
      var slot=document.createElement("div");slot.className="nd-ad-slot";
      if(after&&after.parentNode)after.insertAdjacentElement("afterend",slot);
      else {var footer=site.querySelector("footer");(footer&&footer.parentNode?footer.parentNode:site).insertBefore(slot,footer||null);}
      anchors.push(slot);
    }
    if(hero)addSlot(hero);
    if(sections.length){addSlot(sections[Math.min(sections.length-1,Math.floor(sections.length/2))]);}
    var footer=site.querySelector("footer");
    if(footer&&footer.parentNode)addSlot(footer.previousElementSibling||sections[sections.length-1]||hero);
    if(!anchors.length)addSlot(null);
    anchors=anchors.filter(function(slot,i){return anchors.indexOf(slot)===i;});
    if(!anchors.length)return;
    var rotator=document.createElement("div");rotator.className="nd-ad-rotator";
    var images=shuffle(imagePool),items=shuffle(content),position=0,creative=0;
    function show(){
      var slot=anchors[position%anchors.length];
      anchors.forEach(function(s){if(s.firstChild)s.removeChild(s.firstChild);});
      slot.appendChild(makeBanner(items[creative%items.length],images[creative%images.length]));
      position=(position+1)%anchors.length;creative++;
    }
    show();
    if(anchors.length>1){window.setInterval(show,12000);}
    else {window.setInterval(function(){var slot=anchors[0];if(slot.firstChild)slot.replaceChild(makeBanner(items[creative%items.length],images[creative%images.length]),slot.firstChild);creative++;},12000);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
