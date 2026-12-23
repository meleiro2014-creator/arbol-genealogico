/* El Libro de los Ancestros — nucleo.js (fase 4 del plan)
   Código común: datos (IndexedDB), Google Drive y sesión, perfiles, utilidades (esc, toast),
   almacén de fotos bajo demanda y constructor del prompt de Gemini (GEM_*).
   Script CLÁSICO (no módulo): todo queda en el ámbito global, igual que cuando estaba en index.html.
   Se carga antes del script principal de index.html. Publicar siempre junto con index.html. */
var NUCLEO_VERSION='2026.12.23.2';
/* ===== PLAN 2 · PASO A1 · MEDIR EL ARRANQUE (no cambia el comportamiento) =====
   ARR guarda el tiempo de cada paso del arranque (abrir la base, leer fichas, normalizar, bIdx,
   componentes conexos, visibles, primer pintado), cuántas fichas se leyeron y la memoria si el navegador
   la da. arrPaso() registra la 1.ª vez de cada paso y la última; arrInforme() lo devuelve como texto
   para Diagnóstico y «Copiar informe». Todo va dentro de try/catch: si falla, no afecta a la app.
   Los tiempos «en» son milisegundos desde que el navegador empezó a abrir la página (performance.now()). */
var ARR={pagina:'',pasos:{},orden:[],datos:{},alertas:[]};
function arrAhora(){try{return performance.now();}catch(e){return Date.now();}}
function arrHeap(){try{var m=performance.memory;return m?m.usedJSHeapSize:0;}catch(e){return 0;}}
function arrPaso(nombre,t0,extra){
  try{
    var ahora=arrAhora(),ms=Math.max(0,Math.round(ahora-t0)),p=ARR.pasos[nombre];
    if(!p){p=ARR.pasos[nombre]={ms:ms,en:Math.round(ahora),heap:arrHeap(),veces:0,extra:extra||''};ARR.orden.push(nombre);}
    p.veces++;p.ultimoMs=ms;p.ultimoEn=Math.round(ahora);
    if(extra!==undefined&&extra!==null)p.ultimoExtra=extra;
  }catch(e){}
}
function arrDato(clave,valor){try{ARR.datos[clave]=valor;}catch(e){}}
function arrDispositivo(){
  var d={};
  try{d.agente=String(navigator.userAgent||'').replace(/\s+/g,' ').slice(0,140);}catch(e){}
  try{if(navigator.deviceMemory)d.memoriaGB=navigator.deviceMemory;}catch(e){}
  try{if(navigator.hardwareConcurrency)d.nucleos=navigator.hardwareConcurrency;}catch(e){}
  try{d.pantalla=screen.width+'x'+screen.height+' @'+(window.devicePixelRatio||1);}catch(e){}
  try{var c=navigator.connection;if(c)d.red=(c.effectiveType||'?')+(c.saveData?' (ahorro de datos)':'');}catch(e){}
  try{var ua=String(navigator.userAgent||'');d.tipo=/Mobi|Android|iPhone|iPad|iPod/i.test(ua)?'móvil/tableta':'ordenador';}catch(e){}
  try{var m=performance.memory;d.heapLimiteMB=m?Math.round(m.jsHeapSizeLimit/1048576):'';}catch(e){}
  return d;
}
function arrAlmacenamiento(){
  try{
    if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(e){
      arrDato('almacenamiento',Math.round((e.usage||0)/1048576)+' MB usados de '+Math.round((e.quota||0)/1048576)+' MB de cuota');
    },function(){});
  }catch(e){}
}
function arrFila(nombre){
  var p=ARR.pasos[nombre];if(!p)return null;
  var mb=function(x){return x?Math.round(x/1048576)+' MB':'—';};
  var t=nombre+': '+p.ms+' ms (a los '+p.en+' ms de abrir la página'+(p.heap?'; memoria '+mb(p.heap):'')+')'+(p.extra?' · '+p.extra:'');
  if(p.veces>1)t+=' · repetido '+p.veces+' veces, la última '+p.ultimoMs+' ms'+(p.ultimoExtra?' ('+p.ultimoExtra+')':'');
  return t;
}
function arrInforme(){
  var l=[],d=arrDispositivo();
  l.push('ARRANQUE ('+(ARR.pagina||'página')+', núcleo '+NUCLEO_VERSION+')');
  l.push('Dispositivo: '+(d.tipo||'?')+(d.memoriaGB?' · RAM aprox. '+d.memoriaGB+' GB':'')+(d.nucleos?' · '+d.nucleos+' núcleos':'')+(d.pantalla?' · pantalla '+d.pantalla:'')+(d.red?' · red '+d.red:'')+(d.heapLimiteMB?' · límite de memoria JS '+d.heapLimiteMB+' MB':''));
  if(d.agente)l.push('Navegador: '+d.agente);
  if(ARR.datos.almacenamiento)l.push('Almacenamiento: '+ARR.datos.almacenamiento);
  if(!ARR.orden.length)l.push('Aún no se ha registrado ningún paso.');
  ARR.orden.forEach(function(n){var f=arrFila(n);if(f)l.push('· '+f);});
  var h=arrHeap();l.push('Memoria JS ahora: '+(h?Math.round(h/1048576)+' MB':'el navegador no la mide (Safari y Firefox no la dan)'));
  Object.keys(ARR.datos).forEach(function(k){if(k!=='almacenamiento')l.push(k+': '+ARR.datos[k]);});
  ARR.alertas.slice(0,5).forEach(function(a){l.push('Aviso: '+a);});
  return l.join('\n');
}
/* Guarda el último arranque completo para que la otra página (Control) pueda mostrarlo. */
function arrGuardarUltimo(){
  try{localStorage.setItem('arranqueUltimo'+(String(ARR.pagina).indexOf('El Libro')===0?'Libro':'Control'),JSON.stringify({pagina:ARR.pagina,cuando:new Date().toISOString(),informe:arrInforme()}));}catch(e){}
}
/* Copia el informe de arranque al portapapeles (botón de Diagnóstico). */
function arrCopiar(texto){
  var t=texto||arrInforme();
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){toast('Informe de arranque copiado');},function(){toast('No se pudo copiar el informe',true);});return;}
  }catch(e){}
  toast('Tu navegador no permite copiar desde aquí',true);
}
/* Mide, a petición (no al arrancar), cuántas fichas ve el perfil actual y cuánto tarda; solo lee, no cambia nada. */
function arrMedirVisibles(){
  var t0=arrAhora(),vis=0,n=0;
  try{if(Array.isArray(D)){n=D.length;for(var i=0;i<D.length;i++){try{if(puedeVerPersona(D[i].ID))vis++;}catch(e){}}}}catch(e){}
  var tipo='';try{tipo=tipoUsuarioActual()||'sin perfil';}catch(e){}
  arrPaso('visibles con tu perfil (medido a petición)',t0,vis.toLocaleString('es-ES')+' de '+n.toLocaleString('es-ES')+' · perfil '+tipo);
  return vis;
}
arrAlmacenamiento();
var DEFAULT_DRIVE_ROOT_FOLDER_ID='1PHLIt4B755m-r0XzEyAC-EU8h4bjSs_6';
async function frasesCargarDrive(forzar){
if(FRASES.cargando)return;
if(!forzar&&Date.now()-FRASES.ultimaCarga<300000)return;
if(!driveRootFolderId||!tokenDriveValido())return;
FRASES.cargando=true;
try{
var folderId=await obtenerCarpetaDatosId(false);
if(!folderId)return;
var q="'"+folderId+"' in parents and name='"+FRASES_ARCHIVO+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();
FRASES.folderId=folderId;
if(d.files&&d.files.length){
FRASES.fileId=d.files[0].id;
var rf=await fetch('https://www.googleapis.com/drive/v3/files/'+FRASES.fileId+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!rf.ok)throw new Error('Drive respondió '+rf.status);
var n=frasesNormalizar(await rf.json());
FRASES.lista=n.lista;FRASES.minutos=n.minutos;
}else{FRASES.fileId=null;FRASES.lista=[];FRASES.minutos=FRASES_MIN_DEF;}
FRASES.leidoOk=true;FRASES.ultimaCarga=Date.now();
frasesGuardarCache();frasesPintar(false);frasesRefrescarEditor();
}catch(e){console.warn('No se pudo leer frases.json:',e&&e.message);}
finally{FRASES.cargando=false;}
}
function frasesGuardarDrive(){
if(!esAdministrador())return;
clearTimeout(frasesTimerGuardar);
frasesEstado('Guardando…');
frasesTimerGuardar=setTimeout(frasesGuardarAhora,700);
}
var driveArbolOficialFolderId=null;
var driveDatosFolderId=null;
var driveConexionesFolderId=null;
var driveAportacionesFolderId=null;
var subiendoCopiaDrive=false;
var googleTokenClient=null,driveAccessToken=null,driveTokenExpira=0,driveRootFolderId=DEFAULT_DRIVE_ROOT_FOLDER_ID||null;
function guardarSesionDriveLocal(){
try{
if(driveAccessToken&&driveTokenExpira){
localStorage.setItem(DRIVE_SESSION_KEY,JSON.stringify({token:driveAccessToken,expira:driveTokenExpira,identidad:googleIdentidad}));
guardarIdentidadRecordada();
}else{
localStorage.removeItem(DRIVE_SESSION_KEY);
}
}catch(e){/* localStorage no disponible (modo privado, cuota, etc.): se ignora, no es crítico */}
}
function restaurarSesionDriveLocal(){
try{
var raw=localStorage.getItem(DRIVE_SESSION_KEY);
if(!raw)return false;
var s=JSON.parse(raw);
if(!s||!s.token||!s.expira||Date.now()>=s.expira-30000){localStorage.removeItem(DRIVE_SESSION_KEY);return false;}
driveAccessToken=s.token;driveTokenExpira=s.expira;googleIdentidad=s.identidad||null;
huboSesionDriveActiva=true;/* había una sesión real guardada: el mantenimiento periódico sí debe cuidarla */
return true;
}catch(e){return false;}
}
function borrarSesionDriveLocal(){try{localStorage.removeItem(DRIVE_SESSION_KEY);localStorage.removeItem('lb_gal_drive');}catch(e){}borrarIdentidadRecordada();}
/* Como borrarSesionDriveLocal(), pero SOLO quita el token de acceso vivo:
   conserva la identidad recordada y el perfil (usuariosCache) guardados en
   este dispositivo, para que la vista filtrada por perfil siga funcionando
   sin conexión. Se usa al arrancar la app y al cerrarla/perder el foco
   (donde antes se llamaba, por error, a borrarSesionDriveLocal() completo,
   lo que borraba también quién eres cada vez que se abría la app). */
function borrarSoloTokenDrive(){try{localStorage.removeItem(DRIVE_SESSION_KEY);localStorage.removeItem('lb_gal_drive');}catch(e){}}
/* 2026.12.23.2: al salir se conserva la conexión hasta que caduque (≈1 h). Sin token vivo no se toca lo guardado. */
function conservarSesionDrive(){if(tokenDriveValido())guardarSesionDriveLocal();}
var driveModoManual=false;
function activarModoManualDrive(){
driveModoManual=true;
try{localStorage.setItem(DRIVE_MODO_MANUAL_KEY,'1');}catch(e){}
driveAccessToken=null;driveTokenExpira=0;
/* Solo se quita el token vivo: desconectar a mano no significa "olvídame",
   así que la identidad y el perfil recordados siguen disponibles para ver
   el árbol sin conexión con el alcance que corresponda. */
borrarSoloTokenDrive();
actualizarDriveStatusPill();
toast('Desconectado de Google Drive. No se reconectará sola: pulsa la abeja cuando quieras volver a conectar.');
}
function desactivarModoManualDrive(){
driveModoManual=false;
try{localStorage.removeItem(DRIVE_MODO_MANUAL_KEY);}catch(e){}
}
async function obtenerArchivoEnDrivePorNombre(nombre,folderId){
folderId=folderId||driveRootFolderId;
if(!folderId)return null;
var q="'"+folderId+"' in parents and name='"+nombre+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)return null;
var d=await r.json();
return d.files&&d.files.length?d.files[0]:null;
}
async function leerArchivoDriveJSON(fileMeta){
if(!fileMeta)return null;
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileMeta.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)return null;
try{return await r.json();}catch(e){return null;}
}
function tipoUsuarioActual(){
if(!googleIdentidad||!googleIdentidad.email)return null;
return tipoDeEmail(googleIdentidad.email);
}
async function obtenerIdentidadGoogle(){
if(!tokenDriveValido()){googleIdentidad=null;return null;}
try{
var r=await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok){googleIdentidad=null;return null;}
var d=await r.json();
if(!d.email){googleIdentidad=null;return null;}
var emailNormalizado=String(d.email).trim().toLowerCase();
/* Siempre se relee usuarios.json de Drive al conectar (forzar): si no, una copia antigua recordada en este
   dispositivo (p. ej. con el perfil de Guardián) manda sobre el cambio de perfil hecho por el Archivero. Si Drive
   no responde, cargarUsuarios() cae sola a la última copia recordada. */
await cargarUsuarios(true);
var autorizadaEnLista=esUsuarioAutorizado(emailNormalizado);
if(!MODO_PRUEBA_ACCESO&&!autorizadaEnLista){
/* Cuenta válida de Google pero no autorizada para esta app: se revoca el
   token localmente (y en Google, si es posible) para no dejar la sesión
   conectada a Drive, y no se guarda ninguna identidad. */
if(window.google&&google.accounts&&google.accounts.oauth2&&driveAccessToken){try{google.accounts.oauth2.revoke(driveAccessToken,function(){});}catch(e){}}
driveAccessToken=null;driveTokenExpira=0;googleIdentidad=null;
borrarSesionDriveLocal();
toast('La cuenta '+emailNormalizado+' no está autorizada para acceder a este árbol familiar. Contacta con el Archivero si crees que deberías tener acceso.',true);
return null;
}
googleIdentidad={email:emailNormalizado,name:d.name||'',picture:d.picture||''};
registrarConexion();
if(MODO_PRUEBA_ACCESO&&!autorizadaEnLista){
/* Aviso solo de diagnóstico: la cuenta ha entrado (modo prueba) pero
   usuarios.json no la reconoce, así que de momento solo verá personas
   fallecidas (igual que "sin conexión"), nunca podrá editar ni gestionar. */
toast('[PRUEBA] Conectado como '+emailNormalizado+', pero no consta en usuarios.json (tipo detectado: '+(tipoDeEmail(emailNormalizado)||'ninguno')+'). Verá solo personas fallecidas hasta que se le reconozca.',true);
}
return googleIdentidad;
}catch(err){googleIdentidad=null;return null;}
}
function esAdministrador(){
return tipoUsuarioActual()==='administrador';
}
function esColaborador(){
return tipoUsuarioActual()==='colaborador';
}
/* ===== PERFIL «GUARDIÁN» (solo lectura) =====
   Ve todo el árbol, también a las personas vivas, y puede consultar la ficha,
   el árbol, la cronología, el parentesco y los documentos. No puede cambiar nada,
   ni subir, descargar o borrar documentos, ni entrar en Informes, Registro de cambios,
   Gestor de datos, Investigación ni Familias.
   Protección en tres capas:
   1) Drive (la real): su cuenta solo tiene permiso de «lector» en la carpeta compartida.
   2) Cortafuegos de fetch (más abajo): cualquier petición de escritura a la API de Drive
      se rechaza antes de salir del navegador, sin depender de cada pantalla. Única excepción:
      mientras registrarConexion() anota la conexión del propio Guardián (y Drive solo le deja
      escribir en la carpeta CONEXIONES).
   3) Interfaz: los botones de editar/subir/borrar no se muestran (clase perfil-lector). */
function esLector(){
return tipoUsuarioActual()==='lector';
}
/* ===== Compartir/revocar el acceso de Drive con un correo =====
   Complemento necesario a la lista de usuarios.json (ver comentario dentro
   de anadirUsuarioAutorizadoUI): sin esto, añadir a alguien aquí no le daba
   ningún acceso real a los archivos de Drive. Replica exactamente el
   esquema de permisos que ya usa el Archivero a mano en la carpeta
   compartida "Genealogia": la carpeta raíz (GENEALOGIA) y, dentro de ella,
   ARBOL_OFICIAL (donde vive usuarios.json) se quedan en lector; DATOS,
   FOTO y DOCUMENTOS necesitan permiso de editor aparte, porque en Drive el
   permiso de una carpeta no siempre basta para las subcarpetas si estas ya
   tienen su propio permiso explícito (que es el caso aquí). ARBOL_OFICIAL
   no se comparte aparte porque hereda el lector de la raíz, igual que ya
   pasa con las cuentas existentes. */
async function compartirPermisoDrive(fileId,email,role,notificar){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'/permissions?sendNotificationEmail='+(notificar?'true':'false')+'&fields=id',{
method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},
body:JSON.stringify({role:role,type:'user',emailAddress:email})
});
if(r.status===401){driveAccessToken=null;throw new Error('sesión de Drive caducada, vuelve a conectar y repite');}
if(!r.ok){var msg='';try{msg=(await r.json()).error.message;}catch(e){}throw new Error('Drive respondió '+r.status+(msg?': '+msg:''));}
return true;
}
async function buscarPermisoDrivePorEmail(fileId,email){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'/permissions?fields=permissions(id,emailAddress)',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)return null;
var d=await r.json();
var e=String(email).trim().toLowerCase();
var match=(d.permissions||[]).filter(function(p){return p.emailAddress&&String(p.emailAddress).trim().toLowerCase()===e;})[0];
return match?match.id:null;
}
async function revocarPermisoDrive(fileId,email){
try{
var permId=await buscarPermisoDrivePorEmail(fileId,email);
if(!permId)return false;
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'/permissions/'+permId,{method:'DELETE',headers:{Authorization:'Bearer '+driveAccessToken}});
return r.ok;
}catch(e){return false;}
}
async function revocarAccesoDriveDeEmail(email){
if(!driveRootFolderId)return false;
var carpetaDatos=await obtenerCarpetaDatosId(false).catch(function(){return null;});
var carpetaFoto=await obtenerCarpetaFotoId(false).catch(function(){return null;});
var carpetaDocs=await obtenerCarpetaDocumentosId(false).catch(function(){return null;});
var carpetaConex=await obtenerCarpetaConexionesId(false).catch(function(){return null;});
var carpetaFirmas=await obtenerCarpetaFirmasId(false).catch(function(){return null;});
var ids=[driveRootFolderId,carpetaDatos,carpetaFoto,carpetaDocs,carpetaConex,carpetaFirmas].filter(function(x){return !!x;});
var algunoOk=false;
for(var i=0;i<ids.length;i++){if(await revocarPermisoDrive(ids[i],email))algunoOk=true;}
return algunoOk;
}
/* Un Guardián solo debe tener permiso de «lector» en Drive (en la raíz y en DATOS, FOTO y DOCUMENTOS):
   esa es la protección real, porque aunque alguien toque el código de la app, Drive rechaza escribir.
   Al volver a Cronista/amigo se restablece el esquema habitual (editor en DATOS, FOTO y DOCUMENTOS). */
async function ajustarRolPermisoDrive(fileId,email,rol){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'/permissions?fields=permissions(id,emailAddress,role)',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)return false;
var d=await r.json();
var e=String(email).trim().toLowerCase();
var p=(d.permissions||[]).filter(function(x){return x.emailAddress&&String(x.emailAddress).trim().toLowerCase()===e;})[0];
if(!p)return true; /* sin permiso propio en esa carpeta: hereda el de la raíz */
if(p.role===rol)return true;
var u=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'/permissions/'+p.id,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({role:rol})});
return u.ok;
}
async function ajustarPermisosDriveSegunTipo(email,tipo){
if(!driveRootFolderId||!tokenDriveValido()){toast('Tipo cambiado, pero sin conexión con Drive no se han podido ajustar los permisos de '+email+'. Compruébalos a mano en drive.google.com.',true);return;}
try{
if(tipo==='lector'){
var fallos=[];
var ids=[{id:driveRootFolderId,n:'la carpeta raíz'},{id:await obtenerCarpetaDatosId(false).catch(function(){return null;}),n:'DATOS'},{id:await obtenerCarpetaFotoId(false).catch(function(){return null;}),n:'FOTO'},{id:await obtenerCarpetaDocumentosId(false).catch(function(){return null;}),n:'DOCUMENTOS'},{id:await obtenerCarpetaFirmasId(false).catch(function(){return null;}),n:'FIRMAS'}];
for(var i=0;i<ids.length;i++){
if(!ids[i].id)continue;
var ok=await ajustarRolPermisoDrive(ids[i].id,email,'reader').catch(function(){return false;});
if(!ok)fallos.push(ids[i].n);
}
/* Única excepción: CONEXIONES, donde el Guardián puede escribir su propia anotación de conexión. */
try{var idConex=await obtenerCarpetaConexionesId(true);if(idConex)await compartirPermisoDrive(idConex,email,'writer',false);else fallos.push('CONEXIONES (no encontrada)');}
catch(eConex){fallos.push('CONEXIONES');}
try{var idAport=await obtenerCarpetaAportacionesId(true);if(idAport)await compartirPermisoDrive(idAport,email,'writer',false);else fallos.push('APORTACIONES (no encontrada)');}
catch(eAport){fallos.push('APORTACIONES');}
if(fallos.length)toast('Permisos de Drive de '+email+': no se pudo dejar bien en '+fallos.join(', ')+'. Revísalo en drive.google.com.',true);
else toast(email+' ahora solo tiene permiso de lector en Drive (salvo CONEXIONES y APORTACIONES)');
}else{
await compartirCarpetaRaizConEmail(email,tipo);
toast('Permisos de Drive de '+email+' restablecidos (editor en DATOS, FOTO, DOCUMENTOS, FIRMAS, CONEXIONES y APORTACIONES)');
}
}catch(err){toast('No se pudieron ajustar los permisos de Drive de '+email+': '+err.message+'. Revísalos en drive.google.com.',true);}
}
async function exigirIdentidadGoogle(lecturaOk){
var identidadOk=await exigirIdentidadGoogleBase();
if(!identidadOk)return false;
if(esLector()&&!lecturaOk){toast('Tu perfil es de solo lectura: no puedes modificar nada',true);return false;}
return true;
}
async function exigirIdentidadGoogleBase(){
if(googleIdentidad&&googleIdentidad.email)return true;
if(tokenDriveValido()){
await obtenerIdentidadGoogle();
if(googleIdentidad&&googleIdentidad.email)return true;
}
try{
await conectarGoogleDrive();
await obtenerIdentidadGoogle();
if(googleIdentidad&&googleIdentidad.email)return true;
}catch(err){
toast('No se pudo conectar con Google: '+err.message,true);
return false;
}
toast('Conecta tu cuenta de Google para poder guardar cambios',true);
return false;
}
function toast(m,e){var c=document.getElementById('toastC'),t=document.createElement('div');t.className='toast'+(e?' err':'');t.textContent=m;c.appendChild(t);setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},3000);}
/* ===== MEJORA: indicador de progreso persistente para operaciones de Drive
   (Restaurar desde Drive, Sincronizar) que antes solo mostraban
   un toast de 3 segundos y podían parecer bloqueadas si tardaban más. ===== */
function mostrarProgresoDrive(texto,contenedorId){
var wrap=document.getElementById(contenedorId||'driveOpProgresoWrap');
if(!wrap)return;
wrap.style.display='block';
var barra=wrap.querySelector('.pf');
if(barra)barra.className='pf indet';
var txt=wrap.querySelector('.progreso-drive-texto');
if(txt)txt.textContent=texto||'Trabajando...';
}
function actualizarProgresoDrive(texto,contenedorId){
var wrap=document.getElementById(contenedorId||'driveOpProgresoWrap');
if(!wrap)return;
var txt=wrap.querySelector('.progreso-drive-texto');
if(txt)txt.textContent=texto;
}
function ocultarProgresoDrive(contenedorId){
var wrap=document.getElementById(contenedorId||'driveOpProgresoWrap');
if(wrap)wrap.style.display='none';
}
function oDB(){return new Promise(function(res,rej){
function fin(d){db=d;db.onversionchange=function(){db.close();};if(db.objectStoreNames.contains('cambios')){try{db.transaction('cambios','readwrite').objectStore('cambios').clear();}catch(e2){}}res(db);}
var MSG_OTRA='Hay otra pestaña con la aplicación abierta; ciérrala e inténtalo de nuevo';
var r=indexedDB.open(DB);
r.onupgradeneeded=function(e){var d=e.target.result;if(!d.objectStoreNames.contains(ST)){var s=d.createObjectStore(ST,{keyPath:'ID'});s.createIndex('APELLIDO1','APELLIDO1',{unique:false});}if(!d.objectStoreNames.contains(BK))d.createObjectStore(BK,{keyPath:'id'});if(!d.objectStoreNames.contains(CFG))d.createObjectStore(CFG,{keyPath:'id'});if(!d.objectStoreNames.contains('cambios'))d.createObjectStore('cambios',{keyPath:'id'});if(!d.objectStoreNames.contains(TXT_ST))d.createObjectStore(TXT_ST,{keyPath:'ID'});if(!d.objectStoreNames.contains(IDX_ST))d.createObjectStore(IDX_ST,{keyPath:'ID'});};
r.onsuccess=function(e){
var d=e.target.result;
if(d.objectStoreNames.contains(TXT_ST)&&d.objectStoreNames.contains(IDX_ST)){fin(d);return;}
/* C1: base de antes de esta versión: se sube la versión una sola vez para crear el almacén «textos». */
var v=d.version+1;d.close();
var r2=indexedDB.open(DB,v);
r2.onupgradeneeded=function(e2){var d2=e2.target.result;if(!d2.objectStoreNames.contains(TXT_ST))d2.createObjectStore(TXT_ST,{keyPath:'ID'});if(!d2.objectStoreNames.contains(IDX_ST))d2.createObjectStore(IDX_ST,{keyPath:'ID'});};
r2.onsuccess=function(e2){fin(e2.target.result);};
r2.onerror=function(){rej(r2.error);};
r2.onblocked=function(){rej(new Error(MSG_OTRA));};
};
r.onerror=function(){rej(r.error);};
r.onblocked=function(){rej(new Error(MSG_OTRA));};
});}
/* 2026.12.23.1 · Guardado completo en UNA sola transacción: o se guarda todo, o queda lo que había.
   Antes se vaciaba el almacén y se reescribía en transacciones sueltas: si el móvil cerraba la página a
   mitad, el árbol local quedaba incompleto. Las tandas se encadenan desde la última petición de cada una,
   así la transacción sigue viva sin copiar las 100.000 fichas de golpe en memoria. */
function sAllInterno(d,opciones){
opciones=opciones||{};
for(var iTf=0;iTf<d.length;iTf++)marcarTieneFoto(d[iTf]);
var marcarSucio=opciones.marcarANOCALCSucio!==false;
var LOTE=2000;
var conT=textosTieneStore(),conI=idxTieneStore(),conC=db.objectStoreNames.contains(CFG),ALM=conT?[ST,TXT_ST]:[ST];
if(conI)ALM.push(IDX_ST);
if(conC)ALM.push(CFG);
function guardarTodo(){
return new Promise(function(res,rej){
var tx=db.transaction(ALM,'readwrite'),fallo=null;
tx.oncomplete=function(){res();};
tx.onabort=function(){rej(fallo||tx.error||new Error('No se pudo guardar el árbol: se conserva el que había.'));};
try{
var s=tx.objectStore(ST),tt=conT?tx.objectStore(TXT_ST):null,ti=conI?tx.objectStore(IDX_ST):null;
s.clear();if(tt)tt.clear();if(ti)ti.clear();
var i=0;
var tanda=function(){
var fin=Math.min(i+LOTE,d.length),ultima=null;
for(;i<fin;i++){
var r=d[i];
if(ti)ti.put(idxRegistro(r));
if(!conT){ultima=s.put(r);continue;}
ultima=s.put(textosSeparar(r));
var x=textosDe(r);if(x)tt.put(x);
}
if(i<d.length){ultima.onsuccess=tanda;return;}
if(conC){
var c=tx.objectStore(CFG),req=c.get('anocalcEstado');
req.onsuccess=function(){
var e=req.result||{id:'anocalcEstado',datosVersion:0,calculoVersion:0};
e.datosVersion=(Number(e.datosVersion)||0)+(marcarSucio?1:0);
if(!marcarSucio)e.calculoVersion=e.datosVersion;
e.id='anocalcEstado';
c.put(e);
};
}
};
tanda();
}catch(e){fallo=e;tx.abort();}
});
}
/* Índice ligero: se invalida antes de tocar nada y se vuelve a validar solo al terminar. */
var p=idxMarcar(false).then(guardarTodo);
if(conI)p=p.then(function(){return idxMarcar(true);});
return p.then(function(){datosAvisarOtrasPaginas(null,true);return d.length;});
}
async function refrescarCambiosDesdeDrive(){if(!driveRootFolderId||!tokenDriveValido())throw new Error('Sin conexión con Google Drive');var remoto=await descargarCambiosDrive();CAMBIOS_CACHE=(remoto&&Array.isArray(remoto.cambios))?remoto.cambios:[];return CAMBIOS_CACHE.slice();}
async function obtenerArchivoCambiosDrive(){var folderId=await obtenerCarpetaDatosId(true)||driveRootFolderId;var q="'"+folderId+"' in parents and name='"+CAMBIOS_SYNC_FILENAME+"' and trashed=false";var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&orderBy='+encodeURIComponent('modifiedTime desc')+'&fields=files(id,name,modifiedTime)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}if(r.status===404)return null;if(!r.ok)throw new Error('Drive respondió '+r.status);var d=await r.json();return d.files&&d.files.length?d.files[0]:null;}
async function descargarCambiosDrive(){var f=await obtenerArchivoCambiosDrive();if(!f)return{cambios:[]};var r=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});if(!r.ok)throw new Error('No se pudo descargar cambios-arbol.json');var x=await r.json();return normalizarArchivoCambios(x);}
async function subirCambiosDriveDatos(cambios,existente){var folderId=await obtenerCarpetaDatosId(true)||driveRootFolderId;var contenido=JSON.stringify({formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:new Date().toISOString(),cambios:cambios});var r=await subirArchivoDrive(CAMBIOS_SYNC_FILENAME,contenido,'application/json',folderId,existente?existente.id:null);if(r.status===404&&existente){r=await subirArchivoDrive(CAMBIOS_SYNC_FILENAME,contenido,'application/json',folderId,null);}if(!r.ok)throw new Error('Drive respondió '+r.status);}
/* ===== FIX: evita que varias sincronizaciones con Drive se ejecuten en
   paralelo. Antes, cada guardado lanzaba su propia sincronización sin
   esperar a las anteriores; si dos subidas coincidían, la que terminaba
   más tarde podía sobrescribir en Drive los cambios de la que terminaba
   antes (por ejemplo: el registro "crear" de un descendiente sobrescribiendo
   al registro "editar" posterior que ya tenía el nombre y la madre
   correctos). Ahora solo hay una sincronización en vuelo a la vez; las
   peticiones que llegan mientras tanto se encolan y se ejecutan UNA vez
   al terminar la actual, recogiendo ya todos los cambios acumulados. */
var cambiosDriveSyncEnCurso=null;
var cambiosDriveSyncPendiente=false;
var cambiosDriveSyncForzarPendiente=false;
var cambiosDriveSyncProgresoPendiente=false;
function sincronizarCambiosDrive(forzar,mostrarProgreso){
if(mostrarProgreso===undefined)mostrarProgreso=!!forzar;
if(cambiosDriveSyncEnCurso){
cambiosDriveSyncPendiente=true;
cambiosDriveSyncForzarPendiente=cambiosDriveSyncForzarPendiente||!!forzar;
cambiosDriveSyncProgresoPendiente=cambiosDriveSyncProgresoPendiente||mostrarProgreso;
return cambiosDriveSyncEnCurso;
}
cambiosDriveSyncEnCurso=sincronizarCambiosDriveInterno(forzar,mostrarProgreso).finally(function(){
cambiosDriveSyncEnCurso=null;
if(cambiosDriveSyncPendiente){
var f=cambiosDriveSyncForzarPendiente,p=cambiosDriveSyncProgresoPendiente;
cambiosDriveSyncPendiente=false;
cambiosDriveSyncForzarPendiente=false;
cambiosDriveSyncProgresoPendiente=false;
sincronizarCambiosDrive(f,p);
}
});
return cambiosDriveSyncEnCurso;
}
async function sincronizarCambiosDriveInterno(forzar,mostrarProgreso){if(!driveRootFolderId||!tokenDriveValido()){
if(forzar)toast('Conecta primero Google Drive para sincronizar cambios',true);return;}
if(mostrarProgreso)mostrarProgresoDrive('Comprobando cambios pendientes en Drive...','camSyncProgresoWrap');
try{await refrescarCambiosDesdeDrive();var e=document.getElementById('cambiosEstadoSync');if(e)e.textContent='Sincronizado con Google Drive · '+new Date().toLocaleTimeString('es-ES');actualizarContadorCambios();registrarSincronizacionDrive();var vcm=document.getElementById('vCam');if(vcm&&vcm.classList.contains('active')&&typeof mostrarCambios==='function')mostrarCambios('pendientes');if(mostrarProgreso)ocultarProgresoDrive('camSyncProgresoWrap');if(forzar)toast('Cambios sincronizados con Google Drive');}catch(err){if(mostrarProgreso)ocultarProgresoDrive('camSyncProgresoWrap');var e=document.getElementById('cambiosEstadoSync');if(e)e.textContent='Pendiente de sincronizar con Drive';if(forzar)toast('No se pudieron sincronizar los cambios: '+err.message,true);}}
/* ===== Plan 2 · C1 · Textos pesados aparte =====
   OBSERVACIONES, ANOCALC_MOTIVO y LUGARCALC_MOTIVO (≈48 MB) ya no van dentro de la ficha guardada en la base local: viven en el
   almacén «textos» (clave = ID de la ficha, solo si la ficha tiene algún texto). La ficha en memoria sigue teniendo los tres campos
   como siempre (p.OBSERVACIONES…), así que el código que los lee o los escribe no cambia.
   · Al arrancar, lAll lee las fichas sin los textos (rápido), las marca como «pendientes de textos» (TEXTOS_PEND) y, pasado un
     instante, los trae por tandas desde el almacén «textos» (textosHidratarLista). Mientras una ficha está pendiente, sus tres
     campos valen '' en memoria.
   · NINGUNA escritura pierde textos: sAll, sPersonas y textosGuardarSoloAlmacen traen antes los textos de las fichas pendientes que
     van a escribir. Lo que recorre o serializa todas las fichas (copias, huellas, comparaciones, Control) llama antes a
     textosAsegurar().
   · Una ficha cuyo registro guardado aún lleva los tres campos dentro (base de antes de C1, o escrita por una página antigua) se
     considera completa y no está pendiente. textosMigrarFondo() las pasa al formato nuevo en segundo plano, por tandas atómicas
     (se puede interrumpir y se reanuda) y anota CFG «textosMigrados» al terminar.
   · backup-arbol.json y todos los archivos de datos no cambian de formato: la ficha se serializa completa desde memoria. */
/* ===== Plan «Índice ligero» · Fases 2 y 3 =====
   Almacén «indice»: un registro pequeño por persona (ID como texto + campos del núcleo). Se escribe en la MISMA transacción que
   «personas» (sAllInterno, sPersonas, textosGuardarSoloAlmacen), así que ficha e índice no se desincronizan. sAllInterno usa
   varias transacciones, por eso lleva una marca de validez (CFG «indiceEstado»): 0 al empezar y 1 al terminar.
   idxAsegurarFondo() construye el índice en segundo plano si falta o no es válido (marca 0/versión distinta/recuento distinto).
   FOTO no entra nunca: el índice solo lleva TIENEFOTO. AMIGOS entra desde IDX_VERSION 2 porque puedeVerPersona() lo lee. */
var IDX_ST='indice',IDX_VERSION=2,IDX_CAMPOS_TXT=['NOMBRE','APELLIDO1','APELLIDO2','SEXO','PADRE','MADRE','M1','M2','M3','M4','M5','M6','FALLECIDO','ANOCALC'],IDX_CAMPOS_CRUDOS=['NACA','DEFA','AMIGOS'],IDX_CONSTRUYENDO=false;
function idxTieneStore(){return !!(db&&db.objectStoreNames&&db.objectStoreNames.contains(IDX_ST));}
/* Mismos valores que lAll deja en memoria: los campos de texto como texto (vacío = no se guarda); NACA y DEFA tal cual. */
function idxRegistro(p){
var r={ID:String(p.ID)},i,k,v;
for(i=0;i<IDX_CAMPOS_TXT.length;i++){k=IDX_CAMPOS_TXT[i];v=p[k];if(v===undefined||v===null||v==='')continue;r[k]=(typeof v==='string')?v:String(v);}
for(i=0;i<IDX_CAMPOS_CRUDOS.length;i++){k=IDX_CAMPOS_CRUDOS[i];v=p[k];if(v===undefined||v===null||v==='')continue;r[k]=v;}
if(p.TIENEFOTO==='Sí'||p.FOTO)r.TIENEFOTO='Sí';
return r;
}
function idxMarcar(valido){return guardarValorCFG('indiceEstado',{valido:valido?1:0,version:IDX_VERSION,fecha:new Date().toISOString()});}
function idxContar(nombre){return new Promise(function(res){try{var r=db.transaction(nombre,'readonly').objectStore(nombre).count();r.onsuccess=function(){res(r.result);};r.onerror=function(){res(-1);};}catch(e){res(-1);}});}
/* true si el índice existe, la marca es 1 con esta versión y hay tantos registros como fichas. */
async function idxEsValido(){
if(!idxTieneStore())return false;
var e=await leerValorCFG('indiceEstado');
if(!e||e.valido!==1||e.version!==IDX_VERSION)return false;
var a=await idxContar(IDX_ST),b=await idxContar(ST);
return a>0&&a===b;
}
async function idxAsegurarFondo(){
if(IDX_CONSTRUYENDO||!idxTieneStore()||!D||!D.length)return;
IDX_CONSTRUYENDO=true;
try{
if(await idxEsValido())return;
var t0=arrAhora(),LOTE=2000,n=0;
await idxMarcar(false);
await new Promise(function(ok,ko){var tx=db.transaction(IDX_ST,'readwrite');tx.objectStore(IDX_ST).clear();tx.oncomplete=function(){ok();};tx.onerror=function(){ko(tx.error);};tx.onabort=function(){ko(tx.error);};});
for(var i=0;i<D.length;i+=LOTE){
var lote=D.slice(i,i+LOTE);
await new Promise(function(ok,ko){
var tx=db.transaction(IDX_ST,'readwrite'),s=tx.objectStore(IDX_ST);
/* Si una ficha se borró o se sustituyó mientras tanto, no se escribe (la escritura normal ya se ocupó de su registro). */
lote.forEach(function(p){if(p&&PI[String(p.ID)]===p){s.put(idxRegistro(p));n++;}});
tx.oncomplete=function(){ok();};tx.onerror=function(){ko(tx.error);};tx.onabort=function(){ko(tx.error);};
});
await new Promise(function(ok){setTimeout(ok,30);});
}
var cI=await idxContar(IDX_ST),cP=await idxContar(ST);
if(cI===cP&&cI>0)await idxMarcar(true);
arrPaso('construir el índice ligero (una vez, en segundo plano)',t0,n.toLocaleString('es-ES')+' registros'+(cI===cP?'':' · recuento distinto: queda sin validar'));
}catch(e){console.warn('Índice ligero (segundo plano):',e);}
finally{IDX_CONSTRUYENDO=false;}
}
/* ===== FASE 4 (2026.12.19.13): ARRANQUE CON EL ÍNDICE LIGERO =====
   Si el índice es válido, el Libro arranca leyendo solo el almacén «indice» (un registro pequeño por persona) y pinta la primera
   pantalla con eso. Las fichas ligeras son objetos con el núcleo del índice como campos propios; el resto de campos de la ficha
   valen '' mediante un prototipo común (no enumerable, así no salen en for..in ni en JSON). Cada ficha ligera está en FICHA_LIGERA
   y en TEXTOS_PEND (sus textos tampoco están).
   Las fichas completas se traen en segundo plano (fichasArrancarFondo) rellenando el MISMO objeto en el sitio, para que D, PI y HD
   sigan apuntando a él; un campo que ya es propio de la ficha ligera (por ejemplo editado antes de hidratar) no se pisa.
   Regla de oro: ninguna ficha ligera se escribe sin hidratarla. textosHidratarLista (que usan sAll, sPersonas y
   textosGuardarSoloAlmacen) hidrata primero la ficha entera. Si el índice no es válido o algo falla, se arranca por lAll como siempre. */
var FICHA_LIGERA=new WeakSet(),FICHA_PROTO=null,FICHAS_LIGERAS_N=0,FICHAS_CORRIENDO=null,FICHAS_LOTE=10000,FICHAS_RETARDO=2500,FICHAS_BLOQUE=5000,FICHAS_POR_IDS=2000,FICHAS_TOPE_MOVIL=30000;
function fichaProto(){
if(FICHA_PROTO)return FICHA_PROTO;
var o={};
LALL_CAMPOS.forEach(function(k){Object.defineProperty(o,k,{value:'',writable:true,configurable:true,enumerable:false});});
FICHA_PROTO=o;return o;
}
/* true si queda alguna ficha ligera en D. Si no queda ninguna (por ejemplo D se ha sustituido por una lectura completa), lo recuerda. */
function fichasPendientes(){
if(!FICHAS_LIGERAS_N||!D)return false;
for(var i=0;i<D.length;i++){if(FICHA_LIGERA.has(D[i]))return true;}
FICHAS_LIGERAS_N=0;return false;
}
async function idxArranqueLigero(conProgreso){
if(!textosTieneStore()||!idxTieneStore())return null;
if(!(await idxEsValido()))return null;
var esperadas=await idxContar(IDX_ST);
if(!(esperadas>0))return null;
var t0=arrAhora(),out=[],ultima,hay=false,total=0,proto=fichaProto(),i,n,k,r0,p;
try{total=parseInt(localStorage.getItem('lAllTotalUltimo'),10)||0;}catch(eT){total=0;}
function pintar(c){
window.__etapa='leyendo el índice ('+c.toLocaleString('es-ES')+(total?' de unas '+total.toLocaleString('es-ES'):'')+')';
if(!conProgreso)return;
try{
var tx=document.getElementById('pbInicioTxt'),bar=document.getElementById('pbInicio'),pf=bar&&bar.querySelector('.pf');
if(tx)tx.textContent='Cargando el árbol… '+c.toLocaleString('es-ES')+(total?' de unas '+total.toLocaleString('es-ES'):' fichas');
if(pf&&total){pf.classList.remove('indet');pf.style.width=Math.max(3,Math.min(99,Math.round(100*c/total)))+'%';}
}catch(e){}
}
pintar(0);
for(;;){
var rango=hay?IDBKeyRange.lowerBound(ultima,true):undefined;
var lote=await new Promise(function(ok,ko){
var r;try{r=db.transaction(IDX_ST,'readonly').objectStore(IDX_ST).getAll(rango,FICHAS_LOTE);}catch(e){ko(e);return;}
r.onsuccess=function(){ok(r.result);};r.onerror=function(){ko(r.error);};
});
if(lote.length){ultima=lote[lote.length-1].ID;hay=true;}
for(i=0,n=lote.length;i<n;i++){
r0=lote[i];p=Object.create(proto);
for(k in r0){if(Object.prototype.hasOwnProperty.call(r0,k))p[k]=r0[k];}
p.ID=String(r0.ID);
FICHA_LIGERA.add(p);TEXTOS_PEND.add(p);
out.push(p);
}
pintar(out.length);
if(lote.length<FICHAS_LOTE)break;
await new Promise(function(ok){setTimeout(ok,0);});
}
if(out.length!==esperadas)return null;
FICHAS_LIGERAS_N=out.length;
try{localStorage.setItem('lAllTotalUltimo',String(out.length));}catch(eT2){}
window.__arranqueModo='ligero';
arrPaso('ARRANQUE LIGERO: leer el índice (sin las fichas completas)',t0,out.length.toLocaleString('es-ES')+' registros · tandas de '+FICHAS_LOTE.toLocaleString('es-ES'));
fichasArrancarFondo(out);
return out;
}
/* Punto de entrada del arranque del Libro: índice ligero si es válido; si no, lectura completa de siempre. */
async function lArranque(conProgreso){
var lig=null;
try{lig=await idxArranqueLigero(conProgreso);}catch(e){console.warn('Arranque ligero: se usa la lectura completa.',e);lig=null;}
if(lig)return lig;
window.__arranqueModo='completo';
return lAll(conProgreso);
}
function fichasAplicar(lista,rec){
var tiene=textosTieneClaves(rec),i,k,p;
lAllNormalizarFicha(rec);
for(i=0;i<lista.length;i++){
p=lista[i];if(!FICHA_LIGERA.has(p))continue;
for(k in rec){if(Object.prototype.hasOwnProperty.call(rec,k)&&!Object.prototype.hasOwnProperty.call(p,k))p[k]=rec[k];}
if(tiene)TEXTOS_PEND.delete(p);
}
}
function fichasPorIds(mapa){
return new Promise(function(res,rej){
var ids=Object.keys(mapa),tx=db.transaction(ST,'readonly'),s=tx.objectStore(ST);
ids.forEach(function(id){
var r=s.get(id);r.onsuccess=function(){
if(r.result){fichasAplicar(mapa[id],r.result);return;}
var n=Number(id);if(String(n)!==id)return;
var r2=s.get(n);r2.onsuccess=function(){if(r2.result)fichasAplicar(mapa[id],r2.result);};
};
});
tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};tx.onabort=function(){rej(tx.error);};
});
}
function fichasBarrido(mapa){
return new Promise(function(res,rej){
var ultima,hay=false;
function tanda(){
var rango=hay?IDBKeyRange.lowerBound(ultima,true):undefined,r;
try{r=db.transaction(ST,'readonly').objectStore(ST).getAll(rango,FICHAS_LOTE);}catch(e){rej(e);return;}
r.onerror=function(){rej(r.error);};
r.onsuccess=function(){
try{
var lote=r.result;
if(lote.length){ultima=lote[lote.length-1].ID;hay=true;}
for(var i=0;i<lote.length;i++){var l=mapa[String(lote[i].ID)];if(l)fichasAplicar(l,lote[i]);}
if(lote.length<FICHAS_LOTE){res();return;}
setTimeout(tanda,0);
}catch(e){rej(e);}
};
}
tanda();
});
}
/* Trae la ficha completa de las fichas ligeras de «lista». Al resolverse ya no queda ninguna ligera en lista. */
function fichasFin(pend){
var q=0;
for(var j=0;j<pend.length;j++){if(FICHA_LIGERA.delete(pend[j]))q++;}
FICHAS_LIGERAS_N=Math.max(0,FICHAS_LIGERAS_N-q);
if(q&&!FICHAS_LIGERAS_N&&typeof fichasCompletasListas==='function'){try{fichasCompletasListas();}catch(e){console.warn(e);}}
return q;
}
function fichasHidratarLista(lista){
var mapa={},pend=[],n=0,i;
for(i=0;i<lista.length;i++){var p=lista[i];if(p&&FICHA_LIGERA.has(p)){var k=String(p.ID);(mapa[k]=mapa[k]||[]).push(p);pend.push(p);n++;}}
if(!n)return Promise.resolve(0);
function fin(){fichasFin(pend);return n;}
/* Hasta FICHAS_POR_IDS fichas se piden una a una por clave; por encima, se barre el almacén. */
if(n<=FICHAS_POR_IDS)return fichasPorIds(mapa).then(fin);
if(FICHAS_CORRIENDO)return FICHAS_CORRIENDO.then(null,function(){}).then(function(){return fichasHidratarLista(lista);});
var t0=arrAhora(),pr=fichasBarrido(mapa).then(function(){fin();if(typeof arrPaso==='function')arrPaso('traer las fichas completas',t0,n.toLocaleString('es-ES')+' fichas');return n;});
FICHAS_CORRIENDO=pr;
var limpiar=function(){if(FICHAS_CORRIENDO===pr)FICHAS_CORRIENDO=null;};
pr.then(limpiar,limpiar);
return pr;
}
/* Fase 5: un bloque de fichas ligeras (consecutivas en D, es decir, en el orden de claves) se lee por rango de clave: una sola lectura pequeña. */
function fichasHidratarBloque(blk){
var mapa={},pend=[],min=null,max=null,i;
for(i=0;i<blk.length;i++){var p=blk[i];if(!p||!FICHA_LIGERA.has(p))continue;var k=String(p.ID);(mapa[k]=mapa[k]||[]).push(p);pend.push(p);if(min===null||k<min)min=k;if(max===null||k>max)max=k;}
if(!pend.length)return Promise.resolve(0);
return new Promise(function(res,rej){
var r;try{r=db.transaction(ST,'readonly').objectStore(ST).getAll(IDBKeyRange.bound(min,max));}catch(e){rej(e);return;}
r.onerror=function(){rej(r.error);};
r.onsuccess=function(){
try{
var lote=r.result,hechas=[];
for(var j=0;j<lote.length;j++){var l=mapa[String(lote[j].ID)];if(l){fichasAplicar(l,lote[j]);for(var m=0;m<l.length;m++)hechas.push(l[m]);}}
/* Solo se marcan como completas las que se han encontrado; si alguna falta (clave numérica antigua), sigue ligera y se trae por su id. */
res(fichasFin(hechas));
}catch(e){rej(e);}
};
});
}
/* ¿Queda alguna ligera entre estos ids? */
function fichasHayLigeras(ids){
for(var i=0;i<ids.length;i++){var p=PI[ids[i]];if(p&&FICHA_LIGERA.has(p))return true;}
return false;
}
/* ids de las personas cercanas a «id» (progenitores, cónyuges e hijos) hasta «prof» pasos y como mucho «max» personas. */
function fichasVecindad(id,prof,max){
var visto={},cola=[String(id)],sig,out=[],d,i,k,p,c;
visto[String(id)]=true;
for(d=0;d<=prof&&cola.length;d++){
sig=[];
for(i=0;i<cola.length;i++){
k=cola[i];p=PI[k];if(!p)continue;
out.push(k);if(out.length>=max)return out;
c=[p.PADRE,p.MADRE,p.M1,p.M2,p.M3,p.M4,p.M5,p.M6].concat((typeof HD!=='undefined'&&HD&&HD[k])||[]);
for(var j=0;j<c.length;j++){var x=c[j];if(x===undefined||x===null||x==='')continue;x=String(x);if(!visto[x]&&PI[x]){visto[x]=true;sig.push(x);}}
}
cola=sig;
}
return out;
}
/* ids opcional: solo esas fichas (las que no existan se ignoran); sin ids, todo el árbol en memoria. */
function fichasAsegurar(ids){
if(!ids)return fichasHidratarLista(D||[]);
var l=[];(ids||[]).forEach(function(id){var p=PI[id];if(p)l.push(p);});
return fichasHidratarLista(l);
}
/* ===== FASES 6b y 6c (2026.12.19.16): fichas completas para informes, pósters y exportaciones =====
   fichasPendientesDe(ids): ids (texto) de las personas de la lista a las que aún les falta la ficha completa o sus textos.
   fichasAsegurarConTextos(ids): trae ficha y textos solo de esas personas (por clave, sin barrer el almacén si son pocas).
   fichasAsegurarTodasProgreso(cb): trae todo el árbol por bloques, avisando del avance con cb(fase,hechas,total):
   fase 'fichas' (por bloques de FICHAS_BLOQUE) y fase 'textos' (una sola pasada, sin avance parcial). Si no falta nada, no toca la base. */
function fichasPendientesDe(ids){
var out=[],vistos={},i,k,p;
for(i=0;i<(ids||[]).length;i++){
k=String(ids[i]);if(vistos[k])continue;vistos[k]=true;
p=PI[k];if(p&&(FICHA_LIGERA.has(p)||TEXTOS_PEND.has(p)))out.push(k);
}
return out;
}
function fichasAsegurarConTextos(ids){
var pend=fichasPendientesDe(ids);
if(!pend.length)return Promise.resolve(0);
/* textosAsegurar trae primero la ficha entera de las ligeras y después sus textos. */
return textosAsegurar(pend).then(function(){return pend.length;});
}
async function fichasAsegurarTodasProgreso(cb){
cb=cb||function(){};
var lista=D||[],i,lig=[],pt=[];
for(i=0;i<lista.length;i++){if(FICHA_LIGERA.has(lista[i]))lig.push(lista[i]);}
for(i=0;i<lig.length;i+=FICHAS_BLOQUE){
await fichasHidratarBloque(lig.slice(i,i+FICHAS_BLOQUE));
cb('fichas',Math.min(i+FICHAS_BLOQUE,lig.length),lig.length);
await new Promise(function(ok){setTimeout(ok,0);});
}
/* Las que no cayeron en ningún bloque (claves numéricas antiguas) se piden aparte. */
var resto=lista.filter(function(p){return FICHA_LIGERA.has(p);});
if(resto.length)await fichasHidratarLista(resto);
for(i=0;i<lista.length;i++){if(TEXTOS_PEND.has(lista[i]))pt.push(lista[i]);}
if(pt.length){cb('textos',0,pt.length);await textosHidratarLista(pt);cb('textos',pt.length,pt.length);}
return lista.length;
}
/* Fase 5: cuántas fichas completas se traen solas en segundo plano. En el móvil (poca memoria) solo una parte; el resto, a petición.
   En el ordenador, todas (como hasta ahora). window.__fichasTope permite fijarlo a mano. */
function fichasTopeFondo(){
if(typeof window.__fichasTope==='number')return window.__fichasTope;
var movil=false;
try{movil=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')||(navigator.deviceMemory&&navigator.deviceMemory<=4);}catch(e){}
return movil?FICHAS_TOPE_MOVIL:Infinity;
}
function fichasEsperarOcio(){
return new Promise(function(ok){
if(typeof requestIdleCallback==='function')requestIdleCallback(function(){ok();},{timeout:1500});else setTimeout(ok,60);
});
}
/* Tras un arranque ligero: fichas completas por bloques de rango, en los ratos libres y hasta el tope; después textos de las ya completas, migración única e índice. */
function fichasArrancarFondo(lista){
setTimeout(async function(){
try{
var t0=arrAhora(),tope=fichasTopeFondo(),hechas=0,i,blk;
for(i=0;i<lista.length&&hechas<tope;i+=FICHAS_BLOQUE){
blk=lista.slice(i,i+FICHAS_BLOQUE);
hechas+=await fichasHidratarBloque(blk);
await fichasEsperarOcio();
}
/* Sin tope: las que no cayeron en ningún bloque (claves antiguas) se piden aparte. */
if(tope===Infinity){var resto=lista.filter(function(p){return FICHA_LIGERA.has(p);});if(resto.length)await fichasHidratarLista(resto);}
arrPaso('fichas completas en segundo plano (por bloques)',t0,hechas.toLocaleString('es-ES')+' fichas'+(tope===Infinity?'':' · tope '+tope.toLocaleString('es-ES')));
var hid=lista.filter(function(p){return !FICHA_LIGERA.has(p);});
await textosHidratarLista(hid);
if(FICHAS_LIGERAS_N&&typeof fichasCompletasListas==='function'){try{fichasCompletasListas();}catch(e){}}
await textosMigrarFondo();
await idxAsegurarFondo();
}catch(e){console.warn('Fichas completas (segundo plano):',e);}
},FICHAS_RETARDO);
}
var TXT_ST='textos',TEXTOS_CAMPOS=['OBSERVACIONES','ANOCALC_MOTIVO','LUGARCALC_MOTIVO'];
var TEXTOS_PEND=new WeakSet(),TEXTOS_CORRIENDO=null,TEXTOS_LOTE=3000,TEXTOS_MIG_LOTE=500,TEXTOS_RETARDO=1200,TEXTOS_MIGRANDO=false;
function textosTieneStore(){return !!(db&&db.objectStoreNames&&db.objectStoreNames.contains(TXT_ST));}
function textosTieneClaves(r){for(var i=0;i<TEXTOS_CAMPOS.length;i++){if(Object.prototype.hasOwnProperty.call(r,TEXTOS_CAMPOS[i]))return true;}return false;}
/* Copia superficial de la ficha sin los tres textos (ni las cachés de búsqueda _obsF/_obsN, que repetían OBSERVACIONES). */
function textosSeparar(p){var r={};for(var k in p){if(!Object.prototype.hasOwnProperty.call(p,k))continue;if(TEXTOS_CAMPOS.indexOf(k)>=0||k==='_obsF'||k==='_obsN')continue;r[k]=p[k];}return r;}
/* Registro del almacén «textos» de esta ficha, o null si no tiene ningún texto. */
function textosDe(p){var x=null;for(var i=0;i<TEXTOS_CAMPOS.length;i++){var k=TEXTOS_CAMPOS[i],v=p[k];if(v!==undefined&&v!==null&&v!==''){if(!x)x={ID:String(p.ID)};x[k]=String(v);}}return x;}
function textosBorrarClave(st,id){st.delete(String(id));var n=Number(id);if(String(n)===String(id))st.delete(n);}
function textosAplicar(lista,rec){
for(var i=0;i<lista.length;i++){var p=lista[i];if(!TEXTOS_PEND.has(p))continue;
TEXTOS_CAMPOS.forEach(function(k){if((p[k]===''||p[k]===undefined||p[k]===null)&&rec[k])p[k]=String(rec[k]);});}
}
function textosPorIds(mapa){
return new Promise(function(res,rej){
var ids=Object.keys(mapa),tx=db.transaction(TXT_ST,'readonly'),s=tx.objectStore(TXT_ST);
ids.forEach(function(id){
var r=s.get(id);r.onsuccess=function(){
if(r.result){textosAplicar(mapa[id],r.result);return;}
var n=Number(id);if(String(n)!==id)return;
var r2=s.get(n);r2.onsuccess=function(){if(r2.result)textosAplicar(mapa[id],r2.result);};
};
});
tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};tx.onabort=function(){rej(tx.error);};
});
}
function textosBarrido(mapa){
return new Promise(function(res,rej){
var ultima,hay=false;
function tanda(){
var rango=hay?IDBKeyRange.lowerBound(ultima,true):undefined,r;
try{r=db.transaction(TXT_ST,'readonly').objectStore(TXT_ST).getAll(rango,TEXTOS_LOTE);}catch(e){rej(e);return;}
r.onerror=function(){rej(r.error);};
r.onsuccess=function(){
var lote=r.result;
if(lote.length){ultima=lote[lote.length-1].ID;hay=true;}
for(var i=0;i<lote.length;i++){var l=mapa[String(lote[i].ID)];if(l)textosAplicar(l,lote[i]);}
if(lote.length<TEXTOS_LOTE){res();return;}
setTimeout(tanda,0);
};
}
tanda();
});
}
/* Trae los textos de las fichas de «lista» que sigan pendientes. Devuelve una promesa; al resolverse ya no quedan pendientes en lista. */
function textosHidratarLista(lista){
/* Fase 4: una ficha ligera se trae entera antes de traer sus textos. */
for(var iL=0;iL<lista.length;iL++){if(lista[iL]&&FICHA_LIGERA.has(lista[iL]))return fichasHidratarLista(lista).then(function(){return textosHidratarLista(lista);});}
var mapa={},pend=[],n=0,i;
for(i=0;i<lista.length;i++){var p=lista[i];if(p&&TEXTOS_PEND.has(p)){var k=String(p.ID);(mapa[k]=mapa[k]||[]).push(p);pend.push(p);n++;}}
if(!n)return Promise.resolve(0);
function fin(){for(var j=0;j<pend.length;j++)TEXTOS_PEND.delete(pend[j]);return n;}
if(!textosTieneStore()){fin();return Promise.resolve(0);}
if(n<=300)return textosPorIds(mapa).then(fin);
if(TEXTOS_CORRIENDO)return TEXTOS_CORRIENDO.then(null,function(){}).then(function(){return textosHidratarLista(lista);});
var t0=arrAhora(),pr=textosBarrido(mapa).then(function(){fin();if(typeof arrPaso==='function')arrPaso('traer los textos de las fichas (observaciones y motivos)',t0,n.toLocaleString('es-ES')+' fichas');return n;});
TEXTOS_CORRIENDO=pr;
var limpiar=function(){if(TEXTOS_CORRIENDO===pr)TEXTOS_CORRIENDO=null;};
pr.then(limpiar,limpiar);
return pr;
}
/* ids opcional: solo esas fichas (las que no existan se ignoran); sin ids, todo el árbol en memoria. */
function textosAsegurar(ids){
if(!ids)return textosHidratarLista(D||[]);
var l=[];(ids||[]).forEach(function(id){var p=PI[id];if(p)l.push(p);});
return textosHidratarLista(l);
}
function textosHayPendientes(){if(!D)return false;for(var i=0;i<D.length;i++){if(TEXTOS_PEND.has(D[i]))return true;}return false;}
/* Lo llama lAll al terminar: trae los textos en segundo plano y, después, migra la base si hace falta. */
function textosArrancarFondo(lista){
if(!textosTieneStore())return;
setTimeout(function(){
textosHidratarLista(lista).then(function(){return textosMigrarFondo();}).then(function(){return idxAsegurarFondo();}).catch(function(e){console.warn('Textos de las fichas (segundo plano):',e);});
},TEXTOS_RETARDO);
}
/* Pasa a la base las fichas que aún llevan los textos dentro. Cada tanda es una sola transacción (textos + ficha): o se hace entera o no. */
async function textosMigrarFondo(){
if(TEXTOS_MIGRANDO||!textosTieneStore())return;
var ya=await leerValorCFG('textosMigrados');if(ya===1||ya==='1')return;
TEXTOS_MIGRANDO=true;
try{
var ultima,hay=false,total=0,t0=arrAhora();
for(;;){
var rango=hay?IDBKeyRange.lowerBound(ultima,true):undefined;
var r=await new Promise(function(ok,ko){
var tx=db.transaction([ST,TXT_ST],'readwrite'),s=tx.objectStore(ST),tt=tx.objectStore(TXT_ST),n=0,ult=null,cuenta=0;
var rq=s.getAll(rango,TEXTOS_MIG_LOTE);
rq.onsuccess=function(){
var lote=rq.result;n=lote.length;if(n)ult=lote[n-1].ID;
lote.forEach(function(rec){
if(!textosTieneClaves(rec))return;
var x=textosDe(rec);
if(x)tt.put(x);else textosBorrarClave(tt,rec.ID);
s.put(textosSeparar(rec));cuenta++;
});
};
tx.oncomplete=function(){ok({n:n,ult:ult,cuenta:cuenta});};
tx.onerror=function(){ko(tx.error);};tx.onabort=function(){ko(tx.error);};
});
total+=r.cuenta;
if(r.n<TEXTOS_MIG_LOTE)break;
ultima=r.ult;hay=true;
await new Promise(function(ok){setTimeout(ok,40);});
}
await guardarValorCFG('textosMigrados',1);
if(typeof arrPaso==='function')arrPaso('pasar los textos de las fichas al almacén aparte (una sola vez)',t0,total.toLocaleString('es-ES')+' fichas');
}finally{TEXTOS_MIGRANDO=false;}
}
/* Guarda solo estas fichas (transacción corta), con los textos aparte. Sustituye a las escrituras directas en el almacén. */
function textosGuardarSoloAlmacen(ids){
var l=[];ids.forEach(function(id){var p=PI[id];if(p)l.push(p);});
return textosHidratarLista(l).then(function(){
return new Promise(function(resolve,reject){
var conT=textosTieneStore(),conI=idxTieneStore(),almG=conT?[ST,TXT_ST]:[ST];
if(conI)almG.push(IDX_ST);
var tx=db.transaction(almG,'readwrite'),st=tx.objectStore(ST),tt=conT?tx.objectStore(TXT_ST):null,ti=conI?tx.objectStore(IDX_ST):null;
l.forEach(function(pe){
marcarTieneFoto(pe);
if(ti)ti.put(idxRegistro(pe));
if(!conT){st.put(pe);return;}
st.put(textosSeparar(pe));
var x=textosDe(pe);if(x)tt.put(x);else textosBorrarClave(tt,pe.ID);
});
tx.oncomplete=function(){resolve();};tx.onerror=function(){reject(tx.error);};tx.onabort=function(){reject(tx.error);};
});
});
}
function sAll(d,opciones){return textosHidratarLista(d||[]).then(function(){return sAllInterno(d,opciones);});}
/* Plan 2 · C3 · Optimización conservadora 2026.12.19.8.
   Se usan tandas de 10000 para reducir el número de solicitudes locales,
   manteniendo el orden por clave real, todos los campos y el progreso.
   La normalización usa accesos directos, sin una llamada por campo y ficha.
   MessageChannel cede el control entre tandas sin el retardo mínimo de los
   temporizadores anidados. Si no está disponible se conserva setTimeout.
   Las mediciones de conteo, lectura, normalización y entre-tandas son
   independientes; el TOTAL las engloba, no debe sumarse otra vez. */
var LALL_LOTE=10000,LALL_CAMPOS=['ID','APROX','MotivoAprox','NoVISIBLE','APELLIDO1','APELLIDO2','NOMBRE','PADRE','MADRE','LUGARNAC','LUGARDEF','OBSERVACIONES','SEXO','FechaEdicion','M1','MF1','ML1','M2','MF2','ML2','M3','MF3','ML3','M4','MF4','ML4','M5','MF5','ML5','M6','MF6','ML6','FALLECIDO','FOTO','TIENEFOTO','FOTO_FECHA','FOTO_RECON','FOTO_BASE','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','ETIQUETAS','LUGARCALC','LUGARCALC_CONFIANZA','LUGARCALC_MOTIVO','BORRAR','REVISADA'];
/* Misma lista LALL_CAMPOS: accesos directos para evitar millones de accesos dinámicos.
   Al añadir un campo, actualizar esta función y ejecutar las pruebas de igualdad. */
function lAllNormalizarFicha(p){
var v;
v=p.ID;if(typeof v!=='string')p.ID=(v===null||v===undefined)?'':String(v);
v=p.APROX;if(typeof v!=='string')p.APROX=(v===null||v===undefined)?'':String(v);
v=p.MotivoAprox;if(typeof v!=='string')p.MotivoAprox=(v===null||v===undefined)?'':String(v);
v=p.NoVISIBLE;if(typeof v!=='string')p.NoVISIBLE=(v===null||v===undefined)?'':String(v);
v=p.APELLIDO1;if(typeof v!=='string')p.APELLIDO1=(v===null||v===undefined)?'':String(v);
v=p.APELLIDO2;if(typeof v!=='string')p.APELLIDO2=(v===null||v===undefined)?'':String(v);
v=p.NOMBRE;if(typeof v!=='string')p.NOMBRE=(v===null||v===undefined)?'':String(v);
v=p.PADRE;if(typeof v!=='string')p.PADRE=(v===null||v===undefined)?'':String(v);
v=p.MADRE;if(typeof v!=='string')p.MADRE=(v===null||v===undefined)?'':String(v);
v=p.LUGARNAC;if(typeof v!=='string')p.LUGARNAC=(v===null||v===undefined)?'':String(v);
v=p.LUGARDEF;if(typeof v!=='string')p.LUGARDEF=(v===null||v===undefined)?'':String(v);
v=p.OBSERVACIONES;if(typeof v!=='string')p.OBSERVACIONES=(v===null||v===undefined)?'':String(v);
v=p.SEXO;if(typeof v!=='string')p.SEXO=(v===null||v===undefined)?'':String(v);
v=p.FechaEdicion;if(typeof v!=='string')p.FechaEdicion=(v===null||v===undefined)?'':String(v);
v=p.M1;if(typeof v!=='string')p.M1=(v===null||v===undefined)?'':String(v);
v=p.MF1;if(typeof v!=='string')p.MF1=(v===null||v===undefined)?'':String(v);
v=p.ML1;if(typeof v!=='string')p.ML1=(v===null||v===undefined)?'':String(v);
v=p.M2;if(typeof v!=='string')p.M2=(v===null||v===undefined)?'':String(v);
v=p.MF2;if(typeof v!=='string')p.MF2=(v===null||v===undefined)?'':String(v);
v=p.ML2;if(typeof v!=='string')p.ML2=(v===null||v===undefined)?'':String(v);
v=p.M3;if(typeof v!=='string')p.M3=(v===null||v===undefined)?'':String(v);
v=p.MF3;if(typeof v!=='string')p.MF3=(v===null||v===undefined)?'':String(v);
v=p.ML3;if(typeof v!=='string')p.ML3=(v===null||v===undefined)?'':String(v);
v=p.M4;if(typeof v!=='string')p.M4=(v===null||v===undefined)?'':String(v);
v=p.MF4;if(typeof v!=='string')p.MF4=(v===null||v===undefined)?'':String(v);
v=p.ML4;if(typeof v!=='string')p.ML4=(v===null||v===undefined)?'':String(v);
v=p.M5;if(typeof v!=='string')p.M5=(v===null||v===undefined)?'':String(v);
v=p.MF5;if(typeof v!=='string')p.MF5=(v===null||v===undefined)?'':String(v);
v=p.ML5;if(typeof v!=='string')p.ML5=(v===null||v===undefined)?'':String(v);
v=p.M6;if(typeof v!=='string')p.M6=(v===null||v===undefined)?'':String(v);
v=p.MF6;if(typeof v!=='string')p.MF6=(v===null||v===undefined)?'':String(v);
v=p.ML6;if(typeof v!=='string')p.ML6=(v===null||v===undefined)?'':String(v);
v=p.FALLECIDO;if(typeof v!=='string')p.FALLECIDO=(v===null||v===undefined)?'':String(v);
v=p.FOTO;if(typeof v!=='string')p.FOTO=(v===null||v===undefined)?'':String(v);
v=p.TIENEFOTO;if(typeof v!=='string')p.TIENEFOTO=(v===null||v===undefined)?'':String(v);
v=p.FOTO_FECHA;if(typeof v!=='string')p.FOTO_FECHA=(v===null||v===undefined)?'':String(v);
v=p.FOTO_RECON;if(typeof v!=='string')p.FOTO_RECON=(v===null||v===undefined)?'':String(v);
v=p.FOTO_BASE;if(typeof v!=='string')p.FOTO_BASE=(v===null||v===undefined)?'':String(v);
v=p.ANOCALC;if(typeof v!=='string')p.ANOCALC=(v===null||v===undefined)?'':String(v);
v=p.ANOCALC_MOTIVO;if(typeof v!=='string')p.ANOCALC_MOTIVO=(v===null||v===undefined)?'':String(v);
v=p.ANOCALC_DISTANCIA;if(typeof v!=='string')p.ANOCALC_DISTANCIA=(v===null||v===undefined)?'':String(v);
v=p.ETIQUETAS;if(typeof v!=='string')p.ETIQUETAS=(v===null||v===undefined)?'':String(v);
v=p.LUGARCALC;if(typeof v!=='string')p.LUGARCALC=(v===null||v===undefined)?'':String(v);
v=p.LUGARCALC_CONFIANZA;if(typeof v!=='string')p.LUGARCALC_CONFIANZA=(v===null||v===undefined)?'':String(v);
v=p.LUGARCALC_MOTIVO;if(typeof v!=='string')p.LUGARCALC_MOTIVO=(v===null||v===undefined)?'':String(v);
v=p.BORRAR;if(typeof v!=='string')p.BORRAR=(v===null||v===undefined)?'':String(v);
v=p.REVISADA;if(typeof v!=='string')p.REVISADA=(v===null||v===undefined)?'':String(v);
}
function lAll(conProgreso){
var __tL0=arrAhora(),total=0,out=[],ultima,hay=false,msNorm=0,msLectura=0,msEntre=0;
var canal=null,pendiente=null,terminado=false;
try{if(typeof MessageChannel!=='undefined'){
canal=new MessageChannel();
canal.port1.onmessage=function(){var f=pendiente;pendiente=null;if(f&&!terminado)f();};
}}catch(e){canal=null;}
function cerrar(){terminado=true;pendiente=null;if(canal){canal.port1.close();canal.port2.close();}}
function ceder(fn){
var t=arrAhora();
function siguiente(){msEntre+=arrAhora()-t;fn();}
if(canal){pendiente=siguiente;canal.port2.postMessage(0);}else setTimeout(siguiente,0);
}
function pintar(n){
window.__etapa='leyendo las fichas ('+n.toLocaleString('es-ES')+(total?' de unas '+total.toLocaleString('es-ES'):'')+')';
if(!conProgreso)return;
try{
var tx=document.getElementById('pbInicioTxt'),bar=document.getElementById('pbInicio'),pf=bar&&bar.querySelector('.pf');
if(tx)tx.textContent='Cargando el árbol… '+n.toLocaleString('es-ES')+(total?' de unas '+total.toLocaleString('es-ES'):' fichas');
if(pf&&total){pf.classList.remove('indet');pf.style.width=Math.max(3,Math.min(99,Math.round(100*n/total)))+'%';}
}catch(e){}
}
return new Promise(function(res,rej){
function fallo(e){cerrar();rej(e||new Error('No se pudo leer la base de fichas'));}
function tanda(){
if(terminado)return;
var __tLectura=arrAhora(),r;
try{
var rango=hay?IDBKeyRange.lowerBound(ultima,true):undefined;
var tr=db.transaction(ST,'readonly');
tr.onabort=function(){fallo(tr.error);};
r=tr.objectStore(ST).getAll(rango,LALL_LOTE);
}catch(e){fallo(e);return;}
r.onerror=function(){fallo(r.error);};
r.onsuccess=function(){
if(terminado)return;
msLectura+=arrAhora()-__tLectura;
try{
var lote=r.result;
/* Capturar la clave ANTES de convertir ID a texto: números y textos
   son claves distintas en IndexedDB. No usar out para avanzar. */
if(lote.length){ultima=lote[lote.length-1].ID;hay=true;}
var __tN0=arrAhora();
for(var i=0,n=lote.length;i<n;i++){
var p=lote[i];
if(!textosTieneClaves(p))TEXTOS_PEND.add(p);
lAllNormalizarFicha(p);
out.push(p);
}
msNorm+=arrAhora()-__tN0;
pintar(out.length);
if(lote.length<LALL_LOTE){
var detalle=out.length.toLocaleString('es-ES')+' fichas';
arrPaso('leer las fichas de la base (sin normalización)',arrAhora()-msLectura,detalle+' · tandas de '+LALL_LOTE.toLocaleString('es-ES'));
arrPaso('normalizar los campos de las fichas',arrAhora()-msNorm,detalle);
arrPaso('ceder el control entre tandas',arrAhora()-msEntre);
arrPaso('TOTAL carga de fichas (incluye conteo, lectura, normalización, progreso y pausas)',__tL0,detalle);
try{localStorage.setItem('lAllTotalUltimo',String(out.length));}catch(eT){}
cerrar();textosArrancarFondo(out);res(out);return;
}
ceder(tanda);
}catch(e){fallo(e);}
};
}
/* Sin count() previo (2026.12.19.10): el total de la última carga, guardado en localStorage, solo sirve para estimar el porcentaje de la barra. */
try{total=parseInt(localStorage.getItem('lAllTotalUltimo'),10)||0;}catch(eTot){total=0;}
pintar(0);tanda();
});
}
/* ===== CONFIGURACIÓN COMÚN DE LA RAÍZ DE DOCUMENTOS =====
   El archivo vive en la carpeta ancla (la raíz predeterminada) y contiene la
   carpeta que debe usar toda la familia. Así un Cronista no depende de la
   configuración local de su navegador. */
async function obtenerConfigRaizDrive(){
if(!tokenDriveValido())return null;
var q="'"+DRIVE_CONFIG_ANCHOR_FOLDER_ID+"' in parents and name='"+DRIVE_ROOT_CONFIG_FILENAME+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al leer la configuración común');
var d=await r.json();return d.files&&d.files.length?d.files[0]:null;
}
async function cargarConfigRaizDrive(){
if(!tokenDriveValido())return false;
try{var f=await obtenerConfigRaizDrive();if(!f)return false;
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)return false;var cfg=await r.json();var id=cfg&&cfg.driveRootFolderId?String(cfg.driveRootFolderId):'';
if(!id)return false;driveRootFolderId=id;driveDocumentosFolderId=null;driveFotoFolderId=null;driveArbolOficialFolderId=null;driveDatosFolderId=null;driveConexionesFolderId=null;driveBasuraFolderId=null;driveFotoBorradasFolderId=null;await guardarCarpetaDocumentos();return true;
}catch(err){console.warn('No se pudo cargar la configuración común de Drive:',err);return false;}}
async function guardarConfigRaizDrive(){
if(!tokenDriveValido())throw new Error('Conecta primero Google Drive');
var contenido=JSON.stringify({formato:'Configuración común de documentos',version:1,driveRootFolderId:driveRootFolderId,actualizadoEn:new Date().toISOString(),actualizadoPor:(googleIdentidad&&googleIdentidad.email)||ADMIN_EMAIL});
var existente=await obtenerConfigRaizDrive();
var r=await subirArchivoDrive(DRIVE_ROOT_CONFIG_FILENAME,contenido,'application/json',DRIVE_CONFIG_ANCHOR_FOLDER_ID,existente?existente.id:null);
if(!r.ok)throw new Error('Drive respondió '+r.status+' al guardar la configuración común');}
/* ===== CFG genérico (clave/valor) + estado de Google Drive + recordatorio de copia ===== */
function guardarValorCFG(id,valor){return new Promise(function(res,rej){if(!db||!db.objectStoreNames.contains(CFG)){res();return;}var tx=db.transaction(CFG,'readwrite');tx.objectStore(CFG).put({id:id,valor:valor});tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};});}
function leerValorCFG(id){return new Promise(function(res){if(!db||!db.objectStoreNames.contains(CFG)){res(null);return;}var r=db.transaction(CFG,'readonly').objectStore(CFG).get(id);r.onsuccess=function(){res(r.result?r.result.valor:null);};r.onerror=function(){res(null);};});}
function registrarSincronizacionDrive(){guardarValorCFG('driveUltimaSync',new Date().toISOString()).then(actualizarDriveStatusPill);}
/* ===== CORREGIDO: la pastilla podía quedarse en "Conectando..." para
   siempre. Antes, si la petición a Google no llegaba nunca a resolverse ni a
   fallar (p.ej. una pestaña en segundo plano, o una cookie de terceros
   bloqueada que hace que Google ni siquiera dispare el error_callback), no
   había ningún límite de tiempo: y como accionDriveStatusPill() se
   autobloqueaba mientras el estado fuera "conectando", tocar el botón otra
   vez no hacía nada — la única forma de desatascarlo era recargar la app.
   Ahora, cada vez que se entra en "Conectando...", se arma un aviso de
   seguridad a los 12s: si para entonces la conexión sigue sin resolverse, se
   devuelve la pastilla a su estado normal y se avisa con un toast para poder
   reintentar sin recargar nada. */
var _driveConectandoTimeoutId=null;
var _driveConectandoIniciadoEn=null;
/* La abeja debe verse aletear con claridad mientras se conecta. Si la
   reconexión (sobre todo la silenciosa) se resuelve en unos pocos
   milisegundos, la animación no llega a percibirse. Esta función espera lo
   que falte hasta un mínimo de ~900ms desde que empezó "Conectando..." antes
   de aplicar el estado final (verde/roja/gris), para que el aleteo siempre
   sea visible al menos un instante. */
function _finalizarEstadoConectandoDrive(cb){
var transcurrido=_driveConectandoIniciadoEn?(Date.now()-_driveConectandoIniciadoEn):900;
var esperar=Math.max(0,900-transcurrido);
setTimeout(cb,esperar);
}
function _pararTimeoutConectandoDrive(){if(_driveConectandoTimeoutId){clearTimeout(_driveConectandoTimeoutId);_driveConectandoTimeoutId=null;}}
function extraerIdCarpetaDrive(texto){
texto=String(texto||'').trim();
var m=texto.match(/\/folders\/([a-zA-Z0-9_-]+)/);
if(m)return m[1];
m=texto.match(/[?&]id=([a-zA-Z0-9_-]+)/);
if(m)return m[1];
if(/^[a-zA-Z0-9_-]{10,}$/.test(texto))return texto;
return null;
}
function conectarGoogleDrive(silencioso){
return new Promise(function(resolve,reject){
if(!GOOGLE_CLIENT_ID||GOOGLE_CLIENT_ID.indexOf('TU_CLIENT_ID')===0){reject(new Error('Falta configurar GOOGLE_CLIENT_ID en el código'));return;}
if(!window.google||!google.accounts||!google.accounts.oauth2){reject(new Error('Google Identity Services no se ha cargado (revisa tu conexion)'));return;}
if(!googleTokenClient){
googleTokenClient=google.accounts.oauth2.initTokenClient({
client_id:GOOGLE_CLIENT_ID,
scope:DRIVE_SCOPE,
callback:async function(resp){
if(resp&&resp.access_token){
driveAccessToken=resp.access_token;driveTokenExpira=Date.now()+((resp.expires_in?parseInt(resp.expires_in,10):3500)*1000);try{localStorage.setItem('libro_driveConsentido','1');}catch(e){}
guardarSesionDriveLocal();huboSesionDriveActiva=true;
setTimeout(function(){try{procesarFotosPendientesBorrar();}catch(e){}},4000);
setTimeout(function(){try{fotosAlConectar();}catch(e){}},9000);
setTimeout(function(){try{anocalcSincronizarDesdeDrive();}catch(e){}},12000);
/* Antes se esperaba aquí, con await, a la identidad de Google y a la
   configuración común de Drive antes de dar la conexión por buena: esa
   cadena de llamadas de red adicionales es lo que hacía que "Conectando..."
   tardase mucho más de lo necesario. Ahora se resuelve la conexión en
   cuanto se tiene el token (ya se puede usar Drive), y el resto de datos
   (identidad, configuración compartida, sincronización del HTML) se
   completa en segundo plano sin bloquear al usuario. */
resolve(driveAccessToken);
(async function(){
await obtenerIdentidadGoogle();
guardarSesionDriveLocal();
avisarSiCuentaNoEsAdmin();
/* CORREGIDO: la identidad (y por tanto si eres Archivero) se
   confirma aquí, en segundo plano, después de que la pantalla ya se
   hubiera actualizado con el token de acceso. Sin este refresco, el
   botón "Gestión" (y el resto de botones que dependen de ser
   Archivero) se quedaba oculto tras pulsar "Conectar" hasta que
   se abría otra pantalla (p.ej. Cambios) que volvía a comprobarlo. */
actualizarDriveStatusPill();
if(typeof refrescarGrupoAdminHerramientas==='function')refrescarGrupoAdminHerramientas();
await cargarConfigRaizDrive();
sincronizarManualHTMLADrive();
})();
}
else reject(new Error('No se recibio el token de acceso'));
},
error_callback:function(err){reject(new Error(err&&err.message?err.message:'Autenticación cancelada'));}
});
}
/* Modo silencioso (punto 2, simplificar acceso): prompt vacío para no forzar
   la pantalla de consentimiento; si el navegador ya tiene sesión de Google y el
   consentimiento sigue vigente, el token llega sin mostrar nada al usuario.
   Si no hay sesión/consentimiento previos, Google simplemente no concede el
   token y el error_callback rechaza la promesa (se ignora en el intento
   automático; solo se pide 'consent' explícito cuando el usuario interactúa
   a propósito con Drive, vía conectarGoogleDrive() sin argumento). */
/* CORREGIDO: antes se comprobaba solo si driveAccessToken tenía algún valor
   (verdadero incluso con un token ya caducado, que nunca se pone a null salvo
   al desconectar manualmente), así que una reconexión explícita con el token
   simplemente caducado intentaba el modo silencioso en vez de pedir el
   consentimiento directamente. Si el navegador ya no tenía la sesión de Google
   vigente, esa petición silenciosa podía tardar bastante en resolverse (o
   fallar) antes de mostrar nada, dejando la pastilla en "Conectando..." mucho
   más tiempo del necesario. Ahora se comprueba con tokenDriveValido(), que sí
   tiene en cuenta la caducidad real. */
/* CORREGIDO (2026.12.13.5): antes, con la sesión caducada, se pedía siempre 'consent' y sin indicar la cuenta,
   por eso Control abría la ventana «Selecciona una cuenta». Ahora se le dice a Google qué cuenta es (hint) y,
   si ya se conectó antes en este dispositivo, se pide sin forzar el consentimiento: Google solo pregunta si hace falta. */
var _hintCuenta='';
try{
if(googleIdentidad&&googleIdentidad.email)_hintCuenta=googleIdentidad.email;
else{var _r=JSON.parse(localStorage.getItem(IDENTIDAD_RECORDADA_KEY)||'null');if(_r&&_r.identidad&&_r.identidad.email)_hintCuenta=_r.identidad.email;}
}catch(e){}
var _yaConsintio=false;try{_yaConsintio=!!_hintCuenta||localStorage.getItem('libro_driveConsentido')==='1';}catch(e){}
var _optsTok={prompt:(silencioso||tokenDriveValido()||_yaConsintio)?'':'consent'};
if(_hintCuenta)_optsTok.hint=_hintCuenta;
try{googleTokenClient.requestAccessToken(_optsTok);}catch(err){reject(err);}
});
}
function tokenDriveValido(){return !!(driveAccessToken&&driveTokenExpira&&Date.now()<driveTokenExpira-30000);}
/* Aviso de sesión de Google caducada: mensaje tranquilizador (no es un error,
   es normal a los ~58 min por diseño de Google) y con protección anti-cascada:
   si varias operaciones fallan a la vez por el mismo motivo, se muestra un
   único aviso cada 10s en vez de uno por cada llamada. */
var _avisoSesionDriveTs=0;
function avisarSesionDriveCaducada(){
if(Date.now()-_avisoSesionDriveTs<10000)return;
_avisoSesionDriveTs=Date.now();
toast('Tu sesión de Google necesita confirmarse otra vez. Toca la pastilla de Google Drive cuando puedas — tus datos están a salvo.',true);
}
function intentarConexionSilenciosaDrive(){
if(driveModoManual)return;/* el usuario pidió expresamente no reconectar sola */
if(!driveRootFolderId||tokenDriveValido()){
  if(tokenDriveValido()&&!googleIdentidad){
    obtenerIdentidadGoogle().then(function(){actualizarDriveStatusPill();actualizarFechaArbolOficial();refrescarGrupoAdminHerramientas();refrescarFichaTrasConectar();doSrch(document.getElementById('si')?document.getElementById('si').value:'');if(pantallaBusquedaActiva==='eventos')renderEventosFamiliares();}).catch(function(){});
  }
  return;
}
conectarGoogleDrive(true).then(function(){actualizarDriveStatusPill();actualizarFechaArbolOficial();refrescarGrupoAdminHerramientas();refrescarFichaTrasConectar();doSrch(document.getElementById('si')?document.getElementById('si').value:'');if(pantallaBusquedaActiva==='eventos')renderEventosFamiliares();}).catch(function(){
/* Silencioso a propósito: si no había sesión/consentimiento previos de Google,
   no se muestra ningún aviso; el usuario verá las pantallas normales de acceso
   solo cuando use explícitamente una función de Drive. */
});
}
var driveDocumentosFolderId=null;
var driveFotoFolderId=null;
var driveFotoBorradasFolderId=null;
/* carpeta FOTO-BORRADAS (junto a FOTO): aquí va el ORIGINAL de toda foto que se borra */
var driveBasuraFolderId=null;
/* Mueve un archivo de una carpeta a otra Y le cambia sus "properties"
   (metadatos personalizados clave/valor que Drive adjunta al propio
   archivo) en la misma llamada. Editar properties, igual que mover, NO
   exige ser el dueño del archivo — solo permiso de editor. Pasar valor
   null en una clave la borra. Esto es lo que usamos para recordar, sin
   necesidad de ningún fichero .json aparte, de qué persona y de qué
   carpeta vino cada archivo que está en BASURA, para poder restaurarlo. */
async function driveMoverArchivoConPropiedades(fileId,nuevoParentId,parentActualId,propiedades){
var url='https://www.googleapis.com/drive/v3/files/'+fileId+'?addParents='+encodeURIComponent(nuevoParentId)+'&removeParents='+encodeURIComponent(parentActualId)+'&fields=id';
var r=await fetch(url,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({properties:propiedades||{}})});
if(r.status===401){driveAccessToken=null;throw new Error('la sesión de Drive caducó, reconéctate');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
}
async function papeleraDriveSilenciosa(fileId){
if(!driveAccessToken)return;
try{await fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});}catch(e){}
}
async function crearArchivoDriveVacioConMetadatos(nombre,mimeType,folderId,propiedades){
var body={name:nombre,parents:[folderId],mimeType:mimeType||'application/octet-stream'};
if(propiedades)body.properties=propiedades;
var r=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify(body)});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();
DRIVE_VACIOS_NUEVOS[d.id]=1;
return d.id;
}
/* Sube el contenido a un archivo ya creado. Comprueba que el contenido no esté vacío, reintenta hasta 3
   veces y verifica que Drive guardó los mismos bytes. Si no hay manera y el archivo lo creó esta sesión
   vacío, lo manda a la papelera (nunca queda un archivo de 0 KB). */
async function subirContenidoArchivoDrive(fileId,blob,mimeType){
var ultimo=null;
try{
if(!blob||!blob.size)throw new Error('El archivo está vacío (0 KB): no hay nada que subir');
for(var intento=0;intento<3;intento++){
try{
var r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+fileId+'?uploadType=media&fields=id,size',{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':mimeType||'application/octet-stream'},body:blob});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();
if(String(d.size)!==String(blob.size))throw new Error('Drive guardó '+(d.size||0)+' bytes en lugar de '+blob.size);
delete DRIVE_VACIOS_NUEVOS[fileId];
return r;
}catch(eInt){
ultimo=eInt;
if(eInt&&eInt.message==='sesion_caducada')break;
await esperarMs(900*(intento+1));
}
}
throw ultimo||new Error('No se pudo subir el contenido');
}catch(err){
if(DRIVE_VACIOS_NUEVOS[fileId]){delete DRIVE_VACIOS_NUEVOS[fileId];await papeleraDriveSilenciosa(fileId);}
throw err;
}
}
/* Mueve (no copia) un archivo — y su sidecar, si lo tiene — de ANTERIOR a la
   carpeta RAÍZ de la misma persona, para los casos en los que ANTERIOR
   tenía algo que en RAÍZ todavía no se había incorporado. */
async function driveMoverArchivo(fileId,nuevoParentId,parentActualId){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'?addParents='+encodeURIComponent(nuevoParentId)+'&removeParents='+encodeURIComponent(parentActualId),{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('la sesión de Drive caducó, reconéctate');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
}
/* Renombra el archivo real en Drive y, si tiene ficha (sidecar), también
   renombra el propio .json y actualiza su campo nombreOriginal, para que
   los dos sigan correspondiéndose. */
async function driveEliminarArchivo(fileId){
/* ===== CORREGIDO: usar papelera (trashed:true) en vez de borrado permanente =====
   files.delete (DELETE) borra el archivo de forma permanente, y la API de
   Drive solo permite hacerlo a quien es DUEÑO del archivo (o, en una
   Unidad compartida, a quien tiene rol "organizador"). Como los archivos
   de FOTO/DOCUMENTOS quedan siendo propiedad de quien los subió
   originalmente (normalmente el Archivero, que preparó el árbol),
   un Cronista con permiso de "editor" en la carpeta podía ver el botón
   "Eliminar archivo" pero recibía un 403 al pulsarlo en cualquier archivo
   que no hubiera subido él mismo. Mover a la papelera (PATCH
   trashed:true) sí está permitido con rol de editor sobre la carpeta —
   es justo lo que ya hacía correctamente eliminarFotoPersonaDeDrive() —
   así que ahora ambas rutas de borrado usan el mismo mecanismo. */
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
if(r.status===401){driveAccessToken=null;throw new Error('la sesión de Drive caducó, reconéctate');}
if(!r.ok&&r.status!==404)throw new Error('Drive respondió '+r.status);
}
async function driveRenombrarArchivo(fileId,nuevoNombre){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:nuevoNombre})});
if(r.status===401){driveAccessToken=null;throw new Error('la sesión de Drive caducó, reconéctate');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
}
/* ===== ESCUDOS DE LINAJES (Drive: Genealogia/escudos/<linaje>.png, carpeta «escudos» directamente dentro de la carpeta raíz) =====
   Los usa index_linajes.html (abierta desde la portada, botón «Ilustres») llamando a estas funciones de la ventana de la app.
   Lectura: cualquier perfil con Drive conectado. Escritura: solo el Archivero (en Drive, los Guardianes
   ven la carpeta en solo lectura, heredada de la raíz). El nombre de archivo es el «slug» del reino/linaje (castilla-y-leon.png). */
var driveEscudosFolderId=null;
async function leerBiografiasDrive(crearCarpeta){
var carpeta=await obtenerCarpetaDatosId(!!crearCarpeta);
if(!carpeta)return {carpeta:null,fileId:null,mapa:{}};
var ex=await buscarArchivoFotoDrivePorId(BIOGRAFIAS_ARCHIVO,carpeta);
if(!ex)return {carpeta:carpeta,fileId:null,mapa:{}};
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+ex.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al leer '+BIOGRAFIAS_ARCHIVO);
var t=await r.text(),mapa={};
if(t.trim()){
var x=null;try{x=JSON.parse(t);}catch(eJ){}
/* Si el archivo existe pero no se entiende, se falla en vez de tratarlo como vacío: así nunca se sobrescribe con un archivo casi vacío. */
if(!x||typeof x!=='object'||!x.biografias||typeof x.biografias!=='object')throw new Error(BIOGRAFIAS_ARCHIVO+' no tiene el formato esperado; no se modifica');
mapa=x.biografias;
}
return {carpeta:carpeta,fileId:ex.id,mapa:mapa};
}
function esc(s) {if (!s) return '';return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, ' ');}
function escAttr(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function escTA(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
/* Busca (sin descargar) el archivo de IDs reservados dentro de la carpeta
Datos. Devuelve {id,name} o null si todavía no existe (se creará al
reservar el primer ID). */
async function obtenerArchivoIdsReservadosDrive(){
var carpeta=await obtenerCarpetaDatosId(true)||driveRootFolderId;
if(!carpeta)return null;
var q="'"+carpeta+"' in parents and name='"+IDS_RESERVADOS_ARCHIVO+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al buscar el archivo de IDs reservados');
var d=await r.json();
return (d.files&&d.files.length)?d.files[0]:null;
}
/* Descarga el contenido y el ETag actuales del archivo de IDs reservados. El
ETag es la clave de la reserva segura: al volver a guardar (ver
guardarIdsReservadosDrive) solo se acepta la escritura si nadie más lo ha
modificado desde que se leyó aquí. */
async function leerIdsReservadosDrive(){
var archivo=await obtenerArchivoIdsReservadosDrive();
if(!archivo){IDS_TRAMOS_CACHE={fileId:null,tramos:[]};return{fileId:null,etag:null,reservados:[],tramos:[]};}
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+archivo.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al leer los IDs reservados');
var etag=r.headers.get('ETag')||r.headers.get('etag')||null;
var texto=await r.text();
var reservados=[],tramos=[];
try{var x=JSON.parse(texto);if(x&&Array.isArray(x.reservados))reservados=x.reservados.map(function(n){return parseInt(n,10);}).filter(function(n){return !isNaN(n);});if(x&&Array.isArray(x.tramos))tramos=idsNormalizarTramos(x.tramos);}catch(e){}
IDS_TRAMOS_CACHE={fileId:archivo.id,tramos:tramos};
return{fileId:archivo.id,etag:etag,reservados:reservados,tramos:tramos};
}
/* Guarda la lista de IDs reservados. Si fileId es null, crea el archivo por
primera vez. Si ya existe, la escritura va condicionada con la cabecera
If-Match al ETag leído antes: si otro Cronista escribió entretanto, Drive
responde 412 (Precondition Failed) y NO se sobrescribe nada — quien lo llame
debe releer y reintentar (ver reservarIdNuevo). */
async function guardarIdsReservadosDrive(fileId,etag,reservados,tramos){
var carpeta=await obtenerCarpetaDatosId(true)||driveRootFolderId;
/* Los tramos reservados a personas (v2026.12.13.3) viven en el mismo archivo. Quien solo reserva IDs sueltos
   (reservarIdNuevo, dar conformidad…) no pasa tramos: se conservan los que se leyeron con leerIdsReservadosDrive;
   si no se leyó este archivo antes, se leen ahora para no borrarlos. */
if(fileId&&tramos===undefined&&IDS_TRAMOS_CACHE.fileId!==fileId){try{await leerIdsReservadosDrive();}catch(eT){}}
var tr=idsNormalizarTramos(tramos!==undefined?tramos:IDS_TRAMOS_CACHE.tramos);
var contenido=JSON.stringify({formato:'Libro de los Ancestros - IDs reservados',version:2,actualizado:new Date().toISOString(),reservados:reservados,tramos:tr});
if(!fileId){
var boundary='libroancestros_ids_'+Date.now();
var delimiter='\r\n--'+boundary+'\r\n',closeDelim='\r\n--'+boundary+'--';
var metadata={name:IDS_RESERVADOS_ARCHIVO,parents:[carpeta],mimeType:'application/json'};
var multipartBody=delimiter+'Content-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+delimiter+'Content-Type: application/json\r\n\r\n'+contenido+closeDelim;
var rc=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'multipart/related; boundary="'+boundary+'"'},body:multipartBody});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(rc.ok){try{var cr=await rc.clone().json();IDS_TRAMOS_CACHE={fileId:cr.id||null,tramos:tr};}catch(eC){IDS_TRAMOS_CACHE={fileId:null,tramos:tr};}}
return rc;
}
var headers={Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'};
if(etag)headers['If-Match']=etag;
var r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+fileId+'?uploadType=media',{method:'PATCH',headers:headers,body:contenido});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(r.ok)IDS_TRAMOS_CACHE={fileId:fileId,tramos:tr};
return r;
}
/* ===== TRAMOS DE ID RESERVADOS (v2026.12.13.3) =====
   ids-reservados.json guarda ahora, además de la lista de IDs sueltos (reservados), una lista de tramos
   {desde,hasta,email,nota,creado}: el rango desde..hasta (ambos incluidos) está reservado a la cuenta «email»
   (un Cronista, o el propio Archivero). Se gestionan desde Control → «IDs reservados» (idsreservados.js).
   Para que ningún otro Cronista consuma IDs de un tramo ajeno, el código que elige un ID nuevo debe saltarse los de
   idEnTramoAjeno(id,emailActual) y, si la cuenta tiene tramo, preferir idsTramosDeEmail(emailActual). */
var IDS_TRAMOS_CACHE={fileId:null,tramos:[]};
/* Elige el ID de una ficha nueva. Con tramo: solo dentro de él (id null = agotado). Sin tramo: primer libre fuera de todos. */
function idsElegirNuevo(usados,reservados,tramos,email){
var res={};reservados.forEach(function(n){res[n]=1;});
var mios=idsTramosDeEmail(email,tramos),id=null,libres=0,n;
if(mios.length){
mios.forEach(function(t){for(var k=t.desde;k<=t.hasta;k++)if(!usados[k]&&!res[k]){if(id===null)id=k;libres++;}});
return{id:id,tramo:true,quedan:libres?libres-1:0};
}
for(n=1;;n++){var t=idsTramoQueContiene(n,tramos);if(t){n=t.hasta;continue;}if(!usados[n]&&!res[n])return{id:n,tramo:false};}
}
function idsNormalizarTramos(lista){
var out=[];
(Array.isArray(lista)?lista:[]).forEach(function(t){
if(!t)return;
var d=parseInt(t.desde,10),h=parseInt(t.hasta,10);
if(isNaN(d)||isNaN(h)||d<1||d>h)return;
out.push({desde:d,hasta:h,email:String(t.email||'').trim().toLowerCase(),nota:String(t.nota||'').slice(0,200),creado:t.creado||null,cupo:parseInt(t.cupo,10)||h-d+1});
});
out.sort(function(a,b){return a.desde-b.desde;});
return out;
}
function idsTramoQueContiene(id,tramos){
var n=parseInt(id,10);if(isNaN(n))return null;
var l=tramos||IDS_TRAMOS_CACHE.tramos;
for(var i=0;i<l.length;i++){if(n>=l[i].desde&&n<=l[i].hasta)return l[i];}
return null;
}
function idsTramosDeEmail(email,tramos){
var e=String(email||'').trim().toLowerCase();
return (tramos||IDS_TRAMOS_CACHE.tramos).filter(function(t){return t.email===e;});
}
function idEnTramoAjeno(id,email,tramos){
var t=idsTramoQueContiene(id,tramos);
return !!t&&t.email!==String(email||'').trim().toLowerCase();
}
async function impCambiosLeerDrive(){
var f=await obtenerArchivoCambiosDrive();
if(!f)return{fileId:null,etag:null,cambios:[]};
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al leer cambios-arbol.json');
return{fileId:f.id,etag:r.headers.get('ETag')||r.headers.get('etag'),cambios:normalizarArchivoCambios(await r.json()).cambios};
}
/* ===== REPARAR LA FOTO CON GEMINI (dentro de «Editar foto» de la ficha) =====
   Para fotos que hay que rehacer de forma más creativa: vestir a la persona de su época, ampliar el
   encuadre cuando la cara está muy cerca (hombros y medio pecho), añadir un sombrero de época o
   corregir el fondo (crema). El panel construye un prompt para Gemini (basado en el prompt fijo de
   retratos de estudio de la app) y da un enlace a la foto actual en Drive para abrirla/descargarla y
   subirla a Gemini. La imagen nueva se vuelve a poner con «Subir foto» o «Pegar del portapapeles». */
var GEM_FONDOS=[
['crema','Crema pálido #FBF7F0 (el de siempre)','liso y uniforme, color crema pálido #FBF7F0'],
['gris','Gris claro de estudio','liso y uniforme, gris claro neutro #E6E6E6'],
['azul','Azul grisáceo suave','liso y uniforme, azul grisáceo suave #CBD5DC'],
['verde','Verde salvia suave','liso y uniforme, verde salvia suave #D5DDD0']
];
var GEM_RASGOS=[
['bigote','Bigote','Tiene BIGOTE: hay que mantenerlo.'],
['barba','Barba','Tiene BARBA: hay que mantenerla.'],
['afeitado','Afeitado','Va completamente AFEITADO: sin barba, sin bigote y sin patillas largas. No añadir ningún vello facial.'],
['gafas','Gafas','Lleva GAFAS.'],
['oscuro','Pelo oscuro','Pelo OSCURO.'],
['claro','Pelo claro','Pelo CLARO o rubio.'],
['canoso','Canoso','Pelo CANOSO o BLANCO.'],
['calvo','Calvo / entradas','CALVO o con grandes entradas.'],
['largo','Pelo largo','Pelo LARGO o recogido.'],
['mayor','Edad avanzada','Es de EDAD AVANZADA: arrugas visibles.']
];
var GEM_CHOQUE={bigote:['afeitado'],barba:['afeitado'],afeitado:['bigote','barba'],oscuro:['claro','canoso'],claro:['oscuro','canoso'],canoso:['oscuro','claro']};
var GEM_ESTADO={};
/* por persona: opciones elegidas (se conservan mientras no se recargue la app) */
function gemEstado(id){
if(!GEM_ESTADO[id])GEM_ESTADO[id]={modo:'foto',fuente:'auto',objetoOn:false,objeto:'',_objetoManual:false,encuadre:true,acercar:false,postura:false,bordes:false,fondoClaro:false,vestir:true,ropa:'',ropaActual:'',sombrero:false,sombreroTxt:'',fondo:'crema',rasgos:[],extra:''};
return GEM_ESTADO[id];
}
var GEM_FUENTES=[
['auto','Detectar automáticamente'],
['pintura','Pintura / retrato al óleo'],
['miniatura','Miniatura o manuscrito iluminado'],
['escultura','Escultura, efigie o sarcófago'],
['grabado','Grabado o dibujo'],
['foto','Fotografía antigua']
];
var GEM_FUENTE_TXT={
auto:'TIPO DE REFERENCIA: identifícalo tú (pintura, miniatura o manuscrito, escultura o efigie, grabado, fotografía antigua) y elimina de la imagen final todo rastro de ese medio: pinceladas, lienzo, craquelado, pergamino, trazo de grabado, piedra, mármol, madera o metal. Convierte lo representado en piel, cabello, tejidos, metal y joyas reales. Si la referencia es una escultura sin color, usa tonos de piel, cabello y ropa sobrios y verosímiles para la época.',
pintura:'TIPO DE REFERENCIA — PINTURA: elimina por completo pinceladas, textura de lienzo, craquelado y aspecto de óleo; convierte lo pintado en piel humana real, cabello real, tejidos reales, metal y joyas reales. No copies la apariencia pictórica, pero conserva postura, dirección de la mirada, expresión, vestimenta, peinado y proporciones.',
miniatura:'TIPO DE REFERENCIA — MINIATURA O MANUSCRITO ILUMINADO: la figura suele estar muy estilizada o simplificada; reconstruye la anatomía de forma natural y creíble sin inventar una identidad distinta, conservando colores, tocados, vestimenta, postura y atributos. Elimina el aspecto de pergamino, el dorado plano y el trazo de tinta.',
escultura:'TIPO DE REFERENCIA — ESCULTURA, EFIGIE O SARCÓFAGO: usa la escultura como referencia de rasgos, edad aparente, peinado, postura, vestimenta y atributos. Elimina por completo la apariencia de piedra, mármol, madera o metal y conviértela en piel humana con textura, poros y volumen natural. Mantén los rasgos reconocibles de la escultura (no los sustituyas por una cara moderna genérica); si está idealizada, conserva algo de esa dignidad pero con anatomía humana creíble. Como la escultura no tiene color, usa tonos de piel, cabello y ropa sobrios y verosímiles para la época, sin colores llamativos.',
grabado:'TIPO DE REFERENCIA — GRABADO O DIBUJO: elimina el trazo, el sombreado y el aspecto de papel; reconstruye volumen, piel y tejidos reales y deduce los colores de forma sobria y verosímil para la época.',
foto:'TIPO DE REFERENCIA — FOTOGRAFÍA ANTIGUA: restaura nitidez y detalle sin cambiar ningún rasgo; añade color natural y discreto; conserva la ropa y el peinado reales de la foto.'
};
function gemTextoObjeto(e){
var o=(e.objeto||'').trim();
if(!e.objetoOn)return '';
if(o)return 'OBJETO SIGNIFICATIVO: la referencia muestra '+o+'. Consérvalo(s) en la nueva imagen como objeto físico real (metal, madera, papel, vidrio, tela...), con su forma, su posición en la mano o junto a la persona y su proporción respecto al cuerpo. Suele representar la personalidad o la dignidad del retratado, así que debe verse reconocible. Si es largo (espada, cetro, lanza), basta con que se vea su parte principal (empuñadura y hoja, cabeza del cetro...). No inventes ningún otro objeto.';
return 'OBJETO SIGNIFICATIVO: si en la referencia la persona sostiene o lleva consigo algún objeto (espada, libro, copa, cetro, rosario, pluma, flor, instrumento...), consérvalo en la nueva imagen como objeto físico real, con su forma, su posición y su proporción respecto al cuerpo; suele representar la personalidad o la dignidad del retratado y debe verse reconocible. Si es largo, basta con que se vea su parte principal. Si no hay ningún objeto en la referencia, no inventes ninguno.';
}
function gemConstruirPromptHistorico(id,p,e,sexo,fondo){
var t='';
t+='Usa la imagen adjunta como referencia principal. Identifica visualmente la época, el tipo de representación y los rasgos distintivos de la persona antes de reconstruirla. No inventes una persona diferente. La transformación debe ser una reconstrucción fotográfica realista de esta misma persona.\n\n';
t+='OBJETIVO: convierte a la persona representada en la imagen de referencia en un retrato fotográfico fotorrealista que transmita «así habría sido esta persona si la hubieran fotografiado de forma realista en su propia época». No es una persona moderna disfrazada: su edad, fisonomía, cabello, vestimenta y elementos distintivos deben pertenecer claramente a su periodo histórico.\n\n';
t+=(GEM_FUENTE_TXT[e.fuente]||GEM_FUENTE_TXT.auto)+'\n\n';
t+='DATOS DE LA PERSONA (de su ficha genealógica; solo orientan, la imagen de referencia manda):\n';
t+='- Nombre: '+fn(p).trim()+'.\n';
if(sexo)t+='- Sexo: '+sexo+'.\n';
var anio=getYear(p),nacReal=(p.NACA!==undefined&&p.NACA!==null&&p.NACA!=='');
if(anio!==null)t+='- Nacimiento: '+(nacReal?'':'hacia ')+anio+(nacReal?'':' (año aproximado)')+'.\n';
if(p.DEFA!==undefined&&p.DEFA!==null&&p.DEFA!=='')t+='- Fallecimiento: '+p.DEFA+'.\n';
var casas=etiquetasArray(p).filter(function(x){return /^(casa|familia)\s/i.test(x);});
if(casas.length)t+='- Linaje: '+casas.join(', ')+' (solo orienta el rango; no añadas coronas, insignias ni joyas que no aparezcan en la referencia).\n';
if(p.LUGARNAC)t+='- Lugar de nacimiento: '+p.LUGARNAC+'.\n';
if(e.rasgos.length){
t+='\nRASGOS CONFIRMADOS A SIMPLE VISTA POR UNA PERSONA (obligatorios; prevalecen sobre cualquier suposición):\n';
t+=GEM_RASGOS.filter(function(r){return e.rasgos.indexOf(r[0])>=0;}).map(function(r){return'- '+r[2];}).join('\n')+'\n';
}
t+='\nCAMBIOS Y REGLAS A APLICAR:\n';
var n=0;
n++;t+=n+'. IDENTIDAD (prioridad absoluta): conserva forma de la cabeza, frente, cejas, forma y separación de los ojos, nariz, pómulos, labios, mandíbula, barbilla, orejas, línea del cabello, edad aparente y expresión característica. Si la fuente está estilizada, reconstruye la anatomía de forma natural sin inventar una identidad distinta. No embellezcas, rejuvenezcas ni envejezcas; mantén asimetrías, arrugas y particularidades. Piel con textura humana real (poros sutiles, variaciones de tono, signos de edad): nada de piel de porcelana, de retoque de belleza ni de cara de modelo o de IA.\n';
n++;t+=n+'. CABELLO Y VELLO FACIAL: peinado histórico de la referencia (longitud, forma, raya, volumen, color, línea capilar), con mechones individuales e irregularidades naturales; mantén barba, bigote o ausencia de vello facial tal como están. Nada de peinados ni cortes modernos.\n';
n++;t+=n+'. VESTIMENTA E INSIGNIAS: conserva exactamente la ropa de la referencia (corte, silueta, tejidos, colores, bordados, encajes, pieles, mantos, armadura, uniforme) y sus joyas, tocado, corona, velo, insignias y elementos religiosos o ceremoniales, como materiales reales fotografiados, con textura física y pequeñas irregularidades. No cambies la ropa por otra de época inventada y no añadas accesorios, rango ni joyas que no estén en la referencia.\n';
var ob=gemTextoObjeto(e);
n++;t+=n+'. '+(ob||'OBJETOS: no añadas ni conserves objetos en la mano; solo la persona y su indumentaria.')+'\n';
n++;t+=n+'. ÉPOCA: la época debe ser evidente (moda, peluquería y materiales de su periodo). La fotografía solo es moderna en su realismo, nunca en la apariencia de la persona.\n';
n++;t+=n+'. DIGNIDAD Y EXPRESIÓN: si es rey, noble, militar o figura religiosa, transmite autoridad con la postura, la expresión, la vestimenta y las insignias que ya aparezcan, sin convertirla en un personaje épico, heroico, cinematográfico o de fantasía. Mantén la expresión y la mirada de la referencia; si no puede reconstruirse, usa una expresión serena, natural, sobria y digna, sin sonrisa moderna ni dramatismo.\n';
n++;t+=n+'. ILUMINACIÓN: fotografía de retrato de archivo cuidadosamente realizada, con luz suave, natural y realista (lateral o frontal) que dé volumen a rostro, cabello, cuello y tejidos; sin iluminación espectacular, halos ni brillos artificiales.\n';
n++;t+=n+'. FONDO: '+fondo[2]+', un único color continuo, sin texturas, costuras, degradados, decoración ni objetos.'+(e.fondoClaro?' El fondo debe ser CLARO y luminoso, con el color exacto indicado y nunca más oscuro: sin viñeteado ni sombras en las esquinas o los bordes.':'')+' No recrees el escenario de la referencia: ni castillos, palacios, iglesias, columnas, paisajes, interiores, muebles, tronos ni arquitectura'+(ob?' (el objeto de la persona indicado arriba sí se conserva delante del fondo)':'')+'.\n';
if(e.extra.trim()){n++;t+=n+'. INDICACIÓN ADICIONAL: '+e.extra.trim()+'\n';}
t+='\nENCUADRE FINAL — cuadrado 1:1 exacto, persona centrada, con la cámara a distancia natural, perspectiva fotográfica normal, sin gran angular ni deformación. Al ser un retrato histórico y casi una alegoría, no hace falta un primer plano: puede verse algo más lejos (busto largo o medio cuerpo), con la cabeza ocupando alrededor del 20-30 % de la altura, para que quepan la cabeza entera con su corona o tocado, ambos hombros completos'+(e.objetoOn?', el objeto significativo':'')+' y algo de aire alrededor. No cortes la cabeza, los hombros'+(e.objetoOn?' ni el objeto':'')+'. El personaje debe destacar claramente del fondo.\n\n';
t+='ESTILO Y ACABADO: fotografía fotorrealista de alta calidad, aspecto documental e histórico, óptica de retrato, enfoque preciso en ojos y rostro, microtexturas naturales; a todo color, con tonos naturales y discretos. Nada de CGI, ilustración, pintura, render 3D ni fantasía. Sin texto, nombres, fechas, marcos, escudos añadidos ni elementos gráficos.\n\n';
t+='PRIORIDADES (si dos cosas chocan): 1.º la identidad; 2.º la fidelidad a la época y a la referencia (antes que hacer la imagen más atractiva o más moderna); 3.º el resto.\n\n';
t+='EVITAR: apariencia moderna, disfraz o cosplay, estética de película histórica o de videojuego, belleza de modelo o influencer, piel de porcelana o retocada, cara genérica o distinta de la referencia, aspecto de óleo, de piedra o de cera, iluminación dramática, gran angular, texto o marcos.\n\n';
t+='VERIFICACIÓN FINAL: antes de dar el resultado por definitivo, comprobar que la imagen es verificablemente cuadrada (1:1), que la cabeza entra entera con su corona o tocado, que se ven ambos hombros completos'+(e.objetoOn?', que el objeto significativo (si la referencia lo tiene) es reconocible y no está cortado':'')+', que la cara conserva la identidad de la referencia, que la ropa y las insignias son las de la referencia, que no queda ningún rastro del medio original (pincelada, piedra, trazo) y que el fondo es el indicado y continuo. Si algo falla, repetir el ajuste hasta cumplirlo.';
return t;
}
function gemConstruirPrompt(id){
var p=PI[id];if(!p)return'';
var e=gemEstado(id);
var sexo=p.SEXO==='Hombre'?'hombre':(p.SEXO==='Mujer'?'mujer':'');
var anio=getYear(p);
var aproximado=!(p.NACA!==undefined&&p.NACA!==null&&p.NACA!=='');
var epoca=anio!==null?('hacia '+anio+(aproximado?' (año aproximado)':'')):'';
var fondo=GEM_FONDOS.filter(function(f){return f[0]===e.fondo;})[0]||GEM_FONDOS[0];
if(e.modo==='historica')return gemConstruirPromptHistorico(id,p,e,sexo,fondo);
var t='';
t+='Edita y rehaz esta fotografía de retrato de una persona, manteniendo la identidad exacta de la persona representada y aplicando SOLO los cambios que se indican en «CAMBIOS A APLICAR». La imagen adjunta es un retrato ya restaurado de su ficha genealógica; úsala como referencia de la cara.\n\n';
t+='REGLA FUNDAMENTAL: la identidad y los rasgos de la persona tienen prioridad absoluta. No embellecer, rejuvenecer, envejecer ni modificar rostro, expresión'+(e.postura?' ni complexión (la postura solo se corrige como se indica en «CAMBIOS A APLICAR»)':', complexión ni postura')+'. La reconstrucción debe ser históricamente fiel a la persona y a su época; solo cambia lo que se pide abajo.\n\n';
t+='PRIORIDADES (si dos instrucciones chocan): 1.º la identidad de la persona; 2.º que entren la cabeza entera y AMBOS HOMBROS COMPLETOS con el pecho; 3.º todo lo demás. Nunca se sacrifica la visibilidad de los hombros para hacer la cara más grande.\n\n';
t+='REGLA ANTI-INVENCIÓN: si un rasgo no se aprecia con claridad en la referencia, no lo inventes. No añadas barba, bigote, gafas ni arrugas que no se vean, y no sustituyas a la persona por un rostro genérico. Ante la duda conserva la forma de la cara, la línea del pelo, su color y la edad aparente de la referencia.\n\n';
t+='DATOS DE LA PERSONA (de su ficha genealógica; solo orientan, la imagen de referencia manda):\n';
t+='- Nombre: '+fn(p).trim()+'.\n';
if(sexo)t+='- Sexo: '+sexo+'.\n';
if(epoca)t+='- Nacimiento: '+epoca+'.\n';
if(p.LUGARNAC)t+='- Lugar de nacimiento: '+p.LUGARNAC+' (orienta el tipo de ropa y tocado regional y de condición social).\n';
if(e.rasgos.length){
t+='\nRASGOS CONFIRMADOS A SIMPLE VISTA POR UNA PERSONA (obligatorios; prevalecen sobre cualquier suposición):\n';
t+=GEM_RASGOS.filter(function(r){return e.rasgos.indexOf(r[0])>=0;}).map(function(r){return'- '+r[2];}).join('\n')+'\n';
}
t+='\nCAMBIOS A APLICAR:\n';
var n=0;
if(e.encuadre){n++;t+=n+'. ENCUADRE: la referencia es un primer plano demasiado cerrado. Genera el cuello, AMBOS HOMBROS COMPLETOS y el pecho hasta la mitad del tórax (plano de medio busto, tipo carné ampliado), de forma anatómicamente natural y coherente con lo que ya aparece. No recortar por los hombros: ambos deben verse enteros dentro del cuadro. Para que todo quepa, la cara se hace más pequeña dentro del cuadro; el rostro sigue siendo el elemento principal, centrado y con la misma expresión y proporciones.\n';}
if(e.acercar){n++;t+=n+'. ACERCAR EL ENCUADRE: la persona aparece demasiado lejos o pequeña dentro de la imagen, con mucho fondo sobrante. Acerca el encuadre y recorta el espacio sobrante hasta lograr el «ENCUADRE FINAL», sin pasarte: la cabeza no debe superar el 35 % de la altura ni quedar los hombros cortados. Conserva la nitidez y el detalle del rostro (recupera la definición que se pierda al ampliar sin cambiar ningún rasgo) y no cortes la cabeza, el pelo ni los hombros.\n';}
if(e.postura){n++;t+=n+'. POSTURA: corrige la postura para que sea natural y relajada: cabeza erguida y recta sobre el cuello, mirada al frente (o un ligero tres cuartos si ya lo tiene), hombros nivelados y relajados, y torso orientado de forma coherente con la cabeza. Cuello de longitud y grosor normales. Evita giros forzados, cabezas inclinadas de forma extraña, cuellos alargados y hombros asimétricos o desproporcionados. Mantén la identidad, la expresión y los rasgos.\n';}
if(e.vestir){n++;t+=n+'. VESTIMENTA: viste a la persona con ropa de su época'+(epoca?' ('+epoca.replace(' (año aproximado)','')+')':'')+', sencilla, discreta y realista, adecuada a su condición social'+(e.ropa.trim()?'. Indicación concreta: '+e.ropa.trim():'')+'. Nunca una prenda moderna genérica. La persona siempre debe aparecer vestida.\n';}
else{n++;var ra=(e.ropaActual||'').trim();t+=n+'. VESTIMENTA — CONSERVARLA: NO cambies la ropa ni la pases a ropa de época. Conserva EXACTAMENTE la ropa que la persona ya lleva en la referencia'+(ra?' ('+ra+')':'')+': misma prenda, color, tejido, cuello y complementos. No añadas ni quites chaqueta, corbata, pajarita ni adornos, y no la modernices ni la hagas más formal. Solo se extiende, de forma anatómicamente natural y realista, hacia los lados y hacia abajo hasta que ambos hombros completos y el pecho queden cubiertos por esa misma ropa. Si la referencia no deja ver ninguna prenda, completa con una prenda sencilla, lisa y neutra de cuello normal, sin traje, sin chaqueta y sin corbata. La persona siempre debe aparecer vestida.\n';}
if(e.sombrero){n++;t+=n+'. TOCADO: añade un sombrero o tocado propio de su época'+(epoca?' ('+epoca.replace(' (año aproximado)','')+')':'')+(e.sombreroTxt.trim()?': '+e.sombreroTxt.trim():', acorde a su sexo y condición social')+'. Debe entrar ENTERO en la imagen, sin tapar la frente más de lo que correspondería a ese tocado ni deformar el pelo.\n';}
var obF=gemTextoObjeto(e);if(obF){n++;t+=n+'. '+obF+'\n';}
n++;t+=n+'. FONDO: '+fondo[2]+', un único color continuo, sin texturas, costuras, degradados, decoración ni objetos.'+(e.objetoOn?' (Esto se refiere solo al fondo: el objeto de la persona indicado arriba sí se conserva delante del fondo.)':'')+(e.fondoClaro?' El fondo debe ser CLARO y luminoso, con el color exacto indicado y nunca más oscuro: sin viñeteado, sin sombras ni oscurecimiento en las esquinas o los bordes, y con el mismo tono en el centro que en las esquinas. Si el fondo de la referencia es oscuro, sustitúyelo por completo.':'')+'\n';
if(e.bordes){n++;t+=n+'. CORREGIR BORDES Y RAYAS: la imagen tiene una raya, línea o halo en el contorno de la persona o en los bordes de la imagen, producto de un mal recorte. Elimínala: rehaz el contorno de la persona (pelo, orejas, hombros y ropa) con un borde natural y limpio, sin halo claro ni oscuro, sin líneas ni restos del fondo anterior, y haz que el fondo llegue continuo hasta los cuatro bordes de la imagen, sin marcos ni franjas.\n';}
if(e.extra.trim()){n++;t+=n+'. INDICACIÓN ADICIONAL: '+e.extra.trim()+'\n';}
t+='\nENCUADRE FINAL — cuadrado 1:1 exacto, plano de medio busto amplio (tipo carné ampliado): desde un pequeño margen sobre la cabeza hasta la mitad del pecho, con el cuello y AMBOS HOMBROS COMPLETOS de lado a lado, dejando algo de aire a cada lado de los hombros para que la ropa quede entera, sin cortes laterales. La cabeza (de la coronilla a la barbilla) ocupa solo el 30-35 % de la altura de la imagen. Si hay conflicto entre el tamaño de la cara y la visibilidad de los hombros, GANAN LOS HOMBROS: se reduce la cara. No recortar por los hombros ni por el cuello bajo ningún concepto. '+(e.acercar?'El 1:1 se consigue acercando el encuadre y recortando el espacio sobrante del fondo, sin cortar la cabeza, el pelo ni los hombros.':'El 1:1 se consigue generando el cuerpo que falta y reduciendo la cara dentro del cuadro, nunca recortando hombros ni añadiendo bandas vacías alrededor.')+'\n\n';
t+='COLOR Y ACABADO: imagen a todo color, con tonos naturales, realistas y discretos (nunca blanco y negro ni sepia). Acabado de fotografía de estudio real: iluminación uniforme y suave, nitidez natural, sin aspecto pictórico, de grabado ni de escultura.\n\n';
t+='LÍNEA ROJA: la cabeza debe entrar entera, incluido el pelo y el sombrero en su caso. Respeta barba y bigote.\n\n';
t+='VERIFICACIÓN FINAL: antes de dar el resultado por definitivo, comprobar que la imagen es verificablemente cuadrada (1:1), que se ven ambos hombros completos (sin recorte por los hombros ni cortes laterales, con aire a cada lado) y el pecho, que la cabeza no ocupa más del 35 % de la altura, que la cabeza entra entera, que la cara conserva la identidad de la referencia, que el fondo es el indicado y sin discontinuidades, y que '+(e.vestir?'la persona está vestida':'la ropa es exactamente la de la referencia (sin prendas añadidas ni cambiadas) y está completa')+(e.bordes?', que no queda ninguna raya, línea ni halo en el contorno de la persona ni en los bordes de la imagen':'')+(e.fondoClaro?', que el fondo es claro y del mismo tono en todo el cuadro':'')+(e.postura?', que la postura es natural':'')+'. Si algo falla, repetir el ajuste hasta cumplirlo.';
return t;
}
function gemPanelHtml(id,p){
var e=gemEstado(id);
var sid=safeId(id);
var h='<details id="gem-panel" style="margin-top:14px;border:1px solid var(--border);border-radius:4px;padding:10px 12px;background:var(--card)"'+(GEM_ESTADO[id]&&GEM_ESTADO[id]._abierto?' open':'')+' ontoggle="gemEstado(\''+sid+'\')._abierto=this.open">';
h+='<summary style="cursor:pointer;font-weight:700;font-size:13px"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Reparar esta foto con Gemini (prompt + enlace a Drive)</summary>';
h+='<div style="margin-top:10px;font-size:12px">';
h+='<div style="display:flex;flex-direction:column;gap:6px">';
h+='<label style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>Imagen de partida:</b> <select id="gem-modo" class="ef-input" style="width:auto;max-width:100%" onchange="gemActualizar(\''+sid+'\',\'modo\')"><option value="foto"'+(e.modo==='foto'?' selected':'')+'>Foto de la persona (restaurar, ampliar encuadre...)</option><option value="historica"'+(e.modo==='historica'?' selected':'')+'>Retrato histórico: pintura, miniatura, efigie... (reconstrucción fotográfica)</option></select></label>';
h+='<div id="gem-grp-foto" style="display:'+(e.modo==='foto'?'flex':'none')+';flex-direction:column;gap:6px">';
h+='<label><input type="checkbox" id="gem-encuadre"'+(e.encuadre?' checked':'')+' onchange="gemActualizar(\''+sid+'\',\'encuadre\')"> <b>Ampliar el encuadre</b> (la cara está muy cerca: añadir cuello, hombros y medio pecho)</label>';
h+='<label><input type="checkbox" id="gem-acercar"'+(e.acercar?' checked':'')+' onchange="gemActualizar(\''+sid+'\',\'acercar\')"> <b>Acercar el encuadre</b> (la persona sale lejos o pequeña: acercar y recortar el fondo sobrante)</label>';
h+='<label><input type="checkbox" id="gem-postura"'+(e.postura?' checked':'')+' onchange="gemActualizar(\''+sid+'\')"> <b>Postura natural</b> (cabeza recta, hombros relajados y nivelados, sin giros ni cuello raro)</label>';
h+='<label><input type="checkbox" id="gem-vestir"'+(e.vestir?' checked':'')+' onchange="gemActualizar(\''+sid+'\')"> <b>Vestir de época</b> (si la desmarcas, se conserva la ropa de la foto tal cual)</label>';
h+='<input class="ef-input" id="gem-ropa" style="display:'+(e.vestir?'':'none')+'" placeholder="Ropa concreta (opcional): levita oscura con cuello alto, traje de aldeana gallega, uniforme militar..." value="'+escAttr(e.ropa)+'" oninput="gemActualizar(\''+sid+'\')">';
h+='<input class="ef-input" id="gem-ropaactual" style="display:'+(e.vestir?'none':'')+'" placeholder="Ropa que lleva en la foto, para que la conserve (opcional): traje azul marino, camisa gris claro y corbata negra..." value="'+escAttr(e.ropaActual||'')+'" oninput="gemActualizar(\''+sid+'\')">';
h+='<label><input type="checkbox" id="gem-sombrero"'+(e.sombrero?' checked':'')+' onchange="gemActualizar(\''+sid+'\')"> <b>Poner sombrero o tocado de la época</b></label>';
h+='<input class="ef-input" id="gem-sombrero-txt" placeholder="Cuál (opcional): chistera, bombín, boina, mantilla, toca..." value="'+escAttr(e.sombreroTxt)+'" oninput="gemActualizar(\''+sid+'\')">';
h+='</div>';
h+='<div id="gem-grp-hist" style="display:'+(e.modo==='historica'?'flex':'none')+';flex-direction:column;gap:6px"><label style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>Tipo de referencia:</b> <select id="gem-fuente" class="ef-input" style="width:auto;max-width:100%" onchange="gemActualizar(\''+sid+'\')">'+GEM_FUENTES.map(function(f){return'<option value="'+f[0]+'"'+(e.fuente===f[0]?' selected':'')+'>'+esc(f[1])+'</option>';}).join('')+'</select></label><span style="font-size:10px;color:var(--muted)">Conserva la ropa, el peinado, las insignias y el objeto de la imagen original (no viste de época: lo que sale en la referencia manda). Encuadre 1:1, algo más suelto para que quepan los hombros y el objeto. Adjunta a Gemini la pintura, miniatura o efigie como referencia.</span></div>';
h+='<label style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>Fondo:</b> <select id="gem-fondo" class="ef-input" style="width:auto" onchange="gemActualizar(\''+sid+'\')">'+GEM_FONDOS.map(function(f){return'<option value="'+f[0]+'"'+(e.fondo===f[0]?' selected':'')+'>'+esc(f[1])+'</option>';}).join('')+'</select></label>';
h+='<label><input type="checkbox" id="gem-fondoclaro"'+(e.fondoClaro?' checked':'')+' onchange="gemActualizar(\''+sid+'\')"> <b>Fondo claro y del color exacto</b> (para cuando sale oscuro o con sombras en las esquinas)</label>';
h+='<label style="display:flex;flex-direction:column;gap:4px"><span><input type="checkbox" id="gem-objeto-on"'+(e.objetoOn?' checked':'')+' onchange="gemActualizar(\''+sid+'\',\'objeto\')"> <b>Conservar el objeto que aparece en la imagen</b> (espada, libro, copa, cetro...: suele reflejar su personalidad)</span><input class="ef-input" id="gem-objeto" placeholder="Cuál (opcional): una espada, un libro abierto, una copa de plata..." value="'+escAttr(e.objeto)+'" oninput="gemActualizar(\''+sid+'\',\'objeto\')"></label>';
h+='<label id="gem-lbl-bordes" style="display:'+(e.modo==='foto'?'':'none')+'"><input type="checkbox" id="gem-bordes"'+(e.bordes?' checked':'')+' onchange="gemActualizar(\''+sid+'\')"> <b>Quitar la raya o el halo del recorte</b> (línea en el filo de la persona o en el borde de la imagen)</label>';
h+='</div>';
h+='<div style="margin:10px 0 4px;font-weight:700">Rasgos que ves en la foto (se exigen en el prompt)</div><div style="display:flex;flex-wrap:wrap;gap:6px">';
GEM_RASGOS.forEach(function(r){
h+='<button type="button" class="gem-rasgo" data-r="'+r[0]+'" aria-pressed="'+(e.rasgos.indexOf(r[0])>=0)+'" onclick="gemRasgo(\''+sid+'\',\''+r[0]+'\')" style="font-size:11px;padding:3px 9px;border:1px solid var(--border);border-radius:4px;cursor:pointer;background:'+(e.rasgos.indexOf(r[0])>=0?'var(--accent)':'transparent')+';color:'+(e.rasgos.indexOf(r[0])>=0?'#fff':'inherit')+'">'+esc(r[1])+'</button>';
});
h+='</div>';
h+='<textarea class="ef-input" id="gem-extra" rows="2" placeholder="Algo más, más creativo (opcional): p. ej. «que parezca un retrato de estudio de 1920», «con corbata de lazo»..." style="margin-top:10px;width:100%;box-sizing:border-box" oninput="gemActualizar(\''+sid+'\')">'+esc(e.extra)+'</textarea>';
h+='<div style="margin:10px 0 4px;font-weight:700">Prompt para Gemini</div>';
h+='<textarea id="gem-prompt" readonly rows="7" style="width:100%;box-sizing:border-box;font-size:11px;border:1px solid var(--border);border-radius:4px;padding:8px;background:var(--bg,transparent);color:inherit">'+gemConstruirPrompt(id).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</textarea>';
h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">';
h+='<button type="button" class="ef-btn" onclick="gemCopiarPrompt()"><i class="fa-solid fa-copy"></i> Copiar prompt</button>';
h+='<button type="button" class="ef-btn ghost" id="gem-btn-drive" onclick="gemAbrirFotoDrive(\''+sid+'\')"><i class="fa-brands fa-google-drive"></i> Abrir foto en Drive</button>';
h+='</div>';
h+='<p style="font-size:10px;color:var(--muted);margin:8px 0 0">Pasos: 1) pulsa «Abrir foto en Drive» y descárgala (en modo histórico, usa mejor la pintura, miniatura o efigie original), 2) súbela a Gemini y pega el prompt, 3) cuando te guste el resultado, vuelve aquí y usa «Subir foto» o «Pegar del portapapeles» y Guardar.</p>';
h+='</div></details>';
return h;
}
function gemActualizar(id,cual){
var e=gemEstado(id);
var g=function(x){return document.getElementById(x);};
if(g('gem-encuadre'))e.encuadre=g('gem-encuadre').checked;
if(g('gem-acercar'))e.acercar=g('gem-acercar').checked;
/* «Ampliar» y «Acercar» se excluyen: la última que se marca desactiva la otra */
if(e.encuadre&&e.acercar){
if(cual==='acercar'){e.encuadre=false;if(g('gem-encuadre'))g('gem-encuadre').checked=false;}
else{e.acercar=false;if(g('gem-acercar'))g('gem-acercar').checked=false;}
}
if(g('gem-postura'))e.postura=g('gem-postura').checked;
if(g('gem-fondoclaro'))e.fondoClaro=g('gem-fondoclaro').checked;
if(g('gem-bordes'))e.bordes=g('gem-bordes').checked;
if(g('gem-vestir'))e.vestir=g('gem-vestir').checked;
if(g('gem-ropa'))e.ropa=g('gem-ropa').value;
if(g('gem-ropaactual'))e.ropaActual=g('gem-ropaactual').value;
if(g('gem-ropa'))g('gem-ropa').style.display=e.vestir?'':'none';
if(g('gem-ropaactual'))g('gem-ropaactual').style.display=e.vestir?'none':'';
if(g('gem-sombrero'))e.sombrero=g('gem-sombrero').checked;
if(g('gem-sombrero-txt'))e.sombreroTxt=g('gem-sombrero-txt').value;
if(g('gem-fondo'))e.fondo=g('gem-fondo').value;
if(g('gem-extra'))e.extra=g('gem-extra').value;
if(g('gem-fuente'))e.fuente=g('gem-fuente').value;
if(g('gem-modo')&&g('gem-modo').value!==e.modo){
e.modo=g('gem-modo').value;
/* al cambiar de modo, el objeto se activa solo en el histórico, salvo que ya lo hayas tocado a mano */
if(!e._objetoManual){e.objetoOn=(e.modo==='historica');if(g('gem-objeto-on'))g('gem-objeto-on').checked=e.objetoOn;}
if(g('gem-grp-foto'))g('gem-grp-foto').style.display=(e.modo==='foto')?'flex':'none';
if(g('gem-grp-hist'))g('gem-grp-hist').style.display=(e.modo==='historica')?'flex':'none';
if(g('gem-lbl-bordes'))g('gem-lbl-bordes').style.display=(e.modo==='foto')?'':'none';
}
if(cual==='objeto')e._objetoManual=true;
if(g('gem-objeto-on'))e.objetoOn=g('gem-objeto-on').checked;
if(g('gem-objeto'))e.objeto=g('gem-objeto').value;
var ta=g('gem-prompt');
if(ta)ta.value=gemConstruirPrompt(id);
}
function gemRasgo(id,clave){
var e=gemEstado(id);
var i=e.rasgos.indexOf(clave);
if(i>=0)e.rasgos.splice(i,1);
else{
e.rasgos.push(clave);
(GEM_CHOQUE[clave]||[]).forEach(function(c){var j=e.rasgos.indexOf(c);if(j>=0)e.rasgos.splice(j,1);});
}
document.querySelectorAll('.gem-rasgo').forEach(function(b){
var on=e.rasgos.indexOf(b.getAttribute('data-r'))>=0;
b.setAttribute('aria-pressed',on);b.style.background=on?'var(--accent)':'transparent';b.style.color=on?'#fff':'inherit';
});
gemActualizar(id);
}
function gemCopiarTexto(texto,msgOk){
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(texto).then(function(){toast(msgOk);}).catch(function(){toast('No se pudo copiar automáticamente: selecciona el texto y copia con Ctrl+C.',true);});
}else{toast('Este navegador no permite copiar con el botón: selecciona el texto y copia con Ctrl+C.',true);}
}
function gemCopiarPrompt(){
var ta=document.getElementById('gem-prompt');
if(!ta)return;
if(!ta.value)gemActualizar(cid);
gemCopiarTexto(ta.value,'Prompt copiado. Pégalo en Gemini junto con la foto.');
}
async function gemObtenerEnlaceDrive(id){
if(!driveRootFolderId||!tokenDriveValido())throw new Error('Conecta primero con Google Drive');
var folderId=await obtenerCarpetaFotoId(false);
if(!folderId)throw new Error('Todavía no existe la carpeta de fotos en Drive');
var f=await buscarArchivoFotoDrivePorId(String(id)+'.jpg',folderId);
if(!f)throw new Error('La foto de esta persona aún no está en Drive (se sube al guardar la ficha con la foto)');
return'https://drive.google.com/file/d/'+f.id+'/view';
}
async function gemAbrirFotoDrive(id){
var btn=document.getElementById('gem-btn-drive');
var w=null;
/* la pestaña se abre ya, dentro del clic, para que el navegador no la bloquee mientras se busca el archivo */
try{w=window.open('about:blank','_blank');}catch(e){w=null;}
try{
var url=await gemObtenerEnlaceDrive(id);
if(w)w.location.href=url;else window.open(url,'_blank');
}catch(err){
if(w)try{w.close();}catch(e){}
toast(err.message,true);
}
}
/* ===== CATÁLOGO DE ETIQUETAS: GRUPOS DE REINOS, REINOS Y CATEGORÍAS DE PERSONAJES =====
   Antes las listas eran fijas (ETQ_REINOS_BASE y ETQ_CATS_PERSONAJE, más lo que ya hubiera en el árbol).
   Ahora el catálogo vive en Drive, en Datos/etiquetas-config.json, y se edita desde Herramientas → Gestor de etiquetas.
   · Quién lo lee: todos los perfiles con Drive conectado (y queda una copia en el dispositivo, para que funcione también sin conexión).
   · Quién lo escribe: Archivero y Cronista. Cada acción vuelve a leer el archivo antes de escribir, para no pisar lo que haya hecho el otro.
   · Mientras el archivo no exista (o no se haya podido leer) se usan las listas de siempre, así que nada cambia hasta la primera edición.
   · Formato: {formato, version, fecha, grupos:[{nombre, reinos:[…]}], categorias:[{nombre, alias:[…]}]}.
     Los alias son variantes ya normalizadas («santa», «beato») que cuentan como la misma categoría y no se ofrecen aparte.
   · Reinos usados en fichas que no estén en ningún grupo salen como «Sin grupo»; categorías usadas en fichas y no registradas también salen en la lista.
   · Renombrar o fusionar un reino o categoría que ya está en fichas cambia esas fichas: lo pueden hacer el Archivero y el Cronista. Las categorías se muestran siempre por orden alfabético. */
var ETQ_CFG_ARCHIVO='etiquetas-config.json',ETQ_CFG_CACHE_KEY='lb_etq_cfg_cache';
var ETQ_CFG={grupos:null,categorias:null,leidoOk:false,fileId:null,folderId:null,ultimaCarga:0,cargando:false};
async function etqCfgCargarDrive(forzar){
if(ETQ_CFG.cargando)return;
if(!forzar&&Date.now()-ETQ_CFG.ultimaCarga<300000)return;
if(!driveRootFolderId||!tokenDriveValido())return;
ETQ_CFG.cargando=true;
try{await etqCfgLeerRemoto();etqGestorRefrescar(false);}
catch(e){console.warn('No se pudo leer '+ETQ_CFG_ARCHIVO+':',e&&e.message);}
finally{ETQ_CFG.cargando=false;}
}
async function crearArchivoDriveVacio(nombre,mimeType,folderId){
var r=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:nombre,parents:[folderId],mimeType:mimeType})});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondio '+r.status);
var d=await r.json();
return d.id;
}
async function buscarArchivoFotoDrivePorId(nombre,folderId){
var q="'"+folderId+"' in parents and name='"+String(nombre).replace(/'/g,"\\'")+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
return(d.files&&d.files.length)?d.files[0]:null;
}
/* Sube un archivo binario a Drive SIN dejar nunca un archivo vacío: si el archivo es nuevo, se crea y se
   rellena en una única petición (multipart); si ya existe, se sustituye su contenido. Después comprueba que
   Drive ha guardado el mismo número de bytes; si no coincide, lo manda a la papelera (si era nuevo) y falla,
   para que quien llama pueda reintentar. Devuelve {id,size}. */
async function subirArchivoDriveVerificado(nombre,blob,mime,folderId,fileId){
if(!blob||!blob.size)throw new Error('El archivo a subir está vacío');
var nuevo=!fileId,r;
if(fileId){
r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+fileId+'?uploadType=media&fields=id,size',{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':mime},body:blob});
}else{
var b='libroancestros_'+Date.now()+'_'+Math.random().toString(36).slice(2);
var cab=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:nombre,parents:[folderId],mimeType:mime})+'\r\n--'+b+'\r\nContent-Type: '+mime+'\r\n\r\n']);
var pie=new Blob(['\r\n--'+b+'--']);
r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,size',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'multipart/related; boundary="'+b+'"'},body:new Blob([cab,blob,pie])});
}
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();
if(String(d.size)!==String(blob.size)){
if(nuevo&&d.id){try{await fetch('https://www.googleapis.com/drive/v3/files/'+d.id,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});}catch(eT){}}
throw new Error('Drive guardó '+(d.size||0)+' bytes en lugar de '+blob.size);
}
return d;
}
/* Devuelve true SOLO si la foto quedó verificada en Drive; false en cualquier otro caso (y avisa siempre).
   Quien la llama NO debe borrar de Drive ninguna otra foto hasta que esto devuelva true. */
/* Fotos bajo demanda (paso 1a): antes de intentar subirla, la foto se guarda en el almacén de este
   dispositivo marcada «pendiente de subir». Si la subida falla o no hay sesión, la bandeja de salida
   la reintenta sola (fotosTic). Devuelve lo mismo que antes: true SOLO si quedó verificada en Drive. */
var fotosUltimaEnAlmacen=false;
async function subirFotoPersonaADrive(id,dataUrl){
id=String(id);fotosUltimaEnAlmacen=false;
try{await fotosGuardarLocal(id,dataURLABlob(dataUrl),{origen:'nueva',pendiente:true,noSustituir:false,archivarPrevia:false,huerfana:false,lenDU:String(dataUrl||'').length,fotoFecha:new Date().toISOString()});fotosUltimaEnAlmacen=true;}catch(eAlm){console.warn('Almacén de fotos: no se pudo guardar la foto '+id,eAlm);}
fotosSubiendo[id]=true;
var ok=false;
try{ok=await subirFotoPersonaADriveBase(id,dataUrl);}
finally{delete fotosSubiendo[id];}
if(ok&&fotosUltimaEnAlmacen){try{var mS=FOTOS_META&&FOTOS_META[id];if(mS){var mN=Object.assign({},mS,{pendiente:false,driveMod:'',fotoFecha:new Date().toISOString(),obsoleta:false,error:'',fecha:Date.now()});await fotosGuardarMeta([mN]);FOTOS_META[id]=mN;}}catch(eM){}}
return ok;
}
function fotosTextoSeConserva(){return fotosUltimaEnAlmacen?'Queda guardada en este dispositivo como «pendiente de subir» y se subirá sola cuando haya conexión con Google Drive.':'Se conserva en este dispositivo: vuelve a guardarla cuando la abeja esté en verde.';}
async function subirFotoPersonaADriveBase(id,dataUrl){
try{await quitarFotoPendBorrar(id);}catch(eQ){}
if(!driveRootFolderId||!tokenDriveValido()){
toast('La foto de la ficha '+id+' NO se ha subido a Drive porque no hay sesión de Google. '+fotosTextoSeConserva(),true);
return false;
}
try{
var blob=dataURLABlob(dataUrl); /* falla si la foto está vacía: no se sube nada */
var folderId=await obtenerCarpetaFotoId(false);
if(!folderId)throw new Error('no se encontró la carpeta FOTO en Drive');
var nombre=String(id)+'.jpg',ultimo=null;
for(var intento=0;intento<3;intento++){
try{
var existente=await buscarArchivoFotoDrivePorId(nombre,folderId);
await subirArchivoDriveVerificado(nombre,blob,'image/jpeg',folderId,existente?existente.id:null);
return true;
}catch(eInt){
ultimo=eInt;
if(eInt&&eInt.message==='sesion_caducada')break;
await esperarMs(900*(intento+1));
}
}
throw ultimo||new Error('No se pudo subir');
}catch(err){
console.warn('No se pudo sincronizar la foto de la persona '+id+' con Drive (se conserva localmente):',err.message);
toast('La foto de la ficha '+id+' no se subió a Drive ('+(err.message==='sesion_caducada'?'la sesión de Google ha caducado':err.message)+'). '+fotosTextoSeConserva(),true);
return false;
}
}
/* ===== Cola de fotos pendientes de borrar en Drive =====
   Si al quitar/mover/eliminar una foto no hay sesión de Drive (o falla), el ID se apunta en este
   dispositivo y el borrado se reintenta al conectar. Mientras un ID esté en la cola, la importación
   masiva desde Drive IGNORA su archivo, para que la foto no «resucite» en otra ficha que reutilice ese ID. */
var CFG_FOTOS_PEND_BORRAR='fotosPendientesBorrarDrive';
var fotosPendBorrar=null;
/* PASO 7k: las tres funciones de la cola de borrados pendientes pasan aquí desde index.html (tal cual). Las usa subirFotoPersonaADriveBase
   (al subir una foto se quita su borrado pendiente, para que el Libro no la archive después) y ahora también la Investigación de Control. */
async function cargarFotosPendBorrar(){if(fotosPendBorrar)return fotosPendBorrar;var v=await leerValorCFG(CFG_FOTOS_PEND_BORRAR);fotosPendBorrar=Array.isArray(v)?v.map(String):[];return fotosPendBorrar;}
async function anotarFotoPendBorrar(id){var l=await cargarFotosPendBorrar();id=String(id);if(l.indexOf(id)<0){l.push(id);await guardarValorCFG(CFG_FOTOS_PEND_BORRAR,l);}}
async function quitarFotoPendBorrar(id){var l=await cargarFotosPendBorrar();id=String(id);var i=l.indexOf(id);if(i>=0){l.splice(i,1);await guardarValorCFG(CFG_FOTOS_PEND_BORRAR,l);}}
/* ===== FOTO-BORRADAS: ninguna foto se manda ya a la papelera de Drive =====
   Mandar a la papelera exige ser DUEÑO del archivo y la papelera se vacía sola a los 30 días; por eso alguna
   foto se había esfumado sin dejar rastro. Ahora el ORIGINAL (el mismo archivo, no una copia) se MUEVE a la
   carpeta FOTO-BORRADAS, que está dentro de la carpeta raíz y hereda sus permisos (mover solo exige ser editor).
   El archivo se renombra «AAAA-MM-DD_ID.jpg» (fecha del borrado + ID de la ficha) y lleva en sus propiedades
   el ID de la persona y quién lo borró. REGLA DE ORO: si no se puede archivar, NO se borra nada. */
var FOTO_BORRADAS_NOMBRE='FOTO-BORRADAS';
async function eliminarFotoPersonaDeDrive(id){
try{await fotosBorrarLocal(id);}catch(eFL){} /* fotos bajo demanda: fuera también del almacén de este dispositivo */
try{await anotarFotoPendBorrar(id);}catch(eAn){}
if(!driveRootFolderId||!tokenDriveValido())return;
try{
var folderId=await obtenerCarpetaFotoId(false);
if(!folderId)return;
var nombre=String(id)+'.jpg';
var existente=await buscarArchivoFotoDrivePorId(nombre,folderId);
if(!existente){await quitarFotoPendBorrar(id);return;}
/* El original NO se borra: se archiva en FOTO-BORRADAS. Si eso falla, la foto se queda donde está. */
await archivarFotoEnBorradas(existente.id,id,folderId,existente.name);
await quitarFotoPendBorrar(id);
}catch(err){
console.warn('No se pudo archivar la foto de la persona '+id+' en FOTO-BORRADAS (se conserva en FOTO):',err.message);
if(err&&err.message!=='sesion_caducada')toast('La foto de la ficha '+id+' NO se ha borrado de Drive porque no se pudo archivar en '+FOTO_BORRADAS_NOMBRE+' ('+err.message+'). Se conserva en FOTO y se reintentará al conectar.',true);
}
}
/* ===== FOTOS BAJO DEMANDA · PASO 1a: almacén propio de fotos (sin cambios visibles) =====
   Base de la fase 1 del plan «aligerar index.html». Las fotos dejan de depender de p.FOTO (texto
   base64 dentro de cada ficha, siempre en memoria) y pasan a guardarse como archivos (blob) en una
   base de datos APARTE del navegador, «GenealogiaFotos», que se lee foto a foto cuando hace falta.
   Es una base aparte a propósito: no se toca la versión de la base «Genealogia» (las fichas), así
   que no hay riesgo para los datos ni conflicto con index_linajes.html u otra pestaña abierta.
   En este paso las pantallas SIGUEN usando p.FOTO (que no se vacía: queda de respaldo). Lo nuevo:
   - copia automática de cada p.FOTO al almacén (por lotes, solo lo que ha cambiado);
   - lista ligera de la carpeta FOTO de Drive (ID, fecha, tamaño), guardada y refrescada cada 30 min;
   - fotoDe(id) / urlFoto(id): dan la foto de una persona (almacén → Drive → p.FOTO de respaldo);
   - bandeja de salida: toda foto que se pone en una ficha queda «pendiente de subir» hasta que
     Drive la confirma, y se reintenta sola (al conectar, al volver a la app, al recuperar la red
     y cada 5 minutos). La cola de borrados de siempre (fotosPendBorrar) no cambia.
   Seguridad: las fotos copiadas de p.FOTO que NO están en Drive no se suben solas (podrían ser
   fotos que otra persona quitó a propósito): solo se cuentan en el Diagnóstico de memoria, con un
   botón para subirlas a mano sin sustituir ninguna que ya exista en Drive. */
var FOTOS_DB_NOMBRE='GenealogiaFotos',FOTOS_ST_BLOB='blobs',FOTOS_ST_META='meta',FOTOS_ST_LISTA='lista';
var fotosDb=null,fotosDbAbriendo=null,FOTOS_META=null,FOTOS_LISTA=null;
var fotosUrlCache=new Map(),FOTOS_URL_MAX=300,fotosSubiendo={},fotosTicEnCurso=false,fotosTicTimer=null;
var FOTOS_LISTA_VIGENCIA_MS=10*60*1000;
function fotosAbrirDb(){
if(fotosDb)return Promise.resolve(fotosDb);
if(fotosDbAbriendo)return fotosDbAbriendo;
fotosDbAbriendo=new Promise(function(res,rej){
var r;try{r=indexedDB.open(FOTOS_DB_NOMBRE,1);}catch(e){rej(e);return;}
r.onupgradeneeded=function(e){var d=e.target.result;
if(!d.objectStoreNames.contains(FOTOS_ST_BLOB))d.createObjectStore(FOTOS_ST_BLOB,{keyPath:'id'});
if(!d.objectStoreNames.contains(FOTOS_ST_META))d.createObjectStore(FOTOS_ST_META,{keyPath:'id'});
if(!d.objectStoreNames.contains(FOTOS_ST_LISTA))d.createObjectStore(FOTOS_ST_LISTA,{keyPath:'id'});};
r.onsuccess=function(){fotosDb=r.result;fotosDb.onversionchange=function(){try{fotosDb.close();}catch(e){}fotosDb=null;FOTOS_META=null;};res(fotosDb);};
r.onerror=function(){rej(r.error);};
r.onblocked=function(){rej(new Error('almacén de fotos bloqueado por otra pestaña'));};
}).then(function(d){fotosDbAbriendo=null;return d;},function(e){fotosDbAbriendo=null;throw e;});
return fotosDbAbriendo;
}
function fotosTx(stores,modo,fn){
return fotosAbrirDb().then(function(d){return new Promise(function(res,rej){
var tx=d.transaction(stores,modo),out={};
try{fn(tx,out);}catch(e){try{tx.abort();}catch(x){}rej(e);return;}
tx.oncomplete=function(){res(out.v);};tx.onerror=function(){rej(tx.error);};tx.onabort=function(){rej(tx.error||new Error('transacción anulada'));};
});});
}
/* Índice ligero (sin las imágenes) de lo que hay en el almacén: {id:{id,tam,lenDU,fotoFecha,driveMod,driveId,origen,pendiente,noSustituir,obsoleta,fecha}} */
async function fotosCargarMeta(){
if(FOTOS_META)return FOTOS_META;
var lista=await fotosTx([FOTOS_ST_META],'readonly',function(tx,out){var r=tx.objectStore(FOTOS_ST_META).getAll();r.onsuccess=function(){out.v=r.result||[];};});
var m={};(lista||[]).forEach(function(x){if(x&&x.id!=null)m[String(x.id)]=x;});
FOTOS_META=m;return m;
}
function fotosGuardarMeta(metas){
return fotosTx([FOTOS_ST_META],'readwrite',function(tx){var st=tx.objectStore(FOTOS_ST_META);metas.forEach(function(x){st.put(x);});});
}
function fotosInvalidarUrl(id){id=String(id);var u=fotosUrlCache.get(id);if(u){try{URL.revokeObjectURL(u);}catch(e){}fotosUrlCache.delete(id);}}
/* Guarda (o sustituye) la foto de una persona en el almacén. extra: campos del índice (origen, pendiente…). */
async function fotosGuardarLocal(id,blob,extra){
id=String(id);if(!blob||!blob.size)throw new Error('foto vacía');
await fotosCargarMeta();
var meta=Object.assign({id:id,tam:blob.size,lenDU:0,fotoFecha:'',driveMod:'',driveId:'',origen:'local',pendiente:false,noSustituir:false,obsoleta:false},extra||{},{id:id,tam:blob.size,fecha:Date.now()});
await fotosTx([FOTOS_ST_BLOB,FOTOS_ST_META],'readwrite',function(tx){tx.objectStore(FOTOS_ST_BLOB).put({id:id,blob:blob});tx.objectStore(FOTOS_ST_META).put(meta);});
FOTOS_META[id]=meta;fotosInvalidarUrl(id);
return meta;
}
async function fotosBorrarLocal(id){
id=String(id);
try{await fotosCargarMeta();
await fotosTx([FOTOS_ST_BLOB,FOTOS_ST_META],'readwrite',function(tx){tx.objectStore(FOTOS_ST_BLOB).delete(id);tx.objectStore(FOTOS_ST_META).delete(id);});
delete FOTOS_META[id];}catch(e){console.warn('Almacén de fotos: no se pudo quitar '+id,e);}
fotosInvalidarUrl(id);
}
function fotosLeerBlob(id){
return fotosTx([FOTOS_ST_BLOB],'readonly',function(tx,out){var r=tx.objectStore(FOTOS_ST_BLOB).get(String(id));r.onsuccess=function(){out.v=r.result?r.result.blob:null;};});
}
function fotosLenDataUrl(s){return (typeof s==='string'&&s.indexOf('data:image')===0&&s.length>200)?s.length:0;}
/* Copia al almacén las p.FOTO que aún no están (o han cambiado). Por lotes pequeños, cediendo el turno. */
var fotosMigrando=false;
async function fotosMigrarDesdeFOTO(){
if(fotosMigrando||typeof D==='undefined'||!D||!D.length)return 0;
if(typeof importFotosEnCurso!=='undefined'&&importFotosEnCurso)return 0;
fotosMigrando=true;var hechas=0;
try{
var meta=await fotosCargarMeta(),cola=[];
for(var i=0;i<D.length;i++){var p=D[i];if(!p||p.ID==null)continue;var L=fotosLenDataUrl(p.FOTO);if(!L)continue;
var m=meta[String(p.ID)];
if(m&&m.pendiente)continue; /* una foto pendiente de subir no se pisa */
if(m&&m.lenDU===L)continue; /* la ficha no ha cambiado desde la última copia o descarga */
cola.push(p);}
for(var j=0;j<cola.length;j+=25){
var lote=cola.slice(j,j+25),metas=[],blobs=[];
lote.forEach(function(p){
try{var b=dataURLABlob(p.FOTO);var id=String(p.ID),prev=meta[id]||{};
blobs.push({id:id,blob:b});
metas.push({id:id,tam:b.size,lenDU:p.FOTO.length,fotoFecha:p.FOTO_FECHA||'',driveMod:'',driveId:prev.driveId||'',origen:'local',pendiente:false,noSustituir:false,obsoleta:false,fecha:Date.now(),revisada:false});
}catch(e){}
});
if(metas.length){
await fotosTx([FOTOS_ST_BLOB,FOTOS_ST_META],'readwrite',function(tx){var sb=tx.objectStore(FOTOS_ST_BLOB),sm=tx.objectStore(FOTOS_ST_META);blobs.forEach(function(x){sb.put(x);});metas.forEach(function(x){sm.put(x);});});
metas.forEach(function(x){meta[x.id]=x;fotosInvalidarUrl(x.id);});hechas+=metas.length;}
await esperarMs(0);
}
if(hechas)console.log('Almacén de fotos: copiadas '+hechas+' fotos de las fichas.');
}catch(e){console.warn('Almacén de fotos: la copia desde las fichas se interrumpió (se reintentará):',e);}
finally{fotosMigrando=false;}
return hechas;
}
/* Lista ligera de la carpeta FOTO de Drive. Devuelve {fecha, archivos:{ID:{f:fileId,m:modifiedTime,s:size,n:nombre}}} o null. */
async function fotosCargarLista(){
if(FOTOS_LISTA)return FOTOS_LISTA;
try{FOTOS_LISTA=await fotosTx([FOTOS_ST_LISTA],'readonly',function(tx,out){var r=tx.objectStore(FOTOS_ST_LISTA).get('FOTO');r.onsuccess=function(){out.v=r.result||null;};});}catch(e){FOTOS_LISTA=null;}
return FOTOS_LISTA;
}
async function fotosListaDrive(forzar){
var actual=await fotosCargarLista();
if(!forzar&&actual&&(Date.now()-actual.fecha)<FOTOS_LISTA_VIGENCIA_MS)return actual;
if(!driveRootFolderId||!tokenDriveValido())return actual;
var folderId=await obtenerCarpetaFotoId(false);
if(!folderId)return actual;
var archivos={},token='',total=0;
do{
var q="'"+folderId+"' in parents and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=nextPageToken,files(id,name,modifiedTime,size)&pageSize=1000&spaces=drive'+(token?'&pageToken='+encodeURIComponent(token):''),{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al listar FOTO');
var d=await r.json();
(d.files||[]).forEach(function(f){total++;var id=String(f.name||'').replace(/\.[^.]+$/,'');if(!id)return;var prev=archivos[id];
if(!prev||String(f.modifiedTime||'')>prev.m)archivos[id]={f:f.id,m:String(f.modifiedTime||''),s:Number(f.size)||0,n:f.name};});
token=d.nextPageToken||'';
}while(token);
var nueva={id:'FOTO',fecha:Date.now(),folderId:folderId,total:total,archivos:archivos};
await fotosTx([FOTOS_ST_LISTA],'readwrite',function(tx){tx.objectStore(FOTOS_ST_LISTA).put(nueva);});
FOTOS_LISTA=nueva;
return nueva;
}
/* ===== «Tiene foto» AUTOMÁTICO =====
   La carpeta FOTO de Drive es la verdad: si existe <ID>.jpg, la ficha tiene foto, la haya subido quien la haya subido
   y sin que nadie tenga que marcar nada. fotoEnLista(id) lo dice al instante con la lista ya cargada (también
   cuenta una foto pendiente de subir desde este dispositivo). tieneFotoP y fotoDU la usan además de TIENEFOTO. */
function fotoEnLista(id){
if(id==null)return false;
id=String(id);
var a=FOTOS_LISTA&&FOTOS_LISTA.archivos?FOTOS_LISTA.archivos[id]:null;
if(a&&a.s>0)return true;
var m=FOTOS_META?FOTOS_META[id]:null;
return !!(m&&m.pendiente&&!m.huerfana);
}
/* Pone TIENEFOTO='Sí' en las fichas (de este dispositivo) que tienen archivo en FOTO. Solo añade marcas, nunca las quita.
   No genera registros de cambios (TIENEFOTO está en CAMBIOS_IGNORAR) y lo hace cualquier perfil. */
async function fotosMarcarDesdeLista(){
if(typeof D==='undefined'||!D||!D.length||typeof PI==='undefined'||typeof db==='undefined'||!db)return 0;
var l=FOTOS_LISTA;if(!l||!l.archivos)return 0;
var ids=[];
for(var i=0;i<D.length;i++){var p=D[i];if(!p||p.ID==null)continue;var a=l.archivos[String(p.ID)];
if(a&&a.s>0&&p.TIENEFOTO!=='Sí'){p.TIENEFOTO='Sí';ids.push(p.ID);}}
var hechas=0;
for(var j=0;j<ids.length;j+=500){
var lote=ids.slice(j,j+500);
try{await sPersonas(lote,{marcarANOCALCSucio:false});hechas+=lote.length;}
catch(e){lote.forEach(function(id){var q=PI[id];if(q)q.TIENEFOTO='';});console.warn('Fotos: no se pudo marcar «Tiene foto»:',e&&e.message||e);}
}
if(hechas)console.log('Fotos: marcadas «Tiene foto» '+hechas+' fichas según la carpeta FOTO.');
return hechas;
}
/* Cambia en pantalla las iniciales o siluetas (data-sinfoto) de quien ya tiene foto en la lista, sin repintar la página. */
function fotosAparecenEnPantalla(){
var n=0;
try{
var l=document.querySelectorAll('[data-sinfoto]');
for(var i=0;i<l.length;i++){
var el=l[i],id=el.getAttribute('data-sinfoto');
if(!fotoEnLista(id))continue;
el.removeAttribute('data-sinfoto');
el.className=el.className.replace(/\bdib\b/,'').replace(/\s+/g,' ').trim()+' foto';
var pp=(typeof PI!=='undefined'&&PI)?PI[id]:null;
el.innerHTML='<img'+fotoImgAttrs(id)+' alt="" loading="lazy">'+(pp&&pp.FOTO_RECON?'<span class="foto-recon" title="Imagen reconstruida: no es una fotografía real"><i class="fa-solid fa-wand-magic-sparkles"></i></span>':'');
fotosRellenar(el);n++;
}
}catch(e){}
return n;
}
/* Tras renovar la lista: marca fichas, cambia avatares y reintenta las fotos que antes salieron vacías. */
async function fotosAplicarLista(){
var marcadas=0;
try{marcadas=await fotosMarcarDesdeLista();}catch(e){}
var pintadas=fotosAparecenEnPantalla();
try{fotosReintentarVacias();}catch(e){}
if(typeof fotosListaActualizada==='function'){try{fotosListaActualizada();}catch(e){}}
return {marcadas:marcadas,pintadas:pintadas};
}
/* Botón «Actualizar fotos»: fuerza la lista de Drive y lo aplica. Devuelve {texto, ok}. */
var fotosActualizando=false;
async function fotosActualizarAhora(){
if(fotosActualizando)return {ok:false,texto:'Ya se está actualizando.'};
if(!driveRootFolderId||!tokenDriveValido())return {ok:false,texto:'Conecta con Google Drive para ver las fotos nuevas.'};
fotosActualizando=true;
try{
var antes=FOTOS_LISTA&&FOTOS_LISTA.archivos?FOTOS_LISTA.archivos:{};
var l=await fotosListaDrive(true);
var ap=await fotosAplicarLista();
var nuevas=0;Object.keys((l&&l.archivos)||{}).forEach(function(id){if(!antes[id]||antes[id].m!==l.archivos[id].m)nuevas++;});
return {ok:true,nuevas:nuevas,texto:nuevas?('Fotos actualizadas: '+nuevas+(nuevas===1?' foto nueva o cambiada.':' fotos nuevas o cambiadas.')):'Fotos al día: no hay nada nuevo.'};
}catch(e){return {ok:false,texto:(e&&e.message==='sesion_caducada')?'Se perdió la sesión de Google. Vuelve a conectar.':'No se han podido actualizar las fotos: '+(e&&e.message||e)};}
finally{fotosActualizando=false;}
}
/* Cruza el almacén con la lista de Drive: qué está al día, qué está anticuado y qué falta en Drive. */
async function fotosRevisarContraLista(){
var lista=await fotosCargarLista();if(!lista||!lista.archivos)return;
var meta=await fotosCargarMeta(),cambios=[],quitar=[],pendBorrar=[];
try{pendBorrar=await cargarFotosPendBorrar();}catch(e){}
Object.keys(meta).forEach(function(id){var m=meta[id],a=lista.archivos[id],c=null;
if(m.pendiente)return;
if((m.fecha||0)>=lista.fecha)return; /* guardada después de leer la lista: se mira en la próxima */
if(a&&a.s>0){
if(m.huerfana)c=Object.assign({},m,{huerfana:false});
if(m.driveMod){if(a.m&&a.m!==m.driveMod&&!m.obsoleta)c=Object.assign({},c||m,{obsoleta:true,driveId:a.f});}
else{var fl=Date.parse(m.fotoFecha||'')||0,fd=Date.parse(a.m||'')||0;
if(fd&&fl&&fd>fl+60000)c=Object.assign({},c||m,{obsoleta:true,driveId:a.f});
else c=Object.assign({},c||m,{driveMod:a.m,driveId:a.f,obsoleta:false});}
}else if(m.origen==='drive'||m.origen==='nueva'){
if((m.fecha||0)<lista.fecha-5*60*1000)quitar.push(id); /* estaba en Drive y alguien la ha quitado: fuera de la caché (con 5 min de margen por si Drive tarda en listarla) */
}else if(!m.huerfana&&pendBorrar.indexOf(id)<0){c=Object.assign({},m,{huerfana:true});}
if(c){meta[id]=c;cambios.push(c);}});
if(cambios.length)await fotosGuardarMeta(cambios);
for(var i=0;i<quitar.length;i++)await fotosBorrarLocal(quitar[i]);
}
function fotosPuedeSubir(){try{return !esLector()&&!!driveRootFolderId&&tokenDriveValido();}catch(e){return false;}}
/* Sube UNA foto del almacén a FOTO/ID.jpg. Con noSustituir no toca un archivo que ya exista con contenido. */
async function fotosSubirUna(id){
id=String(id);if(fotosSubiendo[id])return false;
fotosSubiendo[id]=true;
try{
var meta=await fotosCargarMeta(),m=meta[id];if(!m)return false;
var blob=await fotosLeerBlob(id);if(!blob||!blob.size)return false;
var folderId=await obtenerCarpetaFotoId(false);if(!folderId)throw new Error('no se encontró la carpeta FOTO en Drive');
var nombre=id+'.jpg',ex=await buscarArchivoFotoDrivePorId(nombre,folderId),res=null;
if(ex&&m.archivarPrevia&&!m.noSustituir){await archivarFotoEnBorradas(ex.id,id,folderId,ex.name);ex=null;} /* 1d: importación desde carpeta: el original va a FOTO-BORRADAS; si falla, no se sube y se reintenta */
if(ex&&m.noSustituir){
var rs=await fetch('https://www.googleapis.com/drive/v3/files/'+ex.id+'?fields=id,size,modifiedTime',{headers:{Authorization:'Bearer '+driveAccessToken}});
var inf=rs.ok?await rs.json():null;
if(inf&&Number(inf.size)>0){var mY=Object.assign({},m,{pendiente:false,noSustituir:false,huerfana:false,driveId:inf.id,driveMod:String(inf.modifiedTime||''),obsoleta:true});await fotosGuardarMeta([mY]);meta[id]=mY;return true;}
}
res=await subirArchivoDriveVerificado(nombre,blob,'image/jpeg',folderId,ex?ex.id:null);
var mOk=Object.assign({},m,{pendiente:false,noSustituir:false,archivarPrevia:false,huerfana:false,origen:'nueva',driveId:res&&res.id?res.id:(ex?ex.id:''),driveMod:'',fotoFecha:new Date().toISOString(),obsoleta:false,error:'',fecha:Date.now()});
await fotosGuardarMeta([mOk]);meta[id]=mOk;
return true;
}finally{delete fotosSubiendo[id];}
}
/* Bandeja de salida: sube las pendientes. Devuelve {subidas, fallos, quedan}. */
async function fotosProcesarSalida(){
var out={subidas:0,fallos:0,quedan:0};
var meta=await fotosCargarMeta();
var ids=Object.keys(meta).filter(function(id){return meta[id].pendiente;});
out.quedan=ids.length;
if(!ids.length||!fotosPuedeSubir())return out;
for(var i=0;i<ids.length;i++){
if(!fotosPuedeSubir())break;
var id=ids[i];
try{if(await fotosSubirUna(id))out.subidas++;}
catch(e){out.fallos++;var m=meta[id];if(m){var mE=Object.assign({},m,{intentos:(m.intentos||0)+1,error:String(e&&e.message||e).slice(0,200)});try{await fotosGuardarMeta([mE]);meta[id]=mE;}catch(x){}}
if(e&&e.message==='sesion_caducada')break;}
}
out.quedan=Object.keys(meta).filter(function(id){return meta[id].pendiente;}).length;
return out;
}
/* Resumen para el Diagnóstico y para avisos. */
async function fotosResumen(){
var meta=await fotosCargarMeta(),lista=await fotosCargarLista(),r={n:0,bytes:0,pendientes:0,huerfanas:0,obsoletas:0,lista:lista?Object.keys(lista.archivos||{}).length:null,listaFecha:lista?lista.fecha:0,pendBorrar:0};
Object.keys(meta).forEach(function(id){var m=meta[id];r.n++;r.bytes+=m.tam||0;if(m.pendiente)r.pendientes++;else if(m.huerfana)r.huerfanas++;if(m.obsoleta)r.obsoletas++;});
try{r.pendBorrar=(await cargarFotosPendBorrar()).length;}catch(e){}
return r;
}
/* Da la foto (Blob) de una persona: almacén → Drive (si falta o está anticuada) → p.FOTO de respaldo. */
async function fotoDe(id){
id=String(id);
var meta=null,m=null;
try{meta=await fotosCargarMeta();m=meta[id];}catch(e){}
if(m&&!m.obsoleta){try{var b=await fotosLeerBlob(id);if(b)return b;}catch(e){}}
var lista=null;try{lista=await fotosCargarLista();}catch(e){}
var a=lista&&lista.archivos?lista.archivos[id]:null,fileId=a?a.f:(m&&m.driveId?m.driveId:'');
if(fileId&&tokenDriveValido()&&!(m&&m.pendiente)){
try{
var bd=await descargarFotoDriveRobusta(fileId);
if(bd&&bd.size>100){
if(!bd.type)bd=new Blob([bd],{type:'image/jpeg'});
var pAct=(typeof PI!=='undefined'&&PI)?PI[id]:null;
try{await fotosGuardarLocal(id,bd,{origen:'drive',driveId:fileId,driveMod:a?a.m:'',fotoFecha:'',lenDU:pAct?fotosLenDataUrl(pAct.FOTO):0,pendiente:false,obsoleta:false,huerfana:false});}catch(eG){}
return bd;}
}catch(eD){}
}
if(m){try{var b2=await fotosLeerBlob(id);if(b2)return b2;}catch(e){}}
var p=(typeof PI!=='undefined'&&PI)?PI[id]:null;
if(p&&fotosLenDataUrl(p.FOTO)){try{return dataURLABlob(p.FOTO);}catch(e){}}
return null;
}
/* URL lista para <img src>. Guarda las últimas FOTOS_URL_MAX y libera las más antiguas. */
async function urlFoto(id){
id=String(id);
if(fotosUrlCache.has(id)){var u=fotosUrlCache.get(id);fotosUrlCache.delete(id);fotosUrlCache.set(id,u);return u;}
var b=await fotoDe(id);if(!b)return null;
var url=URL.createObjectURL(b);
fotosUrlCache.set(id,url);
while(fotosUrlCache.size>FOTOS_URL_MAX){var k=fotosUrlCache.keys().next().value;try{URL.revokeObjectURL(fotosUrlCache.get(k));}catch(e){}fotosUrlCache.delete(k);}
return url;
}
/* ===== FOTOS BAJO DEMANDA · PASO 1b: pantallas principales =====
   Las pantallas ya no escriben la foto dentro del HTML: pintan un <img data-foto-id="ID"> con un
   píxel transparente y este bloque lo rellena con urlFoto(ID) cuando el elemento se va a ver
   (IntersectionObserver) o, si ya está en la caché de URLs, al instante. Mientras exista p.FOTO,
   fotoDe() lo usa de respaldo, así que nada se pierde. */
var FOTO_PIXEL='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function fotoSrcSync(id){try{var u=fotosUrlCache.get(String(id));if(u)return u;}catch(e){}return FOTO_PIXEL;}
function fotoImgAttrs(id){return ' src="'+fotoSrcSync(id)+'" data-foto-id="'+escAttr(String(id))+'"';}
var fotosRellenoCola=[],fotosRellenoActivos=0,FOTOS_RELLENO_MAX=6,fotosIO=null,fotosMO=null;
function fotosAsignar(el,url){
if(!el)return;
if(el.tagName==='IMG')el.src=url;
el.setAttribute('data-foto-estado','ok');
}
function fotosMarcarVacia(el){
if(!el)return;
el.setAttribute('data-foto-estado','vacia');
if(el.tagName==='IMG')el.style.visibility='hidden';
}
function fotosEncolar(el){
if(!el||el.getAttribute('data-foto-estado')==='cola'||el.getAttribute('data-foto-estado')==='ok')return;
el.setAttribute('data-foto-estado','cola');
fotosRellenoCola.push(el);
fotosRellenoSiguiente();
}
function fotosRellenoSiguiente(){
while(fotosRellenoActivos<FOTOS_RELLENO_MAX&&fotosRellenoCola.length){
var el=fotosRellenoCola.pop(); /* los últimos en pintarse son los que se ven */
if(!el.isConnected){el.removeAttribute('data-foto-estado');continue;}
(function(el){
fotosRellenoActivos++;
var id=el.getAttribute('data-foto-id');
urlFoto(id).then(function(u){if(u)fotosAsignar(el,u);else fotosMarcarVacia(el);}).catch(function(){fotosMarcarVacia(el);}).then(function(){fotosRellenoActivos--;fotosRellenoSiguiente();});
})(el);
}
}
function fotosVigilar(el){
if(!el||el.getAttribute('data-foto-estado'))return;
var id=el.getAttribute('data-foto-id');
var u=null;try{u=fotosUrlCache.get(String(id));}catch(e){}
if(u){fotosAsignar(el,u);return;}
el.setAttribute('data-foto-estado','espera');
if(fotosIO)fotosIO.observe(el);else fotosEncolar(el);
}
function fotosRellenar(raiz){
raiz=raiz||document;
if(raiz.nodeType!==1&&raiz.nodeType!==9)return;
if(raiz.nodeType===1&&raiz.hasAttribute('data-foto-id'))fotosVigilar(raiz);
var l=raiz.querySelectorAll?raiz.querySelectorAll('[data-foto-id]'):[];
for(var i=0;i<l.length;i++)fotosVigilar(l[i]);
}
/* Rellena ya (sin esperar a que se vean) todas las fotos de un contenedor y espera a que terminen: PDF e impresión. */
function fotosRellenarTodoYEsperar(raiz){
var l=(raiz&&raiz.querySelectorAll)?Array.prototype.slice.call(raiz.querySelectorAll('[data-foto-id]')):[];
return Promise.all(l.map(function(el){
if(el.getAttribute('data-foto-estado')==='ok')return Promise.resolve();
try{if(fotosIO)fotosIO.unobserve(el);}catch(e){}
el.setAttribute('data-foto-estado','cola');
return urlFoto(el.getAttribute('data-foto-id')).then(function(u){if(u)fotosAsignar(el,u);else fotosMarcarVacia(el);}).catch(function(){fotosMarcarVacia(el);});
}));
}
function fotosReintentarVacias(){
var l=document.querySelectorAll('[data-foto-estado="vacia"]');
for(var i=0;i<l.length;i++){l[i].removeAttribute('data-foto-estado');l[i].style.visibility='';fotosVigilar(l[i]);}
}
function fotosObservar(){
if(fotosMO||!window.MutationObserver||!document.body)return;
if(window.IntersectionObserver){
fotosIO=new IntersectionObserver(function(es){
es.forEach(function(e){if(e.isIntersecting){try{fotosIO.unobserve(e.target);}catch(x){}fotosEncolar(e.target);}});
},{rootMargin:'400px'});
}
fotosMO=new MutationObserver(function(ms){
for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){if(a[j].nodeType===1)fotosRellenar(a[j]);}}
});
fotosMO.observe(document.body,{childList:true,subtree:true});
fotosRellenar(document.body);
window.addEventListener('beforeprint',function(){
var l=document.querySelectorAll('[data-foto-id]');
for(var i=0;i<l.length;i++){var st=l[i].getAttribute('data-foto-estado');if(st==='espera'){try{if(fotosIO)fotosIO.unobserve(l[i]);}catch(e){}fotosEncolar(l[i]);}}
});
}
/* ===== PASO 1c: fotos en datos incrustados (pósters SVG, editor) =====
   Los pósters son cadenas SVG síncronas que deben llevar la foto incrustada (data URL) para poder imprimirse.
   fotoDU(p) da la foto incrustada de una persona: la ya precargada (FOTOS_DU) o, si no, p.FOTO.
   fotosConstruirSVG(fn) construye en dos pasadas: la primera anota qué fotos faltan, se precargan
   desde el almacén/Drive y la segunda ya sale completa. */
var FOTOS_DU={},FOTOS_DU_FALTAN=null;
function fotoDU(p){
if(!p)return '';
var id=String(p.ID);
if(FOTOS_DU[id])return FOTOS_DU[id];
if(p.FOTO)return p.FOTO;
if((p.TIENEFOTO==='Sí'||fotoEnLista(id))&&FOTOS_DU_FALTAN){FOTOS_DU_FALTAN[id]=1;return FOTO_PIXEL;}
return '';
}
function fotoComoDataURL(id){
id=String(id);
return fotoDe(id).then(function(b){
if(!b)return '';
return new Promise(function(res){var r=new FileReader();r.onload=function(){res(String(r.result||''));};r.onerror=function(){res('');};r.readAsDataURL(b);});
}).catch(function(){return '';});
}
async function fotosPrecargarDU(ids){
var i=0;
async function trabajo(){
while(i<ids.length){
var id=ids[i++];
var du=await fotoComoDataURL(id);
if(du)FOTOS_DU[id]=du;
}
}
var t=[];for(var k=0;k<4;k++)t.push(trabajo());
await Promise.all(t);
}
async function fotosConstruirSVG(fn){
FOTOS_DU={};
FOTOS_DU_FALTAN={};
try{fn();}catch(e){}
var ids=Object.keys(FOTOS_DU_FALTAN);
FOTOS_DU_FALTAN=null;
try{if(ids.length)await fotosPrecargarDU(ids);}catch(e){}
try{return fn();}
finally{FOTOS_DU={};}
}
/* Tic periódico: copia desde fichas, refresca la lista de Drive, cruza y vacía la bandeja de salida. */
async function fotosTic(forzarLista){
if(fotosTicEnCurso)return;
fotosTicEnCurso=true;
try{
/* lista guardada en este dispositivo: ya sirve para pintar «Tiene foto» antes de hablar con Drive */
try{await fotosCargarLista();fotosAparecenEnPantalla();}catch(e0){}
await fotosMigrarDesdeFOTO();
var fechaLista=FOTOS_LISTA?FOTOS_LISTA.fecha:0;
if(driveRootFolderId&&tokenDriveValido()){
try{await fotosListaDrive(!!forzarLista);}catch(eL){console.warn('Almacén de fotos: no se pudo leer la lista de FOTO:',eL&&eL.message);}
}
if(FOTOS_LISTA&&FOTOS_LISTA.fecha!==fechaLista)await fotosAplicarLista();
else if(FOTOS_LISTA)await fotosMarcarDesdeLista(); /* p. ej. tras cargar un árbol oficial sin marcas */
await fotosRevisarContraLista();
var r=await fotosProcesarSalida();
if(r.subidas)console.log('Almacén de fotos: subidas '+r.subidas+' fotos pendientes.');
if(!r.quedan)await fotosVaciarFichas();
if(r.fallos&&r.quedan)toast('Quedan '+r.quedan+' foto'+(r.quedan===1?'':'s')+' pendiente'+(r.quedan===1?'':'s')+' de subir a Drive. Se volverá a intentar sola.',true);
}catch(e){console.warn('Almacén de fotos:',e);}
finally{fotosTicEnCurso=false;}
}
/* ===== FOTOS BAJO DEMANDA · PASO 1e: vaciar p.FOTO de las fichas =====
   Quita la foto (texto base64) de las fichas de este dispositivo, en memoria y en IndexedDB, para que
   deje de ocupar memoria. Solo se vacía una ficha si su foto está a salvo en los dos sitios: en la lista
   de la carpeta FOTO de Drive y en el almacén GenealogiaFotos con el mismo contenido (o descargada de
   Drive). Además, no se hace nada mientras haya fotos pendientes de subir. Las que no cumplen (p. ej. una
   foto que solo está en este dispositivo) se quedan en la ficha como hasta ahora. */
var fotosVaciando=false;
async function fotosVaciarFichas(){
if(fotosVaciando||typeof D==='undefined'||!D||!D.length||typeof db==='undefined'||!db)return 0;
fotosVaciando=true;var hechas=0;
try{
var lista=await fotosCargarLista();if(!lista||!lista.archivos)return 0;
var meta=await fotosCargarMeta();
if(Object.keys(meta).some(function(k){return meta[k].pendiente;}))return 0; /* bandeja de salida con pendientes: no se vacía nada */
var ids=[];
for(var i=0;i<D.length;i++){var p=D[i];if(!p||!p.FOTO)continue;var id=String(p.ID),m=meta[id],a=lista.archivos[id];
if(!m||m.pendiente||m.huerfana||!a||!(a.s>0))continue;
if(!(m.lenDU===p.FOTO.length||m.origen==='drive'||m.origen==='nueva'))continue; /* la del almacén podría ser otra: se espera a la próxima copia */
ids.push(id);}
for(var j=0;j<ids.length;j+=200){
var lote=ids.slice(j,j+200),antes={};
lote.forEach(function(id){var pp=PI[id];if(pp){antes[id]=pp.FOTO;pp.TIENEFOTO='Sí';pp.FOTO='';}});
try{await guardarPersonasSoloAlmacen(lote);hechas+=lote.length;}
catch(eG){lote.forEach(function(id){var pp=PI[id];if(pp&&!pp.FOTO&&antes[id])pp.FOTO=antes[id];});throw eG;}
await esperarMs(0);
}
if(hechas)console.log('Fotos bajo demanda: vaciada la foto de '+hechas+' fichas (siguen en Drive y en el almacén).');
}catch(e){console.warn('Fotos bajo demanda: no se pudieron vaciar las fichas:',e);}
finally{fotosVaciando=false;}
return hechas;
}
/* Paso de una foto de una ficha a otra (fusiones): la lee de la ficha, del almacén o de Drive y la sube como ID destino. */
async function fotosTraspasar(idOrigen,idDestino,duSync){
var du=duSync||await fotoComoDataURL(idOrigen);
if(!du)return false;
var pD=PI[String(idDestino)];if(pD)pD.TIENEFOTO='Sí';
return subirFotoPersonaADrive(idDestino,du);
}
var fotosIniciado=false;
function fotosIniciar(){
if(fotosIniciado)return;fotosIniciado=true;
if(!window.indexedDB)return;
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}
fotosTic(false);
fotosTicTimer=setInterval(function(){fotosTic(false);},5*60*1000);
window.addEventListener('online',function(){setTimeout(function(){fotosTic(false);},3000);});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(function(){fotosTic(false);},2000);});
}
/* Al conectar con Google: la configuración de la carpeta raíz llega un poco después; se espera a que esté. */
function fotosAlConectar(intento){
intento=intento||0;
if(!driveRootFolderId&&intento<10){setTimeout(function(){fotosAlConectar(intento+1);},3000);return;}
fotosTic(false);
setTimeout(fotosReintentarVacias,5000);
}
/* ===== Detección de "solo las que han cambiado" =====
   Compara la fecha de modificación del archivo de origen (fechaModMs, en
   milisegundos: file.lastModified en carpeta local, o Date.parse(modifiedTime)
   en Drive) con la fecha guardada de la última foto de esa persona
   (persona.FOTO_FECHA). Si la persona todavía no tiene foto, o no hay fecha
   fiable del archivo de origen, nunca se omite (se importa por seguridad). */
function fotoDebeOmitirsePorNoCambiar(persona,fechaModMs){
if(!persona||!persona.FOTO||!persona.FOTO_FECHA)return false;
if(!fechaModMs||isNaN(fechaModMs))return false;
var fechaGuardada=Date.parse(persona.FOTO_FECHA);
if(isNaN(fechaGuardada))return false;
return fechaModMs<=fechaGuardada;
}
async function listarTodosArchivosDrive(query,fields){
var archivos=[],pageToken=null;
do{
var url='https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(query)+'&fields=nextPageToken,files('+fields+')&pageSize=1000&orderBy=name&spaces=drive'+(pageToken?'&pageToken='+encodeURIComponent(pageToken):'');
var r=await fetch(url,{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
archivos=archivos.concat(d.files||[]);
pageToken=d.nextPageToken||null;
}while(pageToken);
return archivos;
}
function asegurarTokenDriveImport(){
var resto=driveTokenExpira?driveTokenExpira-Date.now():0;
if(driveAccessToken&&resto>120000)return Promise.resolve(true);
if(impFotosRenovando)return impFotosRenovando;
if(Date.now()<impFotosNoReintentarHasta)return Promise.resolve(tokenDriveValido());
impFotosRenovando=Promise.race([
conectarGoogleDrive(true).then(function(){return true;}),
new Promise(function(r){setTimeout(function(){r(false);},25000);})
]).catch(function(){return false;}).then(function(renovado){
impFotosRenovando=null;
if(!renovado)impFotosNoReintentarHasta=Date.now()+60000;
return tokenDriveValido();
});
return impFotosRenovando;
}
async function descargarFotoDriveRobusta(fileId){
var url='https://www.googleapis.com/drive/v3/files/'+fileId+'?alt=media';
var i401=0,iLimite=0,iRed=0;
while(true){
if(!(await asegurarTokenDriveImport()))throw{pausa:true};
var r;
try{r=await fetch(url,{headers:{Authorization:'Bearer '+driveAccessToken}});}
catch(eNet){if(++iRed>=3)throw{red:true};await esperarMs(1000*iRed);continue;}
if(r.status===401){driveTokenExpira=0;if(++i401>=2)throw{pausa:true};continue;}
if(r.status===429||r.status===403||r.status>=500){
var maxR=(r.status===403)?2:4;
if(++iLimite>=maxR)throw{descarga:true};
await esperarMs(1500*iLimite);continue;
}
if(!r.ok)throw{descarga:true};
try{return await r.blob();}
catch(eBody){if(++iRed>=3)throw{red:true};await esperarMs(1000*iRed);}
}
}
/* Nombre del archivo de años calculados en la carpeta Datos (antes no estaba definido aquí: daba «ANOS_CALCULADOS_ARCHIVO is not defined»). */
if(typeof ANOS_CALCULADOS_ARCHIVO==='undefined')window.ANOS_CALCULADOS_ARCHIVO='anos-calculados.json';/* propiedad de window: no choca si motores.js la declara también */
/* Busca (sin descargar) el archivo de años calculados dentro de la carpeta Datos. */
async function buscarArchivoAniosCalculadosDrive(){
var carpeta=await obtenerCarpetaDatosId(true)||driveRootFolderId;
if(!carpeta)return null;
var q="'"+carpeta+"' in parents and name='"+ANOS_CALCULADOS_ARCHIVO+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesión de Google caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al buscar el archivo de años calculados');
var d=await r.json();
return(d.files&&d.files.length)?d.files[0]:null;
}
/* Sube (crea o sobrescribe, un único archivo) el JSON con los años calculados actuales.
Se llama únicamente desde recalcularAnosEstimadosManual, justo después de que el recálculo
local haya terminado y se haya guardado en el dispositivo. */
async function guardarAniosCalculadosDrive(){
var mapa=construirMapaAniosCalculados();
var fecha=new Date().toISOString();/* fecha de generación del cálculo: la misma en la copia local y en Drive */
await anocalcGuardarLocal(mapa,fecha);/* primero la copia local: si Drive falla, no queda una copia vieja */
if(!driveRootFolderId)throw new Error('No hay ninguna carpeta de Drive configurada');
if(!tokenDriveValido())await conectarGoogleDrive();
var carpeta=await obtenerCarpetaDatosId(true)||driveRootFolderId;
var contenido=JSON.stringify({formato:'Libro de los Ancestros - años calculados',version:1,fecha:fecha,anios:mapa});
var existente=await buscarArchivoAniosCalculadosDrive();
var r=await subirArchivoDrive(ANOS_CALCULADOS_ARCHIVO,contenido,'application/json',carpeta,existente?existente.id:null);
if(r.status===404&&existente){r=await subirArchivoDrive(ANOS_CALCULADOS_ARCHIVO,contenido,'application/json',carpeta,null);}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al guardar el archivo de años calculados');
return true;
}
/* Descarga y parsea el archivo de años calculados desde la carpeta Datos. Se llama
cada vez que se abre (o se refresca) el Gestor de datos: nunca se reutiliza en memoria de
una apertura a otra, para que el Gestor refleje siempre el último recálculo confirmado. */
async function cargarAniosCalculadosDrive(forzar){
if(!tokenDriveValido()){
/* Abrir el Gestor de datos NUNCA debe intentar conectar solo con Drive, ni
   siquiera en silencio: ese intento en segundo plano era lo que hacía que la
   pantalla se quedara "colgada" esperando una respuesta de red. Si no hay
   conexión, se avisa al instante (sin ningún intento de red) y el resto de
   la pantalla, que es 100% local, se ve con normalidad igualmente. Solo
   cuando el propio usuario pulsa "Reintentar" (forzar=true) se conecta de
   verdad, porque ahí sí es una decisión explícita suya. */
if(forzar)await conectarGoogleDrive();
else throw new Error('Sin conexión con Google Drive ahora mismo. No hace falta conectar solo para ver el Gestor de datos: pulsa "Reintentar" si quieres conectarte también para ver las comprobaciones de años calculados.');
}
var archivo=await buscarArchivoAniosCalculadosDrive();
if(!archivo)throw new Error('Todavía no existe ningún año calculado guardado en Drive. Pulsa "Recalcular año calculado (ANOCALC)" en Herramientas al menos una vez.');
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+archivo.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesión de Google caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al leer los años calculados');
var texto=await r.text();
var x;
try{x=JSON.parse(texto);}catch(e){throw new Error('El archivo de años calculados de Drive está corrupto');}
return{anios:(x&&x.anios)||{},fecha:(x&&x.fecha)||null};
}
/* ===== ANOCALC: copia local del mapa de años calculados (2026.12.19.9) =====
anos-calculados.json (Drive) guarda {ID:{valor,origen}} con origen 'NACA' o 'ANOCALC'.
Aquí se guarda además una copia COMPACTA {ID:año} (solo los de origen ANOCALC) en CFG
('anocalcMapaLocal') con la fecha de generación del cálculo.
· Al arrancar (arrancarAnosCalculados) se rellenan SOLO las fichas con ANOCALC vacío; nunca se pisa ni se limpia nada
  (una ficha recién creada o un valor importado no se pierden). Va en memoria y es instantáneo.
· Al conectar con Drive (o a los 2 s si ya hay token) anocalcSincronizarDesdeDrive() trae el archivo remoto y, si su fecha
  es ESTRICTAMENTE más reciente que la de la copia local, lo aplica entero (el mapa manda: lo que no está se limpia, salvo
  las fichas con año real NACA), lo guarda en la base local y actualiza la copia.
· guardarAniosCalculadosDrive() guarda la copia local ANTES de subir a Drive, así un fallo de red no deja una copia vieja. */
var ANOCALC_CFG_CLAVE='anocalcMapaLocal',ANOCALC_SINCRONIZANDO=false;

/* Entrada del mapa → texto del año si es un año calculado; null si no lo es. Acepta también el formato antiguo {ID:año}. */
function anocalcAnioDeEntrada(e){
  if(e===undefined||e===null||e==='')return null;
  if(typeof e==='object'){
    if(e.origen&&e.origen!=='ANOCALC')return null;
    e=e.valor;
    if(e===undefined||e===null||e==='')return null;
  }
  var n=parseInt(e,10);
  return isNaN(n)?null:String(n);
}
function anocalcCompactar(mapa){
  var c={},k,a;
  if(!mapa||typeof mapa!=='object')return c;
  for(k in mapa){if(!Object.prototype.hasOwnProperty.call(mapa,k))continue;a=anocalcAnioDeEntrada(mapa[k]);if(a!==null)c[k]=a;}
  return c;
}
async function anocalcGuardarLocal(mapa,fecha){
  try{
    await guardarValorCFG(ANOCALC_CFG_CLAVE,{mapa:anocalcCompactar(mapa),fecha:fecha||new Date().toISOString(),guardadoEn:Date.now()});
  }catch(e){console.warn('ANOCALC: no se pudo guardar la copia local',e);}
}
async function anocalcLeerLocal(){
  try{
    var v=await leerValorCFG(ANOCALC_CFG_CLAVE);
    return(v&&typeof v==='object'&&v.mapa&&typeof v.mapa==='object')?v:null;
  }catch(e){return null;}
}
/* opciones.limpiar: quita ANOCALC a las fichas que no están en el mapa (salvo las que tienen año real NACA en el mapa).
   opciones.soloVacias: solo rellena fichas con ANOCALC vacío. Devuelve también los ids tocados. */
function aplicarMapaAniosCalculados(mapa,opciones){
  var op=opciones||{},r={aplicados:0,limpiados:0,ids:[]};
  if(typeof D==='undefined'||!D||!D.length)return r;
  /* Mapa vacío o ilegible (archivo corrupto, primera vez): no se toca nada. */
  if(!mapa||typeof mapa!=='object'||!Object.keys(mapa).length)return r;
  for(var i=0;i<D.length;i++){
    var p=D[i];if(!p)continue;
    var e=mapa[String(p.ID)],a=anocalcAnioDeEntrada(e);
    if(a!==null){
      if(p.ANOCALC!==a&&(!op.soloVacias||!p.ANOCALC)){p.ANOCALC=a;r.aplicados++;r.ids.push(p.ID);}
    }else if(op.limpiar&&(e===undefined||e===null||e==='')){
      if(p.ANOCALC){p.ANOCALC='';r.limpiados++;r.ids.push(p.ID);}
    }
  }
  return r;
}
/* Trae el archivo remoto y lo aplica si es estrictamente más reciente que la copia local. */
async function anocalcSincronizarDesdeDrive(){
  if(ANOCALC_SINCRONIZANDO)return null;
  if(typeof D==='undefined'||!D||!D.length||!driveRootFolderId||!tokenDriveValido())return null;
  ANOCALC_SINCRONIZANDO=true;
  try{
    var local=await anocalcLeerLocal();
    var remoto=await cargarAniosCalculadosDrive(false);
    if(!remoto||!remoto.anios||!remoto.fecha)return null;
    var fechaRemota=Date.parse(remoto.fecha)||0;
    var fechaLocal=local?(Date.parse(local.fecha||'')||0):0;
    if(!(fechaRemota>fechaLocal))return null;
    var res=aplicarMapaAniosCalculados(remoto.anios,{limpiar:true});
    if(res.ids.length){
      try{for(var j=0;j<res.ids.length;j+=500)await sPersonas(res.ids.slice(j,j+500),{marcarANOCALCSucio:false});}
      catch(eS){console.warn('ANOCALC: no se pudo guardar en la base local lo traído de Drive',eS&&eS.message||eS);}
    }
    await anocalcGuardarLocal(remoto.anios,remoto.fecha);
    console.log('ANOCALC: actualizado desde Drive ('+res.aplicados+' aplicados, '+res.limpiados+' limpiados)');
    if(res.ids.length){try{if(typeof rStats==='function')rStats();}catch(eR){}}
    return res;
  }catch(e){return null;/* sin conexión o sin archivo: la copia local basta */}
  finally{ANOCALC_SINCRONIZANDO=false;}
}
/* Se llama tras cargar las fichas (D). No espera a Drive y nunca falla. */
async function arrancarAnosCalculados(localPrelanzada){
  try{
    var t0=arrAhora(),local=await(localPrelanzada||anocalcLeerLocal());
    if(local&&Object.keys(local.mapa).length){
      var r=aplicarMapaAniosCalculados(local.mapa,{soloVacias:true});
      arrPaso('años calculados (copia local)',t0,r.aplicados+' rellenadas · '+Object.keys(local.mapa).length.toLocaleString('es-ES')+' entradas');
    }else{
      arrPaso('años calculados (sin copia local)',t0,'se usan los guardados en cada ficha');
    }
    if(driveRootFolderId&&tokenDriveValido())setTimeout(function(){anocalcSincronizarDesdeDrive();},2000);
  }catch(e){console.warn('ANOCALC: arranque',e);}
}
async function buscarArchivoManualDrive(){
  var q="'"+driveRootFolderId+"' in parents and name='"+MANUAL_DRIVE_FILENAME+"' and trashed=false";
  var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
  if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
  var d=await r.json();
  return(d.files&&d.files.length)?d.files[0]:null;
}
async function sincronizarManualHTMLADrive(){
  if(!esAdministrador())return;
  if(!driveRootFolderId||!tokenDriveValido())return;
  var versionSubida=await leerValorCFG('manualVersionSubida');
  if(versionSubida===APP_VERSION)return;
  try{
    await cargarGuias();
    var html='<!DOCTYPE html><html lang="es"><head>'
      +'<meta charset="UTF-8"><title>Guía de uso del Cronista — El Libro de los Ancestros</title>'
      +'</head><body>'+generarManualHTML()+'</body></html>';
    var existente;
    try{existente=await buscarArchivoManualDrive();}catch(e){if(e.message==='sesion_caducada')return;throw e;}
    await subirArchivoDrive(MANUAL_DRIVE_FILENAME,html,'text/html',driveRootFolderId,existente?existente.id:null);
    await guardarValorCFG('manualVersionSubida',APP_VERSION);
    toast('Manual HTML actualizado en Drive (v'+APP_VERSION+')');
  }catch(err){
    console.warn('No se pudo sincronizar el manual HTML (se reintentará):',err.message);
  }
}
/* Sube un Blob sin concatenarlo en un multipart de texto: crea el archivo vacío (si no existe) y lo rellena
   con PATCH. Si falla la subida de un archivo recién creado, lo manda a la papelera para no dejar uno vacío. */
async function subirArchivoDriveBlob(nombre,blob,mime,folderId,fileId){var nuevo=false;if(!fileId){fileId=await crearArchivoDriveVacio(nombre,mime,folderId);nuevo=true;}
function papelera(){if(nuevo)fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})}).catch(function(){});}
var r;try{r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+fileId+'?uploadType=media',{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':mime},body:blob});}catch(e){papelera();throw e;}
if(!r.ok)papelera();return r;}
/* ===== Copia local de backup-arbol.json en el disco (solo Archivero) =====
   Escribe en una carpeta del ordenador el mismo contenido que se sube a Drive como backup-arbol.json
   (todos los datos sin filtrar), sin pasar por Google Drive. La carpeta elegida se recuerda en CFG. */
var CFG_BACKUP_LOCAL_HANDLE='backupArbolLocalDirHandle';
var CFG_BACKUP_LOCAL_FECHA='backupArbolLocalUltimaFecha';
function subirArchivoDrive(nombre,contenidoTexto,mimeType,folderId,fileIdExistente){
if(fileIdExistente){
return fetch('https://www.googleapis.com/upload/drive/v3/files/'+fileIdExistente+'?uploadType=media',{
method:'PATCH',
headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':mimeType},
body:contenidoTexto
});
}
var boundary='libroancestros_'+Date.now();
var delimiter='\r\n--'+boundary+'\r\n';
var closeDelim='\r\n--'+boundary+'--';
var metadata={name:nombre,parents:[folderId],mimeType:mimeType};
var multipartBody=delimiter+'Content-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+delimiter+'Content-Type: '+mimeType+'\r\n\r\n'+contenidoTexto+closeDelim;
return fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{
method:'POST',
headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'multipart/related; boundary="'+boundary+'"'},
body:multipartBody
});
}
async function buscarArchivoBackupDrive(){
var folderId=await obtenerCarpetaArbolOficialId(true)||driveRootFolderId;var q="'"+folderId+"' in parents and name='"+DRIVE_BACKUP_FILENAME+"' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime,appProperties)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
return (d.files&&d.files.length)?d.files[0]:null;
}
/* ===== Plan 2 · D2 · Comparar lo local con la copia oficial antes de restaurar =====
   compararLocalConOficial(oficial,local) no cambia nada: devuelve
   {soloLocal:[fichas], soloOficial:n, distintas:n, masRecientesLocal:[fichas], iguales:n}.
   «masRecientesLocal» = fichas que difieren y cuya FechaEdicion local (AAAA-MM-DD) es posterior a la de la oficial:
   son las candidatas a ser ediciones locales sin publicar (FechaEdicion solo tiene el día, así que es una pista,
   no una prueba). No se comparan los campos derivados ni los que empiezan por «_» (los pone bIdx). */
var D2_IGNORAR={FOTO:1,FOTO_FECHA:1,FOTO_RECON:1,FOTO_BASE:1,TIENEFOTO:1,ANOCALC:1,ANOCALC_MOTIVO:1,ANOCALC_DISTANCIA:1,FechaEdicion:1,LUGARCALC:1,LUGARCALC_CONFIANZA:1,LUGARCALC_MOTIVO:1};
function d2Val(v){if(v===null||v===undefined)return '';if(typeof v==='string')return v;if(typeof v==='object'){try{return JSON.stringify(v);}catch(e){return '';}}return String(v);}
function d2Distinta(a,b){
  var k;
  for(k in a){if(!Object.prototype.hasOwnProperty.call(a,k)||D2_IGNORAR[k]||k.charAt(0)==='_')continue;if(d2Val(a[k])!==d2Val(b[k]))return true;}
  for(k in b){if(!Object.prototype.hasOwnProperty.call(b,k)||D2_IGNORAR[k]||k.charAt(0)==='_')continue;if(!Object.prototype.hasOwnProperty.call(a,k)&&d2Val(b[k])!=='')return true;}
  return false;
}
function compararLocalConOficial(oficial,local){
  var t0=arrAhora(),mapa={},i,r={soloLocal:[],soloOficial:0,distintas:0,masRecientesLocal:[],iguales:0};
  for(i=0;i<oficial.length;i++)mapa[String(oficial[i].ID)]=oficial[i];
  var vistos=0;
  for(i=0;i<local.length;i++){
    var l=local[i];if(!l)continue;
    var o=mapa[String(l.ID)];
    if(!o){r.soloLocal.push(l);continue;}
    vistos++;
    if(d2Distinta(l,o)){
      r.distintas++;
      var fl=d2Val(l.FechaEdicion),fo=d2Val(o.FechaEdicion);
      if(fl&&fl>fo)r.masRecientesLocal.push(l);
    }else r.iguales++;
  }
  r.soloOficial=Math.max(0,oficial.length-vistos);
  arrPaso('comparar lo local con la copia oficial (D2)',t0,r.soloLocal.length+' solo locales · '+r.distintas+' distintas');
  return r;
}
/* Descarga un archivo con las fichas completas (sin FOTO) para que no se pierdan al restaurar. Mismo formato de lista
   «personas» que una copia, más los datos de qué es cada grupo. */
function descargarFichasLocalesSinPublicar(cmp){
  var quitar=function(p){var q={};for(var k in p){if(!Object.prototype.hasOwnProperty.call(p,k)||k==='FOTO'||k.charAt(0)==='_')continue;q[k]=p[k];}return q;};
  var ids={},lista=[];
  cmp.soloLocal.concat(cmp.masRecientesLocal).forEach(function(p){var id=String(p.ID);if(!ids[id]){ids[id]=1;lista.push(quitar(p));}});
  var cuando=new Date(),f=cuando.getFullYear()+'-'+String(cuando.getMonth()+1).padStart(2,'0')+'-'+String(cuando.getDate()).padStart(2,'0');
  var paquete={formato:'fichas-locales-sin-publicar',generado:cuando.toISOString(),
    nota:'Fichas de este dispositivo que no estaban en la copia oficial (soloAqui) o que diferían de ella con fecha de edición local posterior (masRecientesAqui). Guardado antes de restaurar la copia oficial.',
    soloAqui:cmp.soloLocal.map(function(p){return String(p.ID);}),masRecientesAqui:cmp.masRecientesLocal.map(function(p){return String(p.ID);}),personas:lista};
  var blob=new Blob([JSON.stringify(paquete)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='fichas-locales-sin-publicar-'+f+'.json';document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(url);},4000);
  return lista.length;
}
/* ===== Plan 2 · D3 · Paquete de diferencias al publicar (solo el Archivero) =====
   Al subir el árbol oficial se guardan, en la misma carpeta ARBOL_OFICIAL de Drive:
   · huellas-arbol.json : {seq, personas, huellas:{ID:huella}} con la huella de cada ficha tal como queda en backup-arbol.json
     (se serializa con el mismo filtro que la copia: sin FOTO, FOTO_FECHA ni campos «_»).
   · diff-arbol-NNNNNN.json : {seq, desdeSeq, personasTotal, borrados:[ID], personas:[fichas completas]} con lo creado o
     cambiado desde la publicación anterior y los IDs borrados. NNNNNN = seq con 6 cifras.
   La primera publicación con este sistema solo crea las huellas (seq 1) y no hay paquete: los dispositivos restauran completo.
   Si no hay cambios, no se crea paquete y el seq no sube. Se conservan los últimos DIF_MAX_PAQUETES paquetes.
   Orden: 1) paquete, 2) huellas, 3) propiedades del backup-arbol.json (seq). Si algo falla, el seq de las propiedades se borra. */
var DIF_PREFIJO='diff-arbol-',DIF_HUELLAS='huellas-arbol.json',DIF_MAX_PAQUETES=40;
function difReemplazo(k,v){if(k==='FOTO'||k==='FOTO_FECHA'||(k.length&&k.charAt(0)==='_'))return undefined;return v;}
function difHuella(txt){
  var h1=0xdeadbeef,h2=0x41c6ce57;
  for(var i=0;i<txt.length;i++){var ch=txt.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);
}
function difNombrePaquete(seq){return DIF_PREFIJO+String(seq).padStart(6,'0')+'.json';}
async function difBuscar(carpetaId,nombre){
  var l=await listarTodosArchivosDrive("'"+carpetaId+"' in parents and name='"+nombre+"' and trashed=false",'id,name');
  return (l&&l.length)?l[0]:null;
}
async function difSubir(carpetaId,nombre,partes){
  var ex=await difBuscar(carpetaId,nombre);
  var r=await subirArchivoDriveBlob(nombre,new Blob(partes,{type:'application/json'}),'application/json',carpetaId,ex?ex.id:null);
  if(!r||!r.ok)throw new Error('Drive respondió '+(r?r.status:'sin respuesta')+' al subir '+nombre);
}
async function difPublicar(carpetaId,alProgreso){
  await textosAsegurar();
  var t0=arrAhora(),N=D.length,i,huellas={},pos={};
  var av=function(m){try{if(alProgreso)alProgreso(m);}catch(e){}};
  for(i=0;i<N;i++){
    var id=String(D[i].ID);huellas[id]=difHuella(JSON.stringify(D[i],difReemplazo));pos[id]=i;
    if(i%4000===3999){av('Calculando las huellas de las fichas ('+(i+1).toLocaleString('es-ES')+' de '+N.toLocaleString('es-ES')+')...');await new Promise(function(r){setTimeout(r,0);});}
  }
  av('Leyendo las huellas de la publicación anterior...');
  var archH=await difBuscar(carpetaId,DIF_HUELLAS),prev=null;
  if(archH){
    prev=await leerArchivoDriveJSON(archH);
    if(!prev||!prev.huellas||typeof prev.seq!=='number')throw new Error('no se pudo leer '+DIF_HUELLAS+' (se conserva tal cual; no se crea paquete)');
  }
  var res={seq:1,primera:!prev,cambiadas:0,borradas:0,paquete:false};
  if(prev){
    var cambiadas=[],borradas=[],ph=prev.huellas,k;
    for(k in huellas){if(ph[k]!==huellas[k])cambiadas.push(k);}
    for(k in ph){if(!Object.prototype.hasOwnProperty.call(huellas,k))borradas.push(k);}
    res.cambiadas=cambiadas.length;res.borradas=borradas.length;res.seq=prev.seq;
    if(cambiadas.length||borradas.length){
      res.seq=prev.seq+1;res.paquete=true;
      av('Guardando el paquete de diferencias '+res.seq+' ('+cambiadas.length.toLocaleString('es-ES')+' fichas, '+borradas.length.toLocaleString('es-ES')+' borradas)...');
      var partes=['{"formato":"diferencias-arbol","seq":'+res.seq+',"desdeSeq":'+prev.seq+',"personasTotal":'+N+',"publicadoEn":'+JSON.stringify(new Date().toISOString())+',"borrados":'+JSON.stringify(borradas)+',"personas":['],B=500;
      for(i=0;i<cambiadas.length;i+=B){
        partes.push((i?',':'')+cambiadas.slice(i,i+B).map(function(id){return JSON.stringify(D[pos[id]],difReemplazo);}).join(','));
        if(i%5000===0)await new Promise(function(r){setTimeout(r,0);});
      }
      partes.push(']}');
      await difSubir(carpetaId,difNombrePaquete(res.seq),partes);
    }
  }
  if(res.primera||res.paquete){
    av('Guardando las huellas de esta publicación...');
    await difSubir(carpetaId,DIF_HUELLAS,['{"formato":"huellas-arbol","seq":'+res.seq+',"personas":'+N+',"publicadoEn":'+JSON.stringify(new Date().toISOString())+',"huellas":',JSON.stringify(huellas),'}']);
  }
  if(res.paquete){
    try{
      var todos=await listarTodosArchivosDrive("'"+carpetaId+"' in parents and trashed=false and name contains '"+DIF_PREFIJO+"'",'id,name');
      for(i=0;i<todos.length;i++){var m=/^diff-arbol-(\d{6})\.json$/.exec(todos[i].name||'');if(m&&parseInt(m[1],10)<=res.seq-DIF_MAX_PAQUETES){try{await eliminarArchivoDriveTrash(todos[i].id);}catch(e){}}}
    }catch(e){}
  }
  arrPaso('paquete de diferencias (D3)',t0,'seq '+res.seq+' · '+res.cambiadas+' cambiadas · '+res.borradas+' borradas');
  return res;
}
/* Lo llaman las dos copias de subirCopiaADrive (cambios.js e index.html) justo después de subir el alias backup-arbol.json.
   Devuelve {error, seq, resumen}; nunca lanza: la publicación ya está hecha y esto solo añade datos de apoyo. */
async function anotarPublicacionArbolOficial(carpetaId,alProgreso){
  var out={error:'',seq:null,resumen:''};
  try{
    if(!esAdministrador())return out;
    var alias=await buscarArchivoBackupDrive();
    var seq=null;
    try{
      var r=await difPublicar(carpetaId,alProgreso);
      seq=r.seq;
      out.resumen=r.primera?'primera publicación con diferencias (los dispositivos restaurarán completo esta vez)':(r.paquete?'paquete de diferencias '+r.seq+': '+r.cambiadas.toLocaleString('es-ES')+' fichas cambiadas o nuevas, '+r.borradas.toLocaleString('es-ES')+' borradas':'sin cambios desde la publicación anterior');
      try{await guardarValorCFG('arbolSeqLocal',seq);await guardarValorCFG('arbolBaseFecha',new Date().toISOString());}catch(e){}
    }catch(e){out.error=(e&&e.message)?e.message:String(e);seq=null;}
    out.seq=seq;
    if(alias)await marcarArbolOficialPublicado(alias.id,D.length,seq);
  }catch(e2){out.error=out.error||((e2&&e2.message)?e2.message:String(e2));}
  return out;
}
/* Plan 2 · D1: al publicar, se anota en el propio backup-arbol.json de Drive (propiedades del archivo, no su contenido)
   cuántas personas lleva y cuándo se publicó, para que cualquier dispositivo compare sin descargar los 149 MB.
   Si falla, no pasa nada: solo faltará el dato hasta la próxima publicación. */
async function marcarArbolOficialPublicado(fileId,personas,seq){
try{
/* seq: número de secuencia del paquete de diferencias (D3). Si es null/undefined se BORRA de las propiedades: así ningún
   dispositivo cree que puede ponerse al día por diferencias con una copia que no trae su paquete. */
var props={personas:String(personas),publicadoEn:new Date().toISOString(),seq:(seq===null||seq===undefined)?null:String(seq)};
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({appProperties:props})});
return r.ok;
}catch(e){return false;}
}
/* ===== Plan 2 · D4 · Poner un dispositivo al día aplicando los paquetes de diferencias =====
   El dispositivo recuerda en CFG de qué publicación viene: «arbolSeqLocal» (nº de secuencia) y «arbolBaseFecha» (cuándo se
   publicó). Lo anotan la restauración completa (index.html) y la publicación del Archivero (anotarPublicacionArbolOficial).
   d4Preparar() NO toca nada: decide el modo y calcula qué se aplicaría.
     · 'alDia'       : la secuencia del dispositivo es la de la copia oficial.
     · 'diferencias' : se pueden aplicar los paquetes seqLocal+1 … seqOficial.
     · 'completo'    : hay que restaurar la copia completa (con el aviso de D2). Motivos: el dispositivo no sabe su secuencia,
                       la copia oficial no trae secuencia, falta un paquete o no encadena, hay más de D4_MAX_PAQUETES pendientes
                       o la suma de personas no cuadra.
   Reglas al aplicar: la ficha oficial sustituye a la local, SALVO que la local tenga una edición sin enviar; en ese caso se
   conserva y se avisa. «Edición sin enviar» = un registro propio PENDIENTE en el Registro de cambios (Cronistas); en el
   dispositivo del Archivero, que edita directamente y no deja registro, se usa la FechaEdicion posterior al día de la última
   actualización (solo tiene el día: es una pista). Las fotos locales (FOTO, FOTO_FECHA) nunca se tocan.
   Aplicar un paquete es sustituir o borrar fichas por ID, así que repetirlo no hace daño. */
var D4_MAX_PAQUETES=30,d4EnCurso=false;
function d4Dia(iso){var d=new Date(iso);if(!iso||isNaN(d.getTime()))return '';return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function d4NombreFicha(p){try{var n=[p.NOMBRE,p.APELLIDO1,p.APELLIDO2].filter(function(x){return x&&String(x).trim();}).join(' ').trim();return n||'sin nombre';}catch(e){return 'sin nombre';}}
/* Datos de la publicación que Drive anota en las propiedades del backup-arbol.json (D1 y D3). */
function d4LeerPropiedades(archivo){
  var pr=(archivo&&archivo.appProperties)||{},seq=parseInt(pr.seq,10),per=parseInt(pr.personas,10);
  return {seq:isNaN(seq)?null:seq,personas:isNaN(per)?null:per,publicadoEn:pr.publicadoEn||(archivo&&archivo.modifiedTime)||null};
}
/* Anota de qué publicación viene este dispositivo. seq null/indefinido = no se sabe (se restaurará completo la próxima vez). */
async function d4GuardarBase(seq,publicadoEn){
  var ok=(typeof seq==='number'&&!isNaN(seq));
  await guardarValorCFG('arbolSeqLocal',ok?seq:null);
  await guardarValorCFG('arbolBaseFecha',ok?(publicadoEn||null):null);
}
async function d4Preparar(alProgreso){
  var t0=arrAhora(),av=function(m){try{if(alProgreso)alProgreso(m);}catch(e){}};
  var plan={modo:'completo',motivo:'',seqLocal:null,seqOficial:null,publicadoEn:null,modificadoEn:null,paquetes:0,bytes:0,
            nuevas:0,cambiadas:0,iguales:0,borradas:0,borradasConservadas:0,conservadas:[],personasOficial:null,_aplicar:null};
  var completo=function(m){plan.modo='completo';plan.motivo=m;plan._aplicar=null;arrPaso('poner al día (D4): restaurar completo',t0,m);return plan;};
  if(!Array.isArray(D)||!D.length)return completo('este dispositivo no tiene el árbol guardado');
  var seqLocal=await leerValorCFG('arbolSeqLocal'),baseDia=d4Dia(await leerValorCFG('arbolBaseFecha'));
  av('Comprobando la copia oficial en Drive...');
  var archivo=await buscarArchivoBackupDrive();
  if(!archivo)return completo('todavía no hay copia oficial en Drive');
  var of=d4LeerPropiedades(archivo);
  plan.seqLocal=(typeof seqLocal==='number'&&!isNaN(seqLocal))?seqLocal:null;plan.seqOficial=of.seq;plan.publicadoEn=of.publicadoEn;plan.modificadoEn=archivo.modifiedTime||null;
  if(of.seq===null)return completo('la copia oficial no trae número de secuencia (se publicó sin paquete de diferencias)');
  if(plan.seqLocal===null)return completo('este dispositivo aún no sabe de qué publicación viene');
  if(plan.seqLocal===of.seq){plan.modo='alDia';arrPaso('poner al día (D4): ya al día',t0,'seq '+of.seq);return plan;}
  if(plan.seqLocal>of.seq)return completo('este dispositivo va por delante de la copia oficial (secuencia '+plan.seqLocal+' frente a '+of.seq+')');
  var pend=of.seq-plan.seqLocal;plan.paquetes=pend;
  if(pend>D4_MAX_PAQUETES)return completo('hay '+pend+' paquetes pendientes y el máximo para actualizar por diferencias es '+D4_MAX_PAQUETES);
  var carpetaId=await obtenerCarpetaArbolOficialId(true);
  if(!carpetaId)return completo('no se encontró la carpeta ARBOL_OFICIAL');
  av('Buscando los paquetes de diferencias...');
  var lista=await listarTodosArchivosDrive("'"+carpetaId+"' in parents and trashed=false and name contains '"+DIF_PREFIJO+"'",'id,name,size'),porSeq={},s,i;
  lista.forEach(function(f){var m=/^diff-arbol-(\d{6})\.json$/.exec(f.name||'');if(m)porSeq[parseInt(m[1],10)]=f;});
  var faltan=[];
  for(s=plan.seqLocal+1;s<=of.seq;s++){if(!porSeq[s])faltan.push(s);}
  if(faltan.length)return completo((faltan.length>1?'faltan los paquetes ':'falta el paquete ')+faltan.slice(0,6).join(', ')+(faltan.length>6?'…':''));
  var paquetes=[];
  for(s=plan.seqLocal+1;s<=of.seq;s++){
    av('Descargando el paquete '+(s-plan.seqLocal)+' de '+pend+'...');
    var pk=await leerArchivoDriveJSON(porSeq[s]);
    if(!pk||pk.formato!=='diferencias-arbol'||pk.seq!==s||pk.desdeSeq!==s-1||!Array.isArray(pk.personas)||!Array.isArray(pk.borrados)||typeof pk.personasTotal!=='number')
      return completo('el paquete '+s+' no se puede leer o no encadena con el anterior');
    plan.bytes+=parseInt(porSeq[s].size,10)||0;paquetes.push(pk);
  }
  var ultimo=paquetes[paquetes.length-1];plan.personasOficial=ultimo.personasTotal;
  if(of.personas!==null&&of.personas!==ultimo.personasTotal)
    return completo('el nº de personas anotado en la copia oficial ('+of.personas.toLocaleString('es-ES')+') no coincide con el del último paquete ('+ultimo.personasTotal.toLocaleString('es-ES')+')');
  /* Los paquetes se funden en orden: lo último que diga alguno manda (una ficha borrada y creada de nuevo vuelve a existir). */
  var nuevoPorId={},borrar={},k;
  paquetes.forEach(function(pk){
    pk.borrados.forEach(function(id){id=String(id);delete nuevoPorId[id];borrar[id]=1;});
    pk.personas.forEach(function(p){if(!p||p.ID===undefined||p.ID===null)return;var id=String(p.ID);p.ID=id;nuevoPorId[id]=p;delete borrar[id];});
  });
  /* Ediciones locales sin enviar */
  var admin=esAdministrador(),usuario=(googleIdentidad&&(googleIdentidad.name||googleIdentidad.email))||'',pendPorId={};
  av('Comprobando tus cambios pendientes...');
  try{await refrescarCambiosDesdeDrive();}
  catch(eReg){if(!admin)return completo('no se pudo leer el registro de cambios para comprobar tus ediciones pendientes');}
  (CAMBIOS_CACHE||[]).forEach(function(c){if(c&&c.estado==='pendiente'&&usuario&&c.usuario===usuario){var id=String(c.personaId);(pendPorId[id]=pendPorId[id]||{})[c.tipo]=1;}});
  var motivoEdicion=function(id,local){
    if(pendPorId[id])return 'tiene un cambio tuyo pendiente de revisión';
    if(admin&&baseDia){var fl=d2Val(local.FechaEdicion);if(fl&&fl>baseDia)return 'editada aquí después de la última actualización';}
    return '';
  };
  await textosAsegurar(); /* solo aquí hacen falta los textos locales (para comparar fichas); antes se cargaban siempre, incluso al restaurar completo */
  var aplicar=[],borrarOk=[],nuevas=0;
  for(k in nuevoPorId){
    var nueva=nuevoPorId[k],local=PI[k];
    if(!local){
      if(pendPorId[k]&&pendPorId[k].eliminar){plan.conservadas.push({id:k,nombre:d4NombreFicha(nueva),motivo:'la has eliminado tú y está pendiente de revisión'});continue;}
      aplicar.push(nueva);nuevas++;continue;
    }
    if(!d2Distinta(local,nueva)){plan.iguales++;continue;}
    var mo=motivoEdicion(k,local);
    if(mo){plan.conservadas.push({id:k,nombre:d4NombreFicha(local),motivo:mo});continue;}
    aplicar.push(nueva);plan.cambiadas++;
  }
  for(k in borrar){
    var l2=PI[k];if(!l2)continue;
    var mo2=motivoEdicion(k,l2);
    if(mo2){plan.conservadas.push({id:k,nombre:d4NombreFicha(l2),motivo:mo2+' y la copia oficial la ha borrado'});plan.borradasConservadas++;continue;}
    borrarOk.push(k);
  }
  plan.nuevas=nuevas;plan.borradas=borrarOk.length;
  /* La suma de personas debe cuadrar con la copia oficial, contando lo que el dispositivo tiene de más o de menos por sus propios
     cambios pendientes: fichas creadas aquí (aún no oficiales), fichas borradas por la oficial que se conservan, y fichas
     oficiales que aquí se han eliminado (pendiente de revisión). */
  var crearLocal=0,elimAusentes=0,idp;
  for(idp in pendPorId){
    if(pendPorId[idp].crear&&PI[idp]&&!nuevoPorId[idp])crearLocal++;
    if(pendPorId[idp].eliminar&&!PI[idp]&&!borrar[idp])elimAusentes++;
  }
  var finalCount=D.length+nuevas-borrarOk.length,esperado=ultimo.personasTotal+crearLocal+plan.borradasConservadas-elimAusentes;
  if(finalCount!==esperado)
    return completo('la suma de personas no cuadra: tras aplicar los paquetes este dispositivo tendría '+finalCount.toLocaleString('es-ES')+' y debería tener '+esperado.toLocaleString('es-ES')+' (la copia oficial tiene '+ultimo.personasTotal.toLocaleString('es-ES')+')');
  plan.modo='diferencias';plan._aplicar={aplicar:aplicar,borrar:borrarOk};
  arrPaso('poner al día (D4): plan',t0,pend+' paquetes · '+nuevas+' nuevas · '+plan.cambiadas+' cambiadas · '+borrarOk.length+' borradas · '+plan.conservadas.length+' conservadas');
  return plan;
}
/* Aplica el plan de d4Preparar. Si algo falla al guardar, deja la memoria como estaba y relanza el error (la secuencia no avanza). */
async function d4Aplicar(plan,alProgreso){
  var t0=arrAhora(),ap=plan&&plan._aplicar;
  if(!ap||plan.modo!=='diferencias')throw new Error('plan de actualización no válido');
  var Dantes=D.slice(),pos={},i,ids=[],nuevos=[],borr={};
  try{
    for(i=0;i<D.length;i++)pos[String(D[i].ID)]=i;
    ap.aplicar.forEach(function(f){
      var id=f.ID,loc=PI[id];
      f.FOTO=(loc&&loc.FOTO)||'';f.FOTO_FECHA=(loc&&loc.FOTO_FECHA)||'';
      marcarTieneFoto(f);
      if(pos[id]!==undefined)D[pos[id]]=f;else nuevos.push(f);
      ids.push(id);
    });
    nuevos.forEach(function(f){D.push(f);});
    ap.borrar.forEach(function(id){borr[id]=1;ids.push(id);});
    if(ap.borrar.length)D=D.filter(function(p){return !borr[String(p.ID)];});
    bIdx(D);
    try{if(alProgreso)alProgreso('Guardando '+ids.length.toLocaleString('es-ES')+' ficha(s) en este dispositivo...');}catch(e){}
    await sPersonas(ids);
    await d4GuardarBase(plan.seqOficial,plan.publicadoEn);
  }catch(err){
    D=Dantes;bIdx(D);
    throw err;
  }
  arrPaso('poner al día (D4): aplicar',t0,ids.length+' fichas tocadas · seq '+plan.seqOficial);
  return {tocadas:ids.length,nuevas:plan.nuevas,cambiadas:plan.cambiadas,borradas:plan.borradas,conservadas:plan.conservadas.length};
}
/* Lista SOLO los archivos de la carpeta ARBOL_OFICIAL cuyo nombre encaja exactamente con
   backup-arbol-AAAA-MM-DD.json. El filtro "name contains" de la consulta a Drive es
   solo una preselección para no traer archivos irrelevantes; la comprobación real
   (punto 18/19/51 del informe) es la del regex ancla, aplicada aquí en JS. */
async function listarBackupsHistoricosDrive(){
var folderId=await obtenerCarpetaArbolOficialId(true);
if(!folderId)return[];
var q="'"+folderId+"' in parents and name contains '"+BACKUP_HISTORICO_PREFIJO+"' and trashed=false";
var archivos=await listarTodosArchivosDrive(q,'id,name,mimeType,modifiedTime');
return archivos.filter(function(f){return esNombreBackupHistorico(f.name);});
}
/* Elimina (a la papelera) un archivo de Drive. Se usa exclusivamente tras haber
   verificado, con esNombreBackupHistorico(), que el archivo es realmente una copia
   histórica del conjunto de backups — nunca se llama a ciegas sobre un fileId. */
async function eliminarArchivoDriveTrash(fileId){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId,{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondio '+r.status+' al eliminar la copia antigua');
return true;
}
/* ----- Lectura (Archivero) ----- */
async function listarArchivosConexionesDrive(folderId){
var out=[],pageToken='';
do{
var q="'"+folderId+"' in parents and trashed=false and mimeType!='application/vnd.google-apps.folder'";
var url='https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=nextPageToken,files(id,name)&pageSize=1000&spaces=drive'+(pageToken?'&pageToken='+encodeURIComponent(pageToken):'');
var r=await fetch(url,{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al listar CONEXIONES');
var d=await r.json();
(d.files||[]).forEach(function(f){out.push(f);});
pageToken=d.nextPageToken||'';
}while(pageToken);
return out;
}
async function descargarConexionesAntiguasDrive(){
var folderDatos=await obtenerCarpetaDatosId(false).catch(function(){return null;});
if(!folderDatos)return [];
var f=await obtenerArchivoEnDrivePorNombre(CONEXIONES_ARCHIVO_ANTIGUO,folderDatos);
if(!f)return [];
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)return [];
var x=await r.json().catch(function(){return null;});
return (x&&Array.isArray(x.conexiones))?x.conexiones:[];
}


/* ===== PASO 5a: identidad, usuarios y constantes de Google (movidos tal cual desde index.html) =====
   Lo mínimo para que cualquier página (index.html, index_control.html) conecte con Google, sepa quién eres y qué perfil tienes. */
/* ===== GOOGLE DRIVE (documentos) =====
1) Crea un proyecto en Google Cloud, activa la API de Drive y crea un Client ID de OAuth (tipo "Aplicación web").
2) Añade aquí abajo tu Client ID, sustituyendo el texto de ejemplo.
3) Añade como "origen autorizado de JavaScript" la URL exacta desde la que abras este archivo (ej: https://tuusuario.github.io). */
var GOOGLE_CLIENT_ID='281185555255-guasmuc8muuumetlqsbl2elma3vqpbc6.apps.googleusercontent.com';
/* DEFAULT_DRIVE_ROOT_FOLDER_ID está en nucleo.js */
/* Carpeta ancla común: aquí se guarda la configuración de la raíz para que todos
   los Cronistas, desde cualquier navegador/dispositivo, utilicen la misma. */
var DRIVE_CONFIG_ANCHOR_FOLDER_ID=DEFAULT_DRIVE_ROOT_FOLDER_ID;
var DRIVE_ROOT_CONFIG_FILENAME='config-documentos.json';
var DRIVE_SCOPE='https://www.googleapis.com/auth/drive email profile';
/* ===== TAREA 1: COPIAS BLINDADAS EN DRIVE =====
   Destino secundario protegido para las copias fechadas (fuera de FOTO/DOCUMENTOS).
   El folderId queda fijado explícitamente en el código (no se busca por nombre) y su
   protección real (que Eduardo no pueda escribir/borrar ahí) se configura en los
   permisos de Google Drive, no en este archivo. Este destino es independiente de
   driveRootFolderId y NUNCA se modifica automáticamente por otras funciones de la app. */
/* ===== TAREA: DOS CARPETAS SEPARADAS EN LUGAR DE "Seguridad_json_datos" =====
   ARBOL_OFICIAL: backup-arbol.json (alias de restauración), las copias fechadas
   backup-arbol-AAAA-MM-DD.json, y usuarios.json.
   Datos: anos-calculados.json, cambios-arbol.json e ids-reservados.json.
   Igual que DOCUMENTOS/FOTO, ambas se localizan por nombre dentro de la carpeta
   raíz configurada (driveRootFolderId) y se crean solas la primera vez que hacen
   falta, sin necesidad de prepararlas a mano ni de fijar un ID en el código. */
var DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE='ARBOL_OFICIAL';
/* Carpeta CONEXIONES: la única donde el perfil Guardián tiene permiso de editor (para anotar su propia
   conexión). Así DATOS, FOTO y DOCUMENTOS siguen siendo de solo lectura para el Guardián. */
var DRIVE_CONEXIONES_FOLDER_NOMBRE='CONEXIONES';
async function obtenerCarpetaArbolOficialId(crear){
if(driveArbolOficialFolderId)return driveArbolOficialFolderId;
if(!driveRootFolderId)return null;
var q="'"+driveRootFolderId+"' in parents and name='"+DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveArbolOficialFolderId=d.files[0].id;return driveArbolOficialFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE,parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta '+DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE);
var dc=await rc.json();
driveArbolOficialFolderId=dc.id;
return driveArbolOficialFolderId;
}
async function obtenerCarpetaConexionesId(crear){
if(driveConexionesFolderId)return driveConexionesFolderId;
if(!driveRootFolderId)return null;
var q="'"+driveRootFolderId+"' in parents and name='"+DRIVE_CONEXIONES_FOLDER_NOMBRE+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveConexionesFolderId=d.files[0].id;return driveConexionesFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:DRIVE_CONEXIONES_FOLDER_NOMBRE,parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta '+DRIVE_CONEXIONES_FOLDER_NOMBRE);
var dc=await rc.json();
driveConexionesFolderId=dc.id;
return driveConexionesFolderId;
}
/* ===== IDENTIDAD DE GOOGLE PARA EL REGISTRO DE CAMBIOS (punto 17) ===== */
var googleIdentidad=null;
/* {email,name,picture} de la sesión actual, o null */
/* ===== MEJORA: persistencia de la sesión de Drive entre recargas =====
   Antes, driveAccessToken solo vivía en una variable de JavaScript: al recargar
   la página, cerrar la pestaña o que el sistema descargara la app en segundo
   plano (frecuente en móviles), la sesión desaparecía sin aviso y había que
   volver a conectar desde cero, aunque el token de Google seguía siendo válido.
   Ahora se guarda en localStorage (sigue caducando a los ~58 min por diseño de
   Google; esto no cambia esa caducidad, solo evita perder una sesión todavía
   válida por el simple hecho de recargar o reabrir la app). */
var DRIVE_SESSION_KEY='libroAncestros_driveSession_v1';
var huboSesionDriveActiva=false,_ultimoAvisoProactivoTs=0;
/* ===== MEJORA: "quién soy" recordado, separado del token de acceso a Drive =====
   El token de acceso de Google caduca a la hora (~58 min) y, al no haber
   refresh_token en este tipo de conexión, renovarlo casi siempre exige volver
   a pasar por la pantalla de Google. Eso NO debería impedir ver los datos que
   ya están guardados en este dispositivo: para poder mostrarlos (o filtrarlos
   según quién eres) solo hace falta saber "quién eres", no tener el token vivo
   en ese instante. Por eso se guarda la identidad (email/nombre) por separado,
   con una validez mucho más larga (30 días), y se restaura al abrir la app
   aunque el token ya haya caducado. Reconectar con Google solo hace falta
   para: la primera vez, pasados esos 30 días, o para leer/guardar algo nuevo
   en Drive (subir foto, guardar ficha, etc.), que sí necesita un token válido. */
var IDENTIDAD_RECORDADA_KEY='libroAncestros_identidadRecordada_v1';
var IDENTIDAD_RECORDADA_DIAS=30;
function guardarIdentidadRecordada(){
if(!googleIdentidad||!googleIdentidad.email)return;
try{localStorage.setItem(IDENTIDAD_RECORDADA_KEY,JSON.stringify({identidad:googleIdentidad,guardadoEn:Date.now()}));}catch(e){}
}
function borrarIdentidadRecordada(){try{localStorage.removeItem(IDENTIDAD_RECORDADA_KEY);}catch(e){}}
function restaurarIdentidadRecordada(){
try{
var raw=localStorage.getItem(IDENTIDAD_RECORDADA_KEY);
if(!raw)return false;
var s=JSON.parse(raw);
if(!s||!s.identidad||!s.identidad.email||!s.guardadoEn)return false;
if(Date.now()-s.guardadoEn>IDENTIDAD_RECORDADA_DIAS*24*60*60*1000){localStorage.removeItem(IDENTIDAD_RECORDADA_KEY);return false;}
if(!googleIdentidad)googleIdentidad=s.identidad; /* si ya hay una identidad fresca (token válido), esa manda */
return true;
}catch(e){return false;}
}
var ADMIN_EMAIL=atob('bWVsZWlybzIwMTRAZ21haWwuY29t'); /* codificado para que no lo recojan los rastreadores */
/* ===== PRUEBA TEMPORAL DE DIAGNÓSTICO (quitar cuando se confirme la causa) =====
   Con esto en true, obtenerIdentidadGoogle() YA NO expulsa ni revoca el
   token a una cuenta de Google válida solo porque no aparezca (todavía)
   en usuarios.json. Se deja pasar a cualquiera: se conecta a Drive, se
   guarda la identidad y se sigue con la carga normal del árbol. Lo único
   que decide qué ve cada uno sigue siendo tipoUsuarioActual()/
   puedeVerPersona() más abajo, que YA trataba "sin tipo reconocido" igual
   que "sin conexión a Google": solo personas fallecidas visibles, nada
   editable. Así se puede comprobar con una cuenta nueva si el problema
   real es que cargarUsuarios() no llega a leer bien usuarios.json a
   tiempo (carpeta compartida pero lectura fallando) o si de verdad la
   cuenta no está en la lista. Volver a false para restaurar el filtro.*/
var MODO_PRUEBA_ACCESO=false;
/* ===== USUARIOS (modelo unificado: email + tipo + ficha vinculada) =====
   Un único archivo en Drive, usuarios.json, sustituye a los dos antiguos
   ("usuarios-autorizados.json" con la lista de emails, y "vinculo-fichas.json"
   con el email->ficha): { formato, version, fecha, usuarios:[{email,tipo,fichaId}] }
   tipo: 'administrador' | 'colaborador' | 'amigo'.
   IMPORTANTE (aviso honesto): esto es un filtro "blando" del lado del
   navegador, no una barrera de seguridad real de servidor. Cualquier
   persona con conocimientos técnicos podría saltárselo editando el
   código en las herramientas de desarrollador de su navegador. Sirve
   para evitar accesos accidentales o de curiosos que encuentren el
   enlace, no para proteger datos frente a alguien decidido a acceder
   sin permiso.
   Roles:
   - Archivero (ADMIN_EMAIL, siempre fijo): ve y edita todo, sin
     restricción.
   - Cronista: ve todo el árbol principal de la familia, más las ramas
     de "Amigos" que él mismo haya vinculado a su propia ficha. NO ve las
     ramas de Amigos que otros Cronistas hayan vinculado a las suyas.
   - amigo: ve únicamente su propio árbol (la rama familiar conectada por
     parentesco de sangre/matrimonio a su propia ficha), nada más.
   Si "usuarios.json" todavía no existe en Drive, se migra automáticamente
   la primera vez desde los dos archivos antiguos (que no se borran, quedan
   como copia de la migración). */
var USUARIOS_ARCHIVO='usuarios.json';
var USUARIOS_AUTORIZADOS_ARCHIVO_LEGADO='usuarios-autorizados.json';
var VINCULO_FICHAS_ARCHIVO_LEGADO='vinculo-fichas.json';
var USUARIOS_AUTORIZADOS_DEFECTO=[ADMIN_EMAIL]; /* el resto de cuentas vive solo en usuarios.json (Drive) */
var usuariosCache=null;
/* array de {email,tipo,fichaId} o null si aún no se ha cargado */
/* ===== MEJORA: perfil (tipo+fichaId) recordado en el dispositivo, para poder
   aplicar el filtro por perfil (Archivero/Cronista/Allegado) SIN
   conexión, igual que ya se hacía con la identidad (email). Antes,
   usuariosCache solo vivía en memoria durante la sesión: al abrir la app de
   nuevo (que arranca siempre desconectada) quedaba en null hasta la próxima
   conexión, así que un Cronista o un amigo sin conexión veía lo mismo que
   "sin conexión a Google" (solo fallecidos), aunque su identidad sí estuviera
   recordada. Ahora se guarda también una copia de la lista de usuarios en
   este dispositivo (misma caducidad de 30 días que la identidad), y se
   actualiza cada vez que se lee usuarios.json de Drive con éxito (es decir,
   cada vez que alguien se conecta desde este aparato). */
var USUARIOS_CACHE_KEY='libroAncestros_usuariosCache_v1';
var USUARIOS_CACHE_DIAS=30;
function guardarUsuariosCacheLocal(){
if(!usuariosCache)return;
try{localStorage.setItem(USUARIOS_CACHE_KEY,JSON.stringify({usuarios:usuariosCache,guardadoEn:Date.now()}));}catch(e){}
}
function restaurarUsuariosCacheLocal(){
try{
var raw=localStorage.getItem(USUARIOS_CACHE_KEY);
if(!raw)return false;
var s=JSON.parse(raw);
if(!s||!Array.isArray(s.usuarios)||!s.guardadoEn)return false;
if(Date.now()-s.guardadoEn>USUARIOS_CACHE_DIAS*24*60*60*1000){localStorage.removeItem(USUARIOS_CACHE_KEY);return false;}
if(!usuariosCache)usuariosCache=s.usuarios; /* si ya hay una lista fresca (recién leída de Drive), esa manda */
return true;
}catch(e){return false;}
}
function normalizarTipoUsuario(t){
t=String(t||'').trim().toLowerCase();
if(t==='administrador'||t==='admin')return 'administrador';
if(t==='amigo')return 'amigo';
if(t==='lector')return 'lector';
return 'colaborador';
}
/* Migra desde los dos archivos antiguos (solo se usa si usuarios.json aún
   no existe): cada email de usuarios-autorizados.json pasa a ser un
   Cronista (o Archivero si es ADMIN_EMAIL), con la fichaId que
   tuviera en vinculo-fichas.json, si tenía alguna. */
async function migrarUsuariosDesdeFormatoAntiguo(){
var lista=[];
var fLegado=await obtenerArchivoEnDrivePorNombre(USUARIOS_AUTORIZADOS_ARCHIVO_LEGADO);
var xLegado=await leerArchivoDriveJSON(fLegado);
var emails=(xLegado&&Array.isArray(xLegado.usuarios)&&xLegado.usuarios.length)?xLegado.usuarios.map(function(e){return String(e).trim().toLowerCase();}):USUARIOS_AUTORIZADOS_DEFECTO.slice();
var fVinc=await obtenerArchivoEnDrivePorNombre(VINCULO_FICHAS_ARCHIVO_LEGADO);
var xVinc=await leerArchivoDriveJSON(fVinc);
var vinculos={};
if(xVinc&&xVinc.vinculos&&typeof xVinc.vinculos==='object'){
Object.keys(xVinc.vinculos).forEach(function(email){
var e=String(email).trim().toLowerCase();
var id=xVinc.vinculos[email];
if(e&&id!=null&&String(id).trim()!=='')vinculos[e]=String(id).trim();
});
}
emails.forEach(function(email){
if(!email)return;
lista.push({email:email,tipo:(email===ADMIN_EMAIL.toLowerCase())?'administrador':'colaborador',fichaId:vinculos[email]||null});
});
if(lista.every(function(u){return u.email!==ADMIN_EMAIL.toLowerCase();})){
lista.unshift({email:ADMIN_EMAIL.toLowerCase(),tipo:'administrador',fichaId:null});
}
return lista;
}
async function cargarUsuarios(forzar){
if(usuariosCache&&!forzar)return usuariosCache;
try{
var carpetaUsuarios=await obtenerCarpetaArbolOficialId(true);
var f=await obtenerArchivoEnDrivePorNombre(USUARIOS_ARCHIVO,carpetaUsuarios);
if(f){
var x=await leerArchivoDriveJSON(f);
if(x&&Array.isArray(x.usuarios)){
usuariosCache=x.usuarios.map(function(u){
return {email:String(u.email||'').trim().toLowerCase(),tipo:normalizarTipoUsuario(u.tipo),fichaId:(u.fichaId!=null&&String(u.fichaId).trim()!=='')?String(u.fichaId).trim():null};
}).filter(function(u){return !!u.email;});
invalidarCachePersonasVisibles();
guardarUsuariosCacheLocal(); /* leído de Drive con éxito: se actualiza la copia recordada en este aparato */
return usuariosCache;
}
}
var migrada=await migrarUsuariosDesdeFormatoAntiguo();
usuariosCache=migrada;
invalidarCachePersonasVisibles();
guardarUsuariosCacheLocal();
try{await guardarUsuarios(usuariosCache);}catch(eGuardar){/* si falla el guardado, se sigue usando en memoria y se reintenta luego */}
return usuariosCache;
}catch(err){
/* No se pudo leer usuarios.json de Drive (sin conexión, sin permiso todavía,
   etc.): antes de recurrir a la lista por defecto (que no conserva tipo ni
   fichaId reales), se intenta primero la última copia buena que se guardó en
   este dispositivo la última vez que sí hubo conexión. */
if(restaurarUsuariosCacheLocal())return usuariosCache;
usuariosCache=USUARIOS_AUTORIZADOS_DEFECTO.map(function(email){return {email:email,tipo:(email===ADMIN_EMAIL.toLowerCase())?'administrador':'colaborador',fichaId:null};});
invalidarCachePersonasVisibles();
return usuariosCache;
}
}
async function guardarUsuarios(lista){
var limpia=(lista||[]).map(function(u){
return {email:String(u.email||'').trim().toLowerCase(),tipo:normalizarTipoUsuario(u.tipo),fichaId:(u.fichaId!=null&&String(u.fichaId).trim()!=='')?String(u.fichaId).trim():null};
}).filter(function(u){return !!u.email;});
var contenido=JSON.stringify({formato:'Libro de los Ancestros - usuarios',version:1,fecha:new Date().toISOString(),usuarios:limpia});
var carpetaUsuarios=await obtenerCarpetaArbolOficialId(true);
var existente=await obtenerArchivoEnDrivePorNombre(USUARIOS_ARCHIVO,carpetaUsuarios);
var r=await subirArchivoDrive(USUARIOS_ARCHIVO,contenido,'application/json',carpetaUsuarios,existente?existente.id:null);
if(!r.ok)throw new Error('Drive respondió '+r.status);
usuariosCache=limpia;
invalidarCachePersonasVisibles();
guardarUsuariosCacheLocal();
}
function usuarioPorEmail(email){
if(!email||!usuariosCache)return null;
var e=String(email).trim().toLowerCase();
for(var i=0;i<usuariosCache.length;i++){if(usuariosCache[i].email===e)return usuariosCache[i];}
return null;
}
function esUsuarioAutorizado(email){
if(!email)return false;
var e=String(email).trim().toLowerCase();
if(e===ADMIN_EMAIL.toLowerCase())return true;
return !!usuarioPorEmail(e);
}
function tipoDeEmail(email){
if(!email)return null;
var e=String(email).trim().toLowerCase();
if(e===ADMIN_EMAIL.toLowerCase())return 'administrador';
var u=usuarioPorEmail(e);
return u?u.tipo:null;
}
/* ===== VISIBILIDAD: qué personas puede ver cada usuario, según su tipo =====
   - Archivero: ve todo, sin restricción.
   - Cronista: ve todo el "árbol principal" (la componente conexa más
     grande, unida por parentesco de sangre/matrimonio), más cualquier rama
     de Amigos que él mismo haya vinculado a su propia ficha. NO ve las
     ramas de Amigos vinculadas por OTROS Cronistas a las suyas.
   - amigo: ve únicamente su propio árbol: la componente conexa por
     parentesco de sangre/matrimonio que contiene su propia ficha.
   El campo AMIGOS es el único puente entre dos componentes que, por
   parentesco puro, estarían desconectadas; por eso basta con calcular las
   componentes conexas usando solo vecinosParentesco (nunca AMIGOS) para
   saber qué es "árbol principal" y qué es una rama traída por alguien.
   Esta es la única función que debe usarse en toda la aplicación para
   decidir si una persona puede mostrarse/buscarse/abrirse. */
var __cacheComponentes=null;
/* {clave,indice,tamanos,principal} o null */
var __cachePersonasVisiblesAmigo=null;
function invalidarCachePersonasVisibles(){__cacheComponentes=null;__cachePersonasVisiblesAmigo=null;}
function guardarCarpetaDocumentos(){return new Promise(function(res,rej){var tx=db.transaction(CFG,'readwrite');tx.objectStore(CFG).put({id:'driveRootFolderId',valor:driveRootFolderId});tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};});}
var CONEXIONES_PREFIJO='conexion-';
function nombreArchivoConexion(email){
return CONEXIONES_PREFIJO+String(email||'').trim().toLowerCase().replace(/[^a-z0-9@._+-]/g,'_')+'.json';
}
async function registrarConexion(){
if(!googleIdentidad||!googleIdentidad.email)return;
var email=googleIdentidad.email;
try{
if(sessionStorage.getItem('conexionRegistrada')===email)return;
sessionStorage.setItem('conexionRegistrada',email);
}catch(e){}
if(!driveRootFolderId||!tokenDriveValido())return;
var conExito=false;
/* Mientras dura la anotación, el cortafuegos del Guardián deja pasar la escritura; Drive solo
   se la permite dentro de CONEXIONES, así que no puede aprovecharlo para tocar nada más. */
window.__conexionEscribiendo=(window.__conexionEscribiendo||0)+1;
try{
var folderId=await obtenerCarpetaConexionesId(esAdministrador());
if(!folderId){console.warn('Registro de conexiones: la carpeta CONEXIONES aún no existe o no está compartida.');return;}
var nombreArchivo=nombreArchivoConexion(email);
var existente=await obtenerArchivoEnDrivePorNombre(nombreArchivo,folderId);
var previo=null;
if(existente){
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+existente.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.ok){try{previo=await r.json();}catch(e2){previo=null;}}
}
var ahora=new Date().toISOString();
var totalPrevio=(previo&&Number(previo.total)>0)?Number(previo.total):0;
var registro={formato:'Libro de los Ancestros - conexion',version:2,email:email,nombre:googleIdentidad.name||(previo&&previo.nombre)||'',primera:(previo&&previo.primera)||ahora,ultima:ahora,total:totalPrevio+1};
var resp=await subirArchivoDrive(nombreArchivo,JSON.stringify(registro),'application/json',folderId,existente?existente.id:null);
if(resp&&resp.ok)conExito=true;
else console.warn('No se pudo anotar el registro de conexiones (Drive respondió '+(resp&&resp.status)+')');
}catch(err){
console.warn('No se pudo anotar el registro de conexiones:',err&&err.message);
}finally{
window.__conexionEscribiendo=Math.max(0,(window.__conexionEscribiendo||0)-1);
/* Si no se pudo anotar, se permite reintentarlo en la próxima reconexión de esta pestaña. */
if(!conExito){try{if(sessionStorage.getItem('conexionRegistrada')===email)sessionStorage.removeItem('conexionRegistrada');}catch(e3){}}
}
}


/* ===== PASO 5b-1: capa del árbol (nombres, fechas, alcance por perfil, índice bIdx, avatares), movida tal cual desde index.html =====
   Permite que index_control.html cargue el árbol local y aplique el mismo alcance por perfil que el Libro. */
function fichaVinculadaDeEmail(email){
if(!email)return null;
var u=usuarioPorEmail(String(email).trim().toLowerCase());
return u?(u.fichaId||null):null;
}
function miFichaId(){
if(!googleIdentidad||!googleIdentidad.email)return null;
return fichaVinculadaDeEmail(googleIdentidad.email);
}
/* ===== AMIGOS: campo propio (no parentesco), simétrico, visible solo dueño/admin ===== */
function amigosIdsDe(p){
if(!p)return [];
var a=p.AMIGOS;
if(Array.isArray(a))return a.map(function(x){return String(x);}).filter(function(id,i,arr){return id&&arr.indexOf(id)===i;});
if(typeof a==='string'&&a.trim())return a.split(/[,;|]/).map(function(s){return String(s).trim();}).filter(function(id,i,arr){return id&&arr.indexOf(id)===i;});
return [];
}
function calcularComponentesConexos(){
var clave=(D&&D.length?D.length+'|'+D[D.length-1].ID:'0');
if(__cacheComponentes&&__cacheComponentes.clave===clave)return __cacheComponentes;
var __tC0=arrAhora();
var indice={},tamanos=[],visitadoGlobal={};
Object.keys(PI).forEach(function(id0){
if(visitadoGlobal[id0])return;
var num=tamanos.length,cola=[id0],tam=0,colaI=0;
visitadoGlobal[id0]=true;
while(colaI<cola.length){
var actual=cola[colaI++];
indice[actual]=num;tam++;
var vecinos=vecinosParentesco(actual);
for(var i=0;i<vecinos.length;i++){
var v=vecinos[i];
if(visitadoGlobal[v.id])continue;
visitadoGlobal[v.id]=true;
cola.push(v.id);
}
}
tamanos.push(tam);
});
var principal=0;
for(var i=1;i<tamanos.length;i++){if(tamanos[i]>tamanos[principal])principal=i;}
__cacheComponentes={clave:clave,indice:indice,tamanos:tamanos,principal:tamanos.length?principal:-1};
arrPaso('componentes conexos (cálculo real, sin caché)',__tC0,tamanos.length.toLocaleString('es-ES')+' componentes; la mayor '+(tamanos.length?tamanos[principal].toLocaleString('es-ES'):0)+' personas');
return __cacheComponentes;
}
function parientesDeAmigo(idAmigo){
/* ===== CORREGIDO: la rama de un "amigo" ya no atraviesa el cónyuge =====
   La versión anterior hacía un recorrido en anchura sin límite por
   vecinosParentesco (padre, madre, hijos, hermanos Y cónyuges). En un
   árbol con muchas generaciones de matrimonios entre familias distintas,
   esa cadena de "cónyuge del cónyuge del cónyuge..." acababa fusionando
   prácticamente todo el árbol en una sola pieza, así que un amigo veía
   personas vivas de ramas sin ninguna relación real con él.
   Ahora se calcula en dos pasos que nunca se mezclan:
   1) SUBIR: desde idAmigo, solo por PADRE/MADRE (sin límite de
      generaciones) -> todos sus ascendientes de sangre.
   2) BAJAR: desde idAmigo y cada uno de esos ascendientes, solo por
      hijos (HD), sin volver a subir por PADRE/MADRE ni pasar nunca por
      cónyuge -> aparecen hermanos, tíos, primos, sobrinos... (la sangre
      real de la rama).
   Al final se añaden los cónyuges (CAMPOS_CONYUGE) de cada persona de
   esa sangre, pero como hoja: se ven ellos, pero no se expande su
   propia familia de origen (ni se sube ni se baja desde un cónyuge). */
if(!PI[idAmigo])return [];
var sangre={};sangre[idAmigo]=true;
var visitas=0;
/* 1) Subir por PADRE/MADRE */
var colaAsc=[idAmigo],colaAscI=0;
while(colaAscI<colaAsc.length){
visitas++;
if(visitas>50000)break;
var actual=PI[colaAsc[colaAscI++]];
if(!actual)continue;
[actual.PADRE,actual.MADRE].forEach(function(pid){
if(pid&&PI[pid]&&!sangre[pid]){sangre[pid]=true;colaAsc.push(pid);}
});
}
/* 2) Bajar solo por hijos, desde idAmigo y cada ascendiente hallado */
var raicesDescenso=Object.keys(sangre);
var colaDesc=raicesDescenso.slice(),colaDescI=0;
while(colaDescI<colaDesc.length){
visitas++;
if(visitas>50000)break;
var actualId=colaDesc[colaDescI++];
(HD[actualId]||[]).forEach(function(hid){
if(!sangre[hid]){sangre[hid]=true;colaDesc.push(hid);}
});
}
/* 3) Añadir cónyuges de toda la sangre, como hoja (sin expandir) */
var resultado=Object.keys(sangre);
resultado.slice().forEach(function(pid){
var p=PI[pid];
if(!p)return;
CAMPOS_CONYUGE.forEach(function(c){
var cid2=p[c];
if(cid2&&PI[cid2]&&!sangre[cid2]){sangre[cid2]=true;resultado.push(cid2);}
});
});
return resultado;
}
function personasVisiblesAmigo(fichaId){
/* ===== CORREGIDO: bloqueo de búsqueda para usuarios tipo "amigo" =====
   puedeVerPersona() llama a esta función una vez por cada persona del
   árbol en cada búsqueda (doSrch recorre TODO D y comprueba
   puedeVerPersona(p.ID) persona a persona). Antes, cada una de esas
   llamadas repetía desde cero el recorrido en anchura de
   parientesDeAmigo(fichaId) sobre todo el árbol de parentesco: con un
   árbol de decenas de miles de personas, eso significa rehacer ese
   recorrido decenas de miles de veces por cada letra escrita en el
   buscador, lo que bloquea el navegador (parece que la app se ha
   quedado colgada). Se aplica ahora el mismo tipo de caché que ya usa
   calcularComponentesConexos(): el recorrido solo se hace una vez por
   ficha y se reutiliza mientras no cambien los datos cargados (D) ni la
   ficha consultada; invalidarCachePersonasVisibles() ya se llama en los
   mismos sitios que invalidaban la caché de componentes conexos. */
var set={};
if(!fichaId||!PI[fichaId])return set;
var clave=(D&&D.length?D.length+'|'+D[D.length-1].ID:'0')+'|'+fichaId;
if(__cachePersonasVisiblesAmigo&&__cachePersonasVisiblesAmigo.clave===clave)return __cachePersonasVisiblesAmigo.set;
var __tA0=arrAhora();
parientesDeAmigo(fichaId).forEach(function(pid){set[String(pid)]=true;});
arrPaso('rama visible del Amigo (cálculo real, sin caché)',__tA0,Object.keys(set).length.toLocaleString('es-ES')+' personas');
__cachePersonasVisiblesAmigo={clave:clave,set:set};
return set;
}
/* Componentes que un Cronista "trae" a la familia a través de su propio
   campo AMIGOS (la componente completa de cada amigo vinculado). */
function componentesPropiosDeColaborador(fichaId){
var set={};
if(!fichaId||!PI[fichaId])return set;
var amigos=amigosIdsDe(PI[fichaId]);
var c=calcularComponentesConexos();
amigos.forEach(function(aid){
if(!PI[aid])return;
var n=c.indice[String(aid)];
if(n!=null)set[n]=true;
});
return set;
}
/* true si la persona consta como fallecida en su ficha (isAl() = "está viva"). */
function personaEsFallecida(id){
var p=PI[id];
return !!p&&!isAl(p);
}
function puedeVerPersona(id){
if(id==null||id==='')return false;
/* ===== DECISIÓN DEL ARCHIVERO (revisada): la vista vuelve a estar
   restringida por perfil, para proteger los datos de las personas vivas.
   Las personas fallecidas siguen siendo visibles para cualquiera, con o sin
   conexión a Google, porque es el contenido genealógico/histórico del árbol
   y no plantea el mismo riesgo de privacidad. Las personas vivas solo son
   visibles para quien tenga alcance sobre ellas según su perfil (ver más
   abajo); fuera de ese alcance, una persona viva queda oculta salvo que
   quien mira esté conectado con una cuenta que sí tenga alcance sobre ella.
   Esto no toca la protección de EDITAR (eso lo sigue exigiendo
   exigirIdentidadGoogle en cada acción de guardar/subir/gestionar) ni el
   panel de administración (esAdministrador() sigue exigiendo identidad real
   ahí). Para volver a la vista totalmente abierta (todo visible sin login),
   basta con que esta función devuelva siempre true. */
if(esAdministrador())return true;
if(esLector())return true; /* el Guardián ve a todas las personas, vivas y fallecidas */
var tipo=tipoUsuarioActual();
var mid=tipo?miFichaId():null;
if(tipo==='amigo'){
if(mid){
var setPropio=personasVisiblesAmigo(mid);
if(setPropio[String(id)])return true; // su rama completa: viva y fallecida
}
return personaEsFallecida(id);
}
if(tipo==='colaborador'){
/* ===== CORREGIDO (de nuevo): un Cronista SÍ ve todo el árbol principal =====
   Una corrección anterior (ver historial) sustituyó por error la
   comprobación de "árbol principal" (comp===c.principal, la gran
   componente conexa por sangre Y matrimonio) por el mismo cálculo
   restringido que usa un "amigo" (personasVisiblesAmigo: solo sangre,
   cónyuges como hoja, sin atravesar nunca un cónyuge). Eso dejaba fuera
   a los parientes políticos -p.ej. la suegra de un Cronista, a la que
   solo se llega atravesando a su cónyuge- pese a que el comentario de
   diseño de arriba seguía diciendo lo contrario. Se restablece la regla
   documentada: un Cronista ve cualquier persona de la componente
   conexa principal (más la rama completa de cada "amigo" que él mismo
   haya vinculado); solo queda fuera de su alcance quien esté en una
   componente distinta (p.ej. la rama de "amigo" traída por OTRO
   Cronista), y ahí solo se ve si ya falleció. */
var c=calcularComponentesConexos();
var comp=c.indice[String(id)];
if(comp!=null&&comp===c.principal)return true; // árbol principal: sangre y afines por matrimonio
if(mid&&comp!=null){
var propios=componentesPropiosDeColaborador(mid);
if(propios[comp])return true; // rama completa de un amigo que él mismo vinculó
}
return personaEsFallecida(id); // fuera de su alcance: solo si ya falleció
}
return personaEsFallecida(id); // sin conexión a Google: solo personas fallecidas
}
/* ===== REGISTRO DE CAMBIOS MULTIUSUARIO ===== */
var CAMPOS_CONYUGE=['M1','M2','M3','M4','M5','M6'];
/* HERM_PM: índice de hermanos, agrupando a todas las personas por la clave literal
"PADRE|MADRE" (con '' para el progenitor que falte). */
var HERM_PM={};
var __firmaEstructuralBIdx=null;
/* 2026.12.19.11: bIdx(d,{diferirNombres:true}) no calcula aún los textos de búsqueda por nombre (_nombreBusq/_nombreTokens, el tramo
   más caro: normTxt con NFD sobre todas las fichas); el arranque del Libro los rellena después del primer pintado con
   bIdxNombresDiferidos(). Mientras faltan, puntuarNombre() (index.html) los calcula al vuelo para cada ficha que mira.
   Cualquier bIdx(d) completo posterior cancela el relleno pendiente. */
var BIDX_NOMBRES_GEN=0;
/* 2026.12.19.18 · Fase 7: bIdx ya no repite normTxt (NFD) de una ficha cuyo nombre y apellidos no han cambiado desde el último bIdx.
   BIDX_NK guarda, por objeto (WeakMap: no se persiste ni se exporta), el texto de nombre con el que se calcularon _nombreBusq/_nombreTokens.
   Tras una edición masiva en Control (Gestor), los bIdx(D) repetidos pasan de normalizar 130.000 nombres a comparar cadenas. */
var BIDX_NK=new WeakMap();
function bIdxNombresDiferidos(d){
var gen=++BIDX_NOMBRES_GEN,i=0,n=d.length,t0=arrAhora(),LOTE=5000;
function tanda(){
if(gen!==BIDX_NOMBRES_GEN)return;
var fin=Math.min(i+LOTE,n);
for(;i<fin;i++){var p=d[i];if(!p)continue;var nk=String(p.NOMBRE||'')+' '+String(p.APELLIDO1||'')+' '+String(p.APELLIDO2||'');p._nombreBusq=normTxt(nk);p._nombreTokens=p._nombreBusq?p._nombreBusq.split(' '):[];BIDX_NK.set(p,nk);}
if(i<n)setTimeout(tanda,0);
else arrPaso('nombres de búsqueda (después del primer pintado, en segundo plano)',t0,n.toLocaleString('es-ES')+' fichas');
}
setTimeout(tanda,0);
}
function bIdx(d,opc){
var __tB0=arrAhora(),__dif=!!(opc&&opc.diferirNombres);
BIDX_NOMBRES_GEN++;
PI={};HD={};HERM_PM={};
d.forEach(function(p){PI[p.ID]=p;});
var __h=0;
d.forEach(function(p){
var k1=p.PADRE, k2=p.MADRE;
if(k1 && PI[k1]){ if(!HD[k1]) HD[k1]=[]; HD[k1].push(p.ID); }
if(k2 && PI[k2]){ if(!HD[k2]) HD[k2]=[]; HD[k2].push(p.ID); }
var key=(p.PADRE||'')+'|'+(p.MADRE||'');
if(!HERM_PM[key])HERM_PM[key]=[];
HERM_PM[key].push(p.ID);
/* ===== OPTIMIZACIÓN (texto de búsqueda): se pre-calcula aquí, ya
   normalizado (sin tildes, minúsculas, vía normTxt), el texto por el que
   se busca a esta persona en doSrch/doSrchRapida. Antes se reconstruía
   ese texto desde cero -- y se le aplicaba normalize('NFD') -- por cada
   persona en CADA tecla pulsada en cualquier buscador; ahora ese trabajo
   se hace una sola vez por persona, aquí, que ya se ejecuta en cada
   guardado. */
/* Texto de busqueda de la persona: SOLO nombre y apellidos (con espacios), ya normalizado.
   ID, lugares, anos, observaciones y etiquetas se buscan desde el panel de Filtros. */
if(!__dif){var nk=String(p.NOMBRE||'')+' '+String(p.APELLIDO1||'')+' '+String(p.APELLIDO2||'');
if(p._nombreBusq===undefined||p._nombreTokens===undefined||BIDX_NK.get(p)!==nk){p._nombreBusq=normTxt(nk);
p._nombreTokens=p._nombreBusq?p._nombreBusq.split(' '):[];BIDX_NK.set(p,nk);}}
/* ===== OPTIMIZACIÓN (caché de componentes conexos / rama de amigo):
   calcularComponentesConexos() y personasVisiblesAmigo() ya tenían su
   propia caché, pero invalidarCachePersonasVisibles() se llamaba sin
   condición en cada bIdx() -- es decir, en cada guardado, aunque solo se
   hubiera tocado un campo de texto suelto -- así que la caché nunca
   llegaba a aprovecharse entre una búsqueda y la siguiente tras editar
   una ficha. Solo PADRE/MADRE/M1..M6 pueden cambiar esas dos cosas (ver
   vecinosParentesco), así que aquí se lleva una firma barata (hash) de
   esos campos para toda la lista y solo se invalida la caché cuando esa
   firma cambia de verdad respecto al bIdx() anterior. */
var estr=(p.PADRE||'')+'|'+(p.MADRE||'')+'|'+(p.M1||'')+'|'+(p.M2||'')+'|'+(p.M3||'')+'|'+(p.M4||'')+'|'+(p.M5||'')+'|'+(p.M6||'')+';';
for(var i=0;i<estr.length;i++){__h=(__h*31+estr.charCodeAt(i))|0;}
});
__h=(__h*31+d.length)|0;
if(typeof invalidarCachePersonasVisibles==='function'&&__h!==__firmaEstructuralBIdx)invalidarCachePersonasVisibles();
__firmaEstructuralBIdx=__h;
arrPaso('construir los índices (bIdx)',__tB0,d.length.toLocaleString('es-ES')+' fichas'+(__dif?' · nombres de búsqueda diferidos':''));
}
function gHerm(id){var p=PI[id]; if(!p) return [];var pa=p.PADRE, ma=p.MADRE;if(!pa&&!ma)return[];var ids=HERM_PM[(pa||'')+'|'+(ma||'')]||[];var r=[];for(var i=0;i<ids.length;i++){if(ids[i]!==id&&PI[ids[i]])r.push(PI[ids[i]]);}return r;}
function fn(p){return String(p.NOMBRE||'')+' '+String(p.APELLIDO1||'')+' '+String(p.APELLIDO2||'');}
function sn(p){return (String(p.APELLIDO1||'')+' '+String(p.APELLIDO2||'')).trim()+', '+String(p.NOMBRE||'');}
function isAl(p){return!(p.FALLECIDO==='-1'||p.FALLECIDO===true||p.FALLECIDO==='VERDADERO'||p.FALLECIDO===1||p.FALLECIDO==='1');}
function ini(p){return(p.NOMBRE||'?').charAt(0).toUpperCase();}
function avatarHTML(p,mini,dibujo){
var al=isAl(p);
var cls='ra'+(mini?' mini':'')+' ';
if(tieneFotoP(p))return '<div class="'+cls+'foto '+(al?'al':'de')+'"><img'+fotoImgAttrs(p.ID)+' alt="" loading="lazy">'+(p.FOTO_RECON?'<span class="foto-recon" title="Imagen reconstruida: no es una fotografía real"><i class="fa-solid fa-wand-magic-sparkles"></i></span>':'')+'</div>';
if(dibujo)return '<div class="'+cls+'dib '+(al?'al':'de')+'" data-sinfoto="'+escAttr(String(p.ID))+'">'+avatarDibujoSVG(p)+'</div>';
return '<div class="'+cls+(al?'al':'de')+'" data-sinfoto="'+escAttr(String(p.ID))+'">'+ini(p)+'</div>';
}
function getYear(p){if(!p)return null;if(p.NACA!==undefined&&p.NACA!==null&&p.NACA!==''){var n=parseInt(p.NACA,10);if(!isNaN(n))return n;}if(p.ANOCALC!==undefined&&p.ANOCALC!==null&&p.ANOCALC!==''){var n3=parseInt(p.ANOCALC,10);if(!isNaN(n3))return n3;}return null;}
/* ===== MOTOR DE AÑOS ESTIMADOS (ANOCALC) — v2 =====
   Revisión completa del motor con tres objetivos, en este orden de prioridad:
   1) Que ninguna estimación fabricada por la app pueda producir, por sí sola, una
      situación biográficamente imposible o extraordinaria (hijo tras la defunción
      de un progenitor, matrimonio con una diferencia de edad extrema, etc.).
   2) Que cada estimación aproveche TODA la información familiar disponible (no solo
      el pariente más "barato"), sin dejar de ser explicable paso a paso.
   3) Que un único dato mal tecleado en el árbol no pueda contaminar el cálculo de
      todas las demás personas.
   El diseño completo, con las fórmulas y la justificación de cada número, está en
   el documento ANOCALC_v2_documentacion.md que acompaña a esta app. Resumen rápido
   de la arquitectura (3 fases, todas dentro de calcularAnosEstimados):
     Fase A — calcularEstadisticasArbol(): estadística ROBUSTA (mediana + MAD, no
       media/desviación clásicas) de las diferencias de edad reales del árbol, con
       una "envolvente de sensatez" que descarta valores disparatados antes de que
       entren en el cálculo, y una contracción bayesiana hacia el valor por defecto
       cuando hay pocos casos reales.
     Fase B — propagación (Dijkstra sobre coste=fiabilidad, como ya existía) más
       proyección a límites biográficos verosímiles propios del motor (más
       estrictos que los del Comprobador de consistencia, con asimetría
       padre/madre para nacimientos póstumos).
     Fase C — NUEVA: relajación global. Una vez que todas las personas alcanzables
       tienen un primer valor (fase B), se refina cada persona ESTIMADA usando el
       promedio de TODOS sus parientes con año conocido/estimado (padres, hijos,
       cónyuges, hermanos), ponderado por la fiabilidad de cada tipo de relación
       (peso = 1/varianza, igual que al combinar medidas independientes de una
       misma magnitud en topografía o en un filtro de Kalman), re-proyectando a
       los límites verosímiles tras cada ronda hasta que el resultado se estabiliza.
   ===== */
function getYearReal(p){
if(!p)return null;
if(p.NACA!==undefined&&p.NACA!==null&&p.NACA!==''){var n=parseInt(p.NACA,10);if(!isNaN(n))return n;}
return null;
}
/* ===== DIBUJITOS DE PERSONA SIN FOTO =====
   Cuando una persona no tiene foto se muestra un dibujo de línea (cara de hombre o de mujer) sobre el
   fondo crema del programa, en vez de la inicial. La etapa (niño, joven, adulto, mayor) sale de la edad
   (nacimiento real o estimado y, si es fallecido, su año de defunción); si no se puede calcular, se usa
   el papel que tiene en el árbol (abuelos = mayor, padres = adulto). Sexo vacío = dibujo neutro. */
function etapaAvatarDibujo(per,rol){
var nac=null,fin=null,e;
try{nac=getYearReal(per);}catch(err){}
if(nac===null&&per&&per.ANOCALC!==undefined&&per.ANOCALC!==null&&per.ANOCALC!==''){var a=parseInt(per.ANOCALC,10);if(!isNaN(a))nac=a;}
if(per&&!isAl(per)){var d=parseInt(per.DEFA,10);if(!isNaN(d))fin=d;}else fin=(new Date()).getFullYear();
if(nac!==null&&fin!==null){e=fin-nac;if(e>=0&&e<=120)return e<15?'nino':(e<36?'joven':(e<62?'adulto':'mayor'));}
if(rol==='nino'||rol==='joven'||rol==='adulto'||rol==='mayor')return rol;
return 'adulto';
}
function avatarDibujoSVG(per,rol){
var sexo=per&&per.SEXO==='Mujer'?'m':(per&&per.SEXO==='Hombre'?'h':'n');
var et=etapaAvatarDibujo(per,rol);
var L='#5f5a54',PIEL='#FFFEFB';
var H=et==='mayor'?'#a29d96':(et==='adulto'?'#5f5a54':'#47423d');
var st='stroke="'+L+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
var back='',front='',extra='';
if(sexo==='m'){
if(et==='mayor'){
back='<circle cx="35" cy="40" r="8" fill="'+H+'" '+st+'/><circle cx="65" cy="40" r="8" fill="'+H+'" '+st+'/><circle cx="40" cy="28" r="8" fill="'+H+'" '+st+'/><circle cx="60" cy="28" r="8" fill="'+H+'" '+st+'/><circle cx="50" cy="24" r="8" fill="'+H+'" '+st+'/>';
front='<circle cx="42" cy="31" r="5.5" fill="'+H+'" '+st+'/><circle cx="50" cy="29" r="5.5" fill="'+H+'" '+st+'/><circle cx="58" cy="31" r="5.5" fill="'+H+'" '+st+'/>';
extra='<circle cx="33.5" cy="55" r="1.8" fill="'+L+'"/><circle cx="66.5" cy="55" r="1.8" fill="'+L+'"/>';
}else if(et==='adulto'){
back='<path d="M30 48 C25 22 38 15 50 15 C62 15 75 22 70 48 C71 60 69 70 66 75 L34 75 C31 70 29 60 30 48 Z" fill="'+H+'" '+st+'/>';
front='<path d="M34 37 C34 26 42 21 50 21 C59 21 66 26 66 37 C62 32 56 30 50 29 C43 30 38 33 34 37 Z" fill="'+H+'" '+st+'/>';
}else{
back='<path d="M31 46 C27 23 39 17 50 17 C61 17 73 23 69 46 C70 54 69 58 67 61 L33 61 C31 58 30 54 31 46 Z" fill="'+H+'" '+st+'/>';
front='<path d="M33 42 C32 27 42 21 50 21 C60 21 68 27 67 42 C63 33 58 30 52 29 C46 33 38 33 33 42 Z" fill="'+H+'" '+st+'/>';
}
}else if(et==='mayor'){
front='<path d="M33 45 C31 37 33 31 38 28 C36 34 36 40 36 47 Z" fill="'+H+'" '+st+'/><path d="M67 45 C69 37 67 31 62 28 C64 34 64 40 64 47 Z" fill="'+H+'" '+st+'/><path d="M38 28 C44 22 56 22 62 28" fill="none" '+st+'/>';
}else if(et==='nino'||et==='joven'){
front='<path d="M34 39 C31 24 42 18 50 18 C59 18 69 24 66 39 C65 35 61 31 56 30 C52 33 44 33 39 31 C36 33 35 36 34 39 Z" fill="'+H+'" '+st+'/>';
}else{
front='<path d="M34 37 C32 25 41 20 50 20 C59 20 68 25 66 37 C63 32 58 29 50 29 C42 29 37 32 34 37 Z" fill="'+H+'" '+st+'/>';
}
var rostro='<path d="M42 60 L42 78 Q50 84 58 78 L58 60" fill="'+PIEL+'" '+st+'/>'+
'<ellipse cx="33" cy="47" rx="3" ry="5" fill="'+PIEL+'" '+st+'/><ellipse cx="67" cy="47" rx="3" ry="5" fill="'+PIEL+'" '+st+'/>'+
'<ellipse cx="50" cy="44" rx="17" ry="21" fill="'+PIEL+'" '+st+'/>';
var ojos=(et==='nino'?'<circle cx="43" cy="47" r="2.4" fill="'+L+'"/><circle cx="57" cy="47" r="2.4" fill="'+L+'"/>':'<circle cx="43" cy="45" r="1.9" fill="'+L+'"/><circle cx="57" cy="45" r="1.9" fill="'+L+'"/>')+
'<path d="M38.5 40 Q43 37.5 47.5 40 M52.5 40 Q57 37.5 61.5 40" fill="none" '+st.replace('stroke-width="2"','stroke-width="1.6"')+'/>'+
'<path d="M50 47 L49 54 Q50.5 56 53 55" fill="none" '+st.replace('stroke-width="2"','stroke-width="1.6"')+'/>'+
'<path d="M45 60.5 Q50 63 55 60.5" fill="none" '+st+'/>';
var arrugas=et==='mayor'?'<path d="M39 52 Q38 56 40 59 M61 52 Q62 56 60 59 M39 34.5 Q50 32 61 34.5" fill="none" '+st.replace('stroke-width="2"','stroke-width="1.2"')+' opacity=".7"/>':'';
var hombros='<path d="M12 101 C14 84 28 78 42 75 Q50 82 58 75 C72 78 86 84 88 101 Z" fill="'+PIEL+'" '+st+'/>';
var cuerpo=back+hombros+rostro+extra+ojos+arrugas+front;
if(et==='nino')cuerpo='<g transform="translate(50 101) scale(.84) translate(-50 -101)">'+cuerpo+'</g>';
var desc=(sexo==='m'?'Mujer':(sexo==='h'?'Hombre':'Persona'))+' sin foto';
return '<svg class="av-dib" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+desc+'"><rect width="100" height="100" fill="#FBF7F0"/>'+cuerpo+'</svg>';
}
function tieneFotoP(p){return !!(p&&(p.FOTO||p.TIENEFOTO==='Sí'||fotoEnLista(p.ID)));}
/* ===== POSIBLES DUPLICADOS ===== */
function normTxt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[\u00aa\u00ba]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
/* ===== MEJORA: búsqueda de personas más flexible en todos los buscadores de
   la app. Antes se exigía que lo escrito apareciera tal cual, letra por
   letra y en ese mismo orden, dentro del texto de la persona (nombre,
   apellidos, lugar...); por eso "Ana Meleiro" no encontraba a "Ana Rosa
   Meleiro Sánchez" (el orden de las palabras no coincidía). Ahora basta con
   que cada palabra escrita aparezca en algún sitio del texto, en cualquier
   orden, e ignorando tildes/mayúsculas: "Ana Meleiro", "Meleiro Ana" o
   "meleiro sanchez" encuentran igualmente a esa persona. */
function coincideBusqueda(texto,q){
q=normTxt(q);
if(!q)return true;
texto=normTxt(texto);
var palabras=q.split(' ').filter(Boolean);
return palabras.every(function(palabra){return texto.indexOf(palabra)>=0;});
}
function vecinosParentesco(id){
var p=PI[id];
if(!p)return[];
var vec=[];
if(p.PADRE&&PI[p.PADRE])vec.push({id:p.PADRE,tipo:'padre'});
if(p.MADRE&&PI[p.MADRE])vec.push({id:p.MADRE,tipo:'madre'});
(HD[id]||[]).forEach(function(hid){vec.push({id:hid,tipo:'hijo'});});
gHerm(id).forEach(function(h){vec.push({id:h.ID,tipo:'hermano'});});
CAMPOS_CONYUGE.forEach(function(c){if(p[c]&&PI[p[c]])vec.push({id:p[c],tipo:'conyuge'});});
return vec;
}
function pdAnioTexto(p){var yr=getYearReal(p);if(yr!==null)return String(yr);if(p.ANOCALC)return'\u2248'+p.ANOCALC;return'';}
/* ===== PASO 5c (v2026.12.11.11): lectura del registro de cambios =====
   Movido tal cual desde index.html para que las dos páginas puedan leer cambios-arbol.json y pintar la cifra de pendientes
   (insignia de «Control» en el Libro y mosaico «Registro de cambios» en Control) sin cargar la pantalla de cambios entera.
   marcarTieneFoto la usa sAll(); IDS_RESERVADOS_ARCHIVO, leerIdsReservadosDrive() (dar conformidad); esperarMs y dataURLABlob,
   el almacén de fotos (fotoDe, descargarFotoDriveRobusta…), que en Control fallaba sin ellas al reintentar una descarga. */
var DRIVE_DATOS_FOLDER_NOMBRE='Datos';
async function obtenerCarpetaDatosId(crear){
if(driveDatosFolderId)return driveDatosFolderId;
if(!driveRootFolderId)return null;
var q="'"+driveRootFolderId+"' in parents and name='"+DRIVE_DATOS_FOLDER_NOMBRE+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveDatosFolderId=d.files[0].id;return driveDatosFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:DRIVE_DATOS_FOLDER_NOMBRE,parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta '+DRIVE_DATOS_FOLDER_NOMBRE);
var dc=await rc.json();
driveDatosFolderId=dc.id;
return driveDatosFolderId;
}
var CAMBIOS_SYNC_FILENAME='cambios-arbol.json';
var CAMBIOS_CACHE=[];
function listarCambios(){return Promise.resolve(CAMBIOS_CACHE.slice());}
function actualizarContadorCambios(){listarCambios().then(function(arr){var n=arr.filter(function(c){return c.estado==='pendiente';}).length;var a=document.getElementById('cmdCambios'),b=document.getElementById('cambiosPendCount'),nb=document.getElementById('navCambiosBadge'),cb=document.getElementById('controlBadge');if(a)a.textContent=n;b&& (b.textContent=n);if(cb){cb.textContent=n;cb.style.display=n?'inline-flex':'none';}if(nb){nb.textContent=n;nb.style.display=n?'inline-flex':'none';}}).catch(function(){});}
function normalizarArchivoCambios(x){var arr=Array.isArray(x)?x:(x&&Array.isArray(x.cambios)?x.cambios:[]);var usados={};var lista=arr.filter(function(c){return c&&typeof c==='object';}).map(function(c,i){var r={};Object.keys(c).forEach(function(k){r[k]=c[k];});var pid=(r.personaId!==undefined&&r.personaId!==null&&r.personaId!=='')?r.personaId:r.id;r.personaId=(pid===undefined||pid===null)?'':String(pid);if(r.campos&&!Array.isArray(r.campos)&&typeof r.campos==='object'){r.campos=Object.keys(r.campos).map(function(k){var v=r.campos[k];if(v&&typeof v==='object'&&!Array.isArray(v))return{campo:k,antes:v.antes===undefined?'':v.antes,despues:v.despues===undefined?'':v.despues};return{campo:k,antes:'',despues:v===undefined?'':v};});}else if(!Array.isArray(r.campos))r.campos=[];if(!r.estado)r.estado='pendiente';if(r.id===undefined||r.id===null||r.id===''||r.id===r.personaId||usados[String(r.id)]){var base='imp-'+r.personaId+'-'+(i+1);r.id=base;}r.id=String(r.id);usados[r.id]=1;return r;});var out=(x&&!Array.isArray(x)&&typeof x==='object')?x:{};out.cambios=lista;return out;}
function marcarTieneFoto(p){if(p&&p.FOTO&&p.TIENEFOTO!=='Sí'){p.TIENEFOTO='Sí';return true;}return false;}
var IDS_RESERVADOS_ARCHIVO='ids-reservados.json';
function esperarMs(ms){return new Promise(function(res){setTimeout(res,ms);});}
function dataURLABlob(dataUrl){
var partes=String(dataUrl||'').split(',');
var mimeMatch=partes[0].match(/:(.*?);/);
var mime=mimeMatch?mimeMatch[1]:'image/jpeg';
var bstr=atob(partes[1]||'');
var n=bstr.length,u8=new Uint8Array(n);
while(n--){u8[n]=bstr.charCodeAt(n);}
/* Una imagen real nunca pesa menos de unos cientos de bytes. Si el navegador no pudo codificarla
   (p. ej. «data:,» en móviles con poca memoria), se avisa en vez de subir un archivo vacío. */
if(u8.length<100)throw new Error('La foto está vacía o no se pudo preparar');
return new Blob([u8],{type:mime});
}

/* ===== PASO 6a (v2026.12.11.12): guardado parcial y aviso entre páginas abiertas a la vez =====
   sPersonas() viene tal cual de index.html (la usan el Libro y el Gestor de datos de index_control.html); la única
   novedad es que, al terminar de guardar, avisa a las demás páginas abiertas (igual que sAll(), que avisa «todo»).
   Por qué: el Gestor de datos de la página de control abre las fichas en otra ventana del Libro (index.html?ficha=ID).
   Cada ventana tiene su propia copia del árbol en memoria; sin este aviso, lo que se guarda en una no se vería en la
   otra y un guardado completo (sAll) desde la copia antigua podría pisar lo guardado en la otra.
   Canal BroadcastChannel 'ancestros-datos' (solo entre pestañas del mismo sitio). Solo escuchan las páginas que lo piden
   con datosEscucharOtrasPaginas(fn): la página de control (con el Gestor abierto) y la ventana de ficha del Libro.
   Al recibir: se releen de la base local las fichas indicadas (o todo, si es «todo» o más de 500), se rehacen los
   índices (bIdx) y se llama a fn para repintar. Si la página aún no ha cargado el árbol, no hace nada (lo leerá entero). */
var DATOS_CANAL=null,DATOS_PEND={ids:{},todo:false},DATOS_APLICANDO=false,DATOS_ESCUCHA=null;
function datosCanalAbrir(){
if(DATOS_CANAL!==null)return DATOS_CANAL;
try{DATOS_CANAL=(typeof BroadcastChannel!=='undefined')?new BroadcastChannel('ancestros-datos'):false;}catch(e){DATOS_CANAL=false;}
if(DATOS_CANAL)DATOS_CANAL.onmessage=function(ev){
var m=ev.data||{};
if(m.t!=='datos'||!DATOS_ESCUCHA)return;
if(m.todo)DATOS_PEND.todo=true;
(m.ids||[]).forEach(function(id){DATOS_PEND.ids[String(id)]=1;});
datosAplicarDeOtraPagina();
};
return DATOS_CANAL;
}
function datosAvisarOtrasPaginas(ids,todo){
var c=datosCanalAbrir();if(!c)return;
try{c.postMessage({t:'datos',todo:!!todo,ids:todo?[]:(ids||[]).map(String)});}catch(e){}
}
function datosEscucharOtrasPaginas(fn){DATOS_ESCUCHA=fn;datosCanalAbrir();}
/* Mismos campos y misma limpieza que lAll(). */
function datosNormalizarPersona(p){
['ID','APROX','MotivoAprox','NoVISIBLE','APELLIDO1','APELLIDO2','NOMBRE','PADRE','MADRE','LUGARNAC','LUGARDEF','OBSERVACIONES','SEXO','FechaEdicion','M1','MF1','ML1','M2','MF2','ML2','M3','MF3','ML3','M4','MF4','ML4','M5','MF5','ML5','M6','MF6','ML6','FALLECIDO','FOTO','TIENEFOTO','FOTO_FECHA','FOTO_RECON','FOTO_BASE','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','ETIQUETAS','LUGARCALC','LUGARCALC_CONFIANZA','LUGARCALC_MOTIVO','BORRAR','REVISADA'].forEach(function(k){if(p[k]===null||p[k]===undefined)p[k]='';if(typeof p[k]!=='string')p[k]=String(p[k]);});
return p;
}
function datosLeerPersonas(ids){
return new Promise(function(res,rej){
var conT=textosTieneStore();
var tx=db.transaction(conT?[ST,TXT_ST]:ST,'readonly'),s=tx.objectStore(ST),ts=conT?tx.objectStore(TXT_ST):null,out={},tout={};
ids.forEach(function(id){
/* Las claves pueden estar guardadas como texto o como número: se prueba la que corresponda. */
var r=s.get(id);r.onsuccess=function(){
if(r.result){out[id]=r.result;return;}
var n=Number(id);if(String(n)!==id)return;
var r2=s.get(n);r2.onsuccess=function(){if(r2.result)out[id]=r2.result;};
};
if(ts){var rt=ts.get(id);rt.onsuccess=function(){
if(rt.result){tout[id]=rt.result;return;}
var n=Number(id);if(String(n)!==id)return;
var rt2=ts.get(n);rt2.onsuccess=function(){if(rt2.result)tout[id]=rt2.result;};
};}
});
tx.oncomplete=function(){
/* Ficha sin los tres textos dentro = formato nuevo: se le ponen los del almacén «textos». */
ids.forEach(function(id){var p=out[id];if(!p||textosTieneClaves(p))return;var x=tout[id];TEXTOS_CAMPOS.forEach(function(k){p[k]=(x&&x[k])?String(x[k]):'';});});
res(out);
};tx.onerror=function(){rej(tx.error);};
});
}
async function datosAplicarDeOtraPagina(){
if(DATOS_APLICANDO||!db||!DATOS_ESCUCHA)return;
var todo=DATOS_PEND.todo,ids=Object.keys(DATOS_PEND.ids);
DATOS_PEND={ids:{},todo:false};
if(!todo&&!ids.length)return;
if(!D||!D.length)return;
DATOS_APLICANDO=true;
try{
if(todo||ids.length>500){
var nuevos=await lAll();D=nuevos;bIdx(D);
}else{
var leidos=await datosLeerPersonas(ids);
ids.forEach(function(id){
var viejo=PI[id],nuevo=leidos[id]?datosNormalizarPersona(leidos[id]):null;
var k=viejo?D.indexOf(viejo):-1;
if(nuevo){if(k>=0)D[k]=nuevo;else D.push(nuevo);}
else if(k>=0)D.splice(k,1);
});
bIdx(D);
}
try{DATOS_ESCUCHA({todo:todo||ids.length>500,ids:ids});}catch(e){console.warn('Aviso de datos de otra página:',e);}
}catch(e){console.warn('No se pudieron releer los datos guardados en otra página:',e);}
finally{
DATOS_APLICANDO=false;
if(DATOS_PEND.todo||Object.keys(DATOS_PEND.ids).length)setTimeout(datosAplicarDeOtraPagina,0);
}
}
/* ===== MEJORA DE RENDIMIENTO: guardado parcial =====
   sAll(D) reescribe TODO el almacén local (borra y vuelve a insertar cada
   una de las decenas de miles de fichas) cada vez que se guarda un solo
   cambio, lo cual se nota especialmente al crear/vincular familiares en un
   árbol grande. sPersonas() hace lo mismo que sAll (incluida la copia de
   seguridad completa en IndexedDB y el marcado de ANOCALC pendiente) pero
   solo escribe en el almacén principal los registros indicados, en vez de
   reescribir los decenas de miles restantes que no han cambiado. Se usa en
   las operaciones habituales de edición de una ficha (guardar, vincular,
   crear cónyuge/descendiente, quitar vínculo), que solo tocan una o pocas
   personas; las operaciones masivas (importación, fusión, restauración,
   aplicar cambios pendientes) siguen usando sAll(D) tal cual, porque ahí sí
   cambia una parte grande del árbol. */
function sPersonas(ids,opciones){
opciones=opciones||{};
var marcarSucio=opciones.marcarANOCALCSucio!==false;
var idsUnicos=[];
(ids||[]).forEach(function(id){if(id!=null&&idsUnicos.indexOf(id)<0)idsUnicos.push(id);});
if(!idsUnicos.length)return Promise.resolve(0);
return textosAsegurar(idsUnicos).then(function(){return new Promise(function(res,rej){
var conT=textosTieneStore(),conI=idxTieneStore();
var stores=[ST,BK];
if(conT)stores.push(TXT_ST);
if(conI)stores.push(IDX_ST);
if(db.objectStoreNames.contains(CFG))stores.push(CFG);
var tx=db.transaction(stores,'readwrite'),s=tx.objectStore(ST),b=tx.objectStore(BK),tt=conT?tx.objectStore(TXT_ST):null,ti=conI?tx.objectStore(IDX_ST):null;
idsUnicos.forEach(function(id){
var p=PI[id];
if(p)marcarTieneFoto(p);
if(!p){s.delete(id);if(tt)textosBorrarClave(tt,id);if(ti)ti.delete(String(id));return;}
if(ti)ti.put(idxRegistro(p));
if(!conT){s.put(p);return;}
s.put(textosSeparar(p));
var x=textosDe(p);if(x)tt.put(x);else textosBorrarClave(tt,p.ID);
});
/* RENDIMIENTO: aquí se volcaba TODO el árbol (D, con todas las fotos en base64) a BK en cada guardado parcial.
   BK nunca se lee (ver nota de sAll), así que ya no se escribe: guardar una ficha o una foto cuesta solo esa ficha. */
if(db.objectStoreNames.contains(CFG)){
var c=tx.objectStore(CFG);
var req=c.get('anocalcEstado');
req.onsuccess=function(){
var e=req.result||{id:'anocalcEstado',datosVersion:0,calculoVersion:0};
e.datosVersion=(Number(e.datosVersion)||0)+(marcarSucio?1:0);
if(!marcarSucio)e.calculoVersion=e.datosVersion;
e.id='anocalcEstado';
c.put(e);
};
}
tx.oncomplete=function(){datosAvisarOtrasPaginas(idsUnicos,false);res(idsUnicos.length);};tx.onerror=function(){rej(tx.error);};
});});
}

/* ===== PASO 7f: carpetas de Drive que usan las dos páginas (movidas tal cual desde index.html) =====
   nucleo.js ya llamaba a obtenerCarpetaFotoId() y a otras sin declararlas (solo estaban en index.html). */
var driveFirmasFolderId=null;
var CONEXIONES_ARCHIVO_ANTIGUO='conexiones.json';

/* ========== APORTACIONES (colaborativo con seguridad) ==========
   Cualquier perfil (también el Guardián) puede enviar fotos o documentos con un comentario. No
   van a DOCUMENTOS (que sigue siendo de solo lectura para el Guardián) sino a una carpeta
   aparte, APORTACIONES (hermana de DATOS), igual que CONEXIONES: ahí todos tienen permiso
   de editor y en ningún otro sitio. Cada envío son dos archivos, el original y un .json con
   sus metadatos (mismo formato que los demás documentos, más quién lo envía y el comentario).
   El Archivero los revisa en Herramientas → Aportaciones recibidas, elige a qué persona
   corresponde y los PASA a DOCUMENTOS/<ID> con su ficha de metadatos. Pasar es COPIAR (la
   copia queda a nombre del Archivero) y después retirar el original de APORTACIONES:
   si Drive no deja retirarlo (es de quien lo envió), el .json se marca como «pasada» y
   desaparece de la bandeja igualmente. */
var DRIVE_APORTACIONES_FOLDER_NOMBRE='APORTACIONES';
async function obtenerCarpetaAportacionesId(crear){
if(driveAportacionesFolderId)return driveAportacionesFolderId;
if(!driveRootFolderId)return null;
var q="'"+driveRootFolderId+"' in parents and name='"+DRIVE_APORTACIONES_FOLDER_NOMBRE+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveAportacionesFolderId=d.files[0].id;return driveAportacionesFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:DRIVE_APORTACIONES_FOLDER_NOMBRE,parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta '+DRIVE_APORTACIONES_FOLDER_NOMBRE);
var dc=await rc.json();
driveAportacionesFolderId=dc.id;
return driveAportacionesFolderId;
}
/* carpeta DOCUMENTOS/BASURA, para mover en vez de esconder los archivos "eliminados" */
/* obtenerCarpetaDocumentosId(crear): localiza la carpeta "DOCUMENTOS" dentro de la
carpeta raíz configurada. Si crear=true y no existe, la crea (necesario para poder
subir el primer documento de toda la base sin tener que crearla a mano en Drive). */
async function obtenerCarpetaDocumentosId(crear){
if(driveDocumentosFolderId)return driveDocumentosFolderId;
var q="'"+driveRootFolderId+"' in parents and name='DOCUMENTOS' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveDocumentosFolderId=d.files[0].id;return driveDocumentosFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:'DOCUMENTOS',parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta DOCUMENTOS');
var dc=await rc.json();
driveDocumentosFolderId=dc.id;
return driveDocumentosFolderId;
}
/* ===== SINCRONIZACION AUTOMATICA DE FOTOS INDIVIDUALES CON DRIVE =====
   Cuando se guarda una ficha con una foto nueva (o quitada) desde el formulario de
   edición, se intenta reflejar el cambio en la carpeta FOTO de Drive (mismo nombre
   de archivo que usa la importación masiva: "<ID>.jpg"), ademas de guardarla en
   IndexedDB como hasta ahora. Es un "mejor esfuerzo" en segundo plano: si Drive no
   esta configurado o la sesión ha caducado, no bloquea ni interrumpe el guardado
   local, igual que el resto de sincronizaciones en segundo plano de la aplicación. */
async function obtenerCarpetaFotoId(crearSiNoExiste){
if(driveFotoFolderId)return driveFotoFolderId;
var q="'"+driveRootFolderId+"' in parents and name='FOTO' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length){driveFotoFolderId=d.files[0].id;return driveFotoFolderId;}
if(!crearSiNoExiste)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:'FOTO',parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondio '+rc.status+' al crear la carpeta FOTO');
var dc=await rc.json();
driveFotoFolderId=dc.id;
return driveFotoFolderId;
}
async function obtenerCarpetaFirmasId(crear){
if(driveFirmasFolderId)return driveFirmasFolderId;
var q="'"+driveRootFolderId+"' in parents and name='FIRMAS' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();
if(d.files&&d.files.length){driveFirmasFolderId=d.files[0].id;return driveFirmasFolderId;}
if(!crear)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:'FIRMAS',parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta FIRMAS');
var dc=await rc.json();
driveFirmasFolderId=dc.id;
return driveFirmasFolderId;
}

/* ===== PASO 7j · movida tal cual desde index.html y gestor.js (la usan nucleo.js, gestor.js y etiquetas.js) ===== */
function etiquetasArray(p){return String((p&&p.ETIQUETAS)||'').split(/[|;]/).map(function(s){return s.trim();}).filter(Boolean);}
/* ===== PASO 8c: movido desde index.html ===== */
async function obtenerCarpetaFotoBorradas(crearSiNoExiste){
if(driveFotoBorradasFolderId)return driveFotoBorradasFolderId;
var q="'"+driveRootFolderId+"' in parents and name='"+FOTO_BORRADAS_NOMBRE+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al buscar la carpeta '+FOTO_BORRADAS_NOMBRE);
var d=await r.json();
if(d.files&&d.files.length){driveFotoBorradasFolderId=d.files[0].id;return driveFotoBorradasFolderId;}
if(!crearSiNoExiste)return null;
var rc=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:FOTO_BORRADAS_NOMBRE,parents:[driveRootFolderId],mimeType:'application/vnd.google-apps.folder'})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al crear la carpeta '+FOTO_BORRADAS_NOMBRE);
driveFotoBorradasFolderId=(await rc.json()).id;
return driveFotoBorradasFolderId;
}
async function archivarFotoEnBorradas(fileId,personaId,folderOrigenId,nombreOriginal){
if(!folderOrigenId)throw new Error('no se encontró la carpeta FOTO');
var destino=await obtenerCarpetaFotoBorradas(true);
if(!destino)throw new Error('no se encontró la carpeta '+FOTO_BORRADAS_NOMBRE);
var hoy=new Date(),pad=function(n){return(n<10?'0':'')+n;};
var fecha=hoy.getFullYear()+'-'+pad(hoy.getMonth()+1)+'-'+pad(hoy.getDate());
var ext=(String(nombreOriginal||'').match(/\.[a-z0-9]+$/i)||['.jpg'])[0].toLowerCase();
var quien='';try{quien=(googleIdentidad&&(googleIdentidad.email||googleIdentidad.name))||'';}catch(e){}
var props={origenPersonaId:String(personaId),borradaEl:hoy.toISOString(),borradaPor:String(quien).slice(0,100),nombreOriginal:String(nombreOriginal||'')};
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+fileId+'?addParents='+encodeURIComponent(destino)+'&removeParents='+encodeURIComponent(folderOrigenId)+'&fields=id,parents',{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:fecha+'_'+String(personaId)+ext,properties:props})});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status+' al mover la foto a '+FOTO_BORRADAS_NOMBRE);
var d=await r.json();
if(!d.parents||d.parents.indexOf(destino)<0)throw new Error('la foto no aparece en '+FOTO_BORRADAS_NOMBRE+' tras moverla');
return d.id;
}
