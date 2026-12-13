/* ===== importged.js — Importar GEDCOM → archivo de cambios (fase 10a, solo Archivero) =====
   Lee un GEDCOM 5.5.1 o 7.0, lo compara con el árbol cargado en Control para NO duplicar, y genera un
   cambios-arbol.json (usuario «IA», estado «pendiente») que se aplica después con «Importar cambios».
   No toca el árbol, ni Drive, ni las fotos. Reglas (las del manual del archivo de cambios):
   · IDs nuevos en huecos libres a partir de 30000, sin repetir y sin cambiar luego.
   · Nadie aislado: toda ficha nueva queda enlazada por padre, madre o cónyuge a una ficha que ya existe, directamente o
     a través de otras fichas nuevas. Los grupos del GEDCOM que no tocan ninguna persona del árbol NO se crean (v.10).
   · Sin pisar nada: en fichas que ya existen solo se rellenan campos vacíos; las REVISADA no se tocan.
   · Orden del archivo: primero crear, después editar. */
var IMPGED_VERSION='2026.12.13.10';
var IG_MIN_ID=40000;
var IG_PARTICULAS={de:1,del:1,la:1,las:1,los:1,el:1,da:1,"do":1,das:1,dos:1,di:1,van:1,von:1,der:1};
var IG_PREF_UNIDAD={san:1,santa:1,santo:1,sao:1};
var IG_MES={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,SET:9,OCT:10,NOV:11,DEC:12,ENE:1,ABR:4,AGO:8,DIC:12};
var IG_ESTADO={ged:null,res:null,nombre:'',filtro:'todas',pag:0,busca:'',plan:null,tamPag:50};
var IG_IGNORAR_CAMPOS=['FOTO','FOTO_FECHA','TIENEFOTO','ANOCALC','ANOCALC_MOTIVO','ANOCALC_DISTANCIA','FechaEdicion','LUGARCALC','LUGARCALC_CONFIANZA','LUGARCALC_MOTIVO'];

/* ---------- utilidades ---------- */
function igEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function igNorm(s){var x=String(s==null?'':s);try{x=x.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}return x.toLowerCase().replace(/[^a-z0-9 ]/g,' ');}
function igTokens(s){return igNorm(s).split(/\s+/).filter(Boolean);}
function igSinPart(tk){return tk.filter(function(t){return !IG_PARTICULAS[t]&&t!=='y'&&t!=='e';});}
function igCaso(s){s=String(s||'').trim();if(!s)return s;if(s===s.toUpperCase()&&s!==s.toLowerCase()){return s.toLowerCase().split(/(\s+)/).map(function(w,i){if(/^\s+$/.test(w))return w;return (i>0&&IG_PARTICULAS[igNorm(w).trim()])?w:w.charAt(0).toUpperCase()+w.slice(1);}).join('');}return s;}
function igInt(v){if(v===null||v===undefined||v==='')return null;var n=parseInt(String(v).match(/\d{1,4}/)?String(v).match(/\d{1,4}/)[0]:'',10);return isNaN(n)?null:n;}

/* ---------- lectura del archivo ---------- */
function igDecodificar(buf){
  var u=new Uint8Array(buf),enc='utf-8',off=0,aviso='';
  if(u[0]===0xEF&&u[1]===0xBB&&u[2]===0xBF){off=3;}
  else if(u[0]===0xFF&&u[1]===0xFE){enc='utf-16le';off=2;}
  else if(u[0]===0xFE&&u[1]===0xFF){enc='utf-16be';off=2;}
  var texto;
  try{texto=new TextDecoder(enc,{fatal:true}).decode(u.subarray(off));}
  catch(e){enc='windows-1252';texto=new TextDecoder('windows-1252').decode(u.subarray(off));aviso='El archivo no está en UTF-8; se ha leído como Windows-1252 (ANSI). Revisa los acentos.';}
  if(/^\s*1\s+CHAR\s+ANSEL\b/mi.test(texto.slice(0,3000)))aviso='El archivo declara codificación ANSEL: los acentos pueden salir mal. Si es así, expórtalo desde el programa de origen en UTF-8.';
  return {texto:texto,codificacion:enc,aviso:aviso};
}
function igParsear(texto){
  var lineas=String(texto).replace(/^\uFEFF/,'').split(/\r\n|\n|\r/);
  var raiz={nivel:-1,hijos:[]},pila=[raiz],ult=null,malas=0;
  var re=/^\s*(\d+)\s+(?:(@[^@\s]+@)\s+)?([A-Za-z0-9_]+)(?:\s(.*))?$/;
  lineas.forEach(function(l){
    if(!l.trim())return;
    var m=re.exec(l);if(!m){malas++;return;}
    var niv=parseInt(m[1],10),xref=m[2]||'',tag=m[3].toUpperCase(),val=(m[4]===undefined?'':m[4]);
    if(tag==='CONC'&&ult){ult.val+=val.replace(/@@/g,'@');return;}
    if(tag==='CONT'&&ult){ult.val+='\n'+val.replace(/@@/g,'@');return;}
    while(pila.length>1&&pila[pila.length-1].nivel>=niv)pila.pop();
    var nodo={nivel:niv,tag:tag,xref:xref,val:val.replace(/@@/g,'@'),hijos:[]};
    pila[pila.length-1].hijos.push(nodo);pila.push(nodo);ult=nodo;
  });
  return {raiz:raiz,malas:malas};
}
function igH(n,tag){if(!n)return null;for(var i=0;i<n.hijos.length;i++)if(n.hijos[i].tag===tag)return n.hijos[i];return null;}
function igHs(n,tag){return n?n.hijos.filter(function(h){return h.tag===tag;}):[];}
function igV(n,tag){var h=igH(n,tag);return h?h.val:'';}

/* Fechas GEDCOM → {d,m,a,tipo,texto,usar,aprox}. «usar» = se puede escribir en los campos NACD/NACM/NACA. */
function igFecha(s){
  var r={d:null,m:null,a:null,tipo:'',texto:String(s||'').trim(),usar:false,aprox:false};
  if(!r.texto)return r;
  var x=r.texto.toUpperCase().replace(/@#D[A-Z ]+@\s*/g,'');
  var p=/^(ABT|ABOUT|CAL|EST|BEF|AFT|FROM|TO|BET|INT)\b\s*/.exec(x);
  if(p){r.tipo=p[1];x=x.slice(p[0].length);}
  if(r.tipo==='BET'||r.tipo==='FROM')x=x.split(/\s+(?:AND|TO)\s+/)[0];
  if(r.tipo==='INT')x=x.replace(/\(.*\)/,'');
  x=x.trim();
  var m=/^(?:(\d{1,2})\s+)?(?:([A-Z]{3,})\s+)?(\d{3,4})(?:\/\d{2,4})?$/.exec(x);
  if(!m)return r;
  var d=m[1]?parseInt(m[1],10):null,mm=null,a=parseInt(m[3],10);
  if(m[2]){mm=IG_MES[m[2].slice(0,3)]||null;if(!mm)return r;}
  if(d&&!mm)return r;
  if(d&&(d<1||d>[31,29,31,30,31,30,31,31,30,31,30,31][mm-1]))return r;
  r.d=d;r.m=mm;r.a=a;
  r.aprox=(r.tipo==='ABT'||r.tipo==='ABOUT'||r.tipo==='CAL'||r.tipo==='EST');
  r.usar=(r.tipo===''||r.aprox);
  return r;
}
function igFechaTexto(f){if(!f||!f.a)return '';if(f.d&&f.m)return f.d+'/'+f.m+'/'+f.a;if(f.m)return f.m+'/'+f.a;return String(f.a);}

/* Apellidos: «de la Cierva y Osorio de Moscoso» → ['de la Cierva','Osorio de Moscoso'] */
function igUnidades(s){
  var toks=String(s||'').replace(/[,;]/g,' ').split(/\s+/).filter(Boolean),us=[],pend=[];
  toks.forEach(function(t){
    var l=igNorm(t).trim();
    if((l==='y'||l==='e')&&!pend.length)return;
    if(IG_PARTICULAS[l]||IG_PREF_UNIDAD[l]){pend.push(t);return;}
    us.push(pend.concat([t]).join(' '));pend=[];
  });
  if(pend.length){if(us.length)us[us.length-1]+=' '+pend.join(' ');else us.push(pend.join(' '));}
  return us;
}

/* Lee todo el GEDCOM y devuelve el modelo: indis (por @xref@), fams, orden, avisos. */
function igLeerGedcom(texto,nombreArchivo){
  var ps=igParsear(texto),raiz=ps.raiz;
  var res={indis:{},fams:{},orden:[],famOrden:[],avisos:[],version:'',malas:ps.malas,archivo:nombreArchivo||'',adoptivos:0,sinNombre:0};
  var notas={};
  raiz.hijos.forEach(function(n){if((n.tag==='SNOTE'||n.tag==='NOTE')&&n.xref)notas[n.xref]=n.val;});
  var head=igH(raiz,'HEAD');if(head){var g=igH(head,'GEDC');res.version=igV(g,'VERS');}
  var pedi={};
  raiz.hijos.forEach(function(n){
    if(n.tag==='INDI'&&n.xref){
      igHs(n,'FAMC').forEach(function(fc){var pd=igV(fc,'PEDI').toLowerCase();if(!pedi[n.xref])pedi[n.xref]={};pedi[n.xref][fc.val]=pd;});
      var gp=igPersona(n,notas,nombreArchivo);res.indis[n.xref]=gp;res.orden.push(n.xref);
    }
    else if(n.tag==='FAM'&&n.xref){
      var f={xref:n.xref,husb:igV(n,'HUSB'),wife:igV(n,'WIFE'),chil:igHs(n,'CHIL').map(function(c){return c.val;}),marr:{fecha:igFecha(igV(igH(n,'MARR'),'DATE')),lugar:igV(igH(n,'MARR'),'PLAC')}};
      res.fams[n.xref]=f;res.famOrden.push(n.xref);
    }
  });
  Object.keys(res.indis).forEach(function(x){var gp=res.indis[x];gp.padreX='';gp.madreX='';gp.famNac='';gp.parejas=[];});
  /* padres: FAM.CHIL manda; adoptivos y de acogida se dejan fuera */
  res.famOrden.forEach(function(fx){
    var f=res.fams[fx];
    ['husb','wife'].forEach(function(k){if(f[k]&&!res.indis[f[k]]){f[k]='';}});
    f.chil=f.chil.filter(function(c){return res.indis[c];});
    f.chil.forEach(function(c){
      var gc=res.indis[c],pd=(pedi[c]&&pedi[c][fx])||'';
      if(pd&&pd!=='birth'){res.adoptivos++;return;}
      if(gc.famNac&&gc.famNac!==fx){res.avisos.push('«'+igNombreGp(gc)+'» ('+c+') figura como hijo/a de dos familias; se usa la primera ('+gc.famNac+').');return;}
      gc.famNac=fx;
    });
    /* roles del padre y de la madre de esta familia */
    var rol={};
    [['husb',f.husb],['wife',f.wife]].forEach(function(par){
      var p=par[1];if(!p)return;var sx=res.indis[p].sexo;
      if(!sx){res.indis[p].sexo=(par[0]==='husb'?'Hombre':'Mujer');res.indis[p].sexoDeducido=true;sx=res.indis[p].sexo;}
      var r=(sx==='Mujer')?'MADRE':'PADRE';
      if(rol[r]){res.avisos.push('Familia '+fx+': dos '+(r==='PADRE'?'padres':'madres')+'; solo se usa el primero.');return;}
      rol[r]=p;
    });
    f.rolPadre=rol.PADRE||'';f.rolMadre=rol.MADRE||'';
    f.chil.forEach(function(c){var gc=res.indis[c];if(gc.famNac===fx){gc.padreX=f.rolPadre;gc.madreX=f.rolMadre;}});
    [f.husb,f.wife].forEach(function(p){if(p&&res.indis[p].parejas.indexOf(fx)<0)res.indis[p].parejas.push(fx);});
  });
  return res;
}
function igNombreGp(gp){return [gp.nombre,gp.ap1,gp.ap2].filter(Boolean).join(' ')||'(sin nombre)';}
function igPersona(n,notas,archivo){
  var nm=igH(n,'NAME'),given='',surn='';
  if(nm){
    var raw=nm.val||'',m=/^([^\/]*)\/([^\/]*)\/?(.*)$/.exec(raw);
    if(m){given=m[1].trim();surn=m[2].trim();}else given=raw.trim();
    var g=igV(nm,'GIVN'),s=igV(nm,'SURN');if(g)given=g;if(s)surn=s;
  }
  /* valores prohibidos: nada de Unknown, ?, paréntesis ni guiones */
  function limpio(t){return String(t||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\b(unknown|desconocid[oa]|sin nombre|n\.?n\.?|n\/a)\b|[?"…]/gi,' ').replace(/[-–—.]{2,}|[-–—]/g,' ').replace(/\s+/g,' ').trim();}
  surn=limpio(surn);given=igCaso(limpio(given));
  var un=igUnidades(igCaso(surn)),ap1=un[0]||'',ap2=un.slice(1).join(' ');
  var sx=igV(n,'SEX').toUpperCase().charAt(0),sexo=sx==='M'?'Hombre':(sx==='F'?'Mujer':'');
  var bi=igH(n,'BIRT'),de=igH(n,'DEAT');
  var gp={xref:n.xref,nombre:given,ap1:ap1,ap2:ap2,surnFull:igCaso(surn).replace(/[,;]/g,' ').replace(/\s+/g,' ').trim(),sexo:sexo,sexoDeducido:false,
    nac:igFecha(igV(bi,'DATE')),lugarNac:igV(bi,'PLAC'),def:igFecha(igV(de,'DATE')),lugarDef:igV(de,'PLAC'),fallecido:!!de,obs:[],fsid:igV(n,'_FSFTID').trim()};
  var obs=gp.obs;
  function nota(etq,nodo,tag){var h=igH(nodo,tag);if(!h)return;var f=igV(h,'DATE'),l=igV(h,'PLAC');if(f||l)obs.push(etq+' (GEDCOM): '+[f,l].filter(Boolean).join(', ')+'.');}
  if(gp.nac.texto&&!gp.nac.usar)obs.push('Nacimiento (GEDCOM): '+gp.nac.texto+'.');
  else if(gp.nac.aprox)obs.push('Nacimiento aproximado en el GEDCOM: '+gp.nac.texto+'.');
  if(gp.def.texto&&!gp.def.usar)obs.push('Defunción (GEDCOM): '+gp.def.texto+'.');
  else if(gp.def.aprox)obs.push('Defunción aproximada en el GEDCOM: '+gp.def.texto+'.');
  nota('Bautizo',n,'BAPM');nota('Bautizo',n,'CHR');nota('Entierro',n,'BURI');
  igHs(n,'OCCU').forEach(function(o){if(o.val)obs.push('Oficio: '+o.val+'.');});
  igHs(n,'NOTE').forEach(function(o){var v=o.val;if(/^@[^@]+@$/.test(v))v=notas[v]||'';v=String(v).trim();if(v)obs.push(v);});
  var h=new Date(),hoy=h.getFullYear()+'-'+('0'+(h.getMonth()+1)).slice(-2)+'-'+('0'+h.getDate()).slice(-2);
  gp.lote='GED_'+String(archivo||'archivo').replace(/\.ged$/i,'').replace(/[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñ]+/g,'')+'_'+h.getFullYear()+' el '+hoy+'; ID en GED: '+n.xref.replace(/@/g,'');
  gp.obsOrigen='Importado de '+gp.lote+(gp.fsid?'; FamilySearch: '+gp.fsid:'');
  return gp;
}

/* ---------- cotejo con el árbol ---------- */
function igClaveGp(surn,given){var s=igSinPart(igTokens(surn))[0]||'',g=igTokens(given)[0]||'';return (s&&g)?s+'|'+g:'';}
function igIndiceArbol(D){
  var porClave={},hijos={},PIx={},cache={};
  for(var i=0;i<D.length;i++){
    var p=D[i];if(!p||p.ID==null)continue;var id=String(p.ID);PIx[id]=p;
    var k=igClaveGp(p.APELLIDO1||p.APELLIDO2||'',p.NOMBRE||'');
    if(k){(porClave[k]||(porClave[k]=[])).push(p);}
    if(p.PADRE){(hijos[String(p.PADRE)]||(hijos[String(p.PADRE)]=[])).push(id);}
    if(p.MADRE){(hijos[String(p.MADRE)]||(hijos[String(p.MADRE)]=[])).push(id);}
  }
  return {porClave:porClave,hijos:hijos,PI:PIx,cache:cache};
}
function igPuntuar(gp,tp,ix,asign,res){
  var s=0,r=[];
  if(!gp._n)gp._n={st:igSinPart(igTokens(gp.surnFull)),gt:igTokens(gp.nombre)};
  var ct=ix.cache[tp.ID];if(!ct)ct=ix.cache[tp.ID]={sf:igSinPart(igTokens((tp.APELLIDO1||'')+' '+(tp.APELLIDO2||''))),s1:igSinPart(igTokens(tp.APELLIDO1||tp.APELLIDO2||'')),tt:igTokens(tp.NOMBRE||'')};
  var sf=gp._n.st.join(' '),tf=ct.sf.join(' ');
  if(sf&&sf===tf){s+=2;r.push('apellidos iguales');}
  else if(gp._n.st[0]===ct.s1[0]){s+=1;r.push('primer apellido igual');}
  else return {s:-99,r:['apellidos distintos']};
  var gt=gp._n.gt,tt=ct.tt;
  if(gt[0]!==tt[0])return {s:-99,r:['nombre distinto']};
  if(gt[1]&&tt[1]&&gt[1]!==tt[1]){s-=3;r.push('segundo nombre distinto');}
  else if(gt.length===tt.length&&gt.join(' ')===tt.join(' ')){s+=1.5;r.push('nombre completo igual');}
  else{s+=0.5;r.push('primer nombre igual');}
  var sxT=tp.SEXO||'';if(gp.sexo&&sxT&&gp.sexo!==sxT)return {s:-99,r:['sexo distinto']};
  var ya=gp.nac.a,yb=igInt(tp.NACA);
  if(ya&&yb){var d=Math.abs(ya-yb);if(d===0){s+=3;r.push('mismo año de nacimiento');}else if(d===1){s+=2;r.push('nacimiento ±1');}else if(d===2){s+=1;r.push('nacimiento ±2');}else if(d<=5){s-=2;r.push('nacimiento distinto ('+ya+' / '+yb+')');}else return {s:-99,r:['nacimiento muy distinto']};}
  var da=gp.def.a,db=igInt(tp.DEFA);
  if(da&&db){var e=Math.abs(da-db);if(e===0){s+=2;r.push('mismo año de defunción');}else if(e<=2){s+=1;r.push('defunción ±2');}else if(e<=8){s-=3;r.push('defunción distinta');}else return {s:-99,r:['defunción muy distinta']};}
  if(gp.lugarNac&&tp.LUGARNAC){var a1=igTokens(gp.lugarNac).filter(function(t){return t.length>3;}),a2=igTokens(tp.LUGARNAC);if(a1.some(function(t){return a2.indexOf(t)>=0;})){s+=1;r.push('mismo lugar de nacimiento');}}
  /* parentesco ya reconocido en rondas anteriores */
  if(gp.padreX&&asign[gp.padreX]){if(String(tp.PADRE||'')===asign[gp.padreX]){s+=3;r.push('mismo padre');}else if(tp.PADRE){s-=2;r.push('padre distinto');}}
  if(gp.madreX&&asign[gp.madreX]){if(String(tp.MADRE||'')===asign[gp.madreX]){s+=3;r.push('misma madre');}else if(tp.MADRE){s-=2;r.push('madre distinta');}}
  var cony=0;
  gp.parejas.forEach(function(fx){var f=res.fams[fx],o=(f.husb===gp.xref)?f.wife:f.husb;if(o&&asign[o]){for(var n=1;n<=6;n++){if(String(tp['M'+n]||'')===asign[o]){cony+=3;break;}}}});
  if(cony){s+=Math.min(cony,3);r.push('mismo cónyuge');}
  var hij=0;
  gp.parejas.forEach(function(fx){res.fams[fx].chil.forEach(function(c){if(asign[c]){var h=ix.PI[asign[c]];if(h&&(String(h.PADRE||'')===String(tp.ID)||String(h.MADRE||'')===String(tp.ID)))hij+=2;}});});
  if(hij){s+=Math.min(hij,6);r.push('mismos hijos');}
  return {s:s,r:r};
}
/* Recorre el parentesco a la vez en el GEDCOM y en el árbol: desde cada persona reconocida se reconocen
   sus padres, cónyuges e hijos, aunque les falten fechas o apellidos. */
function igPropagar(res,ix,clas){
  var usado={},cola=[];
  res.orden.forEach(function(x){if(clas[x].estado==='existe'){usado[clas[x].id]=x;cola.push(x);}});
  function vale(x,tp){
    var gp=res.indis[x],a=igTokens(gp.nombre),b=igTokens(tp.NOMBRE||'');
    if(!a.length||!b.length||(a[0]!==b[0]))return false;
    if(gp.sexo&&tp.SEXO&&gp.sexo!==tp.SEXO)return false;
    var s=igSinPart(igTokens(gp.surnFull))[0],t=igSinPart(igTokens(tp.APELLIDO1||''))[0];
    if(s&&t&&s!==t)return false;
    return igMismo(gp,tp)&&!igContradice(gp,tp,res,ix.PI);
  }
  function probar(gx,ids){
    gx.forEach(function(x){
      if(!x||!res.indis[x]||clas[x].estado==='existe')return;
      var ok=ids.filter(function(id){return id&&ix.PI[id]&&!usado[id]&&vale(x,ix.PI[id]);});
      if(ok.length!==1)return;
      var id=String(ok[0]);clas[x].estado='existe';clas[x].id=id;usado[id]=x;cola.push(x);
      clas[x].cand=[{id:id,s:6,r:['reconocida por parentesco']}].concat((clas[x].cand||[]).filter(function(c){return c.id!==id;})).slice(0,4);
    });
  }
  var hijos={};
  Object.keys(ix.PI).forEach(function(id){var p=ix.PI[id];[p.PADRE,p.MADRE].forEach(function(q){if(q)(hijos[q]||(hijos[q]=[])).push(id);});});
  while(cola.length){
    var x=cola.shift(),gp=res.indis[x],tp=ix.PI[clas[x].id];if(!tp)continue;
    probar([gp.padreX],[String(tp.PADRE||'')]);probar([gp.madreX],[String(tp.MADRE||'')]);
    var cony=[1,2,3,4,5,6].map(function(n){return String(tp['M'+n]||'');});
    gp.parejas.forEach(function(fx){var f=res.fams[fx];probar([f.husb===x?f.wife:f.husb],cony);probar(f.chil,hijos[clas[x].id]||[]);});
  }
}
function igMismo(gp,tp){
  if(!gp||!tp)return false;
  var a=igTokens(gp.nombre)[0],b=igTokens(tp.NOMBRE||'')[0],x=igSinPart(igTokens(gp.surnFull))[0],y=igSinPart(igTokens(tp.APELLIDO1||''))[0],n=igInt(tp.NACA);
  return !!a&&a===b&&!(x&&y&&x!==y)&&!(gp.sexo&&tp.SEXO&&gp.sexo!==tp.SEXO)&&!(gp.nac.a&&n&&Math.abs(gp.nac.a-n)>2);
}
/* C: cero contradicciones en padres y cónyuges */
function igContradice(gp,tp,res,PI){
  function otro(px,id){var g=res.indis[px],t=PI[id];return !!(g&&t&&g.nombre&&t.NOMBRE&&igTokens(g.nombre)[0]!==igTokens(t.NOMBRE)[0]);}
  if(otro(gp.padreX,tp.PADRE))return 'padre distinto';
  if(otro(gp.madreX,tp.MADRE))return 'madre distinta';
  var mios=[1,2,3,4,5,6].map(function(n){return PI[tp['M'+n]];}).filter(Boolean);
  var suyos=gp.parejas.map(function(fx){var f=res.fams[fx];return res.indis[f.husb===gp.xref?f.wife:f.husb];}).filter(Boolean);
  if(mios.length&&suyos.length&&!suyos.some(function(g){return mios.some(function(t){return igMismo(g,t);});}))return 'cónyuge distinto';
  return '';
}
/* A + B + C: nombre y año nunca bastan */
function igPrueba(gp,tp,res,PI,hijos){
  if(gp.fsid&&String(tp.OBSERVACIONES||'').indexOf(gp.fsid)>=0)return 'mismo ID de FamilySearch';
  if(!igMismo(gp,tp)||igContradice(gp,tp,res,PI))return '';
  if(igMismo(res.indis[gp.padreX],PI[tp.PADRE])&&igMismo(res.indis[gp.madreX],PI[tp.MADRE]))return 'mismos padres';
  var ok=gp.parejas.some(function(fx){var f=res.fams[fx],c=res.indis[f.husb===gp.xref?f.wife:f.husb];
    return [1,2,3,4,5,6].some(function(n){return igMismo(c,PI[tp['M'+n]]);})&&f.chil.some(function(h){return (hijos[tp.ID]||[]).some(function(id){return igMismo(res.indis[h],PI[id]);});});});
  return ok?'mismo cónyuge e hijo':'';
}
function igClasificar(res,D){
  var ix=igIndiceArbol(D),asign={},clas={},ronda=0,cambios=1;
  while(cambios&&ronda<6){
    cambios=0;ronda++;
    var nuevo={},usado={};
    res.orden.forEach(function(x){
      var gp=res.indis[x];
      if(ronda>1&&clas[x]&&!gp.padreX&&!gp.madreX&&!gp.parejas.length)return;/* sin parentesco: el resultado no cambia */
      var k=igClaveGp(gp.surnFull,gp.nombre),cands=k?(ix.porClave[k]||[]):[],lista=[];
      if(cands.length>400)cands=cands.slice(0,400);
      cands.forEach(function(tp){var q=igPuntuar(gp,tp,ix,asign,res);if(q.s>=1)lista.push({id:String(tp.ID),s:q.s,r:q.r});});
      lista.sort(function(a,b){return b.s-a.s;});
      var mejor=lista[0],seg=lista[1];
      var c={estado:'nueva',id:'',score:0,cand:lista.slice(0,4)};
      if(mejor){
        c.score=mejor.s;
        if(mejor.s>=6&&(!seg||seg.s<=mejor.s-2)){c.estado='existe';c.id=mejor.id;}
        else if(mejor.s>=3)c.estado='dudosa';
      }
      clas[x]=c;
    });
    /* una ficha del árbol solo puede corresponder a una del GEDCOM: gana la de mayor puntuación */
    res.orden.forEach(function(x){var c=clas[x];if(c.estado!=='existe')return;var o=usado[c.id];if(!o){usado[c.id]=x;return;}
      if(clas[o].score>=c.score){c.estado='dudosa';c.id='';}else{clas[o].estado='dudosa';clas[o].id='';usado[c.id]=x;}});
    res.orden.forEach(function(x){var c=clas[x];if(c.estado==='existe'){nuevo[x]=c.id;}});
    Object.keys(nuevo).forEach(function(x){if(asign[x]!==nuevo[x])cambios++;});
    Object.keys(asign).forEach(function(x){if(nuevo[x]!==asign[x])cambios++;});
    asign=nuevo;
  }
  res.clas=clas;res.indice=ix;
  var hijos={},porFs={},usadas={};
  D.forEach(function(p){
    [p.PADRE,p.MADRE].forEach(function(q){if(q)(hijos[q]||(hijos[q]=[])).push(p.ID);});
    (String(p.OBSERVACIONES||'').match(/FamilySearch:\s*[A-Z0-9]{4}-[A-Z0-9]{3,4}/g)||[]).forEach(function(m){porFs[m.split(':')[1].trim()]=p;});
  });
  res.orden.forEach(function(x){
    var c=clas[x],gp=res.indis[x],prueba='',elegido=null;
    var lista=(porFs[gp.fsid]?[porFs[gp.fsid]]:[]).concat((c.cand||[]).map(function(k){return ix.PI[k.id];}));
    lista.some(function(tp){if(tp&&!usadas[tp.ID]){prueba=igPrueba(gp,tp,res,ix.PI,hijos);if(prueba)elegido=tp;}return !!prueba;});
    if(elegido){usadas[elegido.ID]=1;c.estado='existe';c.id=String(elegido.ID);c.cand=[{id:c.id,s:9,r:[prueba]}].concat((c.cand||[]).filter(function(k){return k.id!==c.id;})).slice(0,4);}
    else if(c.estado==='existe'){c.estado='dudosa';c.id='';}
  });
  igPropagar(res,ix,clas);
  res.dec={};
  res.orden.forEach(function(x){var c=clas[x];res.dec[x]=c.estado==='existe'?('v:'+c.id):'crear';});
  return res;
}

/* ---------- plan: qué se crea, qué se edita ---------- */
function igPlantilla(id){
  var o={ID:id,APROX:'',MotivoAprox:'',NoVISIBLE:'',APELLIDO1:'',APELLIDO2:'',NOMBRE:'',PADRE:'',MADRE:'',LUGARNAC:'',LUGARDEF:'',OBSERVACIONES:'',SEXO:'',FechaEdicion:'',NACD:null,NACM:null,NACA:null,DEFD:null,DEFM:null,DEFA:null};
  for(var n=1;n<=6;n++){o['M'+n]='';o['MF'+n]='';o['ML'+n]='';}
  o.FALLECIDO='';o.FOTO='';o.FOTO_FECHA='';o.ANOCALC='';o.ANOCALC_MOTIVO='';o.ANOCALC_DISTANCIA='';o.ETIQUETAS='';o.LUGARCALC='';o.LUGARCALC_CONFIANZA='';o.LUGARCALC_MOTIVO='';
  return o;
}
function igVacio(v){return v===null||v===undefined||v==='';}
function igAplicar(res,PI,L,Cr){
  var S={},edges=[],av=[],bloq={};
  function enJuego(x){return !!(L[x]||Cr[x]);}
  function ref(x){return L[x]||('N:'+x);}
  function estado(x){if(!S[x])S[x]={ed:{},base:L[x]?PI[L[x]]:null};return S[x];}
  function leer(x,c){var s=estado(x);if(c in s.ed)return s.ed[c];return s.base?s.base[c]:'';}
  function poner(x,c,v){estado(x).ed[c]=v;}
  function sexoDe(x){var b=L[x]?PI[L[x]]:null;return (b&&b.SEXO)||res.indis[x].sexo||'';}
  function nom(x){var b=L[x]?PI[L[x]]:null;return b?[b.NOMBRE,b.APELLIDO1,b.APELLIDO2].filter(Boolean).join(' ')+' (ID '+b.ID+')':igNombreGp(res.indis[x]);}
  Object.keys(L).forEach(function(x){var b=PI[L[x]];if(b&&b.REVISADA==='1'){bloq[x]=true;}});
  /* datos propios */
  res.orden.forEach(function(x){
    if(!enJuego(x))return;var gp=res.indis[x],creada=!!Cr[x];
    if(!creada&&bloq[x])return;
    function pon(c,v){if(creada){poner(x,c,v);}else if(!igVacio(v)&&igVacio(leer(x,c))){poner(x,c,v);}}
    if(creada){pon('NOMBRE',gp.nombre);pon('APELLIDO1',gp.ap1);pon('APELLIDO2',gp.ap2);}
    if(gp.sexo)pon('SEXO',gp.sexo);
    if(gp.nac.usar&&!gp.nac.aprox&&gp.nac.m&&!creada&&igInt(leer(x,'NACA'))===gp.nac.a&&igVacio(leer(x,'NACM'))){
      poner(x,'NACM',gp.nac.m);if(gp.nac.d&&igVacio(leer(x,'NACD')))poner(x,'NACD',gp.nac.d);}
    else if(gp.nac.usar&&(creada||igVacio(leer(x,'NACA')))){
      if(creada||igVacio(leer(x,'NACD')))pon('NACD',gp.nac.m?gp.nac.d:null);
      if(creada||igVacio(leer(x,'NACM')))pon('NACM',gp.nac.m);
      pon('NACA',gp.nac.a);}
    if(gp.lugarNac)pon('LUGARNAC',gp.lugarNac);
    if(gp.def.usar&&!gp.def.aprox&&gp.def.m&&!creada&&igInt(leer(x,'DEFA'))===gp.def.a&&igVacio(leer(x,'DEFM'))){
      poner(x,'DEFM',gp.def.m);if(gp.def.d&&igVacio(leer(x,'DEFD')))poner(x,'DEFD',gp.def.d);}
    else if(gp.def.usar&&(creada||igVacio(leer(x,'DEFA')))){
      if(creada||igVacio(leer(x,'DEFD')))pon('DEFD',gp.def.m?gp.def.d:null);
      if(creada||igVacio(leer(x,'DEFM')))pon('DEFM',gp.def.m);
      pon('DEFA',gp.def.a);}
    if(gp.lugarDef)pon('LUGARDEF',gp.lugarDef);
    if(gp.fallecido&&igVacio(leer(x,'FALLECIDO')))poner(x,'FALLECIDO','1');
    if(creada){
      var extra=[],m=res.indis[gp.madreX],d=(res.clas[x].cand||[])[0];
      if(!gp.ap2&&m&&m.ap1&&gp.ap1){poner(x,'APELLIDO2',m.ap1);extra.push('Apellido 2 tomado de la madre');}
      if(d)extra.push('POSIBLE DUPLICADO de '+d.id+' (parecido sin prueba de parentesco)');
      poner(x,'OBSERVACIONES',[gp.obsOrigen].concat(extra,gp.obs).join('; '));}
  });
  /* padres e hijos */
  res.orden.forEach(function(x){
    if(!enJuego(x))return;var gp=res.indis[x];
    [['PADRE',gp.padreX],['MADRE',gp.madreX]].forEach(function(r){
      var rol=r[0],px=r[1];if(!px||!enJuego(px))return;
      var sp=sexoDe(px);if((rol==='PADRE'&&sp==='Mujer')||(rol==='MADRE'&&sp==='Hombre')){av.push('Se omite el enlace '+rol.toLowerCase()+' de '+nom(x)+': '+nom(px)+' consta con el sexo contrario.');return;}
      var an=function(y){return (L[y]?igInt(PI[L[y]].NACA):null)||res.indis[y].nac.a;},ah=an(x),ap=an(px);
      if(ah&&ap&&(ah-ap<14||ah-ap>(rol==='PADRE'?70:55))){av.push('Fuera de límites de edad, no se enlaza '+rol.toLowerCase()+' de '+nom(x)+': '+nom(px)+'.');return;}
      var cur=leer(x,rol),objetivo=ref(px);
      if(!igVacio(cur)&&(cur===objetivo||String(cur)===String(L[px]||''))){edges.push([x,px]);return;}
      if(igVacio(cur)){if(bloq[x]){av.push('No se completa '+rol.toLowerCase()+' de '+nom(x)+': la ficha está REVISADA.');return;}poner(x,rol,objetivo);edges.push([x,px]);return;}
      av.push('Conflicto: '+nom(x)+' ya tiene '+rol.toLowerCase()+' (ID '+cur+') distinto del que da el GEDCOM; no se cambia.');
    });
  });
  /* matrimonios */
  function hueco(x,o){for(var n=1;n<=6;n++){var v=leer(x,'M'+n);if(!igVacio(v)&&(v===ref(o)||String(v)===String(L[o]||'')))return {n:n,ya:true};}for(var m=1;m<=6;m++){if(igVacio(leer(x,'M'+m)))return {n:m,ya:false};}return null;}
  res.famOrden.forEach(function(fx){
    var f=res.fams[fx],h=f.husb,w=f.wife;if(!h||!w||!enJuego(h)||!enJuego(w))return;
    var sh=sexoDe(h),sw=sexoDe(w);if(sh&&sw&&sh===sw){av.push('Pareja del mismo sexo omitida: '+nom(h)+' y '+nom(w)+'.');return;}
    var a=hueco(h,w),b=hueco(w,h);
    if(!a||!b){av.push('Sin hueco libre (M1–M6) para el matrimonio de '+nom(h)+' y '+nom(w)+'.');return;}
    if(!(a.ya&&b.ya)&&(bloq[h]||bloq[w])){av.push('No se añade el matrimonio de '+nom(h)+' y '+nom(w)+': una de las fichas está REVISADA.');return;}
    function esc(x,s,o){if(s.ya)return;poner(x,'M'+s.n,ref(o));if(f.marr.fecha&&f.marr.fecha.a)poner(x,'MF'+s.n,igFechaTexto(f.marr.fecha));else if(f.marr.fecha&&f.marr.fecha.texto)poner(x,'MF'+s.n,f.marr.fecha.texto);if(f.marr.lugar)poner(x,'ML'+s.n,f.marr.lugar);}
    esc(h,a,w);esc(w,b,h);edges.push([h,w]);
  });
  /* conexión con el árbol: nadie aislado */
  var ady={};edges.forEach(function(e){(ady[e[0]]||(ady[e[0]]=[])).push(e[1]);(ady[e[1]]||(ady[e[1]]=[])).push(e[0]);});
  var vis={},cola=Object.keys(L);cola.forEach(function(x){vis[x]=1;});
  while(cola.length){var u=cola.pop();(ady[u]||[]).forEach(function(v){if(!vis[v]){vis[v]=1;cola.push(v);}});}
  return {S:S,edges:edges,av:av,alcanzado:vis,bloq:bloq};
}
var IG_RESERVA={reservados:[],tramos:[]};
function igIdsLibres(PI,n){
  var reserv={};
  try{if(typeof IDS_RESERVADOS_ARCHIVO!=='undefined'&&IDS_RESERVADOS_ARCHIVO){var r=IDS_RESERVADOS_ARCHIVO;
    if(Array.isArray(r))r.forEach(function(v){reserv[String(v)]=1;});else if(typeof r.forEach==='function'&&typeof r.has==='function')r.forEach(function(v){reserv[String(v)]=1;});else Object.keys(r).forEach(function(k){reserv[String(k)]=1;});}}catch(e){}
  reserv={};IG_RESERVA.reservados.forEach(function(v){reserv[v]=1;});
  var out=[],email=(typeof googleIdentidad!=='undefined'&&googleIdentidad&&googleIdentidad.email)||'';
  idsTramosDeEmail(email,IG_RESERVA.tramos).forEach(function(t){for(var k=t.desde;k<=t.hasta&&out.length<n;k++)if(!PI[k]&&!reserv[k])out.push(String(k));});
  /* sin tramo suficiente: bloque contiguo libre desde 40000 */
  if(out.length<n){out=[];for(var i=IG_MIN_ID;out.length<n;i++){var s=String(i);if(!PI[s]&&!reserv[s]&&!idsTramoQueContiene(s,IG_RESERVA.tramos))out.push(s);else out=[];}}
  return out;
}
function igPlan(res){
  var PI=res.indice.PI,dec=res.dec,avisos=[],L={},usados={},Cr={},aisladas=[],omitidas=[],vinc=[];
  res.orden.forEach(function(x){
    var d=dec[x];
    if(d&&d.indexOf('v:')===0){var id=d.slice(2);
      if(!PI[id]){avisos.push('«'+igNombreGp(res.indis[x])+'»: la ficha ID '+id+' ya no está en el árbol; se omite.');omitidas.push(x);return;}
      if(usados[id]){avisos.push('«'+igNombreGp(res.indis[x])+'» y «'+igNombreGp(res.indis[usados[id]])+'» apuntan a la misma ficha ID '+id+'; se omite la segunda.');omitidas.push(x);return;}
      usados[id]=x;L[x]=id;vinc.push(x);}
    else if(d==='crear')Cr[x]=1;
    else omitidas.push(x);
  });
  /* se respetan todos los enlaces del GEDCOM; solo se omite quien no tenga ninguno */
  var out=igAplicar(res,PI,L,Cr),enlazado={};
  out.edges.forEach(function(e){enlazado[e[0]]=1;enlazado[e[1]]=1;});
  Object.keys(Cr).forEach(function(x){if(!enlazado[x]){delete Cr[x];aisladas.push(x);}});
  /* REGLA (v.10): solo se crea quien queda conectado, por vía familiar, con una persona que YA está en el árbol
     (una ficha vinculada). Los grupos que solo se enlazan entre sí no se crean: van a «aisladas» y al informe. */
  var sinConexion=res.orden.filter(function(x){return Cr[x]&&!out.alcanzado[x];});
  if(sinConexion.length){
    sinConexion.forEach(function(x){delete Cr[x];aisladas.push(x);});
    out=igAplicar(res,PI,L,Cr);/* se recalculan enlaces y avisos sin esas personas */
  }
  var avTodos=out.av.slice();
  var multi=res.orden.filter(function(x){return (L[x]||Cr[x])&&res.indis[x].parejas.length>1;});
  if(multi.length)avTodos.push('Revisa cónyuges (2 o más): '+multi.map(function(x){return igNombreGp(res.indis[x]);}).join(', ')+'.');
  if(!vinc.length&&Object.keys(PI).length)avTodos.unshift('ATENCIÓN: nadie del GEDCOM se ha unido con seguridad a tu árbol. No importes hasta vincular a mano una persona ancla.');
  if(sinConexion.length)avTodos.unshift(sinConexion.length+' personas del GEDCOM NO se crean: su grupo familiar no toca ninguna persona de tu árbol. Para incluirlas, vincula a mano una de ellas con una ficha que ya tengas.');
  var creadas=res.orden.filter(function(x){return Cr[x];});
  var ids=igIdsLibres(PI,creadas.length);
  var idDe={};creadas.forEach(function(x,i){idDe[x]=ids[i];});
  function resolver(v){if(typeof v==='string'&&v.indexOf('N:')===0){var x=v.slice(2);return idDe[x]||'';}return v;}
  var ahora=new Date().toISOString(),cambios=[],num=0;
  function nuevoId(){num++;return 'ia-'+('0000'+num).slice(-4);}
  creadas.forEach(function(x){
    var gp=res.indis[x],f=igPlantilla(idDe[x]),ed=out.S[x]?out.S[x].ed:{};
    Object.keys(ed).forEach(function(c){f[c]=resolver(ed[c]);});
    var campos=[];Object.keys(f).forEach(function(c){if(IG_IGNORAR_CAMPOS.indexOf(c)>=0)return;campos.push({campo:c,antes:'',despues:f[c]});});
    var nombre=[f.NOMBRE,f.APELLIDO1,f.APELLIDO2].filter(Boolean).join(' ');
    cambios.push({id:nuevoId(),fecha:ahora,usuario:'IA',tipo:'crear',personaId:f.ID,personaNombre:nombre,campos:campos,descripcion:'IA creó '+nombre+' (ID '+f.ID+') desde el GEDCOM «'+(res.archivo||'')+'» ('+x+').',estado:'pendiente',actualizadoEn:ahora});
  });
  var editadas=[];
  vinc.forEach(function(x){
    var s=out.S[x];if(!s)return;var id=L[x],b=PI[id],campos=[];
    Object.keys(s.ed).forEach(function(c){var d=resolver(s.ed[c]),a=(b[c]===undefined||b[c]===null)?'':b[c];if(JSON.stringify(a)===JSON.stringify(d))return;campos.push({campo:c,antes:a,despues:d});});
    if(!campos.length)return;
    var antes=String(b.OBSERVACIONES||''),ya=campos.filter(function(c){return c.campo==='OBSERVACIONES';})[0];
    var nota=(antes?antes+'; ':'')+'Datos añadidos de '+res.indis[x].lote;
    if(ya)ya.despues=nota;else campos.push({campo:'OBSERVACIONES',antes:antes,despues:nota});
    var nombre=[b.NOMBRE,b.APELLIDO1,b.APELLIDO2].filter(Boolean).join(' ');
    var lista=campos.map(function(c){return c.campo;}).join(', ');
    cambios.push({id:nuevoId(),fecha:ahora,usuario:'IA',tipo:'editar',personaId:id,personaNombre:nombre,campos:campos,descripcion:'IA completó '+nombre+' (ID '+id+') con datos del GEDCOM: '+lista+'.',estado:'pendiente',actualizadoEn:ahora});
    editadas.push(x);
  });
  /* crear primero, editar después (el orden ya es ese) */
  var plan={L:L,idDe:idDe,creadas:creadas,editadas:editadas,vinculadas:vinc,aisladas:aisladas,sinConexion:sinConexion,omitidas:omitidas,avisos:avisos.concat(avTodos),cambios:cambios,
    archivo:{formato:'Libro de los Ancestros - registro de cambios',version:1,fecha:ahora,cambios:cambios}};
  var sinSexo=creadas.filter(function(x){return !res.indis[x].sexo;});
  if(sinSexo.length)plan.avisos.push(sinSexo.length+' ficha(s) nueva(s) sin sexo en el GEDCOM (la app lo pide al editarlas): '+sinSexo.slice(0,15).map(function(x){return igNombreGp(res.indis[x])+' (ID '+idDe[x]+')';}).join('; ')+(sinSexo.length>15?'…':'')+'.');
  var deducidos=creadas.filter(function(x){return res.indis[x].sexoDeducido;});
  if(deducidos.length)plan.avisos.push(deducidos.length+' ficha(s) nueva(s) con el sexo deducido de su papel de marido/mujer: '+deducidos.slice(0,15).map(function(x){return igNombreGp(res.indis[x])+' (ID '+idDe[x]+')';}).join('; ')+(deducidos.length>15?'…':'')+'.');
  plan.problemas=igValidar(plan.archivo,PI);
  return plan;
}
function igValidar(arch,PI){
  var pr=[],nuevos={},refer={};
  arch.cambios.forEach(function(c){if(c.tipo==='crear'){if(nuevos[c.personaId])pr.push('ID repetido: '+c.personaId);if(PI[c.personaId])pr.push('El ID '+c.personaId+' ya existe en el árbol');nuevos[c.personaId]=c;}});
  function existe(id){return !!(PI[id]||nuevos[id]);}
  arch.cambios.forEach(function(c){
    var f={};c.campos.forEach(function(k){f[k.campo]=k.despues;});
    ['PADRE','MADRE','M1','M2','M3','M4','M5','M6'].forEach(function(k){
      var v=f[k];if(igVacio(v))return;
      if(!existe(String(v)))pr.push('«'+c.personaNombre+'» apunta con '+k+' a un ID inexistente: '+v);
      if(String(v)===String(c.personaId))pr.push('«'+c.personaNombre+'» apunta a sí misma con '+k);
      refer[String(v)]=1;if(c.tipo==='crear')refer[String(c.personaId)]=1;
      if(c.tipo==='editar')refer[String(c.personaId)]=1;
    });
    if(String(f.PADRE||'')&&f.PADRE===f.MADRE)pr.push('«'+c.personaNombre+'» tiene el mismo padre y madre');
  });
  Object.keys(nuevos).forEach(function(id){if(!refer[id])pr.push('Ficha nueva aislada: '+nuevos[id].personaNombre+' (ID '+id+')');});
  return pr;
}
function igInforme(res,plan){
  var L=[];
  L.push('IMPORTACIÓN DE GEDCOM — informe (importador '+IMPGED_VERSION+')');
  L.push('Archivo: '+res.archivo+(res.version?'  (GEDCOM '+res.version+')':''));
  L.push('Personas en el GEDCOM: '+res.orden.length+' · familias: '+res.famOrden.length);
  L.push('Se crean: '+plan.creadas.length+' · se completan fichas existentes: '+plan.editadas.length+' · vinculadas con fichas existentes: '+plan.vinculadas.length+' · aisladas (no se crean): '+plan.aisladas.length+' · omitidas: '+plan.omitidas.length);
  if(res.adoptivos)L.push('Vínculos de adopción o acogida no importados: '+res.adoptivos);
  L.push('');
  L.push('FICHAS NUEVAS (ID — nombre — origen)');
  plan.creadas.forEach(function(x){L.push(plan.idDe[x]+' — '+igNombreGp(res.indis[x])+' — '+x);});
  L.push('');
  L.push('FICHAS EXISTENTES VINCULADAS (origen → ID)');
  plan.vinculadas.forEach(function(x){L.push(x+' → '+plan.L[x]+' — '+igNombreGp(res.indis[x])+(plan.editadas.indexOf(x)>=0?' (se completa)':''));});
  var sinEnlace=plan.aisladas.filter(function(x){return plan.sinConexion.indexOf(x)<0;});
  if(sinEnlace.length){L.push('');L.push('NO SE CREAN: sin ningún enlace familiar en el GEDCOM');sinEnlace.forEach(function(x){L.push(x+' — '+igNombreGp(res.indis[x]));});}
  if(plan.sinConexion.length){L.push('');L.push('NO SE CREAN: su grupo familiar no está conectado con ninguna persona de tu árbol');plan.sinConexion.forEach(function(x){L.push(x+' — '+igNombreGp(res.indis[x]));});}
  var dud=res.orden.filter(function(x){return res.clas[x].estado==='dudosa'&&res.dec[x]==='omitir';});
  if(dud.length){L.push('');L.push('DUDOSAS NO IMPORTADAS (parecidas a fichas existentes; decide a mano)');dud.forEach(function(x){var c=res.clas[x].cand[0];L.push(x+' — '+igNombreGp(res.indis[x])+(c?' ~ ID '+c.id+' ('+c.r.join(', ')+')':''));});}
  if(plan.avisos.length||res.avisos.length){L.push('');L.push('AVISOS');plan.avisos.concat(res.avisos).forEach(function(a){L.push('- '+a);});}
  if(plan.problemas.length){L.push('');L.push('PROBLEMAS DEL ARCHIVO (no se debe importar así)');plan.problemas.forEach(function(a){L.push('- '+a);});}
  return L.join('\n');
}

/* ---------- pantalla ---------- */
function igDescargar(nombre,texto,mime){
  var b=new Blob([texto],{type:mime||'text/plain;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=nombre;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);if(a.parentNode)a.parentNode.removeChild(a);},1500);
}
function igSello(){var d=new Date(),p=function(n){return ('0'+n).slice(-2);};return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());}
function igCargarArchivo(file){
  return file.arrayBuffer().then(function(buf){
    var dec=igDecodificar(buf);
    var res=igLeerGedcom(dec.texto,file.name);
    if(!res.orden.length)throw new Error('No se ha encontrado ninguna persona (INDI) en el archivo. ¿Es un GEDCOM?');
    res.aviso=dec.aviso;
    var arbol=(typeof D!=='undefined'&&D)?D:[];
    return new Promise(function(ok){setTimeout(function(){ok(igClasificar(res,arbol));},30);});
  }).then(async function(res){
    try{if(tokenDriveValido()){await exigirIdentidadGoogle();IG_RESERVA=await leerIdsReservadosDrive();}}catch(e){res.aviso=(res.aviso?res.aviso+' ':'')+'No se han podido leer los tramos de IDs de Drive.';}
    return res;
  }).then(function(res){IG_ESTADO.res=res;IG_ESTADO.filtro='todas';IG_ESTADO.pag=0;IG_ESTADO.busca='';igRecalcular();igPintar();});
}
function igRecalcular(){IG_ESTADO.plan=igPlan(IG_ESTADO.res);}
function igEstadoGp(x){
  var res=IG_ESTADO.res,plan=IG_ESTADO.plan,c=res.clas[x],d=res.dec[x];
  if(plan.aisladas.indexOf(x)>=0)return 'aislada';
  if(d==='crear')return 'crear';
  if(d&&d.indexOf('v:')===0)return 'vinc';
  return c.estado==='dudosa'?'dudosa':'omitida';
}
function igAnios(gp){var a=gp.nac.a||'',b=gp.def.a||'';return (a||b)?('('+(a||'?')+(b?'–'+b:'')+')'):'';}
function igFiltroOk(x,f,q){
  var res=IG_ESTADO.res,e=igEstadoGp(x),c=res.clas[x];
  if(f==='nuevas'&&c.estado!=='nueva')return false;
  if(f==='existen'&&c.estado!=='existe')return false;
  if(f==='dudosas'&&c.estado!=='dudosa')return false;
  if(f==='aisladas'&&e!=='aislada')return false;
  if(q){var t=igNorm(igNombreGp(res.indis[x])+' '+x);var w=igTokens(q);for(var i=0;i<w.length;i++)if(t.indexOf(w[i])<0)return false;}
  return true;
}
function igPintar(){
  var cont=document.getElementById('igCont'),est=document.getElementById('igEstado');if(!cont)return;
  var res=IG_ESTADO.res,plan=IG_ESTADO.plan;if(!res)return;
  var cnt={nueva:0,existe:0,dudosa:0};res.orden.forEach(function(x){cnt[res.clas[x].estado]++;});
  var h='<div class="hero"><h1>Importar GEDCOM</h1><p>Archivo <b>'+igEsc(res.archivo)+'</b>'+(res.version?' (GEDCOM '+igEsc(res.version)+')':'')+'. Se compara con tu árbol para no duplicar y se prepara un archivo de cambios que revisas y aplicas con «Importar cambios». No se toca nada del árbol en este paso.</p></div>';
  h+='<div class="ig-wrap">';
  if(res.aviso)h+='<p class="arb-nota">⚠ '+igEsc(res.aviso)+'</p>';
  if(res.malas)h+='<p class="arb-nota">'+res.malas+' línea(s) del archivo no se han podido leer y se han ignorado.</p>';
  h+='<div class="ig-cifras"><div><b>'+res.orden.length+'</b><span>personas en el GEDCOM</span></div><div><b>'+cnt.existe+'</b><span>ya existen en tu árbol</span></div><div><b>'+cnt.dudosa+'</b><span>dudosas (a decidir)</span></div><div><b>'+cnt.nueva+'</b><span>nuevas</span></div></div>';
  h+='<div class="ig-res" id="igResumen"></div>';
  h+='<div class="ig-barra"><span>Mostrar:</span>';
  [['todas','Todas'],['nuevas','Nuevas'],['existen','Ya existen'],['dudosas','Dudosas'],['aisladas','Aisladas']].forEach(function(f){h+='<button type="button" class="btn sec'+(IG_ESTADO.filtro===f[0]?' on':'')+'" onclick="igFiltrar(\''+f[0]+'\')">'+f[1]+'</button>';});
  h+='<input type="search" id="igBusca" placeholder="Buscar nombre o @I…@" value="'+igEsc(IG_ESTADO.busca)+'" aria-label="Buscar en el GEDCOM" oninput="igBuscar(this.value)"></div>';
  h+='<div id="igTabla"></div>';
  h+='<p style="text-align:center;margin:14px 0 6px"><button class="btn" type="button" id="igGen" onclick="igGenerar()">Generar archivo de cambios</button> <button class="btn sec" type="button" onclick="igInformeDescargar()">Descargar informe</button> <button class="btn sec" type="button" onclick="cerrar()">← Volver al panel</button></p><p class="arb-nota" id="igMsg" role="status"></p></div>';
  cont.innerHTML=h;cont.hidden=false;if(est)est.hidden=true;
  igPintarResumen();igPintarTabla();
}
function igPintarResumen(){
  var plan=IG_ESTADO.plan,el=document.getElementById('igResumen');if(!el)return;
  var h='Con lo elegido: <b>'+plan.creadas.length+'</b> fichas nuevas, <b>'+plan.editadas.length+'</b> fichas existentes completadas, <b>'+plan.aisladas.length+'</b> sin crear por quedar aisladas.';
  if(plan.avisos.length)h+=' <span class="ig-av">'+plan.avisos.length+' aviso(s) (van en el informe)</span>';
  if(plan.problemas.length)h+='<div class="ig-mal">Problemas: '+plan.problemas.map(igEsc).join(' · ')+'</div>';
  el.innerHTML=h;
  var b=document.getElementById('igGen');if(b)b.disabled=!!plan.problemas.length||!plan.cambios.length;
}
function igPintarTabla(){
  var res=IG_ESTADO.res,el=document.getElementById('igTabla');if(!el)return;
  var lista=res.orden.filter(function(x){return igFiltroOk(x,IG_ESTADO.filtro,IG_ESTADO.busca);});
  var tam=IG_ESTADO.tamPag,pags=Math.max(1,Math.ceil(lista.length/tam));if(IG_ESTADO.pag>=pags)IG_ESTADO.pag=pags-1;
  var ini=IG_ESTADO.pag*tam,vista=lista.slice(ini,ini+tam);
  var h='<div class="ig-scroll"><table class="ig-tab"><thead><tr><th>Persona del GEDCOM</th><th>Parecida en tu árbol</th><th>Qué hacer</th><th>Resultado</th></tr></thead><tbody>';
  vista.forEach(function(x){
    var gp=res.indis[x],c=res.clas[x],d=res.dec[x],e=igEstadoGp(x);
    var cand=c.cand.slice(0,3).map(function(k){var t=res.indice.PI[k.id];return '<div class="ig-cand"><b>ID '+igEsc(k.id)+'</b> '+igEsc(t?[t.NOMBRE,t.APELLIDO1,t.APELLIDO2].filter(Boolean).join(' '):'')+' '+igEsc(t?('('+(t.NACA||'?')+(t.DEFA?'–'+t.DEFA:'')+')'):'')+' <small>'+igEsc(k.r.join(', '))+'</small></div>';}).join('')||'<small>Nada parecido</small>';
    var opts='<option value="crear"'+(d==='crear'?' selected':'')+'>Crear ficha nueva</option>';
    c.cand.slice(0,3).forEach(function(k){var t=res.indice.PI[k.id];opts+='<option value="v:'+igEsc(k.id)+'"'+(d==='v:'+k.id?' selected':'')+'>Es la ficha ID '+igEsc(k.id)+(t?' · '+igEsc(t.NOMBRE||''):'')+'</option>';});
    opts+='<option value="omitir"'+(d==='omitir'?' selected':'')+'>No importar</option>';
    var etq={crear:'Se crea',vinc:'Se vincula',dudosa:'Sin decidir',omitida:'No se importa',aislada:'Aislada: no se crea'}[e];
    h+='<tr class="ig-'+e+'"><td><b>'+igEsc(igNombreGp(gp))+'</b> '+igEsc(igAnios(gp))+'<br><small>'+igEsc(x)+(gp.sexo?' · '+gp.sexo:'')+'</small></td><td>'+cand+'</td><td><select data-x="'+igEsc(x)+'" onchange="igCambiar(this)" aria-label="Qué hacer con '+igEsc(igNombreGp(gp))+'">'+opts+'</select></td><td>'+etq+'</td></tr>';
  });
  if(!vista.length)h+='<tr><td colspan="4" style="text-align:center;color:var(--muted)">Ninguna persona con este filtro.</td></tr>';
  h+='</tbody></table></div><p class="ig-pie">Mostrando '+(lista.length?ini+1:0)+'–'+Math.min(ini+tam,lista.length)+' de '+lista.length+' · <button type="button" class="btn sec" onclick="igPagina(-1)"'+(IG_ESTADO.pag<=0?' disabled':'')+'>←</button> <button type="button" class="btn sec" onclick="igPagina(1)"'+(IG_ESTADO.pag>=pags-1?' disabled':'')+'>→</button></p>';
  el.innerHTML=h;
}
function igFiltrar(f){IG_ESTADO.filtro=f;IG_ESTADO.pag=0;igPintar();}
function igBuscar(q){IG_ESTADO.busca=q;IG_ESTADO.pag=0;clearTimeout(igBuscar._t);igBuscar._t=setTimeout(function(){igPintarTabla();},200);}
function igPagina(n){IG_ESTADO.pag+=n;if(IG_ESTADO.pag<0)IG_ESTADO.pag=0;igPintarTabla();}
function igCambiar(sel){var x=sel.getAttribute('data-x');IG_ESTADO.res.dec[x]=sel.value;igRecalcular();igPintarResumen();igPintarTabla();}
function igGenerar(){
  var plan=IG_ESTADO.plan,res=IG_ESTADO.res,msg=document.getElementById('igMsg');
  if(!plan||plan.problemas.length||!plan.cambios.length){if(msg)msg.textContent='No hay nada que generar o hay problemas que resolver.';return;}
  var s=igSello();
  igDescargar('cambios-arbol_gedcom_'+s+'.json',JSON.stringify(plan.archivo,null,1),'application/json');
  setTimeout(function(){igDescargar('informe_gedcom_'+s+'.txt',igInforme(res,plan));},400);
  if(msg)msg.textContent='Descargados cambios-arbol_gedcom_'+s+'.json ('+plan.cambios.length+' registros: '+plan.creadas.length+' fichas nuevas, '+plan.editadas.length+' completadas) y su informe. Ahora ve a «Importar cambios», elige ese archivo y revisa antes de aplicarlo.';
  try{toast('Archivo de cambios generado: '+plan.cambios.length+' registros');}catch(e){}
}
function igInformeDescargar(){var plan=IG_ESTADO.plan,res=IG_ESTADO.res;if(!plan)return;igDescargar('informe_gedcom_'+igSello()+'.txt',igInforme(res,plan));}

if(typeof module!=='undefined'&&module.exports){module.exports={igDecodificar:igDecodificar,igParsear:igParsear,igLeerGedcom:igLeerGedcom,igFecha:igFecha,igUnidades:igUnidades,igClasificar:igClasificar,igPlan:igPlan,igValidar:igValidar,igInforme:igInforme,igIdsLibres:igIdsLibres,IG_ESTADO:IG_ESTADO};}
