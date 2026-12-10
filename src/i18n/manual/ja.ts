import {
  ACTIVATE_EXCEL_SAMPLE_COLUMNS,
  ACTIVATE_EXCEL_SAMPLE_FILE,
  ACTIVATE_EXCEL_SAMPLE_ROWS,
  ACTIVATE_EXCEL_SAMPLE_SHEET,
} from './samples'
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
          navTitle: '1. 導入と権限',
          title: '導入と初回権限',
          lead: '初回起動で 3 つの権限を許可すればすぐ検査を始められます。',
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
          ],
          callout: {
            tone: 'warning',
            title: '権限を「許可しない」にしてしまった場合',
            body: 'iPhone の「設定 → Giggle Check」から該当権限をオンに戻し、アプリで再検査してください。',
          },
        },
        {
          id: 'ios-settings',
          navTitle: '2. 設定と検査プラン',
          title: '設定と検査プラン（Settings）',
          lead: '下部「Settings」タブで検査プラン・項目オン／オフ・許可グレード・送信先を設定します。',
          steps: [
            {
              title: 'テーマと言語',
              detail: 'ライト／ダーク／システム連動、および 6 言語（システム連動・簡体字・繁体字香港・英・仏・西）をアプリ単体で切替可能。',
            },
            {
              title: '検査プランと項目切替',
              detail: '「Inspection Plans」でオンライン取得またはデスクトップから USB 同期。「Inspection Items」で全 43 項目を個別にオン／オフでき、連動項目（カメラ＋画質、音声＋音質、3 マイク）はセットで切り替わります。',
            },
            {
              title: '許可グレードと送信設定',
              detail: '「Allowed Grades」（A+ / A / A2 / B / C）、「Upload URL」（HTTP/HTTPS）、「Automatic Upload」（既定オン）を設定。下部「Phone Information」でデスクトップ同期済みの IMEI・シリアル・バッテリー健康度を確認できます。',
            },
          ],
        },
        {
          id: 'ios-flow',
          navTitle: '3. 進捗ホームと操作',
          title: '進捗ホームと検査操作',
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
          navTitle: '4. ハード検査と合否基準',
          title: 'ハード検査と合否基準（37 項目）',
          lead: '37 項目のハード検査を収録（有効項目は適用プランに従います。望遠非搭載機は望遠 2 項目を自動スキップ）。各項目の判定基準：',
          referenceTitle: 'カテゴリ別の合否基準',
          references: [
            {
              label: '通信・SIM・NFC（5 項目）',
              detail: 'Wi-Fi・Bluetooth は自動判定。SIM 読取は発信確認（圏外／読込不可は Failed）。SIM 取出は抜忘れ防止（eSIM 専用機は自動スキップ）。NFC はタグ読取で自動合格。',
            },
            {
              label: '画面・タッチ（3 項目）',
              detail: 'LCD は白／赤／緑／青でドット抜け・シミ・黄ばみ・焼き付き・チラつきがなければ合格。ガラス面は黒画面で傷確認。タッチパネルは四辺＋対角の抜けや途切れがなければ自動合格。',
            },
            {
              label: 'ボタン・バイブ・ライト（6 項目）',
              detail: '電源＋音量上は同時押し（スクショ）で両方合格。音量下・アクション／消音は押下で自動合格。クリック感・振動・ライト光量が正常なら合格、沈み・引っかかり・異音・不灯は Failed。',
            },
            {
              label: '顔認証・センサー（6 項目）',
              detail: 'TrueDepth（Face ID）は枠内で自動合格（手動合格なし）。加速度・ジャイロは 3 辺接触で自動合格。コンパス・近接・回転は応答が滑らかなら合格。',
            },
            {
              label: '音声出力・3 マイク（7 項目）',
              detail: 'スピーカー・受話口・3 マイクは再生／録音完了で Passed 有効化。クリアで十分な音量なら合格、無音・極小・音割れ・ノイズは Failed。',
            },
            {
              label: 'カメラ・動画（10 項目）',
              detail: '前／背／超広角／望遠は撮影後すぐ画質確認へ、動画は 1 秒以上再生で Passed 有効化。鮮明で高速フォーカス・色味正常・音ズレなしなら合格；黒点／ホコリ・水跡・曇り・手ブレ・ピンボケ・暗転・色かぶりは Failed。',
            },
          ],
        },
        {
          id: 'ios-appearance',
          navTitle: '5. 外観・バッテリー・グレード',
          title: '外観・バッテリー・グレード判定（6 項目）',
          lead: '外観 5 項目は画面内で直接不良をチェック。1 つでもチェックすると Passed が無効になり Failed で確定します。',
          referenceTitle: '外観・バッテリー確認ポイント',
          references: [
            {
              label: '画面外観（Screen）',
              detail: '割れ・浮きがなければ合格。カバーガラス不良、研磨痕、画面の膨らみ・浮きがあればチェック。',
            },
            {
              label: 'フレーム・背面（Frame and back）',
              detail: '純正で変形・大きな傷がなければ合格。再塗装・外装交換・背面浮き・打痕／塗装剥がれ・フレーム傷をチェック。',
            },
            {
              label: 'レンズ・端子（2 項目）',
              detail: 'カメラリングや充電口に異常がなければ合格。リング再塗装、充電口摩耗、メッシュ破損があればチェック。',
            },
            {
              label: 'バッテリー（Battery）',
              detail: '上部にデスクトップ同期済みの健康度・充電回数を表示。基準内で充電正常なら合格；基準未満・800 回超・充電／ワイヤレス不良・膨張・急速消耗／発熱・再起動はチェック。',
            },
            {
              label: '外観グレード（Appearance grade）',
              detail: '許可グレード（A+ / A / A2 / B / C 等）から最終グレードを選んで Passed を押します。',
            },
          ],
        },
        {
          id: 'ios-report',
          navTitle: '6. レポート・送信・出力',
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
          navTitle: '1. インストールと利用開始',
          title: 'インストールと利用開始（macOS / Windows / Linux）',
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
          navTitle: '4. 一括アクティベーション',
          title: '一括アクティベーションと初期化同期',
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
          ],
          directoryGuide: {
            title: '自動アクティベーション Excel 保存先と OS 別の開き方',
            items: [
              {
                os: 'macos',
                label: 'macOS',
                path: '~/Library/Application Support/Giggle/auto_activate/',
                shortcut: '⌘ + Shift + G',
                howToOpen: 'Finder → メニュー「移動 → フォルダへ移動…」に上のパスを貼り付けて Enter で開けます。',
              },
              {
                os: 'windows',
                label: 'Windows',
                path: '%LOCALAPPDATA%\\Giggle\\auto_activate\\',
                altPath: '実際のパス：C:\\Users\\<ユーザー名>\\AppData\\Local\\Giggle\\auto_activate\\',
                shortcut: 'Win + R',
                howToOpen: 'Win + R で「ファイル名を指定して実行」を開き上のパスを入力して Enter、またはエクスプローラーのアドレスバーへ貼り付けます。',
              },
              {
                os: 'linux',
                label: 'Linux',
                path: '~/.local/share/Giggle/auto_activate/',
                altPath: '$XDG_DATA_HOME 設定時は $XDG_DATA_HOME/Giggle/auto_activate/',
                shortcut: 'Ctrl + H',
                howToOpen: 'ファイルマネージャーで Ctrl + H を押して隠しフォルダを表示するか、端末で xdg-open ~/.local/share/Giggle/auto_activate を実行します。',
              },
            ],
            namingLabel: 'ファイル名ルールとカスタム保存先',
            namingDetail: 'バッチ番号未指定時は「YYYY-MM-DD.xlsx」（例：2026-12-10.xlsx）、指定時は「YYYY-MM-DD-バッチ番号.xlsx」で保存されます。「設定 → データディレクトリ」を変更している場合は、その配下の auto_activate を参照してください。',
          },
          sampleTable: {
            title: '自動生成 Excel データサンプル（横スクロールで全 19 列を表示）',
            subtitle: '端末をアクティベーション・読み取りするたびに Records シートへ 1 行ずつ自動追記されます（最終列の「JSON」ボタンから全文表示・コピー可能）。',
            fileName: ACTIVATE_EXCEL_SAMPLE_FILE,
            sheetName: ACTIVATE_EXCEL_SAMPLE_SHEET,
            columns: ACTIVATE_EXCEL_SAMPLE_COLUMNS,
            rows: ACTIVATE_EXCEL_SAMPLE_ROWS,
          },
          callout: {
            tone: 'info',
            title: 'ネット接続が必要',
            body: 'アクティベーションは Apple サーバー、Giggle Check 導入とプラン取得もネット接続が必要です。',
          },
        },
        {
          id: 'desktop-reset',
          navTitle: '5. 一括リセット（消去）',
          title: '端末の一括リセット（Reset）',
          lead: '「Activate & Reset」画面上部で「リセット」タブへ切り替えると、オフラインで一括消去できます。',
          steps: [
            {
              title: '手動一括リセット',
              detail: '対象端末を選択（または全選択）して「選択をリセット」を押し、確認ダイアログで確定。既定で eSIM データプランは保持されます。',
            },
            {
              title: '自動リセットモード',
              detail: '「自動リセット」をオンにすると接続と同時に自動消去します（アクティベーション側の自動設定とは排他）。',
            },
          ],
          callout: {
            tone: 'warning',
            title: 'データは復元不可',
            body: '「自動リセット」をオンにする前に、消去対象外の端末を誤接続しないよう作業台を確認してください。',
          },
        },
        {
          id: 'desktop-report-query',
          navTitle: '6. 検品レポート照会・書戻し',
          title: '検品レポート照会と Excel 一括書戻し',
          lead: '「Activate & Reset」下部の「検品レポート照会」から、IMEI 検索や Excel への一括追記ができます。',
          steps: [
            {
              title: 'IMEI 単体検索',
              detail: '15 桁 IMEI を入力すると auto_activate/*.xlsx からシリアルを自動補完（未一致・重複時は手入力）し、グレード・備考・完了時刻・項目詳細を表示します。',
            },
            {
              title: 'Excel 一括書き戻し',
              detail: 'auto_activate/*.xlsx を複数選択でき（既存値の上書き選択可）、グレード・備考・詳細レポート・完了時刻・JSON の 6 列を書き戻した *-质检查询.xlsx を生成します。',
            },
          ],
        },
        {
          id: 'desktop-settings',
          navTitle: '7. プリンターと基本設定',
          title: 'プリンターと基本設定（Settings）',
          lead: '左メニュー「設定」でサーマルプリンター・DPI・既定テンプレートを先に整えます。',
          steps: [
            {
              title: 'プリンターと個別 DPI',
              detail: '既定プリンターと DPI（203 / 300 など）を選択。下部でプリンター別に DPI を保存でき、ネットワーク共有プリンターの認証情報も保存可能です。',
            },
            {
              title: 'macOS ワンクリックドライバ修復',
              detail: 'macOS で印字できない時は「ラベルプリンタードライバの導入／修復」をクリック（Deli DL-888D-PRO / DL-888B / DL-760DW・汎用 TSPL を自動構成）。',
            },
            {
              title: '既定テンプレートと作業設定',
              detail: '既定テンプレート、自動印刷、自動シャットダウン、バッテリー交換基準値、健康度の丸め方式、読取モード、フォント、データ保存先を設定できます。',
            },
          ],
        },
        {
          id: 'desktop-template',
          navTitle: '8. テンプレート編集',
          title: 'テンプレート編集（Template editor）',
          lead: '左メニュー「テンプレート編集」で実寸 mm 指定のラベルレイアウトを作成します。',
          steps: [
            {
              title: '用紙サイズと複数ページ',
              detail: '幅・高さ（mm、既定 40×30）、余白、DPI（変更時に要素を自動スケーリング）を設定。複数ページやフッター線にも対応。',
            },
            {
              title: '内蔵 40 項目と各種アイコン',
              detail: 'IMEI/SN バーコード・QR、端末情報 QR、モデル・カラー・地域、バッテリー健康度／回数、不良分類表、CE / WEEE / Triman などの法規アイコンをドラッグ配置。',
            },
            {
              title: 'カスタム要素と保存',
              detail: '自由テキスト・バーコード・QR・画像・任意行列テーブルを追加可能。複数選択の整列や枠線設定を行い JSON テンプレートとして保存します。',
            },
          ],
        },
        {
          id: 'desktop-print',
          navTitle: '9. ラベル印刷と Excel 一括',
          title: 'ローカル印刷と Excel 一括印刷（Label printing）',
          lead: '左メニュー「ラベル印刷」で USB 直読みデータや Excel から即座に印字できます。',
          steps: [
            {
              title: '接続プレビューと印刷',
              detail: '接続すると左に直読み項目（編集可）、右に実寸プレビュー（ドラッグ・リサイズ・ダブルクリック編集可）が出るので確認して「印刷」を押します。',
            },
            {
              title: '自動化トグルと単体操作',
              detail: '左側に自動印刷・自動アクティベーション・自動消去・自動シャットダウン・バッテリー交換基準値を配置。下部からシャットダウン／アクティベーション／消去も実行できます。',
            },
            {
              title: 'Excel 一括印刷',
              detail: '「テンプレート出力」で雛形を作り、記入後に「一括ファイル選択」で読み込むと連続印刷できます。',
            },
          ],
          callout: {
            tone: 'warning',
            title: '一括印刷の前に 1 枚テスト印刷',
            body: '未登録の新機種は USB 直読み文字列のまま印刷されます。用紙やテンプレート変更後は必ず 1 枚試し刷りして位置ズレを確認してください。',
          },
        },
        {
          id: 'desktop-mapping',
          navTitle: '10. モデル・カラー対応表',
          title: 'モデル対応表とカラー対応表',
          lead: 'ログイン不要モードの読取・印刷ではローカルの device_mapping.xlsx で内部コードを機種名・容量・カラーへ変換します。',
          steps: [
            {
              title: '絞り込み確認',
              detail: '左メニューの「モデル対応表」「カラー対応表」からモデル・容量・SKU・カラーで検索確認できます。',
            },
            {
              title: '最新表へ更新',
              detail: '「更新」を押すとサーバーから最新表を取得し、ローカル編集を保ったまま 3-way マージします。未登録機種は直読み原文を表示します。',
            },
          ],
        },
        {
          id: 'desktop-logs',
          navTitle: '11. 動作ログ',
          title: '動作ログとトラブル調査（Logs）',
          lead: '左メニュー「ログ」で USB 接続・アクティベーション・印刷の出力をリアルタイム確認できます。',
          steps: [
            {
              title: '閲覧とコピー',
              detail: '直近 400 行（最大 5,000 行）を表示。自動スクロール、選択コピー／右クリックコピーによる共有、表示クリアに対応。',
            },
          ],
        },
      ],
    },
  },
}
