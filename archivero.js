/* El Libro de los Ancestros — herramientas del Archivero para index_control.html (paso 7h)
   Frases de la portada (editor) y carpeta raíz de Drive. Se carga solo al abrir esos mosaicos. Script clásico, no módulo.
   Declaraciones copiadas tal cual de index.html. En Control no hay portada: frasesPintar() queda vacía
   (la abeja y la portada siguen solo en el Libro). Publicar siempre junto con index_control.html. */
var ARCHIVERO_VERSION='2026.12.12.11';
function frasesPintar(){}

var FRASES_ARCHIVO='frases.json',FRASES_CACHE_KEY='lb_frases_cache',FRASES_MIN_DEF=10;
var FRASES={lista:[],minutos:FRASES_MIN_DEF,leidoOk:false,fileId:null,folderId:null,ultimaCarga:0,cargando:false};
var frasesToques=0,frasesBloqueToques=-1,frasesClave='',frasesTimerGuardar=null,frasesBorrarPend=-1,frasesTimerBorrar=null;
function frasesNormalizar(x){
var arr=Array.isArray(x)?x:(x&&Array.isArray(x.frases)?x.frases:[]);
var lista=[];
arr.forEach(function(f){
var t,a='',act=true;
if(typeof f==='string'){t=f;}
else if(f&&typeof f==='object'){t=f.texto!=null?f.texto:(f.frase!=null?f.frase:'');a=f.autor!=null?f.autor:'';act=!(f.activa===false||f.activa==='false'||f.activa===0);}
t=String(t==null?'':t).replace(/\s+/g,' ').trim();
if(!t)return;
lista.push({texto:t,autor:String(a==null?'':a).replace(/\s+/g,' ').trim(),activa:act});
});
var m=parseInt(x&&x.minutos,10);
return{lista:lista,minutos:(m>=1&&m<=1440)?m:FRASES_MIN_DEF};
}
function frasesGuardarCache(){
try{localStorage.setItem(FRASES_CACHE_KEY,JSON.stringify({minutos:FRASES.minutos,frases:FRASES.lista}));}catch(e){}
}
async function frasesGuardarAhora(){
if(!esAdministrador())return;
if(!tokenDriveValido()||!driveRootFolderId){frasesEstado('Sin conexión con Drive: no se ha guardado',true);return;}
if(!FRASES.leidoOk){frasesEstado('No se guarda: no se pudo leer frases.json antes (evita sobrescribirlo)',true);return;}
try{
var folderId=FRASES.folderId||await obtenerCarpetaDatosId(true)||driveRootFolderId;
var doc={formato:'Libro de los Ancestros - frases',version:1,minutos:FRASES.minutos,fecha:new Date().toISOString(),frases:FRASES.lista.map(function(f){return{texto:f.texto,autor:f.autor,activa:f.activa};})};
var r=await subirArchivoDrive(FRASES_ARCHIVO,JSON.stringify(doc,null,1),'application/json',folderId,FRASES.fileId);
if(!r.ok)throw new Error('Drive respondió '+r.status);
if(!FRASES.fileId){try{var j=await r.json();if(j&&j.id)FRASES.fileId=j.id;}catch(e){}}
FRASES.folderId=folderId;FRASES.ultimaCarga=Date.now();
frasesEstado('Guardado ✓');
}catch(e){frasesEstado('No se pudo guardar: '+e.message,true);}
}
function frasesEstado(t,err){var el=document.getElementById('frasesEstado');if(!el)return;el.textContent=t;el.style.color=err?'#C4653A':'var(--muted)';}
function frasesAbrirEditor(){
if(!esAdministrador()){toast('Solo el Archivero puede editar las frases',true);return;}
document.getElementById('modalFrases').style.display='flex';
frasesRefrescarEditor();
if(tokenDriveValido()&&!FRASES.leidoOk)frasesCargarDrive(true);
}
function frasesCerrarEditor(){var m=document.getElementById('modalFrases');if(m)m.style.display='none';}
function frasesRefrescarEditor(){
var m=document.getElementById('modalFrases');
if(!m||m.style.display==='none')return;
var ae=document.activeElement;
if(ae&&ae.closest&&ae.closest('#frasesLista')&&ae.tagName!=='BUTTON')return; /* no pisar lo que se está escribiendo */
var inp=document.getElementById('frasesMinutos');if(inp&&document.activeElement!==inp)inp.value=FRASES.minutos;
var cont=document.getElementById('frasesLista');
var act=FRASES.lista.filter(function(f){return f.activa;}).length;
document.getElementById('frasesResumen').textContent=FRASES.lista.length?(FRASES.lista.length+' frase(s), '+act+' activa(s)'):'Todavía no hay frases.';
if(!FRASES.lista.length){cont.innerHTML='';return;}
cont.innerHTML=FRASES.lista.map(function(f,i){
return '<div class="frase-item'+(f.activa?'':' off')+'">'
+'<label class="frase-chk"><input type="checkbox" '+(f.activa?'checked':'')+' onchange="frasesAlternar('+i+',this.checked)" aria-label="Mostrar esta frase"><span>'+(f.activa?'Se muestra':'Oculta')+'</span></label>'
+'<textarea rows="2" maxlength="500" oninput="frasesEditar('+i+',\'texto\',this.value)" aria-label="Frase">'+esc(f.texto)+'</textarea>'
+'<input type="text" maxlength="120" placeholder="Autor (opcional)" value="'+esc(f.autor)+'" oninput="frasesEditar('+i+',\'autor\',this.value)" aria-label="Autor">'
+'<button type="button" class="ef-btn ghost frase-del" onclick="frasesBorrar('+i+',this)" aria-label="Borrar la frase"><i class="fa-solid fa-trash" aria-hidden="true"></i> Borrar</button>'
+'</div>';
}).join('');
}
function frasesDespuesDeCambio(forzarPintar){frasesGuardarCache();frasesPintar(!!forzarPintar);frasesGuardarDrive();}
function frasesAlternar(i,v){if(!FRASES.lista[i])return;FRASES.lista[i].activa=!!v;frasesDespuesDeCambio(true);frasesRefrescarEditor();}
function frasesEditar(i,campo,v){
var f=FRASES.lista[i];if(!f)return;
v=String(v).replace(/\s+/g,' ');
if(campo==='texto'){if(!v.trim())return;f.texto=v.trim();}else f.autor=v.trim();
frasesDespuesDeCambio(false);
}
function frasesBorrar(i,btn){
if(frasesBorrarPend!==i){
frasesBorrarPend=i;btn.innerHTML='<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Pulsa otra vez para borrar';
clearTimeout(frasesTimerBorrar);frasesTimerBorrar=setTimeout(function(){frasesBorrarPend=-1;frasesRefrescarEditor();},3000);return;
}
frasesBorrarPend=-1;clearTimeout(frasesTimerBorrar);
FRASES.lista.splice(i,1);frasesDespuesDeCambio(true);frasesRefrescarEditor();
}
function frasesAnadir(){
var t=document.getElementById('frasesNuevaTxt'),a=document.getElementById('frasesNuevaAut');
var texto=t.value.replace(/\s+/g,' ').trim();
if(!texto){toast('Escribe la frase',true);t.focus();return;}
FRASES.lista.push({texto:texto,autor:a.value.replace(/\s+/g,' ').trim(),activa:true});
t.value='';a.value='';frasesDespuesDeCambio(true);frasesRefrescarEditor();
var l=document.getElementById('frasesLista');if(l&&l.lastElementChild&&l.lastElementChild.scrollIntoView)l.lastElementChild.scrollIntoView({block:'nearest'});
}
function frasesAnadirVarias(){
var ta=document.getElementById('frasesVarias'),n=0;
ta.value.split(/\r?\n/).forEach(function(linea){
linea=linea.replace(/\s+/g,' ').trim();if(!linea)return;
var texto=linea,autor='',m=linea.match(/^(.*\S)\s+(?:—|\|)\s+(.+)$/);
if(m){texto=m[1];autor=m[2];}
FRASES.lista.push({texto:texto,autor:autor,activa:true});n++;
});
if(!n){toast('No hay nada que añadir',true);return;}
ta.value='';frasesDespuesDeCambio(true);frasesRefrescarEditor();toast(n+' frase(s) añadidas');
}
function frasesCambiarMinutos(v){
var m=parseInt(v,10);if(!(m>=1&&m<=1440))return;
FRASES.minutos=m;frasesDespuesDeCambio(true);
}
async function elegirCarpetaDocumentos(){
if(!esAdministrador()){toast('Solo el Archivero puede configurar la carpeta de Google Drive',true);return;}
if(!tokenDriveValido()){
try{await conectarGoogleDrive();}catch(err){toast('No se pudo conectar con Google Drive: '+err.message,true);return;}
}
var entrada=prompt('Pega el enlace (o el ID) de la carpeta de Google Drive que contiene las subcarpetas FOTO y DOCUMENTOS:',driveRootFolderId||'');
if(!entrada)return;
var folderId=extraerIdCarpetaDrive(entrada);
if(!folderId){toast('No se pudo reconocer el ID de la carpeta',true);return;}
driveRootFolderId=folderId;
driveDocumentosFolderId=null;driveFotoFolderId=null;driveArbolOficialFolderId=null;driveDatosFolderId=null;driveConexionesFolderId=null;driveBasuraFolderId=null;driveFotoBorradasFolderId=null;
try{await guardarCarpetaDocumentos();await guardarConfigRaizDrive();toast('Carpeta raíz de Google Drive configurada para todos los usuarios');registrarSincronizacionDrive();actualizarDriveStatusPill();if(cid)rFic(cid);}catch(err){toast('No se pudo guardar la configuración: '+err.message,true);}
}
