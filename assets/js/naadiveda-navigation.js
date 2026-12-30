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
      footer.setAttribute('role','contentinfo');
      const explore=footer.querySelector('.nd-footer-links>div .nd-footer-list');
      if(explore&&!explore.querySelector('a[href="service-travel-policy.html"]')){
        const item=document.createElement('li');
        const link=document.createElement('a');
        link.href='service-travel-policy.html';
        link.textContent='Service & Travel Policy';
        item.appendChild(link);
        explore.appendChild(item);
      }
    });
    document.querySelectorAll('.main-nav').forEach(function(menu){
      if(!menu.querySelector('a[href="service-travel-policy.html"]')){
        const link=document.createElement('a');
        link.href='service-travel-policy.html';
        link.textContent='Service Policy';
        menu.appendChild(link);
      }
      if(!menu.querySelector('a[href="product.html#thee-thylam"]')){
        const link=document.createElement('a');
        link.href='product.html#thee-thylam';
        link.textContent='THEE THYLAM';
        link.className='nav-thee-thylam';
        menu.appendChild(link);
      }
    });
    document.querySelectorAll('footer.site-footer .nd-footer-links>div .nd-footer-list').forEach(function(list){
      if(!list.querySelector('a[href="product.html#thee-thylam"]')){
        const item=document.createElement('li');
        const link=document.createElement('a');
        link.href='product.html#thee-thylam';
        link.textContent='THEE THYLAM';
        item.appendChild(link);
        list.appendChild(item);
      }
    });
  }

})();