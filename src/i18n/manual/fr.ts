import type { ManualTranslation } from './types'

export const frManual: ManualTranslation = {
  navLabel: 'Manuel d’utilisation',
  eyebrow: 'Manuel de démarrage',
  title: 'Manuel de prise en main Giggle',
  subtitle: 'Guide complet pour les nouveaux utilisateurs : installation, autorisations, opérations quotidiennes et dépannage.',
  tocTitle: 'Chapitres',
  prerequisitesTitle: 'Avant de commencer',
  expectedResultLabel: 'Résultat attendu',
  prevChapter: 'Précédent',
  nextChapter: 'Suivant',
  chapterPrefix: 'Ch.',
  books: {
    ios: {
      tabLabel: 'Inspection iOS',
      badge: 'Giggle Check · iOS 16+',
      audience: 'Pour les opérateurs QA débutant sur Giggle Check (iOS)',
      title: 'Manuel d’inspection qualité iOS',
      intro: 'Giggle Check guide chaque contrôle matériel, écran, audio et esthétique étape par étape jusqu’à l’export du rapport.',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. Premier lancement & autorisations',
          title: 'Premier lancement et autorisations',
          lead: 'Accordez les accès matériels dès l’ouverture afin que chaque test fonctionne sans blocage.',
          prerequisites: [
            'iOS 16 ou ultérieur avec au moins 20 % de batterie.',
            'Wi-Fi connecté et Bluetooth activé pour valider automatiquement les premiers tests.',
            'Carte SIM de test insérée si le contrôle réseau cellulaire est requis.',
          ],
          steps: [
            {
              title: 'Installer depuis l’App Store et ouvrir',
              detail: 'Téléchargez Giggle Check avec un identifiant Apple hors Chine continentale puis lancez l’application.',
              result: 'Le test Wi-Fi démarre automatiquement.',
            },
            {
              title: 'Autoriser l’accès aux capteurs',
              detail: 'Acceptez les demandes d’accès Appareil photo, Micro, Bluetooth, Réseau local et Face ID.',
              result: 'Tous les tests matériels s’exécutent sans interruption.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Autorisation refusée par erreur ?',
            body: 'Ouvrez Réglages iOS → Giggle Check, réactivez Caméra, Micro et Bluetooth, puis relancez le test.',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. Navigation & progression',
          title: 'Navigation et suivi de progression',
          lead: 'Les étapes s’enchaînent automatiquement tout en vous laissant la main via le menu supérieur gauche.',
          steps: [
            {
              title: 'Avancement automatique',
              detail: 'Chaque test validé (automatiquement ou via Passed / Failed) passe immédiatement à l’étape suivante.',
            },
            {
              title: 'Glisser gauche/droite ou utiliser les flèches',
              detail: 'Faites glisser l’écran vers la gauche ou la droite pour passer au test précédent ou suivant, ou appuyez sur les flèches (< / >) dans la barre supérieure.',
            },
            {
              title: 'Menu de progression',
              detail: 'Ouvrez le menu en haut à gauche pour voir les statuts Réussi / Échoué / Ignoré / En attente et accéder directement à un élément.',
            },
            {
              title: 'Retester, ignorer et annoter',
              detail: 'Appuyez sur « Retest » ou « Skip » en haut à droite à tout moment. Ajoutez des remarques en bas ou sélectionnez les défauts précis en cas d’échec.',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. Liste complète (43 tests)',
          title: 'Liste complète des 43 tests d’inspection',
          lead: 'Giggle Check couvre 43 contrôles répartis en 8 catégories (activables dans Settings → Inspection Items). Les captures ci-dessous illustrent quelques exemples :',
          referenceTitle: 'Tous les tests par catégorie (43)',
          references: [
            {
              label: 'Connectivité & sans-fil (5)',
              detail: 'Wi-Fi, Bluetooth, lecture SIM, retrait SIM et test NFC (NFC / NDEF).',
            },
            {
              label: 'Écran & tactile (3)',
              detail: 'Couleurs LCD, état de la vitre (écran noir) et test tactile (bords et diagonales).',
            },
            {
              label: 'Boutons, vibreur & flash (6)',
              detail: 'Bouton marche/arrêt, volume +, volume -, bouton Action / silencieux, vibration et lampe torche.',
            },
            {
              label: 'Biométrie & capteurs (6)',
              detail: 'Face ID, capteur de proximité, accéléromètre, gyroscope, rotation d’écran et boussole.',
            },
            {
              label: 'Audio & 3 microphones (7)',
              detail: 'Haut-parleur, écouteur, qualité haut-parleur, qualité écouteur, micro inférieur, micro arrière et micro avant.',
            },
            {
              label: '4 caméras & contrôle qualité (8)',
              detail: 'Caméra avant & qualité, arrière & qualité, ultra grand-angle & qualité, téléobjectif & qualité.',
            },
            {
              label: 'Enregistrement vidéo (2)',
              detail: 'Vidéo avant (Front Video) et vidéo arrière (Rear Video).',
            },
            {
              label: 'Esthétique & gradation (6)',
              detail: 'Écran, châssis/dos, lentilles, ports/boutons, batterie et grade esthétique (A+ / A / A2 / B / C).',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. Sauvegarde & export',
          title: 'Sauvegarde locale et export de rapport',
          lead: 'Les résultats sont enregistrés en temps réel sur l’appareil.',
          steps: [
            {
              title: 'Vérifier le résumé',
              detail: 'Assurez-vous qu’aucun test obligatoire ne reste en attente.',
            },
            {
              title: 'Exporter le rapport',
              detail: 'Utilisez le bouton Exporter via AirDrop, Fichiers ou le menu de partage iOS.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Fonctionnement hors ligne',
            body: 'Hormis le test Internet Wi-Fi, tous les diagnostics fonctionnent hors ligne et restent stockés localement.',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'PDA Android',
      badge: 'Giggle PDA · Android 8.0+',
      audience: 'Pour les opérateurs logistiques débutant sur PDA Android',
      title: 'Manuel d’utilisation PDA Android',
      intro: 'Conçu pour les PDA scanners durcis : réception, inventaire, transfert, emballage et contrôle qualité.',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. Installation & connexion',
          title: 'Première installation et connexion',
          lead: 'Déployez l’application sur un nouveau PDA et accédez à votre entrepôt.',
          prerequisites: [
            'Android 8.0 (API 26) ou supérieur connecté au Wi-Fi de l’entrepôt.',
            'Compte opérateur ou QR code de connexion fourni par l’administrateur.',
          ],
          steps: [
            {
              title: 'Installer le paquet',
              detail: 'Scannez le QR Android de cette page. Si un .zip est téléchargé, extrayez-le puis installez giggle.apk (autorisez les sources inconnues).',
            },
            {
              title: 'Se connecter',
              detail: 'Saisissez vos identifiants ou scannez le QR code de connexion.',
              result: 'Le tableau de bord s’affiche avec votre identité et votre entrepôt.',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. Scan & alertes doublons',
          title: 'Bonnes pratiques de scan',
          lead: 'Utilisez la gâchette matérielle et les signaux sonores pour éviter toute double saisie.',
          steps: [
            {
              title: 'Gâchette matérielle (recommandé)',
              detail: 'Appuyez directement sur le bouton scan du PDA sans cliquer dans le champ texte.',
            },
            {
              title: 'Scan par caméra',
              detail: 'Utilisez l’icône caméra pour les écrans ou étiquettes abîmées.',
            },
            {
              title: 'Alertes sonores',
              detail: 'Un bip court confirme la lecture ; une alerte dédiée signale tout code déjà scanné.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'La gâchette ne répond pas ?',
            body: 'Vérifiez dans les paramètres Scanner du PDA que le service est actif en mode Broadcast.',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. Modules d’entrepôt',
          title: 'Référence des modules PDA',
          lead: 'Accédez au module correspondant à votre poste :',
          referenceTitle: 'Modules disponibles',
          references: [
            {
              label: 'Recherche IMEI / Stock / Expéditions en attente',
              detail: 'Consultez instantanément l’emplacement, le grade, l’historique et les commandes à expédier.',
            },
            {
              label: 'Inventaire / Transfert / Cross-Dock',
              detail: 'Choisissez un emplacement et scannez en continu pour compter ou déplacer les unités.',
            },
            {
              label: 'Réservation / Emballage / Retour fournisseur',
              detail: 'Préparez et emballez les commandes clients ou traitez les retours achats.',
            },
            {
              label: 'Qualité / Gradation / Réparation / Étiquetage',
              detail: 'Enregistrez les résultats QA/réparation et lancez l’impression d’étiquettes IMEI.',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. Brouillons, journaux & MAJ',
          title: 'Brouillons locaux, journaux et mises à jour',
          lead: 'Protection intégrée contre les coupures réseau et outils de diagnostic.',
          steps: [
            {
              title: 'Sauvegarde en brouillon local',
              detail: 'Les scans non soumis sont conservés automatiquement en cas de coupure Wi-Fi.',
            },
            {
              title: 'Copier les journaux',
              detail: 'Ouvrez « Profil → Journaux » pour consulter ou copier les 200 derniers logs.',
            },
            {
              title: 'Mises à jour vérifiées',
              detail: 'L’application télécharge, vérifie SHA-256 et signature puis lance l’installation Android.',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'Bureau (Sans connexion)',
      badge: 'Mode sans connexion · macOS / Win / Linux',
      audience: 'Pour les nouveaux utilisateurs utilisant le client bureau sans compte entreprise',
      title: 'Manuel Bureau (Mode sans connexion)',
      intro: 'Ce manuel couvre exclusivement le mode « Utiliser sans connexion » : lecture USB iDevice, activation/réinitialisation et impression locale d’étiquettes.',
      chapters: [
        {
          id: 'desktop-entry',
          navTitle: '1. Accès sans connexion & périmètre',
          title: 'Ouvrir la fenêtre d’outils sans connexion',
          lead: 'Lancez le mode outil local immédiatement sans créer ni saisir de compte.',
          prerequisites: [
            'macOS : glisser Giggle.app dans Applications ; Windows : exécuter GiggleSetup.exe ; Linux : extraire et lancer ./giggle/giggle.',
            'Sur Linux, installez libimobiledevice et usbmuxd pour la détection USB.',
          ],
          steps: [
            {
              title: 'Cliquer sur « Utiliser sans connexion »',
              detail: 'Sur l’écran de connexion, ignorez les identifiants et cliquez directement sur « Utiliser sans connexion ».',
              result: 'La fenêtre autonome des outils locaux s’ouvre.',
            },
          ],
          referenceTitle: 'Périmètre du mode sans connexion',
          references: [
            {
              label: 'Fonctions incluses',
              detail: 'iDevice USB, Activation & Réinitialisation, Impression locale, Modèles, Paramètres et Journaux.',
            },
            {
              label: 'Fonctions internes exclues',
              detail: 'Pas d’interrogation du stock interne, pas de file d’impression en ligne, pas de mappage serveur ni de code produit interne.',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '2. Connexion USB & lecture iDevice',
          title: 'Connecter un appareil USB (iDevice)',
          lead: 'Lisez les caractéristiques matérielles en direct via USB avec les tables modèles/couleurs intégrées.',
          steps: [
            {
              title: 'Brancher en USB et faire confiance',
              detail: 'Connectez l’appareil avec un câble de données et appuyez sur « Faire confiance à cet ordinateur » sur l’iPhone.',
            },
            {
              title: 'Consulter les informations lues',
              detail: 'Vérifiez modèle, capacité, couleur, numéro de série, IMEI et batterie dans iDevice.',
              result: 'Les modèles connus affichent leur nom complet ; les modèles inconnus conservent les valeurs brutes.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Appareil non détecté ?',
            body: 'Vérifiez que le câble transfère les données, les pilotes Apple sous Windows ou le service usbmuxd sous Linux, puis rebranchez.',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '3. Activation & réinitialisation',
          title: 'Activer ou réinitialiser un appareil',
          lead: 'Préparez rapidement vos appareils connectés depuis le poste de travail.',
          steps: [
            {
              title: 'Lancer l’opération',
              detail: 'Sélectionnez les appareils dans « Activation et réinitialisation » et laissez le câble branché jusqu’à la fin.',
              result: 'L’état s’actualise en direct et s’enregistre dans les journaux locaux.',
            },
          ],
          callout: {
            tone: 'info',
            title: 'Accès Internet requis pour l’activation',
            body: 'Bien qu’aucun serveur interne ne soit utilisé, l’activation Apple nécessite une connexion Internet sur l’ordinateur.',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '4. Imprimante, modèles & impression',
          title: 'Configurer l’imprimante et imprimer localement',
          lead: 'Deux réglages initiaux suffisent pour imprimer vos étiquettes depuis les données USB.',
          steps: [
            {
              title: 'Étape 1 : Sélectionner l’imprimante dans Paramètres',
              detail: 'Choisissez votre imprimante thermique, vérifiez le format d’étiquette et enregistrez.',
            },
            {
              title: 'Étape 2 : Personnaliser dans Modèles',
              detail: 'Sélectionnez les champs à afficher (modèle, capacité, couleur, code-barres IMEI, SN) et sauvegardez.',
            },
            {
              title: 'Étape 3 : Prévisualiser et imprimer',
              detail: 'Dans Impression, sélectionnez l’appareil, vérifiez l’aperçu puis lancez l’impression.',
              result: 'L’étiquette s’imprime immédiatement et est consignée dans Journaux.',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'Imprimez toujours 1 étiquette test',
            body: 'Le mode sans connexion ne génère pas de code produit interne. Contrôlez l’aperçu et faites un essai avant toute série.',
          },
        },
      ],
    },
  },
}
