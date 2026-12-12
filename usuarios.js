/* El Libro de los Ancestros — usuarios y registro de conexiones (index_control.html, mosaico «Usuarios y conexiones»)
   Paso 7f. Se carga solo al abrir el mosaico. Script clásico, no módulo. Solo declaraciones.
   Copiado tal cual de index.html (panel de Usuarios y Registro de conexiones de Herramientas), salvo las cuatro
   funciones que abrían y cerraban las ventanas emergentes (abrirGestionUsuarios, cerrarGestionUsuarios,
   abrirRegistroConexiones, cerrarRegistroConexiones): aquí son pantallas de index_control.html. */
var USUARIOS_VERSION='2026.12.12.11';

function emailVinculadoDeFicha(personaId){
if(!personaId||!usuariosCache)return null;
var id=String(personaId);
for(var i=0;i<usuariosCache.length;i++){if(usuariosCache[i].fichaId===id)return usuariosCache[i].email;}
return null;
}

/* ===== Panel de administración de usuarios (email + tipo + ficha, unificado) ===== */
function validarFormatoEmail(email){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);}

function pintarListaUsuariosAutorizados(){
var lista=usuariosCache||[];
var cont=document.getElementById('listaUsuariosAutorizados');
if(!lista.length){cont.innerHTML='<div style="padding:10px;color:var(--muted);font-size:13px">No hay ningún usuario en la lista (el Archivero siempre tiene acceso). Añade al menos un Cronista o un Allegado.</div>';return;}
cont.innerHTML=lista.map(function(u){
var esYoMismo=(u.email===ADMIN_EMAIL.toLowerCase());
var ficha=u.fichaId&&PI&&PI[u.fichaId]?PI[u.fichaId]:null;
var textoFicha=u.fichaId?(ficha?esc(fn(ficha).trim())+' · ID '+esc(String(u.fichaId)):'ficha '+esc(String(u.fichaId))+' (no encontrada)'):'sin ficha vinculada';
var selectorTipo=esYoMismo?'<span style="color:var(--muted);font-size:11px">Archivero (fijo)</span>':('<select class="ef-input" style="padding:4px 6px;font-size:12px;width:auto" onchange="cambiarTipoUsuarioUI(\''+u.email.replace(/'/g,"\\'")+'\',this.value)">'+['colaborador','amigo','lector'].map(function(t){return '<option value="'+t+'"'+(u.tipo===t?' selected':'')+'>'+ETIQUETAS_TIPO_USUARIO[t]+'</option>';}).join('')+'</select>');
var botonFicha='<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="abrirSelectorVinculoUI(\''+u.email.replace(/'/g,"\\'")+'\')"><i class="fa-solid fa-link"></i> '+(u.fichaId?'Cambiar ficha':'Vincular ficha')+'</button>';
var botonQuitarFicha=u.fichaId?'<button class="ef-btn ghost" style="padding:4px 10px;font-size:11px" onclick="quitarFichaUsuarioUI(\''+u.email.replace(/'/g,"\\'")+'\')" title="Quitar vínculo de ficha"><i class="fa-solid fa-link-slash"></i></button>':'';
var botonQuitarUsuario=esYoMismo?'':'<button class="ef-btn ghost" style="padding:4px 10px" onclick="quitarUsuarioAutorizadoUI(\''+u.email.replace(/'/g,"\\'")+'\')" title="Quitar acceso"><i class="fa-solid fa-trash"></i></button>';
return '<div style="padding:10px 4px;border-bottom:1px solid var(--border)">'
+'<div style="font-size:13px;font-weight:700;word-break:break-all">'+esc(u.email)+(esYoMismo?' <span style="color:var(--muted);font-size:11px">(tú)</span>':'')+'</div>'
+'<div style="font-size:12px;color:var(--muted);margin:4px 0">→ '+textoFicha+'</div>'
+'<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">'+selectorTipo+botonFicha+botonQuitarFicha+botonQuitarUsuario+'</div>'
+'</div>';
}).join('');
}

async function anadirUsuarioAutorizadoUI(){
var email=prompt('Correo de Google de la persona a la que quieres dar acceso (no hace falta que sea @gmail.com, vale cualquier cuenta de Google):','');
if(!email)return;
email=String(email).trim().toLowerCase();
if(!validarFormatoEmail(email)){toast('Ese texto no parece un correo electrónico válido',true);return;}
if(email===ADMIN_EMAIL.toLowerCase()){toast('Esa cuenta ya es la del Archivero',true);return;}
if(usuarioPorEmail(email)){toast('Ese correo ya estaba en la lista');pintarListaUsuariosAutorizados();return;}
var lista=(usuariosCache||[]).slice();
lista.push({email:email,tipo:'colaborador',fichaId:null});
try{
await guardarUsuarios(lista);
pintarListaUsuariosAutorizados();
/* Añadir el correo a esta lista NO le da por sí solo acceso a nada: la
   app necesita leer usuarios.json (y el resto de archivos del árbol) de
   dentro de la carpeta de Google Drive raíz, y esa carpeta solo la puede
   ver quien tenga permiso de Drive sobre ella. Antes esto quedaba en
   manos del Archivero (compartir la carpeta a mano desde
   drive.google.com), y si se olvidaba, la persona recién añadida se
   conectaba, la app no podía leer usuarios.json (ni nada) por falta de
   permiso, y cargarUsuarios() caía en la lista de 4 correos por defecto
   de hace tiempo, así que salía "cuenta no autorizada" aunque el
   Archivero la hubiera añadido aquí. Ahora se comparte automáticamente
   con el mismo esquema de permisos que ya tienen los demás Cronistas
   en "Genealogia": lector en la carpeta raíz, y editor aparte en DATOS,
   FOTO, DOCUMENTOS y FIRMAS (ver compartirCarpetaRaizConEmail más abajo). */
try{
await compartirCarpetaRaizConEmail(email);
toast('Añadido como Cronista: '+email+'. Se le ha dado acceso a la carpeta de Google Drive del árbol: ya puede entrar en la app con esa cuenta de Google.');
}catch(errShare){
toast('Se añadió a '+email+' a la lista, pero no se pudo compartir automáticamente la carpeta de Drive ('+errShare.message+'). Compártela a mano con esa cuenta desde drive.google.com (lector en GENEALOGIA, editor en DATOS/FOTO/DOCUMENTOS/FIRMAS) o no podrá conectarse.',true);
}
}
catch(err){toast('No se pudo guardar en Drive: '+err.message,true);}
}

async function quitarUsuarioAutorizadoUI(email){
if(!(await confirmarApp('¿Quitar el acceso a '+email+'?')))return;
var lista=(usuariosCache||[]).filter(function(u){return u.email!==email;});
try{
await guardarUsuarios(lista);
pintarListaUsuariosAutorizados();
toast('Acceso retirado a '+email);
await revocarAccesoDriveDeEmail(email); /* mejor esfuerzo: si falla, el correo ya está fuera de la lista, que es lo importante */
}
catch(err){toast('No se pudo guardar en Drive: '+err.message,true);}
}

/* Para usuarios que ya estaban en la lista ANTES de que compartir la
   carpeta de Drive se hiciera automático (ver comentario en
   anadirUsuarioAutorizadoUI): esto vuelve a compartir con cada uno de
   ellos sin borrarlos ni tocar su tipo o ficha vinculada, así no hace
   falta quitarlos y volver a añadirlos (lo que sí perdería esos datos). */
async function reforzarAccesosDriveUI(){
var lista=(usuariosCache||[]).filter(function(u){return u.email!==ADMIN_EMAIL.toLowerCase();});
if(!lista.length){toast('No hay nadie en la lista aparte del Archivero');return;}
if(!(await confirmarApp('¿Volver a compartir la carpeta de Drive con los '+lista.length+' correos de la lista? El Archivero ya tiene acceso, no hace falta incluirlo.')))return;
toast('Reforzando accesos de Drive, un momento...');
var ok=[],fallo=[];
for(var i=0;i<lista.length;i++){
try{await compartirCarpetaRaizConEmail(lista[i].email,lista[i].tipo);ok.push(lista[i].email);}
catch(e){fallo.push(lista[i].email+' ('+e.message+')');}
}
var msg='Accesos reforzados: '+ok.length+' de '+lista.length+'.';
if(fallo.length)msg+=' Fallaron: '+fallo.join(', ')+'. Compártelos a mano desde drive.google.com.';
toast(msg,!!fallo.length);
}

async function compartirCarpetaRaizConEmail(email,tipo){
if(!driveRootFolderId)throw new Error('no hay carpeta raíz de Drive configurada');
var esLec=(tipo==='lector');
await compartirPermisoDrive(driveRootFolderId,email,'reader',true); /* GENEALOGIA: lector, un único aviso por correo */
var carpetaDatos=await obtenerCarpetaDatosId(true);
var carpetaFoto=await obtenerCarpetaFotoId(true);
var carpetaDocs=await obtenerCarpetaDocumentosId(true);
var carpetaFirmas=await obtenerCarpetaFirmasId(true).catch(function(){return null;});
var carpetaConex=await obtenerCarpetaConexionesId(true);
var carpetaAport=await obtenerCarpetaAportacionesId(true);
var subcarpetas=[{id:carpetaDatos,nombre:'DATOS'},{id:carpetaFoto,nombre:'FOTO'},{id:carpetaDocs,nombre:'DOCUMENTOS'},{id:carpetaFirmas,nombre:'FIRMAS'}];
var errores=[];
for(var i=0;i<subcarpetas.length;i++){
if(!subcarpetas[i].id){errores.push(subcarpetas[i].nombre+' (no encontrada)');continue;}
if(esLec){
/* Un Guardián no recibe editor en DATOS, FOTO ni DOCUMENTOS (y si lo tenía, se le baja a lector). */
var okLec=await ajustarRolPermisoDrive(subcarpetas[i].id,email,'reader').catch(function(){return false;});
if(!okLec)errores.push(subcarpetas[i].nombre+': no se pudo dejar solo como lector');
}else{
try{await compartirPermisoDrive(subcarpetas[i].id,email,'writer',false);}
catch(e){errores.push(subcarpetas[i].nombre+': '+e.message);}
}
}
/* CONEXIONES: editor para todos los perfiles (también el Guardián), para que cada cual anote su propia conexión. */
if(!carpetaConex){errores.push('CONEXIONES (no encontrada)');}
else{try{await compartirPermisoDrive(carpetaConex,email,'writer',false);}catch(e2){errores.push('CONEXIONES: '+e2.message);}}
/* APORTACIONES: editor para todos los perfiles (también el Guardián), para poder enviar fotos y documentos. */
if(!carpetaAport){errores.push('APORTACIONES (no encontrada)');}
else{try{await compartirPermisoDrive(carpetaAport,email,'writer',false);}catch(e3){errores.push('APORTACIONES: '+e3.message);}}
if(errores.length)throw new Error('carpeta raíz compartida (lector), pero falló al ajustar: '+errores.join('; '));
return true;
}

async function cambiarTipoUsuarioUI(email,tipo){
var lista=(usuariosCache||[]).slice();
var u=lista.filter(function(x){return x.email===email;})[0];
if(!u){toast('Usuario no encontrado',true);return;}
var tipoAnterior=u.tipo;
u.tipo=normalizarTipoUsuario(tipo);
try{await guardarUsuarios(lista);pintarListaUsuariosAutorizados();toast('Tipo actualizado: '+email+' → '+ETIQUETAS_TIPO_USUARIO[u.tipo]);
if((u.tipo==='lector')!==(tipoAnterior==='lector'))await ajustarPermisosDriveSegunTipo(email,u.tipo);}
catch(err){toast('No se pudo guardar en Drive: '+err.message,true);pintarListaUsuariosAutorizados();}
}

/* ===== Vincular ficha a un usuario (embebido en el panel de Usuarios) ===== */
var vinculoPendienteEmail=null;

async function abrirSelectorVinculoUI(email){
vinculoPendienteEmail=email;
var sel=document.getElementById('vinculoSelectorPersona');
var inp=document.getElementById('buscarVinculoPersona');
var tit=document.getElementById('vinculoSelectorTitulo');
if(tit)tit.textContent='Elegir ficha para '+email;
if(sel){sel.style.display='block';sel.scrollIntoView({block:'nearest'});}
if(inp){inp.value='';filtrarVinculoPersona();setTimeout(function(){inp.focus();},30);}
}

function cerrarSelectorVinculoUI(){
vinculoPendienteEmail=null;
var sel=document.getElementById('vinculoSelectorPersona');
if(sel)sel.style.display='none';
}

function filtrarVinculoPersona(){
var q=(document.getElementById('buscarVinculoPersona').value||'').toLowerCase().trim();
var lista=document.getElementById('listaVinculoPersonas');
if(!lista)return;
var candidatos=[];
if(D&&D.length){
for(var i=0;i<D.length;i++){
var p=D[i];
if(!p||!p.ID)continue;
var txt=fn(p)+' '+p.ID;
if(!q||coincideBusqueda(txt,q))candidatos.push(p);
if(candidatos.length>=40)break;
}
}
if(!candidatos.length){lista.innerHTML='<div style="padding:8px;color:var(--muted);font-size:12px">Ninguna persona coincide.</div>';return;}
lista.innerHTML=candidatos.map(function(p){
var ya=emailVinculadoDeFicha(p.ID);
var aviso=ya?(ya===vinculoPendienteEmail?'':' <span style="color:var(--accent);font-size:10px">(ya vinculada a '+esc(ya)+')</span>'):'';
return '<button type="button" class="herr-item" style="width:100%" onclick="confirmarVinculoFichaUI(\''+safeId(p.ID)+'\')"><div class="herr-icon"><i class="fa-solid fa-user"></i></div><div class="herr-text"><div class="herr-title">'+esc(fn(p).trim())+'</div><div class="herr-desc">ID '+esc(String(p.ID))+aviso+'</div></div></button>';
}).join('');
}

async function confirmarVinculoFichaUI(personaId){
if(!vinculoPendienteEmail){toast('No hay correo pendiente de vincular',true);return;}
if(!personaId||!PI||!PI[personaId]){toast('Esa persona no existe en el árbol',true);return;}
var email=vinculoPendienteEmail;
var lista=(usuariosCache||[]).slice();
var u=lista.filter(function(x){return x.email===email;})[0];
if(!u){toast('Usuario no encontrado',true);return;}
/* Una ficha solo un email: quita el vínculo previo de esa ficha si la tenía otro usuario */
lista.forEach(function(x){if(x.fichaId===String(personaId)&&x.email!==email)x.fichaId=null;});
u.fichaId=String(personaId);
try{
await guardarUsuarios(lista);
vinculoPendienteEmail=null;
var sel=document.getElementById('vinculoSelectorPersona');
if(sel)sel.style.display='none';
pintarListaUsuariosAutorizados();
toast('Vinculado: '+email+' → '+fn(PI[personaId]).trim());
}catch(err){toast('No se pudo guardar en Drive: '+err.message,true);}
}

async function quitarFichaUsuarioUI(email){
if(!(await confirmarApp('¿Quitar el vínculo de ficha de '+email+'?')))return;
var lista=(usuariosCache||[]).slice();
var u=lista.filter(function(x){return x.email===email;})[0];
if(!u){toast('Usuario no encontrado',true);return;}
u.fichaId=null;
try{await guardarUsuarios(lista);pintarListaUsuariosAutorizados();toast('Vínculo de ficha retirado a '+email);}
catch(err){toast('No se pudo guardar en Drive: '+err.message,true);}
}

var conexionesVista={filas:[],orden:'ultima',dir:-1};

async function cargarResumenConexiones(){
var porEmail={};
function fila(email){
var e=String(email||'').trim().toLowerCase();
if(!e)return null;
return porEmail[e]||(porEmail[e]={email:e,nombre:'',ultima:'',veces:0});
}
/* Todos los usuarios autorizados aparecen, aunque nunca se hayan conectado. */
(usuariosCache||[]).forEach(function(u){fila(u.email);});
fila(ADMIN_EMAIL);
/* Anotaciones del antiguo conexiones.json (una por conexión). */
try{
(await descargarConexionesAntiguasDrive()).forEach(function(c){
var f=fila(c.email);if(!f)return;
if(c.nombre&&!f.nombre)f.nombre=c.nombre;
if(c.fecha&&String(c.fecha)>f.ultima)f.ultima=String(c.fecha);
f.veces+=1;
});
}catch(eAnt){}
/* Archivos nuevos: uno por persona. */
var folderId=await obtenerCarpetaConexionesId(true);
if(folderId){
var archivos=(await listarArchivosConexionesDrive(folderId)).filter(function(a){return a.name&&a.name.indexOf(CONEXIONES_PREFIJO)===0;});
for(var i=0;i<archivos.length;i+=6){
var lote=archivos.slice(i,i+6);
var datos=await Promise.all(lote.map(function(a){
return fetch('https://www.googleapis.com/drive/v3/files/'+a.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}})
.then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
}));
datos.forEach(function(x){
if(!x||!x.email)return;
var f=fila(x.email);if(!f)return;
if(x.nombre)f.nombre=x.nombre;
if(x.ultima&&String(x.ultima)>f.ultima)f.ultima=String(x.ultima);
f.veces+=(Number(x.total)>0?Number(x.total):0);
});
}
}
return Object.keys(porEmail).map(function(k){return porEmail[k];});
}

async function refrescarRegistroConexiones(){
var cont=document.getElementById('listaConexiones');
var resumen=document.getElementById('resumenConexiones');
if(resumen)resumen.textContent='';
cont.innerHTML='<div style="padding:10px;color:var(--muted);font-size:13px">Cargando...</div>';
try{
conexionesVista.filas=await cargarResumenConexiones();
pintarListaConexiones();
}catch(err){
cont.innerHTML='<div style="padding:10px;color:var(--muted);font-size:13px">No se pudo cargar el registro de conexiones: '+esc(err.message)+'</div>';
}
}

/* Nombre y apellidos de la ficha vinculada al usuario (vacío si no tiene ficha o no se encuentra). */
function nombreFichaConexion(f){
try{
var id=fichaVinculadaDeEmail(f.email);
if(id&&typeof PI!=='undefined'&&PI&&PI[id])return fn(PI[id]).replace(/\s+/g,' ').trim();
}catch(e){}
return '';
}

function ordenarConexiones(col){
if(conexionesVista.orden===col)conexionesVista.dir=-conexionesVista.dir;
else{conexionesVista.orden=col;conexionesVista.dir=(col==='usuario')?1:-1;}
pintarListaConexiones();
}

function pintarListaConexiones(){
var cont=document.getElementById('listaConexiones');
var resumen=document.getElementById('resumenConexiones');
var filas=(conexionesVista.filas||[]).slice();
if(!filas.length){cont.innerHTML='<div style="padding:10px;color:var(--muted);font-size:13px">Todavía no hay ninguna conexión registrada.</div>';if(resumen)resumen.textContent='';return;}
var col=conexionesVista.orden,dir=conexionesVista.dir;
filas.sort(function(a,b){
var r=0;
if(col==='usuario')r=String(nombreFichaConexion(a)||a.nombre||a.email).localeCompare(String(nombreFichaConexion(b)||b.nombre||b.email),'es',{sensitivity:'base'});
else if(col==='veces')r=a.veces-b.veces;
else{
/* Quien nunca se ha conectado queda siempre al final, en cualquier sentido. */
if(!a.ultima&&!b.ultima)r=0;else if(!a.ultima)return 1;else if(!b.ultima)return -1;
else r=String(a.ultima).localeCompare(String(b.ultima));
}
if(r===0)r=String(a.email).localeCompare(String(b.email));
return r*dir;
});
var nunca=filas.filter(function(f){return !f.veces&&!f.ultima;}).length;
var total=filas.reduce(function(n,f){return n+f.veces;},0);
if(resumen)resumen.textContent=filas.length+' usuarios · '+total+' conexiones registradas'+(nunca?' · '+nunca+(nunca===1?' nunca se ha conectado':' nunca se han conectado'):'');
function cab(id,txt,alin){
var flecha=(col===id)?(dir>0?' ▲':' ▼'):'';
return '<th class="'+(alin||'')+'"><button type="button" class="tbl-conex-ord" onclick="ordenarConexiones(\''+id+'\')" aria-label="Ordenar por '+txt+'">'+txt+flecha+'</button></th>';
}
var cuerpo=filas.map(function(f){
var tipo=tipoDeEmail(f.email);
var etiqueta=tipo&&ETIQUETAS_TIPO_USUARIO[tipo]?ETIQUETAS_TIPO_USUARIO[tipo]:'';
var nombreFicha=nombreFichaConexion(f);
var nombreVisible=nombreFicha||f.nombre;
var principal=nombreVisible?esc(nombreVisible):esc(f.email);
var secundario=(nombreVisible?esc(f.email):'')+(etiqueta?(nombreVisible?' · ':'')+esc(etiqueta):'');
var fechaTxt=f.ultima?new Date(f.ultima).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'<span class="tbl-conex-nunca">Nunca</span>';
return '<tr><td><div class="tbl-conex-nombre">'+principal+'</div>'+(secundario?'<div class="tbl-conex-sub">'+secundario+'</div>':'')+'</td><td>'+fechaTxt+'</td><td class="num">'+f.veces+'</td></tr>';
}).join('');
cont.innerHTML='<table class="tbl-conex"><thead><tr>'+cab('usuario','Usuario')+cab('ultima','Última conexión')+cab('veces','Veces','num')+'</tr></thead><tbody>'+cuerpo+'</tbody></table>';
}
