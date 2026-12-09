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
          navTitle: '1. Instalación, permisos y ajustes',
          title: 'Instalación, permisos y ajustes',
          lead: 'Acepta los 3 permisos iniciales y ajusta el plan o la URL de carga en Settings si hace falta.',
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
            {
              title: 'Configurar Settings si es necesario',
              detail: 'En la pestaña Settings puedes cambiar tema/idioma, descargar Inspection Plans (por defecto Standard QC: 40/43 activos), activar/desactivar Inspection Items, elegir Allowed Grades (A+ / A / A2 / B / C) y editar Upload URL o Automatic Upload (activo por defecto).',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿Pulsaste «No permitir» por error?',
            body: 'Ve a Ajustes del iPhone → Giggle Check, vuelve a activar el permiso y repite esa prueba.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navegación y progreso',
          title: 'Navegación y control de progreso',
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
          navTitle: '3. Las 43 pruebas y reglas clave',
          title: 'Las 43 pruebas e interacciones clave',
          lead: 'Standard QC activa 40 pruebas por defecto (Proximidad, Cristal y Rotación desactivados). Los iPhone sin teleobjetivo omiten automáticamente esas 2 pruebas.',
          referenceTitle: 'Categorías y funcionamiento',
          references: [
            {
              label: 'Red, SIM y NFC (5)',
              detail: 'Wi-Fi y Bluetooth pasan automáticamente. SIM Reader tiene botón de llamada directa. SIM Remove muestra la ubicación de bandeja según modelo (modelos solo eSIM se omiten). NFC pasa al acercar una etiqueta (modo NDEF opcional).',
            },
            {
              label: 'Pantalla y táctil (3)',
              detail: 'LCD alterna blanco/rojo/verde/azul. Glass Condition usa negro sólido para arañazos. Táctil aprueba al trazar todos los puntos de bordes y diagonales (menú superior derecho para control manual).',
            },
            {
              label: 'Botones, vibración y flash (6)',
              detail: 'Encendido + Vol+ van juntos: haz una captura de pantalla para aprobar ambos. Vol- y botón Acción/Silencio aprueban al pulsar. Vibración y flash son manuales.',
            },
            {
              label: 'Biometría y sensores (6)',
              detail: 'TrueDepth (Face ID) aprueba al encuadrar el rostro (sin botón Passed manual). Acelerómetro y giroscopio aprueban al tocar 3 bordes con la bola. También incluye proximidad, rotación y brújula.',
            },
            {
              label: 'Audio y 3 micrófonos (7)',
              detail: 'Altavoz y auricular (reproducción + calidad); micrófonos inferior, trasero y frontal (grabación y escucha). Passed se habilita solo tras completar la reproducción/grabación.',
            },
            {
              label: 'Cámaras y vídeo (10)',
              detail: 'Frontal, trasera, ultra gran angular y teleobjetivo aprueban al disparar y pasan directo a revisión de calidad. Los vídeos frontal/trasero habilitan Passed tras >1 s de reproducción.',
            },
            {
              label: 'Estética y grado (6)',
              detail: 'Pantalla, marco/trasera, lentes, puertos/botones, batería (muestra salud y ciclos sincronizados desde Desktop) y grado estético (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Informes, carga y exportación',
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
          navTitle: '4. Activación, borrado e informes',
          title: 'Activación por lotes, borrado e informes',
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
            {
              title: 'Borrado y búsqueda de informes',
              detail: 'En «Reset devices» borras en lote (conserva el plan eSIM; opción Auto-reset). «Search inspection reports» busca por IMEI o rellena en bloque los archivos auto_activate/*.xlsx.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Requisitos de Internet',
            body: 'La activación usa servidores de Apple; instalar Giggle Check, bajar planes y consultar informes requieren red. Borrado y lectura USB funcionan sin conexión.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. Impresora, plantillas y etiquetas',
          title: 'Impresora, plantillas e impresión local',
          lead: 'Imprime con datos USB en vivo y la tabla local device_mapping.xlsx. Configura impresora y plantilla una sola vez.',
          steps: [
            {
              title: '1) Impresora y DPI',
              detail: 'En Ajustes elige la impresora térmica y el DPI (203 / 300, guardado por impresora). En macOS usa «Instalar / reparar controlador de impresora» (Deli DL-888D-PRO / DL-888B / DL-760DW o TSPL genérico).',
            },
            {
              title: '2) Editar plantillas',
              detail: 'Define tamaño (mm) y márgenes, y arrastra entre 40 campos integrados (códigos/QR de IMEI y S/N, modelo, color, batería, ciclos, tabla de defectos, iconos CE/WEEE/Triman). Soporta varias páginas y textos/tablas/imágenes propios.',
            },
            {
              title: '3) Impresión en vivo o por Excel',
              detail: 'En Impresión conecta el equipo, ajusta la vista previa a la derecha si hace falta e imprime. A la izquierda tienes auto-impresión, auto-activación, auto-borrado, auto-apagado y umbral de batería; también incluye exportación/importación Excel en lote.',
            },
            {
              title: 'Tablas de mapeo y registros',
              detail: 'Revisa Mapeo de modelos y colores (pulsa Actualizar para sincronizar). Ante cualquier fallo de impresión o USB, copia los detalles desde Registros.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Imprime 1 etiqueta de prueba antes del lote',
            body: 'Los modelos nuevos sin registrar imprimen el texto USB bruto. Tras cambiar papel o plantilla, prueba 1 etiqueta antes de activar la auto-impresión.',
          },
        },
      ],
    },
  },
}
