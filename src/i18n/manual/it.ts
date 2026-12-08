import type { ManualTranslation } from './types'

export const itManual: ManualTranslation = {
  navLabel: 'Manuale d’uso',
  eyebrow: 'Manuale per nuovi utenti',
  title: 'Manuale operativo iniziale Giggle',
  subtitle: 'Guida passo passo per chi utilizza Giggle per la prima volta: configurazione, permessi, flussi quotidiani e risoluzione rapida.',
  tocTitle: 'Capitoli',
  prerequisitesTitle: 'Prima di iniziare',
  expectedResultLabel: 'Risultato atteso',
  prevChapter: 'Precedente',
  nextChapter: 'Successivo',
  chapterPrefix: 'Cap.',
  books: {
    ios: {
      tabLabel: 'Ispezione iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Per gli operatori QA al primo utilizzo su iPhone / iPad',
      title: 'Manuale controllo qualità iOS',
      intro: 'Giggle Check guida ogni test hardware, display, audio ed estetico passo dopo passo fino all’esportazione del report.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Primo avvio e permessi',
          title: 'Primo avvio e permessi di sistema',
          lead: 'Consenti i permessi hardware al primo avvio per eseguire tutti i test senza interruzioni.',
          prerequisites: [
            'iOS 16 o successivo con almeno il 20% di batteria.',
            'Wi-Fi connesso e Bluetooth attivo per superare i primi controlli.',
            'SIM di test inserita se è richiesto il controllo rete cellulare.',
          ],
          steps: [
            {
              title: 'Installare da App Store e avviare',
              detail: 'Scarica Giggle Check con un Apple ID fuori dalla Cina continentale e apri l’app.',
              result: 'L’app parte automaticamente dal test Wi-Fi.',
            },
            {
              title: 'Consentire accesso ai sensori',
              detail: 'Tocca «Consenti» per Fotocamera, Microfono, Bluetooth, Rete locale e Face ID.',
              result: 'Tutti i moduli hardware risultano pronti all’uso.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Hai premuto «Non consentire» per errore?',
            body: 'Apri Impostazioni iOS → Giggle Check, riattiva Fotocamera, Microfono e Bluetooth e ripeti il test.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigazione e avanzamento',
          title: 'Navigazione e controllo stato',
          lead: 'Le verifiche avanzano in sequenza e il menu in alto a sinistra consente di saltare o ripetere ogni voce.',
          steps: [
            {
              title: 'Avanzamento automatico',
              detail: 'Al completamento di ogni test (automatico o tramite Passed / Failed) l’app passa al passaggio successivo.',
            },
            {
              title: 'Scorrimento laterale o frecce in alto',
              detail: 'Scorri a sinistra o a destra per passare al test precedente o successivo, oppure tocca le frecce (< / >) accanto al titolo in alto.',
            },
            {
              title: 'Menu di stato',
              detail: 'Apri il menu in alto a sinistra per controllare Superato / Fallito / Saltato / In attesa e aprire subito qualsiasi voce.',
            },
            {
              title: 'Ripeti, salta e inserisci note',
              detail: 'Usa «Retest» o «Skip» in alto a destra quando serve. Inserisci note in basso o seleziona i difetti specifici in caso di Failed.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. Elenco completo (43 test)',
          title: 'Elenco completo dei test (43 voci)',
          lead: 'Giggle Check integra 43 controlli in 8 categorie (attivabili in Settings → Inspection Items). Le schermate sotto sono solo alcuni esempi:',
          referenceTitle: 'Tutti i test per categoria (43)',
          references: [
            {
              label: 'Connettività e wireless (5)',
              detail: 'Wi-Fi, Bluetooth, lettura SIM, rimozione SIM e test NFC (NFC / NDEF).',
            },
            {
              label: 'Display e touchscreen (3)',
              detail: 'Colori LCD, stato del vetro (schermo nero) e touchscreen (bordi e diagonali).',
            },
            {
              label: 'Tasti, vibrazione e torcia (6)',
              detail: 'Accensione, volume +, volume -, tasto Azione / silenzioso, vibrazione e torcia.',
            },
            {
              label: 'Biometria e sensori (6)',
              detail: 'Face ID, sensore di prossimità, accelerometro, giroscopio, rotazione schermo e bussola.',
            },
            {
              label: 'Audio e 3 microfoni (7)',
              detail: 'Altoparlante, capsula, qualità altoparlante, qualità capsula, microfono inferiore, posteriore e anteriore.',
            },
            {
              label: '4 fotocamere e controllo qualità (8)',
              detail: 'Anteriore e qualità, posteriore e qualità, ultra-grandangolare e qualità, teleobiettivo e qualità.',
            },
            {
              label: 'Registrazione video (2)',
              detail: 'Video anteriore (Front Video) e video posteriore (Rear Video).',
            },
            {
              label: 'Estetica e valutazione (6)',
              detail: 'Schermo, cornice e retro, lenti, porte e tasti, batteria e grado estetico (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Salvataggio ed esportazione',
          title: 'Salvataggio locale ed export report',
          lead: 'I dati vengono salvati localmente in tempo reale.',
          steps: [
            {
              title: 'Controllare il riepilogo',
              detail: 'Verifica che non restino controlli obbligatori in attesa.',
            },
            {
              title: 'Esportare il report',
              detail: 'Tocca Esporta per condividere tramite AirDrop, File o il foglio di condivisione iOS.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Utilizzo offline',
            body: 'Eccetto il controllo Internet Wi-Fi, tutti i test funzionano offline e restano salvati localmente.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'PDA Android',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Per gli operatori di magazzino al primo utilizzo su PDA Android',
      title: 'Manuale operativo PDA Android',
      intro: 'Progettato per palmari scanner Android: ricevimento, inventario, trasferimenti, imballo e controllo qualità.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Installazione e accesso',
          title: 'Prima installazione e login',
          lead: 'Installa l’app su un nuovo PDA ed effettua l’accesso al magazzino.',
          prerequisites: [
            'Android 8.0 (API 26) o superiore connesso al Wi-Fi di magazzino.',
            'Account operatore o QR code di accesso fornito dall’amministratore.',
          ],
          steps: [
            {
              title: 'Installare il pacchetto',
              detail: 'Scansiona il QR Android di questa pagina. Se scarica un .zip, estrailo e installa giggle.apk (consenti origini sconosciute).',
            },
            {
              title: 'Accedere',
              detail: 'Inserisci credenziali o scansiona il ticket QR.',
              result: 'Si apre la home con operatore e magazzino attivo.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scansione e avvisi duplicati',
          title: 'Modalità di scansione e feedback',
          lead: 'Usa il tasto fisico scanner e i segnali acustici per evitare errori su grandi volumi.',
          steps: [
            {
              title: 'Tasto scanner fisico (consigliato)',
              detail: 'Premi direttamente il grilletto del PDA senza toccare il campo testo.',
            },
            {
              title: 'Scansione da fotocamera',
              detail: 'Usa l’icona fotocamera per QR su schermo o etichette danneggiate.',
            },
            {
              title: 'Avvisi duplicati',
              detail: 'Un bip breve conferma la lettura; un suono dedicato segnala codici già acquisiti.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Il tasto scanner non risponde?',
            body: 'Verifica nelle impostazioni Scanner del PDA che il servizio sia attivo in modalità Broadcast.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Moduli di magazzino',
          title: 'Riferimento moduli PDA',
          lead: 'Scegli il modulo in base al tuo ruolo operativo:',
          referenceTitle: 'Moduli disponibili',
          references: [
            {
              label: 'Ricerca IMEI / Giacenze / Spedizioni in attesa',
              detail: 'Consulta posizione, grado, storico movimenti e ordini pronti alla spedizione.',
            },
            {
              label: 'Inventario / Trasferimento / Cross-Dock',
              detail: 'Seleziona l’ubicazione e scansiona in serie per conteggi o spostamenti.',
            },
            {
              label: 'Prenotazione / Imballo / Reso fornitore',
              detail: 'Prepara e imballa ordini clienti o gestisci resi verso fornitori.',
            },
            {
              label: 'Qualità / Valutazione / Riparazione / Stampa',
              detail: 'Registra esiti QA, gradi e riparazioni e stampa etichette IMEI.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Bozze, log e aggiornamenti',
          title: 'Bozze locali, log e aggiornamenti in-app',
          lead: 'Protezione contro cali di Wi-Fi e diagnostica immediata sul campo.',
          steps: [
            {
              title: 'Salvataggio bozze automatico',
              detail: 'Le scansioni non inviate vengono salvate in locale per riprendere senza perdite.',
            },
            {
              title: 'Copiare i log',
              detail: 'Apri «Profilo → Log» per consultare o copiare gli ultimi 200 eventi.',
            },
            {
              title: 'Aggiornamenti verificati',
              detail: 'L’app scarica, verifica SHA-256 e firma e apre l’installer Android.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Desktop (Senza login)',
      badge: 'Modalità senza login · macOS / Win / Linux',
      audience: 'Per chi utilizza il client desktop per la prima volta senza account aziendale',
      title: 'Manuale Desktop (Modalità senza login)',
      intro: 'Questo manuale copre esclusivamente la modalità «Usa senza accesso»: lettura USB iDevice, attivazione/reset e stampa etichette locale.',
      chapters: [
        {
          id: 'desktop-entry',
          navTitle: '1. Accesso senza login e ambito',
          title: 'Avviare la finestra strumenti senza login',
          lead: 'Accedi subito agli strumenti locali senza account o server aziendale.',
          prerequisites: [
            'macOS: sposta Giggle.app in Applicazioni; Windows: esegui GiggleSetup.exe; Linux: estrai e avvia ./giggle/giggle.',
            'Su Linux installa libimobiledevice e usbmuxd per il collegamento USB.',
          ],
          steps: [
            {
              title: 'Fare clic su «Usa senza accesso»',
              detail: 'Nella schermata di login ignora i campi account e fai clic su «Usa senza accesso».',
              result: 'Si apre la finestra autonoma degli strumenti locali.',
            },
          ],
          referenceTitle: 'Ambito della modalità senza login',
          references: [
            {
              label: 'Funzioni incluse',
              detail: 'Lettura USB iDevice, Attivazione e reset, Stampa locale, Modelli, Impostazioni e Log.',
            },
            {
              label: 'Funzioni interne escluse',
              detail: 'Non interroga giacenze interne, non scarica code di stampa online e non genera codici prodotto interni.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '2. Collegamento USB e iDevice',
          title: 'Collegare dispositivi USB (iDevice)',
          lead: 'Leggi le specifiche in tempo reale tramite USB con le tabelle modello/colore integrate.',
          steps: [
            {
              title: 'Collegare il cavo dati e autorizzare',
              detail: 'Collega il dispositivo iOS con un cavo USB dati e tocca «Autorizza questo computer» sul telefono.',
            },
            {
              title: 'Verificare i dati letti',
              detail: 'Controlla modello, capacità, colore, numero di serie, IMEI e batteria in iDevice.',
              result: 'I modelli riconosciuti mostrano il nome completo; i modelli sconosciuti mantengono i valori diretti.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Dispositivo non rilevato?',
            body: 'Verifica che il cavo supporti i dati, i driver Apple su Windows o il servizio usbmuxd su Linux, quindi ricollega.',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '3. Attivazione e ripristino',
          title: 'Eseguire attivazione o ripristino',
          lead: 'Inizializza o ripristina i dispositivi collegati dalla postazione.',
          steps: [
            {
              title: 'Avviare la procedura',
              detail: 'Seleziona i dispositivi in «Attivazione e reset» e mantieni il cavo collegato fino al termine.',
              result: 'Lo stato si aggiorna in diretta e viene salvato nei log locali.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Connessione Internet per l’attivazione',
            body: 'Anche senza server interni, l’attivazione Apple richiede una connessione Internet sul computer.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '4. Stampante, modelli e stampa',
          title: 'Configurare stampante e stampare in locale',
          lead: 'Bastano due impostazioni iniziali per stampare etichette dai dati USB.',
          steps: [
            {
              title: 'Passo 1: Selezionare la stampante in Impostazioni',
              detail: 'Scegli la stampante termica installata, verifica il formato carta e salva.',
            },
            {
              title: 'Passo 2: Configurare i campi in Modelli',
              detail: 'Seleziona i campi da stampare (modello, capacità, colore, barcode IMEI, SN) e salva.',
            },
            {
              title: 'Passo 3: Anteprima e stampa',
              detail: 'In Stampa seleziona il dispositivo, controlla l’anteprima e fai clic su Stampa.',
              result: 'L’etichetta viene stampata subito e registrata nei Log.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Stampa sempre 1 etichetta di prova',
            body: 'La modalità senza login non genera codici prodotto interni. Verifica anteprima e allineamento prima di stampare in serie.',
          },
        },
      ],
    },
  },
}
