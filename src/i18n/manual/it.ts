import type { ManualTranslation } from './types'

export const itManual: ManualTranslation = {
  navLabel: 'Manuale',
  eyebrow: 'Manuale d’uso',
  title: 'Manuale Giggle',
  subtitle: 'Setup, flusso quotidiano e risoluzione problemi per dispositivo. Chiaro ed essenziale.',
  tocTitle: 'Capitoli',
  prerequisitesTitle: 'Prima di iniziare',
  expectedResultLabel: 'Risultato',
  prevChapter: 'Precedente',
  nextChapter: 'Successivo',
  chapterPrefix: 'Cap.',
  books: {
    ios: {
      tabLabel: 'Test iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Addetti QA iPhone',
      title: 'Manuale ispezione iOS',
      intro: '43 controlli hardware ed estetici con avanzamento automatico, sync USB dei piani da Desktop, coda offline e invio automatico.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Installazione, permessi e setup',
          title: 'Installazione, permessi e impostazioni',
          lead: 'Concedi i 3 permessi iniziali e, se serve, regola piano o URL di invio in Settings.',
          prerequisites: [
            'iOS 16+, batteria consigliata ≥ 20%.',
            'Wi-Fi connesso e Bluetooth attivo; inserisci una SIM di test se controlli chiamate o carrello.',
          ],
          steps: [
            {
              title: 'Installa l’app',
              detail: 'Scarica Giggle Check da un App Store fuori dalla Cina continentale, oppure falla installare via USB da Giggle Desktop (invia anche dati dispositivo e piano QC in automatico).',
            },
            {
              title: 'Concedi i permessi iniziali',
              detail: 'Al primo avvio consenti Bluetooth, Fotocamera e Microfono.',
              result: 'L’app apre subito il primo controllo (Wi-Fi).',
            },
            {
              title: 'Regola Settings se necessario',
              detail: 'Nella scheda Settings trovi tema/lingua, Inspection Plans (default Standard QC: 40/43 attivi), Inspection Items, Allowed Grades (A+ / A / A2 / B / C), Upload URL e Automatic Upload (attivo di default).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Hai premuto «Non consentire» per errore?',
            body: 'Apri Impostazioni iPhone → Giggle Check, riattiva il permesso e ripeti il test.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigazione e avanzamento',
          title: 'Navigazione e stato avanzamento',
          lead: 'All’apertura riprende dal prossimo test in sospeso e passa automaticamente al successivo.',
          steps: [
            {
              title: 'Schermata Test Progress',
              detail: 'Mostra modello, capacità e progresso. Resume riprende, Retest azzera tutto. Tocca un test in sospeso per eseguirlo, uno completato per ripeterlo o tieni premuto per Skip.',
            },
            {
              title: 'Cambiare test senza errori',
              detail: 'Scorri a sinistra/destra o usa < / > in alto; il menu in alto a sinistra torna alla lista. Scorrendo su un test già chiuso si apre in sola lettura per evitare sovrascritture.',
            },
            {
              title: 'Retest e Skip',
              detail: 'Pulsanti Retest e Skip in alto a destra. I test collegati (Accensione + Vol+, Fotocamera + Qualità, Audio + Qualità) si ripetono insieme.',
            },
            {
              title: 'Note e difetti (Failed)',
              detail: 'Il campo «Enter remarks...» conserva la bozza anche cambiando schermata. Premendo Failed sui test hardware si apre «Quality issues»: seleziona almeno un difetto o scrivi una nota per confermare. Nei 5 test estetici le caselle sono direttamente in pagina.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. Tutti i 43 test e regole chiave',
          title: 'Tutti i 43 test e interazioni chiave',
          lead: 'Standard QC abilita 40 voci di default (Prossimità, Vetro e Rotazione disattivi). Gli iPhone senza teleobiettivo saltano automaticamente quei 2 test.',
          referenceTitle: 'Categorie e funzionamento',
          references: [
            {
              label: 'Rete, SIM e NFC (5)',
              detail: 'Wi-Fi e Bluetooth passano in automatico. SIM Reader include chiamata rapida. SIM Remove mostra la posizione del carrello per modello (solo eSIM saltato). NFC passa avvicinando un tag (modalità NDEF opzionale).',
            },
            {
              label: 'Display e touch (3)',
              detail: 'LCD alterna bianco/rosso/verde/blu. Glass Condition mostra nero pieno per graffi. Touch passa tracciando tutti i punti su bordi e diagonali (menu in alto a destra per gestione manuale).',
            },
            {
              label: 'Tasti, vibrazione e flash (6)',
              detail: 'Accensione + Vol+ nella stessa schermata: fai uno screenshot per approvarli insieme. Vol- e tasto Azione/Silenzioso passano alla pressione. Vibrazione e flash sono manuali.',
            },
            {
              label: 'Biometria e sensori (6)',
              detail: 'TrueDepth (Face ID) passa inquadrando il volto (nessun Passed manuale). Accelerometro e giroscopio passano toccando 3 bordi con la sfera. Include anche prossimità, rotazione e bussola.',
            },
            {
              label: 'Audio e 3 microfoni (7)',
              detail: 'Altoparlante e capsula (riproduzione + qualità); microfoni inferiore, posteriore e anteriore (registrazione e riascolto). Passed si sblocca solo al termine.',
            },
            {
              label: 'Fotocamere e video (10)',
              detail: 'Anteriore, posteriore, ultra-grandangolo e teleobiettivo passano allo scatto e aprono subito la verifica qualità. I video anteriore/posteriore sbloccano Passed dopo >1 s di riproduzione.',
            },
            {
              label: 'Estetica e grado (6)',
              detail: 'Schermo, scocca/retro, lenti, porte/tasti, batteria (mostra salute e cicli sincronizzati da Desktop) e grado finale (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Report, invio ed export',
          title: 'Report, invio ed export JSON',
          lead: 'Ogni esito viene salvato localmente subito: bloccare lo schermo non fa perdere il lavoro.',
          steps: [
            {
              title: 'View Report',
              detail: 'Al termine compaiono View Report e Upload Report in basso. Gli elementi Failed sono in cima; espandi l’intestazione per verificare IMEI, seriale, salute batteria e cicli.',
            },
            {
              title: 'Invio automatico e manuale',
              detail: 'Con Automatic Upload attivo, il report viene inviato via POST al tuo Upload URL a fine test. Offline resta in coda locale e riprova da solo appena torna la rete.',
            },
            {
              title: 'Export JSON',
              detail: 'In fondo al report: anteprima JSON a schermo intero, Copia JSON, Condividi / AirDrop JSON e View Payload (corpo inviato).',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Funziona offline',
            body: 'Tutto tranne Wi-Fi e invio funziona senza rete; i report in coda partono in automatico al rientro online.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Ricezione, inventario e spedizioni',
      title: 'Manuale Android PDA',
      intro: 'Scansione con tasto hardware o fotocamera per ricezione, conteggi, trasferimenti, imballo ed etichettatura in magazzino.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Installazione e accesso',
          title: 'Installazione e accesso',
          lead: 'Installa l’APK e accedi per iniziare.',
          prerequisites: [
            'Android 8.0+ connesso al Wi-Fi di magazzino.',
            'Account operatore o QR di accesso generato dall’admin.',
          ],
          steps: [
            {
              title: 'Estrai e installa',
              detail: 'Scansiona il QR Android su questa pagina. Se scarica un .zip, estrailo, apri giggle.apk e consenti app sconosciute.',
            },
            {
              title: 'Accedi',
              detail: 'Inserisci credenziali o scansiona il QR di login da Desktop/ERP.',
              result: 'La home mostra operatore e magazzino in alto.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scansione e anti-duplicati',
          title: 'Scansione e blocco duplicati',
          lead: 'Premi direttamente il tasto fisico di scansione senza toccare il campo testo.',
          steps: [
            {
              title: 'Tasto hardware (consigliato)',
              detail: 'Premi il grilletto laterale o frontale su codici a barre e IMEI.',
            },
            {
              title: 'Fotocamera di riserva',
              detail: 'Tocca l’icona fotocamera per QR su schermo o etichette rovinate.',
            },
            {
              title: 'Segnali acustici',
              detail: 'Bip breve per lettura valida; avviso sonoro e blocco se duplicato.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Il tasto fisico non risponde?',
            body: 'Apri Scanner Settings sul PDA, attiva il servizio e imposta l’uscita su Broadcast o Tastiera.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Moduli principali',
          title: 'Moduli principali',
          lead: 'Apri il flusso del tuo reparto:',
          referenceTitle: 'Moduli',
          references: [
            {
              label: 'Ricerca IMEI / Giacenze / Da spedire',
              detail: 'Ubicazione, grado, stato, storico e ordini in attesa.',
            },
            {
              label: 'Inventario / Trasferimenti / Cross-Dock',
              detail: 'Scansione continua per ubicazione con controllo automatico.',
            },
            {
              label: 'Prenotazione / Imballo / Resi fornitore',
              detail: 'Picking ordini, verifica imballo e resi difettosi.',
            },
            {
              label: 'QA / Grado / Riparazioni / Etichette',
              detail: 'Aggiornamento in corsia e ristampa etichette IMEI al volo.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Bozze, log e aggiornamenti',
          title: 'Bozze locali, log e aggiornamenti',
          lead: 'Pensato per coperture Wi-Fi instabili.',
          steps: [
            {
              title: 'Bozze salvate in automatico',
              detail: 'Se cade il Wi-Fi o cambi app, le letture restano in bozza locale per riprendere dopo.',
            },
            {
              title: 'Copia log',
              detail: 'Profilo → Log di esecuzione (ultime 200 righe), poi Copia per l’assistenza.',
            },
            {
              title: 'Aggiornamento in-app',
              detail: 'Scarica la nuova release, verifica SHA-256 e firma, poi avvia l’installer.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Desktop (Senza login)',
      badge: 'Modalità senza login · macOS / Win / Linux',
      audience: 'Lettura USB, attivazione ed etichettatura locale',
      title: 'Manuale Desktop (Senza login)',
      intro: 'Senza account: lettura USB, attivazione/reset a lotti, push di Giggle Check, editor modelli e stampa etichette locale.',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. Installazione (macOS / Win / Linux)',
          title: 'Installazione (macOS / Windows / Linux)',
          lead: 'Scarica il pacchetto per il tuo sistema da questa pagina; le versioni successive si aggiornano dentro l’app.',
          steps: [
            {
              title: 'macOS (Apple Silicon / Intel)',
              detail: 'Controlla  → Informazioni su questo Mac: arm64 per chip Apple M, x86_64 per Intel. Apri il .dmg, trascina Giggle.app in Applicazioni e avvia (firmato e notarizzato).',
            },
            {
              title: 'Windows (Windows 10 / 11 64 bit)',
              detail: 'Esegui GiggleSetup.exe (o estrai lo ZIP portatile). Per leggere gli iPhone via USB, assicurati di avere i driver Apple Mobile Device (via iTunes o Apple Devices).',
            },
            {
              title: 'Linux (Ubuntu / Debian x86_64)',
              detail: 'Estrai lo ZIP e avvia ./giggle/giggle da terminale. Per l’USB iOS installa prima: sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd e verifica che usbmuxd sia attivo.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Aggiornamenti automatici',
            body: 'Verifica SHA-256 e auto-updater integrati gestiscono gli aggiornamenti in-app senza reinstallare manualmente.',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. Panoramica e modalità senza login',
          title: 'Panoramica e modalità senza login',
          lead: 'Giggle Desktop unisce lettura USB, attivazione/reset a lotti e stampa termica — pronto all’uso senza account interno.',
          steps: [
            {
              title: 'Apri senza login',
              detail: 'Clicca «Use without signing in» in basso a destra. Se ti servono solo iDevice o Activate & Reset, li apri già dalla barra in alto del login.',
            },
            {
              title: 'Lingua e schede',
              detail: '7 lingue e tema chiaro/scuro in alto. Tasto destro su una scheda aperta per chiudere le altre o tutte. Chiudi le schede aperte prima di chiudere la finestra.',
            },
          ],
          referenceTitle: 'Cosa include la modalità senza login',
          references: [
            {
              label: 'Incluso',
              detail: 'Barra alta: iDevice, Activate & Reset. Barra laterale: Stampa etichette, Editor modelli, Mappatura modelli, Mappatura colori, Impostazioni, Log.',
            },
            {
              label: 'Escluso',
              detail: 'Nessun inventario ERP interno, nessuna coda di stampa online e nessun codice prodotto interno.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. Lettura USB (iDevice)',
          title: 'Lettura USB (iDevice)',
          lead: 'Collega il cavo: i parametri si caricano a fasi in automatico.',
          steps: [
            {
              title: 'Collega e autorizza',
              detail: 'Usa un cavo dati, tocca «Autorizza» su iPhone e inserisci il codice. Compaiono modello, capacità, colore, UDID, IMEI/IMEI2, seriale, iOS, salute batteria e cicli.',
            },
            {
              title: 'Dettagli e JSON grezzo',
              detail: 'Clicca «Vedi dettagli» per ECID, stato carrello SIM, baseband e seriali componenti (scheda madre, fotocamere, schermo), con vista JSON o apertura nell’editor di testo.',
            },
            {
              title: 'Azioni rapide',
              detail: 'Da ogni scheda puoi cliccare Attiva o Ripristina per passare al pannello a lotti con il telefono già selezionato.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Dispositivo non rilevato?',
            body: 'Verifica che il cavo supporti i dati. Su Windows installa i driver Apple Mobile Device; su Linux avvia usbmuxd. Clicca Aggiorna o ricollega e conferma «Autorizza».',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. Attivazione, reset e report',
          title: 'Attivazione a lotti, reset e ricerca report',
          lead: 'Fino a 8 telefoni in parallelo, contatori ora/giorno e archivio Excel locale automatico.',
          steps: [
            {
              title: 'Imposta il lotto',
              detail: 'Scegli lingua dispositivo (8 opzioni), numero lotto (salvato in auto_activate/AAAA-MM-GG-lotto.xlsx) e Wi-Fi + password.',
            },
            {
              title: 'Automazioni disponibili',
              detail: 'Attiva al bisogno: Auto-activate (salta la configurazione iniziale; segnala subito il blocco iCloud), Auto-send Wi-Fi, Auto-install app (installa Giggle Check via USB e invia piano QC + dati telefono) o Spegni dopo attivazione.',
            },
            {
              title: 'Note per scheda e Inizializza',
              detail: 'Su ogni scheda puoi impostare Grado, N° telefono, Nota e Stampare etichetta. Se Giggle Check è già installato, clicca Inizializza in basso per inviare piano e dati aggiornati senza reinstallare.',
            },
            {
              title: 'Reset e ricerca report QA',
              detail: 'Scheda «Reset devices» per cancellazione a lotti (mantiene eSIM; opzione Auto-reset). «Search inspection reports» cerca per IMEI o aggiorna in blocco i file auto_activate/*.xlsx.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Connessione Internet',
            body: 'Attivazione (server Apple), installazione Giggle Check, piani e ricerca report richiedono rete. Reset puro e lettura USB lavorano offline.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. Stampante, modelli ed etichette',
          title: 'Stampante, modelli e stampa locale',
          lead: 'Stampa con dati USB live e la tabella locale device_mapping.xlsx. Configura stampante e modello una volta sola.',
          steps: [
            {
              title: '1) Stampante e DPI',
              detail: 'In Impostazioni scegli stampante termica e DPI (203 / 300, salvati per singola stampante). Su macOS usa «Installa / ripara driver stampante» (Deli DL-888D-PRO / DL-888B / DL-760DW o TSPL generico).',
            },
            {
              title: '2) Editor modelli',
              detail: 'Imposta formato (mm) e margini, poi trascina tra 40 campi integrati (barcode/QR IMEI e S/N, modello, colore, batteria, cicli, tabella difetti, icone CE/WEEE/Triman). Supporta più pagine e testi/tabelle/immagini personalizzati.',
            },
            {
              title: '3) Stampa live o da Excel',
              detail: 'In Stampa etichette collega il telefono, verifica o ritocca l’anteprima a destra e stampa. A sinistra hai auto-stampa, auto-attivazione, auto-cancellazione, auto-spegnimento e soglia batteria; incluso export/import Excel a lotti.',
            },
            {
              title: 'Mappature e log',
              detail: 'Controlla Mappatura modelli/colori (Aggiorna per sincronizzare la tabella). In caso di errori USB o stampa, copia i dettagli dai Log.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Stampa 1 etichetta di prova prima del lotto',
            body: 'I modelli non presenti in tabella stampano il testo USB grezzo. Dopo cambi carta o modello, fai sempre 1 prova prima di attivare l’auto-stampa.',
          },
        },
      ],
    },
  },
}
