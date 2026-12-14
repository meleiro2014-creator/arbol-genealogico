/* Gestor de fotos · pasos 8a-8b: «Biblioteca» y «Editar con IA» (sin escritura en Drive). Se carga al abrir su mosaico en index_control. */
var FOTOS_VERSION='2026.12.14.2';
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
return {id:id,p:p,s:a[id].s||0,m:a[id].m||'',nom:p?fn(p).trim():'Sin persona · '+(a[id].n||id)};});
/* más recientes primero (fecha de modificación en Drive); las que no la tienen, al final y por el orden de siempre */
fotTodas.sort(function(x,y){return (x.m<y.m?1:x.m>y.m?-1:0)||(!x.p-!y.p)||(x.p&&y.p?sn(x.p).localeCompare(sn(y.p),'es'):x.nom.localeCompare(y.nom,'es'));});
if(!lista)av.textContent='No hay lista de fotos todavía. Conecta con Drive y pulsa «Actualizar lista».'+(fallo?' ('+fallo+')':'');
else av.textContent='Lista de Drive del '+new Date(lista.fecha).toLocaleString('es-ES')+(tokenDriveValido()?'':' · sin conexión con Drive: solo se ven las fotos guardadas en este equipo')+(fallo?' · no se ha podido actualizar: '+fallo:'');
Object.keys(FOT_FILTROS).forEach(function(k){var o=$('#fotFiltro option[value="'+k+'"]');o.textContent=o.getAttribute('data-t')+' ('+fotTodas.filter(FOT_FILTROS[k]).length+')';});
fotPag=0;fotPintar();fotMarcarBtnPintar();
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
cap.appendChild(fotEl('small','',[y?String(y):'',Math.round(x.s/1024)+' KB',x.m?'cambio '+new Date(x.m).toLocaleDateString('es-ES'):'',x.p&&x.p.FOTO_RECON?'reconstruida':''].filter(Boolean).join(' · ')));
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
var ed=v===true,imp=v==='imp'&&esAdministrador(),dg=v==='diag',cal=v==='cal';
$('#fotCal').hidden=!cal;$('#fotTabCal').setAttribute('aria-pressed',cal);if(cal)fotCalAbrir();
$('#fotDiag').hidden=!dg;$('#fotTabDiag').setAttribute('aria-pressed',dg);if(dg){$('#fotReducirBtn').hidden=!esAdministrador();fotDiagnostico();}
$('#fotBiblio').hidden=ed||imp||dg||cal;$('#fotEditor').hidden=!ed;$('#fotImportar').hidden=!imp;
$('#fotTabBib').setAttribute('aria-pressed',!ed&&!imp&&!dg&&!cal);$('#fotTabEd').setAttribute('aria-pressed',ed);$('#fotTabImp').setAttribute('aria-pressed',imp);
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
img.src=u;img.alt=fn(p).trim();$('#fotCopiar').disabled=$('#fotBajar').disabled=false;fotMarcarBtnPintar();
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
/* Lado mayor máximo 1200 px (10 cm a 300 ppp), JPEG 0,85. Nunca amplía. Si la imagen trae transparencia, queda sobre el crema del programa, no sobre blanco. */
var FOT_LADO_MAX=1200,FOT_FONDO='#FBF7F0';
async function fotReducir(blob){
var bm=await createImageBitmap(blob),k=Math.min(1,FOT_LADO_MAX/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
var x=c.getContext('2d');x.fillStyle=FOT_FONDO;x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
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
fotRecPanel();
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
/* ===== Recuperar originales de FOTO-BORRADAS por día y franja horaria (solo Archivero) ===== */
/* Cada original archivado lleva en Drive las propiedades origenPersonaId y borradaEl (hora exacta, ISO), aunque su nombre sea fecha_ID.jpg.
   No mueve ni borra nada de FOTO-BORRADAS: descarga una copia, la reduce (opcional) y la guarda como foto actual de esa persona. */
var fotRecCand=[];
function fotRecFechaLocal(d){var p=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());}
function fotRecPanel(){
var dg=$('#fotDiag');if(!dg||$('#fotRecup')||!esAdministrador())return;
var w=fotEl('section','');w.id='fotRecup';
w.appendChild(fotEl('h3','','Recuperar originales de FOTO-BORRADAS'));
w.appendChild(fotEl('p','','Busca las fotos archivadas en una franja de fecha y hora (por ejemplo, la reducción de ayer por la tarde) y vuelve a poner el original como foto actual. No saca nada de FOTO-BORRADAS.'));
var ay=new Date();ay.setDate(ay.getDate()-1);
var d1=new Date(ay.getFullYear(),ay.getMonth(),ay.getDate(),12,0),d2=new Date(ay.getFullYear(),ay.getMonth(),ay.getDate(),23,59);
var f1=fotEl('label','','Desde '),i1=fotEl('input');i1.type='datetime-local';i1.id='fotRecDesde';i1.value=fotRecFechaLocal(d1);f1.appendChild(i1);
var f2=fotEl('label','',' Hasta '),i2=fotEl('input');i2.type='datetime-local';i2.id='fotRecHasta';i2.value=fotRecFechaLocal(d2);f2.appendChild(i2);
var f3=fotEl('label','',' Al recuperar: '),s=fotEl('select');s.id='fotRecModo';
[['reducir','recuperar y reducir a '+FOT_LADO_MAX+' px'],['original','solo recuperar el original (sin reducir)']].forEach(function(o){var op=fotEl('option','',o[1]);op.value=o[0];s.appendChild(op);});f3.appendChild(s);
var d=fotEl('div','');d.appendChild(f1);d.appendChild(f2);d.appendChild(f3);w.appendChild(d);
var bb=fotBoton('Buscar originales',fotRecBuscar);bb.id='fotRecBuscar';w.appendChild(bb);
var bp=fotBoton('Parar',function(){fotCopiaCancelar=true;});bp.id='fotRecParar';bp.hidden=true;w.appendChild(bp);
var inf=fotEl('p','');inf.id='fotRecInfo';w.appendChild(inf);
var lst=fotEl('div','');lst.id='fotRecLista';lst.style.cssText='max-height:320px;overflow:auto;margin:.5em 0';w.appendChild(lst);
var go=fotBoton('Recuperar',fotRecEjecutar);go.id='fotRecGo';go.hidden=true;w.appendChild(go);
var pr=fotEl('p','');pr.id='fotRecProg';w.appendChild(pr);
var bar=$('#fotRestBarra'),dia=$('#fotRestDia');
if(bar&&dia){bar.hidden=false;dia.value=fotRecFechaLocal(ay).slice(0,10);}
dg.appendChild(w);
}
/* Botón «Devolver originales de ese día» de la página: rellena la franja con el día entero y busca (después se puede afinar la hora) */
function fotDevolverOriginales(){
var dia=$('#fotRestDia')&&$('#fotRestDia').value;
if(!dia){toast('Elige el día en que se archivaron.',true);return;}
fotRecPanel();
$('#fotRecDesde').value=dia+'T00:00';$('#fotRecHasta').value=dia+'T23:59';
$('#fotRecup').scrollIntoView({block:'nearest'});
fotRecBuscar();
}
function fotRecContar(){var n=fotRecCand.filter(function(c){return c.ok;}).length,b=$('#fotRecGo');b.textContent='Recuperar '+n+' fotos';b.disabled=!n;}
async function fotRecBuscar(){
if(!esAdministrador()||fotCopiando||fotSubiendoLote){toast('Ya hay un proceso de fotos en curso.',true);return;}
var inf=$('#fotRecInfo'),lst=$('#fotRecLista'),go=$('#fotRecGo'),bb=$('#fotRecBuscar');
var desde=new Date($('#fotRecDesde').value).getTime(),hasta=new Date($('#fotRecHasta').value).getTime();
lst.textContent='';go.hidden=true;fotRecCand=[];
if(isNaN(desde)||isNaN(hasta)||hasta<desde){inf.textContent='Elige bien las dos fechas: «Hasta» debe ser posterior a «Desde».';return;}
if(!driveRootFolderId||!tokenDriveValido()){inf.textContent='Conecta con Google Drive y vuelve a pulsar.';return;}
bb.disabled=true;
try{
inf.textContent='Leyendo FOTO-BORRADAS…';
var dir=await obtenerCarpetaFotoBorradas(false);
if(!dir){inf.textContent='No existe la carpeta FOTO-BORRADAS.';return;}
var todos=[],tok='';
do{
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent("'"+dir+"' in parents and trashed=false")+'&fields='+encodeURIComponent('nextPageToken,files(id,name,size,properties)')+'&pageSize=1000'+(tok?'&pageToken='+encodeURIComponent(tok):''),{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var j=await r.json();todos=todos.concat(j.files||[]);tok=j.nextPageToken||'';
inf.textContent='Leyendo FOTO-BORRADAS… '+todos.length+' archivos';
}while(tok);
var enFranja=todos.filter(function(f){var p=f.properties||{},b=Date.parse(p.borradaEl);return p.origenPersonaId&&b>=desde&&b<=hasta;});
/* si una persona tiene varios en la franja, el original es el de mayor tamaño */
var por={};enFranja.forEach(function(f){var id=f.properties.origenPersonaId;if(!por[id]||Number(f.size)>Number(por[id].size))por[id]=f;});
var lista=await fotosListaDrive(true),a=lista&&lista.archivos||{};
var cnt={sinPersona:0,sinActual:0,pequena:0,yaIgual:0,cambiada:0};
Object.keys(por).forEach(function(id){
var f=por[id],act=a[id],b=Date.parse(f.properties.borradaEl),tam=Number(f.size)||0;
if(!PI[id]){cnt.sinPersona++;return;}
if(!act){cnt.sinActual++;return;}
if(tam<=FOT_PESADA){cnt.pequena++;return;}
if(tam<=act.s){cnt.yaIgual++;return;}
if(Date.parse(act.m)>b+30*60000){cnt.cambiada++;return;}
fotRecCand.push({id:id,fid:f.id,tam:tam,act:act.s,hora:b,ok:true});});
fotRecCand.sort(function(x,y){return fn(PI[x.id]).localeCompare(fn(PI[y.id]),'es');});
inf.textContent='En esa franja hay '+enFranja.length+' archivos en FOTO-BORRADAS ('+Object.keys(por).length+' personas). Se pueden recuperar: '+fotRecCand.length+
' · ya recuperadas o con foto actual igual o mayor: '+cnt.yaIgual+' · modificadas después (no se tocan): '+cnt.cambiada+' · originales de 250 KB o menos (no son de la reducción): '+cnt.pequena+' · sin foto actual en FOTO: '+cnt.sinActual+' · sin persona: '+cnt.sinPersona+'.';
fotRecCand.forEach(function(c){
var l=fotEl('label',''),ch=fotEl('input');ch.type='checkbox';ch.checked=true;ch.onchange=function(){c.ok=ch.checked;fotRecContar();};
l.appendChild(ch);l.appendChild(document.createTextNode(' '+fn(PI[c.id]).trim()+' · original '+Math.round(c.tam/1024)+' KB · ahora '+Math.round(c.act/1024)+' KB · archivada a las '+new Date(c.hora).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})));
l.style.display='block';lst.appendChild(l);});
go.hidden=!fotRecCand.length;fotRecContar();
}catch(e){inf.textContent='No se ha podido buscar: '+(e&&e.message?e.message:e);}
finally{bb.disabled=false;}
}
async function fotRecEjecutar(){
var sel=fotRecCand.filter(function(c){return c.ok;}),pr=$('#fotRecProg'),modo=$('#fotRecModo').value;
if(!sel.length||!esAdministrador())return;
if(!(await confirmarApp('Se van a recuperar '+sel.length+' originales ('+(modo==='reducir'?'reducidos a '+FOT_LADO_MAX+' px':'sin reducir')+'). Sustituyen a la foto actual; los originales siguen en FOTO-BORRADAS. ¿Continuar?')))return;
if(!fotTarea())return;
var hechas=0,pend=0,errores=[],i=0,pausa=false;
$('#fotRecGo').hidden=true;$('#fotRecParar').hidden=false;
try{
for(;i<sel.length&&!fotCopiaCancelar&&!pausa&&tokenDriveValido();i++){
var c=sel[i];pr.textContent='Recuperando '+(i+1)+' de '+sel.length+'…';
try{
var b=await descargarFotoDriveRobusta(c.fid);
if(!b||!b.size)throw new Error('vacía');
var fin=b,len=b.size;
if(modo==='reducir'){var du=await fotReducir(b),nb=dataURLABlob(du);if(nb.size<b.size){fin=nb;len=du.length;}}
try{await quitarFotoPendBorrar(c.id);}catch(e){}
await fotosGuardarLocal(c.id,fin,{origen:'nueva',pendiente:true,noSustituir:false,huerfana:false,obsoleta:false,archivarPrevia:false,lenDU:len,fotoFecha:new Date().toISOString()});
fotosInvalidarUrl(c.id);delete FOTOS_DU[c.id];
var ok=false;try{ok=await fotosSubirUna(c.id);}catch(e){console.warn('Subida pendiente '+c.id,e);}
if(ok)hechas++;else pend++;
c.ok=false;
}catch(e){if(e&&e.pausa)pausa=true;else errores.push(c.id);}
}
pr.textContent='Recuperadas: '+hechas+(pend?' · pendientes de subir (pulsa «Subir ahora»): '+pend:'')+(errores.length?' · con error: '+errores.length+' ('+errores.slice(0,10).join(', ')+')':'')+(i<sel.length?' · sin procesar: '+(sel.length-i)+(pausa?' (se perdió la sesión de Google)':''):'');
try{await fotosListaDrive(true);}catch(e){}
}catch(e){pr.textContent='No se ha podido recuperar: '+(e&&e.message?e.message:e);}
finally{$('#fotRecParar').hidden=true;fotFinTarea();fotCargar(false);}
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
if(!(await confirmarApp('Se van a reducir '+ids.length+' fotos a '+FOT_LADO_MAX+' px como máximo. Los originales se guardan en FOTO-BORRADAS. ¿Continuar?')))return;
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
/* ===== Calidad de las fotos: mismos criterios para todas, y limpieza de fotos sin personas ===== */
var FOT_CRIT={version:1,
lado:512,          /* todas se analizan reducidas a este lado mayor */
cuadrada:0.02,     /* diferencia máxima entre ancho y alto */
margen:0.08,       /* aire mínimo arriba y a los lados de la cabeza */
cabezaMax:0.65,    /* altura máxima de la cabeza respecto a la foto */
pelo:0.35,barbilla:0.05,oreja:0.10, /* el detector da la cara: se amplía hasta la cabeza */
rostro:0.5,indicio:0.3,  /* seguridad del rostro: para medir / para no dar la foto por vacía */
persona:0.03,      /* menos superficie de persona que esto (y sin rostro) = sin persona */
fondoDesv:40,fondoGrad:12,
tonoMax:12,        /* distancia de color (ΔE) máxima entre el fondo y el crema del programa */
crema:[251,247,240]}; /* #FBF7F0 */
var FOT_MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14',
FOT_MODELOS='https://storage.googleapis.com/mediapipe-models/';
var FOT_MOTIVOS={cuadrada:'No es cuadrada',cortado:'Rostro cortado',borde:'Rostro pegado al borde',ampliado:'Rostro demasiado ampliado',fondo:'Fondo no homogéneo',tono:'Fondo de otro tono que el crema',dudosa:'Sin rostro claro',sinpersona:'Sin personas'};
var fotCalRes={},fotCalSel={},fotCalPag=0,fotCalTurno=0,fotCalActivo=false,fotCalParar=false,fotDetector=null;

/* Función pura: medidas -> motivos. */
function fotEvaluar(w,h,caras,fondo,persona){
var C=FOT_CRIT,m=[];
if(Math.abs(w-h)/Math.max(w,h)>C.cuadrada)m.push('cuadrada');
var claras=caras.filter(function(c){return c.s>=C.rostro;});
var hayIndicio=caras.some(function(c){return c.s>=C.indicio;});
if(!claras.length){
if(!hayIndicio&&persona<C.persona)return ['sinpersona'].concat(m);
m.push('dudosa');
}else{
var mayor=Math.max.apply(null,claras.map(function(c){return c.h;})),cortado=false,borde=false;
claras.filter(function(c){return c.h>=mayor*0.4;}).forEach(function(c){
var x0=(c.x-c.w*C.oreja)/w,x1=(c.x+c.w*(1+C.oreja))/w,y0=(c.y-c.h*C.pelo)/h,y1=(c.y+c.h*(1+C.barbilla))/h;
if(x0<-0.01||x1>1.01||y0<-0.01||y1>1.01)cortado=true;
else if(x0<C.margen||1-x1<C.margen||y0<C.margen)borde=true;
});
if(cortado)m.push('cortado');else if(borde)m.push('borde');
if(mayor*(1+C.pelo+C.barbilla)/h>C.cabezaMax)m.push('ampliado');
}
if(fondo&&(fondo.desv>C.fondoDesv||fondo.grad>C.fondoGrad))m.push('fondo');
if(fondo&&fondo.tono>C.tonoMax)m.push('tono');
return m;
}
/* sRGB -> CIE Lab (D65). La distancia de tono es el ΔE76 entre el color medio del fondo y el crema del programa. */
function fotLab(r,g,b){
var f=function(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);};
var R=f(r),G=f(g),B=f(b);
var X=(R*0.4124+G*0.3576+B*0.1805)/0.95047,Y=R*0.2126+G*0.7152+B*0.0722,Z=(R*0.0193+G*0.1192+B*0.9505)/1.08883;
var t=function(v){return v>0.008856?Math.cbrt(v):7.787*v+16/116;};
return [116*t(Y)-16,500*(t(X)-t(Y)),200*(t(Y)-t(Z))];
}
function fotDeltaE(r,g,b,ref){var a=fotLab(r,g,b),c=fotLab(ref[0],ref[1],ref[2]);return Math.sqrt(Math.pow(a[0]-c[0],2)+Math.pow(a[1]-c[1],2)+Math.pow(a[2]-c[2],2));}
/* rgba y máscara (probabilidad de persona) del mismo tamaño */
function fotMedirFondo(px,mask,w,h){
var n=0,s=[0,0,0],q=[0,0,0],g=0,ng=0,i,k,x,y;
var lum=function(i){return 0.299*px[i*4]+0.587*px[i*4+1]+0.114*px[i*4+2];};
for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(mask[i]>=0.2)continue;n++;
for(k=0;k<3;k++){var v=px[i*4+k];s[k]+=v;q[k]+=v*v;}
if(x+1<w&&mask[i+1]<0.2){g+=Math.abs(lum(i)-lum(i+1));ng++;}
if(y+1<h&&mask[i+w]<0.2){g+=Math.abs(lum(i)-lum(i+w));ng++;}}
if(n<w*h*0.05)return null;
var va=0;for(k=0;k<3;k++)va+=Math.max(0,q[k]/n-(s[k]/n)*(s[k]/n));
return {desv:Math.sqrt(va/3),grad:ng?g/ng:0,tono:fotDeltaE(s[0]/n,s[1]/n,s[2]/n,FOT_CRIT.crema)};
}
async function fotCargarDetector(){
if(fotDetector)return fotDetector;
var mp=await import(FOT_MP+'/vision_bundle.mjs'),vs=await mp.FilesetResolver.forVisionTasks(FOT_MP+'/wasm');
var cara=await mp.FaceDetector.createFromOptions(vs,{baseOptions:{modelAssetPath:FOT_MODELOS+'face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},runningMode:'IMAGE',minDetectionConfidence:FOT_CRIT.indicio});
var seg=await mp.ImageSegmenter.createFromOptions(vs,{baseOptions:{modelAssetPath:FOT_MODELOS+'image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
fotDetector={cara:cara,seg:seg};return fotDetector;
}
async function fotAnalizar(blob){
var det=await fotCargarDetector(),bm=await createImageBitmap(blob),W=bm.width,H=bm.height;
var k=Math.min(1,FOT_CRIT.lado/Math.max(W,H)),c=document.createElement('canvas');
c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
var x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);bm.close();
var caras=det.cara.detect(c).detections.map(function(d){var b=d.boundingBox;return {x:b.originX,y:b.originY,w:b.width,h:b.height,s:d.categories[0].score};});
var r=det.seg.segment(c),ms=r.confidenceMasks,m=ms[ms.length-1],mask=Float32Array.from(m.getAsFloat32Array()),mw=m.width,mh=m.height;
r.close();
/* si en el centro de una cara clara la máscara dice «no persona», viene invertida */
var cl=caras.filter(function(f){return f.s>=FOT_CRIT.rostro;})[0];
if(cl){var cx=Math.min(mw-1,Math.max(0,Math.round((cl.x+cl.w/2)*mw/c.width))),cy=Math.min(mh-1,Math.max(0,Math.round((cl.y+cl.h/2)*mh/c.height)));
if(mask[cy*mw+cx]<0.5)for(var i=0;i<mask.length;i++)mask[i]=1-mask[i];}
var t=document.createElement('canvas');t.width=mw;t.height=mh;var tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(c,0,0,mw,mh);
var persona=0;for(var j=0;j<mask.length;j++)if(mask[j]>=0.5)persona++;
var fondo=fotMedirFondo(tx.getImageData(0,0,mw,mh).data,mask,mw,mh);
/* m: motivos · r: alto/ancho de la foto · t: distancia del fondo al crema (null si no hay fondo medible) */
return {m:fotEvaluar(c.width,c.height,caras,fondo,persona/mask.length),w:W,h:H,r:Math.round(H/W*1000)/1000,t:fondo?Math.round(fondo.tono*10)/10:null};
}
function fotCalLeer(){try{var o=JSON.parse(localStorage.getItem('fotCalidad')||'null');return o&&o.v===FOT_CRIT.version?o.r:{};}catch(e){return {};}}
function fotCalGuardar(){try{localStorage.setItem('fotCalidad',JSON.stringify({v:FOT_CRIT.version,r:fotCalRes}));}catch(e){}}
function fotCalClave(a){return a.f+'|'+a.m;}
async function fotCalAbrir(){
fotCalRes=fotCalActivo?fotCalRes:fotCalLeer();
var lista=null;try{lista=await fotosCargarLista();}catch(e){}
var sinMedir=lista&&lista.archivos?Object.keys(fotCalRes).filter(function(id){return lista.archivos[id]&&fotCalRes[id].r===undefined;}).length:0;
if(sinMedir&&!fotCalActivo)$('#fotCalEstado').textContent=sinMedir+' fotos se analizaron antes de medir la proporción y el tono del fondo, por eso ponen «sin medir»: pulsa «Analizar fotos» para completarlas (solo se repiten esas).';
fotCalPintar(lista);
}
async function fotCalIniciar(){
if(fotCalActivo)return;
var est=$('#fotCalEstado');
if(!driveRootFolderId||!tokenDriveValido()){est.textContent='Conecta con Google Drive y vuelve a pulsar.';return;}
fotCalActivo=true;fotCalParar=false;fotCalSel={};fotCalRes=fotCalLeer();
var btn=$('#fotCalBtn'),parar=$('#fotCalParar'),barra=$('#fotCalBarra'),pf=barra.firstElementChild;
btn.disabled=true;parar.hidden=false;barra.style.display='block';pf.className='pf indet';pf.style.width='';
var lista=null,errores=0,hechas=0,pausa=false;
try{
est.textContent='Preparando el detector…';
await fotCargarDetector();
est.textContent='Leyendo la carpeta FOTO…';
lista=await fotosListaDrive(true);if(!lista||!lista.archivos)throw new Error('no se pudo leer la carpeta FOTO');
Object.keys(fotCalRes).forEach(function(id){var a=lista.archivos[id];if(!a||fotCalRes[id].k!==fotCalClave(a))delete fotCalRes[id];});
var ids=Object.keys(lista.archivos).filter(function(id){return !fotCalRes[id]||fotCalRes[id].r===undefined;});
pf.className='pf';
for(var i=0;i<ids.length&&!fotCalParar&&!pausa&&tokenDriveValido();i++){
var id=ids[i],a=lista.archivos[id];
est.textContent='Analizando '+(i+1)+' de '+ids.length+'…';pf.style.width=Math.round(100*i/ids.length)+'%';
try{
var b=await descargarFotoDriveRobusta(a.f);if(!b||!b.size)throw new Error('vacía');
var an=await fotAnalizar(b);fotCalRes[id]={k:fotCalClave(a),m:an.m,r:an.r,t:an.t,w:an.w,h:an.h};hechas++;
}catch(e){if(e&&e.pausa)pausa=true;else{errores++;console.warn('Calidad '+id,e);}}
if(hechas%25===0){fotCalGuardar();fotCalPintar(lista);}
await esperarMs(0);
}
fotCalGuardar();
var faltan=Object.keys(lista.archivos).filter(function(id){return !fotCalRes[id]||fotCalRes[id].r===undefined;}).length;
est.textContent=(faltan?'Análisis incompleto: quedan '+faltan+' (pulsa de nuevo para seguir)':'Análisis completo')+(errores?' · con error: '+errores:'')+(pausa?' · se perdió la sesión de Google':'');
}catch(e){est.textContent='No se ha podido analizar: '+(e&&e.message?e.message:e);}
finally{fotCalActivo=false;btn.disabled=false;parar.hidden=true;barra.style.display='none';if(lista)fotCalPintar(lista);}
}
/* Orden de los filtros de Calidad: «No es cuadrada» por lo que se aleja de alto/ancho = 1 (en proporción, así 2:1 y 1:2 pesan igual); fondo, por la distancia al crema. Sin medida, al final. */
function fotCalDesvRel(id){var r=fotCalRes[id].r;return r>0?Math.abs(Math.log(r)):-1;}
function fotCalTono(id){var t=fotCalRes[id].t;return typeof t==='number'?t:-1;}
function fotCalPintar(lista){
if(lista===undefined)lista=FOTOS_LISTA;
var a=lista&&lista.archivos||{},g=$('#fotCalRejilla'),sel=$('#fotCalFiltro'),turno=++fotCalTurno;
var ids=Object.keys(fotCalRes).filter(function(id){return a[id]&&fotCalRes[id].k===fotCalClave(a[id]);});
var tiene=function(k){return function(id){var m=fotCalRes[id].m;return k==='todas'?m.length>0:m.indexOf(k)>=0;};};
[].forEach.call(sel.options,function(o){o.textContent=(FOT_MOTIVOS[o.value]||'Con algún problema')+' ('+ids.filter(tiene(o.value)).length+')';});
var res=ids.filter(tiene(sel.value)),fv=sel.value,pags=Math.max(1,Math.ceil(res.length/FOT_POR_PAGINA));
if(fv==='cuadrada')res.sort(function(x,y){return fotCalDesvRel(y)-fotCalDesvRel(x);});
else if(fv==='fondo'||fv==='tono')res.sort(function(x,y){return fotCalTono(y)-fotCalTono(x);});
fotCalPag=Math.min(Math.max(fotCalPag,0),pags-1);
var pagina=res.slice(fotCalPag*FOT_POR_PAGINA,(fotCalPag+1)*FOT_POR_PAGINA),borrable=sel.value==='sinpersona'&&esAdministrador();
g.textContent='';
pagina.forEach(function(id){
var p=PI[id],c=fotEl('figure','fot'),img=fotEl('img'),cap=fotEl('figcaption'),nom=p?fn(p).trim():'Sin ficha · '+(a[id].n||id);
img.alt=nom;img.src=FOTO_PIXEL;cap.appendChild(fotEl('b','',nom));
var rq=fotCalRes[id],extra=[];
if(fv==='cuadrada')extra.push(rq.r>0?(rq.w&&rq.h?rq.w+'×'+rq.h+' px · ':'')+'alto/ancho '+rq.r.toFixed(2).replace('.',','):'sin medir (se analizó antes de medir la proporción: pulsa «Analizar fotos»)');
if(fv==='fondo'||fv==='tono')extra.push(typeof rq.t==='number'?'distancia al crema '+rq.t.toFixed(0):'sin medir');
cap.appendChild(fotEl('small','',rq.m.map(function(k){return FOT_MOTIVOS[k];}).concat(extra).join(' · ')));
c.appendChild(img);c.appendChild(cap);
if(borrable){var l=fotEl('label','',' Eliminar'),ch=fotEl('input');ch.type='checkbox';ch.checked=!!fotCalSel[id];
ch.onchange=function(){if(ch.checked)fotCalSel[id]=1;else delete fotCalSel[id];fotCalBotones();};l.insertBefore(ch,l.firstChild);c.appendChild(l);}
else if(p)c.appendChild(fotBoton('Editar',function(){fotEditar(id);}));
g.appendChild(c);
urlFoto(id).then(function(u){if(u&&turno===fotCalTurno)img.src=u;}).catch(function(){img.alt='Foto no disponible';});
});
if(!res.length)g.appendChild(fotEl('p','',ids.length?'Ninguna foto con este problema.':'Todavía no hay fotos analizadas. Pulsa «Analizar fotos».'));
$('#fotCalPagina').textContent=res.length+' fotos · página '+(fotCalPag+1)+' de '+pags;
$('#fotCalAnt').disabled=fotCalPag===0;$('#fotCalSig').disabled=fotCalPag>=pags-1;
$('#fotCalBorrado').hidden=!borrable||!res.length;fotCalBotones();
}
function fotCalBotones(){var n=Object.keys(fotCalSel).length,b=$('#fotCalEliminar');b.textContent='Eliminar seleccionadas ('+n+')';b.disabled=!n;}
function fotCalMarcarPagina(){
[].forEach.call($('#fotCalRejilla').querySelectorAll('input[type=checkbox]'),function(ch){if(!ch.checked){ch.checked=true;ch.onchange();}});
}
/* No destruye: mueve a FOTO-BORRADAS y quita la marca de foto de la ficha */
async function fotCalEliminar(){
if(!esAdministrador()||fotCalActivo)return;
var ids=Object.keys(fotCalSel);if(!ids.length)return;
if(!tokenDriveValido()){toast('Conecta con Google Drive primero.',true);return;}
var conFicha=ids.filter(function(id){return PI[id];});
if(!(await confirmarApp('¿Mover '+ids.length+' fotos sin personas a FOTO-BORRADAS?'+(conFicha.length?' '+conFicha.length+' están asignadas a una ficha, que se quedará sin foto: '+fotNombres(conFicha)+'.':''))))return;
var est=$('#fotCalEstado'),b=$('#fotCalEliminar'),ok=0,mal=0,lista=null;
fotCalActivo=true;b.disabled=true;
try{
lista=await fotosListaDrive(true);
for(var i=0;i<ids.length&&tokenDriveValido();i++){
var id=ids[i],a=lista.archivos[id];est.textContent='Eliminando '+(i+1)+' de '+ids.length+'…';
/* si el archivo ha cambiado desde el análisis, no se toca */
if(!a||!fotCalRes[id]||fotCalRes[id].k!==fotCalClave(a)){mal++;continue;}
try{
await archivarFotoEnBorradas(a.f,id,lista.folderId,a.n);
ok++;delete fotCalSel[id];delete fotCalRes[id];
await fotosBorrarLocal(id);delete FOTOS_DU[id];
try{await quitarFotoPendBorrar(id);}catch(e){}
var p=PI[id];
if(p){var h=new Date();p.FOTO='';p.TIENEFOTO='';p.FOTO_FECHA=h.toISOString();p.FOTO_RECON='';p.FOTO_BASE='';
p.FechaEdicion=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0');
await sPersonas([id]);}
}catch(e){mal++;console.warn('No se pudo eliminar '+id,e);}
}
lista=await fotosListaDrive(true);
est.textContent='Movidas a FOTO-BORRADAS: '+ok+(mal?' · sin mover: '+mal:'');
}catch(e){est.textContent='No se ha podido eliminar: '+(e&&e.message?e.message:e);}
finally{fotCalActivo=false;fotCalGuardar();if(lista)fotCalPintar(lista);fotCalBotones();}
}

/* ===== «Tiene foto»: marcar desde la Biblioteca y desde la ficha de Editar ===== */
function fotSinMarca(){return fotTodas.filter(function(x){return x.p&&x.s>0&&x.p.TIENEFOTO!=='Sí';});}
function fotMarcarBtnPintar(){
var b=$('#fotMarcarTodas');if(!b)return;
var n=fotSinMarca().length;b.hidden=!esAdministrador();b.disabled=!n;
b.textContent=n?'Marcar «Tiene foto» ('+n+' fichas)':'Todas las fichas con foto ya están marcadas';
var e=$('#fotMarcarUna');if(e){var p=fotId&&PI[fotId];e.hidden=!esAdministrador()||!p;
if(p){var ya=p.TIENEFOTO==='Sí';e.disabled=ya;e.textContent=ya?'Ya marcada «Tiene foto»':'Marcar «Tiene foto»';}}
}
async function fotMarcarLista(ids){
if(!esAdministrador())return;
ids=ids.filter(function(id){return PI[id]&&PI[id].TIENEFOTO!=='Sí';});
if(!ids.length){toast('No hay fichas por marcar.');return;}
ids.forEach(function(id){PI[id].TIENEFOTO='Sí';});
try{await sPersonas(ids,{marcarANOCALCSucio:false});toast(ids.length+(ids.length===1?' ficha marcada':' fichas marcadas')+' «Tiene foto».');}
catch(e){ids.forEach(function(id){PI[id].TIENEFOTO='';});toast('No se ha podido marcar: '+(e.message||e),true);}
Object.keys(FOT_FILTROS).forEach(function(k){var o=$('#fotFiltro option[value="'+k+'"]');if(o)o.textContent=o.getAttribute('data-t')+' ('+fotTodas.filter(FOT_FILTROS[k]).length+')';});
fotPintar();fotMarcarBtnPintar();
}
function fotMarcarTodas(){fotMarcarLista(fotSinMarca().map(function(x){return x.id;}));}
function fotMarcarUna(){if(fotId)fotMarcarLista([fotId]);}
