/* idsreservados.js · Control → «IDs reservados» (solo Archivero)
   Ver el archivo Datos/ids-reservados.json y reservar tramos de ID a un Cronista o al propio Archivero.
   Script clásico (sin import/export). Necesita nucleo.js 2026.12.13.3 o posterior (leerIdsReservadosDrive,
   guardarIdsReservadosDrive, idsNormalizarTramos) y el árbol cargado en D (cargarArbolControl). */
var IDSRES_VERSION='2026.12.13.3';
var idsEstado={fileId:null,etag:null,reservados:[],tramos:[],usuarios:[]};
var idsOcupado=false;

function idsEl(id){return document.getElementById(id);}
function idsFmt(n){return Number(n).toLocaleString('es-ES');}

/* [3,4,5,9] → [{desde:3,hasta:5},{desde:9,hasta:9}] */
function idsRangos(lista){
  var a=lista.slice().sort(function(x,y){return x-y;}),out=[];
  for(var i=0;i<a.length;i++){
    var u=out[out.length-1];
    if(u&&a[i]<=u.hasta+1){if(a[i]>u.hasta)u.hasta=a[i];}
    else out.push({desde:a[i],hasta:a[i]});
  }
  return out;
}
function idsNombreUsuario(email){
  var u=null;
  for(var i=0;i<idsEstado.usuarios.length;i++){if(idsEstado.usuarios[i].email===email){u=idsEstado.usuarios[i];break;}}
  var perfil=u&&typeof NOMBRES_PERFIL!=='undefined'?NOMBRES_PERFIL[u.tipo]:'';
  return esc(email)+(perfil?' <span style="color:var(--muted)">('+esc(perfil)+')</span>':'');
}
function idsPersonasEnRango(desde,hasta){
  var n=0;
  if(typeof D==='undefined'||!D)return 0;
  for(var i=0;i<D.length;i++){var v=parseInt(D[i].ID,10);if(v>=desde&&v<=hasta)n++;}
  return n;
}
function idsMaxId(){
  var m=0;
  if(typeof D!=='undefined'&&D)for(var i=0;i<D.length;i++){var v=parseInt(D[i].ID,10);if(!isNaN(v)&&v>m)m=v;}
  return m;
}

/* Primer hueco de n IDs consecutivos, desde «minimo», sin fichas, sin IDs sueltos reservados y sin tramos. */
function idsBuscarHueco(n,minimo){
  var iv=[],i;
  if(typeof D!=='undefined'&&D)for(i=0;i<D.length;i++){var v=parseInt(D[i].ID,10);if(!isNaN(v)&&v>=minimo)iv.push([v,v]);}
  idsEstado.reservados.forEach(function(r){if(r>=minimo)iv.push([r,r]);});
  idsEstado.tramos.forEach(function(t){if(t.hasta>=minimo)iv.push([t.desde,t.hasta]);});
  iv.sort(function(a,b){return a[0]-b[0];});
  var cur=minimo;
  for(i=0;i<iv.length;i++){
    if(iv[i][0]-cur>=n)return cur;
    if(iv[i][1]+1>cur)cur=iv[i][1]+1;
  }
  return cur;
}

async function idsCargar(){
  var est=idsEl('idsEstado'),c=idsEl('idsCont');
  if(typeof tokenDriveValido!=='function'||!tokenDriveValido()){
    c.hidden=true;est.hidden=false;
    est.innerHTML='Para ver los IDs reservados hay que conectar con Google Drive. Pulsa la pastilla de Drive de arriba y vuelve a abrir este apartado.';
    return;
  }
  c.hidden=true;est.hidden=false;est.textContent='Leyendo ids-reservados.json de Drive…';
  try{
    var r=await leerIdsReservadosDrive();
    idsEstado.fileId=r.fileId;idsEstado.etag=r.etag;idsEstado.reservados=r.reservados;idsEstado.tramos=r.tramos||[];
    try{idsEstado.usuarios=await cargarUsuarios();}catch(eU){idsEstado.usuarios=[];}
    est.hidden=true;c.hidden=false;idsPintar();
  }catch(e){
    est.textContent='No se ha podido leer el archivo de IDs reservados: '+(e&&e.message?e.message:e);
    var b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Reintentar';b.onclick=idsCargar;
    est.appendChild(document.createElement('br'));est.appendChild(b);
  }
}

function idsPintar(){
  var c=idsEl('idsCont'),h='',i;
  var rg=idsRangos(idsEstado.reservados);
  var maxR=idsEstado.reservados.length?Math.max.apply(null,idsEstado.reservados):0;
  var minR=idsEstado.reservados.length?Math.min.apply(null,idsEstado.reservados):0;

  h+='<div class="ids-card"><h2>Archivo de IDs reservados</h2>';
  h+='<p>'+(idsEstado.fileId?'Archivo <b>Datos/ids-reservados.json</b> en Drive.':'Todavía no existe el archivo: se creará al reservar el primer ID o el primer tramo.')+' Los <b>IDs sueltos</b> los reserva el programa solo, uno a uno, cuando alguien crea una ficha o se da conformidad a un cambio. Los <b>tramos</b> los reservas tú aquí.</p>';
  h+='<div class="ids-datos"><div><b>'+idsFmt(idsEstado.reservados.length)+'</b><span>IDs sueltos reservados</span></div>';
  h+='<div><b>'+(idsEstado.reservados.length?idsFmt(minR)+' – '+idsFmt(maxR):'—')+'</b><span>del más bajo al más alto</span></div>';
  h+='<div><b>'+idsFmt(idsEstado.tramos.length)+'</b><span>tramos reservados</span></div>';
  h+='<div><b>'+idsFmt(idsMaxId())+'</b><span>ID más alto en el árbol</span></div></div>';
  if(rg.length){
    h+='<details><summary>Ver los IDs sueltos reservados ('+idsFmt(rg.length)+(rg.length===1?' grupo':' grupos')+')</summary><div class="ids-lista">';
    var tope=Math.min(rg.length,400);
    for(i=0;i<tope;i++){h+='<span>'+(rg[i].desde===rg[i].hasta?idsFmt(rg[i].desde):idsFmt(rg[i].desde)+'–'+idsFmt(rg[i].hasta))+'</span>';}
    if(rg.length>tope)h+='<span>… y '+idsFmt(rg.length-tope)+' grupos más</span>';
    h+='</div></details>';
  }
  h+='<button type="button" class="btn sec" onclick="idsCargar()">Volver a leer de Drive</button></div>';

  h+='<div class="ids-card"><h2>Tramos reservados</h2>';
  if(!idsEstado.tramos.length){h+='<p>No hay ningún tramo reservado.</p>';}
  else{
    h+='<div class="ids-tabla"><table><thead><tr><th>Desde</th><th>Hasta</th><th>IDs</th><th>Reservado a</th><th>Nota</th><th>Fichas ya creadas</th><th></th></tr></thead><tbody>';
    idsEstado.tramos.forEach(function(t,k){
      var tam=t.hasta-t.desde+1,usadas=idsPersonasEnRango(t.desde,t.hasta);
      h+='<tr><td>'+idsFmt(t.desde)+'</td><td>'+idsFmt(t.hasta)+'</td><td>'+idsFmt(tam)+'</td><td>'+idsNombreUsuario(t.email)+'</td><td>'+esc(t.nota||'')+'</td><td>'+idsFmt(usadas)+' de '+idsFmt(tam)+'</td>';
      h+='<td><button type="button" class="btn sec" onclick="idsQuitarTramo('+k+')">Quitar</button></td></tr>';
    });
    h+='</tbody></table></div>';
  }
  h+='</div>';

  h+='<div class="ids-card"><h2>Reservar un tramo nuevo</h2>';
  h+='<p>Un tramo es un rango de IDs (ambos extremos incluidos) que queda para una sola cuenta. Al quitarlo no se borra ninguna ficha: solo se libera el rango.</p>';
  h+='<div class="ids-form">';
  h+='<label>Reservar a<select id="idsPara">';
  var emails=[],vistos={};
  var adm=(typeof ADMIN_EMAIL!=='undefined'?String(ADMIN_EMAIL).toLowerCase():'');
  if(adm){emails.push({email:adm,txt:'Yo (Archivero) · '+adm});vistos[adm]=1;}
  idsEstado.usuarios.forEach(function(u){
    if(vistos[u.email]||u.tipo==='lector')return;vistos[u.email]=1;
    emails.push({email:u.email,txt:(typeof NOMBRES_PERFIL!=='undefined'?NOMBRES_PERFIL[u.tipo]:u.tipo)+' · '+u.email});
  });
  emails.forEach(function(e){h+='<option value="'+escAttr(e.email)+'">'+esc(e.txt)+'</option>';});
  h+='</select></label>';
  h+='<label>Desde el ID<input type="number" id="idsDesde" min="1" step="1" inputmode="numeric"></label>';
  h+='<label>Cuántos IDs<input type="number" id="idsCuantos" min="1" step="1" value="500" inputmode="numeric"></label>';
  h+='<label>Nota (opcional)<input type="text" id="idsNota" maxlength="200" placeholder="Para qué es este tramo"></label>';
  h+='</div>';
  h+='<div class="ids-form"><label>Buscar hueco libre a partir del ID<input type="number" id="idsMinimo" min="1" step="1" value="20000" inputmode="numeric"></label>';
  h+='<button type="button" class="btn sec" onclick="idsProponerHueco()">Proponer un hueco libre</button></div>';
  h+='<p id="idsAviso" role="status"></p>';
  h+='<button type="button" class="btn" id="idsAnadir" onclick="idsAnadirTramo()">Reservar tramo</button></div>';
  c.innerHTML=h;
}

function idsProponerHueco(){
  var n=parseInt(idsEl('idsCuantos').value,10),m=parseInt(idsEl('idsMinimo').value,10);
  if(isNaN(n)||n<1||isNaN(m)||m<1){idsEl('idsAviso').textContent='Escribe cuántos IDs necesitas y desde qué ID buscar.';return;}
  var ini=idsBuscarHueco(n,m);
  idsEl('idsDesde').value=ini;
  idsEl('idsAviso').textContent='Hueco libre propuesto: '+idsFmt(ini)+' a '+idsFmt(ini+n-1)+' (sin fichas, sin IDs sueltos reservados y sin otros tramos).';
}

/* Escribe en Drive con If-Match: si otra persona cambió el archivo entre medias, no se pisa nada. */
async function idsGuardar(tramosNuevos,mensajeOk){
  if(idsOcupado)return;
  idsOcupado=true;
  var av=idsEl('idsAviso');
  try{
    var r=await guardarIdsReservadosDrive(idsEstado.fileId,idsEstado.etag,idsEstado.reservados,tramosNuevos);
    if(r.status===412){
      await idsCargar();
      toast('El archivo de IDs reservados lo había cambiado otra persona. Se ha vuelto a leer: repite la operación.',true);
      return;
    }
    if(!r.ok){throw new Error('Drive respondió '+r.status);}
    await idsCargar();
    toast(mensajeOk);
  }catch(e){
    if(av)av.textContent='No se ha podido guardar: '+(e&&e.message?e.message:e);
    toast('No se ha podido guardar el archivo de IDs reservados',true);
  }finally{idsOcupado=false;}
}

function idsAnadirTramo(){
  var av=idsEl('idsAviso');
  var email=idsEl('idsPara').value,desde=parseInt(idsEl('idsDesde').value,10),n=parseInt(idsEl('idsCuantos').value,10);
  var nota=idsEl('idsNota').value.trim();
  if(!email){av.textContent='Elige a quién se reserva.';return;}
  if(isNaN(desde)||desde<1){av.textContent='Escribe el ID desde el que empieza el tramo.';return;}
  if(isNaN(n)||n<1){av.textContent='Escribe cuántos IDs tiene el tramo.';return;}
  var hasta=desde+n-1;
  for(var i=0;i<idsEstado.tramos.length;i++){
    var t=idsEstado.tramos[i];
    if(desde<=t.hasta&&hasta>=t.desde){av.textContent='Ese rango se cruza con el tramo '+idsFmt(t.desde)+'–'+idsFmt(t.hasta)+' (reservado a '+t.email+').';return;}
  }
  var sueltos=idsEstado.reservados.filter(function(r){return r>=desde&&r<=hasta;}).length;
  var fichas=idsPersonasEnRango(desde,hasta);
  var aviso='';
  if(fichas)aviso+=fichas+' ID'+(fichas===1?' ya tiene':'s ya tienen')+' ficha en el árbol. ';
  if(sueltos)aviso+=sueltos+' ID'+(sueltos===1?' está':'s están')+' reservados como sueltos. ';
  var texto='¿Reservar del '+idsFmt(desde)+' al '+idsFmt(hasta)+' ('+idsFmt(n)+' IDs) a '+email+'?'+(aviso?'\n\n'+aviso+'Siguen existiendo; solo el resto del tramo queda libre para esa cuenta.':'');
  var seguir=(typeof confirmarApp==='function')?confirmarApp(texto):Promise.resolve(window.confirm(texto));
  Promise.resolve(seguir).then(function(ok){
    if(!ok)return;
    var nuevos=idsEstado.tramos.concat([{desde:desde,hasta:hasta,email:email,nota:nota,creado:new Date().toISOString()}]);
    idsGuardar(nuevos,'Tramo reservado');
  });
}

function idsQuitarTramo(k){
  var t=idsEstado.tramos[k];if(!t)return;
  var texto='¿Quitar el tramo '+idsFmt(t.desde)+'–'+idsFmt(t.hasta)+' reservado a '+t.email+'? No se borra ninguna ficha: el rango queda libre.';
  var seguir=(typeof confirmarApp==='function')?confirmarApp(texto):Promise.resolve(window.confirm(texto));
  Promise.resolve(seguir).then(function(ok){
    if(!ok)return;
    var nuevos=idsEstado.tramos.filter(function(_,i){return i!==k;});
    idsGuardar(nuevos,'Tramo quitado');
  });
}
