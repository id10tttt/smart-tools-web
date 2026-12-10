import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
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
          navTitle: '1. Installazione e permessi',
          title: 'Installazione e permessi iniziali',
          lead: 'Concedi i 3 permessi al primo avvio per iniziare subito il test.',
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
          ],
          callout: {
            tone: 'warning',
            title: 'Hai premuto «Non consentire» per errore?',
            body: 'Apri Impostazioni iPhone → Giggle Check, riattiva il permesso e ripeti il test.',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. Impostazioni e piani QC',
          title: 'Impostazioni e piani QC (Settings)',
          lead: 'Apri la scheda Settings in basso per piani, voci attive, gradi consentiti e URL di invio.',
          steps: [
            {
              title: 'Tema e lingua',
              detail: 'Tema chiaro/scuro/sistema e 6 lingue di interfaccia senza cambiare la lingua di iOS.',
            },
            {
              title: 'Piani e voci di ispezione',
              detail: 'Inspection Plans scarica piani online o riceve il push USB da Desktop. Inspection Items attiva/disattiva le 43 voci per gruppi collegati (Fotocamera+Qualità, Audio+Qualità, 3 microfoni).',
            },
            {
              title: 'Gradi consentiti e invio',
              detail: 'Allowed Grades (A+ / A / A2 / B / C), Upload URL (HTTP/HTTPS) e Automatic Upload (attivo di default). Phone Information mostra IMEI, seriale e batteria sincronizzati da Desktop.',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. Avanzamento e navigazione',
          title: 'Avanzamento e navigazione',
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
          navTitle: '4. Test hardware e criteri',
          title: 'Test hardware e criteri Pass/Fail (37)',
          lead: 'Copre 37 test hardware (le voci attive dipendono dal piano applicato; i modelli senza teleobiettivo saltano quelle 2). Criteri:',
          referenceTitle: 'Categorie e criteri di idoneità',
          references: [
            {
              label: 'Rete, SIM e NFC (5)',
              detail: 'Wi-Fi/Bluetooth passano in automatico. SIM Reader testa chiamata (Failed se assenza segnale o SIM non letta). SIM Remove conferma estrazione (solo eSIM saltato). NFC passa su tag.',
            },
            {
              label: 'Display e touch (3)',
              detail: 'LCD (bianco/rosso/verde/blu): Passed se uniforme senza pixel bruciati, macchie, ingiallimento, burn-in o sfarfallio. Vetro: graffi su nero. Touch: passa senza zone morte.',
            },
            {
              label: 'Tasti, vibrazione e flash (6)',
              detail: 'Accensione + Vol+ (screenshot approva entrambi); Vol- e Azione/Silenzioso passano alla pressione. Passed se clic netto, vibrazione pulita e flash uniforme; Failed se bloccato, debole o muto.',
            },
            {
              label: 'Biometria e sensori (6)',
              detail: 'TrueDepth (Face ID) passa nel riquadro (nessun Passed manuale). Accelerometro/giroscopio: 3 bordi. Bussola, prossimità e rotazione: risposta fluida.',
            },
            {
              label: 'Audio e 3 microfoni (7)',
              detail: 'Altoparlante, capsula e 3 microfoni sbloccano Passed dopo riproduzione/registrazione. Passed se chiaro e nitido; Failed se muto, basso, gracchiante o rumoroso.',
            },
            {
              label: 'Fotocamere e video (10)',
              detail: 'Anteriore/Posteriore/Ultra-grandangolo/Teleobiettivo aprono verifica qualità; video sbloccano Passed dopo >1 s. Passed se nitido, messa a fuoco rapida, colori fedeli e audio sincrono; Failed per macchie/polvere, aloni d’acqua, condensa, tremolio, sfocatura, schermo nero o dominanti.',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. Estetica, batteria e grado',
          title: 'Estetica, batteria e grado (6)',
          lead: 'Spunta eventuali difetti direttamente in pagina: selezionandone uno, Passed si disattiva per confermare con Failed.',
          referenceTitle: 'Punti di controllo',
          references: [
            {
              label: 'Schermo (Screen)',
              detail: 'Passed se vetro integro e aderente; spunta vetro danneggiato, lucidatura, schermo gonfio o sollevato.',
            },
            {
              label: 'Scocca e retro (Frame and back)',
              detail: 'Passed se originale e pulito; spunta riverniciatura, scocca sostituita, retro sollevato, ammaccature/scrostature o graffi.',
            },
            {
              label: 'Lenti e porte (2)',
              detail: 'Passed se anelli e porta sono integri; spunta anello riverniciato, usura porta di ricarica o retina danneggiata.',
            },
            {
              label: 'Batteria (Battery)',
              detail: 'Mostra salute % e cicli sincronizzati da Desktop in alto. Passed se entro soglia e carica regolare; spunta salute bassa, >800 cicli, problemi ricarica/wireless, batteria gonfia, surriscaldamento o riavvii.',
            },
            {
              label: 'Grado estetico (Appearance grade)',
              detail: 'Seleziona il grado finale tra le opzioni consentite (A+ / A / A2 / B / C) e tocca Passed.',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. Report, invio ed export',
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
          navTitle: '4. Attivazione a lotti e Init',
          title: 'Attivazione a lotti e inizializzazione',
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
          ],
          directoryGuide: {
            title: 'Cartella Excel di attivazione automatica e come trovarla per OS',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: 'Apri Finder → Vai → Vai alla cartella…, incolla il percorso sopra e premi Invio.',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: 'Percorso completo: C:\\Users\\<Utente>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: 'Premi Win + R, incolla il percorso sopra e premi Invio (oppure incollalo nella barra di Esplora file).',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: 'Oppure $XDG_DATA_HOME/Giggle/auto_activate/ se $XDG_DATA_HOME è impostata',
                shortcut: 'Ctrl + H',
                howToOpen: 'Premi Ctrl + H nel file manager per mostrare le cartelle nascoste, oppure esegui xdg-open ~/.local/share/Giggle/auto_activate.',
              },
            ],
            namingLabel: 'Nome file e cartella personalizzata',
            namingDetail: 'Salvato come AAAA-MM-GG.xlsx (es. 2026-12-10.xlsx) senza lotto, oppure AAAA-MM-GG-<lotto>.xlsx con numero lotto. Se hai cambiato la directory dati in Impostazioni, apri la sottocartella auto_activate in quel percorso.',
          },
          sampleTable: {
            title: 'Esempio di file Excel generato (scorri in orizzontale per tutte le 19 colonne)',
            subtitle: 'Ogni dispositivo attivato o letto aggiunge una riga nel foglio Records con specifiche, salute/cicli batteria, timestamp e DeviceInfo JSON completo (clicca «JSON» nell’ultima cella per espandere e copiare).',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: 'Internet richiesto',
            body: 'Attivazione (server Apple), installazione di Giggle Check e download dei piani richiedono rete.',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. Reset a lotti (Cancella)',
          title: 'Reset dispositivi a lotti (Reset)',
          lead: 'Nella scheda «Reset devices» di Activate & Reset puoi inizializzare gli iPhone in blocco anche offline.',
          steps: [
            {
              title: 'Reset manuale',
              detail: 'Seleziona i dispositivi (o Seleziona tutto), clicca «Reset Selected» e conferma. Di default il piano eSIM viene mantenuto.',
            },
            {
              title: 'Modalità Auto-reset',
              detail: 'Attivando «Auto-reset», ogni dispositivo collegato viene cancellato automaticamente (esclusivo rispetto alle opzioni auto di attivazione).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Operazione irreversibile',
            body: 'Prima di attivare Auto-reset assicurati che su quella postazione non vengano collegati telefoni con dati da conservare.',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. Ricerca report QA',
          title: 'Ricerca report QA e compilazione Excel',
          lead: 'Clicca «Search inspection reports» in basso in Activate & Reset per cercare per IMEI o aggiornare file Excel.',
          steps: [
            {
              title: 'Ricerca per IMEI',
              detail: 'Inserisci un IMEI a 15 cifre: il seriale viene letto da auto_activate/*.xlsx (o chiesto manualmente) e mostra grado, nota, orario e dettagli.',
            },
            {
              title: 'Compilazione Excel a lotti',
              detail: 'Seleziona uno o più auto_activate/*.xlsx (con sovrascrittura opzionale) per scrivere 6 colonne QA (grado, nota, report, data, JSON) in *-质检查询.xlsx.',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. Stampante e impostazioni',
          title: 'Stampante e impostazioni (Settings)',
          lead: 'Apri Impostazioni a sinistra per configurare stampante termica, DPI e modello predefinito.',
          steps: [
            {
              title: 'Stampante e DPI dedicato',
              detail: 'Scegli stampante predefinita e DPI (203 / 300), salvabili per singola stampante. Supporta anche credenziali per stampanti di rete.',
            },
            {
              title: 'Driver in un clic (macOS)',
              detail: 'Clicca «Installa / ripara driver stampante» per rilevare stampanti USB Deli (DL-888D-PRO / DL-888B / DL-760DW) o TSPL generico.',
            },
            {
              title: 'Opzioni postazione',
              detail: 'Modello predefinito, auto-stampa, auto-spegnimento, soglia batteria, arrotondamento salute, modalità lettura, font e cartella dati.',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. Editor modelli',
          title: 'Editor visivo modelli (Template editor)',
          lead: 'Apri Editor modelli a sinistra per impaginare etichette in millimetri esatti.',
          steps: [
            {
              title: 'Formato e multipagina',
              detail: 'Larghezza/altezza (mm, default 40×30), margini e DPI (scala proporzionalmente). Supporta più pagine e riga a piè di pagina.',
            },
            {
              title: '40 campi e icone integrati',
              detail: 'Barcode/QR IMEI e S/N, QR dati telefono, modello/colore/regione, batteria/cicli, tabella difetti e icone CE / WEEE / Triman.',
            },
            {
              title: 'Blocchi personalizzati',
              detail: 'Aggiungi testo, barcode, QR, immagine o tabella libera; allineamento multiplo, stili, bordi e salvataggio in JSON.',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. Stampa e lotti Excel',
          title: 'Stampa locale e lotti Excel (Label printing)',
          lead: 'Apri Stampa etichette a sinistra per stampare da USB live o da file Excel.',
          steps: [
            {
              title: 'Anteprima live e stampa',
              detail: 'Collega l’iPhone: campi modificabili a sinistra, anteprima interattiva a destra (trascina, ridimensiona, doppio clic) e clicca Stampa.',
            },
            {
              title: 'Automazioni e azioni rapide',
              detail: 'A sinistra: auto-stampa, auto-attivazione, auto-cancellazione, auto-spegnimento e soglia batteria; sotto trovi Spegni / Attiva / Cancella.',
            },
            {
              title: 'Stampa Excel a lotti',
              detail: 'Clicca Esporta modello, compila le righe e importa con Seleziona file lotto per stampare in sequenza.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Stampa 1 etichetta di prova prima del lotto',
            body: 'I modelli non presenti in tabella stampano il testo USB grezzo. Dopo cambi carta o modello, fai sempre 1 prova prima di attivare l’auto-stampa.',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. Mappatura modelli / colori',
          title: 'Mappatura modelli e colori',
          lead: 'La modalità senza login usa device_mapping.xlsx per tradurre i codici grezzi in modelli, capacità e colori leggibili.',
          steps: [
            {
              title: 'Filtra e verifica',
              detail: 'Apri Mappatura modelli o Mappatura colori a sinistra per filtrare per modello, capacità, SKU o colore.',
            },
            {
              title: 'Aggiorna tabella',
              detail: 'Clicca Aggiorna per sincronizzare dal server con merge a 3 vie (mantiene le modifiche locali).',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. Log di esecuzione',
          title: 'Log di esecuzione (Logs)',
          lead: 'Apri Log a sinistra per seguire in diretta l’output di USB, attivazione e stampa.',
          steps: [
            {
              title: 'Consulta e copia',
              detail: 'Carica le ultime 400 righe (fino a 5.000) con scorrimento automatico, copia selezione / tasto destro per l’assistenza e Pulisci.',
            },
          ],
        },
      ],
    },
  },
}
