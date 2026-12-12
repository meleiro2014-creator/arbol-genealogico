/* Gestor de fotos · pasos 8a-8b: «Biblioteca» y «Editar con IA» (sin escritura en Drive). Se carga al abrir su mosaico en index_control. */
var FOTOS_VERSION='2026.12.12.11';
var FOT_POR_PAGINA=48,FOT_PESADA=250*1024,fotTodas=[],fotPag=0,fotTurno=0;
var FOT_FILTROS={todas:function(){return true;},
sinmarca:function(x){return !!x.p&&x.p.TIENEFOTO!=='Sí';},
recon:function(x){return !!(x.p&&x.p.FOTO_RECON);},
pesada:function(x){return x.s>FOT_PESADA;},
huerfana:function(x){return !x.p;}};
function fotEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
async function fotCargar(forzar){
$('#fotTabImp').hidden=!esAdministrador();
var av=$('#fotAviso'),lista=null,fallo='';
av.textContent='Leyendo la carpeta FOTO…';
try{lista=await fotosListaDrive(forzar);}catch(e){fallo=e&&e.message?e.message:String(e);try{lista=await fotosCargarLista();}catch(e2){}}
var a=lista&&lista.archivos||{};
fotTodas=Object.keys(a).map(function(id){var p=PI[id]||null;
return {id:id,p:p,s:a[id].s||0,nom:p?fn(p).trim():'Sin persona · '+(a[id].n||id)};});
fotTodas.sort(function(x,y){return (!x.p-!y.p)||(x.p&&y.p?sn(x.p).localeCompare(sn(y.p),'es'):x.nom.localeCompare(y.nom,'es'));});
if(!lista)av.textContent='No hay lista de fotos todavía. Conecta con Drive y pulsa «Actualizar lista».'+(fallo?' ('+fallo+')':'');
else av.textContent='Lista de Drive del '+new Date(lista.fecha).toLocaleString('es-ES')+(tokenDriveValido()?'':' · sin conexión con Drive: solo se ven las fotos guardadas en este equipo')+(fallo?' · no se ha podido actualizar: '+fallo:'');
Object.keys(FOT_FILTROS).forEach(function(k){var o=$('#fotFiltro option[value="'+k+'"]');o.textContent=o.getAttribute('data-t')+' ('+fotTodas.filter(FOT_FILTROS[k]).length+')';});
fotPag=0;fotPintar();
}
function fotPintar(){
var q=normTxt($('#fotBuscar').value.trim()),f=FOT_FILTROS[$('#fotFiltro').value];
var res=fotTodas.filter(function(x){return f(x)&&(!q||normTxt(x.nom+' '+x.id).indexOf(q)>=0);});
var pags=Math.max(1,Math.ceil(res.length/FOT_POR_PAGINA));fotPag=Math.min(Math.max(fotPag,0),pags-1);
var g=$('#fotRejilla'),cola=[],turno=++fotTurno;g.textContent='';
res.slice(fotPag*FOT_POR_PAGINA,(fotPag+1)*FOT_POR_PAGINA).forEach(function(x){
var c=fotEl('figure','fot'),img=fotEl('img'),cap=fotEl('figcaption'),y=x.p?getYear(x.p):null;
img.alt=x.nom;img.src=FOTO_PIXEL;
cap.appendChild(fotEl('b','',x.nom));
cap.appendChild(fotEl('small','',[y?String(y):'',Math.round(x.s/1024)+' KB',x.p&&x.p.FOTO_RECON?'reconstruida':''].filter(Boolean).join(' · ')));
c.appendChild(img);c.appendChild(cap);g.appendChild(c);
if(x.p){c.tabIndex=0;c.setAttribute('role','button');c.onclick=function(){fotEditar(x.id);};
c.onkeydown=function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();fotEditar(x.id);}};}cola.push({id:x.id,img:img});});
if(!res.length)g.appendChild(fotEl('p','','Ninguna foto coincide. Cambia la búsqueda o el filtro.'));
$('#fotPagina').textContent=res.length+' fotos · página '+(fotPag+1)+' de '+pags;
$('#fotAnt').disabled=fotPag===0;$('#fotSig').disabled=fotPag>=pags-1;
/* 6 descargas a la vez; si cambia la página, se abandona la anterior */
async function obrero(){while(cola.length&&turno===fotTurno){var t=cola.shift();
try{var u=await urlFoto(t.id);if(u)t.img.src=u;else t.img.alt='Foto no disponible';}catch(e){t.img.alt='Foto no disponible';}}}
for(var i=0;i<6;i++)obrero();
}
/* ===== Paso 8b: Editar con IA ===== */
var fotId=null;
function fotPestana(v){
fotUltimaCopiaTexto();
var ed=v===true,imp=v==='imp'&&esAdministrador(),dg=v==='diag';
$('#fotDiag').hidden=!dg;$('#fotTabDiag').setAttribute('aria-pressed',dg);if(dg){$('#fotReducirBtn').hidden=!esAdministrador();fotDiagnostico();}
$('#fotBiblio').hidden=ed||imp||dg;$('#fotEditor').hidden=!ed;$('#fotImportar').hidden=!imp;
$('#fotTabBib').setAttribute('aria-pressed',!ed&&!imp&&!dg);$('#fotTabEd').setAttribute('aria-pressed',ed);$('#fotTabImp').setAttribute('aria-pressed',imp);
}
async function fotEditar(id){
var p=PI[id];if(!p)return;
fotId=id;fotDescartar();fotPestana(true);scrollTo(0,0);
$('#fotSinElegir').hidden=true;$('#fotFicha').hidden=false;
$('#fotNombre').textContent=fn(p).trim()+(getYear(p)?' · '+getYear(p):'');
var img=$('#fotGrande');img.src=FOTO_PIXEL;img.alt='Cargando la foto…';
$('#fotCopiar').disabled=$('#fotBajar').disabled=true;
$('#fotPrompt').innerHTML=gemPanelHtml(id,p);
var d=$('#gem-panel');d.open=true;
var pasos=d.querySelectorAll('p');
if(pasos.length)pasos[pasos.length-1].textContent='Pasos: 1) «Copiar foto» (o «Descargar»), 2) pégala en Gemini junto con el prompt. 3) vuelve aquí, pégala en «Foto editada» y pulsa «Sustituir».';
var u=null;try{u=await urlFoto(id);}catch(e){}
if(fotId!==id)return;/* se eligió otra mientras cargaba */
if(!u){img.alt='Foto no disponible: conecta con Drive y vuelve a elegirla.';return;}
img.src=u;img.alt=fn(p).trim();$('#fotCopiar').disabled=$('#fotBajar').disabled=false;
}
/* El portapapeles solo admite PNG; la promesa dentro de ClipboardItem es lo que pide Safari */
function fotCopiarFoto(){
var id=fotId,fallo=function(){toast('No se ha podido copiar la foto: usa «Descargar».',true);};
try{
var png=fotoDe(id).then(createImageBitmap).then(function(bm){
var c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;c.getContext('2d').drawImage(bm,0,0);
return new Promise(function(ok,ko){c.toBlob(function(b){b?ok(b):ko(new Error('png'));},'image/png');});});
navigator.clipboard.write([new ClipboardItem({'image/png':png})]).then(function(){toast('Foto copiada.');},fallo);
}catch(e){fallo();}
}
async function fotDescargar(){
var id=fotId,b=null;try{b=await fotoDe(id);}catch(e){}
if(!b){toast('Foto no disponible.',true);return;}
var a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=id+'.jpg';
document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},5000);
}
/* ===== Paso 8c: sustituir la foto ===== */
var fotNueva=null,fotAnterior={},fotOcupado=false;
function fotDescartar(){fotNueva=null;$('#fotPrevia').hidden=true;$('#fotBaseRes').textContent='';}
/* 600 px de lado mayor, JPEG 0,85 */
async function fotReducir(blob){
var bm=await createImageBitmap(blob),k=Math.min(1,600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
return c.toDataURL('image/jpeg',0.85);
}
async function fotProponer(blob,recon,base){
var id=fotId;if(!id||!blob)return;
var du;try{du=await fotReducir(blob);}catch(e){toast('Eso no es una imagen que se pueda leer.',true);return;}
if(id!==fotId)return;
fotNueva={id:id,du:du};
$('#fotAntes').src=$('#fotGrande').src;$('#fotDespues').src=du;
$('#fotRecon').checked=recon;$('#fotBase').value=base||'';$('#fotBaseRes').textContent='';
$('#fotPrevia').hidden=false;$('#fotPrevia').scrollIntoView({block:'nearest'});
}
async function fotPegar(){
try{var its=await navigator.clipboard.read();
for(var it of its){var t=it.types.find(function(t){return t.indexOf('image/')===0;});if(t){fotProponer(await it.getType(t),true);return;}}
toast('No hay ninguna imagen en el portapapeles.',true);
}catch(e){toast('No se puede leer el portapapeles: usa Ctrl+V, arrastra la imagen o elige el archivo.',true);}
}
document.addEventListener('paste',function(ev){
if($('#vistaFot').hidden||$('#fotEditor').hidden||!fotId)return;
var f=[].find.call((ev.clipboardData||{}).files||[],function(f){return f.type.indexOf('image/')===0;});
if(f){ev.preventDefault();fotProponer(f,true);}
});
function fotBuscarBase(){
var q=normTxt($('#fotBase').value.trim()),r=$('#fotBaseRes');r.textContent='';
if(q.length<3||PI[q])return;
var n=0;for(var id in PI){var p=PI[id];if(id===fotId||normTxt(fn(p)+' '+id).indexOf(q)<0)continue;
(function(id,p){var b=fotEl('button','btn',fn(p).trim()+(getYear(p)?' · '+getYear(p):''));b.type='button';
b.onclick=function(){$('#fotBase').value=id;r.textContent='Basada en: '+b.textContent;};r.appendChild(b);})(id,p);
if(++n===6)break;}
}
async function fotSustituir(){
var n=fotNueva;if(!n||fotOcupado||n.id!==fotId)return;
var id=n.id,p=PI[id],recon=$('#fotRecon').checked?'1':'',base=recon?$('#fotBase').value.trim():'';
if(base&&(!PI[base]||base===id)){toast('En «Foto basada en» elige una persona de la lista o déjalo vacío.',true);return;}
fotOcupado=true;$('#fotSustituirBtn').disabled=true;
try{
try{var ant=await fotoDe(id);if(ant&&!fotAnterior[id])fotAnterior[id]={b:ant,recon:p.FOTO_RECON||'',base:p.FOTO_BASE||''};}catch(e){}
try{await quitarFotoPendBorrar(id);}catch(e){}
/* Solo el Archivero mueve el original a FOTO-BORRADAS; un Cronista sustituye el contenido del archivo */
await fotosGuardarLocal(id,dataURLABlob(n.du),{origen:'nueva',pendiente:true,noSustituir:false,huerfana:false,obsoleta:false,archivarPrevia:esAdministrador(),lenDU:n.du.length,fotoFecha:new Date().toISOString()});
fotosInvalidarUrl(id);delete FOTOS_DU[id];
var hoy=new Date();
p.FOTO='';p.TIENEFOTO='Sí';p.FOTO_FECHA=hoy.toISOString();p.FOTO_RECON=recon;p.FOTO_BASE=base;
p.FechaEdicion=hoy.getFullYear()+'-'+String(hoy.getMonth()+1).padStart(2,'0')+'-'+String(hoy.getDate()).padStart(2,'0');
await sPersonas([id]);
var subida=false;
if(tokenDriveValido()){try{subida=await fotosSubirUna(id);}catch(e){console.warn('Subida de foto pendiente:',e);}}
toast(subida?'Foto sustituida y subida a Drive.':'Foto guardada en este equipo, pendiente de subir a Drive.',!subida);
var x=fotTodas.find(function(t){return t.id===id;});if(x)x.s=dataURLABlob(n.du).size;
fotPintar();if(fotId===id)fotEditar(id);
}catch(e){toast('No se ha podido sustituir la foto: '+(e&&e.message?e.message:e),true);}
finally{fotOcupado=false;$('#fotSustituirBtn').disabled=false;}
}
/* Restaurar solo propone la foto anterior: se guarda al pulsar «Sustituir» */
async function fotRestaurar(){
var id=fotId,a=fotAnterior[id];
if(a){fotProponer(a.b,!!a.recon,a.base);return;}
try{
if(!tokenDriveValido())throw new Error('conecta con Drive');
var dir=await obtenerCarpetaFotoBorradas(false),fs=[];
if(dir){
var q="'"+dir+"' in parents and trashed=false and properties has { key='origenPersonaId' and value='"+safeId(id)+"' }";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,properties)&pageSize=100',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(!r.ok)throw new Error('Drive respondió '+r.status);
fs=(await r.json()).files||[];}
if(!fs.length){toast('No hay ninguna foto anterior de esta persona en FOTO-BORRADAS.',true);return;}
fs.sort(function(x,y){return String((y.properties||{}).borradaEl).localeCompare(String((x.properties||{}).borradaEl));});
var b=await descargarFotoDriveRobusta(fs[0].id);
if(id===fotId)fotProponer(b,false);
}catch(e){toast('No se ha podido recuperar: '+(e&&e.message?e.message:e),true);}
}
/* ===== Paso 8d: subir fotos desde el ordenador (solo Archivero) ===== */
var fotCola=[],fotSubiendoLote=false,fotCancelar=false;
async function fotElegir(input){
var files=[].slice.call(input.files||[]);input.value='';
if(!files.length||fotSubiendoLote)return;
var inf=$('#fotImpInfo'),btn=$('#fotImpSubir');fotCola=[];btn.hidden=true;
if(!esAdministrador())return;
if(!driveRootFolderId||!tokenDriveValido()){inf.textContent='Conecta con Google Drive y vuelve a elegir las fotos.';return;}
inf.textContent='Comparando con la carpeta FOTO…';
var lista;try{lista=await fotosListaDrive(true);if(!lista)throw new Error('no hay lista');}catch(e){inf.textContent='No se ha podido leer la carpeta FOTO: '+(e.message||e);return;}
var todas=$('#fotModo').value==='todas',porId={},sin=[],otros=0,iguales=0,sustituyen=0;
files.forEach(function(f){
var ruta=f.webkitRelativePath||'';
if(ruta&&ruta.split('/').length!==2)return;/* las subcarpetas se ignoran */
if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)){otros++;return;}
var id=f.name.replace(/\.[^.]+$/,'');
if(!PI[id]){sin.push(f.name);return;}
if(!porId[id]||f.lastModified>porId[id].lastModified)porId[id]=f;});
Object.keys(porId).forEach(function(id){
var en=lista.archivos[id],f=porId[id];
if(!todas&&en&&en.s>0&&(f.lastModified||0)<=(Date.parse(en.m)||0)){iguales++;return;}
if(en)sustituyen++;fotCola.push({id:id,f:f});});
inf.textContent='Para subir: '+fotCola.length+' (sustituyen a otra: '+sustituyen+') · sin cambios: '+iguales+' · sin persona: '+sin.length+(sin.length?' ('+sin.slice(0,10).join(', ')+(sin.length>10?'…':'')+')':'')+(otros?' · no son imágenes: '+otros:'');
btn.textContent='Subir '+fotCola.length+' fotos';btn.hidden=!fotCola.length;
}
async function fotSubirLote(){
if(fotSubiendoLote||!fotCola.length||!esAdministrador())return;
var cola=fotCola,inf=$('#fotImpProg'),ids=[],subidas=0,pendientes=0,errores=[],i=0;
fotCola=[];fotSubiendoLote=true;fotCancelar=false;$('#fotImpSubir').hidden=true;$('#fotImpCancelar').hidden=false;
try{
for(;i<cola.length&&!fotCancelar&&tokenDriveValido();i++){
var id=cola[i].id,p=PI[id];inf.textContent='Subiendo '+(i+1)+' de '+cola.length+'…';
try{
var du=await fotReducir(cola[i].f);
try{await quitarFotoPendBorrar(id);}catch(e){}
await fotosGuardarLocal(id,dataURLABlob(du),{origen:'nueva',pendiente:true,noSustituir:false,huerfana:false,obsoleta:false,archivarPrevia:true,lenDU:du.length,fotoFecha:new Date().toISOString()});
fotosInvalidarUrl(id);delete FOTOS_DU[id];
p.FOTO='';p.TIENEFOTO='Sí';p.FOTO_FECHA=new Date().toISOString();ids.push(id);
var ok=false;try{ok=await fotosSubirUna(id);}catch(e){console.warn('Subida pendiente '+id,e);}
if(ok)subidas++;else pendientes++;
}catch(e){errores.push(cola[i].f.name);}
if(ids.length>=50)await sPersonas(ids.splice(0));
}
if(ids.length)await sPersonas(ids);
inf.textContent='Terminado. Subidas: '+subidas+' · pendientes de subir: '+pendientes+(errores.length?' · con error: '+errores.join(', '):'')+(i<cola.length?' · sin procesar: '+(cola.length-i)+' (vuelve a elegirlas con «Solo las que han cambiado»)':'');
}catch(e){inf.textContent='La subida se ha interrumpido: '+(e.message||e);}
finally{fotSubiendoLote=false;$('#fotImpCancelar').hidden=true;}
fotCargar(true);
}
/* ===== Paso 8e: sin persona y diagnóstico ===== */
var fotDiagTurno=0;
function fotNombres(ids){return ids.slice(0,20).map(function(id){return PI[id]?fn(PI[id]).trim()+' ('+id+')':id;}).join(', ')+(ids.length>20?'…':'');}
function fotBoton(txt,fnc){var b=fotEl('button','btn',txt);b.type='button';b.onclick=fnc;return b;}
async function fotDiagnostico(){
var t=++fotDiagTurno,est=$('#fotDiagEstado'),marcas=$('#fotDiagMarcas'),sin=$('#fotDiagSin');
est.textContent='Comprobando…';marcas.textContent=sin.textContent='';
try{
var lista=null;try{lista=await fotosListaDrive(false);}catch(e){lista=await fotosCargarLista();}
var r=await fotosResumen(),meta=await fotosCargarMeta(),borrar=await cargarFotosPendBorrar(),esp=null;
try{esp=await navigator.storage.estimate();}catch(e){}
if(t!==fotDiagTurno)return;
var pend=Object.keys(meta).filter(function(id){return meta[id].pendiente;}),mb=function(n){return (n/1048576).toFixed(1)+' MB';};
est.textContent='';
[ 'Fotos guardadas en este equipo: '+r.n+' ('+mb(r.bytes)+')',
esp?'Espacio usado por la aplicación: '+mb(esp.usage||0)+' de '+mb(esp.quota||0):'',
'Pendientes de subir: '+pend.length+(pend.length?' · '+fotNombres(pend):''),
'Pendientes de borrar en Drive: '+borrar.length+(borrar.length?' · se borran desde el Libro al conectar':'')
].filter(Boolean).forEach(function(x){est.appendChild(fotEl('p','',x));});
if(pend.length)est.appendChild(fotBoton('Subir ahora',async function(){
if(!tokenDriveValido()){toast('Conecta con Google Drive primero.',true);return;}
this.disabled=true;
try{var o=await fotosProcesarSalida();toast('Subidas: '+o.subidas+(o.quedan?' · pendientes: '+o.quedan:''),!!o.quedan);}catch(e){toast('No se han podido subir: '+(e.message||e),true);}
fotDiagnostico();}));
if(!lista||!lista.archivos){marcas.textContent='Conecta con Drive para comparar con la carpeta FOTO.';return;}
var a=lista.archivos,faltan=[],sobran=[];
D.forEach(function(p){var enD=!!(a[p.ID]&&a[p.ID].s>0);
if(enD&&p.TIENEFOTO!=='Sí')faltan.push(p.ID);else if(!enD&&p.TIENEFOTO==='Sí')sobran.push(p.ID);});
marcas.appendChild(fotEl('p','','Con foto en Drive y sin marcar «Tiene foto»: '+faltan.length+(faltan.length?' · '+fotNombres(faltan):'')));
marcas.appendChild(fotEl('p','','Marcadas «Tiene foto» sin archivo en Drive (no se cambian): '+sobran.length+(sobran.length?' · '+fotNombres(sobran):'')));
if(faltan.length&&esAdministrador())marcas.appendChild(fotBoton('Comprobar y marcar con Drive',function(){fotMarcar(this);}));
var huer=Object.keys(a).filter(function(id){return !PI[id];});
sin.appendChild(fotEl('p','','Fotos sin persona: '+huer.length+(huer.length>48?' (se muestran 48)':'')));
var g=fotEl('div','fot-rejilla');sin.appendChild(g);
huer.slice(0,48).forEach(function(id){
var c=fotEl('figure'),img=fotEl('img');img.alt=a[id].n||id;img.src=FOTO_PIXEL;c.appendChild(img);c.appendChild(fotEl('small','',a[id].n||id));
if(esAdministrador())c.appendChild(fotBoton('Quitar',function(){fotQuitar(id,a[id],lista.folderId);}));
g.appendChild(c);urlFoto(id).then(function(u){if(u)img.src=u;}).catch(function(){});});
}catch(e){est.textContent='No se ha podido hacer el diagnóstico: '+(e.message||e);}
}
/* Solo añade marcas «Sí», con la lista recién leída de Drive */
async function fotMarcar(b){
if(!esAdministrador())return;
if(!tokenDriveValido()){toast('Conecta con Google Drive primero.',true);return;}
b.disabled=true;
try{
var l=await fotosListaDrive(true),ids=[];
D.forEach(function(p){var a=l.archivos[p.ID];if(a&&a.s>0&&p.TIENEFOTO!=='Sí'){p.TIENEFOTO='Sí';ids.push(p.ID);}});
if(ids.length)await sPersonas(ids,{marcarANOCALCSucio:false});
toast(ids.length+' fichas marcadas.');
}catch(e){toast('No se ha podido marcar: '+(e.message||e),true);}
fotDiagnostico();
}
/* No borra: mueve el archivo a FOTO-BORRADAS */
async function fotQuitar(id,a,folderId){
if(!esAdministrador())return;
if(!tokenDriveValido()){toast('Conecta con Google Drive primero.',true);return;}
if(!(await confirmarApp('¿Mover «'+(a.n||id)+'» a FOTO-BORRADAS? Comprueba antes que tu árbol está al día: podría ser de una persona nueva.')))return;
try{
await archivarFotoEnBorradas(a.f,id,folderId,a.n);
fotosInvalidarUrl(id);await fotosListaDrive(true);toast('Foto movida a FOTO-BORRADAS.');
}catch(e){toast('No se ha podido mover: '+(e.message||e),true);}
fotDiagnostico();
}
/* ===== Paso 8f: copia de seguridad de la carpeta FOTO (solo Archivero) ===== */
var fotCopiando=false,fotCopiaCancelar=false,FOT_ZIP_MAX=200*1024*1024;
function fotUltimaCopiaTexto(){var f='';try{f=localStorage.getItem('fotUltimaCopia')||'';}catch(e){}
$('#fotCopiaFecha').textContent=f?'Última copia completa desde este equipo: '+new Date(f).toLocaleString('es-ES'):'Todavía no consta ninguna copia completa desde este equipo.';}
/* copiado de index.html; gfoCrc32 viene de exportar.js */
function gfoZip(entradas){
var partes=[],central=[],offset=0,enc=new TextEncoder();
entradas.forEach(function(e){
var nm=enc.encode(e.nombre),crc=gfoCrc32(e.datos),sz=e.datos.length;
var lh=new DataView(new ArrayBuffer(30));
lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,0,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
partes.push(lh.buffer,nm,e.datos);
var ch=new DataView(new ArrayBuffer(46));
ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,0,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,offset,true);
central.push(ch.buffer,nm);
offset+=30+nm.length+sz;
});
var cd=0;central.forEach(function(b){cd+=b.byteLength;});
var end=new DataView(new ArrayBuffer(22));
end.setUint32(0,0x06054b50,true);end.setUint16(8,entradas.length,true);end.setUint16(10,entradas.length,true);end.setUint32(12,cd,true);end.setUint32(16,offset,true);
return new Blob(partes.concat(central,[end.buffer]),{type:'application/zip'});
}
async function fotCopia(enZip){
if(fotCopiando||fotSubiendoLote||!esAdministrador())return;
var inf=$('#fotCopiaProg'),dir=null;
if(!driveRootFolderId||!tokenDriveValido()){inf.textContent='Conecta con Google Drive y vuelve a pulsar.';return;}
if(!enZip){
if(!window.showDirectoryPicker){inf.textContent='Este navegador no deja elegir carpeta: usa «Descargar en ZIP».';return;}
try{dir=await window.showDirectoryPicker({mode:'readwrite'});}catch(e){return;}}
fotCopiando=true;fotCopiaCancelar=false;$('#fotCopiaCancelar').hidden=false;
var hechas=0,iguales=0,errores=[],i=0,pausa=false;
try{
inf.textContent='Leyendo la carpeta FOTO…';
if(enZip)await cargarScriptControl('exportar.js?v='+APP_VERSION);
var lista=await fotosListaDrive(true);
if(!lista||!lista.archivos)throw new Error('no se pudo leer la carpeta FOTO');
var ids=Object.keys(lista.archivos),todas=$('#fotCopiaModo').value==='todas',parte=[],peso=0,n=0;
var volcar=function(){if(!parte.length)return;descargarBlobControl(gfoZip(parte),'copia-FOTO-'+new Date().toISOString().slice(0,10)+'-parte'+(++n)+'.zip');parte=[];peso=0;};
var una=async function(id){
var a=lista.archivos[id],nombre=String(a.n||id+'.jpg').replace(/[\\\/:*?"<>|]/g,'_');
try{
if(dir&&!todas){try{var ya=await (await dir.getFileHandle(nombre)).getFile();
if(ya.size===a.s&&ya.lastModified>=(Date.parse(a.m)||0)){iguales++;return;}}catch(e){}}
var b=await descargarFotoDriveRobusta(a.f);
if(!b||!b.size)throw new Error('vacía');
if(dir){var w=await (await dir.getFileHandle(nombre,{create:true})).createWritable();await w.write(b);await w.close();}
else{parte.push({nombre:nombre,datos:new Uint8Array(await b.arrayBuffer())});peso+=b.size;}
hechas++;
}catch(e){if(e&&e.pausa)pausa=true;else errores.push(nombre);}
};
for(;i<ids.length&&!fotCopiaCancelar&&!pausa;i+=4){
await Promise.all(ids.slice(i,i+4).map(una));
inf.textContent='Copiando… '+Math.min(i+4,ids.length)+' de '+ids.length;
if(peso>=FOT_ZIP_MAX)volcar();
}
volcar();
var completa=i>=ids.length&&!pausa&&!errores.length;
if(completa){try{localStorage.setItem('fotUltimaCopia',new Date().toISOString());}catch(e){}}
inf.textContent=(completa?'Copia completa. ':'Copia incompleta. ')+'Descargadas: '+hechas+(iguales?' · ya estaban: '+iguales:'')+(n?' · partes ZIP: '+n:'')+(errores.length?' · con error: '+errores.length+' ('+errores.slice(0,10).join(', ')+')':'')+(pausa?' · se perdió la sesión de Google':'');
}catch(e){inf.textContent='No se ha podido hacer la copia: '+(e&&e.message?e.message:e);}
finally{fotCopiando=false;$('#fotCopiaCancelar').hidden=true;fotUltimaCopiaTexto();}
}
/* ===== Paso 8g: reducir fotos pesadas y descargar para usar sin conexión ===== */
var FOT_CACHE_N=2000,FOT_CACHE_BYTES=150*1024*1024;
function fotTarea(){
if(fotCopiando||fotSubiendoLote){toast('Ya hay un proceso de fotos en curso.',true);return false;}
if(!driveRootFolderId||!tokenDriveValido()){toast('Conecta con Google Drive primero.',true);return false;}
fotCopiando=true;fotCopiaCancelar=false;$('#fotTareaCancelar').hidden=false;return true;
}
function fotFinTarea(){fotCopiando=false;$('#fotTareaCancelar').hidden=true;fotDiagnostico();}
/* Solo Archivero: el original va siempre a FOTO-BORRADAS */
async function fotReducirPesadas(){
if(!esAdministrador()||!fotTarea())return;
var inf=$('#fotTareaProg'),hechas=0,igual=0,pend=0,errores=[];
try{
var lista=await fotosListaDrive(true),meta=await fotosCargarMeta();
var ids=Object.keys(lista.archivos).filter(function(id){return lista.archivos[id].s>FOT_PESADA&&PI[id]&&!(meta[id]&&meta[id].pendiente);});
if(!ids.length){inf.textContent='No hay fotos de más de 250 KB.';return;}
if(!(await confirmarApp('Se van a reducir '+ids.length+' fotos a 600 px. Los originales se guardan en FOTO-BORRADAS. ¿Continuar?')))return;
for(var i=0;i<ids.length&&!fotCopiaCancelar&&tokenDriveValido();i++){
var id=ids[i],a=lista.archivos[id];inf.textContent='Reduciendo '+(i+1)+' de '+ids.length+'…';
try{
var du=await fotReducir(await descargarFotoDriveRobusta(a.f)),nb=dataURLABlob(du);
if(nb.size>a.s*0.9){igual++;continue;}
await fotosGuardarLocal(id,nb,{origen:'nueva',pendiente:true,noSustituir:false,huerfana:false,obsoleta:false,archivarPrevia:true,lenDU:du.length,fotoFecha:new Date().toISOString()});
fotosInvalidarUrl(id);delete FOTOS_DU[id];
var ok=false;try{ok=await fotosSubirUna(id);}catch(e){console.warn('Subida pendiente '+id,e);}
if(ok)hechas++;else pend++;
}catch(e){errores.push(id);}
}
inf.textContent='Reducidas: '+hechas+(igual?' · sin ganancia (no se tocan): '+igual:'')+(pend?' · pendientes de subir: '+pend:'')+(errores.length?' · con error: '+errores.length:'')+(i<ids.length?' · sin procesar: '+(ids.length-i):'');
await fotosListaDrive(true);
}catch(e){inf.textContent='No se ha podido reducir: '+(e&&e.message?e.message:e);}
finally{fotFinTarea();}
}
async function fotSinConexion(){
if(!fotTarea())return;
var inf=$('#fotTareaProg'),nuevas=0,fallos=0;
try{
var lista=await fotosListaDrive(true),meta=await fotosCargarMeta(),r=await fotosResumen(),n=r.n,bytes=r.bytes;
var ids=Object.keys(lista.archivos).filter(function(id){return !meta[id]||meta[id].obsoleta;});
var lleno=function(){return n>=FOT_CACHE_N||bytes>=FOT_CACHE_BYTES;};
for(var i=0;i<ids.length&&!fotCopiaCancelar&&!lleno()&&tokenDriveValido();i++){
inf.textContent='Descargando '+(i+1)+' de '+ids.length+'…';
var b=await fotoDe(ids[i]);
if(b){nuevas++;n++;bytes+=b.size;}else fallos++;
}
inf.textContent='Descargadas ahora: '+nuevas+(fallos?' · fallidas: '+fallos:'')+(i<ids.length?' · quedan sin descargar: '+(ids.length-i)+(lleno()?' (límite de 2.000 fotos o 150 MB)':''):' · están todas en este equipo');
}catch(e){inf.textContent='No se ha podido descargar: '+(e&&e.message?e.message:e);}
finally{fotFinTarea();}
}
