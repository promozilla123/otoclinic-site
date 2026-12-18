/* Disabled unless configured AND explicitly granted by a consent interface. */
(()=>{
  let config=null,consent=false,started=false;
  const local=['localhost','127.0.0.1'].includes(location.hostname);
  const cleanLocation=()=>location.origin+location.pathname;
  const loadScript=src=>{const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s);};
  const start=()=>{
    if(local||!config||!consent||started||config.enabled!==true||location.hostname!==config.productionHost)return;
    if(config.mode==='ga4'&&/^G-[A-Z0-9]+$/.test(config.ga4Id)&&config.ga4Id!=='PENDENTE'){
      started=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('js',new Date());window.gtag('config',config.ga4Id,{page_location:cleanLocation(),page_referrer:document.referrer?new URL(document.referrer).origin:'',send_page_view:true});
      loadScript('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(config.ga4Id));
    }else if(config.mode==='gtm'&&/^GTM-[A-Z0-9]+$/.test(config.gtmId)){
      started=true;window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js',page_location:cleanLocation()});
      loadScript('https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(config.gtmId));
    }
  };
  window.otoclinicSetConsent=granted=>{consent=granted===true;if(config?.mode==='ga4')window['ga-disable-'+config.ga4Id]=!consent;start();};
  const track=(event,position)=>{if(!consent||!started)return;const params={page_path:location.pathname,cta_position:position};if(config.mode==='ga4')window.gtag('event',event,params);else window.dataLayer.push({event,...params});};
  fetch('/integrations.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(c=>{config=c;start()}).catch(()=>{});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href'),position=a.closest('.whatsapp-prompt')?'scroll_popup':a.closest('header')?'header':a.closest('footer')?'footer':'content';let event=null;
    if(/^https:\/\/(api\.whatsapp\.com|wa\.me)\//.test(href))event='click_whatsapp';else if(href.startsWith('tel:'))event='click_phone';else if(href.startsWith('mailto:'))event='click_email';else if(href.includes('google.com/maps'))event='click_directions';else if(/\.(pdf|zip)(?:[?#]|$)/i.test(href))event='file_download';if(event)track(event,position);
  });
  document.querySelector('#contact')?.addEventListener('submit',()=>track('form_whatsapp_continue','contact_form'));
})();
/* Aviso de cookies da Otoclinic (v2).
   Só chama otoclinicSetConsent(true) depois que o visitante aceita.
   Enquanto a barra está aberta, o popup do WhatsApp fica acima dela.
   Para reabrir a escolha, use um link com href="#preferencias-cookies". */
(()=>{
  const KEY='otoclinic-cookie-consent';
  const POLICY='/politica-de-privacidade/';
  const read=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
  const save=v=>{try{localStorage.setItem(KEY,v)}catch(e){}};
  const setConsent=v=>{if(typeof window.otoclinicSetConsent==='function')window.otoclinicSetConsent(v);};
 
  const clearTrackingCookies=()=>{
    const host=location.hostname;
    document.cookie.split(';').forEach(c=>{
      const name=c.split('=')[0].trim();
      if(!/^(_ga|_gid|_gat|_gcl|_fb)/.test(name))return;
      ['',host,'.'+host].forEach(d=>{
        document.cookie=name+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+(d?'; domain='+d:'');
      });
    });
  };
 
  const CSS=[
    '.oto-cookie{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#0a5a3c;color:#fff;font:inherit;font-size:15px;line-height:1.5}',
    '.oto-cookie__in{max-width:1100px;margin:0 auto;padding:14px 20px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 28px}',
    '.oto-cookie p{margin:0;flex:1 1 380px;max-width:64ch}',
    '.oto-cookie a{color:#fff;text-decoration:underline;text-underline-offset:2px}',
    '.oto-cookie__btns{display:flex;gap:10px;flex:0 0 auto}',
    '.oto-cookie button{font:inherit;font-weight:600;min-width:112px;padding:10px 18px;border:2px solid #fff;border-radius:4px;background:transparent;color:#fff;cursor:pointer}',
    '.oto-cookie button[data-v="granted"]{background:#fff;color:#0a5a3c}',
    '.oto-cookie button:focus-visible,.oto-cookie a:focus-visible{outline:3px solid #fff;outline-offset:3px}',
    '.oto-cookie-open .whatsapp-prompt{translate:0 calc(var(--oto-cookie-h,0px)*-1 - 8px)!important}',
    '@media (max-width:560px){.oto-cookie{font-size:14px}.oto-cookie__in{padding:12px 16px;gap:10px}.oto-cookie__btns{width:100%}.oto-cookie button{flex:1;padding:9px 14px}}'
  ].join('');
 
  let box=null;
 
  const syncHeight=()=>{
    if(box)document.documentElement.style.setProperty('--oto-cookie-h',box.offsetHeight+'px');
  };
 
  const hide=()=>{
    if(box){box.remove();box=null;}
    document.body.classList.remove('oto-cookie-open');
    document.documentElement.style.removeProperty('--oto-cookie-h');
    window.removeEventListener('resize',syncHeight);
  };
 
  const decide=value=>{
    const before=read();
    save(value);
    hide();
    if(value==='granted'){
      setConsent(true);
    }else{
      clearTrackingCookies();
      if(before==='granted')location.reload();
    }
  };
 
  const show=()=>{
    if(box)return;
    if(!document.getElementById('oto-cookie-style')){
      const st=document.createElement('style');
      st.id='oto-cookie-style';
      st.textContent=CSS;
      document.head.append(st);
    }
    box=document.createElement('div');
    box.className='oto-cookie';
    box.setAttribute('role','region');
    box.setAttribute('aria-label','Aviso de cookies');
    box.innerHTML='<div class="oto-cookie__in"><p>Usamos cookies do Google e da Meta para medir as visitas e o resultado dos nossos anúncios. Eles só são ativados se você aceitar. Veja os detalhes na <a href="'+POLICY+'">Política de Privacidade</a>.</p><div class="oto-cookie__btns"><button type="button" data-v="denied">Recusar</button><button type="button" data-v="granted">Aceitar</button></div></div>';
    box.addEventListener('click',e=>{
      const b=e.target.closest('button[data-v]');
      if(b)decide(b.dataset.v);
    });
    document.body.append(box);
    document.body.classList.add('oto-cookie-open');
    syncHeight();
    requestAnimationFrame(syncHeight);
    window.addEventListener('resize',syncHeight);
  };
 
  const init=()=>{
    const v=read();
    if(v==='granted')setConsent(true);
    else if(v!=='denied')show();
  };
 
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href="#preferencias-cookies"]');
    if(a){e.preventDefault();show();}
  });
 
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();