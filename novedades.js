/* El Libro de los Ancestros — registro de novedades (APP_CHANGELOG)
   Se carga solo al abrirlo desde index.html (cargarNovedades()). Script clásico, no módulo.
   Publicar siempre junto con index.html. */
var APP_CHANGELOG = [
  { version:'2026.12.30.1', fecha:'2026-12-30', cambios:[
    'Galería de Ilustres, pestaña «Mapa»: quién gobernaba cada territorio de la Península en el año que elijas, según tu árbol.',
    'Se cambia de año con una barra por siglos y los botones «Anterior», «Recorrer» y «Siguiente»; también puedes escribir el año.'
  ]},
  { version:'2026.12.24.1', fecha:'2026-12-24', cambios:[
    'El Libro descarga menos al abrirse: la parte de Excel se pide solo al usar «Añadir al catálogo Excel».'
  ]},
  { version:'2026.12.22.3', fecha:'2026-12-22', cambios:[
    'Galería de Ilustres: la biografía se abre entera con «Leer más», sin barra de desplazamiento propia.'
  ]},
  { version:'2026.12.22.2', fecha:'2026-12-22', cambios:[
    'Retoques de diseño en Inicio, el árbol, la ficha, Documentos y la Galería de Ilustres.',
    'Documentos ya no muestra archivos de sistema (como .picasa.ini).'
  ]},
  { version:'2026.12.22.1', fecha:'2026-12-22', cambios:[
    'Nuevo aspecto, más sencillo: sin degradados ni sombras en las cajas y con las esquinas casi rectas.',
    'Galería de Ilustres: «Tu recorrido hasta aquí» solo aparece al pulsar «Ver mi recorrido».'
  ]},
  { version:'2026.12.19.18', fecha:'2026-12-20', cambios:[
    'Documentos compartidos: un padrón u otro documento que nombra a varias personas se guarda una sola vez y se enlaza desde la carpeta de cada familiar. En «Documentos», ábrelo y pulsa «Vincular con otras personas…» (o «Vincular a la familia»).',
    'Los documentos enlazados se ven con el distintivo de enlace y «Compartido · en la ficha de…»; desde cualquiera de ellos puedes ir al original, vincular a más personas o quitar el enlace sin tocar el original.',
    'Pueden vincular el Archivero y los Cronistas; el Guardián solo los ve. La abeja avisa de esta opción en la ficha y al abrir un documento sin vincular.'
  ]},
  { version:'2026.12.15.1', fecha:'2026-12-15', cambios:[
    'Registro de cambios: lo que un Cronista cambia en una misma ficha (ediciones, vínculos, fusiones) se agrupa en un solo registro mientras está pendiente, y un solo «Conforme» lo aplica todo.',
    'El archivo cambios-arbol.json pesa mucho menos: ya no guarda campos internos de búsqueda.'
  ]},
  { version:'2026.12.12.22', fecha:'2026-12-12', cambios:[
    'Las estimaciones de años y lugares se recalculan ya solo en Control (Motores).'
  ]},
  { version:'2026.12.12.21', fecha:'2026-12-12', cambios:[
    'Investigación y el Gestor de etiquetas están ya solo en Control.'
  ]},
  { version:'2026.12.12.20', fecha:'2026-12-12', cambios:[
    'Exportar GEDCOM e Importar archivo de cambios están ya solo en Control.'
  ]},
  { version:'2026.12.12.19', fecha:'2026-12-12', cambios:[
    'Los consejos de la abeja vuelven cada vez que se abre el Libro.',
    'Usuarios y Registro de conexiones se gestionan ya solo en Control.'
  ]},
  { version:'2026.12.12.18', fecha:'2026-12-12', cambios:[
    'Aportaciones recibidas y Frases de la portada se gestionan ya solo en Control.'
  ]},
  { version:'2026.12.12.17', fecha:'2026-12-12', cambios:[
    'La abeja guía aconseja también a Cronista y Archivero.',
    'Control: botón «Volver al panel» en la cabecera.',
    'Al volver de Control al Libro se reconecta sola con Drive.',
    'Retirados del código los correos de la familia.'
  ]},
  { version:'2026.12.12.16', fecha:'2026-12-12', cambios:[
    'Guías actualizadas: el Gestor de datos está en Control.'
  ]},
  { version:'2026.12.12.15', fecha:'2026-12-12', cambios:[
    'Limpieza interna: retirada del Libro la pantalla oculta del Gestor de datos.'
  ]},
  { version:'2026.12.12.14', fecha:'2026-12-12', cambios:[
    'Limpieza interna: el Libro ya no lleva el código del Gestor de datos, que está en Control.'
  ]},
  { version:'2026.12.12.13', fecha:'2026-12-12', cambios:[
    'El «Gestor de datos» del Libro lleva ahora a Control: pulsa allí su mosaico.'
  ]},
  { version:'2026.12.12.12', fecha:'2026-12-12', cambios:[
    'Si el Libro se queda cargando, ahora dice en pantalla en qué paso está y qué ha fallado.',
    'Una pestaña abierta ya no impide que otra vuelva a abrir la base de datos.'
  ]},
  { version:'2026.12.12.11', fecha:'2026-12-12', cambios:[
    'El Registro de cambios está ahora solo en Control (Archivero y Cronista): en el Libro, «Más → Registro de cambios» te lleva allí y el número de pendientes se sigue viendo en el botón Control.',
    'Limpieza interna: retirada la pantalla de cambios y las funciones que solo usaba ella.'
  ]},
  { version:'2026.12.12.10', fecha:'2026-12-12', cambios:[
    'Informes y pósters están ahora solo en Control (Archivero y Cronista): se han quitado del Libro para aligerarlo.'
  ]},
  { version:'2026.12.12.9', fecha:'2026-12-12', cambios:[
    'Guías: la importación de fotos se explica ahora en Control → Gestor de fotos.',
    'Limpieza interna: retirado código que ya no se usaba.'
  ]},
  { version:'2026.12.12.8', fecha:'2026-12-12', cambios:[
    'Herramientas: las utilidades de fotos (subir desde una carpeta y comprobar «Tiene foto») están ahora solo en Control → Gestor de fotos.'
  ]},
  { version:'2026.12.12.7', fecha:'2026-12-12', cambios:[
    'Gestor de fotos: descargar fotos para usarlas sin conexión y (Archivero) reducir en Drive las de más de 250 KB, guardando los originales.'
  ]},
  { version:'2026.12.12.6', fecha:'2026-12-12', cambios:[
    'Gestor de fotos (Archivero): copia de seguridad de la carpeta FOTO de Drive, a una carpeta del ordenador o en ZIP por partes.'
  ]},
  { version:'2026.12.12.5', fecha:'2026-12-12', cambios:[
    'Gestor de fotos: pestaña «Sin persona y diagnóstico» (pendientes de subir y borrar, espacio usado, marcas «Tiene foto» y fotos sin ficha).'
  ]},
  { version:'2026.12.12.4', fecha:'2026-12-12', cambios:[
    'Gestor de fotos (Archivero): pestaña «Importar / actualizar» para subir a Drive fotos del ordenador, todas o solo las que han cambiado.'
  ]},
  { version:'2026.12.12.3', fecha:'2026-12-12', cambios:[
    'Gestor de fotos: ya se puede sustituir la foto (pegar, arrastrar o elegir archivo), comparar antes y después, marcarla como reconstruida y recuperar la anterior.'
  ]},
  { version:'2026.12.12.2', fecha:'2026-12-12', cambios:[
    'Gestor de fotos: nueva pestaña «Editar con IA». Pulsa una foto de la Biblioteca para verla grande, copiarla o descargarla y preparar el prompt con los datos de su ficha. Todavía no sustituye la foto.'
  ]},
  { version:'2026.12.12.1', fecha:'2026-12-12', cambios:[
    'La página de control estrena el mosaico «Gestor de fotos» (Archivero y Cronista) con la Biblioteca: miniaturas de las fotos de Drive, buscador y filtros (sin marcar «Tiene foto», reconstruidas, pesadas y sin persona). Solo consulta.'
  ]},
  { version:'2026.12.11.23', fecha:'2026-12-11', cambios:[
    'La página de control (Archivero y Cronista) estrena el mosaico «Investigación», con lo mismo que Herramientas → Investigación del Libro: preguntar a una IA (ChatGPT, Claude o Gemini) con un prompt ya preparado con los datos de la persona, buscar en PARES, FamilySearch y Google (PDFs y libros), buscar y guardar una foto encontrada, ver los parientes cercanos hasta el 3.º grado y consultar Wikidata (personas, lugares, casas o familias, parejas y acontecimientos), con «Añadir a Observaciones» y confirmación previa.',
    'Como en Control no hay ficha abierta, la pantalla trae su propio buscador para elegir la persona (si vienes desde una ficha del Libro, esa persona ya sale elegida). El Libro no cambia: sigue teniendo su Investigación.'
  ]},
  { version:'2026.12.11.22', fecha:'2026-12-11', cambios:[
    'La página de control (Archivero y Cronista) estrena el mosaico «Etiquetas y linajes»: el Gestor de etiquetas, para ordenar los territorios en grupos y gestionar las categorías de «Personaje relevante» (añadir, renombrar, mover, fusionar o borrar; si el cambio afecta a fichas, se actualizan). Es la misma ventana de Herramientas del Libro, que sigue allí. Los cambios se guardan en Datos/etiquetas-config.json de Drive. Arreglo interno: una función de etiquetas que usaba el núcleo ya no falta en la página de control.'
  ]},
  { version:'2026.12.11.21', fecha:'2026-12-11', cambios:[
    'La página de control (Archivero y Cronista) estrena el mosaico «Aportaciones»: las fotos y documentos que envían los Guardianes y los Allegados, para verlos, buscar a qué persona corresponden, pasarlos a su ficha (con el nombre y la carpeta de siempre) o descartarlos. Es la misma ventana «Aportaciones recibidas» de Herramientas en el Libro, que sigue allí.'
  ]},
  { version:'2026.12.11.20', fecha:'2026-12-11', cambios:[
    'La página de control (solo Archivero) estrena los mosaicos «Frases» y «Carpeta raíz de Drive». Frases: el editor de las frases que rotan en la portada (añadir una o varias de golpe, editar, activar o desactivar, borrar y cambiar cada cuántos minutos rotan; se guardan en Datos/frases.json de Drive). Carpeta raíz: pegar el enlace o el ID de la carpeta compartida que contiene FOTO y DOCUMENTOS. Son las mismas herramientas de Herramientas en el Libro, que siguen allí.'
  ]},
  { version:'2026.12.11.19', fecha:'2026-12-11', cambios:[
    'La página de control (solo Archivero) estrena el mosaico «Motores»: recalcular el año de nacimiento estimado de quien no tiene año propio (ANOCALC, con su barra de progreso y la subida del archivo de años calculados a Drive), configurar las medias de edad que usa, y recalcular el lugar de nacimiento estimado (LUGARCALC). Es lo mismo que «Estimaciones» de Herramientas en el Libro, que sigue allí. Nunca se sobrescribe un año ni un lugar real.'
  ]},
  { version:'2026.12.11.18', fecha:'2026-12-11', cambios:[
    'La página de control (solo Archivero) estrena el mosaico «Usuarios y conexiones»: la lista de personas que pueden entrar (con su perfil —Archivero, Cronista, Allegado o Guardián— y su ficha vinculada), con añadir, quitar, cambiar de perfil, vincular ficha y «Reforzar accesos de Drive de todos»; y, en otra pestaña, el registro de conexiones (última conexión y número de veces de cada persona, ordenable). Es lo mismo que «Usuarios» y «Registro de conexiones» de Herramientas en el Libro, que siguen allí.',
    'Arreglo interno en la página de control: las funciones que localizan las carpetas FOTO, DOCUMENTOS, FIRMAS y APORTACIONES de Drive solo existían en el Libro, y ahora están en el código común. Así funcionan también el registro de conexiones antiguas y las fotos que se piden desde Control.'
  ]},
  { version:'2026.12.11.17', fecha:'2026-12-11', cambios:[
    'En el mosaico «Exportar» de la página de control ya se puede elegir GEDZIP con fotos (.gdz): un archivo ZIP que lleva dentro el GEDCOM 7.0 (gedcom.ged) y las fotos de las personas incluidas, cada una enlazada desde su ficha. Sirve con todos los alcances (todo el árbol, rama, antepasados, descendientes).',
    'Las fotos se leen de este dispositivo y, si faltan, de Drive; mientras se genera se ve el avance y se puede cancelar. Al terminar dice cuántas fotos entraron y cuántas no estaban disponibles. GEDCOM 5.5.1 y 7.0 siguen igual.'
  ]},
  { version:'2026.12.11.16', fecha:'2026-12-11', cambios:[
    'En el mosaico «Exportar» de la página de control ya se puede elegir GEDCOM 7.0, además del 5.5.1, con los mismos alcances (todo, rama, antepasados, descendientes). Lleva las mismas personas, familias, fechas, lugares y notas, solo en el formato de la norma nueva y sin fotos. El archivo se llama «…_GEDCOM7.ged» para no confundirlo con el 5.5.1.',
    'Si tu programa de genealogía no lee bien el 7.0, sigue usando el 5.5.1: no ha cambiado.'
  ]},
  { version:'2026.12.11.15', fecha:'2026-12-11', cambios:[
    'La página de control (solo Archivero) estrena el mosaico «Exportar»: descarga el árbol en GEDCOM 5.5.1 eligiendo qué incluir (todo el árbol, la rama de una persona con su nivel de generaciones, solo sus antepasados directos o sus descendientes con cónyuges). La persona se busca por nombre. Genera el mismo archivo que «Exportar GEDCOM» del Libro, que sigue funcionando igual.',
    'GEDCOM 7.0 y GEDZIP con fotos aparecen en el formulario como «próximamente».'
  ]},
  { version:'2026.12.11.14', fecha:'2026-12-11', cambios:[
    'La página de control (solo Archivero) estrena el mosaico «Árbol oficial»: muestra cuándo se publicó por última vez el árbol en Drive, las copias fechadas guardadas y cuándo se hizo la última copia local, con los botones «Subir a Drive», «Copia local» y «Cambiar carpeta». Hacen exactamente lo mismo que los de Inicio en el Libro, que siguen funcionando igual.',
    'El mosaico enseña, además, hace cuántos días se publicó el árbol oficial.'
  ]},
  { version:'2026.12.11.13', fecha:'2026-12-11', cambios:[
    'En el Gestor de datos de la página de control, las fusiones elegidas en Duplicados, Cónyuges con nombres parecidos y Ramas duplicadas se pueden descargar como «archivo de cambios» (botón «Generar archivo de cambios», junto a «Aplicar selección»). No se toca ninguna ficha: el archivo se revisa y se aplica después con «Importar archivo de cambios». La foto de la ficha eliminada no viaja en el archivo; el aviso previo lo indica.'
  ]},
  { version:'2026.12.11.12', fecha:'2026-12-11', cambios:[
    'El Gestor de datos ya funciona también en la página de control (mosaico «Gestor de datos»): las mismas categorías, visados de los Cronistas, correcciones, fusiones, lugares, apellidos y años estimados. Al abrirlo se carga el árbol una sola vez por visita.',
    'Desde el Gestor de la página de control, «Ver ficha» abre la ficha en otra ventana del Libro (si ya está abierta, solo cambia de persona). Lo que guardes en esa ventana vuelve solo al Gestor, que se recalcula sin recargar; y lo que corrija el Gestor se ve en la ventana de ficha.',
    'Si el navegador bloquea la ventana nueva, se ofrece abrir la ficha en la misma pestaña.',
    'En el Libro, el Gestor de datos sigue disponible igual que antes mientras se comprueba que todo funciona en el panel de control.'
  ]},
  { version:'2026.12.11.11', fecha:'2026-12-11', cambios:[
    'El Registro de cambios ya funciona también en la página de control (mosaico «Registro de cambios»): las mismas listas de pendientes e historial, dar conformidad (uno a uno o todos), rechazar, eliminar registros y sincronizar con Drive. Al dar conformidad se ofrece, como en el Libro, publicar el árbol oficial.',
    'El mosaico muestra la cifra de cambios pendientes en cuanto la página de control conecta con Google.',
    'Desde el Registro de cambios de la página de control, «Ver persona» y «Fichas A | B» vuelven al Libro con esa ficha (o las dos fichas) ya abiertas.',
    'En el Libro, el Registro de cambios sigue disponible igual que antes mientras se comprueba que todo funciona en el panel de control.'
  ]},
  { version:'2026.12.11.10', fecha:'2026-12-11', cambios:[
    'Informes y pósters ya funcionan también en la página de control (mosaico «Informes y pósters»): los mismos informes en PDF o para imprimir, y los pósters mejorado, vertical, con olivo y cuadro de familia. Al abrirlo se carga el árbol una sola vez.',
    'Al pulsar «Control» en Inicio, la persona que tenías activa llega ya elegida a Informes.',
    'En el Libro, Informes sigue disponible igual que antes mientras se comprueba que todo funciona en el panel de control.'
  ]},
  { version:'2026.12.11.9', fecha:'2026-12-11', cambios:[
    'Reorganización interna, sin cambios visibles: el código que ordena nombres y fechas, decide qué fichas ve cada perfil y construye el índice del árbol pasa a nucleo.js. La página de control podrá cargar el árbol con las mismas reglas que el Libro.',
    'En la página de control, el panel «Estado de la sesión» tiene un botón de prueba para cargar el árbol y medir tiempo y memoria.'
  ]},
  { version:'2026.12.11.8', fecha:'2026-12-11', cambios:[
    'Nuevo botón «Control» en Inicio (solo Cronista y Archivero): abre la página index_control.html, el futuro panel de trabajo. Por ahora solo comprueba tu perfil y la sesión; las herramientas irán pasando poco a poco. El botón lleva la insignia de cambios pendientes.',
    'Reorganización interna, sin cambios visibles: el código de identidad, usuarios y conexión con Google pasa a nucleo.js para que lo compartan las dos páginas.'
  ]},
  { version:'2026.12.11.7', fecha:'2026-12-11', cambios:[
    'Reorganización interna, sin cambios visibles: el código común (datos, conexión con Google Drive, perfiles, almacén de fotos y el constructor del prompt para reparar fotos) pasa al archivo nucleo.js, que podrá compartir la futura página de control.',
    'Sin conexión, la app encuentra mejor las copias guardadas de sus archivos auxiliares.'
  ]},
  { version:'2026.12.11.6', fecha:'2026-12-11', cambios:[
    'La aplicación arranca más ligera: las guías imprimibles (unos 530 KB) y esta lista de novedades viven ahora en archivos aparte (guias.js y novedades.js) y solo se descargan al abrirlas.',
    'Guías: quitadas las últimas menciones al antiguo botón de importar fotos.'
  ]},
  { version:'2026.12.11.5', fecha:'2026-12-11', cambios:[
    'Fotos bajo demanda, último paso: las fichas dejan de guardar dentro la foto. Cada foto vive en Drive (carpeta FOTO) y en el almacén de fotos del dispositivo, y se pide solo al verla. Es lo que libera la memoria del navegador. Se hace solo, poco a poco, y nunca con una foto que no esté ya en Drive o con fotos pendientes de subir.',
    'Al fusionar fichas (Gestor de datos y duplicados), la foto de la ficha que desaparece pasa a la que se queda aunque no esté cargada en el dispositivo.',
    'La Galería de Ilustres (index_linajes.html) también pide las fotos al almacén del dispositivo o a Drive al verlas.'
  ]},
  { version:'2026.12.11.4', fecha:'2026-12-11', cambios:[
    'Fotos bajo demanda, cuarto paso: desaparece el icono «Fotos» (Importar fotos) de Inicio y su aviso de «fotos nuevas». Ya no hace falta: cada foto se descarga de Drive al verla y se renueva sola si alguien la cambia.',
    'Herramientas → «Subir fotos desde una carpeta del ordenador» (antes «Importar fotos desde carpeta local», solo Archivero): ahora sube las fotos a Drive (carpeta FOTO) para que las vea toda la familia, guardando antes en FOTO-BORRADAS la que se sustituye. «Solo las que han cambiado» compara con la fecha de la foto en Drive. Sin conexión quedan como «pendientes de subir» y se suben solas.',
    'Herramientas → «Comprobar Tiene foto (TIENEFOTO) con Drive»: las marcas salen de la lista de la carpeta FOTO de Drive, no de las fotos cargadas en el dispositivo. Sigue sin quitar marcas y avisa de las fichas marcadas sin archivo en Drive.',
    'Se quitan «Guardar las fotos de este ordenador» (Herramientas → Fotos) y «Reducir fotos grandes» (Diagnóstico de memoria): con las fotos en Drive trabajaban con una copia parcial. Las guías del Cronista y del Guardián explican el nuevo funcionamiento de las fotos.'
  ]},
  { version:'2026.12.11.3', fecha:'2026-12-11', cambios:[
    'Fotos bajo demanda, tercer paso: el resto de pantallas con fotos también las piden solo cuando se van a ver: tarjetas de informes, selector de parentesco, Investigación, editor de la foto de la ficha, rompecabezas y juego de enlazar imágenes.',
    'Los pósters (árbol ascendente en sus tres modelos y póster de familia) cargan las fotos que necesitan antes de dibujarse, para que salgan siempre completos al imprimir o guardar en PDF.',
    '«Traer foto de otra ficha» lee la foto también cuando solo está en el almacén del dispositivo o en Drive.'
  ]},
  { version:'2026.12.11.2', fecha:'2026-12-11', cambios:[
    'Fotos bajo demanda, segundo paso: las pantallas principales (ficha, listas de resultados y selectores, árbol de familia de la ficha, tarjetas del abanico y carrusel de Inicio) ya piden cada foto solo cuando se va a ver, desde el almacén del dispositivo o desde Drive, en lugar de llevarlas todas incrustadas. A simple vista todo se ve igual.',
    'Al crear un PDF las fotos de las tarjetas se cargan antes de dibujar la página, y al imprimir se cargan todas las que hay en pantalla.'
  ]},
  { version:'2026.12.11.1', fecha:'2026-12-11', cambios:[
    'Fotos bajo demanda, primer paso (no cambia nada de lo que se ve): las fotos se empiezan a guardar también como archivos en un almacén propio de este dispositivo, aparte de las fichas, y la app lee la lista de la carpeta FOTO de Drive. Es la base para que, en los próximos pasos, cada foto se cargue solo cuando se va a ver y la app ocupe mucha menos memoria.',
    'Fotos pendientes de subir: si al poner una foto en una ficha no hay conexión con Google Drive o la subida falla, la foto queda guardada como «pendiente de subir» y se sube sola al conectar, al volver a la app o cada pocos minutos. Ya no hace falta usar «Guardar las fotos de este ordenador» para eso.',
    'Diagnóstico de memoria: nuevo apartado «Almacén de fotos» con cuántas fotos hay en el dispositivo, cuántas faltan por subir, la lista de Drive, el espacio usado y un botón para probar la foto de la persona activa.',
    'Limpiar caché borra también el almacén de fotos y avisa antes si quedan fotos sin subir a Drive.'
  ]},
  { version:'2026.12.10.3', fecha:'2026-12-10', cambios:[
    'Gestor de datos, selección múltiple de fusiones: en «Duplicados» (seguros, muy probables, posibles y de baja confianza), «Cónyuges con nombres parecidos» y «Ramas enteras duplicadas», cada caso lleva ahora opciones para marcar («Fusionar en A», «Fusionar en B», «No es duplicado» / «Son personas distintas», o «Fusionar la rama») y una barra fija con «Aplicar selección (N)». Se aplican todos los marcados de una vez, con una sola confirmación, un solo guardado y una sola recarga, en lotes de 150 casos. En duplicados hay además «Marcar esta página (ficha recomendada)», que marca la ficha que el programa conservaría en los casos sin incompatibilidades. Si dos casos marcados comparten una ficha, el segundo se omite y sigue en la lista. Los botones por caso de siempre se mantienen.'
  ]},
  { version:'2026.12.10.2', fecha:'2026-12-10', cambios:[
    'Fotos: poner, cambiar o quitar una foto ya no genera ningún registro en Gestión de cambios (ni pendiente ni en el historial), así que el Archivero no tiene que dar conformidad. La foto se sube a la carpeta FOTO de Drive al guardar y llega a los demás con «Importar fotos». Los cambios que mezclan foto y otros datos de la ficha solo registran los otros datos. Los registros de foto que ya estuvieran pendientes se siguen pudiendo resolver como siempre.'
  ]},
  { version:'2026.12.10.1', fecha:'2026-12-10', cambios:[
    'Gestión de cambios: «Conforme» a un «crear» ya no falla con «el ID ya está ocupado» cuando la ficha ya existe porque sus ediciones se aprobaron antes y el «crear» llevaba un apellido provisional (se reconoce la cadena de ediciones). Además, al aprobar todo, los «crear» se aplican siempre antes que las ediciones, y ya no se recrea en blanco una ficha cuyo «crear» sigue pendiente.'
  ]},
  { version:'2026.12.08.2', fecha:'2026-12-08', cambios:[
    'Gestión de cambios: «Conforme» ya no falla con «la persona ya no existe» cuando se perdió el registro «crear» de una ficha de un Cronista (se recrea la ficha en blanco y se aplican sus ediciones). Guardar el registro de cambios ahora se fusiona con lo que haya en Drive (con ETag), así que dos personas guardando a la vez ya no se pisan.'
  ]},
  { version:'2026.12.08.1', fecha:'2026-12-08', cambios:[
    'Guardar fotos mucho más rápido: guardar una ficha o su foto ya no vuelca a la memoria del navegador una copia completa del árbol con todas las fotos (era lo que tardaba tanto), y «Importar fotos desde carpeta local» guarda por bloques solo las fichas con foto nueva en lugar de reescribir todo el árbol al terminar. En «Guardar las fotos de este ordenador», el paso 2 sube 6 fotos a la vez en vez de 3.',
    'Inicio (solo Archivero): dos botones nuevos, «Subir a Drive» (publica el árbol oficial) y «Copia local» (guarda backup-arbol.json en tu carpeta). Siguen estando también en Herramientas.'
  ]},
  { version:'2026.12.07.2', fecha:'2026-12-07', cambios:[
    'Fotos y Drive: las fotos que se borran (de una ficha, al fusionar o eliminar duplicados, o desde «Eliminar fotos sin persona») ya no van a la papelera de Drive: el archivo original se mueve a la carpeta FOTO-BORRADAS con el nombre AAAA-MM-DD_ID.jpg. Si no se puede archivar, la foto no se borra y se avisa.',
    'Abeja guía: en Inicio la abeja «dice» la frase del día y, al tocarla, da un consejo; en la ficha aparece una línea con lo que se puede hacer (Cronología, Documentos, Familia). Es una tira dentro de la pantalla, nunca flotando; se oculta con la × o con el interruptor «Abeja guía» de Herramientas, y se aparta mientras se escribe. El Archivero y los Cronistas solo ven avisos útiles (p. ej. falta conectar Drive).',
    'Monarcas y Jefes: el subgrupo de la Península se llama ahora «Aragón–Cataluña» (antes «Cataluña–Aragón») en la propuesta de zonas. Si ya aplicaste la agrupación, renómbralo también en Herramientas → Gestor de etiquetas.'
  ]},
  { version:'2026.12.06.3', fecha:'2026-12-06', cambios:[
    'Fotos y Drive: al mover una foto, fusionar fichas o eliminar un duplicado, la foto antigua solo se manda a la papelera de Drive cuando la nueva ya está subida y verificada. Si no hay sesión de Drive, ahora se avisa en vez de dejar la foto solo en este ordenador sin decir nada.',
    'Fotos y Drive: la cola de borrados pendientes ya no borra la foto de una ficha que hoy tiene foto. «Eliminar fotos sin persona» pide una segunda confirmación (árbol actualizado).',
    'Herramientas → Fotos → «Guardar las fotos de este ordenador»: guarda en una carpeta o ZIP las fotos de la memoria de este ordenador y sube a Drive solo las que faltan, sin sustituir ninguna.'
  ]},
  { version:'2026.12.06.2', fecha:'2026-12-06', cambios:[
    'Monarcas y Jefes: los territorios se agrupan por zonas y, en la Península y Baleares, por subgrupos (Al-Ándalus, Asturias–León–Castilla, Navarra, Cataluña–Aragón, Baleares, Portugal, España). En Herramientas → Gestor de etiquetas, el botón «Aplicar agrupación por zonas y subgrupos» coloca los territorios (Archivero o Cronista); no cambia ninguna ficha.'
  ]},
  { version:'2026.12.06.1', fecha:'2026-12-06', cambios:[
    'Categorías de personajes: se acabaron los alias. Cada categoría es solo ella misma (Explorador ya no se esconde bajo Descubridor, ni Médico bajo Científico…). Al renombrar una categoría en el Gestor de etiquetas ya no se guarda el nombre antiguo como variante.'
  ]},
  { version:'2026.12.05.6', fecha:'2026-12-05', cambios:[
    'Gestor de datos, apellidos: nueva categoría «Padre + madre juntos en el primer apellido». Detecta personas nacidas desde 1800 (año real o calculado), con padre y madre enlazados y sin Segundo apellido, cuyo Primer apellido es justo el primer apellido del padre seguido del de la madre (los dos apellidos escritos juntos en el primero). Propone dejar el del padre en Primer apellido y el de la madre en Segundo apellido; «Fichas A | B» abre a la persona y a su padre, y se puede separar de 100 en 100. No avisa de personas portuguesas, brasileñas ni anglosajonas.'
  ]},
  { version:'2026.12.05.5', fecha:'2026-12-05', cambios:[
    'Gestor de datos (Archivero), «Posibles duplicados»: nueva categoría «Ramas enteras duplicadas». Agrupa las parejas de duplicados seguros, muy probables y posibles que están emparentadas entre sí (padres o cónyuges también duplicados) y muestra cada rama con su número de parejas, fichas con foto y fichas revisadas. «Fusionar la rama» las fusiona todas de una vez respetando foto y revisión: se conserva la ficha revisada y, si no, la que tiene foto; si las dos fichas de una pareja tienen foto, hay que elegir cuál se queda; la marca de revisada nunca se pierde. Las ramas con fichas ambiguas (en más de una pareja) no se fusionan de golpe. Se parte de las parejas seguras, muy probables y posibles (no las de baja confianza) y se añaden sus padres y cónyuges con el mismo nombre («parejas deducidas»), como hace «Arreglar», para que la rama no se rompa en los antepasados, que suelen tener menos pruebas.',
    'Pantalla de inicio: desaparece la banda clara que quedaba bajo la tarjeta crema. La tarjeta ahora llega hasta el final de la pantalla mientras no haya resultados de búsqueda debajo.',
    'Gestor de datos: corregida la presentación de las tarjetas de categoría. El título y la descripción se salían de la tarjeta y se montaban sobre la siguiente (la cabecera de cada tarjeta heredaba la altura fija de la barra superior). Ahora cada tarjeta crece lo que necesite su texto.'
  ]},
  { version:'2026.12.05.1', fecha:'2026-12-05', cambios:[
    'Territorios: ya se pueden llamar «Reino de…» (antes la app quitaba ese «Reino de» al escribirlo). Solo se sigue quitando un «Rey de» o «Reina de» del principio, para no repetir el título.',
    'Gestor de datos (Archivero), grupo «Borrado de fichas»: nueva categoría «Personas sin enlazar con el grupo principal». Lista a quienes no están unidos por parentesco (padre, madre, hijos, hermanos o cónyuge) con el grupo principal, primero las aisladas, con casillas y un botón para marcarlas para borrar. No borra nada: las deja en «Fichas marcadas para borrar».'
  ]},
  { version:'2026.12.03.2', fecha:'2026-12-03', cambios:[
    'Importar fotos desde Drive (Archivero y Cronista): en «Archivos sin persona coincidente» ahora se ve cada foto en miniatura (al pulsarla se amplía) y se pueden eliminar, una a una o las marcadas. Van a la papelera de Drive. No se deja eliminar la foto de una ficha nueva que figure en el registro de cambios.'
  ]},
  { version:'2026.12.03.1', fecha:'2026-12-03', cambios:[
    '«Dirigentes» pasa a llamarse «Monarcas y Jefes» en la ficha y en la Galería de linajes. Las etiquetas ya guardadas no cambian.'
  ]},
  { version:'2026.12.02.1', fecha:'2026-12-02', cambios:[
    'Gestor de etiquetas: el Cronista ya puede renombrar y fusionar reinos y categorías de personajes aunque estén en fichas (antes solo el Archivero). El cambio se aplica en todas esas fichas y queda pendiente de que el Archivero publique el árbol oficial.',
    'Lo que antes se llamaba «reino» pasa a llamarse «territorio» en la ficha y en el Gestor de etiquetas, y «Rey / Reina» pasa a ser «Dirigente» (un título neutro para reyes, condes, caciques…, sin depender del sexo de la ficha). Las fichas que ya tienen «Rey de Castilla (1217-1252)» o «Reina de…» se siguen leyendo igual y no hace falta tocarlas. En la galería de linajes, la pestaña «Reyes» pasa a «Dirigentes», con un icono neutro en lugar de la corona, y los contadores cuentan personas.'
  ]},
  { version:'2026.12.01.1', fecha:'2026-12-01', cambios:[
    'La Galería de Ilustres tiene ahora su propio botón en la portada («Ilustres», con la corona), junto a Herramientas. Ya no está dentro de Herramientas.',
    'Nuevo «Gestor de etiquetas» (Herramientas → Etiquetas, para Archivero y Cronista). Los reinos ya no son una lista fija: puedes crear grupos de reinos (por ejemplo «América prehispánica»), poner en ellos los reinos que quieras, moverlos de un grupo a otro, añadir reinos nuevos, ordenar los grupos y cambiar el nombre de grupos y reinos. Los reinos que están en fichas y no tienen grupo salen en «Sin grupo» para que los coloques.',
    'Gestor de etiquetas, personajes relevantes: las categorías se muestran siempre por orden alfabético (también al elegirlas en la ficha), y se pueden añadir, renombrar y borrar. Si renombras o fusionas un reino o una categoría que ya está en fichas, se cambia en todas ellas (Archivero y Cronista; el Cronista también puede renombrar y fusionar lo que ya usan las fichas). Lo que ninguna ficha usa se puede borrar.',
    'El catálogo se guarda en Datos/etiquetas-config.json de Drive, igual para todos los perfiles; cada cambio vuelve a leer el archivo antes de escribir, para que Archivero y Cronista no se pisen. Mientras ese archivo no exista, siguen valiendo las listas de siempre.'
  ]},
  { version:'2026.11.29.1', fecha:'2026-11-29', cambios:[
    'Chapa de Guardián de los Ancestros: se retira por completo. Desaparece el aviso de la portada y la ventana de reserva, y en Herramientas ya no está «Peticiones de chapas» del Archivero. El hueco vuelve a ser para la frase de la portada.',
    'Herramientas: «Linajes y personajes» pasa a llamarse «Galería de Ilustres». En la galería, el Cronista puede pegar o elegir la foto de un personaje y guardarla ahí mismo, sin pasar por la ficha del árbol; el aviso de Drive es ahora una barra clara con botón «Conectar con Drive» (antes era una abeja gris).'
  ]},
  { version:'2026.11.28.2', fecha:'2026-11-28', cambios:[
    'Etiquetas de la ficha: «Personaje relevante» ahora lleva categoría (Santo, Escritor, Militar…). Se elige en una lista antes de marcarlo; Archivero y Cronista pueden crear categorías nuevas. Una persona puede tener varias.',
    'Importar archivo de cambios y «Conformidad a todos» mucho más rápidos: los índices del árbol se reconstruyen una sola vez al final y no una por cada cambio (10.000 cambios pasan de horas a segundos o pocos minutos). Además, las tareas largas ya no necesitan tener la ventana a la vista: se puede minimizar o cambiar de pestaña mientras trabajan.',
    'Linajes: biografía breve de cada rey y personaje, guardada aparte del árbol (Datos/biografias.json). Archivero y Cronista pueden escribirla o buscarla en Wikipedia desde la página de linajes.'
  ]},
  { version:'2026.11.28.1', fecha:'2026-11-28', cambios:[
    'Etiquetas de la ficha: ya no son texto libre. Ahora son categorías cerradas que se eligen en la ficha: «Rey de…» / «Reina de…» con el reino y el reinado (desde año – hasta año) y «Personaje relevante». El tratamiento Rey o Reina se pone solo según el sexo de la ficha.',
    'La lista de reinos es abierta: trae los principales de la península y de Europa y se amplía sobre la marcha. Archivero y Cronista pueden añadir un reino nuevo desde la propia ficha; en cuanto se guarda, queda disponible para todos. Las etiquetas antiguas de texto libre que aún queden en una ficha se pueden quitar, pero ya no se pueden añadir.',
    'Pulsar una etiqueta de reinado busca a todos los reyes de ese reino, sea cual sea su reinado.'
  ]},
  { version:'2026.11.23.3', fecha:'2026-11-23', cambios:[
    'Gestor de datos, nueva categoría «Fusiones en falso», dividida en dos apartados según el nacimiento de la persona: antes de 1800 y de 1800 en adelante (se usa el año real; si falta, el que encajan sus familiares; si falta, el estimado; sin ningún año, va con las de 1800 en adelante) (solo Archivero; los Cronistas la ven en solo lectura si se les da el visado). Detecta fichas que parecen dos personas fundidas en una al unir árboles: cónyuges múltiples (3 o más), edades incoherentes entre padres, hijos y cónyuges (usa solo años reales, nunca estimados), hijos de la misma madre con menos de 9 meses de diferencia, bodas anteriores a los 12 años o posteriores a la muerte, cónyuge que es a la vez padre, hijo o hermano, vidas de más de 100 años y fichas marcadas como «contaminadas» por el motor de años. Cada caso se gradúa como SEGURO, ALTA o POSIBLE, y se puede filtrar por grado, ocultar las ya revisadas y ver solo las que tienen foto (cada tarjeta indica si la ficha está revisada o tiene foto).',
    'Fusiones en falso, solución: «Separar en dos fichas» crea una ficha nueva con el mismo nombre y le pasa los familiares marcados (los padres, o cada cónyuge con sus hijos). La app propone el reparto que deja a cada lado con edades coherentes; puedes cambiar las casillas, e incluso pasar también los datos propios (nacimiento, defunción, lugares) a la ficha nueva. La foto se queda en la ficha original, la marca de revisada se quita de las dos y ambas anotan el origen en Observaciones. «No es una fusión en falso» descarta el aviso.'
  ]},
  { version:'2026.11.23.2', fecha:'2026-11-23', cambios:[
    'Fotos: al traer la foto de otra ficha ahora SIEMPRE se mueve (se quita de la ficha de origen y su archivo de Drive va a la papelera); ya no hay opción de copiar. Si en ese momento no hay sesión de Drive, el borrado queda apuntado y se reintenta al conectar, y la importación desde Drive ignora esa foto mientras tanto. Al eliminar una ficha también se borra su foto de Drive, para que no reaparezca en otra ficha que reutilice el ID.',
    'Carga de fotos: el perfil Guardián ya no ve el informe detallado de la importación; solo ve cuántas fotos se han cargado.',
    'Nuevo campo «TIENEFOTO» (Sí / vacío) que recuerda si una persona tiene foto aunque la imagen no esté cargada. Se rellena solo al guardar cualquier ficha con foto y se vacía solo al quitarle la foto a propósito. Viaja en backup-arbol.json y demás descargas de datos. Nueva herramienta (solo Archivero, Herramientas → Datos → «Rellenar Tiene foto») para marcarlo de golpe en todas las fichas, opcionalmente revisando también la carpeta FOTO de Drive.'
  ]},
  { version:'2026.11.23.1', fecha:'2026-11-23', cambios:[
    'Años estimados (ANOCALC) v2.8: el motor depura por sí mismo a las personas «contaminadas» (aquellas cuyos familiares directos tienen años reales que se contradicen entre sí). Antes se les guardaba un año forzado hasta el límite más cercano —a veces con siglos de diferencia— y además se propagaba a sus hijos, hermanos y cónyuges. Ahora, en cada recálculo, esas personas se sacan del cálculo, se vacía su año estimado (quedan marcadas y con el motivo explicado) y se recalcula todo sin ellas, repitiendo hasta que no aparezcan nuevas. Los años de nacimiento reales no se tocan.'
  ]},
  { version:'2026.11.22.1', fecha:'2026-11-22', cambios:[
    'Herramientas (solo Archivero) → «Importar archivo de cambios»: aplica tu cambios-arbol.json directamente a tu árbol (en orden crear, editar, eliminar), sin escribir nada en el registro de cambios de Drive, así que los pendientes de los Cronistas no se tocan. Las fichas nuevas conservan exactamente el ID que trae el archivo (la IA los toma de huecos libres a partir de 30.000); la app nunca los cambia. Antes de aplicar nada comprueba que ninguno exista ya en el árbol, esté reservado en Drive o aparezca repetido: si alguno falla, no se importa nada y se avisa (así no se duplican personas si se importa dos veces el mismo archivo). Al aplicar, esos IDs se reservan en Drive para que ningún Cronista los use. Después se ofrece publicar el árbol oficial.'
  ]},
  { version:'2026.11.21.4', fecha:'2026-11-21', cambios:[
    'Perfiles: al conectar con Google la app vuelve a leer siempre la lista de usuarios de Drive. Antes, un dispositivo que ya tenía recordado el perfil anterior (por ejemplo Guardián) seguía con él aunque el Archivero lo hubiera cambiado a Cronista, y no mostraba los botones de editar. Ahora el cambio de perfil se aplica en cuanto la persona conecta.',
    'Buscar: la galleta «Rompecabezas» pasa a llamarse «Juegos» (dentro están el Rompecabezas y Enlazar).',
    'Juego «Enlazar» rehecho al estilo de las Parejas: cartas mezcladas con el nombre a la vista, dos por turno, y las parejas encontradas se quedan a la vista con marco de color. Ya no hay que elegir cartas: la app arma sola grupos de 4×4 (8 personajes con sus 8 personas base), dando prioridad a los personajes cuya persona base es más cercana en la familia a quien juega. «Otro grupo» trae cartas que aún no han salido (sin repetir hasta haberlas visto todas) y el avance se guarda en el dispositivo para seguir en la siguiente sesión.'
  ]},
  { version:'2026.11.21.3', fecha:'2026-11-21', cambios:[
    'Fotos reconstruidas: nuevo campo opcional «Foto basada en…» (solo el Cronista y el Archivero pueden enlazarlo). En Editar foto, al marcar «Imagen reconstruida» aparece un buscador para elegir la persona (familiar, amigo o conocido) en la que se basó la imagen, con un botón para quitarla. En la ficha se lee «Basada en Nombre Apellido» con enlace a su ficha (o «Persona no visible» si tu perfil no puede ver a esa persona). Una misma persona puede ser la base de varios personajes. El dato se guarda con la ficha en Drive y en las copias, y queda en el registro de cambios; si la persona base se elimina o se fusiona, el vínculo se limpia o se reasigna solo.',
    'Buscar → Rompecabezas: el juego de las Parejas se sustituye por «Enlazar». Se eligen personajes (con páginas de cartas, «Jugar con todas» y «Al azar») y hay que enlazar cada uno con la persona en la que está basada su imagen. Funciona como las Parejas: las cartas salen mezcladas con el nombre a la vista; se da la vuelta a dos cada vez para ver sus imágenes y, si son un personaje y la persona en la que está basado, se quedan a la vista con un marco de color hasta el final. Se puede pasar a otra página de cartas sin terminar la partida. El Rompecabezas se mantiene igual.'
  ]},
  { version:'2026.11.21.2', fecha:'2026-11-21', cambios:[
    'Eventos familiares: ahora cada persona ve también su propio santo y su propio cumpleaños (antes la ficha vinculada a tu cuenta quedaba fuera de su propia lista, por eso no salía el santo de San Francisco Javier el 3 de diciembre).',
    'Santoral: nueva tabla de excepciones por persona (SANTORAL_PERSONAS). Isabel Valpuesta Romero celebra su santo el 5 de noviembre (Santa Isabel, prima de la Virgen); el resto de las Isabel conservan la fecha de siempre.'
  ]},
  { version:'2026.11.21.1', fecha:'2026-11-21', cambios:[
    'Nueva «Guía especial del Cronista» (Herramientas → Ayuda, solo Cronista y Archivero), con el mismo estilo que las demás guías. Complementa la Guía de uso: explica cómo marcar una ficha como revisada, comparar fichas con «Fichas A | B», unir duplicados, trabajar en el Gestor de datos según el visado, revisar aportaciones, añadir o retocar la firma de una persona fallecida, y cuándo avisar al Archivero.'
  ]},
  { version:'2026.11.20.2', fecha:'2026-11-20', cambios:[
    'Ficha → Quitar cónyuge: ahora también se borran la fecha y el lugar de matrimonio de ese hueco en las dos personas, para que no queden datos sueltos que reaparezcan al vincular a otro cónyuge en la misma posición (igual que ya hacían la fusión de fichas y la unión de duplicados). Si la ficha estaba abierta en edición, el formulario también se vacía, para que esos datos no se vuelvan a guardar al pulsar Guardar.',
    'Usuarios: el selector «Elegir ficha» tiene ahora un botón × para cancelar sin cerrar todo el panel, y al vincular una ficha a un usuario se retira el vínculo a cualquier otro usuario que la tuviera (antes solo al primero que se encontraba).'
  ]},
  { version:'2026.11.20.1', fecha:'2026-11-20', cambios:[
    'Informes → Cuadro de familia (A3 vertical): ahora admite personas con varios cónyuges (por ejemplo, Enrique VIII). Con dos o más cónyuges la cabecera muestra solo a la persona y debajo aparece un bloque por matrimonio, en orden y con su año y lugar de boda, con los hijos de cada uno; los matrimonios sin hijos se agrupan en una sola fila y los hijos sin cónyuge registrado van al bloque «Otros hijos». También los hijos pueden tener varios cónyuges: cada unión se dibuja en su propia línea con sus hijos. Con un solo cónyuge el cuadro se ve igual que antes. En el diálogo se eligen con casillas los cónyuges que se quieren mostrar.'
  ]},
  { version:'2026.11.19.1', fecha:'2026-11-19', cambios:[
    'Chapa de Guardián de los Ancestros: en el hueco de la frase de la portada, los Guardianes ven un aviso para reservar su chapa (una o dos). Al reservar, el aviso desaparece. El Archivero ve las reservas en Herramientas → Peticiones de chapas, las marca como entregadas y puede descargarlas en JSON o CSV.'
  ]},
  { version:'2026.11.16.1', fecha:'2026-11-16', cambios:[
    'Buscar: nueva galleta «Láminas». Carrusel vertical de láminas A4 de árboles genealógicos guardadas en Drive (carpeta LAMINAS). Se pueden añadir JPG, PNG o PDF (cada página de un PDF pasa a ser una lámina y el PDF original se guarda aparte para descargarlo). El recorrido baja despacio de arriba abajo; un toque lo para y permite ampliar y mover la lámina; deslizar a los lados cambia de lámina.'
  ]},
  { version:'2026.11.14.2', fecha:'2026-11-14', cambios:[
    'Inicio con aire de libro antiguo: la portada luce un fondo de pergamino suave con un adorno bajo el título, los contadores (Personas, Vivos, Fallecidos) y el aviso de Google Drive se leen más grandes y oscuros, el menú de arriba crece un punto y los botones redondos de la portada llevan ahora una palabra debajo (Restaurar, Fotos, Herramientas, Color, Versión, Música) para saber qué hace cada uno.'
  ]},
  { version:'2026.11.14.1', fecha:'2026-11-14', cambios:[
    'Buscar → Rompecabezas: el fondo de la foto pasa a ser un pergamino antiguo (papel envejecido con vetas, manchas de humedad, bordes tostados y renglones de caligrafía de un viejo libro parroquial a tinta sepia), con tonos más oscuros cuanto más antigua es la persona. Sustituye al cielo con nubes y sigue haciendo que cada pieza se distinga de las demás.'
  ]},
  { version:'2026.11.12.1', fecha:'2026-11-12', cambios:[
    'Frases en la portada: el subtítulo «Tu árbol genealógico familiar» pasa a mostrar frases (con autor opcional) que rotan solas cada 10 minutos, iguales para toda la familia, y al tocarlas sale la siguiente. Si no hay frases activas se sigue viendo el subtítulo de siempre. El Archivero las gestiona en Herramientas → «Frases de la portada»: añadir una o varias de golpe, marcar o desmarcar cada una para que salga o no, editarlas, borrarlas y cambiar los minutos. Todo se guarda solo en Datos/frases.json de Drive, sin preguntar; el resto de perfiles solo las ven. La app guarda una copia en el dispositivo para que la frase aparezca al instante, incluso sin conexión.'
  ]},
  { version:'2026.11.11.3', fecha:'2026-11-11', cambios:[
    'Gestor de datos, apellidos: nueva categoría «Primer apellido compuesto, sin segundo y padre sin compuesto». Reúne a las personas cuyo Primer apellido es compuesto («García López»), no tienen Segundo apellido y cuyo padre no tiene ese compuesto: puede faltar el segundo apellido o estar los dos juntos en el primero. En cada caso, «Fichas A | B» abre las dos fichas a la vez (A = la persona, B = su padre), con «Ver A» y «Ver B» en pestañas nuevas, y se ofrece «Separar» o «No es un error».',
    'Gestor de datos, otros idiomas: nueva categoría «Nombre o apellido en otro alfabeto (árabe, etc.)». Detecta nombres y apellidos en árabe, hebreo, cirílico, griego o asiático y propone la transcripción al alfabeto latino cuando es segura (nombres árabes habituales, cirílico y griego), guardando el original en Observaciones. Esas personas ya no generan avisos de «apellido distinto al del padre». Los apellidos árabes en letras latinas (Ben Ali, El Fassi, Al-Idrissi) dejan de marcarse como guion sobrante o apellido mal partido.',
  ]},
  { version:'2026.11.11.2', fecha:'2026-11-11', cambios:[
    'Los cuatro perfiles tienen ahora nombre propio: «Archivero mayor de los ancestros» (antes Administrador; en pantalla, «Archivero»), «Cronista de los ancestros» (antes Colaborador; «Cronista»), «Allegado de los ancestros» (antes Amigo; «Allegado») y «Guardián de los ancestros» (antes Lector; «Guardián»). El cambio está en la lista de usuarios, en las guías y en los avisos. Lo que puede hacer cada perfil no cambia, ni hay que tocar a ningún usuario. La función «Amigos» de las fichas (vincular una rama de amigos) conserva su nombre.'
  ]},
  { version:'2026.11.11.1', fecha:'2026-11-11', cambios:[
    'El perfil que se llamaba «Lector» pasa a llamarse «Guardián de los ancestros» (en pantalla, «Guardián»). El cambio está en la lista de usuarios, en las guías y en los avisos. No cambia lo que puede hacer ese perfil: las cuentas que ya lo tenían siguen igual, sin tocar nada. La guía pasa a llamarse «Guía del Guardián».'
  ]},
  { version:'2026.11.09.1', fecha:'2026-11-09', cambios:[
    'Gestor de datos → Posibles duplicados (y cónyuges con nombres parecidos): nuevo botón «Fichas A | B» en cada pareja. También, en cualquier ficha (solo Archivero y Cronista), el botón «Abrir otra ficha» pide elegir a otra persona y abre las dos fichas A | B. En el Registro de cambios, los cambios que afectan a dos personas (fusiones, uniones de duplicados, vínculos familiares) llevan el mismo botón «Fichas A | B» y se abre con las personas en liza. Abre las dos fichas completas una al lado de la otra, con A y B en la cabecera. Cada una funciona como una ficha normal: se puede editar, usar «Unir con un duplicado» y moverse por padres, cónyuges e hijos (con su botón Atrás). Además, «Unir B en A» y «Unir A en B» fusionan directamente desde esta pantalla, y «Intercambiar» cambia el orden. En pantallas estrechas se muestra una ficha cada vez con las pestañas A y B. Los botones que cambian de pantalla (Documentos, Cronología, Parentesco, Revisar en el Gestor) preguntan antes de cerrar las fichas A | B.'
  ] },
  { version:'2026.11.08.3', fecha:'2026-11-08', cambios:[
    'Ficha, pestaña Datos: nuevo visto «Ficha revisada» al final de Datos personales. El Archivero y el Cronista lo marcan o lo quitan con un clic (queda guardado y registrado como cualquier otro cambio); el resto de perfiles solo ven la marca cuando la ficha está revisada.'
  ]},
  { version:'2026.11.08.2', fecha:'2026-11-08', cambios:[
    'Gestor de datos, apellidos: dos categorías nuevas para apellidos mal partidos entre Primer y Segundo apellido. «Primer apellido acaba en «de», «de la»…» detecta partículas sueltas al final del primer apellido (Pérez de / Torre) y propone pasarlas al segundo (Pérez / de la Torre). «Dos apellidos juntos en el primero» detecta primeros apellidos con dos apellidos seguidos (García López) cuando no son un compuesto real: no hay segundo apellido y el del padre no es compuesto, o el padre o la madre tienen justo una de las dos partes; no avisa si el padre tiene el mismo compuesto ni si otras fichas lo usan igual. En cada caso se marca una opción (separar, completar con el apellido de la madre, «Otra forma» o «No es un error») y se aplican todas de una vez. Para dar acceso a Cronistas hay que activar su visado.'
  ]},
  { version:'2026.11.08.1', fecha:'2026-11-08', cambios:[
    'Buscar → Rompecabezas: el fondo de la foto ahora es un cielo amarillento con nubes bien definidas (más fácil distinguir las piezas) y el contorno de la persona se difumina con el cielo, sin la línea blanca del recorte.'
  ]},
  { version:'2026.11.06.1', fecha:'2026-11-06', cambios:[
    'Ficha → Editar → Familia: nuevo botón «Unir con un duplicado» (Archivero y Cronista). Desde la ficha receptora buscas la donante (se proponen los posibles duplicados y también se busca por nombre o ID) y pulsas «Unir»: sus hijos y cónyuges pasan a la receptora, se copian los datos que a esta le falten y la donante queda marcada para borrar (no se borra hasta el borrado masivo del Gestor de datos). Se impide si crearía un ciclo o la receptora no tiene huecos de cónyuge.',
    'Fusionar fichas: además de hijos y cónyuges, a la receptora se le copian los datos que no tenga (fechas, lugares, padres, foto, observaciones, etiquetas) sin sobrescribir los suyos; un cónyuge que ya era de la receptora no se duplica.',
    'Ficha: el ID aparece destacado junto al nombre y, al pulsarlo, se copia al portapapeles.',
    'Buscar → Rompecabezas: el fondo liso de la foto se sustituye por un cielo de nubes grises y tristes para distinguir mejor las piezas.'
  ]},
  { version:'2026.11.05.11', fecha:'2026-11-05', cambios:[
    'Firma de la persona fallecida: nuevo botón «Retocar» (Archivero y Cronista). Abre la firma ya guardada en el editor para pasarle la goma y quitar trazos sobrantes sin volver a subir la imagen original; al guardar sustituye la firma anterior.'
  ]},
  { version:'2026.11.05.10', fecha:'2026-11-05', cambios:[
    'Firma de la persona fallecida: al ampliarla ya no aparece el botón «Descargar PNG» (para ningún perfil), y se bloquea el menú de «Guardar imagen» y el arrastre sobre la firma.'
  ]},
  { version:'2026.11.05.9', fecha:'2026-11-05', cambios:[
    'Firma de la persona fallecida: nueva goma en el editor. Si la imagen trae trazos, letras o dibujos que no son de la firma, se pasa la goma por encima (con el dedo o el ratón) para borrarlos. Se puede ajustar el tamaño de la goma, deshacer el último borrado o restaurar todo. Funciona junto con Contraste y Limpiar fondo. Si hay que girar la imagen, conviene girarla antes de borrar.'
  ]},
  { version:'2026.11.05.8', fecha:'2026-11-05', cambios:[
    'Aportaciones recibidas: ahora también las puede revisar el perfil Cronista (ver, elegir persona, pasar a su carpeta o descartar). Aparece en Herramientas, en el grupo «Aportaciones». Crear la carpeta APORTACIONES y «Dar acceso a todos» siguen siendo solo del Archivero.'
  ]},
  { version:'2026.11.05.7', fecha:'2026-11-05', cambios:[
    'Relación entre dos personas: se muestran exactamente tantas pestañas como caminos se encuentran (una, dos, tres…), también cuando solo hay uno.'
  ]},
  { version:'2026.11.05.6', fecha:'2026-11-05', cambios:[
    'Relación entre dos personas: los caminos genealógicos se muestran ahora en pestañas como las del navegador y salen más caminos: además del más corto, los de sangre por cada antepasado común y el de matrimonio, aparecen hasta 3 «Otro camino» distintos (que no pasan por las mismas personas que los anteriores).'
  ]},
  { version:'2026.11.05.5', fecha:'2026-11-05', cambios:[
    'Compartir fotos y documentos (todos los perfiles, también el Guardián): Herramientas → «Compartir fotos o documentos» abre una ventana para elegir archivos (o hacer una foto) y escribir un comentario. Se guardan en una carpeta nueva de Drive, APORTACIONES, con su ficha de metadatos; DOCUMENTOS sigue siendo de solo lectura para el Guardián. El Archivero o un Cronista los revisa en Herramientas → «Aportaciones recibidas», elige la persona y pulsa «Pasar a su carpeta» para copiarlos a DOCUMENTOS con sus metadatos, o los descarta. Para que quienes ya estaban en la lista puedan enviar, el Archivero pulsa una vez «Dar acceso a todos».'
  ]},
  { version:'2026.11.05.4', fecha:'2026-11-05', cambios:[
    'Relación entre dos personas: el camino genealógico ya no es uno solo. Además del más corto (el de siempre), ahora aparecen en pestañas los caminos de sangre por cada antepasado común más cercano (hasta 6) y el más corto que pasa por un matrimonio. Cada pestaña lleva su propio mensaje: «Parentesco de sangre» con su parentesco y el antepasado común, o «Por matrimonio (no es de sangre)».'
  ]},
  { version:'2026.11.05.3', fecha:'2026-11-05', cambios:[
    'Documentos: la firma de la persona fallecida aparece arriba del panel (carpeta FIRMAS de Drive, un PNG por persona). Cronistas y Archiveros pueden añadirla o reemplazarla pegando una imagen, eligiendo un archivo o haciendo una foto; la app quita el fondo y refuerza el trazo con vista previa en los dos temas. En el tema oscuro se pinta en blanco. Solo el Archivero puede quitarla.'
  ]},
  { version:'2026.11.05.2', fecha:'2026-11-05', cambios:[
    'Pantalla principal: aviso visible cuando hay una versión nueva del árbol oficial o fotos nuevas en Drive. El icono del arbolito (o el de las fotos) late con un aro de color, aparece una flecha con la etiqueta «¡Nuevo!» debajo y una frase explica qué pulsar. El aviso se apaga solo al descargar el árbol o importar las fotos en ese dispositivo.'
  ]},
  { version:'2026.11.05.1', fecha:'2026-11-05', cambios:[
    'Gestor de datos con la ficha abierta a la derecha (pantalla ancha): ahora son dos paneles independientes. La página ya no se desplaza; la lista de la izquierda tiene su propia barra (en el centro) y la ficha de la derecha la suya. Arriba a la izquierda queda fija una cabecera compacta (título, recuentos y «Recargar de Drive») y la cabecera del apartado que estás tratando se queda pegada mientras recorres sus casos, de modo que puedes cerrarlo sin subir. Al abrir o cerrar la ficha la lista se queda en el mismo sitio.'
  ]},
  { version:'2026.11.04.1', fecha:'2026-11-04', cambios:[
    'Fotos: nuevo botón «Traer foto de otra ficha» dentro de Editar foto. Eliges una ficha que tenga foto, se previsualiza en esta ficha y se guarda al pulsar Guardar, con la casilla de quitarla de la otra ficha para moverla en vez de copiarla. Sirve para quedarse con la foto de una persona duplicada. Al fusionar dos fichas, la foto de la eliminada pasa ahora a la conservada también en Drive (carpeta FOTO, con el ID de la conservada).',
    'Registro de conexiones: ahora muestra el nombre y apellidos de la ficha vinculada a cada usuario (si no tiene ficha vinculada, sigue mostrando el nombre de su cuenta de Google o el correo).',
    'Guía del Guardián renovada (Herramientas → Ayuda): ahora lleva capturas de pantalla e integra en la primera sección la instalación en el móvil (iPhone con Safari y desde la propia app). Explica los estados de la abeja y el contador de sesión, las dos pantallas de permisos de Google, los filtros avanzados, el Rompecabezas, el zoom y las generaciones del árbol, la leyenda de la Cronología, el uso del Parentesco, los archivos «Sin ficha» y el visor de Google, y los dos avisos de las fotos reconstruidas.'
  ]},
  { version:'2026.11.02.1', fecha:'2026-11-02', cambios:[
    'Gestor de datos: cada apartado tiene ahora una casilla de «Visado» (solo la ve el Archivero). Los Cronistas acceden únicamente a los apartados con el visado activo; el cambio se aplica la próxima vez que abran el Gestor, y si se quita el visado dejan de verlo. Por defecto se mantienen los tres que ya tenían (lugares, apellidos y cónyuges con nombres parecidos). Los apartados que implican fusionar, borrar o recalcular se muestran a los Cronistas en solo lectura. El listado se guarda en el archivo gestor-permisos.json de la carpeta del árbol oficial.',
    'Usuario conectado: en la cabecera, a la derecha de la abeja, se muestra su foto y su nombre y apellidos con un marco discreto (si su cuenta está vinculada a una ficha usa la de la ficha; si no, la de Google). En pantallas estrechas queda solo la foto.'
  ]},
  { version:'2026.11.01.1', fecha:'2026-11-01', cambios:[
    'Registro de conexiones rediseñado (solo Archivero, Herramientas → Acceso): ahora es una tabla con una fila por persona —usuario, última conexión y número de veces que se ha conectado—, ordenable pulsando cada título de columna, y muestra también a quien aún no se ha conectado nunca.',
    'El perfil Guardián también queda anotado en el registro. Para ello se guarda ahora en una carpeta nueva de Drive llamada CONEXIONES (un archivo pequeño por persona), donde el Guardián tiene permiso de editor solo para anotar su propia conexión; en DATOS, FOTO y DOCUMENTOS sigue siendo solo lector. Las anotaciones del antiguo conexiones.json se suman a la tabla. Después de actualizar, el Archivero debe pulsar una vez «Reforzar accesos de Drive de todos» (Herramientas → Usuarios) para crear y compartir CONEXIONES.'
  ]},
  { version:'2026.10.31.6', fecha:'2026-10-31', cambios:[
    'Instalar aplicación: en iPhone, iPad y otros navegadores que no ofrecen instalación automática, el botón abre ahora una ventana con los pasos exactos para tu dispositivo (antes abría la guía del Cronista, que el perfil de Guardián no puede ver, y daba un error). La Guía del Guardián incluye también la sección de instalación.'
  ]},
  { version:'2026.10.31.5', fecha:'2026-10-31', cambios:[
    'Informes: el logo familiar (la abeja de las guías) aparece ahora de forma discreta en todos los informes: pequeño, en la esquina superior derecha de los informes de texto (ficha, ascendientes, descendientes, rama, cronología, apellido y árbol descendente) y junto al pie de todos los pósters (cuadro de familia, olivo, cuadro vertical y horizontales).'
  ]},
  { version:'2026.10.31.4', fecha:'2026-10-31', cambios:[
    'Pantalla en reposo: si pasa un minuto sin mover el cursor, tocar la pantalla ni pulsar teclas, aparecen telarañas en dos esquinas y una araña que sube y baja colgada de su hilo. Al volver a mover el cursor o tocar la pantalla, desaparece con un fundido. No bloquea ningún botón y no se imprime.'
  ]},
  { version:'2026.10.31.3', fecha:'2026-10-31', cambios:[
    'Informes: nuevo poster «Cuadro de familia» (A3 vertical). Muestra en la cabecera a la persona elegida con su pareja, debajo a cada hijo o hija con su pareja y, a su derecha, a sus hijos. Se adapta a hijos sin pareja, hijos sin hijos y a un número distinto de nietos en cada fila; título editable, años opcionales, fondo a elegir y fotos tal cual. Respeta el perfil: las personas fuera de tu alcance aparecen como «Persona no visible».'
  ]},
  { version:'2026.10.31.2', fecha:'2026-10-31', cambios:[
    'Nueva «Guía del Guardián» (Herramientas → Ayuda), con el mismo estilo que las demás guías: cómo conectar, buscar, recorrer fichas y árbol, consultar fotos y documentos, privacidad de las personas vivas y qué hacer si se ve algo que corregir. Solo la ven el Guardián y el Archivero.',
    'El Guardián ya no ve en Ayuda la guía del Cronista ni la de primer acceso, y tampoco puede abrirlas. La guía de primer acceso describe ahora los cuatro perfiles, incluido el de Guardián.'
  ]},
  { version:'2026.10.31.1', fecha:'2026-10-31', cambios:[
    'Nuevo perfil «Guardián» (solo lectura). Ve todo el árbol, también a las personas vivas, y puede consultar fichas, árbol, cronología, parentesco y documentos, pero no puede cambiar nada: ni editar fichas, ni subir, descargar o borrar documentos, ni entrar en Informes, Registro de cambios, Gestor de datos o Investigación. El Archivero lo asigna en Herramientas → Usuarios; al hacerlo, la app deja a esa cuenta solo como lector en la carpeta de Drive (la protección real). Las peticiones de escritura a Drive se bloquean además dentro de la app.',
    'Se desactiva el modo de prueba que dejaba entrar a cualquier cuenta de Google: solo acceden las cuentas que constan en la lista de Usuarios.'
  ]},
  { version:'2026.10.25.3', fecha:'2026-10-25', cambios:[
    'Nueva «Guía de uso del Cronista», que sustituye al antiguo Manual de usuario, con el mismo estilo elegante que la Guía de primer acceso (portada crema con la abeja, índice y secciones con la abeja como icono). Explica cómo funciona el árbol oficial y por qué los cambios los aprueba el Archivero, cómo editar fichas, crear personas y vincular familia, subir fotos y traerlas con «Importar fotos», cómo añadir documentos, qué puede hacer el Cronista en el Gestor de datos y cómo seguir las propuestas en el registro de cambios. Incluye buenas prácticas, preguntas frecuentes y glosario. Las secciones exclusivas del Archivero salen de esta guía y se conservan como borrador para la futura guía del Archivero.',
    'Guía de primer acceso corregida: los cambios de un Cronista o un Allegado quedan pendientes de la conformidad del Archivero y solo entran en el árbol oficial cuando este lo publica (antes decía que se aplicaban al momento); la sección de copias de seguridad ahora explica el árbol oficial y deja claro que guardar una copia completa es solo del Archivero.',
    'La guía impresa usa márgenes de 12 mm y una única función compartida para construir ambas guías.'
  ]},
  { version:'2026.10.25.2', fecha:'2026-10-25', cambios:[
    'Buscar: la galleta «Rompecabezas» pasa a ser un rompecabezas de una fotografía de la familia. Se elige al azar a una persona con foto (solo las que tu perfil puede ver), se corta su foto en piezas mezcladas y hay que ordenarlas tocando dos piezas para intercambiarlas o arrastrando una sobre otra. Tres niveles: Fácil (3×3, con las piezas bien colocadas marcadas en verde), Normal (4×4) y Difícil (5×5). Incluye Pista, Ver modelo y Mostrar solución. El nombre de la persona se descubre al completarlo y enlaza con su ficha. Sustituye al antiguo rompecabezas de colocar nombres en el árbol.'
  ]},
  { version:'2026.10.25.1', fecha:'2026-10-25', cambios:[
    'Guía de primer acceso: nuevo diseño elegante. La portada es ahora una lámina color crema con marco dorado y un fondo muy suave de panal, la abeja es el emblema de la portada y el icono de todo el documento (viñetas, índice, secciones, avisos y cierre).',
    'Guía de primer acceso: contenido revisado y actualizado. La conexión con Drive se explica ahora con la abeja de la cabecera (roja, con aro naranja o verde; etiqueta «Desconectada» / «Conectada»), que es lo que ve el usuario, en lugar de la antigua «pastilla». Se corrigen las tildes, se unifica el trato de tú y se reescribe el aviso sobre los pósteres A3, que sonaba a nota interna.',
    'Relación entre dos personas: el camino genealógico ya no se interrumpe en árboles muy grandes. La búsqueda tenía un tope fijo de 60.000 personas y devolvía «sin camino» aunque existiera (con unas 105.000 personas no llegaba a conectar, por ejemplo, a Santa Teresa de Jesús con otras ramas). Ahora el tope se ajusta al tamaño del árbol y, si alguna vez se alcanza, el mensaje lo dice en lugar de afirmar que no hay camino. Si no hay antepasado común de sangre pero sí camino (por matrimonio), el apartado Parentesco lo indica.'
  ]},
  { version:'2026.10.22.1', fecha:'2026-10-22', cambios:[
    'Registro de cambios: se quita el bloque «Cónyuges con nombres parecidos». Ahora el Cronista lo consulta (solo lectura) en Gestor de datos → Posibles duplicados; el Archivero sigue pudiendo fusionarlos desde ahí.'
  ]},
  { version:'2026.10.19.1', fecha:'2026-10-19', cambios:[
    'Ficha: nuevo botón «Marcar para borrar» (y «Quitar marca de borrado») en la barra de la ficha, para Archivero y Cronista. Marcar no borra nada: la ficha muestra un aviso rojo hasta que se desmarque o se borre.',
    'Gestor de datos (Archivero): nueva categoría «Fichas marcadas para borrar», con una casilla por ficha (todas marcadas por defecto), aviso de hijos y cónyuges que quedarían desvinculados y botón «Borrar definitivamente las fichas seleccionadas», que las elimina todas de una vez con confirmación.',
    'Gestor de datos (Archivero): nueva categoría «Cónyuges con nombres parecidos» (dentro de Posibles duplicados). Detecta personas con dos o más cónyuges cuyos nombres y apellidos son iguales o casi iguales, muestra años, hijos en común y datos de boda de cada uno, y permite fusionarlos (los hijos pasan al conservado y la persona queda con un único cónyuge) o indicar que son personas distintas.'
  ]},
  { version:'2026.10.18.4', fecha:'2026-10-18', cambios:[
    'Informes: en el poster «Árbol ascendente con olivo» las fotos van en marcos perfectamente cuadrados, y entre el padre y la madre de cada pareja aparece un ornamento dorado sutil (filete fino con rombo central).'
  ]},
  { version:'2026.10.18.3', fecha:'2026-10-18', cambios:[
    'Informes: el poster «Árbol ascendente con olivo (A3 vertical)» pasa a cinco generaciones (hasta los tatarabuelos: tatarabuelos en la penúltima fila y tatarabuelas en la última), con marcos rectangulares dorados en lugar de óvalos y fotos sin ningún tratamiento (se quitan las opciones de sepia y recorte).',
    'Informes: se elimina el informe «Árbol ascendente (poster A3)».'
  ]},
  { version:'2026.10.18.2', fecha:'2026-10-18', cambios:[
    'Informes: nuevo poster «Árbol ascendente en óvalos con olivo (A3 vertical)». Cuatro generaciones con fotos en óvalo, años de nacimiento y defunción bajo cada nombre, ramas de olivo en los laterales y marco dorado. Opción de fotos en sepia (solo en el poster, sin modificar las fotos guardadas) y de recortar la foto para llenar el óvalo. Como el poster vertical anterior, respeta el límite de perfil: las personas fuera de tu alcance aparecen como «Persona no visible».'
  ]},
  { version:'2026.10.18.1', fecha:'2026-10-18', cambios:[
    'Informes: nuevo poster «Árbol ascendente vertical (cuadro familiar A3)». Cuatro generaciones (la persona, sus padres, abuelos y bisabuelos) con foto en todas las casillas, árbol de fondo y marco ornamental, en A3 vertical y con color de fondo a elegir. A diferencia de los dos posters horizontales, este sí respeta el límite de perfil: las personas fuera de tu alcance aparecen como «Persona no visible», sin foto ni ramas por encima.'
  ]},
  { version:'2026.10.15.3', fecha:'2026-10-15', cambios:[
    'Buscar: nueva galleta «Rompecabezas». Se muestra el árbol de una persona (padres y abuelos) con los huecos vacíos y hay que colocar los 6 nombres en su sitio (tocar el nombre y luego el hueco). Nivel Fácil con foto y años; nivel Difícil solo con nombres y 2 intrusos. Al acabar, cada nombre acertado enlaza con su ficha.'
  ]},
  { version:'2026.10.15.2', fecha:'2026-10-15', cambios:[
    'Buscar: eliminado el Juego (trivia familiar, puntos, racha y Concurso). Quedan las galletas Carrusel y Eventos.'
  ]},
  { version:'2026.10.15.1', fecha:'2026-10-15', cambios:[
    'Familias: al aceptar etiquetas (crear o ampliar una familia, etiquetar sugerencias o grupos, renombrar, fusionar, quitar, añadir faltantes) se guardan directamente en las fichas, sin generar cambios pendientes en el archivo de cambios. Se sigue descargando antes un archivo de reversión.'
  ]},
  { version:'2026.10.06.2', fecha:'2026-10-06', cambios:[
    'Ficha, «Editar foto» → «Reparar esta foto con Gemini»: nuevo selector «Imagen de partida». Con «Retrato histórico» el prompt convierte una pintura, miniatura, efigie, grabado o fotografía antigua en un retrato fotográfico realista de la misma persona (formato 1:1, mismo fondo de siempre, ropa e insignias de la referencia, encuadre algo más suelto), usando los datos de la ficha (nombre, años, linaje). Se puede elegir el tipo de referencia.',
    'Nueva casilla «Conservar el objeto que aparece en la imagen» (espada, libro, copa, cetro...), con campo opcional para indicar cuál; activa por defecto en modo histórico y disponible también para fotos normales.'
  ]},
  { version:'2026.10.06.1', fecha:'2026-10-06', cambios:[
    'Buscador rehecho: el cuadro de busqueda de Inicio y la lupa del cabecero buscan ahora solo por nombre y apellidos, con el mismo motor, y ordenan por relevancia en vez de alfabeticamente (antes "Isabel I de Castilla" quedaba en el puesto 258 y no se veia). Se ignoran palabras como «de» o «la», y los numerales romanos se tratan como palabra completa.',
    'Filtros de busqueda: nuevos filtros ID (exacto) y «Observaciones contienen» (con fragmento del texto); Lugar y Etiqueta ya no distinguen tildes; las etiquetas se separan tambien por «;». Boton «Ver mas» en las listas largas.',
    'La copia de seguridad ya no guarda campos internos de busqueda (pesaban cerca de una cuarta parte del archivo). Los apellidos se ordenan separados por espacio y los ordinales «º/ª» o los nombres en otros alfabetos ya no desaparecen al buscar.'
  ]},
  { version:'2026.10.05.4', fecha:'2026-10-05', cambios:[
    'Ficha, «Editar foto»: nuevo panel «Reparar esta foto con Gemini». Eliges qué corregir (ampliar encuadre hasta hombros y medio pecho, vestir de época, sombrero o tocado de época, fondo crema u otro, rasgos visibles, indicación libre) y la app te da el prompt listo para Gemini (con sexo, época y lugar de la ficha) y un botón para abrir la foto en Drive. Después subes o pegas la imagen nueva y guardas como siempre.'
  ]},
  { version:'2026.10.05.3', fecha:'2026-10-05', cambios:[
    'Gestor de datos: «Ver ficha» / «Ver A» / «Ver B» abren la ficha en una segunda ventana que se REUTILIZA: la primera vez se abre la ventana, y las siguientes veces la ficha cambia al instante en esa misma ventana (sin abrir otra ni recargar la app). Si la ventana se cerró, se abre de nuevo. Si tenías algo sin guardar en esa ventana, pregunta antes de cambiar de ficha.'
  ]},
  { version:'2026.10.05.2', fecha:'2026-10-05', cambios:[
    'Gestor de datos: los botones «Ver ficha» (y «Ver A» / «Ver B») abren ahora la ficha en una pestaña nueva del navegador, para no perder el sitio donde estabas en el Gestor; se vuelve cerrando esa pestaña.',
    'Gestor de datos, apellidos: títulos más cortos para que se vean bien en el móvil: «Apellido 1 ≠ padre» y «Apellido 2 ≠ madre» (la explicación completa sigue en la descripción de cada categoría).'
  ]},
  { version:'2026.10.05.1', fecha:'2026-10-05', cambios:[
    'Documentos (Explorador): nuevo botón «Pegar del portapapeles» (también Ctrl+V en esa pantalla) para crear un documento nuevo a partir de texto (.txt/.md) o de una imagen copiada (.png/.jpg). Se elige el nombre antes de guardar, se guarda en la carpeta de Drive de la persona (se crea si no existe), los nombres repetidos reciben (2), (3)... y se puede crear la ficha básica.'
  ]},
  { version:'2026.10.04.4', fecha:'2026-10-04', cambios:[
    'Gestor de datos, apellidos: «Primer apellido muy distinto al del padre» y «Segundo apellido muy distinto al primer apellido de la madre» ya no avisan de personas portuguesas o brasileñas (sus apellidos se forman al revés: primero el de la madre y al final el del padre) ni, en el caso de la madre, de personas de países anglosajones (Estados Unidos, Reino Unido, Irlanda, Canadá, Australia, Nueva Zelanda), que usan un solo apellido. Se considera de ese país a la persona cuyo lugar de nacimiento o defunción, o el lugar de nacimiento del progenitor comparado, esté en él.'
  ]},
  { version:'2026.10.04.3', fecha:'2026-10-04', cambios:[
    'Gestor de datos: ahora tambien lo puede abrir el perfil Cronista, desde Herramientas (bloque «Datos»). El Cronista solo ve las dos categorias de escritura no homogenea: «Apellidos con escritura no homogenea» y «Lugares con escritura no homogenea». El resto de categorias (integridad, inconsistencias, duplicados, completitud, anos estimados...) siguen siendo exclusivas del Archivero, y el perfil Allegado sigue sin acceso. Las correcciones del Cronista quedan registradas como cualquier otra edicion suya, pendientes de la conformidad del Archivero, y en los ejemplos de apellidos no se muestran los nombres de personas vivas fuera de su alcance.',
    'Manual de usuario y Guia de primer acceso actualizados para reflejar el acceso parcial del Cronista al Gestor de datos.'
  ]},
  { version:'2026.10.04.2', fecha:'2026-10-04', cambios:[
    'Gestor de datos: las listas largas se pueden recorrer por tramos. Se elige el tamano (100, 200, 300 o 500) y se salta directamente a cualquier tramo (por ejemplo 301–600) sin volver a pasar por los ya revisados. Las selecciones de lugares y apellidos se conservan al cambiar de tramo.',
    'Gestor de datos, apellidos: "Apellido distinto al del padre" y "...al primer apellido de la madre" pasan a llamarse "Primer apellido muy distinto al del padre" y "Segundo apellido muy distinto al primer apellido de la madre", y ahora solo muestran personas nacidas desde 1900 (siglos XX y XXI) con diferencias grandes (no tildes, mayusculas ni erratas pequenas, ni apellidos que uno contiene al otro). Cada caso tiene boton para abrir tambien la ficha del padre o la madre y avisa si los apellidos podrian estar en orden invertido.'
  ]},
  { version:'2026.10.04.1', fecha:'2026-10-04', cambios:[
    'Gestor de datos: nueva categoria "Apellidos con escritura no homogenea" (como la de lugares): agrupa las grafias de un mismo apellido en Primer y Segundo apellido (Fernandez / Fernández, Duran / Durán, FERNANDEZ...) y las posibles erratas de una letra (Nivel C). En cada grupo se marca la forma correcta (o se escribe otra) y se aplican todas de una vez con vista previa y confirmacion. La forma recomendada tiene en cuenta cuantas fichas la usan y cómo la escribe el padre o la madre de quien la tiene distinta.'
  ]},
  { version:'2026.10.01.2', fecha:'2026-10-01', cambios:[
    'Gestor de datos, duplicados: la puntuacion ahora detecta incompatibilidades (anos de nacimiento muy distintos, padres o conyuges distintos, fallecido antes de nacer la otra persona, distinto sexo, fichas sin nombre de pila) y las resta o descarta, para que hermanos con el mismo nombre ya no salgan como "muy probables". Los padres con el mismo nombre pero distinta ficha (padres tambien duplicados) cuentan como coincidencia. Un ano estimado (\u2248) puntua menos que uno real.',
    'Gestor de datos, duplicados: nueva categoria "Duplicados seguros" (sin ninguna incompatibilidad y con ano real igual o mismo ID de FamilySearch) con boton "Arreglar": fusiona la pareja y, en cadena, a los progenitores que tambien estan duplicados. Tambien hay un boton para arreglar de golpe todos los seguros (en lotes de 100). Siempre pide confirmacion mostrando que ficha se conserva y cual se elimina.',
    'Herramientas: "Copia local de backup-arbol.json" y "Cambiar carpeta de la copia local" pasan a estar justo debajo de "Subir copia a Drive".'
  ]},
  { version:'2026.10.01.1', fecha:'2026-10-01', cambios:[
    'Nuevo (solo Archivero, en Herramientas): "Copia local de backup-arbol.json" guarda en una carpeta del disco de este ordenador el archivo backup-arbol.json con TODOS los datos, sin pasar por Google Drive. La carpeta se recuerda para la proxima vez y se puede cambiar con "Cambiar carpeta".',
    'Gestor de datos, lugares con escritura no homogenea: en cada grupo hay ahora una opcion "Otra forma" donde puedes escribir tu propio lugar en vez de elegir una de las variantes detectadas; se aplica igual que las demas (con vista previa y confirmacion).'
  ]},
  { version:'2026.09.30.1', fecha:'2026-09-30', cambios:[
    'Pantalla Inicio: la barra de progreso mide ahora lo mismo que el titulo y la abeja ya no recorre todo el ancho de la pantalla, solo el de la barra.',
    'La abeja de las barras de progreso vuela de forma mas graciosa: va dibujando eses (sube y baja mientras avanza), se inclina siguiendo la curva y se da la vuelta al llegar al extremo.'
  ]},
  { version:'2026.09.28.1', fecha:'2026-09-28', cambios:[
    'Pantalla Cambios: al abrirla aparece de inmediato la barra de progreso con la abeja mientras se lee el registro desde Drive, y ya no se muestra el falso mensaje "No hay cambios pendientes" antes de que Drive conteste.',
    'Ficha: al pulsar Conectar (la abeja o el boton Conectar del aviso) los botones Editar y Documentos se activan solos en cuanto se completa la conexion, sin tener que salir de la ficha y volver a entrar. Si hay una seccion en edicion no se redibuja, para no perder lo escrito.',
    'Pantalla Inicio: antes de mostrarse el numero de personas, vivos y fallecidos aparece una barra de progreso con la abeja.',
    'Fichas nuevas: el sexo es ahora obligatorio. No se puede guardar una ficha recien creada sin elegir Hombre o Mujer; el campo se marca con un asterisco y se resalta si falta.'
  ]},
  { version:'2026.09.26.1', fecha:'2026-09-26', cambios:[
    'Pantalla Inicio: el numero de personas, vivos y fallecidos ahora se muestra con el separador de miles ("."), en vez de una cifra corrida.',
    'Relacion entre dos personas: la Persona A ya no se elige con un buscador propio, sino que es siempre la persona activa (la de la cabecera), para evitar el despiste habitual de tocar el buscador equivocado al querer fijarla. Se cambia con el nuevo boton "Cambiar persona activa" de esta pantalla, con la lupa del cabecero, o abriendo otra ficha. El unico buscador que queda en esta pantalla es el de la Persona B.',
    'Relacion entre dos personas: los resultados del buscador de la Persona B muestran ahora la fotografia de la persona cuando existe, en vez de solo su circulo de iniciales (igual que en el resto de buscadores de la app).'
  ]},
  { version:'2026.09.05.1', fecha:'2026-09-05', cambios:[
    'Gestion de cambios: corregido de raiz para que ya NO se guarde nada en la memoria del ordenador (IndexedDB). La unica fuente del registro de cambios es ahora el archivo cambios-arbol.json de Drive: cada vez que se abre la pantalla, se aprueba, se rechaza, se elimina un registro o se vacia el historial, la app lee ese archivo, aplica el cambio y lo vuelve a subir entero, sin fusionar con nada guardado antes en el dispositivo. Antes, la sincronizacion mezclaba (por id) lo que hubiera en Drive con restos que quedaban en la base de datos local del navegador, asi que podian verse cambios que ya no estaban en el archivo. Si el archivo no tiene cambios pendientes, la pantalla no muestra ninguno.'
  ]},
  { version:'2026.09.04.4', fecha:'2026-09-04', cambios:[
    'Gestion de cambios: en la pestana Historial ahora el Archivero puede eliminar registros ya resueltos (conforme/rechazado/confirmado), uno a uno o en bloque con el nuevo boton "Vaciar historial resuelto". Antes solo se podian borrar registros pendientes: los ya resueltos se quedaban para siempre en el Historial (y volvian a traerse de Drive en cada sincronizacion) aunque el arbol se hubiera restaurado despues a una copia anterior a esos cambios.'
  ]},
  { version:'2026.09.04.3', fecha:'2026-09-04', cambios:[
    'Copia de seguridad local en ZIP: ahora FOTO y DOCUMENTOS tienen cada una su propio boton en Herramientas, con su propio progreso, boton "Cancelar" y fecha de ultima copia, en vez de un unico boton que hacia las dos seguidas. Se puede lanzar solo una de las dos sin esperar a la otra.'
  ]},
  { version:'2026.09.04.2', fecha:'2026-09-04', cambios:[
    'Eliminada la funcion "Activar copia automatica local" (la copia cada 24h en el disco duro del navegador, con rotacion de 5 archivos): se ha retirado del menu de Herramientas por considerarse innecesaria, junto con el arranque automatico que la comprobaba cada vez que se abria la aplicacion. No afecta a la copia local de fotografias y documentos ni a la nueva copia de seguridad local en ZIP, que siguen disponibles.'
  ]},
  { version:'2026.09.04.1', fecha:'2026-09-04', cambios:[
    'Nueva copia de seguridad local en ZIP (solo Archivero, en Herramientas → Documentos y fotos): comprime las carpetas FOTO y DOCUMENTOS del disco duro (por ejemplo, tras usar la copia local de fotografias y documentos) en dos archivos ZIP fechados, guardados en una carpeta de destino elegida, totalmente local a local y sin pasar por Google Drive.',
    'Nuevo registro de conexiones (solo Archivero, en Herramientas → Acceso): anota el correo, el nombre y la fecha y hora en que cada Cronista conecta su cuenta de Google, en un archivo compartido de Drive consultable desde la propia aplicacion.'
  ]},
  { version:'2026.09.03.4', fecha:'2026-09-03', cambios:[
    'Manual de usuario actualizado: las secciones de Cronologia, Relacion entre dos personas, Informes y Documentos indican ahora que su buscador y su contenido respetan el limite de perfil (Archivero/Cronista/Allegado); la seccion «Los tres perfiles» enumera explicitamente las pantallas cubiertas, y se anade un aviso en «Posters ascendentes A3» sobre la excepcion todavia pendiente de auditar en esos posteres.'
  ]},
  { version:'2026.09.03.3', fecha:'2026-09-03', cambios:[
    'Auditoria de acceso: la restriccion por perfil (Archivero/Cronista/Allegado) se extiende ahora tambien a Informes (buscador y los PDF de ascendientes, descendientes, individual, rama y arbol descendente grafico), Cronologia (buscador, comparativa familiar y linea de vida), Relacion entre dos personas (buscador y camino genealogico) y Documentos (buscador de persona): una persona viva fuera de tu alcance ya no aparece por su nombre en ninguna de estas pantallas ni en los documentos descargables.',
    'Los informes de mantenimiento que recorren toda la base sin filtrar por persona (datos faltantes, inconsistencias, duplicados) pasan a ser exclusivos del Archivero, igual que "Guardar copia" y el CSV para Access.',
    'Nota tecnica pendiente: los posteres ascendentes A3 (SVG) todavia no se han auditado con el mismo detalle; se revisaran en una proxima actualizacion.',
    'En la ficha, cuando una persona solo tiene un conyuge registrado, la etiqueta pasa a decir simplemente "Conyuge" en vez de "Conyuge 1".'
  ]},
  { version:'2026.09.03.2', fecha:'2026-09-03', cambios:[
    'La vista del arbol vuelve a estar restringida por perfil, para proteger a las personas vivas: las personas fallecidas siguen siendo visibles para cualquiera (con o sin conexion a Google), pero una persona viva solo es visible para el Archivero, para un Cronista dentro del arbol principal o de sus propias ramas vinculadas, o para el «Amigo» dueno de esa rama concreta. Fuera de ese alcance, una persona viva aparece oculta ("Persona no visible") en Buscar, en la Ficha (padres, madre, conyuges, abuelos, hermanos, hijos) y en el Arbol grafico (incluyendo nietos).',
    'Nota tecnica pendiente: de momento esta restriccion cubre Buscar, la Ficha y el Arbol grafico, que son las pantallas de uso mas habitual. Parentesco (relacion entre dos personas), Cronologia y los Informes/PDF imprimibles todavia no aplican este filtro y pueden mostrar el nombre de personas vivas fuera de alcance; se hardened en una proxima actualizacion.'
  ]},
  { version:'2026.09.03.1', fecha:'2026-09-03', cambios:[
    'Guia de primer acceso ampliada con una nueva seccion «¿Estan a salvo mis datos? Antes de empezar», que explica con honestidad que pasa realmente con los datos (contrasena de Google, almacenamiento en Drive, quien puede editar y quien puede consultar) para quitar miedo a quien se conecta por primera vez.',
    'Guia de primer acceso ampliada con una nueva seccion que explica los tres perfiles de la aplicacion (Archivero, Cronista y Allegado) y que puede hacer cada uno.'
  ]},
  { version:'2026.08.30.1', fecha:'2026-08-30', cambios:[
    'Corregida la lupa "Cambiar persona activa" del cabecero: en Relación entre dos personas, Cronología, Informes y Documentos, elegir a alguien con esa lupa actualizaba solo la selección interna de esa pantalla (o, en Relación entre dos personas, rellenaba la Persona B en vez de la Persona A cuando esta ya estaba elegida) pero no la persona activa mostrada en la barra del cabecero. Ahora, en todas esas pantallas, la lupa actualiza también la persona activa del cabecero (y en Relación entre dos personas siempre la Persona A), sin salir de la pantalla en la que se estaba.'
  ]},
  { version:'2026.08.29.3', fecha:'2026-08-29', cambios:[
    'Al crear un cónyuge nuevo desde la ficha de alguien que ya tiene hijos: el apellido del cónyuge se rellena automáticamente a partir del apellido correspondiente de un hijo existente (2º apellido del hijo si se crea a la mujer, 1er apellido si se crea al hombre), y esos hijos quedan enlazados como madre/padre al cónyuge recién creado si les faltaba ese dato.'
  ]},
  { version:'2026.08.29.2', fecha:'2026-08-29', cambios:[
    'Corregida de verdad la lupa "Cambiar persona activa" del cabecero (activeBar): antes, al elegir una persona desde cualquier pantalla que no fuera la Ficha, siempre saltaba al Árbol. Ahora respeta la pantalla en la que se estaba (Parentesco, Cronología, Informes, Documentos, Investigación, Gestor de datos, Registro de cambios) y solo va al Árbol cuando se busca desde la pantalla Buscar.'
  ]},
  { version:'2026.08.29.1', fecha:'2026-08-29', cambios:[
    'Corregido «Confirmar todo» en el Registro de cambios: cuando un registro pendiente de creación correspondía a una persona que ya existía en el árbol, se quedaba bloqueado para siempre en vez de darse por conforme.',
    'Nuevo botón en la pantalla de Buscar para comprobar en cualquier momento si hay una versión más reciente de la aplicación publicada.',
    'En Relación entre dos personas, pulsar sobre la cadena de apellidos de la persona seleccionada ya no saca de la pantalla de parentesco.',
    'En Relación entre dos personas, cuando no se encuentra parentesco entre las dos personas, el mensaje muestra ahora el nombre y los dos apellidos en vez de la cadena de apellidos completa.'
  ]},
  { version:'2026.08.28.1', fecha:'2026-08-28', cambios:[
    'Restauración del árbol oficial accesible directamente desde la pantalla principal, con confirmación y barra de progreso, sin tener que entrar en Herramientas.',
    'Mejorado el arranque para que, cuando un Cronista ya tenga una sesión de Google válida, se identifique antes de volver a ejecutar la búsqueda y no aparezca el árbol vacío por unos instantes.',
    'Mejorado el aviso de actualización para facilitar que todos los dispositivos terminen usando la versión publicada más reciente.'
  ]},
  { version:'2026.08.22.1', fecha:'2026-08-22', cambios:[
    'Menu de Herramientas reorganizado por bloques (Ayuda, Dispositivo, Copias de seguridad, Fotos, Mantenimiento / Acceso, Datos, Documentos y fotos, Copias avanzadas, Exportacion) para que sea mas facil encontrar cada funcion. "Documentos (Google Drive)" y "Configurar anos estimados (ANOCALC)" pasan a ser exclusivas del Archivero, ya que afectan a la carpeta compartida y a los calculos de toda la familia.',
    'Nueva "Guia de primer acceso" en Herramientas → Ayuda: guia paso a paso, imprimible en PDF, pensada para cuando un familiar nuevo conecta la app con Google Drive por primera vez en un dispositivo.',
    'Manual de usuario actualizado para reflejar el nuevo menu de Herramientas.'
  ]},
  { version:'2026.08.15.1', fecha:'2026-08-15', cambios:[
    'Manual de usuario completamente renovado: nueva portada e indice con diseno propio (escudo circular, tipografia Cinzel, guardas doradas) a juego con la identidad visual de la aplicacion; contenido mucho mas extenso y practico, organizado en 24 secciones (de los primeros pasos al glosario y la solucion de problemas); e impresion ajustada a tamano A4 vertical. Ademas, la aplicacion ahora comprueba en segundo plano si hay una version mas reciente publicada y, si la hay, muestra un aviso con un boton "Actualizar ahora" que limpia la cache y el Service Worker y recarga la version correcta, para no depender de forzar Ctrl+F5.'
  ]}
];
