/* importar.js — «Importar archivo de cambios» del Archivero (paso 7a).
   Copiado tal cual desde index.html (bloque «Importar el archivo de cambios del Archivero»); en Control se carga al
   elegir el archivo, después de cambios.js (que trae confirmarApp, la barra de progreso, aplicarCambioALaBase y
   ofrecerPublicarArbolOficial) y con el árbol ya cargado. Usa de nucleo.js: impCambiosLeerDrive,
   leerIdsReservadosDrive, guardarIdsReservadosDrive, normalizarArchivoCambios, sAll y los getters de Drive.
   Solo declaraciones: nada se ejecuta al cargarlo. */
var IMPORTAR_VERSION='2026.12.13.4';
var IDS_RESERVADOS_MAX_REINTENTOS=8;
/* Por si cambios.js no los trae (en index.html están junto a aplicarCambioALaBase). */
if(typeof loteCambiosNuevo!=='function'){window.loteCambiosNuevo=function(){return {elim:{},n:0};};}
if(typeof loteCambiosCerrar!=='function'){
window.loteCambiosCerrar=function(lote){
if(lote&&lote.n){
var elim=lote.elim,nuevo=[];
for(var i=0;i<D.length;i++){
var p=D[i];
if(elim[String(p.ID)])continue;
var ids=[];
if(p.PADRE&&elim[String(p.PADRE)])ids.push(String(p.PADRE));
if(p.MADRE&&elim[String(p.MADRE)])ids.push(String(p.MADRE));
for(var m=1;m<=6;m++){var v=p['M'+m];if(v!==undefined&&v!==null&&v!==''&&elim[String(v)])ids.push(String(v));}
var amigos=null;
if(p.AMIGOS!=null){
var la=Array.isArray(p.AMIGOS)?p.AMIGOS.map(String):(typeof p.AMIGOS==='string'&&p.AMIGOS.trim()?p.AMIGOS.split(/[,;|]/).map(function(x){return String(x).trim();}):[]);
if(la.some(function(a){return elim[a];}))amigos=la.filter(function(a){return !elim[a];});
}
if(!ids.length&&!amigos){nuevo.push(p);continue;}
var copia={};Object.keys(p).forEach(function(k){copia[k]=p[k];});
if(copia.PADRE&&elim[String(copia.PADRE)])copia.PADRE='';
if(copia.MADRE&&elim[String(copia.MADRE)])copia.MADRE='';
ids.forEach(function(id){compactarConyuguesTras(copia,id);});
if(amigos)copia.AMIGOS=amigos;
nuevo.push(copia);
}
D=nuevo;lote.elim={};lote.n=0;
}
bIdx(D);
};
}

/* ===== Importar el archivo de cambios del Archivero (Herramientas → «Importar archivo de cambios») =====
   Aplica los registros DIRECTAMENTE al árbol local del Archivero (como si diera Conforme a todos), sin
   escribir nada en cambios-arbol.json de Drive: los pendientes de los Cronistas ni se tocan.
   REGLA: la app NUNCA cambia los IDs del archivo. Las fichas nuevas (crear) conservan exactamente el ID que
   trae el archivo (la IA los toma de huecos libres a partir de 30.000). ANTES de tocar nada comprueba que
   cada ID de «crear» sea un número válido, no se repita en el archivo, no exista ya en el árbol, no esté
   reservado en Drive y no lo use una propuesta pendiente de un Cronista. Si alguno falla, NO se importa
   nada, no se reserva nada y se avisa (así, importar dos veces el mismo archivo ya no duplica personas).
   También se cancela si algún enlace (PADRE, MADRE, M1-M6, AMIGOS) apunta a un ID que no existe ni se crea
   en el archivo. Tras la confirmación, los IDs nuevos se reservan en ids-reservados.json (escritura con
   ETag, volviendo a comprobar que nadie los haya reservado entre tanto). */
var IMP_CAMBIOS_ZONA_IA=30000;

async function impCambiosReservar(ids){
if(!ids.length)return;
for(var i=0;i<IDS_RESERVADOS_MAX_REINTENTOS;i++){
var est=await leerIdsReservadosDrive(),set={};
est.reservados.forEach(function(n){set[String(n)]=1;});
var choque=ids.filter(function(n){return set[String(n)];});
if(choque.length)throw new Error('entre tanto se han reservado en Drive estos IDs: '+choque.slice(0,8).join(', ')+(choque.length>8?'…':'')+'. No se ha importado nada');
var resp=await guardarIdsReservadosDrive(est.fileId,est.etag,est.reservados.concat(ids));
if(resp&&resp.status===412)continue;
if(!resp||!resp.ok)throw new Error('Drive respondió '+(resp?resp.status:'sin respuesta')+' al reservar los IDs');
return;
}
throw new Error('no se pudieron reservar los IDs tras varios intentos');
}
function impCambiosPlanificar(mios,drive,reservados){
var ahora=new Date().toISOString(),lote='arch-'+ahora.slice(0,16).replace(/[-:T]/g,'');
var resSet={};reservados.forEach(function(n){resSet[String(n)]=1;});
var pendSet={},usadosId={};
drive.forEach(function(c){usadosId[c.id]=1;if(c.estado==='pendiente'&&c.tipo==='crear')pendSet[String(c.personaId).trim()]=1;});
function nom(p){return [p.NOMBRE,p.APELLIDO1,p.APELLIDO2].filter(Boolean).join(' ');}
function val(c,k){var f=(c.campos||[]).filter(function(x){return x.campo===k;})[0];return f?String(f.despues==null?'':f.despues).trim():'';}
var crearIds={},conflictos=[],enlaces=[],crearLista=[];
mios.forEach(function(c){
if(c.tipo!=='crear')return;
var id=String(c.personaId==null?'':c.personaId).trim();
if(!/^[1-9]\d{0,14}$/.test(id)){conflictos.push((id||'(vacío)')+': ID no válido (debe ser un número entero)');return;}
if(crearIds[id]){conflictos.push(id+': aparece en más de un «crear» del archivo');return;}
crearIds[id]=1;crearLista.push(c);
if(PI[id])conflictos.push(id+': ya existe en el árbol ('+nom(PI[id])+')');
else if(resSet[id])conflictos.push(id+': ya está reservado en Drive');
else if(pendSet[id])conflictos.push(id+': lo usa una propuesta pendiente de un Cronista');
});
var REFS=['PADRE','MADRE','M1','M2','M3','M4','M5','M6'];
mios.forEach(function(c){
if(c.tipo==='eliminar')return;
(c.campos||[]).forEach(function(k){
var vals=[];
if(REFS.indexOf(k.campo)>=0)vals=[k.despues];
else if(k.campo==='AMIGOS')vals=Array.isArray(k.despues)?k.despues:String(k.despues==null?'':k.despues).split(/[,;|]/);
vals.forEach(function(v){v=String(v==null?'':v).trim();if(v&&!PI[v]&&!crearIds[v])enlaces.push(String(c.personaId).trim()+' → '+k.campo+' = '+v);});
});
});
/* Aviso (no bloquea): fichas nuevas con el mismo nombre completo que una existente y el mismo año de nacimiento (o sin año en alguna). */
var porClave={},posibles=[];
function nt(t){return String(t==null?'':t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ]+/g,' ').trim();}
function clave(n,a1,a2){return nt(n)+'|'+nt(a1)+'|'+nt(a2);}
crearLista.forEach(function(c){if(!val(c,'NOMBRE')||!val(c,'APELLIDO1'))return;var k=clave(val(c,'NOMBRE'),val(c,'APELLIDO1'),val(c,'APELLIDO2'));(porClave[k]=porClave[k]||[]).push(c);});
if(crearLista.length)D.forEach(function(p){var cs=porClave[clave(p.NOMBRE,p.APELLIDO1,p.APELLIDO2)];if(!cs)return;cs.forEach(function(c){var x=val(c,'NACA'),y=String(p.NACA||'').trim();if(!x||!y||x===y)posibles.push(nom(p)+' (nueva '+String(c.personaId).trim()+' ≈ existente '+p.ID+')');});});
var nuevos=mios.map(function(c,i){var r=JSON.parse(JSON.stringify(c));
r.personaId=String(r.personaId==null?'':r.personaId).trim();
var idr=String(r.id||'ia');if(usadosId[idr])idr=idr+'-'+lote+'-'+i;usadosId[idr]=1;r.id=idr;r.estado='pendiente';r.usuario=r.usuario||'IA';r.fecha=r.fecha||ahora;r.actualizadoEn=ahora;return r;});
var reservar=Object.keys(crearIds).map(Number);
return{nuevos:nuevos,conflictos:conflictos,enlaces:enlaces,posibles:posibles,reservar:reservar};
}
async function importarCambiosArchivero(inp){
var f=inp&&inp.files&&inp.files[0];if(inp)inp.value='';if(!f)return;
if(!esAdministrador()){toast('Solo el Archivero puede importar cambios',true);return;}
if(!tokenDriveValido()){try{await conectarGoogleDrive();}catch(err){toast('No se pudo conectar con Drive (hace falta para comprobar y reservar los IDs): '+err.message,true);return;}}
var barra=false;
function on(t,p){if(!barra){barra=true;mostrarProgresoAccion(t,p);}else actualizarProgresoAccion(t,p);}
function off(){if(barra){barra=false;ocultarProgresoAccion();}}
try{
on('Leyendo tu archivo y comprobando IDs en Drive...');
var x;try{x=JSON.parse(await f.text());}catch(e){throw new Error('el archivo no es un JSON válido');}
var mios=normalizarArchivoCambios(x).cambios;
if(!mios.length)throw new Error('el archivo no trae ningún registro de cambios');
var est=await impCambiosLeerDrive(),res=await leerIdsReservadosDrive();
var plan=impCambiosPlanificar(mios,est.cambios,res.reservados);
await exigirIdentidadGoogle();
plan.reservar.forEach(function(n){if(idEnTramoAjeno(n,googleIdentidad&&googleIdentidad.email,res.tramos))plan.conflictos.push(n+': está en el tramo reservado a otra cuenta');});
off();
if(plan.conflictos.length||plan.enlaces.length){
var m='IMPORTACIÓN CANCELADA: no se ha cambiado nada en el árbol ni se ha reservado ningún ID.\n';
if(plan.conflictos.length)m+='\nProblemas con los IDs de las fichas nuevas ('+plan.conflictos.length+'):\n- '+plan.conflictos.slice(0,10).join('\n- ')+(plan.conflictos.length>10?'\n… y '+(plan.conflictos.length-10)+' más':'')+'\n';
if(plan.enlaces.length)m+='\nEnlaces a IDs que no existen en el árbol ni se crean en el archivo ('+plan.enlaces.length+'):\n- '+plan.enlaces.slice(0,10).join('\n- ')+(plan.enlaces.length>10?'\n… y '+(plan.enlaces.length-10)+' más':'')+'\n';
m+='\nSi ya habías importado este archivo antes, NO lo repitas. Si no, pásale este aviso a la IA para que genere un archivo nuevo con IDs libres a partir de '+IMP_CAMBIOS_ZONA_IA+'.';
await confirmarApp(m,{titulo:'Importación cancelada',textoAceptar:'Entendido',textoCancelar:'Cerrar'});
return;
}
var rango={crear:0,editar:1,eliminar:2};
var lista=plan.nuevos.slice().map(function(c,i){return{c:c,i:i};}).sort(function(a,b){var ra=rango[a.c.tipo]!==undefined?rango[a.c.tipo]:1,rb=rango[b.c.tipo]!==undefined?rango[b.c.tipo]:1;return ra-rb||a.i-b.i;}).map(function(o){return o.c;});
var cuenta={};lista.forEach(function(c){cuenta[c.tipo]=(cuenta[c.tipo]||0)+1;});
var ajenos=est.cambios.filter(function(c){return c.estado==='pendiente';}).length;
var msg='Se aplican DIRECTAMENTE a tu árbol de este dispositivo '+lista.length+' registros ('+Object.keys(cuenta).map(function(k){return cuenta[k]+' '+k;}).join(', ')+'), en orden crear, editar, eliminar.\n'
+'No se escribe nada en el registro de cambios de Drive: los '+ajenos+' pendientes de los Cronistas quedan intactos.\n'
+(plan.reservar.length?'Comprobado: ninguno de los '+plan.reservar.length+' IDs de fichas nuevas existe ya en el árbol, ni está reservado en Drive, ni se repite. Se conservan tal cual (ej.: '+plan.reservar.slice(0,5).join(', ')+(plan.reservar.length>5?'…':'')+') y se reservan en Drive para que ningún Cronista los use.\n':'')
+(plan.posibles.length?'\nOJO, posibles duplicados por nombre y año ('+plan.posibles.length+'): '+plan.posibles.slice(0,5).join('; ')+(plan.posibles.length>5?'…':'')+'. Si alguno es la misma persona, cancela y pide a la IA que use editar en vez de crear.\n':'')
+'\nNo hay deshacer: haz antes una copia. Después se te ofrecerá publicar el árbol oficial.';
if(!(await confirmarApp(msg,{titulo:'Importar archivo de cambios',textoAceptar:'Aplicar'})))return;
on('Reservando los IDs de las fichas nuevas...',0);
try{await impCambiosReservar(plan.reservar);}
catch(err){off();if(err.message==='sesion_caducada'&&typeof avisarSesionDriveCaducada==='function'){avisarSesionDriveCaducada();return;}toast('Importación cancelada, no se ha aplicado nada: '+err.message,true);return;}
await cederPantalla();
var ok=0,fallos=[],lote=loteCambiosNuevo(),tCes=performance.now();
try{
for(var i=0;i<lista.length;i++){
var c=lista[i],bien=false;
try{bien=aplicarCambioALaBase(c,lote);}catch(e){bien=false;}
if(bien)ok++;else fallos.push(c.tipo+' '+c.personaId);
if(performance.now()-tCes>200||i===lista.length-1){actualizarProgresoAccion('Aplicando los cambios al árbol ('+(i+1)+' de '+lista.length+')...',(i+1)/lista.length*80);await cederPantalla();tCes=performance.now();}
}
actualizarProgresoAccion('Reconstruyendo los índices del árbol...',85);
await cederPantalla();
}finally{loteCambiosCerrar(lote);}
actualizarProgresoAccion('Guardando el árbol en este dispositivo...',92);
await cederPantalla();
await sAll(D);
actualizarProgresoAccion('Actualizando la pantalla...',98);
await cederPantalla();
rStats();refrescarVistaTrasCambios();
off();
toast('Aplicados '+ok+' de '+lista.length+' registros'+(fallos.length?'; no aplicables: '+fallos.slice(0,6).join(', ')+(fallos.length>6?'…':''):''),!!fallos.length);
await ofrecerPublicarArbolOficial();
}catch(err){off();if(err.message==='sesion_caducada'&&typeof avisarSesionDriveCaducada==='function'){avisarSesionDriveCaducada();return;}toast('No se pudo importar: '+err.message,true);}
}
