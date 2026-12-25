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
    document.querySelectorAll('footer.site-footer').forEach(function(footer){
      if(footer.dataset.ndUnified==='true')return;
      footer.dataset.ndUnified='true';
      const oldLinks=Array.from(footer.querySelectorAll('a[href]'));
      const links=[];
      const seen=new Set();
      oldLinks.forEach(function(a){
        const href=a.getAttribute('href');
        const label=(a.textContent||'').replace(/\\s+/g,' ').trim();
        if(!href||!label||seen.has(href))return;
        seen.add(href);links.push({href:href,label:label});
      });
      const explore=links.filter(x=>!/(consent|comfort|boundar|declaration|health-information|safety|privacy)/i.test(x.href));
      const care=links.filter(x=>/(consent|comfort|boundar|declaration|health-information|safety|privacy)/i.test(x.href));
      function linkList(items){return items.map(function(x){return '<a href="'+x.href.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">'+x.label+'</a>';}).join('');}
      footer.innerHTML=
        '<div class="nd-footer-brand"><div class="nd-footer-brand-name">NAADIVEDA</div>'+
        '<div class="nd-footer-kicker">Traditional Wellness Centre</div>'+
        '<div class="nd-footer-tagline">Traditional Wellness · Mudra Therapy · Traditional Oil Care</div></div>'+
        '<div class="nd-footer-links">'+
        '<div><strong>Explore</strong><div>'+linkList(explore)+'</div></div>'+
        '<div><strong>Client Care &amp; Information</strong><div>'+linkList(care)+'</div></div></div>'+
        '<div class="nd-footer-product"><strong>THEE THYLAM</strong>'+
        '<div class="nd-footer-product-meta">TRADITIONAL HERBAL MASSAGE OIL</div>'+
        '<div class="nd-footer-product-meta">100 mL <span aria-hidden="true">·</span> FOR EXTERNAL USE ONLY</div></div>'+
        '<div class="nd-footer-legal"><div class="nd-copyright">© <span class="nd-copyright-year"></span> NAADIVEDA</div>'+
        '<div>OJILZTAG.COM</div><div class="nd-rights">All Rights Reserved.</div></div>';
    });
    document.querySelectorAll('.nd-copyright-year').forEach(function(el){el.textContent=String(new Date().getFullYear());});
  }

})();