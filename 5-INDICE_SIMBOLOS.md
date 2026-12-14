# El Libro de los Ancestros · Índice de símbolos

Generado automáticamente por `indice.py` el 2026-12-13; la sección de `fotos.js` se regeneró el 2026-12-14 con un script equivalente (acorn). Las secciones de `nucleo.js` e `index_control.html` siguen siendo las del 2026-12-13. **No editar a mano.** Los números de línea son orientativos: tras cualquier cambio, buscar con `grep -n "function NOMBRE" archivo`.

## `nucleo.js` (2747 líneas)

- **(sin sección)** — `NUCLEO_VERSION:6`, `DEFAULT_DRIVE_ROOT_FOLDER_ID:7`, `frasesCargarDrive:8`, `frasesGuardarDrive:33`, `guardarSesionDriveLocal:45`, `restaurarSesionDriveLocal:55`, `borrarSesionDriveLocal:66`, `borrarSoloTokenDrive:73`, `activarModoManualDrive:75`, `desactivarModoManualDrive:86`, `obtenerArchivoEnDrivePorNombre:90`, `leerArchivoDriveJSON:99`, `tipoUsuarioActual:105`, `obtenerIdentidadGoogle:109`, `esAdministrador:143`, `esColaborador:146`
- **PERFIL «GUARDIÁN» (solo lectura)** — `esLector:161`
- **Compartir/revocar el acceso de Drive con un correo** — `compartirPermisoDrive:176`, `buscarPermisoDrivePorEmail:185`, `revocarPermisoDrive:193`, `revocarAccesoDriveDeEmail:201`, `ajustarRolPermisoDrive:216`, `ajustarPermisosDriveSegunTipo:227`, `exigirIdentidadGoogle:251`, `exigirIdentidadGoogleBase:257`, `toast:274`
- **MEJORA: indicador de progreso persistente para operaciones de Drive** — `mostrarProgresoDrive:278`, `actualizarProgresoDrive:287`, `ocultarProgresoDrive:293`, `oDB:297`, `sAll:298`, `LOTE:302`, `txProm:303`, `refrescarCambiosDesdeDrive:339`, `obtenerArchivoCambiosDrive:340`, `descargarCambiosDrive:341`, `subirCambiosDriveDatos:342`
- **FIX: evita que varias sincronizaciones con Drive se ejecuten en** — `sincronizarCambiosDrive:356`, `sincronizarCambiosDriveInterno:376`, `lAll:380`
- **CONFIGURACIÓN COMÚN DE LA RAÍZ DE DOCUMENTOS** — `obtenerConfigRaizDrive:385`, `cargarConfigRaizDrive:393`, `guardarConfigRaizDrive:401`
- **CFG genérico (clave/valor) + estado de Google Drive + recordatorio de copia** — `guardarValorCFG:408`, `leerValorCFG:409`, `registrarSincronizacionDrive:410`
- **CORREGIDO: la pastilla podía quedarse en "Conectando..." para** — `_finalizarEstadoConectandoDrive:430`, `_pararTimeoutConectandoDrive:435`, `extraerIdCarpetaDrive:436`, `conectarGoogleDrive:445`, `tokenDriveValido:507`, `avisarSesionDriveCaducada:513`, `intentarConexionSilenciosaDrive:518`, `driveMoverArchivoConPropiedades:544`, `papeleraDriveSilenciosa:550`, `crearArchivoDriveVacioConMetadatos:554`, `subirContenidoArchivoDrive:567`, `driveMoverArchivo:595`, `driveEliminarArchivo:603`
- **CORREGIDO: usar papelera (trashed:true) en vez de borrado permanente** — `driveRenombrarArchivo:620`
- **ESCUDOS DE LINAJES (Drive: Genealogia/escudos/<linaje>.png, carpeta «escudos» directamente** — `leerBiografiasDrive:630`, `esc:647`, `escAttr:648`, `escTA:649`, `obtenerArchivoIdsReservadosDrive:653`, `leerIdsReservadosDrive:667`, `guardarIdsReservadosDrive:684`, `impCambiosLeerDrive:702`
- **REPARAR LA FOTO CON GEMINI (dentro de «Editar foto» de la ficha)** — `GEM_FONDOS:716`, `GEM_RASGOS:722`, `GEM_CHOQUE:734`, `GEM_ESTADO:735`, `gemEstado:737`, `GEM_FUENTES:741`, `GEM_FUENTE_TXT:749`, `gemTextoObjeto:757`, `gemConstruirPromptHistorico:763`, `gemConstruirPrompt:800`, `gemPanelHtml:841`, `gemActualizar:881`, `gemRasgo:918`, `gemCopiarTexto:932`, `gemCopiarPrompt:937`, `gemObtenerEnlaceDrive:943`, `gemAbrirFotoDrive:951`
- **CATÁLOGO DE ETIQUETAS: GRUPOS DE REINOS, REINOS Y CATEGORÍAS DE PERSONAJES** — `ETQ_CFG_ARCHIVO:974`, `ETQ_CFG:975`, `etqCfgCargarDrive:976`, `crearArchivoDriveVacio:985`, `buscarArchivoFotoDrivePorId:992`, `subirArchivoDriveVerificado:1003`, `subirFotoPersonaADrive:1029`, `fotosTextoSeConserva:1039`, `subirFotoPersonaADriveBase:1040`
- **Cola de fotos pendientes de borrar en Drive** — `CFG_FOTOS_PEND_BORRAR:1073`, `cargarFotosPendBorrar:1077`, `anotarFotoPendBorrar:1078`, `quitarFotoPendBorrar:1079`
- **FOTO-BORRADAS: ninguna foto se manda ya a la papelera de Drive** — `FOTO_BORRADAS_NOMBRE:1086`, `eliminarFotoPersonaDeDrive:1087`
- **FOTOS BAJO DEMANDA · PASO 1a: almacén propio de fotos (sin cambios visibles)** — `FOTOS_DB_NOMBRE:1121`, `FOTOS_LISTA_VIGENCIA_MS:1124`, `fotosAbrirDb:1125`, `fotosTx:1140`, `fotosCargarMeta:1148`, `fotosGuardarMeta:1154`, `fotosInvalidarUrl:1157`, `fotosGuardarLocal:1159`, `fotosBorrarLocal:1167`, `fotosLeerBlob:1174`, `fotosLenDataUrl:1177`, `fotosMigrarDesdeFOTO:1180`, `fotosCargarLista:1210`, `fotosListaDrive:1215`, `fotosRevisarContraLista:1238`, `fotosPuedeSubir:1258`, `fotosSubirUna:1260`, `fotosProcesarSalida:1281`, `fotosResumen:1298`, `fotoDe:1305`, `urlFoto:1328`
- **FOTOS BAJO DEMANDA · PASO 1b: pantallas principales** — `FOTO_PIXEL:1342`, `fotoSrcSync:1343`, `fotoImgAttrs:1344`, `fotosAsignar:1346`, `fotosMarcarVacia:1351`, `fotosEncolar:1356`, `fotosRellenoSiguiente:1362`, `fotosVigilar:1373`, `fotosRellenar:1381`, `fotosRellenarTodoYEsperar:1389`, `fotosReintentarVacias:1398`, `fotosObservar:1402`
- **PASO 1c: fotos en datos incrustados (pósters SVG, editor)** — `FOTOS_DU:1424`, `fotoDU:1425`, `fotoComoDataURL:1433`, `fotosPrecargarDU:1440`, `trabajo:1442`, `fotosConstruirSVG:1452`, `fotosTic:1463`
- **FOTOS BAJO DEMANDA · PASO 1e: vaciar p.FOTO de las fichas** — `fotosVaciarFichas:1486`, `fotosTraspasar:1511`, `fotosIniciar:1518`, `fotosAlConectar:1528`
- **Detección de "solo las que han cambiado"** — `fotoDebeOmitirsePorNoCambiar:1540`, `listarTodosArchivosDrive:1547`, `asegurarTokenDriveImport:1559`, `descargarFotoDriveRobusta:1574`, `buscarArchivoAniosCalculadosDrive:1594`, `guardarAniosCalculadosDrive:1607`, `cargarAniosCalculadosDrive:1622`, `buscarArchivoManualDrive:1644`, `sincronizarManualHTMLADrive:1651`, `subirArchivoDriveBlob:1672`, `papelera:1673`
- **Copia local de backup-arbol.json en el disco (solo Archivero)** — `CFG_BACKUP_LOCAL_HANDLE:1679`, `CFG_BACKUP_LOCAL_FECHA:1680`, `subirArchivoDrive:1681`, `buscarArchivoBackupDrive:1700`, `listarBackupsHistoricosDrive:1711`, `eliminarArchivoDriveTrash:1721`, `listarArchivosConexionesDrive:1728`, `descargarConexionesAntiguasDrive:1742`
- **GOOGLE DRIVE (documentos)** — `GOOGLE_CLIENT_ID:1760`, `DRIVE_CONFIG_ANCHOR_FOLDER_ID:1764`, `DRIVE_ROOT_CONFIG_FILENAME:1765`, `DRIVE_SCOPE:1766`
- **TAREA: DOS CARPETAS SEPARADAS EN LUGAR DE "Seguridad_json_datos"** — `DRIVE_ARBOL_OFICIAL_FOLDER_NOMBRE:1780`, `DRIVE_CONEXIONES_FOLDER_NOMBRE:1783`, `obtenerCarpetaArbolOficialId:1784`, `obtenerCarpetaConexionesId:1800`
- **MEJORA: persistencia de la sesión de Drive entre recargas** — `DRIVE_SESSION_KEY:1827`
- **MEJORA: "quién soy" recordado, separado del token de acceso a Drive** — `IDENTIDAD_RECORDADA_KEY:1840`, `IDENTIDAD_RECORDADA_DIAS:1841`, `guardarIdentidadRecordada:1842`, `borrarIdentidadRecordada:1846`, `restaurarIdentidadRecordada:1847`, `ADMIN_EMAIL:1858`
- **PRUEBA TEMPORAL DE DIAGNÓSTICO (quitar cuando se confirme la causa)** — `MODO_PRUEBA_ACCESO:1871`
- **USUARIOS (modelo unificado: email + tipo + ficha vinculada)** — `USUARIOS_ARCHIVO:1895`, `USUARIOS_AUTORIZADOS_ARCHIVO_LEGADO:1896`, `VINCULO_FICHAS_ARCHIVO_LEGADO:1897`, `USUARIOS_AUTORIZADOS_DEFECTO:1898`
- **MEJORA: perfil (tipo+fichaId) recordado en el dispositivo, para poder** — `USUARIOS_CACHE_KEY:1912`, `USUARIOS_CACHE_DIAS:1913`, `guardarUsuariosCacheLocal:1914`, `restaurarUsuariosCacheLocal:1918`, `normalizarTipoUsuario:1929`, `migrarUsuariosDesdeFormatoAntiguo:1940`, `cargarUsuarios:1964`, `guardarUsuarios:1997`, `usuarioPorEmail:2010`, `esUsuarioAutorizado:2016`, `tipoDeEmail:2022`
- **VISIBILIDAD: qué personas puede ver cada usuario, según su tipo** — `invalidarCachePersonasVisibles:2046`, `guardarCarpetaDocumentos:2047`, `CONEXIONES_PREFIJO:2048`, `nombreArchivoConexion:2049`, `registrarConexion:2052`
- **PASO 5b-1: capa del árbol (nombres, fechas, alcance por perfil, índice bIdx, avatares), mo** — `fichaVinculadaDeEmail:2092`, `miFichaId:2097`
- **AMIGOS: campo propio (no parentesco), simétrico, visible solo dueño/admin** — `amigosIdsDe:2102`, `calcularComponentesConexos:2109`, `parientesDeAmigo:2135`
- **CORREGIDO: la rama de un "amigo" ya no atraviesa el cónyuge** — `personasVisiblesAmigo:2190`
- **CORREGIDO: bloqueo de búsqueda para usuarios tipo "amigo"** — `componentesPropiosDeColaborador:2215`, `personaEsFallecida:2228`, `puedeVerPersona:2232`
- **REGISTRO DE CAMBIOS MULTIUSUARIO** — `CAMPOS_CONYUGE:2285`, `HERM_PM:2288`, `bIdx:2290`
- **OPTIMIZACIÓN (caché de componentes conexos / rama de amigo):** — `gHerm:2329`, `fn:2330`, `sn:2331`, `isAl:2332`, `ini:2333`, `avatarHTML:2334`, `getYear:2341`
- **MOTOR DE AÑOS ESTIMADOS (ANOCALC) — v2** — `getYearReal:2371`
- **DIBUJITOS DE PERSONA SIN FOTO** — `etapaAvatarDibujo:2381`, `avatarDibujoSVG:2390`, `tieneFotoP:2430`
- **POSIBLES DUPLICADOS** — `normTxt:2432`
- **MEJORA: búsqueda de personas más flexible en todos los buscadores de** — `coincideBusqueda:2441`, `vecinosParentesco:2448`, `pdAnioTexto:2459`
- **PASO 5c (v2026.12.11.11): lectura del registro de cambios** — `DRIVE_DATOS_FOLDER_NOMBRE:2465`, `obtenerCarpetaDatosId:2466`, `CAMBIOS_SYNC_FILENAME:2482`, `CAMBIOS_CACHE:2483`, `listarCambios:2484`, `actualizarContadorCambios:2485`, `normalizarArchivoCambios:2486`, `marcarTieneFoto:2487`, `IDS_RESERVADOS_ARCHIVO:2488`, `esperarMs:2489`, `dataURLABlob:2490`
- **PASO 6a (v2026.12.11.12): guardado parcial y aviso entre páginas abiertas a la vez** — `DATOS_CANAL:2513`, `datosCanalAbrir:2514`, `datosAvisarOtrasPaginas:2526`, `datosEscucharOtrasPaginas:2530`, `datosNormalizarPersona:2532`, `datosLeerPersonas:2536`, `datosAplicarDeOtraPagina:2550`
- **MEJORA DE RENDIMIENTO: guardado parcial** — `sPersonas:2590`
- **PASO 7f: carpetas de Drive que usan las dos páginas (movidas tal cual desde index.html)** — `CONEXIONES_ARCHIVO_ANTIGUO:2625`
- **APORTACIONES (colaborativo con seguridad)** — `DRIVE_APORTACIONES_FOLDER_NOMBRE:2638`, `obtenerCarpetaAportacionesId:2639`, `obtenerCarpetaDocumentosId:2659`
- **SINCRONIZACION AUTOMATICA DE FOTOS INDIVIDUALES CON DRIVE** — `obtenerCarpetaFotoId:2681`, `obtenerCarpetaFirmasId:2696`
- **PASO 7j · movida tal cual desde index.html y gestor.js (la usan nucleo.js, gestor.js y eti** — `etiquetasArray:2714`
- **PASO 8c: movido desde index.html** — `obtenerCarpetaFotoBorradas:2716`, `archivarFotoEnBorradas:2731`

## `fotos.js` (699 líneas)

- **(sin sección)** — `FOTOS_VERSION:2`, `FOT_POR_PAGINA:3`, `FOT_FILTROS:4`, `fotEl:9`, `fotCargar:10`, `fotPintar:25`
- **Paso 8b: Editar con IA** — `fotId:47`, `fotPestana:48`, `fotEditar:56`, `fotCopiarFoto:73`, `fotDescargar:82`
- **Paso 8c: sustituir la foto** — `fotNueva:89`, `fotDescartar:90`, `FOT_LADO_MAX:92`, `fotReducir:93`, `fotProponer:99`, `fotPegar:108`, `fotBuscarBase:119`, `fotSustituir:127`, `fotRestaurar:151`
- **Paso 8d: subir fotos desde el ordenador (solo Archivero)** — `fotCola:169`, `fotElegir:170`, `fotSubirLote:193`
- **Paso 8e: sin persona y diagnóstico** — `fotDiagTurno:218`, `fotNombres:219`, `fotBoton:220`, `fotDiagnostico:221`, `fotMarcar:259`, `fotQuitar:272`
- **Paso 8f: copia de seguridad de la carpeta FOTO (solo Archivero)** — `fotCopiando:283`, `fotUltimaCopiaTexto:284`, `gfoZip:287`, `fotCopia:304`
- **Recuperar originales de FOTO-BORRADAS por día y franja horaria (solo A** — `fotRecCand:347`, `fotRecFechaLocal:348`, `fotRecPanel:349`, `fotDevolverOriginales:372`, `fotRecContar:380`, `fotRecBuscar:381`, `fotRecEjecutar:425`
- **Paso 8g: reducir fotos pesadas y descargar para usar sin conexión** — `FOT_CACHE_N:454`, `fotTarea:455`, `fotFinTarea:460`, `fotReducirPesadas:462`, `fotSinConexion:486`
- **Calidad de las fotos: mismos criterios para todas, y limpieza de fotos** — `FOT_CRIT:503`, `FOT_MP:514`, `FOT_MOTIVOS:516`, `fotCalRes:517`, `fotEvaluar:520`, `fotLab:543`, `fotDeltaE:550`, `fotMedirFondo:552`, `fotCargarDetector:563`, `fotAnalizar:570`, `fotCalLeer:588`, `fotCalGuardar:589`, `fotCalClave:590`, `fotCalAbrir:591`, `fotCalIniciar:598`, `fotCalDesvRel:631`, `fotCalTono:632`, `fotCalPintar:633`, `fotCalBotones:664`, `fotCalMarcarPagina:665`, `fotCalEliminar:669`

## `index_control.html` (2103 líneas)

- **index_control.html — paso 5c (v2026.12.11.11)** — `APP_VERSION:1119`, `refrescarGrupoAdminHerramientas:1127`, `avisarSiCuentaNoEsAdmin:1128`, `actualizarFechaArbolOficial:1130`, `refrescarFichaTrasConectar:1131`, `doSrch:1132`, `renderEventosFamiliares:1133`, `fotosAlConectar:1135`, `procesarFotosPendientesBorrar:1136`, `sincronizarManualHTMLADrive:1137`, `NOMBRES_PERFIL:1141`, `perfilActual:1143`, `evaluarPerfil:1145`, `actualizarDriveStatusPill:1175`, `pintarDiagnostico:1183`, `copiarInforme:1203`, `conectarManual:1213`, `seguirSinConectar:1223`
- **Árbol local (paso 5b-1)** — `memoriaTexto:1229`, `cargarArbolControl:1233`, `volverAlLibro:1255`, `pbBeeVisible:1257`, `pbBeeSvg:1268`
- **UNA SOLA ABEJA para todas las barras de progreso** — `PB_ORDEN:1299`, `pbRango:1300`, `pbALaVista:1307`, `pbSuprimir:1314`, `sincronizarAbejasProgreso:1318`, `paso:1351`, `programar:1352`, `arrancar:1353`
- **Traspaso de la sesión de Drive entre el Libro y Control (misma pestaña)** — `guardarTraspasoDrive:1363`, `recogerTraspasoDrive:1366`, `aplicarTraspasoDrive:1376`
- **Informes y pósters (paso 5b-2)** — `CARGAS_CONTROL:1388`, `cargarScriptControl:1390`, `abrirInformes:1400`
- **Registro de cambios (paso 5c)** — `verPersonaCambio:1439`, `abrirDual:1440`, `refrescarVistaTrasCambios:1444`, `rStats:1445`, `leerCifraCambios:1446`, `abrirCambios:1456`, `engancharConfirmApp:1482`
- **Importar archivo de cambios (paso 7a, solo Archivero)** — `abrirImportar:1496`, `importarCambiosControl:1501`
- **Importar GEDCOM (fase 10a, solo Archivero)** — `abrirImportGed:1527`, `importarGedControl:1532`
- **Árbol oficial (paso 7b, solo Archivero)** — `arbHaceDias:1561`, `leerCifraArbol:1565`, `pintarArbol:1582`, `abrirArbol:1596`, `subirArbol:1619`, `copiaLocalArb:1625`
- **Exportar GEDCOM (paso 7c, solo Archivero)** — `expAlcance:1638`, `expFormato:1640`, `expCambiaFormato:1641`, `expCambiaAlcance:1647`, `expPintarElegida:1653`, `expBuscar:1656`, `abrirExportar:1677`, `descargarGedControl:1701`, `descargarGdzControl:1721`
- **Gestor de datos (paso 6a)** — `sv:1753`, `rFic:1759`, `__splitRefrescarFicha:1760`, `abrirVentanaFicha:1764`, `abrirFichaEnPestana:1770`, `gesAlCambiarDatos:1784`, `abrirGestor:1788`
- **Usuarios y conexiones (paso 7f)** — `usuTab:1821`, `usuSinDrive:1828`, `usuAvisoSinDrive:1829`, `usuRefrescar:1838`, `usuLeerConexiones:1846`, `abrirUsuarios:1851`
- **Motores (paso 7g)** — `motRefrescar:1877`, `abrirMotores:1885`
- **Frases y carpeta raíz (paso 7h)** — `arcCargar:1911`, `abrirFrases:1921`, `abrirCarpeta:1926`
- **Aportaciones (paso 7i)** — `abrirAportacionesControl:1933`
- **Etiquetas y linajes (paso 7j)** — `haySeccionEditando:1949`, `actualizarDatalistEtiquetas:1950`, `abrirEtiquetasControl:1952`
- **Investigación (paso 7k)** — `actualizarBarraActiva:1972`, `invBuscar:1977`, `invElegir:1988`, `abrirInvestigacion:1994`, `abrirFotos:2026`, `cerrar:2066`, `pintar:2074`

