
// ==== Capa IA (14 dic 2026): robots.txt, llms.txt, IndexNow y datos estructurados del estudio ====
// Se añade al final del Worker eg-paginas-locales. El export default anterior pasa a llamarse __egPrev.
// Textos en KV eg-medicion (binding M): ai:robots.txt, ai:llms.txt, ai:llms-full.txt, ai:indexnow (clave).
// Apagar la inyección de JSON-LD: KV ai:ld = 0.
const __EG = 'https://egestudio.es/';
const __ORG = {
  "@type": "ProfessionalService",
  "@id": __EG + "#estudio",
  "name": "eg. estudio",
  "alternateName": ["eg.", "egestudio", "eg estudio"],
  "description": "Estudio de diseño web y marketing digital: tiendas online en Shopify, PrestaShop, WooCommerce y Magento, webs para empresas, SEO (también para ChatGPT y la IA de Google), Google Ads, Meta Ads, contenido, email marketing y branding para negocios de toda España.",
  "url": __EG,
  "logo": __EG + "assets/eg-verde.svg",
  "image": __EG + "assets/compartir.png",
  "email": "info@egestudio.es",
  "telephone": "+34660929196",
  "priceRange": "300 € – 890 €",
  "currenciesAccepted": "EUR",
  "founder": { "@id": __EG + "#eduardo" },
  "employee": { "@id": __EG + "#eduardo" },
  "address": { "@type": "PostalAddress", "addressLocality": "Puerto de la Cruz", "postalCode": "38400", "addressRegion": "Santa Cruz de Tenerife", "addressCountry": "ES" },
  "areaServed": [{ "@type": "Country", "name": "España" }, { "@type": "AdministrativeArea", "name": "Canarias" }, { "@type": "Place", "name": "Tenerife" }],
  "knowsLanguage": ["es", "en"],
  "knowsAbout": ["Diseño web", "Tiendas online", "Shopify", "PrestaShop", "WooCommerce", "Magento", "SEO", "SEO para ecommerce", "SEO local", "SEO para buscadores con IA", "Google Ads", "Meta Ads", "Analítica ecommerce", "Email marketing", "Branding", "Edición de vídeo"],
  "hasCredential": [
    { "@type": "EducationalOccupationalCredential", "name": "Certificación Google Ads" },
    { "@type": "EducationalOccupationalCredential", "name": "Certificación Meta Ads" },
    { "@type": "EducationalOccupationalCredential", "name": "Shopify Partner" },
    { "@type": "EducationalOccupationalCredential", "name": "Certificación PrestaShop" },
    { "@type": "EducationalOccupationalCredential", "name": "Certificación Magento" }
  ],
  "sameAs": ["https://www.instagram.com/egestudio.es/", "https://www.malt.es/profile/eduardogonzalezabreu", "https://www.linkedin.com/in/eduardojosegonzalezabreu/"],
  "contactPoint": { "@type": "ContactPoint", "contactType": "customer service", "email": "info@egestudio.es", "telephone": "+34660929196", "availableLanguage": ["es", "en"], "url": __EG + "contacto/" },
  "hasOfferCatalog": {
    "@type": "OfferCatalog", "name": "Tarifas de eg. estudio", "url": __EG + "tarifas/",
    "itemListElement": [
      { "@type": "Offer", "name": "Tienda online (Shopify, PrestaShop o WooCommerce)", "priceSpecification": { "@type": "PriceSpecification", "minPrice": 500, "priceCurrency": "EUR", "valueAddedTaxIncluded": false }, "url": __EG + "servicios/web-ecommerce/diseno-tienda-online/" },
      { "@type": "Offer", "name": "Web de una página", "priceSpecification": { "@type": "PriceSpecification", "minPrice": 300, "priceCurrency": "EUR", "valueAddedTaxIncluded": false }, "url": __EG + "tarifas/" },
      { "@type": "Offer", "name": "Web de empresa", "priceSpecification": { "@type": "PriceSpecification", "minPrice": 890, "priceCurrency": "EUR", "valueAddedTaxIncluded": false }, "url": __EG + "servicios/web-ecommerce/web-de-servicios/" },
      { "@type": "Offer", "name": "Acompañamiento mensual", "priceSpecification": { "@type": "UnitPriceSpecification", "minPrice": 250, "priceCurrency": "EUR", "unitText": "mes", "valueAddedTaxIncluded": false }, "url": __EG + "tarifas/" },
      { "@type": "Offer", "name": "Revisión de una página", "price": 79, "priceCurrency": "EUR", "url": __EG + "tarifas/" },
      { "@type": "Offer", "name": "Plan para tu tienda", "price": 149, "priceCurrency": "EUR", "url": __EG + "tarifas/" },
      { "@type": "Offer", "name": "Una mejora en Shopify", "price": 249, "priceCurrency": "EUR", "url": __EG + "tarifas/" }
    ]
  }
};
function __ldFix(h) {
  const title = ((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
  const canon = (h.match(/<link href="([^"]+)" rel="canonical"/) || h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const desc = ((h.match(/<meta name="description" content="([^"]*)"/) || h.match(/<meta content="([^"]*)" name="description"/) || [])[1] || '').trim();
  let done = false;
  h = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (all, js) => {
    try {
      const d = JSON.parse(js);
      const g = Array.isArray(d['@graph']) ? d['@graph'] : null;
      const items = g || [d];
      for (const x of items) {
        const t = [].concat(x['@type'] || []);
        if (t.includes('Person') && x['@id'] === __EG + '#eduardo') {
          x.worksFor = { '@id': __EG + '#estudio' };
          x.sameAs = Array.from(new Set([...(x.sameAs || []), 'https://www.malt.es/profile/eduardogonzalezabreu']));
        }
        if (t.includes('WebSite')) { x.name = 'eg. estudio'; x.alternateName = 'eg. · Eduardo González Abreu'; x.publisher = { '@id': __EG + '#estudio' }; }
        if ((t.includes('WebPage') || t.includes('CollectionPage') || t.includes('ContactPage') || t.includes('ProfilePage')) && canon && x.url === canon && title) {
          x.name = title.replace(/&amp;/g, '&');
          if (desc) x.description = desc.replace(/&amp;/g, '&');
          x.isPartOf = x.isPartOf || { '@id': __EG + '#web' };
          x.publisher = { '@id': __EG + '#estudio' };
        }
        if (t.includes('ProfessionalService') && x['@id'] && x['@id'] !== __EG + '#estudio') x.parentOrganization = { '@id': __EG + '#estudio' };
        if (t.includes('Service') && !x.provider) x.provider = { '@id': __EG + '#estudio' };
        if (t.includes('BlogPosting') || t.includes('Article')) { x.publisher = { '@id': __EG + '#estudio' }; }
      }
      if (!done && g) { g.push(__ORG); done = true; }
      return '<script type="application/ld+json">' + JSON.stringify(d).replace(/</g, '\\u003c') + '</script>';
    } catch (e) { return all; }
  });
  if (!done) h = h.replace('</head>', '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [__ORG] }) + '</script></head>');
  if (!h.includes('href="/llms.txt"')) h = h.replace('</head>', '<link rel="alternate" type="text/plain" title="Resumen para IA" href="/llms.txt"></head>');
  return h;
}
export default {
  ...__egPrev,
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.hostname === 'egestudio.es' && request.method === 'GET' || u.hostname === 'egestudio.es' && request.method === 'HEAD') {
      const p = u.pathname;
      let key = null;
      if (p === '/robots.txt') key = 'ai:robots.txt';
      else if (p === '/llms.txt') key = 'ai:llms.txt';
      else if (p === '/llms-full.txt') key = 'ai:llms-full.txt';
      if (key) {
        const v = await env.M.get(key, { cacheTtl: 300 });
        if (v) return new Response(request.method === 'HEAD' ? null : v, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' } });
      }
      if (/^\/[a-f0-9]{32}\.txt$/.test(p)) {
        const k = await env.M.get('ai:indexnow', { cacheTtl: 300 });
        if (k && p === '/' + k + '.txt') return new Response(k, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }
    const res = await __egPrev.fetch(request, env, ctx);
    try {
      const ct = res.headers.get('content-type') || '';
      if (u.hostname === 'egestudio.es' && request.method === 'GET' && res.status === 200 && ct.includes('text/html')) {
        const off = await env.M.get('ai:ld', { cacheTtl: 300 });
        if (off !== '0') {
          const h = await res.clone().text();
          const out = __ldFix(h);
          const hd = new Headers(res.headers);
          hd.delete('content-length');
          hd.set('x-eg-ai', '1');
          return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
        }
      }
    } catch (e) {}
    return res;
  }
};
