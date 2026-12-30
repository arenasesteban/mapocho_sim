// El día consultado es independiente del reloj de la simulación. Las fechas de los
// registros ya están en hora de Santiago. UTC se usa solo para aritmética de calendario.
(()=>{
'use strict';
const D=window.__DATOS, oficial=D.estado_oficial, idioma=document.querySelector('#idioma');
const t=(es,en,pt)=>({en,pt})[idioma.value]||es;
const locale=()=>t('es-CL','en-GB','pt-BR');
const escapar=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=(v,n=3,min=0)=>v.toLocaleString(locale(),{maximumFractionDigits:n,minimumFractionDigits:min});
const diaDe=r=>r.t.slice(0,10), horaDe=r=>r.t.slice(11,16);
const mover=(dia,n)=>new Date(Date.parse(dia+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const fecha=(d,breve=false)=>new Date(d+'T12:00Z').toLocaleDateString(locale(),{
 day:'numeric',month:breve?'short':'long',year:breve?undefined:'numeric',timeZone:'UTC'
}).replace(/\./g,'');
const partes=[oficial.reporte_anterior,oficial.reporte].filter(p=>p?.fecha);
const inicio=diaDe(D.pluma[0]),finModelo=D.pluma.at(-1);
const sensor=D.dga_publica||[];
const lab=window.Grilla.muestras.filter(r=>r.punto==='RM-LA'&&r.param==='mn'&&r.tipo==='lab'&&r.fuente.startsWith('SNIFA '));
const captacion=D.observaciones_territoriales.filter(r=>r.lugar==='Captación San Enrique');
const ultima=[...partes.map(p=>p.fecha),...captacion.map(p=>p.fecha),...lab.map(diaDe),
 ...sensor.map(diaDe),diaDe(finModelo)].sort().at(-1);
const fuenteDGA=D.fuentes.find(r=>r.fuente.includes('Los Almendros')&&r.fuente.includes('Minería Transparente'));
const series=D.serie_horaria.filter(s=>s.punto==='RM-LA');
const ultimo=(datos,dia)=>datos.filter(r=>diaDe(r)===dia).sort((a,b)=>a.t.localeCompare(b.t)).at(-1);
function lectura(dia){
 const parte=partes.find(x=>x.fecha===dia);
 if(parte)return {v:parte.mn_mg_L,hora:parte.hora,fuente:parte.quien,url:parte.fuentes[0].url,parte};
 const filas=captacion.filter(r=>r.fecha===dia);
 // Solo se consideran puntuales con hora. Una cifra del día anterior repetida sin
 // hora nueva en un parte no equivale a otra medición.
 const p=filas.filter(r=>r.tipo==='puntual'&&r.hora&&Number.isFinite(r.MnP)).sort((a,b)=>a.hora.localeCompare(b.hora)).at(-1);
 if(p)return {...p,v:p.MnP};
 const m=filas.find(r=>r.tipo==='maximo'&&Number.isFinite(r.MnMax));
 return m?{...m,v:m.MnMax,maximo:true}:null;
}
function porDia(dia){
 const hoy=lectura(dia), ayer=lectura(mover(dia,-1));
 // Las etiquetas de las vocerías incluyen la fecha. Comparar por organismo.
 const organismo=r=>r.fuente.split(' · ')[0];
 const comparable=!!(hoy&&ayer&&ayer.v>0&&((hoy.maximo&&ayer.maximo)||
   (hoy.hora&&hoy.hora===ayer.hora&&organismo(hoy)===organismo(ayer))));
 const estacion=ultimo(sensor.filter(r=>Number.isFinite(r.q_m3s)),dia);
 const muestra=ultimo(lab,dia);
 const paso=ultimo(D.pluma,dia);
 const valor=tipo=>series.find(s=>s.serie===tipo)?.mn?.[paso?.h];
 const central=valor('mejor'),lo=valor('p05'),hi=valor('p95');
 const modelo=paso&&[central,lo,hi].every(Number.isFinite)?{t:paso.t,central,lo,hi}:null;
 return {hoy,ayer,comparable,estacion,muestra,modelo};
}
const btn=document.createElement('button'),dlg=document.createElement('dialog');
btn.className='at-parte';btn.type='button';btn.translate=false;
btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','reporte-dia');
document.querySelector('#explore .mc-actions').append(btn);
dlg.id='reporte-dia';dlg.className='at-boletin';dlg.translate=false;
dlg.setAttribute('aria-labelledby','at-titulo');
document.querySelector('.lb').append(dlg);
const q=s=>dlg.querySelector(s);
const link=(url,titulo)=>/^https?:\/\//.test(url||'')?
 '<a href="'+escapar(url)+'" target="_blank" rel="noopener noreferrer">'+escapar(titulo)+'</a>':escapar(titulo);
let dia=ultima;
function estructura(){
 dlg.lang=idioma.value;
 dlg.innerHTML=`<article>
 <header><div><div class="re-marca">Mapocho–Maipo · DIINF USACH</div>
 <h2 id="at-titulo">${t('Reporte ejecutivo','Executive report','Relatório executivo')}</h2></div>
 <button type="button" id="reporte-cerrar" aria-label="${t('Cerrar','Close','Fechar')}" autofocus>×</button></header>
 <div class="re-navega">
 <label for="reporte-fecha">${t('Fecha del reporte','Report date','Data do relatório')}</label>
 <div class="re-fechas">
 <button id="reporte-prev" aria-label="${t('Día anterior','Previous day','Dia anterior')}">‹</button>
 <input id="reporte-fecha" type="date" required min="${inicio}" max="${ultima}" value="${dia}">
 <button id="reporte-next" aria-label="${t('Día siguiente','Next day','Dia seguinte')}">›</button>
 <button id="reporte-ultimo">${t('Último','Latest','Último')}</button></div>
 <div id="reporte-error" hidden role="alert"></div></div>
 <div id="reporte-contenido" aria-live="polite" aria-atomic="true"></div>
 <footer><button class="at-crono">${t('Cronología','Timeline','Cronologia')} →</button>
 <button id="reporte-copiar">${t('Copiar resumen','Copy summary','Copiar resumo')}</button>
 <button id="reporte-imprimir">${t('Imprimir / PDF','Print / PDF','Imprimir / PDF')}</button></footer>
 <div id="reporte-aviso" role="status"></div>
 </article>`;
 const campo=q('#reporte-fecha');
 function elegir(nuevo){
  if(nuevo<inicio||nuevo>ultima||!nuevo)return;
  dia=nuevo;campo.value=dia;render();
 }
 const actualizar=()=>{
  const ok=campo.validity.valid&&campo.value>=inicio&&campo.value<=ultima;
  if(ok){if(dia!==campo.value||!q('#reporte-error').hidden)elegir(campo.value);return}
  q('#reporte-error').hidden=false;
  q('#reporte-error').textContent=t('Elige una fecha entre','Choose a date between','Escolha uma data entre')+' '+fecha(inicio)+' '+t('y','and','e')+' '+fecha(ultima)+'.';
  q('#reporte-contenido').hidden=true;q('footer').hidden=true;
  q('#reporte-ultimo').disabled=false;q('#reporte-aviso').replaceChildren();
 };
 campo.addEventListener('input',actualizar);campo.addEventListener('change',actualizar);
 q('#reporte-prev').onclick=()=>elegir(mover(dia,-1));
 q('#reporte-next').onclick=()=>elegir(mover(dia,1));
 q('#reporte-ultimo').onclick=()=>elegir(ultima);
 q('#reporte-cerrar').onclick=()=>dlg.close();
 q('.at-crono').onclick=()=>{dlg.close();window.panelNavigate('datos-crono',true,true)};
 q('#reporte-imprimir').onclick=()=>window.print();
 q('#reporte-copiar').onclick=copiar;
 render();
}
async function copiar(){
 const fechaCopiada=dia;
 const texto=['Mapocho–Maipo · DIINF USACH',q('#at-titulo').innerText,q('#reporte-contenido').innerText].join('\n');
 const destino=q('#reporte-aviso');
 try{
  await navigator.clipboard.writeText(texto);
  if(fechaCopiada===dia)destino.textContent=t('Resumen copiado.','Summary copied.','Resumo copiado.');
 }catch{
  if(dia!==fechaCopiada)return;
  const area=document.createElement('textarea');
  area.readOnly=true;area.value=texto;
  area.setAttribute('aria-label',t('Resumen para copiar','Summary to copy','Resumo para copiar'));
  destino.replaceChildren(t('Copia el texto seleccionado.','Copy the selected text.','Copie o texto selecionado.'),area);area.focus();area.select();
 }
}
function render(){
 const {hoy,ayer,comparable,estacion,muestra,modelo}=porDia(dia);
 const parte=hoy?.parte;
 const cambio=comparable?(hoy.v/ayer.v-1)*100:null;
 const variacion=comparable?cambio.toLocaleString(locale(),{maximumFractionDigits:1,signDisplay:'exceptZero'})+' %':'';
 const contexto=hoy?.maximo?t('Máximo diario','Daily maximum','Máximo diário'):
  hoy?t('Lectura a las','Reading at','Leitura às')+' '+hoy.hora:t('Sin lectura nueva','No new reading','Sem nova leitura');
 const repetida=!hoy&&dia===oficial.dato_26?.fecha;
 const origen=hoy?.via?new URL(hoy.via).hostname:'';
 const fuente=hoy?.via?link(hoy.url,'Reporte Mapocho')+' · '+link(hoy.via,origen==='ocdmapocho.cl'?'Observatorio Ciudadano':origen):
   hoy?link(hoy.url,parte?'Reporte Mapocho':hoy.fuente):repetida?link(oficial.dato_26.url,'Reporte Mapocho'):'';
 const sinComparar=t('Sin lectura comparable del día anterior.','No comparable reading for the previous day.','Sem leitura comparável do dia anterior.');
 const sinMuestra=t('Sin muestra registrada','No sample on record','Sem amostra registrada');
 const medido=muestra?escapar(muestra.marca)+num(muestra.v,4)+' mg/L':sinMuestra;
 const valor=estacion?num(estacion.q_m3s)+' m³/s':t('Sin lectura','No reading','Sem leitura');
 const rango=modelo?num(modelo.lo)+' – '+num(modelo.hi)+' mg/L':'';
 const fuenteLab=muestra?link(muestra.url,t('Informe de laboratorio','Laboratory report','Laudo laboratorial')):'';
 const fuentes=[fuente,fuenteLab,estacion&&link(fuenteDGA?.url,'DGA · Minería Transparente'),parte&&link(parte.fuentes.find(f=>f.fuente.includes('Medio Ambiente'))?.url,'MMA')].filter(Boolean);
 const fila=(nombre,leyenda,dato,extra)=>`<div class="re-fila"><div><b>${nombre}</b><small>${leyenda}</small></div><div><strong>${dato}</strong><small>${extra}</small></div></div>`;
 let verificacion;
 if(repetida)verificacion=t('El parte repite el valor del día anterior sin indicar una nueva hora de medición.','The bulletin repeats the previous value without a new measurement time.','O boletim repete o valor anterior sem informar um novo horário de medição.');
 else if(!hoy)verificacion=t('Consulte los registros de la captación antes de evaluar el cambio en San Enrique.','Check the intake records before assessing changes at San Enrique.','Consulte os registros da captação antes de avaliar a mudança em San Enrique.');
 else if(parte)verificacion=t('Para revisar el riego, consulte las muestras por bocatoma. El estado de apertura solo informa si la toma está operativa.','Check samples by intake for irrigation. Opening status only indicates whether an intake is operating.','Para avaliar a irrigação, consulte as amostras por captação. A abertura só indica se a captação está em operação.');
 else if(!muestra)verificacion=t('Falta una muestra de manganeso total en Junta Molina para contrastar la estimación.','There is no total manganese sample at Junta Molina to check the estimate.','Falta uma amostra de manganês total em Junta Molina para comparar com a estimativa.');
 else verificacion=t('Al comparar la muestra de Junta Molina con la simulación, use el mismo punto y la misma hora.','Compare the sample at Junta Molina with the simulation at the same location and time.','Compare a amostra de Junta Molina com a simulação no mesmo local e horário.');
 const linea=parte?.linea_captacion_mg_L;
 const cierre=dia>diaDe(finModelo)?t('Simulación hasta el ','Simulation through ','Simulação até ')+fecha(diaDe(finModelo),true)+' · '+horaDe(finModelo)+'.':'';
 const estado=parte?t('Parte oficial disponible','Official bulletin available','Boletim oficial disponível'):
  t('Reconstrucción histórica','Historical reconstruction','Reconstrução histórica');
 const cabecera=t('Manganeso en el río antes del tratamiento','River manganese before treatment','Manganês no rio antes do tratamento');
 const anterior=hoy?.maximo?t('frente al máximo del día anterior','vs. previous daily maximum','em relação ao máximo anterior'):
  t('frente al día anterior a la misma hora','vs. previous day at the same time','em relação ao dia anterior no mesmo horário');
 const cifra=hoy?num(hoy.v,4,hoy.maximo?1:3):'—';
 const bloque=parte?`<div class="re-oficial">
 <div><span>${t('Bocatomas abiertas','Intakes open','Captações abertas')}</span><b>${num(parte.bocatomas_riego.abiertas)} / ${num(parte.bocatomas_riego.total)}</b></div>
 <div><span>${t('Agua potable','Drinking water','Água potável')}</span><b>${num(parte.agua_potable.analisis_sin_incumplimientos)}</b><small>${t('análisis sin incumplimientos informados','tests without reported violations','análises sem descumprimentos informados')}</small></div>
 <div><span>${t('Estaciones MMA','MMA stations','Estações MMA')}</span><b>${num(parte.plan_mma.estaciones_activas)} ${t('activas','active','ativas')}</b><small>${num(parte.plan_mma.estaciones_previstas_adicionales)} ${t('adicionales previstas','additional planned','adicionais previstas')}</small></div>
 </div>`:'';
 const boton=t('Reporte','Report','Boletim')+' · '+fecha(dia,true);
 btn.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18M8 15h2"/></svg>';
 btn.append(boton);btn.title=t('Elegir fecha','Choose date','Escolher data');
 btn.setAttribute('aria-label',boton+' · '+btn.title);
 q('#reporte-prev').disabled=dia===inicio;q('#reporte-next').disabled=dia===ultima;
 q('#reporte-ultimo').disabled=dia===ultima;
 q('#reporte-error').hidden=true;q('footer').hidden=false;q('#reporte-aviso').replaceChildren();
 const salida=q('#reporte-contenido');salida.hidden=false;
 salida.innerHTML=`
 <div class="re-dia"><time datetime="${dia}">${fecha(dia)} · Santiago</time><span>${estado}</span></div>
 <section class="at-medida">
 <div class="re-nombre"><b>San Enrique</b><span>${cabecera}</span></div>
 <div class="re-val"><strong>${cifra}</strong>${hoy?' mg/L':''}<span>${contexto}${parte?' · '+escapar(parte.quien):''}</span></div>
 <div class="re-delta">${comparable?`<b>${variacion}</b> ${anterior} (${num(ayer.v,4,ayer.maximo?1:3)} mg/L)`:hoy?sinComparar:t('Sin datos para calcular la variación.','No data to calculate the change.','Sem dados para calcular a variação.')}</div>
 </section>
 ${bloque}
 <h3>${t('Mediciones del día','Measurements for this day','Medições do dia')}</h3>
 ${fila('Junta Molina',t('Manganeso total · Laboratorio','Total manganese · Laboratory','Manganês total · Laboratório'),medido,muestra?horaDe(muestra):'')}
 ${fila('Los Almendros',t('Caudal · Sensor DGA','Flow · DGA sensor','Vazão · Sensor DGA'),valor,estacion?horaDe(estacion):'')}
 <h3>${t('Simulación USACH','USACH simulation','Simulação USACH')}</h3>
 ${fila('Junta Molina',t('Manganeso total · Modelo','Total manganese · Model','Manganês total · Modelo'),modelo?num(modelo.central)+' mg/L · '+horaDe(modelo):t('Sin simulación para este día','No simulation on this date','Sem simulação nesta data'),modelo?'P05–P95 · '+rango:'')}
 <aside><strong>${t('Qué verificar','What to check','O que verificar')}</strong> ${verificacion}</aside>
 <p class="re-nota">${parte?
 t('La captación requiere valores sostenidos bajo','Intake requires values consistently below','A captação exige valores sustentados abaixo de')+' '+num(linea,2,1)+' mg/L. '+cierre:
 t('Resumen elaborado con los datos de esta versión. No hay un parte completo archivado.','Reconstructed with the current version. No full bulletin archived.','Resumo reconstruído com a versão atual, sem boletim completo arquivado.')}</p>
 <div class="re-fuentes"><b>${t('Fuentes','Sources','Fontes')}</b> ${fuentes.join(' · ')}</div>
 <div class="re-pie">Universidad de Santiago de Chile · Departamento de Ingeniería Informática<br>Miguel Cárcamo Vásquez · Manuel Villalobos Cid · v${escapar(document.querySelector('meta[name=version]').content)}</div>`;
}
btn.onclick=()=>{estructura();dlg.showModal();dlg.scrollTop=0};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
idioma.addEventListener('change',estructura);
estructura();
})();
