/* Mapa histórico de la Galería de Ilustres. Versión 2026.12.29.2 (paso 2: tarjetas, aún sin mapa).
   Solo lo carga index_linajes.html al entrar en la pestaña; usa el puente window.GAL_MAPA. */
(function(){
  var G=window.GAL_MAPA, ZONAS={iberia:'Península Ibérica'}, T=null, T_P=null, ANIO=1500, ZONA='iberia', PEDIDO=0;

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
  '@media(min-width:641px){.mp-tira{flex-wrap:wrap;justify-content:center;overflow:visible}}';
  document.head.appendChild(css);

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
      '<span class="mp-nav"><button type="button" id="mpAnt" aria-label="Cambio anterior"'+(ant===null?' disabled':'')+'>◀</button>'+
      '<input id="mpAnio" type="number" inputmode="numeric" aria-label="Año" value="'+ANIO+'">'+
      '<button type="button" id="mpSig" aria-label="Cambio siguiente"'+(sig===null?' disabled':'')+'>▶</button></span></div>'+
      (aviso?'<p class="mp-nota" role="status">'+aviso+'</p>':'')+'<div class="mp-tira">';
    lista.forEach(function(e,i){
      var r=e.rec;
      h+='<div class="mp-card"><button type="button" class="mp-foto" data-i="'+i+'" aria-label="Ficha de '+esc(r.nombre)+'">'+G.fotoHTML(r.foto,r.nombre)+'</button>'+
        '<span class="mp-esc" data-mesc="'+G.slug(r.reino)+'">'+G.escudoHTML(r.reino)+'</span>'+
        '<div class="mp-nom">'+esc(r.nombre)+'</div>'+
        e.titulos.map(function(t){return '<div class="mp-ter">'+esc(t.titulo+' de '+t.reino)+'<br>'+(t.desde===t.hasta?t.desde:t.desde+'–'+t.hasta)+'</div>';}).join('')+'</div>';
    });
    cont.innerHTML=h+'</div>';
    G.lfRellenar(cont);

    function ir(y){ANIO=y;dibujar(cont);}
    cont.querySelector('#mpZona').value=ZONA;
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
