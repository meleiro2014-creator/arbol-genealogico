/* El Libro de los Ancestros — exportación GEDCOM (paso 7c). Script clásico, no módulo.
   Se carga solo desde index_control.html al abrir el mosaico «Exportar». Copia literal del generador de index.html
   (gLine, gSex, construirGedcomTexto, descargarGedTexto, recopilarIdsAscendientes, recopilarRamaColateral,
   recopilarDescendientesConParejas, fDateGed, conyugesDe); formato GEDCOM 5.5.1 sin cambios. Paso 7d: construirGedcom7Texto (GEDCOM 7.0). Paso 7e: GEDZIP (exportarGdzControl, gdzNuevoZip). Lo nuevo es
   exportarGedControl(), que une los tres «Exportar GEDCOM…» del Libro (todo, rama, descendientes) más «solo antepasados
   directos» en una sola función sin ventanas prompt: recibe alcance, persona y nivel desde la pantalla. */
var EXPORTAR_VERSION='2026.12.11.21';
function fDateGed(d,m,a){if(!a)return'';if(!d||!m)return a;var ms=['','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];return d+' '+ms[parseInt(m)||0]+' '+a;}
function conyugesDe(id){var p=PI[id];if(!p)return[];return CAMPOS_CONYUGE.map(function(c){return p[c];}).filter(function(x){return x&&PI[x];});}
function gLine(s){return String(s||'').replace(/\r\n|\r|\n/g,' ').trim();}
function gSex(s){if(s==='Hombre')return'M';if(s==='Mujer')return'F';return'';}
/* ===== CORRECCIÓN DE FONDO (2026-09-24): FAMC apuntaba a la familia
   equivocada =====
   El generador de GEDCOM llevaba DOS numeraciones de familia @Fn@
   independientes: una para "de qué familia soy hijo" (basada en
   PADRE/MADRE, variable `foc`) y otra para "qué familias conyugales existen"
   (basada en los campos M1..M6, variable `fom`), pero el archivo final solo
   escribía las familias de la segunda lista. Como los números @Fn@ de
   ambas listas se generaban por separado (cada una empezando en 1), casi
   nunca coincidían: al comprobarlo contra un árbol real, el 99,97% de las
   fichas con FAMC quedaban enlazadas a la familia de otras personas. Además,
   la comprobación para no crear una familia "fantasma" a quien no tiene
   padres comparaba con la cadena '||' cuando en realidad ese caso da '|'
   (una sola barra), así que ese aviso nunca se activaba y todo el mundo sin
   padres conocidos también salía con un FAMC roto (HUSB/WIFE apuntando a un
   ID vacío @I@). Ahora hay una única lista de familias: se construye primero
   a partir de PADRE/MADRE (así el hijo SIEMPRE cae en su propia familia) y
   los matrimonios registrados en M1..M6 se cuelgan de esa misma familia si
   coincide, o crean una familia sin hijos si no hay ninguna hija/hijo
   registrado bajo esa pareja. */
function construirGedcomTexto(lista){
var fam={},orden=[];
function familia(padre,madre){
var key=(padre||'')+'|'+(madre||'');
if(!padre&&!madre)return null;
if(!fam[key]){fam[key]={h:padre||'',w:madre||'',chil:[],n:orden.length+1};orden.push(key);}
return fam[key];
}
lista.forEach(function(p){
var f=familia(p.PADRE,p.MADRE);
if(f){p._famc='@F'+f.n+'@';f.chil.push(p.ID);}
else p._famc=null;
});
var gedFamiliasSexoIndeterminado=0,vistos={};
lista.forEach(function(p){
CAMPOS_CONYUGE.forEach(function(c){
var otro=p[c];if(!otro)return;
var par=[p.ID,otro].sort(),vk=par[0]+'|'+par[1];
if(vistos[vk])return;vistos[vk]=true;
var pA=PI[p.ID],pB=PI[otro];
var husb=p.ID,wife=otro,determinado=false;
if(pA&&pB){
if(pA.SEXO==='Mujer'&&pB.SEXO==='Hombre'){husb=otro;wife=p.ID;determinado=true;}
else if(pA.SEXO==='Hombre'&&pB.SEXO==='Mujer'){husb=p.ID;wife=otro;determinado=true;}
}
if(!determinado)gedFamiliasSexoIndeterminado++;
var key=husb+'|'+wife;
if(!fam[key]){fam[key]={h:husb,w:wife,chil:[],n:orden.length+1};orden.push(key);}
});
});
var fmS={};
orden.forEach(function(key){
var f=fam[key],fn2='@F'+f.n+'@';
if(f.h){if(!fmS[f.h])fmS[f.h]=[];fmS[f.h].push(fn2);}
if(f.w){if(!fmS[f.w])fmS[f.w]=[];fmS[f.w].push(fn2);}
});
var today=new Date();
var headerDate=fDateGed(today.getDate(),today.getMonth()+1,today.getFullYear());
var ged='0 HEAD\n1 SOUR Libro de los Ancestros\n2 VERS 1.0\n2 NAME Libro de los Ancestros\n1 DATE '+headerDate+'\n1 GEDC\n2 VERS 5.5.1\n2 FORM LINEAGE-LINKED\n1 CHAR UTF-8\n1 LANG Spanish\n0 @SUB1@ SUBM\n1 NAME Usuario\n1 ADDR Espana\n2 CTRY Espana\n';
lista.forEach(function(p){
var al=isAl(p);
ged+='0 @I'+p.ID+'@ INDI\n';
ged+='1 NAME '+gLine(p.NOMBRE)+' /'+gLine((p.APELLIDO1||'')+' '+(p.APELLIDO2||''))+'/\n';
ged+='2 GIVN '+gLine(p.NOMBRE)+'\n';
ged+='2 SURN '+gLine((p.APELLIDO1||'')+' '+(p.APELLIDO2||''))+'\n';
var sx=gSex(p.SEXO);if(sx)ged+='1 SEX '+sx+'\n';
var nd=fDateGed(p.NACD,p.NACM,p.NACA);
if(nd){ged+='1 BIRT\n2 DATE '+nd+'\n';if(p.LUGARNAC)ged+='2 PLAC '+gLine(p.LUGARNAC)+'\n';}
if(!al){ged+='1 DEAT Y\n';var dd=fDateGed(p.DEFD,p.DEFM,p.DEFA);if(dd)ged+='2 DATE '+dd+'\n';if(p.LUGARDEF)ged+='2 PLAC '+gLine(p.LUGARDEF)+'\n';}
if(p._famc)ged+='1 FAMC '+p._famc+'\n';
if(fmS[p.ID])fmS[p.ID].forEach(function(fnm){ged+='1 FAMS '+fnm+'\n';});
if(p.OBSERVACIONES)ged+='1 NOTE '+gLine(p.OBSERVACIONES)+'\n';
ged+='\n';
});
orden.forEach(function(key){
var f=fam[key],fnm='@F'+f.n+'@';
ged+='0 '+fnm+' FAM\n';
if(f.h)ged+='1 HUSB @I'+f.h+'@\n';
if(f.w)ged+='1 WIFE @I'+f.w+'@\n';
f.chil.forEach(function(hid){ged+='1 CHIL @I'+hid+'@\n';});
ged+='\n';
});
ged+='0 TRLR\n';
return{ged:ged,total:lista.length,indeterminado:gedFamiliasSexoIndeterminado};
}
function descargarGedTexto(ged,nombreArchivo){
var blob=new Blob([ged],{type:'text/plain;charset=utf-8'});
var url=URL.createObjectURL(blob);
var a=document.createElement('a');a.href=url;a.download=nombreArchivo;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
}
function recopilarIdsAscendientes(id,visitados){
visitados=visitados||{};
if(!id||visitados[id])return visitados;
visitados[id]=true;
var p=PI[id];
if(!p)return visitados;
if(p.PADRE)recopilarIdsAscendientes(p.PADRE,visitados);
if(p.MADRE)recopilarIdsAscendientes(p.MADRE,visitados);
return visitados;
}
/* ===== AMPLIADO (2026-11-10): GEDCOM de la RAMA COMPLETA de la persona activa =====
   Además de los antepasados directos (siempre hasta el origen), incluye los
   parientes colaterales: para cada antepasado hasta la generación \"niv\"
   (1=padres, 2=abuelos, 3=bisabuelos...) se añaden sus hermanos (también
   medio-hermanos) y TODA la descendencia de esos hermanos (sobrinos, primos,
   sobrinos segundos...). También se incluye la descendencia propia de la
   persona activa, los cónyuges de todos los incluidos (cuñados por
   matrimonio de hermanos, tíos políticos...), los hermanos de los cónyuges
   de la persona activa y el otro progenitor de cada colateral (para no dejar
   medio-hermanos con un solo padre). Los vínculos que apuntan fuera del
   conjunto se anulan en una COPIA de cada ficha, para que el .ged no tenga
   referencias @I..@ colgantes y sin tocar los datos reales. */
function recopilarRamaColateral(id,niv){
var ids={},cat={};
function marca(x,c){if(!x||!PI[x]||ids[x])return false;ids[x]=true;cat[x]=c;return true;}
var gen={};gen[id]=0;
var cola=[id];
while(cola.length){
var a=cola.shift(),pa=PI[a];if(!pa)continue;
[pa.PADRE,pa.MADRE].forEach(function(q){if(q&&PI[q]&&gen[q]===undefined){gen[q]=gen[a]+1;cola.push(q);}});
}
Object.keys(gen).forEach(function(k){marca(k,k===String(id)?'activa':'ascendiente');});
function hermanosDe(x){
var px=PI[x],r={};
[px.PADRE,px.MADRE].forEach(function(q){if(q&&PI[q])(HD[q]||[]).forEach(function(h){if(h!==x)r[h]=true;});});
return Object.keys(r);
}
function descendientes(x,c,vis){
vis=vis||{};if(vis[x])return;vis[x]=true;
(HD[x]||[]).forEach(function(h){marca(h,c);descendientes(h,c,vis);});
}
Object.keys(gen).forEach(function(a){
if(gen[a]>niv)return;
hermanosDe(a).forEach(function(h){
marca(h,'colateral');
descendientes(h,'colateral');
});
});
descendientes(id,'descendiente');
var sangre=Object.keys(ids);
sangre.forEach(function(x){
if(cat[x]==='colateral'||cat[x]==='descendiente'){
var px=PI[x];
[px.PADRE,px.MADRE].forEach(function(q){marca(q,'pareja');});
}
});
Object.keys(ids).slice().forEach(function(x){
conyugesDe(x).forEach(function(c){marca(c,'pareja');});
});
conyugesDe(id).forEach(function(c){
hermanosDe(c).forEach(function(h){marca(h,'cuñado');});
});
return{ids:ids,cat:cat};
}
/* ===== NUEVO (2026-11-15): GEDCOM de los DESCENDIENTES de la persona activa =====
   Incluye a la persona activa, a todos sus descendientes, a los cónyuges de
   todos ellos (también el otro progenitor de cada descendiente aunque no haya
   matrimonio registrado) y a los ASCENDIENTES de esos cónyuges, hasta donde
   llegue el árbol. No incluye los antepasados de la persona activa ni de sus
   descendientes de sangre. Los vínculos que apuntan fuera del conjunto se anulan
   en una COPIA de cada ficha (los datos reales no se tocan). */
function recopilarDescendientesConParejas(id){
var ids={},cat={};
function marca(x,c){if(!x||!PI[x]||ids[x])return false;ids[x]=true;cat[x]=c;return true;}
marca(id,'activa');
var cola=[id];
while(cola.length){var a=cola.shift();(HD[a]||[]).forEach(function(h){if(marca(h,'descendiente'))cola.push(h);});}
Object.keys(ids).forEach(function(x){
conyugesDe(x).forEach(function(c){marca(c,'pareja');});
if(x!==String(id)){var px=PI[x];[px.PADRE,px.MADRE].forEach(function(q){marca(q,'pareja');});}
});
var vis={},cola2=Object.keys(ids).filter(function(k){return cat[k]==='pareja';});
while(cola2.length){
var b=cola2.shift(),pb=PI[b];if(!pb)continue;
[pb.PADRE,pb.MADRE].forEach(function(q){
if(q&&PI[q]&&!vis[q]){vis[q]=true;marca(q,'ascendiente');cola2.push(q);}
});
}
return{ids:ids,cat:cat};
}

/* ===== GEDCOM 7.0 (paso 7d) =====
   Mismo contenido que construirGedcomTexto (5.5.1: mismas personas, familias, fechas, lugares y notas) con el formato de la
   especificación 7.0: la cabecera empieza por GEDC/VERS 7.0 (sin FORM), no hay CHAR (siempre UTF-8) ni CONC, LANG lleva
   etiqueta BCP 47 (es), SEX es M/F/U (U si falta el dato), las referencias son @X…@ solo con mayúsculas, dígitos y «_»,
   y un texto que empieza por «@» se escribe «@@». No se usan etiquetas propias (el 5.5.1 de este Libro tampoco las
   exporta), así que no hace falta SCHMA; si algún día se añaden (_ANOCALC…), se declaran en esa estructura de la cabecera.
   Tampoco hay referencias vacías: HUSB/WIFE/FAMC/FAMS se omiten cuando no existen, en vez de escribir @VOID@.
   No toca las fichas (el 5.5.1 original sí escribe _famc en ellas): usa un mapa propio. Solo texto, sin fotos. */
function g7Txt(s){var t=gLine(s);return t.charAt(0)==='@'?'@'+t:t;}
function g7Sex(s){if(s==='Hombre')return'M';if(s==='Mujer')return'F';return'U';}
function g7Ref(pref,id){return'@'+pref+String(id).toUpperCase().replace(/[^A-Z0-9_]/g,'_')+'@';}
function construirGedcom7Texto(lista,fotos){
var fam={},orden=[],famc={};
function familia(padre,madre){
if(!padre&&!madre)return null;
var key=(padre||'')+'|'+(madre||'');
if(!fam[key]){fam[key]={h:padre||'',w:madre||'',chil:[],n:orden.length+1};orden.push(key);}
return fam[key];
}
lista.forEach(function(p){
var f=familia(p.PADRE,p.MADRE);
if(f){famc[p.ID]='@F'+f.n+'@';f.chil.push(p.ID);}
});
var indeterminado=0,vistos={};
lista.forEach(function(p){
CAMPOS_CONYUGE.forEach(function(c){
var otro=p[c];if(!otro)return;
var par=[p.ID,otro].sort(),vk=par[0]+'|'+par[1];
if(vistos[vk])return;vistos[vk]=true;
var pA=PI[p.ID],pB=PI[otro];
var husb=p.ID,wife=otro,determinado=false;
if(pA&&pB){
if(pA.SEXO==='Mujer'&&pB.SEXO==='Hombre'){husb=otro;wife=p.ID;determinado=true;}
else if(pA.SEXO==='Hombre'&&pB.SEXO==='Mujer'){husb=p.ID;wife=otro;determinado=true;}
}
if(!determinado)indeterminado++;
var key=husb+'|'+wife;
if(!fam[key]){fam[key]={h:husb,w:wife,chil:[],n:orden.length+1};orden.push(key);}
});
});
var fmS={};
orden.forEach(function(key){
var f=fam[key],fn2='@F'+f.n+'@';
if(f.h){if(!fmS[f.h])fmS[f.h]=[];fmS[f.h].push(fn2);}
if(f.w){if(!fmS[f.w])fmS[f.w]=[];fmS[f.w].push(fn2);}
});
var today=new Date();
var ged='0 HEAD\n1 GEDC\n2 VERS 7.0\n1 SOUR Libro de los Ancestros\n2 VERS 1.0\n2 NAME Libro de los Ancestros\n1 DATE '+fDateGed(today.getDate(),today.getMonth()+1,today.getFullYear())+'\n1 LANG es\n1 SUBM @SUB1@\n0 @SUB1@ SUBM\n1 NAME Usuario\n1 ADDR España\n2 CTRY España\n';
lista.forEach(function(p){
var al=isAl(p);
ged+='0 '+g7Ref('I',p.ID)+' INDI\n';
ged+='1 NAME '+g7Txt(p.NOMBRE)+' /'+gLine((p.APELLIDO1||'')+' '+(p.APELLIDO2||''))+'/\n';
ged+='2 GIVN '+g7Txt(p.NOMBRE)+'\n';
ged+='2 SURN '+g7Txt((p.APELLIDO1||'')+' '+(p.APELLIDO2||''))+'\n';
ged+='1 SEX '+g7Sex(p.SEXO)+'\n';
var nd=fDateGed(p.NACD,p.NACM,p.NACA);
if(nd){ged+='1 BIRT\n2 DATE '+nd+'\n';if(p.LUGARNAC)ged+='2 PLAC '+g7Txt(p.LUGARNAC)+'\n';}
if(!al){ged+='1 DEAT Y\n';var dd=fDateGed(p.DEFD,p.DEFM,p.DEFA);if(dd)ged+='2 DATE '+dd+'\n';if(p.LUGARDEF)ged+='2 PLAC '+g7Txt(p.LUGARDEF)+'\n';}
if(famc[p.ID])ged+='1 FAMC '+famc[p.ID]+'\n';
if(fmS[p.ID])fmS[p.ID].forEach(function(fnm){ged+='1 FAMS '+fnm+'\n';});
if(p.OBSERVACIONES)ged+='1 NOTE '+g7Txt(p.OBSERVACIONES)+'\n';
if(fotos&&fotos[p.ID])ged+='1 OBJE '+fotos[p.ID].ref+'\n';
ged+='\n';
});
orden.forEach(function(key){
var f=fam[key],fnm='@F'+f.n+'@';
ged+='0 '+fnm+' FAM\n';
if(f.h)ged+='1 HUSB '+g7Ref('I',f.h)+'\n';
if(f.w)ged+='1 WIFE '+g7Ref('I',f.w)+'\n';
f.chil.forEach(function(hid){ged+='1 CHIL '+g7Ref('I',hid)+'\n';});
ged+='\n';
});
/* GEDZIP (7e): un registro OBJE por foto incluida; FILE es la ruta dentro del .gdz y FORM el tipo MIME */
if(fotos)lista.forEach(function(p){var ft=fotos[p.ID];if(!ft)return;ged+='0 '+ft.ref+' OBJE\n1 FILE '+ft.ruta+'\n2 FORM '+ft.mime+'\n\n';});
ged+='0 TRLR\n';
return{ged:ged,total:lista.length,indeterminado:indeterminado};
}

/* ===== Nuevo (7c): una sola entrada para todos los alcances ===== */
function ged_subconjunto(idsSet){
  return D.filter(function(p){return idsSet[p.ID];}).map(function(p){
    var c=Object.assign({},p);
    if(c.PADRE&&!idsSet[c.PADRE])c.PADRE='';
    if(c.MADRE&&!idsSet[c.MADRE])c.MADRE='';
    CAMPOS_CONYUGE.forEach(function(k){if(c[k]&&!idsSet[c[k]])c[k]='';});
    return c;
  });
}
function ged_nombreBase(id,defecto){return(fn(PI[id])||defecto).trim().replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||defecto;}
/* Resuelve el alcance (todo / rama / antepasados / descendientes) en una lista de fichas. Devuelve {lista,base,detalle} o {error}.
   base es el nombre del archivo sin extensión; detalle es el texto entre paréntesis del resumen (vacío si es todo el árbol).
   niv: 0 = todas. Compartida por el .ged (exportarGedControl) y el .gdz (exportarGdzControl). */
function ged_resolverAlcance(alcance,id,niv){
  if(!D||!D.length)return{error:'No hay datos'};
  if(alcance==='todo')return{lista:D,base:'FAMILIA',detalle:''};
  if(!id||!PI[id])return{error:'Elige primero una persona'};
  var ids,cat,base,detalle,sub;
  if(alcance==='rama'){
    niv=parseInt(niv,10);if(isNaN(niv)||niv<0)return{error:'Número de generación no válido'};
    if(niv===0)niv=Infinity;
    var ra=recopilarRamaColateral(id,niv);ids=ra.ids;cat=ra.cat;
    sub=ged_subconjunto(ids);base='RAMA_'+ged_nombreBase(id,'RAMA');
    if(sub.length<=1)return{error:fn(PI[id])+' no tiene parientes registrados en el árbol'};
    var c1={};Object.keys(cat).forEach(function(k){c1[cat[k]]=(c1[cat[k]]||0)+1;});
    detalle=(c1.ascendiente||0)+' antepasados, '+(c1.colateral||0)+' colaterales y su descendencia, '+(c1.descendiente||0)+' descendientes, '+((c1.pareja||0)+(c1['cuñado']||0))+' cónyuges/cuñados';
  }else if(alcance==='antepasados'){
    ids=recopilarIdsAscendientes(String(id),{});
    sub=ged_subconjunto(ids);base='ANTEPASADOS_'+ged_nombreBase(id,'ANTEPASADOS');
    if(sub.length<=1)return{error:fn(PI[id])+' no tiene antepasados registrados en el árbol'};
    detalle='solo antepasados directos';
  }else if(alcance==='descendientes'){
    var rd=recopilarDescendientesConParejas(id);ids=rd.ids;cat=rd.cat;
    sub=ged_subconjunto(ids);base='DESCENDIENTES_'+ged_nombreBase(id,'DESCENDIENTES');
    if(sub.length<=1)return{error:fn(PI[id])+' no tiene descendientes ni cónyuge registrados en el árbol'};
    var c2={};Object.keys(cat).forEach(function(k){c2[cat[k]]=(c2[cat[k]]||0)+1;});
    detalle=(c2.descendiente||0)+' descendientes, '+(c2.pareja||0)+' cónyuges/parejas, '+(c2.ascendiente||0)+' ascendientes de cónyuges';
  }else return{error:'Alcance desconocido'};
  return{lista:sub,base:base,detalle:detalle};
}
/* Devuelve {ged,total,indeterminado,nombre,resumen} o {error}. alcance: todo | rama | antepasados | descendientes. niv: 0 = todas. */
function exportarGedControl(alcance,id,niv,formato){
  var es7=(formato==='70'),construir=es7?construirGedcom7Texto:construirGedcomTexto;
  var a=ged_resolverAlcance(alcance,id,niv);if(a.error)return{error:a.error};
  var r=construir(a.lista);
  return{ged:r.ged,total:r.total,indeterminado:r.indeterminado,nombre:a.base+(es7?'_GEDCOM7':'')+'.ged',resumen:r.total+' personas'+(a.detalle?' ('+a.detalle+')':'')};
}

/* ===== Paso 7e: GEDZIP (.gdz) =====
   Un .gdz es un ZIP con gedcom.ged (GEDCOM 7.0) en la raíz y las fotos en photos/ID.jpg; cada foto se enlaza desde su
   ficha con un registro OBJE (FILE = ruta dentro del ZIP, FORM = tipo MIME). Sin compresión (los JPEG ya van comprimidos).
   El ZIP se escribe foto a foto: cada una se lee con fotoDe() (almacén de este dispositivo → Drive), se añade y se suelta,
   así no se guarda ningún dato de más en memoria salvo los Blob ya escritos (el navegador puede mantenerlos en disco). */
var GFO_CRC=null;
function gfoCrc32(u8){
if(!GFO_CRC){GFO_CRC=new Uint32Array(256);for(var n=0;n<256;n++){var c0=n;for(var k=0;k<8;k++)c0=(c0&1)?(0xEDB88320^(c0>>>1)):(c0>>>1);GFO_CRC[n]=c0>>>0;}}
var c=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c=GFO_CRC[(c^u8[i])&255]^(c>>>8);
return (c^0xFFFFFFFF)>>>0;
}
var GDZ_MAX_BYTES=3900000000; /* sin ZIP64: el desplazamiento de cada entrada cabe en 32 bits */
/* Escritor de ZIP por entradas. añadir(nombre,Uint8Array) y cerrar() → Blob. */
function gdzNuevoZip(){
var partes=[],central=[],offset=0,enc=new TextEncoder(),n=0;
var d=new Date(),dosT=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dosD=(Math.max(0,d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
return{
 añadir:function(nombre,datos){
  var nm=enc.encode(nombre),crc=gfoCrc32(datos),sz=datos.length;
  var lh=new DataView(new ArrayBuffer(30));
  lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,dosT,true);lh.setUint16(12,dosD,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
  partes.push(new Blob([lh.buffer,nm,datos]));
  var ch=new DataView(new ArrayBuffer(46));
  ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,dosT,true);ch.setUint16(14,dosD,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,offset,true);
  central.push(ch.buffer,nm);
  offset+=30+nm.length+sz;n++;
 },
 bytes:function(){return offset;},
 cerrar:function(){
  var cd=0;central.forEach(function(b){cd+=b.byteLength;});
  var end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,n,true);end.setUint16(10,n,true);end.setUint32(12,cd,true);end.setUint32(16,offset,true);
  return new Blob(partes.concat(central,[end.buffer]),{type:'application/zip'});
 }
};
}
function gdzTipoFoto(blob){
var t=String(blob&&blob.type||'').toLowerCase();
if(t==='image/png')return{mime:'image/png',ext:'png'};
if(t==='image/webp')return{mime:'image/webp',ext:'webp'};
if(t==='image/gif')return{mime:'image/gif',ext:'gif'};
return{mime:'image/jpeg',ext:'jpg'};
}
/* Genera el .gdz. cb = {progreso(texto), cancelado()} (ambos opcionales).
   Devuelve {blob,nombre,total,resumen,conFoto,sinFoto,indeterminado} o {error} o {cancelado:true}. */
async function exportarGdzControl(alcance,id,niv,cb){
cb=cb||{};
var a=ged_resolverAlcance(alcance,id,niv);if(a.error)return{error:a.error};
var lista=a.lista,zip=gdzNuevoZip(),fotos={},usados={},cand=[];
lista.forEach(function(p){if(tieneFotoP(p))cand.push(p);});
var hechas=0,conFoto=0,sinFoto=0,cancelado=false,errorGrande=false,sig=0;
function avisar(){if(cb.progreso)cb.progreso('Fotos: '+hechas+' de '+cand.length+(conFoto!==hechas?' ('+conFoto+' incluidas)':''));}
async function trabajador(){
 while(!cancelado&&!errorGrande){
  if(cb.cancelado&&cb.cancelado()){cancelado=true;return;}
  var i=sig++;if(i>=cand.length)return;
  var p=cand[i],blob=null;
  try{blob=await fotoDe(p.ID);}catch(e){blob=null;}
  if(blob&&blob.size>100){
   try{
    var u8=new Uint8Array(await blob.arrayBuffer()),tp=gdzTipoFoto(blob);
    if(zip.bytes()+u8.length>GDZ_MAX_BYTES){errorGrande=true;}
    else{
     var base=String(p.ID).replace(/[^A-Za-z0-9_-]/g,'_'),nm=base,k=1;
     while(usados[nm.toLowerCase()+'.'+tp.ext]){k++;nm=base+'_'+k;}
     var ruta='photos/'+nm+'.'+tp.ext;usados[nm.toLowerCase()+'.'+tp.ext]=true;
     zip.añadir(ruta,u8);fotos[p.ID]={ref:g7Ref('M',p.ID),ruta:ruta,mime:tp.mime};conFoto++;
    }
   }catch(e2){sinFoto++;}
  }else sinFoto++;
  hechas++;avisar();
 }
}
avisar();
var pool=[];for(var w=0;w<4;w++)pool.push(trabajador());
await Promise.all(pool);
if(cancelado||(cb.cancelado&&cb.cancelado()))return{cancelado:true};
if(errorGrande)return{error:'Las fotos pasan de 3,9 GB y el ZIP no puede crecer más. Elige un alcance más pequeño (una rama o los antepasados de una persona).'};
if(cb.progreso)cb.progreso('Escribiendo el archivo GEDCOM y cerrando el ZIP…');
var r=construirGedcom7Texto(lista,fotos);
zip.añadir('gedcom.ged',new TextEncoder().encode(r.ged));
var blob=zip.cerrar();
return{blob:blob,nombre:a.base+'_GEDZIP.gdz',total:r.total,indeterminado:r.indeterminado,conFoto:conFoto,sinFoto:sinFoto,
 resumen:r.total+' personas'+(a.detalle?' ('+a.detalle+')':'')+', '+conFoto+' fotos'};
}
function descargarBlobControl(blob,nombreArchivo){
var url=URL.createObjectURL(blob);
var a=document.createElement('a');a.href=url;a.download=nombreArchivo;document.body.appendChild(a);a.click();document.body.removeChild(a);
setTimeout(function(){URL.revokeObjectURL(url);},60000);
}
