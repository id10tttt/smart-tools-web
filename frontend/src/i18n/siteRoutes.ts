import type { Locale } from './types'

export interface SiteRouteCopy {
  overviewNav: string
  reportNav: string
  apiNav: string
  contactNav: string
  pageTitles: {
    downloads: string
    docs: string
    report: string
    api: string
    contact: string
  }
  overviewCta: {
    eyebrow: string
    title: string
    subtitle: string
    downloadsBtn: string
    docsBtn: string
  }
  downloadsPage: {
    quickDesktop: string
    quickMobile: string
    quickGuide: string
    docsBannerTitle: string
    docsBannerSubtitle: string
    docsBannerCta: string
  }
  docsPage: {
    breadcrumbRoot: string
    copyLink: string
    linkCopied: string
    loading: string
  }
}

export const siteRouteCopy: Record<Locale, SiteRouteCopy> = {
  en: {
    overviewNav: 'Overview',
    reportNav: 'Report Lookup',
    apiNav: 'API',
    contactNav: 'Contact Us',
    pageTitles: {
      downloads: 'Downloads — GiggleTech',
      docs: 'User Manuals — GiggleTech',
      report: 'Report Lookup — GiggleTech',
      api: 'Inspection Report API — GiggleTech',
      contact: 'Contact Us — GiggleTech',
    },
    overviewCta: {
      eyebrow: 'Get Started',
      title: 'Ready to deploy to your workbench?',
      subtitle:
        'Download the desktop suite, iOS inspection app, and warehouse PDA client, or jump straight into step-by-step manuals.',
      downloadsBtn: 'Go to Downloads',
      docsBtn: 'Read User Manuals',
    },
    downloadsPage: {
      quickDesktop: 'Desktop',
      quickMobile: 'iOS & PDA',
      quickGuide: 'Install FAQ',
      docsBannerTitle: 'Need help configuring after install?',
      docsBannerSubtitle: 'Follow illustrated guides for activation, label printing, iOS grading, and PDA workflows.',
      docsBannerCta: 'Open User Manuals',
    },
    docsPage: {
      breadcrumbRoot: 'Manuals',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      loading: 'Loading manuals…',
    },
  },
  'zh-CN': {
    overviewNav: '概览',
    reportNav: '质检查询',
    apiNav: 'API',
    contactNav: '联系我们',
    pageTitles: {
      downloads: '下载中心 — GiggleTech',
      docs: '使用手册 — GiggleTech',
      report: '质检报告查询 — GiggleTech',
      api: '质检报告 API — GiggleTech',
      contact: '联系我们 — GiggleTech',
    },
    overviewCta: {
      eyebrow: '开始使用',
      title: '准备好部署到工作台了吗？',
      subtitle: '一站获取桌面端、iOS 质检端与仓库 PDA 安装包，或直接查阅图文操作手册。',
      downloadsBtn: '前往下载中心',
      docsBtn: '阅读使用手册',
    },
    downloadsPage: {
      quickDesktop: '桌面端',
      quickMobile: '移动端 & PDA',
      quickGuide: '安装常见问题',
      docsBannerTitle: '安装完成后不知道怎么配置？',
      docsBannerSubtitle: '查看批量激活、标签打印、iOS 质检与 PDA 作业的图文步骤。',
      docsBannerCta: '打开使用手册',
    },
    docsPage: {
      breadcrumbRoot: '使用手册',
      copyLink: '复制本节链接',
      linkCopied: '已复制链接',
      loading: '正在加载使用手册…',
    },
  },
  'zh-TW': {
    overviewNav: '概覽',
    reportNav: '質檢查詢',
    apiNav: 'API',
    contactNav: '聯絡我們',
    pageTitles: {
      downloads: '下載中心 — GiggleTech',
      docs: '使用手冊 — GiggleTech',
      report: '質檢報告查詢 — GiggleTech',
      api: '質檢報告 API — GiggleTech',
      contact: '聯絡我們 — GiggleTech',
    },
    overviewCta: {
      eyebrow: '開始使用',
      title: '準備好部署到工作台了嗎？',
      subtitle: '一站取得桌面端、iOS 質檢端與倉庫 PDA 安裝包，或直接查閱圖文操作手冊。',
      downloadsBtn: '前往下載中心',
      docsBtn: '閱讀使用手冊',
    },
    downloadsPage: {
      quickDesktop: '桌面端',
      quickMobile: '行動端 & PDA',
      quickGuide: '安裝常見問題',
      docsBannerTitle: '安裝完成後不知道怎麼設定？',
      docsBannerSubtitle: '查看批次啟用、標籤列印、iOS 質檢與 PDA 作業的圖文步驟。',
      docsBannerCta: '開啟使用手冊',
    },
    docsPage: {
      breadcrumbRoot: '使用手冊',
      copyLink: '複製本節連結',
      linkCopied: '已複製連結',
      loading: '正在載入使用手冊…',
    },
  },
  ja: {
    overviewNav: '概要',
    reportNav: '検品照会',
    apiNav: 'API',
    contactNav: 'お問い合わせ',
    pageTitles: {
      downloads: 'ダウンロード — GiggleTech',
      docs: '操作マニュアル — GiggleTech',
      report: '検品レポート照会 — GiggleTech',
      api: '検品レポート API — GiggleTech',
      contact: 'お問い合わせ — GiggleTech',
    },
    overviewCta: {
      eyebrow: '導入ガイド',
      title: '作業台への導入準備はできましたか？',
      subtitle: 'デスクトップ、iOS 検品アプリ、倉庫 PDA をまとめて入手し、手順書を確認できます。',
      downloadsBtn: 'ダウンロードへ',
      docsBtn: '操作マニュアルを見る',
    },
    downloadsPage: {
      quickDesktop: 'デスクトップ',
      quickMobile: 'iOS & PDA',
      quickGuide: 'インストール FAQ',
      docsBannerTitle: 'インストール後の設定でお困りですか？',
      docsBannerSubtitle: 'アクティベーション、ラベル印刷、検品、PDA 作業の図解マニュアルを用意しています。',
      docsBannerCta: '操作マニュアルを開く',
    },
    docsPage: {
      breadcrumbRoot: 'マニュアル',
      copyLink: 'リンクをコピー',
      linkCopied: 'コピー済み',
      loading: 'マニュアルを読み込み中…',
    },
  },
  fr: {
    overviewNav: 'Aperçu',
    reportNav: 'Rapport',
    apiNav: 'API',
    contactNav: 'Contact',
    pageTitles: {
      downloads: 'Téléchargements — GiggleTech',
      docs: 'Manuels — GiggleTech',
      report: 'Recherche de rapport — GiggleTech',
      api: 'API de rapport — GiggleTech',
      contact: 'Nous contacter — GiggleTech',
    },
    overviewCta: {
      eyebrow: 'Démarrer',
      title: 'Prêt à équiper votre poste de travail ?',
      subtitle:
        'Téléchargez les outils desktop, iOS et PDA entrepôt, ou consultez les manuels illustrés.',
      downloadsBtn: 'Aller aux téléchargements',
      docsBtn: 'Lire les manuels',
    },
    downloadsPage: {
      quickDesktop: 'Desktop',
      quickMobile: 'iOS & PDA',
      quickGuide: 'FAQ installation',
      docsBannerTitle: 'Besoin d’aide après l’installation ?',
      docsBannerSubtitle: 'Consultez nos guides pas à pas pour l’activation, l’étiquetage, iOS et PDA.',
      docsBannerCta: 'Ouvrir les manuels',
    },
    docsPage: {
      breadcrumbRoot: 'Manuels',
      copyLink: 'Copier le lien',
      linkCopied: 'Copié',
      loading: 'Chargement des manuels…',
    },
  },
  es: {
    overviewNav: 'Resumen',
    reportNav: 'Informes',
    apiNav: 'API',
    contactNav: 'Contacto',
    pageTitles: {
      downloads: 'Descargas — GiggleTech',
      docs: 'Manuales — GiggleTech',
      report: 'Consulta de informes — GiggleTech',
      api: 'API de informes — GiggleTech',
      contact: 'Contacto — GiggleTech',
    },
    overviewCta: {
      eyebrow: 'Empezar',
      title: '¿Listo para desplegar en tu estación de trabajo?',
      subtitle:
        'Descarga la suite de escritorio, la app iOS y el cliente PDA, o consulta los manuales paso a paso.',
      downloadsBtn: 'Ir a descargas',
      docsBtn: 'Leer manuales',
    },
    downloadsPage: {
      quickDesktop: 'Escritorio',
      quickMobile: 'iOS y PDA',
      quickGuide: 'Preguntas de instalación',
      docsBannerTitle: '¿Necesitas ayuda para configurar tras instalar?',
      docsBannerSubtitle: 'Sigue las guías ilustradas de activación, etiquetas, inspección iOS y PDA.',
      docsBannerCta: 'Abrir manuales',
    },
    docsPage: {
      breadcrumbRoot: 'Manuales',
      copyLink: 'Copiar enlace',
      linkCopied: 'Copiado',
      loading: 'Cargando manuales…',
    },
  },
  it: {
    overviewNav: 'Panoramica',
    reportNav: 'Report',
    apiNav: 'API',
    contactNav: 'Contatti',
    pageTitles: {
      downloads: 'Download — GiggleTech',
      docs: 'Manuali — GiggleTech',
      report: 'Ricerca report — GiggleTech',
      api: 'API Report — GiggleTech',
      contact: 'Contatti — GiggleTech',
    },
    overviewCta: {
      eyebrow: 'Inizia ora',
      title: 'Pronto a configurare la tua postazione?',
      subtitle:
        'Scarica desktop, app iOS e client PDA, oppure apri subito i manuali operativi illustrati.',
      downloadsBtn: 'Vai ai download',
      docsBtn: 'Leggi i manuali',
    },
    downloadsPage: {
      quickDesktop: 'Desktop',
      quickMobile: 'iOS e PDA',
      quickGuide: 'FAQ installazione',
      docsBannerTitle: 'Serve aiuto per la configurazione dopo l’installazione?',
      docsBannerSubtitle: 'Segui le guide illustrate per attivazione, etichette, controllo iOS e PDA.',
      docsBannerCta: 'Apri i manuali',
    },
    docsPage: {
      breadcrumbRoot: 'Manuali',
      copyLink: 'Copia link',
      linkCopied: 'Copiato',
      loading: 'Caricamento manuali…',
    },
  },
}
