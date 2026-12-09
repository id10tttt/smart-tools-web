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
          navTitle: '1. Installation, accès et réglages',
          title: 'Installation, autorisations et réglages',
          lead: 'Autorisez les 3 accès au démarrage, puis ajustez le plan ou l’URL d’envoi dans Settings si besoin.',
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
            {
              title: 'Régler Settings au besoin',
              detail: 'Onglet Settings : thème/langue, Inspection Plans (Standard QC par défaut : 40/43 actifs), Inspection Items, Allowed Grades (A+ / A / A2 / B / C), Upload URL et Automatic Upload (activé par défaut).',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Autorisation refusée par erreur ?',
            body: 'Ouvrez Réglages iPhone → Giggle Check, réactivez l’accès voulu puis relancez le test.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigation et avancement',
          title: 'Navigation et suivi de progression',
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
          navTitle: '3. Les 43 tests et règles clés',
          title: 'Les 43 tests et interactions clés',
          lead: 'Standard QC active 40 tests par défaut (Proximité, Verre et Rotation désactivés). Les iPhone sans téléobjectif ignorent automatiquement les 2 tests téléobjectif.',
          referenceTitle: 'Catégories et points pratiques',
          references: [
            {
              label: 'Réseau, SIM et NFC (5)',
              detail: 'Wi-Fi et Bluetooth auto-validés. SIM Reader propose un bouton d’appel direct. SIM Remove indique la position du tiroir selon le modèle (eSIM uniquement ignoré). NFC auto-validé au contact d’un tag (mode NDEF dispo).',
            },
            {
              label: 'Écran et tactile (3)',
              detail: 'LCD alterne blanc/rouge/vert/bleu. Glass Condition passe en noir plein pour les rayures. Tactile validé dès que tous les points des bords et diagonales sont tracés (menu haut droit pour forcer).',
            },
            {
              label: 'Boutons, vibreur et flash (6)',
              detail: 'Power + Volume+ sur le même écran : faites une capture d’écran pour valider les deux. Volume- et bouton Action/Silence auto-validés. Vibreur et flash manuels.',
            },
            {
              label: 'Biométrie et capteurs (6)',
              detail: 'TrueDepth (Face ID) s’auto-valide face au cadre (pas de bouton Passed manuel). Accéléromètre et gyroscope : touchez 3 bords avec la bille. Inclut aussi proximité, rotation et boussole.',
            },
            {
              label: 'Audio et 3 micros (7)',
              detail: 'Haut-parleur et écouteur (lecture + qualité) ; micros bas, arrière et avant (enregistrement + écoute). Passed ne s’active qu’après la lecture/écoute.',
            },
            {
              label: 'Caméras et vidéo (10)',
              detail: 'Avant, arrière, ultra grand-angle et téléobjectif : la photo valide et ouvre la revue qualité. Les vidéos avant/arrière débloquent Passed après >1 s de lecture.',
            },
            {
              label: 'Esthétique et grade (6)',
              detail: 'Écran, châssis/dos, lentilles, ports/boutons, batterie (santé et cycles synchronisés depuis Desktop), puis grade (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Rapport, envoi et export',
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
          navTitle: '1. Installation (macOS / Win / Linux)',
          title: 'Installation (macOS / Windows / Linux)',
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
          navTitle: '4. Activation, reset et rapports',
          title: 'Activation par lots, reset et rapports',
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
            {
              title: 'Reset et recherche de rapports',
              detail: 'Onglet « Reset devices » pour effacer en lot (conserve l’eSIM ; option Auto-reset). « Search inspection reports » permet de chercher par IMEI ou de remplir automatiquement auto_activate/*.xlsx.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Accès Internet',
            body: 'L’activation passe par Apple ; l’installation de Giggle Check, les plans et la recherche de rapports nécessitent Internet. Effacement et lecture USB fonctionnent hors ligne.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. Imprimante, modèles et étiquettes',
          title: 'Imprimante, modèles et étiquetage local',
          lead: 'Utilise la lecture USB et le fichier local device_mapping.xlsx. Réglez l’imprimante et le modèle une fois avant de lancer.',
          steps: [
            {
              title: '1) Imprimante et DPI',
              detail: 'Dans Paramètres, choisissez l’imprimante thermique et le DPI (203 / 300, mémorisé par imprimante). Sur macOS, utilisez « Installer / réparer le pilote d’imprimante » (Deli DL-888D-PRO / DL-888B / DL-760DW ou TSPL générique).',
            },
            {
              title: '2) Éditeur de modèles',
              detail: 'Réglez format (mm) et marges, puis glissez parmi 40 champs intégrés (codes-barres/QR IMEI et S/N, modèle, couleur, batterie, cycles, tableau défauts, icônes CE/WEEE/Triman). Gère plusieurs pages et textes/tableaux/images perso.',
            },
            {
              title: '3) Impression directe ou Excel',
              detail: 'Dans Impression : branchez, ajustez l’aperçu à droite si besoin et imprimez. Options à gauche : impression auto, activation auto, effacement auto, arrêt auto, seuil batterie ; export/import Excel en lot intégré.',
            },
            {
              title: 'Mappages et journaux',
              detail: 'Vérifiez Mappage modèles / couleurs (bouton Actualiser pour synchroniser la table). En cas d’erreur, copiez les lignes utiles depuis Journaux.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Faites 1 étiquette test avant un lot',
            body: 'Un modèle non listé s’imprime avec la chaîne USB brute. Après tout changement de rouleau ou de modèle, testez 1 étiquette avant d’activer l’impression auto.',
          },
        },
      ],
    },
  },
}
