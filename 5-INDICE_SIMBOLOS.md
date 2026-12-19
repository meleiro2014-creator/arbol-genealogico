# El Libro de los Ancestros · Índice de símbolos

Generado automáticamente por `indice.py` el 2026-12-19 sobre `nucleo.js` e `index_control.html` 2026.12.19.11; la sección de `fotos.js` es la del 2026-12-14 (no se regeneró: `fotos.js` no estaba disponible). **No editar a mano.** Los números de línea son orientativos: tras cualquier cambio, buscar con `grep -n "function NOMBRE" archivo`.

## `nucleo.js` (3684 líneas)

- **(sin sección)** — `NUCLEO_VERSION:6`
- **PLAN 2 · PASO A1 · MEDIR EL ARRANQUE (no cambia el comportamiento)** — `arrAhora:14`, `arrHeap:15`, `arrPaso:16`, `arrDato:24`, `arrDispositivo:25`, `arrAlmacenamiento:36`, `arrFila:43`, `arrInforme:50`, `arrGuardarUltimo:64`, `arrCopiar:68`, `arrMedirVisibles:76`, `DEFAULT_DRIVE_ROOT_FOLDER_ID:84`, `frasesCargarDrive:85`, `frasesGuardarDrive:110`, `guardarSesionDriveLocal:122`, `restaurarSesionDriveLocal:132`, `borrarSesionDriveLocal:143`, `borrarSoloTokenDrive:150`, `activarModoManualDrive:152`, `desactivarModoManualDrive:163`, `obtenerArchivoEnDrivePorNombre:167`, `leerArchivoDriveJSON:176`, `tipoUsuarioActual:182`, `obtenerIdentidadGoogle:186`, `esAdministrador:220`, `esColaborador:223`
- **PERFIL «GUARDIÁN» (solo lectura)** — `esLector:238`
- **Compartir/revocar el acceso de Drive con un correo** — `compartirPermisoDrive:253`, `buscarPermisoDrivePorEmail:262`, `revocarPermisoDrive:270`, `revocarAccesoDriveDeEmail:278`, `ajustarRolPermisoDrive:293`, `ajustarPermisosDriveSegunTipo:304`, `exigirIdentidadGoogle:328`, `exigirIdentidadGoogleBase:334`, `toast:351`
- **MEJORA: indicador de progreso persistente para operaciones de Drive** — `mostrarProgresoDrive:355`, `actualizarProgresoDrive:364`, `ocultarProgresoDrive:370`, `oDB:374`, `fin:375`, `MSG_OTRA:376`, `sAllInterno:393`, `LOTE:397`, `txProm:398`, `refrescarCambiosDesdeDrive:439`, `obtenerArchivoCambiosDrive:440`, `descargarCambiosDrive:441`, `subirCambiosDriveDatos:442`
- **FIX: evita que varias sincronizaciones con Drive se ejecuten en** — `sincronizarCambiosDrive:456`, `sincronizarCambiosDriveInterno:476`
- **Plan 2 · C1 · Textos pesados aparte** — `TXT_ST:494`, `TEXTOS_PEND:495`, `textosTieneStore:496`, `textosTieneClaves:497`, `textosSeparar:499`, `textosDe:501`, `textosBorrarClave:502`, `textosAplicar:503`, `textosPorIds:507`, `textosBarrido:520`, `tanda:523`, `textosHidratarLista:539`, `fin:543`, `textosAsegurar:554`, `textosHayPendientes:559`, `textosArrancarFondo:561`, `textosMigrarFondo:568`, `textosGuardarSoloAlmacen:601`, `sAll:616`, `LALL_LOTE:625`, `lAllNormalizarFicha:628`, `lAll:678`, `cerrar:685`, `ceder:686`, `siguiente:688`, `pintar:691`, `fallo:701`, `tanda:702`
- **CONFIGURACIÓN COMÚN DE LA RAÍZ DE DOCUMENTOS** — `obtenerConfigRaizDrive:751`, `cargarConfigRaizDrive:759`, `guardarConfigRaizDrive:767`
- **CFG genérico (clave/valor) + estado de Google Drive + recordatorio de copia** — `guardarValorCFG:774`, `leerValorCFG:775`, `registrarSincronizacionDrive:776`
- **CORREGIDO: la pastilla podía quedarse en "Conectando..." para** — `_finalizarEstadoConectandoDrive:796`, `_pararTimeoutConectandoDrive:801`, `extraerIdCarpetaDrive:802`, `conectarGoogleDrive:811`, `tokenDriveValido:885`, `avisarSesionDriveCaducada:891`, `intentarConexionSilenciosaDrive:896`, `driveMoverArchivoConPropiedades:922`, `papeleraDriveSilenciosa:928`, `crearArchivoDriveVacioConMetadatos:932`, `subirContenidoArchivoDrive:945`, `driveMoverArchivo:973`, `driveEliminarArchivo:981`
- **CORREGIDO: usar papelera (trashed:true) en vez de borrado permanente** — `driveRenombrarArchivo:998`
- **ESCUDOS DE LINAJES (Drive: Genealogia/escudos/<linaje>.png, carpeta «escudos» directamente** — `leerBiografiasDrive:1008`, `esc:1025`, `escAttr:1026`, `escTA:1027`, `obtenerArchivoIdsReservadosDrive:1031`, `leerIdsReservadosDrive:1045`, `guardarIdsReservadosDrive:1063`
- **TRAMOS DE ID RESERVADOS (v2026.12.13.3)** — `IDS_TRAMOS_CACHE:1094`, `idsElegirNuevo:1096`, `idsNormalizarTramos:1105`, `idsTramoQueContiene:1116`, `idsTramosDeEmail:1122`, `idEnTramoAjeno:1126`, `impCambiosLeerDrive:1130`
- **REPARAR LA FOTO CON GEMINI (dentro de «Editar foto» de la ficha)** — `GEM_FONDOS:1144`, `GEM_RASGOS:1150`, `GEM_CHOQUE:1162`, `GEM_ESTADO:1163`, `gemEstado:1165`, `GEM_FUENTES:1169`, `GEM_FUENTE_TXT:1177`, `gemTextoObjeto:1185`, `gemConstruirPromptHistorico:1191`, `gemConstruirPrompt:1228`, `gemPanelHtml:1269`, `gemActualizar:1309`, `gemRasgo:1346`, `gemCopiarTexto:1360`, `gemCopiarPrompt:1365`, `gemObtenerEnlaceDrive:1371`, `gemAbrirFotoDrive:1379`
- **CATÁLOGO DE ETIQUETAS: GRUPOS DE REINOS, REINOS Y CATEGORÍAS DE PERSONAJES** — `ETQ_CFG_ARCHIVO:1402`, `ETQ_CFG:1403`, `etqCfgCargarDrive:1404`, `crearArchivoDriveVacio:1413`, `buscarArchivoFotoDrivePorId:1420`, `subirArchivoDriveVerificado:1431`, `subirFotoPersonaADrive:1457`, `fotosTextoSeConserva:1467`, `subirFotoPersonaADriveBase:1468`
- **Cola de fotos pendientes de borrar en Drive** — `CFG_FOTOS_PEND_BORRAR:1501`, `cargarFotosPendBorrar:1505`, `anotarFotoPendBorrar:1506`, `quitarFotoPendBorrar:1507`
- **FOTO-BORRADAS: ninguna foto se manda ya a la papelera de Drive** — `FOTO_BORRADAS_NOMBRE:1514`, `eliminarFotoPersonaDeDrive:1515`
- **FOTOS BAJO DEMANDA · PASO 1a: almacén propio de fotos (sin cambios visibles)** — `FOTOS_DB_NOMBRE:1549`, `FOTOS_LISTA_VIGENCIA_MS:1552`, `fotosAbrirDb:1553`, `fotosTx:1568`, `fotosCargarMeta:1576`, `fotosGuardarMeta:1582`, `fotosInvalidarUrl:1585`, `fotosGuardarLocal:1587`, `fotosBorrarLocal:1595`, `fotosLeerBlob:1602`, `fotosLenDataUrl:1605`, `fotosMigrarDesdeFOTO:1608`, `fotosCargarLista:1638`, `fotosListaDrive:1643`
- **«Tiene foto» AUTOMÁTICO** — `fotoEnLista:1669`, `fotosMarcarDesdeLista:1679`, `fotosAparecenEnPantalla:1695`, `fotosAplicarLista:1712`, `fotosActualizarAhora:1722`, `fotosRevisarContraLista:1736`, `fotosPuedeSubir:1756`, `fotosSubirUna:1758`, `fotosProcesarSalida:1779`, `fotosResumen:1796`, `fotoDe:1803`, `urlFoto:1826`
- **FOTOS BAJO DEMANDA · PASO 1b: pantallas principales** — `FOTO_PIXEL:1840`, `fotoSrcSync:1841`, `fotoImgAttrs:1842`, `fotosAsignar:1844`, `fotosMarcarVacia:1849`, `fotosEncolar:1854`, `fotosRellenoSiguiente:1860`, `fotosVigilar:1871`, `fotosRellenar:1879`, `fotosRellenarTodoYEsperar:1887`, `fotosReintentarVacias:1896`, `fotosObservar:1900`
- **PASO 1c: fotos en datos incrustados (pósters SVG, editor)** — `FOTOS_DU:1922`, `fotoDU:1923`, `fotoComoDataURL:1931`, `fotosPrecargarDU:1938`, `trabajo:1940`, `fotosConstruirSVG:1950`, `fotosTic:1961`
- **FOTOS BAJO DEMANDA · PASO 1e: vaciar p.FOTO de las fichas** — `fotosVaciarFichas:1989`, `fotosTraspasar:2014`, `fotosIniciar:2021`, `fotosAlConectar:2031`
- **Detección de "solo las que han cambiado"** — `fotoDebeOmitirsePorNoCambiar:2043`, `listarTodosArchivosDrive:2050`, `asegurarTokenDriveImport:2062`, `descargarFotoDriveRobusta:2077`, `buscarArchivoAniosCalculadosDrive:2099`, `guardarAniosCalculadosDrive:2112`, `cargarAniosCalculadosDrive:2129`
- **ANOCALC: copia local del mapa de años calculados (2026.12.19.9)** — `ANOCALC_CFG_CLAVE:2161`, `anocalcAnioDeEntrada:2164`, `anocalcCompactar:2174`, `anocalcGuardarLocal:2180`, `anocalcLeerLocal:2185`, `aplicarMapaAniosCalculados:2193`, `anocalcSincronizarDesdeDrive:2210`, `arrancarAnosCalculados:2234`, `buscarArchivoManualDrive:2246`, `sincronizarManualHTMLADrive:2253`, `subirArchivoDriveBlob:2274`, `papelera:2275`
- **Copia local de backup-arbol.json en el disco (solo Archivero)** — `CFG_BACKUP_LOCAL_HANDLE:2281`, `CFG_BACKUP_LOCAL_FECHA:2282`, `subirArchivoDrive:2283`, `buscarArchivoBackupDrive:2302`
- **Plan 2 · D2 · Comparar lo local con la copia oficial antes de restaurar** — `D2_IGNORAR:2315`, `d2Val:2316`, `d2Distinta:2317`, `compararLocalConOficial:2323`, `descargarFichasLocalesSinPublicar:2344`
- **Plan 2 · D3 · Paquete de diferencias al publicar (solo el Archivero)** — `DIF_PREFIJO:2366`, `difReemplazo:2367`, `difHuella:2368`, `difNombrePaquete:2375`, `difBuscar:2376`, `difSubir:2380`, `difPublicar:2385`, `anotarPublicacionArbolOficial:2432`, `marcarArbolOficialPublicado:2452`
- **Plan 2 · D4 · Poner un dispositivo al día aplicando los paquetes de diferencias** — `D4_MAX_PAQUETES:2475`, `d4Dia:2476`, `d4NombreFicha:2477`, `d4LeerPropiedades:2479`, `d4GuardarBase:2484`, `d4Preparar:2489`, `d4Aplicar:2579`, `listarBackupsHistoricosDrive:2610`, `eliminarArchivoDriveTrash:2620`, `listarArchivosConexionesDrive:2627`, `descargarConexionesAntiguasDrive:2641`
- **GOOGLE DRIVE (documentos)** — `GOOGLE_CLIENT_ID:2659`, `DRIVE_CONFIG_ANCHOR_FOLDER_ID:2663`, `DRIVE_ROOT_CONFIG_FILENAME:2664`, `DRIVE_SCOPE:2665`
- **TAREA: DOS CARPETAS SEPARADAS EN LUGAR DE "Seguridad_json_datos"** — `DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE:2679`, `DRIVE_CONEXIONES_FOLDER_NOMBRE:2682`, `obtenerCarpetaArbolOficialId:2683`, `obtenerCarpetaConexionesId:2699`
- **MEJORA: persistencia de la sesión de Drive entre recargas** — `DRIVE_SESSION_KEY:2726`
- **MEJORA: "quién soy" recordado, separado del token de acceso a Drive** — `IDENTIDAD_RECORDADA_KEY:2739`, `IDENTIDAD_RECORDADA_DIAS:2740`, `guardarIdentidadRecordada:2741`, `borrarIdentidadRecordada:2745`, `restaurarIdentidadRecordada:2746`, `ADMIN_EMAIL:2757`
- **PRUEBA TEMPORAL DE DIAGNÓSTICO (quitar cuando se confirme la causa)** — `MODO_PRUEBA_ACCESO:2770`
- **USUARIOS (modelo unificado: email + tipo + ficha vinculada)** — `USUARIOS_ARCHIVO:2794`, `USUARIOS_AUTORIZADOS_ARCHIVO_LEGADO:2795`, `VINCULO_FICHAS_ARCHIVO_LEGADO:2796`, `USUARIOS_AUTORIZADOS_DEFECTO:2797`
- **MEJORA: perfil (tipo+fichaId) recordado en el dispositivo, para poder** — `USUARIOS_CACHE_KEY:2811`, `USUARIOS_CACHE_DIAS:2812`, `guardarUsuariosCacheLocal:2813`, `restaurarUsuariosCacheLocal:2817`, `normalizarTipoUsuario:2828`, `migrarUsuariosDesdeFormatoAntiguo:2839`, `cargarUsuarios:2863`, `guardarUsuarios:2896`, `usuarioPorEmail:2909`, `esUsuarioAutorizado:2915`, `tipoDeEmail:2921`
- **VISIBILIDAD: qué personas puede ver cada usuario, según su tipo** — `invalidarCachePersonasVisibles:2945`, `guardarCarpetaDocumentos:2946`, `CONEXIONES_PREFIJO:2947`, `nombreArchivoConexion:2948`, `registrarConexion:2951`
- **PASO 5b-1: capa del árbol (nombres, fechas, alcance por perfil, índice bIdx, avatares), mo** — `fichaVinculadaDeEmail:2991`, `miFichaId:2996`
- **AMIGOS: campo propio (no parentesco), simétrico, visible solo dueño/admin** — `amigosIdsDe:3001`, `calcularComponentesConexos:3008`, `parientesDeAmigo:3036`
- **CORREGIDO: la rama de un "amigo" ya no atraviesa el cónyuge** — `personasVisiblesAmigo:3091`
- **CORREGIDO: bloqueo de búsqueda para usuarios tipo "amigo"** — `componentesPropiosDeColaborador:3118`, `personaEsFallecida:3131`, `puedeVerPersona:3135`
- **REGISTRO DE CAMBIOS MULTIUSUARIO** — `CAMPOS_CONYUGE:3188`, `HERM_PM:3191`, `BIDX_NOMBRES_GEN:3197`, `bIdxNombresDiferidos:3198`, `tanda:3200`, `bIdx:3209`
- **OPTIMIZACIÓN (caché de componentes conexos / rama de amigo):** — `gHerm:3251`, `fn:3252`, `sn:3253`, `isAl:3254`, `ini:3255`, `avatarHTML:3256`, `getYear:3263`
- **MOTOR DE AÑOS ESTIMADOS (ANOCALC) — v2** — `getYearReal:3293`
- **DIBUJITOS DE PERSONA SIN FOTO** — `etapaAvatarDibujo:3303`, `avatarDibujoSVG:3312`, `tieneFotoP:3352`
- **POSIBLES DUPLICADOS** — `normTxt:3354`
- **MEJORA: búsqueda de personas más flexible en todos los buscadores de** — `coincideBusqueda:3363`, `vecinosParentesco:3370`, `pdAnioTexto:3381`
- **PASO 5c (v2026.12.11.11): lectura del registro de cambios** — `DRIVE_DATOS_FOLDER_NOMBRE:3387`, `obtenerCarpetaDatosId:3388`, `CAMBIOS_SYNC_FILENAME:3404`, `CAMBIOS_CACHE:3405`, `listarCambios:3406`, `actualizarContadorCambios:3407`, `normalizarArchivoCambios:3408`, `marcarTieneFoto:3409`, `IDS_RESERVADOS_ARCHIVO:3410`, `esperarMs:3411`, `dataURLABlob:3412`
- **PASO 6a (v2026.12.11.12): guardado parcial y aviso entre páginas abiertas a la vez** — `DATOS_CANAL:3435`, `datosCanalAbrir:3436`, `datosAvisarOtrasPaginas:3448`, `datosEscucharOtrasPaginas:3452`, `datosNormalizarPersona:3454`, `datosLeerPersonas:3458`, `datosAplicarDeOtraPagina:3482`
- **MEJORA DE RENDIMIENTO: guardado parcial** — `sPersonas:3522`
- **PASO 7f: carpetas de Drive que usan las dos páginas (movidas tal cual desde index.html)** — `CONEXIONES_ARCHIVO_ANTIGUO:3562`
- **APORTACIONES (colaborativo con seguridad)** — `DRIVE_APORTACIONES_FOLDER_NOMBRE:3575`, `obtenerCarpetaAportacionesId:3576`, `obtenerCarpetaDocumentosId:3596`
- **SINCRONIZACION AUTOMATICA DE FOTOS INDIVIDUALES CON DRIVE** — `obtenerCarpetaFotoId:3618`, `obtenerCarpetaFirmasId:3633`
- **PASO 7j · movida tal cual desde index.html y gestor.js (la usan nucleo.js, gestor.js y eti** — `etiquetasArray:3651`
- **PASO 8c: movido desde index.html** — `obtenerCarpetaFotoBorradas:3653`, `archivarFotoEnBorradas:3668`

## `fotos.js` (699 líneas) — **sección heredada del 2026-12-14, no regenerada (fotos.js no estaba en el paquete); regenerar con `python3 indice.py nucleo.js fotos.js index_control.html`**

- **(sin sección)** — `FOTOS_VERSION:2`, `FOT_POR_PAGINA:3`, `FOT_FILTROS:4`, `fotEl:9`, `fotCargar:10`, `fotPintar:25`
- **Paso 8b: Editar con IA** — `fotId:47`, `fotPestana:48`, `fotEditar:56`, `fotCopiarFoto:73`, `fotDescargar:82`
- **Paso 8c: sustituir la foto** — `fotNueva:89`, `fotDescartar:90`, `FOT_LADO_MAX:92`, `fotReducir:93`, `fotProponer:99`, `fotPegar:108`, `fotBuscarBase:119`, `fotSustituir:127`, `fotRestaurar:151`
- **Paso 8d: subir fotos desde el ordenador (solo Archivero)** — `fotCola:169`, `fotElegir:170`, `fotSubirLote:193`
- **Paso 8e: sin persona y diagnóstico** — `fotDiagTurno:218`, `fotNombres:219`, `fotBoton:220`, `fotDiagnostico:221`, `fotMarcar:259`, `fotQuitar:272`
- **Paso 8f: copia de seguridad de la carpeta FOTO (solo Archivero)** — `fotCopiando:283`, `fotUltimaCopiaTexto:284`, `gfoZip:287`, `fotCopia:304`
- **Recuperar originales de FOTO-BORRADAS por día y franja horaria (solo A** — `fotRecCand:347`, `fotRecFechaLocal:348`, `fotRecPanel:349`, `fotDevolverOriginales:372`, `fotRecContar:380`, `fotRecBuscar:381`, `fotRecEjecutar:425`
- **Paso 8g: reducir fotos pesadas y descargar para usar sin conexión** — `FOT_CACHE_N:454`, `fotTarea:455`, `fotFinTarea:460`, `fotReducirPesadas:462`, `fotSinConexion:486`
- **Calidad de las fotos: mismos criterios para todas, y limpieza de fotos** — `FOT_CRIT:503`, `FOT_MP:514`, `FOT_MOTIVOS:516`, `fotCalRes:517`, `fotEvaluar:520`, `fotLab:543`, `fotDeltaE:550`, `fotMedirFondo:552`, `fotCargarDetector:563`, `fotAnalizar:570`, `fotCalLeer:588`, `fotCalGuardar:589`, `fotCalClave:590`, `fotCalAbrir:591`, `fotCalIniciar:598`, `fotCalDesvRel:631`, `fotCalTono:632`, `fotCalPintar:633`, `fotCalBotones:664`, `fotCalMarcarPagina:665`, `fotCalEliminar:669`

## `index_control.html` (2222 líneas)

- **index_control.html — paso 5c (v2026.12.11.11)** — `APP_VERSION:1177`, `refrescarGrupoAdminHerramientas:1186`, `avisarSiCuentaNoEsAdmin:1187`, `actualizarFechaArbolOficial:1189`, `refrescarFichaTrasConectar:1190`, `doSrch:1191`, `renderEventosFamiliares:1192`, `fotosAlConectar:1194`, `procesarFotosPendientesBorrar:1195`, `sincronizarManualHTMLADrive:1196`, `NOMBRES_PERFIL:1200`, `perfilActual:1202`, `evaluarPerfil:1204`, `actualizarDriveStatusPill:1234`, `pintarDiagnostico:1242`, `arrTextoControl:1264`, `copiarInforme:1269`, `conectarManual:1279`, `seguirSinConectar:1289`
- **Árbol local (paso 5b-1)** — `memoriaTexto:1295`, `cargarArbolControl:1299`, `volverAlLibro:1325`, `pbBeeVisible:1327`, `pbBeeSvg:1338`
- **UNA SOLA ABEJA para todas las barras de progreso** — `PB_ORDEN:1369`, `pbRango:1370`, `pbALaVista:1377`, `pbSuprimir:1384`, `sincronizarAbejasProgreso:1388`, `paso:1421`, `programar:1422`, `arrancar:1423`
- **Traspaso de la sesión de Drive entre el Libro y Control (misma pestaña)** — `guardarTraspasoDrive:1433`, `recogerTraspasoDrive:1436`, `aplicarTraspasoDrive:1446`
- **Informes y pósters (paso 5b-2)** — `CARGAS_CONTROL:1458`, `cargarScriptControl:1460`, `abrirInformes:1470`
- **Registro de cambios (paso 5c)** — `verPersonaCambio:1509`, `abrirDual:1510`, `refrescarVistaTrasCambios:1514`, `rStats:1515`, `leerCifraCambios:1516`, `abrirCambios:1526`, `engancharConfirmApp:1552`
- **Importar archivo de cambios (paso 7a, solo Archivero)** — `abrirImportar:1566`, `importarCambiosControl:1571`
- **Importar GEDCOM (fase 10a, solo Archivero)** — `abrirImportGed:1597`, `importarGedControl:1602`
- **Árbol oficial (paso 7b, solo Archivero)** — `arbHaceDias:1631`, `leerCifraArbol:1635`, `arbCambiosSinPublicar:1655`, `pintarArbol:1660`, `abrirArbol:1678`, `subirArbol:1701`, `copiaLocalArb:1707`
- **Exportar GEDCOM (paso 7c, solo Archivero)** — `expAlcance:1720`, `expFormato:1722`, `expCambiaFormato:1723`, `expCambiaAlcance:1729`, `expPintarElegida:1735`, `expBuscar:1738`, `abrirExportar:1759`, `descargarGedControl:1783`, `descargarGdzControl:1803`
- **Gestor de datos (paso 6a)** — `sv:1835`, `rFic:1841`, `__splitRefrescarFicha:1842`, `abrirVentanaFicha:1846`, `abrirFichaEnPestana:1852`, `gesAlCambiarDatos:1866`, `abrirGestor:1870`
- **Usuarios y conexiones (paso 7f)** — `usuTab:1903`, `usuSinDrive:1910`, `usuAvisoSinDrive:1911`, `usuRefrescar:1920`, `usuLeerConexiones:1928`, `abrirUsuarios:1933`
- **Motores (paso 7g)** — `motRefrescar:1959`, `abrirMotores:1967`
- **Frases y carpeta raíz (paso 7h)** — `arcCargar:1993`, `abrirFrases:2003`, `abrirCarpeta:2008`
- **Aportaciones (paso 7i)** — `abrirAportacionesControl:2015`
- **Etiquetas y linajes (paso 7j)** — `haySeccionEditando:2031`, `actualizarDatalistEtiquetas:2032`, `abrirEtiquetasControl:2034`
- **Investigación (paso 7k)** — `actualizarBarraActiva:2054`, `invBuscar:2059`, `invElegir:2070`, `abrirInvestigacion:2076`, `abrirAyudaIA:2109`, `abrirIdsReservados:2124`, `abrirFotos:2143`, `cerrar:2185`, `pintar:2193`
