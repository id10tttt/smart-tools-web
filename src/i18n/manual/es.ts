import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
import type { ManualTranslation } from './types'

export const esManual: ManualTranslation = {
  navLabel: 'Manual',
  eyebrow: 'Manual de uso',
  title: 'Manual de Giggle',
  subtitle: 'Configuración, flujo diario y solución de problemas por dispositivo. Directo al grano.',
  tocTitle: 'Capítulos',
  prerequisitesTitle: 'Antes de empezar',
  expectedResultLabel: 'Resultado',
  prevChapter: 'Anterior',
  nextChapter: 'Siguiente',
  chapterPrefix: 'Cap.',
  books: {
    ios: {
      tabLabel: 'Test iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Inspectores de calidad iPhone',
      title: 'Manual de inspección iOS',
      intro: '43 pruebas de hardware y estética con avance automático, envío de planes por USB desde Desktop, cola sin conexión y carga automática.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Instalación y permisos',
          title: 'Instalación y permisos iniciales',
          lead: 'Acepta los 3 permisos al abrir para empezar a inspeccionar de inmediato.',
          prerequisites: [
            'iOS 16+, batería recomendada ≥ 20 %.',
            'Wi-Fi conectado y Bluetooth activo; inserta una SIM de prueba si vas a revisar llamadas o bandeja.',
          ],
          steps: [
            {
              title: 'Instalar la app',
              detail: 'Descarga Giggle Check desde una App Store fuera de China continental, o deja que Giggle Desktop la instale por USB (también envía datos del equipo y el plan QC automáticamente).',
            },
            {
              title: 'Aceptar permisos iniciales',
              detail: 'En el primer inicio, permite Bluetooth, Cámara y Micrófono.',
              result: 'La app entra directo a la primera prueba (Wi-Fi).',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿Pulsaste «No permitir» por error?',
            body: 'Ve a Ajustes del iPhone → Giggle Check, vuelve a activar el permiso y repite esa prueba.',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. Ajustes y planes QC',
          title: 'Ajustes y planes QC (Settings)',
          lead: 'Abre la pestaña Settings abajo para configurar planes, ítems activos, grados permitidos y URL de carga.',
          steps: [
            {
              title: 'Tema e idioma',
              detail: 'Tema claro/oscuro/sistema y 6 idiomas de interfaz sin cambiar el idioma de iOS.',
            },
            {
              title: 'Planes e ítems de prueba',
              detail: 'Inspection Plans descarga planes online o recibe el envío USB desde Desktop. Inspection Items activa/desactiva las 43 pruebas por grupo enlazado (Cámara+Calidad, Audio+Calidad, 3 micros).',
            },
            {
              title: 'Grados permitidos y carga',
              detail: 'Allowed Grades (A+ / A / A2 / B / C), Upload URL (HTTP/HTTPS) y Automatic Upload (activo por defecto). Phone Information muestra IMEI, serie y batería sincronizados desde Desktop.',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. Progreso y navegación',
          title: 'Progreso y navegación',
          lead: 'Si quedan pruebas pendientes, la app retoma al abrir y avanza sola al terminar cada paso.',
          steps: [
            {
              title: 'Pantalla Test Progress',
              detail: 'Muestra modelo, capacidad y progreso. Resume continúa; Retest borra todo para empezar de nuevo. Toca una prueba pendiente para abrirla, una completada para repetirla, o mantén pulsado para Skip.',
            },
            {
              title: 'Cambiar de prueba sin sobrescribir',
              detail: 'Desliza a izquierda/derecha o pulsa < / > arriba; el menú superior izquierdo vuelve a la lista. Al deslizar sobre un paso ya registrado aparece en solo lectura para evitar cambios accidentales.',
            },
            {
              title: 'Retest y Skip',
              detail: 'Botones Retest y Skip arriba a la derecha. Los pasos enlazados (Encendido + Vol+, Cámara + Calidad, Audio + Calidad) se repiten en bloque.',
            },
            {
              title: 'Notas y fallos (Failed)',
              detail: 'El campo «Enter remarks...» conserva el borrador si cambias de pantalla. Al marcar Failed en hardware se abre «Quality issues»: selecciona al menos un defecto o escribe una nota para confirmar. En los 5 pasos estéticos las casillas aparecen en la propia pantalla.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '4. Pruebas hardware y criterios',
          title: 'Pruebas hardware y criterios Pass/Fail (37)',
          lead: 'Cubre 37 pruebas de hardware (las pruebas activas dependen del plan aplicado; los modelos sin teleobjetivo omiten esas 2). Criterios:',
          referenceTitle: 'Categorías y criterios de aprobación',
          references: [
            {
              label: 'Red, SIM y NFC (5)',
              detail: 'Wi-Fi/Bluetooth aprueban solos. SIM Reader prueba llamada (Failed sin señal o sin lectura). SIM Remove confirma extracción (solo eSIM se omite). NFC aprueba al acercar etiqueta.',
            },
            {
              label: 'Pantalla y táctil (3)',
              detail: 'LCD (blanco/rojo/verde/azul): Passed si está limpia sin píxeles muertos, manchas, amarilleo, quemado ni parpadeo. Cristal: arañazos en negro. Táctil: aprueba sin zonas muertas.',
            },
            {
              label: 'Botones, vibración y flash (6)',
              detail: 'Encendido + Vol+ (captura aprueba ambos); Vol- y Acción/Silencio aprueban al pulsar. Passed si el clic es firme, vibración limpia y flash uniforme; Failed si está duro, hundido, débil o no responde.',
            },
            {
              label: 'Biometría y sensores (6)',
              detail: 'TrueDepth (Face ID) aprueba en el marco (sin Passed manual). Acelerómetro/giroscopio: 3 bordes. Brújula, proximidad y rotación: respuesta fluida.',
            },
            {
              label: 'Audio y 3 micrófonos (7)',
              detail: 'Altavoz, auricular y 3 micros habilitan Passed tras reproducción/grabación. Passed si suena claro y fuerte; Failed si está mudo, bajo, distorsionado o con ruido.',
            },
            {
              label: 'Cámaras y vídeo (10)',
              detail: 'Frontal/Trasera/Ultra gran angular/Teleobjetivo pasan a revisión de calidad; vídeos habilitan Passed tras >1 s. Passed si hay nitidez, enfoque rápido, color fiel y audio sincronizado; Failed por manchas/polvo, marcas de agua, vaho, vibración, desenfoque, pantalla negra o dominante de color.',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. Estética, batería y grado',
          title: 'Estética, batería y grado (6)',
          lead: 'Marca los defectos directamente en pantalla: al marcar uno se desactiva Passed para confirmar con Failed.',
          referenceTitle: 'Puntos de revisión',
          references: [
            {
              label: 'Pantalla (Screen)',
              detail: 'Passed si el cristal está intacto y bien asentado; marca cristal dañado, pulido, pantalla abombada o levantada.',
            },
            {
              label: 'Marco y trasera (Frame and back)',
              detail: 'Passed si es original y limpio; marca repintado, carcasa cambiada, trasera levantada, golpes/descascarillado o arañazos.',
            },
            {
              label: 'Lentes y puertos (2)',
              detail: 'Passed si aros y puerto están bien; marca aro repintado, desgaste del puerto de carga o malla dañada.',
            },
            {
              label: 'Batería (Battery)',
              detail: 'Muestra salud % y ciclos sincronizados desde Desktop arriba. Passed si cumple estándar y carga bien; marca salud baja, >800 ciclos, fallo de carga/inalámbrica, batería hinchada, sobrecalentamiento o reinicios.',
            },
            {
              label: 'Grado estético (Appearance grade)',
              detail: 'Elige el grado final entre las opciones permitidas (A+ / A / A2 / B / C) y pulsa Passed.',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. Informes, carga y exportación',
          title: 'Informes, carga y exportación JSON',
          lead: 'Cada resultado se guarda localmente al instante: bloquear la pantalla no borra el avance.',
          steps: [
            {
              title: 'View Report',
              detail: 'Al completar todo aparecen View Report y Upload Report abajo. Los ítems Failed salen primero; despliega la cabecera para revisar IMEI, serie, salud de batería y ciclos.',
            },
            {
              title: 'Carga automática y manual',
              detail: 'Con Automatic Upload activo, el informe se envía por POST a tu Upload URL al terminar. Sin conexión queda en cola local y se reintenta automáticamente al volver la red.',
            },
            {
              title: 'Exportar JSON',
              detail: 'Al pie del informe: vista JSON a pantalla completa, Copiar JSON, Compartir / AirDrop JSON y View Payload (cuerpo exacto de envío).',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Funciona sin conexión',
            body: 'Todo salvo la prueba Wi-Fi y el envío funciona sin red; la cola pendiente se sube sola al reconectar.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Recepción, inventario y picking',
      title: 'Manual Android PDA',
      intro: 'Escaneo por gatillo físico o cámara para recepción, conteos, traspasos, empaquetado y etiquetado en almacén.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Instalación e inicio',
          title: 'Instalación e inicio de sesión',
          lead: 'Instala el APK e inicia sesión para empezar a operar.',
          prerequisites: [
            'Android 8.0+ conectado al Wi-Fi del almacén.',
            'Cuenta de operario o QR de inicio generado por un administrador.',
          ],
          steps: [
            {
              title: 'Descomprimir e instalar',
              detail: 'Escanea el QR de Android de esta página. Si baja un .zip, descomprímelo, abre giggle.apk y permite «Instalar apps desconocidas».',
            },
            {
              title: 'Iniciar sesión',
              detail: 'Introduce usuario y contraseña o escanea el QR de acceso desde Desktop/ERP.',
              result: 'La pantalla principal muestra el operario y almacén arriba.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Escaneo y antiduplicados',
          title: 'Escaneo y control de duplicados',
          lead: 'Pulsa directamente el botón físico de escaneo sin tocar el campo de texto.',
          steps: [
            {
              title: 'Botón físico (recomendado)',
              detail: 'Usa el gatillo lateral o frontal para leer códigos de barras e IMEI.',
            },
            {
              title: 'Cámara como respaldo',
              detail: 'Toca el icono de cámara para códigos en pantalla o etiquetas dañadas.',
            },
            {
              title: 'Avisos sonoros',
              detail: 'Pitido corto en lectura correcta; tono de alerta y bloqueo si está duplicado.',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿No responde el gatillo físico?',
            body: 'Abre Scanner Settings en la PDA, activa el servicio y configura la salida en Broadcast o Teclado.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Módulos principales',
          title: 'Módulos principales',
          lead: 'Entra directo al flujo de tu puesto:',
          referenceTitle: 'Módulos',
          references: [
            {
              label: 'Consulta IMEI / Stock / Pendientes',
              detail: 'Ubicación, grado, estado, historial y pedidos por despachar.',
            },
            {
              label: 'Inventario / Traspasos / Cross-Dock',
              detail: 'Escaneo continuo por ubicación con validación automática.',
            },
            {
              label: 'Reserva / Empaquetado / Devoluciones',
              detail: 'Picking por pedido, embalaje y devoluciones a proveedor.',
            },
            {
              label: 'QA / Grado / Reparación / Etiquetas',
              detail: 'Registro en planta y reimpresión de etiquetas IMEI al instante.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Borradores, logs y mejoras',
          title: 'Borradores, logs y actualizaciones',
          lead: 'Pensado para almacenes con Wi-Fi inestable.',
          steps: [
            {
              title: 'Borradores automáticos',
              detail: 'Si se cae el Wi-Fi o cambias de app, las lecturas quedan guardadas localmente para continuar después.',
            },
            {
              title: 'Copiar logs',
              detail: 'Yo → Registros de ejecución (últimas 200 entradas) y pulsa Copiar para soporte.',
            },
            {
              title: 'Actualización integrada',
              detail: 'Descarga la nueva versión, valida SHA-256 y firma, y abre el instalador del sistema.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Escritorio (Sin cuenta)',
      badge: 'Modo sin cuenta · macOS / Win / Linux',
      audience: 'Lectura USB, activación y etiquetado local',
      title: 'Manual de escritorio (Sin cuenta)',
      intro: 'Sin iniciar sesión: lee dispositivos por USB, activa o borra en lote, instala Giggle Check, diseña plantillas e imprime etiquetas locales.',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. Instalación (macOS / Win / Linux)',
          title: 'Instalación (macOS / Windows / Linux)',
          lead: 'Descarga el paquete de tu sistema en esta página; las siguientes versiones se actualizan dentro de la app.',
          steps: [
            {
              title: 'macOS (Apple Silicon / Intel)',
              detail: 'Revisa  → Acerca de este Mac: arm64 para chip Apple M, x86_64 para Intel. Abre el .dmg, arrastra Giggle.app a Aplicaciones y ábrelo (firmado y notarizado).',
            },
            {
              title: 'Windows (Windows 10 / 11 64 bits)',
              detail: 'Ejecuta GiggleSetup.exe (o descomprime el ZIP portable). Para leer iPhone por USB, instala los controladores de Apple Mobile Device (con iTunes o Apple Devices).',
            },
            {
              title: 'Linux (Ubuntu / Debian x86_64)',
              detail: 'Extrae el ZIP y ejecuta ./giggle/giggle en la terminal. Para USB con iOS instala antes: sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd y comprueba que usbmuxd esté activo.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Actualizaciones automáticas',
            body: 'Incluye verificación SHA-256 y actualización automática integrada — no hace falta reinstalar a mano.',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. Resumen y modo sin cuenta',
          title: 'Resumen y modo sin cuenta',
          lead: 'Giggle Desktop reúne lectura USB, activación/borrado en lote e impresión térmica — listo para usar sin cuenta interna.',
          steps: [
            {
              title: 'Entrar sin iniciar sesión',
              detail: 'Pulsa «Use without signing in» abajo a la derecha. Si solo necesitas iDevice o Activate & Reset, puedes abrirlos directo desde la barra superior del login.',
            },
            {
              title: 'Idioma y pestañas',
              detail: '7 idiomas y tema claro/oscuro arriba. Clic derecho en cualquier pestaña para cerrar las demás o todas. Cierra las pestañas abiertas antes de salir de la ventana.',
            },
          ],
          referenceTitle: 'Alcance del modo sin cuenta',
          references: [
            {
              label: 'Incluido',
              detail: 'Barra superior: iDevice, Activate & Reset. Menú lateral: Impresión, Plantillas, Mapeo de modelos, Mapeo de colores, Ajustes, Registros.',
            },
            {
              label: 'No incluido',
              detail: 'Sin inventario ERP interno, sin cola de impresión online y sin códigos de producto internos.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. Lectura USB (iDevice)',
          title: 'Lectura USB (iDevice)',
          lead: 'Conecta el cable y los datos se cargan automáticamente por fases.',
          steps: [
            {
              title: 'Conectar y confiar',
              detail: 'Usa un cable de datos, pulsa «Confiar» en el iPhone e introduce el código. Aparecen modelo, capacidad, color, UDID, IMEI/IMEI2, serie, iOS, salud de batería y ciclos.',
            },
            {
              title: 'Detalles y JSON bruto',
              detail: 'Pulsa «Ver detalles» para ECID, estado de bandeja SIM, banda base y series de componentes (placa, cámaras, pantalla), con visor JSON o apertura en editor de texto.',
            },
            {
              title: 'Accesos rápidos',
              detail: 'Cada tarjeta tiene botones Activar y Restablecer para abrir la ventana por lotes con ese equipo seleccionado.',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿No aparece el dispositivo?',
            body: 'Comprueba que el cable transmita datos. En Windows instala los drivers de Apple Mobile Device; en Linux verifica usbmuxd. Pulsa Actualizar o reconecta y vuelve a pulsar «Confiar».',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. Activación por lotes e Init',
          title: 'Activación por lotes e inicialización',
          lead: 'Hasta 8 equipos en paralelo, contadores por hora/día y registro automático en Excel local.',
          steps: [
            {
              title: 'Configurar el lote',
              detail: 'Elige idioma del equipo (8 opciones), número de lote (se guarda en auto_activate/AAAA-MM-DD-lote.xlsx) y red Wi-Fi con contraseña.',
            },
            {
              title: 'Activar automatismos',
              detail: 'Marca según necesidad: Auto-activate (salta el asistente inicial; alerta al instante si hay bloqueo iCloud), Auto-send Wi-Fi, Auto-install app (instala Giggle Check por USB y envía el plan QC + datos del equipo) o Apagar al terminar.',
            },
            {
              title: 'Notas por equipo e Inicializar',
              detail: 'En cada tarjeta puedes poner Grado, n.º de equipo, Nota e Imprimir etiqueta. Si Giggle Check ya está instalado, pulsa Inicializar abajo para sincronizar el plan y los datos sin reinstalar.',
            },
          ],
          directoryGuide: {
            title: 'Carpeta de Excel de auto-activación y cómo encontrarla por sistema',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: 'Abre Finder → Ir → Ir a la carpeta…, pega la ruta superior y pulsa Intro.',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: 'Ruta completa: C:\\Users\\<Usuario>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: 'Pulsa Win + R, pega la ruta superior y pulsa Intro (o pégala en la barra de direcciones del Explorador).',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: 'O $XDG_DATA_HOME/Giggle/auto_activate/ si $XDG_DATA_HOME está definido',
                shortcut: 'Ctrl + H',
                howToOpen: 'Pulsa Ctrl + H en el gestor de archivos para mostrar carpetas ocultas, o ejecuta xdg-open ~/.local/share/Giggle/auto_activate.',
              },
            ],
            namingLabel: 'Nombre del archivo y carpeta personalizada',
            namingDetail: 'Se guarda como AAAA-MM-DD.xlsx (p. ej. 2026-12-10.xlsx) sin lote, o AAAA-MM-DD-<lote>.xlsx si indicas lote. Si cambiaste el directorio de datos en Ajustes, busca la subcarpeta auto_activate dentro de esa ruta.',
          },
          sampleTable: {
            title: 'Ejemplo de Excel generado automáticamente (desliza horizontalmente para ver las 19 columnas)',
            subtitle: 'Cada equipo activado o leído añade una fila en la hoja Records con especificaciones, salud/ciclos de batería, marcas de tiempo y el DeviceInfo JSON completo (pulsa «JSON» en la última celda para desplegar y copiar).',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: 'Internet necesario',
            body: 'La activación usa servidores de Apple; instalar Giggle Check y descargar planes también requieren red.',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. Borrado por lotes (Reset)',
          title: 'Borrado por lotes (Reset)',
          lead: 'En la pestaña «Reset devices» de Activate & Reset puedes borrar iPhone en lote sin conexión.',
          steps: [
            {
              title: 'Borrado manual',
              detail: 'Marca los equipos (o Seleccionar todo), pulsa «Reset Selected» y confirma. Por defecto conserva el plan eSIM.',
            },
            {
              title: 'Modo Auto-reset',
              detail: 'Al marcar «Auto-reset», cada equipo conectado se borra automáticamente (excluyente con los automatismos de activación).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'No se puede deshacer',
            body: 'Antes de activar Auto-reset, asegúrate de no conectar por error ningún equipo con datos a conservar.',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. Consulta de informes QA',
          title: 'Consulta de informes QA y relleno Excel',
          lead: 'Pulsa «Search inspection reports» abajo en Activate & Reset para consultar por IMEI o completar archivos Excel.',
          steps: [
            {
              title: 'Consulta por IMEI',
              detail: 'Introduce un IMEI de 15 dígitos: busca el n.º de serie en auto_activate/*.xlsx (o pídelo manual) y muestra grado, nota, hora y detalle por prueba.',
            },
            {
              title: 'Relleno masivo de Excel',
              detail: 'Elige uno o varios auto_activate/*.xlsx (con opción de sobrescribir) para escribir 6 columnas QA (grado, nota, informe, fecha, JSON) en *-质检查询.xlsx.',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. Impresora y ajustes',
          title: 'Impresora y ajustes (Settings)',
          lead: 'Abre Ajustes en la barra lateral para configurar impresora térmica, DPI y plantilla predeterminada.',
          steps: [
            {
              title: 'Impresora y DPI propio',
              detail: 'Elige impresora y DPI (203 / 300), guardado por impresora. También admite credenciales para impresoras de red.',
            },
            {
              title: 'Controlador en un clic (macOS)',
              detail: 'Pulsa «Instalar / reparar controlador de impresora» para detectar impresoras USB Deli (DL-888D-PRO / DL-888B / DL-760DW) o TSPL genérico.',
            },
            {
              title: 'Opciones de estación',
              detail: 'Plantilla por defecto, auto-impresión, auto-apagado, umbral de batería, redondeo de salud, modo de lectura, fuente y carpeta de datos.',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. Editor de plantillas',
          title: 'Editor visual de plantillas (Template editor)',
          lead: 'Abre Plantillas a la izquierda para diseñar etiquetas en milímetros exactos.',
          steps: [
            {
              title: 'Papel y varias páginas',
              detail: 'Tamaño (mm, 40×30 por defecto), márgenes y DPI (escala automáticamente). Soporta varias páginas y línea inferior.',
            },
            {
              title: '40 campos e iconos integrados',
              detail: 'Códigos/QR de IMEI y S/N, QR de datos, modelo/color/región, batería/ciclos, tabla de defectos e iconos CE / WEEE / Triman.',
            },
            {
              title: 'Bloques propios y guardado',
              detail: 'Añade texto, código de barras, QR, imagen o tabla libre; alineación múltiple, estilos, bordes y guardado en JSON.',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. Impresión y lotes Excel',
          title: 'Impresión local y lotes Excel (Label printing)',
          lead: 'Abre Impresión a la izquierda para imprimir desde USB en vivo o mediante Excel en lote.',
          steps: [
            {
              title: 'Vista previa e impresión',
              detail: 'Conecta el iPhone: campos editables a la izquierda, vista previa interactiva a la derecha (arrastrar, redimensionar, doble clic) y pulsa Imprimir.',
            },
            {
              title: 'Automatismos y acciones rápidas',
              detail: 'Izquierda: auto-impresión, auto-activación, auto-borrado, auto-apagado y umbral de batería; debajo tienes Apagar / Activar / Borrar.',
            },
            {
              title: 'Lotes por Excel',
              detail: 'Pulsa Exportar plantilla, rellena filas e importa con Seleccionar archivo lote para imprimir en serie.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Imprime 1 etiqueta de prueba antes del lote',
            body: 'Los modelos nuevos sin registrar imprimen el texto USB bruto. Tras cambiar papel o plantilla, prueba 1 etiqueta antes de activar la auto-impresión.',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. Mapeo modelos / colores',
          title: 'Mapeo de modelos y colores',
          lead: 'El modo sin cuenta usa device_mapping.xlsx para convertir códigos internos en modelos, capacidades y colores legibles.',
          steps: [
            {
              title: 'Filtrar y revisar',
              detail: 'Abre Mapeo de modelos o Mapeo de colores a la izquierda para buscar por modelo, capacidad, SKU o color.',
            },
            {
              title: 'Actualizar tabla',
              detail: 'Pulsa Actualizar para sincronizar desde el servidor con fusión a 3 vías (conserva tus cambios locales).',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. Registros',
          title: 'Registros de ejecución (Logs)',
          lead: 'Abre Registros a la izquierda para ver en tiempo real la salida de USB, activación e impresión.',
          steps: [
            {
              title: 'Ver y copiar',
              detail: 'Carga las últimas 400 líneas (hasta 5 000) con desplazamiento automático, copia de selección / clic derecho para soporte y botón Limpiar.',
            },
          ],
        },
      ],
    },
  },
}
