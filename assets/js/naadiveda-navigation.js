/* NAADIVEDA shared responsive navigation */
(function(){
  'use strict';
  function init(){
    const button=document.querySelector('.menu-toggle');
    const menu=document.querySelector('.main-nav');
    const header=document.querySelector('.site-header');
    if(!button||!menu||!header||button.dataset.ndReady==='true')return;
    button.dataset.ndReady='true';
    if(!menu.id){menu.id='main-menu';button.setAttribute('aria-controls',menu.id);}
    const icon=button.querySelector('.menu-icon');
    const label=button.querySelector('span:not(.menu-icon)');
    function syncHeight(){
      const height=Math.ceil(header.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--nd-header-height',height+'px');
    }
    function setOpen(open){
      syncHeight();
      menu.classList.toggle('menu-open',open);
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
      if(icon)icon.textContent=open?'✕':'☰';
      if(label)label.textContent=open?'CLOSE':'MENU';
    }
    setOpen(false);
    button.addEventListener('click',function(){setOpen(button.getAttribute('aria-expanded')!=='true');});
    menu.addEventListener('click',function(event){if(event.target.closest('a'))setOpen(false);});
    document.addEventListener('keydown',function(event){if(event.key==='Escape')setOpen(false);});
    document.addEventListener('click',function(event){
      if(button.getAttribute('aria-expanded')==='true'&&!menu.contains(event.target)&&!button.contains(event.target))setOpen(false);
    });
    window.addEventListener('resize',syncHeight,{passive:true});
    window.addEventListener('orientationchange',syncHeight,{passive:true});
    syncHeight();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){init();initFooter();},{once:true});else{init();initFooter();}

  function initFooter(){
    const explore=[
      ['index.html','Home'],['about.html','About NAADIVEDA'],
      ['wellness-services.html','Wellness Services'],['treatments.html','Treatments & Oil Care'],
      ['mudra-acupressure.html','Mudra Therapy & Acupressure'],
      ['pressure-points.html','Pressure Points Awareness'],
      ['pain-information.html','Nadi & Nerve Information'],
      ['stress-anxiety.html','Stress & Anxiety Awareness'],
      ['product.html','THEE THYLAM'],['order.html','Order THEE THYLAM'],
      ['booking.html','Appointments & Booking'],['contact.html','Contact']
    ];
    const client=[
      ['consent.html','Consent & Client Policy'],
      ['client-comfort.html','Client Comfort'],
      ['body-contact-boundaries.html','Body Contact Boundaries'],
      ['client-declaration.html','Client Declaration'],
      ['session-consent.html','Session Consent'],
      ['health-information.html','Health Information'],
      ['safety.html','Safety & When to Postpone'],
      ['privacy.html','Privacy & Confidentiality']
    ];
    function list(items){
      return '<ul class="nd-footer-list">'+items.map(function(item){
        return '<li><a href="'+item[0]+'">'+item[1]+'</a></li>';
      }).join('')+'</ul>';
    }
    document.querySelectorAll('footer').forEach(function(footer){
      footer.classList.add('site-footer');
      footer.setAttribute('role','contentinfo');
      footer.innerHTML=
        '<div class="nd-footer-brand">'+
          '<div class="nd-footer-brand-name">NAADIVEDA</div>'+
          '<div class="nd-footer-kicker">Traditional Wellness Centre</div>'+
          '<div class="nd-footer-tagline">Traditional Wellness · Mudra Therapy · Nadi Awareness · Traditional Oil Care</div>'+
        '</div>'+
        '<div class="nd-footer-links">'+
          '<div><strong>Explore</strong><div>'+list(explore)+'</div></div>'+
          '<div><strong>Client Care &amp; Information</strong><div>'+list(client)+'</div></div>'+
        '</div>'+
        '<div class="nd-footer-product">'+
          '<strong>THEE THYLAM</strong>'+
          '<div class="nd-footer-product-meta">TRADITIONAL HERBAL MASSAGE OIL</div>'+
          '<div class="nd-footer-product-meta">100 mL · FOR EXTERNAL USE ONLY</div>'+
        '</div>'+
        '<div class="nd-footer-legal">'+
          '<div class="nd-copyright">© <span class="nd-copyright-year"></span> NAADIVEDA BY OJILZTAG.COM</div>'+
        '</div>';
    });
    document.querySelectorAll('.nd-copyright-year').forEach(function(el){
      el.textContent=String(new Date().getFullYear());
    });
  }

})();