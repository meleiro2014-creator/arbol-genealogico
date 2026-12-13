/* Ayuda técnica para la IA · Control. Se carga al abrir su mosaico (solo Archivero).
   Arma un ZIP con: LEEME_PARA_LA_IA.md (se genera aquí), la guía técnica, el índice de símbolos y los archivos del caso elegido.
   Solo lee archivos publicados junto a index_control.html; no toca datos ni Drive. */
var AYUDAIA_VERSION='2026.12.13.3';
var IA_GUIA='4-GUIA_TECNICA.md',IA_INDICE='5-INDICE_SIMBOLOS.md';
/* Nombres con que el navegador o el repositorio pueden haber dejado la guía y el índice si se descargaron dos veces o se
   subieron con otro nombre: si el exacto no está publicado, se prueban estos y en el paquete se guardan con el nombre bueno. */
var IA_ALTERNATIVAS={'4-GUIA_TECNICA.md':['4-GUIA_TECNICA (1).md','4-GUIA_TECNICA_1_.md'],'5-INDICE_SIMBOLOS.md':['5-INDICE_SIMBOLOS (1).md','5-INDICE_SIMBOLOS__1_.md','5-INDICE_SIMBOLOS_1_.md']};
var IA_OPCIONALES=['indice.py','comprobar.py'];/* se añaden solo si están publicados */
var IA_ARCHIVOS=[
{n:'nucleo.js',d:'Datos, Drive, sesión, permisos, fotos y prompt de Gemini'},
{n:'idsreservados.js',d:'IDs reservados: ver el archivo y reservar tramos a un Cronista o al Archivero'},
{n:'fotos.js',d:'Gestor de fotos (reducir, sustituir, copia, calidad, recuperar originales)'},
{n:'index_control.html',d:'Panel de control (pantalla, mosaicos, traspaso de sesión)'},
{n:'index.html',d:'El Libro (buscar, árbol, ficha, cronología)'},
{n:'index_linajes.html',d:'Galería de Ilustres'},
{n:'cambios.js',d:'Registro de cambios y copia de seguridad del árbol'},
{n:'gestor.js',d:'Gestor de datos: duplicados, fusiones, estimaciones'},
{n:'motores.js',d:'Motores ANOCALC y LUGARCALC'},
{n:'informes.js',d:'Informes y pósters'},
{n:'investigacion.js',d:'Investigación'},
{n:'etiquetas.js',d:'Etiquetas y linajes'},
{n:'usuarios.js',d:'Usuarios y conexiones'},
{n:'aportaciones.js',d:'Aportaciones de los Guardianes'},
{n:'exportar.js',d:'Exportar (GEDCOM)'},
{n:'importar.js',d:'Importar cambios'},
{n:'importged.js',d:'Importar GEDCOM'},
{n:'archivero.js',d:'Frases y carpeta raíz'},
{n:'guias.js',d:'Guías imprimibles'},
{n:'novedades.js',d:'Novedades (APP_CHANGELOG)'},
{n:'sw.js',d:'Service worker (caché)'}];
/* Casos: salen de la tabla «Síntoma → dónde mirar» de la guía (§1). Al cambiar la guía, revisar esta lista. */
var IA_CASOS=[
{k:'nose',t:'No lo sé / otra cosa (solo guía e índice)',a:[]},
{k:'foto',t:'Una foto no se ve, tarda o no llega a Drive',a:['nucleo.js']},
{k:'fotoges',t:'Gestor de fotos: reducir, sustituir, copia, sin conexión, calidad, recuperar originales',a:['fotos.js','nucleo.js']},
{k:'gemini',t:'Editar con IA: prompt de Gemini (ropa, fondo, encuadre)',a:['nucleo.js','fotos.js']},
{k:'sesion',t:'Sesión de Google, conexión, permisos o quién ve qué',a:['nucleo.js','index_control.html','index.html']},
{k:'guardado',t:'Guardado de datos, hermanos/hijos que no cuadran, cambios entre pestañas',a:['nucleo.js']},
{k:'panel',t:'El panel de control: botones, mosaicos, textos, diseño',a:['index_control.html']},
{k:'libro',t:'El Libro: buscar, árbol, ficha, cronología',a:['index.html','nucleo.js']},
{k:'galeria',t:'Galería de Ilustres, etiquetas y reinos',a:['index_linajes.html','etiquetas.js','nucleo.js']},
{k:'cambios',t:'Registro de cambios, conformidad, errores anotados, copia de seguridad del árbol',a:['cambios.js','gestor.js','nucleo.js']},
{k:'ids',t:'IDs reservados, tramos de ID y numeración de fichas nuevas',a:['idsreservados.js','nucleo.js','gestor.js','index_control.html']},
{k:'gestor',t:'Gestor de datos: duplicados, fusiones, fichas sin enlazar',a:['gestor.js','cambios.js','nucleo.js']},
{k:'motores',t:'Años y lugares estimados (ANOCALC, LUGARCALC)',a:['motores.js','gestor.js','cambios.js','nucleo.js']},
{k:'informes',t:'Informes y pósters',a:['informes.js','nucleo.js']},
{k:'investig',t:'Investigación (archivos, Wikidata, parientes)',a:['investigacion.js','gestor.js','cambios.js','nucleo.js']},
{k:'usuarios',t:'Usuarios, conexiones y aportaciones',a:['usuarios.js','aportaciones.js','cambios.js','nucleo.js']},
{k:'impexp',t:'Exportar o importar (GEDCOM, cambios)',a:['exportar.js','importar.js','importged.js','cambios.js','nucleo.js']},
{k:'frases',t:'Frases de la portada y carpeta raíz de Drive',a:['archivero.js','nucleo.js']},
{k:'version',t:'Versiones, caché o actualización que no aparece',a:['sw.js','index_control.html','index.html','nucleo.js']}];
function iaEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
/* ZIP sin compresión (el mismo formato que usa el Gestor de fotos) */
var IA_CRC=null;
function iaCrc32(b){if(!IA_CRC){IA_CRC=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;IA_CRC[n]=c>>>0;}}
var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=IA_CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function iaZip(entradas){
var partes=[],central=[],offset=0,enc=new TextEncoder(),ah=new Date();
var hora=(ah.getHours()<<11)|(ah.getMinutes()<<5)|(ah.getSeconds()>>1),fecha=((ah.getFullYear()-1980)<<9)|((ah.getMonth()+1)<<5)|ah.getDate();
entradas.forEach(function(e){
var nm=enc.encode(e.nombre),crc=iaCrc32(e.datos),sz=e.datos.length;
var lh=new DataView(new ArrayBuffer(30));
lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,hora,true);lh.setUint16(12,fecha,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
partes.push(lh.buffer,nm,e.datos);
var ch=new DataView(new ArrayBuffer(46));
ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,hora,true);ch.setUint16(14,fecha,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,offset,true);
central.push(ch.buffer,nm);offset+=30+nm.length+sz;});
var cd=0;central.forEach(function(b){cd+=b.byteLength;});
var end=new DataView(new ArrayBuffer(22));
end.setUint32(0,0x06054b50,true);end.setUint16(8,entradas.length,true);end.setUint16(10,entradas.length,true);end.setUint32(12,cd,true);end.setUint32(16,offset,true);
return new Blob(partes.concat(central,[end.buffer]),{type:'application/zip'});
}
function iaMarcar(){
var caso=IA_CASOS.filter(function(c){return c.k===$('#iaCaso').value;})[0]||IA_CASOS[0];
[].forEach.call(document.querySelectorAll('#iaArchivos input'),function(ch){ch.checked=caso.a.indexOf(ch.value)>=0;});
}
function iaPintar(){
var c=$('#iaCont');if(!c||c.getAttribute('data-listo')==='1'){iaEstadoGuia();return;}
c.setAttribute('data-listo','1');c.textContent='';
var card=iaEl('div','ia-card');
card.appendChild(iaEl('h2','','Ayuda técnica para la IA'));
card.appendChild(iaEl('p','','Cuando algo falle o quieras mejorar algo, descarga aquí un paquete y entrégaselo a la IA. Lleva la guía técnica, el índice de funciones, unas instrucciones de trabajo y solo los archivos del caso, para que llegue a la función correcta sin leer miles de líneas.'));
var l1=iaEl('label','','¿Qué quieres arreglar? '),s=iaEl('select');s.id='iaCaso';s.onchange=iaMarcar;
IA_CASOS.forEach(function(x){var o=iaEl('option','',x.t);o.value=x.k;s.appendChild(o);});l1.appendChild(s);card.appendChild(l1);
var l2=iaEl('label','','Cuéntaselo a la IA (opcional, irá en las instrucciones del paquete):'),t=iaEl('textarea');t.id='iaTexto';t.rows=4;t.style.cssText='display:block;width:100%;box-sizing:border-box;margin-top:4px';t.placeholder='Por ejemplo: al pulsar «Sustituir» no se guarda la foto…';l2.appendChild(t);card.appendChild(l2);
var fs=iaEl('fieldset','');fs.id='iaArchivos';fs.appendChild(iaEl('legend','','Archivos de código que irán en el paquete (la guía y el índice van siempre)'));
IA_ARCHIVOS.forEach(function(a){var l=iaEl('label','',' '+a.n+' · '+a.d),ch=iaEl('input');ch.type='checkbox';ch.value=a.n;l.insertBefore(ch,l.firstChild);l.style.display='block';fs.appendChild(l);});
card.appendChild(fs);
var b=iaEl('div','fot-barra');
var d1=iaEl('button','btn','Descargar paquete (.zip)');d1.type='button';d1.id='iaBajar';d1.onclick=function(){iaDescargar(false);};
var d2=iaEl('button','btn sec','Descargar todo (todos los archivos)');d2.type='button';d2.onclick=function(){iaDescargar(true);};
var d3=iaEl('button','btn sec','Copiar mensaje para la IA');d3.type='button';d3.onclick=iaCopiarMensaje;
b.appendChild(d1);b.appendChild(d2);b.appendChild(d3);card.appendChild(b);
var p=iaEl('p','');p.id='iaProg';p.setAttribute('role','status');p.setAttribute('aria-live','polite');card.appendChild(p);
var g=iaEl('p','');g.id='iaGuia';card.appendChild(g);
c.appendChild(card);iaMarcar();iaEstadoGuia();
}
/* Comprueba que la guía y el índice están publicados y dice qué edición es */
async function iaEstadoGuia(){
var g=$('#iaGuia');if(!g)return;g.textContent='Comprobando la guía publicada…';
async function hay(nombre){var c=[nombre].concat(IA_ALTERNATIVAS[nombre]||[]);for(var i=0;i<c.length;i++){try{var r=await fetch(encodeURI(c[i])+'?v='+Date.now(),{cache:'no-store'});if(r.ok)return {nombre:c[i],texto:await r.text()};}catch(e){}}return null;}
try{
var gu=await hay(IA_GUIA),ix=await hay(IA_INDICE);
var m=gu&&gu.texto.match(/Edición de la guía\s*\|\s*\*\*(\d+)\*\*\s*\(([^)]*)\)/);
g.textContent='';
g.appendChild(document.createTextNode(gu?'Guía publicada: edición '+(m?m[1]+' ('+m[2]+')':'sin identificar')+(gu.nombre!==IA_GUIA?' (con el nombre «'+gu.nombre+'»: renómbrala a '+IA_GUIA+')':'')+'. ':'FALTA publicar '+IA_GUIA+' junto a index_control.html. '));
g.appendChild(document.createTextNode(ix?'Índice de símbolos publicado'+(ix.nombre!==IA_INDICE?' (con el nombre «'+ix.nombre+'»: renómbralo a '+IA_INDICE+')':'')+'. ':'FALTA publicar '+IA_INDICE+' (la IA trabajaría más despacio). '));
[[gu,'Descargar la guía'],[ix,'Descargar el índice']].forEach(function(par){if(!par[0])return;var l=iaEl('a','',par[1]);l.href=encodeURI(par[0].nombre);l.download=par[0].nombre===IA_GUIA||par[0].nombre===IA_INDICE?par[0].nombre:(par[1]==='Descargar la guía'?IA_GUIA:IA_INDICE);l.style.marginRight='12px';g.appendChild(l);});
}catch(e){g.textContent='No se puede leer la guía: '+(e&&e.message?e.message:e)+'. Publica '+IA_GUIA+' y '+IA_INDICE+' junto a index_control.html. (Si abres la página como archivo del ordenador, esto no funciona: solo desde la web publicada.)';}
}
function iaBytes(txt){return new TextEncoder().encode(txt);}
function iaVersion(txt){var m=txt.match(/\b[A-Za-z_]*VERSION\s*=\s*'([^']+)'/);return m?m[1]:'';}
async function iaLeer(nombre){
var r=await fetch(encodeURI(nombre)+'?v='+Date.now(),{cache:'no-store'});
if(!r.ok)throw new Error(nombre+' ('+r.status+')');
return new Uint8Array(await r.arrayBuffer());
}
/* Lee el archivo con su nombre; si no está publicado, prueba los nombres alternativos de IA_ALTERNATIVAS. */
async function iaLeerConAlternativas(nombre){
var intentos=[nombre].concat(IA_ALTERNATIVAS[nombre]||[]),ultimo=null;
for(var i=0;i<intentos.length;i++){try{return await iaLeer(intentos[i]);}catch(e){ultimo=e;}}
throw ultimo||new Error(nombre);
}
async function iaDescargar(todo){
var p=$('#iaProg'),btn=$('#iaBajar');
var caso=IA_CASOS.filter(function(c){return c.k===$('#iaCaso').value;})[0]||IA_CASOS[0];
var sel=todo?IA_ARCHIVOS.map(function(a){return a.n;}):[].map.call(document.querySelectorAll('#iaArchivos input:checked'),function(ch){return ch.value;});
var nombres=[IA_GUIA,IA_INDICE].concat(sel,IA_OPCIONALES),entradas=[],filas=[],faltan=[];
btn.disabled=true;
try{
for(var i=0;i<nombres.length;i++){
var n=nombres[i];p.textContent='Reuniendo '+(i+1)+' de '+nombres.length+': '+n+'…';
try{
var b=await iaLeerConAlternativas(n),tx=/\.(js|html|md|py)$/.test(n)?new TextDecoder().decode(b):'';
entradas.push({nombre:n,datos:b});
filas.push({n:n,v:iaVersion(tx),l:tx?tx.split('\n').length:0});
}catch(e){if(IA_OPCIONALES.indexOf(n)<0)faltan.push(n);}
}
var sinGuia=faltan.indexOf(IA_GUIA)>=0,sinIndice=faltan.indexOf(IA_INDICE)>=0;
if(sinGuia||sinIndice){
var aviso='No se ha podido leer '+(sinGuia&&sinIndice?'la guía técnica ni el índice de símbolos':sinGuia?'la guía técnica':'el índice de símbolos')+' (¿están publicados junto a index_control.html, con el nombre exacto '+(sinGuia?IA_GUIA:IA_INDICE)+'?). El paquete saldría sin '+(sinGuia&&sinIndice?'ellos':'él')+' y la IA trabajaría a ciegas. ¿Descargarlo igualmente?';
var seguir=(typeof confirmarApp==='function')?await confirmarApp(aviso):window.confirm(aviso);
if(!seguir){p.textContent='Descarga cancelada: publica primero '+(sinGuia?IA_GUIA:'')+(sinGuia&&sinIndice?' y ':'')+(sinIndice?IA_INDICE:'')+' junto a index_control.html.';return;}
}
var leame=iaLeame(caso,$('#iaTexto').value.trim(),filas,faltan,todo);
entradas.unshift({nombre:'LEEME_PARA_LA_IA.md',datos:iaBytes(leame)});
var hoy=new Date().toISOString().slice(0,10),nom='Paquete-IA-'+hoy+'.zip',z=iaZip(entradas);
var a=document.createElement('a'),u=URL.createObjectURL(z);a.href=u;a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},10000);
p.textContent='Paquete descargado: '+nom+' ('+entradas.length+' archivos, '+Math.round(z.size/1024)+' KB).'+(faltan.length?' No se han podido leer: '+faltan.join(', ')+' (¿están publicados junto a la página?).':'');
}catch(e){p.textContent='No se ha podido preparar el paquete: '+(e&&e.message?e.message:e);}
finally{btn.disabled=false;}
}
function iaLeame(caso,texto,filas,faltan,todo){
var f=new Date(),L=[];
L.push('# Paquete para la IA · El Libro de los Ancestros','');
L.push('Generado el '+f.toLocaleString('es-ES')+' desde el panel de control (APP_VERSION '+(typeof APP_VERSION!=='undefined'?APP_VERSION:'?')+', ayudaia.js '+AYUDAIA_VERSION+').','');
L.push('## La incidencia','','- **Caso elegido:** '+(todo?'todos los archivos':caso.t),'- **Lo que cuenta el dueño:** '+(texto||'(no ha escrito nada: pregúntale qué ve en pantalla y qué esperaba)'),'');
L.push('## Cómo trabajar (obligatorio, en este orden)','',
'1. Lee `'+IA_GUIA+'`, **§0 (protocolo)** y **§1 (síntoma → dónde mirar)**. La columna «Subir» de §1 dice qué archivos necesitas; no pidas el repositorio entero.',
'2. Localiza antes de leer: busca la función en `'+IA_INDICE+'` o con `grep -n "function NOMBRE" archivo`. Lee solo esa función y unas 30 líneas vecinas.',
'3. No afirmes lo que no hayas leído. Si no has abierto una función, di «no lo sé aún; está probablemente en X».',
'4. Antes de editar, di qué vas a tocar y qué puede verse afectado (guía §11).',
'5. Los scripts son **clásicos, no módulos**: comparten ámbito global y los `onclick` dependen de ello. No uses `import/export`.',
'6. Después de editar: comprueba la sintaxis con `node --check`, sube la versión del archivo y de `APP_VERSION` si procede (guía §8), entrega el **archivo completo** e indica qué publicar junto y en qué orden (primero módulos y `nucleo.js`, después las páginas HTML).',
'7. Si encontrar algo te costó más de 3 búsquedas, añade la fila que faltaba a §1, §2 o §3 de la guía, sube su edición y regenera el índice: `python3 indice.py nucleo.js fotos.js index_control.html > '+IA_INDICE+'`.','');
L.push('## Archivos de este paquete','','| Archivo | Versión que declara | Líneas |','|---|---|---|');
filas.forEach(function(x){L.push('| `'+x.n+'` | '+(x.v||'—')+' | '+(x.l||'—')+' |');});
L.push('');
if(faltan.length)L.push('**No se han podido incluir (no están publicados o falló la descarga):** '+faltan.map(function(x){return '`'+x+'`';}).join(', ')+'. Pídeselos al dueño si los necesitas.','');
if(faltan.indexOf(IA_GUIA)>=0)L.push('> ⚠ **Falta la guía técnica.** No empieces a leer código: pide al dueño `'+IA_GUIA+'` primero (su §1 dice qué archivos hacen falta para este caso).','');
var en=filas.map(function(x){return x.n;}),otros=IA_ARCHIVOS.filter(function(a){return en.indexOf(a.n)<0;});
if(otros.length){L.push('## Archivos que no vienen en el paquete','','Pídelos al dueño solo si el caso lo exige:','');otros.forEach(function(a){L.push('- `'+a.n+'`: '+a.d);});L.push('');}
L.push('## Avisos','','- Comprueba que la versión publicada es la que te llega (guía §8): si `APP_VERSION` y las versiones de los módulos no coinciden, lo avisa la consola.','- Los números de línea del índice son orientativos: tras cualquier cambio, busca con `grep -n`.','- `MODO_PRUEBA_ACCESO` debe estar en `false` (guía §10).','');
return L.join('\n');
}
function iaCopiarMensaje(){
var m='Te adjunto el paquete del Libro de los Ancestros. Empieza por LEEME_PARA_LA_IA.md y sigue el protocolo de 4-GUIA_TECNICA.md (§0 y §1). No me pidas más archivos que los que indique la guía. El problema es: ';
var t=$('#iaTexto').value.trim();
(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(m+(t||'[descríbelo aquí]')):Promise.reject()).then(function(){toast('Mensaje copiado.');},function(){toast('No se ha podido copiar.',true);});
}
