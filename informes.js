/* El Libro de los Ancestros — Informes y pósters (informes.js)
   Paso 5b-2 del plan (v2026.12.11.10). Se carga SOLO desde index_control.html, al abrir el mosaico «Informes y pósters».
   Script clásico, no módulo (los onclick="…" en línea necesitan funciones globales).
   Contiene, COPIADAS TAL CUAL desde index.html y en el mismo orden, las 166 declaraciones que necesita la
   pantalla de Informes (vista vInf y modales de pósters V2, V3, V4 y Cuadro de familia), calculadas con un
   analizador (acorn + eslint-scope) que sigue también las funciones nombradas dentro de cadenas HTML
   (onclick de los modales y de las muestras de color). index.html conserva su propia copia hasta que se
   confirme que esto funciona (regla «copiar, comprobar y solo entonces quitar»).
   Necesita, ya cargados: nucleo.js (fn, sn, esc, toast, puedeVerPersona, fotos bajo demanda…) y, en la página,
   las variables D, PI, HD y cid. Para PDF usa html2canvas y jsPDF si están; si no, «Imprimir» sigue funcionando. */
var INFORMES_VERSION='2026.12.24.1';
/* ===== TAREA 3: DESCARGA DE INFORMES EN PDF (jsPDF + html2canvas) =====
Capa de presentación puramente adicional. No toca D/PI/HD, IndexedDB, Google Drive
ni el motor ANOCALC: reutiliza el HTML que cada informe ya construye para imprimir
y lo convierte en un PDF binario real descargable. El mecanismo de "Imprimir"
(window.print) sigue existiendo tal cual en paralelo, para el poster A3 y el
manual de usuario, que NO se tocan en esta tarea. */
var pdfGenerandoEnCurso=false;
function libreriasPDFDisponibles(){return typeof window.jspdf!=='undefined'&&typeof window.html2canvas!=='undefined';}
/* Si las librerías no llegaron al abrir Informes, se vuelven a pedir al generar (cargarScriptControl está en index_control.html). */
function cargarLibreriasPDF(){
if(libreriasPDFDisponibles())return Promise.resolve();
return Promise.all([
cargarScriptControl('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
cargarScriptControl('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
]);
}
function nombreArchivoPDFSeguro(base){
return String(base||'informe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80)||'informe';
}
function esperarImagenesPDF(cont){
var pre=(typeof fotosRellenarTodoYEsperar==='function')?fotosRellenarTodoYEsperar(cont):Promise.resolve();
return pre.then(function(){
var imgs=cont.querySelectorAll('img');
if(!imgs.length)return Promise.resolve();
var promesas=Array.prototype.slice.call(imgs).map(function(img){
if(img.complete)return Promise.resolve();
return new Promise(function(res){img.onload=res;img.onerror=res;setTimeout(res,3000);});
});
return Promise.all(promesas);
});
}
function obtenerAreaPDF(){
var cont=document.getElementById('pdfArea');
if(!cont){
cont=document.createElement('div');
cont.id='pdfArea';
cont.style.cssText='position:fixed;left:-10000px;top:0;background:#fff;z-index:-1';
document.body.appendChild(cont);
}
return cont;
}
/* Genera y descarga un PDF real a partir de un fragmento HTML de informe (el mismo
que ya se usa para imprimir). Pagina automáticamente si el contenido no cabe en
una sola página A4. boton (opcional) se deshabilita y muestra "Generando..." mientras
dura el proceso, para evitar doble clic; se restaura siempre al terminar. */
async function generarDescargarPDF(htmlContenido,nombreBase,opciones){
opciones=opciones||{};
if(!htmlContenido){toast('Selecciona primero los datos necesarios para este informe',true);return;}
if(pdfGenerandoEnCurso){toast('Ya se está generando un PDF; espera a que termine',true);return;}
pdfGenerandoEnCurso=true;
/* boton: se lee antes de esperar, porque ev.currentTarget deja de valer después. */
var btn=opciones.boton,textoOriginalBtn=btn?btn.innerHTML:'';
if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Generando PDF...';}
toast('Generando PDF, un momento...');
try{await cargarLibreriasPDF();if(!libreriasPDFDisponibles())throw new Error('librerías incompletas');}
catch(e){
pdfGenerandoEnCurso=false;
if(btn){btn.disabled=false;btn.innerHTML=textoOriginalBtn;}
toast('No se pudo preparar el PDF. Comprueba la conexión y vuelve a pulsar, o usa "Imprimir" y elige "Guardar como PDF".',true);
return;
}
var cont=obtenerAreaPDF();
cont.innerHTML='<div id="pdfAreaInner" style="width:190mm;background:#fff;padding:6mm;font-family:Lato,sans-serif;color:#3D2C1E;box-sizing:border-box">'+htmlContenido+'</div>';
try{
await esperarImagenesPDF(cont);
await new Promise(function(r){setTimeout(r,60);});
var inner=document.getElementById('pdfAreaInner');
var canvas=await html2canvas(inner,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
var jsPDFCtor=window.jspdf.jsPDF;
var orientacion=opciones.orientacion||'portrait';
var pdf=new jsPDFCtor({orientation:orientacion,unit:'mm',format:'a4'});
var pageW=pdf.internal.pageSize.getWidth(),pageH=pdf.internal.pageSize.getHeight();
var margin=10;
var usableW=pageW-margin*2,usableH=pageH-margin*2;
var imgW=usableW,imgH=canvas.height*imgW/canvas.width;
if(imgH<=usableH){
pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',margin,margin,imgW,imgH);
}else{
var pxPerMm=canvas.width/imgW;
var pageHeightPx=Math.max(1,Math.floor(usableH*pxPerMm));
var totalPaginas=Math.ceil(canvas.height/pageHeightPx);
for(var i=0;i<totalPaginas;i++){
var sy=i*pageHeightPx,sh=Math.min(pageHeightPx,canvas.height-sy);
var pageCanvas=document.createElement('canvas');
pageCanvas.width=canvas.width;pageCanvas.height=sh;
var ctx=pageCanvas.getContext('2d');
ctx.fillStyle='#ffffff';ctx.fillRect(0,0,pageCanvas.width,pageCanvas.height);
ctx.drawImage(canvas,0,sy,canvas.width,sh,0,0,canvas.width,sh);
var pageImgH=sh/pxPerMm;
if(i>0)pdf.addPage();
pdf.addImage(pageCanvas.toDataURL('image/jpeg',0.92),'JPEG',margin,margin,imgW,pageImgH);
}
}
var fecha=new Date().toISOString().slice(0,10);
var nombreArchivo='libro-ancestros-'+nombreArchivoPDFSeguro(nombreBase)+'-'+fecha+'.pdf';
pdf.save(nombreArchivo);
toast('PDF descargado correctamente');
}catch(err){
console.error('Error al generar el PDF:',err);
toast('No se pudo generar el PDF. Puedes usar "Imprimir" y elegir "Guardar como PDF".',true);
}finally{
cont.innerHTML='';
pdfGenerandoEnCurso=false;
if(btn){btn.disabled=false;btn.innerHTML=textoOriginalBtn;}
}
}
function fDate(d,m,a){if(!a)return'';if(!d||!m)return a;var ms=['','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];return d+' de '+ms[parseInt(m)||0]+' de '+a;}
function fFechaMatrimonio(v){return String(v||'').replace(/(?:\s|T)0{1,2}:0{2}(?::0{2})?(?:\.0+)?Z?$/,'');}
function safeId(sid){return String(sid).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
function ordenarPersonasPorEdad(personas){
return (personas||[]).slice().sort(function(pa,pb){
var ya=getYear(pa),yb=getYear(pb);
if(ya===null&&yb===null)return sn(pa).localeCompare(sn(pb));
if(ya===null)return 1;
if(yb===null)return -1;
if(ya!==yb)return ya-yb;
return sn(pa).localeCompare(sn(pb));
});
}
function ordenarIdsPorEdad(ids){
return ordenarPersonasPorEdad((ids||[]).map(function(id){return PI[id];}).filter(Boolean)).map(function(p){return p.ID;});
}
function esAnioEstimado(p){
return!!(p&&getYearReal(p)===null&&p.ANOCALC!==undefined&&p.ANOCALC!==null&&p.ANOCALC!=='');
}
/* ===== COMPROBADOR DE CONSISTENCIA =====
Todas las comprobaciones se presentan como "posible inconsistencia", nunca como error.
Las comprobaciones con corrección segura y reversible ofrecen "Solucionar" (ahora desde el
Gestor de datos); el resto solo permite "Ver ficha" para revisar el caso a mano. */
var EDAD_MIN_PROGENITOR=14;
function getDeathYear(p){if(!p||isAl(p))return null;if(p.DEFA===undefined||p.DEFA===null||p.DEFA==='')return null;var n=parseInt(p.DEFA,10);return isNaN(n)?null:n;}
var infId=null;
function initInformes(){
if(!infId&&cid&&PI[cid])infId=cid;
var box=document.getElementById('infSelBox');
if(infId&&PI[infId]){box.textContent=fn(PI[infId]);box.classList.remove('empty');}
else{box.textContent='Ninguna persona seleccionada';box.classList.add('empty');}
document.getElementById('rlInf').innerHTML='';
var input=document.getElementById('siInf');
if(input)input.value='';
}
function doSrchInf(q){
q=(q||'').toLowerCase().trim();
var lista=document.getElementById('rlInf');
if(!q){lista.innerHTML='';return;}
var f=D.filter(function(p){return puedeVerPersona(p.ID)&&coincideBusqueda(sn(p)+' '+fn(p),q);});
f.sort(function(a,b){return sn(a).localeCompare(sn(b));});
f=f.slice(0,40);
var h='';
f.forEach(function(p){var al=isAl(p),y=pdAnioTexto(p);h+='<div class="ri" onclick="seleccionarPersonaInforme(\''+safeId(p.ID)+'\')">'+avatarHTML(p)+'<div><div class="rn">'+esc(fn(p))+'</div><div class="ry'+(esAnioEstimado(p)?' anocalc-tag':'')+'">'+esc(String(y))+'</div></div></div>';});
lista.innerHTML=h||'<p style="text-align:center;color:var(--muted);padding:14px">Sin resultados</p>';
}
function seleccionarPersonaInforme(id){
if(!puedeVerPersona(id)){toast('No tienes acceso a esa ficha',true);return;}
infId=id;
var box=document.getElementById('infSelBox');
box.textContent=fn(PI[id]);box.classList.remove('empty');
document.getElementById('rlInf').innerHTML='';
document.getElementById('siInf').value='';
}
/* ===== Cronología ===== */
var croId=null;
var croGenAmpliada=false;
function selPDesdeGantt(id){if(!puedeVerPersona(id)){toast('No tienes acceso a esa ficha',true);return;}croId=id;renderCronologia(id);var box=document.getElementById('croSelBox');box.textContent=fn(PI[id]);box.classList.remove('empty');}
function extraerAnioTexto(s){if(!s)return null;var m=String(s).match(/(\d{4})/);return m?parseInt(m[1],10):null;}
function anioNacimientoPersona(p){return getYear(p);}
function construirEventosPersona(p){
var eventos=[];
var yNac=anioNacimientoPersona(p);
var fNac=fDate(p.NACD,p.NACM,p.NACA);
if(yNac!==null){
var etiquetaAnio=fNac?(' ('+fNac+')'):(esAnioEstimado(p)?' (año estimado automáticamente)':'');
eventos.push({anio:yNac,txt:'Nacimiento'+etiquetaAnio+(p.LUGARNAC?' en '+p.LUGARNAC:'')});
}
[['M1','MF1'],['M2','MF2'],['M3','MF3'],['M4','MF4'],['M5','MF5'],['M6','MF6']].forEach(function(par){
var conyugeId=p[par[0]],fecha=p[par[1]];
var anio=extraerAnioTexto(fecha);
if(anio!==null){
var conyuge=conyugeId&&PI[conyugeId]&&puedeVerPersona(conyugeId)?fn(PI[conyugeId]):'';
eventos.push({anio:anio,txt:'Matrimonio'+(conyuge?' con '+conyuge:'')});
}
});
var hijos=(HD[p.ID]||[]).map(function(x){return PI[x];}).filter(Boolean).filter(function(h){return puedeVerPersona(h.ID);});
hijos.forEach(function(h){
var yh=anioNacimientoPersona(h);
if(yh!==null)eventos.push({anio:yh,txt:'Nacimiento de '+fn(h)+(esAnioEstimado(h)?' (año estimado automáticamente)':'')});
});
var yDef=(!isAl(p)&&p.DEFA)?parseInt(p.DEFA,10):null;
if(yDef!==null){
var fDef=fDate(p.DEFD,p.DEFM,p.DEFA);
eventos.push({anio:yDef,txt:'Defunción'+(fDef?' ('+fDef+')':'')+(p.LUGARDEF?' en '+p.LUGARDEF:'')});
}
eventos.sort(function(a,b){return a.anio-b.anio;});
eventos.forEach(function(e){
e.warn=false;
if(yNac!==null&&e.anio<yNac)e.warn='Ocurre antes del nacimiento registrado ('+yNac+')';
else if(yDef!==null&&e.anio>yDef)e.warn='Ocurre después de la defunción registrada ('+yDef+')';
});
return eventos;
}
function htmlLineaVida(p){
var eventos=construirEventosPersona(p);
var h='<div class="cro-life"><h3>Linea de vida</h3><div class="cro-sub">'+esc(fn(p))+'</div>';
if(!eventos.length){h+='<p style="font-size:12px;color:var(--muted)">No hay suficientes datos con año (nacimiento, matrimonio, hijos o defunción) para construir la linea de vida.</p>';}
else{
eventos.forEach(function(e){
h+='<div class="cro-event'+(e.warn?' warn':'')+'"><div class="cro-event-year">'+e.anio+'</div><div class="cro-event-txt">'+esc(e.txt)+(e.warn?'<span class="cro-event-warn-tag"><i class="fa-solid fa-triangle-exclamation"></i> '+esc(e.warn)+'</span>':'')+'</div></div>';
});
}
h+='</div>';
return h;
}
function construirFamiliaCronologia(p,ampliada){
var vistos={},lista=[];
function add(x,label){if(x&&!vistos[x.ID]&&puedeVerPersona(x.ID)){vistos[x.ID]=true;lista.push({p:x,label:label||''});}}
if(p.PADRE&&PI[p.PADRE])add(PI[p.PADRE],'Padre');
if(p.MADRE&&PI[p.MADRE])add(PI[p.MADRE],'Madre');
gHerm(p.ID).forEach(function(h){add(h,'Hermano/a');});
add(p,'');
CAMPOS_CONYUGE.forEach(function(c){if(p[c]&&PI[p[c]])add(PI[p[c]],'Cónyuge');});
(HD[p.ID]||[]).forEach(function(hid){add(PI[hid],'Hijo/a');});
if(ampliada){
var padre=p.PADRE?PI[p.PADRE]:null,madre=p.MADRE?PI[p.MADRE]:null;
if(padre){
if(padre.PADRE&&PI[padre.PADRE])add(PI[padre.PADRE],'Abuelo paterno');
if(padre.MADRE&&PI[padre.MADRE])add(PI[padre.MADRE],'Abuela paterna');
}
if(madre){
if(madre.PADRE&&PI[madre.PADRE])add(PI[madre.PADRE],'Abuelo materno');
if(madre.MADRE&&PI[madre.MADRE])add(PI[madre.MADRE],'Abuela materna');
}
(HD[p.ID]||[]).forEach(function(hid){
(HD[hid]||[]).forEach(function(nid){add(PI[nid],'Nieto/a');});
});
}
return lista;
}
function htmlGanttFamilia(p,ampliada){
var familia=construirFamiliaCronologia(p,ampliada);
var datos=familia.map(function(item){
var x=item.p;
var yNac=anioNacimientoPersona(x);
var vivo=isAl(x);
var yDef=(!vivo&&x.DEFA)?parseInt(x.DEFA,10):null;
var yFin=yDef!==null?yDef:(vivo?new Date().getFullYear():null);
return{p:x,label:item.label,yNac:yNac,yFin:yFin,vivo:vivo,estimado:esAnioEstimado(x)};
}).filter(function(d){return d.yNac!==null;});
var h='<div class="cro-life"><h3>Comparativa familiar</h3><div class="cro-sub">Padres, hermanos, cónyuges e hijos de '+esc(fn(p))+' sobre un mismo eje temporal'+(ampliada?' · incluye abuelos y nietos':'')+'</div>';
h+='<div style="text-align:right;margin:-2px 0 10px"><button type="button" class="ef-btn ghost" style="padding:5px 10px;font-size:11px" onclick="alternarGeneracionesCronologia()"><i class="fa-solid fa-arrows-up-down"></i> '+(ampliada?'Ver generaciones normales':'Ampliar generaciones')+'</button></div>';
if(datos.length<2){
h+='<p style="font-size:12px;color:var(--muted)">No hay suficientes familiares cercanos con año de nacimiento conocido para comparar.</p></div>';
return h;
}
var anios=[];
datos.forEach(function(d){anios.push(d.yNac);if(d.yFin!==null)anios.push(d.yFin);});
var minA=Math.min.apply(null,anios)-3, maxA=Math.max.apply(null,anios)+3;
var span=Math.max(1,maxA-minA);
function pct(y){return(y-minA)/span*100;}
datos.forEach(function(d){
d.warn=false;
[d.p.PADRE,d.p.MADRE].forEach(function(progId){
if(!progId)return;
var prog=datos.filter(function(x){return x.p.ID===progId;})[0];
if(prog&&prog.yNac!==null&&(d.yNac-prog.yNac)<EDAD_MIN_PROGENITOR)d.warn=true;
});
});
datos.sort(function(a,b){return a.yNac-b.yNac;});
h+='<div class="cro-gantt-wrap"><div class="cro-gantt">';
datos.forEach(function(d){
var left=pct(d.yNac),width=Math.max(0.6,pct(d.yFin!==null?d.yFin:d.yNac)-left);
var esExtendida=d.label==='Abuelo paterno'||d.label==='Abuela paterna'||d.label==='Abuelo materno'||d.label==='Abuela materna'||d.label==='Nieto/a';
var prefijo=esExtendida?(d.label+': '):'';
h+='<div class="cro-row"><div class="cro-row-label" title="'+escAttr(prefijo+fn(d.p))+'" onclick="selPDesdeGantt(\''+safeId(d.p.ID)+'\')">'+esc(prefijo+fn(d.p))+(d.p.ID===p.ID?' ★':'')+'</div><div class="cro-track">';
h+='<div class="cro-bar'+(d.vivo?' alive':'')+(d.warn?' warn':'')+(d.estimado?' estimado':'')+'" style="left:'+left.toFixed(2)+'%;width:'+width.toFixed(2)+'%" title="'+d.yNac+(d.estimado?' (año estimado automáticamente)':'')+(d.yFin!==null?' - '+d.yFin:' - presente')+'"></div>';
(HD[d.p.ID]||[]).forEach(function(hid){
if(!puedeVerPersona(hid))return;
var hp=PI[hid],yh=anioNacimientoPersona(hp);
if(yh!==null&&yh>=minA&&yh<=maxA)h+='<div class="cro-marker" style="left:'+pct(yh).toFixed(2)+'%" title="Nace '+escAttr(fn(hp))+' ('+yh+')"></div>';
});
h+='</div></div>';
});
h+='</div>';
var pasos=6,h2='<div class="cro-axis">';
for(var i=0;i<=pasos;i++){var y=Math.round(minA+span*i/pasos);h2+='<span style="left:'+(i/pasos*100).toFixed(2)+'%">'+y+'</span>';}
h2+='</div>';
h+=h2;
h+='<div class="cro-legend"><span><i style="background:rgba(61,44,30,.55)"></i>Fallecido</span><span><i style="background:rgba(44,95,138,.55)"></i>Vivo</span><span><i style="background:#C4653A"></i>Posible edad incoherente con su progenitor mostrado</span><span><i style="background:var(--green)"></i>Nacimiento de un hijo</span><span><i style="background:rgba(61,44,30,.3);border:1px dashed #8a7e6e"></i>Año estimado automáticamente (≈)</span></div>';
h+='</div>';
return h;
}
function renderCronologia(id){
var p=PI[id];
if(!p){document.getElementById('croContenido').innerHTML='';return;}
document.getElementById('croContenido').innerHTML=htmlLineaVida(p)+htmlGanttFamilia(p,croGenAmpliada);
}
function alternarGeneracionesCronologia(){
croGenAmpliada=!croGenAmpliada;
if(croId)renderCronologia(croId);
}
function fechaCorta(p,pref){var d=fDate(p[pref+'D'],p[pref+'M'],p[pref+'A']);return d;}
function nacimientoTextoInforme(p){
var f=fechaCorta(p,'NAC');
if(f)return f;
var yr=getYearReal(p);
if(yr!==null)return String(yr);
if(p.ANOCALC)return'Estimado \u2248 '+p.ANOCALC;
return'Desconocido';
}
function motivoAnioInforme(p){
if(esAnioEstimado(p)&&p.ANOCALC_MOTIVO)return p.ANOCALC_MOTIVO;
return'';
}
function pdCardHTML(p,esposo,sosa){
if(!p)return'';
var y=pdAnioTexto(p);
var foto=tieneFotoP(p)?'<img class="pd-photo-box"'+fotoImgAttrs(p.ID)+'>':'<div class="pd-initial">'+esc(ini(p))+'</div>';
return '<div class="pd-card'+(esposo?' spouse':'')+'">'+foto+'<div class="pd-nombre">'+esc(fn(p))+'</div>'+(y?'<div class="pd-anio">'+esc(y)+'</div>':'')+(sosa?'<div class="pd-sosa">Sosa '+sosa+'</div>':'')+'</div>';
}
function pdCoupleHTML(p,conyugeIds,sosa){
var h=pdCardHTML(p,false,sosa);
(conyugeIds||[]).forEach(function(cid){if(PI[cid]&&puedeVerPersona(cid))h+=pdCardHTML(PI[cid],true);});
return '<div class="pd-couple">'+h+'</div>';
}
var PD_MAX_GEN=6;
function buildArbolDescendenteGrafico(id,visitados,gen){
if(!id||visitados[id]||gen>PD_MAX_GEN)return'';
visitados[id]=true;
var p=PI[id];if(!p)return'';
if(!puedeVerPersona(id))return '<li><div class="pd-couple"><div class="pd-card"><div class="pd-initial">?</div><div class="pd-nombre" style="font-style:italic">Persona no visible</div></div></div></li>';
var conyuges=[p.M1,p.M2,p.M3,p.M4,p.M5,p.M6].filter(function(x){return x&&PI[x];});
var hijos=ordenarIdsPorEdad(HD[id]||[]);
var h='<li>'+pdCoupleHTML(p,conyuges);
if(hijos.length&&gen<PD_MAX_GEN){
h+='<ul>';
hijos.forEach(function(hid){h+=buildArbolDescendenteGrafico(hid,visitados,gen+1);});
h+='</ul>';
}
h+='</li>';
return h;
}
function construirHTMLArbolDescendente(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
return '<div class="print-report">'+logoFamiliaHTML()+'<h1>Árbol descendente de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+'</div><div class="pd-tree-wrap"><ul class="pd-tree">'+buildArbolDescendenteGrafico(infId,{},0)+'</ul></div></div>';
}
function descargarArbolDescendente(){
var html=construirHTMLArbolDescendente();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarArbolDescendentePDF(ev){
var html=construirHTMLArbolDescendente();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'arbol-descendente-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget,orientacion:'landscape'});
}
/* ===== POSTER ASCENDENTE A3: PLANTILLA FIJA (SVG) — VERSION 7 ===== */
var ASC_PAGE_W=420, ASC_PAGE_H=297;
var ASC_ROWS=32;
var ASC_THIN_H=5.0;
var ASC_ROW_TOP=15.18, ASC_ROW_BOTTOM_MARGIN=15.18;
var ASC_LINE_COLOR='#3D2C1E';
var ASC_FAINT_COLOR='#d8d0c0';
var ASC_DEPTH_DIMS=[
{w:19.7,h:25.3,x:188.9},
{w:20.3,h:24.6,x:175.1},
{w:27.6,h:10.4,x:154.2},
{w:21.8,h:10.3,x:142.3},
{w:21.5,h:10.2,x:113.8},
{w:34.0,h:ASC_THIN_H,x:67.0}
];
var ASC_GEN8_W=27.0, ASC_GEN8_PADRE_X=9.0;
var ASC_GEN8_MADRE_X=ASC_GEN8_PADRE_X+ASC_GEN8_W;
var ASC_BG_OPTIONS=[
{id:'blanco',label:'Blanco',hex:'#FFFFFF'},
{id:'marfil',label:'Marfil',hex:'#FFFFF2'},
{id:'beige',label:'Beige',hex:'#F3ECDD'},
{id:'crema',label:'Crema',hex:'#FDF6E3'},
{id:'gris',label:'Gris muy claro',hex:'#F1F1EF'},
{id:'rosa',label:'Rosa palo',hex:'#FBEDEE'},
{id:'verde',label:'Verde salvia',hex:'#EEF3E7'},
{id:'azul',label:'Azul cielo',hex:'#EAF1F6'}
];
var ascPosterBg=ASC_BG_OPTIONS[0].hex;
var ascRowIndex=0;
function ascRowY(i){
var top=ASC_ROW_TOP+ASC_THIN_H/2, bottom=ASC_PAGE_H-ASC_ROW_BOTTOM_MARGIN-ASC_THIN_H/2;
var step=(bottom-top)/(ASC_ROWS-1);
return top+i*step;
}
function ascRecBuild(id,depth){
var p=id?PI[id]:null;
if(depth===5){
var y=ascRowY(ascRowIndex);ascRowIndex++;
var padre={depth:6,y:y,par:'P',persona:(p&&p.PADRE)?PI[p.PADRE]:null,children:null};
var madre={depth:6,y:y,par:'M',persona:(p&&p.MADRE)?PI[p.MADRE]:null,children:null};
padre.has=!!padre.persona;madre.has=!!madre.persona;
return{depth:5,y:y,persona:p,children:[padre,madre],has:!!p||padre.has||madre.has};
}
var padre=ascRecBuild(p&&p.PADRE?p.PADRE:null,depth+1);
var madre=ascRecBuild(p&&p.MADRE?p.MADRE:null,depth+1);
return{depth:depth,y:(padre.y+madre.y)/2,persona:p,children:[padre,madre],has:!!p||padre.has||madre.has};
}
function elegirFondoAscendente(hex){ascPosterBg=hex;}
/* ===== POSTER ASCENDENTE A3 — VERSION MEJORADA (V2) ===== */
var ASC2_ROOT_W=34.0, ASC2_ROOT_H=26.0;
var ASC2_ROOT_X=(ASC_PAGE_W/2)-(ASC2_ROOT_W/2), ASC2_ROOT_Y=278.0;
var ASC2_SPOUSE_W=24.0, ASC2_SPOUSE_H=19.0, ASC2_SPOUSE_GAP=3.5;
var ASC2_DEPTH_DIMS=[
{w:ASC_DEPTH_DIMS[0].w+5.3,h:ASC_DEPTH_DIMS[0].h+5.5,x:(ASC_DEPTH_DIMS[0].x+ASC_DEPTH_DIMS[0].w)-(ASC_DEPTH_DIMS[0].w+5.3)},
{w:ASC_DEPTH_DIMS[1].w+3.7,h:ASC_DEPTH_DIMS[1].h+4.0,x:(ASC_DEPTH_DIMS[1].x+ASC_DEPTH_DIMS[1].w)-(ASC_DEPTH_DIMS[1].w+3.7)},
ASC_DEPTH_DIMS[2],
ASC_DEPTH_DIMS[3],ASC_DEPTH_DIMS[4],ASC_DEPTH_DIMS[5]
];
function ascGetBoxGeomV2(depth,esPadre,par){
var w,h,x;
if(depth===6){w=ASC_GEN8_W;h=ASC_THIN_H;x=(par==='P')?ASC_GEN8_PADRE_X:ASC_GEN8_MADRE_X;}
else{var d=ASC2_DEPTH_DIMS[depth];w=d.w;h=d.h;x=d.x;}
return{x:esPadre?x:(ASC_PAGE_W-x-w),w:w,h:h};
}
var ascClip2Id=0;
function nombreParaPoster(p, gen){
if(!p) return '?';
if(gen <= 3) return fn(p);
var nom = String(p.NOMBRE || '').trim();
var ap1 = String(p.APELLIDO1 || '').trim();
return (nom + (ap1 ? ' ' + ap1 : '')).trim() || '?';
}
function dividirNombreLineas(nombre, maxChars, maxLineas){
maxLineas = maxLineas || 2;
var palabras = nombre.split(' ').filter(function(w){ return w.length > 0; });
if(palabras.length <= 1 || nombre.length <= maxChars) return [nombre];
function intentarDividir(palabrasRestantes, lineasRestantes){
if(lineasRestantes === 1){
var txt = palabrasRestantes.join(' ');
return txt.length <= maxChars ? [txt] : null;
}
var mejor = null, mejorDiff = Infinity;
for(var i = 1; i < palabrasRestantes.length; i++){
var primera = palabrasRestantes.slice(0, i).join(' ');
if(primera.length > maxChars) continue;
var sub = intentarDividir(palabrasRestantes.slice(i), lineasRestantes - 1);
if(!sub) continue;
var resultado = [primera].concat(sub);
var lens = resultado.map(function(l){return l.length;});
var diff = Math.max.apply(null, lens) - Math.min.apply(null, lens);
if(diff < mejorDiff){ mejorDiff = diff; mejor = resultado; }
}
return mejor;
}
for(var l = 2; l <= maxLineas; l++){
var res = intentarDividir(palabras, l);
if(res) return res;
}
return [nombre];
}
function truncarTexto(texto, maxChars){
if(!texto || texto.length <= maxChars) return texto;
if(maxChars <= 1) return texto.charAt(0);
return texto.slice(0, maxChars - 1) + '…';
}
function ascBoxConFotoSVG(x, y, w, h, persona, depth){
ascClip2Id++;
var clipId = 'ascClip2_' + ascClip2Id;
var out = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.6" ry="0.6" fill="#fff" stroke="' + ASC_LINE_COLOR + '" stroke-width="0.3"/>';
var padX = w * 0.08;
var fotoH = h * 0.50, fotoW = w - 2 * padX, fotoY = y + h * 0.06, fotoX = x + padX;
out += '<clipPath id="' + clipId + '"><rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.4" ry="0.4"/></clipPath>';
out += '<rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.4" ry="0.4" fill="#fff"/>';
out += '<image x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" href="' + escAttr(fotoDU(persona)) + '" preserveAspectRatio="xMidYMid meet" clip-path="url(#' + clipId + ')"/>';
var gen = depth + 1;
var nombreRaw = nombreParaPoster(persona, gen);
var anio = pdAnioTexto(persona);
var fsN = depth === -1 ? 3.2 : (depth === 0 ? 2.5 : 2.3);
var fsA = fsN * 0.68;
var textTop = fotoY + fotoH + h * 0.05;
var maxCharsLinea = Math.floor((w - 2 * padX) / (fsN * 0.54));
var lineas = dividirNombreLineas(nombreRaw, maxCharsLinea);
var textAvailH = (y + h) - textTop - h * 0.03;
var totalTextH = lineas.length * fsN * 1.1 + (anio ? fsA * 1.2 : 0);
if(totalTextH > textAvailH && lineas.length > 1){
lineas = [nombreRaw];
totalTextH = fsN * 1.1 + (anio ? fsA * 1.2 : 0);
}
if(lineas.length === 1 && lineas[0].length > maxCharsLinea){
lineas = [truncarTexto(lineas[0], maxCharsLinea)];
}
if(totalTextH > textAvailH && anio){
anio = null;
totalTextH = lineas.length * fsN * 1.1;
}
var startY = textTop + (textAvailH - totalTextH) / 2 + fsN * 0.85;
if(startY < textTop + fsN * 0.85) startY = textTop + fsN * 0.85;
ascClip2Id++;
var textClipId = 'ascClip2_' + ascClip2Id;
out += '<clipPath id="' + textClipId + '"><rect x="' + x.toFixed(2) + '" y="' + textTop.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + (y + h - textTop).toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + textClipId + ')">';
lineas.forEach(function(lin, i){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + i * fsN * 1.1).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(lin) + '</text>';
});
if(anio){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + lineas.length * fsN * 1.1).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-size="' + fsA.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
}
out += '</g>';
return out;
}
function ascBoxFotoIzquierdaSVG(x, y, w, h, persona, depth){
ascClip2Id++;
var clipId = 'ascClip2_' + ascClip2Id;
var out = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.5" ry="0.5" fill="#fff" stroke="' + ASC_LINE_COLOR + '" stroke-width="0.3"/>';
var padY = h * 0.08, padX = w * 0.04;
var fotoH = h - 2 * padY;
var fotoW = Math.min(fotoH * 1.15, w * 0.26);
var fotoX = x + padX, fotoY = y + padY;
out += '<clipPath id="' + clipId + '"><rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.3" ry="0.3" fill="#fff"/>';
out += '<image x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" href="' + escAttr(fotoDU(persona)) + '" preserveAspectRatio="xMidYMid meet" clip-path="url(#' + clipId + ')"/>';
var textX = fotoX + fotoW + padX * 1.5;
var textAvailW = (x + w) - textX - padX;
var nombreRaw = nombreParaPoster(persona, 3);
var anio = pdAnioTexto(persona);
var fsN = 1.75;
var fsA = fsN * 0.72;
var maxCharsLinea = Math.floor(textAvailW / (fsN * 0.52));
var lineas = dividirNombreLineas(nombreRaw, maxCharsLinea, 3);
var totalTextH = lineas.length * fsN * 1.08 + (anio ? fsA * 1.15 : 0);
var textAvailH = h - padY * 2;
if(totalTextH > textAvailH && lineas.length > 1){
lineas = [truncarTexto(nombreRaw, maxCharsLinea)];
totalTextH = fsN * 1.08 + (anio ? fsA * 1.15 : 0);
}
if(lineas.length === 1 && lineas[0].length > maxCharsLinea){
lineas = [truncarTexto(lineas[0], maxCharsLinea)];
}
if(totalTextH > textAvailH && anio) anio = null;
var startY = y + h / 2 - totalTextH / 2 + fsN * 0.85;
ascClip2Id++;
var textClipId = 'ascClip2_' + ascClip2Id;
out += '<clipPath id="' + textClipId + '"><rect x="' + textX.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + (x + w - textX).toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + textClipId + ')">';
lineas.forEach(function(lin, i){
out += '<text x="' + textX.toFixed(2) + '" y="' + (startY + i * fsN * 1.08).toFixed(2) + '" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(lin) + '</text>';
});
if(anio){
out += '<text x="' + textX.toFixed(2) + '" y="' + (startY + lineas.length * fsN * 1.08).toFixed(2) + '" font-family="Lato,sans-serif" font-size="' + fsA.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
}
out += '</g>';
return out;
}
function ascBoxSinFotoSVG(x, y, w, h, persona, depth){
var out = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.6" ry="0.6" fill="#fff" stroke="' + ASC_LINE_COLOR + '" stroke-width="0.3"/>';
var gen = depth + 1;
var nombreRaw = nombreParaPoster(persona, gen);
var anio = pdAnioTexto(persona);
var padX = w * 0.08;
var fsN;
if(depth === -1) fsN = 3.2;
else if(depth === 0) fsN = 2.6;
else if(depth === 1) fsN = 2.4;
else if(depth === 2) fsN = 1.9;
else fsN = Math.max(1.1, Math.min(1.4, h * 0.30));
var fsA = fsN * 0.68;
var maxLineas = (depth === 2) ? 3 : 2;
var maxCharsLinea = Math.floor((w - 2 * padX) / (fsN * 0.52));
var lineas = (depth >= -1 && depth <= 2) ? dividirNombreLineas(nombreRaw, maxCharsLinea, maxLineas) : [truncarTexto(nombreRaw, maxCharsLinea)];
if(lineas.length === 1 && lineas[0].length > maxCharsLinea){
lineas = [truncarTexto(lineas[0], maxCharsLinea)];
}
var totalTextH = lineas.length * fsN * 1.08 + (anio ? fsA * 1.15 : 0);
var textAvailH = h - padX * 2;
if(totalTextH > textAvailH && lineas.length > 1){
lineas = [truncarTexto(nombreRaw, maxCharsLinea)];
totalTextH = fsN * 1.08 + (anio ? fsA * 1.15 : 0);
}
if(totalTextH > textAvailH && anio) anio = null;
var startY = y + h / 2 - totalTextH / 2 + fsN * 0.85;
ascClip2Id++;
var textClipId = 'ascClip2_' + ascClip2Id;
out += '<clipPath id="' + textClipId + '"><rect x="' + (x + 0.5).toFixed(2) + '" y="' + (y + 0.5).toFixed(2) + '" width="' + (w - 1).toFixed(2) + '" height="' + (h - 1).toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + textClipId + ')">';
lineas.forEach(function(lin, i){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + i * fsN * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(lin) + '</text>';
});
if(anio){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + lineas.length * fsN * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-size="' + fsA.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
}
out += '</g>';
return out;
}
function ascBoxSVGV2(x, y, w, h, persona, depth, thin){
if(!persona){
var out0 = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.5" ry="0.5" fill="none" stroke="' + ASC_FAINT_COLOR + '" stroke-width="0.25" stroke-dasharray="1.4,1.1"/>';
if(h >= 8) out0 += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (y + h / 2 + h * 0.12).toFixed(2) + '" text-anchor="middle" font-family="Cinzel,serif" font-size="' + Math.min(h * 0.35, 6).toFixed(2) + '" fill="' + ASC_FAINT_COLOR + '" opacity="0.8">?</text>';
return out0;
}
if(thin){
var gen = depth + 1;
var nombreRaw = nombreParaPoster(persona, gen);
var anio = pdAnioTexto(persona);
var out = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.5" ry="0.5" fill="#fff" stroke="' + ASC_LINE_COLOR + '" stroke-width="0.25"/>';
var padX = w * 0.07;
var fsN = Math.max(1.15, Math.min(1.4, h * 0.30));
var fsA = fsN * 0.8;
var maxCharsLinea = Math.floor((w - 2 * padX) / (fsN * 0.54));
var nombreTruncado = truncarTexto(nombreRaw, maxCharsLinea);
ascClip2Id++;
var clipId = 'ascClipThin_' + ascClip2Id;
out += '<clipPath id="' + clipId + '"><rect x="' + (x + 0.3).toFixed(2) + '" y="' + (y + 0.3).toFixed(2) + '" width="' + (w - 0.6).toFixed(2) + '" height="' + (h - 0.6).toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + clipId + ')">';
var textY1 = y + h / 2 - (anio ? fsN * 0.45 : 0);
var textY2 = y + h / 2 + fsN * 0.55;
out += '<text x="' + (x + padX).toFixed(2) + '" y="' + textY1.toFixed(2) + '" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(nombreTruncado) + '</text>';
if(anio) out += '<text x="' + (x + padX).toFixed(2) + '" y="' + textY2.toFixed(2) + '" font-family="Lato,sans-serif" font-size="' + fsA.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
out += '</g>';
return out;
}
var conFoto = (depth === -1 || depth === 0 || depth === 1) && fotoDU(persona);
if(conFoto) return ascBoxConFotoSVG(x, y, w, h, persona, depth);
if(depth === 2 && fotoDU(persona)) return ascBoxFotoIzquierdaSVG(x, y, w, h, persona, depth);
return ascBoxSinFotoSVG(x, y, w, h, persona, depth);
}
function ascSpouseBoxSVG(persona){
if(!persona) return '';
var w = ASC2_SPOUSE_W, h = ASC2_SPOUSE_H;
var x = ASC2_ROOT_X - ASC2_SPOUSE_GAP - w;
var y = ASC2_ROOT_Y - h / 2;
var out = '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="0.6" ry="0.6" fill="#fff" stroke="' + ASC_LINE_COLOR + '" stroke-width="0.25" stroke-dasharray="1.6,1.1"/>';
var nombreRaw = nombreParaPoster(persona, 0);
var anio = pdAnioTexto(persona);
var padX = w * 0.08;
if(fotoDU(persona)){
ascClip2Id++;
var clipId = 'ascClip2_' + ascClip2Id;
var fotoH = h * 0.50, fotoW = w - 2 * padX, fotoY = y + h * 0.06, fotoX = x + padX;
out += '<clipPath id="' + clipId + '"><rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.35" ry="0.35"/></clipPath>';
out += '<rect x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" rx="0.35" ry="0.35" fill="#fff"/>';
out += '<image x="' + fotoX.toFixed(2) + '" y="' + fotoY.toFixed(2) + '" width="' + fotoW.toFixed(2) + '" height="' + fotoH.toFixed(2) + '" href="' + escAttr(fotoDU(persona)) + '" preserveAspectRatio="xMidYMid meet" clip-path="url(#' + clipId + ')"/>';
var fsN = 1.75;
var fsA = fsN * 0.68;
var maxCharsLinea = Math.floor((w - 2 * padX) / (fsN * 0.52));
var lineas = dividirNombreLineas(nombreRaw, maxCharsLinea, 3);
var textTop = fotoY + fotoH + h * 0.04;
var textAvailH = (y + h) - textTop - h * 0.03;
var totalTextH = lineas.length * fsN * 1.08 + (anio ? fsA * 1.15 : 0);
if(totalTextH > textAvailH && lineas.length > 1){
lineas = [truncarTexto(nombreRaw, maxCharsLinea)];
totalTextH = fsN * 1.08 + (anio ? fsA * 1.15 : 0);
}
if(lineas.length === 1 && lineas[0].length > maxCharsLinea){
lineas = [truncarTexto(lineas[0], maxCharsLinea)];
}
if(totalTextH > textAvailH && anio) anio = null;
var startY = textTop + (textAvailH - totalTextH) / 2 + fsN * 0.85;
if(startY < textTop + fsN * 0.85) startY = textTop + fsN * 0.85;
ascClip2Id++;
var textClipId = 'ascClip2_' + ascClip2Id;
out += '<clipPath id="' + textClipId + '"><rect x="' + x.toFixed(2) + '" y="' + textTop.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + (y + h - textTop).toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + textClipId + ')">';
lineas.forEach(function(lin, i){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + i * fsN * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(lin) + '</text>';
});
if(anio){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + lineas.length * fsN * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-size="' + fsA.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
}
out += '</g>';
} else {
var fsN2 = 1.9;
var fsA2 = fsN2 * 0.7;
var maxCharsLinea = Math.floor((w - 2 * padX) / (fsN2 * 0.52));
var lineas = dividirNombreLineas(nombreRaw, maxCharsLinea, 3);
if(lineas.length === 1 && lineas[0].length > maxCharsLinea){
lineas = [truncarTexto(lineas[0], maxCharsLinea)];
}
var totalTextH = lineas.length * fsN2 * 1.08 + (anio ? fsA2 * 1.15 : 0);
var textAvailH = h - padX * 2;
if(totalTextH > textAvailH && anio) anio = null;
var startY = y + h / 2 - totalTextH / 2 + fsN2 * 0.85;
ascClip2Id++;
var textClipId = 'ascClip2_' + ascClip2Id;
out += '<clipPath id="' + textClipId + '"><rect x="' + (x + 0.5).toFixed(2) + '" y="' + (y + 0.5).toFixed(2) + '" width="' + (w - 1).toFixed(2) + '" height="' + (h - 1).toFixed(2) + '" rx="0.3" ry="0.3"/></clipPath>';
out += '<g clip-path="url(#' + textClipId + ')">';
lineas.forEach(function(lin, i){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + i * fsN2 * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-weight="700" font-size="' + fsN2.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '">' + esc(lin) + '</text>';
});
if(anio){
out += '<text x="' + (x + w / 2).toFixed(2) + '" y="' + (startY + lineas.length * fsN2 * 1.08).toFixed(2) + '" text-anchor="middle" font-family="Lato,sans-serif" font-size="' + fsA2.toFixed(2) + '" fill="' + ASC_LINE_COLOR + '" opacity="0.72">' + esc(anio) + '</text>';
}
out += '</g>';
}
return out;
}
function ascNodeSVGV2(node,esPadre){
var g=ascGetBoxGeomV2(node.depth,esPadre,node.par);
var out=ascBoxSVGV2(g.x,node.y-g.h/2,g.w,g.h,node.persona,node.depth,node.depth>=3);
if(node.children){
var hijoP=node.children[0],hijoM=node.children[1];
var outwardX=esPadre?g.x:g.x+g.w;
if(node.depth===5){
var gm=ascGetBoxGeomV2(6,esPadre,'M');
var edgeM=esPadre?(gm.x+gm.w):gm.x;
var hayP=hijoP.has||hijoM.has;
out+='<line x1="'+outwardX.toFixed(2)+'" y1="'+node.y.toFixed(2)+'" x2="'+edgeM.toFixed(2)+'" y2="'+node.y.toFixed(2)+'" stroke="'+(hayP?ASC_LINE_COLOR:ASC_FAINT_COLOR)+'" stroke-width="'+(hayP?0.25:0.18)+'"/>';
}else{
var gc=ascGetBoxGeomV2(node.depth+1,esPadre,null);
var childCenterX=esPadre?(gc.x+gc.w):gc.x;
var gap=Math.abs(esPadre?(g.x-(gc.x+gc.w)):(gc.x-(g.x+g.w)));
var trunkX=esPadre?(outwardX-gap/2):(outwardX+gap/2);
var hayT=hijoP.has||hijoM.has;
var colT=hayT?ASC_LINE_COLOR:ASC_FAINT_COLOR, wT=hayT?0.25:0.18;
var colP=hijoP.has?ASC_LINE_COLOR:ASC_FAINT_COLOR, wP=hijoP.has?0.25:0.18;
var colM=hijoM.has?ASC_LINE_COLOR:ASC_FAINT_COLOR, wM=hijoM.has?0.25:0.18;
out+='<line x1="'+outwardX.toFixed(2)+'" y1="'+node.y.toFixed(2)+'" x2="'+trunkX.toFixed(2)+'" y2="'+node.y.toFixed(2)+'" stroke="'+colT+'" stroke-width="'+wT+'"/>';
out+='<line x1="'+trunkX.toFixed(2)+'" y1="'+hijoP.y.toFixed(2)+'" x2="'+trunkX.toFixed(2)+'" y2="'+hijoM.y.toFixed(2)+'" stroke="'+colT+'" stroke-width="'+wT+'"/>';
out+='<line x1="'+trunkX.toFixed(2)+'" y1="'+hijoP.y.toFixed(2)+'" x2="'+childCenterX.toFixed(2)+'" y2="'+hijoP.y.toFixed(2)+'" stroke="'+colP+'" stroke-width="'+wP+'"/>';
out+='<line x1="'+trunkX.toFixed(2)+'" y1="'+hijoM.y.toFixed(2)+'" x2="'+childCenterX.toFixed(2)+'" y2="'+hijoM.y.toFixed(2)+'" stroke="'+colM+'" stroke-width="'+wM+'"/>';
}
out+=ascNodeSVGV2(hijoP,esPadre);
out+=ascNodeSVGV2(hijoM,esPadre);
}
return out;
}
function buildAscPosterSVGStringV2(rootId){
ascClip2Id=0;
var p=PI[rootId];
ascRowIndex=0;var arbolPadre=ascRecBuild(p.PADRE,0);
ascRowIndex=0;var arbolMadre=ascRecBuild(p.MADRE,0);
var gen2Y=arbolPadre.y;
var g0Padre=ascGetBoxGeomV2(0,true),g0Madre=ascGetBoxGeomV2(0,false);
var svg='';
svg+=ascNodeSVGV2(arbolPadre,true);
svg+=ascNodeSVGV2(arbolMadre,false);
svg+='<line x1="'+(ASC_PAGE_W/2).toFixed(2)+'" y1="'+ASC2_ROOT_Y.toFixed(2)+'" x2="'+(ASC_PAGE_W/2).toFixed(2)+'" y2="'+gen2Y.toFixed(2)+'" stroke="'+ASC_LINE_COLOR+'" stroke-width="0.3"/>';
svg+='<line x1="'+(g0Padre.x+g0Padre.w).toFixed(2)+'" y1="'+gen2Y.toFixed(2)+'" x2="'+g0Madre.x.toFixed(2)+'" y2="'+gen2Y.toFixed(2)+'" stroke="'+ASC_LINE_COLOR+'" stroke-width="0.3"/>';
var conyugeId=null;CAMPOS_CONYUGE.some(function(c){if(p[c]&&PI[p[c]]){conyugeId=p[c];return true;}return false;});
var conyuge=conyugeId?PI[conyugeId]:null;
svg+=ascSpouseBoxSVG(conyuge);
svg+=ascBoxSVGV2(ASC2_ROOT_X,ASC2_ROOT_Y-ASC2_ROOT_H/2,ASC2_ROOT_W,ASC2_ROOT_H,p,-1,false);
var bg='<rect x="0" y="0" width="'+ASC_PAGE_W+'" height="'+ASC_PAGE_H+'" fill="'+ascPosterBg+'"/>';
var marco='<rect x="4" y="4" width="'+(ASC_PAGE_W-8)+'" height="'+(ASC_PAGE_H-8)+'" fill="none" stroke="'+ASC_LINE_COLOR+'" stroke-width="0.6"/>'+
'<rect x="7" y="7" width="'+(ASC_PAGE_W-14)+'" height="'+(ASC_PAGE_H-14)+'" fill="none" stroke="'+ASC_LINE_COLOR+'" stroke-width="0.18"/>';
var titulo='<text x="'+(ASC_PAGE_W/2)+'" y="16" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="6.5" letter-spacing="1.5" fill="'+ASC_LINE_COLOR+'">ÁRBOL GENEALÓGICO</text>'+
'<text x="'+(ASC_PAGE_W/2)+'" y="21.5" text-anchor="middle" font-family="Lato,sans-serif" font-size="2.6" letter-spacing="0.6" fill="'+ASC_LINE_COLOR+'">'+esc('ASCENDIENTES DE '+fn(p).toUpperCase()+' \u00b7 8 GENERACIONES')+'</text>';
var leyenda='<rect x="'+(ASC_PAGE_W/2-36)+'" y="24.3" width="7" height="2.8" fill="none" stroke="'+ASC_FAINT_COLOR+'" stroke-width="0.25" stroke-dasharray="1.4,1.1"/>'+
'<text x="'+(ASC_PAGE_W/2-26)+'" y="26.5" font-family="Lato,sans-serif" font-size="1.9" fill="'+ASC_LINE_COLOR+'" opacity="0.65">= rama pendiente de investigar</text>';
var pie='<text x="'+(ASC_PAGE_W/2)+'" y="'+(ASC_PAGE_H-4.5)+'" text-anchor="middle" font-family="Lato,sans-serif" font-size="2" opacity="0.7" fill="'+ASC_LINE_COLOR+'">'+esc('Generado el '+new Date().toLocaleDateString()+' \u2014 Libro de los Ancestros')+'</text>'+logoFamiliaPoster((ASC_PAGE_W/2)-27,(ASC_PAGE_H-4.5)-3.6,6,0.85);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+ASC_PAGE_W+' '+ASC_PAGE_H+'" width="'+ASC_PAGE_W+'mm" height="'+ASC_PAGE_H+'mm">'+bg+marco+titulo+leyenda+svg+pie+'</svg>';
}
function renderAscBgSwatchesV2(){
var cont=document.getElementById('ascColorSwatchesV2');
if(!cont)return;
cont.innerHTML=ASC_BG_OPTIONS.map(function(c){
var activo=c.hex===ascPosterBg;
return '<button type="button" title="'+esc(c.label)+'" onclick="elegirFondoAscendente(\''+c.hex+'\');renderAscBgSwatchesV2()" style="width:36px;height:36px;border-radius:50%;background:'+c.hex+';border:3px solid '+(activo?'var(--accent)':'#c8c0b0')+';cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15);flex-shrink:0"></button>';
}).join('');
}
function abrirModalAscendentePosterV2(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
renderAscBgSwatchesV2();
document.getElementById('modalPosterAscendenteV2').style.display='flex';
}
function cerrarModalAscendentePosterV2(){document.getElementById('modalPosterAscendenteV2').style.display='none';}
async function generarArbolAscendentePosterV2(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
var svg=await fotosConstruirSVG(function(){return buildAscPosterSVGStringV2(infId);});
var printArea=document.getElementById('printArea');
printArea.innerHTML='<div class="asc-print-page-fixed">'+svg+'</div>';
var styleTag=document.getElementById('pageSizeOverride');
if(!styleTag){styleTag=document.createElement('style');styleTag.id='pageSizeOverride';document.head.appendChild(styleTag);}
styleTag.textContent='@media print{@page{size:A3 landscape;margin:0}}';
cerrarModalAscendentePosterV2();
requestAnimationFrame(function(){
window.print();
setTimeout(function(){if(styleTag)styleTag.textContent='';},600);
});
}
/* ===== POSTER ASCENDENTE A3 VERTICAL (V3) — cuatro generaciones con fotos, estilo cuadro familiar ===== */
var ASCV_W=297, ASCV_H=420;
var ASCV_VERDE='#1F4A38', ASCV_LINEA='#2F5642', ASCV_ORO='#B8975A', ASCV_ORO_CLARO='#E3D3AC', ASCV_TARJETA='#FFFDF6', ASCV_TEXTO='#23402F';
var ASCV_BG_OPTIONS=[{id:'pergamino',label:'Pergamino',hex:'#FBF8EE'}].concat(ASC_BG_OPTIONS);
var ascVertBg=ASCV_BG_OPTIONS[0].hex;
/* Geometria de las 4 filas (mm): w=ancho de la tarjeta, ph=alto de la foto, lh=alto de la zona de texto */
var ASCV_FILAS=[
{y:70, w:54,pw:48,ph:50,lh:17,fsMax:4.2,fsMin:2.6,lineas:2},
{y:169,w:47,pw:41,ph:43,lh:16,fsMax:3.6,fsMin:2.3,lineas:2},
{y:260,w:40,pw:34,ph:36,lh:15,fsMax:3.1,fsMin:2.0,lineas:3},
{y:343,w:30,pw:26,ph:29,lh:14,fsMax:2.6,fsMin:1.6,lineas:3}
];
var ASCV_PAD_SUP=3, ASCV_GAP_FOTO=1.5, ASCV_PAD_INF=1.5;
function ascVAltoFila(f){return ASCV_PAD_SUP+f.ph+ASCV_GAP_FOTO+f.lh+ASCV_PAD_INF;}
function ascVCentros(){
var c3=[];for(var i=0;i<8;i++)c3.push(18+15+33*i);
var c2=[],c1=[];
for(var j=0;j<4;j++)c2.push((c3[2*j]+c3[2*j+1])/2);
for(var k=0;k<2;k++)c1.push((c2[2*k]+c2[2*k+1])/2);
return [[(c1[0]+c1[1])/2],c1,c2,c3];
}
var ASCV_ROLES=[
['INDIVIDUO'],
['PADRE','MADRE'],
['ABUELO PATERNO','ABUELA PATERNA','ABUELO MATERNO','ABUELA MATERNA'],
['BISABUELO','BISABUELA','BISABUELO','BISABUELA','BISABUELO','BISABUELA','BISABUELO','BISABUELA']
];
function ascVRng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
/* Fondo: arbol de hojas suaves (determinista: siempre sale igual) */
function ascVArbolFondoSVG(){
var rnd=ascVRng(20261018);
var ramas='',hojas='',nRama=0,nCopa=0;
var verdes=['#B7C79C','#A6BB88','#C8D5B0','#97AF7B','#BFCDA5'];
function hoja(x,y,ang,s){
hojas+='<use href="#ascvHoja" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+ang.toFixed(0)+') scale('+s.toFixed(2)+')" fill="'+verdes[Math.floor(rnd()*verdes.length)]+'"/>';
}
function rama(x,y,ang,len,w,prof){
var a=ang*Math.PI/180;
var x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;
var am=a+(rnd()-0.5)*0.55;
var cx=x+Math.cos(am)*len*0.55,cy=y+Math.sin(am)*len*0.55;
ramas+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'" stroke-width="'+Math.max(0.3,w).toFixed(2)+'"/>';
if(prof<=2){
for(var i=0;i<3;i++){var t=0.4+rnd()*0.6;hoja(x+(x2-x)*t+(rnd()-0.5)*6,y+(y2-y)*t+(rnd()-0.5)*6,rnd()*360,0.8+rnd()*0.6);nRama++;}
}
if(prof<=0){
for(var m=0;m<7;m++){hoja(x2+(rnd()-0.5)*14,y2+(rnd()-0.5)*14,rnd()*360,0.8+rnd()*0.7);nRama++;}
return;
}
var hijos=prof>=5?2:(rnd()<0.4?2:3);
for(var h=0;h<hijos;h++){
var spread=hijos===2?(h===0?-1:1)*(20+rnd()*22):(h-1)*(28+rnd()*14);
rama(x2,y2,ang+spread+(rnd()-0.5)*8,len*(0.74+rnd()*0.1),w*0.68,prof-1);
}
}
var cx0=ASCV_W/2;
rama(cx0,398,-90,60,9,6);
/* relleno de copa: hojas sueltas dentro de un contorno ovalado, mas densas hacia el centro */
var intentos=0;
while(nCopa<1150&&intentos<20000){
intentos++;
var px=cx0+(rnd()*2-1)*128,py=118+rnd()*278;
var dx=(px-cx0)/128,dy=(py-262)/146,r2=dx*dx+dy*dy;
if(r2>1)continue;
if(rnd()>1.15-r2*0.9)continue;
hoja(px,py,rnd()*360,0.75+rnd()*0.85);nCopa++;
}
return '<defs><path id="ascvHoja" d="M0 0 C1.4 -2.3 4.8 -2.5 6.8 0 C4.8 2.5 1.4 2.3 0 0Z"/><clipPath id="ascvClipMarco"><rect x="11" y="11" width="'+(ASCV_W-22)+'" height="'+(ASCV_H-22)+'"/></clipPath></defs>'+
'<g clip-path="url(#ascvClipMarco)"><g fill="none" stroke="#C2B995" stroke-linecap="round" opacity="0.8">'+ramas+'</g>'+
'<g opacity="0.8">'+hojas+'</g></g>';
}
function ascVAjustarTexto(nombre,anio,aw,ah,fsMax,fsMin,maxLineas){
var fs=fsMax;
function medidas(f,lin,conAnio){
var fsR=Math.min(f*0.72,2.1),fsY=f*0.8;
return{lin:lin,fs:f,fsR:fsR,fsY:fsY,anio:conAnio?anio:'',h:lin.length*f*1.13+(conAnio&&anio?fsY*1.2:0)+fsR*1.4};
}
while(fs>=fsMin-1e-6){
var maxCh=Math.max(4,Math.floor(aw/(fs*0.58)));
var lin=dividirNombreLineas(nombre,maxCh,maxLineas);
var cabe=lin.length<=maxLineas&&lin.every(function(l){return l.length<=maxCh;});
if(cabe){
var m1=medidas(fs,lin,true);if(m1.h<=ah)return m1;
if(anio){var m2=medidas(fs,lin,false);if(m2.h<=ah)return m2;}
}
fs-=0.15;
}
var maxCh2=Math.max(4,Math.floor(aw/(fsMin*0.58)));
var lin2=dividirNombreLineas(nombre,maxCh2,maxLineas).slice(0,maxLineas).map(function(l){return truncarTexto(l,maxCh2);});
return medidas(fsMin,lin2,false);
}
function ascVSiluetaSVG(px,py,pw,ph,color){
return '<circle cx="'+(px+pw/2).toFixed(2)+'" cy="'+(py+ph*0.40).toFixed(2)+'" r="'+(pw*0.17).toFixed(2)+'" fill="'+color+'"/>'+
'<path d="M'+(px+pw*0.12).toFixed(2)+' '+(py+ph).toFixed(2)+' C'+(px+pw*0.12).toFixed(2)+' '+(py+ph*0.70).toFixed(2)+' '+(px+pw*0.30).toFixed(2)+' '+(py+ph*0.62).toFixed(2)+' '+(px+pw/2).toFixed(2)+' '+(py+ph*0.62).toFixed(2)+' C'+(px+pw*0.70).toFixed(2)+' '+(py+ph*0.62).toFixed(2)+' '+(px+pw*0.88).toFixed(2)+' '+(py+ph*0.70).toFixed(2)+' '+(px+pw*0.88).toFixed(2)+' '+(py+ph).toFixed(2)+'Z" fill="'+color+'"/>';
}
/* estado: 'ok' (persona visible), 'oculto' (fuera del alcance del perfil) o 'vacio' (sin datos) */
function ascVTarjetaSVG(cx,fila,estado,persona,rol){
var f=ASCV_FILAS[fila],h=ascVAltoFila(f),x=cx-f.w/2,y=f.y;
var px=cx-f.pw/2,py=y+ASCV_PAD_SUP;
var o='';
var vacio=(estado!=='ok');
o+='<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+f.w+'" height="'+h.toFixed(2)+'" rx="1" ry="1" fill="'+(vacio?ascVertBg:ASCV_TARJETA)+'" stroke="'+(vacio?ASCV_ORO_CLARO:ASCV_ORO)+'" stroke-width="'+(vacio?0.3:0.55)+'"'+(vacio?' stroke-dasharray="1.6,1.2"':'')+'/>';
if(!vacio)o+='<rect x="'+(x+0.9).toFixed(2)+'" y="'+(y+0.9).toFixed(2)+'" width="'+(f.w-1.8)+'" height="'+(h-1.8).toFixed(2)+'" rx="0.6" ry="0.6" fill="none" stroke="'+ASCV_ORO_CLARO+'" stroke-width="0.15"/>';
ascClip2Id++;var clipId='ascvClip_'+ascClip2Id;
o+='<clipPath id="'+clipId+'"><rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+f.pw+'" height="'+f.ph+'" rx="0.5" ry="0.5"/></clipPath>';
o+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+f.pw+'" height="'+f.ph+'" rx="0.5" ry="0.5" fill="'+(vacio?ascVertBg:'#F1EBD9')+'"/>';
if(estado==='ok'&&persona&&fotoDU(persona)){
o+='<image x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+f.pw+'" height="'+f.ph+'" href="'+escAttr(fotoDU(persona))+'" preserveAspectRatio="xMidYMid meet" clip-path="url(#'+clipId+')"/>';
}else{
o+='<g clip-path="url(#'+clipId+')">'+ascVSiluetaSVG(px,py,f.pw,f.ph,vacio?'#EEE7D3':'#D9CFB3')+'</g>';
}
o+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+f.pw+'" height="'+f.ph+'" rx="0.5" ry="0.5" fill="none" stroke="'+(vacio?ASCV_ORO_CLARO:ASCV_ORO)+'" stroke-width="0.35"/>';
/* texto */
var tTop=py+f.ph+ASCV_GAP_FOTO,aw=f.w-2*(f.w*0.06),ah=f.lh;
var nombre,anio='';
if(estado==='ok'){nombre=nombreParaPoster(persona,3).trim()||'?';anio=pdAnioTexto(persona);}
else if(estado==='oculto'){nombre='Persona no visible';}
else{nombre='Por investigar';}
var ajuste=ascVAjustarTexto(nombre,anio,aw,ah,f.fsMax,f.fsMin,f.lineas);
var yy=tTop+(ah-ajuste.h)/2+ajuste.fs*0.85;
if(yy<tTop+ajuste.fs*0.85)yy=tTop+ajuste.fs*0.85;
var colorN=(estado==='ok')?ASCV_TEXTO:'#9AA595';
var estiloN=(estado==='ok')?'font-weight="700"':'font-style="italic"';
ascClip2Id++;var tClip='ascvClip_'+ascClip2Id;
o+='<clipPath id="'+tClip+'"><rect x="'+(x+0.4).toFixed(2)+'" y="'+tTop.toFixed(2)+'" width="'+(f.w-0.8).toFixed(2)+'" height="'+(ah+ASCV_PAD_INF).toFixed(2)+'"/></clipPath><g clip-path="url(#'+tClip+')">';
ajuste.lin.forEach(function(l,i){
o+='<text x="'+cx.toFixed(2)+'" y="'+(yy+i*ajuste.fs*1.13).toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" '+estiloN+' font-size="'+ajuste.fs.toFixed(2)+'" fill="'+colorN+'">'+esc(l)+'</text>';
});
var yNext=yy+(ajuste.lin.length-1)*ajuste.fs*1.13;
if(ajuste.anio){
yNext+=ajuste.fsY*1.2;
o+='<text x="'+cx.toFixed(2)+'" y="'+yNext.toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-size="'+ajuste.fsY.toFixed(2)+'" fill="'+colorN+'" opacity="0.8">'+esc(ajuste.anio)+'</text>';
}
yNext+=ajuste.fsR*1.4;
o+='<text x="'+cx.toFixed(2)+'" y="'+yNext.toFixed(2)+'" text-anchor="middle" font-family="Lato,sans-serif" font-size="'+ajuste.fsR.toFixed(2)+'" letter-spacing="0.25" fill="'+ASCV_ORO+'">('+esc(rol)+')</text>';
o+='</g>';
return o;
}
function ascVEsquinaSVG(){
/* adorno de esquina (se espeja en las otras tres) */
return '<path d="M11 33 Q11 11 33 11" fill="none" stroke="'+ASCV_ORO+'" stroke-width="0.55"/>'+
'<path d="M11 24 Q11 11 24 11" fill="none" stroke="'+ASCV_ORO+'" stroke-width="0.3"/>'+
'<circle cx="11" cy="11" r="1.3" fill="'+ASCV_ORO+'"/>'+
'<path d="M17 14.5 q3 -4.5 8 -3.5 q-2.5 4.5 -8 3.5Z" fill="'+ASCV_ORO+'" opacity="0.75"/>'+
'<path d="M14.5 17 q-4.5 3 -3.5 8 q4.5 -2.5 3.5 -8Z" fill="'+ASCV_ORO+'" opacity="0.75"/>';
}
function ascVAdornoLinea(cx,y,ancho){
var a=cx-ancho/2,b=cx+ancho/2;
return '<line x1="'+a+'" y1="'+y+'" x2="'+(cx-3)+'" y2="'+y+'" stroke="'+ASCV_ORO+'" stroke-width="0.3"/>'+
'<line x1="'+(cx+3)+'" y1="'+y+'" x2="'+b+'" y2="'+y+'" stroke="'+ASCV_ORO+'" stroke-width="0.3"/>'+
'<path d="M'+(cx-2)+' '+y+' L'+cx+' '+(y-1.3)+' L'+(cx+2)+' '+y+' L'+cx+' '+(y+1.3)+'Z" fill="'+ASCV_ORO+'"/>'+
'<circle cx="'+(a-1.5)+'" cy="'+y+'" r="0.6" fill="'+ASCV_ORO+'"/><circle cx="'+(b+1.5)+'" cy="'+y+'" r="0.6" fill="'+ASCV_ORO+'"/>';
}
function buildAscPosterSVGStringV3(rootId){
ascClip2Id=0;
/* niveles de ids: raiz, padres, abuelos, bisabuelos. Al llegar a una persona oculta se deja de subir. */
var niveles=[[String(rootId)]],estados=[['ok']];
for(var l=1;l<=3;l++){
var curIds=[],curEst=[];
niveles[l-1].forEach(function(id,i){
var est=estados[l-1][i],p=(est==='ok'&&id&&PI[id])?PI[id]:null;
[p&&p.PADRE?String(p.PADRE):null,p&&p.MADRE?String(p.MADRE):null].forEach(function(pid){
if(!pid||!PI[pid]){curIds.push(null);curEst.push('vacio');}
else if(!puedeVerPersona(pid)){curIds.push(pid);curEst.push('oculto');}
else{curIds.push(pid);curEst.push('ok');}
});
});
niveles.push(curIds);estados.push(curEst);
}
var centros=ascVCentros();
var conectores='',tarjetas='';
for(var fila=0;fila<4;fila++){
var f=ASCV_FILAS[fila];
for(var i=0;i<niveles[fila].length;i++){
var persona=(estados[fila][i]==='ok'&&niveles[fila][i])?PI[niveles[fila][i]]:null;
tarjetas+=ascVTarjetaSVG(centros[fila][i],fila,estados[fila][i],persona,ASCV_ROLES[fila][i]);
}
if(fila<3){
var fn2=ASCV_FILAS[fila+1],yb=f.y+ascVAltoFila(f),yc=fn2.y,ym=(yb+yc)/2;
for(var j=0;j<niveles[fila].length;j++){
var cP=centros[fila][j],c1=centros[fila+1][2*j],c2=centros[fila+1][2*j+1];
var hay1=estados[fila+1][2*j]!=='vacio',hay2=estados[fila+1][2*j+1]!=='vacio';
var colT=(hay1||hay2)?ASCV_LINEA:ASCV_ORO_CLARO,w=(hay1||hay2)?0.45:0.3;
conectores+='<path d="M'+cP.toFixed(2)+' '+yb.toFixed(2)+' V'+ym.toFixed(2)+' M'+c1.toFixed(2)+' '+ym.toFixed(2)+' H'+c2.toFixed(2)+'" fill="none" stroke="'+colT+'" stroke-width="'+w+'"/>';
conectores+='<path d="M'+c1.toFixed(2)+' '+ym.toFixed(2)+' V'+yc.toFixed(2)+'" fill="none" stroke="'+(hay1?ASCV_LINEA:ASCV_ORO_CLARO)+'" stroke-width="'+(hay1?0.45:0.3)+'"/>';
conectores+='<path d="M'+c2.toFixed(2)+' '+ym.toFixed(2)+' V'+yc.toFixed(2)+'" fill="none" stroke="'+(hay2?ASCV_LINEA:ASCV_ORO_CLARO)+'" stroke-width="'+(hay2?0.45:0.3)+'"/>';
}
}
}
var bg='<rect x="0" y="0" width="'+ASCV_W+'" height="'+ASCV_H+'" fill="'+ascVertBg+'"/>';
var marco='<rect x="6" y="6" width="'+(ASCV_W-12)+'" height="'+(ASCV_H-12)+'" fill="none" stroke="'+ASCV_ORO+'" stroke-width="0.8"/>'+
'<rect x="9" y="9" width="'+(ASCV_W-18)+'" height="'+(ASCV_H-18)+'" fill="none" stroke="'+ASCV_ORO+'" stroke-width="0.25"/>'+
'<g>'+ascVEsquinaSVG()+'</g>'+
'<g transform="translate('+ASCV_W+' 0) scale(-1 1)">'+ascVEsquinaSVG()+'</g>'+
'<g transform="translate(0 '+ASCV_H+') scale(1 -1)">'+ascVEsquinaSVG()+'</g>'+
'<g transform="translate('+ASCV_W+' '+ASCV_H+') scale(-1 -1)">'+ascVEsquinaSVG()+'</g>';
var cx=ASCV_W/2;
var titulo='<text x="'+cx+'" y="34" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="13.5" letter-spacing="0.5" fill="'+ASCV_VERDE+'">ÁRBOL GENEALÓGICO</text>'+
'<text x="'+cx+'" y="45.5" text-anchor="middle" font-family="Cinzel,serif" font-size="6.4" letter-spacing="3.4" fill="'+ASCV_VERDE+'">FAMILIAR</text>'+
ascVAdornoLinea(cx-52,44,38)+ascVAdornoLinea(cx+52,44,38)+
'<text x="'+cx+'" y="57.5" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-size="7.4" fill="'+ASCV_VERDE+'">Cuatro generaciones</text>'+
ascVAdornoLinea(cx,62.5,22);
var pie=ascVAdornoLinea(cx,402,44)+
'<text x="'+cx+'" y="407.5" text-anchor="middle" font-family="Lato,sans-serif" font-size="1.9" fill="'+ASCV_VERDE+'" opacity="0.6">'+esc('Generado el '+new Date().toLocaleDateString()+' \u2014 El Libro de los Ancestros')+'</text>'+logoFamiliaPoster(cx-31,407.5-3.6,7,0.85);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+ASCV_W+' '+ASCV_H+'" width="'+ASCV_W+'mm" height="'+ASCV_H+'mm">'+bg+ascVArbolFondoSVG()+marco+titulo+conectores+tarjetas+pie+'</svg>';
}
function renderAscBgSwatchesV3(){
var cont=document.getElementById('ascColorSwatchesV3');
if(!cont)return;
cont.innerHTML=ASCV_BG_OPTIONS.map(function(c){
var activo=c.hex===ascVertBg;
return '<button type="button" title="'+esc(c.label)+'" onclick="elegirFondoAscendenteV3(\''+c.hex+'\')" style="width:36px;height:36px;border-radius:50%;background:'+c.hex+';border:3px solid '+(activo?'var(--accent)':'#c8c0b0')+';cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15);flex-shrink:0"></button>';
}).join('');
}
function elegirFondoAscendenteV3(hex){ascVertBg=hex;renderAscBgSwatchesV3();}
function abrirModalAscendentePosterV3(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
renderAscBgSwatchesV3();
document.getElementById('modalPosterAscendenteV3').style.display='flex';
}
function cerrarModalAscendentePosterV3(){document.getElementById('modalPosterAscendenteV3').style.display='none';}
async function generarArbolAscendentePosterV3(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
if(!puedeVerPersona(infId)){toast('No tienes acceso a la ficha de esta persona',true);return;}
var svg=await fotosConstruirSVG(function(){return buildAscPosterSVGStringV3(infId);});
var printArea=document.getElementById('printArea');
printArea.innerHTML='<div class="asc-print-page-vert">'+svg+'</div>';
var styleTag=document.getElementById('pageSizeOverride');
if(!styleTag){styleTag=document.createElement('style');styleTag.id='pageSizeOverride';document.head.appendChild(styleTag);}
styleTag.textContent='@media print{@page{size:A3 portrait;margin:0}}';
cerrarModalAscendentePosterV3();
requestAnimationFrame(function(){
window.print();
setTimeout(function(){if(styleTag)styleTag.textContent='';},600);
});
}
/* ===== POSTER ASCENDENTE A3 VERTICAL (V4) — marcos rectangulares dorados, 5 generaciones, ramas de olivo ===== */
var ASCO_VERDE='#2F4A2F', ASCO_TEXTO='#2B3A2E', ASCO_ORO='#C09A4E', ASCO_ORO_CLARO='#E6D6AE';
var ascOBg=ASCV_BG_OPTIONS[0].hex;
/* Geometria (mm): marco de la foto (w x h), y = parte superior del marco, lh = alto reservado al texto.
   Filas: 0 persona, 1 padres, 2 abuelos, 3 bisabuelos, 4 tatarabuelos (varones), 5 tatarabuelas (mujeres) */
var ASCO_FILAS=[
{y:56, w:46,h:46,lh:17,fsMax:4.2,fsMin:2.8,lineas:2},
{y:125,w:38,h:38,lh:16,fsMax:3.6,fsMin:2.5,lineas:2},
{y:187,w:32,h:32,lh:16,fsMax:3.2,fsMin:2.2,lineas:3},
{y:243,w:27,h:27,lh:17,fsMax:2.7,fsMin:1.8,lineas:3},
{y:293,w:25,h:25,lh:14,fsMax:2.5,fsMin:1.6,lineas:3},
{y:342,w:25,h:25,lh:14,fsMax:2.5,fsMin:1.6,lineas:3}
];
var ASCO_GAP_TEXTO=2.6;
function ascOCentros(){
var c3=[];for(var i=0;i<8;i++)c3.push(38.25+31.5*i);
var c2=[],c1=[];
for(var j=0;j<4;j++)c2.push((c3[2*j]+c3[2*j+1])/2);
for(var k=0;k<2;k++)c1.push((c2[2*k]+c2[2*k+1])/2);
return [[(c1[0]+c1[1])/2],c1,c2,c3,c3,c3];
}
function ascOAnios(p,esRaiz){
var nac=pdAnioTexto(p),fall=getDeathYear(p);
if(isAl(p))return nac?(esRaiz?nac:nac+' \u2013'):'';
if(nac&&fall)return nac+' \u2013 '+fall;
if(nac)return nac+' \u2013';
if(fall)return '\u2013 '+fall;
return '';
}
function ascOAjustar(nombre,anios,aw,ah,fsMax,fsMin,maxLineas){
function med(f,lin,conA){var fsA=f*0.86;return{lin:lin,fs:f,fsA:fsA,anios:conA?anios:'',h:lin.length*f*1.14+(conA&&anios?fsA*1.25:0)};}
for(var fs=fsMax;fs>=fsMin-1e-6;fs-=0.15){
var maxCh=Math.max(4,Math.floor(aw/(fs*0.56)));
var lin=dividirNombreLineas(nombre,maxCh,maxLineas);
if(lin.length<=maxLineas&&lin.every(function(l){return l.length<=maxCh;})){
var m1=med(fs,lin,true);if(m1.h<=ah)return m1;
if(anios){var m2=med(fs,lin,false);if(m2.h<=ah)return m2;}
}
}
var mc=Math.max(4,Math.floor(aw/(fsMin*0.56)));
return med(fsMin,dividirNombreLineas(nombre,mc,maxLineas).slice(0,maxLineas).map(function(l){return truncarTexto(l,mc);}),false);
}
/* estado: 'ok' | 'oculto' | 'vacio'. Marco rectangular con doble filete dorado; la foto se muestra tal cual (sin sepia ni recorte). */
function ascOMarcoSVG(cx,fila,estado,persona,esRaiz){
var f=ASCO_FILAS[fila],x=cx-f.w/2,y=f.y;
var vacio=(estado!=='ok');
var oro=vacio?ASCO_ORO_CLARO:ASCO_ORO;
var o='';
var ins=(fila<=1)?1.6:1.2;
o+='<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+f.w+'" height="'+f.h+'" fill="'+(vacio?ascOBg:'#F4ECD8')+'" stroke="'+oro+'" stroke-width="'+(vacio?0.3:0.7)+'"'+(vacio?' stroke-dasharray="1.6,1.2"':'')+'/>';
var px=x+ins,py=y+ins,pw=f.w-2*ins,ph=f.h-2*ins;
if(estado==='ok'&&persona&&fotoDU(persona)){
o+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+ph.toFixed(2)+'" fill="#EADFC6"/>';
o+='<image x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+ph.toFixed(2)+'" href="'+escAttr(fotoDU(persona))+'" preserveAspectRatio="xMidYMid meet"/>';
}else{
o+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+ph.toFixed(2)+'" fill="'+(vacio?'#F1EBDA':'#EADFC6')+'"/>';
o+=ascVSiluetaSVG(px,py,pw,ph,vacio?'#E4DCC4':'#D9CFB3');
}
if(!vacio)o+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+ph.toFixed(2)+'" fill="none" stroke="'+oro+'" stroke-width="0.25"/>';
/* texto bajo el marco */
var tTop=y+f.h+ASCO_GAP_TEXTO,aw=(fila>=3?30.5:f.w+14);
var nombre,anios='';
if(estado==='ok'){nombre=(nombreParaPoster(persona,fila>=3?4:3)||'').trim()||'?';anios=ascOAnios(persona,esRaiz);}
else if(estado==='oculto'){nombre='Persona no visible';}
else{nombre='Por investigar';}
var aj=ascOAjustar(nombre,anios,aw,f.lh-ASCO_GAP_TEXTO+1,f.fsMax,f.fsMin,f.lineas);
var yy=tTop+aj.fs*0.85;
var col=(estado==='ok')?ASCO_TEXTO:'#9AA595';
var est=(estado==='ok')?'font-weight="700"':'font-style="italic"';
aj.lin.forEach(function(l,i){
o+='<text x="'+cx.toFixed(2)+'" y="'+(yy+i*aj.fs*1.14).toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" '+est+' font-size="'+aj.fs.toFixed(2)+'" fill="'+col+'">'+esc(l)+'</text>';
});
var yEnd=yy+(aj.lin.length-1)*aj.fs*1.14;
if(aj.anios){
yEnd+=aj.fsA*1.25;
o+='<text x="'+cx.toFixed(2)+'" y="'+yEnd.toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-size="'+aj.fsA.toFixed(2)+'" fill="'+col+'">'+esc(aj.anios)+'</text>';
}
return {svg:o,finTexto:yEnd+(aj.fs*0.35)};
}
/* Rama de olivo: curva cuadratica con hojas alargadas a ambos lados y aceitunas */
function ascORamaOlivo(p0,p1,p2,rnd,nPares,aceitunas){
var o='<path d="M'+p0[0]+' '+p0[1]+' Q'+p1[0]+' '+p1[1]+' '+p2[0]+' '+p2[1]+'" fill="none" stroke="#6F7F4F" stroke-width="0.55" stroke-linecap="round"/>';
function pt(t){var u=1-t;return[u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]];}
function ang(t){var dx=2*(1-t)*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]),dy=2*(1-t)*(p1[1]-p0[1])+2*t*(p2[1]-p1[1]);return Math.atan2(dy,dx)*180/Math.PI;}
var verdes=['#7F9462','#6A8450','#8FA372','#5F7A4A'];
for(var i=1;i<=nPares;i++){
var t=i/(nPares+1),q=pt(t),a=ang(t);
for(var s=-1;s<=1;s+=2){
var sc=1.35-0.55*t+rnd()*0.15;
o+='<use href="#ascoHoja" transform="translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+') rotate('+(a+s*(48+rnd()*14)).toFixed(0)+') scale('+sc.toFixed(2)+')" fill="'+verdes[Math.floor(rnd()*verdes.length)]+'"/>';
}
}
var qe=pt(1),ae=ang(1);
o+='<use href="#ascoHoja" transform="translate('+qe[0].toFixed(1)+' '+qe[1].toFixed(1)+') rotate('+ae.toFixed(0)+') scale(1.0)" fill="#6A8450"/>';
for(var k=0;k<aceitunas;k++){
var tt=0.25+0.5*(k/Math.max(1,aceitunas-1))+rnd()*0.05,qo=pt(tt),ao=ang(tt)+(k%2?1:-1)*(75+rnd()*20),al=ao*Math.PI/180;
var ox=qo[0]+Math.cos(al)*2.6,oy=qo[1]+Math.sin(al)*2.6;
o+='<line x1="'+qo[0].toFixed(1)+'" y1="'+qo[1].toFixed(1)+'" x2="'+ox.toFixed(1)+'" y2="'+oy.toFixed(1)+'" stroke="#6F7F4F" stroke-width="0.3"/>';
o+='<ellipse cx="'+(ox+Math.cos(al)*1.3).toFixed(1)+'" cy="'+(oy+Math.sin(al)*1.3).toFixed(1)+'" rx="1.35" ry="1.9" transform="rotate('+(ao+90).toFixed(0)+' '+(ox+Math.cos(al)*1.3).toFixed(1)+' '+(oy+Math.sin(al)*1.3).toFixed(1)+')" fill="#2E3025"/>';
}
return o;
}
function ascOOlivosSVG(){
var rnd=ascVRng(1810);
var def='<defs><path id="ascoHoja" d="M0 0 C3 -1.7 7.5 -1.7 11 0 C7.5 1.7 3 1.7 0 0Z"/></defs>';
var W=ASCV_W;
function izq(){
return ascORamaOlivo([14,14],[12,46],[40,66],rnd,7,3)+
ascORamaOlivo([14,238],[5,192],[26,134],rnd,8,4);
}
function der(){
return ascORamaOlivo([W-14,14],[W-12,46],[W-40,66],rnd,7,3)+
ascORamaOlivo([W-14,238],[W-5,192],[W-26,134],rnd,8,4);
}
return def+'<g>'+izq()+der()+'</g>';
}
function ascOFleuron(cx,y,dir){
var d=dir||1;
return '<path d="M'+(cx-9)+' '+y+' C'+(cx-6)+' '+(y-2*d)+' '+(cx-3)+' '+(y-2*d)+' '+(cx-1.5)+' '+y+' M'+(cx+9)+' '+y+' C'+(cx+6)+' '+(y-2*d)+' '+(cx+3)+' '+(y-2*d)+' '+(cx+1.5)+' '+y+'" fill="none" stroke="'+ASCO_ORO+'" stroke-width="0.4"/>'+
'<path d="M'+cx+' '+(y-3*d)+' L'+(cx+1.6)+' '+y+' L'+cx+' '+(y+1.6*d)+' L'+(cx-1.6)+' '+y+'Z" fill="'+ASCO_ORO+'"/>'+
'<circle cx="'+(cx-11)+'" cy="'+y+'" r="0.6" fill="'+ASCO_ORO+'"/><circle cx="'+(cx+11)+'" cy="'+y+'" r="0.6" fill="'+ASCO_ORO+'"/>';
}
/* Ornamento sutil entre los dos miembros de una pareja: filete dorado fino con rombo central y dos puntos */
function ascOEnlaceSVG(x,y,half,color){
var o='';
var d=1.25;
o+='<path d="M'+x.toFixed(2)+' '+(y-d).toFixed(2)+' L'+(x+d).toFixed(2)+' '+y.toFixed(2)+' L'+x.toFixed(2)+' '+(y+d).toFixed(2)+' L'+(x-d).toFixed(2)+' '+y.toFixed(2)+'Z" fill="'+color+'"/>';
if(half>3){
o+='<path d="M'+(x-half).toFixed(2)+' '+y.toFixed(2)+' H'+(x-d-1.4).toFixed(2)+' M'+(x+d+1.4).toFixed(2)+' '+y.toFixed(2)+' H'+(x+half).toFixed(2)+'" fill="none" stroke="'+color+'" stroke-width="0.3"/>';
o+='<circle cx="'+(x-half-1.1).toFixed(2)+'" cy="'+y.toFixed(2)+'" r="0.45" fill="'+color+'"/><circle cx="'+(x+half+1.1).toFixed(2)+'" cy="'+y.toFixed(2)+'" r="0.45" fill="'+color+'"/>';
}
return o;
}
function buildAscPosterSVGStringV4(rootId){
/* 5 generaciones: persona, padres (2), abuelos (4), bisabuelos (8), tatarabuelos (16: padres de cada bisabuelo/a) */
var niveles=[[String(rootId)]],estados=[['ok']];
for(var l=1;l<=4;l++){
var curIds=[],curEst=[];
niveles[l-1].forEach(function(id,i){
var est=estados[l-1][i],p=(est==='ok'&&id&&PI[id])?PI[id]:null;
[p&&p.PADRE?String(p.PADRE):null,p&&p.MADRE?String(p.MADRE):null].forEach(function(pid){
if(!pid||!PI[pid]){curIds.push(null);curEst.push('vacio');}
else if(!puedeVerPersona(pid)){curIds.push(pid);curEst.push('oculto');}
else{curIds.push(pid);curEst.push('ok');}
});
});
niveles.push(curIds);estados.push(curEst);
}
/* filas de dibujo: la fila 4 son los tatarabuelos (padres) y la fila 5 las tatarabuelas (madres) de cada columna de bisabuelos */
var filas=[],filasEst=[];
for(var g=0;g<=3;g++){filas.push(niveles[g]);filasEst.push(estados[g]);}
var f4=[],e4=[],f5=[],e5=[];
for(var j=0;j<8;j++){f4.push(niveles[4][2*j]);e4.push(estados[4][2*j]);f5.push(niveles[4][2*j+1]);e5.push(estados[4][2*j+1]);}
filas.push(f4);filasEst.push(e4);filas.push(f5);filasEst.push(e5);
var centros=ascOCentros(),marcos='',conectores='',finTxt=[];
var R=2.5;
for(var fila=0;fila<6;fila++){
finTxt[fila]=[];
for(var i=0;i<filas[fila].length;i++){
var persona=(filasEst[fila][i]==='ok'&&filas[fila][i])?PI[filas[fila][i]]:null;
var r=ascOMarcoSVG(centros[fila][i],fila,filasEst[fila][i],persona,fila===0);
marcos+=r.svg;finTxt[fila][i]=r.finTexto;
}
}
/* conectores en horquilla: persona -> padres -> abuelos -> bisabuelos */
for(var fl=0;fl<3;fl++){
var yc=ASCO_FILAS[fl+1].y;
for(var j2=0;j2<filas[fl].length;j2++){
var cP=centros[fl][j2],c1=centros[fl+1][2*j2],c2=centros[fl+1][2*j2+1];
var yb=finTxt[fl][j2]+1.5,ym=yb+(yc-yb)*0.45;
var h1=filasEst[fl+1][2*j2]!=='vacio',h2=filasEst[fl+1][2*j2+1]!=='vacio';
var tr=(h1||h2)?ASCO_ORO:ASCO_ORO_CLARO;
conectores+='<path d="M'+cP.toFixed(2)+' '+yb.toFixed(2)+' V'+ym.toFixed(2)+'" fill="none" stroke="'+tr+'" stroke-width="0.5"/>';
conectores+='<path d="M'+(cP).toFixed(2)+' '+ym.toFixed(2)+' H'+(c1+R).toFixed(2)+' Q'+c1.toFixed(2)+' '+ym.toFixed(2)+' '+c1.toFixed(2)+' '+(ym+R).toFixed(2)+' V'+yc.toFixed(2)+'" fill="none" stroke="'+(h1?ASCO_ORO:ASCO_ORO_CLARO)+'" stroke-width="0.5"/>';
conectores+='<path d="M'+(cP).toFixed(2)+' '+ym.toFixed(2)+' H'+(c2-R).toFixed(2)+' Q'+c2.toFixed(2)+' '+ym.toFixed(2)+' '+c2.toFixed(2)+' '+(ym+R).toFixed(2)+' V'+yc.toFixed(2)+'" fill="none" stroke="'+(h2?ASCO_ORO:ASCO_ORO_CLARO)+'" stroke-width="0.5"/>';
}
}
/* ornamento entre padre y madre de cada pareja (filas 1 a 3: lado a lado; filas 4 y 5: en vertical) */
for(var fp=1;fp<=3;fp++){
var ff=ASCO_FILAS[fp];
for(var jp=0;jp<filas[fp].length/2;jp++){
var xa=centros[fp][2*jp],xb=centros[fp][2*jp+1];
var hp=(filasEst[fp][2*jp]!=='vacio'&&filasEst[fp][2*jp+1]!=='vacio');
var gapp=(xb-xa)-ff.w;
var halfp=Math.min(10,gapp/2-3);
if(gapp<12)halfp=0;
var dd=Math.min(1.25,gapp/2-0.9);
if(dd<0.5)continue;
conectores+=ascOEnlaceSVG((xa+xb)/2,ff.y+ff.h/2,halfp,hp?ASCO_ORO:ASCO_ORO_CLARO);
}
}
var yMax4=0;for(var jm=0;jm<8;jm++){yMax4=Math.max(yMax4,finTxt[4][jm]);}
for(var jv=0;jv<8;jv++){
var hv=(filasEst[4][jv]!=='vacio'&&filasEst[5][jv]!=='vacio');
conectores+=ascOEnlaceSVG(centros[4][jv],(yMax4+ASCO_FILAS[5].y)/2,4.5,hv?ASCO_ORO:ASCO_ORO_CLARO);
}
/* bisabuelo/a -> sus padres (tatarabuelos): hilo vertical corto hacia la columna de abajo */
for(var j3=0;j3<8;j3++){
var y0=finTxt[3][j3]+1.2,y1=ASCO_FILAS[4].y-0.4;
if(y1-y0>1.2){
var hay=(filasEst[4][j3]!=='vacio'||filasEst[5][j3]!=='vacio');
conectores+='<path d="M'+centros[3][j3].toFixed(2)+' '+y0.toFixed(2)+' V'+y1.toFixed(2)+'" fill="none" stroke="'+(hay?ASCO_ORO:ASCO_ORO_CLARO)+'" stroke-width="0.4"/>';
}
}
var W=ASCV_W,H=ASCV_H,cx=W/2;
var bg='<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="'+ascOBg+'"/>';
var marco='<rect x="6" y="6" width="'+(W-12)+'" height="'+(H-12)+'" fill="none" stroke="'+ASCO_ORO+'" stroke-width="0.8"/>'+
'<rect x="9" y="9" width="'+(W-18)+'" height="'+(H-18)+'" fill="none" stroke="'+ASCO_ORO+'" stroke-width="0.25"/>'+
ascOFleuron(cx,7.5,1)+ascOFleuron(cx,H-7.5,-1);
var esq=ascVEsquinaSVG().replace(/#B8975A/g,ASCO_ORO);
marco+='<g>'+esq+'</g><g transform="translate('+W+' 0) scale(-1 1)">'+esq+'</g><g transform="translate(0 '+H+') scale(1 -1)">'+esq+'</g><g transform="translate('+W+' '+H+') scale(-1 -1)">'+esq+'</g>';
var p=PI[rootId];
var titulo='<text x="'+cx+'" y="31" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="9.8" letter-spacing="0.4" fill="'+ASCO_VERDE+'">ÁRBOL GENEALÓGICO FAMILIAR</text>'+
ascOFleuron(cx,38.5,1)+
'<text x="'+cx+'" y="49" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-size="5" fill="'+ASCO_TEXTO+'">'+esc('Ascendientes de '+fn(p).replace(/\s+/g,' ').trim())+'</text>';
var pie='<text x="'+cx+'" y="'+(H-12)+'" text-anchor="middle" font-family="Lato,sans-serif" font-size="1.9" fill="'+ASCO_VERDE+'" opacity="0.6">'+esc('Generado el '+new Date().toLocaleDateString()+' \u2014 El Libro de los Ancestros')+'</text>'+logoFamiliaPoster(cx-31,(H-12)-3.6,7,0.85);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'mm" height="'+H+'mm">'+bg+marco+ascOOlivosSVG()+titulo+conectores+marcos+pie+'</svg>';
}
function renderAscBgSwatchesV4(){
var cont=document.getElementById('ascColorSwatchesV4');
if(!cont)return;
cont.innerHTML=ASCV_BG_OPTIONS.map(function(c){
var activo=c.hex===ascOBg;
return '<button type="button" title="'+esc(c.label)+'" onclick="elegirFondoAscendenteV4(\''+c.hex+'\')" style="width:36px;height:36px;border-radius:50%;background:'+c.hex+';border:3px solid '+(activo?'var(--accent)':'#c8c0b0')+';cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15);flex-shrink:0"></button>';
}).join('');
}
function elegirFondoAscendenteV4(hex){ascOBg=hex;renderAscBgSwatchesV4();}
function abrirModalAscendentePosterV4(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
renderAscBgSwatchesV4();
document.getElementById('modalPosterAscendenteV4').style.display='flex';
}
function cerrarModalAscendentePosterV4(){document.getElementById('modalPosterAscendenteV4').style.display='none';}
async function generarArbolAscendentePosterV4(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
if(!puedeVerPersona(infId)){toast('No tienes acceso a la ficha de esta persona',true);return;}
var svg=await fotosConstruirSVG(function(){return buildAscPosterSVGStringV4(infId);});
var printArea=document.getElementById('printArea');
printArea.innerHTML='<div class="asc-print-page-vert">'+svg+'</div>';
var styleTag=document.getElementById('pageSizeOverride');
if(!styleTag){styleTag=document.createElement('style');styleTag.id='pageSizeOverride';document.head.appendChild(styleTag);}
styleTag.textContent='@media print{@page{size:A3 portrait;margin:0}}';
cerrarModalAscendentePosterV4();
requestAnimationFrame(function(){
window.print();
setTimeout(function(){if(styleTag)styleTag.textContent='';},600);
});
}
/* ===== POSTER «CUADRO DE FAMILIA» A3 VERTICAL — pareja, hijos (con su pareja) y nietos; se adapta al número de hijos, parejas y nietos ===== */
var FAMP_BG=ASCV_BG_OPTIONS[0].hex, FAMP_ORO='#B8903F', FAMP_ORO_CLARO='#E3D3AC', FAMP_TINTA='#4A3414';
var famPTituloEditado=false;
function famPSn(s){return String(s||'').replace(/\s+/g,' ').trim();}
function famPHijosComunes(a,b){
return (HD[a]||[]).filter(function(h){var p=PI[h];return p&&(String(p.PADRE)===String(b)||String(p.MADRE)===String(b));});
}
function famPEstado(id){
if(!id||!PI[id])return 'vacio';
if(!puedeVerPersona(id))return 'oculto';
return 'ok';
}
function famPHijosDe(rootId,spId,incluirOtras){
var hs=ordenarIdsPorEdad(HD[rootId]||[]);
if(!spId||incluirOtras)return hs;
return hs.filter(function(h){
var p=PI[h],otro=(String(p.PADRE)===String(rootId))?p.MADRE:p.PADRE;
return !otro||!PI[otro]||String(otro)===String(spId);
});
}
function famPTituloSugerido(rootId,spId){
var p=PI[rootId];if(!p)return 'Familia';
var a1=famPSn(p.APELLIDO1),a2=famPSn(p.APELLIDO2);
var sp=spId&&PI[spId]?PI[spId]:null;
if(sp){
var padre=p,madre=sp;
if(p.SEXO==='Mujer'&&sp.SEXO==='Hombre'){padre=sp;madre=p;}
var x=famPSn(padre.APELLIDO1),y=famPSn(madre.APELLIDO1);
if(x&&y&&x.toLowerCase()!==y.toLowerCase())return 'Familia '+x+' '+y;
if(x||y)return 'Familia '+(x||y);
}
if(a1&&a2&&a1.toLowerCase()!==a2.toLowerCase())return 'Familia '+a1+' '+a2;
return 'Familia '+(a1||a2||'');
}
function famPAnillos(cx,cy,r){
var d=r*0.62,sw=Math.max(0.5,r*0.27),o='';
[cx-d,cx+d].forEach(function(x){
o+='<circle cx="'+x.toFixed(2)+'" cy="'+cy.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="'+sw.toFixed(2)+'"/>'+
'<circle cx="'+x.toFixed(2)+'" cy="'+cy.toFixed(2)+'" r="'+(r+sw*0.18).toFixed(2)+'" fill="none" stroke="'+FAMP_ORO_CLARO+'" stroke-width="'+(sw*0.22).toFixed(2)+'"/>';
});
return o;
}
function famPFlecha(x1,x2,y){
var h=1.7;
return '<path d="M'+x1.toFixed(2)+' '+y.toFixed(2)+' H'+(x2-1.2).toFixed(2)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.6" stroke-linecap="round"/>'+
'<path d="M'+(x2-3.4).toFixed(2)+' '+(y-h).toFixed(2)+' L'+x2.toFixed(2)+' '+y.toFixed(2)+' L'+(x2-3.4).toFixed(2)+' '+(y+h).toFixed(2)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>';
}
/* marco dorado con foto (tal cual, sin recortar) y placa con el nombre superpuesta al borde inferior.
   o: {soloNombre, anios, fsMax, fsMin, lineas}. Devuelve {svg, bottom} */
function famPCaja(x,y,s,id,o){
o=o||{};
var est=famPEstado(id),p=(est==='ok')?PI[id]:null,vacio=(est!=='ok');
var ins=s>30?1.5:(s>20?1.1:0.8),oro=vacio?FAMP_ORO_CLARO:FAMP_ORO,out='';
out+='<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+s.toFixed(2)+'" height="'+s.toFixed(2)+'" fill="'+(vacio?FAMP_BG:'#F4ECD8')+'" stroke="'+oro+'" stroke-width="'+(vacio?0.3:0.8)+'"'+(vacio?' stroke-dasharray="1.6,1.2"':'')+'/>';
var px=x+ins,py=y+ins,pw=s-2*ins;
if(p&&fotoDU(p)){
out+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+pw.toFixed(2)+'" fill="#EADFC6"/>'+
'<image x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+pw.toFixed(2)+'" href="'+escAttr(fotoDU(p))+'" preserveAspectRatio="xMidYMid meet"/>';
}else{
out+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+pw.toFixed(2)+'" fill="'+(vacio?'#F1EBDA':'#EADFC6')+'"/>'+ascVSiluetaSVG(px,py,pw,pw,vacio?'#E4DCC4':'#D9CFB3');
}
if(!vacio)out+='<rect x="'+px.toFixed(2)+'" y="'+py.toFixed(2)+'" width="'+pw.toFixed(2)+'" height="'+pw.toFixed(2)+'" fill="none" stroke="'+oro+'" stroke-width="0.25"/>';
var nombre,anios='';
if(est==='ok'){
nombre=o.soloNombre?(famPSn(p.NOMBRE)||famPSn(fn(p))||'?'):(famPSn(fn(p))||'?');
if(o.anios)anios=ascOAnios(p,true);
}else if(est==='oculto'){nombre='Persona no visible';}
else{nombre='Por investigar';}
var extra=o.soloNombre?1:4,aw=s+extra;
var aj=ascOAjustar(nombre,anios,aw,40,o.fsMax,o.fsMin,o.lineas||2);
var ph=aj.h+2.4,pwid=s+(o.soloNombre?2:6),py2=y+s-2,pxl=x-(pwid-s)/2;
out+='<rect x="'+pxl.toFixed(2)+'" y="'+py2.toFixed(2)+'" width="'+pwid.toFixed(2)+'" height="'+ph.toFixed(2)+'" rx="1.2" fill="#FBF4DF" stroke="'+oro+'" stroke-width="0.5"/>'+
'<rect x="'+(pxl+0.55).toFixed(2)+'" y="'+(py2+0.55).toFixed(2)+'" width="'+(pwid-1.1).toFixed(2)+'" height="'+(ph-1.1).toFixed(2)+'" rx="0.8" fill="none" stroke="'+FAMP_ORO_CLARO+'" stroke-width="0.2"/>';
var col=(est==='ok')?FAMP_TINTA:'#9A9078',cx=x+s/2,yy=py2+1.2+aj.fs*0.85;
var est2=(est==='ok')?'font-style="italic" font-weight="'+(o.soloNombre?'400':'700')+'"':'font-style="italic"';
aj.lin.forEach(function(l,i){
out+='<text x="'+cx.toFixed(2)+'" y="'+(yy+i*aj.fs*1.14).toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" '+est2+' font-size="'+aj.fs.toFixed(2)+'" fill="'+col+'">'+esc(l)+'</text>';
});
if(aj.anios){
var ye=yy+(aj.lin.length-1)*aj.fs*1.14+aj.fsA*1.25;
out+='<text x="'+cx.toFixed(2)+'" y="'+ye.toFixed(2)+'" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-size="'+aj.fsA.toFixed(2)+'" fill="'+col+'">'+esc(aj.anios)+'</text>';
}
return {svg:out,bottom:py2+ph};
}
/* ===== Cuadro de familia con varios cónyuges (en la cabecera y en cada hijo) ===== */
/* cónyuges válidos de una persona en el orden M1..M6, sin repetir; n = nº de matrimonio */
function famPUniones(id){
var p=PI[id],out=[],vistos={};
if(!p)return out;
CAMPOS_CONYUGE.forEach(function(c,i){
var sp=p[c];
if(sp&&PI[sp]&&!vistos[sp]){vistos[sp]=1;out.push({id:sp,n:out.length+1,fecha:p['MF'+(i+1)],lugar:p['ML'+(i+1)]});}
});
return out;
}
function famPEtiquetaMat(u){
var m=String(u.fecha||'').match(/(\d{4})/),y=m?m[1]:'',lug=famPSn(u.lugar);
return {l1:u.n+'.\u00BA matrimonio',l2:y+(y&&lug?' \u00B7 ':'')+lug};
}
/* líneas de un hijo: una por unión con hijos, una para los cónyuges sin hijos y otra para los hijos sin cónyuge registrado */
function famPLineasHijo(cid){
var est=famPEstado(cid);
if(est!=='ok')return [{sps:[],nietos:[]}];
var us=famPUniones(cid),gl=ordenarIdsPorEdad(HD[cid]||[]);
if(us.length<=1)return [{sps:us.map(function(u){return u.id;}),nietos:gl}];
var usados={},con=[],sin=[];
us.forEach(function(u){
var hs=gl.filter(function(g){var q=PI[g];return q&&(String(q.PADRE)===String(u.id)||String(q.MADRE)===String(u.id));});
hs.forEach(function(g){usados[g]=1;});
if(hs.length)con.push({sps:[u.id],nietos:hs});else sin.push(u.id);
});
var resto=gl.filter(function(g){return !usados[g];}),L=con;
if(resto.length)L.push({sps:[],nietos:resto});
for(var i=0;i<sin.length;i+=2)L.push({sps:sin.slice(i,i+2),nietos:[]});
return L.length?L:[{sps:[],nietos:[]}];
}
/* tamaño de los nietos (común a todo el cuadro) */
function famPCtx(lin,hijos,P,rp,xC,W,o){
var gmax=0;
hijos.forEach(function(cid){lin[cid].forEach(function(l){if(l.nietos.length>gmax)gmax=l.nietos.length;});});
var xG=xC+2*P+30,availG=(W-20)-xG,Qpref=Math.min(26,P*0.72),Q=Qpref,perLine=Math.max(1,gmax),gap=4.5;
if(gmax>0){
var Q1=(availG-(gmax-1)*gap)/gmax;
if(Q1>=16){Q=Math.min(Qpref,Q1);}
else{perLine=Math.ceil(gmax/2);Q=Math.max(9,Math.min(Qpref,(availG-(perLine-1)*gap)/perLine,(rp-16)/2));}
}
var fsN=Math.max(1.7,1.0+Q*0.06);
return {xG:xG,Q:Q,perLine:perLine,gap:gap,fsN:fsN,fsA:Math.max(2.0,1.4+P*0.055),gh:fsN*1.14+3.6+(o.anios?fsN*0.9*1.25:0)};
}
/* filas de hijos: cada hijo con todas sus uniones (una por línea) y los nietos de cada una */
function famPFilas(hijos,y0,P,rp,xs,xC,g,o,lin){
var m='',c='',sp='',ycs=[],y=y0,fsMin=Math.max(1.6,g.fsA*0.62);
hijos.forEach(function(cid){
var L=lin[cid],yr=y,yc=yr+P/2,xr=xC+P+8;
m+=famPCaja(xC,yr,P,cid,{fsMax:g.fsA,fsMin:fsMin,lineas:2,anios:o.anios}).svg;
ycs.push(yc);
sp+='<path d="M'+xs+' '+yc.toFixed(2)+' H'+xC+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.5"/>';
L.forEach(function(l,k){
var ylr=yr+k*rp,ylc=ylr+P/2,xFl=k?xr:xC+P+2;
l.sps.forEach(function(sid,j){
var xS=xC+P+16+j*(P+16);
m+=famPCaja(xS,ylr,P,sid,{fsMax:g.fsA,fsMin:fsMin,lineas:2,anios:o.anios}).svg+famPAnillos(xS-8,ylc,Math.min(5.6,P*0.15));
xFl=xS+P+2;
});
if(l.nietos.length){
c+=famPFlecha(xFl,g.xG-3,ylc);
var gN=l.nietos.length,lg=Math.ceil(gN/g.perLine),hb=lg*(g.Q+g.gh)+(lg-1)*1.5,yg=Math.max(ylr-2,ylc-hb/2);
l.nietos.forEach(function(nid,q){
m+=famPCaja(g.xG+(q%g.perLine)*(g.Q+g.gap),yg+Math.floor(q/g.perLine)*(g.Q+g.gh+1.5),g.Q,nid,{soloNombre:true,fsMax:g.fsN,fsMin:Math.max(1.4,g.fsN*0.7),lineas:2,anios:o.anios}).svg;
});
}
});
if(L.length>1){
var ylN=yr+(L.length-1)*rp+P/2;
c+='<path d="M'+(L[0].sps.length?xr:(xC+P))+' '+yc.toFixed(2)+(L[0].sps.length?'':' H'+xr)+' V'+ylN.toFixed(2)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.5"/>';
}
y+=L.length*rp;
});
return {m:m,c:c,sp:sp,ycs:ycs,h:y-y0};
}
function famPTxt(x,y,txt,fs,o){
o=o||{};
return '<text x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" text-anchor="'+(o.ancla||'middle')+'" font-family="Georgia,\'Times New Roman\',serif" font-style="italic"'+(o.neg?' font-weight="700"':'')+' font-size="'+fs+'" fill="'+FAMP_TINTA+'"'+(o.op?' opacity="'+o.op+'"':'')+'>'+esc(txt)+'</text>';
}
function famPEtq(x,y,u,w){
var e=famPEtiquetaMat(u),mx=Math.max(8,Math.floor(w/(2.15*0.52)));
return famPTxt(x,y+3,e.l1,2.7,{neg:1})+(e.l2?famPTxt(x,y+6.2,truncarTexto(e.l2,mx),2.15):'');
}
function famPPath(d){return '<path d="'+d+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.55"/>';}
/* spIds: cónyuges a mostrar. 0 = solo la persona; 1 = pareja en la cabecera (como siempre); 2 o más = un bloque por matrimonio */
function buildFamPosterSVGString(rootId,spIds,o){
o=o||{};
var W=ASCV_W,H=ASCV_H,cx=W/2,p=PI[rootId];
var todas=famPUniones(rootId),sel=todas.filter(function(u){return (spIds||[]).some(function(i){return String(i)===String(u.id);});});
var bandas=sel.length>=2,tieneSp=sel.length===1,spId=tieneSp?sel[0].id:null;
var marcos='',conect='',cuerpo='';
/* --- cabecera --- */
var Pr=44,yR=54,optsA={fsMax:4.6,fsMin:3,lineas:2,anios:o.anios};
var left=rootId,right=tieneSp?spId:null;
if(tieneSp&&p.SEXO==='Mujer'&&PI[spId].SEXO==='Hombre'){left=spId;right=rootId;}
var yb=0,bL=0,bR=0,xL,xR;
if(tieneSp){
xL=cx-36-Pr/2;xR=cx+36-Pr/2;
var cL=famPCaja(xL,yR,Pr,left,optsA),cR=famPCaja(xR,yR,Pr,right,optsA);
marcos+=cL.svg+cR.svg+famPAnillos(cx,yR+Pr*0.45,7);
bL=cL.bottom;bR=cR.bottom;yb=Math.max(bL,bR);
}else{
xL=cx-Pr/2;
var c0=famPCaja(xL,yR,Pr,left,optsA);
marcos+=c0.svg;bL=c0.bottom;yb=bL;
}
var yEnd=H-34,R=2.5,lin={};
function lineasDe(arr){arr.forEach(function(h){if(!lin[h])lin[h]=famPLineasHijo(h);});}
if(!bandas){
/* ===== una pareja (o solo la persona): como el cuadro de siempre ===== */
var hijos=famPHijosDe(rootId,spId,!!o.otras);
lineasDe(hijos);
var yBus=yb+5,n=hijos.length;
if(tieneSp){
conect+=famPPath('M'+(xL+Pr/2).toFixed(2)+' '+bL.toFixed(2)+' V'+yBus.toFixed(2)+' H'+(xR+Pr/2).toFixed(2)+' V'+bR.toFixed(2));
}else if(n>0){
conect+=famPPath('M'+cx.toFixed(2)+' '+bL.toFixed(2)+' V'+yBus.toFixed(2));
}
var yRows0=yBus+22,avail=yEnd-yRows0;
if(n===0){
marcos+=famPTxt(cx,yb+32,'Sin descendencia registrada',4.4,{op:0.7});
}else{
var N=0;hijos.forEach(function(h){N+=lin[h].length;});
var rowH=Math.min(54,avail/N),off=(N*54<avail)?Math.min(55,(avail-N*rowH)/2):0;
var P=Math.max(11,Math.min(38,(rowH-5)/1.3)),rp=Math.max(rowH,1.3*P+5);
var k=Math.min(1,(yEnd-yBus)/((yRows0-yBus)+N*rp));
if(k<1)off=0;
var xs=24,xC=34,g=famPCtx(lin,hijos,P,rp,xC,W,o);
var f=famPFilas(hijos,yRows0+off,P,rp,xs,xC,g,o,lin);
var yBus2=yBus+9,yLast=f.ycs[f.ycs.length-1];
var cu=famPPath('M'+cx.toFixed(2)+' '+yBus.toFixed(2)+' V'+(yBus2-R).toFixed(2)+' Q'+cx.toFixed(2)+' '+yBus2.toFixed(2)+' '+(cx-R).toFixed(2)+' '+yBus2.toFixed(2)+' H'+(xs+R)+' Q'+xs+' '+yBus2.toFixed(2)+' '+xs+' '+(yBus2+R).toFixed(2)+' V'+yLast.toFixed(2))+f.sp+f.c+f.m;
cuerpo=(k<1)?'<g transform="translate('+(cx*(1-k)).toFixed(3)+' '+(yBus*(1-k)).toFixed(3)+') scale('+k.toFixed(4)+')">'+cu+'</g>':cu;
}
}else{
/* ===== varios cónyuges: un bloque por matrimonio ===== */
var bl=[],grp=null,usados={};
sel.forEach(function(u){
var hs=ordenarIdsPorEdad(famPHijosComunes(rootId,u.id));
hs.forEach(function(h){usados[h]=1;});
if(hs.length){grp=null;bl.push({t:'c',u:u,hs:hs});}
else if(grp&&grp.us.length<3){grp.us.push(u);}
else{grp={t:'g',us:[u],hs:[]};bl.push(grp);}
});
var resto=ordenarIdsPorEdad(HD[rootId]||[]).filter(function(h){
var q=PI[h];if(!q||usados[h])return false;
if(o.otras)return true;
var otro=(String(q.PADRE)===String(rootId))?q.MADRE:q.PADRE;
return !otro||!PI[otro];
});
if(resto.length)bl.push({t:'o',hs:resto});
var todosH=[];bl.forEach(function(b){lineasDe(b.hs||[]);(b.hs||[]).forEach(function(h){todosH.push(h);});});
var LH=8,PLc=9.5,GB=5,yRows0b=yb+9,yIni=yRows0b+9,availb=yEnd-yIni;
var nLin=function(b){var t=0;(b.hs||[]).forEach(function(h){t+=lin[h].length;});return t;};
var altBand=function(b,P){
var Sb=Math.min(26,Math.max(15,P*0.85)),Hsp=LH+Sb+PLc,Hr=nLin(b)*(1.3*P+5);
return b.t==='c'?Math.max(Hsp,Hr):(b.t==='g'?Hsp:Math.max(LH+6,Hr));
};
var medir=function(P){var t=0;bl.forEach(function(b){t+=altBand(b,P)+GB;});return t-GB;};
var Pb=36;
while(Pb>11&&medir(Pb)>availb)Pb--;
var kb=Math.min(1,availb/medir(Pb));
var Sb=Math.min(26,Math.max(15,Pb*0.85)),rpb=1.3*Pb+5,xT=16,xB=30,xs2=xB+Sb+8,xC2=xs2+8;
var gb=famPCtx(lin,todosH,Pb,rpb,xC2,W,o),fsB=Math.max(2.0,1.4+Sb*0.055);
var optB={fsMax:fsB,fsMin:Math.max(1.6,fsB*0.62),lineas:2,anios:o.anios};
var y=yIni,cb='',mb='',yTickLast=y;
bl.forEach(function(b){
var Hb=altBand(b,Pb),yS=y,ycS=yS+LH+Sb/2;
if(b.t==='g'){
b.us.forEach(function(u,j){
var xj=xB+j*(Sb+16);
mb+=famPCaja(xj,yS+LH,Sb,u.id,optB).svg+famPEtq(xj+Sb/2,yS,u,Sb+14);
mb+=famPAnillos(j?xj-8:(xT+xB)/2,ycS,2.8);
});
cb+=famPPath('M'+xT+' '+ycS.toFixed(2)+' H'+(xB+(b.us.length-1)*(Sb+16)+Sb/2).toFixed(2));
yTickLast=ycS;
}else{
var Hr=nLin(b)*rpb,f2=famPFilas(b.hs,yS+(Hb-Hr)/2,Pb,rpb,xs2,xC2,gb,o,lin);
var yc1=f2.ycs[0],ycN=f2.ycs[f2.ycs.length-1];
if(b.t==='c'){
mb+=famPCaja(xB,yS+LH,Sb,b.u.id,optB).svg+famPEtq(xB+Sb/2,yS,b.u,Sb+14)+famPAnillos((xT+xB)/2,ycS,2.8);
cb+=famPPath('M'+xT+' '+ycS.toFixed(2)+' H'+xB)+famPPath('M'+(xB+Sb)+' '+ycS.toFixed(2)+' H'+xs2)+famPPath('M'+xs2+' '+Math.min(ycS,yc1).toFixed(2)+' V'+Math.max(ycS,ycN).toFixed(2));
yTickLast=ycS;
}else{
mb+=famPTxt(xB,yc1+1,'Otros hijos',2.9,{ancla:'start',op:0.85});
cb+=famPPath('M'+xT+' '+yc1.toFixed(2)+' H'+(xB-2))+famPPath('M'+(xB+19)+' '+yc1.toFixed(2)+' H'+xs2)+famPPath('M'+xs2+' '+yc1.toFixed(2)+' V'+ycN.toFixed(2));
yTickLast=yc1;
}
cb+=f2.sp+f2.c;mb+=f2.m;
}
y+=Hb+GB;
});
var yC=yRows0b+3;
cb=famPPath('M'+cx.toFixed(2)+' '+yRows0b.toFixed(2)+' V'+(yC-R).toFixed(2)+' Q'+cx.toFixed(2)+' '+yC.toFixed(2)+' '+(cx-R).toFixed(2)+' '+yC.toFixed(2)+' H'+(xT+R)+' Q'+xT+' '+yC.toFixed(2)+' '+xT+' '+(yC+R).toFixed(2)+' V'+yTickLast.toFixed(2))+cb;
conect+=famPPath('M'+cx.toFixed(2)+' '+bL.toFixed(2)+' V'+yRows0b.toFixed(2));
cuerpo=(kb<1)?'<g transform="translate('+(cx*(1-kb)).toFixed(3)+' '+(yRows0b*(1-kb)).toFixed(3)+') scale('+kb.toFixed(4)+')">'+cb+mb+'</g>':cb+mb;
}
/* --- fondo, marco y título --- */
var defs='<defs><radialGradient id="famVig" cx="50%" cy="50%" r="75%"><stop offset="0.62" stop-color="#8A6A2C" stop-opacity="0"/><stop offset="1" stop-color="#8A6A2C" stop-opacity="0.16"/></radialGradient></defs>';
var bg='<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="'+FAMP_BG+'"/><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="url(#famVig)"/>';
var marco='<rect x="6" y="6" width="'+(W-12)+'" height="'+(H-12)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.8"/>'+
'<rect x="9" y="9" width="'+(W-18)+'" height="'+(H-18)+'" fill="none" stroke="'+FAMP_ORO+'" stroke-width="0.25"/>'+
ascOFleuron(cx,H-7.5,-1);
var esq=ascVEsquinaSVG().replace(/#B8975A/g,FAMP_ORO);
marco+='<g>'+esq+'</g><g transform="translate('+W+' 0) scale(-1 1)">'+esq+'</g><g transform="translate(0 '+H+') scale(1 -1)">'+esq+'</g><g transform="translate('+W+' '+H+') scale(-1 -1)">'+esq+'</g>';
var tit=famPSn(o.titulo)||famPTituloSugerido(rootId,tieneSp?spId:null);
var fsT=Math.max(8,Math.min(19,205/(Math.max(8,tit.length)*0.42)));
var titulo='<text x="'+cx+'" y="31" text-anchor="middle" font-family="\'Great Vibes\',\'Snell Roundhand\',cursive" font-size="'+fsT.toFixed(2)+'" fill="'+FAMP_TINTA+'">'+esc(tit)+'</text>'+ascOFleuron(cx,39.5,1);
var pie='<text x="'+cx+'" y="'+(H-12)+'" text-anchor="middle" font-family="Lato,sans-serif" font-size="1.9" fill="'+FAMP_TINTA+'" opacity="0.6">'+esc('Generado el '+new Date().toLocaleDateString()+' \u2014 El Libro de los Ancestros')+'</text>'+logoFamiliaPoster(cx-31,(H-12)-3.6,7,0.85);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'mm" height="'+H+'mm">'+defs+bg+marco+titulo+conect+cuerpo+marcos+pie+'</svg>';
}
function renderFamPSwatches(){
var cont=document.getElementById('famPSwatches');
if(!cont)return;
cont.innerHTML=ASCV_BG_OPTIONS.map(function(c){
var activo=c.hex===FAMP_BG;
return '<button type="button" title="'+esc(c.label)+'" onclick="elegirFondoFamP(\''+c.hex+'\')" style="width:36px;height:36px;border-radius:50%;background:'+c.hex+';border:3px solid '+(activo?'var(--accent)':'#c8c0b0')+';cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15);flex-shrink:0"></button>';
}).join('');
}
function elegirFondoFamP(hex){FAMP_BG=hex;renderFamPSwatches();}
function famPSelConyuges(){
var out=[];
document.querySelectorAll('#famPConyuges input[type=checkbox]').forEach(function(ch){if(ch.checked)out.push(ch.value);});
return out;
}
function famPRefrescarTitulo(forzar){
var inp=document.getElementById('famPTitulo');
if(!inp||!infId)return;
if(forzar||!famPTituloEditado){var s=famPSelConyuges();inp.value=famPTituloSugerido(infId,s.length===1?s[0]:null);}
}
function abrirModalFamiliaPoster(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
if(!puedeVerPersona(infId)){toast('No tienes acceso a la ficha de esta persona',true);return;}
var us=famPUniones(infId).filter(function(u){return puedeVerPersona(u.id);}),html='';
us.forEach(function(u){
var nh=famPHijosComunes(infId,u.id).length,e=famPEtiquetaMat(u);
html+='<label style="font-size:12px;display:flex;align-items:flex-start;gap:8px;margin-bottom:6px"><input type="checkbox" value="'+escAttr(u.id)+'" checked onchange="famPRefrescarTitulo(false)" style="margin-top:2px"> <span>'+esc(u.n+'.\u00BA \u00B7 '+famPSn(fn(PI[u.id])))+(e.l2?' <span style="color:var(--muted)">('+esc(e.l2)+')</span>':'')+' <span style="color:var(--muted)">\u2014 '+nh+(nh===1?' hijo':' hijos')+'</span></span></label>';
});
document.getElementById('famPConyuges').innerHTML=html||'<p style="font-size:12px;color:var(--muted)">Sin c\u00F3nyuges registrados: se muestra solo la persona y sus hijos.</p>';
document.getElementById('famPOtras').checked=(us.length!==1);
famPTituloEditado=false;
famPRefrescarTitulo(true);
renderFamPSwatches();
document.getElementById('modalPosterFamilia').style.display='flex';
}
function cerrarModalFamiliaPoster(){document.getElementById('modalPosterFamilia').style.display='none';}
async function generarPosterFamilia(){
if(!infId||!PI[infId]){toast('Selecciona primero una persona en Informes',true);return;}
if(!puedeVerPersona(infId)){toast('No tienes acceso a la ficha de esta persona',true);return;}
var spIds=famPSelConyuges();
var o={titulo:document.getElementById('famPTitulo').value,anios:document.getElementById('famPAnios').checked,otras:document.getElementById('famPOtras').checked};
var svg=await fotosConstruirSVG(function(){return buildFamPosterSVGString(infId,spIds,o);});
var printArea=document.getElementById('printArea');
printArea.innerHTML='<div class="asc-print-page-vert">'+svg+'</div>';
var styleTag=document.getElementById('pageSizeOverride');
if(!styleTag){styleTag=document.createElement('style');styleTag.id='pageSizeOverride';document.head.appendChild(styleTag);}
styleTag.textContent='@media print{@page{size:A3 portrait;margin:0}}';
cerrarModalFamiliaPoster();
var lanzar=function(){requestAnimationFrame(function(){window.print();setTimeout(function(){if(styleTag)styleTag.textContent='';},600);});};
try{
if(document.fonts&&document.fonts.load){document.fonts.load('40px "Great Vibes"','Familia').then(lanzar,lanzar);}else{lanzar();}
}catch(e){lanzar();}
}
function recopilarAscendientesInforme(id,gen,sosa,maxGen,visitados,porGeneracion){
if(gen>maxGen||visitados[sosa])return;
var p=id?PI[id]:null;
if(!p)return;
visitados[sosa]=true;
if(!porGeneracion[gen])porGeneracion[gen]=[];
porGeneracion[gen].push({p:p,sosa:sosa});
recopilarAscendientesInforme(p.PADRE,gen+1,sosa*2,maxGen,visitados,porGeneracion);
recopilarAscendientesInforme(p.MADRE,gen+1,sosa*2+1,maxGen,visitados,porGeneracion);
}
function construirHTMLInformeAscendientes(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
var porGeneracion={};
recopilarAscendientesInforme(infId,0,1,7,{},porGeneracion);
var sosaMap={};
Object.keys(porGeneracion).forEach(function(g){porGeneracion[g].forEach(function(item){sosaMap[item.sosa]=item.p;});});
var html='<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe de ascendientes de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+'</div>';
Object.keys(porGeneracion).sort(function(a,b){return a-b;}).forEach(function(g){
html+='<div class="print-gen-title">Generación '+(parseInt(g,10)+1)+'</div>';
porGeneracion[g].forEach(function(item){
var pp=item.p;
if(!puedeVerPersona(pp.ID)){
html+='<div class="print-person"><div class="pn-name" style="font-style:italic;color:var(--muted)">Persona no visible</div></div>';
return;
}
var conyugesTxt=CAMPOS_CONYUGE.map(function(c){return pp[c]&&PI[pp[c]]?fn(PI[pp[c]]):'';}).filter(Boolean);
var relTxt='';
if(item.sosa>1){
var hijoDe=sosaMap[Math.floor(item.sosa/2)];
if(hijoDe&&puedeVerPersona(hijoDe.ID))relTxt=(item.sosa%2===0?'Padre de ':'Madre de ')+fn(hijoDe);
}
html+='<div class="print-person"><div class="pn-name">'+esc(fn(pp))+(relTxt?' <span style="font-weight:400;color:var(--muted)">('+esc(relTxt)+')</span>':'')+'</div>';
html+='<div class="pn-row">Nacimiento: '+esc(nacimientoTextoInforme(pp))+(pp.LUGARNAC?' — '+esc(pp.LUGARNAC):'')+'</div>';
html+='<div class="pn-row">Defunción: '+esc(isAl(pp)?'Vivo':(fechaCorta(pp,'DEF')||'Desconocida'))+(pp.LUGARDEF?' — '+esc(pp.LUGARDEF):'')+'</div>';
if(motivoAnioInforme(pp))html+='<div class="pn-row">Motivo del año estimado: '+esc(motivoAnioInforme(pp))+'</div>';
conyugesTxt.forEach(function(m){html+='<div class="pn-row">Cónyuge: '+esc(m)+'</div>';});
if(pp.OBSERVACIONES)html+='<div class="pn-row">Observaciones: '+esc(pp.OBSERVACIONES)+'</div>';
html+='</div>';
});
});
html+='</div>';
return html;
}
function descargarInformeAscendientes(){
var html=construirHTMLInformeAscendientes();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarInformeAscendientesPDF(ev){
var html=construirHTMLInformeAscendientes();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'ascendientes-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget});
}
function recopilarDescendientesInforme(id,gen,maxGen,visitados,porGeneracion){
if(!id||gen>maxGen||visitados[id])return;
var p=PI[id];
if(!p)return;
visitados[id]=true;
if(!porGeneracion[gen])porGeneracion[gen]=[];
porGeneracion[gen].push(p);
var hijos=ordenarIdsPorEdad(HD[id]||[]);
hijos.forEach(function(hid){recopilarDescendientesInforme(hid,gen+1,maxGen,visitados,porGeneracion);});
}
function htmlPrintPersona(pp){
if(!puedeVerPersona(pp.ID)){
return '<div class="print-person"><div class="pn-name" style="font-style:italic;color:var(--muted)">Persona no visible</div></div>';
}
var conyugesTxt=CAMPOS_CONYUGE.map(function(c){return pp[c]&&PI[pp[c]]?fn(PI[pp[c]]):'';}).filter(Boolean);
var padre=pp.PADRE&&PI[pp.PADRE]?fn(PI[pp.PADRE]):'';
var madre=pp.MADRE&&PI[pp.MADRE]?fn(PI[pp.MADRE]):'';
var html='<div class="print-person"><div class="pn-name">'+esc(fn(pp))+'</div>';
html+='<div class="pn-row">Nacimiento: '+esc(nacimientoTextoInforme(pp))+(pp.LUGARNAC?' — '+esc(pp.LUGARNAC):'')+'</div>';
html+='<div class="pn-row">Defunción: '+esc(isAl(pp)?'Vivo':(fechaCorta(pp,'DEF')||'Desconocida'))+(pp.LUGARDEF?' — '+esc(pp.LUGARDEF):'')+'</div>';
if(motivoAnioInforme(pp))html+='<div class="pn-row">Motivo del año estimado: '+esc(motivoAnioInforme(pp))+'</div>';
if(padre||madre)html+='<div class="pn-row">Padres: '+esc(padre||'?')+' / '+esc(madre||'?')+'</div>';
conyugesTxt.forEach(function(m){html+='<div class="pn-row">Cónyuge: '+esc(m)+'</div>';});
if(pp.OBSERVACIONES)html+='<div class="pn-row">Observaciones: '+esc(pp.OBSERVACIONES)+'</div>';
html+='</div>';
return html;
}
function construirHTMLInformeDescendientes(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
var genSel=document.getElementById('infDescGen');
var maxGen=genSel?parseInt(genSel.value,10):PD_MAX_GEN;
if(isNaN(maxGen))maxGen=PD_MAX_GEN;
var filtroSel=document.getElementById('infDescFiltro');
var filtro=filtroSel?filtroSel.value:'todos';
var porGeneracion={};
recopilarDescendientesInforme(infId,0,maxGen,{},porGeneracion);
if(filtro!=='todos'){
Object.keys(porGeneracion).forEach(function(g){
porGeneracion[g]=porGeneracion[g].filter(function(pp){return filtro==='vivos'?isAl(pp):!isAl(pp);});
});
}
var html='<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe de descendientes de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+(filtro!=='todos'?' · Solo '+(filtro==='vivos'?'personas vivas':'personas fallecidas'):'')+'</div>';
var huboAlguno=false;
Object.keys(porGeneracion).sort(function(a,b){return a-b;}).forEach(function(g){
if(!porGeneracion[g].length)return;
huboAlguno=true;
html+='<div class="print-gen-title">Generación '+(parseInt(g,10)+1)+'</div>';
porGeneracion[g].forEach(function(pp){html+=htmlPrintPersona(pp);});
});
if(!huboAlguno)html+='<p style="font-size:12px;color:var(--muted)">No hay descendientes que cumplan el filtro seleccionado.</p>';
html+='</div>';
return html;
}
function descargarInformeDescendientes(){
var html=construirHTMLInformeDescendientes();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarInformeDescendientesPDF(ev){
var html=construirHTMLInformeDescendientes();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'descendientes-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget});
}
function construirHTMLInformePersona(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
var al=isAl(p);
var padre=p.PADRE&&PI[p.PADRE]&&puedeVerPersona(p.PADRE)?fn(PI[p.PADRE]):'Desconocido';
var madre=p.MADRE&&PI[p.MADRE]&&puedeVerPersona(p.MADRE)?fn(PI[p.MADRE]):'Desconocida';
var her=gHerm(infId).filter(function(x){return puedeVerPersona(x.ID);});
var hij=ordenarIdsPorEdad(HD[infId]||[]).filter(function(x){return puedeVerPersona(x);});
var html='<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+'</div>';
html+='<div class="print-person" style="border-bottom:0">';
html+='<div class="pn-name" style="font-size:14px">Datos personales</div>';
html+='<div class="pn-row">ID: '+esc(p.ID)+(p.SEXO?' · Sexo: '+esc(p.SEXO):'')+' · '+(al?'Vivo':'Fallecido')+'</div>';
html+='<div class="pn-row">Nacimiento: '+esc(nacimientoTextoInforme(p))+(p.LUGARNAC?' — '+esc(p.LUGARNAC):'')+'</div>';
if(motivoAnioInforme(p))html+='<div class="pn-row">Motivo del año estimado: '+esc(motivoAnioInforme(p))+'</div>';
html+='<div class="pn-row">Defunción: '+esc(al?'Vivo':(fechaCorta(p,'DEF')||'Desconocida'))+(p.LUGARDEF?' — '+esc(p.LUGARDEF):'')+'</div>';
html+='</div>';
html+='<div class="print-person" style="border-bottom:0">';
html+='<div class="pn-name" style="font-size:14px">Familia</div>';
html+='<div class="pn-row">Padre: '+esc(padre)+'</div><div class="pn-row">Madre: '+esc(madre)+'</div>';
CAMPOS_CONYUGE.forEach(function(n){var c=p[n];if(c&&PI[c]&&puedeVerPersona(c))html+='<div class="pn-row">Cónyuge: '+esc(fn(PI[c]))+(p['ML'+n.slice(1)]?' · '+esc(p['ML'+n.slice(1)]):'')+(p['MF'+n.slice(1)]?' · '+esc(fFechaMatrimonio(p['MF'+n.slice(1)])):'')+'</div>';});
if(her.length)html+='<div class="pn-row">Hermanos ('+her.length+'): '+esc(her.map(function(x){return fn(x);}).join(', '))+'</div>';
if(hij.length)html+='<div class="pn-row">Hijos ('+hij.length+'): '+esc(hij.map(function(x){return fn(PI[x]);}).join(', '))+'</div>';
html+='</div>';
if(p.OBSERVACIONES)html+='<div class="print-person" style="border-bottom:0"><div class="pn-name" style="font-size:14px">Observaciones</div><div class="pn-row">'+esc(p.OBSERVACIONES)+'</div></div>';
html+='</div>';
return html;
}
function descargarInformePersona(){
var html=construirHTMLInformePersona();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarInformePersonaPDF(ev){
var html=construirHTMLInformePersona();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'ficha-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget});
}
function construirHTMLInformeRama(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
var padre=p.PADRE&&PI[p.PADRE]&&puedeVerPersona(p.PADRE)?fn(PI[p.PADRE]):'Desconocido';
var madre=p.MADRE&&PI[p.MADRE]&&puedeVerPersona(p.MADRE)?fn(PI[p.MADRE]):'Desconocida';
var porGeneracion={};
recopilarDescendientesInforme(infId,0,PD_MAX_GEN,{},porGeneracion);
var html='<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe de la rama de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+'</div>';
html+='<div class="print-person"><div class="pn-name">Cabeza de rama: '+esc(fn(p))+'</div>';
html+='<div class="pn-row">Hijo/a de '+esc(padre)+' y '+esc(madre)+'</div>';
html+='<div class="pn-row">Nacimiento: '+esc(nacimientoTextoInforme(p))+(p.LUGARNAC?' — '+esc(p.LUGARNAC):'')+'</div>';
CAMPOS_CONYUGE.forEach(function(c){if(p[c]&&PI[p[c]]&&puedeVerPersona(p[c]))html+='<div class="pn-row">Cónyuge: '+esc(fn(PI[p[c]]))+'</div>';});
html+='</div>';
var huboDescendientes=false;
Object.keys(porGeneracion).sort(function(a,b){return a-b;}).forEach(function(g){
if(parseInt(g,10)===0)return;
if(!porGeneracion[g].length)return;
huboDescendientes=true;
html+='<div class="print-gen-title">Generación '+(parseInt(g,10)+1)+' de la rama</div>';
porGeneracion[g].forEach(function(pp){html+=htmlPrintPersona(pp);});
});
if(!huboDescendientes)html+='<p style="font-size:12px;color:var(--muted)">Esta persona no tiene descendientes registrados.</p>';
html+='</div>';
return html;
}
function descargarInformeRama(){
var html=construirHTMLInformeRama();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarInformeRamaPDF(ev){
var html=construirHTMLInformeRama();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'rama-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget});
}
function construirHTMLInformeCronologico(){
if(!infId||!PI[infId])return null;
var p=PI[infId];
return '<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe cronológico de '+esc(fn(p))+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+'</div>'+htmlLineaVida(p)+htmlGanttFamilia(p,croGenAmpliada)+'</div>';
}
function descargarInformeCronologico(){
var html=construirHTMLInformeCronologico();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
document.getElementById('printArea').innerHTML=html;
setTimeout(function(){window.print();},80);
}
function descargarInformeCronologicoPDF(ev){
var html=construirHTMLInformeCronologico();
if(html===null){toast('Selecciona primero una persona en Informes',true);return;}
generarDescargarPDF(html,'cronologico-'+(PI[infId]?fn(PI[infId]):''),{boton:ev&&ev.currentTarget,orientacion:'landscape'});
}
function construirHTMLInformePorApellido(){
var input=document.getElementById('infApellido');
var q=input?input.value.trim():'';
if(!q){toast('Escribe un apellido',true);return null;}
if(!D.length){toast('No hay datos cargados',true);return null;}
var qn=normTxt(q);
var coincidencias=D.filter(function(p){return normTxt(p.APELLIDO1)===qn||normTxt(p.APELLIDO2)===qn;});
if(!coincidencias.length){toast('No se encontraron personas con el apellido "'+q+'"',true);return null;}
coincidencias=coincidencias.slice().sort(function(a,b){
var ya=getYear(a),yb=getYear(b);
if(ya===null&&yb===null)return sn(a).localeCompare(sn(b));
if(ya===null)return 1;if(yb===null)return -1;return ya-yb;
});
var html='<div class="print-report">'+logoFamiliaHTML()+'<h1>Informe del apellido '+esc(q)+'</h1><div class="print-sub">Generado el '+esc(new Date().toLocaleDateString())+' · '+coincidencias.length+' persona(s)</div>';
coincidencias.forEach(function(pp){html+=htmlPrintPersona(pp);});
html+='</div>';
return {html:html,apellido:q};
}
function descargarInformePorApellido(){
var r=construirHTMLInformePorApellido();
if(!r)return;
document.getElementById('printArea').innerHTML=r.html;
setTimeout(function(){window.print();},80);
}
function descargarInformePorApellidoPDF(ev){
var r=construirHTMLInformePorApellido();
if(!r)return;
generarDescargarPDF(r.html,'apellido-'+r.apellido,{boton:ev&&ev.currentTarget});
}
/* Logo familiar (la abeja de las guías), versión discreta para informes y pósters */
var logoFamSeq=0;
function logoFamiliaInner(){logoFamSeq++;return guiaAbejaDentro('lf'+logoFamSeq,'#F2B705');}
function logoFamiliaPoster(x,y,w,op){
var k=w/32;
return '<g transform="translate('+x.toFixed(2)+' '+(y-k).toFixed(2)+') scale('+k.toFixed(4)+')" opacity="'+(op||0.85)+'">'+logoFamiliaInner()+'</g>';
}
function logoFamiliaHTML(){
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 1 32 19.5" width="26" height="16" style="float:right;width:26px;height:16px;margin:2px 0 0 10px;opacity:.85" aria-hidden="true">'+logoFamiliaInner()+'</svg>';
}
function guiaAbejaDentro(id,cuerpo){
  return '<defs><clipPath id="'+id+'"><ellipse cx="14" cy="13" rx="9" ry="6"/></clipPath></defs>'+
  '<ellipse cx="9" cy="5" rx="5.5" ry="3.2" fill="#fff" fill-opacity=".93" stroke="#B8923F" stroke-width=".4"/>'+
  '<ellipse cx="18" cy="5" rx="5.5" ry="3.2" fill="#fff" fill-opacity=".93" stroke="#B8923F" stroke-width=".4"/>'+
  '<path d="M5 13 L1 10 L1 16 Z" fill="#3D2C1E"/>'+
  '<g clip-path="url(#'+id+')"><ellipse cx="14" cy="13" rx="9" ry="6" fill="'+cuerpo+'"/>'+
  '<rect x="6" y="6" width="3" height="14" fill="#20140c"/><rect x="12.5" y="6" width="3" height="14" fill="#20140c"/><rect x="19" y="6" width="3" height="14" fill="#20140c"/></g>'+
  '<ellipse cx="14" cy="13" rx="9" ry="6" fill="none" stroke="#20140c" stroke-width=".6"/>'+
  '<circle cx="24.5" cy="11.5" r="3.4" fill="#20140c"/>'+
  '<line x1="25.5" y1="8.7" x2="28" y2="5.5" stroke="#20140c" stroke-width="1" stroke-linecap="round"/>'+
  '<line x1="26.5" y1="9.3" x2="30" y2="8" stroke="#20140c" stroke-width="1" stroke-linecap="round"/>'+
  '<circle cx="25.6" cy="11.5" r=".9" fill="#fff"/>';
}

/* ===== FASE 6b (2026.12.19.16): informes y pósters piden solo las fichas que van a imprimir =====
   Si el árbol de Control se cargó con el índice ligero (cargarArbolControl(false,true)), las personas llegan con el núcleo del
   índice (nombre, padres, cónyuges, año, foto) y el resto de campos vacíos. Antes de construir cada informe o póster se traen la
   ficha completa y los textos (observaciones, motivos) de las personas que van a salir: la propia persona y sus ascendientes,
   descendientes, hermanos o cónyuges, según el informe. Si ya están completas (árbol completo, o ya traídas), no se espera nada.
   Las funciones se envuelven por su nombre global, así que los botones (onclick) y las llamadas internas pasan por aquí. */
function infIdsEntorno(raiz,o){
var res={},id=(raiz===undefined||raiz===null)?'':String(raiz),g,nivel,sig;
o=o||{};
if(!id||!PI[id])return [];
function add(x){if(x===undefined||x===null||x==='')return false;x=String(x);if(!PI[x]||res[x])return false;res[x]=true;return true;}
add(id);
nivel=[id];
for(g=0;g<(o.up||0)&&nivel.length;g++){
sig=[];
nivel.forEach(function(x){var p=PI[x];if(!p)return;[p.PADRE,p.MADRE].forEach(function(y){if(add(y))sig.push(String(y));});});
nivel=sig;
}
nivel=[id];
for(g=0;g<(o.down||0)&&nivel.length;g++){
sig=[];
nivel.forEach(function(x){(HD[x]||[]).forEach(function(h){if(add(h))sig.push(String(h));});});
nivel=sig;
}
if(o.hermanos){
var pr=PI[id];
[pr.PADRE,pr.MADRE].forEach(function(y){if(y!==undefined&&y!==null&&y!==''&&HD[String(y)])HD[String(y)].forEach(add);});
}
if(o.conyuges!==false){
Object.keys(res).forEach(function(x){var p=PI[x];if(p)CAMPOS_CONYUGE.forEach(function(c){add(p[c]);});});
}
return Object.keys(res);
}
function infIdsApellidoInforme(){
var input=document.getElementById('infApellido'),q=input?input.value.trim():'';
if(!q||!D||!D.length)return [];
var qn=normTxt(q),out=[];
D.forEach(function(p){if(normTxt(p.APELLIDO1)===qn||normTxt(p.APELLIDO2)===qn)out.push(String(p.ID));});
return out;
}
function infAsegurarFichas(ids){
var pend=fichasPendientesDe(ids);
if(!pend.length)return Promise.resolve(0);
var t=null;try{t=setTimeout(function(){toast('Preparando las fichas del informe… ('+pend.length.toLocaleString('es-ES')+' personas)');},400);}catch(e){}
return fichasAsegurarConTextos(pend).then(function(n){if(t)clearTimeout(t);return n;},function(e){if(t)clearTimeout(t);throw e;});
}
function infEnvolver(nombre,idsFn){
var orig=window[nombre];
if(typeof orig!=='function'||orig.__infEnvuelta)return;
var w=function(){
var self=this,args=Array.prototype.slice.call(arguments),ids=null;
if(typeof fichasPendientesDe!=='function'||typeof fichasAsegurarConTextos!=='function')return orig.apply(self,args);
try{ids=idsFn(args);}catch(e){console.warn('Informes: no se pudo calcular qué fichas hacen falta ('+nombre+')',e);ids=null;}
if(!ids||!ids.length||!fichasPendientesDe(ids).length)return orig.apply(self,args);
/* Tras esperar, el evento ya no conserva currentTarget (lo usan los botones de PDF): se guarda el botón ahora. */
if(args[0]&&typeof args[0]==='object'&&'currentTarget' in args[0]){args[0]={currentTarget:args[0].currentTarget};}
return infAsegurarFichas(ids).then(function(){return orig.apply(self,args);},function(e){
console.error('Informes: fichas completas',e);
toast('No se han podido preparar las fichas del informe. Inténtalo de nuevo.',true);
});
};
w.__infEnvuelta=true;
window[nombre]=w;
}
(function(){
var asc=function(){return infIdsEntorno(infId,{up:8});};
['descargarInformeAscendientes','descargarInformeAscendientesPDF','generarArbolAscendentePosterV2','generarArbolAscendentePosterV3','generarArbolAscendentePosterV4'].forEach(function(n){infEnvolver(n,asc);});
var desc=function(){var s=document.getElementById('infDescGen'),m=s?parseInt(s.value,10):PD_MAX_GEN;if(isNaN(m))m=PD_MAX_GEN;return infIdsEntorno(infId,{down:m});};
['descargarInformeDescendientes','descargarInformeDescendientesPDF'].forEach(function(n){infEnvolver(n,desc);});
var rama=function(){return infIdsEntorno(infId,{up:1,down:PD_MAX_GEN});};
['descargarInformeRama','descargarInformeRamaPDF'].forEach(function(n){infEnvolver(n,rama);});
var pers=function(){return infIdsEntorno(infId,{up:1,down:1,hermanos:true});};
['descargarInformePersona','descargarInformePersonaPDF'].forEach(function(n){infEnvolver(n,pers);});
var cron=function(){return infIdsEntorno(infId,{up:2,down:2,hermanos:true});};
['descargarInformeCronologico','descargarInformeCronologicoPDF'].forEach(function(n){infEnvolver(n,cron);});
infEnvolver('renderCronologia',function(a){return infIdsEntorno(a[0],{up:2,down:2,hermanos:true});});
['descargarInformePorApellido','descargarInformePorApellidoPDF'].forEach(function(n){infEnvolver(n,infIdsApellidoInforme);});
infEnvolver('abrirModalFamiliaPoster',function(){return infIdsEntorno(infId,{down:1});});
infEnvolver('generarPosterFamilia',function(){return infIdsEntorno(infId,{up:1,down:3});});
})();
