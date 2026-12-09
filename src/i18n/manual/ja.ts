import type { ManualTranslation } from './types'

export const jaManual: ManualTranslation = {
  navLabel: 'マニュアル',
  eyebrow: '操作マニュアル',
  title: 'Giggle 操作マニュアル',
  subtitle: '端末ごとの初期設定・日常手順・トラブル対処を要点だけでまとめました。',
  tocTitle: '目次',
  prerequisitesTitle: '事前準備',
  expectedResultLabel: '結果',
  prevChapter: '前へ',
  nextChapter: '次へ',
  chapterPrefix: '第',
  books: {
    ios: {
      tabLabel: 'iOS 検品',
      badge: 'Giggle Check · iOS 16+',
      audience: 'iPhone 検品担当者',
      title: 'iOS 検品マニュアル',
      intro: '全43項目のハード・外観検査に対応。自動進行、デスクトップからのUSBプラン配信、オフライン保存・自動アップロードを備えています。',
      chapters: [
        {
          id: 'ios-setup',
          navTitle: '1. 導入・権限・設定',
          title: '導入・権限・設定',
          lead: '初回起動で3つの権限を許可し、必要に応じて「Settings」でプランや送信先を調整します。',
          prerequisites: [
            'iOS 16 以降、バッテリー残量 20% 以上を推奨。',
            'Wi-Fi 接続と Bluetooth をオン。通話・SIM トレイ検査時はテスト SIM を挿入。',
          ],
          steps: [
            {
              title: 'アプリをインストール',
              detail: '中国本土以外の Apple ID で App Store から Giggle Check を入れるか、Giggle デスクトップから USB 自動インストール（端末情報と検査プランも自動同期されます）。',
            },
            {
              title: '起動時の権限を許可',
              detail: '初回起動時に「Bluetooth」「カメラ」「マイク」をすべて許可します。',
              result: '許可後、自動で検査画面（Wi-Fi から）に入ります。',
            },
            {
              title: '必要に応じて Settings を調整',
              detail: '下部「Settings」でテーマ／言語、「Inspection Plans」（既定は Standard QC：40/43 項目有効）、「Inspection Items」の個別切替、「Allowed Grades」（A+ / A / A2 / B / C）、「Upload URL」と「Automatic Upload」（既定オン）を設定できます。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '権限を「許可しない」にしてしまった場合',
            body: 'iPhone の「設定 → Giggle Check」から該当権限をオンに戻し、アプリで再検査してください。',
          },
        },
        {
          id: 'ios-flow',
          navTitle: '2. 操作と進捗管理',
          title: '操作と進捗管理',
          lead: '未検査項目が残っていれば起動時に続きから再開し、完了ごとに次の項目へ自動遷移します。',
          steps: [
            {
              title: '進捗ホーム（Test Progress）',
              detail: '上部に機種・容量・進捗を表示。「Resume」で再開、「Retest」で全記録をクリアして再検査。未検査タップで開始、完了済みタップで個別再検査、長押しで Skip できます。',
            },
            {
              title: '項目切替と誤操作防止',
              detail: '左右スワイプまたは上部「< / >」で移動、左上メニューで一覧へ戻ります。完了済み項目へスワイプすると読み取り専用で表示され、誤上書きを防ぎます。',
            },
            {
              title: '再検査とスキップ',
              detail: '右上の「Retest」で再検査、「Skip」でスキップ。連動項目（電源＋音量上、カメラ＋画質、音声＋音質など）はセットで再検査されます。',
            },
            {
              title: '備考と不合格（Failed）入力',
              detail: '下部「Enter remarks...」の入力は別項目へ移っても保持されます。ハード検査で「Failed」を押すと「Quality issues」が開き、不良項目を1つ以上選ぶか備考を入れないと確定できません。外観5項目は画面内で直接チェックします。',
            },
          ],
        },
        {
          id: 'ios-tests',
          navTitle: '3. 全43項目と操作のコツ',
          title: '全43項目と主な操作ルール',
          lead: 'Standard QC は 40 項目が既定オン（近接センサー・ガラス面・画面回転はオフ）。望遠レンズ非搭載機種は望遠2項目を自動スキップします。',
          referenceTitle: 'カテゴリ別一覧と操作ポイント',
          references: [
            {
              label: '通信・SIM・NFC（5 項目）',
              detail: 'Wi-Fi・Bluetooth は自動判定。SIM 読取はワンタップ発信テスト対応。SIM 取出は機種別のトレイ位置を表示（eSIM 専用機は自動スキップ）。NFC はタグをかざして自動合格（NDEF 切替可）。',
            },
            {
              label: '画面・タッチ（3 項目）',
              detail: 'LCD は白／赤／緑／青切替でドット抜け確認。ガラス面は黒画面で傷確認。タッチパネルは四辺＋対角の白点をすべてなぞると自動合格（右上メニューから手動判定も可）。',
            },
            {
              label: 'ボタン・バイブ・ライト（6 項目）',
              detail: '電源＋音量上は同一画面で同時押し（スクショ）すると両方自動合格。音量下とアクション／消音スイッチは押下で自動合格。バイブとライトは手動確認。',
            },
            {
              label: '顔認証・センサー（6 項目）',
              detail: 'TrueDepth（Face ID）は枠内に顔を合わせると自動合格（手動合格ボタンなし）。加速度・ジャイロはボールを3辺に当てて自動合格。ほか近接・画面回転・コンパス。',
            },
            {
              label: '音声出力・3 マイク（7 項目）',
              detail: 'スピーカー・受話口は再生＋音質、底面／背面／前面マイクは録音再生で確認。再生／録音が終わるまで「Passed」は押せません。',
            },
            {
              label: 'カメラ・動画（10 項目）',
              detail: '前面／背面／超広角／望遠は撮影で自動合格し画質確認へ遷移。前後動画は 1 秒以上再生すると「Passed」が有効になります。',
            },
            {
              label: '外観・グレード（6 項目）',
              detail: '画面、フレーム／背面、レンズ、端子／ボタン、バッテリー（デスクトップ同期済みの健康度・充電回数を表示）、最後にグレード（A+ / A / A2 / B / C）を選択。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '4. レポート・送信・出力',
          title: 'レポート確認・アップロード・出力',
          lead: '結果は1項目ごとに端末へ即時保存されるため、ロックやアプリ切替でも消えません。',
          steps: [
            {
              title: 'レポート確認（View Report）',
              detail: '全項目完了で下部に「View Report」と「Upload Report」が表示されます。Failed 項目が先頭に並び、上部を開くと IMEI・シリアル・バッテリー健康度・充電回数を確認できます。',
            },
            {
              title: '自動・手動アップロード',
              detail: '「Automatic Upload」がオンなら完了時に設定済み Upload URL へ自動 POST。オフライン時はローカルキューに保持され、ネット復帰後に自動再送します。',
            },
            {
              title: 'JSON 出力',
              detail: 'レポート下部から全画面プレビュー、JSON コピー、AirDrop／共有シート出力、送信 Payload の確認ができます。',
            },
          ],
          callout: {
            tone: 'info',
            title: 'オフライン運用に対応',
            body: 'Wi-Fi 検査と送信以外はオフラインで完結します。未送信レポートは接続回復後に自動送信されます。',
          },
        },
      ],
    },

    pda: {
      tabLabel: 'Android PDA',
      badge: 'Giggle PDA · Android 8.0+',
      audience: '倉庫入出庫・棚卸・ピッキング',
      title: 'Android PDA マニュアル',
      intro: 'ハードスキャンキーとカメラの両方に対応。入荷・棚卸・移動・梱包・現場検品ラベル印刷をカバーします。',
      chapters: [
        {
          id: 'pda-setup',
          navTitle: '1. インストールとログイン',
          title: 'インストールとログイン',
          lead: 'APK を入れてログインすればすぐ作業できます。',
          prerequisites: [
            'Android 8.0+、倉庫 Wi-Fi 接続済み。',
            '作業アカウント、または管理者発行のログイン QR コード。',
          ],
          steps: [
            {
              title: '解凍してインストール',
              detail: 'このページの QR からダウンロード。.zip の場合は解凍して giggle.apk を開き、「提供元不明のアプリ」を許可します。',
            },
            {
              title: 'ログイン',
              detail: 'ID／パスワード入力、または QR ログインでデスクトップ／管理画面の QR を読み取ります。',
              result: 'ホーム画面が開き、上部に作業者と倉庫が表示されます。',
            },
          ],
        },
        {
          id: 'pda-scan',
          navTitle: '2. スキャンと重複防止',
          title: 'スキャン操作と重複アラート',
          lead: '各業務画面で入力欄をタップせず、そのまま物理スキャンキーを押せます。',
          steps: [
            {
              title: '物理スキャンキー（推奨）',
              detail: '側面または正面のトリガーを押してバーコード／IMEI を読み取ります。',
            },
            {
              title: 'カメラ読み取り',
              detail: '画面上の QR や傷んだラベルは、画面内のカメラアイコンから読み取れます。',
            },
            {
              title: '音で重複を判別',
              detail: '正常読み取りは短い確認音とハイライト。重複時は警告音とポップアップでブロックします。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '物理スキャンキーが反応しない場合',
            body: '端末の「Scanner Settings」でスキャン機能を有効にし、出力モードを Broadcast またはキーボード入力に設定してください。',
          },
        },
        {
          id: 'pda-modules',
          navTitle: '3. 業務モジュール一覧',
          title: '業務モジュール早見表',
          lead: '担当業務に合わせて選択します：',
          referenceTitle: '主なモジュール',
          references: [
            {
              label: 'IMEI 照会／在庫照会／出荷待ち分析',
              detail: 'スキャンで棚番・グレード・状態・履歴と出荷待ち一覧を確認。',
            },
            {
              label: '棚卸／ロケーション移動／クロスドック',
              detail: '棚番を選んで連続スキャン。ロケーション整合性を自動チェック。',
            },
            {
              label: '受注引当／梱包出荷／仕入返品',
              detail: '受注ごとのピッキング・検品梱包、不良入荷の返品スキャン。',
            },
            {
              label: '検品入力／グレード判定／修理／ラベル',
              detail: '現場での検品・グレード・修理登録と IMEI ラベルの即時再印刷。',
            },
          ],
        },
        {
          id: 'pda-maintenance',
          navTitle: '4. 下書き・ログ・更新',
          title: '下書き保存・ログ・アプリ更新',
          lead: '不安定な倉庫 Wi-Fi でもデータを守ります。',
          steps: [
            {
              title: '下書き自動保存',
              detail: '大量スキャン中にアプリ切替や通信断が起きても明細をローカル保存。再入場で続きから送信できます。',
            },
            {
              title: 'ログのコピー',
              detail: 'エラー時は「マイページ → 動作ログ」（直近 200 件）からコピーしてサポートへ共有します。',
            },
            {
              title: 'アプリ内アップデート',
              detail: '新版検出後に自動ダウンロードし、SHA-256 と署名を検証してからインストーラーを起動します。',
            },
          ],
        },
      ],
    },

    desktop: {
      tabLabel: 'デスクトップ（ログイン不要）',
      badge: 'ログイン不要モード · macOS / Win / Linux',
      audience: '端末読取・一括アクティベーション・ローカル印刷',
      title: 'デスクトップ マニュアル（ログイン不要）',
      intro: 'アカウントなしで USB 読取、一括アクティベーション／初期化、Giggle Check 導入、テンプレート編集、ローカルラベル印刷が使えます。',
      chapters: [
        {
          id: 'desktop-install',
          navTitle: '1. OS 別インストール方法',
          title: 'インストール方法（macOS / Windows / Linux）',
          lead: 'このページからご利用 OS のパッケージを入手します。次回以降はアプリ内で自動更新されます。',
          steps: [
            {
              title: 'macOS（Apple Silicon / Intel）',
              detail: '左上  →「この Mac について」でチップを確認（M 系は arm64、Intel は x86_64）。.dmg を開き、Giggle.app を「アプリケーション」へドラッグして起動します（署名・公証済み）。',
            },
            {
              title: 'Windows（Win 10 / 11 64-bit）',
              detail: 'GiggleSetup.exe を実行してインストール（ポータブル ZIP も利用可）。USB で iPhone を読み取るには、Apple モバイルデバイスドライバ（iTunes または Apple Devices）が必要です。',
            },
            {
              title: 'Linux（Ubuntu / Debian x86_64）',
              detail: 'ZIP を展開し端末で ./giggle/giggle を実行します。USB で iOS 端末を扱う場合は先に sudo apt install libimobiledevice-utils libimobiledevice6 usbmuxd を入れ、usbmuxd を起動してください。',
            },
          ],
          callout: {
            tone: 'info',
            title: 'アップデートについて',
            body: 'SHA-256 検証付き自動アップデータを内蔵しているため、新版はアプリ内からそのまま更新できます。',
          },
        },
        {
          id: 'desktop-entry',
          navTitle: '2. ソフト概要とログイン不要入口',
          title: 'ソフト概要とログイン不要モード',
          lead: 'USB 読取・一括アクティベーション／初期化・サーマルラベル印刷をまとめたデスクトップアプリ。社内アカウント不要で起動後すぐ使えます。',
          steps: [
            {
              title: 'ログイン不要モードを開く',
              detail: 'ログイン画面右下の「Use without signing in」をクリック。読取やアクティベーションだけなら、ログイン画面上部バーから「iDevice」「Activate & Reset」を直接開けます。',
            },
            {
              title: '言語切替とタブ操作',
              detail: '上部バーで 7 言語とライト／ダークを切替可能。開いているタブを右クリックすると「他を閉じる」「すべて閉じる」が使えます。ウィンドウ終了前にタブを閉じてください。',
            },
          ],
          referenceTitle: 'ログイン不要モードの範囲',
          references: [
            {
              label: '使える機能',
              detail: '上部バー：iDevice、Activate & Reset。左メニュー：ラベル印刷、テンプレート編集、モデル対応表、カラー対応表、設定、ログ。',
            },
            {
              label: '対象外',
              detail: '社内 ERP 在庫照会、オンライン印刷キュー、社内商品コード生成は含まれません。',
            },
          ],
        },
        {
          id: 'desktop-idevice',
          navTitle: '3. USB 読取（iDevice）',
          title: 'USB 読取（iDevice）',
          lead: 'ケーブル接続だけで自動認識し、段階的に端末情報を読み込みます。',
          steps: [
            {
              title: '接続して信頼をタップ',
              detail: 'データ通信対応ケーブルで接続し、iPhone 側で「信頼」＋パスコード入力。モデル・容量・カラー・UDID・IMEI/IMEI2・シリアル・iOS・バッテリー健康度・充電回数が自動表示されます。',
            },
            {
              title: '詳細情報と生 JSON',
              detail: '「詳細を見る」で ECID、SIM トレイ状態、ベースバンド、基板／カメラ／画面などの部品シリアルを確認可能。生 JSON 表示やテキストエディタ出力もできます。',
            },
            {
              title: 'クイック操作',
              detail: '各カードから直接「アクティベーション」または「リセット」を開き、その端末を選択済み状態で一括画面へ渡せます。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '接続しても認識されない場合',
            body: '充電専用ケーブルでないか確認してください。Windows は Apple モバイルデバイスドライバ、Linux は usbmuxd の起動を確認し、再検出または抜き差し後に「信頼」を押してください。',
          },
        },
        {
          id: 'desktop-activate',
          navTitle: '4. 一括アクティベーション・初期化・照会',
          title: '一括アクティベーション・リセット・レポート照会',
          lead: '最大 8 台を同時処理。1時間ごと／本日の台数を集計し、ローカル Excel へ自動保存します。',
          steps: [
            {
              title: '基本設定を入力',
              detail: '端末言語（8言語）、バッチ番号（auto_activate/日付-バッチ.xlsx に保存）、Wi-Fi SSID とパスワードを指定します。',
            },
            {
              title: '自動化オプションを選択',
              detail: '「自動アクティベーション」（初期設定スキップ、アクティベーションロックは即赤表示）、「Wi-Fi 自動送信」、「アプリ自動インストール」（USB で Giggle Check を導入し検査プランと端末情報を同期）、「完了後シャットダウン」を必要に応じてオンにします。',
            },
            {
              title: '個別メモと初期化同期',
              detail: '各カードでグレード・番号・備考を入力でき、その場で「ラベル印刷」も可能。Giggle Check 導入済み端末は下部「初期化」で再インストールせず最新プランと端末情報だけ同期できます。',
            },
            {
              title: 'リセットと検品レポート照会',
              detail: '「リセット」タブで一括消去（eSIM データプラン保持、自動リセット対応）。「検品レポート照会」では IMEI 単位の検索や、auto_activate/*.xlsx への結果一括書き戻しができます。',
            },
          ],
          callout: {
            tone: 'info',
            title: 'ネット接続が必要な操作',
            body: 'アクティベーションは Apple サーバー、Giggle Check 導入・プラン取得・レポート照会はネット接続が必要です。初期化のみ・USB 読取はオフラインで動作します。',
          },
        },
        {
          id: 'desktop-print',
          navTitle: '5. プリンター・テンプレート・印刷',
          title: 'プリンター設定・テンプレート・ローカル印刷',
          lead: 'USB 直読みデータとローカルの device_mapping.xlsx を使って印刷します。初回のみプリンターとテンプレートを設定してください。',
          steps: [
            {
              title: '1) プリンターと DPI を設定',
              detail: '「設定」でサーマルプリンターと DPI（203 / 300 など、プリンター別に保存）を選択。macOS でドライバ不足時は「ラベルプリンタードライバの導入／修復」（Deli DL-888D-PRO / DL-888B / DL-760DW・汎用 TSPL 対応）を実行します。',
            },
            {
              title: '2) テンプレートを編集',
              detail: '「テンプレート編集」で用紙サイズ（mm）・余白を決め、内蔵 40 項目（IMEI/SN バーコード・QR、モデル、カラー、バッテリー、不良表、CE/WEEE/Triman アイコン等）をドラッグ配置。複数ページやカスタム文字・表・画像にも対応。',
            },
            {
              title: '3) 現場印刷・Excel 一括印刷',
              detail: '「ラベル印刷」で接続すると右側にプレビュー表示（ドラッグ微調整可）。左側で自動印刷・自動アクティベーション・自動消去・自動シャットダウン・バッテリー交換基準値を切替でき、Excel 出力／取込による一括印刷も可能です。',
            },
            {
              title: '対応表とログ',
              detail: '「モデル対応表」「カラー対応表」で絞り込み確認や「更新」による同期が可能。印刷・接続エラーは「ログ」からコピーして確認できます。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '一括印刷の前に 1 枚テスト印刷',
            body: '未登録の新機種は USB 直読み文字列のまま印刷されます。用紙やテンプレート変更後は必ず 1 枚試し刷りして位置ズレを確認してください。',
          },
        },
      ],
    },
  },
}
