/* El Libro de los Ancestros — Aportaciones (revisión de lo enviado por los Guardianes) para index_control.html (paso 7i)
   Se carga solo al abrir el mosaico «Aportaciones». Script clásico, no módulo.
   Declaraciones copiadas tal cual de index.html. Usa de cambios.js confirmarApp y de usuarios.js reforzarAccesosDriveUI.
   Publicar siempre junto con index_control.html. */
var APORTACIONES_VERSION='2026.12.11.21';

var aportItems=[];
function puedeRevisarAportaciones(){return esAdministrador()||esColaborador();}
async function abrirAportaciones(){
if(!puedeRevisarAportaciones()){toast('Solo el Archivero o un Cronista puede revisar las aportaciones',true);return;}
var m=document.getElementById('modalAportaciones');if(m)m.style.display='flex';
var bt=document.getElementById('aportBtnAcceso');if(bt)bt.style.display=esAdministrador()?'':'none';
await aportCargarLista();
}
function cerrarAportaciones(){var m=document.getElementById('modalAportaciones');if(m)m.style.display='none';}
async function aportCargarLista(){
var cont=document.getElementById('aportLista');if(!cont)return;
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Cargando...</p>';
try{
if(!(await exigirIdentidadGoogle()))return;
var folderId=await obtenerCarpetaAportacionesId(esAdministrador());
if(!folderId){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">La carpeta APORTACIONES aún no existe. Pide al Archivero que abra esta ventana una vez para crearla.</p>';return;}
var tok={Authorization:'Bearer '+driveAccessToken};
var jsons=[],pagina='';
do{
var q="'"+folderId+"' in parents and trashed=false and name contains '.json'";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=nextPageToken,files(id,name)&pageSize=200&spaces=drive'+(pagina?'&pageToken='+encodeURIComponent(pagina):''),{headers:tok});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!r.ok)throw new Error('Drive respondió '+r.status);
var d=await r.json();jsons=jsons.concat(d.files||[]);pagina=d.nextPageToken||'';
}while(pagina);
var items=[],pos=0;
async function trabajador(){
while(pos<jsons.length){
var j=jsons[pos++];
try{
var rr=await fetch('https://www.googleapis.com/drive/v3/files/'+j.id+'?alt=media',{headers:tok});
if(!rr.ok)continue;
var meta=await rr.json();
if(meta&&meta.origen==='aportacion'&&meta.estado==='pendiente')items.push({sidecarId:j.id,sidecarNombre:j.name,meta:meta,destId:null});
}catch(e){}
}
}
await Promise.all([trabajador(),trabajador(),trabajador(),trabajador()]);
items.sort(function(a,b){return String(a.meta.fecha||'').localeCompare(String(b.meta.fecha||''));});
aportItems=items;
aportPintarLista();
}catch(err){
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">No se pudo cargar: '+esc(err.message==='sesion_caducada'?'la sesión de Google ha caducado, vuelve a conectar':err.message)+'</p>';
}
}
function aportPintarLista(){
var cont=document.getElementById('aportLista');if(!cont)return;
if(!aportItems.length){cont.innerHTML='<p style="font-size:13px;color:var(--muted);text-align:center;padding:14px">No hay aportaciones pendientes.</p>';return;}
cont.innerHTML=aportItems.map(function(it,i){
var m=it.meta,por=(m.aportadoPor&&(m.aportadoPor.nombre||m.aportadoPor.email))||'alguien';
var h='<div id="aportItem'+i+'" style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:12px">';
h+='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong style="font-size:13px;word-break:break-all"><i class="fa-solid '+docsIconoPorMime(m.archivoDrive&&m.archivoDrive.mimeType,m.nombreOriginal)+'" aria-hidden="true"></i> '+esc(m.nombreOriginal||'')+'</strong><span style="font-size:11px;color:var(--muted)">'+esc(String(m.fecha||'').slice(0,10))+(m.archivoDrive&&m.archivoDrive.tamano?' · '+esc(docsTamanoTexto(m.archivoDrive.tamano)||''):'')+'</span></div>';
h+='<p style="font-size:12px;color:var(--muted);margin:2px 0 6px">Enviado por '+esc(por)+'</p>';
h+=m.comentarios?'<p style="font-size:13px;margin:0 0 8px;background:var(--bg);border-radius:8px;padding:8px">'+esc(m.comentarios)+'</p>':'<p style="font-size:12px;color:var(--muted);margin:0 0 8px">Sin comentario.</p>';
h+='<div id="aportVista'+i+'"></div>';
h+='<button type="button" class="ef-btn ghost" onclick="aportVer('+i+')"><i class="fa-solid fa-eye"></i> Ver</button>';
h+='<div class="ef-label" style="margin:10px 0 4px">¿A qué persona corresponde?</div>';
h+='<div id="aportDest'+i+'" style="font-size:13px;font-weight:700;margin-bottom:4px">'+(it.destId&&PI[it.destId]?esc(fn(PI[it.destId]).trim()):'<span style="color:var(--muted);font-weight:400">Ninguna elegida</span>')+'</div>';
h+='<div class="search-box" style="margin:0 0 6px"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="text" id="aportBus'+i+'" placeholder="Buscar persona..." autocomplete="off" oninput="aportBuscar('+i+',this.value)"></div>';
h+='<div id="aportRes'+i+'"></div>';
h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="ef-btn" onclick="aportPasar('+i+',this)"><i class="fa-solid fa-folder-tree"></i> Pasar a su carpeta</button><button type="button" class="ef-btn ghost" onclick="aportDescartar('+i+',this)"><i class="fa-solid fa-xmark"></i> Descartar</button></div>';
return h+'</div>';
}).join('');
}
function aportVer(i){
var it=aportItems[i],host=document.getElementById('aportVista'+i);if(!it||!host)return;
if(host.innerHTML){host.innerHTML='';return;}
var m=it.meta;
host.innerHTML='<div style="margin-bottom:8px;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#000"><iframe src="https://drive.google.com/file/d/'+encodeURIComponent(m.driveFileId)+'/preview" style="width:100%;height:50vh;max-height:420px;border:0;display:block" allow="autoplay" loading="lazy" title="Vista previa"></iframe></div>';
}
function aportBuscar(i,q){
var lista=document.getElementById('aportRes'+i);if(!lista)return;
q=(q||'').toLowerCase().trim();
if(!q){lista.innerHTML='';return;}
var f=D.filter(function(p){return puedeVerPersona(p.ID)&&coincideBusqueda(sn(p)+' '+fn(p),q);});
f.sort(function(a,b){return sn(a).localeCompare(sn(b));});
f=f.slice(0,8);
lista.innerHTML=f.length?f.map(function(p){var y=pdAnioTexto(p);return '<div class="ri" onclick="aportElegirPersona('+i+',\''+safeId(p.ID)+'\')">'+avatarHTML(p)+'<div><div class="rn">'+esc(fn(p))+'</div><div class="ry">'+esc(String(y))+'</div></div></div>';}).join(''):'<p style="text-align:center;color:var(--muted);padding:8px;font-size:12px">Sin resultados</p>';
}
function aportElegirPersona(i,id){
var it=aportItems[i];if(!it||!PI[id])return;
it.destId=id;
var d=document.getElementById('aportDest'+i);if(d)d.textContent=fn(PI[id]).trim();
var l=document.getElementById('aportRes'+i);if(l)l.innerHTML='';
var b=document.getElementById('aportBus'+i);if(b)b.value='';
}
async function aportNombreLibre(folderId,base,ext){
var n=base,k=1;
while(true){
var q="'"+folderId+"' in parents and trashed=false and (name='"+(n+ext).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' or name='"+(n+'.json').replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"')";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(!d.files||!d.files.length)return n;
k++;n=base+'-'+k;
}
}
async function aportPapelera(ids){
var quitados=0;
for(var i=0;i<ids.length;i++){
try{
var r=await fetch('https://www.googleapis.com/drive/v3/files/'+ids[i],{method:'PATCH',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
if(r.ok)quitados++;
}catch(e){}
}
return quitados;
}
async function aportMarcar(it,estado,extra){
it.meta.estado=estado;
if(extra)Object.keys(extra).forEach(function(k){it.meta[k]=extra[k];});
await subirContenidoArchivoDrive(it.sidecarId,new Blob([JSON.stringify(it.meta,null,2)],{type:'application/json'}),'application/json');
}
async function aportPasar(i,btn){
var it=aportItems[i];if(!it)return;
if(!puedeRevisarAportaciones()){toast('Solo el Archivero o un Cronista puede pasar aportaciones',true);return;}
if(!it.destId||!PI[it.destId]){toast('Elige primero a qué persona corresponde',true);return;}
if(!(await exigirIdentidadGoogle()))return;
var m=it.meta,destId=it.destId;
botonCargando(btn,true,'Pasando...');
var copiado=false;
try{
var destFolder=await obtenerCarpetaPersonaDocumentos(destId,true);
var nombre=String(m.nombreOriginal||'aportacion');
var ext=(nombre.match(/\.[a-z0-9]+$/i)||[''])[0];
var baseFinal=await aportNombreLibre(destFolder,nombre.replace(/\.[^.]+$/,'')||'aportacion',ext);
var rc=await fetch('https://www.googleapis.com/drive/v3/files/'+m.driveFileId+'/copy?fields=id',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:baseFinal+ext,parents:[destFolder]})});
if(rc.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rc.ok)throw new Error('Drive respondió '+rc.status+' al copiar el archivo');
var nuevoId=(await rc.json()).id;
copiado=true;
var por=(m.aportadoPor&&m.aportadoPor.nombre)||'';
var contenido={personaId:destId,driveFileId:nuevoId,nombreOriginal:m.nombreOriginal,esDocumento:m.esDocumento,tipo:m.tipo,fecha:m.fecha,fechaEstimada:true,fuenteFecha:'aportacion',archivoDrive:m.archivoDrive,etiquetas:m.etiquetas||[],comentarios:m.comentarios||'',aportacion:{por:por,fecha:m.fecha},ocrProcesado:false,ocrConfianza:0,ocrTexto:'',sugerenciasGenealogicas:[]};
var idSc=await crearArchivoDriveVacioConMetadatos(baseFinal+'.json','application/json',destFolder,undefined);
await subirContenidoArchivoDrive(idSc,new Blob([JSON.stringify(contenido,null,2)],{type:'application/json'}),'application/json');
await aportMarcar(it,'pasada',{destino:{personaId:destId,driveFileId:nuevoId,fecha:new Date().toISOString()}});
var retirados=await aportPapelera([m.driveFileId,it.sidecarId]);
aportItems.splice(i,1);aportPintarLista();
toast('Pasado a la carpeta de '+fn(PI[destId]).trim()+(retirados<2?' (el original sigue en APORTACIONES pero ya no aparece en la bandeja)':''));
}catch(err){
toast((copiado?'Se copió el archivo pero falló un paso posterior; no lo repitas sin revisar la carpeta de la persona en Drive: ':'No se pudo pasar: ')+(err.message==='sesion_caducada'?'la sesión de Google ha caducado, vuelve a conectar':err.message),true);
}finally{botonCargando(btn,false);}
}
async function aportDescartar(i,btn){
var it=aportItems[i];if(!it)return;
if(!puedeRevisarAportaciones()){toast('Solo el Archivero o un Cronista puede descartar aportaciones',true);return;}
if(!(await confirmarApp('¿Descartar «'+(it.meta.nombreOriginal||'')+'»? Dejará de aparecer en la bandeja.')))return;
if(!(await exigirIdentidadGoogle()))return;
botonCargando(btn,true,'Descartando...');
try{
await aportMarcar(it,'descartada',{descartada:new Date().toISOString()});
await aportPapelera([it.meta.driveFileId,it.sidecarId]);
aportItems.splice(i,1);aportPintarLista();
toast('Aportación descartada');
}catch(err){toast('No se pudo descartar: '+err.message,true);}
finally{botonCargando(btn,false);}
}
async function aportAbrirCarpetaDrive(){
if(!puedeRevisarAportaciones())return;
try{
if(!(await exigirIdentidadGoogle()))return;
var id=await obtenerCarpetaAportacionesId(esAdministrador());
if(!id){toast('La carpeta APORTACIONES aún no existe. Pide al Archivero que la cree.',true);return;}
if(id)window.open('https://drive.google.com/drive/folders/'+encodeURIComponent(id),'_blank','noopener');
}catch(err){toast('No se pudo abrir: '+err.message,true);}
}
function botonCargando(btn,activo,textoCarga){
if(!btn)return;
if(activo){
if(btn.dataset.htmlOriginal===undefined)btn.dataset.htmlOriginal=btn.innerHTML;
btn.disabled=true;
btn.setAttribute('aria-busy','true');
var texto=textoCarga===undefined?'Un momento...':textoCarga;
btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>'+(texto?(' '+texto):'');
}else{
btn.disabled=false;
btn.removeAttribute('aria-busy');
if(btn.dataset.htmlOriginal!==undefined){btn.innerHTML=btn.dataset.htmlOriginal;delete btn.dataset.htmlOriginal;}
}
}
async function obtenerCarpetaPersonaDocumentos(id,crear){
var carpetaDocsId=await obtenerCarpetaDocumentosId(!!crear);
if(!carpetaDocsId)return null;
var q="'"+carpetaDocsId+"' in parents and name='"+String(id).replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
var r=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(r.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
var d=await r.json();
if(d.files&&d.files.length)return d.files[0].id;
if(!crear)return null;
var rp=await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'},body:JSON.stringify({name:String(id),parents:[carpetaDocsId],mimeType:'application/vnd.google-apps.folder'})});
if(rp.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rp.ok)throw new Error('Drive respondió '+rp.status+' al crear la carpeta de documentos de esta persona');
var dp=await rp.json();
return dp.id;
}
function docsIconoPorMime(mime,nombre){
var m=String(mime||'');
var ext=(String(nombre||'').match(/\.([a-z0-9]+)$/i)||[])[1]||'';
ext=ext.toLowerCase();
if(m.indexOf('pdf')>=0||ext==='pdf')return'fa-file-pdf';
if(m.indexOf('image/')>=0||['jpg','jpeg','png','gif','webp','bmp','heic','heif'].indexOf(ext)>=0)return'fa-file-image';
if(m.indexOf('word')>=0||['doc','docx'].indexOf(ext)>=0)return'fa-file-word';
if(m.indexOf('sheet')>=0||['xls','xlsx','csv'].indexOf(ext)>=0)return'fa-file-excel';
if(m.indexOf('audio')>=0)return'fa-file-audio';
if(m.indexOf('video')>=0)return'fa-file-video';
if(m.indexOf('zip')>=0||m.indexOf('compressed')>=0)return'fa-file-zipper';
return'fa-file';
}
function docsTamanoTexto(bytes){
bytes=parseInt(bytes,10);
if(!bytes||isNaN(bytes))return'';
if(bytes<1024)return bytes+' B';
if(bytes<1024*1024)return Math.round(bytes/1024)+' KB';
return(bytes/1024/1024).toFixed(1)+' MB';
}
