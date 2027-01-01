(function(){
// Revisa un PDF sin enviarlo a ningún sitio. Necesita pdf-lib (global PDFLib).
async function revisarPDF(bytes, avance) {
  var L = PDFLib, N = L.PDFName, MM = 25.4 / 72;
  var doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  if (doc.isEncrypted) { var x = new Error("cifrado"); x.cifrado = true; throw x; }
  var ctx = doc.context, pags = doc.getPages(), fuentes = {}, fuentesVistas = new Map(), R = { paginas: [], fuentes: [], tintas: {}, rgbVector: [], salida: "" };
  var ver = function (o) { return o instanceof L.PDFRef ? ctx.lookup(o) : o; };
  var dic = function (o) { o = ver(o); return o && o.dict ? o.dict : o instanceof L.PDFDict ? o : null; };
  var get = function (d, k) { return d ? ver(d.get(N.of(k))) : undefined; };
  var nom = function (o) { return o instanceof L.PDFName ? o.decodeText() : ""; };
  var num = function (o) { o = ver(o); return o instanceof L.PDFNumber ? o.asNumber() : 0; };
  var nums = function (a) { a = ver(a); return a instanceof L.PDFArray ? a.asArray().map(num) : null; };
  var mul = function (a, b) { return [a[0]*b[0]+a[1]*b[2], a[0]*b[1]+a[1]*b[3], a[2]*b[0]+a[3]*b[2], a[2]*b[1]+a[3]*b[3], a[4]*b[0]+a[5]*b[2]+b[4], a[4]*b[1]+a[5]*b[3]+b[5]]; };
  function caja(pg, k) {
    var d = pg.node, r;
    while (d && !(r = nums(d.get(N.of(k))))) { if (k != "MediaBox" && k != "CropBox") break; d = ver(d.get(N.of("Parent"))); }
    return r && r.length == 4 ? [Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.max(r[0], r[2]), Math.max(r[1], r[3])] : null;
  }
  // Devuelve {t: tipo, n: nombres de tintas planas}
  function color(o, res, prof) {
    o = ver(o); prof = prof || 0; if (prof > 5 || !o) return { t: "?", n: [] };
    if (o instanceof L.PDFName) {
      var s = nom(o); if (/^(DeviceRGB|RGB|CalRGB)$/.test(s)) return { t: "rgb", n: [] };
      if (/^(DeviceCMYK|CMYK)$/.test(s)) return { t: "cmyk", n: [] }; if (/^(DeviceGray|G|CalGray)$/.test(s)) return { t: "gris", n: [] };
      if (s == "Pattern") return { t: "?", n: [] };
      var c = get(get(res, "ColorSpace"), s); return c ? color(c, res, prof + 1) : { t: "?", n: [] };
    }
    if (!(o instanceof L.PDFArray)) return { t: "?", n: [] };
    var k = nom(ver(o.get(0)));
    if (k == "ICCBased") { var c3 = num(get(dic(o.get(1)), "N")); return { t: c3 == 3 ? "rgb" : c3 == 4 ? "cmyk" : "gris", n: [] }; }
    if (k == "CalRGB" || k == "Lab") return { t: k == "Lab" ? "lab" : "rgb", n: [] };
    if (k == "CalGray") return { t: "gris", n: [] };
    if (k == "Indexed" || k == "I") return color(o.get(1), res, prof + 1);
    if (k == "Separation" || k == "DeviceN") {
      var q = ver(o.get(1)), l = k == "DeviceN" ? q.asArray().map(function (z) { return nom(ver(z)); }) : [nom(q)];
      return { t: "plana", n: l.filter(function (z) { return !/^(All|None|Cyan|Magenta|Yellow|Black)$/.test(z); }) };
    }
    return o.size() == 1 ? color(o.get(0), res, prof + 1) : { t: "?", n: [] };
  }
  function bytesDe(s) {
    s = ver(s); if (!s) return new Uint8Array(0);
    if (s instanceof L.PDFRawStream) return L.decodePDFRawStream(s).decode();
    return s.getUnencodedContents ? s.getUnencodedContents() : s.getContents();
  }
  function mirarFuente(res, k) {
    var d = dic(get(get(res, "Font"), k)); if (!d || fuentesVistas.has(d)) return; fuentesVistas.set(d, 1);
    var t = nom(get(d, "Subtype")), n = nom(get(d, "BaseFont")).replace(/^[A-Z]{6}\+/, "") || "sin nombre"; if (t == "Type3") return;
    if (t == "Type0") { var h = get(d, "DescendantFonts"); d = h ? dic(h.get(0)) : null; }
    var fd = dic(get(d, "FontDescriptor")), ok = fd && (fd.get(N.of("FontFile")) || fd.get(N.of("FontFile2")) || fd.get(N.of("FontFile3")));
    fuentes[n] = fuentes[n] === false ? false : !!ok;
  }
  var blanco = function (c) { return c == 32 || c == 10 || c == 13 || c == 9 || c == 12 || c == 0; }, corte = function (c) { return blanco(c) || c == 40 || c == 41 || c == 60 || c == 62 || c == 91 || c == 93 || c == 123 || c == 125 || c == 47 || c == 37; };
  function pintar(b, res, m0, pag, n, prof, gs0) {
    if (prof > 12) return;
    var g = gs0 || { m: m0, f: { t: "gris", n: [] }, s: { t: "gris", n: [] }, op: false, OP: false, tr: 0 }; g = Object.assign({}, g, { m: m0 });
    var pila = [], a = [], i = 0, T = b.length, c, j, s;
    var usa = function (col, sobre) {
      if (col.t == "rgb" && R.rgbVector.indexOf(n) < 0) R.rgbVector.push(n);
      col.n.forEach(function (z) { var t = R.tintas[z] || (R.tintas[z] = { paginas: [], sin: 0, con: 0 }); if (t.paginas.indexOf(n) < 0) t.paginas.push(n); sobre ? t.con++ : t.sin++; });
    };
    var imagen = function (w, h, col, mask) {
      var M = g.m, ax = Math.hypot(M[0], M[1]), ay = Math.hypot(M[2], M[3]); if (ax < 1 || ay < 1 || w < 2 || h < 2) return;
      if (mask) return usa(g.f, g.op);
      var xs = [M[4], M[4]+M[0], M[4]+M[2], M[4]+M[0]+M[2]], ys = [M[5], M[5]+M[1], M[5]+M[3], M[5]+M[1]+M[3]];
      pag.imagenes.push({ ppp: Math.round(Math.min(w / ax, h / ay) * 72), t: col.t, caja: [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)] });
      if (col.n.length) usa({ t: "plana", n: col.n }, g.op);
    };
    while (i < T) {
      c = b[i];
      if (blanco(c)) { i++; continue; }
      if (c == 37) { while (i < T && b[i] != 10 && b[i] != 13) i++; continue; }
      if (c == 40) { var p = 1; i++; while (i < T && p) { if (b[i] == 92) i++; else if (b[i] == 40) p++; else if (b[i] == 41) p--; i++; } a.push(""); continue; }
      if (c == 60 && b[i+1] != 60) { while (i < T && b[i] != 62) i++; i++; a.push(""); continue; }
      if (c == 60 || c == 62) { i += 2; continue; }
      if (c == 91 || c == 93 || c == 123 || c == 125 || c == 41) { i++; continue; }
      j = i + 1; while (j < T && !corte(b[j])) j++;
      s = ""; for (var z = i; z < j; z++) s += String.fromCharCode(b[z]); i = j;
      if (c == 47) { a.push("/" + s.slice(1).replace(/#([0-9a-fA-F]{2})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })); continue; }
      if (/^[-+.\d]/.test(s)) { a.push(parseFloat(s)); continue; }
      var u = a[a.length - 1], nm = typeof u == "string" ? u.slice(1) : "";
      switch (s) {
        case "q": pila.push(Object.assign({}, g)); break;
        case "Q": if (pila.length) g = pila.pop(); break;
        case "cm": g.m = mul(a.slice(-6), g.m); break;
        case "g": g.f = { t: "gris", n: [] }; break; case "G": g.s = { t: "gris", n: [] }; break;
        case "rg": g.f = { t: "rgb", n: [] }; break; case "RG": g.s = { t: "rgb", n: [] }; break;
        case "k": g.f = { t: "cmyk", n: [] }; break; case "K": g.s = { t: "cmyk", n: [] }; break;
        case "cs": g.f = color(N.of(nm), res); break; case "CS": g.s = color(N.of(nm), res); break;
        case "Tr": g.tr = u; break; case "Tf": g.letra = a.length > 1 ? String(a[a.length-2]).slice(1) : ""; g.lres = res; break;
        case "gs": var e = dic(get(get(res, "ExtGState"), nm)); if (e) { var O = get(e, "OP"), o = get(e, "op"); if (O) { g.OP = O.asBoolean(); g.op = o ? o.asBoolean() : g.OP; } else if (o) g.op = o.asBoolean(); } break;
        case "f": case "F": case "f*": usa(g.f, g.op); break;
        case "S": case "s": usa(g.s, g.OP); break;
        case "B": case "B*": case "b": case "b*": usa(g.f, g.op); usa(g.s, g.OP); break;
        case "Tj": case "TJ": case "'": case '"': if (g.tr != 3 && g.tr != 7) { if (g.letra) mirarFuente(g.lres, g.letra); if (g.tr % 4 != 1) usa(g.f, g.op); if (g.tr % 4 == 1 || g.tr % 4 == 2) usa(g.s, g.OP); } break;
        case "Do": var xo = ver(get(get(res, "XObject"), nm)), xd = dic(xo); if (!xd) break;
          if (nom(get(xd, "Subtype")) == "Image") { var ms = get(xd, "ImageMask"); imagen(num(get(xd, "Width")), num(get(xd, "Height")), color(get(xd, "ColorSpace"), res), ms && ms.asBoolean && ms.asBoolean()); }
          else if (nom(get(xd, "Subtype")) == "Form") pintar(bytesDe(xo), dic(get(xd, "Resources")) || res, mul(nums(xd.get(N.of("Matrix"))) || [1,0,0,1,0,0], g.m), pag, n, prof + 1, g); break;
        case "BI": var k = i; while (k < T - 3 && !(blanco(b[k]) && b[k+1] == 69 && b[k+2] == 73 && (k + 3 >= T || blanco(b[k+3])))) k++; i = k + 3; break;
      }
      a = [];
    }
  }
  for (var n = 1; n <= pags.length; n++) {
    var pg = pags[n-1], M = caja(pg, "MediaBox") || [0, 0, 595.28, 841.89], C = caja(pg, "CropBox") || M, T = caja(pg, "TrimBox"), B = caja(pg, "BleedBox") || C, F = T || C;
    var gira = pg.getRotation().angle % 180 != 0, un = num(pg.node.get(N.of("UserUnit"))) || 1, w = (F[2]-F[0]) * MM * un, h = (F[3]-F[1]) * MM * un;
    var pag = { n: n, ancho: gira ? h : w, alto: gira ? w : h, declara: !!T && (Math.abs(T[2]-T[0]-M[2]+M[0]) > .5 || Math.abs(T[3]-T[1]-M[3]+M[1]) > .5), media: M, corte: F, sangre: B, angulo: pg.getRotation().angle, imagenes: [] };
    pag.sangrado = T ? Math.max(0, Math.min(F[0]-B[0], F[1]-B[1], B[2]-F[2], B[3]-F[3]) * MM * un) : 0;
    var cs = ver(pg.node.get(N.of("Contents"))), trozos = cs instanceof L.PDFArray ? cs.asArray().map(bytesDe) : cs ? [bytesDe(cs)] : [], tot = trozos.reduce(function (s, t) { return s + t.length + 1; }, 0), todo = new Uint8Array(tot), pos = 0;
    trozos.forEach(function (t) { todo.set(t, pos); pos += t.length; todo[pos++] = 10; });
    var rs, d = pg.node; while (d && !(rs = dic(d.get(N.of("Resources"))))) d = ver(d.get(N.of("Parent")));
    pintar(todo, rs, [1,0,0,1,0,0], pag, n, 0);
    if (un != 1) pag.imagenes.forEach(function (q) { q.ppp = Math.round(q.ppp / un); });
    R.paginas.push(pag); if (avance && n % 4 == 0) { avance(n, pags.length); await new Promise(function (r) { setTimeout(r); }); }
  }
  R.fuentes = Object.keys(fuentes).map(function (k) { return { nombre: k, ok: fuentes[k] }; });
  var oi = get(doc.catalog, "OutputIntents"), od = oi && dic(oi.get(0)), oc = od && get(od, "OutputConditionIdentifier"); R.salida = oc && oc.decodeText ? oc.decodeText() : "";
  return R;
}

(function(){
var $=function(i){return document.getElementById(i)},R=null,pagina=0,AC=/troquel|corte|cut|die|kiss|hendido|pliegue|fold|crease|perfor|barniz|uvi?\b|varnish|spot ?uv|relieve|emboss|stamping|foil|blanco|white/i;
var nf=function(n,d){return n.toLocaleString("es-ES",{maximumFractionDigits:d||0})},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function lista(a){a=a.slice().sort(function(x,y){return x-y});var t=a.slice(0,8).join(", ")+(a.length>8?" y "+(a.length-8)+" más":"");return (a.length>1?"las páginas ":"la página ")+t}
function nombres(a){return a.slice(0,5).map(esc).join(", ")+(a.length>5?" y "+(a.length-5)+" más":"")}
function informe(){var f=[],P=R.paginas,a=P[0],dist=P.filter(function(p){return Math.abs(p.ancho-a.ancho)>.5||Math.abs(p.alto-a.alto)>.5}).map(function(p){return p.n});
var med=nf(a.ancho,1)+" × "+nf(a.alto,1)+" mm";
f.push(dist.length?["r","Medida","La primera página mide "+med+", pero hay otra medida en "+lista(dist)+".","Si es una cubierta o un desplegable, es normal. Si no, corrígelo."]:["b","Medida",med+(P.length>1?", igual en las "+P.length+" páginas.":"."),"Compárala con lo que has encargado."]);
var s2=P.filter(function(p){return p.sangrado<1.95}).map(function(p){return p.n}),s3=P.filter(function(p){return p.sangrado<2.9}).map(function(p){return p.n}),mn=Math.min.apply(0,P.map(function(p){return p.sangrado}));
f.push(s2.length?["m","Sangrado",(mn<.05?"El PDF no indica sangrado":"Solo hay "+nf(mn,1)+" mm de sangrado")+(P.length>1?" en "+lista(s2):"")+".","Si alguna foto o color llega al borde, amplíalo 3 mm por fuera y expórtalo con «Usar configuración de sangrado del documento»."]:s3.length?["r","Sangrado","Hay "+nf(mn,1)+" mm. Muchas imprentas piden 3.","Pregunta antes de enviarlo."]:["b","Sangrado",nf(mn,1)+" mm por cada lado, como mínimo.","Comprueba que las fotos y los fondos lleguen hasta ahí."]);
var im=[];P.forEach(function(p){p.imagenes.forEach(function(q){im.push({n:p.n,q:q})})});
var baja=im.filter(function(x){return x.q.ppp<150}),justa=im.filter(function(x){return x.q.ppp>=150&&x.q.ppp<250}),pp=function(a){return a.map(function(x){return x.n}).filter(function(v,i,l){return l.indexOf(v)==i})};
if(!im.length)f.push(["b","Imágenes","No hay fotos.","Todo es texto o dibujo vectorial, que se imprime nítido a cualquier tamaño."]);
else if(baja.length)f.push(["m","Imágenes",(baja.length>1?baja.length+" imágenes se verán borrosas":"Una imagen se verá borrosa")+": "+(baja.length>1?"la peor está":"está")+" a "+Math.min.apply(0,baja.map(function(x){return x.q.ppp}))+" ppp. Mira "+lista(pp(baja))+".","Usa el original más grande que tengas o ponla más pequeña. Agrandarla con un programa no recupera el detalle."]);
else if(justa.length)f.push(["r","Imágenes",(justa.length>1?justa.length+" imágenes van justas":"Una imagen va justa")+", con "+Math.min.apply(0,justa.map(function(x){return x.q.ppp}))+" ppp. Mira "+lista(pp(justa))+".","Para un cartel que se ve de lejos vale. Para un catálogo, mejor 300."]);
else f.push(["b","Imágenes",(im.length>1?"Las "+im.length+" imágenes pasan":"La imagen pasa")+" de 250 ppp a su tamaño final.",""]);
var rg=pp(im.filter(function(x){return x.q.t=="rgb"}).concat(R.rgbVector.map(function(n){return{n:n}})));
f.push(rg.length?["r","Color","Hay color RGB en "+lista(rg)+".","La imprenta lo pasará a CMYK y los tonos muy vivos se apagarán. Conviértelo tú y mira el resultado antes, salvo que te pidan RGB."]:["b","Color","No hay color RGB.",R.salida?"Perfil de salida: "+esc(R.salida)+".":""]);
var fm=R.fuentes.filter(function(x){return!x.ok}).map(function(x){return x.nombre});
f.push(fm.length?["m","Letras",(fm.length>1?"Faltan "+fm.length+" tipografías":"Falta una tipografía")+" dentro del PDF: "+nombres(fm)+".","La imprenta la sustituirá por otra. Vuelve a exportar con las fuentes incrustadas o traza el texto."]:["b","Letras",R.fuentes.length?"Todas las tipografías van dentro del PDF.":"No hay texto editable.",R.fuentes.length?"":"Está trazado o forma parte de una imagen."]);
var tn=Object.keys(R.tintas),ac=tn.filter(function(t){return AC.test(t)}),ot=tn.filter(function(t){return!AC.test(t)}),mal=ac.filter(function(t){return R.tintas[t].sin});
if(ac.length)f.push(mal.length?["m","Troquel y acabados",mal.slice(0,4).map(function(t){return"«"+esc(t)+"»"}).join(mal.length==2?" y ":", ")+" "+(mal.length>1?"no están":"no está")+" en sobreimpresión.","Dejará un hueco blanco en el diseño de debajo. En Illustrator, selecciónalo y marca Sobreimprimir en Ventana > Atributos."]:["b","Troquel y acabados",ac.slice(0,4).map(function(t){return"«"+esc(t)+"»"}).join(ac.length==2?" y ":", ")+" "+(ac.length>1?"van":"va")+" en tinta plana y en sobreimpresión.","Confirma con la imprenta que el nombre de la tinta es el que usan."]);
if(ot.length)f.push(["r","Tintas planas",(ot.length>1?"Hay "+ot.length+": ":"Hay una: ")+nombres(ot)+".","Cada tinta plana puede ser una plancha más, y se paga. Si no la has pedido, pásala a CMYK."]);
return f}
var PAL={m:"Corregir",r:"Revisar",b:"Bien"};
function dibuja(){var p=R.paginas[pagina],M=p.media,F=p.corte,B=p.sangre,W=M[2]-M[0],H=M[3]-M[1],t=Math.max(W,H)/100,q=function(b,at){return '<rect x="'+(b[0]-M[0])+'" y="'+(M[3]-b[3])+'" width="'+(b[2]-b[0])+'" height="'+(b[3]-b[1])+'" '+at+'/>'},s=q(M,'fill="#ececee"')+(p.sangrado>.05?q(B,'fill="#f7c9d0"'):'')+q(F,'fill="#fff"'),num=[];
p.imagenes.slice().sort(function(a,b){return(b.caja[2]-b.caja[0])*(b.caja[3]-b.caja[1])-(a.caja[2]-a.caja[0])*(a.caja[3]-a.caja[1])}).slice(0,150).forEach(function(i){var c=i.ppp<150?"#c4122f":i.ppp<250?"#8a5a00":"#4a4a4f",b=[Math.max(i.caja[0],M[0]),Math.max(i.caja[1],M[1]),Math.min(i.caja[2],M[2]),Math.min(i.caja[3],M[3])];if(b[2]<=b[0]||b[3]<=b[1])return;s+=q(b,'fill="'+c+'" fill-opacity=".14" stroke="'+c+'" stroke-width="'+t*.35+'"');
if(b[2]-b[0]>t*17&&b[3]-b[1]>t*6)num.push('<text x="'+((b[0]+b[2])/2-M[0])+'" y="'+(M[3]-(b[1]+b[3])/2+t*1.4)+'" text-anchor="middle" font-size="'+t*4+'" font-weight="560" fill="'+c+'">'+i.ppp+' ppp</text>')});
s+=q(F,'fill="none" stroke="#131313" stroke-width="'+t*.3+'"')+num.join("");
$("hoja").innerHTML='<svg viewBox="'+-t+' '+-t+' '+(W+2*t)+' '+(H+2*t)+'" role="img" aria-label="Esquema de la página '+p.n+': '+p.imagenes.length+' imágenes" font-family="Switzer, Arial, sans-serif">'+s+'</svg>';
$("pie").textContent="Página "+p.n+" de "+R.paginas.length+(p.imagenes.length?". Cada recuadro es una imagen con su resolución real.":". Sin imágenes.")+(p.sangrado>.05?" En rosa, el sangrado.":"");$("ant").disabled=!pagina;$("sig").disabled=pagina>=R.paginas.length-1;$("pasar").hidden=R.paginas.length<2}
function mostrar(nombre){var f=informe(),m=f.filter(function(x){return x[0]=="m"}).length,r=f.filter(function(x){return x[0]=="r"}).length;f.sort(function(a,b){return"mrb".indexOf(a[0])-"mrb".indexOf(b[0])});
$("veredicto").textContent=m?(m>1?m+" cosas que corregir":"Una cosa que corregir")+" antes de enviarlo":r?(r>1?r+" cosas que preguntar":"Una cosa que preguntar")+" a la imprenta":"No hemos visto fallos";
$("archivo").textContent=nombre;$("lista").innerHTML=f.map(function(x){return'<div class="row"><h3>'+x[1]+'<span class="e '+x[0]+'">'+PAL[x[0]]+'</span></h3><div>'+x[2]+(x[3]?'<small>'+x[3].replace(" > "," &gt; ")+'</small>':'')+'</div></div>'}).join("");
pagina=0;var i=R.paginas.findIndex(function(p){return p.imagenes.some(function(q){return q.ppp<150})});if(i>0)pagina=i;dibuja();$("resultado").hidden=false;$("resultado").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});$("veredicto").focus({preventScroll:true})}
function libreria(){return window.PDFLib?Promise.resolve():new Promise(function(ok,no){var s=document.createElement("script");s.src="/herramientas/revisar-pdf-imprenta/pdf-lib.min.js";s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function di(t,e){$("estado").textContent=t;$("estado").className=e?"notice mal":"notice"}
async function abrir(nombre,traer){di("Revisando…");$("resultado").hidden=true;try{await libreria();var b=await traer();R=await revisarPDF(b,function(n,t){di("Revisando la página "+n+" de "+t+"…")});di("");mostrar(nombre)}catch(x){di(x&&x.cifrado?"El PDF está protegido. Guárdalo sin contraseña ni restricciones y vuelve a probar.":"No hemos podido leer este archivo. Comprueba que sea un PDF y que se abra bien en tu ordenador.",1)}}
function toma(a){if(!a)return;if(a.size>2e8)return di("El archivo pasa de 200 MB. Prueba con menos páginas.",1);abrir(a.name,function(){return a.arrayBuffer().then(function(b){return new Uint8Array(b)})})}
$("fichero").addEventListener("change",function(){toma(this.files[0]);this.value=""});
["dragenter","dragover"].forEach(function(n){$("zona").addEventListener(n,function(e){e.preventDefault();this.classList.add("on")})});
["dragleave","drop"].forEach(function(n){$("zona").addEventListener(n,function(e){e.preventDefault();this.classList.remove("on")})});
$("zona").addEventListener("drop",function(e){toma(e.dataTransfer.files[0])});
$("ejemplo").addEventListener("click",function(){abrir("Folleto de ejemplo, con fallos puestos a propósito",function(){return window.EJEMPLO?Promise.resolve(Uint8Array.from(atob(window.EJEMPLO),function(c){return c.charCodeAt(0)})):fetch("/herramientas/revisar-pdf-imprenta/ejemplo.pdf").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Uint8Array(b)})})});
$("ant").addEventListener("click",function(){pagina--;dibuja()});$("sig").addEventListener("click",function(){pagina++;dibuja()});
})();

})();
