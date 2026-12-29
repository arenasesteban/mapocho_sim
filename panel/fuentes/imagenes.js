// Catálogo de imágenes de referencia. Sin peticiones a terceros ni acceso al modelo.
(()=>{
'use strict';
const catalogo=/*IMAGENES_CUENCA*/[];
const clave=n=>String(n||'').normalize('NFC').replace(/\u200b/g,'').trim().toLowerCase().replace(/ indet\.?$/,'').replace(/sp\. (\d)/,'sp.$1');
const porNombre=new Map(catalogo.map(f=>[clave(f.nombre),f]));
for(const q of window.BIO.taxa){
 const f=porNombre.get(clave(q.n));
 if(q.alias&&f&&!porNombre.has(clave(q.alias)))porNombre.set(clave(q.alias),f);
}
const ficha=n=>porNombre.get(clave(n));
const t=(es,en,pt)=>({en,pt})[document.getElementById('idioma').value]||es;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
// Crear una URL local únicamente cuando la ficha se muestra por primera vez.
function src(f){
 if(!f.local){
   const bin=atob(f.imagen),bytes=new Uint8Array(bin.length);
   for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
   f.local=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));delete f.imagen;
 }
 return f.local;
}
const enlace=(url,txt)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>`;
function descripcion(f){
 const texto=f.sinonimo?enlace(f.sinonimo,t('Nomenclatura','Nomenclature','Nomenclatura')):f.referencia?t('Ejemplo del grupo','Group example','Exemplo do grupo'):
  f.micro?t('Micrografía','Micrograph','Micrografia'):t('Imagen de referencia','Reference image','Imagem de referência');
 return `<span class="fc-identidad">${texto} · <i>${esc(f.taxon)}</i></span>`;
}
function credito(f){
 return `<span class="fc-autor">${enlace(f.fuente,f.autor+' ↗')} <span aria-hidden="true">·</span> ${enlace(f.condiciones,f.licencia)}</span>`;
}
function mini(n){
 const f=ficha(n);
 if(!f)return '';
 const ejemplo=f.referencia&&!f.sinonimo;
 const nombre=ejemplo?t('Ejemplo del grupo','Group example','Exemplo do grupo')+' · '+f.taxon:f.taxon;
 return `<img title="${esc(nombre)}" class="fc-mini${f.micro?' fc-micro':''}" loading="lazy" decoding="async" src="${src(f)}" alt="${ejemplo?esc(nombre):''}" draggable="false">${ejemplo?'<span class="fc-ejemplo" aria-hidden="true">'+t('Ejemplo','Example','Exemplo')+'</span>':''}`;
}
function figura(n){
 const f=ficha(n);if(!f)return '';
 const ampliar=t('Ampliar imagen','Enlarge image','Ampliar imagem');
 return `<figure translate="no" class="fc-figura${f.micro?' fc-micro':''}">
  <button type="button" class="fc-abrir" data-ver-foto="${esc(f.nombre)}" aria-haspopup="dialog" aria-label="${ampliar} · ${esc(f.taxon)}" style="--vista:url('${src(f)}')">
   <img class="fc-imagen" src="${src(f)}" alt="${esc(f.taxon)}" decoding="async" draggable="false">
   <span class="fc-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></span>
  </button>
  <figcaption>${descripcion(f)}${credito(f)}</figcaption>
 </figure>`;
}
const visor=document.createElement('dialog');
visor.className='fc-visor';visor.setAttribute('translate','no');visor.setAttribute('aria-labelledby','fc-titulo');
document.querySelector('.lb').append(visor);
visor.addEventListener('click',e=>{if(e.target===visor||e.target.closest('.fc-cerrar'))visor.close()});
visor.addEventListener('close',()=>{if(!visor.open)visor.replaceChildren()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ver-foto]');if(!b)return;
 const f=ficha(b.dataset.verFoto);if(!f)return;
 const cerrar=t('Cerrar','Close','Fechar');
 visor.innerHTML=`<article><header><strong id="fc-titulo">${esc(f.nombre)}</strong><button class="fc-cerrar" type="button" aria-label="${cerrar}" autofocus>×</button></header>
 <figure><div class="fc-ampliada${f.micro?' fc-micro':''}"><img src="${src(f)}" alt="${esc(f.taxon)}"></div>
 <figcaption>${descripcion(f)}${credito(f)}</figcaption></figure>
 <p>${t('La imagen sirve para reconocer el grupo. Los registros de presencia y daño se consultan en sus fuentes.','This image illustrates the group. Consult the records for evidence of occurrence and harm.','A imagem ilustra o grupo. Consulte os registros para informações sobre presença e danos.')} ${enlace(f.fuente,t('Fuente original ↗','Original source ↗','Fonte original ↗'))}</p></article>`;
 visor.showModal()
});
function referencia(n){
 const f=ficha(n);
 return f?`<button type="button" class="fc-link" data-ver-foto="${esc(f.nombre)}" aria-haspopup="dialog">${t('Ver imagen de referencia','See reference image','Ver imagem de referência')}</button>`:'';
}
window.FotosCuenca=Object.freeze({figura,mini,referencia});
})();
