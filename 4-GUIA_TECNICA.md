# El Libro de los Ancestros · Guía técnica

**Para cualquier IA (y para su dueño) antes de analizar una incidencia, modificar o mejorar el programa.**
Objetivo de esta guía: que la IA llegue a la función correcta en 2 o 3 búsquedas, sin leer miles de líneas y sin hacer perder mensajes al usuario.

| Dato | Valor |
|---|---|
| Edición de la guía | **16** (30-12-2026: pestaña **Mapa** de la Galería, ver §1 y §3.4. Edición 15: 21-12-2026: árbol en cajas de la ficha en móvil, ver §1. Edición 14: 21-12-2026: **Galería de Ilustres autónoma** y arreglos de móvil, ver §3.3. Edición 13: 20-12-2026, ver §13.2. Edición 12: 19-12-2026: **índice ligero**, Fases 1–7 del plan «Índice ligero» (2026.12.19.12–.18): almacén `indice`, arranque con fichas ligeras, fichas completas bajo demanda, Informes/Exportar/Gestor de Control adaptados, `bIdx` sin repetir la normalización de nombres. Edición 11: lecturas de configuración en paralelo con `lAll` y nombres de búsqueda diferidos, 2026.12.19.11; `lAll` sin `count()` previo, .10; copia local de los años calculados, .9. Edición 10: optimización conservadora del arranque .8, módulo `ARR`, D1–D3) |
| Verificado leyendo código en esta edición | **`nucleo.js` 2026.12.19.18 (4.000 líneas), `index.html` (15.112) e `index_control.html` (2.278) APP_VERSION 2026.12.19.18; `gestor.js` y `cambios.js` leídos solo para localizar las llamadas a `bIdx`.** Sintaxis comprobada con `node`; la lógica del índice (Fases 2–6) y del arreglo de `bIdx` se probó con bases simuladas (6.000–25.000 fichas) y con 1.000 fichas, **no en navegador, ni contra Drive, ni con las 130.000 fichas reales**. Edición 11 y anteriores: ver el historial (§13.2). |
| Heredado de la edición 1 sin re-verificar | `index.html`, `sw.js`, resto de módulos `.js`, Anexo A | `index_linajes.html`: verificadas en la edición 14 solo las zonas de §3.3.
| Publicado | `fotos.js` 2026.12.13.1 (reducción a 1200 px y fondo crema; ver §9) |
| Cambio preparado y **sin publicar** | **30-12-2026: `mapa.js` 2026.12.30.1 (barra de años, sin pie de fuentes) e `index_linajes.html` (su `?v=`), más `novedades.js`. Probado solo con datos inventados.** **21-12-2026: `index_linajes.html` y `index.html` (Galería autónoma; publicar la Galería primero; `APP_VERSION` no cambia).** Sin probar en móvil ni contra Drive real. **19-12-2026: `nucleo.js`, `index.html` e `index_control.html` 2026.12.19.18 (índice ligero completo, ver §1 «Índice ligero»; publicar los tres juntos, `nucleo.js` primero; `informes.js` declara .17: solo aviso en consola).** Antes, 2026.12.19.11 (ver §1: «Años calculados» y «Optimización del arranque»). Anteriores: `nucleo.js`, `index_control.html`, `cambios.js`, `gestor.js` y `ayudaia.js` 2026.12.13.3 e `idsreservados.js` (mosaico «IDs reservados», errores anotados en el registro de cambios, mosaicos dorados del Archivero, descarga de la guía; ver §1), `fotos.js` 2026.12.13.2 (panel «Recuperar originales de FOTO-BORRADAS»; ver §1 y §5.3), `ayudaia.js` 2026.12.13.1 (mosaico «Ayuda técnica (IA)»), `index_control.html` rediseñado con ese mosaico, esta guía y `5-INDICE_SIMBOLOS.md` regenerado; **14-12-2026:** `fotos.js` y `gestor.js` 2026.12.14.1 e `index_control.html` con los sufijos `-cal1` (fotos) y `-ape1` (gestor) y la opción `tono` del filtro de Calidad (ver §2 y §9); **15-12-2026:** `cambios.js` y `gestor.js` 2026.12.15.1 (una ficha, un registro por Cronista; ver §5.5) e `index_control.html` con el sufijo `-reg1` en todas las cargas de `cambios.js` (11) y de `gestor.js` (3); `novedades.js` con la entrada 2026.12.15.1 |
| Archivos compañeros | `5-INDICE_SIMBOLOS.md` (índice generado: función → archivo:línea; **regenerado en la edición 12 para `nucleo.js` 2026.12.19.18, `fotos.js`, `ayudaia.js`, `index_control.html` e `index.html`**), `indice.py`, `comprobar.py`. **Los lee el mosaico «Ayuda técnica (IA)»: deben estar publicados junto a `index_control.html`** (ver §1) |

**Marcas de fiabilidad.** ✔ = verificado en el código en la edición indicada. ◻ = heredado de la edición 1, no re-verificado. ⚠ = hueco o hipótesis: tratarlo como pregunta abierta, no como hecho.

---

## 0. Protocolo de trabajo (obligatorio, en este orden)

1. **Traducir la petición a lo que se ve en pantalla.** El usuario habla con las etiquetas de la interfaz («Reducir fotos de más de 250 KB», «Vestir de época»). Buscar esa etiqueta literal en §2 o con `grep -n "texto" archivo`. Es el camino más rápido al código.
2. **Mirar §1 (síntoma → dónde).** Indica qué archivos hacen falta. **Pedir al usuario solo esos**, no el repositorio entero.
3. **Localizar antes de leer.** Con el archivo subido: `grep -n "function NOMBRE" archivo` o consultar `5-INDICE_SIMBOLOS.md`. Luego leer solo la función y sus ~30 líneas vecinas (`sed -n 'A,Bp'`). Pedir el archivo completo solo si hay duda de versión o la función depende de otra no localizada.
4. **Buscar copias.** Si la función está en el Anexo A, hay otra copia en `index.html` (o en un módulo): revisar las dos.
5. **No afirmar lo que no se ha leído.** Si no se ha abierto la función, decir «no lo sé aún; está probablemente en X» y no describir su comportamiento. (Error cometido el 13-12-2026: se describió un botón por su nombre sin leer su código.)
6. **Decir qué se va a tocar y qué puede verse afectado** (§10) antes de editar.
7. **Después de editar:** `python3 comprobar.py archivos…`, subir la versión del módulo (§8), entregar el archivo completo e indicar qué publicar junto.
8. **Regla de aprendizaje de la guía.** Si encontrar algo costó más de 3 búsquedas, o la guía no lo mencionaba, **añadir la fila que faltaba** a §1, §2 o §3 en esa misma entrega y subir la edición. La guía se mejora con cada incidencia, no en bloque.

> Lección de origen: el prompt de Gemini se buscó en `index_control.html`, luego en `fotos.js` y por fin en `nucleo.js`, porque la edición 1 decía «`nucleo.js`: fotos» sin mencionar que ahí vive todo el constructor del prompt (`GEM_*`). Tres mensajes perdidos. Esta edición lo corrige en §2 y §3.

---

## 1. Síntoma → dónde mirar

Columna **Subir** = los únicos archivos que el usuario debe aportar para ese caso.

| Si pasa… | Mirar primero | Cómo se distingue / trampa | Subir |
|---|---|---|---|
| **Optimización del arranque 2026.12.19.8–.10 (preparada, sin publicar)** | `lAll(conProgreso)` en `nucleo.js` (≈678); `cargarInicial(data)` en `index.html` | ✔ Tandas de 10.000; normalización con accesos directos, cesión entre tandas con MessageChannel y alternativa setTimeout. Conserva claves originales antes de normalizar ID. **Desde .10 ya no hay `count()` previo**: el final de la carga lo decide `lote.length<LALL_LOTE`; el porcentaje de la barra se estima con el total de la carga anterior (`localStorage` `lAllTotalUltimo`, escrito al terminar) y, sin ese dato (primer arranque), la barra queda indeterminada con «Cargando el árbol… N fichas»; con dato se limita al 99 %. El paso «contar las fichas de la base» **ya no aparece** en el informe. Informe: lectura sin normalización, normalización y cesión separados; TOTAL carga los engloba. **Desde .11:** `precargarCFGArranque()` (index.html ≈12871) lanza la lectura de las medias de ANOCALC y de la copia local de años justo después de abrir la base, **en paralelo con `lAll`** (se guardan en `window.__preCFG`; `cargarInicial` las espera ya resueltas, así que «configuración de medias ANOCALC» debería bajar a ≈0 ms; en el móvil eran 347 ms). **Y `bIdx(data,{diferirNombres:true})`** no calcula `_nombreBusq`/`_nombreTokens` (la parte cara: `normTxt` con NFD sobre todas las fichas); `bIdxNombresDiferidos(D)` (nucleo.js ≈3198) los rellena en tandas de 5.000 **después del primer pintado** (o a los 5 s si el pintado no llega) y aparece en el informe como «nombres de búsqueda (después del primer pintado, en segundo plano)». Mientras faltan, `puntuarNombre()` (index.html) los calcula al vuelo ficha a ficha (✔ ya lo hacía). Cualquier `bIdx(d)` completo posterior cancela el relleno pendiente (contador `BIDX_NOMBRES_GEN`). Control sigue llamando `bIdx(data)` completo. Antes de esto, medido en el móvil (edición 10): leer fichas 4.534 ms, **≈1.7 s sin cronometrar dentro de TOTAL carga** (hipótesis ⚠: la deserialización de `r.result` queda fuera de los dos cronómetros), bIdx 1.908 ms, ANOCALC 347 ms. La configuración de medias ANOCALC y `arrancarAnosCalculados()` excluyen bIdx; la espera de pintado excluye init. Pruebas aisladas en Chromium con 130.719 fichas sintéticas (.8); el cambio .10 solo comprobado con `node` (sintaxis), **no medido en el móvil**: el ahorro anunciado (≈1.800 ms) ⚠ no está confirmado; comparar la línea «TOTAL carga de fichas» antes y después. | nucleo.js, index.html, index_control.html |
| **Índice ligero (2026.12.19.12–.18): el Libro arranca con fichas «ligeras» / una pantalla ve campos vacíos / una herramienta de Control no encuentra datos de una persona** | `nucleo.js`: `idxRegistro` (507), `idxEsValido` (517), `idxAsegurarFondo` (524), `FICHA_LIGERA` (557), `fichasPendientes` (565), `lArranque` (614), `fichasVecindad` (709), `fichasAsegurar` (725), `fichasPendientesDe` (735), `fichasAsegurarConTextos` (743), `fichasAsegurarTodasProgreso` (749), `fichasArrancarFondo` (779); `index.html`: `esperarFichasCompletas` (12796) y `fichasCompletasListas` (12808), **a nivel global, fuera del manejador `DOMContentLoaded`** (si se escriben dentro quedan locales y `selP`/`rTree`/`svInternal` fallan con «is not defined»), arranque (`cargarInicial`, 12854) en la línea ≈12874; Control: `cargarArbolControl(desdeBoton,ligero)` y `completarArbolControl` (≈1305) | ✔ El almacén `indice` guarda un registro pequeño por persona (`ID` como texto; núcleo: nombre, apellidos, sexo, `PADRE`, `MADRE`, `M1…M6`, `FALLECIDO`, `NACA`, `ANOCALC`, `DEFA`, `AMIGOS`, `TIENEFOTO`; **`FOTO` nunca entra**). Se mantiene en la misma transacción que `personas` (`sAllInterno`, `sPersonas`, `textosGuardarSoloAlmacen`); marca de validez en CFG `indiceEstado` (`valido`, `version`=`IDX_VERSION` 2, recuento): si no cuadra, el arranque usa `lAll` y reconstruye el índice en segundo plano (`idxAsegurarFondo`). `lArranque` devuelve **fichas ligeras** (campos del núcleo propios; el resto vale `''` por un prototipo no enumerable; están en `FICHA_LIGERA` y `TEXTOS_PEND`). Una ficha completa **no vuelve a ser ligera**. Las completas llegan: 2,5 s tras el arranque en bloques de 5.000 por rango de clave (`requestIdleCallback`), con tope ≈30.000 en móvil (`window.__fichasTope` lo fija a mano), o al abrir una persona (`fichasVecindad`: hasta 6 pasos, máx. 1.500). **Regla de oro:** ninguna ficha ligera se escribe sin hidratarla (`textosHidratarLista` hidrata la ficha entera antes de `sAll`/`sPersonas`/`textosGuardarSoloAlmacen`). Cualquier pantalla que lea un campo fuera del índice debe pasar por `esperarFichasCompletas`/`fichasAsegurar` (Libro) o `fichasAsegurarConTextos` (Control: informes piden las fichas de quien imprimen; Exportar completa todo antes de generar GEDCOM). Si el índice no es válido, `lArranque` lee todo con `lAll` y el árbol queda completo. **Trampa:** una página con un `nucleo.js` antiguo que guarde fichas no actualizaría el índice → las dos páginas deben llevar la misma versión. | nucleo.js, index.html, index_control.html (informes.js) |
| **Tras una acción masiva del Gestor (o importar cambios) la pantalla se queda ≈0,6 s en «Guardando» o `bIdx` sale repetido en el informe de sesión** | `bIdx` (3523) y `BIDX_NK` (3511) en `nucleo.js`; llamadas en `gestor.js` (una por acción: marcar fallecidos, ANOCALC, fusiones, unificar lugares y apellidos, aplicar selección; `gesGuardarYRefrescar`) y `cambios.js` (≈313–344) | ✔ `cargarArbolControl` llama a `bIdx` **una sola vez**; las repeticiones son una por acción masiva. Desde 2026.12.19.18 `bIdx` no repite `normTxt` (NFD) de una ficha cuyo nombre y apellidos no han cambiado desde el último `bIdx`: lo compara con la clave guardada en `BIDX_NK` (`WeakMap` por objeto: no se persiste ni se exporta). Una ficha editada o nueva se recalcula; una copia (`clonarPersona`) también. ⚠ Ahorro estimado, no medido en navegador. No se cambió ninguna llamada a `bIdx`. | nucleo.js |
| **Años calculados (ANOCALC): el arranque o la sincronización entre dispositivos** | Bloque «copia local del mapa de años calculados» en `nucleo.js` (≈2155–2250): `anocalcAnioDeEntrada`, `anocalcCompactar`, `anocalcGuardarLocal`, `anocalcLeerLocal`, `aplicarMapaAniosCalculados(mapa,{limpiar,soloVacias})`, `anocalcSincronizarDesdeDrive()`, `arrancarAnosCalculados()`; subida en `guardarAniosCalculadosDrive()` (≈2112) y bajada en `cargarAniosCalculadosDrive()` (≈2129); llamada de arranque en `cargarInicial` (`index.html`, `Promise.all([cargarMediasManualesANOCALC(),arrancarAnosCalculados()])`); gancho de conexión en `conectarGoogleDrive` (12 s tras conectar) | ✔ **Formato de `anos-calculados.json`: `{formato,version,fecha,anios:{ID:{valor,origen}}}` con `origen` `'NACA'` o `'ANOCALC'`** (no `{ID:año}`: tratar la entrada como número escribiría «[object Object]»). Copia local en CFG `anocalcMapaLocal` = `{mapa:{ID:'año'} (solo origen ANOCALC), fecha, guardadoEn}`. Reglas: (1) **al arrancar solo se rellenan fichas con ANOCALC vacío**, nunca se pisa ni limpia (una ficha nueva calculada por `index.html` o un valor importado no se pierde) y no se escribe en la base; (2) **desde Drive se aplica el mapa entero** (lo que no está se limpia; las entradas NACA no se tocan) solo si `fecha` remota > local **estricta**, se guarda con `sPersonas(ids,{marcarANOCALCSucio:false})` en tandas de 500 y se actualiza la copia; (3) mapa vacío o corrupto: no se toca nada; (4) `guardarAniosCalculadosDrive` guarda la copia local **antes** de subir, con la misma `fecha`, para que un fallo de red no deje una copia vieja. La app **arranca siempre desconectada de Drive**, por eso la sincronización real ocurre tras conectar. Ni el botón «Recalcular año calculado (ANOCALC)» ni el recálculo manual viven en `nucleo.js`/`index.html` (⚠ ¿`motores.js`/`gestor.js`? no subidos). Probado con `node` y datos de ejemplo, **no contra Drive ni en navegador**. | nucleo.js, index.html |
| **El Libro (o Control) tarda en arrancar / quiero medir el arranque en el móvil** | Módulo `ARR` al principio de `nucleo.js` (`arrPaso`, `arrInforme`, `arrCopiar`, `arrMedirVisibles`, `arrGuardarUltimo`); cadena de arranque del Libro en `index.html`: `oDB()` → `lAll()` → `cargarInicial(d)` → `bIdx` → `continuar()` → `init()` (línea ≈12770); vigilante de 20 s al principio de `index.html` (`window.__etapa`); en Control, `cargarArbolControl()` | ✔ Solo **mide**, no cambia el comportamiento. Cada paso guarda tiempo, instante desde que se abrió la página, memoria (si el navegador la da: Safari y Firefox no) y la última repetición. Se ve en **Diagnóstico de memoria** (Libro: Herramientas → Diagnóstico, botón «Copiar informe»), en el **aviso de los 20 s** y en **Control → Estado de la sesión → «Copiar este informe»** (que añade el último arranque del Libro, guardado en `localStorage` como `arranqueUltimoLibro`). Para medir un paso nuevo: `var t=arrAhora(); … arrPaso('nombre',t,'detalle')`. | nucleo.js, index.html, index_control.html |
| **Quiero saber qué contiene el paquete de diferencias / por qué un dispositivo restaura completo** | `anotarPublicacionArbolOficial()` → `difPublicar()` (nucleo.js, constantes `DIF_*`); llamada desde **las dos** `subirCopiaADrive` (cambios.js:≈272 e index.html:≈12462: **hay que tocar ambas**) | ✔ Plan 2 · D3. Archivos en `ARBOL_OFICIAL`: `huellas-arbol.json`, `diff-arbol-NNNNNN.json`; `seq` también en `appProperties` de `backup-arbol.json` (ausente = no hay paquete: restaurar completo). La huella usa `difReemplazo` (igual que `reemplazoCopia`): si cambia qué campos van en la copia, cambiarlo en los dos sitios. | nucleo.js, cambios.js, index.html |
| **Al restaurar/«Actualizar datos» se pierden fichas locales** | `restaurarArbolOficialPrincipal()` (ya no pregunta nada: si no se puede por diferencias, lanza la restauración completa desde el `finally`) → `restaurarDesdeDrive()` (espera a `restaurarDesdeJSONTexto()` y solo anota la sincronización si devuelve `true`) → `restaurarDesdeJSONTexto()` (index.html) | ✔ Edición 13: **sin avisos ni confirmaciones**; el aviso D2 se quitó a petición del Archivero (las fichas borradas en local deben desaparecer). Restaurar **sustituye todo D** y no guarda ningún archivo previo. `compararLocalConOficial()` y `descargarFichasLocalesSinPublicar()` (nucleo.js) siguen definidas pero **ya nadie las llama**. Al actualizar por diferencias (`d4Preparar`/`d4Aplicar`) solo se conservan, sin preguntar, las fichas con cambios propios pendientes. | index.html, nucleo.js |
| **Quiero saber si la copia oficial de Drive va por detrás / cuántos cambios aprobados faltan por publicar** | Publicar: `subirCopiaADrive()` (cambios.js) → `marcarArbolOficialPublicado()` (nucleo.js, escribe `appProperties` `personas` y `publicadoEn` en `backup-arbol.json`); leer: `buscarArchivoBackupDrive()` (devuelve `appProperties`). Libro: `actualizarFechaArbolOficial()` + `pintarAvisosActualizacion()` (`remotoArbolPersonas`). Control: `leerCifraArbol()`, `arbCambiosSinPublicar()`, `pintarArbol()` | ✔ Plan 2 · D1. «Sin publicar» = registros `conforme` con `resueltoEn` posterior al `modifiedTime` de la copia oficial; las ediciones directas del Archivero no se ven. Sin `appProperties` (copia publicada antes de esta versión) no hay dato de personas. | nucleo.js, cambios.js, index.html, index_control.html |
| **El árbol de la ficha (pestaña Datos) se ve mal en el móvil: abuelos unos encima de otros** | `htmlEsquemaArbolFicha()` y CSS `.fac-*` (index.html) | ✔ Abuelos y padres usan `.fac-gen` (rejilla de 4 columnas; cada padre ocupa 2, bajo su pareja). No volver a `flex-wrap`: parte los abuelos en dos filas y parecen dos generaciones. | index.html |
| **No se ve una foto, o tarda** | `fotoDe(id)` → `urlFoto(id)` (nucleo.js) | Orden ✔: almacén local (si no está `obsoleta`) → Drive (solo con token válido y sin `pendiente`) → local otra vez → `p.FOTO` (data URL) → `null`. **Los errores de Drive se tragan sin avisar** (`catch(e){}`), así que «no hay foto» y «falló la red» se ven igual. Mirar consola y `fotosResumen()`. La lista de Drive se cachea 30 min (`FOTOS_LISTA_VIGENCIA_MS`): botón «Actualizar lista». | nucleo.js |
| **Una foto nueva no llega a Drive** | `fotosSubirUna(id)` y `fotosProcesarSalida()` | La foto queda con `pendiente:true` en `GenealogiaFotos/meta`; cada fallo suma `intentos` y guarda `error` (200 caracteres). Un `sesion_caducada` corta toda la bandeja. | nucleo.js |
| **«Se perdió la sesión de Google» a mitad de un proceso** | `tokenDriveValido()` (margen de 30 s), `descargarFotoDriveRobusta()` | Los procesos largos de fotos comprueban el token en cada vuelta y paran. `descargarFotoDriveRobusta` **lanza objetos** `{pausa}`, `{red}` o `{descarga}`, **no `Error`**: no tienen `.message`. Los avisos «con error: N» no dicen el motivo. | nucleo.js, fotos.js |
| **Descargas de fotos fallan por cuota o 429/403** | `descargarFotoDriveRobusta` | ✔ Reintentos: red 3; 401 2 (luego pausa); 429 y 5xx hasta 4 con espera 1,5 s × n; 403 hasta 2. Lo que no está verificado es qué ocurre con «cuota de almacenamiento llena» al **subir** (`subirArchivoDriveVerificado`, no leída) ⚠. | nucleo.js |
| **La IA cambia la ropa / uniforme** | Casilla «Vestir de época» (`#gem-vestir`) → `gemEstado(id).vestir`, **por defecto `true`** ✔ | Con `true` el prompt manda vestir con ropa de época y la IA sustituye el uniforme. Con `false` el prompt dice «conservar exactamente la ropa». Texto en `gemConstruirPrompt(id)`. | nucleo.js |
| **El prompt de Gemini no dice lo que quiero** | `gemConstruirPrompt(id)` (foto) y `gemConstruirPromptHistorico(...)` (retrato histórico) | Las opciones por defecto están en `gemEstado()`; la botonera en `gemPanelHtml()`; `gemActualizar()` copia la interfaz al estado. Se pinta en `#fotPrompt` desde `fotos.js` (llama a `gemPanelHtml`). | nucleo.js |
| **Foto reducida: pierde fondo crema, queda pequeña o pixelada al imprimir** | `fotReducir(blob)` (fotos.js) | ✔ La usan **tres flujos**: «Sustituir» (`fotProponer`), subida por lotes (`fotSubirLote`) y «Reducir fotos de más de 250 KB». Tocarla cambia los tres. Constantes en §9. | fotos.js |
| **Quiero dar a la IA la guía y los archivos para un arreglo** | Mosaico «Ayuda técnica (IA)» en Control → `abrirAyudaIA()` (index_control.html) → `ayudaia.js` | ✔ Arma un ZIP con `LEEME_PARA_LA_IA.md` (lo genera al vuelo), `4-GUIA_TECNICA.md`, `5-INDICE_SIMBOLOS.md` y los archivos del caso elegido. Lee los archivos **publicados** (fetch con `?v=` aleatorio): da lo que hay en la web, no lo que hay en el ordenador. La lista de casos `IA_CASOS` sale de esta tabla §1: **al añadir o cambiar una fila de §1, revisar `IA_CASOS`**. | ayudaia.js |
| **Recuperar originales de `FOTO-BORRADAS` (por día y hora)** | `fotRecPanel()`, `fotRecBuscar()`, `fotRecEjecutar()` (fotos.js) y `archivarFotoEnBorradas()` (nucleo.js:3668), `fotDevolverOriginales()` (botón «Devolver originales de ese día» de la página) | ✔ Al archivar, el archivo se renombra `AAAA-MM-DD_<ID>.jpg` y se le ponen propiedades de Drive `origenPersonaId`, `borradaEl` (ISO exacto), `borradaPor`, `nombreOriginal`. Se busca por `borradaEl`, no por el nombre. Si una persona tiene varios en la franja, se toma el de mayor tamaño. No mueve nada de `FOTO-BORRADAS`. | fotos.js |
| **Sustituir una foto no deja el original en `FOTO-BORRADAS`** | `fotSustituir()` | ✔ Solo el Archivero archiva el original; un Cronista pisa el contenido. | fotos.js |
| **«Reducir fotos pesadas» no toca algunas** | `fotReducirPesadas()` | ✔ Salta las que: no pasan de 250 KB (`FOT_PESADA`), no tienen persona en `PI`, están `pendiente`, o ganarían menos del 10 % (cuentan como «sin ganancia»). Original → `FOTO-BORRADAS` (`archivarPrevia:true`). | fotos.js |
| **Copia en carpeta/ZIP incompleta** | `fotCopia(enZip)` | ✔ 4 descargas en paralelo; ZIP en partes de ≈200 MB (`FOT_ZIP_MAX`); «Copia incompleta» si hay errores o pausa; guarda `fotUltimaCopia` en localStorage solo si fue completa. | fotos.js |
| **«Descargar para usar sin conexión» no baja todo** | `fotSinConexion()` | ✔ Tope **2.000 fotos o 150 MB** (`FOT_CACHE_N`, `FOT_CACHE_BYTES`). Con 5.000 fotos **nunca cabrán todas**. | fotos.js |
| **El análisis de calidad no arranca** | `fotCalIniciar()`, `fotCargarDetector()` | ✔ Carga MediaPipe desde jsDelivr y los modelos desde `storage.googleapis.com`: sin esa red no funciona. Criterios en `FOT_CRIT` (cuadrada ±2 %, margen 8 %, cabeza ≤65 %, etc.). | fotos.js |
| **Un cambio no aparece en otra pestaña** | `datosAvisarOtrasPaginas(ids,todo)` | ✔ `sPersonas` avisa con los ids; `sAll` con «todo». BroadcastChannel `ancestros-datos`. Solo escuchan las páginas que lo piden. | nucleo.js |
| **Tras guardar, hermanos/hijos no cuadran** | `bIdx(D)` | ✔ Rehace `PI`, `HD`, `HERM_PM`. Hay que llamarla tras cambiar `PADRE`, `MADRE`, `M1…M6`. | nucleo.js |
| **Datos locales incompletos tras cerrar durante un guardado masivo** | `sAll(d)` | ✔ **No es atómico**: primero `clear()` en una transacción y luego lotes de 2.000 en transacciones separadas. Un cierre a medias deja el almacén local parcial. Recuperar desde `backup-arbol.json` de Drive o copia local. | nucleo.js |
| **Un booleano guardado vuelve como texto** | `lAll()` | ✔ Fuerza a `String` una lista fija de campos (`FALLECIDO`, `FOTO_RECON`, `REVISADA`…). `'false'` es verdadero en JS: comparar contra el texto exacto (`isAl()` ya contempla varias formas). | nucleo.js |
| **Alguien ve de más o de menos** | `puedeVerPersona(id)`, `tipoUsuarioActual()` | ✔ Comprobar que `MODO_PRUEBA_ACCESO` es `false`: en `true`, cualquier cuenta de Google válida pasa aunque no esté en `usuarios.json`. | nucleo.js |
| **No traspasa la sesión de Libro a Control** | `irAControl()`, `guardarTraspasoDrive()`, `aplicarTraspasoDrive()` / `recogerTraspasoDrive()` | ◻ Token de un solo uso, 2 min, en `sessionStorage` (`libro_traspasoDrive`). Control, si no lo recibe, pide conectar. | index.html, index_control.html, nucleo.js |
| **Quiero reservar un tramo de IDs a un Cronista o a mí** | Mosaico «IDs reservados» → `abrirIdsReservados()` (index_control.html) → `idsreservados.js` (`idsCargar`, `idsAnadirTramo`, `idsQuitarTramo`, `idsGuardar`) | ✔ Los tramos viven en `Datos/ids-reservados.json`, campo `tramos`, junto a la lista `reservados` de IDs sueltos. `guardarIdsReservadosDrive(fileId,etag,reservados,tramos)` **conserva** los tramos leídos con `leerIdsReservadosDrive()` si no se le pasan. Escritura con `If-Match`: un 412 relee y pide repetir. ✔ `reservarIdNuevo()` (gestor.js) **prefiere un hueco del tramo de la cuenta** (`idsTramosDeEmail`) y **nunca toma un ID de un tramo ajeno** (`idEnTramoAjeno`); sin tramos se comporta como antes. ⚠ Otros caminos que asignen IDs (p. ej. `importar.js`, `importged.js`, no leídos) pueden no respetarlos todavía. | nucleo.js, idsreservados.js, gestor.js |
| **Un cambio se queda «pendiente» al dar Conforme** | `aprobarCambio(id)`, `aprobarTodosCambios()`, `aplicarCambioALaBase(c)` (cambios.js); motivo en `motivoCambioNoAplicable(c,arr)` | ✔ Si no se puede aplicar, el motivo se **anota en el propio registro** (`c.error`, `c.errorEn`, y `actualizadoEn` para que gane al fusionar) y se ve en la tarjeta («No se pudo aplicar…»). Al aplicarse bien se borra (`limpiarErrorCambio`). Otras excepciones (red, Drive) siguen siendo solo un aviso: no se anotan en ningún registro. | cambios.js |
| **Un Cronista tiene varios registros pendientes de la misma ficha / `cambios-arbol.json` pesa demasiado** | `registrarCambiosDesdeSnapshots(antes,despues,tipo)` → `unirRegistrosNuevos` → `fundirRegistroPendiente` (gestor.js); guardado con `actualizarCambiosArbolAtomico(transformar)` (cambios.js); campos que no se registran: `CAMBIOS_IGNORAR` y todo el que empiece por `_` (`camposDiferentes`) | ✔ **Una ficha, un registro por Cronista** mientras esté `pendiente`: se funden editar, vincular, fusionar, crear y eliminar; por campo se conserva el primer `antes` y el último `despues` (si vuelve al original, desaparece); tipo resultante = el más fuerte (eliminar > crear > fusionar > vincular > editar); `crear`+`eliminar` y los cambios que se deshacen **anulan** el registro. Un registro ya `conforme`/`rechazado`, o un `eliminar`, no se reabre: lo nuevo va en otro registro. La fusión ocurre dentro del guardado con `If-Match` (relee Drive en cada intento), no con `guardarCambiosArbolCompleto`. Antes de 2026.12.15.1 cada edición era un registro y `FOTO` (≈73 KB cada una) viajaba dentro: el fichero llegó a 15 MB con 639 registros. | gestor.js, cambios.js |
| **La «Ayuda técnica» descarga el paquete sin la guía** | `iaDescargar()`, `iaLeerConAlternativas()`, `iaEstadoGuia()` (ayudaia.js) | ✔ Lee los archivos **publicados** junto a `index_control.html` con el nombre exacto; si no están, prueba nombres como `4-GUIA_TECNICA (1).md` y los guarda con el nombre bueno, avisa antes de descargar sin ellos, lo marca en `LEEME_PARA_LA_IA.md` y ofrece enlaces «Descargar la guía / el índice». Si el aviso persiste, **no están publicados con ese nombre**. | ayudaia.js |
| **Aviso de versión en consola** | `NUCLEO_VERSION`, `APP_VERSION`, `*_VERSION` | Ver §8. Solo escribe aviso, pero indica caché mezclada. | los archivos citados |
| **Etiquetas, Galería o reinos fallan** | Formato exacto `Rey/Reina/Dirigente de <territorio> (año-año)` y `Personaje relevante (<categoría>)` | ◻ La Galería depende de ese formato. Catálogo en nucleo.js («CATÁLOGO DE ETIQUETAS»). | index_linajes.html, nucleo.js |
| **Galería sin conectar / abeja gris** | `sesion()`, `conectarAqui()`, `drvCtx()`, `actualizarDrive()` | ✔ Sesión propia en `sessionStorage` `lb_gal_drive`; el token dura ≈1 h. La app borra el suyo al salir (`pagehide`). | index_linajes.html |
| **Galería no deja editar / no reconoce el perfil** | `cargarPerfil()`, `gestor()`, objeto `PROPIO` | ✔ Lee `ARBOL_OFICIAL/usuarios.json` (o su copia local). | index_linajes.html |
| **Galería: «no hay biografía», escudos o categorías no salen** | `cargarBiografias()`, `PROPIO.linajesEscudosCargar`, `etiquetasCfg()` | ✔ Sin Drive: solo lo guardado en el dispositivo. | index_linajes.html |
| **Galería: recorrido raro o muestra a quien no debe** | `recVecinos()`, `recVisible()`; `abrirGaleriaIlustres()` | ✔ No hay paso directo entre hermanos. Ocultos: `lb_gal_ocultos`. | index_linajes.html, index.html |
| **Sale la barra de Android al abrir la Galería** | `abrirGaleriaIlustres()` | ✔ Instalada como app: misma ventana; en navegador: pestaña nueva. | index.html |
| **Galería, pestaña Mapa: barra de años, «Anterior / Recorrer / Siguiente», retratos o fronteras** | `mapa.js`: `dibujar()` (barra y tarjetas), `mapa()` (fronteras, retratos, zoom), `indice()` (quién gobierna cada año) | ✔ Si se ve la versión antigua, comprobar el `?v=` de `mapa.js` en `cargarMapa()`. | mapa.js, index_linajes.html |

---

## 2. De lo que se ve en pantalla a la función

Buscar aquí la etiqueta que cita el usuario. Archivo de la pantalla: `index_control.html` salvo que se indique.

| Texto en pantalla | id / selector | Función | Definida en |
|---|---|---|---|
| Mosaico «Gestor de fotos» | `data-abre="fotos"` | `abrirFotos()` → carga `cambios.js`, `fotos.js?v=APP_VERSION-calidad` | index_control.html |
| Pestañas Biblioteca · Editar con IA · Importar / actualizar · Sin persona y diagnóstico · Calidad | `#fotTabBib`, `#fotTabEd`, `#fotTabImp`, `#fotTabDiag`, `#fotTabCal` | `fotPestana(...)` | fotos.js |
| Filtro «Pesadas (más de 250 KB)» | `#fotFiltro` | `FOT_FILTROS.pesada` | fotos.js |
| **Reducir fotos de más de 250 KB** | `#fotReducirBtn` (oculto hasta que hay pesadas) | `fotReducirPesadas()` + `fotReducir()` | fotos.js |
| Descargar para usar sin conexión | — | `fotSinConexion()` | fotos.js |
| Copiar a una carpeta · Descargar en ZIP (todas) | — | `fotCopia(false)` · `fotCopia(true)` | fotos.js |
| Subir (fotos desde el ordenador) | `#fotImpSubir` | `fotElegir()`, `fotSubirLote()` | fotos.js |
| Analizar fotos / filtro de problemas | `#fotCalBtn`, `#fotCalFiltro` | `fotCalIniciar()`, `fotEvaluar()`, `fotMedirFondo()` | fotos.js |
| Orden de la **Biblioteca** (pestaña) | `#fotRejilla` | `fotCargar()` ordena por `m` (fecha de modificación en Drive, de la lista `fotosListaDrive`), **más recientes primero**; sin fecha, al final y por apellido como antes. `fotPintar()` la muestra como «cambio dd/mm/aaaa» | fotos.js |
| Filtros de Calidad **«No es cuadrada»**, **«Fondo no homogéneo»**, **«Fondo de otro tono que el crema»** | `#fotCalFiltro` (opciones en index_control.html) | ✔ `fotCalPintar()` ordena «No es cuadrada» por `fotCalDesvRel` (|ln(alto/ancho)|, de la más alejada de 1 a la más cercana) y los filtros de fondo por `fotCalTono` (distancia ΔE76 al crema, de mayor a menor). Cada foto guarda en `fotCalRes[id]` (localStorage `fotCalidad`): `k` clave, `m` motivos, **`r` alto/ancho** y **`t` distancia al crema** (`fotAnalizar` → `fotMedirFondo` → `fotDeltaE`). Las entradas antiguas no tienen `r`: «Analizar fotos» repite solo esas | fotos.js |
| **Gestor de datos** (no «Gestión de datos») → categorías de apellidos | tarjeta de cada categoría, id `ape_<etiqueta>` | ✔ `construirCategoriasMantenimiento()` (gestor.js) agrupa por `etiqueta` lo que devuelve `detectarDiscrepanciasApellidos()`; el texto de ayuda y el icono salen de `apeMetaPorEtq`. Un problema es `{etiqueta, mensaje, verId, verId2, ver2, aplicar, acciones:[{etiqueta, aplicar}\|{etiqueta, ignorarClave}]}`; «No es un error» guarda en `APC_IGNORADOS` (`apcClaveIgn(p)+'\|…'`) | gestor.js |
| Categoría **«Apellido vacío deducible de padre, madre o hijos»** (id `ape_apellido_vacio_deducible_de_padre_madre_o_hijos`) | — | ✔ `gesDetectarApellidosVacios()` (gestor.js), llamada al final de `detectarDiscrepanciasApellidos()`. Hijos nacidos desde `GES_CFG.APE_VACIO_ANIO_MIN` (1800; año real o `ANOCALC` guardado). Padre.APELLIDO1 = hijo.APELLIDO1; madre.APELLIDO1 = hijo.APELLIDO2; y al revés. Hacia el padre o la madre solo si todos los hijos coinciden. Solo personas españolas (`apeContextoEspana`: algún lugar de España y ninguno de otro país; `GES_CFG.APE_VACIO_EXIGE_ESPANA`). Excluye otro alfabeto, valores de relleno, Portugal/Brasil, anglosajones y realeza | gestor.js |
| Eliminar seleccionadas (Calidad) | `#fotCalEliminar` | `fotCalEliminar()` | fotos.js |
| Copiar foto · Descargar · Pegar · Restaurar original | `#fotCopiar`, `#fotBajar` | `fotCopiarFoto()`, `fotDescargar()`, `fotPegar()`, `fotRestaurar()`, `fotProponer()` (reduce y muestra antes/después) | fotos.js |
| Recuperar originales de FOTO-BORRADAS (pestaña «Sin persona y diagnóstico», abajo) | `#fotRecup`, `#fotRecDesde`, `#fotRecHasta`, `#fotRecModo`, `#fotRecBuscar`, `#fotRecGo` (creados desde JS, no están en el HTML) | `fotRecPanel()`, `fotRecBuscar()`, `fotRecEjecutar()` | fotos.js |
| Ayuda técnica (IA) (mosaico, solo Archivero) | `data-abre="ayudaia"`, `#vistaIA`, `#iaCaso`, `#iaTexto`, `#iaArchivos`, `#iaBajar` | `abrirAyudaIA()` (página) → `iaPintar()`, `iaDescargar()`, `iaLeame()`, `iaZip()` | index_control.html, ayudaia.js |
| IDs reservados (mosaico, solo Archivero) | `data-abre="idsreservados"`, `#vistaIds`, `#idsCont`, `#idsPara`, `#idsDesde`, `#idsCuantos`, `#idsAnadir` | `abrirIdsReservados()` (página) → `idsCargar()`, `idsPintar()`, `idsProponerHueco()`, `idsAnadirTramo()`, `idsQuitarTramo()` | index_control.html, idsreservados.js |
| Devolver originales de ese día (Diagnóstico) | `#fotRestBarra`, `#fotRestDia` | `fotDevolverOriginales()` → `fotRecBuscar()` | index_control.html, fotos.js |
| **Sustituir** | `#fotSustituirBtn` | `fotSustituir()` ✔: guarda la foto local `pendiente` y la sube; **solo el Archivero** manda el original a `FOTO-BORRADAS` (`archivarPrevia:esAdministrador()`); un Cronista pisa el contenido del archivo | fotos.js |
| Panel del prompt (Editar con IA) | `#fotPrompt`, `#gem-panel` | `gemPanelHtml(id,p)` | nucleo.js |
| Imagen de partida (foto / retrato histórico) | `#gem-modo` | `gemActualizar(id,'modo')` | nucleo.js |
| **Ampliar el encuadre** | `#gem-encuadre` | `e.encuadre` (defecto `true`): añade cuello, hombros, medio pecho; la cara baja al 30-35 % | nucleo.js |
| **Acercar el encuadre** | `#gem-acercar` | `e.acercar` (defecto `false`) | nucleo.js |
| Postura natural | `#gem-postura` | `e.postura` | nucleo.js |
| **Vestir de época** | `#gem-vestir` | `e.vestir` (defecto **`true`**) | nucleo.js |
| Ropa concreta / Ropa que lleva en la foto | `#gem-ropa` / `#gem-ropaactual` | `e.ropa` / `e.ropaActual` | nucleo.js |
| Sombrero o tocado | `#gem-sombrero` | `e.sombrero` | nucleo.js |
| Fondo (crema #FBF7F0, gris, azul, verde) · Fondo claro y del color exacto | `#gem-fondo` · `#gem-fondoclaro` | `GEM_FONDOS`, `e.fondo` (defecto `'crema'`) · `e.fondoClaro` | nucleo.js |
| Corregir bordes y rayas | — | `e.bordes` | nucleo.js |
| Rasgos confirmados (barba, bigote…) | — | `GEM_RASGOS`, `GEM_CHOQUE` | nucleo.js |
| Limpiar árbol con IA (generar prompt) | `#gesBtnLimpiarIA`, `#modalPromptLimpiezaIA` | `mostrarPromptLimpiezaIA()`, `copiarPromptLimpiezaIA()` | ⚠ definición no localizada (no está en nucleo.js, fotos.js ni index_control.html: probablemente `gestor.js`) |

---

## 3. Mapa de archivos

| Página | Para qué | Quién |
|---|---|---|
| `index.html` | **El Libro**: Buscar, Árbol, Ficha, Cronología, Relación, Documentos | Todos |
| `index_control.html` | **Panel de control** (mantenimiento y administración) | Cronista y Archivero |
| `index_linajes.html` | **Galería de Ilustres** (autónoma: no carga `nucleo.js`; conecta con Drive por sí sola, §3.3) | Todos |

```mermaid
flowchart LR
  L[index.html<br>El Libro] <-->|misma pestaña| C[index_control.html<br>Control]
  L -->|otra pestaña| G[index_linajes.html<br>Galería]
  N[nucleo.js] --> L
  N --> C
  C -->|bajo demanda| M[Módulos .js]
  L --> DB[(IndexedDB)]
  C --> DB
  G --> DB
  L <--> D[(Google Drive)]
  C <--> D
  G <--> D
```

### 3.1 Dónde está qué dentro de `nucleo.js` ✔ (edición 12, sobre 2026.12.19.18: 4.000 líneas; **re-verificadas solo las zonas «Almacén de datos» e «Índices»**; el resto de filas son de la edición 11 y están desplazadas ≈ +310 líneas desde el almacén de datos en adelante; los límites son aproximados, los números entre paréntesis exactos)

**Los títulos de sección de `nucleo.js` son notas históricas de cambios, no límites.** `sAll` está bajo «indicador de progreso de Drive» y `lAll` bajo «evita sincronizaciones simultáneas». No fiarse del título: usar `5-INDICE_SIMBOLOS.md` o `grep -n`.

| Zona | Líneas ≈ | Contenido |
|---|---|---|
| Medición del arranque (`ARR`, Plan 2 · A1) | 6–95 | `NUCLEO_VERSION` (6), `arrPaso` (16), `arrInforme` (50), `arrMedirVisibles` (76) |
| Cabecera, sesión de Drive, guardián y permisos | 95–373 | guardar/restaurar/borrar sesión, `esAdministrador` (220), `esLector`, compartir/revocar acceso por correo |
| **Almacén de datos, índice ligero y textos aparte** | 374–1010 | `oDB` (374, crea también `indice`), **índice ligero (Plan «Índice ligero»)** (≈497–800): `IDX_VERSION` (504), `idxRegistro` (507), `idxEsValido` (517), `idxAsegurarFondo` (524), `FICHA_LIGERA` (557), `fichasPendientes` (565), **`lArranque` (614)**, `fichasVecindad` (709), **`fichasAsegurar` (725)**, `fichasPendientesDe` (735), `fichasAsegurarConTextos` (743), `fichasAsegurarTodasProgreso` (749), `fichasArrancarFondo` (779); **textos pesados aparte (Plan 2 · C1)** (≈800–925): `TEXTOS_PEND` (800), `textosHidratarLista` (844), `textosAsegurar` (861); **`sAll` (926)**, **`lAll` (988)**, `guardarValorCFG`/`leerValorCFG` |
| Conexión con Google | 780–890 | CFG, **`conectarGoogleDrive` (811)** (gancho `anocalcSincronizarDesdeDrive` a los 12 s), `tokenDriveValido` (885) |
| Escudos, biografías, ids reservados | 890–1143 | Drive: `escudos`, `Datos` |
| **Prompt de Gemini (`GEM_*`)** | **1144–1430** | `GEM_FONDOS` (1144), `gemEstado` (1165), `gemConstruirPromptHistorico` (1191), **`gemConstruirPrompt` (1228)**, `gemPanelHtml` (1269), `gemActualizar` (1309) |
| Etiquetas y utilidades de Drive | 1431–1514 | catálogo de reinos/categorías, `subirArchivoDriveVerificado` (1431) |
| Cola de borrado y `FOTO-BORRADAS` | 1515–1640 | `eliminarFotoPersonaDeDrive` (1515) |
| **Almacén de fotos** | **1643–2076** | `fotosListaDrive` (1643), `fotosSubirUna` (1758), `fotoDe` (1803), `urlFoto` (1826), carga perezosa, `fotosAlConectar` (2031) |
| Descarga robusta, **años calculados en Drive y copia local** | 2077–2255 | `descargarFotoDriveRobusta` (2077), `guardarAniosCalculadosDrive` (2112), `cargarAniosCalculadosDrive` (2129), **bloque ANOCALC copia local** (2155–2250; `arrancarAnosCalculados` 2234) |
| Copia local, paquete de diferencias, identidad, usuarios | 2256–2769 | `guardarBackupArbolLocal`, `difPublicar` (2385), sesión recordada |
| **Visibilidad y perfiles** | 2770–3196 | **`MODO_PRUEBA_ACCESO` (2770)**, `puedeVerPersona` (3445), rama de «amigo» |
| **Índices y registro de cambios** | ≈3500–3575 | `HERM_PM`, `BIDX_NK` (3511), `bIdxNombresDiferidos` (3512), **`bIdx` (3523)** |
| ANOCALC (motor), dibujitos, duplicados, búsqueda | 3261–3447 | `getYear` (3263), motor de años estimados v2 (≈3264), `getYearReal` (3293) |
| **Guardado parcial y aviso entre páginas** | 3448–3683 | `datosAvisarOtrasPaginas` (3448), **`sPersonas` (3837)**, `archivarFotoEnBorradas` (3668) |

### 3.2 Resto de archivos ◻

| Archivo | Contenido | Lo carga |
|---|---|---|
| `nucleo.js` | Datos, Drive, sesión, perfiles, visibilidad, **fotos y prompt de Gemini**, utilidades | Libro y Control, antes de su script principal |
| `guias.js`, `novedades.js` | Textos de guías imprimibles; `APP_CHANGELOG` | Libro, bajo demanda |
| `mapa.js` | ✔ Pestaña Mapa de la Galería; lee `mapa/territorios.json`, `mapa/fronteras.json` y los GeoJSON de fronteras | Galería, al entrar en la pestaña |
| `sw.js` | Service worker (red primero, caché de respaldo) | Libro |
| `ayudaia.js` | ✔ Mosaico «Ayuda técnica (IA)»: ZIP con guía, índice, LEEME y archivos del caso | Control, bajo demanda |
| `manifest.json`, `privacidad.html`, `musica1…10.mp3` | Instalación, política, música | navegador / Libro |

**Módulos de Control** (carga bajo demanda con `cargarScriptControl(src)`, que ✔ cachea cada `src` una sola vez por sesión de página):

| Mosaico | Cargador | Scripts, en orden | Perfil |
|---|---|---|---|
| Registro de cambios | `abrirCambios` | cambios | Cronista y Archivero |
| Aportaciones | `abrirAportacionesControl` | cambios, usuarios, aportaciones | Cronista y Archivero |
| Gestor de datos | `abrirGestor` | cambios, gestor | Cronista y Archivero |
| **Gestor de fotos** | `abrirFotos` | cambios, **fotos** (usa además exportar para el ZIP) | Cronista y Archivero |
| Informes y pósters | `abrirInformes` | html2canvas, jsPDF, informes | Cronista y Archivero |
| Investigación | `abrirInvestigacion` | cambios, gestor, investigacion | Cronista y Archivero |
| Etiquetas y linajes | `abrirEtiquetasControl` | cambios, etiquetas | Cronista y Archivero |
| Árbol oficial | `abrirArbol` | cambios | Archivero |
| Exportar (GEDCOM) | `abrirExportar` | exportar | Archivero |
| Importar cambios | `abrirImportar` | cambios, importar | Archivero |
| Importar GEDCOM | `abrirImportGed` | importged | Archivero |
| Usuarios y conexiones | `abrirUsuarios` | cambios, usuarios | Archivero |
| Motores | `abrirMotores` | cambios, gestor, motores | Archivero |
| Frases / Carpeta raíz | `abrirFrases`, `abrirCarpeta` | archivero | Archivero |
| **Ayuda técnica (IA)** | `abrirAyudaIA` | ayudaia (no necesita cambios.js) | Archivero |
| **IDs reservados** | `abrirIdsReservados` | cambios, idsreservados | Archivero |

**Dependencias** (todos necesitan además `nucleo.js`):

| Módulo | Necesita |
|---|---|
| `gestor.js`, `importar.js`, `etiquetas.js`, `usuarios.js` | `cambios.js` |
| `aportaciones.js` | `cambios.js`, `usuarios.js` |
| `motores.js`, `investigacion.js` | `cambios.js`, `gestor.js` |
| `fotos.js` | `cambios.js`, `exportar.js` |
| `idsreservados.js` | `cambios.js` (por `confirmarApp`) y el árbol cargado en `D` |
| `exportar.js`, `informes.js`, `archivero.js`, `importged.js`, `ayudaia.js` | solo núcleo y página |

Cambiar `cambios.js` o `gestor.js` afecta a varios mosaicos; cambiar `nucleo.js` afecta a las dos páginas principales.

### 3.3 Galería de Ilustres sin la app ✔ (edición 14)

- **Puente propio `PROPIO`:** repite las funciones `linajes…` y `firma…` de la app (perfil, biografías, escudos, iconos, etiquetas, firmas). Si se cambia una en `index.html` o `etiquetas.js`, revisar su gemela.
- **Sesión:** `sesion()` toma, por orden, el traspaso `libro_traspasoDrive`, la sesión viva de la app y `lb_gal_drive`. Al salir deja un traspaso `de:'galeria'`, que `index.html` recoge al cargar.

### 3.4 Pestaña Mapa de la Galería ✔ (edición 16)

- **Carga:** `cargarMapa()` en `index_linajes.html` pide `mapa.js?v=…` al entrar; **al cambiar `mapa.js`, cambiar ese `?v=`** y publicar primero `mapa.js`.
- **Puente:** `window.GAL_MAPA` (lo que la Galería presta al mapa) y `window.MapaHist` (`pintar`, `escudo`).
- **Barra de años:** va en `dibujar()`; los extremos se redondean al siglo según los datos del árbol; el año grande se puede escribir. «Anterior / Siguiente» saltan al año en que cambian los gobernantes.
- **Fuente de las fronteras (no se muestra en pantalla, por decisión del dueño):** historical-basemaps, https://github.com/aourednik/historical-basemaps, licencia GPL-3.0. Conservar esta nota.
- **Constantes duplicadas** (cambiarlas en los dos sitios): Client ID, alcance de Drive, carpeta raíz por defecto y cuenta del Archivero.
- **Con la app abierta (`window.opener`)** se sigue usando para «Abrir en el árbol», datos en memoria, mi ficha y visibilidad. Sin ella: `index.html?persona=ID`, IndexedDB, `lb_gal_yo` / `lb_yo` y `lb_gal_ocultos`.
- **Móvil:** biografía del personaje del día limitada en altura y recorrido plegado (`.dia-rec.abierto`).
- **Limitaciones:** por enlace directo no existe `lb_gal_ocultos` (privacidad); una foto guardada sin la app va a `FOTO/<ID>.jpg` y entra en el árbol con «Importar fotos».

---

## 4. Contrato global ◻

- Todos los scripts son **clásicos, no módulos**: comparten ámbito global y los `onclick="…"` dependen de ello. No convertir a `import/export` ni envolver en funciones.
- Si dos archivos definen la misma función, **gana el último cargado**.
- Cada página declara las variables que `nucleo.js` espera: `DB, ST, BK, CFG, db, D, PI, HD, cid, editSec, pantallaBusquedaActiva`.
- `D` = lista de personas; `PI` = índice por ID; `HD` = hijos por ID; `HERM_PM` = hermanos por clave `PADRE|MADRE`. Tras cambiar vínculos, `bIdx(D)`.
- `bIdx` ✔ también **añade a cada persona en memoria** los campos `_nombreBusq` y `_nombreTokens` (texto de búsqueda normalizado) y, desde .18, no los recalcula si nombre y apellidos no cambiaron (`BIDX_NK`, `WeakMap`, no es un campo de la ficha). ⚠ Comprobar que `_nombreBusq`/`_nombreTokens` no se persisten ni se exportan.
- **(Edición 12) `D[i]` puede ser una ficha ligera** hasta que sus campos completos lleguen (`FICHA_LIGERA.has(p)`; `fichasPendientes()`): solo trae el núcleo del índice y el resto de campos valen `''`. Código nuevo que lea lugares, fechas completas, etiquetas, observaciones, fotos o motivos debe esperar con `esperarFichasCompletas(fn,id)` (Libro) o pedir las fichas con `fichasAsegurar(ids)` / `fichasAsegurarConTextos(ids)`. Nunca escribir una ficha ligera sin hidratarla (lo hacen `sAll`, `sPersonas` y `textosGuardarSoloAlmacen`).
- Ganchos que `nucleo.js` llama y **cada página debe definir** (Control los define vacíos o reducidos): `refrescarGrupoAdminHerramientas`, `avisarSiCuentaNoEsAdmin`, `actualizarFechaArbolOficial`, `refrescarFichaTrasConectar`, `doSrch`, `renderEventosFamiliares`, `fotosAlConectar`, `procesarFotosPendientesBorrar`, `sincronizarManualHTMLADrive`, `actualizarDriveStatusPill`. **Quien añada una llamada nueva desde el núcleo debe definir el gancho en ambas páginas.** ✔ En el Control nuevo, `fotosAlConectar` y `sincronizarManualHTMLADrive` están definidas **vacías** y, al cargarse después, **anulan** las de `nucleo.js` (líneas 1528 y 1651): en Control no hay sincronización automática de fotos al conectar. ⚠ Confirmar que es lo deseado.
- Exclusión mutua de procesos de fotos ✔: `fotCopiando` / `fotSubiendoLote` impiden lanzar a la vez copia, reducción, descarga sin conexión y subida por lotes.

---

## 5. Datos ◻ (salvo lo marcado)

### 5.1 Ficha de persona (almacén `personas`, clave `ID`)

| Grupo | Campos |
|---|---|
| Identidad | `ID`, `NOMBRE`, `APELLIDO1`, `APELLIDO2`, `SEXO` |
| Parentesco | `PADRE`, `MADRE` (IDs) |
| Cónyuges | `M1`…`M6` (ID), `MF1`…`MF6` (fecha), `ML1`…`ML6` (lugar) |
| Nacimiento / defunción | `NACD/NACM/NACA`, `LUGARNAC`; `DEFD/DEFM/DEFA`, `LUGARDEF`, `FALLECIDO` |
| Texto y grupos | `OBSERVACIONES`, `ETIQUETAS` (`;` o `\|`), `AMIGOS` |
| Foto | `FOTO`, `TIENEFOTO`, `FOTO_BASE`, `FOTO_RECON`, `FOTO_FECHA` |
| Estimaciones | `ANOCALC` y `ANOCALC_*`; `LUGARCALC`, `LUGARCALC_CONFIANZA`, `LUGARCALC_MOTIVO` |
| Otros | `APROX`, `MotivoAprox`, `NoVISIBLE`, `BORRAR`, `REVISADA`, `FechaEdicion` |

**Al añadir un campo nuevo a la ficha**, además de la lista de §11: ✔ revisar la lista fija de `lAll()` (nucleo.js:380), que normaliza campos conocidos a texto.

### 5.2 Almacenamiento del navegador

| Base IndexedDB | Almacenes | Uso |
|---|---|---|
| `Genealogia` | `personas`, `copias`, `configuracion`, `cambios`, **`indice`** ✔ | Árbol y configuración; `indice` = registro ligero por persona (clave `ID` como texto), creado por `oDB` al subir la versión de la base una sola vez (conserva los datos). Su marca de validez es la clave `indiceEstado` de `configuracion` |
| `GenealogiaFotos` ✔ | `blobs`, `meta`, `lista` | Fotos bajo demanda, estado de cada foto, lista de Drive cacheada |
| `GaleriaEscudos` | `escudos` | Caché de escudos |

No cambiar nombres ni versiones sin plan de migración: las tres páginas las comparten. ✔ El almacén `copias`/`BK` **ya no se escribe ni se lee** en los guardados parciales (comentario del propio código).

**Claves de `localStorage` / `sessionStorage` vistas en el código ✔:** `libro_traspasoDrive`, `libro_irControl`, `libro_volverConectado`, `libro_personaActiva` (sessionStorage); `conexionRegistrada`, `lb_tema`, `fotUltimaCopia`, `fotCalidad` (localStorage). ◻ de la edición 1: `libroAncestros_driveSession_v1`, `libroAncestros_identidadRecordada_v1` (30 días), `libroAncestros_usuariosCache_v1`, `libroAncestros_driveModoManual_v1`, `lb_yo`, `lb_gal_abeja_cerrada`. Galería (✔ edición 14): `lb_gal_drive` (sessionStorage); `lb_gal_ocultos`, `lb_gal_yo`, `lb_yo` (localStorage).

**Añadido en la edición 11 ✔:** almacén `configuracion` (CFG), clave `anocalcMapaLocal` (`{mapa,fecha,guardadoEn}`: copia compacta de los años calculados; ver §1) junto a `anocalcEstado` (`datosVersion`/`calculoVersion`) y la configuración de medias; `localStorage` `lAllTotalUltimo` (número de fichas de la última carga completa, solo para estimar el porcentaje de la barra de arranque).

### 5.3 Estado de cada foto: `GenealogiaFotos/meta` ✔

Cada foto local tiene una ficha de estado. Combinaciones que importan:

| Campo | Significado |
|---|---|
| `pendiente` | Hay que subirla a Drive (bandeja de salida). `fotoDe` **no** pregunta a Drive por ella. |
| `obsoleta` | La copia local ya no vale: `fotoDe` baja la de Drive. `fotSinConexion` vuelve a descargar estas. |
| `huerfana` | Foto sin persona en el árbol. |
| `archivarPrevia` | Al subir, el original de Drive se mueve a `FOTO-BORRADAS`. Si ese paso falla, **no se sube** y se reintenta. |
| `noSustituir` | Si ya existe una foto con contenido en Drive, no se pisa: se marca `obsoleta` y se usa la de Drive. |
| `origen` | `'drive'` (descargada) o `'nueva'` (creada aquí). |
| `driveId`, `driveMod`, `tam`, `fecha` | Identificador y fecha del archivo en Drive, tamaño local. |
| `intentos`, `error` | Fallos de subida (texto de 200 caracteres como máximo). |

Reglas de Drive ✔: el archivo se llama **`<ID>.jpg`** y el ID se deduce quitando la extensión (`fotosListaDrive`); si hay duplicados gana el de `modifiedTime` más reciente; la lista se pide a Drive en páginas de 1.000 y se cachea 30 minutos; **ninguna foto va a la papelera**, va a `FOTO-BORRADAS`, renombrada `AAAA-MM-DD_<ID>.jpg` y con las propiedades `origenPersonaId`, `borradaEl`, `borradaPor`, `nombreOriginal` (✔ `archivarFotoEnBorradas`, nucleo.js:2731).

### 5.4 Google Drive (carpeta raíz compartida) ◻

| Carpeta | Contenido |
|---|---|
| raíz | `manual-de-usuario.html` |
| `ARBOL_OFICIAL` | `backup-arbol.json` y copias fechadas (se conservan 5), `usuarios.json`, `gestor-permisos.json` |
| `Datos` | `cambios-arbol.json`, `etiquetas-config.json`, `biografias.json`, `frases.json`, `ids-reservados.json` (✔ v2: `{reservados:[n…], tramos:[{desde,hasta,email,nota,creado}]}`), `anos-calculados.json` |
| `FOTO`, `FOTO-BORRADAS` | Foto por persona; originales de las borradas o sustituidas |
| `DOCUMENTOS` | Documentos por persona |
| `APORTACIONES`, `CONEXIONES` | Envíos de Guardianes; registro de accesos |
| `escudos` | Escudos de linajes |

`config-documentos.json` indica qué carpeta raíz se usa; la raíz por defecto está en `DEFAULT_DRIVE_ROOT_FOLDER_ID` (nucleo.js).

### 5.5 Registro de cambios ◻

`id`, `fecha`, `usuario`, `tipo` (crear, editar, eliminar, fusionar, vincular), `personaId`, `personaNombre`, `campos[{campo, antes, despues}]`, `descripcion`, `estado` (pendiente, conforme, rechazado), `actualizadoEn`, `resueltoPor`, `resueltoEn`; opcionales: `error`/`errorEn` (motivo de no poder aplicarse) y `fechaInicio` (primer cambio de un registro fundido; `fecha` pasa a ser la del último).

✔ **Una ficha, un registro por Cronista (2026.12.15.1).** Mientras un registro está `pendiente`, los cambios posteriores del mismo `usuario` sobre la misma `personaId` se funden en él (reglas y funciones en §1). «Rechazar» rechaza todo lo de esa ficha. Una fusión de fichas sigue produciendo un registro por cada ficha afectada (la que queda y la que desaparece). No se registran `FOTO*`, `TIENEFOTO`, los campos calculados (`ANOCALC*`, `LUGARCALC*`) ni los que empiezan por `_` (se recalculan en `bIdx`).

---

## 6. Escala: 130.000 fichas y 5.000 fotos

**Lo que el código hace hoy ✔**

| Operación | Comportamiento | Qué vigilar |
|---|---|---|
| `lAll()` (2026.12.19.8 preparada) | `getAll()` por tandas de 10.000 y normalización con accesos directos de **todas** las fichas, con progreso hasta 100 % | Mantiene carga completa y claves mixtas. Conteo, lectura, normalización y cesión se miden por separado; TOTAL carga incluye todas las fases y el progreso. Memoria y tiempo siguen siendo proporcionales al número de fichas. |
| `lArranque()` (2026.12.19.13) | Si `idxEsValido()`, lee solo `indice` en tandas de 10.000 y devuelve fichas ligeras; si no, usa `lAll` | Las fichas completas llegan después en bloques de 5.000 (`fichasArrancarFondo`), con tope ≈30.000 en móvil. Sin expulsión de fichas. Medir antes/después con «ARRANQUE LIGERO…» y «TOTAL carga de fichas» del informe de sesión |
| `bIdx(D)` | Dos pasadas sobre `D`, y calcula texto de búsqueda de las personas **cuyo nombre cambió** (2026.12.19.18: `BIDX_NK`; antes, de **cada** persona); la caché de ramas solo se invalida si cambia la firma estructural | Se ejecuta en **cada** guardado. Mantenerla lineal: nada de `D.filter` anidados dentro de bucles sobre `D`; usar `PI[id]`, `HD[id]`. |
| `sAll(D)` | `clear()` + reescritura en lotes de 2.000 (≈65 transacciones con 130.000) | Solo para operaciones masivas (importar, fusionar, restaurar, aplicar cambios). **No atómico.** |
| `sPersonas(ids)` | `put` solo de esos ids | Usar siempre que cambie una o pocas fichas. |
| Lista de fotos | `fotosListaDrive`: páginas de 1.000 → ≥5 peticiones para 5.000 fotos; cachea 30 min | Evitar `fotosListaDrive(true)` en bucles. |
| Biblioteca de fotos | 48 por página (`FOT_POR_PAGINA`) | No pintar más de una página. |
| Carga de fotos en pantalla | LRU de 300 URLs (`FOTOS_URL_MAX`) con liberación de `objectURL` | Si se muestran más de 300 a la vez, las primeras se revocan. |
| Sin conexión | Tope 2.000 fotos / 150 MB | **5.000 fotos no caben.** Decidir qué priorizar. |
| Copia ZIP | Partes de ≈200 MB, 4 descargas en paralelo | Con 5.000 fotos pesadas saldrán varias partes. |

**Lo que no se ha medido ⚠.** No existen cifras reales con 130.000 fichas. Para obtenerlas, en la consola del Libro con el árbol cargado:

```js
console.time('bIdx'); bIdx(D); console.timeEnd('bIdx');
console.time('sPersonas'); await sPersonas([D[0].ID]); console.timeEnd('sPersonas');
// sAll(D) solo con una copia de seguridad reciente y en un perfil de prueba:
console.time('sAll'); await sAll(D); console.timeEnd('sAll');
console.log(performance.memory && (performance.memory.usedJSHeapSize/1048576|0)+' MB');
```

| Medida | Resultado | Fecha | Equipo |
|---|---|---|---|
| `lAll()` | _pendiente_ | | |
| `bIdx(D)` | _pendiente_ | | |
| `sPersonas([1 id])` | _pendiente_ | | |
| `sAll(D)` | _pendiente_ | | |
| `fotosListaDrive(true)` con 5.000 fotos | _pendiente_ | | |

Rellenar esta tabla es más útil que cualquier estimación.

---

## 7. Flujos y funciones ancla

Para cada flujo, **las funciones por las que pasa** (leer solo esas).

| Flujo | Pasos y funciones |
|---|---|
| **Arranque del Libro** ◻ | `nucleo.js` → `oDB()` → `lAll()` → `bIdx(D)` → pintar. Recupera la identidad recordada, **no se conecta solo** a Google. |
| **Conexión** ◻ | `conectarGoogleDrive(silencioso)` → token en memoria (`tokenDriveValido()`). Debe pedirse solo tras un toque de la persona (Google abre ventana). |
| **Paso Libro ↔ Control** ◻ | `irAControl()` → `guardarTraspasoDrive()` (token a `sessionStorage`, un uso, 2 min) → `aplicarTraspasoDrive()`/`recogerTraspasoDrive()`. |
| **Guardado** ✔ | Pocas fichas: `sPersonas(ids)` → `datosAvisarOtrasPaginas(ids,false)`. Masivo: `sAll(D)` → aviso `(null,true)`. ✔ Quien no es Archivero: `registrarCambiosDesdeSnapshots()` (gestor.js), que funde en el registro pendiente de esa ficha (§5.5). |
| **Revisión de cambios** ◻ | Cronista propone → `cambios-arbol.json` → Archivero da conformidad → `aplicarCambioALaBase()` → publicar árbol oficial. |
| **Árbol oficial** ◻ | `subirCopiaADrive()` (copia fechada, se conservan 5, actualiza `backup-arbol.json`); `guardarBackupArbolLocal()`. |
| **Ver una foto** ✔ | `avatarHTML` → `fotoImgAttrs(id)` → carga perezosa (`fotosVigilar`/`fotosEncolar`/`fotosRellenar`) → `urlFoto(id)` → `fotoDe(id)`. |
| **Sustituir una foto** ✔ | `fotProponer(blob)` → **`fotReducir`** → vista antes/después → `fotSustituir()` → `fotosGuardarLocal(id, blob, {pendiente:true, archivarPrevia:esAdministrador()})` → `fotosSubirUna(id)` (si `archivarPrevia`, el original va a `FOTO-BORRADAS`; sube `<ID>.jpg`) → `fotosGuardarMeta`. |
| **Reducir pesadas** ✔ | `fotosListaDrive(true)` → filtro → `confirmarApp` → por foto: `descargarFotoDriveRobusta` → `fotReducir` → (¿gana ≥10 %?) → `fotosGuardarLocal` → `fotosSubirUna`. |
| **Editar con IA** ✔ | Ficha elegida → `gemPanelHtml(id,p)` → `gemConstruirPrompt(id)` → copiar → (fuera: Gemini) → pegar → `fotProponer` (ver arriba). |
| **Análisis de calidad** ✔ | `fotCalIniciar()` → `fotCargarDetector()` (MediaPipe) → por foto `fotEvaluar(w,h,caras,fondo,persona)` con `FOT_CRIT`. |
| **Aviso entre pestañas** ◻ | BroadcastChannel `ancestros-datos` (fichas modificadas) y `ancestros-ficha` (abrir ficha en otra ventana). |
| **Galería** ✔ | Lee IndexedDB y Drive. Usa `window.opener` si existe (`irAFicha`, `D`, `miFichaId`, `puedeVerPersona`) y `PROPIO` para el resto. **Renombrar esas funciones o claves la rompe.** |
| **Actualización** ◻ | El Libro relee su propio HTML y compara `APP_VERSION`. |

---

## 8. Versiones y publicación

**Constantes:** `APP_VERSION` (Libro y Control; ✔ 2026.12.19.18 en `index.html` e `index_control.html`), `NUCLEO_VERSION` (✔ 2026.12.19.18), `FOTOS_VERSION` y una `*_VERSION` por módulo, y el `?v=` de `nucleo.js` en las dos páginas. **Edición 12:** el `?v=` de `nucleo.js` en las dos páginas vale 2026.12.19.18. `informes.js` declara 2026.12.19.17 y `cambios.js`/`gestor.js`/`exportar.js` otras: solo avisan en consola (el caché se renueva igualmente porque la URL lleva `APP_VERSION`).

**Cómo se cargan los módulos ✔:** Control pide `cambios.js?v=APP_VERSION-reg1` (las 11 cargas con **la misma URL**: `cargarScriptControl` evita duplicados por URL exacta, así que si se cambia el sufijo hay que cambiarlo en todas), `gestor.js?v=APP_VERSION-reg1`, `fotos.js?v=APP_VERSION-recup1` y `ayudaia.js?v=APP_VERSION-ia1`. Si se publica un módulo nuevo **sin cambiar `APP_VERSION`**, la URL es idéntica y el navegador puede servir el módulo antiguo de caché (⚠ hipótesis: `sw.js` es «red primero», lo que lo mitiga, pero no se ha probado). El sufijo (`-recup1`, `-ia1`) fuerza una URL nueva sin subir `APP_VERSION`: **al cambiar `fotos.js`, `ayudaia.js`, `cambios.js` o `gestor.js`, cambiar también su sufijo en `index_control.html`.** Con `-reg1` no se tocó `APP_VERSION` (= `NUCLEO_VERSION` 2026.12.13.5): subirlo sin subir `nucleo.js` haría saltar el aviso «nucleo.js no coincide con index_control.html».

**Regla recomendada (no impuesta aún por el código):**

1. Cada archivo cambiado sube su propia versión (`*_VERSION`).
2. Si cambia un módulo o `nucleo.js`, sube también `APP_VERSION` (y `?v=` de `nucleo.js`) en **la página que lo carga**, para forzar URL nueva.
3. **Orden de publicación:** primero módulos y `nucleo.js`, **después** las páginas HTML. Así ninguna página pide una versión que aún no existe.
4. Si cambia la lista de archivos estáticos, cambiar el nombre de la caché de `sw.js` (borra las antiguas).
5. Anotar en `novedades.js` lo que note el usuario.
6. Actualizar esta guía (§0.8, §13).

**Versiones desalineadas conocidas ◻ (anteriores a la edición 11; en los tres archivos entregados el 19-12-2026 las tres constantes y los dos `?v=` valen 2026.12.19.11):** `index.html` .23 frente a núcleo y Control .22; módulos declaran .11; en `main`, `index.html` es la .16 y no traspasa sesión. Salen avisos de consola. Hasta alinearlas, **comprobar qué versión hay realmente publicada** antes de diagnosticar.

---

## 9. Fotos: parámetros que se tocan a menudo

| Qué | Dónde | Valor |
|---|---|---|
| Umbral «pesada» | `FOT_PESADA` (fotos.js) | 250 KB |
| Reducción: lado máximo | `FOT_LADO_MAX` | **600 px en la 2026.12.12.11 publicada**; **1200 px** en la 2026.12.13.1 preparada (≈10 cm a 300 ppp). Nunca amplía. |
| Reducción: fondo bajo la imagen | `FOT_FONDO` | blanco en la publicada; `#FBF7F0` (crema del programa) en la preparada. Solo afecta si la imagen trae transparencia. |
| Reducción: calidad JPEG | `fotReducir` | 0,85 |
| Ganancia mínima para sustituir | `fotReducirPesadas` | el 10 % (`nb.size > a.s*0.9` → no se toca) |
| Fondo crema del prompt | `GEM_FONDOS` (nucleo.js) | `#FBF7F0` |
| Tope sin conexión | `FOT_CACHE_N`, `FOT_CACHE_BYTES` | 2.000 / 150 MB |
| ZIP | `FOT_ZIP_MAX` | 200 MB |
| Criterios de calidad | `FOT_CRIT` | cuadrada ±2 %, margen 8 %, cabeza ≤65 % (con pelo +35 %, barbilla +5 %) |
| Fondo de otro tono | `FOT_CRIT.tonoMax`, `FOT_CRIT.crema` | ΔE76 > **12** respecto a `[251,247,240]` (#FBF7F0) marca «Fondo de otro tono». Referencia: blanco ≈ 5, gris ≈ 44, azul ≈ 65 |
| Año mínimo de «Apellido vacío deducible…» | `GES_CFG.APE_VACIO_ANIO_MIN` (gestor.js) | 1800 |

**Resolución de impresión:** píxeles necesarios = cm × 118 (a 300 ppp). ⚠ Pendiente de que el Archivero confirme el tamaño real de impresión de los pósters (`informes.js`, no leído).

---

## 10. Perfiles y visibilidad ◻

| Valor interno | Nombre | Ve | Puede |
|---|---|---|---|
| `administrador` | Archivero | Todo | Todo |
| `colaborador` | Cronista | Árbol principal, ramas de sus Allegados y fallecidos | Proponer cambios |
| `amigo` | Allegado | Su rama y fallecidos | Según permisos |
| `lector` | Guardián | Todo | Solo lectura; puede enviar aportaciones |
| sin identificar | — | Solo fallecidos | Nada |

- Lectura: `puedeVerPersona(id)`. Escritura: `exigirIdentidadGoogle()`. Administración: `esAdministrador()`.
- Toda pantalla nueva que muestre personas debe pasar por `puedeVerPersona`.
- **El control es del lado del navegador; los permisos reales son los de las carpetas de Drive.**

### 10.1 Qué queda en un equipo compartido o prestado

| Dato | Dónde | Duración / nota |
|---|---|---|
| Token de Google | memoria; `sessionStorage` (`libro_traspasoDrive`) solo durante el traspaso | un uso, 2 min ◻ |
| Token de Google de la Galería | `sessionStorage` `lb_gal_drive` de su pestaña | hasta que caduca (≈1 h) o se cierra ✔ |
| IDs ocultos para el perfil (`lb_gal_ocultos`) | `localStorage` | hasta la siguiente apertura desde la app ✔ |
| Identidad recordada | `libroAncestros_identidadRecordada_v1` | 30 días ◻ |
| Sesión de Drive guardada | `libroAncestros_driveSession_v1` | ◻; existen `guardarSesionDriveLocal`, `borrarSesionDriveLocal` y `borrarSoloTokenDrive` (nombres ✔, comportamiento no leído) |
| **El árbol** | IndexedDB `Genealogia` | ⚠ **Pregunta abierta de prioridad alta:** ¿cada perfil guarda en su navegador el árbol completo o solo lo que puede ver? Si es completo, un Allegado tiene en su equipo datos que `puedeVerPersona` le oculta en pantalla. |
| Fotos | IndexedDB `GenealogiaFotos` | hasta 2.000 fotos / 150 MB si se usa «sin conexión» |
| Interruptor de diagnóstico | `MODO_PRUEBA_ACCESO` (nucleo.js ≈1870) | debe estar en `false`; en `true` entra cualquier cuenta de Google válida |

---

## 11. Lista de comprobación según el cambio

| Si cambia… | Comprobar también |
|---|---|
| Un campo de la ficha | creación y edición de personas, registro de cambios, fusión, importar/exportar GEDCOM, informes, Galería, **lista fija de `lAll()`** |
| Visibilidad o perfiles | Libro, Control, Galería, informes y búsquedas |
| Conexión con Drive | Libro, traspaso a Control, Galería; móvil |
| Guardado de datos | índices (`bIdx`), aviso entre pestañas, registro de cambios, ANOCALC pendiente, `sAll` vs `sPersonas` |
| **`fotReducir`** | «Sustituir», subida por lotes y «Reducir fotos pesadas» (los tres la usan) |
| **Prompt de Gemini** | `gemConstruirPrompt` **y** `gemConstruirPromptHistorico`; valores por defecto de `gemEstado`; botonera de `gemPanelHtml` |
| Fotos (almacén, subida) | ficha, árbol, carrusel, Galería, gestor de fotos, pósters, bandeja `pendiente` |
| Etiquetas | Galería, gestor de etiquetas, filtros de búsqueda |
| Menús o mosaicos | guías (`guias.js`), textos de aviso que citan la ruta |

---

## 12. Cómo probar sin tocar datos reales

No existen pruebas automáticas. Flujo mínimo recomendado:

1. **Sintaxis** (✔ probado): `python3 comprobar.py nucleo.js fotos.js index_control.html …` revisa cada `.js` y cada `<script>` en línea con `node --check`.
2. **Servir en local:** `python3 -m http.server 8000` en la carpeta y abrir `http://localhost:8000/index.html`. IndexedDB es por origen, así que **los datos locales de `localhost` no se mezclan con los de GitHub Pages**. Usar además un perfil de navegador aparte.
3. **No conectar la carpeta real de Drive en pruebas.** Crear una carpeta de Drive de prueba con unas pocas fichas y fotos y apuntar a ella con `config-documentos.json`. ⚠ El cliente OAuth de Google puede no admitir `localhost` como origen autorizado: sin comprobar.
4. **Service worker:** solo se registra en contextos seguros (`localhost` vale). Probar con «Application → Service Workers → Update on reload» y vaciar la caché al cambiar su nombre.
5. **Traspaso Libro → Control:** probar en una sola ventana y en pestaña nueva, con y sin sesión.
6. **Antes de cualquier operación masiva** (`sAll`, importar, fusionar): `guardarBackupArbolLocal()` y comprobar que existe copia reciente en `ARBOL_OFICIAL`.

---

## 13. Mantenimiento de la guía

**Se actualiza en la misma entrega que cambie** archivos, módulos, dependencias, datos, almacenamiento, perfiles o flujos. Al hacerlo:

- subir el número de edición y ajustar la tabla inicial;
- regenerar el índice: `python3 indice.py nucleo.js fotos.js ayudaia.js index_control.html [index.html otros.js] > 5-INDICE_SIMBOLOS.md` **y publicarlo**: el mosaico «Ayuda técnica» entrega a la IA el que esté publicado;
- convertir un ⚠ en ✔ o ◻ cuando se verifique, y anotar la fecha;
- añadir a §1 o §2 cualquier búsqueda que haya costado más de 3 pasos (§0.8).

### 13.1 Hechos pendientes de verificar (⚠) — por prioridad

1. ¿Qué datos guarda en IndexedDB cada perfil: árbol completo o filtrado? (§10.1)
2. Tiempos reales con 130.000 fichas (§6).
3. Comportamiento de `subirArchivoDriveVerificado` ante cuota de Drive llena o archivo grande.
4. ¿Se persisten o exportan `_nombreBusq` y `_nombreTokens`? (§4)
5. Efecto real de un módulo publicado sin cambiar `APP_VERSION` (caché). (§8)
6. Dónde se define `mostrarPromptLimpiezaIA()` (§2).
7. Tamaño de impresión de pósters y fotos para fijar `FOT_LADO_MAX` (§9).
8. ¿Admite el cliente OAuth `http://localhost`? (§12)
9. `index.html`, `sw.js` y el resto de módulos: no analizados en esta edición.
10. Fusión de registros pendientes (§5.5): lógica probada con `node` y con el registro real (639 registros → 200), sin probar contra Drive ni en navegador. Caso a vigilar: si el Archivero da «Conforme» justo cuando el Cronista amplía ese registro, `guardarCambiosArbolCompleto` (que gana por `actualizadoEn`) puede dejarlo otra vez pendiente con el contenido fundido; aplicarlo de nuevo es inocuo salvo en `eliminar` (anota «ya no existe»). `importar.js` no se leyó: no se sabe si asume un registro por cambio.
11. **(Edición 11)** Medir en el móvil el efecto real de quitar el `count()` de `lAll` (comparar «TOTAL carga de fichas»): el ahorro de ≈1.800 ms es una estimación sin medir.
12. **(Edición 11)** Sincronización de años calculados contra Drive real (descarga, comparación de `fecha`, guardado con `sPersonas`) y con un segundo dispositivo: solo probada con datos de ejemplo.
13. **(Edición 11)** ¿Dónde está el botón «Recalcular año calculado (ANOCALC)» y quién llama a `guardarAniosCalculadosDrive()`? No está en `nucleo.js`, `index.html` ni `index_control.html`.
14. **(Edición 11)** Medir en el móvil el efecto de `precargarCFGArranque` y de los nombres diferidos: comparar «configuración de medias ANOCALC» (347 ms antes) y «construir los índices (bIdx)» (1.908 ms antes). Probado solo con `node` (relleno por tandas, cancelación por `bIdx` completo).
15. **(Edición 12)** Tiempos de arranque «después» del índice ligero: copiar el informe de sesión del **segundo** arranque del Libro (el primero construye el índice) y compararlo con las mediciones del plan (ordenador 3,9–4,3 s; móvil 12,4 s). Todo lo del índice se probó con bases simuladas, no con las 130.000 fichas reales ni en navegador.
16. **(Edición 12)** Medir el ahorro real de `bIdx` con `BIDX_NK` tras una acción masiva del Gestor (antes ≈640 ms por llamada en ordenador).
17. **(Edición 12)** `exportar.js` no se revisó: Exportar completa todo el árbol antes de generar GEDCOM, sin recortar por alcance.
18. **(Edición 12)** En el móvil, la lista de etiquetas del buscador se rehace solo con las fichas ya completas hasta que se pida una búsqueda por etiqueta o lugar (trae todo el árbol).
19. **(Edición 12)** Siguiente paso opcional: `indice.json` + bloques de 1.000 en Drive (informe del 12-12, Fases 3 y 4).

### 13.2 Historial

| Edición | Fecha | Cambio |
|---|---|---|
| 1 | 12-12-2026 | Primera redacción |
| 13 | 20-12-2026 | **Corregido: al pulsar una persona no se abría el árbol** (`esperarFichasCompletas` y `fichasCompletasListas` estaban dentro del manejador `DOMContentLoaded` y no eran visibles desde `selP`, `rTree`, `svInternal` ni `doSrch`; ahora están a nivel global); `selP` ya no se bloquea con `__treeJustDragged` atascado fuera del árbol y muestra los errores; `esperarFichasCompletas` avisa si tarda y muestra errores. Restauración del árbol oficial simplificada (`index.html`, `nucleo.js`): corregido un `return` dentro del `try` de `restaurarArbolOficialPrincipal` que impedía lanzar la restauración completa; `restaurarDesdeDrive` ahora espera a `restaurarDesdeJSONTexto` (que devuelve `true`/`false`); eliminados los avisos de D2, el de propuestas pendientes, el de «copia completa» y el «¿Continuar?» final; `d4Preparar` carga los textos locales (`textosAsegurar`) solo cuando va a comparar fichas, no antes de decidir si restaura completo. **Constantes de versión sin cambiar** (publicar `nucleo.js` e `index.html` juntos y recargar para evitar caché mezclada, §8). |
| 12 | 19-12-2026 | Índice ligero (2026.12.19.12–.18): almacén `indice` y marca `indiceEstado`, `lArranque`, fichas ligeras (`FICHA_LIGERA`), fichas completas bajo demanda y en segundo plano, Informes/Exportar/Gestor de Control con índice, indicador de progreso al completar el árbol, `bIdx` sin repetir la normalización de nombres (`BIDX_NK`). Ruta antigua (`lAll`) conservada como respaldo. §1, §3.1, §4, §5.2, §6, §8, §13. |
| 11 | 19-12-2026 | Lecturas de configuración en paralelo con `lAll` y nombres de búsqueda diferidos (2026.12.19.11); `lAll` sin `count()` previo y barra de progreso estimada con `lAllTotalUltimo` (2026.12.19.10); copia local compacta de los años calculados, aplicación segura al arrancar, sincronización con Drive tras conectar y guardado local antes de subir (2026.12.19.9); fila nueva en §1, §3.1 con líneas re-verificadas, §5.2, §8 y §13.1. `5-INDICE_SIMBOLOS.md` regenerado (sin `fotos.js`). |
| 10 | 19-12-2026 | Optimización conservadora del arranque 2026.12.19.8 (`lAll` por tandas con accesos directos), módulo `ARR`, D1–D3 (§1). |
| 8 | 15-12-2026 | Una ficha, un registro por Cronista (gestor.js y cambios.js 2026.12.15.1): `fundirRegistroPendiente`, `unirRegistrosNuevos`, `actualizarCambiosArbolAtomico`; `camposDiferentes` ignora los campos `_*`; `index_control.html` con `-reg1` (§1, §5.5, §7, §8, §13.1). `5-INDICE_SIMBOLOS.md` **no cambia**: no indexa `gestor.js` ni `cambios.js` y `index_control.html` conserva sus líneas. |
| 7 | 14-12-2026 | Biblioteca ordenada por fecha de cambio; Calidad guarda alto/ancho y distancia del fondo al crema, ordena por ellas y añade el filtro «Fondo de otro tono» (fotos.js .14.1); nueva categoría «Apellido vacío deducible de padre, madre o hijos» (gestor.js .14.1); `index_control.html` con sufijos `-cal1`/`-ape1`. §2 localiza las categorías del Gestor de datos (antes costó más de 3 búsquedas). `5-INDICE_SIMBOLOS.md` **por regenerar** (no se dispuso de `indice.py` ni `comprobar.py` en el paquete). |
| 6 | 13-12-2026 | Errores de aplicación anotados en el registro de cambios (cambios.js); `reservarIdNuevo` respeta los tramos (gestor.js); descarga de la guía con alternativas y avisos (ayudaia.js); mosaicos solo-Archivero en dorado con leyenda (index_control.html). Índice por regenerar. |
| 5 | 13-12-2026 | Mosaico «IDs reservados» e `idsreservados.js`; `ids-reservados.json` v2 con `tramos`; helpers `idsNormalizarTramos`, `idsTramoQueContiene`, `idsTramosDeEmail`, `idEnTramoAjeno` en nucleo.js. Índice por regenerar. |
| 4 | 13-12-2026 | Mosaico «Ayuda técnica (IA)» y `ayudaia.js`; revisión del `index_control.html` rediseñado (§4, §8); `fotDevolverOriginales` conectado al panel de recuperación. |
| 3 | 13-12-2026 | Panel de recuperación de originales (fotos.js .13.2); formato de nombre y propiedades en `FOTO-BORRADAS` (§1, §2, §5.3). |
| 2 | 13-12-2026 | Protocolo de trabajo y regla de aprendizaje; §1 síntoma → dónde (con archivos a subir); §2 pantalla → función; §3.1 mapa de `nucleo.js` (incluye el prompt de Gemini, no documentado antes); §5.3 estado de las fotos; §6 escala con tabla de medidas pendientes; §8 regla de versiones y orden de publicación; §9 parámetros de fotos; §10.1 datos en equipo compartido; §12 pruebas; Anexo A con prioridades. Índice de símbolos generado. |
| 14 | 21-12-2026 | Galería de Ilustres autónoma (§3.3), filas nuevas en §1, claves y datos en equipo compartido. Probada solo con datos y Drive simulados |
| 16 | 30-12-2026 | Pestaña Mapa de la Galería (`mapa.js`): §1, §3.2 y §3.4. |

---

## Anexo A. Funciones repetidas entre `index.html` y los módulos ◻

*Heredado de la edición 1; `index.html` no se re-analizó en la edición 2.* Al corregir una de estas funciones hay que revisar **las dos copias**: el Libro usa la suya y Control la del módulo.

### Zonas calientes: las copias que **hoy no son iguales** («Distintas»)

Prioridad alta, porque corregir una sin la otra deja comportamientos distintos entre Libro y Control:

| Archivo | Funciones «Distintas» |
|---|---|
| `cambios.js` | `blobDatosCopia`, `subirCopiaADrive` (**copia de seguridad del árbol: crítica**) |
| `gestor.js` | `registrarCambiosDesdeSnapshots` (**registro de cambios: crítica**), `b`, `g` |
| `archivero.js` | `frasesPintar` |
| `exportar.js` | `avisar` |
| `informes.js` | `pt` |
| `usuarios.js` | `fila` |
| `index_control.html` | `abrirDual`, `actualizarBarraActiva`, `actualizarDatalistEtiquetas`, `actualizarDriveStatusPill`, `actualizarFechaArbolOficial`, `aplicarTraspasoDrive`, `avisarSiCuentaNoEsAdmin`, `doSrch`, `guardarTraspasoDrive`, `haySeccionEditando`, `paso`, `procesarFotosPendientesBorrar`, `rFic`, `rStats`, `recogerTraspasoDrive`, `refrescarFichaTrasConectar`, `refrescarGrupoAdminHerramientas`, `renderEventosFamiliares`, `sv`, `verPersonaCambio` |

⚠ La guía no determina cuál es «la buena» en cada pareja. Regla provisional: en Control manda la del módulo o la de la propia página; en el Libro, la de `index.html`; ante duda, preguntar.

### Resto de copias idénticas (menor riesgo)

- `aportaciones.js` (4): `botonCargando`, `docsIconoPorMime`, `docsTamanoTexto`, `obtenerCarpetaPersonaDocumentos`.
- `archivero.js` (11): `elegirCarpetaDocumentos`, `frasesAlternar`, `frasesBorrar`, `frasesDespuesDeCambio`, `frasesEditar`, `frasesEstado`, `frasesGuardarAhora`, `frasesGuardarCache`, `frasesNormalizar`, `frasesRefrescarEditor` (y `frasesPintar`, distinta).
- `cambios.js` (31): `actualizarBackupWarnPill`, `actualizarProgresoAccion`, `alOcultar`, `buscarBackupHistoricoPorNombre`, `cambiosMarcaTiempo`, `cederHiloSinPintar`, `cederPantalla`, `confirmarApp`, `esNombreBackupHistorico`, `f`, `fechaDeNombreBackup`, `formatoFechaBackup`, `formatoFechaCambio`, `fusionarRegistroCambios`, `guardarBackupArbolLocal`, `guardarCambiosArbolCompleto`, `limpiarBackupsHistoricosAntiguos`, `memHeap`, `memMiga`, `memMigaFin`, `mostrarProgresoAccion`, `nombreBackupHistorico`, `ocultarProgresoAccion`, `puedeMarcarBorrar`, `reemplazoCopia`, `registrarUltimaCopia`, `resolverConfirmarApp`, `safeId`, `zipSegAsegurarPermiso` (más las dos «Distintas»).
- `etiquetas.js` (47): todas las que empiezan por `etq…`, más `efNombreNuevoValido`.
- `exportar.js` (2): `avisar` (distinta), `conyugesDe`.
- `gestor.js` (53): `acota`, `algunoAnioNoConfirmado`, `ancDesv`, `ancMAD`, `ancMedia`, `ancMediana`, `anocalcMediaManualValida`, `aplicarFix…`, `aplicarRelajacionGlobalANOCALC`, `aristasParentesco`, `calcularAnosEstimados(Depurado)`, `calcularEstadisticasArbol`, `camposDiferentes`, `clonarPersona`, `cmpProg`, `construirDescripcion`, `contaminado(s)`, `detectarInconsistencias`, `dup…`, `elegirIdNueva`, `encolar`, `esAnio…`, `esCompleto`, `etiquetaRelacionEstimada`, `extraerAnioTexto`, `fechaCompletaNac`, `formaSexo`, `gMediosHermanos`, `gesLimitesDuros`, `getDeathYear`, `mapaPersonas`, `nombrePersonaSnapshot`, `notaAnioNoConfirmado`, `puedeUsarGestorDatos`, `registrarCambiosDesdeSnapshots` (distinta), `reservarIdNuevo`, `resolverMediaTipo`, `resumen`, `sexoLetra`, `usuarioActualParaCambios`, `valorCambio`.
- `informes.js` (20): `add`, `alternarGeneracionesCronologia`, `anioNacimientoPersona`, `construirEventosPersona`, `construirFamiliaCronologia`, `esAnioEstimado`, `extraerAnioTexto`, `fDate`, `fFechaMatrimonio`, `getDeathYear`, `guiaAbejaDentro`, `htmlGanttFamilia`, `htmlLineaVida`, `ordenarIdsPorEdad`, `ordenarPersonasPorEdad`, `pct`, `pt` (distinta), `renderCronologia`, `safeId`, `selPDesdeGantt`.
- `investigacion.js` (14): `botonCargando`, `capitalizar`, `cederPintado`, `dibujarBitmapRedimensionado`, `finOperacionFicha`, `iniciarOperacionFicha`, `mapaAncestros`, `personaDistinta`, `resizeImageToDataURL`, `resizeImageToDataURLClasico`, `sDesdeSnapshot`, `terminoAvuncular`, `terminoLineaDirecta`, `terminoPrimo`. **Nota ⚠:** existe otra función de redimensionado de imágenes (`resizeImageToDataURL`, y su variante `…Clasico`) cuyo código no se ha leído; antes de cambiar la resolución de fotos, comprobar si también debe cambiar ahí.
- `motores.js` (6): `adyacenciaLugar`, `calcularLugaresEstimados`, `construirEstimacionLugar`, `etiquetaMediaANOCALC`, `lugarNormalizado`, `tieneLugarReal`.
- `usuarios.js` (2): `compartirCarpetaRaizConEmail`, `fila` (distinta).

### Limpieza prevista ◻

Los botones «Subir a Drive» y «Copia local» de Inicio repiten «Árbol oficial». `index.html` conserva copias de código que ya vive en módulos, a la espera de la limpieza.
