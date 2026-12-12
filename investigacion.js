/* investigacion.js · Libro de los Ancestros · paso 7k (Investigación en index_control.html)
   Código COPIADO TAL CUAL de index.html (v2026.12.11.22): Investigación externa (IA, archivos y hemerotecas),
   foto encontrada, parientes cercanos y Wikidata. Se carga solo al abrir el mosaico «Investigación» de Control.
   index.html conserva su copia (regla 6 del plan; se limpia en la fase 9).
   Necesita, ya cargados: nucleo.js, cambios.js (cederPantalla, progreso) y gestor.js (clonarPersona, mapaPersonas,
   sexoLetra, formaSexo, registrarCambiosDesdeSnapshots). */
var INVESTIGACION_VERSION='2026.12.12.11';

/* ---- initInvestigacion (index.html) ---- */
function initInvestigacion(){actualizarInvExtPersonaActiva();}

/* ===== INVESTIGACIÓN EXTERNA (gratuita) ===== */
function actualizarInvExtPersonaActiva(){
var sin=document.getElementById('invExtSinPersona'),con=document.getElementById('invExtConPersona');
if(!sin||!con)return;
var hay=!!(cid&&PI[cid]);
sin.style.display=hay?'none':'block';
con.style.display=hay?'block':'none';
var fotoCard=document.getElementById('invFotoCard');
if(fotoCard)fotoCard.style.display=hay?'block':'none';
var parCard=document.getElementById('invParientesCard');
if(parCard)parCard.style.display=hay?'block':'none';
var wdCard=document.getElementById('invWikidataCard');
if(wdCard)wdCard.style.display='block';
if(typeof wdReiniciar==='function'){wdReiniciar();wdPrefill();}
invFotoPegadaDataUrl=null;
var pegBox=document.getElementById('invFotoPegarBox');
if(pegBox)pegBox.innerHTML='Sin foto pegada';
var btnG=document.getElementById('invFotoGuardarBtn');
if(btnG)btnG.style.display='none';
pintarInvFotoActual();
renderParientesInv();
}
/* ===== Parientes cercanos (hasta 3.º grado) de la persona activa, desde Investigación =====
   Usa el mismo mapaAncestros() que la pantalla "Relación entre dos personas" para hallar el
   antepasado común y medir el grado de parentesco: 1.º (padres/hijos), 2.º (hermanos, abuelos,
   nietos) y 3.º (tíos, sobrinos, bisabuelos, bisnietos). A diferencia de nombrarParentesco()
   (pensada para un badge simétrico "A y B son..."), aquí necesitamos SIEMPRE el término
   orientado a la persona de la fila (idOtro) respecto a la persona activa (idActivo): que
   una hija aparezca como "Hija" y no como "Padre"/"Madre" (el papel de la persona activa).
   Los cónyuges se añaden aparte, como allegados directos, aunque no sean parientes
   consanguíneos. */
function etiquetaParienteRespectoActivo(idActivo,idOtro,ancActivoPre){
if(idActivo===idOtro)return null;
var ancActivo=ancActivoPre||mapaAncestros(idActivo),ancOtro=mapaAncestros(idOtro);
var mejor=null;
Object.keys(ancActivo).forEach(function(anc){
if(ancOtro[anc]!==undefined){
var dA=ancActivo[anc],dO=ancOtro[anc],suma=dA+dO;
if(!mejor||suma<mejor.suma)mejor={anc:anc,dA:dA,dO:dO,suma:suma};
}
});
if(!mejor)return null;
var dA=mejor.dA,dO=mejor.dO;
var grado=(dA===0||dO===0)?Math.max(dA,dO):(dA+dO);
var cuenta=0;
Object.keys(ancActivo).forEach(function(anc){if(ancActivo[anc]===dA&&ancOtro[anc]===dO)cuenta++;});
var sexOtro=sexoLetra(PI[idOtro]);
var etiqueta;
if(dO===0){
/* idOtro es el antepasado común: es ascendiente (padre/abuelo/bisabuelo...) de idActivo */
etiqueta=capitalizar(terminoLineaDirecta(dA,true,sexOtro));
}else if(dA===0){
/* idActivo es el antepasado común: idOtro es descendiente (hijo/nieto/bisnieto...) suyo */
etiqueta=capitalizar(terminoLineaDirecta(dO,false,sexOtro));
}else if(dA===1&&dO===1){
var completos=cuenta>=2;
etiqueta=capitalizar((completos?'':'medio ')+formaSexo('hermano','hermana',sexOtro));
}else{
var mayor=Math.max(dA,dO);
if(Math.min(dA,dO)===1){
if(dO===1)etiqueta=capitalizar(terminoAvuncular(mayor,true,sexOtro));
else etiqueta=capitalizar(terminoAvuncular(mayor,false,sexOtro));
}else{
etiqueta=capitalizar(terminoPrimo(Math.min(dA,dO)-1,sexOtro==='F'));
}
}
return{grado:grado,etiqueta:etiqueta};
}
function parientesCercanos(id,maxGrado){
maxGrado=maxGrado||3;
var p=PI[id];
if(!p)return[];
/* ===== OPTIMIZACIÓN: antes se recalculaba mapaAncestros(id) desde cero
   dentro de etiquetaParienteRespectoActivo() una vez POR CADA persona del
   árbol (D.forEach de abajo), aunque el resultado es siempre el mismo
   porque "id" no cambia en el bucle. Con árboles grandes eso repetía miles
   de veces el mismo recorrido de antepasados. Ahora se calcula una única
   vez aquí y se pasa ya hecho. */
var ancActivo=mapaAncestros(id,maxGrado);
var out=[],vistos={};
/* Sin recorrer todo el árbol: solo se evalúan los descendientes (hasta 3 niveles) de los
   antepasados hasta el 3.º grado, únicos que pueden ser parientes cercanos. */
var hijos={};
D.forEach(function(x){if(!x)return;[x.PADRE,x.MADRE].forEach(function(q){if(q){(hijos[q]=hijos[q]||[]).push(x.ID);}});});
var cand={};
Object.keys(ancActivo).forEach(function(anc){
var dA=ancActivo[anc];
cand[anc]=1;
var nivel=[anc];
for(var n=1;n<=maxGrado-dA&&nivel.length;n++){
var sig=[];
nivel.forEach(function(q){(hijos[q]||[]).forEach(function(h){cand[h]=1;sig.push(h);});});
nivel=sig;
}
});
Object.keys(cand).forEach(function(oid){
if(oid===id||!PI[oid])return;
var info=etiquetaParienteRespectoActivo(id,oid,ancActivo);
if(!info||info.grado<1||info.grado>maxGrado)return;
out.push({id:oid,grado:info.grado,etiqueta:info.etiqueta});
vistos[oid]=true;
});
[p.M1,p.M2,p.M3,p.M4,p.M5,p.M6].forEach(function(mid){
if(mid&&PI[mid]&&!vistos[mid]){
var sx=sexoLetra(PI[mid]);
out.push({id:mid,grado:1,etiqueta:sx==='M'?'Esposo':(sx==='F'?'Esposa':'Cónyuge')});
vistos[mid]=true;
}
});
out.sort(function(a,b){return a.grado-b.grado||fn(PI[a.id]).localeCompare(fn(PI[b.id]),'es');});
return out;
}
function renderParientesInv(){
var cont=document.getElementById('invParientesLista');
if(!cont)return;
if(!cid||!PI[cid]){cont.innerHTML='';return;}
var lista=parientesCercanos(cid,3).filter(function(item){return puedeVerPersona(item.id);});
if(!lista.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">No se han encontrado parientes hasta el 3.º grado en los datos disponibles.</p>';return;}
var h='';
lista.forEach(function(item){
var p=PI[item.id];
if(!p)return;
var tieneFoto=tieneFotoP(p);
h+='<div class="ri" onclick="seleccionarParienteInv(\''+safeId(item.id)+'\')">'+avatarHTML(p)+'<div style="flex:1;min-width:0"><div class="rn">'+esc(fn(p).trim())+'</div><div class="ry">'+esc(item.etiqueta||('Grado '+item.grado))+'</div></div><span title="'+(tieneFoto?'Tiene foto':'Sin foto')+'" style="flex-shrink:0;font-size:16px;color:'+(tieneFoto?'var(--accent)':'var(--muted)')+'"><i class="fa-solid '+(tieneFoto?'fa-circle-check':'fa-image')+'"></i></span></div>';
});
cont.innerHTML=h;
}
function seleccionarParienteInv(id){
if(!PI[id]){toast('Esa persona ya no existe en el árbol',true);return;}
if(!puedeVerPersona(id)){toast('No tienes acceso a esa ficha',true);return;}
cid=id;
actualizarBarraActiva();
actualizarInvExtPersonaActiva();
}
function pintarInvFotoActual(){
var box=document.getElementById('invFotoActualBox');
if(!box)return;
var p=cid&&PI[cid]?PI[cid]:null;
if(p&&tieneFotoP(p))box.innerHTML='<img'+fotoImgAttrs(p.ID)+' style="width:100%;height:100%;object-fit:contain">';
else box.innerHTML='<span style="color:var(--muted);font-size:10px;text-align:center">No hay foto</span>';
}
/* ===== Foto encontrada desde Investigación =====
   Pensada para buscar en Google Imágenes y pegar (con un botón, sin Ctrl+V) una foto
   encontrada por internet para la persona activa. A diferencia de versiones anteriores,
   ya NO pasa por una cola "FOTO/REVISAR" pendiente de que un Archivero la revise:
   al pulsar "Guardar como foto oficial" pasa a ser directamente p.FOTO de la persona
   (igual que si se hubiera puesto desde Ficha → Editar → Foto), se guarda en el
   dispositivo al instante y, si hay conexión con Drive en ese momento, también se
   sube directamente a FOTO/<ID>.jpg (sin subcarpeta intermedia). Si no hay conexión
   con Drive en ese instante, la foto queda guardada igualmente en el dispositivo
   (nunca se fuerza una conexión solo para esto) y se sincronizará con Drive la
   próxima vez que la persona se edite o la app esté conectada. */
var invFotoPegadaDataUrl=null;
function buscarFotoGoogleImagenesInv(){
if(!cid||!PI[cid]){toast('Selecciona primero una persona',true);return;}
var nombre=fn(PI[cid]).trim();
var url='https://www.google.com/search?tbm=isch&q='+encodeURIComponent(nombre);
var ventana=window.open(url,'_blank');
if(!ventana)toast('El navegador pudo haber bloqueado la pestaña nueva; ábrela manualmente en Google Imágenes',true);
}
async function pegarFotoDesdePortapapelesInv(){
if(!cid||!PI[cid]){toast('Selecciona primero una persona',true);return;}
if(!navigator.clipboard||!navigator.clipboard.read){toast('Este navegador no permite pegar imágenes con un botón. Prueba desde Chrome o Edge en ordenador.',true);return;}
try{
var items=await navigator.clipboard.read();
var blob=null;
for(var i=0;i<items.length&&!blob;i++){
var tipo=items[i].types.find(function(t){return t.indexOf('image/')===0;});
if(tipo)blob=await items[i].getType(tipo);
}
if(!blob){toast('No se ha encontrado ninguna imagen en el portapapeles. Copia una imagen (clic derecho → Copiar imagen) e inténtalo de nuevo.',true);return;}
toast('Procesando imagen...');
resizeImageToDataURL(blob,900,0.85).then(function(dataUrl){
invFotoPegadaDataUrl=dataUrl;
var box=document.getElementById('invFotoPegarBox');
if(box)box.innerHTML='<img src="'+dataUrl+'" style="width:100%;height:100%;object-fit:contain">';
var btn=document.getElementById('invFotoGuardarBtn');
if(btn)btn.style.display='inline-flex';
toast('Foto pegada. Pulsa «Guardar en Drive» para conservarla.');
}).catch(function(e){toast('Error al procesar la imagen: '+e.message,true);});
}catch(err){
if(err&&err.name==='NotAllowedError')toast('El navegador ha bloqueado el acceso al portapapeles. Vuelve a pulsar «Pegar foto» y concede el permiso.',true);
else toast('No se pudo leer el portapapeles: '+err.message,true);
}
}
async function guardarFotoOficialInv(){
if(!cid||!PI[cid]){toast('Selecciona primero una persona',true);return;}
if(!invFotoPegadaDataUrl){toast('Pega antes una imagen con el botón «Pegar foto»',true);return;}
var btn=document.getElementById('invFotoGuardarBtn');
var idPersona=cid,dataUrl=invFotoPegadaDataUrl;
if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Guardando...';}
try{
var p=PI[idPersona];
if(!p)throw new Error('La persona activa ya no existe');
/* Guardado local SIEMPRE primero e incondicional: nunca depende de tener
   conexión con Drive en este instante (principio de "conectar solo si
   hace falta"). p.FOTO pasa a ser la foto oficial de la persona, igual
   que si se hubiera puesto desde Ficha → Editar → Foto. */
p.FOTO=dataUrl;
p.FOTO_FECHA=new Date().toISOString();
bIdx(D);
await sAll(D);
invFotoPegadaDataUrl=null;
var pegBox=document.getElementById('invFotoPegarBox');
if(pegBox)pegBox.innerHTML='Sin foto pegada';
if(btn)btn.style.display='none';
pintarInvFotoActual();
if(cid===idPersona)renderParientesInv();
/* La subida a Drive es solo un intento oportunista: si ahora mismo hay
   conexión válida, se sube directamente a FOTO/<ID>.jpg (sin carpeta
   REVISAR intermedia); si no la hay, no se fuerza ninguna pantalla de
   conexión — la foto ya está a salvo en el dispositivo y se sincronizará
   sola la próxima vez que haya conexión (p.ej. al volver a editar la
   ficha de esta persona). */
if(driveRootFolderId&&tokenDriveValido()){
subirFotoPersonaADrive(idPersona,dataUrl);
toast('Foto guardada como foto oficial de '+fn(p)+' (también sincronizada con Drive)');
}else{
toast('Foto guardada como foto oficial de '+fn(p)+' en este dispositivo. Se sincronizará con Drive cuando haya conexión.');
}
}catch(err){
toast('No se pudo guardar la foto: '+err.message,true);
}finally{
if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-check"></i> Guardar como foto oficial';}
}
}
function construirPromptInvestigacion(p){
var prompt='Actúa como un genealogista profesional e historiador. Tengo los siguientes datos de un antepasado y necesito que busques en internet registros históricos, padrones municipales, hemerotecas o árboles genealógicos públicos que coincidan exactamente.\n';
prompt+='DATOS CONOCIDOS:\n';
prompt+='- Nombre completo: '+fn(p).trim()+'\n';
if(p.SEXO)prompt+='- Sexo: '+p.SEXO+'\n';
var yNac=getYear(p);
if(yNac!==null)prompt+='- Año de nacimiento: '+yNac+(p.NACA?'':' (aproximado)')+'\n';
if(p.LUGARNAC)prompt+='- Lugar de nacimiento: '+p.LUGARNAC+'\n';
if(!isAl(p)){
if(p.DEFA)prompt+='- Año de defunción: '+p.DEFA+'\n';
if(p.LUGARDEF)prompt+='- Lugar de defunción: '+p.LUGARDEF+'\n';
}
var padre=p.PADRE&&PI[p.PADRE]?PI[p.PADRE]:null;
var madre=p.MADRE&&PI[p.MADRE]?PI[p.MADRE]:null;
if(padre)prompt+='- Padre: '+fn(padre).trim()+'\n';
if(madre)prompt+='- Madre: '+fn(madre).trim()+'\n';
if(p.OBSERVACIONES)prompt+='- Notas/Observaciones: '+p.OBSERVACIONES+'\n';
prompt+='\nINSTRUCCIONES ESTRICTAS:\n';
prompt+='1. Busca coincidencias cruzando nombre, apellidos, lugar y padres si los hay.\n';
prompt+='2. Si encuentras algo fiable, devuelve SOLO un bloque JSON con este formato exacto:\n';
prompt+='{"encontrado": true, "fuentes": ["URL1", "URL2"], "sugerencias": {"lugar_nacimiento_exacto": "valor", "fecha_defuncion": "valor", "observaciones_encontradas": "texto"}}\n';
prompt+='3. Si no encuentras nada seguro que coincida, devuelve SOLO este JSON: {"encontrado": false, "fuentes": [], "sugerencias": {}}\n';
prompt+='4. NUNCA inventes datos, ni adivines fechas, ni rellenes campos por probabilidad. Prefiero que devuelvas "encontrado: false" antes que un dato dudoso.';
return prompt;
}

/* ===== WIKIDATA EN INVESTIGACIÓN =====
   Cuarta fuente de Investigación: busca en Wikidata a la persona activa (candidatos con
   nacimiento, defunción, padres y enlaces a Wikipedia, Genealogics P1819 y FamilySearch P2889)
   y su lugar de nacimiento/defunción (jerarquía administrativa y coordenadas).
   REGLA: nunca fusiona ni modifica datos por sí sola. Solo muestra, copia y, a petición expresa,
   añade una línea "Wikidata: Qxxx" a OBSERVACIONES de la persona activa (con el flujo normal de
   guardado y de registro de cambios). Los homónimos son el riesgo principal: cada candidato
   muestra si el año de nacimiento coincide con el de la ficha, pero decide siempre el usuario.
   Cobertura: buena en realeza, nobleza y lugares; floja en familias corrientes y aldeas. */
var WD_API='https://www.wikidata.org/w/api.php';
var WD_CACHE_RES={};
function wdLlamar(params){
var qs=Object.keys(params).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(params[k]);}).join('&');
var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
var t=ctl?setTimeout(function(){ctl.abort();},15000):null;
return fetch(WD_API+'?format=json&origin=*&'+qs,ctl?{signal:ctl.signal}:{}).then(function(r){
if(t)clearTimeout(t);
if(!r.ok)throw new Error('HTTP '+r.status);
return r.json();
});
}
function wdBuscarIds(texto,limite){
return wdLlamar({action:'wbsearchentities',search:texto,language:'es',uselang:'es',type:'item',limit:limite||10}).then(function(j){
return (j.search||[]).map(function(x){return x.id;});
});
}
function wdEntidades(ids,props,sitefilter){
if(!ids.length)return Promise.resolve({});
var q={action:'wbgetentities',ids:ids.join('|'),props:props,languages:'es|en|fr|pt|gl',languagefallback:1};
if(sitefilter)q.sitefilter=sitefilter;
return wdLlamar(q).then(function(j){return j.entities||{};});
}
function wdValores(ent,prop){
var cl=(ent&&ent.claims&&ent.claims[prop])||[];
var pref=cl.filter(function(c){return c.rank==='preferred';});
var usar=(pref.length?pref:cl).filter(function(c){return c.rank!=='deprecated'&&c.mainsnak&&c.mainsnak.datavalue;});
return usar.map(function(c){return c.mainsnak.datavalue.value;});
}
function wdEtiqueta(ent){
if(!ent||!ent.labels)return '';
var l=ent.labels;
return (l.es||l.en||l.gl||l.pt||l.fr||{}).value||'';
}
function wdDescripcion(ent){
var d=ent&&ent.descriptions;
if(!d)return '';
return (d.es||d.en||d.gl||d.pt||d.fr||{}).value||'';
}
function wdIdsDe(ent,prop){
return wdValores(ent,prop).map(function(v){return v&&v.id;}).filter(Boolean);
}
function wdFecha(v){
if(!v||!v.time)return {txt:'',anio:null};
var m=/^([+-])(\d+)-(\d\d)-(\d\d)/.exec(v.time);
if(!m)return {txt:'',anio:null};
var anio=(m[1]==='-'?-1:1)*parseInt(m[2],10);
var prec=v.precision||9;
var txt;
if(prec>=11)txt=parseInt(m[4],10)+'/'+parseInt(m[3],10)+'/'+anio;
else if(prec===10)txt=parseInt(m[3],10)+'/'+anio;
else if(prec===9)txt=String(anio);
else if(prec===8)txt='década de '+anio;
else txt='siglo ('+anio+')';
return {txt:txt,anio:anio};
}
function wdNormalizar(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function wdReiniciar(){
var a=document.getElementById('wdPersonasRes'),b=document.getElementById('wdLugaresRes');
if(a)a.innerHTML='';if(b)b.innerHTML='';
var ip=document.getElementById('wdPersonaQ'),il=document.getElementById('wdLugarQ');
var p=(cid&&PI[cid])?PI[cid]:null;
if(ip)ip.value=p?fn(p).trim():'';
if(il)il.value=p?String(p.LUGARNAC||'').split(',')[0].trim():'';
WD_CACHE_RES={};
}
async function wdBuscarPersona(){
var cont=document.getElementById('wdPersonasRes');
var q=(document.getElementById('wdPersonaQ').value||'').trim();
if(!q){toast('Escribe un nombre para buscar',true);return;}
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Buscando en Wikidata…</p>';
try{
var ids=await wdBuscarIds(q,12);
if(!ids.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Sin resultados en Wikidata para «'+esc(q)+'». Es normal en familias corrientes; prueba sin apellidos secundarios o con la forma histórica del nombre.</p>';return;}
var ents=await wdEntidades(ids,'labels|descriptions|claims|sitelinks','eswiki|enwiki|glwiki');
var personas=ids.filter(function(id){return ents[id]&&wdIdsDe(ents[id],'P31').indexOf('Q5')>=0;});
if(!personas.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Wikidata devolvió resultados, pero ninguno es una persona. Prueba con otra forma del nombre.</p>';return;}
var rel={};
personas.forEach(function(id){['P22','P25','P19','P20'].forEach(function(pr){wdIdsDe(ents[id],pr).forEach(function(x){rel[x]=1;});});});
var relEnts=await wdEntidades(Object.keys(rel).slice(0,50),'labels');
cont.innerHTML=personas.map(function(id){return wdTarjetaPersona(id,ents[id],relEnts);}).join('');
}catch(err){
cont.innerHTML='<p style="font-size:12px;color:var(--danger,#b00020)">No se pudo consultar Wikidata ('+esc(err.message||err)+'). Comprueba la conexión e inténtalo de nuevo.</p>';
}
}
function wdTarjetaPersona(id,ent,relEnts){
var p=PI[cid];
var nac=wdFecha(wdValores(ent,'P569')[0]),def=wdFecha(wdValores(ent,'P570')[0]);
var lbl=wdEtiqueta(ent),desc=wdDescripcion(ent);
function nom(prop){return wdIdsDe(ent,prop).map(function(x){return wdEtiqueta(relEnts[x])||x;}).join(', ');}
var padre=nom('P22'),madre=nom('P25'),lugN=nom('P19'),lugD=nom('P20');
var gid=(wdValores(ent,'P1819')[0]||'');
var fsid=(wdValores(ent,'P2889')[0]||'');
var img=(wdValores(ent,'P18')[0]||'');
var sl=ent.sitelinks||{};
var enlaces=['<a href="https://www.wikidata.org/wiki/'+id+'" target="_blank" rel="noopener">Wikidata '+id+'</a>'];
if(sl.eswiki)enlaces.push('<a href="https://es.wikipedia.org/wiki/'+encodeURIComponent(sl.eswiki.title.replace(/ /g,'_'))+'" target="_blank" rel="noopener">Wikipedia (es)</a>');
else if(sl.enwiki)enlaces.push('<a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(sl.enwiki.title.replace(/ /g,'_'))+'" target="_blank" rel="noopener">Wikipedia (en)</a>');
if(gid)enlaces.push('<a href="https://www.genealogics.org/getperson.php?personID='+encodeURIComponent(gid)+'&tree=LEO" target="_blank" rel="noopener">Genealogics '+esc(gid)+'</a>');
if(fsid)enlaces.push('<a href="https://www.familysearch.org/tree/person/details/'+encodeURIComponent(fsid)+'" target="_blank" rel="noopener">FamilySearch '+esc(fsid)+'</a>');
var yFicha=getYear(p),aviso='';
if(nac.anio!==null&&yFicha!==null){
var d=Math.abs(nac.anio-yFicha);
aviso=d<=2?'<span style="color:#2e7d32;font-weight:700">Año de nacimiento coincide con la ficha ('+yFicha+')</span>':'<span style="color:#b26a00;font-weight:700">Año distinto al de la ficha ('+yFicha+'): posible homónimo</span>';
}else if(nac.anio===null){aviso='<span style="color:var(--muted)">Sin fecha de nacimiento en Wikidata: no se puede contrastar</span>';}
var imgHtml=img?'<img src="https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(String(img).replace(/ /g,'_'))+'?width=90" alt="" style="width:64px;height:80px;object-fit:cover;border-radius:8px;flex:none" loading="lazy" onerror="this.style.display=\'none\'">':'';
var linea='Wikidata: '+id+(gid?' · Genealogics: '+gid:'')+(fsid?' · FamilySearch: '+fsid:'');
WD_CACHE_RES[id]=linea;
var h='<div style="display:flex;gap:10px;border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px">'+imgHtml+'<div style="min-width:0;flex:1">';
h+='<div style="font-weight:700">'+esc(lbl)+'</div>';
if(desc)h+='<div style="font-size:12px;color:var(--muted)">'+esc(desc)+'</div>';
h+='<div style="font-size:12px;margin-top:4px">';
h+='Nac.: '+esc(nac.txt||'—')+(lugN?' · '+esc(lugN):'')+'<br>Def.: '+esc(def.txt||'—')+(lugD?' · '+esc(lugD):'');
if(padre)h+='<br>Padre: '+esc(padre);
if(madre)h+='<br>Madre: '+esc(madre);
h+='</div>';
if(aviso)h+='<div style="font-size:11px;margin-top:4px">'+aviso+'</div>';
h+='<div style="font-size:11px;margin-top:6px;display:flex;gap:10px;flex-wrap:wrap">'+enlaces.join('')+'</div>';
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">';
h+='<button type="button" class="ef-btn ghost" onclick="wdCopiar(\''+id+'\')"><i class="fa-solid fa-copy"></i> Copiar identificadores</button>';
h+='<button type="button" class="ef-btn ghost" onclick="wdGuardarEnObservaciones(\''+id+'\',this)"><i class="fa-solid fa-note-sticky"></i> Añadir a Observaciones</button>';
h+='</div></div></div>';
return h;
}
function wdCopiar(clave,textoDirecto){
var t=textoDirecto||WD_CACHE_RES[clave]||'';
if(!t)return;
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(t).then(function(){toast('Copiado: '+t);}).catch(function(){window.prompt('Copia este texto:',t);});
}else{window.prompt('Copia este texto:',t);}
}
async function wdGuardarEnObservaciones(id,btn){
if(!/^Q\d+$/.test(id))return;
var linea=WD_CACHE_RES[id];
if(!linea||!cid||!PI[cid])return;
var p=PI[cid];
if(String(p.OBSERVACIONES||'').indexOf('Wikidata: '+id)>=0){toast('Esta ficha ya tiene anotado '+id+' en Observaciones');return;}
if(!window.confirm('Se añadirá esta línea al final de Observaciones de '+fn(p).trim()+':\n\n'+linea+'\n\nComprueba antes que no es un homónimo. ¿Continuar?'))return;
if(!iniciarOperacionFicha(btn,'Guardando...'))return;await cederPintado();
try{
if(!(await exigirIdentidadGoogle())){finOperacionFicha(btn);return;}
var antesCambio=clonarPersona(p);
var antesParcial=mapaPersonas(D);
p.OBSERVACIONES=(p.OBSERVACIONES?String(p.OBSERVACIONES).replace(/\s+$/,'')+'\n':'')+linea;
var hoy=new Date();
p.FechaEdicion=hoy.getFullYear()+'-'+String(hoy.getMonth()+1).padStart(2,'0')+'-'+String(hoy.getDate()).padStart(2,'0');
bIdx(D);
await sDesdeSnapshot(antesParcial);
toast('Anotado en Observaciones');
registrarCambiosDesdeSnapshots([antesCambio],[p],'editar');
}catch(err){toast('Error al guardar: '+err.message,true);}
finally{finOperacionFicha(btn);}
}
async function wdBuscarLugar(){
var cont=document.getElementById('wdLugaresRes');
var q=(document.getElementById('wdLugarQ').value||'').trim();
if(!q){toast('Escribe un lugar para buscar',true);return;}
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Buscando en Wikidata…</p>';
try{
var ids=await wdBuscarIds(q,6);
if(!ids.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Sin resultados para «'+esc(q)+'». Las aldeas pequeñas suelen faltar; prueba con la parroquia o el municipio.</p>';return;}
var ents=await wdEntidades(ids,'labels|descriptions|claims');
var cadenas={},frontera={};
ids.forEach(function(id){cadenas[id]=[id];var s=wdIdsDe(ents[id],'P131')[0];if(s)frontera[id]=s;});
var todos=Object.assign({},ents);
for(var nivel=0;nivel<6;nivel++){
var pend=Object.keys(frontera).map(function(k){return frontera[k];}).filter(function(x,i,a){return a.indexOf(x)===i&&!todos[x];});
if(pend.length){var nuevos=await wdEntidades(pend,'labels|claims');Object.assign(todos,nuevos);}
var sig={};
Object.keys(frontera).forEach(function(k){
var e=frontera[k];
if(cadenas[k].indexOf(e)>=0)return;
cadenas[k].push(e);
var s=todos[e]?wdIdsDe(todos[e],'P131')[0]:null;
if(s)sig[k]=s;
});
frontera=sig;
if(!Object.keys(frontera).length)break;
}
var paises={};ids.forEach(function(id){var c=cadenas[id];var ult=todos[c[c.length-1]];wdIdsDe(ult,'P17').forEach(function(x){if(!todos[x])paises[x]=1;});wdIdsDe(ents[id],'P17').forEach(function(x){if(!todos[x])paises[x]=1;});});
if(Object.keys(paises).length)Object.assign(todos,await wdEntidades(Object.keys(paises),'labels'));
cont.innerHTML=ids.map(function(id){
var e=ents[id];
var cadena=cadenas[id].map(function(x){return wdEtiqueta(todos[x])||x;});
var pais=wdIdsDe(e,'P17')[0];
var ultima=todos[cadenas[id][cadenas[id].length-1]];
var paisId=pais||wdIdsDe(ultima,'P17')[0];
if(paisId&&todos[paisId]){var pl=wdEtiqueta(todos[paisId]);if(pl&&cadena.indexOf(pl)<0)cadena.push(pl);}
var coord=wdValores(e,'P625')[0];
var coordTxt=coord?(coord.latitude.toFixed(4)+', '+coord.longitude.toFixed(4)):'';
var normal=cadena.join(', ');
WD_CACHE_RES['L'+id]=normal;
var h='<div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px">';
h+='<div style="font-weight:700">'+esc(wdEtiqueta(e))+' <span style="font-weight:400;font-size:12px;color:var(--muted)">'+esc(wdDescripcion(e))+'</span></div>';
h+='<div style="font-size:12px;margin-top:4px">Jerarquía: '+esc(cadena.join(' › '))+'</div>';
if(coordTxt)h+='<div style="font-size:12px">Coordenadas: '+esc(coordTxt)+'</div>';
h+='<div style="font-size:11px;margin-top:6px"><a href="https://www.wikidata.org/wiki/'+id+'" target="_blank" rel="noopener">Wikidata '+id+'</a></div>';
h+='<div style="margin-top:8px"><button type="button" class="ef-btn ghost" onclick="wdCopiar(\'L'+id+'\')"><i class="fa-solid fa-copy"></i> Copiar nombre normalizado</button></div></div>';
return h;
}).join('');
}catch(err){
cont.innerHTML='<p style="font-size:12px;color:var(--danger,#b00020)">No se pudo consultar Wikidata ('+esc(err.message||err)+').</p>';
}
}
/* ===== INVESTIGACIÓN: LUGARES, FAMILIAS, PAREJAS Y ACONTECIMIENTOS (Wikidata y enlaces) =====
   Misma regla: solo muestra y copia, nunca modifica el árbol. Funciona sin persona activa. */
function wdTab(n){
['p','l','f','c','a'].forEach(function(k){
var s=document.getElementById('wdP_'+k),b=document.getElementById('wdT_'+k);
if(s)s.style.display=(k===n)?'block':'none';
if(b)b.className='ef-btn'+(k===n?'':' ghost');
});
}
function wdVal(id){var e=document.getElementById(id);return e?(e.value||'').trim():'';}
function wdAbrir(url){window.open(url,'_blank','noopener');}
function wdPrefill(){
var p=(cid&&PI[cid])?PI[cid]:null;
var fam=document.getElementById('wdFamQ');
if(fam&&p){var et=String(p.ETIQUETAS||'').split(/[;,|]/).map(function(x){return x.trim();}).filter(function(x){return /^casa de /i.test(x);})[0];fam.value=et||p.APELLIDO1||'';}
var sel=document.getElementById('wdParejaSel');
if(sel){
var h='';
if(p)['M1','M2','M3','M4','M5','M6'].forEach(function(c,i){var q=p[c]&&PI[p[c]];if(q)h+='<option value="'+(i+1)+'">'+esc(fn(q).trim())+(p['MF'+(i+1)]?' ('+esc(p['MF'+(i+1)])+')':'')+'</option>';});
sel.innerHTML=h||'<option value="">La persona activa no tiene cónyuges</option>';
}
var ev=document.getElementById('wdEvLugar');
if(ev&&p){ev.value=String(p.LUGARNAC||'').split(',')[0].trim();var y=getYear(p);var d=document.getElementById('wdEvDesde'),h2=document.getElementById('wdEvHasta');if(y!==null){if(d)d.value=y;if(h2)h2.value=(p.DEFA?parseInt(p.DEFA,10):y+70)||y+70;}}
}
function wdLugarDesde(t){
var p=(cid&&PI[cid])?PI[cid]:null;if(!p){toast('Selecciona primero una persona',true);return;}
document.getElementById('wdLugarQ').value=String(t==='def'?p.LUGARDEF:p.LUGARNAC||'').split(',')[0].trim();
}
function wdLugarExterno(t){
var q=wdVal('wdLugarQ');if(!q){toast('Escribe un lugar',true);return;}
var e=encodeURIComponent(q);
wdAbrir(t==='pares'?'https://pares.mcu.es/ParesBusquedas20/catalogo/search?nm=&lugar='+e:t==='osm'?'https://www.openstreetmap.org/search?query='+e:'https://es.wikipedia.org/w/index.php?search='+e);
}
async function wdFamBuscar(){
var cont=document.getElementById('wdFamRes'),q=wdVal('wdFamQ');
if(!q){toast('Escribe un apellido o una casa',true);return;}
wdFamLocal(q);
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Buscando en Wikidata…</p>';
try{
var ids=await wdBuscarIds(q,10);
var ents=await wdEntidades(ids,'labels|descriptions|claims');
var lista=ids.filter(function(id){return ents[id]&&wdIdsDe(ents[id],'P31').indexOf('Q5')<0;});
if(!lista.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Sin casas o familias en Wikidata para «'+esc(q)+'». Prueba la forma inglesa («House of …») o el apellido solo.</p>';return;}
cont.innerHTML=lista.map(function(id){
var e=ents[id];WD_CACHE_RES['S'+id]=wdSparqlCasa(id);
return '<div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px"><div style="font-weight:700">'+esc(wdEtiqueta(e))+'</div><div style="font-size:12px;color:var(--muted)">'+esc(wdDescripcion(e))+'</div><div style="font-size:11px;margin-top:6px"><a href="https://www.wikidata.org/wiki/'+id+'" target="_blank" rel="noopener">Wikidata '+id+'</a></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" class="ef-btn ghost" onclick="wdAbrir(\'https://query.wikidata.org/#\'+encodeURIComponent(WD_CACHE_RES[\'S'+id+'\']))"><i class="fa-solid fa-up-right-from-square"></i> Miembros en query.wikidata.org</button><button type="button" class="ef-btn ghost" onclick="wdCopiar(\'S'+id+'\')"><i class="fa-solid fa-copy"></i> Copiar consulta SPARQL</button></div></div>';
}).join('');
}catch(err){cont.innerHTML='<p style="font-size:12px;color:var(--danger,#b00020)">No se pudo consultar Wikidata ('+esc(err.message||err)+').</p>';}
}
function wdSparqlCasa(q){
return 'SELECT ?p (SAMPLE(?pLabel) AS ?nombre) (MIN(?b) AS ?nac) (MIN(?d) AS ?def) (SAMPLE(?g) AS ?genealogics) (SAMPLE(?fLabel) AS ?padre) (SAMPLE(?mLabel) AS ?madre) WHERE {\n  ?p wdt:P53 wd:'+q+' .\n  OPTIONAL { ?p wdt:P569 ?b }\n  OPTIONAL { ?p wdt:P570 ?d }\n  OPTIONAL { ?p wdt:P1819 ?g }\n  OPTIONAL { ?p wdt:P22 ?f }\n  OPTIONAL { ?p wdt:P25 ?m }\n  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en,fr,pt". }\n} GROUP BY ?p LIMIT 500';
}
function wdFamLocal(q){
var cont=document.getElementById('wdFamLocal');if(!cont)return;
var n=wdNormalizar(q),uno=n.indexOf(' ')<0,ids=[];
D.forEach(function(x){if(!x||!puedeVerPersona(x.ID))return;
if(wdNormalizar(x.ETIQUETAS).indexOf(n)>=0||(uno&&(wdNormalizar(x.APELLIDO1)===n||wdNormalizar(x.APELLIDO2)===n)))ids.push(x.ID);});
var sinP=ids.filter(function(i){return !PI[i].PADRE||!PI[i].MADRE;});
var h='<div style="font-size:12px;margin-top:10px"><b>En tu árbol:</b> '+ids.length+' personas con «'+esc(q)+'» (etiqueta o apellido); '+sinP.length+' sin padre o sin madre.</div>';
if(sinP.length)h+='<div style="font-size:12px;margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">'+sinP.slice(0,15).map(function(i){return '<a style="cursor:pointer;color:var(--accent)" onclick="seleccionarParienteInv(\''+safeId(i)+'\')">'+esc(fn(PI[i]).trim())+'</a>';}).join(' · ')+(sinP.length>15?' …':'')+'</div>';
cont.innerHTML=h;
}
function wdFamPrompt(){
var q=wdVal('wdFamQ');if(!q){toast('Escribe un apellido o una casa',true);return;}
var t='Actúa como genealogista e historiador. Investiga el linaje o familia «'+q+'»'+((cid&&PI[cid]&&PI[cid].LUGARNAC)?' con presencia en '+PI[cid].LUGARNAC:'')+'. Indica orígenes, ramas principales, lugares, fechas y fuentes verificables (archivos, genealogías publicadas). NUNCA inventes datos: separa lo documentado de lo tradicional y cita fuente para cada afirmación.';
wdCopiar('',t);
}
function wdParejaEnlaces(t){
var p=(cid&&PI[cid])?PI[cid]:null,i=wdVal('wdParejaSel');
if(!p||!i||!p['M'+i]||!PI[p['M'+i]]){toast('Selecciona una persona con cónyuge',true);return;}
var c=PI[p['M'+i]],lug=p['ML'+i]||'',fec=p['MF'+i]||'';
if(t==='fs')wdAbrir('https://www.familysearch.org/search/record/results?givenname='+encodeURIComponent(p.NOMBRE||'')+'&surname='+encodeURIComponent(((p.APELLIDO1||'')+' '+(p.APELLIDO2||'')).trim())+'&spouse_givenname='+encodeURIComponent(c.NOMBRE||'')+'&spouse_surname='+encodeURIComponent(((c.APELLIDO1||'')+' '+(c.APELLIDO2||'')).trim())+'&marriage_place='+encodeURIComponent(lug));
else if(t==='google')wdAbrir('https://www.google.com/search?q='+encodeURIComponent('"'+fn(p).trim()+'" "'+fn(c).trim()+'" matrimonio '+lug+' '+fec));
else wdCopiar('','Actúa como genealogista. Busca registros del matrimonio de '+fn(p).trim()+' con '+fn(c).trim()+(fec?' (hacia '+fec+')':'')+(lug?' en '+lug:'')+'. Devuelve solo datos documentados con fuente; si no hay nada seguro, dilo. NUNCA inventes.');
}
async function wdEvBuscar(){
var cont=document.getElementById('wdEvRes'),lugar=wdVal('wdEvLugar'),a=parseInt(wdVal('wdEvDesde'),10),b=parseInt(wdVal('wdEvHasta'),10);
if(!lugar||isNaN(a)||isNaN(b)||b<a){toast('Indica un lugar y un rango de años válido',true);return;}
cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Buscando acontecimientos…</p>';
try{
var ids=await wdBuscarIds(lugar,3),ents=await wdEntidades(ids,'labels|claims'),pais='';
for(var k=0;k<ids.length&&!pais;k++){var c=wdIdsDe(ents[ids[k]],'P17')[0];if(c)pais=c;}
if(!pais){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">No he podido determinar el país de «'+esc(lugar)+'» en Wikidata. Prueba con el municipio.</p>';return;}
var sq='SELECT ?e ?eLabel ?f WHERE { VALUES ?t { wd:Q178561 wd:Q198 wd:Q131569 wd:Q44512 wd:Q124734 wd:Q168247 } ?e wdt:P31 ?t ; wdt:P17 wd:'+pais+' . ?e wdt:P585|wdt:P580 ?f . FILTER(YEAR(?f)>='+a+' && YEAR(?f)<='+b+') SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } } ORDER BY ?f LIMIT 60';
var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort();},25000);
var r=await fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(sq),{signal:ctl.signal,headers:{Accept:'application/sparql-results+json'}});
clearTimeout(tm);
if(!r.ok)throw new Error('HTTP '+r.status);
var rows=(await r.json()).results.bindings;
if(!rows.length){cont.innerHTML='<p style="font-size:12px;color:var(--muted)">Sin acontecimientos (guerras, batallas, tratados, epidemias, hambrunas, rebeliones) de ese país entre '+a+' y '+b+' en Wikidata.</p>';return;}
cont.innerHTML='<p style="font-size:11px;color:var(--muted);margin-top:10px">Contexto a nivel de país, no de la aldea concreta.</p>'+rows.map(function(x){var f=wdFecha({time:x.f.value.replace(/^(-?\d)/,'+$1'),precision:11});return '<div style="font-size:12px;padding:5px 0;border-bottom:1px solid var(--border)"><b>'+esc(f.txt)+'</b> · <a href="'+esc(x.e.value)+'" target="_blank" rel="noopener">'+esc(x.eLabel.value)+'</a></div>';}).join('');
}catch(err){cont.innerHTML='<p style="font-size:12px;color:var(--danger,#b00020)">No se pudo consultar Wikidata ('+esc(err.message||err)+').</p>';}
}
function investigarConIA(destino){
if(!cid||!PI[cid]){toast('Selecciona primero una persona en Buscar o en el Árbol',true);return;}
var p=PI[cid];
var prompt=construirPromptInvestigacion(p);
var ventana=window.open(destino,'_blank');
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(prompt).then(function(){
toast('Prompt copiado al portapapeles. Pégalo (Ctrl+V) en la pestaña que se ha abierto.');
}).catch(function(){
toast('No se pudo copiar automáticamente. Copia el texto manualmente.',true);
window.prompt('Copia este texto y pégalo en la IA:',prompt);
});
}else{
window.prompt('Copia este texto y pégalo en la IA:',prompt);
}
if(!ventana)toast('El navegador pudo haber bloqueado la pestaña nueva; ábrela manualmente y pega el prompt (Ctrl+V)',true);
}
function buscarEnArchivos(tipo){
if(!cid||!PI[cid]){toast('Selecciona primero una persona en Buscar o en el Árbol',true);return;}
var p=PI[cid];
var nombreCompleto=fn(p).trim();
var nombreEncode=encodeURIComponent(nombreCompleto);
var lugarEncode=encodeURIComponent(p.LUGARNAC||'');
var url='';
if(tipo==='pares'){
url='https://pares.mcu.es/ParesBusquedas20/catalogo/search?nm='+nombreEncode+'&lugar='+lugarEncode;
}else if(tipo==='familysearch'){
var nombreEncodeFS=encodeURIComponent(p.NOMBRE||'');
var apellidoEncodeFS=encodeURIComponent(((p.APELLIDO1||'')+' '+(p.APELLIDO2||'')).trim());
url='https://www.familysearch.org/search/record/results?givenname='+nombreEncodeFS+'&surname='+apellidoEncodeFS+'&birth_place='+lugarEncode;
}else if(tipo==='google_pdfs'){
var query=encodeURIComponent('"'+nombreCompleto+'" "'+(p.LUGARNAC||'')+'" filetype:pdf');
url='https://www.google.com/search?q='+query;
}
if(url)window.open(url,'_blank');
}

/* ===== Funciones auxiliares que Investigación usaba y que solo estaban en index.html (copiadas tal cual) ===== */
function personaDistinta(a,b){
if(!a||!b)return true;
var claves={},k;
for(k in a)claves[k]=1;
for(k in b)claves[k]=1;
for(k in claves){
var va=a[k],vb=b[k];
if(va===vb)continue;
if(Array.isArray(va)||Array.isArray(vb)){
if(!Array.isArray(va)||!Array.isArray(vb)||va.length!==vb.length)return true;
for(var i=0;i<va.length;i++){if(va[i]!==vb[i])return true;}
continue;
}
if(va instanceof Date||vb instanceof Date){
var ta=va instanceof Date?va.getTime():va,tb=vb instanceof Date?vb.getTime():vb;
if(ta!==tb)return true;
continue;
}
if((va&&typeof va==='object')||(vb&&typeof vb==='object')){
if(JSON.stringify(va)!==JSON.stringify(vb))return true;
continue;
}
return true;
}
return false;
}
function sDesdeSnapshot(antesMapa,opciones){
var ids=[];
D.forEach(function(p){
var a=antesMapa[p.ID];
if(!a||personaDistinta(a,p))ids.push(p.ID);
});
Object.keys(antesMapa||{}).forEach(function(id){if(!PI[id]&&ids.indexOf(id)<0)ids.push(id);});
return sPersonas(ids,opciones);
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
function cederPintado(){return cederPantalla();}
var operacionFichaEnCurso=false;
var operacionFichaProgresoMostrado=false;
function iniciarOperacionFicha(btn,textoCarga){
if(operacionFichaEnCurso){toast('Espera, ya se está guardando…',true);return false;}
operacionFichaEnCurso=true;
botonCargando(btn,true,textoCarga);
if(textoCarga){mostrarProgresoAccion(textoCarga);operacionFichaProgresoMostrado=true;}
return true;
}
function finOperacionFicha(btn){
operacionFichaEnCurso=false;
botonCargando(btn,false);
if(operacionFichaProgresoMostrado){operacionFichaProgresoMostrado=false;ocultarProgresoAccion();}
}
function resizeImageToDataURL(file,maxDim,quality){
if(window.createImageBitmap){
return createImageBitmap(file).then(function(bitmap){
var dataUrl=dibujarBitmapRedimensionado(bitmap,maxDim,quality);
if(bitmap.close)bitmap.close();
return dataUrl;
}).catch(function(errBitmap){
return resizeImageToDataURLClasico(file,maxDim,quality).catch(function(errClasico){
throw new Error('createImageBitmap: '+(errBitmap&&errBitmap.message||errBitmap)+' · <img>: '+(errClasico&&errClasico.message||errClasico));
});
});
}
return resizeImageToDataURLClasico(file,maxDim,quality);
}
function dibujarBitmapRedimensionado(bitmap,maxDim,quality){
var w=bitmap.width,h=bitmap.height;
if(w>maxDim||h>maxDim){
if(w>=h){h=Math.round(h*maxDim/w);w=maxDim;}
else{w=Math.round(w*maxDim/h);h=maxDim;}
}
var canvas=document.createElement('canvas');
canvas.width=w;canvas.height=h;
canvas.getContext('2d').drawImage(bitmap,0,0,w,h);
var dataUrl=canvas.toDataURL('image/jpeg',quality);
canvas.width=0;canvas.height=0;
return dataUrl;
}
function resizeImageToDataURLClasico(file,maxDim,quality){
return new Promise(function(resolve,reject){
var reader=new FileReader();
reader.onerror=function(){reject(new Error('No se pudo leer el archivo'));};
reader.onload=function(){
var img=new Image();
img.onerror=function(){reject(new Error('El archivo no es una imagen válida'));};
img.onload=function(){
var w=img.width,h=img.height;
if(w>maxDim||h>maxDim){
if(w>=h){h=Math.round(h*maxDim/w);w=maxDim;}
else{w=Math.round(w*maxDim/h);h=maxDim;}
}
var canvas=document.createElement('canvas');
canvas.width=w;canvas.height=h;
canvas.getContext('2d').drawImage(img,0,0,w,h);
var dataUrl=canvas.toDataURL('image/jpeg',quality);
canvas.width=0;canvas.height=0;
img.src='';
resolve(dataUrl);
};
img.src=reader.result;
};
reader.readAsDataURL(file);
});
}
function capitalizar(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
var TERMINOS_DIRECTOS=[null,
{asc:['padre','madre'],desc:['hijo','hija']},
{asc:['abuelo','abuela'],desc:['nieto','nieta']},
{asc:['bisabuelo','bisabuela'],desc:['bisnieto','bisnieta']},
{asc:['tatarabuelo','tatarabuela'],desc:['tataranieto','tataranieta']}
];
function terminoLineaDirecta(n,esAscendiente,sexoL){
if(n>=1&&n<TERMINOS_DIRECTOS.length){
var par=esAscendiente?TERMINOS_DIRECTOS[n].asc:TERMINOS_DIRECTOS[n].desc;
return formaSexo(par[0],par[1],sexoL);
}
return(esAscendiente?'ascendiente':'descendiente')+' directo/a ('+n+'ª generación)';
}
function terminoAvuncular(mayor,esTio,sexoL){
var base=esTio?formaSexo('tío','tía',sexoL):formaSexo('sobrino','sobrina',sexoL);
if(mayor===2)return base;
return base+' '+terminoLineaDirecta(mayor-1,esTio,sexoL);
}
function terminoPrimo(grado,ambosF){
if(grado===1)return ambosF?'primas hermanas':'primos hermanos';
var ORD=['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo'];
var ORD_F=['','primera','segunda','tercera','cuarta','quinta','sexta','séptima','octava','novena','décima'];
var base=grado<ORD.length?(ambosF?ORD_F[grado]:ORD[grado]):(grado+'º');
var plural=grado<ORD.length?base+'s':base;
return(ambosF?'primas ':'primos ')+plural;
}
function mapaAncestros(id,maxProf){
maxProf=maxProf||30;
var dist={};dist[id]=0;
var queue=[[id,0]],queueI=0;
while(queueI<queue.length){
var item=queue[queueI++],pid=item[0],d=item[1];
if(d>=maxProf)continue;
var pers=PI[pid];
if(!pers)continue;
[pers.PADRE,pers.MADRE].forEach(function(anc){
if(anc&&PI[anc]&&(dist[anc]===undefined||dist[anc]>d+1)){
dist[anc]=d+1;
queue.push([anc,d+1]);
}
});
}
return dist;
}
