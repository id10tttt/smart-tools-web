import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
import type { ManualTranslation } from './types'

export const frManual: ManualTranslation = {
  navLabel: 'Manuel',
  eyebrow: 'Manuel d’utilisation',
  title: 'Manuel Giggle',
  subtitle: 'Installation, usage quotidien et dépannage par appareil. Court et direct.',
  tocTitle: 'Chapitres',
  prerequisitesTitle: 'Prérequis',
  expectedResultLabel: 'Résultat',
  prevChapter: 'Précédent',
  nextChapter: 'Suivant',
  chapterPrefix: 'Ch.',
  books: {
    ios: {
      tabLabel: 'Test iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Testeurs QA iPhone',
      title: 'Manuel de test iOS',
      intro: '43 contrôles matériels et esthétiques avec enchaînement automatique, synchro USB depuis Desktop, mode hors ligne et envoi auto.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Installation et accès',
          title: 'Installation et autorisations',
          lead: 'Autorisez les 3 accès au démarrage pour lancer immédiatement le contrôle.',
          prerequisites: [
            'iOS 16+, batterie recommandée ≥ 20 %.',
            'Wi-Fi connecté et Bluetooth activé ; insérez une SIM de test si nécessaire.',
          ],
          steps: [
            {
              title: 'Installer l’app',
              detail: 'Téléchargez Giggle Check sur un App Store hors Chine continentale, ou laissez Giggle Desktop l’installer via USB (les infos appareil et le plan QC sont poussés automatiquement).',
            },
            {
              title: 'Autoriser les accès',
              detail: 'Au premier lancement, acceptez Bluetooth, Appareil photo et Micro.',
              result: 'L’app ouvre directement le premier test (Wi-Fi).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Autorisation refusée par erreur ?',
            body: 'Ouvrez Réglages iPhone → Giggle Check, réactivez l’accès voulu puis relancez le test.',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. Réglages et plans QC',
          title: 'Réglages et plans QC (Settings)',
          lead: 'Onglet Settings en bas pour régler plans, tests actifs, grades autorisés et URL d’envoi.',
          steps: [
            {
              title: 'Thème et langue',
              detail: 'Mode clair/sombre/système et 6 langues d’interface sans modifier la langue iOS.',
            },
            {
              title: 'Plans et éléments de test',
              detail: 'Inspection Plans charge un plan en ligne ou reçoit le push USB de Desktop. Inspection Items active/désactive les 43 tests par groupe lié (Caméra+Qualité, Audio+Qualité, 3 micros).',
            },
            {
              title: 'Grades autorisés et envoi',
              detail: 'Allowed Grades (A+ / A / A2 / B / C), Upload URL (HTTP/HTTPS) et Automatic Upload (actif par défaut). Phone Information affiche IMEI, série et batterie synchronisés depuis Desktop.',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. Progression et navigation',
          title: 'Progression et navigation',
          lead: 'À l’ouverture, l’app reprend au prochain test en attente et passe automatiquement au suivant.',
          steps: [
            {
              title: 'Écran Test Progress',
              detail: 'Affiche modèle, capacité et progression. Resume reprend, Retest efface tout pour recommencer. Touchez un test en attente pour l’ouvrir, un test fait pour le refaire, ou appuyez longuement pour Skip.',
            },
            {
              title: 'Changer de test sans erreur',
              detail: 'Glissez à gauche/droite ou touchez < / > en haut ; le menu en haut à gauche ramène à la liste. Glisser sur un test déjà noté l’affiche en lecture seule pour éviter tout écrasement.',
            },
            {
              title: 'Retest et Skip',
              detail: 'Boutons Retest et Skip en haut à droite. Les tests liés (Power + Vol+, Caméra + Qualité, Audio + Qualité) se relancent ensemble.',
            },
            {
              title: 'Remarques et échecs (Failed)',
              detail: 'Le champ « Enter remarks... » garde votre brouillon si vous changez de page. Sur un test matériel, Failed ouvre « Quality issues » : cochez au moins un défaut ou saisissez une note pour valider. Sur les 5 tests esthétiques, les cases sont directement sur la page.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '4. Tests matériels et critères',
          title: 'Tests matériels et critères Pass/Fail (37)',
          lead: 'Couvre 37 tests matériels (les tests actifs dépendent du plan choisi ; les modèles sans téléobjectif ignorent ces 2 tests). Critères :',
          referenceTitle: 'Catégories et critères de validation',
          references: [
            {
              label: 'Réseau, SIM et NFC (5)',
              detail: 'Wi-Fi/Bluetooth auto-validés. SIM Reader teste un appel (Failed si pas de signal ou SIM non lue). SIM Remove confirme le retrait (eSIM seul ignoré). NFC auto-validé au tag.',
            },
            {
              label: 'Écran et tactile (3)',
              detail: 'LCD (blanc/rouge/vert/bleu) : Passed si uniforme sans pixels morts, taches, jaunissement, brûlure ou scintillement. Verre : rayures sur fond noir. Tactile : auto-validé sans zone morte.',
            },
            {
              label: 'Boutons, vibreur et flash (6)',
              detail: 'Power + Vol+ (capture d’écran valide les deux) ; Vol- et Action/Silence auto-validés. Passed si clic franc, vibration nette et flash homogène ; Failed si bloqué, mou, faible ou muet.',
            },
            {
              label: 'Biométrie et capteurs (6)',
              detail: 'TrueDepth (Face ID) auto-validé dans le cadre (pas de Passed manuel). Accéléromètre/gyroscope : 3 bords. Boussole, proximité et rotation : réponse fluide.',
            },
            {
              label: 'Audio et 3 micros (7)',
              detail: 'Haut-parleur, écouteur et 3 micros débloquent Passed après lecture/enregistrement. Passed si clair et fort ; Failed si muet, faible, grésillement ou saturation.',
            },
            {
              label: 'Caméras et vidéo (10)',
              detail: 'Avant/Arrière/Ultra grand-angle/Téléobjectif passent à la revue qualité ; vidéos débloquent Passed après >1 s. Passed si net, mise au point rapide, couleurs justes et son synchro ; Failed en cas de taches/poussières, traces d’eau, buée, tremblement, flou, écran noir ou dérive couleur.',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. Esthétique, batterie et grade',
          title: 'Esthétique, batterie et grade (6)',
          lead: 'Cochez tout défaut directement sur l’écran : dès qu’une case est cochée, Passed se désactive pour valider en Failed.',
          referenceTitle: 'Points de contrôle',
          references: [
            {
              label: 'Écran (Screen)',
              detail: 'Passed si vitre intacte et bien plaquée ; cochez vitre abîmée, polissage, écran bombé ou décollé.',
            },
            {
              label: 'Châssis et dos (Frame and back)',
              detail: 'Passed si d’origine et propre ; cochez repeinture, châssis remplacé, dos décollé, chocs/éclats ou rayures.',
            },
            {
              label: 'Lentilles et ports (2)',
              detail: 'Passed si bagues et port intacts ; cochez bague repeinte, port de charge usé ou grille endommagée.',
            },
            {
              label: 'Batterie (Battery)',
              detail: 'Affiche santé % et cycles synchronisés depuis Desktop en haut. Passed si conforme et charge normale ; cochez santé insuffisante, >800 cycles, défaut charge/sans fil, gonflement, surchauffe ou redémarrages.',
            },
            {
              label: 'Grade esthétique (Appearance grade)',
              detail: 'Sélectionnez le grade final parmi les options autorisées (A+ / A / A2 / B / C) puis validez Passed.',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. Rapport, envoi et export',
          title: 'Rapport, envoi et export JSON',
          lead: 'Chaque résultat est enregistré localement en temps réel — verrouiller l’écran ne fait rien perdre.',
          steps: [
            {
              title: 'View Report',
              detail: 'Une fois tout terminé, View Report et Upload Report apparaissent en bas. Les éléments Failed sont affichés en tête ; dépliez l’en-tête pour vérifier IMEI, n° de série, batterie et cycles.',
            },
            {
              title: 'Envoi auto et manuel',
              detail: 'Avec Automatic Upload activé, le rapport part en POST vers votre Upload URL dès la fin. Hors ligne, il reste en file d’attente locale et repart automatiquement dès le retour réseau.',
            },
            {
              title: 'Export JSON',
              detail: 'En bas du rapport : aperçu plein écran, Copier JSON, Partager / AirDrop JSON et View Payload (corps brut envoyé).',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Fonctionne hors ligne',
            body: 'Tout sauf le test Wi-Fi et l’envoi fonctionne sans réseau ; les rapports en attente s’envoient dès que le téléphone se reconnecte.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Réception, inventaire et expédition',
      title: 'Manuel Android PDA',
      intro: 'Scan via gâchette matérielle ou caméra pour réception, inventaire, transfert, emballage et étiquetage terrain.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Installation et connexion',
          title: 'Installation et connexion',
          lead: 'Installez l’APK puis connectez-vous pour accéder à l’entrepôt.',
          prerequisites: [
            'Android 8.0+ connecté au Wi-Fi entrepôt.',
            'Compte opérateur ou QR de connexion fourni par l’admin.',
          ],
          steps: [
            {
              title: 'Décompresser et installer',
              detail: 'Scannez le QR Android de cette page. Si c’est un .zip, décompressez-le, lancez giggle.apk et autorisez les sources inconnues.',
            },
            {
              title: 'Se connecter',
              detail: 'Saisissez vos identifiants ou scannez le QR de connexion Desktop/ERP.',
              result: 'L’accueil affiche l’opérateur et l’entrepôt en haut.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scan et anti-doublon',
          title: 'Scan et protection anti-doublon',
          lead: 'Appuyez directement sur la gâchette sans toucher le champ texte.',
          steps: [
            {
              title: 'Gâchette matérielle (recommandé)',
              detail: 'Appuyez sur le bouton latéral ou frontal pour lire codes-barres et IMEI.',
            },
            {
              title: 'Caméra de secours',
              detail: 'Touchez l’icône caméra pour les QR sur écran ou étiquettes abîmées.',
            },
            {
              title: 'Signaux sonores',
              detail: 'Bip court pour un scan valide ; alerte sonore et blocage en cas de doublon.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'La gâchette ne répond pas ?',
            body: 'Ouvrez Scanner Settings sur le PDA, vérifiez que le service est actif et réglé en mode Broadcast ou Clavier.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Modules principaux',
          title: 'Modules principaux',
          lead: 'Choisissez le module de votre poste :',
          referenceTitle: 'Modules',
          references: [
            {
              label: 'Recherche IMEI / Stock / À expédier',
              detail: 'Emplacement, grade, statut, historique et commandes en attente.',
            },
            {
              label: 'Inventaire / Transfert / Cross-dock',
              detail: 'Scan en continu par emplacement avec contrôle de cohérence.',
            },
            {
              label: 'Réservation / Colisage / Retour fournisseur',
              detail: 'Préparation de commandes, emballage et retours qualité.',
            },
            {
              label: 'Saisie QA / Grade / Réparation / Étiquette',
              detail: 'Mise à jour terrain et réimpression IMEI en un clic.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Brouillons, logs et MAJ',
          title: 'Brouillons locaux, logs et mises à jour',
          lead: 'Conçu pour les zones Wi-Fi instables.',
          steps: [
            {
              title: 'Brouillons auto',
              detail: 'En cas de coupure Wi-Fi, vos scans restent enregistrés localement pour reprise.',
            },
            {
              title: 'Copier les logs',
              detail: 'Moi → Journaux d’exécution (200 dernières lignes), puis Copier pour le support.',
            },
            {
              title: 'Mise à jour intégrée',
              detail: 'Téléchargement auto, vérification SHA-256 et signature, puis installation système.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Desktop (Sans compte)',
      badge: 'Mode sans compte · macOS / Win / Linux',
      audience: 'Lecture USB, activation et étiquetage local',
      title: 'Manuel Desktop (Mode sans compte)',
      intro: 'Sans compte requis : lecture USB, activation/réinitialisation par lots, push Giggle Check, éditeur de modèles et impression locale.',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. Installation et utilisation',
          title: 'Installation et utilisation (macOS / Windows / Linux)',
          lead: 'Téléchargez le paquet adapté à votre système sur cette page ; les mises à jour suivantes se font dans l’app.',
          steps: [
            {
              title: 'macOS (Apple Silicon / Intel)',
              detail: 'Vérifiez  → À propos de ce Mac : arm64 pour puce Apple M, x86_64 pour Intel. Ouvrez le .dmg, glissez Giggle.app dans Applications et lancez (signé et notarié).',
            },
            {
              title: 'Windows (Windows 10 / 11 64 bits)',
              detail: 'Lancez GiggleSetup.exe (ou extrayez le ZIP portable). Pour lire les iPhone par USB, installez les pilotes Apple Mobile Device (via iTunes ou Apple Devices).',
            },
            {
              title: 'Linux (Ubuntu / Debian x86_64)',
              detail: 'Extrayez le ZIP puis lancez ./giggle/giggle dans le terminal. Pour l’USB iOS, installez d’abord : sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd et vérifiez que usbmuxd tourne.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Mises à jour automatiques',
            body: 'L’app intègre une vérification SHA-256 et une mise à jour automatique — inutile de réinstaller manuellement.',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. Présentation et mode sans compte',
          title: 'Présentation et mode sans compte',
          lead: 'Giggle Desktop réunit lecture USB, activation/reset par lots et étiquetage thermique — utilisable sans compte interne.',
          steps: [
            {
              title: 'Ouvrir le mode sans compte',
              detail: 'Cliquez sur « Use without signing in » en bas à droite. Pour iDevice ou Activate & Reset seuls, ils sont aussi accessibles dès la barre supérieure de l’écran de connexion.',
            },
            {
              title: 'Langue et onglets',
              detail: '7 langues et mode clair/sombre en haut. Clic droit sur un onglet pour fermer les autres ou tout fermer. Fermez les onglets ouverts avant de quitter la fenêtre.',
            },
          ],
          referenceTitle: 'Périmètre du mode sans compte',
          references: [
            {
              label: 'Inclus',
              detail: 'Barre haute : iDevice, Activate & Reset. Barre latérale : Impression, Modèles, Mappage modèles, Mappage couleurs, Paramètres, Journaux.',
            },
            {
              label: 'Non inclus',
              detail: 'Pas de stock ERP interne, pas de file d’impression en ligne, pas de codes produits internes.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. Lecture USB (iDevice)',
          title: 'Lecture USB (iDevice)',
          lead: 'Branchez l’appareil : les informations se chargent automatiquement par étapes.',
          steps: [
            {
              title: 'Brancher et faire confiance',
              detail: 'Utilisez un câble data, validez « Faire confiance » et le code sur l’iPhone. Modèle, capacité, couleur, UDID, IMEI/IMEI2, série, iOS, santé batterie et cycles s’affichent automatiquement.',
            },
            {
              title: 'Détails et JSON brut',
              detail: 'Cliquez sur « Voir détails » pour ECID, tiroir SIM, baseband et numéros de série des composants (carte mère, caméras, écran), avec affichage JSON ou ouverture dans l’éditeur texte.',
            },
            {
              title: 'Actions rapides',
              detail: 'Chaque carte propose Activer ou Réinitialiser pour basculer directement dans le traitement par lots.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Appareil non détecté ?',
            body: 'Vérifiez que le câble transfère les données. Windows : installez les pilotes Apple Mobile Device. Linux : démarrez usbmuxd. Cliquez sur Actualiser ou rebranchez puis validez « Faire confiance ».',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. Activation par lots et Init',
          title: 'Activation par lots et initialisation',
          lead: 'Jusqu’à 8 appareils en parallèle, compteurs horaire/jour et archivage Excel local automatique.',
          steps: [
            {
              title: 'Configurer le lot',
              detail: 'Choisissez la langue (8 choix), le n° de lot (enregistré dans auto_activate/AAAA-MM-JJ-lot.xlsx) et le réseau Wi-Fi + mot de passe.',
            },
            {
              title: 'Activer les automatismes',
              detail: 'Cochez selon besoin : Auto-activate (passe l’assistant de configuration ; signale le verrou iCloud immédiatement), Auto-send Wi-Fi, Auto-install app (installe Giggle Check par USB et pousse le plan QC + infos appareil), ou Arrêt après activation.',
            },
            {
              title: 'Annotations et Initialiser',
              detail: 'Sur chaque carte : Grade, n° de téléphone, Remarque et bouton Imprimer étiquette. Si Giggle Check est déjà installé, cliquez sur Initialiser en bas pour pousser le plan et les infos sans réinstaller.',
            },
          ],
          directoryGuide: {
            title: 'Dossier Excel d’activation auto et comment le trouver selon l’OS',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: 'Ouvrez Finder → Aller → Aller au dossier…, collez le chemin ci-dessus et appuyez sur Entrée.',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: 'Chemin complet : C:\\Users\\<Utilisateur>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: 'Appuyez sur Win + R, collez le chemin ci-dessus puis Entrée (ou collez-le dans la barre d’adresse de l’Explorateur).',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: 'Ou $XDG_DATA_HOME/Giggle/auto_activate/ si $XDG_DATA_HOME est défini',
                shortcut: 'Ctrl + H',
                howToOpen: 'Appuyez sur Ctrl + H dans le gestionnaire de fichiers pour afficher les dossiers cachés, ou exécutez xdg-open ~/.local/share/Giggle/auto_activate.',
              },
            ],
            namingLabel: 'Nommage et dossier personnalisé',
            namingDetail: 'Enregistré en AAAA-MM-JJ.xlsx (ex. 2026-12-10.xlsx) sans lot, ou AAAA-MM-JJ-<lot>.xlsx avec numéro de lot. Si vous avez modifié le dossier de données dans Paramètres, ouvrez le sous-dossier auto_activate correspondant.',
          },
          sampleTable: {
            title: 'Exemple de fichier Excel généré (faites défiler horizontalement pour les 19 colonnes)',
            subtitle: 'Chaque appareil activé ou lu ajoute une ligne dans la feuille Records avec ses infos matérielles, santé/cycles batterie, horodatages et DeviceInfo JSON complet (cliquez sur « JSON » dans la dernière cellule pour afficher et copier).',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: 'Internet requis',
            body: 'L’activation passe par Apple ; l’installation de Giggle Check et la récupération des plans nécessitent aussi Internet.',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. Réinitialisation par lots',
          title: 'Réinitialisation par lots (Reset)',
          lead: 'Dans l’onglet « Reset devices » d’Activate & Reset, effacez des iPhone en lot même hors ligne.',
          steps: [
            {
              title: 'Effacement manuel',
              detail: 'Cochez les appareils (ou Tout sélectionner), cliquez sur « Reset Selected » et confirmez. Le forfait eSIM est conservé par défaut.',
            },
            {
              title: 'Mode Auto-reset',
              detail: 'Cochez « Auto-reset » pour effacer automatiquement chaque appareil branché (incompatible avec les options auto d’activation).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Action irréversible',
            body: 'Avant d’activer Auto-reset, assurez-vous qu’aucun téléphone à conserver ne sera branché sur ce poste.',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. Recherche rapports QA',
          title: 'Recherche de rapports QA et remplissage Excel',
          lead: 'Cliquez sur « Search inspection reports » en bas d’Activate & Reset pour chercher un IMEI ou compléter vos fichiers Excel.',
          steps: [
            {
              title: 'Recherche par IMEI',
              detail: 'Saisissez un IMEI à 15 chiffres : le n° de série est récupéré depuis auto_activate/*.xlsx (saisie manuelle si absent) puis grade, remarque, heure et détails s’affichent.',
            },
            {
              title: 'Remplissage Excel en lot',
              detail: 'Sélectionnez un ou plusieurs auto_activate/*.xlsx (écrasement optionnel) pour écrire 6 colonnes QA (grade, remarque, rapport, date, JSON) dans *-质检查询.xlsx.',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. Imprimante et paramètres',
          title: 'Imprimante et paramètres (Settings)',
          lead: 'Ouvrez Paramètres dans la barre latérale pour régler imprimante thermique, DPI et modèle par défaut.',
          steps: [
            {
              title: 'Imprimante et DPI dédié',
              detail: 'Choisissez l’imprimante par défaut et le DPI (203 / 300), mémorisable par imprimante. Les identifiants d’imprimante réseau sont aussi pris en charge.',
            },
            {
              title: 'Pilote en un clic sur macOS',
              detail: 'Cliquez sur « Installer / réparer le pilote d’imprimante » pour configurer automatiquement les imprimantes USB Deli (DL-888D-PRO / DL-888B / DL-760DW) ou TSPL générique.',
            },
            {
              title: 'Options de poste',
              detail: 'Modèle par défaut, impression auto, arrêt auto, seuil batterie, arrondi santé batterie, mode de lecture, police et dossier de données.',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. Éditeur de modèles',
          title: 'Éditeur visuel de modèles (Template editor)',
          lead: 'Ouvrez Modèles à gauche pour composer vos étiquettes au millimètre.',
          steps: [
            {
              title: 'Format et multi-pages',
              detail: 'Largeur/hauteur (mm, 40×30 par défaut), marges et DPI (mise à l’échelle auto). Gère plusieurs pages et ligne de pied.',
            },
            {
              title: '40 champs et icônes intégrés',
              detail: 'Codes-barres/QR IMEI et S/N, QR infos téléphone, modèle/couleur/région, batterie/cycles, tableau défauts et icônes CE / WEEE / Triman.',
            },
            {
              title: 'Blocs personnalisés',
              detail: 'Ajoutez texte, code-barres, QR, image ou tableau libre ; alignement multi-sélection, styles de police, bordures et sauvegarde JSON.',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. Impression et lots Excel',
          title: 'Impression locale et lots Excel (Label printing)',
          lead: 'Ouvrez Impression à gauche pour imprimer en direct par USB ou depuis un fichier Excel.',
          steps: [
            {
              title: 'Aperçu en direct et impression',
              detail: 'Branchez l’iPhone : champs éditables à gauche, aperçu interactif à droite (déplacer, redimensionner, double-cliquer), puis cliquez Imprimer.',
            },
            {
              title: 'Automatismes et actions rapides',
              detail: 'À gauche : impression auto, activation auto, effacement auto, arrêt auto et seuil batterie ; boutons Éteindre / Activer / Effacer en dessous.',
            },
            {
              title: 'Impression Excel en lot',
              detail: 'Cliquez Exporter modèle, remplissez vos lignes puis importez via Sélectionner fichier lot pour imprimer en série.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Faites 1 étiquette test avant un lot',
            body: 'Un modèle non listé s’imprime avec la chaîne USB brute. Après tout changement de rouleau ou de modèle, testez 1 étiquette avant d’activer l’impression auto.',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. Mappage modèles / couleurs',
          title: 'Mappage modèles et couleurs',
          lead: 'Le mode sans compte utilise device_mapping.xlsx pour traduire les codes bruts en modèles, capacités et couleurs lisibles.',
          steps: [
            {
              title: 'Filtrer et vérifier',
              detail: 'Ouvrez Mappage modèles ou Mappage couleurs à gauche pour filtrer par modèle, capacité, SKU ou couleur.',
            },
            {
              title: 'Actualiser la table',
              detail: 'Cliquez sur Actualiser pour synchroniser depuis le serveur avec fusion à 3 voies (conserve vos modifications locales).',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. Journaux',
          title: 'Journaux d’exécution (Logs)',
          lead: 'Ouvrez Journaux à gauche pour suivre en direct les opérations USB, d’activation et d’impression.',
          steps: [
            {
              title: 'Consulter et copier',
              detail: 'Charge les 400 dernières lignes (jusqu’à 5 000) avec défilement auto, copie de sélection / clic droit pour le support et bouton Effacer.',
            },
          ],
        },
      ],
    },
  },
}
