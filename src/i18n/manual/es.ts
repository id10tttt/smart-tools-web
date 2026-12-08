import type { ManualTranslation } from './types'

export const esManual: ManualTranslation = {
  navLabel: 'Manual de uso',
  eyebrow: 'Manual para nuevos usuarios',
  title: 'Manual de inicio rápido de Giggle',
  subtitle: 'Guía paso a paso para primeros usuarios: instalación, permisos, flujos diarios y solución rápida de incidencias.',
  tocTitle: 'Capítulos',
  prerequisitesTitle: 'Antes de empezar',
  expectedResultLabel: 'Resultado esperado',
  prevChapter: 'Anterior',
  nextChapter: 'Siguiente',
  chapterPrefix: 'Cap.',
  books: {
    ios: {
      tabLabel: 'Inspección iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Para operadores de QA que usan Giggle Check por primera vez',
      title: 'Manual de inspección de calidad iOS',
      intro: 'Giggle Check guía cada prueba de hardware, pantalla, audio y estética paso a paso hasta exportar el informe.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Primer inicio y permisos',
          title: 'Primer inicio y permisos del sistema',
          lead: 'Concede los permisos de hardware al abrir la app para evitar bloqueos durante el diagnóstico.',
          prerequisites: [
            'iOS 16 o superior con al menos 20 % de batería.',
            'Wi-Fi conectado y Bluetooth activado para superar las pruebas iniciales.',
            'Tarjeta SIM de prueba insertada si se requiere verificar red móvil.',
          ],
          steps: [
            {
              title: 'Instalar desde App Store y abrir',
              detail: 'Descarga Giggle Check con un Apple ID fuera de China continental y abre la aplicación.',
              result: 'La app inicia automáticamente en la prueba de Wi-Fi.',
            },
            {
              title: 'Permitir acceso a hardware',
              detail: 'Pulsa «Permitir» en las solicitudes de Cámara, Micrófono, Bluetooth, Red local y Face ID.',
              result: 'Todas las pruebas de sensores, foto y audio funcionarán correctamente.',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿Pulsaste «No permitir» por error?',
            body: 'Ve a Ajustes de iOS → Giggle Check, activa Cámara, Micrófono y Bluetooth, y repite la prueba.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navegación y progreso',
          title: 'Navegación y control de progreso',
          lead: 'Las pruebas avanzan automáticamente y el menú superior izquierdo te permite saltar o repetir cualquier paso.',
          steps: [
            {
              title: 'Avance automático',
              detail: 'Al completarse cada prueba (automáticamente o con Passed / Failed), la pantalla avanza al siguiente paso.',
            },
            {
              title: 'Deslizar izquierda/derecha o usar flechas superiores',
              detail: 'Desliza a la izquierda o derecha para pasar a la prueba anterior o siguiente, o pulsa las flechas (< / >) junto al título superior.',
            },
            {
              title: 'Menú de progreso',
              detail: 'Pulsa el menú superior izquierdo para revisar estados (Aprobado / Fallido / Omitido / Pendiente) y saltar directamente a cualquier prueba.',
            },
            {
              title: 'Repetir, omitir y añadir observaciones',
              detail: 'Usa «Retest» o «Skip» arriba a la derecha cuando lo necesites. Puedes escribir notas en la parte inferior y seleccionar defectos detallados al marcar Failed.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. Lista completa (43 pruebas)',
          title: 'Lista completa de pruebas (43 ítems)',
          lead: 'Giggle Check incluye 43 pruebas en 8 categorías (configurables en Settings → Inspection Items). Las capturas siguientes son solo ejemplos representativos:',
          referenceTitle: 'Todas las pruebas por categoría (43)',
          references: [
            {
              label: 'Conectividad e inalámbrico (5)',
              detail: 'Wi-Fi, Bluetooth, lector SIM, extracción SIM y prueba NFC (NFC / NDEF).',
            },
            {
              label: 'Pantalla y táctil (3)',
              detail: 'Colores LCD, estado del cristal (pantalla negra) y pantalla táctil (bordes y diagonales).',
            },
            {
              label: 'Botones, vibración y linterna (6)',
              detail: 'Encendido, volumen +, volumen -, botón Acción / silencio, vibración y linterna.',
            },
            {
              label: 'Biometría y sensores (6)',
              detail: 'Face ID, sensor de proximidad, acelerómetro, giroscopio, rotación de pantalla y brújula.',
            },
            {
              label: 'Audio y 3 micrófonos (7)',
              detail: 'Altavoz, auricular, calidad de altavoz, calidad de auricular, micrófono inferior, trasero y frontal.',
            },
            {
              label: '4 cámaras y revisión de calidad (8)',
              detail: 'Cámara frontal y calidad, trasera y calidad, ultra gran angular y calidad, teleobjetivo y calidad.',
            },
            {
              label: 'Grabación de vídeo (2)',
              detail: 'Vídeo frontal (Front Video) y vídeo trasero (Rear Video).',
            },
            {
              label: 'Estética y clasificación (6)',
              detail: 'Pantalla, marco y tapa trasera, lentes, puertos y botones, batería y grado estético (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Guardado y exportación',
          title: 'Guardado local y exportación de informes',
          lead: 'Los resultados se guardan localmente en tiempo real.',
          steps: [
            {
              title: 'Revisar el resumen',
              detail: 'Confirma que no queden pruebas obligatorias pendientes u omitidas.',
            },
            {
              title: 'Exportar el informe',
              detail: 'Pulsa Exportar para compartir mediante AirDrop, Archivos o el menú de iOS.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Operación sin conexión',
            body: 'Salvo la verificación de Internet Wi-Fi, todo el diagnóstico funciona sin conexión y se almacena solo en el dispositivo.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'PDA Android',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Para personal de almacén que se incorpora al PDA Android',
      title: 'Manual de operación PDA Android',
      intro: 'Diseñado para escáneres industriales Android: recepción, inventario, transferencias, empaque y QA.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Instalación e inicio de sesión',
          title: 'Primera instalación e inicio de sesión',
          lead: 'Instala la app en un PDA nuevo e inicia sesión para entrar al almacén.',
          prerequisites: [
            'Android 8.0 (API 26) o superior conectado al Wi-Fi del almacén.',
            'Cuenta de operador o código QR de acceso emitido por el administrador.',
          ],
          steps: [
            {
              title: 'Instalar el paquete',
              detail: 'Escanea el QR Android de esta página. Si descarga un .zip, descomprímelo e instala giggle.apk (permite orígenes desconocidos).',
            },
            {
              title: 'Iniciar sesión',
              detail: 'Accede con usuario/contraseña o escaneando el ticket QR.',
              result: 'El panel principal muestra tu usuario y almacén activo.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Escaneo y alertas de duplicados',
          title: 'Normas de escaneo y avisos sonoros',
          lead: 'Usa el gatillo físico y los tonos de alerta para evitar errores en lotes grandes.',
          steps: [
            {
              title: 'Gatillo físico (recomendado)',
              detail: 'Pulsa directamente el botón lateral de escaneo del PDA sin tocar el campo de texto.',
            },
            {
              title: 'Escaneo por cámara',
              detail: 'Usa el icono de cámara para códigos en pantalla o etiquetas deterioradas.',
            },
            {
              title: 'Alertas de duplicado',
              detail: 'Un pitido corto confirma lecturas válidas; un tono especial avisa de códigos repetidos.',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿No responde el botón de escaneo?',
            body: 'Abre la app de configuración del escáner del PDA y confirma que esté activo en modo Broadcast.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Módulos de almacén',
          title: 'Referencia de módulos PDA',
          lead: 'Selecciona el módulo correspondiente a tu tarea:',
          referenceTitle: 'Módulos disponibles',
          references: [
            {
              label: 'Consulta IMEI / Stock / Pendientes de envío',
              detail: 'Consulta ubicación, grado, historial y pedidos pendientes al instante.',
            },
            {
              label: 'Inventario / Transferencia / Cross-Dock',
              detail: 'Elige ubicación y escanea de forma continua para conteos o traslados.',
            },
            {
              label: 'Reserva / Empaque / Devolución a proveedor',
              detail: 'Prepara y empaca pedidos de venta o gestiona devoluciones de compra.',
            },
            {
              label: 'Calidad / Clasificación / Reparación / Impresión',
              detail: 'Registra QA, grados y reparaciones, e imprime etiquetas IMEI.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Borradores, registros y updates',
          title: 'Borradores locales, registros y actualizaciones',
          lead: 'Protección ante caídas de Wi-Fi y diagnóstico rápido en planta.',
          steps: [
            {
              title: 'Borradores automáticos',
              detail: 'Los escaneos sin enviar se guardan localmente para continuar tras cualquier interrupción.',
            },
            {
              title: 'Copiar registros',
              detail: 'Abre «Perfil → Registros» para revisar o copiar los últimos 200 eventos.',
            },
            {
              title: 'Actualizaciones verificadas',
              detail: 'La app descarga, verifica SHA-256 y firma, y abre el instalador Android.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Escritorio (Sin login)',
      badge: 'Modo sin inicio de sesión · macOS / Win / Linux',
      audience: 'Para usuarios nuevos que operan el cliente de escritorio sin cuenta corporativa',
      title: 'Manual de escritorio (Modo sin inicio de sesión)',
      intro: 'Este manual cubre exclusivamente el modo «Usar sin iniciar sesión»: lectura USB iDevice, activación/restablecimiento e impresión local.',
      chapters: [
        {
          id: 'desktop-entry',
          navTitle: '1. Acceso sin login y alcance',
          title: 'Abrir el modo herramientas sin login',
          lead: 'Accede directamente a las herramientas locales sin configurar cuenta ni servidor.',
          prerequisites: [
            'macOS: mover Giggle.app a Aplicaciones; Windows: ejecutar GiggleSetup.exe; Linux: extraer y ejecutar ./giggle/giggle.',
            'En Linux, instala libimobiledevice y usbmuxd para la lectura USB.',
          ],
          steps: [
            {
              title: 'Pulsar «Usar sin iniciar sesión»',
              detail: 'En la pantalla de acceso, omite los campos de cuenta y pulsa «Usar sin iniciar sesión».',
              result: 'Se abre la ventana independiente de herramientas locales.',
            },
          ],
          referenceTitle: 'Alcance del modo sin inicio de sesión',
          references: [
            {
              label: 'Funciones incluidas',
              detail: 'iDevice USB, Activación y restablecimiento, Impresión local, Plantillas, Ajustes y Registros.',
            },
            {
              label: 'Funciones internas excluidas',
              detail: 'No consulta inventario interno, no usa colas de impresión en línea ni genera códigos internos de producto.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '2. Conexión USB y lectura iDevice',
          title: 'Conectar dispositivos USB (iDevice)',
          lead: 'Lee los datos del dispositivo en tiempo real con las tablas integradas de modelo y color.',
          steps: [
            {
              title: 'Conectar por cable de datos y confiar',
              detail: 'Conecta el iPhone con un cable USB de datos y pulsa «Confiar en este ordenador» en el teléfono.',
            },
            {
              title: 'Revisar información leída',
              detail: 'Verifica modelo, capacidad, color, número de serie, IMEI y batería en iDevice.',
              result: 'Los modelos conocidos muestran su nombre completo; los desconocidos conservan el valor directo.',
            },
          ],
          callout: {
            tone: 'warning',
            title: '¿No aparece el dispositivo?',
            body: 'Comprueba que el cable soporte datos, los drivers Apple en Windows o el servicio usbmuxd en Linux, y vuelve a conectar.',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '3. Activación y restablecimiento',
          title: 'Activar o restablecer dispositivos',
          lead: 'Inicializa o restablece equipos conectados desde la estación.',
          steps: [
            {
              title: 'Ejecutar activación o reinicio',
              detail: 'Selecciona los dispositivos en «Activación y restablecimiento» y no desconectes el cable hasta finalizar.',
              result: 'El estado se actualiza en vivo y queda registrado en los logs locales.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Conexión a Internet para activar',
            body: 'Aunque no se usan servidores internos, la activación de dispositivos Apple requiere Internet en el equipo.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '4. Impresora, plantillas e impresión',
          title: 'Configurar impresora e imprimir localmente',
          lead: 'Configura la impresora y tu plantilla una sola vez para imprimir desde los datos USB.',
          steps: [
            {
              title: 'Paso 1: Elegir impresora en Ajustes',
              detail: 'Selecciona tu impresora térmica instalada, confirma el tamaño de papel y guarda.',
            },
            {
              title: 'Paso 2: Editar campos en Plantillas',
              detail: 'Elige los campos visibles (modelo, capacidad, color, código de barras IMEI, SN) y guarda.',
            },
            {
              title: 'Paso 3: Previsualizar e imprimir',
              detail: 'En Impresión, selecciona el dispositivo, verifica la vista previa y pulsa Imprimir.',
              result: 'La etiqueta se imprime al instante y se registra en Registros.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Imprime siempre 1 etiqueta de prueba',
            body: 'El modo sin login no genera códigos internos de producto. Comprueba la vista previa y haz una prueba antes de imprimir en lote.',
          },
        },
      ],
    },
  },
}
