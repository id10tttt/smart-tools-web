import type { Locale } from './types'

export const WHATSAPP_GROUPS = {
  software: {
    id: 'software',
    url: 'https://chat.whatsapp.com/DoGuq7AUP61BlgQizhe3O3?s=cl&p=i&iam=2',
  },
  trade: {
    id: 'trade',
    url: 'https://chat.whatsapp.com/CLAIQqZ9Go2L3VRnMAbyAW',
  },
} as const

export interface ContactGroupCopy {
  badge: string
  name: string
  officialLabel: string
  description: string
  highlights: [string, string, string]
  joinBtn: string
}

export interface ContactPageCopy {
  eyebrow: string
  title: string
  subtitle: string
  whatsappGroupTag: string
  scanQr: string
  scanHint: string
  copyLink: string
  copied: string
  homePrompt: string
  homeLink: string
  groups: {
    software: ContactGroupCopy
    trade: ContactGroupCopy
  }
}

export const contactPageCopy: Record<Locale, ContactPageCopy> = {
  en: {
    eyebrow: 'Contact Us',
    title: 'Join our WhatsApp communities.',
    subtitle:
      'Connect directly with our team on WhatsApp. Pick the group that matches what you need—software support and updates, or live used-phone pricing and stock availability.',
    whatsappGroupTag: 'WhatsApp Group',
    scanQr: 'Scan with WhatsApp',
    scanHint: 'Click to join directly, or scan the QR code with your WhatsApp camera.',
    copyLink: 'Copy invite link',
    copied: 'Link copied',
    homePrompt: 'Need support or live stock updates?',
    homeLink: 'Join our WhatsApp groups',
    groups: {
      software: {
        badge: 'Software & Support',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Direct channel for Giggle Desktop, Giggle Check, warehouse PDA workflows, API integration, and new release announcements.',
        highlights: [
          'Technical support for Desktop, iOS & PDA',
          'Latest version releases & feature updates',
          'API integration & deployment guidance',
        ],
        joinBtn: 'Join Giggle Software',
      },
      trade: {
        badge: 'Price & Stock Info',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          'Stay up to date with daily wholesale used-phone price lists, real-time inventory availability, and direct trade inquiries.',
        highlights: [
          'Daily used-phone pricing updates',
          'Real-time wholesale stock availability',
          'Direct sourcing & trade inquiries',
        ],
        joinBtn: 'Join Giggle Trade',
      },
    },
  },
  'zh-CN': {
    eyebrow: '联系我们',
    title: '加入我们的 WhatsApp 群组',
    subtitle:
      '通过 WhatsApp 直接与团队沟通。按需选择对应群组：获取软件技术支持与版本更新，或实时查看二手手机批发报价与库存动态。',
    whatsappGroupTag: 'WhatsApp 群组',
    scanQr: 'WhatsApp 扫码加入',
    scanHint: '点击按钮直接进入群组，或使用 WhatsApp 相机扫描右侧二维码加入。',
    copyLink: '复制邀请链接',
    copied: '已复制链接',
    homePrompt: '需要技术支持或获取最新批发报价？',
    homeLink: '加入 WhatsApp 群组联系我们',
    groups: {
      software: {
        badge: '软件支持与更新',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Giggle Desktop 桌面端、Giggle Check iOS 质检端、PDA 作业与 API 对接的官方交流与技术支持群。',
        highlights: [
          '桌面端、iOS 端与 PDA 使用答疑与支持',
          '软件新版本发布与功能更新通知',
          'API 接入、部署与工作流配置指导',
        ],
        joinBtn: '加入 Giggle Software 群',
      },
      trade: {
        badge: '报价与库存资讯',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          '实时获取 Giggle Trade 每日二手手机批发报价单、现货库存清单，并直接对接采购与交易需求。',
        highlights: [
          '每日二手手机最新批发报价推送',
          '实时现货库存与成色等级更新',
          '直接对接采购询盘与交易合作',
        ],
        joinBtn: '加入 Giggle Trade 群',
      },
    },
  },
  'zh-TW': {
    eyebrow: '聯絡我們',
    title: '加入我們的 WhatsApp 群組',
    subtitle:
      '透過 WhatsApp 直接與團隊聯繫。依需求選擇對應群組：取得軟體技術支援與版本更新，或即時掌握二手手機批發報價與庫存動態。',
    whatsappGroupTag: 'WhatsApp 群組',
    scanQr: 'WhatsApp 掃碼加入',
    scanHint: '點擊按鈕直接進入群組，或使用 WhatsApp 相機掃描右側 QR Code 加入。',
    copyLink: '複製邀請連結',
    copied: '已複製連結',
    homePrompt: '需要技術支援或掌握最新批發報價？',
    homeLink: '加入 WhatsApp 群組聯絡我們',
    groups: {
      software: {
        badge: '軟體支援與更新',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Giggle Desktop 桌面端、Giggle Check iOS 質檢端、PDA 作業與 API 串接的官方交流與技術支援群組。',
        highlights: [
          '桌面端、iOS 端與 PDA 使用答疑與支援',
          '軟體新版本發布與功能更新通知',
          'API 串接、部署與工作流設定指導',
        ],
        joinBtn: '加入 Giggle Software 群組',
      },
      trade: {
        badge: '報價與庫存資訊',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          '即時掌握 Giggle Trade 每日二手手機批發報價單與現貨庫存清單，並直接對接採購與交易需求。',
        highlights: [
          '每日二手手機最新批發報價推播',
          '即時現貨庫存與機況等級更新',
          '直接對接採購詢盤與交易合作',
        ],
        joinBtn: '加入 Giggle Trade 群組',
      },
    },
  },
  ja: {
    eyebrow: 'お問い合わせ',
    title: 'WhatsApp コミュニティに参加',
    subtitle:
      'WhatsApp でチームと直接つながれます。ソフトウェアサポートやアップデート情報、または中古スマホの価格・在庫情報など、目的に合わせてグループをお選びください。',
    whatsappGroupTag: 'WhatsApp グループ',
    scanQr: 'WhatsApp でスキャン',
    scanHint: 'ボタンから直接参加するか、WhatsApp のカメラで QR コードをスキャンしてください。',
    copyLink: '招待リンクをコピー',
    copied: 'コピーしました',
    homePrompt: 'サポートや最新の在庫・価格情報が必要ですか？',
    homeLink: 'WhatsApp グループに参加する',
    groups: {
      software: {
        badge: 'ソフトウェア & サポート',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Giggle Desktop、Giggle Check、倉庫 PDA、API 連携に関する技術サポートおよび最新リリース情報をお届けします。',
        highlights: [
          'デスクトップ・iOS・PDA の技術サポート',
          '最新バージョンや新機能のお知らせ',
          'API 連携・導入ワークフローの相談',
        ],
        joinBtn: 'Giggle Software に参加',
      },
      trade: {
        badge: '価格・在庫情報',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          'Giggle Trade の中古スマホ卸売価格リストやリアルタイム在庫情報、仕入れ・取引に関するお問い合わせに対応します。',
        highlights: [
          '毎日の中古スマホ卸売価格アップデート',
          'リアルタイムの在庫・グレード状況',
          '仕入れ・取引に関する直接相談',
        ],
        joinBtn: 'Giggle Trade に参加',
      },
    },
  },
  fr: {
    eyebrow: 'Nous contacter',
    title: 'Rejoignez nos communautés WhatsApp.',
    subtitle:
      'Échangez directement avec notre équipe sur WhatsApp. Choisissez le groupe adapté à vos besoins : support logiciel et mises à jour, ou tarifs et stocks de téléphones d’occasion en temps réel.',
    whatsappGroupTag: 'Groupe WhatsApp',
    scanQr: 'Scanner avec WhatsApp',
    scanHint: 'Cliquez pour rejoindre directement, ou scannez le QR code avec l’appareil photo WhatsApp.',
    copyLink: 'Copier le lien d’invitation',
    copied: 'Lien copié',
    homePrompt: 'Besoin d’assistance ou de mises à jour de stock ?',
    homeLink: 'Rejoindre nos groupes WhatsApp',
    groups: {
      software: {
        badge: 'Logiciels & Support',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Canal direct pour Giggle Desktop, Giggle Check, les flux PDA entrepôt, l’intégration API et les annonces de nouvelles versions.',
        highlights: [
          'Support technique Desktop, iOS et PDA',
          'Annonces de mises à jour et nouvelles fonctionnalités',
          'Accompagnement API et déploiement',
        ],
        joinBtn: 'Rejoindre Giggle Software',
      },
      trade: {
        badge: 'Tarifs & Stocks',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          'Recevez chaque jour les tarifs grossistes de téléphones d’occasion, les disponibilités de stock en temps réel et échangez avec notre équipe commerciale.',
        highlights: [
          'Mises à jour quotidiennes des tarifs',
          'Disponibilité des stocks en temps réel',
          'Demandes d’achat et échanges directs',
        ],
        joinBtn: 'Rejoindre Giggle Trade',
      },
    },
  },
  es: {
    eyebrow: 'Contacto',
    title: 'Únete a nuestras comunidades de WhatsApp.',
    subtitle:
      'Conecta directamente con nuestro equipo en WhatsApp. Elige el grupo que mejor se adapte a lo que necesitas: soporte de software y novedades, o precios y stock de teléfonos usados en tiempo real.',
    whatsappGroupTag: 'Grupo de WhatsApp',
    scanQr: 'Escanear con WhatsApp',
    scanHint: 'Haz clic para entrar directamente o escanea el código QR con la cámara de WhatsApp.',
    copyLink: 'Copiar enlace de invitación',
    copied: 'Enlace copiado',
    homePrompt: '¿Necesitas soporte técnico o información de stock?',
    homeLink: 'Únete a nuestros grupos de WhatsApp',
    groups: {
      software: {
        badge: 'Software y Soporte',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Canal directo para Giggle Desktop, Giggle Check, flujos PDA de almacén, integración API y anuncios de nuevas versiones.',
        highlights: [
          'Soporte técnico para Desktop, iOS y PDA',
          'Lanzamientos y novedades de software',
          'Guía de integración API y despliegue',
        ],
        joinBtn: 'Unirse a Giggle Software',
      },
      trade: {
        badge: 'Precios y Stock',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          'Mantente al día con listas diarias de precios mayoristas de teléfonos usados, disponibilidad de stock en tiempo real y consultas comerciales directas.',
        highlights: [
          'Actualizaciones diarias de precios',
          'Disponibilidad de stock mayorista en tiempo real',
          'Consultas directas de compra y suministro',
        ],
        joinBtn: 'Unirse a Giggle Trade',
      },
    },
  },
  it: {
    eyebrow: 'Contatti',
    title: 'Unisciti alle nostre community WhatsApp.',
    subtitle:
      'Parla direttamente con il nostro team su WhatsApp. Scegli il gruppo più adatto alle tue esigenze: supporto software e aggiornamenti, oppure listini e disponibilità in tempo reale di smartphone usati.',
    whatsappGroupTag: 'Gruppo WhatsApp',
    scanQr: 'Scansiona con WhatsApp',
    scanHint: 'Clicca per accedere subito oppure inquadra il codice QR con la fotocamera di WhatsApp.',
    copyLink: 'Copia link di invito',
    copied: 'Link copiato',
    homePrompt: 'Serve supporto tecnico o aggiornamenti sullo stock?',
    homeLink: 'Unisciti ai nostri gruppi WhatsApp',
    groups: {
      software: {
        badge: 'Software e Supporto',
        name: 'Giggle Software',
        officialLabel: 'Giggle Software',
        description:
          'Canale diretto per Giggle Desktop, Giggle Check, flussi PDA di magazzino, integrazione API e annunci di nuove versioni.',
        highlights: [
          'Supporto tecnico per Desktop, iOS e PDA',
          'Aggiornamenti e nuove versioni software',
          'Assistenza per integrazione API e configurazione',
        ],
        joinBtn: 'Entra in Giggle Software',
      },
      trade: {
        badge: 'Prezzi e Stock',
        name: 'Giggle Trade',
        officialLabel: 'Used Phone Price & Stock Info - GiggleTrade',
        description:
          'Rimani aggiornato sui listini giornalieri all’ingrosso di telefoni usati, sulla disponibilità in tempo reale e sulle richieste commerciali.',
        highlights: [
          'Listini giornalieri per smartphone usati',
          'Disponibilità di magazzino in tempo reale',
          'Richieste dirette di acquisto e fornitura',
        ],
        joinBtn: 'Entra in Giggle Trade',
      },
    },
  },
}
