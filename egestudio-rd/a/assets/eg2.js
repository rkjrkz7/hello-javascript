{
const d=document,b=d.body;
const bt=d.querySelector('.burger');
if(bt)bt.addEventListener('click',()=>{const o=b.classList.toggle('menu-open');bt.setAttribute('aria-expanded',o)});
d.addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu-open')){b.classList.remove('menu-open');bt&&bt.setAttribute('aria-expanded','false')}});
d.querySelectorAll('.ft .col h4').forEach(h=>h.addEventListener('click',()=>h.parentElement.classList.toggle('op')));
const els=d.querySelectorAll('.rv');
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(el=>io.observe(el))}else els.forEach(el=>el.classList.add('in'));
d.querySelectorAll('[data-rail]').forEach(nav=>{const r=d.getElementById(nav.dataset.rail);const step=()=>r.firstElementChild.getBoundingClientRect().width+20;
 nav.querySelector('.p').addEventListener('click',()=>r.scrollBy({left:-step(),behavior:'smooth'}));
 nav.querySelector('.n').addEventListener('click',()=>r.scrollBy({left:step(),behavior:'smooth'}));
 r.addEventListener('keydown',e=>{if(e.key==='ArrowRight')r.scrollBy({left:step(),behavior:'smooth'});if(e.key==='ArrowLeft')r.scrollBy({left:-step(),behavior:'smooth'})});});

}
{
const f=document.getElementById('consulta');
if(f){
 const SV=['consultoria-diseno','consultoria-ecommerce','analitica-roas','customer-journey','segmentacion-publicos','herramientas-digitales','consultoria-seo','google-ads','meta-ads','campanas-digitales','estrategia-de-contenidos','diseno-redes-sociales','mejora-tienda-online','web-de-servicios','diseno-ux-ui','branding','mentoria-diseno','mentoria-ecommerce','mentoria-ia','formacion-equipos','revision-una-pagina','presentacion-comercial','ficha-producto','seo-shopify','diseno-tienda-online','implantacion-ia','acompanamiento-mensual','seo-local','auditoria-seo','seo-wordpress','seo-woocommerce','seo-prestashop','seo-magento'];
 const q=new URLSearchParams(location.search).get('servicio');
 if(q&&SV.includes(q)){let r=f.querySelector(`input[name=servicio][value="${q}"]`);if(!r){const l=document.createElement('label');l.innerHTML='<input type="radio" name="servicio"><span></span>';r=l.querySelector('input');r.value=q;l.querySelector('span').textContent=q.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());f.querySelector('.chips').prepend(l)}r.checked=true}
 const st=document.getElementById('qs'),bt=f.querySelector('[type=submit]');let busy=false,lb,lk;
 f.addEventListener('submit',async e=>{e.preventDefault();e.stopImmediatePropagation();if(busy||!f.reportValidity())return;
  const el=f.elements,p={nombre:el.nombre.value.trim(),email:el.email.value.trim(),mensaje:el.mensaje.value.trim(),servicio:(f.querySelector('input[name=servicio]:checked')||{}).value||'',website:el.website.value};
  if(location.protocol!=='https:'||!/egestudio\.es$/.test(location.hostname)){st.textContent='Vista previa: aquí el formulario no envía. En egestudio.es enviará la consulta.';return}
  const b=JSON.stringify(p);if(b!==lb){lb=b;lk=crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()}
  busy=true;bt.textContent='Enviando…';st.textContent='';
  try{const r=await fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':lk},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',body:b});
   if(r.status===429){st.textContent='Has hecho varios intentos seguidos. Espera un momento y vuelve a enviarlo.';return}
   if(r.status===400||r.status===422){st.textContent='Revisa tu nombre, el correo y el mensaje.';return}
   const j=await r.json();if(!j.ok||!/^EG-[0-9A-F]{16}$/.test(j.referencia))throw 0;
   f.querySelector('.fs').hidden=true;const ok=f.querySelector('.ok');ok.hidden=false;document.getElementById('qr').textContent=j.referencia;ok.focus();
   document.dispatchEvent(new CustomEvent('eg:consulta-recibida',{detail:{referencia:j.referencia}}));
  }catch(x){st.innerHTML='No he podido confirmar el envío. Tu texto sigue aquí. También puedes escribir a <a href="mailto:info@egestudio.es">info@egestudio.es</a> o por WhatsApp.'}
  finally{busy=false;bt.textContent='Enviar consulta'}},true);
}
}
