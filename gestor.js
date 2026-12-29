/* El Libro de los Ancestros — gestor.js (paso 6a del plan, v2026.12.11.12)
   Gestor de datos para la página de control: 347 declaraciones COPIADAS tal cual de index.html (con sus comentarios),
   en el mismo orden. index.html conserva su copia hasta que se confirme que aquí funciona (fase 9).
   Necesita cambios.js (barra de progreso, cuadro de confirmación, registro de cambios): index_control.html carga los dos.
   Lo que en el Libro abre otras pantallas (ficha, panel dividido, búsqueda, estadísticas) lo define index_control.html
   con su propia versión. Se carga solo al abrir el mosaico. Script clásico, no módulo. */
var GESTOR_VERSION='2026.12.20.10';
/* El registro de cambios solo se genera para Cronistas: registrarCambiosDesdeSnapshots sale en su primera línea si eres Archivero.
   Por eso, al Archivero ya no se le copia el árbol entero («antes») en cada acción (≈1,3 s y ≈210 MB con 130.000 fichas): devuelve null
   y quien llama solo registra si hay «antes». NO usar en «separar ficha» (gesFusFalsoSeparar…), que usa la copia para deshacer. */
/* Fase B2: «firma» barata de cada ficha (un número) para saber, tras una acción, qué fichas cambiaron
   y guardar solo esas (sPersonas) en vez de reescribir todo el almacén local (sAll). No clona nada. */
/* C1 · Categorías a la carta (solo Archivero): bloques que el dueño oculta; no se calculan ni se muestran.
   Nunca se pueden ocultar Integridad ni Borrado. Se guardan en este dispositivo (clave gesCatOcultas). */
var GES_BLOQUES_OCULTABLES=[['apellidos','Apellidos y nombres'],['inconsistencias','Inconsistencias'],['duplicados','Duplicados y fusiones en falso'],['completitud','Datos faltantes'],['lugares','Lugares y apellidos no homogéneos']];
var GES_OCULTAS={};
function gesOculto(b){return esAdministrador()&&GES_OCULTAS[b]===1;}
function gesCartaHtml(){
if(!esAdministrador())return'';
var n=0;GES_BLOQUES_OCULTABLES.forEach(function(b){if(GES_OCULTAS[b[0]]===1)n++;});
var h='<button class="ef-btn ghost" style="padding:4px 12px;font-size:11px" onclick="gesCartaAbrir()"><i class="fa-solid fa-sliders"></i> Categorías a la carta'+(n?' ('+n+' oculta'+(n===1?'':'s')+')':'')+'</button><button class="ef-btn ghost" style="padding:4px 12px;font-size:11px" onclick="gesMantenimientoSeguro()"><i class="fa-solid fa-broom"></i> Mantenimiento seguro</button>'+'<label style="font-size:11px;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" '+(GES_DIFERIR?'checked ':'')+'onchange="gesDiferirCambiar(this.checked)"> Guardar al final</label>'+(GES_PEND.n>0?'<button class="ef-btn" style="padding:4px 12px;font-size:11px" onclick="gesPendGuardar()"><i class="fa-solid fa-floppy-disk"></i> Guardar '+GES_PEND.n+' cambio'+(GES_PEND.n===1?'':'s')+' pendiente'+(GES_PEND.n===1?'':'s')+'</button>':'')+(GES_DIARIO?'<button class="ef-btn ghost" style="padding:4px 12px;font-size:11px" onclick="gesDiarioDeshacer()"><i class="fa-solid fa-rotate-left"></i> Deshacer último lote ('+esc(GES_DIARIO.tipo)+', '+GES_DIARIO.antes.length+')</button>':'');
if(GES_UI.cartaAbierta){
h+='<div style="flex-basis:100%;margin-top:6px;padding:8px 10px;border:1px solid var(--border,#ccc);border-radius:4px;font-size:12px"><b>Muestra y calcula solo lo que usas.</b> Lo desmarcado no se calcula (el Gestor va más rápido). Integridad y Borrado siempre se muestran.';
GES_BLOQUES_OCULTABLES.forEach(function(b){h+='<label style="display:block;margin-top:4px"><input type="checkbox" '+(GES_OCULTAS[b[0]]===1?'':'checked ')+'onchange="gesCartaCambiar(\''+b[0]+'\',this.checked)"> '+b[1]+'</label>';});
h+='</div>';
}
return h;
}
function gesCartaAbrir(){GES_UI.cartaAbierta=!GES_UI.cartaAbierta;gesRender();}
async function gesCartaCambiar(b,visible){
if(visible)delete GES_OCULTAS[b];else GES_OCULTAS[b]=1;
try{await guardarValorCFG('gesCatOcultas',GES_OCULTAS);}catch(e){}
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}finally{ocultarProgresoAccion();}
}

/* C2 · Mantenimiento seguro: un botón, una vista previa, una confirmación. Aplica por orden
   integridad → duplicados seguros → lugares nivel A → apellidos nivel A, re-detectando entre etapas, con las
   mismas acciones de siempre (confirmaciones silenciadas) y repintando el Gestor una sola vez al final. */
var GES_LOTE_AUTO=false;
function gesMantPrevio(){
var integ=detectarIntegridadReferencial().filter(function(x){return x.tipo==='ref_rota'&&typeof x.aplicar==='function';});
var dups=detectarDuplicados().filter(function(pr){return pr.seguro&&!DUP_IGNORADOS[pr.a.ID+'|'+pr.b.ID];});
var lug=gesDetectarLugares().filter(function(g){return g.nivel==='A';});
var ape=gesDetectarApellidos().filter(function(g){return g.nivel==='A';});
return{integ:integ,dups:dups,lug:lug,ape:ape};
}
async function gesMantenimientoSeguro(){
if(!esAdministrador())return;
if(!(await exigirIdentidadGoogle()))return;
mostrarProgresoAccion('Preparando la vista previa...');
var pv;
try{await cederPantalla();pv=gesMantPrevio();}catch(e){toast('No se pudo preparar la vista previa: '+e.message,true);return;}finally{ocultarProgresoAccion();}
if(!pv.integ.length&&!pv.dups.length&&!pv.lug.length&&!pv.ape.length){toast('No hay nada seguro que arreglar ahora mismo');return;}
if(!(await confirmarApp('Mantenimiento seguro. Se aplicará, por este orden:\n\n  · '+pv.integ.length+' vínculo(s) a IDs inexistentes (se desvinculan)\n  · '+pv.dups.length+' pareja(s) de duplicados SEGUROS (se fusionan; no se puede deshacer)\n  · '+pv.lug.length+' grupo(s) de lugares de Nivel A\n  · '+pv.ape.length+' grupo(s) de apellidos de Nivel A\n\nHaz antes una copia local del árbol. No cierres la pestaña hasta que termine.',{titulo:'Mantenimiento seguro',textoAceptar:'Aplicar todo'})))return;
GES_LOTE_AUTO=true;
var resumen=[];
try{
if(pv.integ.length){
mostrarProgresoAccion('Desvinculando IDs inexistentes...');
try{
await cederPantalla();
var antesI=gesAntesSiHaceFalta(D),nI=0;
pv.integ.forEach(function(it){if(it.aplicar())nI++;});
if(nI){await gesGuardarYRefrescar(antesI,'vincular',nI+' vínculo(s) corregido(s)');resumen.push(nI+' vínculos');}
}finally{ocultarProgresoAccion();}
}
var previo=-1;
for(var ronda=0;ronda<10;ronda++){
var dups=detectarDuplicados().filter(function(pr){return pr.seguro&&!DUP_IGNORADOS[pr.a.ID+'|'+pr.b.ID];});
if(!dups.length||dups.length===previo)break;
previo=dups.length;
await gesArreglarDuplicadosSeguros({items:dups.map(function(pr){return{tipo:'dup',seguro:true,aId:pr.a.ID,bId:pr.b.ID};})});
}
if(previo>0)resumen.push('duplicados');
var lug=gesDetectarLugares().filter(function(g){return g.nivel==='A';});
if(lug.length){await gesAplicarLugaresCore(lug.map(function(g){return{g:g,forma:g.canonica};}));resumen.push(lug.length+' grupos de lugares');}
var ape=gesDetectarApellidos().filter(function(g){return g.nivel==='A';});
if(ape.length){await gesApeAplicarCore(ape.map(function(g){return{g:g,forma:g.recomendada};}));resumen.push(ape.length+' grupos de apellidos');}
}catch(err){toast('El mantenimiento se interrumpió: '+err.message,true);}
finally{GES_LOTE_AUTO=false;}
if(GES_PEND.n>0)await gesPendGuardar();
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}finally{ocultarProgresoAccion();}
toast('Mantenimiento seguro terminado'+(resumen.length?': '+resumen.join(', '):''));
}
/* C3 · Diario local y «Deshacer último lote» (solo Archivero, unificaciones de lugares y apellidos).
   Guarda el «antes» de las fichas tocadas y su firma «después». Solo se deshace si ninguna de esas fichas
   ha cambiado desde entonces. Clave local gesDiario; máximo 5.000 fichas por lote. */
var GES_DIARIO=null;
async function gesDiarioGuardar(tipo,antesArr,ids){
if(!esAdministrador())return;
try{
if(!ids||!ids.length||ids.length>5000){GES_DIARIO=null;await guardarValorCFG('gesDiario',null);return;}
var firmas={};ids.forEach(function(id){if(PI[id])firmas[String(id)]=gesFirmaFicha(PI[id]);});
GES_DIARIO={tipo:tipo,fecha:new Date().toISOString(),antes:antesArr,firmas:firmas};
await guardarValorCFG('gesDiario',GES_DIARIO);
}catch(e){GES_DIARIO=null;}
}
async function gesDiarioDeshacer(){
if(!esAdministrador()||!GES_DIARIO)return;
if(!(await exigirIdentidadGoogle()))return;
var d=GES_DIARIO,cambiadas=0,faltan=0;
d.antes.forEach(function(a){var p=PI[a.ID];if(!p){faltan++;return;}if(gesFirmaFicha(p)!==d.firmas[String(a.ID)])cambiadas++;});
if(faltan||cambiadas){toast('No se puede deshacer: '+(cambiadas?cambiadas+' ficha(s) han cambiado desde ese lote. ':'')+(faltan?faltan+' ficha(s) ya no existen.':''),true);return;}
if(!(await confirmarApp('Se restaurarán '+d.antes.length+' ficha(s) a como estaban antes de la unificación de '+d.tipo+' del '+new Date(d.fecha).toLocaleString('es-ES')+'.',{titulo:'Deshacer último lote',textoAceptar:'Deshacer'})))return;
mostrarProgresoAccion('Deshaciendo el último lote...');
try{
await cederPantalla();
var ids=[];
d.antes.forEach(function(a){var p=PI[a.ID];Object.keys(a).forEach(function(k){p[k]=a[k];});ids.push(a.ID);});
bIdx(D);
await sPersonas(ids);
rStats();
GES_DIARIO=null;
try{await guardarValorCFG('gesDiario',null);}catch(e2){}
toast('Lote deshecho: '+ids.length+' ficha(s) restaurada(s)');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo deshacer: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* Modo «Guardar al final» (solo Archivero): cada acción se aplica en pantalla y en memoria al instante, pero
   NO se guarda ni se registra hasta pulsar «Guardar N cambios». Un solo guardado para todo el lote.
   Si cierras la pestaña con cambios pendientes, el navegador avisa; lo no guardado se pierde. */
var GES_DIFERIR=true;
var GES_PEND={n:0,firmas:null,antes:null,tipo:'editar'};
function gesDiferirActivo(){return esAdministrador()&&GES_DIFERIR===true&&!GES_LOTE_AUTO;}
window.addEventListener('beforeunload',function(e){if(GES_PEND.n>0){e.preventDefault();e.returnValue='';}});
async function gesDiferirCambiar(activo){
GES_DIFERIR=!!activo;
try{await guardarValorCFG('gesDiferir',GES_DIFERIR?1:0);}catch(e){}
if(!GES_DIFERIR&&GES_PEND.n>0){await gesPendGuardar();return;}
gesRender();
}
async function gesPendGuardar(){
if(GES_PEND.n<=0)return;
mostrarProgresoAccion('Guardando '+GES_PEND.n+' cambio(s) pendiente(s)...');
try{
await cederPantalla();
GES_FIRMAS=GES_PEND.firmas;
var antes=GES_PEND.antes,tipo=GES_PEND.tipo,n=GES_PEND.n;
await gesPersistirYRegistrar(antes,tipo,null);
GES_PEND={n:0,firmas:null,antes:null,tipo:'editar'};
toast(n+' cambio(s) guardado(s)');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message+'. Los cambios siguen pendientes.',true);}
finally{ocultarProgresoAccion();}
}
var GES_FIRMAS=null;
function gesFirmaFicha(p){
var h1=0,h2=-2128831035,k,v,s,i,n,c;
for(k in p){
v=p[k];
if(v===null||v===undefined)s='';
else if(typeof v==='object'){try{s=JSON.stringify(v);}catch(e){s='';}}
else s=String(v);
n=s.length;
for(i=0;i<n;i++){c=s.charCodeAt(i);h1=(Math.imul(h1,31)+c)|0;h2=Math.imul(h2^c,16777619);}
h1=(Math.imul(h1,31)+1)|0;h2=Math.imul(h2^1,16777619);
}
return (h1>>>0)*2097152+(h2>>>11);
}
function gesFirmasTomar(arr){
try{var m=new Map();(arr||[]).forEach(function(p){if(p&&p.ID!==undefined&&p.ID!==null&&p.ID!=='')m.set(String(p.ID),gesFirmaFicha(p));});GES_FIRMAS={n:(arr||[]).length,m:m};}catch(e){GES_FIRMAS=null;}
}
/* Devuelve los IDs de las fichas cambiadas, o null si hay que guardar todo (se eliminó o creó alguna
   ficha, o no hay firmas de antes). Siempre consume las firmas. */
function gesIdsTocados(arr){
var f=GES_FIRMAS;GES_FIRMAS=null;
if(!f||!arr||arr.length!==f.n)return null;
var ids=[];
try{
for(var j=0;j<arr.length;j++){
var p=arr[j];if(!p||p.ID===undefined||p.ID===null||p.ID==='')return null;
var a=f.m.get(String(p.ID));
if(a===undefined)return null;
if(a!==gesFirmaFicha(p))ids.push(p.ID);
}
}catch(e){return null;}
return ids;
}
function gesAntesSiHaceFalta(arr){
if(gesDiferirActivo()&&GES_PEND.n>0){GES_FIRMAS=null;return GES_PEND.antes||null;}
gesFirmasTomar(arr);return esAdministrador()?null:mapaPersonas(arr);}
/* Gestor de datos: el Archivero ve todas sus categorias; el Cronista solo las dos de
   escritura no homogenea (apellidos y lugares) y, en solo lectura, cónyuges con nombres parecidos; el amigo (o quien no haya conectado) no accede. */
function puedeUsarGestorDatos(){return esAdministrador()||esColaborador();}
function usuarioActualParaCambios(){
if(!googleIdentidad||!googleIdentidad.email){throw new Error('No hay identidad Google para registrar el cambio');}
return googleIdentidad.name||googleIdentidad.email;
}
function leerEstadoANOCALC(){return new Promise(function(res){if(!db||!db.objectStoreNames.contains(CFG)){res({datosVersion:0,calculoVersion:0});return;}var r=db.transaction(CFG,'readonly').objectStore(CFG).get('anocalcEstado');r.onsuccess=function(){var e=r.result||{};res({datosVersion:Number(e.datosVersion)||0,calculoVersion:Number(e.calculoVersion)||0});};r.onerror=function(){res({datosVersion:0,calculoVersion:0});};});}
function anocalcPendiente(){return leerEstadoANOCALC().then(function(e){return e.datosVersion!==e.calculoVersion;});}
var CAMBIOS_ESTADO='pendiente';
/* CAMBIOS_SYNC_FILENAME: pasa a nucleo.js (paso 5c) */
var CAMBIOS_IGNORAR=['FOTO','FOTO_FECHA','FOTO_RECON','FOTO_BASE','TIENEFOTO','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','FechaEdicion','LUGARCALC','LUGARCALC_CONFIANZA','LUGARCALC_MOTIVO'];
var CAMBIOS_LABELS={
FOTO_BASE:'Foto basada en (ID)',FOTO_RECON:'Imagen reconstruida',ID:'ID',NOMBRE:'Nombre',APELLIDO1:'Primer apellido',APELLIDO2:'Segundo apellido',SEXO:'Sexo',NACD:'Día de nacimiento',NACM:'Mes de nacimiento',NACA:'Año de nacimiento',
DEFD:'Día de defunción',DEFM:'Mes de defunción',DEFA:'Año de defunción',LUGARNAC:'Lugar de nacimiento',LUGARDEF:'Lugar de defunción',PADRE:'Padre',MADRE:'Madre',M1:'Cónyuge 1',M2:'Cónyuge 2',M3:'Cónyuge 3',M4:'Cónyuge 4',M5:'Cónyuge 5',M6:'Cónyuge 6',
ML1:'Lugar matrimonio 1',MF1:'Fecha matrimonio 1',ML2:'Lugar matrimonio 2',MF2:'Fecha matrimonio 2',ML3:'Lugar matrimonio 3',MF3:'Fecha matrimonio 3',ML4:'Lugar matrimonio 4',MF4:'Fecha matrimonio 4',ML5:'Lugar matrimonio 5',MF5:'Fecha matrimonio 5',ML6:'Lugar matrimonio 6',MF6:'Fecha matrimonio 6',FALLECIDO:'Estado fallecimiento',FOTO:'Fotografía',TIENEFOTO:'Tiene foto',APROX:'Año aproximado',MotivoAprox:'Motivo del año aproximado',OBSERVACIONES:'Observaciones',NoVISIBLE:'Visibilidad',ETIQUETAS:'Etiquetas',BORRAR:'Marcada para borrar',REVISADA:'Ficha revisada'
};
function clonarPersona(p){if(!p)return null;var o={};Object.keys(p).forEach(function(k){var v=p[k];if(v instanceof Date)o[k]=new Date(v.getTime());else if(Array.isArray(v))o[k]=v.slice();else if(v&&typeof v==='object')o[k]=JSON.parse(JSON.stringify(v));else o[k]=v;});return o;}
function mapaPersonas(arr){var m={};(arr||[]).forEach(function(p){if(p&&p.ID)m[p.ID]=clonarPersona(p);});return m;}
function valorCambio(v,campo){if(v===null||v===undefined||v==='')return campo==='FOTO'?'sin foto':'(vacío)';if(typeof v==='boolean')return v?'Sí':'No';if(campo==='FOTO'||/^data:image\//i.test(String(v)))return 'foto';var t=String(v).replace(/\s+/g,' ').trim();if(!t)return '(vacío)';return t.length>80?t.slice(0,80)+'…':t;}
function nombrePersonaSnapshot(p){return p?fn(p).replace(/\s+/g,' ').trim()||('ID '+p.ID):'';}
function camposDiferentes(a,b){var keys={},r=[];Object.keys(a||{}).forEach(function(k){keys[k]=1;});Object.keys(b||{}).forEach(function(k){keys[k]=1;});Object.keys(keys).forEach(function(k){if(k.charAt(0)==='_'||CAMBIOS_IGNORAR.indexOf(k)>=0)return;var va=a?a[k]:undefined,vb=b?b[k]:undefined;if(JSON.stringify(va)!==JSON.stringify(vb))r.push({campo:k,antes:va===undefined?'':va,despues:vb===undefined?'':vb});});return r;}
function construirDescripcion(usuario,tipo,p,campos){var nombre=nombrePersonaSnapshot(p)||'persona';var accion={editar:'editó',crear:'creó',eliminar:'eliminó',fusionar:'fusionó',vincular:'modificó vínculos de'}[tipo]||'modificó';if(!campos.length)return usuario+' '+accion+' '+nombre+'.';var partes=campos.slice(0,12).map(function(c){if(c.campo==='FOTO')return (CAMBIOS_LABELS.FOTO||'Fotografía')+': '+(c.despues?(c.antes?'foto cambiada':'foto nueva'):'foto quitada');return (CAMBIOS_LABELS[c.campo]||c.campo)+': '+valorCambio(c.antes,c.campo)+' → «'+valorCambio(c.despues,c.campo)+'»';});if(campos.length>12)partes.push('… y '+(campos.length-12)+' cambio(s) más');return usuario+' '+accion+' '+nombre+' (ID '+p.ID+'): '+partes.join('; ')+'.';}
/* ===== UNA FICHA, UN REGISTRO (v2026.12.15.1) =====
   Mientras el registro de un Cronista sobre una ficha siga «pendiente», sus cambios posteriores sobre esa misma ficha
   (editar, vincular, fusionar, crear, eliminar) se funden en ese registro en vez de crear otro. Un solo «Conforme» los aplica
   todos. Por campo se conserva el primer «antes» y el último «después»; si un campo vuelve a su valor original, desaparece.
   Tipo resultante: el más fuerte (eliminar > crear > fusionar > vincular > editar). crear + eliminar se anulan. Si el
   registro ya está conforme/rechazado, o es un «eliminar», el cambio nuevo va en un registro aparte. Un registro por Cronista. */
var CAMBIOS_RANGO_TIPO={editar:1,vincular:2,fusionar:3,crear:4,eliminar:5};
function fundirRegistroPendiente(prev,nuevo,persona){
  if(!prev||prev.estado!=='pendiente'||prev.usuario!==nuevo.usuario||String(prev.personaId)!==String(nuevo.personaId))return {modo:'aparte'};
  if(prev.tipo==='eliminar')return {modo:'aparte'};
  if(prev.tipo==='crear'&&nuevo.tipo==='eliminar')return {modo:'anular'};
  var orden=[],mapa={};
  (prev.campos||[]).concat(nuevo.campos||[]).forEach(function(k){
    if(!k||!k.campo)return;
    var m=mapa[k.campo];
    if(!m){mapa[k.campo]={campo:k.campo,antes:k.antes,despues:k.despues};orden.push(k.campo);}
    else m.despues=k.despues;
  });
  var tipo=(CAMBIOS_RANGO_TIPO[nuevo.tipo]||0)>=(CAMBIOS_RANGO_TIPO[prev.tipo]||0)?nuevo.tipo:prev.tipo;
  var campos=orden.map(function(c){return mapa[c];});
  if(tipo!=='crear'&&tipo!=='eliminar'){
    campos=campos.filter(function(k){return JSON.stringify(k.antes)!==JSON.stringify(k.despues);});
    if(!campos.length)return {modo:'anular'};
  }
  var reg={};Object.keys(prev).forEach(function(k){reg[k]=prev[k];});
  delete reg.error;delete reg.errorEn;
  reg.tipo=tipo;reg.campos=campos;
  reg.fechaInicio=prev.fechaInicio||prev.fecha;
  reg.fecha=nuevo.fecha;reg.actualizadoEn=nuevo.actualizadoEn;
  reg.personaNombre=nuevo.personaNombre||prev.personaNombre;
  reg.descripcion=construirDescripcion(nuevo.usuario,tipo,persona,campos);
  return {modo:'fundir',reg:reg};
}
function unirRegistrosNuevos(actuales,registros,personas){
  var lista=(actuales||[]).slice();
  (registros||[]).forEach(function(nuevo){
    var idx=-1,i;
    for(i=lista.length-1;i>=0;i--){var c=lista[i];if(c&&c.estado==='pendiente'&&c.usuario===nuevo.usuario&&String(c.personaId)===String(nuevo.personaId)){idx=i;break;}}
    if(idx<0){lista.push(nuevo);return;}
    var r=fundirRegistroPendiente(lista[idx],nuevo,(personas||{})[nuevo.personaId]);
    if(r.modo==='aparte')lista.push(nuevo);
    else if(r.modo==='anular')lista.splice(idx,1);
    else lista[idx]=r.reg;
  });
  return lista;
}

async function registrarCambiosDesdeSnapshots(antes,despues,tipo){if(esAdministrador())return 0;var usuario=usuarioActualParaCambios();var esAdmin=esAdministrador();var ahora=new Date().toISOString();var ma=mapaPersonas(Array.isArray(antes)?antes:Object.keys(antes||{}).map(function(k){return antes[k];})),mb=mapaPersonas(Array.isArray(despues)?despues:Object.keys(despues||{}).map(function(k){return despues[k];}));var ids={},registros=[],personasReg={};Object.keys(ma).forEach(function(id){ids[id]=1;});Object.keys(mb).forEach(function(id){ids[id]=1;});Object.keys(ids).forEach(function(id){var a=ma[id],b=mb[id],campos=camposDiferentes(a,b);if(!campos.length)return;var persona=b||a;var subtipo=(!a&&b)?'crear':(!b&&a)?'eliminar':tipo;var reg={id:crypto.randomUUID?crypto.randomUUID():('c-'+Date.now()+'-'+Math.random().toString(36).slice(2)),fecha:ahora,usuario:usuario,tipo:subtipo,personaId:id,personaNombre:nombrePersonaSnapshot(persona),campos:campos,descripcion:construirDescripcion(usuario,subtipo,persona,campos),estado:esAdmin?'conforme':CAMBIOS_ESTADO,actualizadoEn:ahora};if(esAdmin){reg.resueltoPor=usuario;reg.resueltoEn=ahora;}registros.push(reg);personasReg[id]=persona;});if(!registros.length)return 0;try{if(typeof actualizarCambiosArbolAtomico==='function'){await actualizarCambiosArbolAtomico(function(actuales){return unirRegistrosNuevos(actuales,registros,personasReg);});}else{var actuales=await refrescarCambiosDesdeDrive();await guardarCambiosArbolCompleto(actuales.concat(registros));}}catch(err){toast('No se pudo guardar el cambio en Drive: '+err.message,true);return 0;}actualizarContadorCambios();if(document.getElementById('vCam').classList.contains('active'))mostrarCambios('pendientes');return registros.length;}
/* ===== ETIQUETAS/NOTAS POR PERSONA ===== Se guardan en el campo ETIQUETAS como texto
separado por "|" (evita conflictos con comas en nombres de etiqueta). */
/* etiquetasArray: movida a nucleo.js en el paso 7j */
var __splitGes=false,__splitFirma='',__splitTmr=null;
async function marcarFallecidosMayores100(){
/* Solo se llama desde la accionMasiva de la categoría 'fallecidos_100' del Gestor de datos:
usa getYearDesdeSnapshot, el mismo criterio con el que esa categoría se construyó, para marcar
exactamente a las mismas personas que el usuario vio listadas (nunca más, nunca menos). */
if(!(await exigirIdentidadGoogle()))return;
if(!D.length){toast('No hay datos cargados',true);return;}
var anoActual=new Date().getFullYear(),candidatos=[];
D.forEach(function(p){
if(!isAl(p))return;
if(p.ANOCALC_CONTAMINADO)return;
var y=getYearDesdeSnapshot(p);
if(y===null)return;
var edad=anoActual-y;
if(edad>100)candidatos.push(p);
});
if(!candidatos.length){toast('No se encontraron personas vivas con más de 100 años',true);return;}
if(!(await confirmarApp('Se marcarán como fallecidas '+candidatos.length+' persona(s) con más de 100 años (según su año de nacimiento o aproximado).')))return;
mostrarProgresoAccion('Marcando '+candidatos.length+' persona(s) como fallecidas...');
try{
await cederPantalla();
candidatos.forEach(function(p){p.FALLECIDO='1';});
bIdx(D);
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await sAll(D);
rStats();doSrch(document.getElementById('si').value);if(cid)rFic(cid);
toast(candidatos.length+' persona(s) marcada(s) como fallecidas');
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* ===== Prompt de limpieza del árbol para IA (solo Archivero) =====
   No analiza nada dentro de la propia app: genera un texto listo para
   pegar en una IA (Claude, ChatGPT...) junto con el backup-arbol.json,
   pidiéndole que detecte anomalías y devuelva un cambios-arbol.json con
   propuestas en estado "pendiente", igual que el flujo ya habitual de
   incorporar cambios desde fuentes externas. */
function construirPromptLimpiezaArbol(){
var prompt='Actúa como auditor de datos genealógicos. Te voy a adjuntar el archivo backup-arbol.json de mi árbol genealógico familiar (personas con campos como ID, PADRE, MADRE, M1..M6 para cónyuges, SEXO, NACD/NACM/NACA (día/mes/año de nacimiento), DEFA (año de defunción), NOMBRE, APELLIDO1, APELLIDO2, OBSERVACIONES, etc.).\n\n';
prompt+='Revísalo a fondo y detecta SOLO estos tipos de anomalías:\n';
prompt+='1. Personas fallecidas con más de 100 años de edad al morir (usando la fecha/año de nacimiento y de defunción reales; si el año de nacimiento es calculado por ANOCALC en vez de real, indícalo en la descripción en vez de dar el caso por seguro).\n';
prompt+='2. Personas sin sexo indicado (campo SEXO vacío).\n';
prompt+='3. Matrimonios sin vínculo recíproco: la persona A tiene a la persona B como cónyuge (M1-M6), pero la ficha de B no tiene a A en ninguno de sus propios M1-M6.\n';
prompt+='4. Personas aisladas, sin ninguna conexión con el resto del árbol (sin padre, sin madre, sin cónyuge, y sin que ningún hijo las referencie como padre o madre) — salvo la persona con ID 15496 (José María Getino Rosado), que se mantiene así a propósito como "amigo" suelto y no debe incluirse como anomalía.\n';
prompt+='5. Ciclos genealógicos imposibles: un antepasado de una persona que a la vez figura como su propio descendiente (por ejemplo, alguien cuyo PADRE o MADRE, subiendo generaciones, acaba siendo un hijo suyo).\n';
prompt+='6. NOMBRE, APELLIDO1 o APELLIDO2 escritos enteramente en mayúsculas.\n\n';
prompt+='INSTRUCCIONES:\n';
prompt+='- No inventes datos ni propongas nada fuera de estas 6 categorías.\n';
prompt+='- Para mayúsculas, propón la capitalización correcta respetando partículas como "de", "del", "la" y "y".\n';
prompt+='- Para matrimonios sin vínculo recíproco, indica en la descripción cuál de las dos fichas es la que falta.\n';
prompt+='- Para personas aisladas, propón tipo "eliminar" (siguiendo el criterio de que todo el árbol debe quedar en un único bloque conectado), salvo que detectes alguna pista de a quién podrían pertenecer, en cuyo caso indícalo en la descripción en vez de eliminar.\n';
prompt+='- Para los ciclos, indica con claridad qué enlace concreto (PADRE, MADRE o de cónyuge) hay que romper para deshacer el ciclo.\n';
prompt+='- Devuelve SOLO un bloque JSON, sin texto adicional antes ni después, con este formato exacto (el del archivo cambios-arbol.json): un objeto con la lista "cambios"; cada registro lleva "id" (texto único del registro, p. ej. "limp-0001", que NO es el ID de la persona), "personaId" (ID de la ficha, como texto), "tipo", "campos" (LISTA de objetos {campo, antes, despues}, vacía en eliminar), "descripcion" y "estado" "pendiente":\n';
prompt+='{"formato": "Libro de los Ancestros - registro de cambios", "version": 1, "cambios": [{"id": "limp-0001", "tipo": "editar", "personaId": "1234", "campos": [{"campo": "NOMBRE", "antes": "JUAN", "despues": "Juan"}], "descripcion": "Nombre en mayúsculas", "estado": "pendiente"}, {"id": "limp-0002", "tipo": "eliminar", "personaId": "5678", "campos": [], "descripcion": "Persona aislada sin ninguna conexión con el resto del árbol", "estado": "pendiente"}]}\n';
prompt+='- Usa tipo "editar" para correcciones de campos y tipo "eliminar" solo para personas aisladas sin ninguna pista de conexión.\n';
prompt+='- Si un mismo ID tiene varias anomalías, agrúpalas en un único elemento del JSON, con todos los campos afectados dentro de "campos" y las distintas anomalías separadas por " | " en "descripcion".';
return prompt;
}
function mostrarPromptLimpiezaIA(){
var prompt=construirPromptLimpiezaArbol();
var ta=document.getElementById('promptLimpiezaIATexto');
if(ta)ta.value=prompt;
var modal=document.getElementById('modalPromptLimpiezaIA');
if(modal)modal.style.display='flex';
}
function cerrarPromptLimpiezaIA(){
var modal=document.getElementById('modalPromptLimpiezaIA');
if(modal)modal.style.display='none';
}
function copiarPromptLimpiezaIA(){
var ta=document.getElementById('promptLimpiezaIATexto');
if(!ta)return;
var prompt=ta.value;
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(prompt).then(function(){
toast('Prompt copiado al portapapeles. Pégalo en tu IA junto con el archivo backup-arbol.json.');
}).catch(function(){
ta.focus();ta.select();
toast('No se pudo copiar automáticamente: el texto ha quedado seleccionado, copia con Ctrl+C.',true);
});
}else{
ta.focus();ta.select();
toast('Selecciona y copia el texto con Ctrl+C.',true);
}
}
function esAnioEstimado(p){
return!!(p&&getYearReal(p)===null&&p.ANOCALC!==undefined&&p.ANOCALC!==null&&p.ANOCALC!=='');
}
/* Para el Gestor de inconsistencias (comprobaciones de edad): un año "no confirmado"
   es cualquiera que no venga de NACA, es decir, que venga de ANOCALC (estimación
   automática). El campo APROX (heredado de Access) ya no se usa en ningún cálculo
   de la aplicación: se ignora al importar y no participa en getYear/getYearReal. */
function esAnioNoConfirmado(p){
if(!p)return false;
return!(p.NACA!==undefined&&p.NACA!==null&&p.NACA!=='');
}
function notaAnioNoConfirmado(){
var personas=Array.prototype.slice.call(arguments).filter(Boolean);
if(!personas.some(esAnioNoConfirmado))return'';
var detalle=personas.filter(esAnioNoConfirmado).map(function(p){
return esAnioEstimado(p)?'año estimado automáticamente':'sin año calculado disponible';
});
var unico=detalle.filter(function(v,i){return detalle.indexOf(v)===i;});
return' (' +unico.join(' / ')+', no un dato confirmado)';
}
/* algunoAnioNoConfirmado: version booleana de notaAnioNoConfirmado, para poder etiquetar cada
   inconsistencia (campo `calculado`) segun si alguno de los años implicados viene de ANOCALC
   (estimacion automatica) o esta sin calcular, en vez de ser un dato NACA confirmado. Se usa
   en el Gestor de datos para separar, dentro de cada grupo de inconsistencias, los casos que
   dependen de un año CALCULADO de los que son puramente sobre datos INGRESADOS (reales). */
function algunoAnioNoConfirmado(){
return Array.prototype.slice.call(arguments).filter(Boolean).some(esAnioNoConfirmado);
}
/* ---------- Estadística: clásica (se conserva para referencia/compatibilidad) y
   robusta (mediana + MAD), esta última es la que gobierna el cálculo desde v2 ---------- */
function ancMedia(arr){if(!arr.length)return 0;var s=0;arr.forEach(function(x){s+=x;});return s/arr.length;}
function ancDesv(arr,m){if(arr.length<2)return 0;var s=0;arr.forEach(function(x){s+=(x-m)*(x-m);});return Math.sqrt(s/(arr.length-1));}
function ancMediana(arr){
if(!arr.length)return 0;
var s=arr.slice().sort(function(a,b){return a-b;});
var mid=Math.floor(s.length/2);
return s.length%2?s[mid]:(s[mid-1]+s[mid])/2;
}
/* Desviación absoluta mediana (MAD), reescalada ×1.4826 para que sea comparable a una
   desviación típica bajo el supuesto de normalidad (1.4826 ≈ 1/Φ⁻¹(0.75), la constante
   estándar de la estadística robusta). Un único dato absurdo (p.ej. una defunción mal
   tecleada 60 años antes de lo real) apenas mueve la mediana ni el MAD, mientras que
   desplazaría mucho la media y la desviación típica clásicas — y esa media clásica es
   precisamente la que decide el año de TODAS las demás personas del árbol, así que su
   robustez importa más de lo que podría parecer a primera vista. */
function ancMAD(arr,mediana){
if(!arr.length)return 0;
var desv=arr.map(function(x){return Math.abs(x-mediana);});
return 1.4826*ancMediana(desv);
}
var ANOCALC_DEFECTO={padre:28,madre:25,hermanos:3,conyuge:4};
/* Envolvente de sensatez: SOLO decide qué diferencias de edad reales entran en el
   cálculo de "cuál es la diferencia típica en este árbol". No borra ni modifica ningún
   dato de ninguna persona, y no tiene relación con el Comprobador de consistencia (esa
   comprobación, más abajo en este fichero, sigue exactamente igual que antes). Sirve
   solo para que un caso real pero disparatado (edad mal tecleada, vínculo equivocado)
   no arrastre la "diferencia típica" que luego se usa para estimar a todo el mundo. */
var ANOCALC_ENVOLVENTE_ESTADISTICA={padre:{min:12,max:75},madre:{min:12,max:55},hermanos:{min:0,max:45},conyuge:{min:0,max:50}};
/* Fuerza de la contracción bayesiana hacia el valor por defecto (ver resolverMediaTipo):
   equivale a tratar el valor por defecto como si fuesen ANOCALC_CONTRACCION_K casos
   reales adicionales. Sustituye al antiguo corte binario "n>=4 ? media real : defecto",
   que producía un salto brusco justo entre 3 y 4 casos; con contracción, el peso del
   valor por defecto baja de forma suave y continua según crecen los casos reales. */
var ANOCALC_CONTRACCION_K=6;
var ANOCALC_MEDIAS_MANUAL={padre:null,madre:null,hermanos:null,conyuge:null};
function anocalcMediaManualValida(tipo){
var v=ANOCALC_MEDIAS_MANUAL?ANOCALC_MEDIAS_MANUAL[tipo]:null;
if(v===null||v===undefined)return null;
v=Number(v);
if(!isFinite(v)||isNaN(v)||v<=0)return null;
return v;
}
function calcularEstadisticasArbol(){
var diffPadre=[],diffMadre=[],diffConyuge=[],diffHermanos=[];
var envP=ANOCALC_ENVOLVENTE_ESTADISTICA.padre,envM=ANOCALC_ENVOLVENTE_ESTADISTICA.madre,envH=ANOCALC_ENVOLVENTE_ESTADISTICA.hermanos,envC=ANOCALC_ENVOLVENTE_ESTADISTICA.conyuge;
D.forEach(function(p){
var yp=getYearReal(p);
if(yp===null)return;
if(p.PADRE&&PI[p.PADRE]){var yPa=getYearReal(PI[p.PADRE]);if(yPa!==null){var d=yp-yPa;if(d>=envP.min&&d<=envP.max)diffPadre.push(d);}}
if(p.MADRE&&PI[p.MADRE]){var yMa=getYearReal(PI[p.MADRE]);if(yMa!==null){var d2=yp-yMa;if(d2>=envM.min&&d2<=envM.max)diffMadre.push(d2);}}
});
var vistoConyuge={},vistoHermano={};
D.forEach(function(p){
var yp=getYearReal(p);
if(yp===null)return;
[p.M1,p.M2,p.M3,p.M4,p.M5,p.M6].forEach(function(mid){
if(!mid||!PI[mid])return;
var key=[p.ID,mid].sort().join('|');
if(vistoConyuge[key])return;
vistoConyuge[key]=true;
var yC=getYearReal(PI[mid]);
if(yC!==null){var dC=Math.abs(yC-yp);if(dC>=envC.min&&dC<=envC.max)diffConyuge.push(dC);}
});
/* Solo se usan hermanos COMPLETOS (mismo padre Y misma madre, ambos presentes) para
   la estadística — igual que ya hacía v1 — precisamente para evitar el problema que
   sí tenía v1 en la propagación (ver aristasParentesco): sin esta condición, dos
   personas con padre y madre vacíos comparten la misma "clave" interna de hermandad
   y se tratarían como hermanos entre sí sin serlo. */
if(!p.PADRE||!p.MADRE)return;
gHerm(p.ID).forEach(function(h){
if(h.PADRE!==p.PADRE||h.MADRE!==p.MADRE)return;
var key2=[p.ID,h.ID].sort().join('|');
if(vistoHermano[key2])return;
vistoHermano[key2]=true;
var yh=getYearReal(h);
if(yh!==null){var dH=Math.abs(yp-yh);if(dH>=envH.min&&dH<=envH.max)diffHermanos.push(dH);}
});
});
function resumen(arr){
var n=arr.length;
if(!n)return{n:0,media:0,mediana:0,desv:0,mad:0};
var media=ancMedia(arr),mediana=ancMediana(arr);
return{n:n,media:media,mediana:mediana,desv:ancDesv(arr,media),mad:ancMAD(arr,mediana)};
}
var rsPadre=resumen(diffPadre),rsMadre=resumen(diffMadre),rsHermanos=resumen(diffHermanos),rsConyuge=resumen(diffConyuge);
/* Precedencia (Tarea 4, sin cambios): manual > estadística real > defecto. La rama
   "estadística real" ya no es un corte binario en n=4: es una contracción bayesiana
   continua hacia el valor por defecto (ver ANOCALC_CONTRACCION_K más arriba), usando
   la MEDIANA (robusta) de los casos reales filtrados por la envolvente de sensatez,
   no la media clásica. Con n=0 la fórmula da exactamente el valor por defecto, así
   que no hace falta un caso especial para "sin datos". */
function resolverMediaTipo(tipo,rs,defecto){
var manual=anocalcMediaManualValida(tipo);
if(manual!==null)return{media:manual,origen:'manual'};
var contraida=(rs.n*rs.mediana+ANOCALC_CONTRACCION_K*defecto)/(rs.n+ANOCALC_CONTRACCION_K);
return{media:contraida,origen:rs.n>0?'estadistica':'defecto'};
}
var rPadre=resolverMediaTipo('padre',rsPadre,ANOCALC_DEFECTO.padre);
var rMadre=resolverMediaTipo('madre',rsMadre,ANOCALC_DEFECTO.madre);
var rHermanos=resolverMediaTipo('hermanos',rsHermanos,ANOCALC_DEFECTO.hermanos);
var rConyuge=resolverMediaTipo('conyuge',rsConyuge,ANOCALC_DEFECTO.conyuge);
/* El "coste" (fiabilidad, usado como peso de Dijkstra y de la relajación de la fase C)
   usa el MAD robusto de los datos reales cuando hay al menos 4 casos filtrados —
   mismo umbral y mismo suelo mínimo que ya existía en v1 — para que un solo dato mal
   tecleado no pueda, por sí solo, hacer parecer un tipo de parentesco más fiable de
   lo que realmente es (con la desviación típica clásica, sí podría). */
return{
padre:{media:rPadre.media,origen:rPadre.origen,estadistica:rsPadre.mediana,desv:Math.max(2,rsPadre.n>=4?rsPadre.mad:8),n:rsPadre.n},
madre:{media:rMadre.media,origen:rMadre.origen,estadistica:rsMadre.mediana,desv:Math.max(2,rsMadre.n>=4?rsMadre.mad:7),n:rsMadre.n},
hermanos:{media:rHermanos.media,origen:rHermanos.origen,estadistica:rsHermanos.mediana,desv:Math.max(1,rsHermanos.n>=4?rsHermanos.mad:4),n:rsHermanos.n},
conyuge:{media:rConyuge.media,origen:rConyuge.origen,estadistica:rsConyuge.mediana,desv:Math.max(1,rsConyuge.n>=4?rsConyuge.mad:5),n:rsConyuge.n}
};
}
function aristasParentesco(id,stats){
var p=PI[id];
if(!p)return[];
var out=[];
if(p.PADRE&&PI[p.PADRE])out.push({id:p.PADRE,tipo:'padre',delta:-stats.padre.media,coste:stats.padre.desv});
if(p.MADRE&&PI[p.MADRE])out.push({id:p.MADRE,tipo:'madre',delta:-stats.madre.media,coste:stats.madre.desv});
(HD[id]||[]).forEach(function(hid){
var h=PI[hid];
if(!h)return;
if(h.PADRE===id)out.push({id:hid,tipo:'hijo',delta:stats.padre.media,coste:stats.padre.desv});
else if(h.MADRE===id)out.push({id:hid,tipo:'hijo',delta:stats.madre.media,coste:stats.madre.desv});
});
[['M1','MF1'],['M2','MF2'],['M3','MF3'],['M4','MF4'],['M5','MF5'],['M6','MF6']].forEach(function(par){
if(p[par[0]]&&PI[p[par[0]]]){
var fechaM=extraerAnioTexto(p[par[1]])!==null;
out.push({id:p[par[0]],tipo:'conyuge',delta:0,coste:fechaM?stats.conyuge.desv:stats.conyuge.desv*ANOCALC_FACTOR_CONYUGE_SIN_FECHA});
}
});
/* CORRECCIÓN v2: en v1 esta línea no comprobaba p.PADRE&&p.MADRE antes de llamar a
   gHerm(id). gHerm agrupa por la clave interna (PADRE||'')+'|'+(MADRE||''); si dos o
   más personas del árbol no tienen NINGÚN progenitor registrado, esa clave es la misma
   para todas ('|') y v1 las trataba como hermanas entre sí sin serlo, propagando años
   estimados entre personas sin ningún parentesco conocido. Con el árbol real esto solo
   se nota si hay varias personas "raíz" sin padres — pero cuando ocurre, es silencioso
   y puede ensuciar estimaciones de ramas enteras sin relación real. */
if(p.PADRE&&p.MADRE)gHerm(id).forEach(function(h){out.push({id:h.ID,tipo:'hermano',delta:0,coste:stats.hermanos.desv});});
return out;
}
/* ===== LÍMITES BIOGRÁFICOS VEROSÍMILES DEL MOTOR (ANOCALC_LIMITES) =====
   Deliberadamente DISTINTOS y más estrictos que los del Comprobador de consistencia
   (EDAD_MIN_PROGENITOR, ANIOS_MAX_PADRE_HIJO, DIF_EDAD_CONYUGES_EXTREMA..., definidos
   más abajo en este fichero). Son dos responsabilidades distintas:
     - El Comprobador de consistencia AVISA sobre datos ya confirmados por el usuario
       (NACA/fechas reales); debe ser generoso y no marcar como "error" ningún caso
       real, por extraordinario que sea (existen padres que tuvieron hijos pasados
       los 70, o personas que vivieron más de 100 años: son raros, pero reales, y no
       nos corresponde a nosotros dudar de un dato que el propio usuario confirmó).
     - Este motor, en cambio, FABRICA un número donde antes no había ninguno. No debe
       fabricar jamás uno biológica o demográficamente inverosímil, aunque el
       Comprobador lo toleraría en un dato ya confirmado. Por eso estos límites son
       más ceñidos, y por eso son ASIMÉTRICOS entre padre y madre en dos sitios donde
       biológicamente corresponde serlo:
     1) Margen de nacimiento póstumo: un hijo SÍ puede nacer hasta ~1 año natural
        después de la muerte de su PADRE (un embarazo en curso al morir el padre),
        pero NUNCA después de la muerte de su MADRE.
     2) Ventana fértil: la del padre es más ancha que la de la madre.
   Ningún valor de aquí se expone en la configuración de Archivero (a diferencia
   de las medias padre/madre/hermanos/cónyuge, que sí son ajustables desde la app);
   son barreras de seguridad, no parámetros de ajuste fino. */
var ANOCALC_LIMITES={
edadMinPadre:14,
edadMaxPadre:70,
edadMinMadre:14,
edadMaxMadre:55,
graciaPostuma:1,
difEdadConyugesPlausible:40,
edadMinConyuge:14,
dispersionMaxHermanos:35
};
/* ===== CONSTANTES NUEVAS EN v2.1 =====
   ANOCALC_PESO_MEDIO_HERMANO: peso relativo de un medio hermano (mismo padre O
     misma madre, no ambos) frente a un hermano completo en la Fase C. Un medio
     hermano sigue siendo información real, pero la dispersión natural entre
     medios hermanos es mayor (solo comparten la mitad de la ventana biológica),
     así que se pondera menos, no se descarta.
   ANOCALC_RELAJACION_ALFA: factor de amortiguación (damping) del barrido
     Gauss-Seidel de la Fase C. En vez de sustituir el valor de golpe por el
     consenso de cada ronda, se avanza solo una fracción ALFA de la distancia.
     Sin amortiguación, un árbol con ciclos indirectos (matrimonios entre primos,
     etc.) podría oscilar en vez de converger; con ALFA<1 la convergencia está
     garantizada (es la misma idea que la sub-relajación en SOR).
   ANOCALC_EDAD_TIPICA_BODA / ANOCALC_BODA_DESV: ancla positiva nueva en la Fase
     C. Una fecha de boda conocida (MF1/MF2) ya se usaba como límite duro (cota
     superior) en gesLimitesDuros; en v2.1 además aporta una estimación blanda
     ("nació hacia boda − edad típica de casarse") con una desviación amplia,
     porque la edad al casarse varía mucho más que la diferencia padre-hijo.
   ANOCALC_FACTOR_CONYUGE_SIN_FECHA: si no se conoce la fecha de la boda, no se
     sabe en qué momento de la vida de la persona ocurrió ese matrimonio, así que
     el cónyuge pesa menos como fuente (tanto en el coste de Dijkstra de la Fase
     B como en el peso de la Fase C) que cuando sí hay una fecha que ancla el
     vínculo en el tiempo. */
var ANOCALC_PESO_MEDIO_HERMANO=0.6;
var ANOCALC_RELAJACION_ALFA=0.5;
var ANOCALC_EDAD_TIPICA_BODA=24;
var ANOCALC_BODA_DESV=9;
var ANOCALC_FACTOR_CONYUGE_SIN_FECHA=1.6;
/* Medios hermanos: comparten padre O madre (no ambos — los hermanos completos ya
   los cubre gHerm()). Se calculan a partir de HD (hijos por progenitor), no de
   HERM_PM (que agrupa por la pareja padre+madre exacta), así que no hace falta
   que el otro progenitor esté registrado. Solo se usan en la Fase C (consenso),
   nunca como arista de la Fase B ni en la estadística de la Fase A: su
   dispersión real no está medida y forzarla en el Dijkstra o en las medias del
   árbol sería mezclar dos poblaciones distintas (hermanos completos y medios
   hermanos) bajo una sola media. */
function gMediosHermanos(id){
var p=PI[id];
if(!p)return[];
var out=[],vistos={};
function esCompleto(h){return!!(p.PADRE&&p.MADRE&&h.PADRE===p.PADRE&&h.MADRE===p.MADRE);}
if(p.PADRE)(HD[p.PADRE]||[]).forEach(function(hid){
if(hid===id||vistos[hid])return;
var h=PI[hid];
if(!h||esCompleto(h))return;
vistos[hid]=true;out.push(h);
});
if(p.MADRE)(HD[p.MADRE]||[]).forEach(function(hid){
if(hid===id||vistos[hid])return;
var h=PI[hid];
if(!h||esCompleto(h))return;
vistos[hid]=true;out.push(h);
});
return out;
}
/* ===== LÍMITES DUROS: ningún año estimado puede "cruzar" los límites biográficos
verosímiles de ANOCALC_LIMITES frente a ningún familiar directo que ya tenga un año
fijado (real, o ya calculado y cerrado antes por llegar por un camino más fiable).
Se calculan en el momento en que cada persona se "cierra" en el recorrido —y, desde
v2, TAMBIÉN en cada ronda de la relajación global de la fase C—, comparando SOLO
contra parientes que YA tienen un año fijado en valorNodo. Como el recorrido visita
primero lo más fiable y la relajación repite la proyección en cada ronda, cualquier
persona calculada después queda recortada para no violar la relación con lo que ya
está fijado — así ninguna pareja de familiares directos puede acabar con una edad
imposible entre ellos. */
function gesLimitesDuros(id,valorNodo,visitado,origen){
var p=PI[id];
if(!p)return null;
var lo=-Infinity,hi=Infinity;
function acota(loN,hiN){if(loN!==null&&loN!==undefined&&loN>lo)lo=loN;if(hiN!==null&&hiN!==undefined&&hiN<hi)hi=hiN;}
function contaminado(vid){return!!(origen&&origen[vid]&&origen[vid].contaminado);}
if(p.PADRE){
var padre=PI[p.PADRE];
if(padre){
var yDefPadre=getDeathYear(padre);
/* Nacimiento póstumo: se permite nacer hasta graciaPostuma años naturales después
   de la muerte del padre (embarazo ya en curso). No se aplica a la madre: ver más
   abajo. */
if(yDefPadre!==null)acota(null,yDefPadre+ANOCALC_LIMITES.graciaPostuma);
if(visitado[p.PADRE]&&valorNodo[p.PADRE]!==undefined&&!contaminado(p.PADRE)){
var yPa=valorNodo[p.PADRE];
acota(yPa+ANOCALC_LIMITES.edadMinPadre,yPa+ANOCALC_LIMITES.edadMaxPadre);
}
}
}
if(p.MADRE){
var madre=PI[p.MADRE];
if(madre){
var yDefMadre=getDeathYear(madre);
if(yDefMadre!==null)acota(null,yDefMadre);
if(visitado[p.MADRE]&&valorNodo[p.MADRE]!==undefined&&!contaminado(p.MADRE)){
var yMa=valorNodo[p.MADRE];
acota(yMa+ANOCALC_LIMITES.edadMinMadre,yMa+ANOCALC_LIMITES.edadMaxMadre);
}
}
}
/* Frente a hijos ya fijados: la ventana aplicable depende de si "id" hace de padre o
   de madre para cada hijo concreto (nunca de su SEXO en general — así una persona con
   hijos como padre en un vínculo e hijos como madre en otro, si el dato lo permitiera,
   queda acotada de forma correcta en cada caso). */
(HD[id]||[]).forEach(function(hid){
if(!visitado[hid]||valorNodo[hid]===undefined||contaminado(hid))return;
var h=PI[hid];
if(!h)return;
var yHijo=valorNodo[hid];
if(h.PADRE===id)acota(yHijo-ANOCALC_LIMITES.edadMaxPadre,yHijo-ANOCALC_LIMITES.edadMinPadre);
else if(h.MADRE===id)acota(yHijo-ANOCALC_LIMITES.edadMaxMadre,yHijo-ANOCALC_LIMITES.edadMinMadre);
});
[p.M1,p.M2,p.M3,p.M4,p.M5,p.M6].forEach(function(cid){
if(cid&&visitado[cid]&&valorNodo[cid]!==undefined&&!contaminado(cid)){
var yC=valorNodo[cid];
acota(yC-ANOCALC_LIMITES.difEdadConyugesPlausible,yC+ANOCALC_LIMITES.difEdadConyugesPlausible);
}
});
[['M1','MF1'],['M2','MF2'],['M3','MF3'],['M4','MF4'],['M5','MF5'],['M6','MF6']].forEach(function(par){
var anioMat=extraerAnioTexto(p[par[1]]);
if(anioMat!==null)acota(null,anioMat-ANOCALC_LIMITES.edadMinConyuge);
});
/* NUEVO en v2: frente a hermanos completos ya fijados. v1 no tenía ningún límite
   duro aquí, pese a que sí propagaba años a través de hermanos (con diferencia 0):
   nada impedía que dos hermanos estimados por caminos distintos acabasen con años
   muy alejados entre sí. Se exige mismo padre Y misma madre, ambos presentes —
   igual que en el resto del motor— para no mezclar medios hermanos (esos entran
   solo en la Fase C, con peso reducido: ver gMediosHermanos). */
if(p.PADRE&&p.MADRE){
gHerm(id).forEach(function(h){
if(visitado[h.ID]&&valorNodo[h.ID]!==undefined&&!contaminado(h.ID)){
var yH=valorNodo[h.ID];
acota(yH-ANOCALC_LIMITES.dispersionMaxHermanos,yH+ANOCALC_LIMITES.dispersionMaxHermanos);
}
});
}
var yDefPropia=getDeathYear(p);
if(yDefPropia!==null)acota(null,yDefPropia);
/* v2.7 — CORRECCIÓN: "vivo" para este límite NUNCA debe basarse en un FALLECIDO
   en blanco. isAl(p) devuelve true tanto si FALLECIDO='0' (confirmado vivo) como
   si FALLECIDO='' (desconocido, el caso más común en fichas históricas importadas
   sin fecha de defunción). Usar isAl(p) aquí forzaba una cota "no puede haber
   nacido antes de hoy-110" a cualquier ficha antigua sin ese dato relleno — y
   como esa cota es un límite DURO, ganaba a cualquier otro cálculo del motor,
   arrastrando el año hacia ~1916 (=año actual-EDAD_VIVO_EXTREMA) sin relación
   alguna con los datos reales de la persona. Medido sobre el árbol: el 94% de
   las 3.980 fichas marcadas ANOCALC_CONTAMINADO tenían FALLECIDO en blanco (no
   vivas confirmadas), y solo esta condición basta para explicar casi todos los
   saltos de siglos vistos en ANOCALC_MOTIVO. Ahora solo se aplica esta cota
   cuando la persona está CONFIRMADA viva (FALLECIDO==='0'), nunca por defecto. */
if(p.FALLECIDO==='0')acota(new Date().getFullYear()-EDAD_VIVO_EXTREMA,null);
return{lo:lo,hi:hi};
}
/* ===== FASE C (nueva en v2): relajación global por consenso ponderado =====
   La fase B (Dijkstra) da a cada persona estimada el valor de UN único camino: el
   más fiable, pero solo uno. Si una persona tiene, además de ese camino, otros
   parientes con año conocido o ya estimado (p.ej. se llega por el padre, pero
   también se conoce el año del cónyuge o de un hermano), esa información adicional
   se descartaba por completo en v1.
   La fase C corrige esto sin tocar el resultado de la fase B como explicación
   "estructural" (el motivo de texto y la vista de depuración siguen señalando el
   mismo camino/pariente principal): a partir del resultado de la fase B, cada
   persona ESTIMADA se recalcula como la media de "lo que implica cada pariente
   conocido", ponderada por 1/varianza de cada tipo de relación — el mismo principio
   que combinar varias medidas independientes de una misma magnitud en topografía,
   o las actualizaciones de un filtro de Kalman: cuanto más fiable (menor varianza)
   es un tipo de relación, más pesa su opinión sobre el año final. Tras cada ronda se
   vuelve a proyectar sobre los límites verosímiles (gesLimitesDuros), igual que en
   la fase B. Se repite un número acotado de rondas (Gauss–Seidel) hasta que el
   mayor cambio de una ronda es insignificante — convergencia rápida garantizada
   porque el árbol es una red dispersa (casi un árbol de verdad, salvo los ciclos que
   introducen las segundas nupcias) y porque se parte ya del resultado de la fase B,
   muy cercano a la solución final. */
var ANOCALC_RELAJACION_SWEEPS=16;
var ANOCALC_RELAJACION_TOLERANCIA=0.05;
/* v2.6 — ANOCALC_FACTOR_CONYUGE_CONTAMINADO: hasta ahora, si uno de los dos cónyuges
quedaba marcado 'contaminado' (conflicto real entre SUS OTROS familiares, nada que ver con
la pareja), `considerar()` lo excluía por completo como fuente para el otro cónyuge — ni
como límite duro (correcto, eso no cambia) ni como voto blando en el consenso de la Fase
C. Eso podía dejar a la pareja totalmente desacoplada: si Fulano está contaminado por un
conflicto ajeno a Mengana, el año de Mengana dejaba de recibir CUALQUIER influencia de su
propio cónyuge, y un desfase real (67-88 años en casos vistos en el Gestor de datos, muy
por encima incluso del aviso de 45) podía quedarse sin corregir ronda tras ronda. Con este
factor, un cónyuge contaminado SIGUE contando como voto en el consenso (nunca como límite
duro), pero con una desviación mucho mayor (peso muy reducido): tira un poco hacia la
plausibilidad sin imponerse sobre el resto de familiares fiables. */
var ANOCALC_FACTOR_CONYUGE_CONTAMINADO=3;
function aplicarRelajacionGlobalANOCALC(valorNodo,visitado,origen,stats){
var fuentesPorNodo={},detallePorNodo={};
/* Cuarentena (v2.1): un nodo cuyos límites biográficos ya resultaron contradictorios
   en la Fase B (lo>hi, conflicto entre datos REALES de dos familiares distintos) se
   excluye por completo de la relajación: ni se recalcula a sí mismo con el consenso
   de sus vecinos (el conflicto es estructural, no lo resuelve más información), ni
   se usa como fuente para nadie más — así no puede "contagiar" su valor, ya de por
   sí sospechoso, al resto del árbol. Sigue apareciendo con el valor bruto de la Fase
   B y con un aviso explícito en su motivo (ver construirMotivoEstimacion), a la
   espera de que el usuario resuelva la inconsistencia real en el Gestor de datos. */
var nodosEstimados=Object.keys(origen).filter(function(id){return origen[id]&&origen[id].pred!==null&&!origen[id].contaminado;});
if(!nodosEstimados.length)return{fuentes:fuentesPorNodo,detalle:detallePorNodo};
for(var sweep=0;sweep<ANOCALC_RELAJACION_SWEEPS;sweep++){
var maxCambio=0;
for(var i=0;i<nodosEstimados.length;i++){
var id=nodosEstimados[i];
var p=PI[id];
if(!p)continue;
var sumaPeso=0,sumaValor=0,fuentes=0,detalle=[];
var considerar=function(vecinoId,deltaHaciaId,sigmaTipo,etiqueta){
if(!vecinoId||!visitado[vecinoId]||valorNodo[vecinoId]===undefined)return;
if(origen[vecinoId]&&origen[vecinoId].contaminado)return;
var s=sigmaTipo>0?sigmaTipo:1;
var peso=1/(s*s);
sumaPeso+=peso;
sumaValor+=peso*(valorNodo[vecinoId]+deltaHaciaId);
fuentes++;
detalle.push({tipo:etiqueta,id:vecinoId,peso:peso});
};
if(p.PADRE)considerar(p.PADRE,stats.padre.media,stats.padre.desv,'padre');
if(p.MADRE)considerar(p.MADRE,stats.madre.media,stats.madre.desv,'madre');
(HD[id]||[]).forEach(function(hid){
var h=PI[hid];
if(!h)return;
if(h.PADRE===id)considerar(hid,-stats.padre.media,stats.padre.desv,'hijo/a');
else if(h.MADRE===id)considerar(hid,-stats.madre.media,stats.madre.desv,'hijo/a');
});
/* Cónyuges: si se conoce la fecha de la boda (MF1/MF2), el vínculo queda anclado
   en el tiempo y se usa la fiabilidad normal; si no, no se sabe en qué momento
   de la vida de la persona ocurrió ese matrimonio, así que pesa menos (misma
   idea que en aristasParentesco/Fase B: ver ANOCALC_FACTOR_CONYUGE_SIN_FECHA).
   considerarConyuge (v2.6), a diferencia de considerar(), NO descarta a un cónyuge
   contaminado: lo incluye igualmente en el consenso pero con una desviación mayor
   (ver ANOCALC_FACTOR_CONYUGE_CONTAMINADO más arriba), para no dejar a la pareja
   completamente desacoplada por un conflicto ajeno a ella. */
var considerarConyuge=function(vecinoId,sigmaTipo,etiqueta){
if(!vecinoId||!visitado[vecinoId]||valorNodo[vecinoId]===undefined)return;
var contam=!!(origen[vecinoId]&&origen[vecinoId].contaminado);
var s=(sigmaTipo>0?sigmaTipo:1)*(contam?ANOCALC_FACTOR_CONYUGE_CONTAMINADO:1);
var peso=1/(s*s);
sumaPeso+=peso;
sumaValor+=peso*valorNodo[vecinoId];
fuentes++;
detalle.push({tipo:etiqueta+(contam?' (dato contaminado, peso reducido)':''),id:vecinoId,peso:peso});
};
[['M1','MF1'],['M2','MF2'],['M3','MF3'],['M4','MF4'],['M5','MF5'],['M6','MF6']].forEach(function(par){
var cid=p[par[0]];
if(!cid)return;
var fechaConocida=extraerAnioTexto(p[par[1]])!==null;
var sigmaConyuge=fechaConocida?stats.conyuge.desv:stats.conyuge.desv*ANOCALC_FACTOR_CONYUGE_SIN_FECHA;
considerarConyuge(cid,sigmaConyuge,'cónyuge');
});
if(p.PADRE&&p.MADRE)gHerm(id).forEach(function(h){considerar(h.ID,0,stats.hermanos.desv,'hermano/a');});
/* Medios hermanos (v2.1): misma idea que un hermano completo, pero con menos
   peso (mayor sigma efectiva) porque solo comparten la mitad de la ventana
   biológica — ver ANOCALC_PESO_MEDIO_HERMANO. */
gMediosHermanos(id).forEach(function(h){considerar(h.ID,0,stats.hermanos.desv/Math.sqrt(ANOCALC_PESO_MEDIO_HERMANO),'medio hermano/a');});
/* Ancla positiva de boda (v2.1): una fecha de boda conocida ya actúa como límite
   duro (cota superior) en gesLimitesDuros; aquí, además, aporta una estimación
   blanda propia ("nació hacia boda − edad típica de casarse"), con una
   desviación amplia porque la edad al casarse varía mucho más que la
   diferencia padre-hijo. No depende de que el cónyuge tenga año propio. */
[['MF1'],['MF2'],['MF3'],['MF4'],['MF5'],['MF6']].forEach(function(par){
var anioMat=extraerAnioTexto(p[par[0]]);
if(anioMat===null)return;
var peso=1/(ANOCALC_BODA_DESV*ANOCALC_BODA_DESV);
sumaPeso+=peso;
sumaValor+=peso*(anioMat-ANOCALC_EDAD_TIPICA_BODA);
fuentes++;
detalle.push({tipo:'boda',id:null,peso:peso});
});
/* Con 0 o 1 fuente no hay nada que "consensuar": el valor de la fase B ya es la
única evidencia disponible y se deja tal cual (evita recomputar en balde y deja
claro, vía fuentesPorNodo, que esta persona no se ha visto afectada por la fase C). */
if(fuentes<2||sumaPeso<=0)continue;
var consenso=sumaValor/sumaPeso;
var valorAnterior=valorNodo[id];
/* Amortiguación (v2.1): se avanza solo una fracción ANOCALC_RELAJACION_ALFA de
   la distancia al consenso de esta ronda, no se sustituye de golpe. Evita que
   ciclos indirectos del grafo (matrimonios entre parientes lejanos) produzcan
   oscilaciones en vez de converger. */
var nuevoValor=Math.round(valorAnterior+ANOCALC_RELAJACION_ALFA*(consenso-valorAnterior));
var lim=gesLimitesDuros(id,valorNodo,visitado,origen);
if(lim){
if(lim.lo<=lim.hi){
if(nuevoValor<lim.lo)nuevoValor=Math.round(lim.lo);
else if(nuevoValor>lim.hi)nuevoValor=Math.round(lim.hi);
}else{
/* v2.4 — mismo criterio de seguridad que ya tiene la Fase B (v2.2) para este mismo caso,
que aquí faltaba: los límites de esta persona pueden volverse contradictorios (lo>hi) EN
MITAD de la relajación de la Fase C, aunque no lo fueran al cerrar la Fase B, porque en
cada ronda se recalculan contra el valor MÁS RECIENTE de los vecinos (padre, madre, boda...),
y ese valor cambia de una ronda a otra. Antes de este cambio, cuando pasaba esto, el 'if'
de más arriba no entraba y nuevoValor se dejaba tal cual salía del consenso ponderado, SIN
recortar contra ningún límite duro — ni siquiera contra uno que depende solo de un dato
real de la propia persona (p.ej. la cota por edad mínima de boda, ANOCALC_LIMITES.edadMinConyuge,
contra su propio MF1/MF2) y que no debería poder saltarse nunca. Ese hueco es la explicación
más probable de casos como 'Petra Ollo Sagués' (matrimonio real en 1815, ANOCALC estimó su
nacimiento en 1809, con solo 6 años, pese a que edadMinConyuge=14 debía impedirlo). Se aplica
aquí el mismo criterio que la Fase B: se proyecta al límite (lo o hi) más cercano al valor
bruto, y el nodo queda marcado 'contaminado' desde esta ronda (se excluye como fuente para
sus vecinos en las rondas siguientes, igual que un nodo contaminado en la Fase B), en vez de
dejarlo circular sin acotar y arrastrar el error a más personas por otros parentescos. */
origen[id].contaminado=true;
nuevoValor=(Math.abs(nuevoValor-lim.lo)<=Math.abs(nuevoValor-lim.hi))?Math.round(lim.lo):Math.round(lim.hi);
}
}
var cambio=Math.abs(nuevoValor-valorAnterior);
if(cambio>maxCambio)maxCambio=cambio;
valorNodo[id]=nuevoValor;
fuentesPorNodo[id]=fuentes;
detallePorNodo[id]=detalle;
}
if(maxCambio<ANOCALC_RELAJACION_TOLERANCIA)break;
}
return{fuentes:fuentesPorNodo,detalle:detallePorNodo};
}
function calcularAnosEstimados(statsPrecalculadas,excluidos){
var stats=statsPrecalculadas||calcularEstadisticasArbol();
var dist={},origen={},valorNodo={},saltos={},visitado={};
var buckets=[],maxBucket=0;
function encolar(id,costeAcum,nSaltos,pred,tipoArista,valorEstimado){
/* v2.8: un nodo 'excluido' (contaminado en una pasada anterior, ver calcularAnosEstimadosDepurado)
   no entra nunca en el grafo: ni recibe año ni propaga el suyo a sus vecinos. Los años reales
   (pred===null) jamás están en esa lista. */
if(excluidos&&excluidos[id])return;
if(dist[id]!==undefined&&dist[id]<=costeAcum)return;
dist[id]=costeAcum;saltos[id]=nSaltos;valorNodo[id]=valorEstimado;
origen[id]={pred:pred,tipo:tipoArista};
var b=Math.max(0,Math.min(20000,Math.round(costeAcum)));
if(!buckets[b])buckets[b]=[];
buckets[b].push(id);
if(b>maxBucket)maxBucket=b;
}
D.forEach(function(p){var yr=getYearReal(p);if(yr!==null)encolar(p.ID,0,0,null,null,yr);});
/* v2.1: ancla de boda como fuente de ÚLTIMO RECURSO para personas sin ningún año
   real propio y sin ningún camino por parentesco hacia alguien con año real (p.ej.
   un matrimonio "suelto" del que solo se conserva la fecha de la boda). Se siembra
   con un coste igual a ANOCALC_BODA_DESV — la misma desviación que se usa como
   peso en la Fase C — para que cualquier camino real por parentesco, casi siempre
   más barato, gane si existe (encolar() ya se queda con el más barato). pred se
   marca con el centinela '__BODA__' (nunca un ID real de persona) precisamente
   para que SÍ pase por los límites duros de la Fase B como cualquier otra
   estimación (nunca se salta gesLimitesDuros), y para que el motivo de texto lo
   explique aparte como la estimación menos fiable que ofrece el motor. */
D.forEach(function(p){
if(dist[p.ID]!==undefined)return;
var anioMat=extraerAnioTexto(p.MF1);
if(anioMat===null)anioMat=extraerAnioTexto(p.MF2);
if(anioMat===null)anioMat=extraerAnioTexto(p.MF3);
if(anioMat===null)anioMat=extraerAnioTexto(p.MF4);
if(anioMat===null)anioMat=extraerAnioTexto(p.MF5);
if(anioMat===null)anioMat=extraerAnioTexto(p.MF6);
if(anioMat===null)return;
encolar(p.ID,ANOCALC_BODA_DESV,0,'__BODA__',null,Math.round(anioMat-ANOCALC_EDAD_TIPICA_BODA));
});
for(var b=0;b<=maxBucket;b++){
var cola=buckets[b];
if(!cola)continue;
for(var qi=0;qi<cola.length;qi++){
var id=cola[qi];
if(visitado[id])continue;
if(Math.round(dist[id])!==b)continue;
visitado[id]=true;
/* Solo se recortan las estimaciones (origen[id].pred!==null); un año real
(pred===null, viene de NACA) nunca se toca. Si los límites resultan
contradictorios (lo>hi), es que el conflicto viene de datos REALES de otros
familiares ya fijados: no hay ningún valor que sea correcto a la vez para
todos, así que la cifra sigue marcada 'contaminado' (aviso al usuario; la
inconsistencia de fondo debe resolverse en el Gestor de datos, nunca aquí).
v2.2: pero YA NO se deja el valor totalmente libre en ese caso — se proyecta
al límite que menos se aleja del valor bruto calculado (el mismo criterio que
en un conflicto normal), para no amplificar un conflicto real en una cifra
disparatada (p.ej. décadas de diferencia) que luego se propagaría, con ese
mismo error, a más personas del árbol a través de otros parentescos. */
if(origen[id].pred!==null){
var lim=gesLimitesDuros(id,valorNodo,visitado,origen);
if(lim){
if(lim.lo>lim.hi)origen[id].contaminado=true;
var valorCrudo=valorNodo[id];
if(valorNodo[id]<lim.lo)valorNodo[id]=Math.round(lim.lo);
else if(valorNodo[id]>lim.hi)valorNodo[id]=Math.round(lim.hi);
if(valorNodo[id]!==valorCrudo)origen[id].recorte={desde:valorCrudo,hasta:valorNodo[id]};
}
}
aristasParentesco(id,stats).forEach(function(ar){
if(visitado[ar.id])return;
var costeNuevo=dist[id]+ar.coste;
var valorNuevo=Math.round(valorNodo[id]+ar.delta);
encolar(ar.id,costeNuevo,saltos[id]+1,id,ar.tipo,valorNuevo);
});
}
}
/* Instantánea del resultado de la fase B (antes de la relajación global de la fase
   C), para poder mostrar el "antes → después" en el motivo de cada persona y en la
   vista de depuración. Solo interesa para nodos ESTIMADOS (origen[id].pred!==null);
   los años reales nunca pasan por la fase C. */
var valorInicial={};
Object.keys(origen).forEach(function(id){
if(origen[id]&&origen[id].pred!==null)valorInicial[id]=valorNodo[id];
});
var refinado=aplicarRelajacionGlobalANOCALC(valorNodo,visitado,origen,stats);
return{dist:dist,origen:origen,valorNodo:valorNodo,saltos:saltos,visitado:visitado,stats:stats,valorInicial:valorInicial,refinado:refinado.fuentes,refinadoDetalle:refinado.detalle};
}
/* ===== v2.8 — DEPURACIÓN AUTOMÁTICA DE CONTAMINADOS =====
Una persona queda 'contaminada' cuando los años REALES de sus familiares directos se
contradicen entre sí (límites duros con lo>hi): ningún año cumple a la vez todas las edades
mínimas/máximas. Hasta ahora el motor, en ese caso, proyectaba el valor al límite más cercano
y lo GUARDABA (p.ej. 1198 para una esposa cuyo marido es de 1848), y además seguía propagando
esa cifra por el grafo (Dijkstra), de modo que hijos, hermanos y cónyuges heredaban el error.
Ahora el propio motor lo depura en la misma ejecución: tras cada pasada, las personas
contaminadas se EXCLUYEN del grafo (no reciben año ni lo propagan) y se RECALCULA todo sin
ellas; se repite hasta que no aparece ninguna contaminada nueva (tope ANOCALC_MAX_PASADAS).
Las excluidas quedan sin ANOCALC, con ANOCALC_CONTAMINADO='1' y un motivo que lo explica, para
que se vean en el Gestor y se arregle el dato real de fondo. Los años reales (NACA) no se tocan. */
var ANOCALC_MAX_PASADAS=8;
function calcularAnosEstimadosDepurado(statsPrecalculadas){
var stats=statsPrecalculadas||calcularEstadisticasArbol();
var excluidos={},vaciados={};
var res=calcularAnosEstimados(stats,excluidos);
var pasadas=1;
function contaminadosNuevos(r){
return Object.keys(r.origen).filter(function(id){return r.origen[id]&&r.origen[id].pred!==null&&r.origen[id].contaminado&&!vaciados[id];});
}
var nuevos=contaminadosNuevos(res);
while(nuevos.length&&pasadas<ANOCALC_MAX_PASADAS){
nuevos.forEach(function(id){excluidos[id]=true;vaciados[id]={descartado:res.valorNodo[id]};});
res=calcularAnosEstimados(stats,excluidos);
pasadas++;
nuevos=contaminadosNuevos(res);
}
/* Si se agotó el tope y quedan contaminadas, también se vacían (su valor no se guarda). */
nuevos.forEach(function(id){vaciados[id]={descartado:res.valorNodo[id]};});
res.vaciados=vaciados;
res.pasadas=pasadas;
return res;
}
function etiquetaRelacionEstimada(tipo,sexoNodo){
if(tipo==='padre')return'padre';
if(tipo==='madre')return'madre';
if(tipo==='hijo')return formaSexo('hijo','hija',sexoNodo);
if(tipo==='hermano')return formaSexo('hermano','hermana',sexoNodo);
if(tipo==='conyuge')return sexoNodo==='M'?'esposo':(sexoNodo==='F'?'esposa':'cónyuge');
return tipo||'pariente';
}
function construirMotivoEstimacion(id,resultado,fecha){
var info=resultado.origen[id];
if(!info||!info.pred)return'';
var nodo=PI[id];
if(!nodo)return'';
if(info.pred==='__BODA__'){
var anioMat=extraerAnioTexto(nodo.MF1);
if(anioMat===null)anioMat=extraerAnioTexto(nodo.MF2);
if(anioMat===null)anioMat=extraerAnioTexto(nodo.MF3);
if(anioMat===null)anioMat=extraerAnioTexto(nodo.MF4);
if(anioMat===null)anioMat=extraerAnioTexto(nodo.MF5);
if(anioMat===null)anioMat=extraerAnioTexto(nodo.MF6);
var baseBoda='Calculado automáticamente el '+fecha+': no se ha encontrado ningún familiar con año conocido (ni real ni estimado) conectado a '+fn(nodo).trim()+', así que se ha estimado únicamente a partir de la fecha de boda conocida ('+anioMat+'), asumiendo una edad típica de casarse de '+ANOCALC_EDAD_TIPICA_BODA+' años. Es la estimación menos fiable que ofrece este motor: revísala con especial cautela.';
if(info.recorte)baseBoda+=' El resultado directo de esa edad típica (\u2248'+info.recorte.desde+') se ha ajustado a \u2248'+info.recorte.hasta+' para no violar las edades mínimas/máximas frente a un familiar cercano que ya tenía año fijado.';
if(info.contaminado)baseBoda+=' Aviso: esta persona tiene datos familiares reales que se contradicen entre sí (revisa el Gestor de datos); esta estimación puede no ser fiable.';
return baseBoda;
}
var pred=PI[info.pred];
if(!pred)return'';
var rel=etiquetaRelacionEstimada(info.tipo,sexoLetra(nodo));
var anioPred=resultado.valorNodo[info.pred];
var predEsReal=getYearReal(pred)!==null;
var base='Calculado automáticamente el '+fecha+': '+fn(nodo).trim()+' es '+rel+' de '+fn(pred).trim()+' ('+(predEsReal?anioPred:('\u2248'+anioPred))+'), usando la diferencia media de edad real calculada en este árbol para ese tipo de parentesco.';
if(info.recorte)base+=' El resultado directo de esa diferencia (\u2248'+info.recorte.desde+') se ha ajustado a \u2248'+info.recorte.hasta+' para no violar las edades mínimas/máximas frente a un familiar cercano que ya tenía año fijado.';
var fuentes=resultado.refinado?resultado.refinado[id]:undefined;
var valorIni=resultado.valorInicial?resultado.valorInicial[id]:undefined;
var valorFin=resultado.valorNodo[id];
if(fuentes&&valorIni!==undefined&&valorFin!==valorIni){
/* v2.1: además del recuento de fuentes, se detalla cuáles fueron (tipo de
   parentesco, y con quién cuando aplica) y qué peso relativo tuvo cada una en
   la media ponderada, para que el motivo sea accionable y no solo un número. */
var detalle=resultado.refinadoDetalle?resultado.refinadoDetalle[id]:null;
var listado='';
if(detalle&&detalle.length){
var sumaPeso=detalle.reduce(function(s,d){return s+d.peso;},0);
var partes=detalle.map(function(d){
var pct=sumaPeso>0?Math.round(100*d.peso/sumaPeso):0;
var quien=d.id&&PI[d.id]?fn(PI[d.id]).trim():'';
return d.tipo+(quien?' de '+quien:'')+' ('+pct+'%)';
});
listado=' — '+partes.join(', ');
}
base+=' Además, este año se ha afinado combinando otras '+fuentes+' fuente(s) con año conocido o estimado, mediante una media ponderada por fiabilidad: pasa de \u2248'+valorIni+' a \u2248'+valorFin+listado+'.';
}
if(info.contaminado)base+=' Aviso: esta persona tiene datos familiares reales que se contradicen entre sí (revisa el Gestor de datos); esta estimación puede no ser fiable.';
return base;
}
function aplicarResultadoAnosEstimados(resultado){
var fecha=new Date().toISOString().slice(0,10);
var cambios=0;
D.forEach(function(p){
if(getYearReal(p)!==null){
if(p.ANOCALC){p.ANOCALC='';p.ANOCALC_MOTIVO='';p.ANOCALC_DISTANCIA='';p.ANOCALC_CONTAMINADO='';cambios++;}
return;
}
if(resultado.vaciados&&resultado.vaciados[p.ID]){
/* v2.8: contaminada y vaciada por el propio motor: sin año estimado, pero señalada. */
var infoV=resultado.vaciados[p.ID];
var motivoV='Calculado automáticamente el '+fecha+': no se ha asignado año estimado a '+fn(p).trim()+' porque los años reales de sus familiares directos se contradicen entre sí (ningún año cumple a la vez las edades mínimas/máximas respecto a su padre, madre, hijos, cónyuges o hermanos), así que cualquier cifra habría sido inventada y habría contagiado a otras personas.'+(infoV.descartado!==undefined?' La estimación descartada era \u2248'+infoV.descartado+'.':'')+' Revisa sus vínculos y los años de su familia en el Gestor de datos y vuelve a recalcular.';
if(p.ANOCALC!==''||p.ANOCALC_MOTIVO!==motivoV||p.ANOCALC_CONTAMINADO!=='1'||p.ANOCALC_DISTANCIA!==''){
p.ANOCALC='';p.ANOCALC_MOTIVO=motivoV;p.ANOCALC_DISTANCIA='';p.ANOCALC_CONTAMINADO='1';cambios++;
}
return;
}
var v=resultado.valorNodo[p.ID];
if(v===undefined){
if(p.ANOCALC||p.ANOCALC_CONTAMINADO||p.ANOCALC_MOTIVO){p.ANOCALC='';p.ANOCALC_MOTIVO='';p.ANOCALC_DISTANCIA='';p.ANOCALC_CONTAMINADO='';cambios++;}
return;
}
/* ANOCALC_CONTAMINADO: se guarda como campo propio (además de mencionarse en el
texto de ANOCALC_MOTIVO) para que el Gestor de datos pueda agrupar y, sobre todo,
NO duplicar avisos sobre una persona cuyo año ya viene marcado por el propio motor
como en conflicto con datos reales de su familia — ver construirCategoriasMantenimiento
y detectarInconsistencias. */
var cont=!!(resultado.origen[p.ID]&&resultado.origen[p.ID].contaminado);
var nuevoValor=String(v),motivo=construirMotivoEstimacion(p.ID,resultado,fecha),nuevaDist=String(resultado.saltos[p.ID]||0),nuevoCont=cont?'1':'';
if(p.ANOCALC!==nuevoValor||p.ANOCALC_MOTIVO!==motivo||p.ANOCALC_CONTAMINADO!==nuevoCont){
p.ANOCALC=nuevoValor;p.ANOCALC_MOTIVO=motivo;p.ANOCALC_DISTANCIA=nuevaDist;p.ANOCALC_CONTAMINADO=nuevoCont;cambios++;
}
});
bIdx(D);
return cambios;
}
function ejecutarFasesAnosEstimados(opciones){
opciones=opciones||{};
var onFase=opciones.onFase||function(){},onDone=opciones.onDone||function(){},onError=opciones.onError||function(){};
if(!D.length){onDone(0);return;}
onFase(6,'Calculando estadísticas de edad reales del árbol...');
setTimeout(function(){
var stats;
try{stats=calcularEstadisticasArbol();}catch(err){onError(err);return;}
onFase(35,'Propagando años por parentesco y depurando datos contradictorios...');
setTimeout(function(){
var resultado;
try{resultado=calcularAnosEstimadosDepurado(stats);}catch(err){onError(err);return;}
onFase(70,'Aplicando los resultados a las fichas...');
setTimeout(function(){
var cambios;
try{cambios=aplicarResultadoAnosEstimados(resultado);}catch(err){onError(err);return;}
onFase(90,'Guardando...');
sAll(D,{marcarANOCALCSucio:false}).then(function(){
onFase(100,'Listo');
onDone(cambios,Object.keys(resultado.vaciados||{}).length);
}).catch(function(err){onError(err);});
},20);
},20);
},20);
}
/* ===== Reserva de IDs sin colisiones entre Cronistas =====
   Antes se le preguntaba al Cronista qué ID quería usar (modalHuecoId,
   ahora sin uso mas abajo). Eso ya no ocurre: la asignación es automática y
   transparente, igual que antes lo era elegir "el primer hueco libre" por
   defecto, pero ahora se reserva de forma segura en un archivo compartido en
   la carpeta Datos de Drive, para que dos
   Cronistas nunca puedan quedarse con el mismo ID aunque creen una
   persona nueva en el mismo momento. */
/* IDS_RESERVADOS_ARCHIVO: pasa a nucleo.js (paso 5c) */
var IDS_RESERVADOS_MAX_REINTENTOS=8;
/* reservarIdNuevo(): calcula el primer hueco libre combinando (a) los IDs
usados en los datos locales y (b) los IDs ya reservados por cualquier
Cronista en el archivo compartido, y lo reserva mediante escritura
condicionada por ETag. Si dos Cronistas compiten por el mismo hueco en el
mismo instante, Drive rechaza (412) la segunda escritura y esta función
reintenta automáticamente con la lista ya actualizada — así nunca pueden
quedarse dos personas con el mismo ID. No se le pregunta nada al Cronista:
la asignación es transparente. */
async function reservarIdNuevo(){
mostrarProgresoDrive('Comprobando tu identidad de Google...','progresoCrearPersonaWrap');
if(!(await exigirIdentidadGoogle())){ocultarProgresoDrive('progresoCrearPersonaWrap');return null;}
if(!driveRootFolderId){ocultarProgresoDrive('progresoCrearPersonaWrap');toast('No hay ninguna carpeta de Drive configurada; no se puede reservar un ID sin riesgo de que choque con otro Cronista',true);return null;}
if(!tokenDriveValido()){
actualizarProgresoDrive('Conectando con Google Drive...','progresoCrearPersonaWrap');
try{await conectarGoogleDrive();}catch(err){ocultarProgresoDrive('progresoCrearPersonaWrap');toast('No se pudo conectar con Google Drive para reservar el ID: '+err.message,true);return null;}
}
var usadosLocal={},maxUsado=0;
D.forEach(function(p){var n=parseInt(p.ID,10);if(!isNaN(n)&&String(n)===String(p.ID).trim()){usadosLocal[n]=true;if(n>maxUsado)maxUsado=n;}});
for(var intento=0;intento<IDS_RESERVADOS_MAX_REINTENTOS;intento++){
actualizarProgresoDrive(intento===0?'Comprobando los IDs ya reservados por otros Cronistas...':'Otro Cronista ha reservado ese hueco justo ahora; buscando el siguiente libre...','progresoCrearPersonaWrap');
var estado;
try{estado=await leerIdsReservadosDrive();}
catch(err){ocultarProgresoDrive('progresoCrearPersonaWrap');if(err.message==='sesion_caducada'){avisarSesionDriveCaducada();return null;}toast('No se pudo comprobar los IDs reservados: '+err.message,true);return null;}
var ocupados={};
Object.keys(usadosLocal).forEach(function(k){ocupados[k]=true;});
var maxTotal=maxUsado;
(estado.reservados||[]).forEach(function(n){ocupados[n]=true;if(n>maxTotal)maxTotal=n;});
/* Tramos de ID reservados a personas (nucleo.js 2026.12.13.3): se prefiere un hueco del tramo de esta cuenta y nunca se
   toma un ID de un tramo ajeno. Si nucleo.js es anterior y no los conoce, todo sigue como antes. */
var tramos=estado.tramos||[],emailYo=String(googleIdentidad&&googleIdentidad.email||'').trim().toLowerCase();
var tieneTramos=tramos.length>0&&typeof idEnTramoAjeno==='function';
var candidato=null;
if(tieneTramos){
var propios=idsTramosDeEmail(emailYo,tramos);
for(var ti=0;ti<propios.length&&candidato===null;ti++){for(var q=propios[ti].desde;q<=propios[ti].hasta;q++){if(!ocupados[q]){candidato=q;break;}}}
}
if(candidato===null){
for(var i=1;i<=maxTotal+1;i++){if(!ocupados[i]&&!(tieneTramos&&idEnTramoAjeno(i,emailYo,tramos))){candidato=i;break;}}
if(candidato===null){candidato=maxTotal+1;while(tieneTramos&&idEnTramoAjeno(candidato,emailYo,tramos)){candidato=idsTramoQueContiene(candidato,tramos).hasta+1;}}
}
var nuevaLista=(estado.reservados||[]).slice();
nuevaLista.push(candidato);
actualizarProgresoDrive('Reservando el ID '+candidato+' en Drive antes de que lo coja nadie más...','progresoCrearPersonaWrap');
var resp;
try{resp=await guardarIdsReservadosDrive(estado.fileId,estado.etag,nuevaLista,estado.tramos);}
catch(err){ocultarProgresoDrive('progresoCrearPersonaWrap');if(err.message==='sesion_caducada'){avisarSesionDriveCaducada();return null;}toast('No se pudo reservar el ID: '+err.message,true);return null;}
if(resp&&resp.status===412)continue; /* otro Cronista reservó justo a la vez: reintentar con datos frescos */
ocultarProgresoDrive('progresoCrearPersonaWrap');
if(!resp||!resp.ok){toast('No se pudo reservar un ID nuevo (Drive respondió '+(resp?resp.status:'sin respuesta')+')',true);return null;}
return String(candidato);
}
ocultarProgresoDrive('progresoCrearPersonaWrap');
toast('No se pudo reservar un ID sin colisiones tras varios intentos; inténtalo de nuevo en unos segundos',true);
return null;
}
/* elegirIdNueva(): punto de entrada usado por crearVinculado() y demás altas
de personas. Antes abría un modal para que el Cronista eligiera el hueco;
ahora reserva automáticamente el primero disponible (ver reservarIdNuevo). Se
mantiene el mismo nombre y la misma forma (Promise<string|null>) para no
tener que tocar el resto de la aplicación. */
function elegirIdNueva(){
return reservarIdNuevo();
}
/* ===== Ficha en PANEL DERECHO dentro de la misma ventana (Gestor de datos, pantalla ancha) =====
   En vez de abrir otra pestaña, el Gestor se queda a la izquierda y la ficha se carga a la derecha,
   en la MISMA aplicación (mismos datos en memoria): lo que se guarda en la ficha queda al instante en
   el Gestor y la lista de problemas se recalcula sola. Al pulsar «Ver ficha» de otro problema, el panel
   cambia de persona. Si la pantalla es estrecha se usa la segunda ventana de siempre. */
/* ===== Paneles independientes en el Gestor (pantalla ancha) =====
   Con la ficha abierta a la derecha, la lista del Gestor (#gesPanel) y la ficha (#vFic) se desplazan cada una
   por su lado y la página no se mueve. Estas funciones unifican «dónde estoy» tanto en ese modo como en el
   normal (donde se desplaza la ventana). */
function gesScroller(){return(__splitGes&&window.innerWidth>=1100)?document.getElementById('gesPanel'):null;}
function gesScrollY(){var sc=gesScroller();return sc?sc.scrollTop:window.scrollY;}
function gesScrollTo(y){var sc=gesScroller();if(sc)sc.scrollTop=y;else window.scrollTo(0,y);}
function gesScrollAEl(el){if(!el)return;var sc=gesScroller();if(sc)sc.scrollTop=Math.max(0,el.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-4);else window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+window.scrollY-60));}
/* La barra «lugares seleccionados» se pega justo debajo de la cabecera pegada del apartado abierto. */
function gesAjustarSticky(){
var p=document.getElementById('gesPanel');if(!p)return;
var h=0,hs=p.querySelectorAll('.ges-cat.abierta>.ges-cat-head');
for(var i=0;i<hs.length;i++)h=Math.max(h,hs[i].offsetHeight);
p.style.setProperty('--ges-head-h',(h||64)+'px');
}
/* --- Borrado masivo de las fichas marcadas (Gestor de datos) --- */
function gesBorrarConstruir(ids){
/* ids: objeto {ID:true}. Devuelve el nuevo array de personas y cuántos vínculos se desvincularon. */
var enlaces=0;
var campos=['PADRE','MADRE','M1','M2','M3','M4','M5','M6','FOTO_BASE'];
var nuevos=[];
D.forEach(function(p){
if(ids[String(p.ID)])return;
var copia=null;
campos.forEach(function(c){
if(p[c]&&ids[String(p[c])]){if(!copia)copia=clonarPersona(p);copia[c]='';enlaces++;}
});
if(p.AMIGOS!=null){
var lista=Array.isArray(p.AMIGOS)?p.AMIGOS.map(String):(typeof p.AMIGOS==='string'&&p.AMIGOS.trim()?p.AMIGOS.split(/[,;|]/).map(function(s){return String(s).trim();}):[]);
var resto=lista.filter(function(a){return !ids[String(a)];});
if(resto.length!==lista.length){if(!copia)copia=clonarPersona(p);copia.AMIGOS=resto;}
}
nuevos.push(copia||p);
});
return{nuevos:nuevos,enlaces:enlaces};
}
function gesBorrarSeleccionadas(){
GES_UI.borrarNo=GES_UI.borrarNo||{};
return D.filter(function(p){return p.BORRAR==='1'&&!GES_UI.borrarNo[String(p.ID)];});
}
async function gesBorrarMarcadas(){
if(!esAdministrador())return;
if(!esAdministrador()){toast('Solo el Archivero puede borrar fichas en bloque',true);return;}
if(!(await exigirIdentidadGoogle()))return;
var marcadas=gesBorrarSeleccionadas();
if(!marcadas.length){toast('No hay ninguna ficha marcada y seleccionada para borrar',true);return;}
var ids={};marcadas.forEach(function(p){ids[String(p.ID)]=true;});
var vistaPrevia=gesBorrarConstruir(ids);
var lista=marcadas.slice(0,15).map(function(p){return '  · '+(fn(p).trim()||'(sin nombre)')+' (ID '+p.ID+')';}).join('\n');
var extra=marcadas.length>15?('\n  … y '+(marcadas.length-15)+' más'):'';
if(!(await confirmarApp('Se van a ELIMINAR DEFINITIVAMENTE '+marcadas.length+' ficha(s):\n\n'+lista+extra+'\n\nSe desvincularán '+vistaPrevia.enlaces+' relación(es) (padre, madre o cónyuge) de otras fichas que apuntaban a ellas. Esta acción no se puede deshacer: si no tienes una copia de seguridad reciente, súbela a Drive antes de continuar.',{titulo:'Borrar fichas marcadas',textoAceptar:'Borrar definitivamente'})))return;
mostrarProgresoAccion('Borrando '+marcadas.length+' ficha(s)...');
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var r=gesBorrarConstruir(ids);
D=r.nuevos;
if(cid&&ids[String(cid)]){cid=null;editSec={};}
GES_UI.borrarNo={};
await gesGuardarYRefrescar(antes,'eliminar',marcadas.length+' ficha(s) eliminada(s)');
}catch(err){
toast('No se pudieron borrar las fichas: '+err.message,true);
try{bIdx(D);rGesLigero();}catch(e2){}
}
finally{ocultarProgresoAccion();}
}
async function gesBorrarQuitarMarca(id){
if(!esAdministrador())return;
var p=PI[id];if(!p)return;
p.BORRAR='';
mostrarProgresoAccion('Quitando la marca...');
try{
await cederPantalla();
await sPersonas([id],{marcarANOCALCSucio:false});
toast('Marca de borrado quitada');
rGesLigero();
}catch(err){p.BORRAR='1';toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
function gesBorrarToggle(inp){
GES_UI.borrarNo=GES_UI.borrarNo||{};
var id=inp.getAttribute('data-id');
if(inp.checked)delete GES_UI.borrarNo[id];else GES_UI.borrarNo[id]=true;
gesBorrarActualizarContador();
}
function gesBorrarActualizarContador(){
var el=document.getElementById('gesBorrarCont');if(!el)return;
var c=gesCatPorId('marcadas_borrar');if(!c)return;
var no=0;c.items.forEach(function(it){if(GES_UI.borrarNo&&GES_UI.borrarNo[String(it.id)])no++;});
el.innerHTML='<b>'+(c.items.length-no)+'</b> de '+c.items.length+' seleccionadas para borrar';
}
function gesBorrarSelTodas(valor){
GES_UI.borrarNo={};
if(!valor)D.forEach(function(p){if(p.BORRAR==='1')GES_UI.borrarNo[String(p.ID)]=true;});
gesRender();
}
function gesBorrarBarraHtml(c){
GES_UI.borrarNo=GES_UI.borrarNo||{};
var no=0;c.items.forEach(function(it){if(GES_UI.borrarNo[String(it.id)])no++;});
return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;margin:6px 0">'+
'<span id="gesBorrarCont"><b>'+(c.items.length-no)+'</b> de '+c.items.length+' seleccionadas para borrar</span>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesBorrarSelTodas(true)">Seleccionar todas</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesBorrarSelTodas(false)">Ninguna</button></div>';
}
function gesRenderBorrar(it){
var p=PI[it.id];
if(!p)return '<div class="inc-row"><div class="inc-msg"><span style="color:var(--muted)">ID '+esc(it.id)+' (la ficha ya no existe)</span></div></div>';
GES_UI.borrarNo=GES_UI.borrarNo||{};
var sel=!GES_UI.borrarNo[String(p.ID)];
var hijos=(HD[p.ID]||[]).length;
var conyuges=gesConyugesValidos(p).length;
var y=pdAnioTexto(p);
var avisos=[];
if(hijos)avisos.push('<span style="color:#C4653A"><i class="fa-solid fa-triangle-exclamation"></i> '+hijos+' hijo(s) perderán este progenitor</span>');
if(conyuges)avisos.push(conyuges+' cónyuge(s) se desvincularán');
if(p.PADRE||p.MADRE)avisos.push('tiene padre/madre registrados');
return '<div class="inc-row"><div class="inc-msg"><label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer">'+
'<input type="checkbox" data-id="'+escAttr(p.ID)+'"'+(sel?' checked':'')+' onclick="gesBorrarToggle(this)" style="margin-top:3px">'+
'<span><b>'+esc(fn(p).trim()||'(sin nombre)')+'</b> <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'+(y?' · '+esc(y):'')+
(avisos.length?'<br><span style="font-size:11px;color:var(--muted)">'+avisos.join(' · ')+'</span>':'')+'</span></label>'+
'<div class="inc-actions"><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(p.ID)+'\')">Ver ficha</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesBorrarQuitarMarca(\''+safeId(p.ID)+'\')"><i class="fa-solid fa-rotate-left"></i> Quitar marca</button></div></div></div>';
}
/* --- Personas sin enlazar con el grupo principal (Gestor de datos, solo Archivero) ---
   «Grupo principal» = la componente conexa más grande por parentesco (padre, madre, hijos, hermanos y cónyuges),
   la misma que usa calcularComponentesConexos() para la visibilidad. El campo AMIGOS no cuenta como enlace:
   las ramas que alguien trajo como «amigo» salen aquí, pero con un aviso. Marcar NO borra nada: pone BORRAR='1'
   (como «Marcar para borrar» de la ficha) y la ficha pasa a «Fichas marcadas para borrar», donde se borra. */
function gesSinEnlazarSel(){GES_UI.sinSel=GES_UI.sinSel||{};return GES_UI.sinSel;}
function gesDetectarSinEnlazar(){
try{invalidarCachePersonasVisibles();}catch(e){}
var comp=calcularComponentesConexos();
if(!comp||comp.principal<0||comp.tamanos.length<2)return{items:[],tamPrincipal:0};
var traidas={};
D.forEach(function(p){
amigosIdsDe(p).forEach(function(a){var n=comp.indice[String(a)];if(n!=null&&n!==comp.principal)traidas[n]=true;});
});
var items=[];
D.forEach(function(p){
var n=comp.indice[String(p.ID)];
if(n==null||n===comp.principal||p.BORRAR==='1')return;
items.push({tipo:'sinenlazar',id:p.ID,comp:n,tam:comp.tamanos[n],amigo:!!traidas[n]});
});
items.sort(function(a,b){
return (a.tam-b.tam)||(a.comp-b.comp)||normTxt(fn(PI[a.id])).localeCompare(normTxt(fn(PI[b.id])),'es');
});
return{items:items,tamPrincipal:comp.tamanos[comp.principal]};
}
function gesSinEnlazarContar(c){
var sel=gesSinEnlazarSel(),n=0;
c.items.forEach(function(it){if(sel[String(it.id)])n++;});
return n;
}
function gesSinEnlazarActualizarContador(){
var el=document.getElementById('gesSinEnlCont');if(!el)return;
var c=gesCatPorId('sin_enlazar_principal');if(!c)return;
el.innerHTML='<b>'+gesSinEnlazarContar(c)+'</b> de '+c.items.length+' seleccionadas';
}
function gesSinEnlazarToggle(inp){
var sel=gesSinEnlazarSel(),id=inp.getAttribute('data-id');
if(inp.checked)sel[id]=true;else delete sel[id];
gesSinEnlazarActualizarContador();
}
function gesSinEnlazarSelTodas(modo){
var c=gesCatPorId('sin_enlazar_principal');if(!c)return;
var sel={};GES_UI.sinSel=sel;
c.items.forEach(function(it){if(modo==='todas'||(modo==='aisladas'&&it.tam===1))sel[String(it.id)]=true;});
var y=gesScrollY();gesRender();gesScrollTo(y);
}
function gesSinEnlazarBarraHtml(c){
var ais=c.items.filter(function(it){return it.tam===1;}).length;
var b='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesSinEnlazarSelTodas(\'';
return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;margin:6px 0">'+
'<span id="gesSinEnlCont"><b>'+gesSinEnlazarContar(c)+'</b> de '+c.items.length+' seleccionadas</span>'+
b+'todas\')">Seleccionar todas</button>'+
b+'aisladas\')">Solo las aisladas ('+ais+')</button>'+
b+'ninguna\')">Ninguna</button></div>';
}
function gesRenderSinEnlazar(it){
var p=PI[it.id];
if(!p)return '<div class="inc-row"><div class="inc-msg"><span style="color:var(--muted)">ID '+esc(it.id)+' (la ficha ya no existe)</span></div></div>';
var sel=!!gesSinEnlazarSel()[String(p.ID)];
var y=pdAnioTexto(p);
var avisos=[];
avisos.push(it.tam===1?'<b>aislada</b>: sin padre, madre, hijos ni cónyuge':'bloque suelto de '+it.tam+' personas');
if(it.amigo)avisos.push('<span style="color:#C4653A"><i class="fa-solid fa-triangle-exclamation"></i> rama enlazada como «amigo» desde otra ficha</span>');
return '<div class="inc-row"><div class="inc-msg"><label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer">'+
'<input type="checkbox" data-id="'+escAttr(p.ID)+'"'+(sel?' checked':'')+' onclick="gesSinEnlazarToggle(this)" style="margin-top:3px">'+
'<span><b>'+esc(fn(p).trim()||'(sin nombre)')+'</b> <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'+(y?' · '+esc(y):'')+
'<br><span style="font-size:11px;color:var(--muted)">'+avisos.join(' · ')+'</span></span></label>'+
'<div class="inc-actions"><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(p.ID)+'\')">Ver ficha</button></div></div></div>';
}
async function gesMarcarSinEnlazar(){
if(!esAdministrador()){toast('Solo el Archivero puede marcar fichas en bloque',true);return;}
if(!(await exigirIdentidadGoogle()))return;
var c=gesCatPorId('sin_enlazar_principal');if(!c)return;
var sel=gesSinEnlazarSel();
var lista=c.items.filter(function(it){var p=PI[it.id];return sel[String(it.id)]&&p&&p.BORRAR!=='1';});
if(!lista.length){toast('No hay ninguna persona seleccionada',true);return;}
var deAmigo=lista.filter(function(it){return it.amigo;}).length;
var nombres=lista.slice(0,15).map(function(it){var p=PI[it.id];return '  · '+(fn(p).trim()||'(sin nombre)')+' (ID '+p.ID+')';}).join('\n');
var extra=lista.length>15?('\n  … y '+(lista.length-15)+' más'):'';
var msg='Se van a MARCAR PARA BORRAR '+lista.length+' ficha(s):\n\n'+nombres+extra+'\n\n'+
(deAmigo?deAmigo+' de ellas pertenecen a ramas enlazadas como «amigo» desde otra ficha.\n\n':'')+
'No se borra nada todavía: quedarán en «Fichas marcadas para borrar», donde podrás desmarcar las que quieras conservar antes de borrar definitivamente.';
if(!(await confirmarApp(msg,{titulo:'Marcar para borrar',textoAceptar:'Marcar'})))return;
mostrarProgresoAccion('Marcando '+lista.length+' ficha(s)...');
var tocadas=[],antes=[];
try{
await cederPantalla();
lista.forEach(function(it){var p=PI[it.id];antes.push(clonarPersona(p));p.BORRAR='1';tocadas.push(p);});
await sPersonas(tocadas.map(function(p){return p.ID;}),{marcarANOCALCSucio:false});
GES_UI.sinSel={};
toast(tocadas.length+' ficha(s) marcada(s) para borrar');
try{await registrarCambiosDesdeSnapshots(antes,tocadas,'editar');}catch(errReg){}
await cederPantalla();
rGesLigero();
}catch(err){
tocadas.forEach(function(p,i){p.BORRAR=(antes[i]&&antes[i].BORRAR)||'';});
toast('No se pudieron marcar las fichas: '+err.message,true);
try{rGesLigero();}catch(e2){}
}
finally{ocultarProgresoAccion();}
}
/* --- Cónyuges con nombres parecidos --- */
var CONY_IGNORADOS={};
function gesConyugesValidos(p){
var out=[];
CAMPOS_CONYUGE.forEach(function(c,i){var id=p[c];if(id&&PI[id])out.push({id:String(id),slot:i+1});});
return out;
}
/* Cadenas ya normalizadas y no vacías: iguales, o con 1 errata (2 si son largas) */
function gesCercano(x,y){
if(x===y)return true;
if(!x||!y)return false;
var m=Math.min(x.length,y.length);
if(m<4)return false;
return gesLev(x,y)<=(m>=8?2:1);
}
function gesNombrePilaCompat(a,b){
if(a===b)return true;
if(!a||!b)return false;
var ta=a.split(' '),tb=b.split(' ');
if(!gesCercano(ta[0],tb[0]))return false;
var ra=ta.slice(1).join(' '),rb=tb.slice(1).join(' ');
return !ra||!rb||ra===rb||gesCercano(ra,rb);
}
/* Devuelve null si no se parecen; si se parecen, {exacto:bool} */
function gesParecidosConyuge(A,B){
var na=normTxt(A.NOMBRE),nb=normTxt(B.NOMBRE),a1=normTxt(A.APELLIDO1),b1=normTxt(B.APELLIDO1),a2=normTxt(A.APELLIDO2),b2=normTxt(B.APELLIDO2);
if(!na||!nb||!a1||!b1)return null;
if(!gesNombrePilaCompat(na,nb))return null;
if(!gesCercano(a1,b1))return null;
if(a2&&b2&&!gesCercano(a2,b2))return null;
return{exacto:(na===nb&&a1===b1&&a2===b2)};
}
function gesDetectarConyugesParecidos(){
var items=[];
D.forEach(function(x){
var cs=gesConyugesValidos(x);
if(cs.length<2)return;
for(var i=0;i<cs.length;i++){
for(var j=i+1;j<cs.length;j++){
if(cs[i].id===cs[j].id)continue;
var A=PI[cs[i].id],B=PI[cs[j].id];
if(CONY_IGNORADOS[x.ID+'|'+A.ID+'|'+B.ID]||CONY_IGNORADOS[x.ID+'|'+B.ID+'|'+A.ID])continue;
var sim=gesParecidosConyuge(A,B);
if(!sim)continue;
var motivos=[],conflictos=[];
motivos.push(sim.exacto?'mismo nombre y apellidos':'nombre y apellidos casi iguales');
var yA=getYearReal(A),yB=getYearReal(B);
if(yA!==null&&yB!==null){
if(Math.abs(yA-yB)<=1)motivos.push('mismo año de nacimiento ('+yA+')');
else if(Math.abs(yA-yB)>3)conflictos.push('años de nacimiento distintos ('+yA+' / '+yB+')');
}
if(A.LUGARNAC&&B.LUGARNAC&&normTxt(A.LUGARNAC)===normTxt(B.LUGARNAC))motivos.push('mismo lugar de nacimiento');
if(A.SEXO&&B.SEXO&&A.SEXO!==B.SEXO)conflictos.push('distinto sexo');
if(A.PADRE&&A.PADRE===B.PADRE)motivos.push('mismo padre');
else if(A.PADRE&&B.PADRE&&PI[A.PADRE]&&PI[B.PADRE]&&normTxt(fn(PI[A.PADRE]))!==normTxt(fn(PI[B.PADRE])))conflictos.push('padres distintos');
if(A.MADRE&&A.MADRE===B.MADRE)motivos.push('misma madre');
var hx=HD[x.ID]||[];
var hijosCon=function(P){return hx.filter(function(h){var q=PI[h];return q&&(q.PADRE===P.ID||q.MADRE===P.ID);}).length;};
var boda=function(slot){var f=x['MF'+slot],l=x['ML'+slot];return (f||l)?[f,l].filter(Boolean).join(', '):'sin datos de boda';};
items.push({tipo:'conyuges',ownerId:x.ID,aId:A.ID,bId:B.ID,exacto:sim.exacto,motivos:motivos,conflictos:conflictos,
nomOwner:fn(x).trim(),nomA:fn(A).trim(),nomB:fn(B).trim(),
resA:fichaResumenDup(A)+' · '+hijosCon(A)+' hijo(s) con '+(fn(x).trim().split(' ')[0]||'esta persona')+' · boda: '+boda(cs[i].slot),
resB:fichaResumenDup(B)+' · '+hijosCon(B)+' hijo(s) con '+(fn(x).trim().split(' ')[0]||'esta persona')+' · boda: '+boda(cs[j].slot)});
}
}
});
items.sort(function(a,b){
var sa=(a.exacto?2:0)-a.conflictos.length,sb=(b.exacto?2:0)-b.conflictos.length;
return sb-sa;
});
return items;
}
function gesRenderConyuges(c,it,idx){
var etq=it.exacto?'Mismo nombre':'Nombre parecido';
var col=it.conflictos.length?'var(--muted)':(it.exacto?'#C4653A':'var(--blue)');
var htmlConf=it.conflictos.length?('<span style="color:#C4653A;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> '+esc(it.conflictos.join(' · '))+'</span><br>'):'';
return '<div class="inc-row"><div class="inc-icon"><i class="fa-solid fa-people-arrows"></i></div>'+
'<div class="inc-msg"><span class="inc-tag" style="color:'+col+'">'+etq+'</span><br>'+
'Cónyuges de <b>'+esc(it.nomOwner)+'</b> (ID '+esc(it.ownerId)+'):<br>'+
'<b>'+esc(it.nomA)+'</b> (ID '+esc(it.aId)+') y <b>'+esc(it.nomB)+'</b> (ID '+esc(it.bId)+')<br>'+
'<span style="color:var(--muted);font-size:11px">'+esc(it.motivos.join(' · '))+'</span><br>'+htmlConf+
'<span style="color:var(--muted);font-size:11px">A: '+esc(it.resA)+'</span><br>'+
'<span style="color:var(--muted);font-size:11px">B: '+esc(it.resB)+'</span>'+
'<div class="inc-actions">'+
(esAdministrador()?'<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesFusionarConyuges(\''+c.id+'\','+idx+',false)"><i class="fa-solid fa-code-merge"></i> Fusionar en A</button>':'')+
(esAdministrador()?'<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesFusionarConyuges(\''+c.id+'\','+idx+',true)"><i class="fa-solid fa-code-merge"></i> Fusionar en B</button>':'')+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" title="Abrir las dos fichas una al lado de la otra para editarlas y unirlas" onclick="abrirDual(\''+safeId(it.aId)+'\',\''+safeId(it.bId)+'\')"><i class="fa-solid fa-table-columns"></i> Fichas A | B</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.aId)+'\')">Ver A</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.bId)+'\')">Ver B</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.ownerId)+'\')">Ver persona</button>'+
(esAdministrador()?'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesConyugesIgnorar(\''+c.id+'\','+idx+')"><i class="fa-solid fa-eye-slash"></i> Son personas distintas</button>':'')+
'</div></div></div>';
}
async function gesConyugesIgnorar(catId,idx){
if(!esAdministrador()){toast('Solo el Archivero puede hacer esto',true);return;}
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='conyuges')return;
CONY_IGNORADOS[it.ownerId+'|'+it.aId+'|'+it.bId]=true;
toast('Marcados como personas distintas (hasta que recargues la app)');
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}
finally{ocultarProgresoAccion();}
}
/* Tras fusionar dos cónyuges, quien tenía a ambos queda con el conservado en dos huecos (M2 y M3,
   por ejemplo): se deja solo el primero, rescatando fecha/lugar de boda del hueco que se elimina
   si el que se conserva no los tenía. */
function gesLimpiarConyugesRepetidos(idConservado){
D.forEach(function(x){
var primero=null;
CAMPOS_CONYUGE.forEach(function(c,i){
if(String(x[c]||'')!==String(idConservado))return;
var n=i+1;
if(primero===null){primero=n;return;}
if(!x['MF'+primero]&&x['MF'+n])x['MF'+primero]=x['MF'+n];
if(!x['ML'+primero]&&x['ML'+n])x['ML'+primero]=x['ML'+n];
x[c]='';x['MF'+n]='';x['ML'+n]='';
});
});
}
async function gesFusionarConyuges(catId,idx,inverso){
if(!esAdministrador()){toast('Solo el Archivero puede hacer esto',true);return;}
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='conyuges')return;
var idMantener=inverso?it.bId:it.aId;
var idEliminar=inverso?it.aId:it.bId;
var pM=PI[idMantener],pE=PI[idEliminar];
if(!pM||!pE){rGesLigero();return;}
if(!(await confirmarApp('Se fusionarán los dos cónyuges en una sola ficha.\nSe conservará: '+fn(pM).trim()+' (ID '+idMantener+')\nSe eliminará: '+fn(pE).trim()+' (ID '+idEliminar+')\nLos datos vacíos de la ficha conservada se rellenarán con los de la eliminada, y sus hijos y demás relaciones pasarán a la conservada. Quien tenía a los dos como cónyuge quedará con uno solo. Esta acción no se puede deshacer.')))return;
mostrarProgresoAccion('Fusionando los dos cónyuges...');
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
if(!(await fusionarPersonas(idMantener,idEliminar,true))){rGesLigero();return;}
gesLimpiarConyugesRepetidos(idMantener);
if(cid===idEliminar)cid=idMantener;
await gesGuardarYRefrescar(antes,'fusionar','Cónyuges fusionados correctamente');
}catch(err){
toast('No se pudo guardar la fusión: '+err.message,true);
try{bIdx(D);rGesLigero();}catch(e2){}
}
finally{ocultarProgresoAccion();}
}
/* ===== FUSIONES EN FALSO (Gestor de datos) =====
   Detecta fichas que parecen DOS (o más) personas fundidas en una al unir árboles: sus familiares
   (padres, y cada cónyuge con sus hijos) no caben en la vida de una sola persona. Solo usa años REALES
   (NACA / DEFA), nunca los estimados por ANOCALC (que se calculan a partir de los propios familiares).
   Cada familiar con año implica una «ventana» en la que la persona pudo nacer (un hijo, entre 15 y 75
   años antes si ella es hombre y entre 14 y 50 si es mujer; un padre o una madre, entre 15–75 / 14–50
   años antes de ella y antes de su muerte; un cónyuge, ±28 años). Si las ventanas de todos los
   familiares no se cruzan, se busca el reparto en DOS lados coherentes; ese reparto es la propuesta de
   separación (lo que pasaría a una ficha nueva). Grados: SEGURO (hueco ≥ 8 años y al menos dos
   familiares con año a cada lado), ALTA y POSIBLE (señales sueltas: 3 o más cónyuges, hijos con
   menos de 9 meses de diferencia, boda anterior a los 12 años o posterior a la muerte...). */
var FF_IGNORADOS={};
var FF_CFG={H_MIN:15,H_MAX:75,M_MIN:14,M_MAX:50,CONY:28,CONY_MAYOR:50,HUECO_SEGURO:8,MAX_G:12,N_SEGURO:100,N_ALTA:55,N_POSIBLE:25};
var FF_CACHE=null;
function ffNum(v){var n=parseInt(v,10);return isNaN(n)?null:n;}
function ffAnioBoda(v){var m=/(\d{4})/.exec(String(v||''));return m?parseInt(m[1],10):null;}
function ffRangoHijos(p){
if(p&&p.SEXO==='Mujer')return[FF_CFG.M_MIN,FF_CFG.M_MAX];
if(p&&p.SEXO==='Hombre')return[FF_CFG.H_MIN,FF_CFG.H_MAX];
return[FF_CFG.M_MIN,FF_CFG.H_MAX];
}
function ffGrupos(x){
var grupos=[],porClave={},rg=ffRangoHijos(x);
function g(k,tipo,otro){if(!porClave[k]){porClave[k]={k:k,tipo:tipo,otroId:otro||'',ev:[],hijos:[],conyuge:'',muerteMin:null,fechados:0,anios:[]};grupos.push(porClave[k]);}return porClave[k];}
var pf=x.PADRE&&PI[x.PADRE],pm=x.MADRE&&PI[x.MADRE];
if(pf||pm){
var gp=g('P','padres');
if(pf){var b=getYearReal(pf),d=ffNum(pf.DEFA);
if(b!==null){gp.ev.push({lo:b+FF_CFG.H_MIN,hi:b+FF_CFG.H_MAX});gp.fechados++;gp.anios.push(b);}
if(d!==null)gp.ev.push({lo:-Infinity,hi:d+1});}
if(pm){var b2=getYearReal(pm),d2=ffNum(pm.DEFA);
if(b2!==null){gp.ev.push({lo:b2+FF_CFG.M_MIN,hi:b2+FF_CFG.M_MAX});gp.fechados++;gp.anios.push(b2);}
if(d2!==null)gp.ev.push({lo:-Infinity,hi:d2});}
}
gesConyugesValidos(x).forEach(function(c){
var s=PI[c.id],gc=g('C:'+c.id,'pareja',c.id);gc.conyuge=c.id;
var b=getYearReal(s);
/* El marido puede llevar muchos años a la mujer (reyes y viudos): margen mayor en ese sentido. */
var cMay=x.SEXO==='Hombre'?FF_CFG.CONY_MAYOR:FF_CFG.CONY,cMen=x.SEXO==='Mujer'?FF_CFG.CONY_MAYOR:FF_CFG.CONY;
if(b!==null){gc.ev.push({lo:b-cMay,hi:b+cMen});gc.fechados++;gc.anios.push(b);}
var bo=ffAnioBoda(x['MF'+c.slot]);
if(bo!==null)gc.boda=bo;
});
(HD[x.ID]||[]).forEach(function(hid){
var h=PI[hid];if(!h)return;
var otro=(h.PADRE===x.ID)?(h.MADRE||''):(h.PADRE||'');
if(otro===x.ID)otro='';
var gh=g(otro?('C:'+otro):'C:',otro?'pareja':'hijos',otro);
gh.hijos.push(hid);
var b=getYearReal(h);
if(b!==null){gh.ev.push({lo:b-rg[1],hi:b-rg[0]});gh.fechados++;gh.anios.push(b);
var mm=(x.SEXO==='Hombre')?b-1:b;
if(gh.muerteMin===null||mm>gh.muerteMin)gh.muerteMin=mm;}
});
return grupos;
}
function ffPropio(x){
var ev=[],n=getYearReal(x),d=ffNum(x.DEFA);
if(n!==null)ev.push({lo:n,hi:n});
if(d!==null)ev.push({lo:d-110,hi:d});
return{ev:ev,nac:n,def:d};
}
function ffCoherente(gs,propio){
var lo=-Infinity,hi=Infinity,mm=null;
if(propio)propio.ev.forEach(function(e){if(e.lo>lo)lo=e.lo;if(e.hi<hi)hi=e.hi;});
gs.forEach(function(gr){gr.ev.forEach(function(e){if(e.lo>lo)lo=e.lo;if(e.hi<hi)hi=e.hi;});if(gr.muerteMin!==null&&(mm===null||gr.muerteMin>mm))mm=gr.muerteMin;});
if(lo>hi+1)return null;
if(propio&&propio.def!==null&&mm!==null&&mm>propio.def+1)return null;
return{lo:lo,hi:hi};
}
/* Reparto en dos lados coherentes: A conserva los datos propios; B es lo que pasaría a la ficha nueva */
function ffRepartir(gs,propio){
var cs=gs.filter(function(gr){return gr.ev.length||gr.muerteMin!==null;});
var n=cs.length;
if(n<2||n>FF_CFG.MAX_G)return null;
var mejor=null,sinPropio=!propio.ev.length;
for(var m=1;m<(1<<n);m++){
var A=[],B=[];
for(var i=0;i<n;i++){if(m&(1<<i))B.push(cs[i]);else A.push(cs[i]);}
if(sinPropio&&B.some(function(gr){return gr.k==='P';}))continue; /* sin datos propios, los padres se quedan en la ficha original */
var vA=ffCoherente(A,propio),vB=ffCoherente(B,null);
if(!vA||!vB)continue;
var hueco=Math.max(vB.lo-vA.hi,vA.lo-vB.hi);
var pun=B.length*1000-(isFinite(hueco)?hueco:0);
if(!mejor||pun<mejor.pun)mejor={pun:pun,A:A,B:B,vA:vA,vB:vB,hueco:hueco};
}
return mejor;
}
function ffSenales(x,gs){
var s=[],pts=0;
var nCony=gesConyugesValidos(x).length;
if(nCony>=5){s.push(nCony+' cónyuges registrados');pts+=55;}
else if(nCony===4){s.push('4 cónyuges registrados');pts+=45;}
else if(nCony===3){s.push('3 cónyuges registrados');pts+=30;}
var par=gs.filter(function(gr){return gr.tipo==='pareja'&&gr.hijos.length;}),solap=0;
function anosHijos(gr){return gr.hijos.map(function(id){return getYearReal(PI[id]);}).filter(function(v){return v!==null;});}
for(var i=0;i<par.length;i++)for(var j=i+1;j<par.length;j++){
var hA=anosHijos(par[i]),hB=anosHijos(par[j]);
if(!hA.length||!hB.length)continue;
if(Math.min(Math.max.apply(null,hA),Math.max.apply(null,hB))-Math.max(Math.min.apply(null,hA),Math.min.apply(null,hB))>=3)solap++;
}
if(solap){s.push('hijos de parejas distintas nacidos en los mismos años');pts+=(x.SEXO==='Mujer'?20:10);}
if(x.SEXO==='Mujer'){
var hs=(HD[x.ID]||[]).map(function(id){return PI[id];}).filter(function(h){return h&&getYearReal(h)!==null&&ffNum(h.NACM)!==null;});
var cerca=false;
for(var a=0;a<hs.length&&!cerca;a++)for(var b=a+1;b<hs.length;b++){
var dm=Math.abs((getYearReal(hs[a])*12+ffNum(hs[a].NACM))-(getYearReal(hs[b])*12+ffNum(hs[b].NACM)));
if(dm>0&&dm<8){cerca=true;break;}
}
if(cerca){s.push('hijos suyos nacidos con menos de 9 meses de diferencia');pts+=40;}
}
var par2={};
if(x.PADRE)par2[x.PADRE]='su padre';
if(x.MADRE)par2[x.MADRE]='su madre';
(HD[x.ID]||[]).forEach(function(h){par2[h]='su hijo/a';});
[x.PADRE,x.MADRE].forEach(function(pp){if(pp)(HD[pp]||[]).forEach(function(h){if(h!==x.ID&&!par2[h])par2[h]='su hermano/a';});});
var raros=gesConyugesValidos(x).filter(function(c){return par2[c.id];});
if(raros.length){s.push('un cónyuge es a la vez '+par2[raros[0].id]);pts+=35;}
if(x.PADRE===x.ID||x.MADRE===x.ID||CAMPOS_CONYUGE.some(function(c){return x[c]===x.ID;})){s.push('aparece como su propio padre, madre o cónyuge');pts+=50;}
var nac=getYearReal(x),def=ffNum(x.DEFA),malBoda=null;
gs.forEach(function(gr){if(gr.boda!==undefined){
if(def!==null&&gr.boda>def+1)malBoda='boda en '+gr.boda+' posterior a su muerte ('+def+')';
else if(nac!==null&&gr.boda<nac+12)malBoda='boda en '+gr.boda+' con menos de 12 años de edad (nació en '+nac+')';}});
if(malBoda){s.push(malBoda);pts+=25;}
if(nac!==null&&def!==null){var v=def-nac;
if(v>110){s.push('vivió '+v+' años ('+nac+'–'+def+')');pts+=35;}
else if(v>100){s.push('vivió '+v+' años ('+nac+'–'+def+')');pts+=20;}}
if(x.ANOCALC_CONTAMINADO){s.push('el motor de años estimados la marcó como «contaminada» (sus familiares directos tienen años que se contradicen)');pts+=20;}
return{s:s,pts:pts};
}
function ffDetectar(){
var res=[];
D.forEach(function(x){
var gs=ffGrupos(x);
if(gs.length<2)return;
var propio=ffPropio(x),motivos=[],pts=0,reparto=null;
if(!ffCoherente(gs,propio)){
reparto=ffRepartir(gs,propio);
if(reparto){
var fA=reparto.A.reduce(function(n,gr){return n+gr.fechados;},0)+(propio.nac!==null?1:0);
var fB=reparto.B.reduce(function(n,gr){return n+gr.fechados;},0);
reparto.fechA=fA;reparto.fechB=fB;
var hq=reparto.hueco,doble=(fA>=2&&fB>=2);
if(hq>=FF_CFG.HUECO_SEGURO)pts+=doble?100:65;
else if(hq>=3)pts+=doble?60:40;
else pts+=20;
motivos.push('las edades de sus familiares no caben en la vida de una sola persona');
}else{pts+=20;motivos.push('edades incoherentes entre sus familiares que no se resuelven separando en dos (¿errata?)');}
}
var sg=ffSenales(x,gs);
pts+=sg.pts;sg.s.forEach(function(t){motivos.push(t);});
if(pts<FF_CFG.N_POSIBLE)return;
res.push({id:x.ID,pts:pts,nivel:pts>=FF_CFG.N_SEGURO?'seguro':(pts>=FF_CFG.N_ALTA?'alta':'posible'),motivos:motivos,reparto:reparto,grupos:gs});
});
res.sort(function(a,b){return b.pts-a.pts;});
return res;
}
/* Firma barata de los datos que usa el detector: si no cambia, se reutiliza el cálculo anterior */
function ffFirmaDatos(){
var h=D.length|0;
function m(v){var n=parseInt(v,10);return isNaN(n)?(v?String(v).length:0):n;}
D.forEach(function(p){
h=(Math.imul(h,31)+m(p.ID)+7*m(p.PADRE)+13*m(p.MADRE)+17*m(p.M1)+19*m(p.M2)+23*m(p.M3)+29*m(p.M4)+31*m(p.M5)+37*m(p.M6)+41*m(p.NACA)+43*m(p.DEFA)+(p.SEXO==='Mujer'?1:0))|0;
});
return String(h);
}
function ffVentanaTxt(v){
if(!v)return '';
var lo=isFinite(v.lo)?v.lo:null,hi=isFinite(v.hi)?v.hi:null;
if(lo!==null&&hi!==null)return 'entre '+lo+' y '+hi;
if(hi!==null)return 'antes de '+hi;
if(lo!==null)return 'después de '+lo;
return 'sin límites';
}
function ffRangoTxt(anios){
if(!anios.length)return '';
var a=Math.min.apply(null,anios),b=Math.max.apply(null,anios);
return a===b?String(a):(a+'–'+b);
}
function ffNomAnio(p){var y=getYearReal(p);return fn(p).trim()+(y!==null?' (n. '+y+')':'');}
function ffDescribirGrupo(x,gr){
var r={k:gr.k,tipo:gr.tipo,hijos:gr.hijos.slice(),conyuge:gr.conyuge,sinFechas:!(gr.ev.length||gr.muerteMin!==null),rel:[],verId:''};
var hijosTxt=function(){
var ys=gr.hijos.map(function(id){return getYearReal(PI[id]);}).filter(function(v){return v!==null;});
var nom=gr.hijos.slice(0,3).map(function(id){var h=PI[id];return h?(h.NOMBRE||'?').split(' ')[0]:'';}).join(', ');
return gr.hijos.length+' hijo'+(gr.hijos.length===1?'':'s')+(ys.length?' ('+ffRangoTxt(ys)+')':'')+(nom?': '+nom+(gr.hijos.length>3?'…':''):'');
};
if(gr.k==='P'){
var pf=PI[x.PADRE],pm=PI[x.MADRE];
r.txt='Sus padres: '+(pf?ffNomAnio(pf):'¿?')+' y '+(pm?ffNomAnio(pm):'¿?');
r.rel=[x.PADRE,x.MADRE].filter(function(i){return i&&PI[i];});r.verId=r.rel[0]||'';
}else if(gr.tipo==='pareja'){
var o=PI[gr.otroId];
if(gr.conyuge)r.txt='Cónyuge: '+(o?ffNomAnio(o):'¿?')+(gr.hijos.length?' · '+hijosTxt():' · sin hijos registrados');
else r.txt='Hijos con '+(o?ffNomAnio(o):'¿?')+' (no figura como cónyuge) · '+hijosTxt();
r.rel=[gr.otroId].concat(gr.hijos);r.verId=gr.otroId||gr.hijos[0]||'';
}else{
r.txt='Hijos sin el otro progenitor registrado · '+hijosTxt();
r.rel=gr.hijos.slice();r.verId=gr.hijos[0]||'';
}
return r;
}
/* Año de nacimiento con el que se reparte la ficha entre «antes de 1800» y «1800 o después».
   Orden: año real (NACA); si no hay, el punto medio de la ventana que encaja con lo que se queda en la
   ficha original (según sus familiares); si tampoco, el año estimado (ANOCALC); si no hay ninguno, null. */
var FF_AÑO_CORTE=1800;
function ffAnioClasif(x,d){
var r=getYearReal(x);if(r!==null)return r;
var v=d&&d.reparto?d.reparto.vA:null;
if(v){var lo=isFinite(v.lo)?v.lo:null,hi=isFinite(v.hi)?v.hi:null;
if(lo!==null&&hi!==null)return Math.round((lo+hi)/2);
if(lo!==null)return lo;if(hi!==null)return hi;}
return getYear(x);
}
function gesFfItems(){
var firma=ffFirmaDatos();
if(!FF_CACHE||FF_CACHE.firma!==firma)FF_CACHE={firma:firma,res:ffDetectar()};
var items=[];
FF_CACHE.res.forEach(function(d){
var x=PI[d.id];if(!x)return;
var clave=d.id+'|'+d.grupos.map(function(gr){return gr.k;}).join(',');
if(FF_IGNORADOS[clave])return;
var enB={};if(d.reparto)d.reparto.B.forEach(function(gr){enB[gr.k]=1;});
var grupos=d.grupos.map(function(gr){var r=ffDescribirGrupo(x,gr);r.lado=enB[gr.k]?'B':'A';return r;});
var rel=[d.id];grupos.forEach(function(gr){gr.rel.forEach(function(i){rel.push(i);});});
var anios=getYearReal(x),def=ffNum(x.DEFA);
items.push({tipo:'ffalso',id:d.id,clave:clave,anioC:ffAnioClasif(x,d),nivel:d.nivel,pts:d.pts,motivos:d.motivos,nom:fn(x).trim()||'(sin nombre)',
vida:(anios!==null?anios:'?')+'–'+(def!==null?def:''),rev:x.REVISADA==='1',foto:(x.TIENEFOTO==='Sí'||!!x.FOTO),
hayReparto:!!d.reparto,hueco:d.reparto?d.reparto.hueco:null,
ventA:d.reparto?ffVentanaTxt(d.reparto.vA):'',ventB:d.reparto?ffVentanaTxt(d.reparto.vB):'',
grupos:grupos,rel:rel});
});
return items;
}
var FF_CAT_IDS={pre:'fusiones_falso_pre1800',post:'fusiones_falso_1800'};
function gesFfCategoria(periodo){
var todos=gesFfItems().filter(function(it){
var antes=(it.anioC!==null&&it.anioC<FF_AÑO_CORTE);
return periodo==='pre'?antes:!antes; /* sin ningún año posible: van con las de 1800 en adelante */
});
if(!esAdministrador())todos=todos.filter(function(it){return it.rel.every(function(i){return puedeVerPersona(i);});});
if(!todos.length)return null;
var cuentas={seguro:0,alta:0,posible:0,rev:0,foto:0};
todos.forEach(function(it){cuentas[it.nivel]++;if(it.rev)cuentas.rev++;if(it.foto)cuentas.foto++;});
var f=GES_UI.ffFiltro=GES_UI.ffFiltro||{nivel:'todos',sinRev:false,conFoto:false};
var items=todos.filter(function(it){
if(f.nivel!=='todos'&&it.nivel!==f.nivel)return false;
if(f.sinRev&&it.rev)return false;
if(f.conFoto&&!it.foto)return false;
return true;
});
return{id:FF_CAT_IDS[periodo],fuente:'ffalso',grupo:'duplicados',
titulo:(periodo==='pre'?'Fusiones en falso · nacidos antes de 1800':'Fusiones en falso · nacidos en 1800 o después'),icono:'fa-code-pull-request',severidad:'revision',
descripcion:todos.length+' ficha(s) de personas nacidas '+(periodo==='pre'?'antes de 1800':'en 1800 o después (incluye las que no tienen ningún año posible)')+' que parecen dos personas fundidas en una al unir árboles ('+cuentas.seguro+' seguras, '+cuentas.alta+' altas, '+cuentas.posible+' posibles). Se detectan por cónyuges múltiples, edades incoherentes entre padres, hijos y cónyuges, hijos con menos de 9 meses de diferencia, bodas fuera de su vida y otras señales. Solo se usan años reales, nunca estimados. La solución es separar: se crea una ficha nueva y se le pasan los familiares que no corresponden. Seguro = los familiares se reparten limpiamente en dos grupos de edades incompatibles (con al menos dos años reales en cada grupo); Alta = hay un reparto claro pero con menos datos; Posible = solo hay señales sueltas.',
items:items,accionMasiva:null,ffCuentas:cuentas};
}
function gesFfBarraHtml(c){
var f=GES_UI.ffFiltro||{nivel:'todos',sinRev:false,conFoto:false},q=c.ffCuentas||{seguro:0,alta:0,posible:0,rev:0,foto:0};
function chip(v,txt,n){return '<button class="ef-btn'+(f.nivel===v?'':' ghost')+'" style="padding:4px 10px;font-size:11px" onclick="gesFfFiltro(\'nivel\',\''+v+'\')">'+txt+' ('+n+')</button>';}
return '<div class="ges-nav" style="margin:4px 0 8px">'+chip('todos','Todos',q.seguro+q.alta+q.posible)+chip('seguro','Seguro',q.seguro)+chip('alta','Alta',q.alta)+chip('posible','Posible',q.posible)+
'<label title="Oculta las fichas que ya están marcadas como revisadas"><input type="checkbox"'+(f.sinRev?' checked':'')+' onchange="gesFfFiltro(\'sinRev\',this.checked)"> Ocultar ya revisadas ('+q.rev+')</label>'+
'<label title="Muestra solo las fichas que tienen foto"><input type="checkbox"'+(f.conFoto?' checked':'')+' onchange="gesFfFiltro(\'conFoto\',this.checked)"> Solo con foto ('+q.foto+')</label></div>';
}
function gesFfFiltro(k,v){
GES_UI.ffFiltro=GES_UI.ffFiltro||{nivel:'todos',sinRev:false,conFoto:false};
GES_UI.ffFiltro[k]=v;
GES_UI.desde=GES_UI.desde||{};GES_UI.desde[FF_CAT_IDS.pre]=0;GES_UI.desde[FF_CAT_IDS.post]=0;
rGesLigero();
}
function gesFfSelDe(it){
GES_UI.ffSel=GES_UI.ffSel||{};
var s=GES_UI.ffSel[it.id];
if(!s){s={};it.grupos.forEach(function(gr){s[gr.k]=(gr.lado==='B');});GES_UI.ffSel[it.id]=s;}
return s;
}
function gesFfMarcar(id,k,v){
GES_UI.ffSel=GES_UI.ffSel||{};
var s=GES_UI.ffSel[id]=GES_UI.ffSel[id]||{};
s[k]=!!v;
}
function gesFfMarcarPropio(id,v){GES_UI.ffPropio=GES_UI.ffPropio||{};GES_UI.ffPropio[id]=!!v;}
function gesRenderFfalso(c,it,idx){
var p=PI[it.id];
if(!p)return '<div class="inc-row"><div class="inc-msg"><span style="color:var(--muted)">ID '+esc(it.id)+' (la ficha ya no existe)</span></div></div>';
var col={seguro:'#C0392B',alta:'#C4653A',posible:'var(--blue)'}[it.nivel]||'var(--muted)';
var etq={seguro:'SEGURO',alta:'ALTA',posible:'POSIBLE'}[it.nivel]||'';
var sel=gesFfSelDe(it),admin=esAdministrador();
var h='<div class="inc-row"><div class="inc-icon"><i class="fa-solid fa-code-pull-request"></i></div><div class="inc-msg">';
h+='<span class="inc-tag" style="color:'+col+'">'+etq+' · '+it.pts+' pts</span> ';
if(it.rev)h+='<span class="inc-tag" style="color:#1e8449" title="Esta ficha ya está marcada como revisada"><i class="fa-solid fa-circle-check"></i> Revisada</span> ';
if(it.foto)h+='<span class="inc-tag" style="color:var(--blue)" title="Esta ficha tiene foto"><i class="fa-solid fa-camera"></i> Con foto</span> ';
h+='<br><b>'+esc(it.nom)+'</b> <span style="color:var(--muted)">(ID '+esc(it.id)+') · '+esc(it.vida)+'</span><br>';
h+='<span style="color:#C4653A;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> '+esc(it.motivos.join(' · '))+'</span><br>';
if(it.hayReparto){
h+='<span style="color:var(--muted);font-size:11px">Propuesta: lo que se queda en la ficha encaja con un nacimiento '+esc(it.ventA)+'; lo que pasaría a la ficha nueva, con un nacimiento '+esc(it.ventB)+(isFinite(it.hueco)&&it.hueco>0?' (hueco de '+it.hueco+' años entre ambos)':'')+'.</span><br>';
}
if(it.rev)h+='<span style="color:#1e8449;font-size:11px"><i class="fa-solid fa-circle-check"></i> Ya fue revisada: comprueba bien antes de separarla. Al separar se quitará la marca de revisada de las dos fichas.</span><br>';
if(it.foto)h+='<span style="color:var(--blue);font-size:11px"><i class="fa-solid fa-camera"></i> Tiene foto: se queda en la ficha original. Si es de la otra persona, tendrás que pasarla a mano después.</span><br>';
h+='<div style="margin-top:6px;font-size:12px">';
it.grupos.forEach(function(gr){
h+='<label style="display:flex;gap:8px;align-items:flex-start;margin:3px 0;cursor:'+(admin?'pointer':'default')+'">'+
'<input type="checkbox" style="margin-top:3px"'+(sel[gr.k]?' checked':'')+(admin?'':' disabled')+' onchange="gesFfMarcar(\''+safeId(it.id)+'\',\''+safeId(gr.k)+'\',this.checked)">'+
'<span>'+esc(gr.txt)+(gr.sinFechas?' <span style="color:var(--muted);font-size:11px">(sin años reales: no se puede comprobar, decide tú)</span>':'')+
(gr.verId?' <a style="cursor:pointer;color:var(--accent);font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(gr.verId)+'\')">Ver</a>':'')+'</span></label>';
});
h+='</div>';
h+='<div style="color:var(--muted);font-size:11px;margin-top:4px">Marcado = pasa a la ficha nueva. Sin marcar = se queda en la ficha original.</div>';
if(admin)h+='<label style="display:flex;gap:8px;align-items:center;margin-top:4px;font-size:11px;color:var(--muted);cursor:pointer"><input type="checkbox"'+((GES_UI.ffPropio&&GES_UI.ffPropio[it.id])?' checked':'')+' onchange="gesFfMarcarPropio(\''+safeId(it.id)+'\',this.checked)"> Los datos propios (nacimiento, defunción y lugares) también pasan a la ficha nueva</label>';
h+='<div class="inc-actions">';
if(admin)h+='<button class="ef-btn" style="padding:4px 10px;font-size:11px" title="Crea una ficha nueva con el mismo nombre y le pasa los familiares marcados" onclick="gesFfSeparar(\''+c.id+'\','+idx+')"><i class="fa-solid fa-scissors"></i> Separar en dos fichas</button>';
h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.id)+'\')">Ver ficha</button>';
if(admin)h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesFfIgnorar(\''+c.id+'\','+idx+')"><i class="fa-solid fa-eye-slash"></i> No es una fusión en falso</button>';
h+='</div></div></div>';
return h;
}
async function gesCargarIgnoradosFf(){
try{var v=await leerValorCFG('ffIgnorados');if(v&&typeof v==='object')FF_IGNORADOS=v;}catch(e){}
}
async function gesFfIgnorar(catId,idx){
if(!esAdministrador()){toast('Solo el Archivero puede hacer esto',true);return;}
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='ffalso')return;
FF_IGNORADOS[it.clave]=1;
try{await guardarValorCFG('ffIgnorados',FF_IGNORADOS);}catch(e){}
toast('Marcada como correcta: no se volverá a avisar mientras no cambien sus familiares');
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}
finally{ocultarProgresoAccion();}
}
/* Pasa a una ficha nueva los familiares marcados (y, si se pide, los datos propios) */
async function gesFfSeparar(catId,idx){
if(!esAdministrador()){toast('Solo el Archivero puede hacer esto',true);return;}
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='ffalso')return;
var x=PI[it.id];if(!x){rGesLigero();return;}
var sel=gesFfSelDe(it);
var mover=it.grupos.filter(function(gr){return sel[gr.k];});
var quedan=it.grupos.filter(function(gr){return !sel[gr.k];});
var propioNuevo=!!(GES_UI.ffPropio&&GES_UI.ffPropio[it.id]);
if(!mover.length&&!propioNuevo){toast('Marca los familiares que pasan a la ficha nueva',true);return;}
function lista(gs){return gs.length?gs.map(function(gr){return '  · '+gr.txt;}).join('\n'):'  · (nada)';}
var msg='Se creará una ficha nueva de '+it.nom+' y se separarán sus familiares.\n\nSe quedan en la ficha original (ID '+it.id+'):\n'+lista(quedan)+'\n\nPasan a la ficha nueva:\n'+lista(mover)+
(propioNuevo?'\n\nLos datos propios (nacimiento, defunción y lugares) también pasan a la ficha nueva.':'')+
(it.foto?'\n\nLa foto se queda en la ficha original.':'')+
'\n\nLa marca de revisada se quitará de las dos fichas. Si te equivocas, puedes volver a unirlas con «Unir con un duplicado».';
if(!(await confirmarApp(msg)))return;
if(!(await exigirIdentidadGoogle()))return;
var newId=await elegirIdNueva();
if(!newId)return;
mostrarProgresoAccion('Separando la ficha...');
try{
await cederPantalla();
GES_FIRMAS=null;
var antes=mapaPersonas(D);
var hoy=new Date().toISOString().slice(0,10);
var N={ID:newId,APROX:'',MotivoAprox:'',NoVISIBLE:x.NoVISIBLE||'',APELLIDO1:x.APELLIDO1||'',APELLIDO2:x.APELLIDO2||'',NOMBRE:x.NOMBRE||'',PADRE:'',MADRE:'',LUGARNAC:'',LUGARDEF:'',OBSERVACIONES:'',SEXO:x.SEXO||'',FechaEdicion:hoy,NACD:null,NACM:null,NACA:null,DEFD:null,DEFM:null,DEFA:null,M1:'',MF1:'',ML1:'',M2:'',MF2:'',ML2:'',M3:'',MF3:'',ML3:'',M4:'',MF4:'',ML4:'',M5:'',MF5:'',ML5:'',M6:'',MF6:'',ML6:'',FALLECIDO:'',FOTO:'',FOTO_FECHA:'',ANOCALC:'',ANOCALC_MOTIVO:'',ANOCALC_DISTANCIA:'',ETIQUETAS:x.ETIQUETAS||'',LUGARCALC:'',LUGARCALC_CONFIANZA:'',LUGARCALC_MOTIVO:'',REVISADA:''};
var movidos=0;
mover.forEach(function(gr){
if(gr.k==='P'){
N.PADRE=x.PADRE||'';N.MADRE=x.MADRE||'';x.PADRE='';x.MADRE='';movidos++;return;
}
gr.hijos.forEach(function(hid){
var h=PI[hid];if(!h)return;
if(h.PADRE===x.ID){h.PADRE=N.ID;movidos++;}
if(h.MADRE===x.ID){h.MADRE=N.ID;movidos++;}
});
if(gr.conyuge){
var o=PI[gr.conyuge],libre=0;
CAMPOS_CONYUGE.forEach(function(cc,i){
if(String(x[cc]||'')!==String(gr.conyuge))return;
var n=i+1;
for(var k=1;k<=6&&!libre;k++){if(!N['M'+k])libre=k;}
if(!libre)return;
N['M'+libre]=gr.conyuge;N['MF'+libre]=x['MF'+n]||'';N['ML'+libre]=x['ML'+n]||'';
x[cc]='';x['MF'+n]='';x['ML'+n]='';
libre=0;movidos++;
});
if(o)CAMPOS_CONYUGE.forEach(function(cc){if(String(o[cc]||'')===String(x.ID))o[cc]=N.ID;});
}
});
if(propioNuevo){
['APROX','MotivoAprox','LUGARNAC','LUGARDEF','FALLECIDO'].forEach(function(f){N[f]=x[f]||'';x[f]='';});
['NACD','NACM','NACA','DEFD','DEFM','DEFA'].forEach(function(f){N[f]=(x[f]===undefined?null:x[f]);x[f]=null;});
}
x.REVISADA='';N.REVISADA='';
x.FechaEdicion=hoy;
x.OBSERVACIONES=(x.OBSERVACIONES?x.OBSERVACIONES+'\n':'')+'[Fusión en falso: el '+hoy+' se separó parte de sus familiares en la ficha ID '+N.ID+']';
N.OBSERVACIONES='[Fusión en falso: ficha creada el '+hoy+' al separarla de la ficha ID '+x.ID+'. Completa sus datos.]';
D.push(N);
if(!movidos&&!propioNuevo){
var orig=antes[x.ID];if(orig)Object.keys(orig).forEach(function(k){x[k]=orig[k];});
D.pop();bIdx(D);rGesLigero();toast('No se movió ningún vínculo; revisa la selección',true);return;
}
FF_CACHE=null;
if(GES_UI.ffSel)delete GES_UI.ffSel[it.id];
if(GES_UI.ffPropio)delete GES_UI.ffPropio[it.id];
await gesGuardarYRefrescar(antes,'vincular','Ficha separada: se creó la ficha ID '+N.ID+' de '+it.nom);
}catch(err){
toast('No se pudo separar la ficha: '+err.message,true);
try{bIdx(D);rGesLigero();}catch(e2){}
}
finally{ocultarProgresoAccion();}
}
/* ===== COMPROBADOR DE CONSISTENCIA =====
Todas las comprobaciones se presentan como "posible inconsistencia", nunca como error.
Las comprobaciones con corrección segura y reversible ofrecen "Solucionar" (ahora desde el
Gestor de datos); el resto solo permite "Ver ficha" para revisar el caso a mano. */
var EDAD_MIN_PROGENITOR=14;
var EDAD_MIN_CONYUGE=14;
var DIF_EDAD_CONYUGES_EXTREMA=45;
var ANIOS_MAX_PADRE_HIJO=120;
var EDAD_MAX_PADRE=80;
var EDAD_MAX_MADRE=55;
var EDAD_VIVO_EXTREMA=110;
var DIAS_MIN_ENTRE_HERMANOS=200;
function getDeathYear(p){if(!p||isAl(p))return null;if(p.DEFA===undefined||p.DEFA===null||p.DEFA==='')return null;var n=parseInt(p.DEFA,10);return isNaN(n)?null:n;}
function fechaCompletaNac(p){if(!p||!p.NACD||!p.NACM||!p.NACA)return null;var d=parseInt(p.NACD,10),m=parseInt(p.NACM,10),a=parseInt(p.NACA,10);if(!d||!m||!a)return null;var f=new Date(a,m-1,d);return isNaN(f.getTime())?null:f;}
/* Bucles de dos o más generaciones (el de una sola ya se avisa como «su propio progenitor»). Recorrido sin recursión. */
function gesDetectarCiclos(){
var estado={},ciclos=[];
function padres(id){var p=PI[id];return[p.PADRE,p.MADRE].filter(function(x){return x&&x!==id&&PI[x];});}
D.forEach(function(p){
if(estado[p.ID])return;
estado[p.ID]=1;
var pila=[{id:p.ID,sig:padres(p.ID)}];
while(pila.length){
var cima=pila[pila.length-1],n=cima.sig.pop();
if(n===undefined){estado[cima.id]=2;pila.pop();continue;}
if(estado[n]===1){var ids=pila.map(function(x){return x.id;});ciclos.push(ids.slice(ids.indexOf(n)));}
else if(!estado[n]){estado[n]=1;pila.push({id:n,sig:padres(n)});}
}
});
return ciclos;
}
function detectarInconsistencias(obtenerAnio){
/* obtenerAnio: función (persona)->año|null usada SOLO para las comprobaciones de edad.
Por defecto es getYear (NACA->ANOCALC local; APROX no se usa), igual que siempre. El Gestor
de datos la sustituye por getYearDesdeSnapshot para que las comprobaciones de edad usen el
año calculado (ANOCALC) tal y como quedó guardado en el JSON de Seguridad la última vez que
se pulsó "Recalcular", nunca un valor calculado u obtenido en este mismo momento. */
obtenerAnio=obtenerAnio||getYear;
var problemas=[];
D.forEach(function(p){
CAMPOS_CONYUGE.forEach(function(campo){
var otroId=p[campo];
if(otroId&&PI[otroId]){
var otro=PI[otroId];
if(!CAMPOS_CONYUGE.some(function(c){return otro[c]===p.ID;})){
problemas.push({
icono:'fa-heart-crack',
etiqueta:'Cónyuge sin vínculo recíproco',
mensaje:esc(fn(p))+' tiene a '+esc(fn(otro))+' como cónyuge, pero '+esc(fn(otro))+' no tiene el vínculo de vuelta.',
aplicar:function(){return aplicarFixConyugeReciproco(p.ID,campo);},
verId:p.ID
});
}
}
});
if(p.PADRE&&PI[p.PADRE]){
var padre=PI[p.PADRE];
if(padre.SEXO&&padre.SEXO!=='Hombre'){
problemas.push({
icono:'fa-venus-mars',
etiqueta:'Posible problema de género',
mensaje:esc(fn(padre))+' figura como padre de '+esc(fn(p))+', pero su sexo registrado es "'+esc(padre.SEXO)+'". Antes de cambiar el sexo comprueba que padre y madre no estén intercambiados.',
soloManual:true,
aplicar:function(){return aplicarFixGenero(p.PADRE,'Hombre');},
verId:p.PADRE
});
}
}
if(p.MADRE&&PI[p.MADRE]){
var madre=PI[p.MADRE];
if(madre.SEXO&&madre.SEXO!=='Mujer'){
problemas.push({
icono:'fa-venus-mars',
etiqueta:'Posible problema de género',
mensaje:esc(fn(madre))+' figura como madre de '+esc(fn(p))+', pero su sexo registrado es "'+esc(madre.SEXO)+'". Antes de cambiar el sexo comprueba que padre y madre no estén intercambiados.',
soloManual:true,
aplicar:function(){return aplicarFixGenero(p.MADRE,'Mujer');},
verId:p.MADRE
});
}
}
if(p.PADRE&&p.PADRE===p.ID){
problemas.push({icono:'fa-user-slash',etiqueta:'Posible inconsistencia: persona como su propio progenitor',mensaje:esc(fn(p))+' figura como padre de sí misma.',verId:p.ID});
}
if(p.MADRE&&p.MADRE===p.ID){
problemas.push({icono:'fa-user-slash',etiqueta:'Posible inconsistencia: persona como su propio progenitor',mensaje:esc(fn(p))+' figura como madre de sí misma.',verId:p.ID});
}
if(p.PADRE&&p.MADRE&&p.PADRE===p.MADRE){
problemas.push({icono:'fa-people-pulling',etiqueta:'Posible inconsistencia: mismo padre y madre',mensaje:esc(fn(p))+' tiene a '+esc(PI[p.PADRE]?fn(PI[p.PADRE]):p.PADRE)+' registrado a la vez como padre y como madre.',verId:p.ID});
}
CAMPOS_CONYUGE.forEach(function(campo){if(p[campo]&&p[campo]===p.ID){problemas.push({icono:'fa-ring',etiqueta:'Posible inconsistencia: cónyuge de sí mismo/a',mensaje:esc(fn(p))+' figura como su propio/a cónyuge ('+campo+').',verId:p.ID});}});
var yHijo=obtenerAnio(p);
var yDefPropia=getDeathYear(p);
/* NUEVA comprobación (v2.2), real vs real, no depende de ningún año estimado: una
persona con NACA y DEFA ambos confirmados que falleció siendo demasiado joven para
haber tenido descendencia biológica, pero que figura como padre/madre de alguien o
con cónyuge registrado, suele ser la CAUSA RAÍZ real detrás de varias inconsistencias
"en cadena" que el motor de años estimados propaga después a sus hijos (ver
gesLimitesDuros/contaminado). Se avisa aquí UNA vez, señalando a la persona concreta
con el conflicto real, en vez de dejar que el síntoma se reparta en una alarma
distinta por cada hijo o cónyuge afectado. */
var yPropiaReal=getYearReal(p);
if(yPropiaReal!==null&&yDefPropia!==null&&yDefPropia<yPropiaReal){
problemas.push({icono:'fa-calendar-xmark',etiqueta:'Posible inconsistencia: defunción anterior al nacimiento',mensaje:esc(fn(p))+' nace en '+yPropiaReal+' y figura fallecido/a en '+yDefPropia+'.',verId:p.ID,calculado:false});
}
[['NAC','nacimiento'],['DEF','defunción']].forEach(function(f){
var d=parseInt(p[f[0]+'D'],10),m=parseInt(p[f[0]+'M'],10),a=parseInt(p[f[0]+'A'],10);
if(!d&&!m)return;
var bis=!a||(a%4===0&&(a<1583||a%100!==0||a%400===0));
var tope=[31,bis?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
if((m&&!tope)||(d&&(d<1||d>(tope||31))))problemas.push({icono:'fa-calendar-xmark',etiqueta:'Posible inconsistencia: fecha imposible',mensaje:esc(fn(p))+' tiene una fecha de '+f[1]+' que no existe: '+(d||'?')+'/'+(m||'?')+'/'+(a||'?')+'.',verId:p.ID,calculado:false});
});
if(yPropiaReal!==null&&yDefPropia!==null){
var edadAlMorir=yDefPropia-yPropiaReal;
if(edadAlMorir>=0&&edadAlMorir<EDAD_MIN_PROGENITOR){
var hijosProp=(HD[p.ID]||[]).length,tieneConyuge=CAMPOS_CONYUGE.some(function(c){return !!p[c];}),detalleFam=[];
if(hijosProp>0)detalleFam.push(hijosProp+' hijo(s) registrado(s)');
if(tieneConyuge)detalleFam.push('cónyuge registrado');
if(detalleFam.length)problemas.push({
icono:'fa-child-reaching',
etiqueta:'Posible inconsistencia: fallecido en la infancia con descendencia o cónyuge registrados',
mensaje:esc(fn(p))+' nace en '+yPropiaReal+' y fallece en '+yDefPropia+' (con solo '+edadAlMorir+' año(s)), pero tiene '+detalleFam.join(' y ')+'. Es probable causa raíz de otras inconsistencias de edad que salen más abajo en su descendencia: revisa si el año de nacimiento, el de defunción, o el vínculo familiar son correctos.',
verId:p.ID,
calculado:false /* siempre real vs real: NACA + DEFA confirmados, nunca ANOCALC */
});
}
}
if(yHijo!==null){
[['PADRE','padre'],['MADRE','madre']].forEach(function(par){
var campo=par[0],rel=par[1];
var prog=p[campo]&&PI[p[campo]];
if(prog){
/* Si el año de cualquiera de los dos viene de una estimación que el propio motor
ya marcó 'contaminado' (conflicto real con otro familiar: ver gesLimitesDuros),
no se generan aquí más síntomas sobre esa cifra concreta — el motor ya no se
fía de ella, así que compararla no aporta una alarma nueva y fiable, solo
ruido. La comprobación de más arriba (fallecido en la infancia) cubre el caso
típico que produce esta contaminación; el resto queda visible en el motivo de
ANOCALC de la propia ficha para quien quiera investigarlo. */
var contaminadoAqui=!!(p.ANOCALC_CONTAMINADO||prog.ANOCALC_CONTAMINADO);
var yProg=obtenerAnio(prog);
if(yProg!==null&&!contaminadoAqui){
var diff=yHijo-yProg;
if(diff<EDAD_MIN_PROGENITOR){
var msg;
var notaEst=notaAnioNoConfirmado(p,prog);
if(diff<0) msg=esc(fn(prog))+' ('+yProg+') nace después que '+esc(fn(p))+' ('+yHijo+'), pero figura como su '+rel+'.'+notaEst;
else msg=esc(fn(prog))+' ('+yProg+') tendría solo '+diff+' año(s) al nacer '+esc(fn(p))+' ('+yHijo+') y figura como su '+rel+'.'+notaEst;
var prob={
icono:'fa-calendar-xmark',
etiqueta:'Posible edad incoherente entre padres e hijos',
mensaje:msg,
verId:p.ID,
calculado:algunoAnioNoConfirmado(p,prog)
};
/* La corrección automática (desvincular) es destructiva: solo se ofrece cuando
AMBOS años son datos confirmados (NACA). Si cualquiera de los dos viene de un
año aproximado o estimado automáticamente, el caso queda para revisión manual,
para no romper un vínculo familiar real por culpa de una estimación. */
if(!notaEst)prob.aplicar=function(){return aplicarFixEdadDesvincular(p.ID,campo);};
problemas.push(prob);
} else if(diff>(rel==='madre'?EDAD_MAX_MADRE:EDAD_MAX_PADRE)&&!algunoAnioNoConfirmado(p,prog)){
problemas.push({
icono:'fa-calendar-xmark',
etiqueta:'Posible inconsistencia: diferencia de edad extraordinaria',
mensaje:esc(fn(p))+' ('+yHijo+') nace '+diff+' años después que su '+rel+' '+esc(fn(prog))+' ('+yProg+'), más de '+(rel==='madre'?EDAD_MAX_MADRE:EDAD_MAX_PADRE)+' años de diferencia.'+notaAnioNoConfirmado(p,prog),
verId:p.ID,
calculado:algunoAnioNoConfirmado(p,prog)
});
}
}
var yDefProg=getDeathYear(prog);
/* Margen de gracia (v2.2): igual que el propio motor de años estimados tolera un
embarazo ya en curso al morir el padre (ANOCALC_LIMITES.graciaPostuma, nunca para
la madre — ver comentario junto a esa constante), este aviso aplica el mismo
margen antes de considerarlo inconsistencia, para no marcar como problema un caso
que el propio motor ya considera biográficamente normal. */
var graciaProg=(rel==='padre')?ANOCALC_LIMITES.graciaPostuma:0;
if(yDefProg!==null&&yHijo>yDefProg+graciaProg&&!contaminadoAqui){
problemas.push({
icono:'fa-calendar-xmark',
etiqueta:'Posible inconsistencia: hijo nacido tras la defunción del progenitor',
mensaje:esc(fn(p))+' nace en '+yHijo+', después de la defunción de su '+rel+' '+esc(fn(prog))+' en '+yDefProg+'.'+notaAnioNoConfirmado(p),
verId:p.ID,
calculado:esAnioNoConfirmado(p)
});
}
}
});
}
var matrimonios=[];
[['M1','MF1'],['M2','MF2'],['M3','MF3'],['M4','MF4'],['M5','MF5'],['M6','MF6']].forEach(function(par){
var conyugeId=p[par[0]],anioMat=extraerAnioTexto(p[par[1]]);
if(anioMat!==null)matrimonios.push({campo:par[0],conyugeId:conyugeId,anio:anioMat});
});
matrimonios.forEach(function(m){
var conyuge=m.conyugeId?PI[m.conyugeId]:null;
if(yDefPropia!==null&&m.anio>yDefPropia){
problemas.push({icono:'fa-ring',etiqueta:'Posible inconsistencia: matrimonio posterior a la defunción',mensaje:'El matrimonio de '+esc(fn(p))+' en '+m.anio+' es posterior a su propia defunción ('+yDefPropia+').',verId:p.ID,calculado:false/*m.anio viene de MF1/MF2 (texto real) y yDefPropia de DEFA: getDeathYear() nunca usa ANOCALC, así que este aviso es siempre real vs real*/});
}
if(conyuge){
var yDefConyuge=getDeathYear(conyuge);
if(yDefConyuge!==null&&m.anio>yDefConyuge){
problemas.push({icono:'fa-ring',etiqueta:'Posible inconsistencia: matrimonio posterior a la defunción',mensaje:'El matrimonio de '+esc(fn(p))+' con '+esc(fn(conyuge))+' en '+m.anio+' es posterior a la defunción de '+esc(fn(conyuge))+' ('+yDefConyuge+').',verId:p.ID,calculado:false});
}
var yConyuge=obtenerAnio(conyuge);
if(yHijo!==null&&yConyuge!==null&&Math.abs(yConyuge-yHijo)>=DIF_EDAD_CONYUGES_EXTREMA){
problemas.push({icono:'fa-people-arrows',etiqueta:'Posible inconsistencia: diferencia de edad extraordinaria entre cónyuges',mensaje:esc(fn(p))+' ('+yHijo+') y '+esc(fn(conyuge))+' ('+yConyuge+') tienen '+Math.abs(yConyuge-yHijo)+' años de diferencia como cónyuges.'+notaAnioNoConfirmado(p,conyuge),verId:p.ID,calculado:algunoAnioNoConfirmado(p,conyuge)});
}
}
if(yHijo!==null&&(m.anio-yHijo)<EDAD_MIN_CONYUGE){
problemas.push({icono:'fa-ring',etiqueta:'Posible inconsistencia: matrimonio a edad muy temprana',mensaje:esc(fn(p))+' se habría casado en '+m.anio+' con apenas '+(m.anio-yHijo)+' año(s) (nacido/a en '+yHijo+').'+notaAnioNoConfirmado(p),verId:p.ID,calculado:esAnioNoConfirmado(p)});
}
});
for(var mi=1;mi<matrimonios.length;mi++){
if(matrimonios[mi].anio<matrimonios[mi-1].anio){
problemas.push({icono:'fa-ring',etiqueta:'Posible inconsistencia: matrimonio posterior anterior al previo',mensaje:esc(fn(p))+' tiene el matrimonio '+matrimonios[mi].campo+' fechado en '+matrimonios[mi].anio+', antes que el matrimonio '+matrimonios[mi-1].campo+' ('+matrimonios[mi-1].anio+').',verId:p.ID,calculado:false/*MF1..MF6 son texto real, nunca ANOCALC*/});
}
}
if(isAl(p)&&yHijo!==null&&!p.ANOCALC_CONTAMINADO){
var edadActual=new Date().getFullYear()-yHijo;
if(edadActual>EDAD_VIVO_EXTREMA){
problemas.push({icono:'fa-hourglass-half',etiqueta:'Posible inconsistencia: persona viva con edad extraordinaria',mensaje:esc(fn(p))+' figura como viva y tendría '+edadActual+' años (nacido/a en '+yHijo+').'+notaAnioNoConfirmado(p),verId:p.ID,calculado:esAnioNoConfirmado(p)});
}
}
});
gesDetectarCiclos().forEach(function(ciclo){
problemas.push({icono:'fa-rotate',etiqueta:'Posible inconsistencia: persona antepasada de sí misma',mensaje:'Hay un bucle de filiación (cada uno figura como hijo/a del siguiente): '+ciclo.concat(ciclo[0]).map(function(id){return esc(fn(PI[id]))+' ('+esc(id)+')';}).join(' → ')+'.',verId:ciclo[0],calculado:false});
});
var yaComparados={};
D.forEach(function(p){
if(!p.PADRE||!p.MADRE)return;
var fechaP=fechaCompletaNac(p);
if(!fechaP)return;
gHerm(p.ID).forEach(function(h){
if(!h.PADRE||!h.MADRE||h.MADRE!==p.MADRE)return;
var parKey=[p.ID,h.ID].sort().join('|');
if(yaComparados[parKey])return;
yaComparados[parKey]=true;
var fechaH=fechaCompletaNac(h);
if(!fechaH)return;
var diasMs=Math.abs(fechaP.getTime()-fechaH.getTime());
var dias=Math.round(diasMs/86400000);
if(dias>2&&dias<DIAS_MIN_ENTRE_HERMANOS){/* 1 o 2 días: gemelos a caballo de la medianoche */
problemas.push({icono:'fa-baby',etiqueta:'Posible inconsistencia: hermanos con nacimientos demasiado próximos',mensaje:esc(fn(p))+' y '+esc(fn(h))+', hijos de la misma madre, nacen con solo '+dias+' dia(s) de diferencia (menos de '+DIAS_MIN_ENTRE_HERMANOS+'), salvo que sean mellizos o gemelos nacidos el mismo dia.',verId:p.ID,calculado:false/*fechaCompletaNac() exige NACD+NACM+NACA los tres presentes: nunca cae a ANOCALC, así que este aviso es siempre sobre datos INGRESADOS reales*/});
}
});
});
return problemas;
}
/* Las funciones "aplicar*" solo mutan los datos en memoria, sin guardar ni refrescar la interfaz,
para poder encadenar varias correcciones y guardar una sola vez (acciones masivas del Gestor). */
function aplicarFixConyugeReciproco(id,campo){
var p=PI[id];if(!p)return false;
var otroId=p[campo],otro=PI[otroId];
if(!otro)return false;
var slotLibre=null;
CAMPOS_CONYUGE.some(function(c){if(!otro[c]){slotLibre=c;return true;}return false;});
if(slotLibre)otro[slotLibre]=id;
else{toast(fn(otro)+' ya tiene el número máximo de cónyuges registrados; revisalo manualmente',true);return false;}
return true;
}
function aplicarFixGenero(id,sexoCorrecto){
var p=PI[id];if(!p)return false;
p.SEXO=sexoCorrecto;
return true;
}
function aplicarFixEdadDesvincular(id,campo){
var p=PI[id];if(!p)return false;
p[campo]='';
return true;
}
/* Igual que coincideBusqueda(), pero para cuando "texto" ya viene
   normalizado de antes (p.ej. p._buscable / p._buscableRapida, calculados
   una vez en bIdx()): se ahorra repetir normTxt() -- con su normalize('NFD')
   -- sobre el mismo texto en cada tecla pulsada. */
/* ===== INTEGRIDAD REFERENCIAL =====
   Ninguna comprobación de arriba (detectarInconsistencias, detectarDuplicados) puede ver
   estos dos casos: por diseño, cada una solo mira PADRE/MADRE/M1/M2 cuando PI[esa_id] SÍ
   existe, así que un vínculo roto pasa desapercibido para todo lo demás. Son justo el tipo
   de avería que puede dejar una sincronización de Drive cruzada (dos guardados casi a la
   vez) o una fusión/eliminación incompleta:
   - Dos fichas con el mismo ID (una puede estar pisando los datos de la otra).
   - Un vínculo familiar que apunta a un ID que ya no existe en la base. */
function detectarIntegridadReferencial(){
var problemas=[];
var porId={};
D.forEach(function(p){var id=String(p.ID);if(!porId[id])porId[id]=[];porId[id].push(p);});
Object.keys(porId).forEach(function(id){
var lista=porId[id];
if(lista.length<2)return;
problemas.push({
tipo:'id_duplicado',verId:id,
mensaje:'El ID <b>'+esc(id)+'</b> aparece en '+lista.length+' registros distintos: '+lista.map(function(p){return '<b>'+esc(fn(p)||'(sin nombre)')+'</b>';}).join(', ')+'. Es la señal más clara de una sincronización cruzada con Drive (dos guardados casi a la vez): uno de los dos registros puede estar pisando los datos del otro. «Ver ficha» solo puede abrir uno de los dos; localiza al otro por nombre en el buscador.'
});
});
var camposRef=[['PADRE','padre'],['MADRE','madre'],['M1','cónyuge (matrimonio 1)'],['M2','cónyuge (matrimonio 2)'],['M3','cónyuge (matrimonio 3)'],['M4','cónyuge (matrimonio 4)'],['M5','cónyuge (matrimonio 5)'],['M6','cónyuge (matrimonio 6)']];
D.forEach(function(p){
camposRef.forEach(function(par){
var campo=par[0],etiqueta=par[1],ref=p[campo];
if(ref&&!PI[ref]){
problemas.push({
tipo:'ref_rota',verId:p.ID,
mensaje:esc(fn(p))+' tiene registrado un/a <b>'+etiqueta+'</b> con ID <b>'+esc(ref)+'</b>, pero esa persona no existe en la base (probablemente una ficha borrada o una sincronización incompleta).',
aplicar:function(){p[campo]='';return true;}
});
}
});
});
return problemas;
}
/* ===== DISCREPANCIAS EN NOMBRE Y APELLIDOS =====
   Dos tipos de aviso, igual que en detectarInconsistencias: los de formato (texto con
   basura evidente: -, _, ., espacios sobrantes, o un valor de relleno tipo "s/d") llevan
   `aplicar` porque la corrección es segura y reversible; los de coherencia de filiación
   (apellido distinto al del padre/madre, nombre y apellido idénticos...) NO llevan
   `aplicar` porque pueden ser perfectamente reales (adopciones, apellido legal distinto,
   aldeas con apellidos repetidos...) y solo se ofrecen para revisión manual. */
function etiquetaCampoApellido(campo){
return campo==='NOMBRE'?'Nombre':(campo==='APELLIDO1'?'Primer apellido':'Segundo apellido');
}
function limpiarFormatoApellido(v){
return String(v||'').replace(/[-_.]/g,' ').replace(/\s+/g,' ').trim();
}
/* ===== NUEVO: nombre/apellido escrito enteramente en mayúsculas o enteramente en
   minúsculas ("JUAN GARCIA" o "juan garcia" en vez de "Juan García"). Se detecta por
   separado de limpiarFormatoApellido (que solo quita guiones/puntos/espacios sobrantes)
   porque aquí el problema es la capitalización, no caracteres sueltos. La corrección
   propuesta NUNCA añade tildes que no estuvieran ya en el texto original: solo cambia
   mayúscula/minúscula letra a letra, respetando las partículas de apellidos compuestos
   ("de", "del", "la", "los", "y"...), que siempre van en minúscula (también cuando son
   la primera palabra del campo APELLIDO1/APELLIDO2, ya que nunca son la primera palabra
   del nombre completo de la persona). */
var APE_PARTICULAS={'de':1,'del':1,'la':1,'las':1,'los':1,'y':1,'san':1,'santa':1,'do':1,'dos':1,'da':1,'das':1,'van':1,'von':1,'der':1,'di':1,'le':1,'el':1,'al':1,'bin':1,'ibn':1};
function capitalizarNombreApellido(v){
return String(v||'').toLowerCase().split(/(\s+|-)/).map(function(tok,i){
if(!tok||/^\s+$/.test(tok)||tok==='-')return tok;
if(APE_PARTICULAS[tok])return tok;
return tok.replace(/(^|['’])([a-zà-öø-ÿ])/g,function(m,antes,letra){return antes+letra.toUpperCase();});
}).join('');
}
function esTodoMayusOMinus(s){
s=String(s||'');
var letras=s.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g,'');
if(letras.length<2)return false;
if(s.toUpperCase()===s.toLowerCase())return false; /* sin letras con caja distinta */
return s===s.toUpperCase()||s===s.toLowerCase();
}
/* ¿Dos apellidos son MUY distintos? Se comparan sin tildes, mayúsculas, puntuación ni espacios. Se descartan
las erratas y variantes: si uno contiene al otro (García / García López, Torre / De la Torre) o si la
distancia de edición es pequeña (Fernadez / Fernández, Gonzalez / Gonzales, Garcia / Gracia). Solo cuenta como
«muy distinto» con al menos APE_PROG_DIST_MIN ediciones Y APE_PROG_RATIO de la longitud del apellido más largo. */
function apeMuyDistinto(propio,deProg){
var a=normTxt(propio).replace(/ /g,''),b=normTxt(deProg).replace(/ /g,'');
if(!a||!b||a===b)return false;
var menor=a.length<=b.length?a:b,mayor=a.length<=b.length?b:a;
if(menor.length>=3&&mayor.indexOf(menor)>=0)return false;
var d=gesLev(a,b);
return d>=GES_CFG.APE_PROG_DIST_MIN&&d/Math.max(a.length,b.length)>=GES_CFG.APE_PROG_RATIO;
}
/* Contexto cultural para no avisar en falso: en Portugal y Brasil los apellidos se forman al revés (primero el de la madre
y al final el del padre) y en los países anglosajones se usa un solo apellido. Se mira el lugar de nacimiento y de defunción
de la persona y el lugar de nacimiento del progenitor con el que se compara (cualquier nivel del lugar, normalizado). */
var APE_PAISES_LUSOS={'portugal':1,'brasil':1,'brazil':1};
var APE_PAISES_ANGLO={'estados unidos':1,'united states':1,'usa':1,'reino unido':1,'united kingdom':1,'gran bretana':1,'inglaterra':1,'england':1,'escocia':1,'scotland':1,'gales':1,'wales':1,'irlanda':1,'ireland':1,'canada':1,'australia':1,'nueva zelanda':1,'new zealand':1};
function apeLugarEnPaises(lugar,set){
return String(lugar||'').split(',').some(function(x){return set[normTxt(x)]===1;});
}
/* Solo España: el orden «padre + madre» de los apellidos es el español. Se exige que algún lugar de la persona (nacimiento o defunción)
o del progenitor mencione España (o una comunidad/ciudad autónoma) y que ninguno mencione otro país (Portugal, Brasil, anglosajones,
Francia, Italia, Latinoamérica, Marruecos...). Sin ningún lugar reconocible no se propone nada (GES_CFG.APE_VACIO_EXIGE_ESPANA=false lo relaja). */
var APE_PAISES_ESPANA={'espana':1,'spain':1,'espanya':1,'espainia':1,'andalucia':1,'aragon':1,'asturias':1,'principado de asturias':1,'islas baleares':1,'baleares':1,'illes balears':1,'canarias':1,'islas canarias':1,'cantabria':1,'castilla y leon':1,'castilla-la mancha':1,'castilla la mancha':1,'cataluna':1,'catalunya':1,'comunidad valenciana':1,'comunitat valenciana':1,'extremadura':1,'galicia':1,'la rioja':1,'comunidad de madrid':1,'region de murcia':1,'navarra':1,'comunidad foral de navarra':1,'pais vasco':1,'euskadi':1,'ceuta':1,'melilla':1};
var APE_PAISES_OTROS={'francia':1,'france':1,'italia':1,'italy':1,'alemania':1,'germany':1,'andorra':1,'belgica':1,'paises bajos':1,'holanda':1,'suiza':1,'austria':1,'polonia':1,'rusia':1,'ucrania':1,'rumania':1,'grecia':1,'turquia':1,'marruecos':1,'argelia':1,'tunez':1,'egipto':1,'cuba':1,'mexico':1,'argentina':1,'chile':1,'peru':1,'colombia':1,'venezuela':1,'uruguay':1,'paraguay':1,'bolivia':1,'ecuador':1,'puerto rico':1,'republica dominicana':1,'filipinas':1,'guatemala':1,'honduras':1,'el salvador':1,'nicaragua':1,'costa rica':1,'panama':1,'guinea ecuatorial':1,'china':1,'japon':1,'india':1,'israel':1,'suecia':1,'noruega':1,'dinamarca':1,'finlandia':1};
function apeContextoEspana(p,prog){
var lugares=[p.LUGARNAC,p.LUGARDEF,prog&&prog.LUGARNAC];
var es=lugares.some(function(l){return apeLugarEnPaises(l,APE_PAISES_ESPANA);});
var fuera=lugares.some(function(l){return apeLugarEnPaises(l,APE_PAISES_OTROS)||apeLugarEnPaises(l,APE_PAISES_LUSOS)||apeLugarEnPaises(l,APE_PAISES_ANGLO);});
return es&&!fuera;
}
function apeContextoPais(p,prog,set){
return apeLugarEnPaises(p.LUGARNAC,set)||apeLugarEnPaises(p.LUGARDEF,set)||(!!prog&&apeLugarEnPaises(prog.LUGARNAC,set));
}
/* ===== Nombres y apellidos en OTRO IDIOMA o ALFABETO (sobre todo árabe) =====
   Dos situaciones distintas:
   · Escritura NO latina (árabe, hebreo, cirílico, griego, chino/japonés/coreano): las comparaciones con el padre
     o la madre no tienen sentido (otro alfabeto) y la persona queda fuera de buscadores e informes. Se avisa en su
     propia categoría y se propone la transcripción al alfabeto latino (diccionario de nombres árabes habituales y
     tablas cirílico/griego), guardando el original en Observaciones para no perderlo. Si no se puede transcribir
     con seguridad, solo se ofrece «Es correcto» o editar la ficha a mano.
   · Apellidos árabes ya en letras latinas (Ben Ali, El Fassi, Abd el Kader, Al-Idrissi): la partícula (Ben, El, Al,
     Abd, Ibn, Abu...) forma parte del apellido, así que NO se limpian sus guiones y, en la categoría del apellido
     compuesto sin segundo apellido, se presentan como «probablemente correcto». */
var APE_ESCRITURAS=[
{n:'árabe',re:/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/},
{n:'hebreo',re:/[\u0590-\u05FF\uFB1D-\uFB4F]/},
{n:'cirílico',re:/[\u0400-\u052F]/},
{n:'griego',re:/[\u0370-\u03FF\u1F00-\u1FFF]/},
{n:'chino/japonés/coreano',re:/[\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/}
];
function apeEscritura(v){
v=String(v||'');
for(var i=0;i<APE_ESCRITURAS.length;i++)if(APE_ESCRITURAS[i].re.test(v))return APE_ESCRITURAS[i].n;
return '';
}
var APE_PART_ARABES={'ben':1,'ibn':1,'bin':1,'bint':1,'abu':1,'abd':1,'abdel':1,'abdul':1,'abdal':1,'abdu':1,'el':1,'al':1,'ait':1,'ould':1,'ouled':1,'oulad':1,'bou':1,'bu':1,'sidi':1,'moulay':1,'mulay':1};
function apeEsArabeLatino(v){
var t=normTxt(v).split(' ').filter(Boolean);
return t.length>=2&&APE_PART_ARABES[t[0]]===1&&!apeEscritura(v);
}
/* Transcripción: árabe por diccionario (las vocales no se escriben, no se puede transcribir letra a letra) */
function apeNormAr(s){
return String(s||'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim();
}
var APE_AR_DIC=(function(){
var raw={'محمد':'Mohamed','أحمد':'Ahmed','علي':'Ali','حسن':'Hassan','حسين':'Hussein','عمر':'Omar','يوسف':'Yusuf','إبراهيم':'Ibrahim','خالد':'Jalid','كريم':'Karim','سعيد':'Said','مصطفى':'Mustafa','طارق':'Tarek','ياسين':'Yasin','رشيد':'Rachid','عثمان':'Othman','بلال':'Bilal','إسماعيل':'Ismail','موسى':'Musa','عيسى':'Issa','يحيى':'Yahya','نور':'Nur','سليمان':'Sulaiman','عبد الله':'Abdallah','عبدالله':'Abdallah','عبد الرحمن':'Abderrahman','عبدالرحمن':'Abderrahman','عبد القادر':'Abdelkader','عبدالقادر':'Abdelkader','عبد العزيز':'Abdelaziz','عبدالعزيز':'Abdelaziz','عبد السلام':'Abdeslam','عبدالسلام':'Abdeslam','فاطمة':'Fátima','عائشة':'Aisha','خديجة':'Jadiya','مريم':'Mariam','زينب':'Zainab','ليلى':'Layla','سعاد':'Souad','أمينة':'Amina','نادية':'Nadia','سميرة':'Samira','هناء':'Hanae','حفصة':'Hafsa','رقية':'Ruqaya','سلمى':'Salma','أمل':'Amal','بن':'Ben','ابن':'Ibn','بنت':'Bint','أبو':'Abu','العلوي':'El Alaoui','الإدريسي':'El Idrissi','الفاسي':'El Fassi','المغربي':'El Maghrebi','الحسني':'El Hassani','الأندلسي':'El Andalusi','التونسي':'El Tounsi','المصري':'El Masri','الحسيني':'El Husseini','القاسمي':'El Qasimi','الأحمد':'El Ahmed','الشريف':'El Sherif','الحاج':'El Hach','بنعلي':'Ben Ali','بنعمر':'Ben Omar'};
var m={};Object.keys(raw).forEach(function(k){m[apeNormAr(k)]=raw[k];});
return m;
})();
var APE_CIR_TAB={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya','і':'i','ї':'yi','є':'ye','ґ':'g'};
var APE_GRI_TAB={'α':'a','β':'v','γ':'g','δ':'d','ε':'e','ζ':'z','η':'i','θ':'th','ι':'i','κ':'k','λ':'l','μ':'m','ν':'n','ξ':'x','ο':'o','π':'p','ρ':'r','σ':'s','ς':'s','τ':'t','υ':'y','φ':'f','χ':'ch','ψ':'ps','ω':'o'};
var APE_AR_LET={'ا':'a','أ':'a','إ':'i','آ':'a','ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'dh','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'a','و':'u','ي':'i','ى':'a','ئ':'i','ؤ':'u','ء':''};
var APE_HE_LET={'א':'a','ב':'b','ג':'g','ד':'d','ה':'h','ו':'v','ז':'z','ח':'j','ט':'t','י':'y','כ':'k','ך':'k','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'a','פ':'p','ף':'f','צ':'ts','ץ':'ts','ק':'q','ר':'r','ש':'sh','ת':'t'};
/* Aproximación letra a letra (solo como SUGERENCIA editable cuando no hay transcripción segura) */
function apeTranscribirAprox(valor){
return String(valor||'').split(/\s+/).filter(Boolean).map(function(w){
var esc=apeEscritura(w),tab=esc==='árabe'?APE_AR_LET:(esc==='hebreo'?APE_HE_LET:null);
if(!esc)return w;
if(!tab)return '';
var base=apeNormAr(w).replace(/[֑-ׇ]/g,''),r='',prevC=false;
for(var i=0;i<base.length;i++){
var ch=base.charAt(i),l=tab.hasOwnProperty(ch)?tab[ch]:'';
var vocal=/^[aeiou]$/.test(l);
if(!vocal&&l&&prevC)r+='a';
r+=l;prevC=!!l&&!vocal;
}
return apeCapPalabra(r);
}).join(' ').trim();
}
var APE_REAL_DINASTIAS={'borbon':1,'habsburgo':1,'austria':1,'trastamara':1,'braganza':1,'saboya':1,'windsor':1,'hannover':1,'plantagenet':1,'tudor':1,'estuardo':1,'stuart':1,'romanov':1,'bonaparte':1,'orleans':1,'hohenzollern':1,'wettin':1,'capeto':1,'valois':1,'avis':1,'borgona':1,'anjou':1,'grimaldi':1,'bernadotte':1,'oldemburgo':1,'sajonia coburgo':1};
var APE_REAL_RE=/(^|\W)(rey de|reina de|rey consorte|reina consorte|infante de|infanta de|principe de|princesa de|emperador|emperatriz|realeza|casa real|monarca|duque de borbon|reyes de)(\W|$)/;
/* Primer apellido compuesto: no se proponen personas anteriores al siglo XVII (año < 1601) ni de la realeza */
function apeAntiguoORealeza(p,f){
function realeza(x){
if(!x)return false;
var ap=[normTxt(x.APELLIDO1),normTxt(x.APELLIDO2)];
for(var i=0;i<2;i++){if(!ap[i])continue;if(APE_REAL_DINASTIAS[ap[i]])return true;var t=ap[i].split(' ');for(var j=0;j<t.length;j++)if(APE_REAL_DINASTIAS[t[j]]&&t.length>1&&t[0]!=='de'&&t[0]!=='del')return true;}
return APE_REAL_RE.test(normTxt(x.OBSERVACIONES||''));
}
var y=getYear(p);
if(y!==null&&y<1601)return true;
if(y===null&&f){var yf=getYear(f);if(yf!==null&&yf<1601)return true;}
return realeza(p)||realeza(f);
}
function apeCapPalabra(w){return w?w.charAt(0).toUpperCase()+w.slice(1):w;}
/* Devuelve {texto, completo}: completo=false si alguna palabra no se pudo transcribir con seguridad */
function apeTranscribir(valor){
var palabras=String(valor||'').split(/\s+/).filter(Boolean),ok=true,out=[];
for(var i=0;i<palabras.length;i++){
var w=palabras[i],esc=apeEscritura(w);
if(!esc){out.push(w);continue;}
if(esc==='árabe'){
var d=APE_AR_DIC[apeNormAr(w)];
if(!d&&i+1<palabras.length){var dd=APE_AR_DIC[apeNormAr(w+' '+palabras[i+1])];if(dd){out.push(dd);i++;continue;}}
if(d){out.push(d);continue;}
ok=false;break;
}
var tab=esc==='cirílico'?APE_CIR_TAB:(esc==='griego'?APE_GRI_TAB:null);
if(!tab){ok=false;break;}
var base=w.toLowerCase();
if(esc==='griego')base=base.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
var r='',bad=false;
for(var j=0;j<base.length;j++){var ch=base.charAt(j);if(tab.hasOwnProperty(ch))r+=tab[ch];else if(/[a-z'’-]/i.test(ch))r+=ch;else{bad=true;break;}}
if(bad||!r){ok=false;break;}
out.push(apeCapPalabra(r));
}
return{texto:ok?out.join(' '):'',completo:ok&&out.length>0};
}
/* ===== Apellido escrito DENTRO del campo Nombre (nacidos desde 1800, año real o calculado) =====
   Se compara el final del Nombre con los apellidos de la familia (padre, madre, hermanos e hijos). Sin familia que lo
   confirme, solo se propone (evidencia baja) si la última palabra es mucho más apellido que nombre en el árbol. */
var APE_ETQ_EN_NOMBRE='Apellido escrito dentro del nombre';
function gesDetectarApellidoEnNombre(){
var out=[],MIN=GES_CFG.APE_VACIO_ANIO_MIN,porPadre={},porMadre={},hijos={},nApe={},nNom={};
function limpio(v){return String(v==null?'':v).replace(/\s+/g,' ').trim();}
D.forEach(function(x){
if(x.PADRE){(porPadre[x.PADRE]=porPadre[x.PADRE]||[]).push(x);(hijos[x.PADRE]=hijos[x.PADRE]||[]).push(x);}
if(x.MADRE){(porMadre[x.MADRE]=porMadre[x.MADRE]||[]).push(x);(hijos[x.MADRE]=hijos[x.MADRE]||[]).push(x);}
var a=normTxt(limpio(x.APELLIDO1));if(a)nApe[a]=(nApe[a]||0)+1;
var t=normTxt(limpio(x.NOMBRE)).split(' ')[0];if(t)nNom[t]=(nNom[t]||0)+1;
});
function primero(lista){for(var i=0;i<lista.length;i++){var v=limpio(lista[i]);if(v&&!apeEscritura(v))return v;}return '';}
/* Si el nombre termina en el apellido (y queda algo delante) devuelve el nombre sin él; si no, null. */
function quitar(nombre,ape){
if(!ape)return null;
var t=nombre.split(' '),n=ape.split(' ').length;
if(t.length<=n||normTxt(t.slice(-n).join(' '))!==normTxt(ape))return null;
return t.slice(0,-n).join(' ');
}
D.forEach(function(p){
var y=getYearDesdeSnapshot(p);
if(y===null||y<MIN)return;
var nom=limpio(p.NOMBRE),a1=limpio(p.APELLIDO1),a2=limpio(p.APELLIDO2);
if(nom.indexOf(' ')<0)return;
var f=p.PADRE?PI[p.PADRE]:null,m=p.MADRE?PI[p.MADRE]:null;
if(apeAntiguoORealeza(p,f)||apeContextoPais(p,f,APE_PAISES_LUSOS))return;
var mios=hijos[p.ID]||[],delHijo=p.SEXO==='Mujer'?'APELLIDO2':'APELLIDO1';
var ap=primero([f&&f.APELLIDO1].concat((porPadre[p.PADRE]||[]).map(function(x){return x.APELLIDO1;}),mios.map(function(x){return x[delHijo];})));
var am=primero([m&&m.APELLIDO1].concat((porMadre[p.MADRE]||[]).map(function(x){return x.APELLIDO2;})));
if(!f&&normTxt(am)===normTxt(ap))am='';/* sin padre, el apellido de la madre no se repite como segundo */
var res=null,nivel='alta',r,r2;
var pad=f?primero([f.APELLIDO1]):'';
if(a1){
r=quitar(nom,a1);
if(r!==null)res={n:r,a1:a1,a2:a2};
else if(pad&&normTxt(pad)!==normTxt(a1)&&(r=quitar(nom,pad))!==null&&(!a2||normTxt(a2)===normTxt(a1))){
/* el apellido del padre está en el nombre y el que figura como primero pasa a segundo */
res={n:r,a1:pad,a2:a1};
if(normTxt(a1)!==normTxt(am))nivel='baja';
}
}else{
if(!a2&&am&&(r=quitar(nom,am))!==null&&(r2=quitar(r,ap))!==null)res={n:r2,a1:ap,a2:am};
else if((r=quitar(nom,ap))!==null)res={n:r,a1:ap,a2:a2};
else if(!a2&&(r=quitar(nom,am))!==null&&ap)res={n:r,a1:ap,a2:am};
else{
var ult=nom.split(' ').pop(),u=normTxt(ult);
if(ult.length>2&&(nApe[u]||0)>=10&&(nApe[u]||0)>5*(nNom[u]||0)){r=quitar(nom,ult);if(r!==null&&!/ (de|del|la|los|las|y)$/i.test(r)){res={n:r,a1:ult,a2:a2};nivel='baja';}}
}
}
if(!res)return;
var clave=apcClaveIgn(p)+'|ennombre|'+normTxt(nom);
if(APC_IGNORADOS[clave])return;
function ver(n,x,z){return 'Nombre «'+esc(n)+'» · 1.er apellido «'+esc(x||'—')+'» · 2.º «'+esc(z||'—')+'»';}
var aplicar=(function(pp,v,antes){return function(){
if(limpio(pp.NOMBRE)!==antes)return false;
pp.NOMBRE=v.n;pp.APELLIDO1=v.a1;pp.APELLIDO2=v.a2;return true;
};})(p,res,nom);
out.push({icono:'fa-signature',etiqueta:APE_ETQ_EN_NOMBRE,clave:clave,pid:p.ID,nivel:nivel,
mensaje:'<b>'+esc(fn(p))+'</b> (n. '+esc(String(y))+', ID '+esc(String(p.ID))+') · evidencia '+nivel+'<br>Ahora: '+ver(nom,a1,a2)+'<br>Quedaría: <b>'+ver(res.n,res.a1,res.a2)+'</b>',
verId:p.ID,verId2:f?f.ID:(m?m.ID:''),ver2:f?'Ver padre':'Ver madre',
aplicar:aplicar,
acciones:[{etiqueta:'Corregir',aplicar:aplicar},{etiqueta:'No es un error',ignorarClave:clave}]});
});
return out;
}
/* ===== Selección por tandas en las categorías de apellidos ===== */
var GES_MARCA={};
function gesMarcaCat(catId){return gesCatPorId(catId);}
function gesMarcaBarraHtml(c){
var n=c.items.filter(function(it){return it.clave&&GES_MARCA[it.clave];}).length;
function b(txt,accion,extra){return '<button class="ef-btn'+(extra?'':' ghost')+'" onclick="'+accion+'">'+txt+'</button>';}
return '<div class="ges-lug-barra" id="gesMarcaBarra_'+c.id+'"><div class="ges-lug-cuenta"><b data-marca-n>'+n+'</b> elegido(s) de '+c.items.length+'</div>'+
b('<i class="fa-solid fa-check-double"></i> Aplicar selección','gesMarcaAplicar(\''+c.id+'\')',true)+
b('Marcar esta página','gesMarcaPagina(\''+c.id+'\')')+
b('Quitar selección','gesMarcaLimpiar(\''+c.id+'\')')+'</div>';
}
function gesMarcaElegir(chk,catId,idx){
var c=gesMarcaCat(catId);if(!c||!c.items[idx])return;
if(chk.checked)GES_MARCA[c.items[idx].clave]=true;else delete GES_MARCA[c.items[idx].clave];
var el=document.querySelector('#gesMarcaBarra_'+catId+' [data-marca-n]');
if(el)el.textContent=c.items.filter(function(it){return GES_MARCA[it.clave];}).length;
}
function gesMarcaRepintar(){var y=gesScrollY();gesRender();gesScrollTo(y);}
function gesMarcaPagina(catId){
var c=gesMarcaCat(catId);if(!c)return;
var d=gesDesde(c.id,c.items.length);
c.items.slice(d,d+gesTam(c.id)).forEach(function(it){if(it.clave)GES_MARCA[it.clave]=true;});
gesMarcaRepintar();
}
function gesMarcaLimpiar(catId){
var c=gesMarcaCat(catId);if(!c)return;
c.items.forEach(function(it){delete GES_MARCA[it.clave];});
gesMarcaRepintar();
}
async function gesMarcaAplicar(catId){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var c=gesMarcaCat(catId);if(!c)return;
var sel=c.items.filter(function(it){return GES_MARCA[it.clave]&&PI[it.pid]&&typeof it.aplicar==='function';});
if(!sel.length){toast('No hay ningún caso elegido',true);return;}
if(!(await confirmarApp('Se aplicarán '+sel.length+' caso(s) elegidos de «'+c.titulo+'».',{titulo:'Aplicar selección',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Aplicando '+sel.length+' caso(s)...');
try{
await cederPantalla();
var ids=[],visto={};
sel.forEach(function(it){if(!visto[it.pid]){visto[it.pid]=1;ids.push(it.pid);}});
var antes=ids.map(function(id){return clonarPersona(PI[id]);});
var n=0;sel.forEach(function(it){if(it.aplicar())n++;delete GES_MARCA[it.clave];});
bIdx(D);
await sPersonas(ids);
rStats();
toast(n+' corrección(es) aplicada(s)');
try{await registrarCambiosDesdeSnapshots(antes,ids.map(function(id){return PI[id];}),'editar');}catch(errReg){}
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* ===== Apellidos VACIOS deducibles de padre, madre o hijos =====
   Personas nacidas desde 1800 (año real o calculado). Regla del orden español de apellidos:
   Primer apellido del padre = Primer apellido del hijo; Primer apellido de la madre = Segundo apellido del hijo.
   Funciona en los dos sentidos: se rellena el Primer apellido VACIO del padre (o de la madre) a partir de sus hijos, solo si todos
   los hijos que sirven de base coinciden; y el Primer o Segundo apellido VACIO del hijo a partir del padre o de la madre.
   No se propone nada si el dato de partida está en otro alfabeto o es un valor de relleno, si hay contexto de Portugal/Brasil
   (orden inverso), si es la madre y hay contexto anglosajón (un solo apellido), si la persona no es española (ver apeContextoEspana), ni con realeza o personas anteriores a 1601.
   El hijo solo recibe Segundo apellido si ya tiene (o va a recibir) Primer apellido. «No es un error» se recuerda en APC_IGNORADOS. */
function gesDetectarApellidosVacios(){
var out=[],MIN=GES_CFG.APE_VACIO_ANIO_MIN,ETQ='Apellido vacío deducible de padre, madre o hijos';
var NO_VALE={'sd':1,'s d':1,'ns nc':1,'desconocido':1,'desconocida':1,'desconocidos':1,'sin dato':1,'sin datos':1,'no consta':1,'sin apellido':1};
function limpio(v){return String(v==null?'':v).replace(/\s+/g,' ').trim();}
function valido(v){var t=limpio(v);return t.length>=2&&/[A-Za-zÀ-ÿ]/.test(t)&&!NO_VALE[normTxt(t)]&&!apeEscritura(t);}
function enNombre(pp,v){return (' '+normTxt(limpio(pp.NOMBRE))).slice(-(normTxt(v).length+1))===' '+normTxt(v);}
function rellenar(pp,campo,val){return function(){if(limpio(pp[campo]))return false;pp[campo]=val;return true;};}
var haciaPadres={};
function anotarPadre(obj,campo,rel,txt,hijo){
var k=String(obj.ID)+'|'+campo,e=haciaPadres[k],n=normTxt(txt);
if(!e)e=haciaPadres[k]={obj:obj,campo:campo,rel:rel,vals:{},hijos:[]};
if(!e.vals[n])e.vals[n]={};
e.vals[n][txt]=(e.vals[n][txt]||0)+1;
e.hijos.push(hijo);
}
D.forEach(function(p){
var y=getYearDesdeSnapshot(p);
if(y===null||y<MIN)return;
var f=p.PADRE?PI[p.PADRE]:null,m=p.MADRE?PI[p.MADRE]:null;
if(!f&&!m)return;
var a1=limpio(p.APELLIDO1),a2=limpio(p.APELLIDO2);
var exigeEs=GES_CFG.APE_VACIO_EXIGE_ESPANA!==false;
var fOk=!!f&&!apeAntiguoORealeza(p,f)&&!apeContextoPais(p,f,APE_PAISES_LUSOS)&&(!exigeEs||apeContextoEspana(p,f));
var mOk=!!m&&!apeAntiguoORealeza(p,m)&&!apeContextoPais(p,m,APE_PAISES_LUSOS)&&!apeContextoPais(p,m,APE_PAISES_ANGLO)&&(!exigeEs||apeContextoEspana(p,m));
/* del hijo hacia el padre y la madre */
if(fOk&&!limpio(f.APELLIDO1)&&valido(a1))anotarPadre(f,'APELLIDO1','padre',a1,p);
if(mOk&&f&&!limpio(m.APELLIDO1)&&valido(a2))anotarPadre(m,'APELLIDO1','madre',a2,p);
/* del padre y la madre hacia el hijo */
var deF=fOk&&!a1&&valido(f.APELLIDO1),deM=mOk&&!a2&&(!!f||(!!a1&&normTxt(a1)!==normTxt(m.APELLIDO1)))&&valido(m.APELLIDO1)&&(valido(a1)||deF);
[[deF,'APELLIDO1',f,'padre'],[deM,'APELLIDO2',m,'madre']].forEach(function(c){
if(!c[0])return;
var campo=c[1],prog=c[2],rel=c[3],val=limpio(prog.APELLIDO1),clave=apcClaveIgn(p)+'|vacio|'+campo;
if(APC_IGNORADOS[clave]||enNombre(p,val))return;
if(f&&valido(f.APELLIDO1)&&enNombre(p,limpio(f.APELLIDO1)))return;/* primero se corrige el nombre */
if(campo==='APELLIDO2'&&f&&valido(f.APELLIDO1)&&a1&&normTxt(a1)===normTxt(val)&&normTxt(a1)!==normTxt(f.APELLIDO1))return;/* no repetir el de la madre */
var ap=rellenar(p,campo,val);
out.push({icono:'fa-people-roof',etiqueta:ETQ,clave:clave,pid:p.ID,
mensaje:'<b>'+esc(fn(p))+'</b> (n. '+esc(String(y))+') no tiene '+etiquetaCampoApellido(campo).toLowerCase()+', y su '+rel+' <b>'+esc(fn(prog))+'</b> tiene «'+esc(val)+'» como primer apellido: se propone «'+esc(val)+'» en el '+etiquetaCampoApellido(campo).toLowerCase()+' de la persona.',
verId:p.ID,verId2:prog.ID,ver2:'Ver '+rel,
aplicar:ap,
acciones:[{etiqueta:'Rellenar con «'+val+'»',aplicar:ap},{etiqueta:'No es un error',ignorarClave:clave}]});
});
});
Object.keys(haciaPadres).forEach(function(k){
var e=haciaPadres[k],vs=Object.keys(e.vals);
if(vs.length!==1)return; /* los hijos no coinciden entre sí: no se propone nada */
var f=e.vals[vs[0]],txt=Object.keys(f).sort(function(a,b){return f[b]-f[a];})[0];
var clave=apcClaveIgn(e.obj)+'|vacio|'+e.campo;
if(APC_IGNORADOS[clave]||enNombre(e.obj,txt))return;
var hijo=e.hijos[0],n=e.hijos.length,campoHijo=(e.rel==='padre'?'primer':'segundo')+' apellido';
var ap=rellenar(e.obj,e.campo,txt);
out.push({icono:'fa-people-roof',etiqueta:ETQ,clave:clave,pid:e.obj.ID,
mensaje:'<b>'+esc(fn(e.obj))+'</b> no tiene '+etiquetaCampoApellido(e.campo).toLowerCase()+' y su hijo/a <b>'+esc(fn(hijo))+'</b> (n. '+esc(String(getYearDesdeSnapshot(hijo)))+') tiene «'+esc(txt)+'» como '+campoHijo+(n>1?' (y coinciden otros '+(n-1)+' hijo(s) más)':'')+': se propone «'+esc(txt)+'» como primer apellido del '+e.rel+'.',
verId:e.obj.ID,verId2:hijo.ID,ver2:'Ver hijo/a',
aplicar:ap,
acciones:[{etiqueta:'Rellenar con «'+txt+'»',aplicar:ap},{etiqueta:'No es un error',ignorarClave:clave}]});
});
return out;
}
function detectarDiscrepanciasApellidos(){
var problemas=[];
var RELLENO_EXACTO={'?':1,'??':1,'x':1,'xx':1,'xxx':1,'-':1,'--':1,'.':1,'...':1};
var RELLENO_TXT={'sd':1,'s d':1,'ns nc':1,'desconocido':1,'desconocida':1,'desconocidos':1,'sin dato':1,'sin datos':1,'no consta':1,'sin apellido':1};
D.forEach(function(p){
['NOMBRE','APELLIDO1','APELLIDO2'].forEach(function(campo){
var v=p[campo];
if(!v)return;
var original=String(v);
var limpio=limpiarFormatoApellido(original);
if(limpio&&limpio!==original&&!(apeEsArabeLatino(original)&&!/[_.]/.test(original)&&original===original.trim()&&!/\s\s/.test(original))){
problemas.push({
icono:'fa-eraser',
etiqueta:'Nombre o apellido con formato irregular',
mensaje:esc(fn(p))+' tiene «'+esc(original)+'» en '+etiquetaCampoApellido(campo)+'; se propone dejarlo en «'+esc(limpio)+'» (sin guiones, guiones bajos, puntos ni espacios sobrantes).',
verId:p.ID,
aplicar:(function(pp,camp,val){return function(){pp[camp]=val;return true;};})(p,campo,limpio)
});
return;
}
var trimOriginal=original.trim().toLowerCase();
var normOriginal=normTxt(original);
if(RELLENO_EXACTO[trimOriginal]||RELLENO_TXT[normOriginal]){
problemas.push({
icono:'fa-ban',
etiqueta:'Valor de relleno en vez de un dato real',
mensaje:esc(fn(p))+' tiene «'+esc(original)+'» en '+etiquetaCampoApellido(campo)+', que parece un valor de relleno ("sin dato", "desconocido"...) en vez de un dato real; se propone dejarlo vacío.',
verId:p.ID,
aplicar:(function(pp,camp){return function(){pp[camp]='';return true;};})(p,campo)
});
return;
}
if(esTodoMayusOMinus(original)){
var propCap=capitalizarNombreApellido(original);
if(propCap&&propCap!==original){
problemas.push({
icono:'fa-text-height',
etiqueta:'Nombre o apellido todo en mayúsculas o en minúsculas',
mensaje:esc(fn(p))+' tiene «'+esc(original)+'» en '+etiquetaCampoApellido(campo)+', todo en '+(original===original.toUpperCase()?'mayúsculas':'minúsculas')+'; se propone «'+esc(propCap)+'».',
verId:p.ID,
aplicar:(function(pp,camp,val){return function(){pp[camp]=val;return true;};})(p,campo,propCap)
});
}
}
});
/* --- A) Nombre o apellidos en otro alfabeto (árabe, cirílico...) --- */
var escrituras=[];
['NOMBRE','APELLIDO1','APELLIDO2'].forEach(function(campo){var e=apeEscritura(p[campo]);if(e)escrituras.push({campo:campo,esc:e,v:String(p[campo])});});
if(escrituras.length&&!APC_IGNORADOS[apcClaveIgn(p)+'|alf']){
var trans=escrituras.map(function(x){return{x:x,t:apeTranscribir(x.v)};});
var todoTrans=trans.every(function(y){return y.t.completo;});
var detalleAlf=trans.map(function(y){return etiquetaCampoApellido(y.x.campo)+' «'+esc(y.x.v)+'» ('+y.x.esc+')'+(y.t.completo?' → «'+esc(y.t.texto)+'»':'');}).join('; ');
var accAlf=[],masivaAlf=null;
if(todoTrans){
var fnTransAlf=(function(pp,tr){return function(){
var orig=tr.map(function(y){return y.x.v;}).join(' | ');
tr.forEach(function(y){pp[y.x.campo]=y.t.texto;});
var nota='Escritura original ('+tr.map(function(y){return y.x.esc;}).filter(function(v,i,a){return a.indexOf(v)===i;}).join('/')+'): '+orig;
if(String(pp.OBSERVACIONES||'').indexOf(orig)<0)pp.OBSERVACIONES=(pp.OBSERVACIONES?String(pp.OBSERVACIONES)+'\n':'')+nota;
return true;};})(p,trans);
accAlf.push({etiqueta:'Transcribir al alfabeto latino (y guardar el original en Observaciones)',aplicar:fnTransAlf});
masivaAlf=fnTransAlf;
}
if(!todoTrans){
accAlf.push({etiqueta:'Transcribir a letras latinas (escribirlo)',aplicar:(function(pp,tr){return function(){
var orig=tr.map(function(y){return y.x.v;}).join(' | '),nuevos=[];
for(var i=0;i<tr.length;i++){
var y=tr[i],sug=y.t.completo?y.t.texto:apeTranscribirAprox(y.x.v);
var r=window.prompt('Escribe «'+y.x.v+'» ('+y.x.esc+') en letras latinas ('+etiquetaCampoApellido(y.x.campo)+'). Se propone una aproximación: corrígela si hace falta.',sug);
if(r===null)return false;
r=String(r).replace(/\s+/g,' ').trim();
if(!r||apeEscritura(r)){toast('Hay que escribirlo en letras latinas',true);return false;}
nuevos.push(r);
}
tr.forEach(function(y,i){pp[y.x.campo]=nuevos[i];});
var nota='Escritura original ('+tr.map(function(y){return y.x.esc;}).filter(function(v,i,a){return a.indexOf(v)===i;}).join('/')+'): '+orig;
if(String(pp.OBSERVACIONES||'').indexOf(orig)<0)pp.OBSERVACIONES=(pp.OBSERVACIONES?String(pp.OBSERVACIONES)+'\n':'')+nota;
return true;};})(p,trans)});
}
accAlf.push({etiqueta:'Es correcto (otro idioma)',ignorarClave:apcClaveIgn(p)+'|alf'});
problemas.push({
icono:'fa-language',
etiqueta:'Nombre o apellido en otro alfabeto (árabe, etc.)',
mensaje:esc(fn(p))+' tiene texto escrito en otro alfabeto: '+detalleAlf+'. '+(todoTrans?'Se propone la transcripción al alfabeto latino (revisa que sea la grafía que usa la familia) y el original se guarda en Observaciones.':'No se puede transcribir con seguridad de forma automática: pulsa «Transcribir a letras latinas» y escribe (o corrige la aproximación propuesta) la forma en letras latinas; el original se guarda en Observaciones. O márcalo como correcto.')+' Mientras esté en otro alfabeto no se compara con el apellido del padre o de la madre.',
verId:p.ID,
acciones:accAlf,
masiva:masivaAlf
});
}
/* --- B) Primer apellido compuesto, sin segundo apellido y padre sin ese compuesto (A = persona, B = padre) --- */
(function(){
var a1c=String(p.APELLIDO1||'').replace(/\s+/g,' ').trim(),a2c=String(p.APELLIDO2||'').replace(/\s+/g,' ').trim();
if(!a1c||a2c||!/\s/.test(a1c)||apeEscritura(a1c))return;
var f=p.PADRE?PI[p.PADRE]:null;
if(!f)return;
if(apeAntiguoORealeza(p,f))return;
var fa1=String(f.APELLIDO1||'').replace(/\s+/g,' ').trim();
if(!fa1||normTxt(fa1)===normTxt(a1c))return;
if(APC_IGNORADOS[apcClaveIgn(p)])return;
if(apeContextoPais(p,f,APE_PAISES_ANGLO)||apeContextoPais(p,f,APE_PAISES_LUSOS))return;
var arabe=apeEsArabeLatino(a1c);
var t=a1c.split(' ').filter(Boolean),X='',Y='',iP=-1;
t.forEach(function(x,i){if(iP<0&&i>0&&APC_PARTIC[normTxt(x)])iP=i;});
if(iP>0&&!APC_PARTIC[normTxt(t[t.length-1])]){X=t.slice(0,iP).join(' ');Y=(normTxt(t[iP])==='y'?t.slice(iP+1):t.slice(iP)).join(' ');}
else if(t.length===2&&!APC_PARTIC[normTxt(t[0])]&&!APC_PARTIC[normTxt(t[1])]){X=t[0];Y=t[1];}
var acc=[];
if(arabe)acc.push({etiqueta:'Es correcto (apellido de otro idioma)',ignorarClave:apcClaveIgn(p)});
var masivaSep=null;
if(X&&Y&&!arabe){masivaSep=(function(pp,x1,y1){return function(){pp.APELLIDO1=x1;pp.APELLIDO2=y1;return true;};})(p,X,Y);acc.push({etiqueta:'Separar en «'+X+'» + «'+Y+'»',aplicar:masivaSep});}
if(!arabe)acc.push({etiqueta:'No es un error',ignorarClave:apcClaveIgn(p)});
var nota=arabe?' Parece un apellido de origen árabe, donde partículas como «'+esc(t[0])+'» forman parte del apellido: lo más probable es que sea correcto.':((X&&Y)?'':' No hay una forma segura de partirlo (tres o más palabras sin partícula): decide tú en la ficha.');
problemas.push({
icono:'fa-code-branch',
etiqueta:'Primer apellido compuesto, sin segundo y padre sin compuesto',
mensaje:'<b>A</b> '+esc(fn(p))+' tiene «'+esc(a1c)+'» como Primer apellido (compuesto) y no tiene Segundo apellido; <b>B</b> su padre '+esc(fn(f))+' tiene «'+esc(fa1)+'» como primer apellido, no ese compuesto. Puede faltar el segundo apellido o estar los dos juntos en el primero.'+nota,
verId:p.ID,
verId2:f.ID,
ver2:'Ver padre',
dualAB:true,
acciones:acc,
masiva:masivaSep
});
})();
/* --- C) Primer apellido = primer apellido del padre + primer apellido de la madre, sin segundo apellido, nacidos desde 1800 (A = persona, B = padre) --- */
(function(){
var a1c=apcLimpia(p.APELLIDO1),a2c=apcLimpia(p.APELLIDO2);
if(!a1c||a2c||!/\s/.test(a1c))return;
var f=p.PADRE?PI[p.PADRE]:null,m=p.MADRE?PI[p.MADRE]:null;
if(!f||!m)return;
var fa=apcLimpia(f.APELLIDO1),ma=apcLimpia(m.APELLIDO1);
if(!fa||!ma)return;
if(normTxt(a1c)!==normTxt(fa+' '+ma))return;
var anioC=getYearDesdeSnapshot(p);
if(anioC===null||anioC<GES_CFG.APE_PADRE_MADRE_ANIO_MIN)return;
if(apeEscritura(a1c))return;
if(apeContextoPais(p,f,APE_PAISES_ANGLO)||apeContextoPais(p,f,APE_PAISES_LUSOS))return;
var claveIgnC=apcClaveIgn(p)+'|pm';
if(APC_IGNORADOS[claveIgnC])return;
var sepPM=(function(pp,x1,y1){return function(){pp.APELLIDO1=x1;pp.APELLIDO2=y1;return true;};})(p,fa,ma);
problemas.push({
icono:'fa-people-arrows',
etiqueta:'Padre + madre juntos en el primer apellido',
mensaje:'<b>A</b> '+esc(fn(p))+' (n. '+esc(String(anioC))+') tiene «'+esc(a1c)+'» como Primer apellido y no tiene Segundo apellido. Es justo el primer apellido de su padre <b>B</b> '+esc(fn(f))+' («'+esc(fa)+'») seguido del primer apellido de su madre '+esc(fn(m))+' (ID '+esc(String(m.ID))+', «'+esc(ma)+'»): los dos apellidos están juntos en el primero. Se propone Primer «'+esc(fa)+'» + Segundo «'+esc(ma)+'».',
verId:p.ID,
verId2:f.ID,
ver2:'Ver padre',
dualAB:true,
acciones:[
{etiqueta:'Separar en «'+fa+'» + «'+ma+'»',aplicar:sepPM},
{etiqueta:'No es un error',ignorarClave:claveIgnC}
],
masiva:sepPM
});
})();
if(p.NOMBRE&&p.APELLIDO1&&normTxt(p.NOMBRE)===normTxt(p.APELLIDO1)){
problemas.push({
icono:'fa-clone',
etiqueta:'Nombre y primer apellido idénticos',
mensaje:esc(fn(p))+' tiene el mismo texto en Nombre y en Primer apellido («'+esc(p.NOMBRE)+'»). Puede ser un error de captura (campos intercambiados o pegados dos veces).',
verId:p.ID
});
}
(function(){
var a=normTxt(p.APELLIDO1),f=p.PADRE?PI[p.PADRE]:null,m=p.MADRE?PI[p.MADRE]:null;
if(!a||a!==normTxt(p.APELLIDO2)||!f||!m)return;
var fa=normTxt(f.APELLIDO1),ma=normTxt(m.APELLIDO1);
if(!fa||!ma||(fa===a&&ma===a))return;
var clave=apcClaveIgn(p)+'|iguales';
if(APC_IGNORADOS[clave])return;
var acc=[];
if(fa===a)acc.push({etiqueta:'Poner «'+m.APELLIDO1+'» como segundo apellido',aplicar:function(){p.APELLIDO2=m.APELLIDO1;return true;}});
acc.push({etiqueta:'No es un error',ignorarClave:clave});
problemas.push({icono:'fa-clone',etiqueta:'Apellidos iguales que no cuadran con los padres',
mensaje:esc(fn(p))+' tiene «'+esc(p.APELLIDO1)+'» en los dos apellidos, pero su padre es '+esc(fn(f))+' y su madre '+esc(fn(m))+'.',
verId:p.ID,verId2:m.ID,ver2:'Ver madre',acciones:acc});
})();
function compararConProgenitor(campoPropio,prog,campoProg,rel,etiquetaDistinto){
var propio=p[campoPropio],deProg=prog&&prog[campoProg];
if(!propio||!deProg)return;
if(propio===deProg)return;
if(normTxt(propio)===normTxt(deProg)){
problemas.push({
icono:'fa-spell-check',
etiqueta:'Posible errata en apellido heredado de un progenitor',
mensaje:esc(fn(p))+' tiene «'+esc(propio)+'» en '+etiquetaCampoApellido(campoPropio)+', mientras que su '+rel+' '+esc(fn(prog))+' tiene «'+esc(deProg)+'» en '+etiquetaCampoApellido(campoProg)+': probablemente la misma grafía con tildes o mayúsculas distintas. Elige cuál es la correcta y se dejará igual en los dos.',
verId:p.ID,
verId2:prog.ID,
ver2:'Ver '+rel,
errata:{clave:String(p.ID)+'|'+campoPropio,pid:String(p.ID),campoPropio:campoPropio,propio:propio,progId:String(prog.ID),campoProg:campoProg,deProg:deProg,rel:rel},
aplicar:(function(pp,camp,val){return function(){pp[camp]=val;return true;};})(p,campoPropio,deProg),
acciones:[
{etiqueta:'Dejar «'+deProg+'» en los dos (cambia la persona)',aplicar:(function(pp,camp,val){return function(){pp[camp]=val;return true;};})(p,campoPropio,deProg)},
{etiqueta:'Dejar «'+propio+'» en los dos (cambia su '+rel+')',aplicar:(function(pr2,camp,val){return function(){pr2[camp]=val;return true;};})(prog,campoProg,propio)}
]
});
}else{
/* Solo personas de los siglos XX y XXI (año de nacimiento real o calculado) y solo diferencias GRANDES:
antes salía cualquier apellido distinto, de cualquier siglo, lo que llenaba la lista de falsos avisos
(en siglos anteriores los apellidos no se heredaban de forma fija). Las tildes/mayúsculas ya las cubre la
categoría «Posible errata...» y las erratas pequeñas las cubre «Apellidos con escritura no homogénea». */
var anioP=getYearDesdeSnapshot(p);
if(anioP===null||anioP<GES_CFG.APE_PROG_ANIO_MIN)return;
if(apeEscritura(propio)||apeEscritura(deProg))return;/* otro alfabeto (árabe...): no se pueden comparar; ver categoría «en otro alfabeto» */
if(apeContextoPais(p,prog,APE_PAISES_LUSOS))return;/* Portugal/Brasil: apellidos en orden inverso */
if(rel==='madre'&&apeContextoPais(p,prog,APE_PAISES_ANGLO))return;/* anglosajones: un solo apellido */
if(!apeMuyDistinto(propio,deProg))return;
var campoOtro=(campoPropio==='APELLIDO1')?'APELLIDO2':'APELLIDO1';
var otro=p[campoOtro];
var pista=(otro&&normTxt(otro)===normTxt(deProg))?(' Ojo: su '+etiquetaCampoApellido(campoOtro).toLowerCase()+' («'+esc(otro)+'») sí coincide con ese apellido de su '+rel+': ¿están los apellidos en orden invertido? (desde 2017 los padres pueden elegir el orden).'):'';
problemas.push({
icono:'fa-people-roof',
etiqueta:etiquetaDistinto,
mensaje:esc(fn(p))+' (n. '+esc(String(anioP))+') tiene «'+esc(propio)+'» en '+etiquetaCampoApellido(campoPropio)+', muy distinto de «'+esc(deProg)+'», el '+etiquetaCampoApellido(campoProg).toLowerCase()+' de su '+rel+' '+esc(fn(prog))+'.'+pista+' Puede ser legítimo (orden elegido por los padres, adopción, apellido legal distinto...), pero conviene revisarlo.',
verId:p.ID,
verId2:prog.ID,
ver2:'Ver '+rel
});
}
}
if(p.PADRE&&PI[p.PADRE])compararConProgenitor('APELLIDO1',PI[p.PADRE],'APELLIDO1','padre','Apellido 1 ≠ padre');
if(p.MADRE&&PI[p.MADRE])compararConProgenitor('APELLIDO2',PI[p.MADRE],'APELLIDO1','madre','Apellido 2 ≠ madre');
});
/* apellidos vacíos que se deducen de padre, madre o hijos (nacidos desde 1800) */
try{problemas=problemas.concat(gesDetectarApellidoEnNombre());}catch(eNom){console.warn('Apellido en el nombre:',eNom);}
try{problemas=problemas.concat(gesDetectarApellidosVacios());}catch(eVac){console.warn('Apellidos vacíos:',eVac);}
return problemas;
}
/* ===== DUPLICADOS v2 =====
   Antes: 50 puntos por nombre + sumas por ano/padres/lugar, sin restar nunca. Resultado: hermanos
   con el mismo nombre (nombre reutilizado tras morir el primero) o fichas sin nombre de pila
   llegaban a "Muy probable". Ahora tambien RESTA por incompatibilidades y DESCARTA lo imposible,
   y marca como "seguro" solo lo que no tiene ninguna incompatibilidad y tiene un dato fuerte. */
var DUP_STOP={de:1,del:1,la:1,las:1,los:1,y:1,e:1,da:1,do:1,das:1,dos:1,di:1,van:1,von:1};
function dupTokens(txt){return normTxt(txt).split(' ').filter(function(t){return t&&!DUP_STOP[t];});}
/* true = misma persona por nombre, false = nombres incompatibles, null = no se puede saber */
function dupNombresCompatibles(pa,pb){
if(!pa||!pb)return null;
if(pa.ID===pb.ID)return true;
var na=normTxt(fn(pa)),nb=normTxt(fn(pb));
if(!na||!nb)return null;
if(na===nb)return true;
var ta=dupTokens(fn(pa)),tb=dupTokens(fn(pb));
if(!ta.length||!tb.length)return null;
if(ta[0]!==tb[0])return false;
var sa=ta.slice(1),sb=tb.slice(1);
if(!sa.length||!sb.length)return null;
return sa.some(function(t){return t.length>2&&sb.indexOf(t)>=0;});
}
var __dupFsCache={};
function dupFsId(p){
if(Object.prototype.hasOwnProperty.call(__dupFsCache,p.ID))return __dupFsCache[p.ID];
var m=/FamilySearch:\s*([A-Z0-9]{3,5}-[A-Z0-9]{2,5})/i.exec(String(p.OBSERVACIONES||''));
var v=m?m[1].toUpperCase():'';
__dupFsCache[p.ID]=v;
return v;
}
function dupConyuges(p){var r=[];CAMPOS_CONYUGE.forEach(function(c){if(p[c]&&PI[p[c]])r.push(PI[p[c]]);});return r;}
function dupLugarCompatible(la,lb){
var sa=String(la||'').split(',').map(normTxt).filter(Boolean),sb=String(lb||'').split(',').map(normTxt).filter(Boolean);
if(!sa.length||!sb.length)return false;
return sa[0]===sb[0]&&sa[sa.length-1]===sb[sb.length-1];
}
/* Devuelve {descartado:true} si es imposible que sean la misma persona; si no, la puntuacion
   completa con motivos, conflictos (incompatibilidades) y si es "seguro". */
function dupEvaluarPar(a,b){
if(a.SEXO&&b.SEXO&&a.SEXO!==b.SEXO)return{descartado:true};
var ra=getYearReal(a),rb=getYearReal(b),ya=getYear(a),yb=getYear(b);
var da=parseInt(a.DEFA,10),db=parseInt(b.DEFA,10);
if(ra!==null&&!isNaN(db)&&db<ra)return{descartado:true};
if(rb!==null&&!isNaN(da)&&da<rb)return{descartado:true};
if(ra!==null&&rb!==null&&Math.abs(ra-rb)>20)return{descartado:true};
var score=50,motivos=['Mismo nombre completo'],conflictos=[],evid=0,fuerte=false;
if(ya!==null&&yb!==null){
var estim=(ra===null||rb===null),dif=Math.abs(ya-yb);
if(dif===0){
if(estim){score+=10;motivos.push('Mismo año (estimado)');}
else{score+=30;motivos.push('Mismo año de nacimiento');evid++;fuerte=true;}
}else if(dif<=2){score+=estim?5:15;motivos.push('Años de nacimiento cercanos'+(estim?' (estimados)':''));}
else if(!estim&&dif>5){score-=25;conflictos.push('Años de nacimiento distintos ('+ra+' y '+rb+')');}
else if(!estim){score-=10;conflictos.push('Años de nacimiento algo distintos ('+ra+' y '+rb+')');}
}else{score+=5;}
if(!isNaN(da)&&!isNaN(db)){
if(da===db){score+=10;motivos.push('Mismo año de defunción');evid++;}
else if(Math.abs(da-db)>2){score-=20;conflictos.push('Años de defunción distintos ('+da+' y '+db+')');}
}
function cmpProg(campo,etq){
var ia=a[campo],ib=b[campo];
if(!ia||!ib)return;
if(ia===ib){score+=15;motivos.push('Mismo '+etq);evid++;return;}
var comp=dupNombresCompatibles(PI[ia],PI[ib]);
if(comp===true){score+=15;motivos.push((etq==='padre'?'Padre':'Madre')+' con el mismo nombre (ficha distinta: también duplicado)');evid++;}
else if(comp===false){score-=25;conflictos.push((etq==='padre'?'Padre':'Madre')+' distinto: '+fn(PI[ia]).trim()+' / '+fn(PI[ib]).trim());}
}
cmpProg('PADRE','padre');
cmpProg('MADRE','madre');
if(a.LUGARNAC&&b.LUGARNAC){
if(normTxt(a.LUGARNAC)===normTxt(b.LUGARNAC)){score+=10;motivos.push('Mismo lugar de nacimiento');}
else if(dupLugarCompatible(a.LUGARNAC,b.LUGARNAC)){score+=10;motivos.push('Lugar de nacimiento equivalente');}
}
var ca=dupConyuges(a),cb=dupConyuges(b);
if(ca.length&&cb.length){
var coinc=false,hayDuda=false;
ca.forEach(function(x){cb.forEach(function(y){
if(x.ID===y.ID){coinc=true;return;}
var r=dupNombresCompatibles(x,y);
if(r===true)coinc=true;else if(r===null)hayDuda=true;
});});
if(coinc){score+=10;motivos.push('Mismo cónyuge');evid++;}
else if(!hayDuda){score-=25;conflictos.push('Cónyuges distintos');}
}
var fa=dupFsId(a),fb=dupFsId(b),mismoFS=false;
if(fa&&fb){
if(fa===fb){score+=30;motivos.push('Mismo ID de FamilySearch');evid++;fuerte=true;mismoFS=true;}
else{score-=10;motivos.push('ID de FamilySearch distinto');}
}
var sinNa=!normTxt(a.NOMBRE),sinNb=!normTxt(b.NOMBRE);
if((sinNa||sinNb)&&!mismoFS){
conflictos.push(sinNa&&sinNb?'Ninguna de las dos fichas tiene nombre de pila: pueden ser hermanos':'Una de las fichas no tiene nombre de pila');
score=Math.min(score,sinNa&&sinNb?60:75);
}
var seguro=conflictos.length===0&&score>=100&&evid>=2&&fuerte;
return{descartado:false,score:score,motivos:motivos,conflictos:conflictos,seguro:seguro};
}
function detectarDuplicados(){
__dupFsCache={};
var grupos={};
D.forEach(function(p){
var key=normTxt(p.NOMBRE)+'|'+normTxt(p.APELLIDO1)+'|'+normTxt(p.APELLIDO2);
if(!key.replace(/\|/g,'').trim())return;
if(!grupos[key])grupos[key]=[];
grupos[key].push(p);
});
var pares=[];
Object.keys(grupos).forEach(function(k){
var arr=grupos[k];
if(arr.length<2)return;
for(var i=0;i<arr.length;i++){
for(var j=i+1;j<arr.length;j++){
var ev=dupEvaluarPar(arr[i],arr[j]);
if(ev.descartado)continue;
pares.push({a:arr[i],b:arr[j],score:ev.score,motivos:ev.motivos,conflictos:ev.conflictos,seguro:ev.seguro});
}
}
});
pares.sort(function(x,y){return (y.seguro?1:0)-(x.seguro?1:0)||y.score-x.score;});
return pares;
}
/* ----- Arreglar un duplicado: elegir ficha a conservar y planificar la fusion en cadena ----- */
function dupRelleno(p){var n=0;['APELLIDO1','APELLIDO2','NOMBRE','PADRE','MADRE','LUGARNAC','LUGARDEF','SEXO','NACA','DEFA','M1','FOTO'].forEach(function(c){if(p[c]!==''&&p[c]!==null&&p[c]!==undefined)n++;});return n;}
/* Devuelve [conservar, eliminar]: la que tiene mas hijos, luego mas datos, luego el ID numerico menor */
function dupElegirConservar(a,b){
var ha=(HD[a.ID]||[]).length,hb=(HD[b.ID]||[]).length;
if(ha!==hb)return ha>hb?[a,b]:[b,a];
var ca=dupRelleno(a),cb=dupRelleno(b);
if(ca!==cb)return ca>cb?[a,b]:[b,a];
return (parseInt(a.ID,10)||0)<=(parseInt(b.ID,10)||0)?[a,b]:[b,a];
}
/* Lista ordenada de fusiones {k:conservar,e:eliminar,prog:bool}. Los progenitores van PRIMERO: si los
   dos hijos son la misma persona, su padre (y su madre) con el mismo nombre tambien lo son. */
function dupPlanFusion(pk,pe){
var plan=[],visto={};
function rec(k,e,esProg){
if(!k||!e||k.ID===e.ID)return;
var clave=k.ID+'|'+e.ID;if(visto[clave])return;visto[clave]=1;
['PADRE','MADRE'].forEach(function(c){
var ik=k[c],ie=e[c];
if(!ik||!ie||ik===ie)return;
var xk=PI[ik],xe=PI[ie];
if(!xk||!xe)return;
if(normTxt(fn(xk))!==normTxt(fn(xe)))return;
if(dupEvaluarPar(xk,xe).descartado)return;
var par=dupElegirConservar(xk,xe);
rec(par[0],par[1],true);
});
plan.push({k:k,e:e,prog:!!esProg});
}
rec(pk,pe,false);
return plan;
}
var DUP_IGNORADOS={};
function fichaResumenDup(p){
var y=getYear(p);
var padre=p.PADRE&&PI[p.PADRE]?fn(PI[p.PADRE]):'';
var madre=p.MADRE&&PI[p.MADRE]?fn(PI[p.MADRE]):'';
var hijos=(HD[p.ID]||[]).length;
var partes=[];
if(y)partes.push('Año: '+(esAnioEstimado(p)?'\u2248'+y+' (estimado)':y));
if(p.LUGARNAC)partes.push(p.LUGARNAC);
if(padre||madre)partes.push('Padres: '+(padre||'?')+' / '+(madre||'?'));
partes.push(hijos+' hijo(s) registrado(s)');
if(p.OBSERVACIONES)partes.push('Obs: '+p.OBSERVACIONES.slice(0,80)+(p.OBSERVACIONES.length>80?'…':''));
return partes.join(' · ');
}
/* Une en pM las fechas y los matrimonios de pE sin mezclar datos de sucesos distintos (lo usan la fusión real y la simulada). */
function gesFundirFechasYConyuges(pM,pE,idM,idE){
function vac(v){return v===''||v===null||v===undefined;}
/* Día, mes y año van juntos: solo se completa si lo que ya hay coincide con la otra ficha. */
[['NACD','NACM','NACA'],['DEFD','DEFM','DEFA']].forEach(function(bloque){
var compatible=bloque.every(function(c){return vac(pM[c])||vac(pE[c])||Number(pM[c])===Number(pE[c]);});
if(compatible)bloque.forEach(function(c){if(vac(pM[c])&&!vac(pE[c]))pM[c]=pE[c];});
});
['PADRE','MADRE'].forEach(function(c){if(pM[c]===idE||pM[c]===idM)pM[c]='';});
function leer(p,i){return{id:p['M'+i]||'',ml:p['ML'+i]||'',mf:p['MF'+i]||''};}
function poner(i,m){pM['M'+i]=m.id;pM['ML'+i]=m.ml;pM['MF'+i]=m.mf;}
var i,j;
for(i=1;i<=6;i++)if(pM['M'+i]===idE||pM['M'+i]===idM)poner(i,{id:'',ml:'',mf:''});
for(i=1;i<=6;i++){
var m=leer(pE,i);
if(m.id===idM||m.id===idE)continue;
if(!m.id&&!m.ml&&!m.mf)continue;
var destino=0,libre=0;
for(j=1;j<=6;j++){
var x=leer(pM,j);
if(!x.id&&!x.ml&&!x.mf){if(!libre)libre=j;continue;}
var mismo=m.id&&x.id===m.id;
var completa=(!m.id||!x.id)&&m.mf&&String(x.mf)===String(m.mf);
if(mismo||completa){destino=j;break;}
}
if(destino){var y=leer(pM,destino);poner(destino,{id:y.id||m.id,ml:y.ml||m.ml,mf:y.mf||m.mf});}
else if(libre)poner(libre,m);
else pM.OBSERVACIONES=(pM.OBSERVACIONES?pM.OBSERVACIONES+'\n':'')+'[Matrimonio sin hueco al fusionar: ID '+m.id+' '+m.mf+' '+m.ml+']';
}
['PADRE','MADRE'].forEach(function(c){if(vac(pM[c])&&!vac(pE[c])&&pE[c]!==idM&&pE[c]!==idE)pM[c]=pE[c];});
}
/* Campos que se rellenan uno a uno; fechas, padres y matrimonios los trata gesFundirFechasYConyuges. */
function gesCampoSuelto(c){return !/^(NAC[DMA]|DEF[DMA]|M[LF]?[1-6]|PADRE|MADRE)$/.test(c);}
async function fusionarPersonas(idMantener,idEliminar,sinReindexar){
if(!(await exigirIdentidadGoogle()))return false;
var pM=PI[idMantener],pE=PI[idEliminar];
if(!pM||!pE)return false;
if(idMantener===idEliminar)return false;
var camposRellenar=['APROX','MotivoAprox','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','APELLIDO1','APELLIDO2','NOMBRE','PADRE','MADRE','LUGARNAC','LUGARDEF','SEXO','NACD','NACM','NACA','DEFD','DEFM','DEFA','ML1','MF1','ML2','MF2','ML3','MF3','ML4','MF4','ML5','MF5','ML6','MF6','FALLECIDO','FOTO'];
var fotoPasaAMantener=(!tieneFotoP(pM)&&tieneFotoP(pE));
camposRellenar.filter(gesCampoSuelto).forEach(function(c){
var vaM=pM[c],vaE=pE[c];
var vacioM=(vaM===''||vaM===null||vaM===undefined);
var vacioE=(vaE===''||vaE===null||vaE===undefined);
if(vacioM&&!vacioE)pM[c]=vaE;
});
/* La foto de la ficha eliminada pasa a la conservada: se le pone fecha, se copia también la marca de
   «imagen reconstruida» y se sube a Drive como <ID conservado>.jpg (la de la eliminada se manda a la papelera).
   Es «mejor esfuerzo»: si no hay conexión con Drive, la foto se conserva igualmente en los datos. */
if(fotoPasaAMantener){
pM.FOTO_FECHA=pE.FOTO_FECHA||new Date().toISOString();
if(!pM.FOTO_RECON&&pE.FOTO_RECON)pM.FOTO_RECON=pE.FOTO_RECON;
if(!pM.FOTO_BASE&&pE.FOTO_BASE&&String(pE.FOTO_BASE)!==String(idMantener))pM.FOTO_BASE=pE.FOTO_BASE;
pM.TIENEFOTO='Sí';
var upDupP=null;try{upDupP=fotosTraspasar(idEliminar,pM.ID,pM.FOTO||pE.FOTO||'');}catch(eFotoUp){}
var idElimDrive=idEliminar;Promise.resolve(upDupP).then(function(okDup){if(okDup)eliminarFotoPersonaDeDrive(idElimDrive);else toast('La foto de la ficha '+idElimDrive+' se conserva en Drive porque la de la ficha conservada no se pudo subir.',true);}).catch(function(){});
}
var etqUnion={};
etiquetasArray(pM).forEach(function(t){etqUnion[t]=true;});
etiquetasArray(pE).forEach(function(t){etqUnion[t]=true;});
pM.ETIQUETAS=Object.keys(etqUnion).join('|');
if(pE.OBSERVACIONES&&pE.OBSERVACIONES.trim()&&pE.OBSERVACIONES.trim()!==(pM.OBSERVACIONES||'').trim()){
pM.OBSERVACIONES=(pM.OBSERVACIONES?pM.OBSERVACIONES+'\n---\n':'')+pE.OBSERVACIONES;
}
pM.OBSERVACIONES=(pM.OBSERVACIONES?pM.OBSERVACIONES+'\n':'')+'[Fusionado con el registro ID '+idEliminar+' el '+new Date().toISOString().slice(0,10)+']';
gesFundirFechasYConyuges(pM,pE,idMantener,idEliminar);
D.forEach(function(x){
if(x.ID===idEliminar)return;
if(x.PADRE===idEliminar)x.PADRE=idMantener;
if(x.MADRE===idEliminar)x.MADRE=idMantener;
if(x.FOTO_BASE===idEliminar)x.FOTO_BASE=(x.ID===idMantener)?'':idMantener;
CAMPOS_CONYUGE.forEach(function(c){if(x[c]===idEliminar)x[c]=idMantener;});
});
D=D.filter(function(x){return x.ID!==idEliminar;});
gesLimpiarConyugesRepetidos(idMantener);
if(!sinReindexar)bIdx(D);
return true;
}
/* ===== GESTOR DE DATOS (pantalla de mantenimiento clasificado) =====
Informe: informe_gestor_datos_definitivo.md.
Reutiliza detectarInconsistencias(), detectarDuplicados(), datosFaltantesCategorias(),
marcarFallecidosMayores100() y el motor ANOCALC sin tocar su logica interna; agrupa sus
resultados por categorias que desaparecen solas cuando su recuento llega a 0, y anade una
comprobacion nueva: lugares (LUGARNAC/LUGARDEF) con escritura no homogenea (niveles A, B y C). */
var GES_CFG={
LIMITE_DUPLICADOS:150, /* mismo limite que tenia el modal de duplicados */
COLAPSO_ITEMS:15,      /* ya no se usa: todas las categorias empiezan colapsadas por defecto (ver gesEstaAbierta) */
PAGINA_ITEMS:100,      /* patron "viendo N de M" en listados largos */
LEV_MAX_DIST:2,        /* nivel C: distancia Levenshtein maxima */
LEV_MIN_LEN:5,         /* nivel C: longitud minima del toponimo */
APE_RARA_MAX:4,        /* apellidos nivel C: una grafia es 'rara' si aparece en como mucho este numero de fichas */
APE_HUB_MIN:8,         /* apellidos nivel C: una grafia es 'frecuente' si aparece al menos en tantas fichas */
APE_RATIO:4,           /* apellidos nivel C: la frecuente debe tener al menos tantas veces las fichas de la rara */
APE_MIN_LEN:5,         /* apellidos nivel C: longitud minima del apellido raro */
APE_PADRE_MADRE_ANIO_MIN:1800,/* padre + madre juntos en el primer apellido: solo personas nacidas desde este ano */
APE_VACIO_EXIGE_ESPANA:true,/* apellido vacio deducible: solo personas con lugar de España y ninguno de otro país */
APE_VACIO_ANIO_MIN:1800,/* apellido vacio deducible de padre, madre o hijos: solo hijos nacidos desde este ano (real o calculado) */
APE_PROG_ANIO_MIN:1900,/* apellido muy distinto al del padre/madre: solo personas nacidas desde este ano (siglos XX y XXI) */
APE_PROG_DIST_MIN:3,   /* ...con al menos tantas ediciones de diferencia (Levenshtein, sin tildes ni espacios)... */
APE_PROG_RATIO:0.4     /* ...y que esa diferencia sea al menos esta fraccion de la longitud del apellido mas largo */
};
var GES_UI={fusSel:{},fuerza:{},pag:{},desde:{},tam:{},lugSel:{},lugTxt:{},apeSel:{},apeTxt:{},errSel:{},errTxt:{},apc:{},apcTxt:{}};
var GES_LUG_RADIO_N=0;
var GES_CACHE=null;
var GES_ANIOS_SNAPSHOT=null;
var GES_ANIOS_SNAPSHOT_FECHA=null;
/* Año de una persona SOLO a partir del snapshot cargado desde Drive: NACA se lee igual que
siempre (es un dato propio de la persona, no algo que el motor calcule), pero el segundo
nivel (el año estimado automáticamente) viene exclusivamente de GES_ANIOS_SNAPSHOT, nunca de
p.ANOCALC en memoria. APROX no se usa en ningún nivel: es un campo heredado de Access que ya
no participa en ningún cálculo de la aplicación. Si el snapshot no está cargado, o la persona
no figura en él (por ejemplo, se creó después del último "Recalcular"), devuelve null en ese
nivel: el Gestor de datos prefiere no comprobar la edad de esa persona antes que inventar un
valor. */
function getYearDesdeSnapshot(p){
if(!p)return null;
if(p.NACA!==undefined&&p.NACA!==null&&p.NACA!==''){var n=parseInt(p.NACA,10);if(!isNaN(n))return n;}
if(!GES_ANIOS_SNAPSHOT)return null;
var e=GES_ANIOS_SNAPSHOT[p.ID];
if(e&&e.origen==='ANOCALC'&&typeof e.valor==='number')return e.valor;
return null;
}
function gesSlug(s){
return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||'cat';
}
function gesMetaCat(etq){
var sev='revision',icono='fa-triangle-exclamation';
var t=String(etq||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
if(t.indexOf('genero')>=0||t.indexOf('progenitor')>=0||t.indexOf('conyuge de si')>=0||t.indexOf('reciproco')>=0||t.indexOf('edad incoherente')>=0||t.indexOf('mismo padre y madre')>=0||t.indexOf('infancia')>=0||t.indexOf('antepasada')>=0||t.indexOf('anterior al nacimiento')>=0||t.indexOf('fecha imposible')>=0)sev='critica';
if(t.indexOf('matrimonio')>=0||t.indexOf('defuncion')>=0||t.indexOf('hermanos')>=0||t.indexOf('temprana')>=0||t.indexOf('edad')>=0)icono='fa-calendar-xmark';
if(t.indexOf('genero')>=0)icono='fa-venus-mars';
if(t.indexOf('reciproco')>=0||t.indexOf('conyuge')>=0)icono='fa-link-slash';
if(t.indexOf('progenitor')>=0||t.indexOf('mismo padre')>=0)icono='fa-user-slash';
return{sev:sev,icono:icono,desc:'Posible inconsistencia. Se muestra como sugerencia para que decidas tú: nada se corrige sin tu confirmación.'};
}
/* --- §4.5 Lugares con escritura no homogénea (niveles A, B y C) --- */
function gesDiccionarioLugares(){
var dic={};
D.forEach(function(p){
['LUGARNAC','LUGARDEF'].forEach(function(campo){
var v=String(p[campo]||'').trim();
if(!v)return;
if(!dic[v])dic[v]={txt:v,count:0,personas:[]};
dic[v].count++;
dic[v].personas.push({id:p.ID,campo:campo});
});
});
return Object.keys(dic).map(function(k){return dic[k];});
}
/* Forma canónica del nivel A: la más usada; empate → mayúsculas correctas y más completa */
function gesCanonica(vs){
function punt(v){
var s=v.count*1000,t=v.txt;
if(t===t.toUpperCase()&&/[A-ZÁÉÍÓÚÑÇ]/.test(t))s-=500;
else if(/^[A-ZÁÉÍÓÚÑÇ]/.test(t)&&/[a-záéíóúñç]/.test(t))s+=120;
s+=Math.min(t.length,30);
return s;
}
var copia=vs.slice();
copia.sort(function(a,b){return punt(b)-punt(a);});
return copia[0].txt;
}
function gesLugaresNivelA(entradas){
var porNorm={};
entradas.forEach(function(e){
var k=normTxt(e.txt);
if(!k)return;
if(!porNorm[k])porNorm[k]=[];
porNorm[k].push(e);
});
var grupos=[],usadas={};
Object.keys(porNorm).forEach(function(k){
var vs=porNorm[k];
if(vs.length<2)return;
vs.sort(function(a,b){return b.count-a.count;});
grupos.push({nivel:'A',variantes:vs,canonica:gesCanonica(vs)});
vs.forEach(function(v){usadas[v.txt]=true;});
});
return{grupos:grupos,usadas:usadas};
}
function gesUF(){
var p={};
function find(x){if(p[x]===undefined)p[x]=x;return p[x]===x?x:(p[x]=find(p[x]));}
return{
add:function(x){if(p[x]===undefined)p[x]=x;},
find:find,
union:function(a,b){p[find(a)]=find(b);}
};
}
function gesClustersANivel(resto,uf,nivel){
var clusters={};
resto.forEach(function(e){
var r=uf.find(e.txt);
if(!clusters[r])clusters[r]=[];
clusters[r].push(e);
});
var grupos=[],usadas={};
Object.keys(clusters).forEach(function(k){
var vs=clusters[k];
if(vs.length<2)return;
vs.sort(function(a,b){return b.count-a.count;});
grupos.push({nivel:nivel,variantes:vs});
vs.forEach(function(v){usadas[v.txt]=true;});
});
return{grupos:grupos,usadas:usadas};
}
/* Nivel B: un lugar es el inicio jerárquico EXACTO del otro, comparando por segmentos
separados por comas (p.ej. "Sevilla" es el segmento 1 de "Sevilla, Sevilla, Andalucía,
España"). A diferencia de la contención por palabras sueltas (desactivada antes por dar
falsos positivos como "Santiago" con "Santiago de Compostela", que son lugares distintos
aunque compartan una palabra), aquí solo se unen cuando TODOS los segmentos de la forma
corta coinciden, en el mismo orden, con los primeros segmentos de la forma larga. */
function gesSegmentosLugar(txt){
return String(txt||'').split(',').map(function(s){return normTxt(s.trim());}).filter(function(s){return s.length>0;});
}
function gesLugaresNivelB(resto){
var uf=gesUF(),porSegKey={};
resto.forEach(function(e){
uf.add(e.txt);
var segs=gesSegmentosLugar(e.txt);
e._ges_segs=segs;
var key=segs.join('|');
if(key)porSegKey[key]=e;
});
resto.forEach(function(e){
var segs=e._ges_segs;
for(var i=1;i<segs.length;i++){
var prefKey=segs.slice(0,i).join('|');
var otra=porSegKey[prefKey];
if(otra&&otra.txt!==e.txt)uf.union(e.txt,otra.txt);
}
});
resto.forEach(function(e){delete e._ges_segs;});
return gesClustersANivel(resto,uf,'B');
}
function gesLev(a,b){
if(a===b)return 0;
var m=a.length,n=b.length;
if(!m)return n;if(!n)return m;
var prev=[],cur=[],i,j;
for(j=0;j<=n;j++)prev[j]=j;
for(i=1;i<=m;i++){
cur[0]=i;
for(j=1;j<=n;j++){
cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
}
var tmp=prev;prev=cur;cur=tmp;
}
return prev[n];
}
/* Nivel C: parecido tipográfico (Levenshtein ≤ 2), acotado por cubos de primera letra */
function gesLugaresNivelC(resto){
var MIN=GES_CFG.LEV_MIN_LEN,MAXD=GES_CFG.LEV_MAX_DIST;
var uf=gesUF(),cubos={};
resto.forEach(function(e){
uf.add(e.txt);
var k=normTxt(e.txt);
if(k.length<MIN)return;
var c=k.charAt(0);
if(!cubos[c])cubos[c]=[];
cubos[c].push({e:e,k:k});
});
Object.keys(cubos).forEach(function(c){
var lista=cubos[c];
for(var i=0;i<lista.length;i++){
for(var j=i+1;j<lista.length;j++){
var a=lista[i],b=lista[j];
if(a.k===b.k||Math.abs(a.k.length-b.k.length)>MAXD)continue;
if(gesLev(a.k,b.k)<=MAXD)uf.union(a.e.txt,b.e.txt);
}
}
});
return gesClustersANivel(resto,uf,'C');
}
function gesDetectarLugares(){
var entradas=gesDiccionarioLugares();
var A=gesLugaresNivelA(entradas);
var resto1=entradas.filter(function(e){return !A.usadas[e.txt];});
var B=gesLugaresNivelB(resto1);
var resto2=resto1.filter(function(e){return !B.usadas[e.txt];});
var C=gesLugaresNivelC(resto2);
return A.grupos.concat(B.grupos).concat(C.grupos);
}
function gesGrupoKey(g){
var claves=g.variantes.map(function(v){return normTxt(v.txt);});
claves.sort();
return g.nivel+'|'+claves.join('+');
}
/* --- §4.6 Apellidos con escritura no homogénea (APELLIDO1 / APELLIDO2) ---
Mismo patrón que los lugares: agrupa grafías que parecen el MISMO apellido escrito de formas
distintas, deja elegir la forma correcta en cada grupo y aplica todas las elegidas de una vez.
 · Nivel A: solo difieren mayúsculas, tildes, puntuación o espacios (Fernández / Fernandez / FERNANDEZ).
 · Nivel C: posible errata de UNA letra (cambiada, sobrante, que falta o dos letras cambiadas de sitio)
   en una grafía MUY poco usada respecto a otra frecuente (Fernadez → Fernández). Para no unir apellidos
   distintos de verdad (Ferrer / Ferrero, Blanco / Blanca) solo se propone cuando la grafía rara aparece
   en muy pocas fichas y la frecuente al menos APE_RATIO veces más (ver GES_CFG).
 · APELLIDO1 y APELLIDO2 se tratan juntos: el mismo apellido puede ir en cualquiera de los dos.
 · La forma recomendada sale de cuántas fichas la usan MÁS cuántas fichas con otra grafía la tienen así
   en su padre o madre (muchas veces el progenitor lo tiene bien y el hijo mal). */
var GES_APE_RELLENO={sd:1,nsnc:1,desconocido:1,desconocida:1,desconocidos:1,sindato:1,sindatos:1,noconsta:1,sinapellido:1,x:1,xx:1,xxx:1};
function gesApeClave(txt){return normTxt(txt).replace(/ /g,'');}
/* ¿a y b difieren como mucho en UNA edición (sustitución, inserción, borrado o trasposición de dos letras contiguas)? */
function gesApeDist1(a,b){
if(a===b)return true;
var la=a.length,lb=b.length;
if(Math.abs(la-lb)>1)return false;
var i=0;
while(i<la&&i<lb&&a.charAt(i)===b.charAt(i))i++;
if(la===lb){
if(a.substr(i+1)===b.substr(i+1))return true;
return i+1<la&&a.charAt(i)===b.charAt(i+1)&&a.charAt(i+1)===b.charAt(i)&&a.substr(i+2)===b.substr(i+2);
}
if(la>lb)return a.substr(i+1)===b.substr(i);
return b.substr(i+1)===a.substr(i);
}
/* La propia clave más todas las que resultan de borrar una letra: dos claves a distancia ≤1 comparten al menos una. */
function gesApeBorrados(k){
var r={};
r[k]=1;
for(var i=0;i<k.length;i++)r[k.slice(0,i)+k.slice(i+1)]=1;
return Object.keys(r);
}
function gesApeDiccionario(){
var dic={};
D.forEach(function(p){
['APELLIDO1','APELLIDO2'].forEach(function(campo){
var v=String(p[campo]||'').replace(/\s+/g,' ').trim();
if(!v)return;
if(!dic[v])dic[v]={txt:v,count:0,personas:[],votos:0};
dic[v].count++;
dic[v].personas.push({id:p.ID,campo:campo});
});
});
return Object.keys(dic).map(function(k){return dic[k];});
}
/* Votos de linaje: para cada ficha que tiene una grafía, si su padre o su madre tiene OTRA grafía del
mismo grupo, esa otra grafía recibe un voto (el progenitor suele tenerlo bien y el hijo mal). */
function gesApeVotos(g){
var porTxt={};
g.variantes.forEach(function(v){v.votos=0;porTxt[v.txt]=v;});
g.variantes.forEach(function(v){
v.personas.forEach(function(ref){
var p=PI[ref.id];
if(!p)return;
var votado=false;
['PADRE','MADRE'].forEach(function(rol){
if(votado)return;
var q=p[rol]&&PI[p[rol]];
if(!q)return;
['APELLIDO1','APELLIDO2'].forEach(function(f){
if(votado)return;
var val=String(q[f]||'').replace(/\s+/g,' ').trim();
if(val&&val!==v.txt&&porTxt[val]){porTxt[val].votos++;votado=true;}
});
});
});
});
}
function gesApeMalFormato(t){
var letras=String(t||'').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g,'');
return letras.length>1&&(t===t.toUpperCase()||t===t.toLowerCase());
}
/* Recomendada: la más usada (sumando votos de linaje), sin contar las que están todo en mayúsculas o
todo en minúsculas salvo que no quede otra; a igualdad, la que lleva tilde y empieza en mayúscula. */
function gesApeRecomendada(g){
var cand=g.variantes.filter(function(v){return !gesApeMalFormato(v.txt);});
if(!cand.length)cand=g.variantes;
var mejor=null,ms=-1;
cand.forEach(function(v){
var s=(v.count+v.votos)*10+(/[À-ÿ]/.test(v.txt)?3:0)+(/^[A-ZÁÉÍÓÚÑÇ]/.test(v.txt)?1:0);
if(s>ms){ms=s;mejor=v;}
});
return mejor.txt;
}
function gesApeGrupoKey(g){
return g.nivel+'|'+g.variantes.map(function(v){return v.txt;}).sort().join('+');
}
function gesDetectarApellidos(){
var porClave={};
gesApeDiccionario().forEach(function(e){
var k=gesApeClave(e.txt);
if(!k||GES_APE_RELLENO[k])return;
if(!porClave[k])porClave[k]={clave:k,variantes:[],total:0};
porClave[k].variantes.push(e);
porClave[k].total+=e.count;
});
var claves=Object.keys(porClave).map(function(k){return porClave[k];});
var RARA=GES_CFG.APE_RARA_MAX,HUB=GES_CFG.APE_HUB_MIN,RATIO=GES_CFG.APE_RATIO,MINLEN=GES_CFG.APE_MIN_LEN;
/* Índice de las claves frecuentes ("hubs") por sus formas con una letra borrada. */
var indice={};
claves.forEach(function(h){
if(h.total<HUB||h.clave.length<MINLEN-1)return;
gesApeBorrados(h.clave).forEach(function(d){
if(!indice[d])indice[d]=[];
indice[d].push(h);
});
});
/* Cada clave rara se adjunta como máximo a UNA clave frecuente (la más usada): nunca se encadenan grupos. */
var satelites={},unida={};
claves.forEach(function(r){
if(r.total>RARA||r.clave.length<MINLEN)return;
var mejor=null,vistos={};
gesApeBorrados(r.clave).forEach(function(d){
(indice[d]||[]).forEach(function(h){
if(vistos[h.clave])return;
vistos[h.clave]=1;
if(h.clave===r.clave||h.clave.charAt(0)!==r.clave.charAt(0))return;
if(h.total<RATIO*r.total)return;
if(!gesApeDist1(h.clave,r.clave))return;
if(!mejor||h.total>mejor.total)mejor=h;
});
});
if(mejor){
if(!satelites[mejor.clave])satelites[mejor.clave]=[];
satelites[mejor.clave].push(r);
unida[r.clave]=1;
}
});
var grupos=[];
function cerrarGrupo(g,recForzada){
gesApeVotos(g);
g.variantes.sort(function(a,b){return (b.count+b.votos)-(a.count+a.votos);});
g.recomendada=recForzada||gesApeRecomendada(g);
g.clave=gesApeGrupoKey(g);
var total=0,rec=0;
g.variantes.forEach(function(v){total+=v.count;if(v.txt===g.recomendada)rec=v.count;});
g.aModificar=total-rec;
grupos.push(g);
}
claves.forEach(function(c){
if(unida[c.clave])return;
var sats=satelites[c.clave]||[];
/* Grupo A: todas las grafias de la propia clave (solo mayusculas, tildes, puntuacion o espacios). */
var recHub=c.variantes[0].txt;
if(c.variantes.length>=2){
var gA={nivel:'A',variantes:c.variantes.slice()};
cerrarGrupo(gA,null);
recHub=gA.recomendada;
}
/* Grupo C: la grafia recomendada de la clave frecuente + las erratas raras que se le parecen. Va APARTE
del A (con copias de la grafia de referencia) para que el Nivel A siga siendo 100% seguro en bloque. */
if(sats.length){
var vsC=[];
c.variantes.forEach(function(v){if(v.txt===recHub)vsC.push({txt:v.txt,count:v.count,personas:v.personas,votos:0});});
sats.forEach(function(sa){sa.variantes.forEach(function(v){vsC.push({txt:v.txt,count:v.count,personas:v.personas,votos:0});});});
cerrarGrupo({nivel:'C',variantes:vsC},recHub);
}
});
grupos.sort(function(a,b){
if(a.nivel!==b.nivel)return a.nivel==='A'?-1:1;
return b.aModificar-a.aModificar;
});
return grupos;
}
/* --- §4 construirCategoriasMantenimiento(): solo lectura, no muta D --- */
function gesCatAnocalc(sinPropio){
return{
id:'anios_estimados',fuente:'anocalc',grupo:'otros',
titulo:'Años estimados pendientes de calcular (ANOCALC)',
icono:'fa-calculator',severidad:'info',
descripcion:sinPropio.length+' persona(s) sin año propio. El motor deduce un año probable (≈) a partir de parientes con año real y lo guarda en un campo separado; nunca sobrescribe el año de nacimiento.',
items:sinPropio.map(function(p){return{verId:p.ID,mensaje:'<b>'+esc(fn(p))+'</b> <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'};}),
accionMasiva:{etiqueta:'Calcular años estimados ('+sinPropio.length+')'}
};
}
/* Categorias de «escritura no homogenea» (lugares y apellidos). Son las UNICAS que ve el perfil
   Cronista en el Gestor de datos; el Archivero las ve junto con todas las demas. */
function gesCategoriasHomogeneidad(){
var cats=[];
/* Cónyuges con nombres parecidos para el CRONISTA (solo lectura: el Archivero la ve completa,
   con fusión, desde construirCategoriasMantenimiento). Solo personas que el Cronista puede ver. */
if(!esAdministrador()){
var conyParCol=[];
try{conyParCol=gesDetectarConyugesParecidos().filter(function(it){return puedeVerPersona(it.ownerId)&&puedeVerPersona(it.aId)&&puedeVerPersona(it.bId);});}catch(e){conyParCol=[];}
if(conyParCol.length)cats.push({
id:'conyuges_parecidos',fuente:'conyuges',grupo:'duplicados',
titulo:'Cónyuges con nombres parecidos',
icono:'fa-people-arrows',severidad:'revision',
descripcion:conyParCol.length+' caso(s) de una persona con dos o más cónyuges cuyos nombres y apellidos son iguales o casi iguales (probable cónyuge duplicado). Solo lectura: abre las fichas para comprobarlo y, si crees que son la misma persona, avisa al Archivero, que es quien puede fusionarlas.',
items:conyParCol,
accionMasiva:null
});
}
/* §4.5 NUEVO: lugares con escritura no homogenea (LUGARNAC/LUGARDEF) */
var gruposLug=gesDetectarLugares();
if(gruposLug.length){
var gruposLugA=gruposLug.filter(function(g){return g.nivel==='A';});
cats.push({
id:'lugares_no_homogeneos',fuente:'lugares',grupo:'lugares',
titulo:'Lugares con escritura no homogénea',
icono:'fa-location-dot',severidad:'revision',
descripcion:gruposLug.length+' grupo(s) de topónimos que parecen el mismo lugar escrito de formas distintas en LUGARNAC/LUGARDEF. Nivel A: solo difieren mayúsculas, tildes o puntuación (unificación segura). Nivel C (posibles erratas): revisa antes de aplicar. Marca en cada grupo la forma que quieres conservar y pulsa «Aplicar selección»: se corrigen todos los grupos elegidos de una sola vez.',
items:gruposLug.map(function(g){return{tipo:'lugar',grupo:g};}),
accionMasiva:gruposLugA.length?{etiqueta:'Unificar automáticamente los '+gruposLugA.length+' grupo(s) de Nivel A'}:null
});
}
/* §4.6 NUEVO: apellidos con escritura no homogenea (APELLIDO1/APELLIDO2) */
var gruposApe=gesDetectarApellidos();
if(gruposApe.length){
var gruposApeA=gruposApe.filter(function(g){return g.nivel==='A';});
cats.push({
id:'apellidos_no_homogeneos',fuente:'apellidos_var',grupo:'apellidos',
titulo:'Apellidos con escritura no homogénea',
icono:'fa-spell-check',severidad:'revision',
descripcion:gruposApe.length+' grupo(s) de apellidos que parecen el mismo escrito de formas distintas en Primer/Segundo apellido. Nivel A: solo difieren mayúsculas, tildes, puntuación o espacios (Fernández / Fernandez): unificación segura. Nivel C (posibles erratas): una grafía muy poco usada parecida a otra frecuente; revisa antes de aplicar. La forma recomendada es la más usada, teniendo en cuenta también cómo la escribe el padre o la madre de quien la tiene distinta. Marca en cada grupo la forma que quieres conservar y pulsa «Aplicar selección».',
items:gruposApe.map(function(g){return{tipo:'apellido',grupo:g};}),
accionMasiva:gruposApeA.length?{etiqueta:'Unificar automáticamente los '+gruposApeA.length+' grupo(s) de Nivel A'}:null
});
}
return cats;
}
/* ===== Visado de apartados del Gestor para Cronistas =====
   El Archivero marca en cada apartado la casilla «Visado»; los ids marcados se guardan en
   gestor-permisos.json (carpeta del árbol oficial, que los Cronistas ya leen). Al abrir el
   Gestor se relee siempre, así que activar o quitar un visado surte efecto en la siguiente
   entrada del Cronista. Si el archivo no existe, rigen los tres apartados de siempre. Si no se
   puede leer, el Cronista no ve ninguno (más seguro que dejar un permiso retirado). */
var GES_PERMISOS_ARCHIVO='gestor-permisos.json';
var GES_PERMISOS_DEFECTO=['lugares_no_homogeneos','apellidos_no_homogeneos','conyuges_parecidos'];
var GES_PERMISOS_COLAB=null,GES_PERMISOS_LECTURA_OK=false;
async function gesCargarPermisosColab(){
GES_PERMISOS_LECTURA_OK=false;
try{
var carpeta=await obtenerCarpetaArbolOficialId(true);
var f=await obtenerArchivoEnDrivePorNombre(GES_PERMISOS_ARCHIVO,carpeta);
if(!f){GES_PERMISOS_COLAB=GES_PERMISOS_DEFECTO.slice();GES_PERMISOS_LECTURA_OK=true;return;}
var x=await leerArchivoDriveJSON(f);
if(x&&Array.isArray(x.apartados)){GES_PERMISOS_COLAB=x.apartados.map(String);GES_PERMISOS_LECTURA_OK=true;
/* «Fusiones en falso» se dividió en dos apartados: un visado antiguo vale para ambos */
if(GES_PERMISOS_COLAB.indexOf('fusiones_falso')>=0){GES_PERMISOS_COLAB=GES_PERMISOS_COLAB.filter(function(i){return i!=='fusiones_falso';});
['fusiones_falso_pre1800','fusiones_falso_1800'].forEach(function(i){if(GES_PERMISOS_COLAB.indexOf(i)<0)GES_PERMISOS_COLAB.push(i);});}}
else GES_PERMISOS_COLAB=esAdministrador()?GES_PERMISOS_DEFECTO.slice():[];
}catch(e){GES_PERMISOS_COLAB=esAdministrador()?GES_PERMISOS_DEFECTO.slice():[];}
}
async function gesAlternarVisado(id,activo){
if(!esAdministrador())return;
if(!GES_PERMISOS_LECTURA_OK){toast('No se pudo leer gestor-permisos.json de Drive: se evita sobrescribirlo. Pulsa «Recargar de Drive» e inténtalo de nuevo.',true);gesRender();return;}
var ant=(GES_PERMISOS_COLAB||[]).slice();
var nuevo=ant.filter(function(i){return i!==id;});
if(activo)nuevo.push(id);
GES_PERMISOS_COLAB=nuevo;
try{
var carpeta=await obtenerCarpetaArbolOficialId(true);
var ex=await obtenerArchivoEnDrivePorNombre(GES_PERMISOS_ARCHIVO,carpeta);
var r=await subirArchivoDrive(GES_PERMISOS_ARCHIVO,JSON.stringify({formato:'Libro de los Ancestros - apartados del Gestor visados para colaboradores',version:1,fecha:new Date().toISOString(),apartados:nuevo}),'application/json',carpeta,ex?ex.id:null);
if(!r.ok)throw new Error('Drive respondió '+r.status);
toast(activo?'Apartado visado: los Cronistas lo verán la próxima vez que abran el Gestor':'Visado retirado: los Cronistas dejarán de ver este apartado');
}catch(err){GES_PERMISOS_COLAB=ant;toast('No se pudo guardar el visado: '+err.message,true);}
var y=gesScrollY();gesRender();gesScrollTo(y);
}
/* Apartados que, para un Cronista, solo se pueden consultar (fusionar, borrar o recalcular
   siguen siendo del Archivero). */
function gesEsSoloLecturaColab(c){
return c.grupo==='integridad'||c.grupo==='borrado'||c.grupo==='duplicados'||c.fuente==='anocalc'||c.fuente==='fallecidos'||c.fuente==='huecos'||c.fuente==='conyuges';
}
function gesBloqueadoColab(catId){
if(GES_CALCULANDO){toast('El Gestor sigue calculando las categorías: espera un momento',true);return true;}
if(esAdministrador())return false;
var c=gesCatPorId(catId);
if(c&&!c.soloLectura)return false;
toast('Este apartado es de solo lectura para tu perfil',true);
return true;
}
function gesItemVisibleColab(it){
var ks=['verId','verId2','id','aId','bId','ownerId'];
for(var i=0;i<ks.length;i++){var v=it[ks[i]];if(v!=null&&v!==''&&!puedeVerPersona(v))return false;}
return true;
}
function construirCategoriasMantenimiento(){
if(esAdministrador())return gesConstruirTodas();
var vis=GES_PERMISOS_COLAB||[],vistos={},res=[];
var todas=gesConstruirTodas();
for(var i=todas.length-1;i>=0;i--){ /* ante ids repetidos manda la versión de Cronista (la última) */
var c=todas[i];
if(vistos[c.id])continue;vistos[c.id]=1;
if(vis.indexOf(c.id)<0)continue;
if(c.fuente!=='lugares'&&c.fuente!=='apellidos_var'&&c.fuente!=='ffalso'){
c.items=c.items.filter(function(it){return gesItemVisibleColab(it);});
if(!c.items.length)continue;
}
c.soloLectura=gesEsSoloLecturaColab(c);
res.unshift(c);
}
return res;
}
/* Pista A (A2/A3): la construcción de categorías es un generador que cede el paso (yield) entre bloques.
   gesConstruirTodas() la recorre entera de golpe (igual que siempre); al abrir el Gestor, el Archivero la recorre
   pintando lo ya calculado y con las acciones bloqueadas hasta terminar (GES_CALCULANDO). */
var GES_CALCULANDO=false,GES_TOKEN_CALC=0;
function gesConstruirTodas(){var it=gesConstruirTodasGen(),r=it.next();while(!r.done)r=it.next();return r.value;}
async function gesConstruirProgresivo(){
var token=++GES_TOKEN_CALC;GES_CALCULANDO=true;
try{
var it=gesConstruirTodasGen(),r=it.next();
while(!r.done){
if(token!==GES_TOKEN_CALC)return;
GES_CACHE=r.value.slice();gesRender();
await cederPantalla();
r=it.next();
}
if(token!==GES_TOKEN_CALC)return;
GES_CACHE=r.value;
}finally{if(token===GES_TOKEN_CALC)GES_CALCULANDO=false;}
gesRender();gesTrasRender();
}
function* gesConstruirTodasGen(){
var cats=[];
/* Fichas marcadas para borrar desde la ficha (campo BORRAR): borrado masivo con casillas. */
var marcadasBorrar=D.filter(function(p){return p.BORRAR==='1';});
if(marcadasBorrar.length)cats.push({
id:'marcadas_borrar',fuente:'borrar',grupo:'borrado',
titulo:'Fichas marcadas para borrar',
icono:'fa-trash-can',severidad:'revision',
descripcion:marcadasBorrar.length+' ficha(s) señalada(s) para borrar desde su ficha. Revisa la lista, desmarca las casillas de las que quieras conservar por ahora y pulsa el botón para eliminar de una vez las que queden seleccionadas. Al borrar, las referencias a ellas como padre, madre o cónyuge se desvinculan en las demás fichas. No se puede deshacer.',
items:marcadasBorrar.map(function(p){return{tipo:'borrar',id:p.ID};}),
accionMasiva:{etiqueta:'Borrar definitivamente las fichas seleccionadas'}
});
/* Personas que no están unidas por parentesco al grupo principal: se pueden marcar para borrar (no borra nada). */
var sinEnlazarDet=gesDetectarSinEnlazar();
if(sinEnlazarDet.items.length)cats.push({
id:'sin_enlazar_principal',fuente:'sin_enlazar',grupo:'borrado',
titulo:'Personas sin enlazar con el grupo principal',
icono:'fa-circle-nodes',severidad:'revision',
descripcion:sinEnlazarDet.items.length+' persona(s) no unidas por parentesco (padre, madre, hijos, hermanos o cónyuge) con el grupo principal del árbol ('+sinEnlazarDet.tamPrincipal+' personas). Van primero las aisladas. Marca las que quieras y pulsa el botón: quedan marcadas para borrar (no se borra nada todavía) y pasan a «Fichas marcadas para borrar». Ojo: las ramas traídas como «amigo» también salen aquí, con un aviso.',
items:sinEnlazarDet.items,
accionMasiva:{etiqueta:'Marcar para borrar las seleccionadas'}
});
yield cats;
/* §4.0 Integridad referencial: se comprueba y se muestra ANTES que nada más, porque si hay
IDs duplicados o vínculos rotos, cualquier otra cifra de este Gestor (edades, duplicados por
nombre, completitud...) puede estar calculada sobre un dato ya dañado. Es además la comprobación
más ligada a lo que de verdad puede fallar de forma silenciosa: una sincronización de Drive
cruzada, o una fusión/eliminación que no terminó de propagarse. */
var probIntegridad=detectarIntegridadReferencial();
var dupIds=probIntegridad.filter(function(x){return x.tipo==='id_duplicado';});
var refRotas=probIntegridad.filter(function(x){return x.tipo==='ref_rota';});
if(dupIds.length)cats.push({
id:'integridad_ids_duplicados',fuente:'integridad_dup',grupo:'integridad',
titulo:'IDs duplicados entre distintos registros',
icono:'fa-clone',severidad:'critica',
descripcion:'Dos o más fichas comparten el mismo ID. Suele ser la huella de una sincronización con Drive cruzada (dos guardados casi a la vez): revísalos cuanto antes, uno de los dos probablemente necesita pasar a tener un ID distinto para no seguir pisando al otro.',
items:dupIds.map(function(x){return{verId:x.verId,mensaje:x.mensaje};}),
accionMasiva:null
});
if(refRotas.length)cats.push({
id:'integridad_vinculos_rotos',fuente:'integridad_ref',grupo:'integridad',
titulo:'Vínculos que apuntan a una persona que ya no existe',
icono:'fa-link-slash',severidad:'critica',
descripcion:'El padre, la madre o un cónyuge registrado en estas fichas apunta a un ID que ya no está en la base. El resto de comprobaciones de este Gestor no puede detectar estos casos porque no hay una segunda ficha con la que compararlos.',
items:refRotas.map(function(x){return{verId:x.verId,mensaje:x.mensaje,aplicar:x.aplicar};}),
accionMasiva:refRotas.length?{etiqueta:'Desvincular todos los IDs inexistentes ('+refRotas.length+')'}:null
});
yield cats;
/* §4.0b Discrepancias en nombre/apellidos: mismo patrón de agrupado por `etiqueta` que
§4.1 (más abajo), pero con su propio detector (detectarDiscrepanciasApellidos) y su propio
grupo/fuente ('apellidos') para no mezclarse con las inconsistencias de fechas/vínculos. */
var apeMetaPorEtq={
'Apellido escrito dentro del nombre':{sev:'revision',icono:'fa-signature',desc:'Personas nacidas desde 1800 (año real o calculado) con un apellido metido en el campo Nombre. Marca las que quieras corregir y pulsa «Aplicar selección». Revisa con más cuidado las de evidencia baja: ningún familiar confirma el apellido. Conviene resolver esta categoría antes que la de apellidos vacíos.'},
'Nombre o apellido con formato irregular':{sev:'info',icono:'fa-eraser'},
'Nombre o apellido todo en mayúsculas o en minúsculas':{sev:'info',icono:'fa-text-height'},
'Valor de relleno en vez de un dato real':{sev:'info',icono:'fa-ban'},
'Apellido 1 ≠ padre':{sev:'revision',icono:'fa-people-roof',desc:'Primer apellido de la persona muy distinto al primer apellido de su padre. Solo personas nacidas desde 1900 (año real o calculado): se ignoran tildes, mayúsculas, erratas pequeñas y apellidos compuestos. Puede ser legítimo (orden de apellidos elegido por los padres, adopción...): abre la ficha de la persona y la de su padre o madre para comprobarlo. No se avisa de personas portuguesas o brasileñas (sus apellidos se forman al revés) ni, en el caso de la madre, de personas de países anglosajones (un solo apellido).'},
'Apellido 2 ≠ madre':{sev:'revision',icono:'fa-people-roof',desc:'Segundo apellido de la persona muy distinto al primer apellido de su madre. Solo personas nacidas desde 1900 (año real o calculado): se ignoran tildes, mayúsculas, erratas pequeñas y apellidos compuestos. Puede ser legítimo (orden de apellidos elegido por los padres, adopción...): abre la ficha de la persona y la de su padre o madre para comprobarlo. No se avisa de personas portuguesas o brasileñas (sus apellidos se forman al revés) ni, en el caso de la madre, de personas de países anglosajones (un solo apellido).'},
'Posible errata en apellido heredado de un progenitor':{sev:'revision',icono:'fa-spell-check',desc:'La persona y su padre/madre tienen el mismo apellido escrito distinto (solo tildes o mayúsculas). En cada caso marca la grafía correcta (o escribe otra en «Otra forma»): se dejará igual en los dos, y solo cambia quien la tenga distinta. Al terminar de marcar, pulsa «Aplicar selección» para aplicarlos todos de una vez; «Marcar todos con la grafía del progenitor» y «Marcar todos con la grafía de la persona» rellenan la selección en bloque para que la revises antes de aplicar.'},
'Primer apellido compuesto, sin segundo y padre sin compuesto':{sev:'revision',icono:'fa-code-branch',desc:'Personas con un Primer apellido compuesto («García López», «Pérez de la Torre»), sin Segundo apellido, cuyo padre NO tiene ese mismo apellido: puede faltar el segundo apellido o estar los dos apellidos juntos en el primero. Es una comprobación más amplia que «Dos apellidos juntos en el primero», así que alguna persona puede salir en las dos. En cada caso, «Fichas A | B» abre las dos fichas una al lado de la otra (A = la persona, B = su padre) para compararlas y corregirlas; también hay «Ver A» y «Ver B» en pestañas nuevas. Si el apellido tiene una división clara se ofrece «Separar»; «No es un error» se recuerda en este dispositivo. Los apellidos árabes (Ben, El, Al, Abd, Ibn, Abu...) se presentan como «es correcto». No se avisa de apellidos con guion ni de personas portuguesas, brasileñas o anglosajonas.'},
'Padre + madre juntos en el primer apellido':{sev:'revision',icono:'fa-people-arrows',desc:'Personas nacidas desde 1800 (año real o calculado) cuyo Primer apellido es exactamente el primer apellido de su padre seguido del primer apellido de su madre, y que no tienen Segundo apellido: los dos apellidos se han escrito juntos en el primero. Hace falta que tengan padre y madre enlazados. Se propone dejar el primer apellido del padre en Primer apellido y el de la madre en Segundo apellido. «Fichas A | B» abre las dos fichas (A = la persona, B = su padre); «No es un error» se recuerda en este dispositivo. No se avisa de personas portuguesas, brasileñas ni anglosajonas, ni de nombres en otro alfabeto. Es un subconjunto muy fiable de «Dos apellidos juntos en el primero» y de «Primer apellido compuesto, sin segundo y padre sin compuesto», así que una persona puede salir también en ellas.'},
'Nombre o apellido en otro alfabeto (árabe, etc.)':{sev:'revision',icono:'fa-language',desc:'Nombres o apellidos escritos en alfabeto árabe, hebreo, cirílico, griego o asiático. En otro alfabeto no se pueden comparar con los del padre o la madre ni se buscan bien, así que se ofrece transcribirlos al alfabeto latino cuando es seguro (nombres árabes habituales, cirílico y griego), guardando el original en Observaciones. Si no se puede transcribir solo se ofrece abrir la ficha o marcarlo como correcto. Los apellidos árabes ya escritos en letras latinas (Ben Ali, El Fassi, Al-Idrissi...) no se tocan.'},
'Apellido vacío deducible de padre, madre o hijos':{sev:'revision',icono:'fa-people-roof',desc:'Personas nacidas desde 1800 (año real o calculado) en las que falta un apellido que se deduce del padre, de la madre o de los hijos con la regla de siempre: Primer apellido del padre = Primer apellido del hijo, y Primer apellido de la madre = Segundo apellido del hijo. En un sentido se propone rellenar el Primer apellido vacío del padre o de la madre a partir de sus hijos (solo si todos los hijos que sirven de base coinciden); en el otro, el Primer o Segundo apellido vacío del hijo a partir de su padre o su madre. Solo se propone en personas españolas: hace falta que el lugar de nacimiento o defunción de la persona (o el de nacimiento del padre o la madre) sea de España y que ninguno sea de otro país (Portugal, Brasil, países anglosajones, Francia, Latinoamérica, Marruecos...), porque allí los apellidos se forman de otra manera. Sin ningún lugar reconocible no se propone nada. Tampoco con datos de otro alfabeto o de relleno. Puede ser legítimo que falte (un solo apellido, hijo natural, orden elegido por los padres): abre la ficha para comprobarlo o pulsa «No es un error», que se recuerda en este dispositivo.'},
'Nombre y primer apellido idénticos':{sev:'revision',icono:'fa-clone'},
'Primer y segundo apellido idénticos':{sev:'revision',icono:'fa-clone'}
};
var apeProblemas=gesOculto('apellidos')?[]:detectarDiscrepanciasApellidos();
var apePorEtq={};
apeProblemas.forEach(function(pr){
var etq=String(pr.etiqueta||'Otras discrepancias de apellidos').trim();
if(!apePorEtq[etq])apePorEtq[etq]=[];
apePorEtq[etq].push(pr);
});
Object.keys(apePorEtq).forEach(function(etq){
var lista=apePorEtq[etq];
var meta=apeMetaPorEtq[etq]||{sev:'revision',icono:'fa-signature'};
var todasAplicables=lista.every(function(x){return typeof x.aplicar==='function';});
if(etq==='Posible errata en apellido heredado de un progenitor'){
cats.push({id:'ape_'+gesSlug(etq),fuente:'errata_prog',grupo:'apellidos',titulo:etq,icono:lista[0].icono||meta.icono,severidad:meta.sev,descripcion:meta.desc,
items:lista.map(function(pr){return{tipo:'errata',errata:pr.errata,verId:pr.verId,verId2:pr.verId2,ver2:pr.ver2,mensaje:pr.mensaje,icono:pr.icono};}),
accionMasiva:null});
return;
}
cats.push({
id:'ape_'+gesSlug(etq),fuente:'apellidos',grupo:'apellidos',
titulo:etq,icono:lista[0].icono||meta.icono,severidad:meta.sev,
descripcion:meta.desc||(todasAplicables?'Corrección de formato segura y reversible: revisa antes de aplicar en masa.':'Se muestra como sugerencia para que decidas tú: nada se corrige sin tu confirmación.'),
items:lista.map(function(pr){return{clave:pr.clave,pid:pr.pid,verId:pr.verId,verId2:pr.verId2,ver2:pr.ver2,dualAB:pr.dualAB,mensaje:pr.mensaje,icono:pr.icono,aplicar:pr.aplicar||pr.masiva,acciones:pr.acciones};}),
loteMasiva:(etq==='Primer apellido compuesto, sin segundo y padre sin compuesto'||etq==='Padre + madre juntos en el primer apellido')?100:0,
accionMasiva:lista[0].clave?null:todasAplicables?{etiqueta:'Solucionar todas ('+lista.length+')'}:(lista.some(function(x){return typeof x.masiva==='function';})?{etiqueta:((etq==='Primer apellido compuesto, sin segundo y padre sin compuesto'||etq==='Padre + madre juntos en el primer apellido')?'Separar en Primer y Segundo apellido, de 100 en 100 ('+lista.filter(function(x){return typeof x.masiva==='function';}).length+')':'Transcribir todas al alfabeto latino ('+lista.filter(function(x){return typeof x.masiva==='function';}).length+')')}:null)
});
});
/* §4.0c Apellidos mal partidos entre Primer y Segundo apellido (ver apcDetectar) */
try{
var apc=gesOculto('apellidos')?{part:[],junt:[]}:apcDetectar();
if(apc.part.length)cats.push({
id:'ape_particula_final',fuente:'ape_part',grupo:'apellidos',
titulo:'Primer apellido acaba en «de», «de la»…',
icono:'fa-right-left',severidad:'revision',
descripcion:apc.part.length+' persona(s) con una partícula suelta («de», «del», «de la», «de los»…) al final del Primer apellido. Esa partícula pertenece al segundo apellido («Pérez de» + «Torre» debería ser «Pérez» + «de la Torre»). En cada caso se propone pasarla al segundo apellido; si no hay segundo apellido se ofrece completarlo con el de la madre o quitar la partícula. Marca una opción por caso (o escribe otra forma, o «No es un error») y pulsa «Aplicar selección»: se aplican todas de una vez.',
items:apc.part.map(function(c){return{tipo:'apc',caso:c,verId:c.pid};}),
accionMasiva:null
});
if(apc.junt.length)cats.push({
id:'ape_juntos_en_primero',fuente:'ape_junt',grupo:'apellidos',
titulo:'Dos apellidos juntos en el primero',
icono:'fa-scissors',severidad:'revision',
descripcion:apc.junt.length+' persona(s) con dos apellidos seguidos en el Primer apellido («García López») que no parecen un apellido compuesto: no tienen segundo apellido y el primero de su padre no es compuesto (o no hay padre), o el padre o la madre tienen justo una de las dos partes. No se avisa si el padre tiene exactamente el mismo apellido compuesto, si hay 3 o más fichas con ese compuesto y segundo apellido, si lleva guion, ni de personas portuguesas o anglosajonas. Los casos con evidencia alta (el padre o la madre confirman una de las partes) llevan opción recomendada. Marca una opción por caso (o «Otra forma», o «No es un error», que se recuerda en este dispositivo) y pulsa «Aplicar selección».',
items:apc.junt.map(function(c){return{tipo:'apc',caso:c,verId:c.pid};}),
accionMasiva:null
});
}catch(eApc){}
yield cats;
/* §4.1 Inconsistencias: agrupadas por `etiqueta`, sin tocar detectarInconsistencias().
El Gestor de datos pasa getYearDesdeSnapshot para que las comprobaciones de edad usen
exclusivamente el año calculado tal y como quedó guardado en Drive al pulsar "Recalcular",
nunca un cálculo hecho aquí mismo. */
var incs=gesOculto('inconsistencias')?[]:detectarInconsistencias(getYearDesdeSnapshot);
var porEtq={};
incs.forEach(function(pr){
var etq=String(pr.etiqueta||'Otras inconsistencias').trim();
if(!porEtq[etq])porEtq[etq]=[];
porEtq[etq].push(pr);
});
Object.keys(porEtq).forEach(function(etq){
var lista=porEtq[etq];
var meta=gesMetaCat(etq);
var id=gesSlug(etq);
var todasAplicables=lista.length>1&&lista.every(function(x){return typeof x.aplicar==='function';});
/* Desglose CALCULADO vs INGRESADO (v2.3, ampliado en v2.4): dentro de cada grupo de
   inconsistencias, separa cuántos casos implican un año CALCULADO (ANOCALC, estimación
   automática todavía sin confirmar) de cuántos son enteramente sobre datos INGRESADOS
   (NACA/DEFA/MF1/MF2 reales, confirmados por el usuario). Todas las comprobaciones de edad
   marcan ahora el campo `calculado` en detectarInconsistencias() — incluidas las que, por
   construcción, nunca pueden depender de ANOCALC (matrimonio posterior a la defunción, segundo
   matrimonio anterior al primero, hermanos con nacimientos demasiado próximos: siempre
   `calculado:false`, ver comentarios junto a cada `problemas.push`), para que su barra muestre
   igualmente "0 con año CALCULADO — N solo con datos INGRESADOS" y quede explícito que esas
   categorías son siempre sobre datos reales. Las comprobaciones que no son de edad (género,
   vínculos duplicados...) siguen sin desglosar. */
var conFlag=lista.filter(function(x){return typeof x.calculado==='boolean';});
var nCalculado=conFlag.filter(function(x){return x.calculado;}).length;
var nIngresado=conFlag.length-nCalculado;
/* v2.5: el desglose YA NO se mete en el texto de descripción (pasaba desapercibido ahí
abajo, en gris pequeño); se muestra en su lugar como sub-badge junto al contador rojo
principal (ver gesRenderCat) — el mismo bulto de datos, en el sitio donde el usuario
realmente lo mira primero. La descripción se deja tal cual, sin el añadido de texto. */
var descCompleta=meta.desc;
cats.push({
id:id,fuente:'inc',grupo:'inconsistencias',
titulo:etq,icono:lista[0].icono||meta.icono,severidad:meta.sev,
descripcion:descCompleta,
nCalculado:conFlag.length?nCalculado:null,
nIngresado:conFlag.length?nIngresado:null,
items:lista.map(function(pr){return{verId:pr.verId,mensaje:pr.mensaje,icono:pr.icono,aplicar:pr.aplicar,calculado:pr.calculado};}),
accionMasiva:todasAplicables&&!lista.some(function(x){return x.soloManual;})?{etiqueta:'Solucionar todas ('+lista.length+')'}:null
});
});
yield cats;
/* §4.2 Duplicados por nivel de confianza (mismos cortes y limite de 150 que el antiguo modal) */
var todos=gesOculto('duplicados')?[]:detectarDuplicados();
var pares=todos.filter(function(pr){return (pr.seguro||pr.score>=65)&&!DUP_IGNORADOS[pr.a.ID+'|'+pr.b.ID];}).slice(0,GES_CFG.LIMITE_DUPLICADOS);
var niveles=[
{id:'dup_seguro',titulo:'Duplicados seguros (se arreglan con un botón)',sev:'critica',min:-Infinity,max:Infinity,color:'#1e8449',soloSeguros:true},
{id:'dup_muy_probable',titulo:'Duplicados muy probables',sev:'critica',min:90,max:Infinity,color:'#C4653A'},
{id:'dup_posible',titulo:'Duplicados posibles',sev:'revision',min:65,max:90,color:'var(--blue)'},
];
niveles.forEach(function(nv){
var sub=pares.filter(function(pr){if(nv.soloSeguros)return pr.seguro;if(pr.seguro)return false;return pr.score>=nv.min&&pr.score<nv.max;});
if(!sub.length)return;
cats.push({
id:nv.id,fuente:'dup',grupo:'duplicados',titulo:nv.titulo,color:nv.color,
icono:'fa-user-group',severidad:nv.sev,
descripcion:nv.soloSeguros?'Parejas con el mismo nombre, año de nacimiento real (o mismo ID de FamilySearch) y ninguna incompatibilidad (padres, cónyuges, defunción, sexo). "Arreglar" fusiona la pareja y también a sus padres si están duplicados. Pide confirmación y no se puede deshacer.':'Se comparan personas con el mismo nombre y apellidos. La puntuación sube si coincide el año, los padres, el cónyuge o el lugar, y baja si hay incompatibilidades (se muestran en rojo). Revisa cada pareja antes de fusionar: la acción no se puede deshacer.',
items:sub.map(function(pr){return{tipo:'dup',aId:pr.a.ID,bId:pr.b.ID,score:pr.score,motivos:pr.motivos,conflictos:pr.conflictos||[],seguro:!!pr.seguro,nExtra:(function(){try{var par=dupElegirConservar(pr.a,pr.b);return dupPlanFusion(par[0],par[1]).length-1;}catch(e){return 0;}})(),resA:fichaResumenDup(pr.a),resB:fichaResumenDup(pr.b),nomA:fn(pr.a),nomB:fn(pr.b)};}),
accionMasiva:nv.soloSeguros?{etiqueta:'Arreglar los '+sub.length+' duplicados seguros'}:null
});
});
/* Ramas enteras duplicadas: parejas seguras, muy probables y posibles emparentadas entre sí (padres o cónyuges también duplicados). */
var ramasDup=gesDetectarRamasDup(todos);
if(ramasDup.length)cats.push({
id:'ramas_duplicadas',fuente:'ramas_dup',grupo:'duplicados',
titulo:'Ramas enteras duplicadas',
icono:'fa-sitemap',severidad:'critica',
descripcion:ramasDup.length+' rama(s) formadas por 2 o más parejas emparentadas entre sí (padres o cónyuges también duplicados). Se parte de las parejas de duplicados seguros, muy probables y posibles (las de baja confianza no cuentan) y se añaden sus padres y cónyuges con el mismo nombre (parejas «deducidas»), como hace «Arreglar». Cada tarjeta indica cuántas parejas tiene la rama y cuántas fichas tienen foto o están revisadas. Al fusionar se conserva primero la ficha revisada y, si no, la que tiene foto; si las dos fichas de una pareja tienen foto, tienes que elegir cuál se queda. La marca de revisada nunca se pierde. Pide confirmación y no se puede deshacer.',
items:ramasDup,
accionMasiva:null
});
/* Cónyuges con nombres parecidos: personas con 2 o más cónyuges que parecen la misma persona. */
var conyPar=gesOculto('duplicados')?[]:gesDetectarConyugesParecidos();
if(conyPar.length)cats.push({
id:'conyuges_parecidos',fuente:'conyuges',grupo:'duplicados',
titulo:'Cónyuges con nombres parecidos',
icono:'fa-people-arrows',severidad:'revision',
descripcion:conyPar.length+' caso(s) de una persona con dos o más cónyuges cuyos nombres y apellidos son iguales o casi iguales (probable cónyuge duplicado). Se comparan nombre, primer y segundo apellido tolerando tildes y erratas pequeñas; si falta un segundo apellido se compara solo lo que hay. Los casos con el mismo nombre y sin incompatibilidades salen primero. Puedes fusionar los dos cónyuges en uno (los hijos pasan al conservado) o indicar que son personas distintas.',
items:conyPar,
accionMasiva:null
});
if(!gesOculto('duplicados'))['pre','post'].forEach(function(per){var ffCat=gesFfCategoria(per);if(ffCat)cats.push(ffCat);});
yield cats;
/* §4.3 Completitud: mismas categorias que datosFaltantesCategorias(), salvo las de años,
lugar de nacimiento, padre/madre y foto (esas tres últimas se quitaron del Gestor: son
datos habituales de completar más tarde y no aportaban valor como aviso recurrente). */
(gesOculto('completitud')?[]:datosFaltantesCategorias()).forEach(function(g){
if(/año|anio/i.test(g.titulo))return;
if(g.titulo==='Sin lugar de nacimiento'||g.titulo==='Sin padre ni madre registrados'||g.titulo==='Sin foto')return;
var icono='fa-circle-question';
var t=g.titulo.toLowerCase();
if(t.indexOf('lugar')>=0)icono='fa-location-dot';
else if(t.indexOf('sexo')>=0)icono='fa-venus-mars';
else if(t.indexOf('padre')>=0||t.indexOf('madre')>=0)icono='fa-people-arrows';
else if(t.indexOf('foto')>=0)icono='fa-camera';
cats.push({
id:'falt_'+gesSlug(g.titulo),fuente:'falt',grupo:'completitud',
titulo:g.titulo,icono:icono,severidad:'info',
descripcion:'Fichas con este dato pendiente. Ábrelas para completarlo a mano.',
items:g.personas.map(function(p){return{verId:p.ID,mensaje:'<b>'+esc(fn(p))+'</b> <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'+(getYear(p)!==null?' · '+esc(pdAnioTexto(p)):'')};}),
accionMasiva:null
});
});
/* Huecos en la numeración de ID: números libres dentro del rango ya usado (de 1 al
mayor ID existente), por ejemplo fichas eliminadas en el pasado. Puramente informativo
(no es una inconsistencia): sirve para saber qué ID(s) puede reutilizar el Archivero
al crear una persona nueva. Reutiliza el mismo criterio de "ID numérico puro" que
listaHuecosID(), pero sin el hueco final "siguiente tras el máximo" (ese no está
"saltado", es simplemente el próximo libre). */
var huecosIdGes=(function(){
var usados={},maxUsado=0;
D.forEach(function(p){
var n=parseInt(p.ID,10);
if(!isNaN(n)&&String(n)===String(p.ID).trim()){usados[n]=true;if(n>maxUsado)maxUsado=n;}
});
var r=[];
for(var i=1;i<maxUsado;i++){if(!usados[i])r.push(i);}
return r;
})();
if(huecosIdGes.length)cats.push({
id:'huecos_id',fuente:'huecos',grupo:'otros',
titulo:'Huecos en la numeración de ID',
icono:'fa-list-ol',severidad:'info',
descripcion:huecosIdGes.length+' ID libre(s) dentro del rango ya usado (números que se han saltado, por ejemplo por fichas eliminadas). No es un problema: infórmate aquí de qué ID puedes reutilizar al crear una persona nueva.',
items:huecosIdGes.map(function(n){return{mensaje:'ID <b>'+n+'</b> libre'};}),
accionMasiva:null
});
/* Categoria especifica: sin ningún año, ni siquiera estimable (== contador cmdPendientes).
Usa getYearDesdeSnapshot (no getYear) para que el criterio coincida con el resto del Gestor:
si el snapshot no está cargado (fallo de Drive), esto solo cuenta como "sin año" a quien
tampoco tenga NACA, nunca contradice al año real de la base. */
var sinAnio=D.filter(function(p){return getYearDesdeSnapshot(p)===null;});
if(sinAnio.length)cats.push({
id:'sin_anio_estimable',fuente:'falt',grupo:'completitud',
titulo:'Personas sin ningún año, ni siquiera estimable automáticamente',
icono:'fa-calendar-xmark',severidad:'revision',
descripcion:'No tienen año propio ni dato del que el motor de años estimados pueda deducirlo (islas del grafo o ramas sin ningún año de referencia). Introduce algún dato a mano en la ficha.',
items:sinAnio.map(function(p){return{verId:p.ID,mensaje:'<b>'+esc(fn(p))+'</b> <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'};}),
accionMasiva:null
});
/* Categoria accionable: años estimados pendientes (antes: boton suelto en Investigacion).
Se muestra si el motor nunca se ha ejecutado y hay personas sin año propio; rGes() añade
ademas esta categoria de forma asíncrona cuando el estado de ANOCALC queda pendiente. */
var sinPropio=D.filter(function(p){return getYearReal(p)===null;});
var anocalcCorrido=D.some(function(p){return p.ANOCALC!==undefined&&p.ANOCALC!==null&&p.ANOCALC!=='';});
if(sinPropio.length&&!anocalcCorrido)cats.push(gesCatAnocalc(sinPropio));
/* §4.4 Fallecidos vivos con mas de 100 años (misma logica que marcarFallecidosMayores100).
Usa getYearDesdeSnapshot (no getYear) para que esta categoría quede sincronizada con el mismo
criterio que el resto del Gestor: el año real (NACA) se respeta siempre, y el año estimado es
exclusivamente el que quedó guardado en Drive al pulsar "Recalcular", nunca uno recalculado
aquí mismo con datos que puedan haber cambiado desde entonces. Se excluye a quien el propio
motor ya marcó 'contaminado' (conflicto real con otro familiar: ver gesLimitesDuros): esa
cifra concreta no es de fiar, así que no aporta una alarma de "más de 100 años" fiable, solo
ruido — el conflicto real de fondo ya lo cubre la comprobación "fallecido en la infancia con
descendencia o cónyuge registrados" en el Comprobador de consistencia. */
var anioActual=new Date().getFullYear();
var cents=D.filter(function(p){
if(!isAl(p))return false;
if(p.ANOCALC_CONTAMINADO)return false;
var y=getYearDesdeSnapshot(p);
return y!==null&&(anioActual-y)>100;
});
if(cents.length)cats.push({
id:'fallecidos_100',fuente:'fallecidos',grupo:'otros',
titulo:'Personas vivas con más de 100 años',
icono:'fa-skull',severidad:'revision',
descripcion:'Figuran como vivas pero superan los 100 años según su año de nacimiento o aproximado.',
items:cents.map(function(p){var y=getYearDesdeSnapshot(p);return{verId:p.ID,mensaje:'<b>'+esc(fn(p))+'</b> ('+esc(pdAnioTexto(p))+') · '+esc(String(anioActual-y))+' años'};}),
accionMasiva:{etiqueta:'Marcar todas como fallecidas ('+cents.length+')'}
});
yield cats;
if(!gesOculto('lugares'))cats=cats.concat(gesCategoriasHomogeneidad());
return cats;
}
/* --- Acciones del Gestor --- */
function gesCatPorId(id){
var cat=null;
(GES_CACHE||[]).some(function(c){if(c.id===id){cat=c;return true;}return false;});
return cat;
}
/* Cola común de las acciones del Gestor: reindexa, guarda, registra y repinta el panel, con la
barra de progreso (mostrarProgresoAccion) ya visible desde quien la llama. */
async function gesPersistirYRegistrar(antes,tipoRegistro,textoOk){
var idsTocados=gesIdsTocados(D);
if(GES_DIARIO&&(idsTocados===null||idsTocados.length)){GES_DIARIO=null;try{guardarValorCFG('gesDiario',null);}catch(eD){}}
if(idsTocados===null)await sAll(D);
else if(idsTocados.length)await sPersonas(idsTocados);
rStats();
if(textoOk)toast(textoOk);
try{if(antes){
/* B1b: si solo cambiaron algunas fichas (sin crear ni borrar), el registro compara solo esas. */
var antesReg=antes,despuesReg=D,saltar=false;
if(idsTocados!==null){
if(!idsTocados.length)saltar=true;
else{var setT={};antesReg={};idsTocados.forEach(function(id){setT[String(id)]=1;if(antes[id]!==undefined)antesReg[id]=antes[id];});despuesReg=D.filter(function(p){return setT[String(p.ID)]===1;});}
}
if(!saltar){actualizarProgresoAccion('Registrando el cambio...');await registrarCambiosDesdeSnapshots(antesReg,despuesReg,tipoRegistro);}
}}catch(errReg){}
}
async function gesGuardarYRefrescar(antes,tipoRegistro,textoOk){
bIdx(D);
if(gesDiferirActivo()){
/* Modo «Guardar al final»: se acumula; no se guarda ni se registra todavía. */
if(GES_PEND.n===0){GES_PEND.firmas=GES_FIRMAS||null;GES_PEND.antes=antes||null;}
GES_FIRMAS=null;
GES_PEND.n++;GES_PEND.tipo=tipoRegistro;
rStats();
if(textoOk)toast(textoOk+' (pendiente de guardar)');
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
return;
}
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await gesPersistirYRegistrar(antes,tipoRegistro,textoOk);
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}
/* Correccion individual de una inconsistencia (mismo patron que solucionarInconsistenciaFicha) */
async function gesAplicarItem(catId,idx,iAcc){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it)return;
if(typeof it.aplicar!=='function'&&!(it.acciones&&it.acciones.length))return;
if(typeof iAcc==='number'&&it.acciones&&it.acciones[iAcc]){var accSel=it.acciones[iAcc];
if(accSel.ignorarClave){
/* «Es correcto / No es un error»: no cambia la ficha, se recuerda en este dispositivo (APC_IGNORADOS) */
mostrarProgresoAccion('Guardando...');
try{
await cederPantalla();
APC_IGNORADOS[accSel.ignorarClave]=1;
try{await guardarValorCFG('apcIgnorados',APC_IGNORADOS);}catch(eIg){}
toast('Marcado como correcto: no se volverá a avisar mientras no cambien los datos');
await cederPantalla();
rGesLigero();
}catch(errIg){toast('No se pudo guardar: '+errIg.message,true);}
finally{ocultarProgresoAccion();}
return;
}
it={aplicar:accSel.aplicar};}
if(typeof it.aplicar!=='function')return;
mostrarProgresoAccion('Aplicando la corrección...');
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
if(!it.aplicar())return;
await gesGuardarYRefrescar(antes,'vincular','Corrección aplicada');
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* Accion masiva por categoria: aplica .aplicar una a una, re-detectando en cada paso,
y guarda/registra una sola vez al terminar (igual que hacia solucionarTodasInconsistencias). */
async function gesAccionMasiva(catId){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);
if(!cat||!cat.accionMasiva)return;
if(cat.fuente==='borrar'){await gesBorrarMarcadas();return;}
if(cat.fuente==='sin_enlazar'){await gesMarcarSinEnlazar();return;}
if(cat.fuente==='fallecidos'){
await marcarFallecidosMayores100();
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}finally{ocultarProgresoAccion();}
return;
}
if(cat.fuente==='dup'){await gesArreglarDuplicadosSeguros(cat);return;}
if(cat.fuente==='anocalc'){gesCalcularAnosGes();return;}
if(cat.fuente==='lugares'){gesUnificarTodosNivelA();return;}
if(cat.fuente==='apellidos_var'){gesApeUnificarTodosNivelA();return;}
if(cat.fuente==='integridad_ref'){
var conSolucionInt=cat.items.filter(function(it){return typeof it.aplicar==='function';});
if(!conSolucionInt.length)return;
if(!(await confirmarApp('Se desvincularán automáticamente los '+conSolucionInt.length+' vínculo(s) que apuntan a un ID que ya no existe (el resto de cada ficha no se toca).')))return;
mostrarProgresoAccion('Desvinculando los IDs inexistentes...');
try{
await cederPantalla();
var antesInt=gesAntesSiHaceFalta(D);
var aplicadasInt=0;
conSolucionInt.forEach(function(it){if(it.aplicar())aplicadasInt++;});
if(aplicadasInt){
await gesGuardarYRefrescar(antesInt,'vincular',aplicadasInt+' vínculo(s) corregido(s)');
}else{
toast('No se pudo aplicar ninguna corrección automáticamente',true);
rGesLigero();
}
}catch(err){toast('No se pudo guardar: '+err.message,true);try{rGesLigero();}catch(e2){}}
finally{ocultarProgresoAccion();}
return;
}
if(cat.fuente!=='inc'&&cat.fuente!=='apellidos')return;
/* v2.6: antes, cada corrección de la accion masiva volvia a analizar el arbol entero
(detectarDiscrepanciasApellidos()/detectarInconsistencias() dentro del while, una vez por
cada caso) para no perder de vista los casos que fueran desapareciendo o cambiando de
posicion. Con arboles de varios miles de casos y decenas de miles de fichas eso eran
miles de reanalisis completos seguidos, y el navegador se quedaba colgado sin llegar a
terminar. Ahora se hace UN solo analisis (el que ya trae `cat.items`, calculado al abrir
o refrescar el Gestor) y se aplican de golpe hasta LOTE_MASIVA casos de ese analisis, sin
volver a escanear nada entre medias. Si quedan mas casos de los que caben en un lote, el
boton se puede volver a pulsar: al refrescar el Gestor (rGesLigero) esos casos ya resueltos
habran desaparecido y el siguiente lote empieza por los que quedan. */
var LOTE_MASIVA=cat.loteMasiva||200;
var aplicables=cat.items.filter(function(it){return typeof it.aplicar==='function';});
if(!aplicables.length)return;
var lote=aplicables.slice(0,LOTE_MASIVA);
var restantes=aplicables.length-lote.length;
var msgConfirma='Se aplicarán automáticamente las correcciones seguras de "'+cat.titulo+'" ('
+(restantes?lote.length+' de '+aplicables.length+' caso(s): se hace en lotes de como mucho '+LOTE_MASIVA+' para no bloquear el navegador; pulsa el botón de nuevo después para seguir con el resto':lote.length+' caso(s)')
+'). El resto de posibles inconsistencias no se toca: hay que revisarlas una a una.';
if(!(await confirmarApp(msgConfirma)))return;
mostrarProgresoAccion('Aplicando las correcciones (0 de '+lote.length+')...',0);
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var aplicadas=0;
for(var iLote=0;iLote<lote.length;iLote++){
if(lote[iLote].aplicar())aplicadas++;
if((iLote+1)%20===0||iLote===lote.length-1){
actualizarProgresoAccion('Aplicando las correcciones ('+(iLote+1)+' de '+lote.length+')...',(iLote+1)/lote.length*60);
await cederPantalla();
}
}
if(aplicadas){
await gesGuardarYRefrescar(antes,'vincular',aplicadas+' corrección(es) aplicada(s)'+(restantes?'. Quedan '+restantes+' más: pulsa "'+cat.accionMasiva.etiqueta+'" otra vez para seguir con el siguiente lote.':''));
}else{
toast('No se pudo aplicar ninguna corrección automáticamente',true);
rGesLigero();
}
}catch(err){toast('No se pudo guardar: '+err.message,true);try{rGesLigero();}catch(e2){}}
finally{ocultarProgresoAccion();}
}
/* Fusion de duplicados desde el Gestor (mismo flujo que el antiguo modal, pareja a pareja) */
async function gesFusionarDup(catId,idx,inverso){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='dup')return;
var idMantener=inverso?it.bId:it.aId;
var idEliminar=inverso?it.aId:it.bId;
var pM=PI[idMantener],pE=PI[idEliminar];
if(!pM||!pE){rGesLigero();return;}
if(!(await confirmarApp('Se fusionarán las dos fichas en una sola.\nSe conservará: '+fn(pM)+' (ID '+idMantener+')\nSe eliminará: '+fn(pE)+' (ID '+idEliminar+')\nLos datos vacíos del registro conservado se rellenarán con los del eliminado, y todas sus relaciones (hijos, cónyuge...) pasarán al registro conservado. Esta acción no se puede deshacer.')))return;
mostrarProgresoAccion('Fusionando las dos fichas...');
try{
await cederPantalla();
var antesFusion=gesAntesSiHaceFalta(D);
if(!(await fusionarPersonas(idMantener,idEliminar)))return;
if(cid===idEliminar)cid=idMantener;
await gesGuardarYRefrescar(antesFusion,'fusionar','Fichas fusionadas correctamente');
}catch(err){toast('No se pudo guardar la fusión: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* Arreglar un duplicado "seguro": fusiona la pareja y, antes, a los progenitores que tambien estan duplicados */
async function gesArreglarDup(catId,idx){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='dup')return;
var pa=PI[it.aId],pb=PI[it.bId];
if(!pa||!pb){rGesLigero();return;}
var par=dupElegirConservar(pa,pb);
var plan=dupPlanFusion(par[0],par[1]);
var lineas=plan.map(function(st){return '• '+(st.prog?'(progenitor) ':'')+'Se conserva '+fn(st.k).trim()+' (ID '+st.k.ID+') y se elimina el ID '+st.e.ID;});
if(!(await confirmarApp('Se van a fusionar '+plan.length+' par(es) de fichas:\n'+lineas.join('\n')+'\nLos datos vacíos de la ficha conservada se rellenan con los de la eliminada, y sus relaciones (hijos, cónyuge...) pasan a la conservada. Esta acción no se puede deshacer.')))return;
mostrarProgresoAccion('Fusionando las fichas duplicadas...');
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var n=0,elim={};
for(var i=0;i<plan.length;i++){
var st=plan[i];
if(!PI[st.k.ID]||!PI[st.e.ID])continue;
if(await fusionarPersonas(st.k.ID,st.e.ID)){n++;elim[st.e.ID]=st.k.ID;}
}
if(!n){toast('No se pudo fusionar ninguna pareja',true);rGesLigero();return;}
var guard=0;while(cid&&elim[cid]&&guard++<50)cid=elim[cid];
await gesGuardarYRefrescar(antes,'fusionar',n+' ficha(s) fusionada(s) correctamente');
}catch(err){toast('No se pudo guardar la fusión: '+err.message,true);try{rGesLigero();}catch(e2){}}
finally{ocultarProgresoAccion();}
}
/* Arreglar de golpe todos los duplicados seguros de la lista (por lotes para no bloquear el navegador) */
async function gesArreglarDuplicadosSeguros(cat){
if(!esAdministrador())return;
if(!(await exigirIdentidadGoogle()))return;
var items=cat.items.filter(function(it){return it.tipo==='dup'&&it.seguro;});
if(!items.length)return;
var LOTE=100,lote=items.slice(0,LOTE),restantes=items.length-lote.length;
if(!(GES_LOTE_AUTO||await confirmarApp('Se fusionarán automáticamente '+(restantes?lote.length+' de '+items.length:lote.length)+' pareja(s) de duplicados SEGUROS (sin incompatibilidades), junto con sus padres si también están duplicados. En cada pareja se conserva la ficha con más hijos y datos.'+(restantes?' Se hace en lotes de '+LOTE+': pulsa el botón de nuevo para seguir.':'')+'\nEsta acción no se puede deshacer. Si quieres, descarga antes una copia con Herramientas → Guardar copia.')))return;
mostrarProgresoAccion('Fusionando duplicados seguros (0 de '+lote.length+')...',0);
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var n=0,elim={};
for(var i=0;i<lote.length;i++){
var it=lote[i];
if(!elim[it.aId]&&!elim[it.bId]&&PI[it.aId]&&PI[it.bId]){
var par=dupElegirConservar(PI[it.aId],PI[it.bId]);
var plan=dupPlanFusion(par[0],par[1]);
for(var j=0;j<plan.length;j++){
var st=plan[j];
if(elim[st.e.ID]||elim[st.k.ID])continue;
if(await fusionarPersonas(st.k.ID,st.e.ID,true)){n++;elim[st.e.ID]=st.k.ID;}
}
}
if((i+1)%5===0||i===lote.length-1){
actualizarProgresoAccion('Fusionando duplicados seguros ('+(i+1)+' de '+lote.length+')...',(i+1)/lote.length*60);
await cederPantalla();
}
}
bIdx(D);
if(!n){toast('No se pudo fusionar ninguna pareja',true);rGesLigero();return;}
var guard=0;while(cid&&elim[cid]&&guard++<50)cid=elim[cid];
await gesGuardarYRefrescar(antes,'fusionar',n+' ficha(s) fusionada(s)'+(restantes?'. Quedan '+restantes+' pareja(s) segura(s): pulsa el botón otra vez.':''));
}catch(err){toast('No se pudo guardar: '+err.message,true);try{bIdx(D);rGesLigero();}catch(e2){}}
finally{ocultarProgresoAccion();}
}
async function gesIgnorarDup(catId,idx){
if(gesBloqueadoColab(catId))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='dup')return;
DUP_IGNORADOS[it.aId+'|'+it.bId]=true;
toast('Pareja marcada como no duplicada');
mostrarProgresoAccion('Actualizando el Gestor de datos...');
try{await cederPantalla();rGesLigero();}
finally{ocultarProgresoAccion();}
}
/* --- Ramas enteras duplicadas (Gestor de datos, grupo «Posibles duplicados») ---
   Une las parejas de duplicados SEGUROS, MUY PROBABLES y POSIBLES (puntuación >= 65) que están emparentadas entre sí:
   padre/madre de las dos fichas también duplicados, o cónyuges también duplicados. Cada grupo de 2 o más parejas es una «rama».
   Reglas para respetar la foto y la revisión:
   · En cada pareja se conserva primero la ficha REVISADA; si ninguna o las dos lo están, la que tiene FOTO; si no, la regla de siempre
     (más hijos, más datos, ID menor). La foto de la ficha eliminada pasa a la conservada si esta no tiene (lo hace fusionarPersonas).
   · Si las dos fichas de una pareja tienen foto, NO se decide solo: hay que elegir cuál se conserva antes de poder fusionar.
   · La marca de revisada nunca se pierde: si la ficha eliminada estaba revisada, la conservada queda revisada.
   · Si una ficha aparece en más de una pareja de la rama (ambigüedad), no se puede fusionar de golpe. */
function gesRamaKeepMapa(){GES_UI.ramaKeep=GES_UI.ramaKeep||{};return GES_UI.ramaKeep;}
function gesRamaAbMapa(){GES_UI.ramaAb=GES_UI.ramaAb||{};return GES_UI.ramaAb;}
function gesRamaConservarAuto(a,b){
var ra=a.REVISADA==='1',rb=b.REVISADA==='1';
if(ra!==rb)return ra?[a,b]:[b,a];
var fa=!!tieneFotoP(a),fb=!!tieneFotoP(b);
if(fa!==fb)return fa?[a,b]:[b,a];
return dupElegirConservar(a,b);
}
function gesRamaConservar(pr){
var a=PI[pr.aId],b=PI[pr.bId];
var man=gesRamaKeepMapa()[pr.aId+'|'+pr.bId];
if(man===pr.aId)return [a,b];
if(man===pr.bId)return [b,a];
return gesRamaConservarAuto(a,b);
}
function gesDetectarRamasDup(todos){
var anclas=todos.filter(function(pr){return !DUP_IGNORADOS[pr.a.ID+'|'+pr.b.ID]&&(pr.seguro||pr.score>=65);});
if(!anclas.length)return [];
/* Las parejas seguras y muy probables son las «anclas». A partir de ellas se añaden, igual que hace «Arreglar», las parejas que ELLAS IMPLICAN:
   padre/madre y cónyuges con el mismo nombre en las dos fichas (si dos hijos son la misma persona, sus padres también lo son). Esas parejas
   deducidas suelen tener poca puntuación propia (no tienen padres que comparar) y por eso no salen como seguras; sin ellas la rama se rompería. */
var pares=[],porClave={};
function anadir(a,b,score,seguro,impl){
var k1=a.ID+'|'+b.ID,k2=b.ID+'|'+a.ID;
if(porClave[k1]!==undefined)return porClave[k1];
var i=pares.length;
pares.push({a:a,b:b,score:score,seguro:!!seguro,impl:!!impl});
porClave[k1]=i;porClave[k2]=i;
return i;
}
function implicada(x,y){
if(!x||!y||x.ID===y.ID)return;
if(DUP_IGNORADOS[x.ID+'|'+y.ID]||DUP_IGNORADOS[y.ID+'|'+x.ID])return;
if(normTxt(fn(x))!==normTxt(fn(y)))return;
if(porClave[x.ID+'|'+y.ID]!==undefined)return;
var ev=dupEvaluarPar(x,y);
if(ev.descartado)return;
anadir(x,y,ev.score,ev.seguro,true);
}
anclas.forEach(function(pr){anadir(pr.a,pr.b,pr.score,pr.seguro,false);});
for(var q=0;q<pares.length&&q<20000;q++){
var pr0=pares[q];
['PADRE','MADRE'].forEach(function(c){
var x=pr0.a[c],y=pr0.b[c];
if(!x||!y||x===y)return;
implicada(PI[x],PI[y]);
});
var c1=dupConyuges(pr0.a),c2=dupConyuges(pr0.b);
c1.forEach(function(x){c2.forEach(function(y){implicada(x,y);});});
}
if(pares.length<2)return [];
var jefe=pares.map(function(_,i){return i;});
function raiz(i){while(jefe[i]!==i){jefe[i]=jefe[jefe[i]];i=jefe[i];}return i;}
function unir(i,j){var x=raiz(i),y=raiz(j);if(x!==y)jefe[x]=y;}
var padresDe=pares.map(function(){return {};});
pares.forEach(function(pr,i){
['PADRE','MADRE'].forEach(function(c){
var x=pr.a[c],y=pr.b[c];
if(!x||!y||x===y)return;
var j=porClave[x+'|'+y];
if(j!==undefined&&j!==i){unir(i,j);padresDe[i][j]=true;}
});
var ca=dupConyuges(pr.a),cb=dupConyuges(pr.b);
ca.forEach(function(x){cb.forEach(function(y){
if(x.ID===y.ID)return;
var j=porClave[x.ID+'|'+y.ID];
if(j!==undefined&&j!==i)unir(i,j);
});});
});
var nivel={};
function niv(i,prof){
if(nivel[i]!==undefined)return nivel[i];
nivel[i]=0;
if(prof>300)return 0;
var m=0;
Object.keys(padresDe[i]).forEach(function(j){m=Math.max(m,1+niv(+j,prof+1));});
nivel[i]=m;return m;
}
var cuentaGlobal={};
pares.forEach(function(pr){[pr.a.ID,pr.b.ID].forEach(function(id){cuentaGlobal[id]=(cuentaGlobal[id]||0)+1;});});
var grupos={};
pares.forEach(function(pr,i){var r=raiz(i);(grupos[r]=grupos[r]||[]).push(i);});
var items=[];
Object.keys(grupos).forEach(function(r){
var idxs=grupos[r];
if(idxs.length<2)return;
var ambigua=false;
var lista=idxs.map(function(i){
var pr=pares[i];
[pr.a.ID,pr.b.ID].forEach(function(id){if(cuentaGlobal[id]>1)ambigua=true;});
return{aId:pr.a.ID,bId:pr.b.ID,score:pr.score,seguro:!!pr.seguro,impl:!!pr.impl,nivel:niv(i,0)};
});
lista.sort(function(x,y){return (x.nivel-y.nivel)||(y.score-x.score);});
items.push({tipo:'rama',n:lista.length,ambigua:ambigua,pares:lista});
});
items.sort(function(x,y){return y.n-x.n;});
return items;
}
function gesRamaElegir(sel){
var k=sel.getAttribute('data-key'),m=gesRamaKeepMapa();
if(sel.value)m[k]=sel.value;else delete m[k];
var y=gesScrollY();gesRender();gesScrollTo(y);
}
function gesRenderRama(c,it,idx){
var m=gesRamaKeepMapa(),ab=gesRamaAbMapa();
var conFoto=0,rev=0,choques=0,sinElegir=0,fichas=0;
it.pares.forEach(function(pr){
var a=PI[pr.aId],b=PI[pr.bId];
if(!a||!b)return;
fichas+=2;
if(tieneFotoP(a))conFoto++;if(tieneFotoP(b))conFoto++;
if(a.REVISADA==='1')rev++;if(b.REVISADA==='1')rev++;
if(tieneFotoP(a)&&tieneFotoP(b)){choques++;if(!m[pr.aId+'|'+pr.bId])sinElegir++;}
});
var raiz=it.pares[0],pa=PI[raiz.aId],pb=PI[raiz.bId];
var clave0=raiz.aId+'|'+raiz.bId;
var h='<div class="inc-row"><div class="inc-icon"><i class="fa-solid fa-sitemap"></i></div><div class="inc-msg">';
h+='<span class="inc-tag" style="color:#C4653A">Rama duplicada · '+it.n+' parejas ('+fichas+' fichas)</span><br>';
if(pa&&pb)h+='Empieza en <b>'+esc(fn(pa).trim()||'(sin nombre)')+'</b> (ID '+esc(pa.ID)+' y ID '+esc(pb.ID)+')<br>';
h+='<span style="color:var(--muted);font-size:11px"><i class="fa-solid fa-image"></i> '+conFoto+' ficha(s) con foto · <i class="fa-solid fa-circle-check" style="color:var(--green)"></i> '+rev+' revisada(s)</span><br>';
if(choques)h+='<span style="color:#C4653A;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> '+choques+' pareja(s) con foto en las dos fichas: elige cuál se conserva'+(sinElegir?' ('+sinElegir+' sin elegir)':' (ya elegidas)')+'</span><br>';
if(it.ambigua)h+='<span style="color:#C4653A;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> Alguna ficha aparece en más de una pareja de esta rama: no se puede fusionar de golpe; revísala a mano con «Fichas A | B».</span><br>';
h+='<details data-k="'+escAttr(clave0)+'"'+(ab[clave0]?' open':'')+' ontoggle="gesRamaAbMapa()[this.getAttribute(\'data-k\')]=this.open" style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;font-weight:700">Ver las '+it.n+' parejas</summary><div style="margin-top:6px">';
it.pares.slice(0,300).forEach(function(pr){
var a=PI[pr.aId],b=PI[pr.bId];
if(!a||!b)return;
var key=pr.aId+'|'+pr.bId,foto2=!!(tieneFotoP(a)&&tieneFotoP(b));
var auto=gesRamaConservarAuto(a,b)[0].ID;
function marcas(p){return (tieneFotoP(p)?' <i class="fa-solid fa-image" title="Tiene foto"></i>':'')+(p.REVISADA==='1'?' <i class="fa-solid fa-circle-check" style="color:var(--green)" title="Revisada"></i>':'');}
function lado(p){var y=pdAnioTexto(p);return esc(fn(p).trim()||'(sin nombre)')+(y?' · '+esc(y):'')+' <span style="color:var(--muted)">(ID '+esc(p.ID)+')</span>'+marcas(p);}
var sel=m[key]||'';
h+='<div style="font-size:12px;padding:5px 0;border-top:1px dashed var(--border)">'+(pr.nivel?'<span style="color:var(--muted)">↳ </span>':'')+lado(a)+' <b>≡</b> '+lado(b)+(pr.impl?' <span style="font-size:10px;color:var(--muted)">(deducida: mismo nombre que sus hijos/cónyuge duplicados)</span>':'')+'<br>';
h+='<label style="font-size:11px;color:var(--muted)">Se conserva: <select data-key="'+escAttr(key)+'" onchange="gesRamaElegir(this)" style="font-size:11px;padding:2px 4px;border:1.5px solid '+(foto2&&!sel?'#C4653A':'var(--border)')+';border-radius:4px;background:var(--card);color:inherit">';
h+='<option value=""'+(sel?'':' selected')+'>'+(foto2?'— elegir (las dos tienen foto) —':'Automático (ID '+esc(auto)+')')+'</option>';
h+='<option value="'+escAttr(a.ID)+'"'+(sel===a.ID?' selected':'')+'>ID '+esc(a.ID)+'</option><option value="'+escAttr(b.ID)+'"'+(sel===b.ID?' selected':'')+'>ID '+esc(b.ID)+'</option></select></label></div>';
});
if(it.pares.length>300)h+='<div style="font-size:11px;color:var(--muted);padding:6px 0">… y '+(it.pares.length-300)+' pareja(s) más (se fusionan igualmente con el botón).</div>';
h+='</div></details>';
var bloq=it.ambigua||sinElegir>0;
h+='<div class="inc-actions"><button class="ef-btn" style="padding:4px 10px;font-size:11px;background:'+(bloq?'var(--muted)':'#1e8449')+';border-color:'+(bloq?'var(--muted)':'#1e8449')+'" onclick="gesFusionarRama(\''+c.id+'\','+idx+')"><i class="fa-solid fa-code-merge"></i> Fusionar la rama ('+it.n+')</button>';
if(pa&&pb)h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirDual(\''+safeId(pa.ID)+'\',\''+safeId(pb.ID)+'\')"><i class="fa-solid fa-table-columns"></i> Fichas A | B (inicio)</button>';
h+='</div></div></div>';
return h;
}
async function gesFusionarRama(catId,idx){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat)return;
var it=cat.items[idx];if(!it||it.tipo!=='rama')return;
if(it.ambigua){toast('Alguna ficha aparece en más de una pareja de esta rama: revísala a mano con «Fichas A | B»',true);return;}
var m=gesRamaKeepMapa(),plan=[],sinElegir=0;
it.pares.forEach(function(pr){
var a=PI[pr.aId],b=PI[pr.bId];
if(!a||!b)return;
if(tieneFotoP(a)&&tieneFotoP(b)&&!m[pr.aId+'|'+pr.bId]){sinElegir++;return;}
var kv=gesRamaConservar(pr);
plan.push({k:kv[0],e:kv[1],pr:pr});
});
if(sinElegir){toast('Hay '+sinElegir+' pareja(s) con foto en las dos fichas: elige primero cuál se conserva',true);return;}
if(!plan.length){toast('No hay nada que fusionar',true);return;}
var conFoto=plan.filter(function(s){return tieneFotoP(s.k)||tieneFotoP(s.e);}).length;
var revis=plan.filter(function(s){return s.k.REVISADA==='1'||s.e.REVISADA==='1';}).length;
var fotoPerdida=plan.filter(function(s){return tieneFotoP(s.k)&&tieneFotoP(s.e);}).length;
var lineas=plan.slice(0,12).map(function(s){return '• Se conserva '+(fn(s.k).trim()||'(sin nombre)')+' (ID '+s.k.ID+') y se elimina el ID '+s.e.ID;}).join('\n');
var msg='Se van a fusionar '+plan.length+' pareja(s) de fichas de esta rama:\n'+lineas+(plan.length>12?'\n  … y '+(plan.length-12)+' más':'')+'\n\n'+
'Fotos: '+conFoto+' ficha(s) conservan foto'+(fotoPerdida?' ('+fotoPerdida+' tenían foto en las dos: se queda la de la ficha elegida y la otra no se usa)':'')+'.\n'+
'Revisión: '+revis+' ficha(s) quedan marcadas como revisadas (la marca nunca se pierde).\n\n'+
'Los datos vacíos de la ficha conservada se rellenan con los de la eliminada y sus relaciones (hijos, cónyuge...) pasan a la conservada. Esta acción no se puede deshacer.';
if(!(await confirmarApp(msg,{titulo:'Fusionar la rama',textoAceptar:'Fusionar'})))return;
mostrarProgresoAccion('Fusionando la rama ('+plan.length+' parejas)...',0);
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var n=0,elim={};
for(var i=0;i<plan.length;i++){
var st=plan[i];
if(!PI[st.k.ID]||!PI[st.e.ID]||elim[st.e.ID]||elim[st.k.ID])continue;
var eraRev=st.e.REVISADA==='1';
if(await fusionarPersonas(st.k.ID,st.e.ID,true)){
if(eraRev&&st.k.REVISADA!=='1')st.k.REVISADA='1';
n++;elim[st.e.ID]=st.k.ID;
delete m[st.pr.aId+'|'+st.pr.bId];
}
if((i+1)%5===0||i===plan.length-1){actualizarProgresoAccion('Fusionando la rama ('+(i+1)+' de '+plan.length+')...',(i+1)/plan.length*60);await cederPantalla();}
}
bIdx(D);
if(!n){toast('No se pudo fusionar ninguna pareja',true);rGesLigero();return;}
var guard=0;while(cid&&elim[cid]&&guard++<50)cid=elim[cid];
await gesGuardarYRefrescar(antes,'fusionar',n+' ficha(s) fusionada(s): rama completa');
}catch(err){toast('No se pudo guardar la fusión: '+err.message,true);try{bIdx(D);rGesLigero();}catch(e2){}}
finally{ocultarProgresoAccion();}
}
/* ===== Selección múltiple de fusiones (duplicados, cónyuges parecidos y ramas duplicadas) =====
   En cada caso se marca lo que se quiere hacer (fusionar en A, fusionar en B, «no es duplicado» / «son distintos»,
   o fusionar la rama) y un único botón «Aplicar selección» lo ejecuta todo: UNA confirmación, UN guardado y UNA recarga
   (en lotes de 150 casos para no bloquear el navegador). Los botones de cada caso siguen funcionando como siempre. */
function gesFusEsTipo(it){return !!it&&(it.tipo==='dup'||it.tipo==='conyuges'||it.tipo==='rama');}
function gesFusClave(c,it){
if(it.tipo==='dup')return c.id+'§'+it.aId+'|'+it.bId;
if(it.tipo==='conyuges')return c.id+'§'+it.ownerId+'|'+it.aId+'|'+it.bId;
if(it.tipo==='rama')return c.id+'§R:'+it.pares.map(function(pr){return pr.aId+'|'+pr.bId;}).join(',');
return '';
}
function gesFusPuede(c){
if(!c||c.soloLectura)return false;
var t=c.items&&c.items[0]&&c.items[0].tipo;
if(!gesFusEsTipo(c.items&&c.items[0]))return false;
if(t==='conyuges'&&!esAdministrador())return false;
return true;
}
function gesFusSelHtml(c,it,idx){
if(!gesFusPuede(c))return '';
if(it.tipo==='rama'&&it.ambigua)return '';
var k=GES_UI.fusSel[gesFusClave(c,it)];
function b(op,txt,cls){return '<button type="button" class="ges-fus-op '+(cls||'')+(k===op?' on':'')+'" data-op="'+op+'" onclick="gesFusElegir(\''+c.id+'\','+idx+',\''+op+'\')">'+txt+'</button>';}
var h='<div class="ges-fus-sel"><span>Elegir:</span>';
if(it.tipo==='rama')h+=b('R','Fusionar la rama');
else h+=b('A','Fusionar en A')+b('B','Fusionar en B')+b('N',it.tipo==='conyuges'?'Son personas distintas':'No es duplicado','no');
return h+'</div>';
}
function gesFusBarraHtml(c){
if(!gesFusPuede(c))return '';
var t=c.items[0].tipo;
var rec=(t==='dup')?'<button class="ef-btn ghost" onclick="gesFusMarcarPagina(\''+c.id+'\')" title="Marca en esta página, en los casos sin incompatibilidades, la ficha que el programa conservaría (la de más hijos y datos). Puedes cambiar cualquiera antes de aplicar."><i class="fa-solid fa-list-check"></i> Marcar esta página (ficha recomendada)</button>':'';
return '<div class="ges-lug-barra ges-fus-barra" data-cat="'+c.id+'" id="gesFusBarra_'+c.id+'"><div class="ges-lug-cuenta"></div>'+
'<button class="ef-btn" data-fus-aplicar disabled onclick="gesFusAplicar(\''+c.id+'\')"><i class="fa-solid fa-check-double"></i> Aplicar selección</button>'+
'<button class="ef-btn ghost" data-fus-generar disabled onclick="gesGenerarArchivoCambios(\''+c.id+'\')" title="No cambia ninguna ficha: descarga un archivo de cambios con estas fusiones para revisarlo y aplicarlo después con «Importar archivo de cambios»."><i class="fa-solid fa-file-export"></i> Generar archivo de cambios</button>'+rec+
'<button class="ef-btn ghost" data-fus-limpiar disabled onclick="gesFusLimpiar(\''+c.id+'\')"><i class="fa-solid fa-xmark"></i> Quitar selección</button></div>';
}
function gesFusResumen(c){
var r={fus:0,no:0,ramas:0,total:0},sel=GES_UI.fusSel;
c.items.forEach(function(it){
if(!gesFusEsTipo(it))return;
var v=sel[gesFusClave(c,it)];if(!v)return;
if(v==='N')r.no++;else if(v==='R')r.ramas++;else r.fus++;
});
r.total=r.fus+r.no+r.ramas;
return r;
}
function gesFusActualizarUI(catId){
var c=gesCatPorId(catId);if(!c)return;
var r=gesFusResumen(c);
var b=document.getElementById('gesFusBarra_'+catId);
if(b){
var t=b.querySelector('.ges-lug-cuenta'),partes=[];
if(r.fus)partes.push('<b>'+r.fus+'</b> fusión'+(r.fus===1?'':'es'));
if(r.ramas)partes.push('<b>'+r.ramas+'</b> rama'+(r.ramas===1?'':'s'));
if(r.no)partes.push('<b>'+r.no+'</b> marcado'+(r.no===1?'':'s')+' como no duplicado'+(r.no===1?'':'s'));
if(t)t.innerHTML=r.total?(partes.join(' · ')+' elegido'+(r.total===1?'':'s')):'Marca en cada caso lo que quieras hacer y pulsa «Aplicar selección».';
var ba=b.querySelector('[data-fus-aplicar]');
if(ba){ba.disabled=!r.total;ba.innerHTML='<i class="fa-solid fa-check-double"></i> Aplicar selección'+(r.total?' ('+r.total+')':'');}
var bl=b.querySelector('[data-fus-limpiar]');
if(bl)bl.disabled=!r.total;
var bg=b.querySelector('[data-fus-generar]');
if(bg){var ng=r.fus+r.ramas;bg.disabled=!ng;bg.innerHTML='<i class="fa-solid fa-file-export"></i> Generar archivo de cambios'+(ng?' ('+ng+')':'');}
}
var els=document.querySelectorAll('.ges-fus-item[data-cat="'+catId+'"]');
for(var i=0;i<els.length;i++){
var it=c.items[parseInt(els[i].getAttribute('data-idx'),10)];
var v=it?GES_UI.fusSel[gesFusClave(c,it)]:undefined;
els[i].classList.toggle('sel',!!v);
var ops=els[i].querySelectorAll('.ges-fus-op');
for(var j=0;j<ops.length;j++)ops[j].classList.toggle('on',ops[j].getAttribute('data-op')===v);
}
}
function gesFusActualizarTodo(){
var bs=document.querySelectorAll('.ges-fus-barra');
for(var i=0;i<bs.length;i++)gesFusActualizarUI(bs[i].getAttribute('data-cat'));
}
function gesFusElegir(catId,idx,op){
var c=gesCatPorId(catId);if(!c)return;
var it=c.items[idx];if(!gesFusEsTipo(it))return;
var k=gesFusClave(c,it);
if(GES_UI.fusSel[k]===op)delete GES_UI.fusSel[k];else GES_UI.fusSel[k]=op;
gesFusActualizarUI(catId);
}
function gesFusLimpiar(catId){
var c=gesCatPorId(catId);if(!c)return;
c.items.forEach(function(it){if(gesFusEsTipo(it))delete GES_UI.fusSel[gesFusClave(c,it)];});
gesFusActualizarUI(catId);
}
function gesFusMarcarPagina(catId){
var c=gesCatPorId(catId);if(!c)return;
var tam=gesTam(catId),desde=gesDesde(catId,c.items.length),n=0,conConflicto=0;
c.items.slice(desde,desde+tam).forEach(function(it){
if(it.tipo!=='dup')return;
var k=gesFusClave(c,it);
if(GES_UI.fusSel[k])return;
if(it.conflictos&&it.conflictos.length){conConflicto++;return;}
var pa=PI[it.aId],pb=PI[it.bId];if(!pa||!pb)return;
var par=dupElegirConservar(pa,pb);
GES_UI.fusSel[k]=(String(par[0].ID)===String(it.aId))?'A':'B';
n++;
});
gesFusActualizarUI(catId);
toast(n+' caso(s) marcado(s) con la ficha recomendada'+(conConflicto?'. '+conConflicto+' con incompatibilidades se han dejado sin marcar para que los mires tú':''));
}
async function gesFusAplicar(catId){
if(gesBloqueadoColab(catId))return;
if(!(await exigirIdentidadGoogle()))return;
var cat=gesCatPorId(catId);if(!cat||!gesFusPuede(cat))return;
var esCony=cat.items[0].tipo==='conyuges';
var elegidos=[];
cat.items.forEach(function(it){
if(!gesFusEsTipo(it))return;
var k=gesFusClave(cat,it),v=GES_UI.fusSel[k];
if(v)elegidos.push({it:it,op:v,k:k});
});
if(!elegidos.length)return;
var LOTE=150,lote=elegidos.slice(0,LOTE),restantes=elegidos.length-lote.length;
var fusiones=[],distintos=[],omitidasRama=0;
lote.forEach(function(e){
var it=e.it;
if(e.op==='N'){distintos.push(e);return;}
if(it.tipo==='rama'){
if(it.ambigua){omitidasRama++;return;}
var m=gesRamaKeepMapa(),sinElegir=0,sub=[];
it.pares.forEach(function(pr){
var a=PI[pr.aId],b=PI[pr.bId];
if(!a||!b)return;
if(tieneFotoP(a)&&tieneFotoP(b)&&!m[pr.aId+'|'+pr.bId]){sinElegir++;return;}
var kv=gesRamaConservar(pr);
sub.push({keep:kv[0].ID,del:kv[1].ID,rama:true,pr:pr});
});
if(sinElegir){omitidasRama++;return;}
sub.forEach(function(f){fusiones.push(f);});
return;
}
fusiones.push({keep:(e.op==='B'?it.bId:it.aId),del:(e.op==='B'?it.aId:it.bId)});
});
if(!fusiones.length&&!distintos.length){
toast(omitidasRama?'Las ramas elegidas no se pueden fusionar de golpe (fichas en más de una pareja o parejas con foto en las dos fichas sin elegir cuál se conserva)':'No hay nada que aplicar',true);
return;
}
var lineas=fusiones.slice(0,12).map(function(f){
var pk=PI[f.keep];
return '• Se conserva '+((pk&&fn(pk).trim())||'(sin nombre)')+' (ID '+f.keep+') y se elimina el ID '+f.del;
}).join('\n');
var msg='';
if(fusiones.length)msg+='Se van a fusionar '+fusiones.length+' pareja(s) de fichas:\n'+lineas+(fusiones.length>12?'\n  … y '+(fusiones.length-12)+' más':'')+'\n\nLos datos vacíos de la ficha conservada se rellenan con los de la eliminada y sus relaciones (hijos, cónyuge...) pasan a la conservada. Esta acción no se puede deshacer.';
if(distintos.length)msg+=(msg?'\n\n':'')+'Se marcarán '+distintos.length+' caso(s) como '+(esCony?'personas distintas':'no duplicados')+' (no se toca ninguna ficha; se recuerda hasta que recargues la app).';
if(omitidasRama)msg+='\n\n'+omitidasRama+' rama(s) elegida(s) se omiten: tienen fichas en más de una pareja o parejas con foto en las dos fichas sin elegir cuál se conserva.';
if(restantes)msg+='\n\nSe hace en un lote de '+LOTE+' casos; quedan '+restantes+' elegidos: pulsa «Aplicar selección» otra vez para seguir.';
if(!(await confirmarApp(msg,{titulo:'Aplicar selección',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Aplicando la selección (0 de '+fusiones.length+')...',0);
try{
await cederPantalla();
var antes=gesAntesSiHaceFalta(D);
var n=0,omitidas=0,elim={},keepers={};
for(var i=0;i<fusiones.length;i++){
var f=fusiones[i];
var pk=PI[f.keep],pe=PI[f.del];
if(!pk||!pe||elim[f.del]||elim[f.keep]){omitidas++;}
else{
var eraRev=pe.REVISADA==='1';
if(await fusionarPersonas(f.keep,f.del,true)){
if(f.rama&&eraRev&&pk.REVISADA!=='1')pk.REVISADA='1';
n++;elim[f.del]=f.keep;keepers[f.keep]=1;
if(f.rama)delete gesRamaKeepMapa()[f.pr.aId+'|'+f.pr.bId];
}else omitidas++;
}
if((i+1)%5===0||i===fusiones.length-1){actualizarProgresoAccion('Aplicando la selección ('+(i+1)+' de '+fusiones.length+')...',(i+1)/Math.max(1,fusiones.length)*60);await cederPantalla();}
}
bIdx(D);
if(esCony)Object.keys(keepers).forEach(function(id){gesLimpiarConyugesRepetidos(id);});
distintos.forEach(function(e){
var it=e.it;
if(it.tipo==='conyuges')CONY_IGNORADOS[it.ownerId+'|'+it.aId+'|'+it.bId]=true;
else DUP_IGNORADOS[it.aId+'|'+it.bId]=true;
});
lote.forEach(function(e){delete GES_UI.fusSel[e.k];});
var guard=0;while(cid&&elim[cid]&&guard++<50)cid=elim[cid];
var txt=[];
if(n)txt.push(n+' ficha(s) fusionada(s)');
if(distintos.length)txt.push(distintos.length+' marcado(s) como '+(esCony?'distintos':'no duplicados'));
if(omitidas)txt.push(omitidas+' omitida(s) porque una de sus fichas ya se había fusionado en otra pareja');
if(omitidasRama)txt.push(omitidasRama+' rama(s) omitida(s)');
var textoOk=txt.join(' · ')+(restantes?'. Quedan '+restantes+' elegidos: pulsa «Aplicar selección» otra vez.':'');
if(n){
await gesGuardarYRefrescar(antes,'fusionar',textoOk);
}else{
toast(textoOk||'No se pudo aplicar ninguna fusión',!distintos.length);
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}
}catch(err){
toast('No se pudo guardar: '+err.message,true);
try{bIdx(D);rGesLigero();}catch(e2){}
}
finally{ocultarProgresoAccion();}
}
/* ===== PASO 6b · «Generar archivo de cambios» (Gestor de datos, selección múltiple de fusiones) =====
   Hace lo mismo que «Aplicar selección» (mismas fusiones, mismas reglas de fusionarPersonas) pero SIN tocar
   el árbol, Drive ni las fotos: simula las fusiones sobre copias de las fichas afectadas y escribe la
   diferencia en un archivo con el formato de cambios-arbol.json (usuario «IA», estado «pendiente»;
   primero las ediciones y después las eliminaciones). El Archivero lo revisa y lo aplica con
   «Importar archivo de cambios». Solo hay editar y eliminar: una fusión no crea fichas, así que no
   hace falta reservar IDs.
   LÍMITE CONOCIDO: la foto no viaja en el archivo (FOTO/TIENEFOTO no se registran en los cambios). Si la
   ficha que se elimina tiene foto y la conservada no, el resumen lo avisa: el archivo FOTO/ID.jpg queda
   en Drive como «sin persona» y hay que pasarlo a mano a la ficha conservada. */
var GES_GEN_USUARIO='IA';
var GES_GEN_CAMPOS_RELLENAR=['APROX','MotivoAprox','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','APELLIDO1','APELLIDO2','NOMBRE','PADRE','MADRE','LUGARNAC','LUGARDEF','SEXO','NACD','NACM','NACA','DEFD','DEFM','DEFA','ML1','MF1','ML2','MF2','ML3','MF3','ML4','MF4','ML5','MF5','ML6','MF6','FALLECIDO','FOTO'];
/* Lista de fusiones {keep,del,rama,pr} de la selección de una categoría: la misma que construye gesFusAplicar (sin límite de lote). */
function gesGenPlanDeSeleccion(cat){
var fusiones=[],distintos=0,omitidasRama=0;
cat.items.forEach(function(it){
if(!gesFusEsTipo(it))return;
var op=GES_UI.fusSel[gesFusClave(cat,it)];
if(!op)return;
if(op==='N'){distintos++;return;}
if(it.tipo==='rama'){
if(it.ambigua){omitidasRama++;return;}
var m=gesRamaKeepMapa(),sinElegir=0,sub=[];
it.pares.forEach(function(pr){
var a=PI[pr.aId],b=PI[pr.bId];
if(!a||!b)return;
if(tieneFotoP(a)&&tieneFotoP(b)&&!m[pr.aId+'|'+pr.bId]){sinElegir++;return;}
var kv=gesRamaConservar(pr);
sub.push({keep:kv[0].ID,del:kv[1].ID,rama:true,pr:pr});
});
if(sinElegir){omitidasRama++;return;}
sub.forEach(function(f){fusiones.push(f);});
return;
}
fusiones.push({keep:(op==='B'?it.bId:it.aId),del:(op==='B'?it.aId:it.bId)});
});
return{fusiones:fusiones,distintos:distintos,omitidasRama:omitidasRama};
}
/* Simulador: nada se escribe en D ni en PI. Las fichas que cambian se copian al vuelo (sim.mod). */
function gesSimNuevo(fusiones){
var S={},refs={};
fusiones.forEach(function(f){S[String(f.keep)]=1;S[String(f.del)]=1;});
function anota(id,quien){if(S[id]){(refs[id]=refs[id]||{})[quien]=1;}}
D.forEach(function(x){
var q=String(x.ID);
['PADRE','MADRE'].concat(CAMPOS_CONYUGE).forEach(function(c){var v=x[c];if(typeof v==='string'&&v!=='')anota(v,q);});
});
return{S:S,refs:refs,mod:{},elim:{},fusionadas:[],hoy:new Date().toISOString().slice(0,10),avisoFoto:[],revisadas:0};
}
function gesSimAnota(sim,id,quien){if(typeof id==='string'&&sim.S[id]){(sim.refs[id]=sim.refs[id]||{})[quien]=1;}}
function gesSimVer(sim,id){return sim.elim[id]?null:(sim.mod[id]||PI[id]||null);}
function gesSimEditable(sim,id){
if(sim.elim[id])return null;
if(!sim.mod[id]){var o=PI[id];if(!o)return null;sim.mod[id]=clonarPersona(o);}
return sim.mod[id];
}
/* Réplica de fusionarPersonas() solo con los datos (sin fotos ni Drive). Devuelve true si fusiona. */
function gesSimFusionar(sim,idM,idE){
if(idM===idE)return false;
var pM=gesSimEditable(sim,idM),pE=gesSimVer(sim,idE);
if(!pM||!pE)return false;
var fotoPasa=(!tieneFotoP(pM)&&tieneFotoP(pE));
GES_GEN_CAMPOS_RELLENAR.filter(gesCampoSuelto).forEach(function(c){
var vaM=pM[c],vaE=pE[c];
var vacioM=(vaM===''||vaM===null||vaM===undefined);
var vacioE=(vaE===''||vaE===null||vaE===undefined);
if(vacioM&&!vacioE)pM[c]=vaE;
});
if(fotoPasa){
pM.FOTO_FECHA=pE.FOTO_FECHA||new Date().toISOString();
if(!pM.FOTO_RECON&&pE.FOTO_RECON)pM.FOTO_RECON=pE.FOTO_RECON;
if(!pM.FOTO_BASE&&pE.FOTO_BASE&&String(pE.FOTO_BASE)!==String(idM))pM.FOTO_BASE=pE.FOTO_BASE;
pM.TIENEFOTO='Sí';
sim.avisoFoto.push({keep:idM,del:idE});
}
gesSimAnota(sim,pM.PADRE,idM);gesSimAnota(sim,pM.MADRE,idM);
var etqUnion={};
etiquetasArray(pM).forEach(function(t){etqUnion[t]=true;});
etiquetasArray(pE).forEach(function(t){etqUnion[t]=true;});
pM.ETIQUETAS=Object.keys(etqUnion).join('|');
if(pE.OBSERVACIONES&&pE.OBSERVACIONES.trim()&&pE.OBSERVACIONES.trim()!==(pM.OBSERVACIONES||'').trim()){
pM.OBSERVACIONES=(pM.OBSERVACIONES?pM.OBSERVACIONES+'\n---\n':'')+pE.OBSERVACIONES;
}
pM.OBSERVACIONES=(pM.OBSERVACIONES?pM.OBSERVACIONES+'\n':'')+'[Fusionado con el registro ID '+idE+' el '+sim.hoy+']';
gesFundirFechasYConyuges(pM,pE,idM,idE);
['PADRE','MADRE','M1','M2','M3','M4','M5','M6'].forEach(function(c){gesSimAnota(sim,pM[c],idM);});
/* Quien apuntaba a la ficha eliminada pasa a apuntar a la conservada (padre, madre y cónyuges). */
Object.keys(sim.refs[idE]||{}).forEach(function(q){
if(q===idE||sim.elim[q])return;
var x=gesSimVer(sim,q);
if(!x)return;
var toca=(x.PADRE===idE)||(x.MADRE===idE)||CAMPOS_CONYUGE.some(function(c){return x[c]===idE;});
if(!toca)return;
x=gesSimEditable(sim,q);
if(x.PADRE===idE)x.PADRE=idM;
if(x.MADRE===idE)x.MADRE=idM;
CAMPOS_CONYUGE.forEach(function(c){if(x[c]===idE)x[c]=idM;});
gesSimAnota(sim,idM,q);
});
delete sim.mod[idE];
sim.elim[idE]=idM;
sim.fusionadas.push({keep:idM,del:idE});
gesSimLimpiarConyuges(sim,idM);
return true;
}
/* Réplica de gesLimpiarConyugesRepetidos(): quien tenía a la ficha conservada como cónyuge dos veces se queda con una. */
function gesSimLimpiarConyuges(sim,idK){
Object.keys(sim.refs[idK]||{}).forEach(function(q){
if(sim.elim[q])return;
var x=gesSimVer(sim,q);
if(!x)return;
var n=0;CAMPOS_CONYUGE.forEach(function(c){if(String(x[c]||'')===String(idK))n++;});
if(n<2)return;
x=gesSimEditable(sim,q);
var primero=null;
CAMPOS_CONYUGE.forEach(function(c,i){
if(String(x[c]||'')!==String(idK))return;
var m=i+1;
if(primero===null){primero=m;return;}
if(!x['MF'+primero]&&x['MF'+m])x['MF'+primero]=x['MF'+m];
if(!x['ML'+primero]&&x['ML'+m])x['ML'+primero]=x['ML'+m];
x[c]='';x['MF'+m]='';x['ML'+m]='';
});
});
}
/* Convierte lo simulado en registros del archivo de cambios (editar y eliminar). */
function gesSimRegistros(sim){
var ahora=new Date().toISOString(),usuario=GES_GEN_USUARIO;
function destino(id){var g=0;while(sim.elim[id]&&g++<200)id=sim.elim[id];return id;}
var absorbidas={};
Object.keys(sim.elim).forEach(function(e){var k=destino(e);(absorbidas[k]=absorbidas[k]||[]).push(e);});
function nom(id){var p=PI[id];return p?nombrePersonaSnapshot(p):('ID '+id);}
function num(id){var n=parseInt(id,10);return isNaN(n)?0:n;}
function igual(a,b){return JSON.stringify(a==null?'':a)===JSON.stringify(b==null?'':b);}
var ediciones=[],eliminaciones=[];
Object.keys(sim.mod).sort(function(a,b){return num(a)-num(b);}).forEach(function(id){
if(sim.elim[id])return;
var campos=camposDiferentes(PI[id],sim.mod[id]).filter(function(k){return !igual(k.antes,k.despues);});
if(!campos.length)return;
var ab=absorbidas[id]||[];
var base=construirDescripcion(usuario,'editar',sim.mod[id],campos);
var desc=ab.length?('Fusión de duplicados: se conserva esta ficha y absorbe '+ab.map(function(e){return nom(e)+' (ID '+e+')';}).join(', ')+'. '+base):('Fusión de duplicados: se actualizan los enlaces de esta ficha. '+base);
ediciones.push({tipo:'editar',personaId:String(id),personaNombre:nombrePersonaSnapshot(sim.mod[id]),campos:campos,descripcion:desc});
});
Object.keys(sim.elim).sort(function(a,b){return num(a)-num(b);}).forEach(function(e){
var k=destino(e);
eliminaciones.push({tipo:'eliminar',personaId:String(e),personaNombre:nom(e),campos:[],descripcion:'Fusión de duplicados: se elimina '+nom(e)+' (ID '+e+'), ya unida a '+nom(k)+' (ID '+k+').'});
});
var sello=ahora.slice(0,16).replace(/[-:T]/g,'');
var lista=ediciones.concat(eliminaciones).map(function(r,i){
var n=String(i+1);while(n.length<4)n='0'+n;
return{id:'ia-'+n,fecha:ahora,usuario:usuario,tipo:r.tipo,personaId:r.personaId,personaNombre:r.personaNombre,campos:r.campos,descripcion:r.descripcion,estado:'pendiente',actualizadoEn:ahora};
});
return{registros:lista,ediciones:ediciones.length,eliminaciones:eliminaciones.length,sello:sello};
}
/* Botón «Generar archivo de cambios» de la barra de selección. */
async function gesGenerarArchivoCambios(catId){
if(gesBloqueadoColab(catId))return;
var cat=gesCatPorId(catId);if(!cat||!gesFusPuede(cat))return;
var esCony=cat.items[0].tipo==='conyuges';
var plan=gesGenPlanDeSeleccion(cat);
if(!plan.fusiones.length){
toast(plan.omitidasRama?'Las ramas elegidas no se pueden fusionar de golpe (fichas en más de una pareja o parejas con foto en las dos fichas sin elegir cuál se conserva)':'No hay ninguna fusión elegida: marca «Fusionar en A», «Fusionar en B» o «Fusionar la rama»',true);
return;
}
mostrarProgresoAccion('Preparando el archivo de cambios (0 de '+plan.fusiones.length+')...',0);
var res=null,omitidas=0,sim=null,cerrada=false;
function cerrar(){if(!cerrada){cerrada=true;ocultarProgresoAccion();}}
try{
await cederPantalla();
sim=gesSimNuevo(plan.fusiones);
var keepers={};
for(var i=0;i<plan.fusiones.length;i++){
var f=plan.fusiones[i];
var pk=gesSimVer(sim,f.keep),pe=gesSimVer(sim,f.del);
if(!pk||!pe||sim.elim[f.del]||sim.elim[f.keep]){omitidas++;}
else{
var eraRev=pe.REVISADA==='1';
if(gesSimFusionar(sim,f.keep,f.del)){
keepers[f.keep]=1;
if(eraRev)sim.revisadas++;
if(f.rama&&eraRev){var kk=gesSimEditable(sim,f.keep);if(kk&&kk.REVISADA!=='1')kk.REVISADA='1';}
}else omitidas++;
}
if((i+1)%5===0||i===plan.fusiones.length-1){actualizarProgresoAccion('Preparando el archivo de cambios ('+(i+1)+' de '+plan.fusiones.length+')...',(i+1)/plan.fusiones.length*80);await cederPantalla();}
}
if(esCony)Object.keys(keepers).forEach(function(id){if(!sim.elim[id])gesSimLimpiarConyuges(sim,id);});
res=gesSimRegistros(sim);
}catch(err){cerrar();toast('No se pudo preparar el archivo de cambios: '+err.message,true);return;}
cerrar();
if(!res.registros.length||!sim.fusionadas.length){toast('No ha salido ninguna fusión aplicable (las fichas ya se habían fusionado en otra pareja)',true);return;}
var perdidas=sim.avisoFoto.filter(function(a){return !sim.elim[a.keep];});
var msg='Se va a descargar un archivo con '+res.registros.length+' registros ('+res.ediciones+' ediciones y '+res.eliminaciones+' eliminaciones) que fusionan '+sim.fusionadas.length+' pareja(s) de fichas, en estado «pendiente». NO se ha cambiado ninguna ficha de tu árbol ni se ha escrito nada en Drive.\n\n'
+'Revísalo si quieres (es un JSON de texto) y aplícalo con Herramientas → «Importar archivo de cambios». Esa importación no se puede deshacer: haz antes una copia.';
if(plan.distintos)msg+='\n\nLos '+plan.distintos+' caso(s) marcados como '+(esCony?'«Son personas distintas»':'«No es duplicado»')+' no entran en el archivo (solo se recuerdan en esta pantalla hasta que recargues).';
if(omitidas)msg+='\n\n'+omitidas+' pareja(s) se omiten porque una de sus fichas ya se fusiona en otra pareja de la selección.';
if(plan.omitidasRama)msg+='\n\n'+plan.omitidasRama+' rama(s) elegida(s) se omiten: tienen fichas en más de una pareja o parejas con foto en las dos fichas sin elegir cuál se conserva.';
if(perdidas.length){
msg+='\n\nFOTOS: en '+perdidas.length+' fusión(es) la ficha que se elimina tiene foto y la conservada no. La foto no viaja en el archivo: quedará en Drive como «sin persona coincidente» (IDs: '+perdidas.slice(0,8).map(function(a){return a.del;}).join(', ')+(perdidas.length>8?'…':'')+') y habrá que ponérsela a la ficha conservada a mano. Si prefieres que la foto pase sola, usa «Aplicar selección» en vez del archivo.';
}
if(sim.revisadas)msg+='\n\nREVISADAS: '+sim.revisadas+' ficha(s) que se eliminan estaban marcadas como revisadas'+(plan.fusiones.some(function(f){return f.rama;})?' (en las ramas, la marca pasa a la ficha conservada).':'.');
if(!(await confirmarApp(msg,{titulo:'Generar archivo de cambios',textoAceptar:'Descargar archivo',textoCancelar:'Cancelar'})))return;
try{
var contenido=JSON.stringify({formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:new Date().toISOString(),cambios:res.registros},null,1);
var nombre='cambios-arbol_fusiones_'+res.sello.slice(0,8)+'-'+res.sello.slice(8)+'.json';
var blob=new Blob([contenido],{type:'application/json'});
var url=URL.createObjectURL(blob),a=document.createElement('a');
a.href=url;a.download=nombre;document.body.appendChild(a);a.click();
setTimeout(function(){try{document.body.removeChild(a);URL.revokeObjectURL(url);}catch(e){}},1500);
toast('Archivo «'+nombre+'» descargado: '+res.registros.length+' registros');
}catch(err){toast('No se pudo descargar el archivo: '+err.message,true);}
}

/* Años estimados desde el Gestor: reutiliza el motor por fases con barra de progreso propia */
async function gesCalcularAnosGes(){
if(!esAdministrador())return;
if(!D.length){toast('No hay datos cargados',true);return;}
if(!(await confirmarApp('Se recalculará el año estimado de todas las personas sin ningún año propio, usando las diferencias medias de edad reales de tu propio árbol.\nEsto NUNCA modifica ni sobrescribe un año de nacimiento; solo actualiza el campo separado "año estimado automáticamente" (≈).')))return;
var btn=document.querySelector('[data-masiva="anios_estimados"]');
var wrap=document.getElementById('gesPbAnocalc');
var barra=wrap?wrap.querySelector('.pf'):null;
mostrarProgresoAccion('Calculando los años estimados...',0);
var barraAccionAbierta=true;
function cerrarBarraAccion(){if(barraAccionAbierta){barraAccionAbierta=false;ocultarProgresoAccion();}}
function fase(pct,texto){
actualizarProgresoAccion(texto,typeof pct==='number'?pct:undefined);
if(btn)btn.innerHTML='<i class="fa-solid fa-calculator"></i> '+esc(texto)+' ('+pct+'%)';
if(wrap)wrap.style.display='block';
if(barra)barra.style.width=pct+'%';
}
try{
ejecutarFasesAnosEstimados({
onFase:fase,
onDone:function(cambios,nVaciados){
rStats();
toast((cambios?('Años estimados recalculados: '+cambios+' registro(s) actualizado(s)'):'No hay cambios respecto al último cálculo')+(nVaciados?'; '+nVaciados+' persona(s) sin año estimado por datos familiares contradictorios (vaciadas)':''));
actualizarProgresoAccion('Actualizando el Gestor de datos...',100);
setTimeout(function(){try{rGesLigero();}finally{cerrarBarraAccion();}},30);
},
onError:function(err){
toast('No se pudo guardar los años estimados: '+err.message,true);
try{rGesLigero();}finally{cerrarBarraAccion();}
}
});
}catch(errAnos){cerrarBarraAccion();toast('No se pudo calcular los años estimados: '+errAnos.message,true);}
}
/* Aplicar la unificacion de un grupo de lugares (siempre con confirmacion explicita) */
/* Unificar de una sola vez todos los grupos de Nivel A (solo mayúsculas/tildes/puntuación:
unificación segura, sin ambigüedad sobre si son o no el mismo lugar), con vista previa y una
única confirmación en vez de tener que confirmar grupo a grupo. */
async function gesUnificarTodosNivelA(){
if(!(await exigirIdentidadGoogle()))return;
var grupos=gesDetectarLugares().filter(function(g){return g.nivel==='A';});
if(!grupos.length){toast('No hay grupos de Nivel A pendientes de unificar',true);rGesLigero();return;}
await gesAplicarLugaresCore(grupos.map(function(g){return{g:g,forma:g.canonica};}));
}
/* --- Pintado del panel --- */
/* Por defecto todas las categorías empiezan colapsadas; solo se abren si el
   usuario pulsa su cabecera (gesToggle guarda esa decisión en GES_UI.fuerza). */
function gesEstaAbierta(c){
if(GES_UI.fuerza[c.id]!==undefined)return GES_UI.fuerza[c.id];
return false;
}
function gesToggle(id){
var el=document.querySelector('.ges-cat[data-id="'+id+'"]');
var abierta=!!(el&&el.classList.contains('abierta'));
GES_UI.fuerza[id]=!abierta;
gesRender();
}
/* ===== Navegación por tramos en los listados largos del Gestor =====
Antes solo había «Mostrar más» (100 en 100, siempre desde el principio). Ahora se elige el tamaño del tramo
(100, 200, 300 o 500) y se salta directamente a cualquier tramo (1–300, 301–600...) para no tener que
volver a pasar por lo que ya se ha revisado. Cada categoría recuerda su propio tramo mientras se
está en la pantalla; las selecciones de lugares/apellidos se conservan al cambiar de tramo. */
var GES_TAMS=[100,200,300,500];
function gesTam(id){return GES_UI.tam[id]||GES_CFG.PAGINA_ITEMS;}
function gesDesde(id,total){
var tam=gesTam(id),d=GES_UI.desde[id]||0;
if(d>=total)d=Math.max(0,Math.floor((total-1)/tam)*tam);
if(d<0)d=0;
GES_UI.desde[id]=d;
return d;
}
function gesNavHtml(c,desde,tam,total){
if(total<=GES_CFG.PAGINA_ITEMS)return '';
var id=c.id,hasta=Math.min(desde+tam,total);
var h='<div class="ges-nav"><span>Mostrando <b>'+(desde+1)+'–'+hasta+'</b> de <b>'+total+'</b></span>';
h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px"'+(desde<=0?' disabled':'')+' onclick="gesIrDesde(\''+id+'\','+Math.max(0,desde-tam)+')"><i class="fa-solid fa-chevron-left"></i> Anteriores</button>';
h+='<label>Ir al tramo <select onchange="gesIrDesde(\''+id+'\',parseInt(this.value,10))" aria-label="Elegir tramo">';
for(var k=0;k<total;k+=tam)h+='<option value="'+k+'"'+(k===Math.floor(desde/tam)*tam?' selected':'')+'>'+(k+1)+'–'+Math.min(k+tam,total)+'</option>';
h+='</select></label>';
h+='<label>de <select onchange="gesCambiarTam(\''+id+'\',parseInt(this.value,10))" aria-label="Tamaño del tramo">';
GES_TAMS.forEach(function(t){h+='<option value="'+t+'"'+(t===tam?' selected':'')+'>'+t+'</option>';});
h+='</select> en <b>'+tam+'</b></label>';
h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px"'+(hasta>=total?' disabled':'')+' onclick="gesIrDesde(\''+id+'\','+(desde+tam)+')">Siguientes <i class="fa-solid fa-chevron-right"></i></button>';
return h+'</div>';
}
function gesRepintarCat(id){
gesRender();
var el=document.querySelector('.ges-cat[data-id="'+id+'"]');
gesScrollAEl(el);
}
function gesIrDesde(id,d){
GES_UI.desde[id]=Math.max(0,d||0);
gesRepintarCat(id);
}
function gesCambiarTam(id,t){
if(GES_TAMS.indexOf(t)<0)return;
var d=GES_UI.desde[id]||0;
GES_UI.tam[id]=t;
GES_UI.desde[id]=Math.floor(d/t)*t;
gesRepintarCat(id);
}
function gesRenderItemInc(c,it,idx){
var btnSolucionar=(typeof it.aplicar==='function')?('<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesAplicarItem(\''+c.id+'\','+idx+')"><i class="fa-solid fa-wand-magic-sparkles"></i> Solucionar</button>'):'';
if(it.acciones&&it.acciones.length){btnSolucionar=it.acciones.map(function(a,iAcc){return '<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesAplicarItem(\''+c.id+'\','+idx+','+iAcc+')"><i class="fa-solid fa-wand-magic-sparkles"></i> '+esc(a.etiqueta)+'</button>';}).join('');}
var tagCalc=typeof it.calculado==='boolean'?(it.calculado?'<span class="inc-tag anocalc-tag" style="margin-right:6px"><i class="fa-solid fa-calculator"></i> CALCULADO</span>':'<span class="inc-tag" style="margin-right:6px;color:var(--muted)"><i class="fa-solid fa-pen"></i> INGRESADO</span>'):'';
var marca=it.clave?'<input type="checkbox" style="width:18px;height:18px;margin-right:8px;flex-shrink:0" aria-label="Elegir este caso"'+(GES_MARCA[it.clave]?' checked':'')+' onchange="gesMarcaElegir(this,\''+c.id+'\','+idx+')">':'';
return '<div class="inc-row">'+marca+'<div class="inc-icon"><i class="fa-solid '+(it.icono||'fa-triangle-exclamation')+'"></i></div>'+
'<div class="inc-msg">'+tagCalc+it.mensaje+
'<div class="inc-actions">'+btnSolucionar+
(it.dualAB&&it.verId2?'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" title="Abrir las dos fichas una al lado de la otra: A = la persona, B = su padre" onclick="abrirDual(\''+safeId(it.verId)+'\',\''+safeId(it.verId2)+'\')"><i class="fa-solid fa-table-columns"></i> Fichas A | B</button>':'')+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.verId)+'\')">'+(it.dualAB?'Ver A':'Ver ficha')+'</button>'+
(it.verId2?'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.verId2)+'\')">'+esc(it.dualAB?'Ver B':(it.ver2||'Ver ficha relacionada'))+'</button>':'')+
'</div></div></div>';
}
function gesRenderItemDup(c,it,idx){
var nivel=it.seguro?'SEGURO':(it.score>=90?'Muy probable':(it.score>=65?'Posible':'Baja confianza'));
var colorNivel=it.seguro?'#1e8449':(c.color||'var(--muted)');
var htmlConflictos=(it.conflictos&&it.conflictos.length)?('<span style="color:#C4653A;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> '+esc(it.conflictos.join(' · '))+'</span><br>'):'';
var btnArreglar=it.seguro?('<button class="ef-btn" style="padding:4px 10px;font-size:11px;background:#1e8449;border-color:#1e8449" onclick="gesArreglarDup(\''+c.id+'\','+idx+')"><i class="fa-solid fa-wand-magic-sparkles"></i> Arreglar'+(it.nExtra>0?' (+'+it.nExtra+' padre/madre)':'')+'</button>'):'';
return '<div class="inc-row"><div class="inc-icon"><i class="fa-solid fa-user-group"></i></div>'+
'<div class="inc-msg"><span class="inc-tag" style="color:'+colorNivel+'">'+esc(nivel)+' · '+it.score+' pts</span><br>'+
'<b>'+esc(it.nomA)+'</b> (ID '+esc(it.aId)+') vs <b>'+esc(it.nomB)+'</b> (ID '+esc(it.bId)+')<br>'+
'<span style="color:var(--muted);font-size:11px">'+esc(it.motivos.join(' · '))+'</span><br>'+htmlConflictos+
'<span style="color:var(--muted);font-size:11px">A: '+esc(it.resA)+'</span><br>'+
'<span style="color:var(--muted);font-size:11px">B: '+esc(it.resB)+'</span>'+
'<div class="inc-actions">'+btnArreglar+
'<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesFusionarDup(\''+c.id+'\','+idx+',false)"><i class="fa-solid fa-code-merge"></i> Fusionar en A</button>'+
'<button class="ef-btn" style="padding:4px 10px;font-size:11px" onclick="gesFusionarDup(\''+c.id+'\','+idx+',true)"><i class="fa-solid fa-code-merge"></i> Fusionar en B</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" title="Abrir las dos fichas una al lado de la otra para editarlas y unirlas" onclick="abrirDual(\''+safeId(it.aId)+'\',\''+safeId(it.bId)+'\')"><i class="fa-solid fa-table-columns"></i> Fichas A | B</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.aId)+'\')">Ver A</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.bId)+'\')">Ver B</button>'+
'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="gesIgnorarDup(\''+c.id+'\','+idx+')"><i class="fa-solid fa-eye-slash"></i> No es duplicado</button>'+
'</div></div></div>';
}
function gesRenderItemDef(c,it){
return '<div class="inc-row"><div class="inc-msg">'+it.mensaje+
'<div class="inc-actions"><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(it.verId)+'\')">Ver ficha</button></div>'+
'</div></div>';
}
function gesRenderLugar(g){
var clave=gesGrupoKey(g);
var ids={};
g.variantes.forEach(function(v){v.personas.forEach(function(ref){ids[ref.id]=true;});});
var n=Object.keys(ids).length;
var etiquetas={A:'Nivel A · solo mayúsculas, tildes o puntuación',B:'Nivel B · un lugar es el inicio jerárquico del otro (por comas)',C:'Nivel C · posible errata'};
var sel=GES_UI.lugSel[clave];
var nombreRadio='lg'+(++GES_LUG_RADIO_N);
var h='<div class="ges-lugar'+(sel!==undefined?' sel':'')+'" data-clave="'+escAttr(clave)+'"><span class="ges-nivel">'+etiquetas[g.nivel]+'</span><div style="margin:4px 0 2px">';
g.variantes.forEach(function(v){
var esCan=(g.nivel==='A'&&v.txt===g.canonica);
h+='<label class="ges-opt"><input type="radio" name="'+nombreRadio+'" data-forma="'+escAttr(v.txt)+'"'+(sel===v.txt?' checked':'')+' onclick="gesLugElegir(this)">'+
'<span class="ges-var'+(esCan?' canonica':'')+'">“'+esc(v.txt)+'” <em>×'+v.count+'</em>'+(esCan?' <i class="fa-solid fa-check" style="color:var(--green)"></i> <em>recomendada</em>':'')+'</span></label>';
});
/* Opción «Otra forma»: el usuario escribe su propio lugar. Se guarda en GES_UI.lugSel como cualquier otra forma elegida;
   el texto escrito se recuerda aparte (GES_UI.lugTxt) para que no se pierda al repintar el panel. */
var txtPropio=GES_UI.lugTxt[clave]||'';
var propioMarcado=(sel!==undefined&&txtPropio!==''&&sel===txtPropio&&!g.variantes.some(function(v){return v.txt===sel;}));
h+='<div class="ges-opt ges-opt-propio"><input type="radio" name="'+nombreRadio+'" data-propio="1"'+(propioMarcado?' checked':'')+' onclick="gesLugPropioClick(this)" aria-label="Otra forma (escribir mi propio lugar)">'+
'<span class="ges-var">Otra forma:</span>'+
'<input type="text" class="ges-lug-propio" maxlength="200" placeholder="Escribe tu propio lugar" value="'+escAttr(txtPropio)+'" oninput="gesLugPropioEscribir(this)" aria-label="Escribe tu propio lugar"></div>';
h+='</div><div class="ges-lug-ayuda">Marca la forma correcta o escribe la tuya en «Otra forma» ('+n+' ficha'+(n===1?'':'s')+' en el grupo). Vuelve a pulsar la marcada para quitarla.</div></div>';
return h;
}
function gesLugPropioNormalizar(t){return String(t||'').replace(/\s+/g,' ').trim();}
function gesLugPropioClick(radio){
var cont=radio.closest('.ges-lugar');if(!cont)return;
var clave=cont.getAttribute('data-clave');
var inp=cont.querySelector('.ges-lug-propio');
var val=gesLugPropioNormalizar(inp?inp.value:'');
if(!val){radio.checked=false;if(inp)inp.focus();return;}
if(GES_UI.lugSel[clave]===val){delete GES_UI.lugSel[clave];radio.checked=false;}
else{GES_UI.lugSel[clave]=val;GES_UI.lugTxt[clave]=val;}
gesLugActualizarUI();
}
function gesLugPropioEscribir(inp){
var cont=inp.closest('.ges-lugar');if(!cont)return;
var clave=cont.getAttribute('data-clave');
var radio=cont.querySelector('input[data-propio]');
var val=gesLugPropioNormalizar(inp.value);
var anterior=GES_UI.lugTxt[clave];
if(val){
GES_UI.lugTxt[clave]=val;
GES_UI.lugSel[clave]=val;
if(radio)radio.checked=true;
}else{
delete GES_UI.lugTxt[clave];
/* Solo se quita la selección si lo elegido era el texto propio (no una variante detectada). */
if(anterior!==undefined&&GES_UI.lugSel[clave]===anterior)delete GES_UI.lugSel[clave];
if(radio)radio.checked=false;
}
gesLugActualizarUI();
}
/* ===== Selección múltiple de lugares: el usuario marca en cada grupo la forma que quiere
conservar (GES_UI.lugSel[clave]=forma) y un único botón aplica todas las elegidas a la vez. ===== */
function gesLugBarraHtml(){
return '<div class="ges-lug-barra" id="gesLugBarra"><div class="ges-lug-cuenta"></div>'+
'<button class="ef-btn" data-lug-aplicar disabled onclick="gesAplicarSeleccionLugares()"><i class="fa-solid fa-check-double"></i> Aplicar selección</button>'+
'<button class="ef-btn ghost" onclick="gesLugMarcarNivelA()"><i class="fa-solid fa-list-check"></i> Marcar todos los de Nivel A</button>'+
'<button class="ef-btn ghost" data-lug-limpiar disabled onclick="gesLugLimpiar()"><i class="fa-solid fa-xmark"></i> Quitar selección</button></div>';
}
function gesLugGruposPorClave(){
var m={},cat=gesCatPorId('lugares_no_homogeneos');
if(cat)cat.items.forEach(function(it){
if(!it.grupo)return;
if(!it._clave)it._clave=gesGrupoKey(it.grupo);
m[it._clave]=it.grupo;
});
return m;
}
function gesLugResumenSel(){
var m=gesLugGruposPorClave(),ng=0,ids={};
Object.keys(GES_UI.lugSel).forEach(function(k){
var g=m[k];if(!g)return;
var forma=GES_UI.lugSel[k];
ng++;
g.variantes.forEach(function(v){
if(v.txt===forma)return;
v.personas.forEach(function(ref){ids[ref.id]=true;});
});
});
return{grupos:ng,fichas:Object.keys(ids).length};
}
function gesLugActualizarUI(){
var r=gesLugResumenSel();
var b=document.getElementById('gesLugBarra');
if(b){
var t=b.querySelector('.ges-lug-cuenta');
if(t)t.innerHTML=r.grupos?('<b>'+r.grupos+'</b> grupo'+(r.grupos===1?'':'s')+' elegido'+(r.grupos===1?'':'s')+' · <b>'+r.fichas+'</b> ficha'+(r.fichas===1?'':'s')+' se modificarán'):'Marca en cada grupo la forma correcta y pulsa «Aplicar selección».';
var ba=b.querySelector('[data-lug-aplicar]');
if(ba){ba.disabled=!r.grupos;ba.innerHTML='<i class="fa-solid fa-check-double"></i> Aplicar selección'+(r.grupos?' ('+r.grupos+')':'');}
var bl=b.querySelector('[data-lug-limpiar]');
if(bl)bl.disabled=!r.grupos;
}
var els=document.querySelectorAll('.ges-lugar[data-clave]');
for(var i=0;i<els.length;i++)els[i].classList.toggle('sel',GES_UI.lugSel[els[i].getAttribute('data-clave')]!==undefined);
}
function gesLugElegir(inp){
var cont=inp.closest('.ges-lugar');if(!cont)return;
var clave=cont.getAttribute('data-clave'),forma=inp.getAttribute('data-forma');
if(GES_UI.lugSel[clave]===forma){delete GES_UI.lugSel[clave];inp.checked=false;}
else GES_UI.lugSel[clave]=forma;
gesLugActualizarUI();
}
function gesLugRepintar(){
var y=gesScrollY();
gesRender();
gesScrollTo(y);
}
function gesLugMarcarNivelA(){
var m=gesLugGruposPorClave(),n=0;
Object.keys(m).forEach(function(k){var g=m[k];if(g.nivel==='A'&&g.canonica){GES_UI.lugSel[k]=g.canonica;n++;}});
if(!n){toast('No hay grupos de Nivel A pendientes',true);return;}
gesLugRepintar();
}
function gesLugLimpiar(){
GES_UI.lugSel={};
GES_UI.lugTxt={};
gesLugRepintar();
}
/* Núcleo común: aplica una lista [{g:grupo,forma:texto}] de una sola vez. Una única confirmación,
una única reindexación, un guardado parcial SOLO de las fichas tocadas (sPersonas) y un único
registro de cambios, en vez de repetir todo eso (con reescritura completa de la base) por grupo. */
async function gesAplicarLugaresCore(elegidos){
var cambios=[],idsVistos={},idsLista=[],resumen=[];
elegidos.forEach(function(e){
if(!e.forma||!String(e.forma).trim())return;
var idsG={};
e.g.variantes.forEach(function(v){
if(v.txt===e.forma)return;
v.personas.forEach(function(ref){
if(!PI[ref.id])return;
cambios.push({id:ref.id,campo:ref.campo,forma:e.forma});
idsG[ref.id]=true;
if(!idsVistos[ref.id]){idsVistos[ref.id]=true;idsLista.push(ref.id);}
});
});
resumen.push({g:e.g,forma:e.forma,n:Object.keys(idsG).length});
});
if(!cambios.length){toast('No hay nada que cambiar con la selección actual',true);return;}
var preview=resumen.slice(0,12).map(function(r){
return '  · '+r.g.variantes.map(function(v){return '"'+v.txt+'"';}).join(' / ')+'  →  "'+r.forma+'" ('+r.n+' ficha'+(r.n===1?'':'s')+')';
}).join('\n');
var extra=resumen.length>12?('\n  … y '+(resumen.length-12)+' grupo(s) más'):'';
if(!(GES_LOTE_AUTO||await confirmarApp('Se unificarán '+resumen.length+' grupo(s) de lugares, modificando '+idsLista.length+' ficha(s) en total:\n\n'+preview+extra,{titulo:'Aplicar unificación de lugares',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Unificando lugares en '+idsLista.length+' ficha(s)...');
try{
await cederPantalla();
var antes=idsLista.map(function(id){return clonarPersona(PI[id]);});
cambios.forEach(function(c){PI[c.id][c.campo]=c.forma;});
bIdx(D);
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await sPersonas(idsLista);
await gesDiarioGuardar('lugares',antes,idsLista);
rStats();
toast('Lugares unificados: '+resumen.length+' grupo(s), '+idsLista.length+' ficha(s) actualizada(s)');
try{
actualizarProgresoAccion('Registrando el cambio...');
await registrarCambiosDesdeSnapshots(antes,idsLista.map(function(id){return PI[id];}),'editar');
}catch(errReg){}
resumen.forEach(function(r){var k=gesGrupoKey(r.g);delete GES_UI.lugSel[k];delete GES_UI.lugTxt[k];});
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
async function gesAplicarSeleccionLugares(){
if(!(await exigirIdentidadGoogle()))return;
var elegidos=[];
gesDetectarLugares().forEach(function(g){
var f=GES_UI.lugSel[gesGrupoKey(g)];
if(f!==undefined)elegidos.push({g:g,forma:f});
});
if(!elegidos.length){toast('No hay ningún grupo elegido',true);return;}
await gesAplicarLugaresCore(elegidos);
}
/* ===== Apellidos con escritura no homogénea: panel, selección múltiple y aplicación =====
Misma mecánica que los lugares (una forma elegida por grupo en GES_UI.apeSel + un único botón que
aplica todas las elegidas), con clases e identificadores propios para no mezclarse con ellos. */
var GES_APE_RADIO_N=0;
function gesRenderApellido(g){
var clave=g.clave;
var ids={};
g.variantes.forEach(function(v){v.personas.forEach(function(ref){ids[ref.id]=true;});});
var n=Object.keys(ids).length;
var etiquetas={A:'Nivel A · solo mayúsculas, tildes, puntuación o espacios',C:'Nivel C · posible errata de una letra (revisa antes de aplicar)'};
var sel=GES_UI.apeSel[clave];
var nombreRadio='ap'+(++GES_APE_RADIO_N);
var h='<div class="ges-ape'+(sel!==undefined?' sel':'')+'" data-clave="'+escAttr(clave)+'"><span class="ges-nivel">'+etiquetas[g.nivel]+'</span><div style="margin:4px 0 2px">';
g.variantes.forEach(function(v){
var esRec=(v.txt===g.recomendada);
h+='<label class="ges-opt"><input type="radio" name="'+nombreRadio+'" data-forma="'+escAttr(v.txt)+'"'+(sel===v.txt?' checked':'')+' onclick="gesApeElegir(this)">'+
'<span class="ges-var'+(esRec?' canonica':'')+'">“'+esc(v.txt)+'” <em>×'+v.count+'</em>'+(esRec?' <i class="fa-solid fa-check" style="color:var(--green)"></i> <em>recomendada</em>':'')+'</span></label>';
if(v.votos>0)h+='<div class="ges-lug-ayuda" style="margin:0 0 2px 30px">Así lo escribe el padre o la madre de '+v.votos+' ficha'+(v.votos===1?'':'s')+' con otra grafía.</div>';
if(v.count<=3){
var ejemplos=[],vistos={};
v.personas.forEach(function(ref){
if(vistos[ref.id]||ejemplos.length>=3)return;
if(!puedeVerPersona(ref.id))return; /* persona viva fuera del alcance del perfil: no se muestra su nombre */
vistos[ref.id]=1;
var p=PI[ref.id];
if(p)ejemplos.push('<button class="ef-btn ghost" style="padding:2px 8px;font-size:10px;margin:2px 4px 2px 0" onclick="abrirFichaEnPestana(\''+safeId(ref.id)+'\')">'+esc(fn(p).replace(/\s+/g,' ').trim())+' · ID '+esc(ref.id)+'</button>');
});
if(ejemplos.length)h+='<div style="margin:0 0 2px 30px">'+ejemplos.join('')+'</div>';
}
});
var txtPropio=GES_UI.apeTxt[clave]||'';
var propioMarcado=(sel!==undefined&&txtPropio!==''&&sel===txtPropio&&!g.variantes.some(function(v){return v.txt===sel;}));
h+='<div class="ges-opt ges-opt-propio"><input type="radio" name="'+nombreRadio+'" data-propio="1"'+(propioMarcado?' checked':'')+' onclick="gesApePropioClick(this)" aria-label="Otra forma (escribir mi propio apellido)">'+
'<span class="ges-var">Otra forma:</span>'+
'<input type="text" class="ges-lug-propio" maxlength="120" placeholder="Escribe tu propio apellido" value="'+escAttr(txtPropio)+'" oninput="gesApePropioEscribir(this)" aria-label="Escribe tu propio apellido"></div>';
h+='</div><div class="ges-lug-ayuda">Marca la forma correcta o escribe la tuya en «Otra forma» ('+n+' ficha'+(n===1?'':'s')+' en el grupo). Vuelve a pulsar la marcada para quitarla.'+(g.nivel==='C'?' Pulsa el nombre de una persona para ver su ficha y comprobar si de verdad es el mismo apellido.':'')+'</div></div>';
return h;
}
function gesApeNormalizar(t){return String(t||'').replace(/\s+/g,' ').trim();}
function gesApePropioClick(radio){
var cont=radio.closest('.ges-ape');if(!cont)return;
var clave=cont.getAttribute('data-clave');
var inp=cont.querySelector('.ges-lug-propio');
var val=gesApeNormalizar(inp?inp.value:'');
if(!val){radio.checked=false;if(inp)inp.focus();return;}
if(GES_UI.apeSel[clave]===val){delete GES_UI.apeSel[clave];radio.checked=false;}
else{GES_UI.apeSel[clave]=val;GES_UI.apeTxt[clave]=val;}
gesApeActualizarUI();
}
function gesApePropioEscribir(inp){
var cont=inp.closest('.ges-ape');if(!cont)return;
var clave=cont.getAttribute('data-clave');
var radio=cont.querySelector('input[data-propio]');
var val=gesApeNormalizar(inp.value);
var anterior=GES_UI.apeTxt[clave];
if(val){
GES_UI.apeTxt[clave]=val;
GES_UI.apeSel[clave]=val;
if(radio)radio.checked=true;
}else{
delete GES_UI.apeTxt[clave];
if(anterior!==undefined&&GES_UI.apeSel[clave]===anterior)delete GES_UI.apeSel[clave];
if(radio)radio.checked=false;
}
gesApeActualizarUI();
}
function gesApeBarraHtml(){
return '<div class="ges-lug-barra" id="gesApeBarra"><div class="ges-lug-cuenta"></div>'+
'<button class="ef-btn" data-ape-aplicar disabled onclick="gesApeAplicarSeleccion()"><i class="fa-solid fa-check-double"></i> Aplicar selección</button>'+
'<button class="ef-btn ghost" onclick="gesApeMarcarNivelA()"><i class="fa-solid fa-list-check"></i> Marcar todos los de Nivel A</button>'+
'<button class="ef-btn ghost" data-ape-limpiar disabled onclick="gesApeLimpiar()"><i class="fa-solid fa-xmark"></i> Quitar selección</button></div>';
}
function gesApeGruposPorClave(){
var m={},cat=gesCatPorId('apellidos_no_homogeneos');
if(cat)cat.items.forEach(function(it){if(it.grupo)m[it.grupo.clave]=it.grupo;});
return m;
}
/* Fichas distintas de un grupo cuyo apellido cambiaría si se elige `forma` */
function gesApeFichasQueCambian(g,forma){
var ids={};
g.variantes.forEach(function(v){
v.personas.forEach(function(ref){
var p=PI[ref.id];
if(p&&String(p[ref.campo]||'')!==forma)ids[ref.id]=true;
});
});
return Object.keys(ids);
}
function gesApeResumenSel(){
var m=gesApeGruposPorClave(),ng=0,ids={};
Object.keys(GES_UI.apeSel).forEach(function(k){
var g=m[k];if(!g)return;
ng++;
gesApeFichasQueCambian(g,GES_UI.apeSel[k]).forEach(function(id){ids[id]=true;});
});
return{grupos:ng,fichas:Object.keys(ids).length};
}
function gesApeActualizarUI(){
var r=gesApeResumenSel();
var b=document.getElementById('gesApeBarra');
if(b){
var t=b.querySelector('.ges-lug-cuenta');
if(t)t.innerHTML=r.grupos?('<b>'+r.grupos+'</b> grupo'+(r.grupos===1?'':'s')+' elegido'+(r.grupos===1?'':'s')+' · <b>'+r.fichas+'</b> ficha'+(r.fichas===1?'':'s')+' se modificarán'):'Marca en cada grupo la forma correcta y pulsa «Aplicar selección».';
var ba=b.querySelector('[data-ape-aplicar]');
if(ba){ba.disabled=!r.grupos;ba.innerHTML='<i class="fa-solid fa-check-double"></i> Aplicar selección'+(r.grupos?' ('+r.grupos+')':'');}
var bl=b.querySelector('[data-ape-limpiar]');
if(bl)bl.disabled=!r.grupos;
}
var els=document.querySelectorAll('.ges-ape[data-clave]');
for(var i=0;i<els.length;i++)els[i].classList.toggle('sel',GES_UI.apeSel[els[i].getAttribute('data-clave')]!==undefined);
}
function gesApeElegir(inp){
var cont=inp.closest('.ges-ape');if(!cont)return;
var clave=cont.getAttribute('data-clave'),forma=inp.getAttribute('data-forma');
if(GES_UI.apeSel[clave]===forma){delete GES_UI.apeSel[clave];inp.checked=false;}
else GES_UI.apeSel[clave]=forma;
gesApeActualizarUI();
}
function gesApeRepintar(){
var y=gesScrollY();
gesRender();
gesScrollTo(y);
}
function gesApeMarcarNivelA(){
var m=gesApeGruposPorClave(),n=0;
Object.keys(m).forEach(function(k){var g=m[k];if(g.nivel==='A'&&g.recomendada){GES_UI.apeSel[k]=g.recomendada;n++;}});
if(!n){toast('No hay grupos de Nivel A pendientes',true);return;}
gesApeRepintar();
}
function gesApeLimpiar(){
GES_UI.apeSel={};
GES_UI.apeTxt={};
gesApeRepintar();
}
/* Núcleo común: aplica una lista [{g:grupo,forma:texto}] de una sola vez. Una única confirmación,
una única reindexación, un guardado parcial SOLO de las fichas tocadas (sPersonas) y un único registro
de cambios. Se compara ficha a ficha con el valor guardado (así también se arreglan espacios sobrantes). */
async function gesApeAplicarCore(elegidos){
var cambios=[],idsVistos={},idsLista=[],resumen=[];
elegidos.forEach(function(e){
var forma=gesApeNormalizar(e.forma);
if(!forma)return;
var idsG={};
e.g.variantes.forEach(function(v){
v.personas.forEach(function(ref){
var p=PI[ref.id];
if(!p)return;
if(String(p[ref.campo]||'')===forma)return;
cambios.push({id:ref.id,campo:ref.campo,forma:forma});
idsG[ref.id]=true;
if(!idsVistos[ref.id]){idsVistos[ref.id]=true;idsLista.push(ref.id);}
});
});
resumen.push({g:e.g,forma:forma,n:Object.keys(idsG).length});
});
if(!cambios.length){toast('No hay nada que cambiar con la selección actual',true);return;}
var preview=resumen.slice(0,12).map(function(r){
return '  · '+r.g.variantes.map(function(v){return '"'+v.txt+'"';}).join(' / ')+'  →  "'+r.forma+'" ('+r.n+' ficha'+(r.n===1?'':'s')+')';
}).join('\n');
var extra=resumen.length>12?('\n  … y '+(resumen.length-12)+' grupo(s) más'):'';
if(!(GES_LOTE_AUTO||await confirmarApp('Se unificarán '+resumen.length+' grupo(s) de apellidos, modificando '+idsLista.length+' ficha(s) en total:\n\n'+preview+extra,{titulo:'Aplicar unificación de apellidos',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Unificando apellidos en '+idsLista.length+' ficha(s)...');
try{
await cederPantalla();
var antes=idsLista.map(function(id){return clonarPersona(PI[id]);});
cambios.forEach(function(c){PI[c.id][c.campo]=c.forma;});
bIdx(D);
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await sPersonas(idsLista);
await gesDiarioGuardar('apellidos',antes,idsLista);
rStats();
toast('Apellidos unificados: '+resumen.length+' grupo(s), '+idsLista.length+' ficha(s) actualizada(s)');
try{
actualizarProgresoAccion('Registrando el cambio...');
await registrarCambiosDesdeSnapshots(antes,idsLista.map(function(id){return PI[id];}),'editar');
}catch(errReg){}
resumen.forEach(function(r){delete GES_UI.apeSel[r.g.clave];delete GES_UI.apeTxt[r.g.clave];});
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
async function gesApeAplicarSeleccion(){
if(!(await exigirIdentidadGoogle()))return;
var elegidos=[];
gesDetectarApellidos().forEach(function(g){
var f=GES_UI.apeSel[g.clave];
if(f!==undefined)elegidos.push({g:g,forma:f});
});
if(!elegidos.length){toast('No hay ningún grupo elegido',true);return;}
await gesApeAplicarCore(elegidos);
}
/* Unifica de una sola vez todos los grupos de Nivel A con su forma recomendada (con vista previa y una
única confirmación). El Nivel C nunca se aplica en bloque: hay que elegirlo grupo a grupo. */
async function gesApeUnificarTodosNivelA(){
if(!(await exigirIdentidadGoogle()))return;
var grupos=gesDetectarApellidos().filter(function(g){return g.nivel==='A';});
if(!grupos.length){toast('No hay grupos de Nivel A pendientes de unificar',true);rGesLigero();return;}
await gesApeAplicarCore(grupos.map(function(g){return{g:g,forma:g.recomendada};}));
}
/* ===== Posible errata en apellido heredado de un progenitor: selección múltiple =====
Misma mecánica que lugares y apellidos: en cada caso se marca la grafía correcta (la de la persona, la del
progenitor u otra escrita a mano) en GES_UI.errSel[clave] y un único botón aplica todas las elegidas a la vez.
La grafía elegida se deja IGUAL en la persona y en su padre/madre (solo se modifica a quien la tenga distinta). */
var GES_ERR_RADIO_N=0;
function gesErrNormalizar(t){return String(t||'').replace(/\s+/g,' ').trim();}
function gesRenderErrata(it){
var e=it.errata,clave=e.clave,pp=PI[e.pid],pg=PI[e.progId];
if(!pp||!pg)return gesRenderItemDef(null,it);
var sel=GES_UI.errSel[clave],nr='er'+(++GES_ERR_RADIO_N);
var campoTxt=etiquetaCampoApellido(e.campoPropio),campoProgTxt=etiquetaCampoApellido(e.campoProg).toLowerCase();
var h='<div class="ges-err'+(sel!==undefined?' sel':'')+'" data-clave="'+escAttr(clave)+'"><span class="ges-nivel">Posible errata · '+esc(campoTxt)+'</span>';
h+='<div style="font-size:13px;margin:2px 0 6px"><b>'+esc(fn(pp))+'</b> (ID '+esc(e.pid)+') · su '+esc(e.rel)+': <b>'+esc(fn(pg))+'</b> (ID '+esc(e.progId)+')</div><div style="margin:4px 0 2px">';
h+='<label class="ges-opt"><input type="radio" name="'+nr+'" data-forma="'+escAttr(e.deProg)+'"'+(sel===e.deProg?' checked':'')+' onclick="gesErrElegir(this)"><span class="ges-var">“'+esc(e.deProg)+'” <em>como lo escribe su '+esc(e.rel)+' ('+esc(campoProgTxt)+') · se cambia la persona</em></span></label>';
h+='<label class="ges-opt"><input type="radio" name="'+nr+'" data-forma="'+escAttr(e.propio)+'"'+(sel===e.propio?' checked':'')+' onclick="gesErrElegir(this)"><span class="ges-var">“'+esc(e.propio)+'” <em>como lo escribe la persona ('+esc(campoTxt.toLowerCase())+') · se cambia su '+esc(e.rel)+'</em></span></label>';
var txtPropio=GES_UI.errTxt[clave]||'';
var propioMarcado=(sel!==undefined&&txtPropio!==''&&sel===txtPropio&&sel!==e.deProg&&sel!==e.propio);
h+='<div class="ges-opt ges-opt-propio"><input type="radio" name="'+nr+'" data-propio="1"'+(propioMarcado?' checked':'')+' onclick="gesErrPropioClick(this)" aria-label="Otra forma (escribir mi propio apellido)"><span class="ges-var">Otra forma:</span><input type="text" class="ges-lug-propio" maxlength="120" placeholder="Escribe tu propio apellido" value="'+escAttr(txtPropio)+'" oninput="gesErrPropioEscribir(this)" aria-label="Escribe tu propio apellido"></div>';
h+='</div><div class="ges-lug-ayuda">Marca la grafía correcta: se dejará igual en los dos. Vuelve a pulsar la marcada para quitarla.</div>';
h+='<div class="inc-actions" style="margin-top:6px"><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(e.pid)+'\')">Ver ficha</button><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(e.progId)+'\')">Ver '+esc(e.rel)+'</button></div></div>';
return h;
}
function gesErrBarraHtml(){
return '<div class="ges-lug-barra" id="gesErrBarra"><div class="ges-lug-cuenta"></div>'+
'<button class="ef-btn" data-err-aplicar disabled onclick="gesErrAplicarSeleccion()"><i class="fa-solid fa-check-double"></i> Aplicar selección</button>'+
'<button class="ef-btn ghost" onclick="gesErrMarcarTodos(\'prog\')"><i class="fa-solid fa-list-check"></i> Marcar todos con la grafía del progenitor</button>'+
'<button class="ef-btn ghost" onclick="gesErrMarcarTodos(\'persona\')"><i class="fa-solid fa-list-check"></i> Marcar todos con la grafía de la persona</button>'+
'<button class="ef-btn ghost" data-err-limpiar disabled onclick="gesErrLimpiar()"><i class="fa-solid fa-xmark"></i> Quitar selección</button></div>';
}
function gesErrCasosPorClave(){
var m={},cat=gesCatPorId('ape_'+gesSlug('Posible errata en apellido heredado de un progenitor'));
if(cat)cat.items.forEach(function(it){if(it.errata)m[it.errata.clave]=it.errata;});
return m;
}
/* Fichas que cambiarían si en este caso se elige `forma` (persona y/o progenitor, solo las que la tengan distinta) */
function gesErrFichasQueCambian(e,forma){
var r=[],pp=PI[e.pid],pg=PI[e.progId];
if(pp&&String(pp[e.campoPropio]||'')!==forma)r.push(e.pid);
if(pg&&String(pg[e.campoProg]||'')!==forma)r.push(e.progId);
return r;
}
function gesErrResumenSel(){
var m=gesErrCasosPorClave(),nc=0,ids={};
Object.keys(GES_UI.errSel).forEach(function(k){var e=m[k];if(!e)return;nc++;gesErrFichasQueCambian(e,GES_UI.errSel[k]).forEach(function(id){ids[id]=true;});});
return{casos:nc,fichas:Object.keys(ids).length};
}
function gesErrActualizarUI(){
var r=gesErrResumenSel(),b=document.getElementById('gesErrBarra');
if(b){
var t=b.querySelector('.ges-lug-cuenta');
if(t)t.innerHTML=r.casos?('<b>'+r.casos+'</b> caso'+(r.casos===1?'':'s')+' elegido'+(r.casos===1?'':'s')+' · <b>'+r.fichas+'</b> ficha'+(r.fichas===1?'':'s')+' se modificarán'):'Marca en cada caso la grafía correcta y pulsa «Aplicar selección».';
var ba=b.querySelector('[data-err-aplicar]');
if(ba){ba.disabled=!r.casos;ba.innerHTML='<i class="fa-solid fa-check-double"></i> Aplicar selección'+(r.casos?' ('+r.casos+')':'');}
var bl=b.querySelector('[data-err-limpiar]');
if(bl)bl.disabled=!r.casos;
}
var els=document.querySelectorAll('.ges-err[data-clave]');
for(var i=0;i<els.length;i++)els[i].classList.toggle('sel',GES_UI.errSel[els[i].getAttribute('data-clave')]!==undefined);
}
function gesErrElegir(inp){
var cont=inp.closest('.ges-err');if(!cont)return;
var clave=cont.getAttribute('data-clave'),forma=inp.getAttribute('data-forma');
if(GES_UI.errSel[clave]===forma){delete GES_UI.errSel[clave];inp.checked=false;}
else GES_UI.errSel[clave]=forma;
gesErrActualizarUI();
}
function gesErrPropioClick(radio){
var cont=radio.closest('.ges-err');if(!cont)return;
var clave=cont.getAttribute('data-clave'),inp=cont.querySelector('.ges-lug-propio');
var val=gesErrNormalizar(inp?inp.value:'');
if(!val){radio.checked=false;if(inp)inp.focus();return;}
if(GES_UI.errSel[clave]===val){delete GES_UI.errSel[clave];radio.checked=false;}
else{GES_UI.errSel[clave]=val;GES_UI.errTxt[clave]=val;}
gesErrActualizarUI();
}
function gesErrPropioEscribir(inp){
var cont=inp.closest('.ges-err');if(!cont)return;
var clave=cont.getAttribute('data-clave'),radio=cont.querySelector('input[data-propio]');
var val=gesErrNormalizar(inp.value),anterior=GES_UI.errTxt[clave];
if(val){GES_UI.errTxt[clave]=val;GES_UI.errSel[clave]=val;if(radio)radio.checked=true;}
else{delete GES_UI.errTxt[clave];if(anterior!==undefined&&GES_UI.errSel[clave]===anterior)delete GES_UI.errSel[clave];if(radio)radio.checked=false;}
gesErrActualizarUI();
}
function gesErrRepintar(){var y=gesScrollY();gesRender();gesScrollTo(y);}
function gesErrMarcarTodos(modo){
var m=gesErrCasosPorClave(),n=0;
Object.keys(m).forEach(function(k){var e=m[k];GES_UI.errSel[k]=(modo==='prog')?e.deProg:e.propio;n++;});
if(!n){toast('No hay casos pendientes',true);return;}
gesErrRepintar();
}
function gesErrLimpiar(){GES_UI.errSel={};GES_UI.errTxt={};gesErrRepintar();}
/* Aplica de una sola vez los casos elegidos: una confirmación con vista previa, una reindexación, un guardado
parcial SOLO de las fichas tocadas y un único registro de cambios (igual que lugares y apellidos). */
async function gesErrAplicarSeleccion(){
if(!(await exigirIdentidadGoogle()))return;
var m=gesErrCasosPorClave(),cambios=[],idsVistos={},idsLista=[],resumen=[];
Object.keys(GES_UI.errSel).forEach(function(k){
var e=m[k];if(!e)return;
var forma=gesErrNormalizar(GES_UI.errSel[k]);if(!forma)return;
var n=0,pp=PI[e.pid],pg=PI[e.progId];
if(pp&&String(pp[e.campoPropio]||'')!==forma){cambios.push({id:e.pid,campo:e.campoPropio,forma:forma});n++;if(!idsVistos[e.pid]){idsVistos[e.pid]=1;idsLista.push(e.pid);}}
if(pg&&String(pg[e.campoProg]||'')!==forma){cambios.push({id:e.progId,campo:e.campoProg,forma:forma});n++;if(!idsVistos[e.progId]){idsVistos[e.progId]=1;idsLista.push(e.progId);}}
resumen.push({e:e,forma:forma,n:n,clave:k});
});
if(!resumen.length){toast('No hay ningún caso elegido',true);return;}
if(!cambios.length){toast('No hay nada que cambiar con la selección actual',true);return;}
var preview=resumen.slice(0,12).map(function(r){return '  · «'+r.e.propio+'» / «'+r.e.deProg+'»  →  «'+r.forma+'» ('+(PI[r.e.pid]?fn(PI[r.e.pid]):r.e.pid)+' y su '+r.e.rel+')';}).join('\n');
var extra=resumen.length>12?('\n  … y '+(resumen.length-12)+' caso(s) más'):'';
if(!(await confirmarApp('Se unificará el apellido en '+resumen.length+' caso(s), modificando '+idsLista.length+' ficha(s) en total (persona y/o progenitor):\n\n'+preview+extra,{titulo:'Aplicar corrección de apellidos',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Corrigiendo apellidos en '+idsLista.length+' ficha(s)...');
try{
await cederPantalla();
var antes=idsLista.map(function(id){return clonarPersona(PI[id]);});
cambios.forEach(function(c){PI[c.id][c.campo]=c.forma;});
bIdx(D);
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await sPersonas(idsLista);
rStats();
toast('Apellidos corregidos: '+resumen.length+' caso(s), '+idsLista.length+' ficha(s) actualizada(s)');
try{
actualizarProgresoAccion('Registrando el cambio...');
await registrarCambiosDesdeSnapshots(antes,idsLista.map(function(id){return PI[id];}),'editar');
}catch(errReg){}
resumen.forEach(function(r){delete GES_UI.errSel[r.clave];delete GES_UI.errTxt[r.clave];});
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
/* ===== Apellidos mal partidos entre Primer y Segundo apellido =====
Dos categorías del Gestor (grupo «Apellidos»), con la misma mecánica que «Posible errata en apellido heredado»:
en cada caso se marca una opción (o se escribe otra forma) y un único botón aplica todas las elegidas a la vez.
 · ape_particula_final: el Primer apellido termina en una partícula suelta («Pérez de», «García de la»). Esa partícula
   pertenece al segundo apellido: se propone pasarla («Pérez» + «de la Torre»).
 · ape_juntos_en_primero: el Primer apellido contiene dos apellidos seguidos («García López») cuando NO es un compuesto
   real. Se considera compuesto real (y no se avisa) si el primer apellido del padre es idéntico, o si otras 3 o más
   fichas con segundo apellido lo usan igual. Se avisa si falta el segundo apellido y el del padre no es compuesto (o no
   hay padre), o si el padre/la madre tienen justo una de las dos partes. Se ignoran los guiones («Pérez-Reverte»), los
   nombres con «San/Santa/Mac...» y las personas portuguesas o anglosajonas (mismo criterio que el resto de avisos).
 · «No es un error» se recuerda en este dispositivo (APC_IGNORADOS) y reaparece solo si cambian los apellidos. */
var APC_PART_UNI={'de':1,'del':1,'da':1,'do':1,'das':1,'dos':1,'di':1};
var APC_PART_DOS={'de la':1,'de las':1,'de los':1,'de lo':1};
var APC_PARTIC={'de':1,'del':1,'la':1,'las':1,'los':1,'lo':1,'da':1,'do':1,'das':1,'dos':1,'di':1,'van':1,'von':1,'der':1,'y':1};
var APC_PREFIJOS_NOMBRE={'san':1,'santa':1,'santo':1,'sant':1,'sao':1,'mc':1,'mac':1,'saint':1,'st':1,'don':1,'dona':1,'ben':1,'ibn':1,'bin':1,'bint':1,'abu':1,'abd':1,'abdel':1,'abdul':1,'el':1,'al':1,'ait':1,'ould':1,'bou':1,'sidi':1};
var APC_IGNORADOS={};
var GES_APC_RADIO_N=0;
function apcLimpia(s){return String(s||'').replace(/\s+/g,' ').trim();}
function apcTokens(s){return apcLimpia(s).split(' ').filter(Boolean);}
function apcClaveIgn(p){return String(p.ID)+'|'+normTxt(p.APELLIDO1)+'|'+normTxt(p.APELLIDO2);}
async function gesCargarIgnoradosApc(){
try{var v=await leerValorCFG('apcIgnorados');if(v&&typeof v==='object')APC_IGNORADOS=v;}catch(e){}
try{var vdf=await leerValorCFG('gesDiferir');if(vdf===0||vdf===false)GES_DIFERIR=false;}catch(e){}
try{var vd=await leerValorCFG('gesDiario');GES_DIARIO=(vd&&vd.antes&&vd.firmas)?vd:null;}catch(e){}
try{var vo=await leerValorCFG('gesCatOcultas');if(vo&&typeof vo==='object')GES_OCULTAS=vo;}catch(e){}
}
/* Si el primer apellido termina en partícula suelta devuelve {base, part}; si no, null. */
function apcParticulaFinal(a1){
var t=apcTokens(a1);
if(t.length<2)return null;
if(t.length>=3){
var d=normTxt(t[t.length-2]+' '+t[t.length-1]);
if(APC_PART_DOS[d])return{base:t.slice(0,-2).join(' '),part:t.slice(-2).join(' ').toLowerCase()};
}
if(APC_PART_UNI[normTxt(t[t.length-1])])return{base:t.slice(0,-1).join(' '),part:t[t.length-1].toLowerCase()};
return null;
}
function apcNomP(p){return p?fn(p).replace(/\s+/g,' ').trim():'';}
function apcCasoParticula(p,a1,a2,pf,m){
var ops=[],nota='',pn=normTxt(pf.part);
if(a2){
var a2n=normTxt(a2);
var nuevoA2=(a2n===pn||a2n.indexOf(pn+' ')===0)?a2:pf.part+' '+a2;
ops.push({id:'mover',etq:'Pasar «'+pf.part+'» al segundo apellido',a1:pf.base,a2:nuevoA2,recom:true});
}else{
var mA1=m?apcLimpia(m.APELLIDO1):'';
if(mA1){
var primera=normTxt(apcTokens(mA1)[0]);
var a2m=APC_PARTIC[primera]?mA1:pf.part+' '+mA1;
ops.push({id:'madre',etq:'Completar el segundo apellido con el de su madre',a1:pf.base,a2:a2m});
}
ops.push({id:'quitar',etq:'Quitar «'+pf.part+'» y dejarlo sin segundo apellido',a1:pf.base,a2:''});
nota='No tiene segundo apellido: la partícula no tiene a qué unirse (probablemente falta el segundo apellido).';
}
return{clave:String(p.ID)+'|part',kind:'part',pid:String(p.ID),a1:a1,a2:a2,ops:ops,nota:nota,evid:[],nivel:a2?'alta':'media',recom:!!a2};
}
/* Devuelve {part:[casos], junt:[casos]} */
function apcDetectar(){
var part=[],junt=[];
var contA2={};
D.forEach(function(p){if(p.APELLIDO1&&p.APELLIDO2){var k=normTxt(p.APELLIDO1);contA2[k]=(contA2[k]||0)+1;}});
D.forEach(function(p){
var a1=apcLimpia(p.APELLIDO1),a2=apcLimpia(p.APELLIDO2);
if(!a1||!/\s/.test(a1))return;
if(APC_IGNORADOS[apcClaveIgn(p)])return;
var f=p.PADRE?PI[p.PADRE]:null,m=p.MADRE?PI[p.MADRE]:null;
var pf=apcParticulaFinal(a1);
if(pf){part.push(apcCasoParticula(p,a1,a2,pf,m));return;}
if(a1.indexOf('-')>=0)return;
if(apeContextoPais(p,f,APE_PAISES_ANGLO)||apeContextoPais(p,f,APE_PAISES_LUSOS))return;
var t=apcTokens(a1);
var fn1=f?normTxt(f.APELLIDO1):'',mn1=m?normTxt(m.APELLIDO1):'';
if(fn1&&fn1===normTxt(a1))return; /* compuesto heredado del padre */
if((contA2[normTxt(a1)]||0)>=3)return; /* compuesto habitual en el árbol */
var iPart=-1;
t.forEach(function(x,i){if(iPart<0&&APC_PARTIC[normTxt(x)])iPart=i;});
var X,Y,nucleoY,tipo;
if(iPart<0){
if(t.length!==2)return;
if(APC_PREFIJOS_NOMBRE[normTxt(t[0])])return;
if(t.some(function(x){return normTxt(x).replace(/ /g,'').length<2;}))return;
X=t[0];Y=t[1];nucleoY=normTxt(Y);tipo='plano';
}else{
if(iPart===0)return;
if(APC_PARTIC[normTxt(t[t.length-1])])return;
X=t.slice(0,iPart).join(' ');Y=t.slice(iPart).join(' ');
nucleoY=normTxt(t.slice(iPart).filter(function(x){return !APC_PARTIC[normTxt(x)];}).join(' '));tipo='particula';
}
var altaPadre=!!fn1&&fn1===normTxt(X);
var altaMadre=!!mn1&&(mn1===normTxt(Y)||mn1===nucleoY);
var padreSimple=!!f&&!!fn1&&fn1.indexOf(' ')<0;
var cond;
if(!a2){
cond=(tipo==='plano')?(altaPadre||altaMadre||!f||!fn1||padreSimple):(altaPadre||altaMadre);
}else{
cond=altaPadre&&!!mn1&&mn1===normTxt(a2);
}
if(!cond)return;
var evid=[];
if(altaPadre)evid.push('Su padre ('+apcNomP(f)+') tiene «'+apcLimpia(f.APELLIDO1)+'» como primer apellido.');
else if(padreSimple&&!a2)evid.push('El primer apellido de su padre ('+apcNomP(f)+'), «'+apcLimpia(f.APELLIDO1)+'», no es compuesto.');
if(altaMadre)evid.push('El primer apellido de su madre ('+apcNomP(m)+') es «'+apcLimpia(m.APELLIDO1)+'».');
if(!a2)evid.push('No tiene segundo apellido.');
if(!f)evid.push('No tiene padre registrado para compararlo.');
var ops=[],nota='';
var alta=altaPadre||altaMadre;
if(!a2){
ops.push({id:'separar',etq:'Separar en dos apellidos',a1:X,a2:Y,recom:alta});
}else{
nota='Ya tiene segundo apellido («'+a2+'»): decide tú qué hacer con «'+Y+'» (usa «Otra forma»).';
}
junt.push({clave:String(p.ID)+'|junt',kind:'junt',pid:String(p.ID),a1:a1,a2:a2,ops:ops,nota:nota,evid:evid,nivel:alta?'alta':'media',recom:alta&&!a2,sugX:X,sugY:Y});
});
function orden(a,b){return (a.nivel===b.nivel?0:(a.nivel==='alta'?-1:1));}
part.sort(orden);junt.sort(orden);
return{part:part,junt:junt};
}
function gesApcCasos(kind){
var m={},cat=gesCatPorId(kind==='part'?'ape_particula_final':'ape_juntos_en_primero');
if(cat)cat.items.forEach(function(it){if(it.caso)m[it.caso.clave]=it.caso;});
return m;
}
function gesRenderApc(it){
var e=it.caso,p=PI[e.pid];
if(!p)return gesRenderItemDef(null,it);
var sel=GES_UI.apc[e.clave],nr='ac'+(++GES_APC_RADIO_N);
var d0=e.ops[0];
var txt=GES_UI.apcTxt[e.clave]||(e.sugX!==undefined?{a1:e.sugX,a2:(e.a2||e.sugY)}:(d0?{a1:d0.a1,a2:d0.a2}:{a1:e.a1,a2:e.a2}));
var h='<div class="ges-apc'+(sel?' sel':'')+'" data-clave="'+escAttr(e.clave)+'" data-kind="'+e.kind+'"><span class="ges-nivel">'+(e.kind==='part'?'Partícula suelta al final del primer apellido':'Dos apellidos juntos en el primero')+' · evidencia '+e.nivel+'</span>';
h+='<div style="font-size:13px;margin:2px 0 4px"><b>'+esc(apcNomP(p))+'</b> (ID '+esc(e.pid)+') · Primer apellido: <b>«'+esc(e.a1)+'»</b> · Segundo: <b>'+(e.a2?'«'+esc(e.a2)+'»':'—')+'</b></div>';
if(e.evid&&e.evid.length)h+='<div class="ges-lug-ayuda" style="margin:0 0 4px">'+e.evid.map(esc).join(' ')+'</div>';
if(e.nota)h+='<div class="ges-lug-ayuda" style="margin:0 0 4px">'+esc(e.nota)+'</div>';
h+='<div style="margin:4px 0 2px">';
e.ops.forEach(function(op){
h+='<label class="ges-opt"><input type="radio" name="'+nr+'" data-opt="'+escAttr(op.id)+'"'+((sel&&sel.opt===op.id)?' checked':'')+' onclick="gesApcElegir(this)"><span class="ges-var'+(op.recom?' canonica':'')+'">'+esc(op.etq)+': Primer «'+esc(op.a1)+'» · Segundo '+(op.a2?'«'+esc(op.a2)+'»':'—')+(op.recom?' <i class="fa-solid fa-check" style="color:var(--green)"></i> <em>recomendada</em>':'')+'</span></label>';
});
h+='<label class="ges-opt"><input type="radio" name="'+nr+'" data-opt="ign"'+((sel&&sel.opt==='ign')?' checked':'')+' onclick="gesApcElegir(this)"><span class="ges-var">No es un error <em>· se deja igual y no se vuelve a avisar</em></span></label>';
h+='<div class="ges-opt ges-opt-propio" style="flex-wrap:wrap"><input type="radio" name="'+nr+'" data-opt="otra"'+((sel&&sel.opt==='otra')?' checked':'')+' onclick="gesApcOtraClick(this)" aria-label="Otra forma"><span class="ges-var">Otra forma:</span>'+
'<input type="text" class="ges-lug-propio" data-c="a1" maxlength="120" placeholder="Primer apellido" value="'+escAttr(txt.a1)+'" oninput="gesApcOtraEscribir(this)" aria-label="Primer apellido">'+
'<input type="text" class="ges-lug-propio" data-c="a2" maxlength="120" placeholder="Segundo apellido" value="'+escAttr(txt.a2)+'" oninput="gesApcOtraEscribir(this)" aria-label="Segundo apellido"></div>';
h+='</div><div class="ges-lug-ayuda">Marca una opción; no se cambia nada hasta pulsar «Aplicar selección». Vuelve a pulsar la marcada para quitarla.</div>';
h+='<div class="inc-actions" style="margin-top:6px"><button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(e.pid)+'\')">Ver ficha</button>';
if(p.PADRE&&PI[p.PADRE])h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(p.PADRE)+'\')">Ver padre</button>';
if(p.MADRE&&PI[p.MADRE])h+='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirFichaEnPestana(\''+safeId(p.MADRE)+'\')">Ver madre</button>';
h+='</div></div>';
return h;
}
function gesApcBarraHtml(kind){
return '<div class="ges-lug-barra" id="gesApcBarra_'+kind+'" data-kind="'+kind+'"><div class="ges-lug-cuenta"></div>'+
'<button class="ef-btn" data-apc-aplicar disabled onclick="gesApcAplicarSeleccion(\''+kind+'\')"><i class="fa-solid fa-check-double"></i> Aplicar selección</button>'+
'<button class="ef-btn ghost" onclick="gesApcMarcarRecom(\''+kind+'\')"><i class="fa-solid fa-list-check"></i> Marcar todos con la opción recomendada</button>'+
'<button class="ef-btn ghost" data-apc-limpiar disabled onclick="gesApcLimpiar(\''+kind+'\')"><i class="fa-solid fa-xmark"></i> Quitar selección</button></div>';
}
/* Valores finales {a1,a2} de una elección, o null si no hay nada válido que aplicar */
function gesApcValores(e,s){
if(!s)return null;
if(s.opt==='otra'){var a1=apcLimpia(s.a1);if(!a1)return null;return{a1:a1,a2:apcLimpia(s.a2)};}
var op=e.ops.filter(function(o){return o.id===s.opt;})[0];
return op?{a1:op.a1,a2:op.a2}:null;
}
function gesApcResumenSel(kind){
var m=gesApcCasos(kind),n=0,mod=0,ign=0;
Object.keys(GES_UI.apc).forEach(function(k){
var e=m[k];if(!e)return;
var s=GES_UI.apc[k];n++;
if(s.opt==='ign'){ign++;return;}
var v=gesApcValores(e,s),pp=PI[e.pid];
if(v&&pp&&(apcLimpia(pp.APELLIDO1)!==v.a1||apcLimpia(pp.APELLIDO2)!==v.a2))mod++;
});
return{casos:n,fichas:mod,ign:ign};
}
function gesApcActualizarUI(){
['part','junt'].forEach(function(kind){
var b=document.getElementById('gesApcBarra_'+kind);if(!b)return;
var r=gesApcResumenSel(kind);
var t=b.querySelector('.ges-lug-cuenta');
if(t)t.innerHTML=r.casos?('<b>'+r.casos+'</b> caso'+(r.casos===1?'':'s')+' elegido'+(r.casos===1?'':'s')+' · <b>'+r.fichas+'</b> ficha'+(r.fichas===1?'':'s')+' se modificarán'+(r.ign?' · '+r.ign+' marcado'+(r.ign===1?'':'s')+' como correcto'+(r.ign===1?'':'s'):'')):'Marca en cada caso una opción y pulsa «Aplicar selección».';
var ba=b.querySelector('[data-apc-aplicar]');
if(ba){ba.disabled=!r.casos;ba.innerHTML='<i class="fa-solid fa-check-double"></i> Aplicar selección'+(r.casos?' ('+r.casos+')':'');}
var bl=b.querySelector('[data-apc-limpiar]');if(bl)bl.disabled=!r.casos;
});
var els=document.querySelectorAll('.ges-apc[data-clave]');
for(var i=0;i<els.length;i++)els[i].classList.toggle('sel',!!GES_UI.apc[els[i].getAttribute('data-clave')]);
}
function gesApcElegir(inp){
var cont=inp.closest('.ges-apc');if(!cont)return;
var clave=cont.getAttribute('data-clave'),opt=inp.getAttribute('data-opt');
if(GES_UI.apc[clave]&&GES_UI.apc[clave].opt===opt){delete GES_UI.apc[clave];inp.checked=false;}
else GES_UI.apc[clave]={opt:opt};
gesApcActualizarUI();
}
function gesApcLeerOtra(cont){
var i1=cont.querySelector('input[data-c="a1"]'),i2=cont.querySelector('input[data-c="a2"]');
return{a1:apcLimpia(i1?i1.value:''),a2:apcLimpia(i2?i2.value:'')};
}
function gesApcOtraClick(radio){
var cont=radio.closest('.ges-apc');if(!cont)return;
var clave=cont.getAttribute('data-clave'),v=gesApcLeerOtra(cont);
if(!v.a1){radio.checked=false;var i1=cont.querySelector('input[data-c="a1"]');if(i1)i1.focus();return;}
if(GES_UI.apc[clave]&&GES_UI.apc[clave].opt==='otra'){delete GES_UI.apc[clave];radio.checked=false;}
else{GES_UI.apc[clave]={opt:'otra',a1:v.a1,a2:v.a2};GES_UI.apcTxt[clave]=v;}
gesApcActualizarUI();
}
function gesApcOtraEscribir(inp){
var cont=inp.closest('.ges-apc');if(!cont)return;
var clave=cont.getAttribute('data-clave'),radio=cont.querySelector('input[data-opt="otra"]'),v=gesApcLeerOtra(cont);
GES_UI.apcTxt[clave]=v;
if(v.a1){GES_UI.apc[clave]={opt:'otra',a1:v.a1,a2:v.a2};if(radio)radio.checked=true;}
else{if(GES_UI.apc[clave]&&GES_UI.apc[clave].opt==='otra')delete GES_UI.apc[clave];if(radio)radio.checked=false;}
gesApcActualizarUI();
}
function gesApcRepintar(){var y=gesScrollY();gesRender();gesScrollTo(y);}
function gesApcMarcarRecom(kind){
var m=gesApcCasos(kind),n=0;
Object.keys(m).forEach(function(k){
var e=m[k];
var op=e.ops.filter(function(o){return o.recom;})[0];
if(op){GES_UI.apc[k]={opt:op.id};n++;}
});
if(!n){toast('No hay casos con opción recomendada: marca cada uno a mano',true);return;}
gesApcRepintar();
}
function gesApcLimpiar(kind){
var m=gesApcCasos(kind);
Object.keys(m).forEach(function(k){delete GES_UI.apc[k];delete GES_UI.apcTxt[k];});
gesApcRepintar();
}
/* Aplica de una vez los casos elegidos de una categoría: una confirmación con vista previa, una reindexación, un guardado
parcial SOLO de las fichas tocadas y un único registro de cambios (igual que errata, lugares y apellidos). */
async function gesApcAplicarSeleccion(kind){
if(!(await exigirIdentidadGoogle()))return;
var m=gesApcCasos(kind),cambios=[],ign=[],resumen=[],idsLista=[];
Object.keys(GES_UI.apc).forEach(function(k){
var e=m[k];if(!e)return;
var s=GES_UI.apc[k];
if(s.opt==='ign'){ign.push(e);resumen.push({e:e,k:k,txt:'«'+e.a1+'» · «'+e.a2+'» → se deja igual (no es un error)'});return;}
var v=gesApcValores(e,s),pp=PI[e.pid];
if(!v||!pp)return;
if(apcLimpia(pp.APELLIDO1)===v.a1&&apcLimpia(pp.APELLIDO2)===v.a2)return;
cambios.push({id:e.pid,a1:v.a1,a2:v.a2});idsLista.push(e.pid);
resumen.push({e:e,k:k,txt:'«'+e.a1+'» · «'+(e.a2||'—')+'» → «'+v.a1+'» · «'+(v.a2||'—')+'»'});
});
if(!resumen.length){toast('No hay ningún caso elegido',true);return;}
if(!cambios.length&&!ign.length){toast('No hay nada que cambiar con la selección actual',true);return;}
var preview=resumen.slice(0,12).map(function(r){return '  · '+apcNomP(PI[r.e.pid])+': '+r.txt;}).join('\n');
var extra=resumen.length>12?('\n  … y '+(resumen.length-12)+' caso(s) más'):'';
if(!(await confirmarApp('Se aplicarán '+resumen.length+' caso(s): '+cambios.length+' ficha(s) cambiarán de apellidos y '+ign.length+' se marcarán como correctas.\n\n'+preview+extra,{titulo:'Aplicar corrección de apellidos',textoAceptar:'Aplicar'})))return;
mostrarProgresoAccion('Corrigiendo apellidos en '+cambios.length+' ficha(s)...');
try{
await cederPantalla();
if(ign.length){
ign.forEach(function(e){if(PI[e.pid])APC_IGNORADOS[apcClaveIgn(PI[e.pid])]=1;});
try{await guardarValorCFG('apcIgnorados',APC_IGNORADOS);}catch(eIg){}
}
if(cambios.length){
var antes=idsLista.map(function(id){return clonarPersona(PI[id]);});
cambios.forEach(function(c){PI[c.id].APELLIDO1=c.a1;PI[c.id].APELLIDO2=c.a2;});
bIdx(D);
actualizarProgresoAccion('Guardando los cambios en este dispositivo...');
await cederPantalla();
await sPersonas(idsLista);
rStats();
try{
actualizarProgresoAccion('Registrando el cambio...');
await registrarCambiosDesdeSnapshots(antes,idsLista.map(function(id){return PI[id];}),'editar');
}catch(errReg){}
}
toast('Apellidos corregidos: '+cambios.length+' ficha(s) actualizada(s)'+(ign.length?' · '+ign.length+' marcada(s) como correcta(s)':''));
resumen.forEach(function(r){delete GES_UI.apc[r.k];delete GES_UI.apcTxt[r.k];});
actualizarProgresoAccion('Actualizando el Gestor de datos...');
await cederPantalla();
rGesLigero();
}catch(err){toast('No se pudo guardar: '+err.message,true);}
finally{ocultarProgresoAccion();}
}
function gesRenderItems(c){
var total=c.items.length;
var tam=gesTam(c.id);
var desde=gesDesde(c.id,total);
var vistos=c.items.slice(desde,desde+tam);
var nav=gesNavHtml(c,desde,tam,total);
var h=(c.items[0]&&c.items[0].clave&&c.fuente==='apellidos'?gesMarcaBarraHtml(c):'')+gesFusBarraHtml(c)+(c.fuente==='ffalso'?gesFfBarraHtml(c):'')+(c.fuente==='borrar'?gesBorrarBarraHtml(c):'')+(c.fuente==='sin_enlazar'?gesSinEnlazarBarraHtml(c):'')+(c.fuente==='lugares'?gesLugBarraHtml():(c.fuente==='apellidos_var'?gesApeBarraHtml():(c.fuente==='errata_prog'?gesErrBarraHtml():(c.fuente==='ape_part'?gesApcBarraHtml('part'):(c.fuente==='ape_junt'?gesApcBarraHtml('junt'):'')))))+nav+'<ul class="ges-items" style="list-style:none;padding:0;margin:6px 0 0">';
vistos.forEach(function(it,j){
var i=desde+j; /* indice ABSOLUTO dentro de c.items: los botones Solucionar/Fusionar lo usan */
h+=gesFusEsTipo(it)?('<li class="ges-fus-item" data-cat="'+c.id+'" data-idx="'+i+'">'+gesFusSelHtml(c,it,i)):'<li>';
if(it.tipo==='lugar')h+=gesRenderLugar(it.grupo);
else if(it.tipo==='apellido')h+=gesRenderApellido(it.grupo);
else if(it.tipo==='errata')h+=gesRenderErrata(it);
else if(it.tipo==='apc')h+=gesRenderApc(it);
else if(it.tipo==='dup')h+=gesRenderItemDup(c,it,i);
else if(it.tipo==='rama')h+=gesRenderRama(c,it,i);
else if(it.tipo==='borrar')h+=gesRenderBorrar(it);
else if(it.tipo==='sinenlazar')h+=gesRenderSinEnlazar(it);
else if(it.tipo==='conyuges')h+=gesRenderConyuges(c,it,i);
else if(it.tipo==='ffalso')h+=gesRenderFfalso(c,it,i);
else if(c.fuente==='inc'||c.fuente==='apellidos')h+=gesRenderItemInc(c,it,i);
else h+=gesRenderItemDef(c,it);
h+='</li>';
});
h+='</ul>'+nav;
return h;
}
function gesRenderCat(c){
var abierta=gesEstaAbierta(c);
var chips={integridad:'Integridad',borrado:'Borrado',apellidos:'Apellidos',inconsistencias:'Inconsistencias',duplicados:'Duplicados',completitud:'Completitud',lugares:'Lugares',otros:'Otros'};
var h='<section class="ges-cat sev-'+(c.severidad||'info')+(abierta?' abierta':'')+(c.soloLectura?' ges-solo-lectura':'')+'" data-id="'+c.id+'">';
h+='<header class="ges-cat-head" onclick="gesToggle(\''+c.id+'\')">';
h+='<i class="fa-solid '+esc(c.icono||'fa-circle-info')+' ges-ico"></i>';
h+='<div class="ges-cat-txt"><div class="ges-cat-titulo">'+esc(c.titulo)+' <span class="ges-chip">'+(chips[c.grupo]||c.grupo)+'</span></div>';
h+='<div class="ges-cat-desc">'+esc(c.descripcion||'')+(c.soloLectura?' · Solo lectura para Cronistas.':'')+'</div></div>';
/* v2.5: desglose CALCULADO/INGRESADO junto al contador rojo (antes solo aparecía en el
texto gris de la descripción, donde el usuario tenía que buscarlo). c.nCalculado/nIngresado
ya vienen calculados en construirCategoriasMantenimiento(); si la categoría no es de edad
(nCalculado===null), se muestra solo el badge de siempre, sin sub-línea. */
if(esAdministrador()){
var visado=(GES_PERMISOS_COLAB||[]).indexOf(c.id)>=0;
h+='<label class="ges-visado'+(visado?' on':'')+'" title="Visado: si está activo, los Cronistas pueden abrir este apartado desde su próxima conexión" onclick="event.stopPropagation()"><input type="checkbox"'+(visado?' checked':'')+' onchange="gesAlternarVisado(\''+c.id+'\',this.checked)"><span>Visado</span></label>';
}
if(c.nCalculado!==null&&c.nCalculado!==undefined){
h+='<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex-shrink:0">';
h+='<span class="ges-badge">'+c.items.length+'</span>';
h+='<span style="font-size:9px;line-height:1.3;color:var(--muted);white-space:nowrap;font-weight:600">';
h+='<i class="fa-solid fa-calculator" style="color:var(--accent)"></i> '+c.nCalculado+' calc · <i class="fa-solid fa-pen"></i> '+c.nIngresado+' ing.';
h+='</span></div>';
}else{
h+='<span class="ges-badge">'+c.items.length+'</span>';
}
h+='<i class="fa-solid fa-chevron-down ges-chev"></i>';
h+='</header>';
h+='<div class="ges-cat-body">';
if(abierta)h+=gesRenderItems(c);
else h+='<p style="font-size:12px;color:var(--muted);padding:8px 0">Categoría colapsada: '+c.items.length+' elementos. Pulsa la cabecera para desplegar.</p>';
if(c.accionMasiva){
h+='<div class="ges-masiva"><button class="ef-btn" data-masiva="'+c.id+'" onclick="gesAccionMasiva(\''+c.id+'\')"><i class="fa-solid fa-wand-magic-sparkles"></i> '+esc(c.accionMasiva.etiqueta)+'</button>';
if(c.id==='anios_estimados')h+='<div id="gesPbAnocalc" style="display:none;margin-top:10px"><div class="pb" style="margin:0;display:block"><div class="pf"></div></div></div>';
h+='</div>';
}
h+='</div></section>';
return h;
}
function gesRender(){
var cont=document.getElementById('gesPanel');
var res=document.getElementById('gesResumen');
if(!cont)return;
var subGes=document.getElementById('gesSubtitulo');
if(subGes)subGes.textContent=esAdministrador()?'Mantenimiento clasificado del árbol: cada categoría desaparece automáticamente cuando su recuento llega a 0':'Apartados habilitados por el Archivero para tu perfil. En los de escritura no homogénea marca la forma correcta y aplica (tus correcciones quedan registradas para que las apruebe el Archivero); los demás pueden aparecer en solo lectura';
var btnLimpIA=document.getElementById('gesBtnLimpiarIA');if(btnLimpIA)btnLimpIA.style.display=esAdministrador()?'':'none';
var cats=(GES_CACHE||[]).slice();
/* §5: se ordena primero por GRUPO (Integridad > Inconsistencias > Duplicados > Completitud >
Lugares > Otros), de lo más urgente/factual a lo más informativo, y dentro de cada grupo,
primero las que tienen accionMasiva (limpiar lo fácil) y luego por nº de items descendente.
Antes se ordenaba solo por accionMasiva+tamaño sin mirar el grupo, así que "Duplicados" podía
aparecer, desaparecer y volver a aparecer entre categorías de otro tipo — de ahí la sensación
de desorden. */
var GES_GRUPO_ORDEN=['integridad','borrado','apellidos','inconsistencias','duplicados','completitud','lugares','otros'];
cats.sort(function(a,b){
var oa=GES_GRUPO_ORDEN.indexOf(a.grupo);if(oa<0)oa=99;
var ob=GES_GRUPO_ORDEN.indexOf(b.grupo);if(ob<0)ob=99;
if(oa!==ob)return oa-ob;
var am=(a.accionMasiva?1:0)-(b.accionMasiva?1:0);
if(am)return -am;
return b.items.length-a.items.length;
});
if(res){
if(!cats.length){res.innerHTML=gesCartaHtml();}
else{
var total=0;cats.forEach(function(c){total+=c.items.length;});
res.innerHTML=
'<span class="ges-pill"><i class="fa-solid fa-layer-group"></i> '+cats.length+' categoría'+(cats.length===1?'':'s')+'</span>'+
'<span class="ges-pill"><i class="fa-solid fa-list"></i> '+total+' elemento'+(total===1?'':'s')+' pendiente'+(total===1?'':'s')+'</span>'+
'<span class="ges-pill">Actualizado '+new Date().toLocaleTimeString('es-ES')+'</span>'+
(GES_ANIOS_SNAPSHOT_FECHA&&esAdministrador()?'<span class="ges-pill" title="Fecha del último \'Recalcular año calculado (ANOCALC)\' en Herramientas"><i class="fa-solid fa-calculator"></i> Años calculados el '+esc(new Date(GES_ANIOS_SNAPSHOT_FECHA).toLocaleString('es-ES'))+'</span>':'')+
'<button class="ef-btn ghost" style="padding:4px 12px;font-size:11px" onclick="rGes(true)"><i class="fa-solid fa-rotate"></i> Recargar de Drive</button>'+gesCartaHtml();
}
}
/* Aviso NO bloqueante: si falló la descarga del snapshot de años calculados, se avisa aquí
arriba, pero las categorías que no dependen de él (duplicados, lugares, completitud, huecos
de ID) se siguen mostrando debajo con normalidad. */
var avisoSnapshot=GES_SNAPSHOT_ERROR?('<div class="ges-ok" style="border-color:#C4653A;margin-bottom:10px"><i class="fa-solid fa-triangle-exclamation" style="font-size:20px;color:#C4653A"></i><div><b>No se pudo cargar el archivo de años calculados desde Drive.</b><br>'+esc(GES_SNAPSHOT_ERROR)+'<br>Las comprobaciones que dependen del año calculado (inconsistencias de edad, personas sin año estimable, mayores de 100 años) están pausadas hasta reconectar; el resto de comprobaciones de abajo (duplicados, lugares, completitud, huecos de ID) siguen funcionando con normalidad.<br><button class="ef-btn ghost" style="margin-top:10px;padding:4px 12px;font-size:11px" onclick="rGes(true)"><i class="fa-solid fa-rotate"></i> Reintentar</button></div></div>'):'';
if(!cats.length&&GES_CALCULANDO){
cont.innerHTML=avisoSnapshot+'<div class="ges-ok"><i class="fa-solid fa-spinner fa-spin" style="font-size:22px"></i><div>Calculando las categorías…</div></div>';
return;
}
if(!cats.length){
/* §3: si todas las categorias estan a 0, un unico mensaje de exito (salvo que haya un aviso de Drive que mostrar) */
cont.innerHTML=avisoSnapshot+'<div class="ges-ok"><i class="fa-solid fa-circle-check" style="font-size:22px"></i><div>'+(esAdministrador()?'Todo limpio: no queda ningún problema pendiente en el árbol.':((GES_PERMISOS_COLAB&&GES_PERMISOS_COLAB.length)?'Todo limpio: no queda nada pendiente en los apartados habilitados para ti.':'El Archivero todavía no ha habilitado ningún apartado del Gestor para tu perfil.'))+'</div></div>';
return;
}
var titulosGrupo={integridad:'Integridad de los datos',borrado:'Borrado de fichas',apellidos:'Discrepancias en nombre y apellidos',inconsistencias:'Inconsistencias',duplicados:'Posibles duplicados',completitud:'Completitud',lugares:'Lugares',otros:'Otros'};
var h=avisoSnapshot+(GES_CALCULANDO?'<div class="ges-ok" style="margin-bottom:10px"><i class="fa-solid fa-spinner fa-spin" style="font-size:18px"></i><div>Calculando el resto de categorías… Las acciones se activan al terminar.</div></div>':''),grupoAnterior=null;
cats.forEach(function(c){
if(c.grupo!==grupoAnterior){
h+='<div class="herr-section" style="margin:18px 4px 4px">'+(titulosGrupo[c.grupo]||c.grupo)+'</div>';
grupoAnterior=c.grupo;
}
h+=gesRenderCat(c);
});
cont.innerHTML=h;
gesAjustarSticky();
if(typeof gesLugActualizarUI==='function')gesLugActualizarUI();
if(typeof gesApeActualizarUI==='function')gesApeActualizarUI();
if(typeof gesFusActualizarTodo==='function')gesFusActualizarTodo();
}
/* §5: cada vez que se entra en la pantalla se recalcula desde cero. Las categorias que llegan a
0 items simplemente dejan de pintarse.
El Gestor de datos nunca calcula el año estimado por su cuenta: antes de detectar nada,
descarga siempre el archivo 'anos-calculados.json' de la carpeta Datos en Drive (ver
cargarAniosCalculadosDrive). Si esa descarga falla, las comprobaciones que dependen del año
calculado (ANOCALC) se desactivan (GES_ANIOS_SNAPSHOT queda a null: getYearDesdeSnapshot solo
sigue devolviendo NACA, nunca inventa nada), pero el resto de categorías del Gestor —
duplicados, lugares no homogéneos, completitud, huecos de ID— NO dependen de este archivo y se
siguen calculando igual: un fallo de Drive ya no bloquea toda la pantalla. */
var GES_SNAPSHOT_ERROR=null;
async function rGes(forzar){
if(!puedeUsarGestorDatos()){
toast('El Gestor de datos no está disponible para tu perfil',true);
var vg=document.getElementById('vGes');
if(vg&&vg.classList.contains('active'))sv('bus');
return;
}
mostrarProgresoAccion('Cargando el Gestor de datos...');
try{await rGesInterno(forzar);}
finally{ocultarProgresoAccion();}
}
async function rGesInterno(forzar){
var cont=document.getElementById('gesPanel'),res=document.getElementById('gesResumen');
if(res)res.innerHTML='';
if(cont)cont.innerHTML='';
/* Pista A: el Archivero siempre necesita el snapshot de años; se descarga a la vez que los permisos y los ignorados
   (antes iban uno tras otro). El resultado se usa más abajo con el mismo manejo de errores de siempre. */
var pSnapAdm=null;
if(esAdministrador()){try{pSnapAdm=cargarAniosCalculadosDrive(forzar);pSnapAdm.catch(function(){});}catch(eSn){pSnapAdm=null;}}
await Promise.all([gesCargarPermisosColab(),gesCargarIgnoradosApc(),gesCargarIgnoradosFf()]);
if(esAdministrador()||(GES_PERMISOS_COLAB||[]).some(function(i){return GES_PERMISOS_DEFECTO.indexOf(i)<0;})){
try{
var snap=await (pSnapAdm||cargarAniosCalculadosDrive(forzar));
GES_ANIOS_SNAPSHOT=snap.anios;
GES_ANIOS_SNAPSHOT_FECHA=snap.fecha;
GES_SNAPSHOT_ERROR=null;
}catch(err){
GES_ANIOS_SNAPSHOT=null;
GES_ANIOS_SNAPSHOT_FECHA=null;
GES_SNAPSHOT_ERROR=esAdministrador()?err.message:null;
}
}else{
/* Cronista: sus dos categorias (apellidos y lugares) no dependen del archivo de años calculados. */
GES_SNAPSHOT_ERROR=null;
}
actualizarProgresoAccion('Analizando el árbol (inconsistencias, duplicados, lugares...)');
await cederPantalla();
if(esAdministrador()){await gesConstruirProgresivo();}
else{GES_CACHE=construirCategoriasMantenimiento();
gesRender();
gesTrasRender();}
}
/* Refresco ligero: se usa tras aplicar una correccion puntual ("Solucionar" en una linea,
fusionar un duplicado, unificar un lugar, marcar fallecidos...), en vez de rGes(). rGes() siempre
vuelve a mostrar "Cargando..." y a redescargar el snapshot de años desde Drive; ese vaciado
momentaneo del panel (aunque dure una fraccion de segundo) es lo que hacia que la pantalla
saltara arriba del todo, obligando a bajar de nuevo para arreglar la siguiente linea. Aqui no
hace falta: el snapshot de años ya esta en memoria (se cargo al entrar en la pantalla), asi que
basta con recalcular las categorias con los datos ya actualizados y volver a pintar sin pasar por
el panel vacio, conservando ademas la posicion de scroll para poder seguir pulsando "Solucionar"
linea a linea sin que la vista se mueva. */
function rGesLigero(){
if(GES_LOTE_AUTO)return;
GES_TOKEN_CALC++;GES_CALCULANDO=false;
var scrollAntes=gesScrollY();
GES_CACHE=construirCategoriasMantenimiento();
gesRender();
gesScrollTo(scrollAntes);
gesTrasRender();
if(__splitGes)__splitRefrescarFicha();
}
/* Si el motor ANOCALC quedo pendiente (datos cambiados desde el ultimo calculo), se ofrece la
categoria de recalculo aunque ya exista un calculo previo guardado. Compartido por rGes() y
rGesLigero(). */
function gesTrasRender(){
if(!esAdministrador())return;
try{
anocalcPendiente().then(function(pend){
if(!pend||!GES_CACHE)return;
var ya=false;
GES_CACHE.some(function(c){if(c.id==='anios_estimados'){ya=true;return true;}return false;});
if(ya)return;
var sinPropio=D.filter(function(p){return getYearReal(p)===null;});
if(!sinPropio.length)return;
GES_CACHE.push(gesCatAnocalc(sinPropio));
gesRender();
}).catch(function(){});
}catch(e){}
}
function extraerAnioTexto(s){if(!s)return null;var m=String(s).match(/(\d{4})/);return m?parseInt(m[1],10):null;}
function sexoLetra(p){if(!p)return null;if(p.SEXO==='Hombre')return'M';if(p.SEXO==='Mujer')return'F';return null;}
function formaSexo(masc,fem,sexoL){
if(sexoL==='M')return masc;
if(sexoL==='F')return fem;
if(masc.slice(0,-1)===fem.slice(0,-1))return masc+'/a';
return masc+'/'+fem;
}
/* ===== INFORME DE DATOS FALTANTES ===== */
function datosFaltantesCategorias(){
return[
{titulo:'Sin ningún año conocido (ni confirmado, ni estimable automáticamente)',personas:D.filter(function(p){return getYear(p)===null;})},
{titulo:'Sin año propio, pero con año estimado automáticamente disponible',personas:D.filter(function(p){return getYearReal(p)===null&&p.ANOCALC;}),mostrarAnio:true},
{titulo:'Sin lugar de nacimiento',personas:D.filter(function(p){return !String(p.LUGARNAC||'').trim();})},
{titulo:'Sin sexo registrado',personas:D.filter(function(p){return !String(p.SEXO||'').trim();})},
{titulo:'Sin padre ni madre registrados',personas:D.filter(function(p){return !p.PADRE&&!p.MADRE;})},
{titulo:'Sin foto',personas:D.filter(function(p){return !tieneFotoP(p);})}
];
}
