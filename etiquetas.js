/* etiquetas.js — Paso 7j. Gestor de etiquetas para index_control.html.
   Declaraciones copiadas TAL CUAL de index.html (Gestor de etiquetas: reinos, grupos y categorías de personajes).
   Solo declaraciones: nada se ejecuta al cargarlo. Se carga al abrir el mosaico «Etiquetas y linajes».
   Usa de nucleo.js: ETQ_CFG, ETQ_CFG_ARCHIVO, ETQ_CFG_CACHE_KEY, etiquetasArray, sPersonas, bIdx, normTxt, obtenerCarpetaDatosId,
   buscarArchivoFotoDrivePorId, subirArchivoDriveVerificado, exigirIdentidadGoogle…; de cambios.js: confirmarApp. */
var ETIQUETAS_VERSION='2026.12.12.11';
var ETQ_PERSONAJE='Personaje relevante';
/* Agrupación por zonas y subgrupos (propuesta 06/12/2026). Un grupo «Zona › Subgrupo» se ve en la Galería como zona con subgrupos; un grupo sin « › » es solo zona. */
var ETQ_PROPUESTA=[{"g":"Península y Baleares › Al-Ándalus","l":["Emirato de Córdoba","Califato de Córdoba"]},{"g":"Península y Baleares › Asturias–León–Castilla","l":["Reino de Asturias","Reino de León","Reino de Galicia","Condado y Reino de Castilla","Reinos de Castilla y León"]},{"g":"Península y Baleares › Navarra","l":["Reino de Pamplona","Reino de Navarra","Reino de Viguera","Reinos de Navarra y Aragón"]},{"g":"Península y Baleares › Aragón–Cataluña","l":["Condado de Barcelona","Condado de Urgel","Reino de Aragón","Corona de Aragón"]},{"g":"Península y Baleares › Baleares","l":["Reino de Mallorca"]},{"g":"Península y Baleares › Portugal","l":["Reino de Portugal"]},{"g":"Península y Baleares › España","l":["Reino de España"]},{"g":"Francia","l":["Reino de Francia","Vizcondado de Bearne"]},{"g":"Italia y Mediterráneo central","l":["Reino de Italia","Reino de Sicilia","Reino de Nápoles","Reino de las Dos Sicilias","Reino de Etruria","Gran Ducado de Toscana"]},{"g":"Islas Británicas","l":["Reino de Wessex","Reino de Inglaterra","Reino de Escocia","Reino Unido"]},{"g":"Europa central y Países Bajos","l":["Reino de Germania","Reino de Bohemia","Reino de Hungría","Reino de Polonia","Reino de los Obotritas","Reino de Prusia","Reino de Baviera","Reino de Wurtemberg","Reino de Hannover","Reino de Westfalia","Reino de Holanda","Reino de Bélgica"]},{"g":"Escandinavia","l":["Reino de Dinamarca","Reino de Noruega","Reino de Suecia"]},{"g":"Europa oriental y Balcanes","l":["Gran Principado de Kiev","Confederación Cumana","Reino de Serbia","Imperio Ruso","Reino de Grecia","Reino de Rumanía"]},{"g":"Oriente Próximo y Mediterráneo oriental","l":["Califato Omeya","Reino de Chipre","Reino de Armenia"]},{"g":"América › Mesoamérica","l":["Señorío de Azcapotzalco","Señorío de Tenochtitlan","Señorío de Texcoco","Señorío de Tlacopan","Señorío de Tlatelolco"]},{"g":"América › Andes","l":["Estado Inca"]},{"g":"América › Norteamérica","l":["Nación Cherokee"]}];
var ETQ_PROP_CUBIERTOS=["Asturias","Galicia","León","Castilla","Castilla y León","Pamplona","Navarra","Navarra y Aragón","Aragón","Catalunya","Catalunya y Aragón","Mallorca","Portugal","España","Francia","Inglaterra","Wessex","Escocia","Sicilia","Nápoles","Italia","Chipre","Bélgica","Bohemia","Hungría","Polonia","Dinamarca","Suecia","Noruega","Prusia","Baviera","Württemberg","Grecia"];
/* nombres cortos de antes que ya cubre un territorio de la propuesta */
var ETQ_REINOS_BASE=ETQ_PROPUESTA.concat([{g:'Pendientes de clasificar',l:["Valencia","los Suevos","los Visigodos","los Francos","Irlanda","Cerdeña","los Lombardos","Borgoña","Jerusalén","Países Bajos","Sajonia"]}]);
function etqParse(t){
t=String(t||'').trim();
var m=t.match(/^(Dirigente|Rey|Reina) de (.+?) \((\d{1,4})-(\d{1,4})\)$/);
if(m)return {tipo:'reinado',titulo:m[1],reino:m[2],desde:+m[3],hasta:+m[4]};
var mp=t.match(/^Personaje relevante(?:\s*\((.+)\))?$/);
if(mp)return {tipo:'personaje',cat:mp[1]?mp[1].trim():null};
return {tipo:'antigua'};
}
function etqReinosDisponibles(){
var vistos={},grupos=[];
etqCfgGrupos().forEach(function(g){var l=[];g.l.forEach(function(r){var k=normTxt(r);if(vistos[k])return;vistos[k]=r;l.push(r);});grupos.push({g:g.g,l:l});});
var extra=[];
D.forEach(function(p){etiquetasArray(p).forEach(function(t){var x=etqParse(t);if(x.tipo!=='reinado')return;var k=normTxt(x.reino);if(!vistos[k]){vistos[k]=x.reino;extra.push(x.reino);}});});
extra.sort(function(a,b){return a.localeCompare(b,'es');});
if(extra.length)grupos.push({g:'Sin grupo',l:extra,sinGrupo:true});
return {grupos:grupos,mapa:vistos};
}
function efNombreNuevoValido(n,quitar){
n=String(n||'').replace(/\s+/g,' ').trim().replace(quitar,'').trim();
if(!n){toast('Escribe el nombre',true);return '';}
if(/[|;()]/.test(n)){toast('El nombre no puede llevar «|», «;» ni paréntesis',true);return '';}
return n;
}
/* Categorías de «Personaje relevante». Mismas que usa index_linajes.html (con sus variantes, para no ofrecer «santa» aparte de «Santo»);
   la lista es abierta: se suman las que ya existan en el árbol y Archivero y Cronista pueden crear nuevas. */
var ETQ_CATS_PERSONAJE=[
{c:'Santo',al:[]},
{c:'Descubridor',al:[]},
{c:'Político',al:[]},
{c:'Escritor',al:[]},
{c:'Científico',al:[]},
{c:'Filósofo',al:[]},
{c:'Artista',al:[]},
{c:'Militar',al:[]},
{c:'Eclesiástico',al:[]}
];
var etqGPest='reinos',etqGestorEdit=null,etqGestorOcupado=false,etqUi={grupos:[],reinos:[],cats:[]};
function etqLimpiar(s){return String(s==null?'':s).replace(/\s+/g,' ').trim();}
function etqErrVal(m){var e=new Error(m);e.validacion=true;return e;}
function etqCfgPuedeEditar(){return !!((esAdministrador()||esColaborador())&&driveRootFolderId&&tokenDriveValido());}
function etqCfgGrupos(){return (ETQ_CFG.grupos||ETQ_REINOS_BASE).map(function(x){return {g:x.g,l:x.l.slice()};});}
function etqCfgCategorias(){return (ETQ_CFG.categorias||ETQ_CATS_PERSONAJE).map(function(x){return {c:x.c,al:x.al.slice()};});}
function etqCfgNormalizar(x){
if(!x||typeof x!=='object')return null;
var grupos=null,cats=null;
if(Array.isArray(x.grupos)){
grupos=[];var vr={};
x.grupos.forEach(function(g){
if(!g||typeof g!=='object')return;
var n=etqLimpiar(g.nombre);if(!n)return;
var l=[];
(Array.isArray(g.reinos)?g.reinos:[]).forEach(function(r){r=etqLimpiar(r);var k=normTxt(r);if(!r||vr[k])return;vr[k]=1;l.push(r);});
grupos.push({g:n,l:l});
});
}
if(Array.isArray(x.categorias)){
cats=[];var vc={};
x.categorias.forEach(function(c){
if(!c||typeof c!=='object')return;
var n=etqLimpiar(c.nombre),k=normTxt(n);if(!n||vc[k])return;vc[k]=1;
var al=[]; /* sin alias: cada categoría es solo ella misma (los alias que traiga el archivo de Drive se ignoran) */
cats.push({c:n,al:al});
});
}
return {grupos:grupos,categorias:cats};
}
function etqCfgDoc(grupos,cats){
return {formato:'Libro de los Ancestros - etiquetas',version:1,fecha:new Date().toISOString(),
grupos:grupos.map(function(g){return {nombre:g.g,reinos:g.l.slice()};}),
categorias:cats.map(function(c){return {nombre:c.c,alias:c.al.slice()};})};
}
function etqCfgLeerCache(){
try{var raw=localStorage.getItem(ETQ_CFG_CACHE_KEY);if(!raw)return;var n=etqCfgNormalizar(JSON.parse(raw));if(n){ETQ_CFG.grupos=n.grupos;ETQ_CFG.categorias=n.categorias;}}catch(e){}
}
function etqCfgGuardarCache(){
try{localStorage.setItem(ETQ_CFG_CACHE_KEY,JSON.stringify(etqCfgDoc(etqCfgGrupos(),etqCfgCategorias())));}catch(e){}
}
/* Lee Datos/etiquetas-config.json. Lanza error si no se puede leer o no se entiende (así nunca se sobrescribe con algo a medias). */
async function etqCfgLeerRemoto(){
if(!driveRootFolderId||!tokenDriveValido())throw new Error('hay que conectar con Drive');
var folderId=await obtenerCarpetaDatosId(false);
ETQ_CFG.leidoOk=false;
if(!folderId){ETQ_CFG.folderId=null;ETQ_CFG.fileId=null;ETQ_CFG.leidoOk=true;ETQ_CFG.ultimaCarga=Date.now();return;}
ETQ_CFG.folderId=folderId;
var ex=await buscarArchivoFotoDrivePorId(ETQ_CFG_ARCHIVO,folderId);
if(ex){
var rf=await fetch('https://www.googleapis.com/drive/v3/files/'+ex.id+'?alt=media',{headers:{Authorization:'Bearer '+driveAccessToken}});
if(rf.status===401){driveAccessToken=null;throw new Error('sesion_caducada');}
if(!rf.ok)throw new Error('Drive respondió '+rf.status+' al leer '+ETQ_CFG_ARCHIVO);
var txt=await rf.text(),n=null;
try{n=etqCfgNormalizar(JSON.parse(txt));}catch(eJ){}
if(!n)throw new Error(ETQ_CFG_ARCHIVO+' no tiene el formato esperado; no se modifica');
ETQ_CFG.fileId=ex.id;ETQ_CFG.grupos=n.grupos;ETQ_CFG.categorias=n.categorias;
}else{ETQ_CFG.fileId=null;ETQ_CFG.grupos=null;ETQ_CFG.categorias=null;}
ETQ_CFG.leidoOk=true;ETQ_CFG.ultimaCarga=Date.now();
etqCfgGuardarCache();
}
/* Cambia el catálogo: lee la última versión de Drive, aplica fn(grupos,categorias) sobre ella y la vuelve a escribir. */
async function etqCfgModificar(fn){
if(!etqCfgPuedeEditar())throw etqErrVal('solo el Archivero o el Cronista pueden cambiar las etiquetas, con Drive conectado');
var ultimo=null;
for(var intento=0;intento<3;intento++){
try{
await etqCfgLeerRemoto();
var g=etqCfgGrupos(),c=etqCfgCategorias();
fn(g,c);
var blob=new Blob([JSON.stringify(etqCfgDoc(g,c),null,1)],{type:'application/json'});
var carpeta=ETQ_CFG.folderId||await obtenerCarpetaDatosId(true);
if(!carpeta)throw new Error('no se encontró la carpeta Datos');
var r=await subirArchivoDriveVerificado(ETQ_CFG_ARCHIVO,blob,'application/json',carpeta,ETQ_CFG.fileId);
ETQ_CFG.folderId=carpeta;if(r&&r.id)ETQ_CFG.fileId=r.id;
ETQ_CFG.grupos=g;ETQ_CFG.categorias=c;ETQ_CFG.leidoOk=true;ETQ_CFG.ultimaCarga=Date.now();
etqCfgGuardarCache();
return;
}catch(eI){
if(eI&&eI.validacion)throw eI;
ultimo=eI;if(eI&&eI.message==='sesion_caducada')break;
await esperarMs(900*(intento+1));
}
}
throw ultimo||new Error('no se pudo guardar');
}
/* Cuántas fichas usan cada reino y cada categoría (clave = nombre normalizado). */
function etqUsos(){
var r={},c={};
D.forEach(function(p){
if(!p||!p.ETIQUETAS)return;
var sr={},sc={};
etiquetasArray(p).forEach(function(t){
var x=etqParse(t);
if(x.tipo==='reinado'){var k=normTxt(x.reino);if(!sr[k]){sr[k]=1;if(!r[k])r[k]={n:0,nombre:x.reino};r[k].n++;}}
else if(x.tipo==='personaje'&&x.cat){var k2=normTxt(x.cat);if(!sc[k2]){sc[k2]=1;if(!c[k2])c[k2]={n:0,nombre:x.cat};c[k2].n++;}}
});
});
return {reinos:r,cats:c};
}
function etqReinosVista(){
var uso=etqUsos().reinos,R=etqReinosDisponibles();
return R.grupos.map(function(g){return {g:g.g,sinGrupo:!!g.sinGrupo,l:g.l.map(function(r){var u=uso[normTxt(r)];return {r:r,n:u?u.n:0};})};});
}
function etqCategoriasVista(){
var uso=etqUsos().cats,vistos={},out=[];
etqCfgCategorias().forEach(function(x){
var k=normTxt(x.c),n=uso[k]?uso[k].n:0;vistos[k]=1;
x.al.forEach(function(a){vistos[a]=1;if(uso[a])n+=uso[a].n;});
out.push({c:x.c,n:n,extra:false});
});
Object.keys(uso).forEach(function(k){if(vistos[k]||k==='otros'||k==='otro')return;out.push({c:uso[k].nombre,n:uso[k].n,extra:true});});
out.sort(function(a,b){return a.c.localeCompare(b.c,'es');});
return out;
}
/* ---- Cambiar etiquetas dentro de las fichas (renombrar o fusionar) ---- */
function etqPlanFichas(fnTag){
var plan=[];
D.forEach(function(p){
if(!p||!p.ETIQUETAS)return;
var cambio=false,vistos={},out=[];
etiquetasArray(p).forEach(function(t){
var n=fnTag(t);if(n!=null&&n!==t){cambio=true;t=n;}
var k=normTxt(t);if(vistos[k])return;vistos[k]=1;out.push(t);
});
if(cambio)plan.push({p:p,nuevo:out.join('|')});
});
return plan;
}
async function etqAplicarPlanFichas(plan){
if(!plan.length)return 0;
if(!(await exigirIdentidadGoogle()))throw etqErrVal('hace falta la identidad de Google');
var h=new Date(),f=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0'),ids=[];
plan.forEach(function(x){x.p.ETIQUETAS=x.nuevo;x.p.FechaEdicion=f;ids.push(x.p.ID);});
bIdx(D);
for(var i=0;i<ids.length;i+=200)await sPersonas(ids.slice(i,i+200),{marcarANOCALCSucio:false});
try{if(cid&&PI[cid]&&!haySeccionEditando())rFic(cid);}catch(eF){}
return ids.length;
}
/* ---- Nombres ---- */
function etqNombreReino(raw,sinExistente){
var n=efNombreNuevoValido(raw,/^(rey|reina) de /i);if(!n)return '';
if(n.length>40){toast('El nombre es demasiado largo (máximo 40 letras)',true);return '';}
var ya=sinExistente?null:etqReinosDisponibles().mapa[normTxt(n)];
return ya||(/^(los|las|el|la)\s/i.test(n)?n:n.charAt(0).toUpperCase()+n.slice(1));
}
function etqNombreCat(raw){
var n=efNombreNuevoValido(raw,/^(categor[ií]a|personaje relevante)\s*:?\s*/i);if(!n)return '';
if(n.length>30){toast('El nombre es demasiado largo (máximo 30 letras)',true);return '';}
return n.charAt(0).toUpperCase()+n.slice(1);
}
function etqNombreGrupo(raw){
var n=etqLimpiar(raw);
if(!n){toast('Escribe el nombre del grupo',true);return '';}
if(n.length>50){toast('El nombre es demasiado largo (máximo 50 letras)',true);return '';}
if(normTxt(n)==='sin grupo'){toast('«Sin grupo» es un nombre reservado',true);return '';}
return n.charAt(0).toUpperCase()+n.slice(1);
}
/* ---- Ventana del gestor ---- */
function etqGestorAbrir(){
if(!(esAdministrador()||esColaborador())){toast('Solo el Archivero o el Cronista pueden gestionar las etiquetas',true);return;}
var m=document.getElementById('modalEtqGestor');if(!m)return;
m.style.display='flex';etqGestorEdit=null;
etqGestorRefrescar(true);
if(tokenDriveValido())etqCfgCargarDrive(true);
}
function etqGestorCerrar(){var m=document.getElementById('modalEtqGestor');if(m)m.style.display='none';etqGestorEdit=null;}
function etqGestorEstado(t,err){var el=document.getElementById('etqGestorEstado');if(!el)return;el.textContent=t;el.style.color=err?'#C4653A':'var(--muted)';}
function etqGestorPestana(p){etqGPest=p;etqGestorEdit=null;etqGestorRefrescar(true);}
function etqBtn(ic,titulo,oc,dis){return '<button type="button" class="etqg-ib" title="'+escAttr(titulo)+'" aria-label="'+escAttr(titulo)+'"'+(dis?' disabled':' onclick="'+oc+'"')+'>'+ic+'</button>';}
function etqIc(c){return '<i class="fa-solid '+c+'" aria-hidden="true"></i>';}
function etqEditorInline(valor,okFn,maxlen){
return '<input class="etqg-inp" id="etqEditInp" maxlength="'+maxlen+'" value="'+escAttr(valor)+'" aria-label="Nuevo nombre" onkeydown="if(event.key===\'Enter\'){'+okFn+'}else if(event.key===\'Escape\'){etqEditCancelar()}">'
+etqBtn(etqIc('fa-check'),'Guardar el nombre',okFn)+etqBtn(etqIc('fa-xmark'),'Cancelar','etqEditCancelar()');
}
function etqTxtFichas(n){return n?(n===1?'1 ficha':n+' fichas'):'sin fichas';}
function etqGestorHtmlReinos(){
var vista=etqReinosVista();
etqUi.grupos=[];etqUi.reinos=[];
vista.forEach(function(gr){if(!gr.sinGrupo)etqUi.grupos.push(gr.g);});
var h='<p class="etqg-ayuda">Los grupos son los que ves en la lista de territorios al añadir un reinado en «Monarcas y Jefes» en una ficha. Crea los que quieras y mueve a ellos los territorios: reinos, condados, ducados, imperios, pueblos nativos…</p>';
if(etqCfgPuedeEditar())h+='<div class="etqg-add"><button type="button" class="ef-btn ghost" onclick="etqAplicarPropuesta()" title="Coloca los territorios en zonas y subgrupos; no cambia ninguna ficha">'+etqIc('fa-sitemap')+' Aplicar agrupación por zonas y subgrupos</button></div>';
h+='<div class="etqg-add"><input class="etqg-inp" id="etqIn_grupo" maxlength="50" placeholder="Nuevo grupo (ej: América prehispánica)" onkeydown="if(event.key===\'Enter\')etqGrupoNuevo()" aria-label="Nombre del nuevo grupo"><button type="button" class="ef-btn" onclick="etqGrupoNuevo()">'+etqIc('fa-plus')+' Crear grupo</button></div>';
var gIdx=-1;
vista.forEach(function(gr){
if(gr.sinGrupo&&!gr.l.length)return;
var gi=-1;
if(!gr.sinGrupo){gIdx++;gi=gIdx;}
h+='<div class="etqg-grupo'+(gr.sinGrupo?' sin':'')+'">';
h+='<div class="etqg-gh">';
if(gr.sinGrupo){h+='<b class="etqg-gn">Sin grupo</b><span class="etqg-cnt">'+gr.l.length+' territorio'+(gr.l.length===1?'':'s')+'</span>';}
else if(etqGestorEdit&&etqGestorEdit.tipo==='grupo'&&etqGestorEdit.k===gi){h+=etqEditorInline(gr.g,'etqGrupoRenombrar('+gi+')',50);}
else{
h+='<b class="etqg-gn">'+esc(gr.g)+'</b><span class="etqg-cnt">'+gr.l.length+' territorio'+(gr.l.length===1?'':'s')+'</span><span class="etqg-acc">'
+etqBtn(etqIc('fa-arrow-up'),'Subir el grupo','etqGrupoMover('+gi+',-1)',gi===0)
+etqBtn(etqIc('fa-arrow-down'),'Bajar el grupo','etqGrupoMover('+gi+',1)',gi===etqUi.grupos.length-1)
+etqBtn('A–Z','Ordenar los territorios de este grupo alfabéticamente','etqGrupoOrdenar('+gi+')',gr.l.length<2)
+etqBtn(etqIc('fa-pen'),'Cambiar el nombre del grupo','etqEditar(\'grupo\','+gi+')')
+etqBtn(etqIc('fa-trash'),gr.l.length?'Para borrar el grupo, mueve antes sus territorios a otro':'Borrar el grupo','etqGrupoBorrar('+gi+')',gr.l.length>0)+'</span>';
}
h+='</div>';
if(gr.sinGrupo)h+='<div class="etqg-ayuda" style="margin:0 0 6px">Territorios que ya están en fichas pero no tienen grupo todavía. Elige «Mover a…» para colocarlos.</div>';
gr.l.forEach(function(it){
var k=etqUi.reinos.length;etqUi.reinos.push({r:it.r,n:it.n,gi:gi});
h+='<div class="etqg-row">';
if(etqGestorEdit&&etqGestorEdit.tipo==='reino'&&etqGestorEdit.k===k){h+=etqEditorInline(it.r,'etqReinoRenombrar('+k+')',40);}
else{
h+='<span class="etqg-nombre">'+esc(it.r)+'</span><span class="etqg-cnt">'+etqTxtFichas(it.n)+'</span><span class="etqg-acc">';
var opts='';etqUi.grupos.forEach(function(nm,j){if(j!==gi)opts+='<option value="'+j+'">'+esc(nm)+'</option>';});
if(opts)h+='<select class="etqg-sel" aria-label="Mover '+escAttr(it.r)+' a otro grupo" onchange="etqReinoMover('+k+',this.value);this.value=\'\'"><option value="">Mover a…</option>'+opts+'</select>';
h+=etqBtn(etqIc('fa-pen'),'Cambiar el nombre del territorio','etqEditar(\'reino\','+k+')')
+etqBtn(etqIc('fa-trash'),it.n?'En uso por '+etqTxtFichas(it.n)+': no se puede borrar':'Borrar el territorio','etqReinoBorrar('+k+')',it.n>0||gr.sinGrupo)+'</span>';
}
h+='</div>';
});
if(!gr.sinGrupo){
h+='<div class="etqg-add"><input class="etqg-inp" id="etqIn_reino'+gi+'" maxlength="40" placeholder="Añadir un territorio a este grupo" onkeydown="if(event.key===\'Enter\')etqReinoAnadir('+gi+')" aria-label="Nuevo territorio en '+escAttr(gr.g)+'"><button type="button" class="ef-btn ghost" onclick="etqReinoAnadir('+gi+')">'+etqIc('fa-plus')+' Añadir</button></div>';
}
h+='</div>';
});
return h;
}
function etqGestorHtmlCats(){
var vista=etqCategoriasVista();
etqUi.cats=[];
var h='<p class="etqg-ayuda">Son las categorías que eliges al marcar a alguien como «Personaje relevante». Siempre salen por orden alfabético.</p>';
h+='<div class="etqg-add"><input class="etqg-inp" id="etqIn_cat" maxlength="30" placeholder="Nueva categoría (ej: Mártir)" onkeydown="if(event.key===\'Enter\')etqCatAnadir()" aria-label="Nombre de la nueva categoría"><button type="button" class="ef-btn" onclick="etqCatAnadir()">'+etqIc('fa-plus')+' Añadir categoría</button></div>';
h+='<div class="etqg-grupo">';
vista.forEach(function(it){
var k=etqUi.cats.length;etqUi.cats.push({c:it.c,n:it.n,extra:it.extra});
h+='<div class="etqg-row">';
if(etqGestorEdit&&etqGestorEdit.tipo==='cat'&&etqGestorEdit.k===k){h+=etqEditorInline(it.c,'etqCatRenombrar('+k+')',30);}
else{
h+='<span class="etqg-nombre">'+esc(it.c)+(it.extra?' <span class="etqg-badge" title="Está en fichas pero no en el catálogo">solo en fichas</span>':'')+'</span><span class="etqg-cnt">'+etqTxtFichas(it.n)+'</span><span class="etqg-acc">'
+etqBtn(etqIc('fa-pen'),'Cambiar el nombre de la categoría','etqEditar(\'cat\','+k+')')
+etqBtn(etqIc('fa-trash'),it.n?'En uso por '+etqTxtFichas(it.n)+': no se puede borrar':'Borrar la categoría','etqCatBorrar('+k+')',it.n>0||it.extra)+'</span>';
}
h+='</div>';
});
h+='</div>';
return h;
}
function etqGestorRefrescar(forzar){
var m=document.getElementById('modalEtqGestor');
if(!m||m.style.display==='none')return;
var ae=document.activeElement;
if(!forzar&&ae&&ae.tagName==='INPUT'&&ae.closest&&ae.closest('#modalEtqGestor'))return; /* no pisar lo que se está escribiendo */
var cuerpo=document.getElementById('etqGestorCuerpo');if(!cuerpo)return;
document.getElementById('etqTabReinos').className='etqg-tab'+(etqGPest==='reinos'?' on':'');
document.getElementById('etqTabCats').className='etqg-tab'+(etqGPest==='cats'?' on':'');
var aviso=document.getElementById('etqGestorAviso');
if(aviso){
if(!tokenDriveValido()){aviso.style.display='block';aviso.textContent='Sin conexión con Google Drive: no se puede guardar ningún cambio. Conéctate para editar.';}
else aviso.style.display='none';
}
var sc=cuerpo.scrollTop;
cuerpo.innerHTML=etqGPest==='reinos'?etqGestorHtmlReinos():etqGestorHtmlCats();
cuerpo.scrollTop=sc;
if(etqGestorEdit){var inp=document.getElementById('etqEditInp');if(inp){inp.focus();inp.select();}}
}
function etqEditar(tipo,k){etqGestorEdit={tipo:tipo,k:k};etqGestorRefrescar(true);}
function etqEditCancelar(){etqGestorEdit=null;etqGestorRefrescar(true);}
function etqLeerEdicion(){var i=document.getElementById('etqEditInp');return i?i.value:'';}
/* Ejecuta una acción de guardado con aviso de estado. Si falla por un dato mal puesto, deja abierta la edición. */
async function etqGestorAccion(fn){
if(etqGestorOcupado)return;
etqGestorOcupado=true;etqGestorEstado('Guardando…');
try{await fn();etqGestorEdit=null;etqGestorEstado('Guardado ✓');}
catch(e){var msg=(e&&e.message)||String(e);etqGestorEstado('No se pudo guardar: '+msg,true);toast(e&&e.validacion?msg.charAt(0).toUpperCase()+msg.slice(1):'No se pudo guardar: '+msg,true);}
finally{etqGestorOcupado=false;etqGestorRefrescar(true);try{actualizarDatalistEtiquetas();}catch(eD){}}
}
/* ---- Grupos ---- */
/* Reorganiza el catálogo en zonas y subgrupos (ETQ_PROPUESTA). No toca ninguna ficha: solo mueve territorios entre grupos del Gestor.
   Conserva las categorías de personajes y los territorios que no están en la propuesta (quedan en sus grupos). Quita solo los nombres cortos antiguos que ya cubre la propuesta y no usa ninguna ficha. */
async function etqAplicarPropuesta(){
if(!etqCfgPuedeEditar()){toast('Solo el Archivero o el Cronista pueden hacerlo, con Drive conectado',true);return;}
if(!(await confirmarApp('Los territorios se colocarán en zonas y subgrupos (Península y Baleares › Al-Ándalus, Navarra…; Francia; Islas Británicas…). Ninguna ficha cambia. Los territorios que no estén en la propuesta se quedan donde están.',{titulo:'¿Reorganizar los territorios?',textoAceptar:'Reorganizar'})))return;
etqGestorAccion(async function(){
var uso=etqUsos().reinos;
await etqCfgModificar(function(g){
var enProp={},cub={},existente={},tenian={};
ETQ_PROPUESTA.forEach(function(p){p.l.forEach(function(r){enProp[normTxt(r)]=1;});});
ETQ_PROP_CUBIERTOS.forEach(function(r){cub[normTxt(r)]=1;});
g.forEach(function(x){tenian[x.g]=x.l.length;x.l.forEach(function(r){existente[normTxt(r)]=r;});});
g.forEach(function(x){x.l=x.l.filter(function(r){var k=normTxt(r);if(enProp[k])return false;if(cub[k]&&!(uso[k]&&uso[k].n))return false;return true;});});
var resto=g.filter(function(x){return x.l.length||!tenian[x.g];});
var nuevos=ETQ_PROPUESTA.map(function(p){return {g:p.g,l:p.l.map(function(r){return existente[normTxt(r)]||r;})};});
var claves={};nuevos.forEach(function(x){claves[normTxt(x.g)]=1;});
resto=resto.filter(function(x){return !claves[normTxt(x.g)];});
g.length=0;nuevos.concat(resto).forEach(function(x){g.push(x);});
});
});
}
function etqGrupoNuevo(){
var inp=document.getElementById('etqIn_grupo');var n=etqNombreGrupo(inp?inp.value:'');if(!n)return;
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
if(g.some(function(x){return normTxt(x.g)===normTxt(n);}))throw etqErrVal('ya existe un grupo con ese nombre');
g.push({g:n,l:[]});
});
});
}
function etqGrupoRenombrar(gi){
var viejo=etqUi.grupos[gi];if(viejo==null)return;
var n=etqNombreGrupo(etqLeerEdicion());if(!n)return;
if(n===viejo){etqEditCancelar();return;}
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var o=g.filter(function(x){return x.g===viejo;})[0];if(!o)throw etqErrVal('ese grupo ya no existe (alguien lo ha cambiado)');
if(g.some(function(x){return x!==o&&normTxt(x.g)===normTxt(n);}))throw etqErrVal('ya existe un grupo con ese nombre');
o.g=n;
});
});
}
function etqGrupoMover(gi,d){
var nombre=etqUi.grupos[gi];if(nombre==null)return;
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var i=-1;g.forEach(function(x,j){if(x.g===nombre)i=j;});
var j=i+d;if(i<0||j<0||j>=g.length)return;
var t=g[i];g[i]=g[j];g[j]=t;
});
});
}
function etqGrupoOrdenar(gi){
var nombre=etqUi.grupos[gi];if(nombre==null)return;
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var o=g.filter(function(x){return x.g===nombre;})[0];if(!o)return;
o.l.sort(function(a,b){return a.localeCompare(b,'es');});
});
});
}
async function etqGrupoBorrar(gi){
var nombre=etqUi.grupos[gi];if(nombre==null)return;
if(!(await confirmarApp('Se borrará el grupo «'+nombre+'». Está vacío, así que no se pierde ningún territorio.',{titulo:'¿Borrar el grupo?',textoAceptar:'Borrar'})))return;
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var i=-1;g.forEach(function(x,j){if(x.g===nombre)i=j;});
if(i<0)return;
if(g[i].l.length)throw etqErrVal('el grupo ya no está vacío; mueve antes sus territorios');
g.splice(i,1);
});
});
}
/* ---- Reinos ---- */
function etqReinoAnadir(gi){
var nombreG=etqUi.grupos[gi];if(nombreG==null)return;
var inp=document.getElementById('etqIn_reino'+gi);var n=etqNombreReino(inp?inp.value:'');if(!n)return;
var kn=normTxt(n);
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var o=g.filter(function(x){return x.g===nombreG;})[0];if(!o)throw etqErrVal('ese grupo ya no existe (alguien lo ha cambiado)');
g.forEach(function(x){x.l.forEach(function(r){if(normTxt(r)===kn)throw etqErrVal('«'+r+'» ya está en el grupo «'+x.g+'»');});});
o.l.push(n);
});
});
}
function etqReinoMover(k,j){
var it=etqUi.reinos[k],dest=etqUi.grupos[parseInt(j,10)];
if(!it||dest==null)return;
var kr=normTxt(it.r);
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var o=g.filter(function(x){return x.g===dest;})[0];if(!o)throw etqErrVal('el grupo de destino ya no existe');
g.forEach(function(x){x.l=x.l.filter(function(r){return normTxt(r)!==kr;});});
o.l.push(it.r);
});
});
}
async function etqReinoBorrar(k){
var it=etqUi.reinos[k];if(!it)return;
if(it.n>0){toast('«'+it.r+'» está en '+etqTxtFichas(it.n)+': no se puede borrar',true);return;}
if(!(await confirmarApp('Se quitará «'+it.r+'» de la lista de territorios. Ninguna ficha lo usa.',{titulo:'¿Borrar el territorio?',textoAceptar:'Borrar'})))return;
var kr=normTxt(it.r);
etqGestorAccion(async function(){
await etqCfgModificar(function(g){g.forEach(function(x){x.l=x.l.filter(function(r){return normTxt(r)!==kr;});});});
});
}
async function etqReinoRenombrar(k){
var it=etqUi.reinos[k];if(!it)return;
var viejo=it.r,n=etqNombreReino(etqLeerEdicion(),true);if(!n)return;
if(n===viejo){etqEditCancelar();return;}
var kv=normTxt(viejo),kn=normTxt(n);
var existente=(kn!==kv)?etqReinosDisponibles().mapa[kn]:null; /* otro reino con ese nombre: se fusionan */
var destino=existente||n;
var plan=etqPlanFichas(function(t){var x=etqParse(t);if(x.tipo!=='reinado'||normTxt(x.reino)!==kv)return null;return x.titulo+' de '+destino+' ('+x.desde+'-'+x.hasta+')';});
if(plan.length||existente){
var msg=existente?('«'+viejo+'» se fusionará con «'+existente+'», que ya existe.'):('«'+viejo+'» pasará a llamarse «'+destino+'».');
if(plan.length)msg+=' Se cambiará en '+etqTxtFichas(plan.length)+'.';
if(!(await confirmarApp(msg+' Recuerda publicar después el árbol oficial para que lleguen a todos.',{titulo:'¿Cambiar el nombre del territorio?',textoAceptar:'Continuar'})))return;
}
etqGestorAccion(async function(){
await etqCfgModificar(function(g){
var existeEnCat=g.some(function(x){return x.l.some(function(r){return normTxt(r)===kn&&kn!==kv;});});
g.forEach(function(x){
var nl=[];
x.l.forEach(function(r){
if(normTxt(r)!==kv){nl.push(r);return;}
if(existente&&existeEnCat)return; /* fusión: se quita el viejo y se queda el que ya existía, en su sitio */
nl.push(destino);
});
x.l=nl;
});
});
var cuantas=await etqAplicarPlanFichas(plan);
if(cuantas)toast('Territorio renombrado en '+etqTxtFichas(cuantas));
});
}
/* ---- Categorías de personajes ---- */
function etqCatAnadir(){
var inp=document.getElementById('etqIn_cat');var n=etqNombreCat(inp?inp.value:'');if(!n)return;
var kn=normTxt(n);
etqGestorAccion(async function(){
await etqCfgModificar(function(g,c){
if(c.some(function(x){return normTxt(x.c)===kn||x.al.indexOf(kn)>=0;}))throw etqErrVal('ya existe la categoría «'+n+'»');
c.push({c:n,al:[]});
});
});
}
async function etqCatBorrar(k){
var it=etqUi.cats[k];if(!it)return;
if(it.n>0||it.extra){toast('«'+it.c+'» está en '+etqTxtFichas(it.n)+': no se puede borrar',true);return;}
if(!(await confirmarApp('Se quitará la categoría «'+it.c+'». Ninguna ficha la usa.',{titulo:'¿Borrar la categoría?',textoAceptar:'Borrar'})))return;
var kc=normTxt(it.c);
etqGestorAccion(async function(){
await etqCfgModificar(function(g,c){
for(var i=c.length-1;i>=0;i--)if(normTxt(c[i].c)===kc)c.splice(i,1);
});
});
}
async function etqCatRenombrar(k){
var it=etqUi.cats[k];if(!it)return;
var viejo=it.c,n=etqNombreCat(etqLeerEdicion());if(!n)return;
if(n===viejo){etqEditCancelar();return;}
var kv=normTxt(viejo),kn=normTxt(n);
var cats=etqCfgCategorias();
var ent=cats.filter(function(e){return normTxt(e.c)===kv;})[0]||null;
var viejas=[kv].concat(ent?ent.al:[]);
var otro=cats.filter(function(e){return e!==ent&&(normTxt(e.c)===kn||e.al.indexOf(kn)>=0);})[0]||null; /* otra categoría con ese nombre: se fusionan */
var destino=otro?otro.c:n;
var plan=etqPlanFichas(function(t){var x=etqParse(t);if(x.tipo!=='personaje'||!x.cat||viejas.indexOf(normTxt(x.cat))<0)return null;return ETQ_PERSONAJE+' ('+destino+')';});
if(plan.length||otro){
var msg=otro?('«'+viejo+'» se fusionará con «'+otro.c+'», que ya existe.'):('«'+viejo+'» pasará a llamarse «'+destino+'».');
if(plan.length)msg+=' Se cambiará en '+etqTxtFichas(plan.length)+'.';
if(!(await confirmarApp(msg+' Recuerda publicar después el árbol oficial para que lleguen a todos.',{titulo:'¿Cambiar el nombre de la categoría?',textoAceptar:'Continuar'})))return;
}
etqGestorAccion(async function(){
await etqCfgModificar(function(g,c){
var e=c.filter(function(x){return normTxt(x.c)===kv;})[0]||null;
var o=c.filter(function(x){return x!==e&&(normTxt(x.c)===kn||x.al.indexOf(kn)>=0);})[0]||null;
if(!e)return; /* categoría que solo estaba en fichas: el catálogo no cambia */
if(o){
[kv].concat(e.al).forEach(function(a){if(a&&a!==normTxt(o.c)&&o.al.indexOf(a)<0)o.al.push(a);});
c.splice(c.indexOf(e),1);
}else{
/* sin alias: el nombre antiguo no se guarda como variante; las fichas ya se cambian con el plan */
e.c=n;
e.al=e.al.filter(function(a){return a!==kn;});
}
});
var cuantas=await etqAplicarPlanFichas(plan);
if(cuantas)toast('Categoría renombrada en '+etqTxtFichas(cuantas));
});
}
