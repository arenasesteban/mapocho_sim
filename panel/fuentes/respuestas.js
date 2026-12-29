// Comparaciones de lectura pública. Las muestras nuevas no se incorporan al ajuste.
(()=>{
'use strict';
const D=window.__DATOS, F=/*RESPUESTAS_CUENCA*/null, R=D.estado_oficial.reporte;
const $=s=>document.querySelector(s),t=(es,en,pt)=>({en,pt})[$('#idioma').value]||es;
const ic=id=>`<svg aria-hidden="true" class="ico"><use href="#ic-${id}"/></svg>`;
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const src=(...urls)=>`<div class="resp-links">${urls.join('')}</div>`;
const intro=(id,label)=>`<div class="resp-tag">${ic(id)}${label}</div>`;
const fecha=x=>new Date(x+'-01T12:00Z').toLocaleDateString(t('es-CL','en-GB','pt-BR'),{month:'long',year:'numeric',timeZone:'UTC'});
const memoria=new Map();
function muestras(key,station){
 const id=station+'|'+key;
 if(memoria.has(id))return memoria.get(id);
 const rows=D.mediciones.filter(r=>r.punto===station&&r.param===key&&Number.isFinite(r.valor)).sort((a,b)=>a.t.localeCompare(b.t));
 const corte=rows.at(-1)?.t||'',fin=D.cortes[0].fin_mapa;
 for(const r of window.Grilla.muestras){
  if(r.punto!==station||r.param!==key||!r.fuente.startsWith('SNIFA ')||r.t<=corte||r.t>fin||r.marca||!Number.isFinite(r.v))continue;
  if(r.tipo!==(key==='ph'?'campo':'lab'))continue;
  rows.push({punto:station,param:key,t:r.t,valor:r.v,url:r.url,documento:r.fuente});
 }
 rows.sort((a,b)=>a.t.localeCompare(b.t));
 memoria.set(id,rows);
 return rows
}
function via(id){
 if(id==='planta')return {
  via:t('Hortalizas','Vegetables','Hortaliças'),
  estado:t('Muestreo parcial','Partial sampling','Amostragem parcial'),
  que:t('Una lechuga de María Pinto presentó cobre por encima de lo esperado. Se desconoce el origen del cobre.','A lettuce sample from María Pinto had higher copper than expected. Its source is unknown.','Uma alface de María Pinto tinha mais cobre que o esperado. A origem do cobre é desconhecida.')
 };
 if(id==='gota')return {
  via:t('Agua de la llave','Tap water','Água da torneira'),
  estado:t('Red fiscalizada','Monitored network','Rede fiscalizada'),
  que:t('El informe de la SISS del 29 de diciembre cubre la red de agua potable de las zonas fiscalizadas. Los pozos particulares requieren un análisis propio.','The December 29 SISS report covers public drinking water in the areas inspected. Private wells need separate testing.','O informe da SISS de 29 de dezembro cobre a rede de água potável nas áreas fiscalizadas. Poços particulares precisam de análise própria.')
 };
}
function uso(full){
 const gov=link(R.fuentes[0].url,t('Gobierno de Chile','Government of Chile','Governo do Chile'));
 const a=F.las_mercedes,b=R.bocatomas_riego,fechaCorte=full(R.fecha);
 const limite=k=>D.excedencias.find(r=>r.param===k&&r.umbral_id==='nch1333').limite;
 const num=(v,d)=>v.toLocaleString(t('es-CL','en-GB','pt-BR'),{minimumFractionDigits:d,maximumFractionDigits:d});
 const sitio=t('Las Mercedes · Agua de riego','Las Mercedes · Irrigation water','Las Mercedes · Água de irrigação');
 const max=1.15*Math.max(a.mn,a.cu,limite('cu'),limite('mn'));
 const barra=(k,label)=>`<div class="resp-med"><span>${label}</span><div aria-hidden="true"><i style="width:${100*a[k]/max}%"></i><em style="left:${100*limite(k)/max}%"></em></div><b>${num(a[k],3)} mg/L</b></div>`;
 const puesto=t('El 26 de diciembre, el Minsal limitó la restricción de venta de lechugas a un predio de María Pinto. No se ha determinado el origen del cobre detectado.','On December 26, Chile’s Health Ministry limited lettuce sales restrictions to one farm in María Pinto. The source of the copper is unknown.','Em 26 de dezembro, o Ministério da Saúde limitou a restrição da venda de alface a uma propriedade em María Pinto. A origem do cobre segue desconhecida.');
 $('#resp-riego').innerHTML=`<div>${intro('leaf',t('Cultivos y riesgo','Crops and risk','Culturas e risco')+' · '+fechaCorte)}
 <h3>${t('¿El riego dañó los cultivos?','Did irrigation harm crops?','A irrigação prejudicou as culturas?')}</h3>
 <p><strong>${t('ACHIPIA evaluó como muy bajo el riesgo agronómico del agua de riego en el escenario estudiado.','ACHIPIA rated the agronomic risk of irrigation water as very low for the scenario studied.','A ACHIPIA classificou como muito baixo o risco agronômico da água de irrigação no cenário avaliado.')}</strong> ${t(`El Gobierno reportó abiertas ${b.abiertas} de ${b.total} bocatomas. Para confirmar daño en un predio se necesitan las fechas de riego y análisis del suelo y la cosecha.`,`The government reported ${b.abiertas} of ${b.total} intakes open. Assessing a harvest requires irrigation dates and soil and produce tests.`,`O governo informou que ${b.abiertas} de ${b.total} captações estavam abertas. Para avaliar a colheita é preciso saber quando houve irrigação e analisar o solo e o produto.`)}</p>
 <p>${puesto}</p>
 ${src(gov,link(F.minsal.url,'Minsal · '+full(F.minsal.fecha)))}</div>
 <div class="resp-panel"><strong>${sitio}</strong><div class="resp-fecha">${a.laboratorio} · ${full(a.muestra.slice(0,10))} · ${a.muestra.slice(11)}</div>
 ${barra('cu',t('Cobre','Copper','Cobre'))}${barra('mn',t('Manganeso','Manganese','Manganês'))}
 <p>${t('Ambos metales superaron la referencia de riego de la NCh 1333','Both metals exceeded the NCh 1333 irrigation guideline','Os dois metais superaram a referência de irrigação da NCh 1333')} (${num(limite('mn'),2)} mg/L).</p>
 ${src(link(a.url,'ACHIPIA · Nº 15'))}</div>`;
 $('#resp-salud').innerHTML=`<div>${intro('gota',t('Salud','Health','Saúde')+' · '+fechaCorte)}
 <h3>${t('¿Puedo tomar agua de la llave?','Can I drink tap water?','Posso beber água da torneira?')}</h3>
 <p><strong>${t('La SISS no detectó incumplimientos en el agua potable que fiscalizó.','SISS found no violations in the drinking water it inspected.','A SISS não detectou irregularidades na água potável que fiscalizou.')}</strong> ${t('Los controles abarcaron Las Condes, Vitacura, Lo Barnechea y el litoral sur de Valparaíso. Este resultado no se extiende al agua cruda del río ni a pozos particulares.','Inspections covered Las Condes, Vitacura, Lo Barnechea and the southern Valparaíso coast. The result does not cover untreated river water or private wells.','A fiscalização abrangeu Las Condes, Vitacura, Lo Barnechea e o litoral sul de Valparaíso. O resultado não se estende à água bruta do rio nem a poços particulares.')}</p>
 <p>${t('Al 24 de diciembre, el Minsal no había recibido reportes de pacientes con síntomas atribuibles a intoxicación aguda por cobre en alimentos.','As of December 24, the Ministry of Health had received no reports of patients with symptoms linked to acute copper poisoning from food.','Até 24 de dezembro, o Ministério da Saúde não havia recebido relatos de pacientes com sintomas atribuíveis à intoxicação aguda por cobre nos alimentos.')}</p>
 ${src(link(F.siss.url,'SISS · '+full(F.siss.fecha)),link(D.estado_oficial.bocatomas.url,'Minsal · '+full(D.estado_oficial.bocatomas.fecha)),gov)}</div>
 <div class="resp-panel"><strong>${t('¿Qué cuidados debo tener?','What precautions should I take?','Que cuidados devo tomar?')}</strong>
 <p>${t('Usa agua potable para beber, cocinar y lavar alimentos. Evita bañarte o entrar en contacto con el agua del estero San Francisco, el Mapocho y los canales.','Use drinking water to drink, cook and wash food. Avoid bathing in or touching water from San Francisco stream, the Mapocho and irrigation canals.','Use água potável para beber, cozinhar e lavar alimentos. Evite tomar banho ou ter contato com a água do riacho San Francisco, do Mapocho e dos canais.')}</p>
 <a href="tel:6003607777">Salud Responde · 600 360 7777</a></div>`;
 $('#resp-pendiente').textContent=t('Para estimar el riesgo individual hay que conocer la vía de exposición, la concentración en el agua o el alimento consumido, la cantidad y la frecuencia. Una medición del río por sí sola no entrega la dosis recibida.','Individual risk depends on the exposure route, concentration in water or food, amount consumed and frequency. A river sample alone cannot establish dose.','O risco individual depende da via de exposição, da concentração na água ou alimento, da quantidade e da frequência. Uma amostra do rio não determina a dose recebida.');
}
// El umbral es el máximo medido antes del derrame en cada sitio.
// Un cruce de la curva central no equivale a recuperación sostenida.
function plazos({chem,point,evidence,proyectar,full,conc,namePt,labels,names,simEnd}){
 const panel=$('#resp-plazo'),mn=chem==='mn',param=names()[chem];
 const filas=D.recuperacion.map(r=>{
  const sitio=r.punto,ev=evidence(chem,sitio),jm=sitio==='RM-LA';
  if(!mn)return {sitio,ev};
  const cal=D.anual.slice(0,jm?366:91);
  const curva=proyectar(r,cal);
  const cruce=curva[1].findIndex(v=>Number.isFinite(v)&&v<=ev.hi);
  return {sitio,ev,cruce,fecha:cruce>0?cal[cruce].t:null,
   lenta:curva[2].every(v=>v>ev.hi),dias:cal.length-1};
 });
 const {ev}=filas.find(r=>r.sitio===point),last=ev.latest;
 const f=filas.filter(r=>r.sitio!=='RM-LA'&&r.fecha).map(r=>r.fecha).sort();
 const lentas=filas.filter(r=>r.sitio!=='RM-LA'&&r.lenta);
 const periodo=()=>{
   const inicio=new Date(f[0]+'T00:00Z'),fin=new Date(f.at(-1)+'T00:00Z');
   return new Intl.DateTimeFormat(t('es-CL','en-GB','pt-BR'),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).formatRange(inicio,fin);
 };
 const resumen=mn&&f.length===3?t(
  `En tres puntos del estero San Francisco, el modelo estima que el manganeso podría volver al rango previo entre el ${periodo().replace(/\s*[–-]\s*/,' y el ')}. Esto supone que no hay nuevas descargas desde el ${full(simEnd.slice(0,10))} a las ${simEnd.slice(11,16)}.`,
  `With no new discharges after ${full(simEnd.slice(0,10))}, the central scenario has manganese falling to the pre-spill maximum at three San Francisco sites between ${full(f[0])} and ${full(f.at(-1))}.`,
  `Sem novos despejos desde ${full(simEnd.slice(0,10))}, o cenário central prevê a queda do manganês até o máximo anterior em três pontos do San Francisco entre ${full(f[0])} e ${full(f.at(-1))}.`
 ):mn?t('Se necesitan mediciones repetidas para confirmar un descenso sostenido.','Further measurements are needed to confirm a sustained decline.','São necessárias novas medições para confirmar uma queda sustentada.'):
 t('Solo hay proyección de descenso para el manganeso. Para este parámetro se necesitan nuevas muestras en el mismo lugar.','Only manganese has a projected decline. This parameter needs further samples at the same site.','Só há projeção de queda para o manganês. Este parâmetro exige novas amostras no mesmo local.');
 const lento=lentas.length?t(
 `Si baja lentamente, ${lentas.length===2?'dos':lentas.length} de los tres puntos seguirían sobre el máximo previo a los ${lentas[0].dias} días.`,
 `With a slow decline, ${lentas.length} of the three are still above after ${lentas[0].dias} days.`,
 `Com queda lenta, ${lentas.length} dos três seguem acima após ${lentas[0].dias} dias.`):'';
 const titulo=mn?t('Aún no hay una fecha confirmada para todo el río.','There is no confirmed date for the whole river yet.','Ainda não há uma data para todo o rio.'):t('Sin fecha de recuperación para este parámetro.','No recovery date for this parameter.','Sem data de recuperação para este parâmetro.');
 const revision=fecha(R.plan_mma.primera_evaluacion_prevista_fin_de_mes);
 const estado=labels[ev.status(last)];
 const rango=t('Rango previo','Prior range','Faixa anterior')+' · '+conc(ev.lo).replace(' mg/L','')+'–'+conc(ev.hi);
 const muestra=`${namePt(point)} · ${full(last.t.slice(0,10))} · ${last.t.slice(11,16)}`;
 const detalle=mn&&point==='RM-LA'&&filas.find(r=>r.sitio===point).cruce===0&&ev.status(last)==='high'?t('La simulación empieza dentro del rango previo. La muestra de esa mañana aún lo superaba.','The simulation starts within the prior range. The morning sample was still above it.','A simulação começa na faixa anterior. A amostra da manhã ainda estava acima dela.'):ev.status(last)==='in'?t('Una sola medición en rango no confirma una recuperación sostenida.','A single reading in range cannot establish sustained recovery.','Uma só leitura na faixa anterior não confirma uma recuperação sustentada.'):'';
 const tabla=filas.map(r=>{
   const v=r.ev,selected=r.sitio===point;
   const fechaCruce=r.fecha?full(r.fecha):r.cruce===0?t('En rango al inicio','In range at start','Na faixa no início'):t('Sin cruce','No crossing','Sem cruzamento');
   return `<button type="button" data-punto="${r.sitio}" aria-pressed="${selected}"><span>${namePt(r.sitio)}</span><span>${conc(v.latest.valor)}</span><span>${mn?fechaCruce:v.status(v.latest)==='in'?t('En rango','In range','Na faixa'):v.status(v.latest)==='low'?t('Por debajo','Below','Abaixo'):t('Por encima','Above','Acima')}</span></button>`
 }).join('');
 const dias=new Set(filas.map(r=>r.ev.latest.t.slice(0,10)));
 const diaMedido=dias.size===1?' · '+full(last.t.slice(0,10)).replace(/ \d{4}$/,''):'';
 const cita=last.url?link(last.url,muestra):muestra;
 panel.innerHTML=`<div>${intro('reloj',param+' · '+t('Recuperación','Recovery','Recuperação'))}
 <h3>${titulo}</h3><p>${resumen} ${lento}</p>
 <p class="resp-aviso">${link(R.fuentes[1].url,t('El MMA','MMA','O MMA'))} ${t('prevé su primera evaluación ambiental para fines de ','plans its first environmental assessment for late ','prevê a primeira avaliação ambiental para o fim de ')}${revision}.</p></div>
 <div class="resp-panel resp-list"><div class="resp-head"><span>${t('Punto','Site','Local')}</span><span>${t('Medido','Measured','Medido')+diaMedido}</span><span>${mn?t('Modelo central','Central model','Modelo central'):t('Rango previo','Prior range','Faixa anterior')}</span></div>${tabla}
 <div class="resp-obs" role="status"><strong>${cita}</strong> · ${estado}. ${rango}. ${detalle}</div></div>`;
 for(const btn of panel.querySelectorAll('button')){
   btn.onclick=()=>{
     const sel=$('#ec-point');
     sel.value=btn.dataset.punto;
     sel.dispatchEvent(new Event('change',{bubbles:true}));
     panel.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
   }
 }
}
window.Respuestas=Object.freeze({muestras,via,uso,plazos});
})();
