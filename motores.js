/* El Libro de los Ancestros — Motores (ANOCALC / LUGARCALC) para index_control.html (paso 7g)
   Se carga solo al abrir el mosaico «Motores». Script clásico, no módulo.
   Declaraciones copiadas tal cual de index.html: recalcular año y lugar estimados, configurar medias de ANOCALC.
   Usa de gestor.js el motor ANOCALC (ejecutarFasesAnosEstimados, calcularEstadisticasArbol, ANOCALC_MEDIAS_MANUAL…)
   y de cambios.js confirmarApp. Publicar siempre junto con index_control.html. */
var MOTORES_VERSION='2026.12.12.11';

var ANOCALC_CFG_KEY='anocalcMediasManual';
function guardarMediasManualesANOCALC(){
return guardarValorCFG(ANOCALC_CFG_KEY,ANOCALC_MEDIAS_MANUAL);
}
function etiquetaMediaANOCALC(tipo){
var m={padre:'Media entre padre e hijo/a',madre:'Media entre madre e hijo/a',hermanos:'Media entre hermanos',conyuge:'Media entre cónyuges'};
return m[tipo]||tipo;
}
async function recalcularAnosEstimadosManual(){
if(!D.length){toast('No hay datos cargados',true);return;}
if(!(await exigirIdentidadGoogle()))return;
if(!(await confirmarApp('Se recalculará el año estimado de todas las personas sin ningún año propio, usando las diferencias medias de edad reales de tu propio árbol (padres, hijos, cónyuges y hermanos).\nEsto NUNCA modifica ni sobrescribe un año de nacimiento; solo actualiza el campo separado "año estimado automáticamente" (marcado siempre con el símbolo ≈). Al terminar se subirá también a la carpeta Datos de Drive el archivo con los años calculados, que es lo único que usa el Gestor de datos para sus comprobaciones de edad.')))return;
var cont=document.getElementById('pbAnoCalc'),barra=document.getElementById('pfAnoCalc'),label=document.getElementById('pfAnoCalcLabel'),btn=document.getElementById('btnCalcularAnosEstimados');
function fase(pct,texto){if(barra)barra.style.width=pct+'%';if(label)label.textContent=texto;}
if(cont)cont.style.display='block';
if(btn)btn.disabled=true;
ejecutarFasesAnosEstimados({
onFase:fase,
onDone:function(cambios,nVaciados){
fase(100,'Subiendo el archivo de años calculados a Drive (Seguridad)...');
guardarAniosCalculadosDrive().then(function(){
fase(100,'Listo');
rStats();doSrch(document.getElementById('si').value);if(cid)rFic(cid);
setTimeout(function(){if(cont)cont.style.display='none';fase(0,'');if(btn)btn.disabled=false;},700);
toast((cambios?('Años estimados recalculados: '+cambios+' registro(s) actualizado(s)'):'No hay cambios respecto al último cálculo')+(nVaciados?'; '+nVaciados+' persona(s) sin año estimado por datos familiares contradictorios (vaciadas)':'')+'. Archivo de años calculados actualizado en Drive.');
}).catch(function(err){
fase(100,'Listo (aviso pendiente)');
rStats();doSrch(document.getElementById('si').value);if(cid)rFic(cid);
setTimeout(function(){if(cont)cont.style.display='none';fase(0,'');if(btn)btn.disabled=false;},700);
toast('Se recalculó localmente, pero NO se pudo subir el archivo a Drive: '+err.message+'. El Gestor de datos seguirá viendo el cálculo anterior hasta que se suba correctamente.',true);
});
},
onError:function(err){
if(cont)cont.style.display='none';
if(btn)btn.disabled=false;
toast('No se pudo guardar: '+err.message,true);
}
});
}
function abrirModalConfigANOCALC(){
if(!esAdministrador()){toast('Solo el Archivero puede configurar los años estimados (ANOCALC)',true);return;}
var modal=document.getElementById('modalConfigANOCALC');
if(!modal)return;
renderConfigANOCALC();
modal.style.display='flex';
}
function cerrarModalConfigANOCALC(){var m=document.getElementById('modalConfigANOCALC');if(m)m.style.display='none';}
function renderConfigANOCALC(){
var cont=document.getElementById('configANOCALCBody');
if(!cont)return;
var stats=null;
try{stats=D.length?calcularEstadisticasArbol():null;}catch(e){stats=null;}
var h='<p style="font-size:12px;color:var(--muted);margin-bottom:12px">Estos valores se usan para calcular el año estimado (\u2248) de las personas sin año propio. Deja un campo vacío para usar el cálculo automático a partir de los datos reales de tu árbol (o el valor por defecto si no hay datos suficientes).</p>';
['padre','madre','hermanos','conyuge'].forEach(function(tipo){
var manual=ANOCALC_MEDIAS_MANUAL[tipo];
var auto=stats?stats[tipo]:null;
var autoTxt=auto?(' — automático actual: '+Math.round(auto.media)+' años ('+(auto.origen==='estadistica'?'calculado de '+auto.n+' caso(s) real(es)':'valor por defecto')+')'):'';
h+='<div class="ef-row"><div class="ef-field"><span class="ef-label">'+esc(etiquetaMediaANOCALC(tipo))+'</span>';
h+='<input class="ef-input" type="number" min="0" step="1" id="cfgAnocalc_'+tipo+'" placeholder="Automático" value="'+(manual!==null&&manual!==undefined?esc(String(manual)):'')+'">';
h+='<span style="font-size:10px;color:var(--muted)">'+esc(autoTxt)+'</span></div></div>';
});
cont.innerHTML=h;
}
async function guardarConfigANOCALC(){
if(!(await exigirIdentidadGoogle()))return;
var valores={},ok=true;
['padre','madre','hermanos','conyuge'].forEach(function(tipo){
var el=document.getElementById('cfgAnocalc_'+tipo);
var txt=el?el.value.trim():'';
if(txt===''){valores[tipo]=null;return;}
var n=Number(txt);
if(!isFinite(n)||isNaN(n)||n<=0||n>=100)ok=false;
valores[tipo]=n;
});
if(!ok){toast('Introduce números positivos razonables (entre 0 y 100 años), o deja el campo vacío para usar el cálculo automático',true);return;}
var cambios=['padre','madre','hermanos','conyuge'].some(function(tipo){return ANOCALC_MEDIAS_MANUAL[tipo]!==valores[tipo];});
['padre','madre','hermanos','conyuge'].forEach(function(tipo){ANOCALC_MEDIAS_MANUAL[tipo]=valores[tipo];});
guardarMediasManualesANOCALC().then(async function(){
toast('Configuración de ANOCALC guardada');
cerrarModalConfigANOCALC();
if(cambios&&D.length&&(await confirmarApp('Has cambiado las medias de ANOCALC. Esto puede modificar los años estimados de muchas personas. ¿Recalcular ahora?')))recalcularAnosEstimadosManual();
}).catch(function(err){toast('No se pudo guardar la configuración: '+err.message,true);});
}
async function restaurarConfigANOCALCAutomatica(){
if(!(await exigirIdentidadGoogle()))return;
var huboManual=['padre','madre','hermanos','conyuge'].some(function(tipo){return ANOCALC_MEDIAS_MANUAL[tipo]!==null;});
['padre','madre','hermanos','conyuge'].forEach(function(tipo){ANOCALC_MEDIAS_MANUAL[tipo]=null;});
guardarMediasManualesANOCALC().then(async function(){
toast('Configuración manual eliminada: se usará el cálculo automático');
renderConfigANOCALC();
if(huboManual&&D.length&&(await confirmarApp('Has restaurado el cálculo automático de ANOCALC. Esto puede modificar los años estimados de muchas personas. ¿Recalcular ahora?')))recalcularAnosEstimadosManual();
}).catch(function(err){toast('No se pudo guardar: '+err.message,true);});
}
var LUGARCALC_PAIS_DEFECTO='España';
var LUGARCALC_PORC_PAIS_DEFECTO=80;
var LUGARCALC_MAX_NIVELES=30;
function tieneLugarReal(p){return!!(p&&p.LUGARNAC&&String(p.LUGARNAC).trim()!=='');}
function lugarNormalizado(s){return String(s||'').trim().toLowerCase().replace(/\s+/g,' ');}
function adyacenciaLugar(id){
var p=PI[id];if(!p)return[];
var out=[];
if(p.PADRE&&PI[p.PADRE])out.push({id:p.PADRE,tipo:'padre'});
if(p.MADRE&&PI[p.MADRE])out.push({id:p.MADRE,tipo:'madre'});
(HD[id]||[]).forEach(function(hid){if(PI[hid])out.push({id:hid,tipo:'hijo'});});
gHerm(id).forEach(function(h){if(h.ID!==id)out.push({id:h.ID,tipo:'hermano/a'});});
[1,2,3,4,5,6].forEach(function(n){var cid2=p['M'+n];if(cid2&&PI[cid2])out.push({id:cid2,tipo:'cónyuge'});});
return out;
}
function calcularLugaresEstimados(){
var dist={},labels={},visited={};
D.forEach(function(p){
if(tieneLugarReal(p)){visited[p.ID]=true;dist[p.ID]=0;labels[p.ID]=[{origenId:p.ID,lugar:String(p.LUGARNAC).trim()}];}
});
var frontier=Object.keys(visited),nivel=0;
while(frontier.length&&nivel<LUGARCALC_MAX_NIVELES){
var siguiente={};
frontier.forEach(function(id){
adyacenciaLugar(id).forEach(function(ed){
if(visited[ed.id])return;
if(!siguiente[ed.id])siguiente[ed.id]=[];
labels[id].forEach(function(lbl){siguiente[ed.id].push({origenId:lbl.origenId,lugar:lbl.lugar,ultimoTramo:ed.tipo});});
});
});
var idsSig=Object.keys(siguiente);
if(!idsSig.length)break;
idsSig.forEach(function(nid){
visited[nid]=true;dist[nid]=nivel+1;
var vistos={},dedup=[];
siguiente[nid].forEach(function(l){if(!vistos[l.origenId]){vistos[l.origenId]=true;dedup.push(l);}});
labels[nid]=dedup;
});
frontier=idsSig;nivel++;
}
return{dist:dist,labels:labels};
}
function construirEstimacionLugar(id,resultado){
var p=PI[id];
if(!p||tieneLugarReal(p))return null;
var d=resultado.dist[id],labs=resultado.labels[id];
if(d===undefined||!labs||!labs.length){
return{lugar:LUGARCALC_PAIS_DEFECTO,confianza:'por defecto',motivo:'No se ha encontrado ningún familiar (por sangre o matrimonio, en cualquier grado) con lugar de nacimiento real conocido dentro de su rama conectada del árbol. Se aplica el valor por defecto del árbol: '+LUGARCALC_PAIS_DEFECTO+' (país de origen de aproximadamente el '+LUGARCALC_PORC_PAIS_DEFECTO+'% de las personas del árbol con lugar real conocido).'};
}
var conteo={};
labs.forEach(function(l){var k=lugarNormalizado(l.lugar);conteo[k]=(conteo[k]||0)+1;});
var claves=Object.keys(conteo).sort(function(a,b){return conteo[b]-conteo[a];});
var mejorClave=claves[0];
var lugarFinal=labs.filter(function(l){return lugarNormalizado(l.lugar)===mejorClave;})[0].lugar;
var hayDesacuerdo=claves.length>1;
var confianza;
if(d===1)confianza=(!hayDesacuerdo&&labs.length>=2)?'alta':'media';
else confianza='baja';
var fuentes=labs.slice(0,4).map(function(l){var per=PI[l.origenId];var nombreF=per?fn(per):('ID '+l.origenId);return nombreF+(d===1?' ('+l.ultimoTramo+')':'')+' — '+l.lugar;}).join('; ')+(labs.length>4?'; y '+(labs.length-4)+' más':'');
var motivo='Distancia genealógica mínima a un lugar real conocido: '+d+' paso(s). Familiar(es) más cercano(s): '+fuentes+'.'+(hayDesacuerdo?' Había desacuerdo entre las fuentes a esa misma distancia; se ha tomado el lugar mayoritario ('+lugarFinal+').':'');
return{lugar:lugarFinal,confianza:confianza,motivo:motivo};
}
function aplicarResultadoLugaresEstimados(resultado){
var cambios=0;
D.forEach(function(p){
if(tieneLugarReal(p)){
if(p.LUGARCALC){p.LUGARCALC='';p.LUGARCALC_CONFIANZA='';p.LUGARCALC_MOTIVO='';cambios++;}
return;
}
var est=construirEstimacionLugar(p.ID,resultado);
if(!est)return;
if(p.LUGARCALC!==est.lugar||p.LUGARCALC_CONFIANZA!==est.confianza||p.LUGARCALC_MOTIVO!==est.motivo){
p.LUGARCALC=est.lugar;p.LUGARCALC_CONFIANZA=est.confianza;p.LUGARCALC_MOTIVO=est.motivo;cambios++;
}
});
bIdx(D);
return cambios;
}
async function recalcularLugaresEstimadosManual(){
if(!D.length){toast('No hay datos cargados',true);return;}
if(!esAdministrador()){toast('Solo el Archivero puede recalcular el lugar estimado (LUGARCALC)',true);return;}
if(!(await exigirIdentidadGoogle()))return;
if(!(await confirmarApp('Se recalculará el lugar de nacimiento estimado de todas las personas sin lugar propio, usando el lugar real conocido del familiar más cercano (padres, hijos, cónyuges y hermanos primero; si no hay ninguno conectado, se usa España por defecto).\nEsto NUNCA modifica ni sobrescribe un lugar de nacimiento real; solo actualiza el campo separado "lugar estimado" (marcado siempre con el símbolo ≈).')))return;
var btn=document.getElementById('btnCalcularLugaresEstimados');
if(btn)btn.disabled=true;
setTimeout(function(){
var cambios;
try{
var resultado=calcularLugaresEstimados();
cambios=aplicarResultadoLugaresEstimados(resultado);
}catch(err){
if(btn)btn.disabled=false;
toast('No se pudo calcular: '+err.message,true);
return;
}
sAll(D,{marcarANOCALCSucio:false}).then(function(){
rStats();var siEl=document.getElementById('si');if(siEl)doSrch(siEl.value);if(cid)rFic(cid);
if(btn)btn.disabled=false;
toast(cambios?('Lugares estimados recalculados: '+cambios+' registro(s) actualizado(s)'):'No hay cambios respecto al último cálculo');
}).catch(function(err){
if(btn)btn.disabled=false;
toast('Se calculó localmente, pero no se pudo guardar: '+err.message,true);
});
},20);
}
