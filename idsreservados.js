/* idsreservados.js · Control → «IDs reservados» (solo Archivero)
   Ver el archivo Datos/ids-reservados.json y reservar tramos de ID a un Cronista o al propio Archivero.
   Script clásico (sin import/export). Necesita nucleo.js 2026.12.13.3 o posterior (leerIdsReservadosDrive,
   guardarIdsReservadosDrive, idsNormalizarTramos) y el árbol cargado en D (cargarArbolControl). */
var IDSRES_VERSION='2026.12.13.6';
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

function idsOcupados(){
  var o={};
  if(typeof D!=='undefined'&&D)D.forEach(function(p){o[parseInt(p.ID,10)]=1;});
  idsEstado.reservados.forEach(function(r){o[r]=1;});
  return o;
}
function idsUso(t){
  var o=idsOcupados(),libres=0;
  for(var k=t.desde;k<=t.hasta;k++)if(!o[k])libres++;
  return{libres:libres,usados:Math.max(0,t.cupo-libres)};
}
/* Último ID de un tramo con n huecos libres desde «desde»; si antes topa con otro tramo, devuelve {choque}. */
function idsFin(desde,n,o){
  for(var k=desde,c=0;;k++){
    var t=idsTramoQueContiene(k,idsEstado.tramos);
    if(t)return{choque:t};
    if(!o[k]&&++c===n)return{hasta:k};
  }
}
function idsInfo(){
  var email=idsEl('idsPara').value,d=parseInt(idsEl('idsDesde').value,10),n=parseInt(idsEl('idsCuantos').value,10);
  var h=idsTramosDeEmail(email,idsEstado.tramos).map(function(t){var u=idsUso(t);return 'Ya tiene '+idsFmt(t.desde)+'–'+idsFmt(t.hasta)+': '+idsFmt(u.usados)+' ocupados, quedan '+idsFmt(u.libres)+'.';});
  if(d>0&&n>0&&n<=100000){var f=idsFin(d,n,idsOcupados());h.push(f.choque?'No caben '+idsFmt(n)+' huecos: se topa con el tramo '+idsFmt(f.choque.desde)+'–'+idsFmt(f.choque.hasta)+'.':'El tramo nuevo terminará en el '+idsFmt(f.hasta)+' ('+idsFmt(n)+' huecos libres).');}
  idsEl('idsInfo').textContent=h.join(' ');
}
/* El árbol (D) debe estar cargado de verdad: con D vacío o casi vacío todos los IDs parecerían «sin ficha». */
function idsArbolListo(){return typeof D!=='undefined'&&!!D&&D.length>=1000;}

/* Quita de la lista de IDs sueltos los que YA tiene una persona del árbol: son reservas redundantes, porque el ID
   está ocupado por la ficha. No toca los sueltos sin ficha, ni las altas pendientes, ni los tramos. */
async function idsQuitarConFicha(){
  var av=idsEl('idsAvisoSueltos');
  try{
    if(!idsArbolListo()){av.textContent='El árbol no está cargado (o casi vacío): no se toca nada. Carga el árbol y vuelve a intentarlo.';return;}
    av.textContent='Leyendo Drive…';
    var r=await leerIdsReservadosDrive();
    idsEstado.fileId=r.fileId;idsEstado.etag=r.etag;idsEstado.reservados=r.reservados;idsEstado.tramos=r.tramos||[];
    var ficha={};
    D.forEach(function(p){ficha[parseInt(p.ID,10)]=1;});
    var quedan=idsEstado.reservados.filter(function(x){return !ficha[x];}),n=idsEstado.reservados.length-quedan.length;
    if(!n){av.textContent='Ninguna de las '+idsFmt(idsEstado.reservados.length)+' reservas sueltas tiene ficha: no hay nada que quitar.';return;}
    await idsGuardar(idsEstado.tramos,'Reservas ya ocupadas quitadas: '+idsFmt(n),quedan);
  }catch(e){av.textContent='No se han podido quitar: '+(e&&e.message?e.message:e);}
}

/* Al abrir el mosaico: los IDs sueltos que ya tienen ficha se quitan solos, sin preguntar (una vez por sesión). */
var idsAutoHecho=false;
async function idsAutoQuitarConFicha(){
  if(idsAutoHecho||!idsArbolListo())return;
  idsAutoHecho=true;
  try{
    var ficha={};
    D.forEach(function(p){ficha[parseInt(p.ID,10)]=1;});
    var quedan=idsEstado.reservados.filter(function(x){return !ficha[x];}),n=idsEstado.reservados.length-quedan.length;
    if(n)await idsGuardar(idsEstado.tramos,'Reservas ya ocupadas quitadas: '+idsFmt(n),quedan);
  }catch(e){}
}

async function idsLiberar(){
  var av=idsEl('idsAvisoSueltos');
  if(!idsArbolListo()){av.textContent='El árbol no está cargado (o casi vacío): no se libera nada.';return;}
  var d=parseInt(idsEl('idsLibDesde').value,10)||1,h=parseInt(idsEl('idsLibHasta').value,10)||Infinity;
  try{
    var ficha={};
    D.forEach(function(p){ficha[parseInt(p.ID,10)]=1;});
    var c=await impCambiosLeerDrive();
    var restos={},nombres=[];
    c.cambios.forEach(function(x){
      var id=parseInt(x.personaId,10);
      if(x.estado==='pendiente'&&x.tipo==='crear'&&!ficha[id]&&id>=d&&id<=h){restos[id]=1;nombres.push(id+' '+(x.personaNombre||''));}
    });
    var borrar=false;
    if(nombres.length){
      borrar=await confirmarApp('Hay '+nombres.length+' propuestas de alta pendientes sin ficha en el árbol:\n\n'+nombres.slice(0,12).join('\n')+(nombres.length>12?'\n… y más':'')+'\n\n¿BORRARLAS y liberar también sus IDs? Se descargará antes una copia. Si cancelas, se conservan.');
    }
    var fuera=idsEstado.reservados.filter(function(r){return r>=d&&r<=h&&!ficha[r]&&(borrar||!restos[r]);});
    if(!fuera.length&&!borrar){var con=idsEstado.reservados.filter(function(r){return r>=d&&r<=h&&ficha[r];});
      av.textContent=con.length?'No se libera nada: '+idsFmt(con.length)+' ya los usa una persona del árbol. Por ejemplo: '+con.slice(0,5).map(idsQuien).join('; ')+'. Para sacarlos de la lista usa «Quitar reservas que ya tienen ficha».':'No hay IDs sueltos que liberar en ese rango.';return;}
    if(!(await confirmarApp('¿Liberar '+idsFmt(fuera.length)+' IDs sueltos sin ficha? Asegúrate antes de que este árbol está al día.')))return;
    if(borrar)await idsBorrarPropuestas(restos);
    var q={};fuera.forEach(function(r){q[r]=1;});
    await idsGuardar(idsEstado.tramos,'IDs liberados: '+idsFmt(fuera.length),idsEstado.reservados.filter(function(r){return !q[r];}));
  }catch(e){av.textContent='No se han podido liberar: '+(e&&e.message?e.message:e);}
}

function idsQuien(id){
  for(var i=0;i<D.length;i++)if(parseInt(D[i].ID,10)===id)return id+' = '+[D[i].NOMBRE,D[i].APELLIDO1,D[i].APELLIDO2].filter(Boolean).join(' ');
  return String(id);
}
/* Vacía la lista de sueltos. Solo conserva los de altas pendientes sin ficha, para que no choquen al aprobarlas. */
async function idsLimpiar(){
  var av=idsEl('idsAvisoSueltos');
  if(!idsArbolListo()){av.textContent='El árbol no está cargado (o casi vacío): no se quita nada.';return;}
  try{
    var ficha={},pend={};
    D.forEach(function(p){ficha[parseInt(p.ID,10)]=1;});
    var c=await impCambiosLeerDrive();
    c.cambios.forEach(function(x){var id=parseInt(x.personaId,10);if(x.estado==='pendiente'&&x.tipo==='crear'&&!ficha[id])pend[id]=1;});
    var quedan=idsEstado.reservados.filter(function(r){return pend[r];}),n=idsEstado.reservados.length-quedan.length;
    if(!n&&!quedan.length){av.textContent='La lista ya está vacía.';return;}
    if(!n){av.textContent='Solo quedan '+idsFmt(quedan.length)+' de altas pendientes. Bórralas con «Liberar sueltos sin ficha».';return;}
    if(await confirmarApp('¿Quitar '+idsFmt(n)+' reservas sueltas? Las personas del árbol no cambian.'+(quedan.length?' Se conservan '+idsFmt(quedan.length)+' de altas pendientes.':'')))
      await idsGuardar(idsEstado.tramos,'Reservas quitadas: '+idsFmt(n),quedan);
  }catch(e){av.textContent='No se han podido quitar: '+(e&&e.message?e.message:e);}
}

/* Quita de cambios-arbol.json los cambios pendientes de esas fichas inexistentes, con copia previa e If-Match. */
async function idsBorrarPropuestas(ids){
  var c=await impCambiosLeerDrive();
  function sobra(x){return x.estado==='pendiente'&&ids[parseInt(x.personaId,10)];}
  var copia=document.createElement('a');
  copia.href=URL.createObjectURL(new Blob([JSON.stringify({cambios:c.cambios},null,2)],{type:'application/json'}));
  copia.download='cambios-arbol-copia-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(copia);copia.click();copia.remove();
  var hdr={Authorization:'Bearer '+driveAccessToken,'Content-Type':'application/json'};
  if(c.etag)hdr['If-Match']=c.etag;
  var r=await fetch('https://www.googleapis.com/upload/drive/v3/files/'+c.fileId+'?uploadType=media',{method:'PATCH',headers:hdr,body:JSON.stringify({formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:new Date().toISOString(),cambios:c.cambios.filter(function(x){return !sobra(x);})})});
  if(!r.ok)throw new Error('no se han podido borrar las propuestas (Drive respondió '+r.status+'); no se ha liberado nada');
}

/* Primer hueco de n IDs consecutivos, desde «minimo», sin fichas, sin IDs sueltos reservados y sin tramos. */
function idsBuscarHueco(n,minimo){
  var o=idsOcupados(),k=minimo;
  for(;;){
    while(o[k]||idsTramoQueContiene(k,idsEstado.tramos))k++;
    var f=idsFin(k,n,o);
    if(!f.choque)return{desde:k,hasta:f.hasta};
    k=f.choque.hasta+1;
  }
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
    await idsAutoQuitarConFicha();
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
  h+='<div class="ids-form"><label>Liberar desde el ID (vacío: todos)<input type="number" id="idsLibDesde" min="1"></label><label>Hasta el ID<input type="number" id="idsLibHasta" min="1"></label><button type="button" class="btn sec" onclick="idsQuitarConFicha()">Quitar reservas que ya tienen ficha</button><button type="button" class="btn sec" onclick="idsLiberar()">Liberar sueltos sin ficha</button><button type="button" class="btn sec" onclick="idsLimpiar()">Quitar TODAS las reservas sueltas</button></div><p id="idsAvisoSueltos" role="status"></p>';
  h+='<button type="button" class="btn sec" onclick="idsCargar()">Volver a leer de Drive</button></div>';

  h+='<div class="ids-card"><h2>Tramos reservados</h2>';
  if(!idsEstado.tramos.length){h+='<p>No hay ningún tramo reservado.</p>';}
  else{
    h+='<div class="ids-tabla"><table><thead><tr><th>Desde</th><th>Hasta</th><th>Cupo</th><th>Reservado a</th><th>Nota</th><th>Ocupados</th><th>Quedan</th><th></th></tr></thead><tbody>';
    idsEstado.tramos.forEach(function(t,k){
      var u=idsUso(t);
      h+='<tr><td>'+idsFmt(t.desde)+'</td><td>'+idsFmt(t.hasta)+'</td><td>'+idsFmt(t.cupo)+'</td><td>'+idsNombreUsuario(t.email)+'</td><td>'+esc(t.nota||'')+'</td><td>'+idsFmt(u.usados)+'</td><td><b>'+idsFmt(u.libres)+'</b></td>';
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
  h+='<p id="idsInfo" role="status"></p>';
  h+='<p id="idsAviso" role="status"></p>';
  h+='<button type="button" class="btn" id="idsAnadir" onclick="idsAnadirTramo()">Reservar tramo</button></div>';
  c.innerHTML=h;
  ['idsPara','idsDesde','idsCuantos'].forEach(function(x){idsEl(x).oninput=idsInfo;});
  idsInfo();
}

function idsProponerHueco(){
  var n=parseInt(idsEl('idsCuantos').value,10),m=parseInt(idsEl('idsMinimo').value,10);
  if(isNaN(n)||n<1||isNaN(m)||m<1){idsEl('idsAviso').textContent='Escribe cuántos IDs necesitas y desde qué ID buscar.';return;}
  var p=idsBuscarHueco(n,m),ini=p.desde;
  idsEl('idsDesde').value=ini;
  idsEl('idsAviso').textContent='Hueco libre propuesto: '+idsFmt(ini)+' a '+idsFmt(p.hasta)+' ('+idsFmt(n)+' huecos libres).';
  idsInfo();
}

/* Escribe en Drive con If-Match: si otra persona cambió el archivo entre medias, no se pisa nada. */
async function idsGuardar(tramosNuevos,mensajeOk,sueltos){
  if(idsOcupado)return;
  idsOcupado=true;
  var av=idsEl('idsAviso');
  try{
    var r=await guardarIdsReservadosDrive(idsEstado.fileId,idsEstado.etag,sueltos||idsEstado.reservados,tramosNuevos);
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
  var fin=idsFin(desde,n,idsOcupados());
  if(fin.choque){av.textContent='Se cruza con el tramo '+idsFmt(fin.choque.desde)+'–'+idsFmt(fin.choque.hasta)+' (de '+fin.choque.email+') antes de completar '+idsFmt(n)+' huecos.';return;}
  var hasta=fin.hasta;
  var texto='¿Reservar '+idsFmt(n)+' huecos libres, del '+idsFmt(desde)+' al '+idsFmt(hasta)+', a '+email+'?';
  var seguir=(typeof confirmarApp==='function')?confirmarApp(texto):Promise.resolve(window.confirm(texto));
  Promise.resolve(seguir).then(function(ok){
    if(!ok)return;
    var nuevos=idsEstado.tramos.concat([{desde:desde,hasta:hasta,cupo:n,email:email,nota:nota,creado:new Date().toISOString()}]);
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
