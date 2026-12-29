/* Mapa histórico de la Galería de Ilustres. Versión 2026.12.29.4 (paso 4: diseño).
   Solo lo carga index_linajes.html al entrar en la pestaña; usa el puente window.GAL_MAPA. */
(function(){
  var G=window.GAL_MAPA, ZONAS={iberia:'Península Ibérica'}, T=null, T_P=null, ANIO=1500, ZONA='iberia', PEDIDO=0, RELOJ=null;

  var css=document.createElement('style');
  css.textContent='.mp-top{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:10px}'+
  '.mp-top select,.mp-top input,.mp-top button{font:inherit;font-size:16px;min-height:44px;border:1.5px solid var(--border);border-radius:var(--radio);background:var(--card);color:var(--text);padding:0 10px}'+
  '.mp-top input{width:5.5em;text-align:center;font-weight:700}.mp-top button{min-width:48px;cursor:pointer}.mp-top button:disabled{opacity:.35;cursor:default}'+
  '.mp-nav{display:flex;gap:6px;align-items:center}'+
  '.mp-nota{text-align:center;color:var(--muted);font-size:14px;margin:0 0 10px}'+
  '.mp-tira{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 12px;scroll-snap-type:x proximity}'+
  '.mp-card{flex:0 0 160px;box-sizing:border-box;scroll-snap-align:start;background:var(--card);border:1.5px solid var(--border);border-radius:var(--radio);padding:10px;text-align:center}'+
  '.mp-foto{display:block;width:96px;height:96px;margin:0 auto 6px;padding:0;border-radius:50%;overflow:hidden;border:2px solid var(--accent);background:var(--card);cursor:pointer}'+
  '.mp-foto img,.mp-foto svg{width:100%;height:100%;object-fit:cover;object-position:top;display:block}'+
  '.mp-esc{display:block;width:32px;height:38px;margin:0 auto 4px}.mp-esc img,.mp-esc svg{width:100%;height:100%;object-fit:contain}'+
  '.mp-nom{font-family:var(--serif);font-size:17px;line-height:1.15;font-weight:700}.mp-ter{font-size:12.5px;color:var(--muted);margin-top:4px}'+
  '';
  css.textContent+='.mp-mapa{position:relative;height:56vh;min-height:300px;max-width:760px;margin:0 auto;overflow:hidden;touch-action:none;user-select:none;border:1.5px solid var(--border);border-radius:var(--radio);background:var(--card)}'+
  '.mp-mapa svg{display:block}.mp-mapa path{stroke:var(--text);stroke-width:.8;stroke-opacity:.55;vector-effect:non-scaling-stroke}'+
  '.mp-marca{position:absolute;transform:translate(-50%,-22px);display:flex;justify-content:center;align-items:center;pointer-events:none}'+
  '.mp-marca button,.mp-zoom button{pointer-events:auto;cursor:pointer;width:44px;height:44px;flex:none;padding:0;border-radius:50%;overflow:hidden;border:2px solid var(--accent);background:var(--card);color:var(--text);font:700 15px/1 sans-serif}'+
  '.mp-marca button+button{margin-left:-12px}.mp-marca img,.mp-marca svg{width:100%;height:100%;object-fit:cover;object-position:top;display:block;pointer-events:none}'+
  '.mp-marca span{position:absolute;top:44px;white-space:nowrap;font:700 11px/1.3 sans-serif;background:var(--card);color:var(--text);border-radius:4px;padding:0 4px}'+
  '.mp-zoom{position:absolute;right:6px;bottom:6px;display:grid;gap:6px}.mp-pie{text-align:center;font-size:11.5px;color:var(--muted);margin:4px 0 8px}.mp-pie a{color:inherit}.mp-card{cursor:pointer}';
  css.textContent+=':root{--mp-mar:#cfdcd6;--mp-tierra:#e9d9b4;--mp-tinta:#4a3520;--mp-oro:linear-gradient(135deg,#fbe8a6,#b8862f 45%,#f3d67a 70%,#8a6220)}'+
  'html[data-tema="muelle"]{--mp-mar:#092433;--mp-tierra:#4d5650;--mp-tinta:#e8d7ab}'+
  '.mp-mapa{border:3px double var(--mp-tinta);background:radial-gradient(ellipse at center,transparent 55%,rgba(90,60,20,.28)),var(--mp-mar)}'+
  '.mp-mapa path{stroke:var(--mp-tinta);stroke-width:1.1;stroke-opacity:.8;stroke-linejoin:round}'+
  '.mp-marca button{border:3px solid transparent;background:linear-gradient(var(--card),var(--card)) padding-box,var(--mp-oro) border-box;box-shadow:0 2px 6px rgba(0,0,0,.45)}'+
  '.mp-foto{border:4px solid transparent;background:linear-gradient(var(--card),var(--card)) padding-box,var(--mp-oro) border-box}'+
  '.mp-marca span{font:700 11.5px/1.3 var(--serif);border:1px solid #b8862f}'+
  '.mp-rosa{position:absolute;left:6px;bottom:6px;width:52px;height:52px;color:var(--mp-tinta);opacity:.75;pointer-events:none}'+
  '.mp-mapa>svg:not(.mp-rosa),.mp-marcas{animation:mpVer .6s ease both}@keyframes mpVer{from{opacity:0}}'+
  '.mp-barra{position:sticky;bottom:0;z-index:5;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;background:var(--bg);padding:8px 0 calc(8px + env(safe-area-inset-bottom,0px))}'+
  '.mp-barra button{font:inherit;font-size:16px;min-width:48px;min-height:44px;border:1.5px solid var(--border);border-radius:var(--radio);background:var(--card);color:var(--text);cursor:pointer}.mp-barra button:disabled{opacity:.35}'+
  '.mp-barra input{flex:1;min-width:0;height:44px;accent-color:var(--accent)}.mp-barra #mpRec{flex:1 0 100%;max-width:240px}'+
  '@media(min-width:900px){.mp-cuerpo{display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:12px}.mp-cuerpo .mp-tira{flex-direction:column;align-items:center;overflow-y:auto;height:56vh;min-height:300px}.mp-cuerpo .mp-card{flex:none;width:170px}}'+
  '@media(prefers-reduced-motion:reduce){.mp-mapa>svg,.mp-marcas{animation:none!important}}';
  document.head.appendChild(css);
  function parar(){
    clearInterval(RELOJ);RELOJ=null;
    var b=document.getElementById('mpRec');if(b)b.textContent='▷ Recorrer';
  }
  document.addEventListener('visibilitychange',function(){if(document.hidden)parar();});
  document.addEventListener('pointerdown',function(ev){if(RELOJ&&!(ev.target.closest&&ev.target.closest('#mpRec')))parar();},true);
  var ROSA='<svg class="mp-rosa" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="17" fill="none" stroke="currentColor"/>'+
    '<path d="M0-22L4-4 22 0 4 4 0 22-4 4-22 0-4-4Z" fill="currentColor"/><text y="-23" text-anchor="middle" font-size="8" fill="currentColor">N</text></svg>';

  function territorios(){
    if(!T_P)T_P=fetch('mapa/territorios.json').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .then(function(d){T=d.territorios;return T;}).catch(function(e){T_P=null;throw e;});
    return T_P;
  }

  /* año -> {clave «grupo|id»: {grupo, rec, titulos:[]}}. Una persona sale una vez por territorio. */
  function indice(){
    var R=G.reinos(), m={};
    Object.keys(T).forEach(function(nom){
      var grupo=T[nom].grupo;
      (R[nom]||[]).forEach(function(r){
        if(!G.recVisible(r.id))return;
        for(var y=r.desde;y<=r.hasta;y++){
          var a=m[y]||(m[y]={}), k=grupo+'|'+r.id, e=a[k]||(a[k]={grupo:grupo,rec:r,titulos:[]});
          e.titulos.push(r);
        }
      });
    });
    return m;
  }
  function firma(a){return a?Object.keys(a).sort().join(','):'';}
  function cercano(anios,y){
    var mejor=anios[0];
    anios.forEach(function(a){if(Math.abs(a-y)<Math.abs(mejor-y))mejor=a;});
    return mejor;
  }

  /* ===== Mapa (paso 3): polígonos en SVG y retratos en HTML, para que no cambien de tamaño al ampliar ===== */
  var COLOR={Asturias:'#8a9a5b',Galicia:'#6f9fb0',León:'#a86f9c',Castilla:'#c65f4a',Navarra:'#b8862f',Viguera:'#8c7b6b',Aragón:'#d9a520',Barcelona:'#cf7f45',Urgel:'#7d8f8a',Mallorca:'#4f8f86',Portugal:'#4d7f5b',Córdoba:'#3f8f5f',España:'#c65f4a'};
  var F_P=null, MAPAS={}, V=null, REDIBUJA=null, COS=Math.cos(40*Math.PI/180);
  window.addEventListener('resize',function(){if(REDIBUJA)REDIBUJA();});
  function json(u){return fetch(u).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
  function fronteras(anio){
    if(!F_P)F_P=json('mapa/fronteras.json').catch(function(e){F_P=null;throw e;});
    return F_P.then(function(f){
      var z=f[ZONA], a=z.anios[0];
      z.anios.forEach(function(x){if(x<=anio)a=x;});
      var u='mapa/'+z.patron.replace('{anio}',a);
      if(!MAPAS[u])MAPAS[u]=json(u).catch(function(e){delete MAPAS[u];throw e;});
      return MAPAS[u].then(function(d){return {anio:a,caja:z.caja,features:d.features};});
    });
  }
  function mapa(cont,lista){
    var caja=cont.querySelector('.mp-mapa'), pie=cont.querySelector('.mp-pie'), n=PEDIDO, anio=ANIO;
    REDIBUJA=null;
    fronteras(anio).then(function(d){
      if(n!==PEDIDO||anio!==ANIO||!caja.isConnected)return;
      var b=d.caja, W=(b[2]-b[0])*COS, H=b[3]-b[1];
      function xy(p){return [(p[0]-b[0])*COS,b[3]-p[1]];}
      var grupos={}, nombres=[];
      lista.forEach(function(e,i){
        if(!grupos[e.grupo]){grupos[e.grupo]={g:e.grupo,gente:[],noms:[]};nombres.push(e.grupo);}
        var g=grupos[e.grupo];g.gente.push({e:e,i:i});
        e.titulos.forEach(function(t){g.noms.push(t.reino);});
      });
      var dueno={};   /* polígono -> grupo */
      nombres.forEach(function(k){
        grupos[k].noms.forEach(function(nom){
          var t=T[nom];
          t.poligonos.forEach(function(p){
            if(t.cede&&t.cede.indexOf(p)>=0&&grupos[p])return;
            if(!dueno[p])dueno[p]=k;
          });
        });
      });
      var paths='';
      d.features.forEach(function(f){
        var k=dueno[f.properties.n], geo=f.geometry, polis=geo.type==='Polygon'?[geo.coordinates]:geo.coordinates, ruta='';
        polis.forEach(function(pol){
          pol.forEach(function(anillo,j){
            var pts=anillo.map(xy);
            ruta+='M'+pts.map(function(q){return q[0].toFixed(3)+' '+q[1].toFixed(3);}).join('L')+'Z';
            if(k&&!j){
              var a=0,cx=0,cy=0;
              for(var i=0;i<pts.length-1;i++){var c=pts[i][0]*pts[i+1][1]-pts[i+1][0]*pts[i][1];a+=c;cx+=(pts[i][0]+pts[i+1][0])*c;cy+=(pts[i][1]+pts[i+1][1])*c;}
              var g=grupos[k];
              if(a&&Math.abs(a)>(g.area||0)){g.area=Math.abs(a);g.pos=[cx/(3*a),cy/(3*a)];}
            }
          });
        });
        paths+='<path d="'+ruta+'" fill-rule="evenodd" style="fill:'+(k?COLOR[k]||'#999':'var(--mp-tierra)')+';fill-opacity:'+(k?'.78':'1')+'"/>';
      });
      nombres.forEach(function(k){var g=grupos[k];if(!g.pos){var c=T[g.noms[0]].capital;g.pos=xy([c.lon,c.lat]);g.punto=true;}});

      caja.innerHTML='<svg width="100%" height="100%" aria-hidden="true"><g>'+paths+'</g></svg><div class="mp-marcas"></div>'+ROSA+
        '<div class="mp-zoom"><button type="button" data-z="1.6" aria-label="Ampliar">+</button><button type="button" data-z="0.625" aria-label="Reducir">−</button></div>';
      var gSvg=caja.querySelector('g'), marcas=caja.querySelector('.mp-marcas'), firmaM='';
      function base(){return Math.min(caja.clientWidth/W,caja.clientHeight/H);}
      function ajustar(){V={k:base(),x:(caja.clientWidth-W*base())/2,y:(caja.clientHeight-H*base())/2,w:caja.clientWidth};}
      function limitar(){
        var k0=base();V.k=Math.max(k0,Math.min(k0*8,V.k));
        [['x',W,caja.clientWidth],['y',H,caja.clientHeight]].forEach(function(l){
          var s=l[1]*V.k;V[l[0]]=s<=l[2]?(l[2]-s)/2:Math.min(0,Math.max(l[2]-s,V[l[0]]));
        });
      }
      function pintar(){
        if(!caja.isConnected||!caja.clientWidth)return;
        if(!V||V.w!==caja.clientWidth)ajustar();
        limitar();
        gSvg.setAttribute('transform','translate('+V.x+' '+V.y+') scale('+V.k+')');
        /* Los que se pisarían se juntan en uno («+N») y se separan al ampliar */
        var cl=[];
        nombres.forEach(function(k){
          var g=grupos[k], x=g.pos[0]*V.k+V.x, y=g.pos[1]*V.k+V.y;
          x=Math.max(38,Math.min(caja.clientWidth-38,x));y=Math.max(26,Math.min(caja.clientHeight-40,y));
          var c=cl.filter(function(o){return Math.abs(o.x-x)<76&&Math.abs(o.y-y)<64;})[0];
          if(c)c.gs.push(g);else cl.push({x:x,y:y,gs:[g]});
        });
        var f=cl.map(function(c){return c.gs.map(function(g){return g.g;}).join('+');}).join('|');
        if(f!==firmaM){
          firmaM=f;
          marcas.innerHTML=cl.map(function(c){
            var gente=[];c.gs.forEach(function(g){gente=gente.concat(g.gente);});
            var solo=c.gs.length===1, ver=gente.slice(0,solo?2:1), mas=gente.length-ver.length;
            return '<div class="mp-marca">'+ver.map(function(p){return '<button type="button" class="mp-ret" '+(solo?'data-i="'+p.i+'"':'data-c="1"')+' aria-label="'+G.esc(p.e.rec.nombre)+'">'+G.fotoHTML(p.e.rec.foto,p.e.rec.nombre)+'</button>';}).join('')+
              (mas?'<button type="button" class="mp-mas" data-c="1">+'+mas+'</button>':'')+
              '<span>♛ '+G.esc(c.gs[0].g)+(solo?'':'…')+'</span></div>';
          }).join('');
          G.lfRellenar(marcas);
        }
        Array.prototype.forEach.call(marcas.children,function(el,i){el.style.left=cl[i].x+'px';el.style.top=cl[i].y+'px';el._c=cl[i];});
      }
      function zoom(f,x,y){var k0=base(),k=Math.max(k0,Math.min(k0*8,V.k*f)),r=k/V.k;V.x=x-(x-V.x)*r;V.y=y-(y-V.y)*r;V.k=k;pintar();}

      var dedos={}, movido=false;
      function pos(ev){var r=caja.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top];}
      caja.onpointerdown=function(ev){if(!Object.keys(dedos).length)movido=false;var p=pos(ev);dedos[ev.pointerId]={p:p,ini:p};};
      caja.onpointermove=function(ev){
        var d=dedos[ev.pointerId];if(!d)return;
        var p=pos(ev), ids=Object.keys(dedos);
        if(!movido&&ids.length<2&&Math.abs(p[0]-d.ini[0])+Math.abs(p[1]-d.ini[1])<8)return;
        movido=true;try{caja.setPointerCapture(ev.pointerId);}catch(e){}
        if(ids.length>1){
          var o=dedos[ids[0]===String(ev.pointerId)?ids[1]:ids[0]].p;
          var antes=Math.hypot(d.p[0]-o[0],d.p[1]-o[1]), ahora=Math.hypot(p[0]-o[0],p[1]-o[1]);
          V.x+=(p[0]-d.p[0])/2;V.y+=(p[1]-d.p[1])/2;d.p=p;
          if(antes)zoom(ahora/antes,(p[0]+o[0])/2,(p[1]+o[1])/2);
        }else{V.x+=p[0]-d.p[0];V.y+=p[1]-d.p[1];d.p=p;pintar();}
      };
      caja.onpointerup=caja.onpointercancel=caja.onpointerleave=function(ev){delete dedos[ev.pointerId];};
      caja.onwheel=function(ev){ev.preventDefault();var p=pos(ev);zoom(ev.deltaY<0?1.25:0.8,p[0],p[1]);};
      caja.onclick=function(ev){
        var bt=ev.target.closest('button');if(!bt||(movido&&ev.detail))return;
        if(bt.hasAttribute('data-z'))zoom(+bt.getAttribute('data-z'),caja.clientWidth/2,caja.clientHeight/2);
        else if(bt.hasAttribute('data-i'))G.abrirFicha(lista[+bt.getAttribute('data-i')].rec);
        else{
          var c=bt.parentNode._c;
          if(V.k<base()*7.9)zoom(2,c.x,c.y);
          else{var t=cont.querySelector('.mp-card[data-g="'+c.gs[0].g+'"]');if(t)t.scrollIntoView({block:'nearest',inline:'center'});}
        }
      };
      cont.querySelector('.mp-tira').addEventListener('click',function(ev){
        if(ev.target.closest('button'))return;
        var t=ev.target.closest('.mp-card');if(!t)return;
        var g=grupos[t.getAttribute('data-g')];
        V.k=Math.max(V.k,base()*2.5);V.x=caja.clientWidth/2-g.pos[0]*V.k;V.y=caja.clientHeight/2-g.pos[1]*V.k;
        pintar();caja.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
      });
      REDIBUJA=pintar;
      pintar();
      pie.innerHTML='Fronteras de '+d.anio+' · gobernantes de '+anio+' · <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">historical-basemaps</a> (GPL-3.0)';
    }).catch(function(){
      if(caja.isConnected)caja.innerHTML='<p class="mp-nota">No se pudieron cargar las fronteras. Comprueba que están en la carpeta mapa.</p>';
    });
  }

  function dibujar(cont){
    var m=indice(), anios=Object.keys(m).map(Number).sort(function(a,b){return a-b;});
    if(!anios.length){cont.innerHTML='<p class="mp-nota">Todavía no hay monarcas de la Península en tu árbol.</p>';return;}
    var aviso='';
    if(!m[ANIO]){var c=cercano(anios,ANIO);aviso='En '+ANIO+' no hay nadie: se muestra '+c+'.';ANIO=c;}
    var f=firma(m[ANIO]), ant=null, sig=null;
    anios.forEach(function(y){
      if(firma(m[y])===f)return;
      if(y<ANIO)ant=y;else if(y>ANIO&&sig===null)sig=y;
    });
    try{if(location.hash.indexOf('#mapa')===0)history.replaceState(null,'',location.pathname+location.search+'#mapa/'+ZONA+'/'+ANIO);}catch(e){}

    var orden=[];Object.keys(T).forEach(function(n){if(orden.indexOf(T[n].grupo)<0)orden.push(T[n].grupo);});
    var lista=Object.keys(m[ANIO]).map(function(k){return m[ANIO][k];}).sort(function(a,b){
      return orden.indexOf(a.grupo)-orden.indexOf(b.grupo)||a.rec.desde-b.rec.desde;});
    var esc=G.esc;
    var h='<div class="mp-top"><select id="mpZona" aria-label="Zona">'+Object.keys(ZONAS).map(function(z){return '<option value="'+z+'">'+ZONAS[z]+'</option>';}).join('')+'</select>'+
      '<input id="mpAnio" type="number" inputmode="numeric" aria-label="Año" value="'+ANIO+'"></div>'+
      (aviso?'<p class="mp-nota" role="status">'+aviso+'</p>':'')+'<div class="mp-cuerpo"><div><div class="mp-mapa"></div><p class="mp-pie"></p></div><div class="mp-tira">';
    lista.forEach(function(e,i){
      var r=e.rec;
      h+='<div class="mp-card" data-g="'+e.grupo+'"><button type="button" class="mp-foto" data-i="'+i+'" aria-label="Ficha de '+esc(r.nombre)+'">'+G.fotoHTML(r.foto,r.nombre)+'</button>'+
        '<span class="mp-esc" data-mesc="'+G.slug(r.reino)+'">'+G.escudoHTML(r.reino)+'</span>'+
        '<div class="mp-nom">'+esc(r.nombre)+'</div>'+
        e.titulos.map(function(t){return '<div class="mp-ter">'+esc(t.titulo+' · '+t.reino)+'<br>'+(t.desde===t.hasta?t.desde:t.desde+'–'+t.hasta)+'</div>';}).join('')+'</div>';
    });
    cont.innerHTML=h+'</div></div><div class="mp-barra"><button type="button" id="mpAnt" aria-label="Cambio anterior"'+(ant===null?' disabled':'')+'>◀</button>'+
      '<input id="mpLinea" type="range" aria-label="Línea del tiempo" min="'+anios[0]+'" max="'+anios[anios.length-1]+'" value="'+ANIO+'">'+
      '<button type="button" id="mpSig" aria-label="Cambio siguiente"'+(sig===null?' disabled':'')+'>▶</button>'+
      '<button type="button" id="mpRec">'+(RELOJ?'❚❚ Pausa':'▷ Recorrer')+'</button></div>';
    G.lfRellenar(cont);
    mapa(cont,lista);

    function ir(y){ANIO=y;dibujar(cont);}
    cont.querySelector('#mpZona').value=ZONA;
    var linea=cont.querySelector('#mpLinea');
    linea.addEventListener('input',function(){cont.querySelector('#mpAnio').value=this.value;});
    linea.addEventListener('change',function(){ir(cercano(anios,+this.value));});
    cont.querySelector('#mpRec').addEventListener('click',function(){
      if(RELOJ){parar();return;}
      RELOJ=setInterval(function(){
        if(!cont.isConnected||!cont.offsetParent||location.hash.indexOf('#mapa')!==0){parar();return;}
        var actual=firma(m[ANIO]), y=anios.filter(function(a){return a>ANIO&&firma(m[a])!==actual;})[0];
        if(y===undefined)parar();else ir(y);
      },2800);
      this.textContent='❚❚ Pausa';
      if(sig===null)ir(anios[0]);
    });
    cont.querySelector('#mpAnt').addEventListener('click',function(){ir(ant);});
    cont.querySelector('#mpSig').addEventListener('click',function(){ir(sig);});
    cont.querySelector('#mpAnio').addEventListener('change',function(){var y=parseInt(this.value,10);ir(isNaN(y)?ANIO:y);});
    Array.prototype.forEach.call(cont.querySelectorAll('.mp-foto'),function(b){
      b.addEventListener('click',function(){G.abrirFicha(lista[+b.getAttribute('data-i')].rec);});
    });
  }

  window.MapaHist={
    pintar:function(cont,zona,anio){
      var n=++PEDIDO, y=parseInt(anio,10);
      parar();
      if(ZONAS[zona])ZONA=zona;
      if(!isNaN(y))ANIO=y;
      territorios().then(function(){if(n===PEDIDO)dibujar(cont);}).catch(function(){
        if(n!==PEDIDO)return;
        cont.innerHTML='<p class="mp-nota">No se pudo cargar la tabla de territorios. Comprueba la conexión y vuelve a tocar «Mapa».</p>';
      });
    },
    escudo:function(k,nombre){
      Array.prototype.forEach.call(document.querySelectorAll('.mp-esc[data-mesc="'+k+'"]'),function(el){el.innerHTML=G.escudoHTML(nombre);});
    }
  };
})();
