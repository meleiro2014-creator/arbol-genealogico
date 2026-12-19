/* El Libro de los Ancestros — cambios.js (paso 5c del plan, v2026.12.11.11)
   Registro de cambios (conformidades) para la página de control: 54 declaraciones COPIADAS tal cual de index.html,
   en el mismo orden. index.html conserva su copia hasta que se confirme que aquí funciona (fase 9).
   Lo que en el Libro abre otras pantallas (ficha, fichas A | B, repintar el árbol, estadísticas de Inicio) lo define
   index_control.html con su propia versión. Se carga solo al abrir el mosaico. Script clásico, no módulo. */
var CAMBIOS_VERSION='2026.12.19.4';
var DRIVE_BACKUP_FILENAME='backup-arbol.json';
var BACKUP_HISTORICO_PREFIJO='backup-arbol-';
var BACKUP_HISTORICO_MAX=5;
var BACKUP_HISTORICO_REGEX=/^backup-arbol-(\d{4})-(\d{2})-(\d{2})\.json$/;
var ETIQUETAS_TIPO_USUARIO={administrador:'Archivero',colaborador:'Cronista',amigo:'Allegado',lector:'Guardián'};
function mostrarMiIdentidad(){
if(googleIdentidad&&(googleIdentidad.name||googleIdentidad.email)){
var txt=googleIdentidad.name||googleIdentidad.email;
if(googleIdentidad.email&&googleIdentidad.name)txt+=' ('+googleIdentidad.email+')';
toast('Identificado como: '+txt+' · '+(ETIQUETAS_TIPO_USUARIO[tipoUsuarioActual()]||'sin acceso'));
}else{
toast('Sin sesión de Google conectada. Conecta para que tus ediciones queden atribuidas.',true);
}
}
var confirmarAppResolver=null;
function confirmarApp(mensaje,opciones){
opciones=opciones||{};
return new Promise(function(resolve){
var modal=document.getElementById('modalConfirmApp');
if(!modal){resolve(window.confirm(mensaje));return;}
document.getElementById('modalConfirmAppTitulo').textContent=opciones.titulo||'¿Continuar?';
document.getElementById('modalConfirmAppTexto').textContent=mensaje;
var btnAceptar=document.getElementById('modalConfirmAppAceptar'),btnCancelar=document.getElementById('modalConfirmAppCancelar');
btnAceptar.textContent=opciones.textoAceptar||'Continuar';
btnCancelar.textContent=opciones.textoCancelar||'Cancelar';
confirmarAppResolver=resolve;
modal.style.display='flex';
btnAceptar.focus();
});
}
function resolverConfirmarApp(valor){
document.getElementById('modalConfirmApp').style.display='none';
if(confirmarAppResolver){var r=confirmarAppResolver;confirmarAppResolver=null;r(valor);}
}
var progresoAccionNivel=0;
var __cedQ=[],__cedCh=null;
function cederHiloSinPintar(){
return new Promise(function(res){
try{
if(!__cedCh){__cedCh=new MessageChannel();__cedCh.port1.onmessage=function(){var f=__cedQ.shift();if(f)f();};}
__cedQ.push(res);__cedCh.port2.postMessage(0);
}catch(e){setTimeout(res,0);}
});
}
function cederPantalla(){
if(document.hidden)return cederHiloSinPintar();
return new Promise(function(res){
var hecho=false;
function f(){if(!hecho){hecho=true;document.removeEventListener('visibilitychange',alOcultar);res();}}
function alOcultar(){if(document.hidden)f();}   /* si se minimiza justo mientras espera, no se queda esperando al pintado */
document.addEventListener('visibilitychange',alOcultar);
try{requestAnimationFrame(function(){setTimeout(f,0);});}catch(e){}
setTimeout(f,80);
});
}
function actualizarProgresoAccion(texto,pct){
var w=document.getElementById('progresoAccionWrap');if(!w)return;
var b=w.querySelector('.pf'),t=w.querySelector('.progreso-drive-texto');
if(b){
if(typeof pct==='number'){b.className='pf';b.style.width=Math.max(0,Math.min(100,Math.round(pct)))+'%';}
else{b.className='pf indet';b.style.width='';}
}
if(t&&texto)t.textContent=texto;
}
function mostrarProgresoAccion(texto,pct){
progresoAccionNivel++;
actualizarProgresoAccion(texto,pct);
var w=document.getElementById('progresoAccionWrap');if(w)w.style.display='block';
}
function ocultarProgresoAccion(){
progresoAccionNivel=Math.max(0,progresoAccionNivel-1);
if(progresoAccionNivel===0){var w=document.getElementById('progresoAccionWrap');if(w)w.style.display='none';}
}
var CAMBIOS_CARGANDO=false;
function cambiosMarcaTiempo(c){return String((c&&(c.actualizadoEn||c.resueltoEn||c.fecha))||'');}
function fusionarRegistroCambios(remotos,locales,eliminar){
var el={};(eliminar||[]).forEach(function(i){el[String(i)]=1;});
var porId={},orden=[];
(remotos||[]).forEach(function(c){if(!c)return;var k=String(c.id);if(el[k]||porId[k])return;porId[k]=c;orden.push(k);});
(locales||[]).forEach(function(c){if(!c)return;var k=String(c.id);if(el[k])return;var r=porId[k];if(!r){porId[k]=c;orden.push(k);}else if(cambiosMarcaTiempo(c)>=cambiosMarcaTiempo(r))porId[k]=c;});
var res=orden.map(function(k){return porId[k];});
res.sort(function(a,b){return String(a.fecha||'')<String(b.fecha||'')?-1:(String(a.fecha||'')>String(b.fecha||'')?1:0);});
return res;
}
async function guardarCambiosArbolCompleto(lista,eliminar){
for(var intento=0;intento<8;intento++){
var f=await obtenerArchivoCambiosDrive();
if(!f){var inicial=fusionarRegistroCambios([],lista,eliminar);await subirCambiosDriveDatos(inicial,null);CAMBIOS_CACHE=inicial;return CAMBIOS_CACHE.slice();}
var rd=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(rd.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rd.ok)throw new Error('No se pudo descargar cambios-arbol.json');
var etag=rd.headers.get('ETag')||rd.headers.get('etag')||null;
var remoto=normalizarArchivoCambios(await rd.json());
var fusion=fusionarRegistroCambios(remoto.cambios,lista,eliminar);
var contenido=JSON.stringify({formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:new Date().toISOString(),cambios:fusion});
var hdr={Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'};
if(etag)hdr['If-Match']=etag;
var rp=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+f.id+'?uploadType=media',{method:'PATCH',headers:hdr,body:contenido});
if(rp.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(rp.status===412){await new Promise(function(ok){setTimeout(ok,250+Math.random()*500);});continue;}
if(!rp.ok)throw new Error('Drive respondió '+rp.status);
CAMBIOS_CACHE=fusion;return CAMBIOS_CACHE.slice();
}
throw new Error('El registro de cambios está siendo modificado por otras personas; vuelve a intentarlo en unos segundos');
}
/* Lectura-modificación-escritura del registro de cambios (v2026.12.15.1). En cada intento descarga la versión actual de
   Drive, aplica `transformar(lista)` (debe devolver la lista completa nueva y ser repetible) y la sube con If-Match. Si
   alguien escribió en medio (412), repite desde la versión nueva. A diferencia de guardarCambiosArbolCompleto, no fusiona
   por id con «gana el más reciente»: lo que se sube es exactamente lo que devuelve `transformar`, así un registro que
   el Archivero acaba de resolver nunca se reabre y los registros anulados desaparecen. */
async function actualizarCambiosArbolAtomico(transformar){
for(var intento=0;intento<8;intento++){
var f=await obtenerArchivoCambiosDrive();
var actual=[],etag=null;
if(f){
var rd=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(rd.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rd.ok)throw new Error('No se pudo descargar cambios-arbol.json');
etag=rd.headers.get('ETag')||rd.headers.get('etag')||null;
actual=normalizarArchivoCambios(await rd.json()).cambios;
}
var nueva=transformar(actual.slice());
if(!Array.isArray(nueva))throw new Error('Registro de cambios no válido');
nueva.sort(function(a,b){var x=String(a.fecha||''),y=String(b.fecha||'');return x<y?-1:(x>y?1:0);});
if(!f){await subirCambiosDriveDatos(nueva,null);CAMBIOS_CACHE=nueva;return CAMBIOS_CACHE.slice();}
var contenido=JSON.stringify({formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:new Date().toISOString(),cambios:nueva});
var hdr={Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'};
if(etag)hdr['If-Match']=etag;
var rp=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+f.id+'?uploadType=media',{method:'PATCH',headers:hdr,body:contenido});
if(rp.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(rp.status===412){await new Promise(function(ok){setTimeout(ok,250+Math.random()*500);});continue;}
if(!rp.ok)throw new Error('Drive respondió '+rp.status);
CAMBIOS_CACHE=nueva;return CAMBIOS_CACHE.slice();
}
throw new Error('El registro de cambios está siendo modificado por otras personas; vuelve a intentarlo en unos segundos');
}
function formatoFechaCambio(f){try{return new Date(f).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'});}catch(e){return f||'';}}
async function eliminarRegistroCambio(id){if(!(await confirmarApp('Se eliminará este registro de cambios del archivo cambios-arbol.json de Drive.')))return;try{var arr=await refrescarCambiosDesdeDrive();var i=arr.findIndex(function(x){return x.id===id;});if(i<0)return;arr.splice(i,1);await guardarCambiosArbolCompleto(arr,[id]);actualizarContadorCambios();mostrarCambios('pendientes');toast('Registro eliminado');}catch(err){toast('No se pudo eliminar el registro: '+err.message,true);}}
function cambioPersonasEnLiza(c,arr){
  var ids=[],vistos={};vistos[String(c.personaId)]=1;
  var anadir=function(x){x=x==null?'':String(x);if(!x||vistos[x]||!PI[x])return;vistos[x]=1;ids.push(x);};
  (arr||[]).forEach(function(o){
    if(!o||o===c||!o.personaId||o.estado==='eliminado')return;
    if(o.usuario===c.usuario&&o.fecha===c.fecha)anadir(o.personaId);
  });
  /* los enlaces familiares solo cuentan si no hay otra ficha tocada en la misma operación */
  if(!ids.length){
    var enlaces=['PADRE','MADRE'].concat(typeof CAMPOS_CONYUGE!=='undefined'?CAMPOS_CONYUGE:[]);
    (c.campos||[]).forEach(function(k){
      if(!k||enlaces.indexOf(k.campo)<0)return;
      anadir(k.despues);anadir(k.antes);
    });
  }
  /* operaciones masivas (más de 3 personas) no son una comparación A | B */
  return ids.length&&ids.length<=3?ids:[];
}
function botonFichasCambio(c,arr){
  if(!c||!c.personaId||!PI[c.personaId]||!puedeMarcarBorrar())return '';
  var otros=cambioPersonasEnLiza(c,arr);
  return otros.map(function(idB){
    var nom=fn(PI[idB]).replace(/\s+/g,' ').trim()||('ID '+idB);
    var txt=otros.length>1?('Fichas A | B con '+nom):'Fichas A | B';
    return '<button type="button" class="ef-btn ghost" title="Abrir las dos fichas una al lado de la otra para editarlas o unirlas" onclick="abrirDual(\''+safeId(c.personaId)+'\',\''+safeId(idB)+'\')"><i class="fa-solid fa-table-columns"></i> '+esc(txt)+'</button>';
  }).join('');
}
function registrarUltimaCopia(){guardarValorCFG('ultimaCopiaFecha',new Date().toISOString()).then(actualizarBackupWarnPill);}
function actualizarBackupWarnPill(){
var cont=document.getElementById('backupWarnPill');
if(!cont)return;
cont.innerHTML='';
}
function safeId(sid){return String(sid).replace(/\\/g,'\\\\').replace(/'/g,"\\'");}
function memMiga(p){try{localStorage.setItem('memProbe',JSON.stringify({paso:p,heap:memHeap()}));}catch(e){}}
function memMigaFin(){try{localStorage.removeItem('memProbe');}catch(e){}}
function memHeap(){var m=window.performance&&performance.memory;return m?m.usedJSHeapSize:0;}
function puedeMarcarBorrar(){return esAdministrador()||esColaborador();}
function reemplazoCopia(k,v){if(k==='FOTO'||k==='FOTO_FECHA'||(k.length&&k.charAt(0)==='_'))return undefined;return v;}
async function blobDatosCopia(personas,alProgreso){await textosAsegurar();var cab=JSON.stringify({formato:'Libro de los Ancestros',version:1,fecha:new Date().toISOString()}),partes=[cab.slice(0,-1)+',"personas":['],N=1000;
for(var i=0;i<personas.length;i+=N){var s=JSON.stringify(personas.slice(i,i+N),reemplazoCopia);partes.push((i?',':'')+s.slice(1,-1));if(alProgreso)alProgreso(i,personas.length);await new Promise(function(r){setTimeout(r,0);});}
partes.push(']}');return new Blob(partes,{type:'application/json'});}
var remotoArbolMod=null,remotoFotosMod=null,fotoFolderIdCache=null,marcaArbolPendiente=null,marcarArbolVistoTrasSubir=false;
function formatoFechaBackup(d){
d=d||new Date();
return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function nombreBackupHistorico(fechaAAAAMMDD){return BACKUP_HISTORICO_PREFIJO+fechaAAAAMMDD+'.json';}
function esNombreBackupHistorico(nombre){return BACKUP_HISTORICO_REGEX.test(String(nombre||''));}
function fechaDeNombreBackup(nombre){
var m=BACKUP_HISTORICO_REGEX.exec(String(nombre||''));
if(!m)return null;
return m[1]+'-'+m[2]+'-'+m[3];
}
async function buscarBackupHistoricoPorNombre(nombreExacto){
var folderId=await obtenerCarpetaArbolOficialId(true);
if(!folderId)return null;
var q="'"+folderId+"' in parents and name='"+String(nombreExacto).replace(/'/g,"\\'")+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
return(d.files&&d.files.length)?d.files[0]:null;
}
async function limpiarBackupsHistoricosAntiguos(){
var backups=await listarBackupsHistoricosDrive();
backups=backups.filter(function(f){return esNombreBackupHistorico(f.name)&&(!f.mimeType||f.mimeType.indexOf('json')>=0);});
if(backups.length<=BACKUP_HISTORICO_MAX)return{eliminadas:0,total:backups.length};
backups.sort(function(a,b){var fa=fechaDeNombreBackup(a.name),fb=fechaDeNombreBackup(b.name);return fa<fb?-1:(fa>fb?1:0);});
var sobrantes=backups.slice(0,backups.length-BACKUP_HISTORICO_MAX);
var eliminadas=0,errores=0;
for(var i=0;i<sobrantes.length;i++){
if(!esNombreBackupHistorico(sobrantes[i].name))continue;
try{await eliminarArchivoDriveTrash(sobrantes[i].id);eliminadas++;}
catch(err){errores++;console.warn('No se pudo eliminar la copia histórica antigua '+sobrantes[i].name+' (se conserva):',err.message);}
}
return{eliminadas:eliminadas,errores:errores,total:backups.length};
}
async function subirCopiaADrive(contenedorId){
contenedorId=contenedorId||'subirCopiaProgresoWrap';
if(!await exigirIdentidadGoogle())return;
if(!esAdministrador()){toast('Solo el Archivero puede subir copias a Drive',true);return;}
if(!D.length){toast('No hay datos para subir',true);return;}
if(subiendoCopiaDrive){toast('Ya hay una subida de copia en curso; espera a que termine',true);return;}
if(!GOOGLE_CLIENT_ID||GOOGLE_CLIENT_ID.indexOf('TU_CLIENT_ID')===0){toast('Falta configurar el Client ID de Google en el código',true);return;}
if(!driveRootFolderId){toast('No hay ninguna carpeta de Drive configurada',true);return;}
mostrarProgresoDrive('Comprobando la conexión con Google Drive...',contenedorId);
if(!tokenDriveValido()){
actualizarProgresoDrive('Conectando con Google Drive...',contenedorId);
try{await conectarGoogleDrive();}catch(err){ocultarProgresoDrive(contenedorId);toast('No se pudo conectar con Google Drive: '+err.message,true);return;}
}
var carpetaArbolOficial;
try{carpetaArbolOficial=await obtenerCarpetaArbolOficialId(true);}catch(err){ocultarProgresoDrive(contenedorId);toast('No se pudo preparar la carpeta ARBOL_OFICIAL: '+err.message,true);return;}
if(!carpetaArbolOficial){ocultarProgresoDrive(contenedorId);toast('No se pudo preparar la carpeta ARBOL_OFICIAL',true);return;}
subiendoCopiaDrive=true;
try{
memMiga('Subida a Drive · preparar los datos');
/* Datos y fotos van separados desde aquí (ver separarDatosYFotos): los datos
   siguen el mismo circuito de siempre (histórico fechado + alias), las fotos
   solo se suben como alias "actual", sin histórico. */
var blobDatos=await blobDatosCopia(D,function(i,n){actualizarProgresoDrive('Preparando los datos ('+i+' de '+n+')...',contenedorId);});
var fechaHoy=formatoFechaBackup(new Date());
var nombreHoy=nombreBackupHistorico(fechaHoy);
/* 1-2) Subir (o, si ya existe una copia de hoy, sobrescribir esa misma: cada fecha
   representa una única copia independiente, punto 26) la copia fechada a la
   carpeta ARBOL_OFICIAL. */
actualizarProgresoDrive('Comprobando si ya existe una copia de hoy...',contenedorId);
memMiga('Subida a Drive · subir la copia fechada');
var existenteHoy;
try{existenteHoy=await buscarBackupHistoricoPorNombre(nombreHoy);}
catch(e){if(e.message==='sesion_caducada'){ocultarProgresoDrive(contenedorId);avisarSesionDriveCaducada();subiendoCopiaDrive=false;return;}throw e;}
actualizarProgresoDrive('Subiendo los datos de hoy ('+D.length+' personas)...',contenedorId);
var rHistorico=await subirArchivoDriveBlob(nombreHoy,blobDatos,'application/json',carpetaArbolOficial,existenteHoy?existenteHoy.id:null);
/* 3) Verificación. Si falla aquí, se aborta sin tocar copias históricas ni el alias. */
if(!rHistorico.ok){var errTxt=await rHistorico.text();throw new Error('No se pudo crear la copia blindada de hoy (Drive respondió '+rHistorico.status+'): '+errTxt.slice(0,200));}
/* 4) Limpieza: solo ahora que la copia nueva está confirmada. */
actualizarProgresoDrive('Limpiando copias históricas antiguas...',contenedorId);
var resultadoLimpieza=null;
try{resultadoLimpieza=await limpiarBackupsHistoricosAntiguos();}
catch(errLimpieza){console.warn('No se pudo completar la limpieza de copias antiguas (la copia nueva se conserva de todos modos):',errLimpieza.message);}
/* 5) Alias de la carpeta ARBOL_OFICIAL, para restauración general (cualquier usuario). */
actualizarProgresoDrive('Actualizando la copia general de restauración...',contenedorId);
var aliasOk=true,aliasError='';
try{
memMiga('Subida a Drive · subir el alias backup-arbol.json');
var existenteAlias=await buscarArchivoBackupDrive();
var rAlias=await subirArchivoDriveBlob(DRIVE_BACKUP_FILENAME,blobDatos,'application/json',carpetaArbolOficial,existenteAlias?existenteAlias.id:null);
if(!rAlias.ok){aliasOk=false;aliasError='Drive respondió '+rAlias.status;}
else{try{actualizarProgresoDrive('Preparando el paquete de diferencias...',contenedorId);var rPub=await anotarPublicacionArbolOficial(carpetaArbolOficial,function(m){actualizarProgresoDrive(m,contenedorId);});if(rPub&&rPub.resumen)console.info('Publicación:',rPub.resumen);if(rPub&&rPub.error)toast('Aviso: la copia se publicó, pero no se pudo preparar el paquete de diferencias ('+rPub.error+'). Los dispositivos restaurarán la copia completa.',true);}catch(eMarca){}}
}catch(errAlias){aliasOk=false;aliasError=errAlias.message;}
/* backup-fotos.json ya no se genera ni se sube: nada lo lee (restaurar el árbol oficial es solo datos y las fotos están una a una en FOTO). */
registrarUltimaCopia();
registrarSincronizacionDrive();
if(aliasOk)marcarArbolVistoTrasSubir=true;
actualizarFechaArbolOficial();
var msg='Copia blindada subida a Drive ('+D.length+' personas) · '+nombreHoy;
if(resultadoLimpieza&&resultadoLimpieza.eliminadas)msg+=' · eliminada(s) '+resultadoLimpieza.eliminadas+' copia(s) histórica(s) más antigua(s)';
toast(msg);
if(!aliasOk)toast('Aviso: la copia fechada se guardó correctamente, pero no se pudo actualizar el alias '+DRIVE_BACKUP_FILENAME+' ('+aliasError+')',true);
}catch(err){toast('No se pudo subir la copia a Drive: '+err.message,true);}
finally{memMigaFin();subiendoCopiaDrive=false;ocultarProgresoDrive(contenedorId);}
}
function compactarConyuguesTras(p,id){var hubo=false,i;for(i=1;i<=6;i++){if(String(p['M'+i])===id){p['M'+i]='';p['MF'+i]='';p['ML'+i]='';hubo=true;}}if(!hubo)return;var slots=[];for(i=1;i<=6;i++){if(p['M'+i]!==undefined&&p['M'+i]!==null&&String(p['M'+i])!=='')slots.push({m:p['M'+i],f:p['MF'+i],l:p['ML'+i]});}for(i=1;i<=6;i++){var s=slots[i-1];p['M'+i]=s?s.m:'';p['MF'+i]=s?(s.f==null?'':s.f):'';p['ML'+i]=s?(s.l==null?'':s.l):'';}}
function loteCambiosNuevo(){return {elim:{},n:0};}
function loteCambiosCerrar(lote){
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
}
function aplicarCambioALaBase(c,lote){var id=String(c.personaId),campos=c.campos||[];if(c.tipo==='eliminar'){if(!PI[id])return false;if(lote){if(lote.elim[id])return false;lote.elim[id]=1;lote.n++;return true;}D=D.filter(function(p){return String(p.ID)!==id;}).map(function(p){var copia={};Object.keys(p).forEach(function(k){copia[k]=p[k];});['PADRE','MADRE'].forEach(function(f){if(String(copia[f])===id)copia[f]='';});compactarConyuguesTras(copia,id);if(copia.AMIGOS!=null){var la=Array.isArray(copia.AMIGOS)?copia.AMIGOS.map(String):(typeof copia.AMIGOS==='string'&&copia.AMIGOS.trim()?copia.AMIGOS.split(/[,;|]/).map(function(s){return String(s).trim();}):[]);copia.AMIGOS=la.filter(function(aid){return String(aid)!==id;});}return copia;});bIdx(D);return true;}if(c.tipo==='crear'){if(lote&&lote.elim[id])loteCambiosCerrar(lote);if(PI[id]){/* el ID ya existe: solo se da por aplicado si es la misma persona (NOMBRE y APELLIDO1 coinciden); si no, queda pendiente y avisa para no perder una ficha nueva */var ex=PI[id],comp=0,igual=true;campos.forEach(function(k){if(k.campo==='NOMBRE'||k.campo==='APELLIDO1'){comp++;if(String(ex[k.campo]||'').trim().toLowerCase()!==String(k.despues||'').trim().toLowerCase())igual=false;}});if(comp>0&&igual)return true;var compat=comp>0&&campos.every(function(k){if(k.campo!=='NOMBRE'&&k.campo!=='APELLIDO1')return true;var v=String(k.despues||'').trim().toLowerCase();return v===''||v===String(ex[k.campo]||'').trim().toLowerCase();});if(compat&&typeof CAMBIOS_CACHE!=='undefined'&&Array.isArray(CAMBIOS_CACHE)&&CAMBIOS_CACHE.some(function(o){return o&&o!==c&&String(o.personaId)===id&&o.usuario===c.usuario&&o.tipo!=='crear'&&o.estado!=='rechazado';}))return true;
/* Cadena de ediciones: el «crear» pudo llevar un nombre o apellido provisional (p. ej. «de Noruega») que una edición posterior cambió. Si cada NOMBRE/APELLIDO1 no vacío del «crear» aparece como valor «antes» de una edición posterior de ese mismo ID, y la ficha actual lleva un valor de esa misma cadena (no el de otra persona que ocupe el ID), es la misma ficha y el «crear» se da por aplicado. */
var nomsCrear=campos.filter(function(k){return(k.campo==='NOMBRE'||k.campo==='APELLIDO1')&&String(k.despues||'').trim()!=='';});
if(nomsCrear.length&&typeof CAMBIOS_CACHE!=='undefined'&&Array.isArray(CAMBIOS_CACHE)){var posteriores=CAMBIOS_CACHE.filter(function(o){return o&&o!==c&&String(o.personaId)===id&&o.tipo!=='crear'&&o.tipo!=='eliminar'&&o.estado!=='rechazado'&&String(o.fecha||'')>=String(c.fecha||'');});
var seguida=nomsCrear.every(function(k){var v=String(k.despues||'').trim().toLowerCase();return posteriores.some(function(o){return(o.campos||[]).some(function(q){return q.campo===k.campo&&String(q.antes||'').trim().toLowerCase()===v;});});});
if(seguida){var exC=PI[id];var mismaCadena=['NOMBRE','APELLIDO1'].every(function(campo){var v=String(exC[campo]||'').trim().toLowerCase();if(v==='')return true;var vals=[];campos.forEach(function(k){if(k.campo===campo)vals.push(String(k.despues||'').trim().toLowerCase());});posteriores.forEach(function(o){(o.campos||[]).forEach(function(q){if(q.campo===campo)vals.push(String(q.despues||'').trim().toLowerCase());});});return vals.indexOf(v)>=0;});
if(mismaCadena)return true;}}
return false;}var nuevo={ID:id};campos.forEach(function(k){nuevo[k.campo]=k.despues;});nuevo.ID=id;D.push(nuevo);if(lote)PI[id]=nuevo;else bIdx(D);return true;}var p=PI[id];if(!p||(lote&&lote.elim[id]))return false;campos.forEach(function(k){p[k.campo]=k.despues;});if(!lote)bIdx(D);return true;}
async function reconstruirFichasPerdidas(arr,objetivo){
var falt={};
(objetivo||[]).forEach(function(c){
if(!c||c.estado!=='pendiente'||c.tipo==='crear'||c.tipo==='eliminar'||c.tipo==='fusionar')return;
var id=String(c.personaId==null?'':c.personaId);
if(!id||PI[id])return;
falt[id]=1;
});
(arr||[]).forEach(function(c){if(c&&c.tipo==='eliminar'&&c.estado!=='rechazado')delete falt[String(c.personaId)];});
/* Si el «crear» de esa ficha sigue pendiente en el registro, NO se recrea en blanco: lo creará el propio «crear» (que debe aplicarse antes que sus ediciones). Recrearla en blanco hacía fallar después su «crear». */
(arr||[]).forEach(function(c){if(c&&c.tipo==='crear'&&c.estado==='pendiente')delete falt[String(c.personaId)];});
var ids=Object.keys(falt);
if(!ids.length)return 0;
var res=await leerIdsReservadosDrive();
var set={};(res.reservados||[]).forEach(function(n){set[String(n)]=1;});
var n=0;
ids.forEach(function(id){
if(!set[id])return;
var nuevo={ID:id,APROX:'',MotivoAprox:'',NoVISIBLE:'',APELLIDO1:'',APELLIDO2:'',NOMBRE:'',PADRE:'',MADRE:'',LUGARNAC:'',LUGARDEF:'',OBSERVACIONES:'',SEXO:'',FechaEdicion:'',NACD:null,NACM:null,NACA:null,DEFD:null,DEFM:null,DEFA:null,M1:'',MF1:'',ML1:'',M2:'',MF2:'',ML2:'',M3:'',MF3:'',ML3:'',M4:'',MF4:'',ML4:'',M5:'',MF5:'',ML5:'',M6:'',MF6:'',ML6:'',FALLECIDO:'',FOTO:'',FOTO_FECHA:'',ANOCALC:'',ANOCALC_MOTIVO:'',ANOCALC_DISTANCIA:'',ETIQUETAS:'',LUGARCALC:'',LUGARCALC_CONFIANZA:'',LUGARCALC_MOTIVO:'',AMIGOS:[]};
D.push(nuevo);PI[id]=nuevo;n++;
});
if(n)bIdx(D);
return n;
}
/* Errores del registro de cambios (v2026.12.13.3): cuando un cambio no se puede aplicar (al dar «Conforme» o «Conforme a
   todos») el motivo queda ANOTADO EN SU PROPIO REGISTRO (campos error y errorEn de cambios-arbol.json) y se ve en la
   tarjeta, en vez de quedarse el cambio pendiente sin explicación. Al aplicarse bien más tarde, la anotación se borra. */
function motivoCambioNoAplicable(c,arr){
var id=String(c.personaId),ex=PI[id];
function nom(p){return [p.NOMBRE,p.APELLIDO1,p.APELLIDO2].filter(Boolean).join(' ')||'(sin nombre)';}
if(c.tipo==='eliminar')return 'La ficha '+id+' ya no existe en el árbol, no hay nada que eliminar.';
if(c.tipo==='crear'){return ex?'El ID '+id+' ya lo ocupa '+nom(ex)+', que no coincide con la ficha que se quiere crear.':'No se pudo crear la ficha '+id+'.';}
var creacionPendiente=(arr||[]).some(function(o){return o&&o!==c&&o.tipo==='crear'&&o.estado==='pendiente'&&String(o.personaId)===id;});
if(creacionPendiente)return 'Antes hay que dar conformidad a la creación de la ficha '+id+' (primero «crear» y después sus ediciones).';
return 'La ficha '+id+' no existe en el árbol de quien da la conformidad (quizá su «crear» no llegó a aplicarse) o ya se eliminó.';
}
function anotarErrorCambio(c,motivo){c.error=String(motivo||'Error sin detalle').slice(0,300);c.errorEn=new Date().toISOString();c.actualizadoEn=c.errorEn;}
function limpiarErrorCambio(c){delete c.error;delete c.errorEn;}
async function aprobarCambio(id){
if(!esAdministrador()){toast('Solo el Archivero puede dar conformidad',true);return;}
var barra=true;
mostrarProgresoAccion('Leyendo el registro de cambios...');
function quitarBarra(){if(barra){barra=false;ocultarProgresoAccion();}}
try{
var arr=await refrescarCambiosDesdeDrive();
var c=arr.find(function(x){return x.id===id;});
if(!c||c.estado!=='pendiente'){quitarBarra();return;}
actualizarProgresoAccion('Aplicando el cambio al árbol...');
await cederPantalla();
try{await reconstruirFichasPerdidas(arr,[c]);}catch(eRec){}
if(!aplicarCambioALaBase(c)){var motivo=motivoCambioNoAplicable(c,arr);anotarErrorCambio(c,motivo);actualizarProgresoAccion('Anotando el error en el registro de cambios...');try{await guardarCambiosArbolCompleto(arr);}catch(eAn){}quitarBarra();mostrarCambios('pendientes');toast('No se pudo aplicar: '+motivo+' Queda anotado en el registro.',true);return;}
limpiarErrorCambio(c);c.estado='conforme';c.resueltoPor=(googleIdentidad&&(googleIdentidad.name||googleIdentidad.email))||'Archivero';c.resueltoEn=new Date().toISOString();c.actualizadoEn=c.resueltoEn;
actualizarProgresoAccion('Guardando el registro de cambios en Drive...');
await guardarCambiosArbolCompleto(arr);
actualizarProgresoAccion('Guardando el árbol en este dispositivo...');
await cederPantalla();
await sAll(D);
actualizarProgresoAccion('Actualizando la pantalla...');
await cederPantalla();
rStats();actualizarContadorCambios();mostrarCambios('pendientes');refrescarVistaTrasCambios();
quitarBarra();
toast('Cambio aplicado y conforme.');
await ofrecerPublicarArbolOficial();
}catch(err){quitarBarra();toast('No se pudo guardar: '+err.message,true);}
}
async function rechazarCambio(id){if(!esAdministrador()){toast('Solo el Archivero puede rechazar cambios',true);return;}try{var arr=await refrescarCambiosDesdeDrive();var c=arr.find(function(x){return x.id===id;});if(!c||c.estado!=='pendiente')return;c.estado='rechazado';c.resueltoPor=(googleIdentidad&&(googleIdentidad.name||googleIdentidad.email))||'Archivero';c.resueltoEn=new Date().toISOString();c.actualizadoEn=c.resueltoEn;await guardarCambiosArbolCompleto(arr);actualizarContadorCambios();mostrarCambios('pendientes');toast('Cambio rechazado (no se aplico al arbol)');}catch(err){toast('No se pudo rechazar: '+err.message,true);}}
function aprobarTodosCambios(){
if(!esAdministrador()){toast('Solo el Archivero puede dar conformidad',true);return;}
refrescarCambiosDesdeDrive().then(async function(arr){
var pend=arr.filter(function(c){return c.estado==='pendiente';}).map(function(c,i){return{c:c,i:i};}).sort(function(a,b){return(a.c.tipo==='crear'?0:1)-(b.c.tipo==='crear'?0:1)||a.i-b.i;}).map(function(o){return o.c;});
if(!pend.length)return;
if(!(await confirmarApp('Se aplicarán al árbol y se marcarán COMO CONFORME '+pend.length+' cambio(s).')))return;
var aplicados=0,fallidos=0;
var quien=(googleIdentidad&&(googleIdentidad.name||googleIdentidad.email))||'Archivero';
var barra=true;
mostrarProgresoAccion('Aplicando los cambios al árbol...',0);
function quitarBarra(){if(barra){barra=false;ocultarProgresoAccion();}}
try{
await cederPantalla();
var lote=loteCambiosNuevo(),tCes=performance.now();
try{await reconstruirFichasPerdidas(arr,pend);}catch(eRec){}
try{
for(var i=0;i<pend.length;i++){
var c=pend[i];
if(aplicarCambioALaBase(c,lote)){aplicados++;limpiarErrorCambio(c);c.estado='conforme';c.resueltoPor=quien;c.resueltoEn=new Date().toISOString();c.actualizadoEn=c.resueltoEn;}else{fallidos++;anotarErrorCambio(c,motivoCambioNoAplicable(c,arr));}
if(performance.now()-tCes>200||i===pend.length-1){
actualizarProgresoAccion('Aplicando los cambios al árbol ('+(i+1)+' de '+pend.length+')...',(i+1)/pend.length*70);
await cederPantalla();tCes=performance.now();
}
}
}finally{loteCambiosCerrar(lote);}
actualizarProgresoAccion('Guardando el registro de cambios en Drive...',75);
await guardarCambiosArbolCompleto(arr);
actualizarProgresoAccion('Guardando el árbol en este dispositivo...',90);
await cederPantalla();
await sAll(D);
actualizarProgresoAccion('Actualizando la pantalla...',98);
await cederPantalla();
rStats();actualizarContadorCambios();mostrarCambios('pendientes');refrescarVistaTrasCambios();
quitarBarra();
toast('Conformidad a '+aplicados+' cambio(s)'+(fallidos?'; '+fallidos+' no aplicables siguen pendientes, con el motivo anotado en cada registro':'')+'.');
await ofrecerPublicarArbolOficial();
}catch(err){quitarBarra();toast('No se pudo guardar: '+err.message,true);}
}).catch(function(err){toast('No se pudo leer el registro de cambios: '+err.message,true);});
}
async function ofrecerPublicarArbolOficial(){
if(!esAdministrador())return;
if(subiendoCopiaDrive)return;
if(!(await confirmarApp('¿Quieres publicar ahora el árbol oficial en Google Drive para que el resto de la familia vea este cambio?',{titulo:'Publicar árbol oficial',textoAceptar:'Publicar ahora',textoCancelar:'Más tarde'})))return;
await subirCopiaADrive('progresoAccionWrap');
}
function eliminarTodosCambiosPendientes(){if(!esAdministrador()){toast('Solo el Archivero puede eliminar cambios en bloque',true);return;}refrescarCambiosDesdeDrive().then(async function(arr){var pend=arr.filter(function(c){return c.estado==='pendiente';});if(!pend.length)return;if(!(await confirmarApp('Se eliminarán '+pend.length+' registro(s) de cambios pendientes del archivo cambios-arbol.json de Drive (no afecta a los datos del árbol, que ya están guardados).')))return;var restantes=arr.filter(function(c){return c.estado!=='pendiente';});try{await guardarCambiosArbolCompleto(restantes,pend.map(function(c){return c.id;}));actualizarContadorCambios();mostrarCambios('pendientes');toast(pend.length+' registro(s) de cambios eliminados');}catch(err){toast('No se pudieron eliminar los registros: '+err.message,true);}}).catch(function(err){toast('No se pudo leer el registro de cambios: '+err.message,true);});}
function vaciarHistorialResueltoCambios(){
if(!esAdministrador()){toast('Solo el Archivero puede vaciar el historial',true);return;}
refrescarCambiosDesdeDrive().then(async function(arr){
var resueltos=arr.filter(function(c){return c.estado==='conforme'||c.estado==='rechazado'||c.estado==='confirmado';});
if(!resueltos.length)return;
if(!(await confirmarApp('Se eliminarán '+resueltos.length+' registro(s) ya resueltos (conforme/rechazado/confirmado) del archivo cambios-arbol.json de Drive.\n\nEsto NO deshace ningún cambio ya aplicado al árbol ni afecta a las propuestas todavía pendientes: solo limpia la lista de "Gestión de cambios".')))return;
var restantes=arr.filter(function(c){return c.estado!=='conforme'&&c.estado!=='rechazado'&&c.estado!=='confirmado';});
try{await guardarCambiosArbolCompleto(restantes,resueltos.map(function(c){return c.id;}));actualizarContadorCambios();mostrarCambios('historial');toast(resueltos.length+' registro(s) del historial eliminados');}catch(err){toast('No se pudieron eliminar los registros: '+err.message,true);}
}).catch(function(err){toast('No se pudo leer el registro de cambios: '+err.message,true);});
}
function mostrarCambios(modo){var esAdmin=esAdministrador();listarCambios().then(function(arr){var avisoSinConexion=tokenDriveValido()?'':'<div class="cambio-card cambio-empty" style="font-size:11px"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Sin conexión con Drive ahora mismo: esta lista es solo lo último leído de cambios-arbol.json en esta sesión (no se guarda nada en este dispositivo) y puede no incluir cambios recientes de otros Cronistas. Conecta y pulsa «Sincronizar con Drive» para ponerla al día.</div>';arr.sort(function(a,b){return String(b.fecha).localeCompare(String(a.fecha));});var lista=document.getElementById('listaCambios');var pend=arr.filter(function(c){return c.estado==='pendiente';});var resueltosHistorial=arr.filter(function(c){return c.estado==='conforme'||c.estado==='rechazado'||c.estado==='confirmado';});document.getElementById('btnCambiosPend').classList.toggle('active',modo==='pendientes');document.getElementById('btnCambiosHist').classList.toggle('active',modo==='historial');var mostrar=modo==='pendientes'?pend:arr.filter(function(c){return c.estado!=='eliminado';});if(!mostrar.length&&CAMBIOS_CARGANDO){lista.innerHTML='<div class="cambio-card cambio-empty"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Comprobando los cambios en Google Drive…</div>';return;}if(!mostrar.length){lista.innerHTML=avisoSinConexion+'<div class="cambio-card cambio-empty">'+(modo==='pendientes'?'No hay cambios pendientes de revisar.':'Todavía no hay cambios en el historial.')+'</div>';return;}var extra='';if(modo==='pendientes'&&esAdmin&&pend.length>1)extra='<div style="max-width:900px;margin:0 auto 10px;text-align:right"><button class="ef-btn ghost" style="color:#C4653A;border-color:#C4653A" onclick="eliminarTodosCambiosPendientes()"><i class="fa-solid fa-trash"></i> Eliminar todos ('+pend.length+')</button> <button class="ef-btn save" onclick="aprobarTodosCambios()"><i class="fa-solid fa-check-double"></i> Conforme a todos ('+pend.length+')</button></div>';if(modo==='pendientes'&&!esAdmin)extra='<div style="max-width:900px;margin:0 auto 10px;font-size:11px;color:var(--muted);text-align:center">Vista de solo lectura: aquí ves el estado de los cambios (tuyos y de otros Cronistas), pero solo el Archivero puede dar conformidad, rechazar o eliminar registros.</div>';if(modo==='historial'&&esAdmin&&resueltosHistorial.length)extra='<div style="max-width:900px;margin:0 auto 10px;text-align:right"><button class="ef-btn ghost" style="color:#C4653A;border-color:#C4653A" onclick="vaciarHistorialResueltoCambios()"><i class="fa-solid fa-broom"></i> Vaciar historial resuelto ('+resueltosHistorial.length+')</button></div>';lista.innerHTML=avisoSinConexion+extra+mostrar.map(function(c){var acciones='';if(modo==='pendientes'&&esAdmin){acciones+='<button class="ef-btn save" onclick="aprobarCambio(\''+safeId(c.id)+'\')"><i class="fa-solid fa-check"></i> Conforme</button>';acciones+='<button class="ef-btn" style="background:#C4653A;border-color:#C4653A" onclick="rechazarCambio(\''+safeId(c.id)+'\')"><i class="fa-solid fa-xmark"></i> Rechazar</button>';acciones+='<button class="ef-btn ghost" onclick="eliminarRegistroCambio(\''+safeId(c.id)+'\')"><i class="fa-solid fa-trash"></i> Eliminar registro</button>';}if(modo==='historial'&&esAdmin&&c.estado!=='pendiente'){acciones+='<button class="ef-btn ghost" onclick="eliminarRegistroCambio(\''+safeId(c.id)+'\')"><i class="fa-solid fa-trash"></i> Eliminar registro</button>';}acciones+=botonFichasCambio(c,arr);if(c.personaId&&PI[c.personaId])acciones+='<button class="ef-btn ghost" onclick="verPersonaCambio(\''+safeId(c.personaId)+'\')"><i class="fa-solid fa-id-card"></i> Ver ficha</button>';var estadoTxt='';if(c.estado==='conforme')estadoTxt=' · <strong style="color:var(--green)">CONFORME</strong>'+(c.resueltoPor?' <span style="color:var(--muted)">por '+esc(c.resueltoPor)+'</span>':'');else if(c.estado==='rechazado')estadoTxt=' · <strong style="color:#C4653A">RECHAZADO</strong>'+(c.resueltoPor?' <span style="color:var(--muted)">por '+esc(c.resueltoPor)+'</span>':'');else if(modo==='historial'&&c.estado==='confirmado')estadoTxt=' · confirmado';return '<div class="cambio-card"><div class="cambio-head"><div><span class="cambio-user">'+esc(c.usuario||'Usuario')+'</span> · <strong>'+esc(c.tipo||'cambio')+'</strong></div><div class="cambio-date">'+esc(formatoFechaCambio(c.fecha))+estadoTxt+'</div></div><div class="cambio-desc">'+esc(c.descripcion||'Cambio sin descripción')+'</div>'+(c.error&&c.estado==='pendiente'?'<div class="cambio-desc" style="color:#C4653A"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> No se pudo aplicar'+(c.errorEn?' ('+esc(formatoFechaCambio(c.errorEn))+')':'')+': '+esc(c.error)+'</div>':'')+'<div class="cambio-actions">'+acciones+'</div></div>';}).join('');}).catch(function(err){toast('No se pudo leer el registro de cambios: '+err.message,true);});}
function initCambios(){actualizarContadorCambios();actualizarDriveStatusPill();var t=document.getElementById('usuarioCamTxt');if(t)t.textContent=googleIdentidad?((googleIdentidad.name||googleIdentidad.email)+(esAdministrador()?' · archivero':' · cronista')):'Sin conectar';var puedeSyncCam=!!(driveRootFolderId&&tokenDriveValido());
CAMBIOS_CARGANDO=puedeSyncCam;
/* La barra (con la abeja) se enseña YA, nada mas abrir la pantalla, y no se oculta hasta que
   termina la lectura de Drive (minimo 0,7 s para que se vea). */
if(puedeSyncCam)mostrarProgresoDrive('Comprobando cambios pendientes en Drive...','camSyncProgresoWrap');
mostrarCambios('pendientes');
var t0Cam=Date.now();
var pSyncCam=sincronizarCambiosDrive(false,true);
if(puedeSyncCam&&pSyncCam&&typeof pSyncCam.finally==='function'){
pSyncCam.finally(function(){
setTimeout(function(){
var estabaCargando=CAMBIOS_CARGANDO;
CAMBIOS_CARGANDO=false;
ocultarProgresoDrive('camSyncProgresoWrap');
if(estabaCargando&&document.getElementById('vCam').classList.contains('active'))mostrarCambios(document.getElementById('btnCambiosHist').classList.contains('active')?'historial':'pendientes');
},Math.max(0,700-(Date.now()-t0Cam)));
});
}else{CAMBIOS_CARGANDO=false;}
}

/* ===== Copia local del árbol (paso 7b): copia de index.html, solo Archivero ===== */
/* Pide/comprueba permiso sobre una carpeta local (lo usa la copia local del árbol). Copia de index.html. */
async function zipSegAsegurarPermiso(handle,modo){
if(!handle)return false;
try{
var permiso=await handle.queryPermission({mode:modo});
if(permiso!=='granted')permiso=await handle.requestPermission({mode:modo});
return permiso==='granted';
}catch(e){return false;}
}
var guardandoBackupLocal=false;
async function guardarBackupArbolLocal(cambiarCarpeta){
if(!(await exigirIdentidadGoogle()))return;
if(!esAdministrador()){toast('La copia local de backup-arbol.json es exclusiva del Archivero, porque contiene todos los datos sin filtrar',true);return;}
if(!D.length){toast('No hay datos para guardar',true);return;}
if(guardandoBackupLocal){toast('Ya hay una copia local en curso',true);return;}
guardandoBackupLocal=true;
try{
memMiga('Copia local · preparar los datos');
var blobDatos=await blobDatosCopia(D);
memMiga('Copia local · escribir el archivo');
if(!window.showDirectoryPicker){
/* Navegadores sin acceso a carpetas (Firefox, Safari, móvil): descarga normal del archivo. */
var blob=blobDatos;
var url=URL.createObjectURL(blob),a=document.createElement('a');
a.href=url;a.download='backup-arbol.json';document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
await guardarValorCFG(CFG_BACKUP_LOCAL_FECHA,new Date().toISOString());
registrarUltimaCopia();
toast('backup-arbol.json descargado ('+D.length+' personas). Para elegir carpeta usa Chrome o Edge en escritorio');
return;
}
var handle=null;
if(!cambiarCarpeta){
try{handle=await leerValorCFG(CFG_BACKUP_LOCAL_HANDLE);}catch(e){handle=null;}
if(handle&&!(await zipSegAsegurarPermiso(handle,'readwrite')))handle=null;
}
if(!handle){
try{handle=await window.showDirectoryPicker({mode:'readwrite'});}
catch(e){if(e&&e.name==='AbortError')return;throw e;}
await guardarValorCFG(CFG_BACKUP_LOCAL_HANDLE,handle);
}
var fh=await handle.getFileHandle('backup-arbol.json',{create:true});
var w=await fh.createWritable();
await w.write(blobDatos);
await w.close();
await guardarValorCFG(CFG_BACKUP_LOCAL_FECHA,new Date().toISOString());
registrarUltimaCopia();
toast('backup-arbol.json guardado en la carpeta "'+handle.name+'" ('+D.length+' personas)');
}catch(err){toast('No se pudo guardar la copia local: '+err.message,true);}
finally{memMigaFin();guardandoBackupLocal=false;}
}
