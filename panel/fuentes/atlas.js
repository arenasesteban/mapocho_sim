// Fondos cartográficos locales. Solo cambia la imagen de fondo, nunca el estado de la simulación.
(()=>{
'use strict';
const $=s=>document.querySelector(s),lang=$('#idioma');
const t=(es,en,pt)=>({en,pt})[lang.value]||es;
const mapas={relieve:'assets/relieve.webp',claro:'assets/claro.webp',noche:'assets/noche.webp',original:$('#cuenca .basemap').getAttribute('src')};
const titulos=()=>({relieve:t('Relieve','Terrain','Relevo'),claro:t('Claro','Light','Claro'),noche:t('Noche','Night','Noite'),original:t('Original','Original','Original')});
const crear=(tag,clase,padre)=>{
 const el=document.createElement(tag);el.className=clase;el.setAttribute('translate','no');
 if(tag==='button')el.type='button';padre.append(el);return el;
};
const icono=k=>window.LB.icono(k,'ico');
let activo='relieve';
try{let base=localStorage.getItem('mapocho.fondo');if(Object.hasOwn(mapas,base))activo=base}catch{}
const paneles=[];
function cerrar(){
 for(const {btn,menu} of paneles){btn.setAttribute('aria-expanded','false');menu.hidden=true}
}
function cambiar(k){
 activo=k;
 document.documentElement.dataset.atlas=k;
 document.querySelectorAll('#cuenca .basemap,#sim-cuenca .basemap,img.zone-base').forEach(img=>{if(img.getAttribute('src')!==mapas[k])img.src=mapas[k]});
 for(const {btn,menu,credito} of paneles){
   btn.querySelector('span').textContent=titulos()[k];
   btn.setAttribute('aria-label',t('Fondo del mapa','Map background','Fundo do mapa')+' · '+titulos()[k]);
   for(const op of menu.children){
    op.setAttribute('aria-pressed',String(op.dataset.fondo===k));
    op.lastChild.textContent=titulos()[op.dataset.fondo];
   }
   credito.textContent=k==='original'?' · Mapzen':' · Copernicus · NOAA';
 }
}
for(const id of ['cuenca','sim-cuenca']){
 const padre=$('#'+id).parentElement;
 let firma=padre.querySelector('.credits');
 if(!firma){firma=$('#cuenca').parentElement.querySelector('.credits').cloneNode(true);padre.append(firma)}
 firma.querySelectorAll('span').forEach(n=>n.remove());
 if(firma.lastChild.nodeType===3)firma.lastChild.remove();
 const credito=crear('span','at-firma',firma);
 const box=crear('div','at-picker',padre);
 const btn=crear('button','at-fondo',box),menu=crear('div','at-opciones',box);
 menu.id='atlas-'+id;menu.hidden=true;
 btn.setAttribute('aria-controls',menu.id);btn.setAttribute('aria-expanded','false');
 btn.append(icono('mapa'),document.createElement('span'),icono('chevron'));
 paneles.push({btn,menu,credito});
 for(const k of Object.keys(mapas)){
   const op=crear('button','',menu);op.dataset.fondo=k;
   const img=crear('img','',op);img.alt='';img.src=mapas[k];img.loading='lazy';img.draggable=false;
   op.append(document.createElement('span'));
   op.onclick=()=>{cambiar(k);cerrar();btn.focus({preventScroll:true});try{localStorage.setItem('mapocho.fondo',k)}catch{}};
 }
 btn.onclick=e=>{
  const abrir=menu.hidden;cerrar();
  if(abrir){menu.hidden=false;btn.setAttribute('aria-expanded','true');if(!e.detail)menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 };
 box.onkeydown=e=>{
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();cerrar();btn.focus({preventScroll:true});return}
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key];
  if(delta&&menu.contains(e.target)){
   e.preventDefault();const ops=[...menu.children];ops[(ops.indexOf(e.target)+delta+ops.length)%ops.length].focus({preventScroll:true});
  }
 };
}
for(const ev of ['click','focusin'])document.addEventListener(ev,e=>{if(!e.target.closest('.at-picker'))cerrar()});
document.addEventListener('leave-map',cerrar);
const art=crear('p','lb-p at-cartografia',$('#cartografia'));
const acciones=$('#explore .mc-actions');
const guia=crear('button','at-guia',acciones);guia.append(icono('pez'),document.createElement('span'));
guia.onclick=()=>window.panelNavigate('af-guia',true,true);
const r=window.__DATOS.estado_oficial?.reporte;
const parte=crear('button','at-parte',acciones);
const dialogo=crear('dialog','at-boletin',document.querySelector('.lb'));
dialogo.setAttribute('aria-labelledby','at-titulo');
parte.onclick=()=>dialogo.showModal();
dialogo.onclick=e=>{if(e.target===dialogo)dialogo.close()};
function textos(){
 cambiar(activo);
 guia.lastChild.textContent=t('Seres vivos','Wildlife','Seres vivos');
 art.innerHTML=t('Los fondos Relieve, Claro y Noche combinan la altura del terreno y la profundidad del océano. El fondo Original conserva la cartografía de Mapzen. Son mapas de contexto sin uso para navegación.','Terrain, Light and Night combine land elevation and ocean depth. Original retains Mapzen data. These maps are for context only and unsuitable for navigation.','Os fundos Relevo, Claro e Noite combinam altitude e profundidade oceânica. Original preserva o mapa Mapzen. Mapas de contexto sem uso para navegação.')+
 ' <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus DEM GLO-30</a> · <a href="https://doi.org/10.25921/fd45-gt74" target="_blank" rel="noopener">NOAA NCEI · ETOPO 2022</a>.'+
 '<br><small lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</small><br><small>'+t(
   'Las organizaciones a cargo del programa Copernicus por ley o delegación no asumen responsabilidad alguna por el uso de Copernicus WorldDEM-30. La adaptación es independiente y carece de respaldo oficial. Toda redistribución debe conservar estos avisos y respetar el artículo 6 de la licencia.',
   'Organisations in charge of Copernicus by law or by delegation accept no liability for the use of Copernicus WorldDEM-30. This independent adaptation has no official endorsement. Retain these notices and comply with Article 6 of the licence when redistributing.',
   'As organizações responsáveis pelo Copernicus por lei ou por delegação não assumem responsabilidade pelo uso do Copernicus WorldDEM-30. A adaptação é independente e não tem endosso oficial. A redistribuição deve manter os avisos e respeitar o artigo 6 da licença.')+'</small>';
 parte.hidden=!r;if(!r)return;
 const locale=t('es-CL','en-GB','pt-BR');
 const fecha=new Date(r.fecha+'T12:00:00Z').toLocaleDateString(locale,{day:'numeric',month:'short',timeZone:'UTC'}).replace(/\./g,'');
 const mn=r.mn_mg_L.toLocaleString(locale,{minimumFractionDigits:3,maximumFractionDigits:3}),b=r.bocatomas_riego,p=r.plan_mma;
 const fmt=x=>x.toLocaleString(locale),a=fmt(r.agua_potable.analisis_sin_incumplimientos);
 parte.textContent=t('Reporte','Report','Boletim')+' · '+fecha;
 const titulo=t('Reporte oficial','Official report','Boletim oficial');
 dialogo.innerHTML=`<article><header><div><div class="fa-over">${titulo} · ${r.fuentes[0].periodo}</div><h2 id="at-titulo">San Enrique</h2></div><button type="button" aria-label="${t('Cerrar','Close','Fechar')}">×</button></header>
 <div class="at-medida"><span>${t('Manganeso en agua de río','Manganese in river water','Manganês na água do rio')}</span><strong>${mn} <small>mg/L</small></strong>${r.quien} · ${r.hora} · Santiago</div>
 <p>${t('La muestra corresponde al agua antes de su tratamiento. Se tomó después del cierre de la simulación.','This sample of untreated river water was taken after the end of the simulation.','Esta amostra de água bruta foi coletada após o término da simulação.')}</p>
 <dl><dt>${t('Riego','Irrigation','Irrigação')}</dt><dd>${b.abiertas} / ${b.total} ${t('bocatomas abiertas','intakes open','captações abertas')}</dd>
 <dt>${t('Agua potable','Drinking water','Água potável')}</dt><dd>${a} ${t('análisis sin incumplimientos informados','analyses with no reported non-compliance','análises sem descumprimento relatado')}</dd>
 <dt>${t('Monitoreo del MMA','MMA monitoring','Monitoramento do MMA')}</dt><dd>${p.estaciones_activas} ${t('estaciones activas','active stations','estações ativas')} · ${p.estaciones_previstas_adicionales} ${t('previstas','planned','previstas')}</dd></dl>
 <p class="at-refs">${r.fuentes.map(x=>`<a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.fuente} ↗</a>`).join('')}</p>
 <button type="button" class="at-crono">${t('Ver cronología completa','See full timeline','Ver cronologia completa')} →</button></article>`;
 dialogo.querySelector('header button').onclick=()=>dialogo.close();
 dialogo.querySelector('.at-crono').onclick=()=>{dialogo.close();window.panelNavigate('datos-crono',true,true)};
}
lang.addEventListener('change',textos);textos();
})();
