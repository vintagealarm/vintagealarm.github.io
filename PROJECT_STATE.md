# VINTAGE ALARM — CURRENT PROJECT STATE

更新日: 2026-12-13

この文書は、VINTAGE ALARMで作業を再開するときに最初に読む「現在位置の索引」です。

重要: この文書は実装そのものの正本ではありません。本番・確定状態はGitHub `main` と対象ファイルを確認します。作業中のbranch / PRがある場合は、そのbranch / PRと対象ファイルを先に確認し、`main`との差分だけを理由に未実装・旧仕様と判断しません。ここには、現在の目的、判断基準、変更禁止事項、失効済み仕様、未解決事項、完了条件を短く保持します。

## 1. CURRENT GOAL

VINTAGE ALARMは、機械式アラーム腕時計の歴史・実機・音・一次資料／専門資料を、過剰な編集的解釈を加えずに公開するサイトです。

現在の運用上の主眼:

- 完成済みWATCHページとOWNER'S NOTEの品質維持
- HISTORY / OWNER'S NOTES / WATCH間の導線維持
- 検索・SNS・外部AIから既存ページが発見可能かの観測
- 流入後に実機・音・写真・資料・次の時計へ自然に進めるかの観測
- 実装、検証、公開、成果観測を分離して記録する

検索流入最大化そのものを目的にしない。本文の水増しや大量ページ生成は行わない。

## 2. SOURCE OF TRUTH

作業コンテキストごとの優先順位:

1. 作業中のbranch / PRがある場合: そのbranch / PR、対象ファイル、`main`との差分
2. 本番へmerge済みの確定実装: GitHub `main`
3. 実際に公開されている状態: deploy成功後のlive site
4. この `PROJECT_STATE.md` の現在判断・ルーティング
5. 分野別ルール / 方針
6. 計測・実験ログ
7. Git履歴・過去監査文書
8. 会話記憶
9. 推測

作業branch / PR上では、`main`に存在しないことだけを理由に変更を削除・巻き戻ししません。まずbranch / PRのdiff、目的、未完了変更を確認します。`main`は本番・確定基準であり、作業中差分の存在を否定する根拠ではありません。

分野別の正本:

- サイト本文・階層・WATCH仕様: `SITE_RULES.md`
- デザイン / UI / motion / mobile: `DESIGN_ENGINEERING.md`
- SEO / AIO方針: `strategy/seo-aio.md`
- 英語入口: `strategy/english-entry.md`
- ドイツ語入口: `strategy/german-entry.md`
- 計測定義: `measurement/metrics.md`
- 現在までの実験結果: `measurement/experiment-log.md`
- SNS運用ルーター: `measurement/.internal/.virtual/social/ROUTER.md`（SNS / 布教 / Instagram / X / YouTube / SNSとVA Analyticsの突合では最初に読む）
- SNS再利用資産の横断索引: `measurement/.internal/.virtual/social/content-inventory.md`（現行asset索引＋時計横断rolling `AI_PROPOSED`候補棚。AIがSource-backed候補を分類して継続追加し、ユーザーは棚から時計＋内容を選んで KEEP / MERGE / SPLIT / DROP を確定する。1個体を完了してから次へ進む必要はなく、KEEP済みassetも後日選択可能。動画採用後だけContent Assignment Registryで ASSET → CONTENT → MEDIA を USER_CONFIRMED 予約。事実正本は各WATCH等へ戻る）
- 外部AI観測: `measurement/aio-observation-log.md`
- Council / 焼いて: `council-worker/V3.md` + `council-worker/README.md` + `council-worker/src/v3.ts` + `council-worker/src/index.ts`; 7の誕生経緯・設計根拠は `research/COUNCIL_V3_COURT_JESTER_DESIGN.md`
- **個人時計台帳 / 所持・取得・OH・現在状態（cross-repo）**: `orima1995-create/watchdiary-ios` Issue **#21 CURRENT OWNED** を入口とし、取得遍歴は #60、保有意志は #23、周辺時計は #25、個体別CURRENT Issue（例: #58 Watchlarm / #31 CYMA）を必要に応じて追加取得する。公開VINTAGE ALARM repo内に台帳を重複生成しない

`CHANGE_DECISIONS.md` は仕様・判断の時系列台帳です。「いつ・何を・なぜ変えたか」を追う場合はここを確認します。`PROJECT_STATE.md` は現在値、`CHANGE_DECISIONS.md` は履歴を担当し、役割を分離します。

`MIGRATION.md`、`REFACTOR_AUDIT.md`、日付付き監査記録は履歴資料です。現在仕様と衝突する場合は、上記の作業コンテキスト、現在の `main`、分野別正本を順に確認します.

## 3. CURRENT BASELINE

確認済みの現行基準:

- 正規公開ホスト: `https://vintagealarm.github.io/`
- 旧 `orima1995-create.github.io/orima1995-creator.github.io/` はlegacy扱い
- 主な公開セクション: HISTORY / OWNER'S NOTES / WATCH / HOW THEY RING。独立RESEARCHの公開可否は下記の設定を参照
- SMARTWATCHはHISTORYのエピローグ。検索流入目的ではなく `noindex,follow`、sitemap対象外
- 日本語WATCH本文が多言語版の意味上の正本
- 公開中のWATCH routeの正本は `src/content/watches/*.md` の `published: true`。**公開本数と対象一覧をこのStateへ固定しない**。`public/llms.txt` と各checkerは作業時点のfrontmatterへ追従する。Analytics運用上の **measurement target 5本**（Basis / Pierce / Cyma / Citizen / Westclox）は公開状態とは別の固定groupingとする
- **ARSA Blind Alarmは `published: true` がユーザー意図のCURRENT。** 2026-10-19のユーザー明示指示「公開してよいです」により、通常WATCHをJA / EN / DEで正式公開する。公開集合は固定本数ではなく全WATCHのfrontmatterへ動的追従する
- 6個体のSNS再利用は `content-inventory.md` を商品棚として管理する。OWNER'S NOTEは1個体1完成物で分割禁止。実投稿証拠は `instagram-published-copy.md`、数値は `instagram-insights-timeseries.md` のまま分離する
- SNS再利用の現行運用は **micro-Reel ACTIVE**。`content-inventory.md` の独立資産を原則 `1 Reel = 1要素` の短編動画へ分解し、画面文字は最小限、1操作・1機構・1ディテール単位で扱う。静止画カルーセルは補助扱い。これは2026-10-03 Wittnauer 10WA静止画カルーセルの観測を受けた比較施策であり、「静止画は常に不利」「動画なら必ず伸びる」という因果確定ではない。実績評価は今後のmicro-Reel Insightsで別途観測する
- Xの投稿本文生成・language / audience / character limit / transformation / destinationのCURRENTは Social Router の **X CURRENT OUTPUT CONTRACT** を正とする。このStateへ値を複製しない
- OWNER'S NOTES一覧の正本は `src/data/owners-directory.json`
- OWNER'S NOTEの新規 `catch` / `ownersNote.lead` 開発・大幅改稿は `SITE_RULES.md` の**全WATCH共通Catch / Lead開発プロトコル**を必須とする。比較母集団は固定の代表数本ではなく、作業時点で `published: true` の日本語WATCHすべて。候補ごとに発案者 / 派生元、VA温度比較、採否・現在状態を保持し、Catch / Leadの実ファイル変更時はCIのcopy provenance gateを通す。
- WATCH末尾「次の一本」の正本は `src/data/watch-recommendations.ts`
- WATCH研究メタデータ / 修正履歴の正本は `src/data/watch-research/` と `src/data/watch-research.ts`
- RESEARCH表示は `src/data/research-settings.json` の `published` で公開可否、`locales` で公開言語を制御する
- 独立RESEARCHは [`research-settings.json`](src/data/research-settings.json) で `published: false`。**RESEARCH公開対象は日本語のみ。** `locales: ["ja"]` は対象言語で、公開中ではない。通常のARSA WATCHはJA `/arsa-blind-alarm/`、EN `/en/arsa-blind-alarm/`、DE `/de/arsa-blind-alarm/` で公開。`src/content/watches/arsa-blind-alarm.md` の `published: true` が3言語共通release gateで、EN / DE本文は `src/data/watch-locales/arsa-en.json` / `arsa-de.json` のPages CMS編集データを参照。3言語プレビューは `noindex,nofollow,noarchive`・sitemap外。本編04の別録「指で読む腕時計」はJA / EN / DEで公開し、同じWATCH公開フラグに連動する。[別録仕様](research/ARSA_APPENDIX_PAGE_SPEC.md)。
- 視聴者画面には制作・編集・公開状態のメタ説明を出さない。認証付きプレビューも同様で、保護は認証と `noindex` で行う
- HOW THEY RING上段の代表機はHISTORY正本の著名機を使う。現行の所有・掲載個体一覧を代表機として転記しない
- HOW THEY RINGの現行分類は **GONG / CASEBACK の2種類だけ**。詳細機構を第三・第四カテゴリへ増やさない。
  - **2分類にした理由**：このページの主目的は機構分類表を作ることではなく、実機の音を入口に「どう鳴っているか」を見て・聴いてもらうこと。入口でGONG / CASEBACK / BELL / PINの4分類を並べると、CASEBACK側に含まれる構造差を同列の大分類として扱うことになり、閲覧者にも個体カードにも細分類を要求する設計になる。
  - **採用した整理**：入口は「独立した発音体を叩くGONG」と「ケースバック側の構造を使って鳴らすCASEBACK」の2つに留める。CASEBACK内部の振動板・ピン伝達・ベル状発音体などの差はFIG.02–04で見せる。つまり「大枠2分類＋内部構造の代表例」であり、FIG.02–04は第三・第四カテゴリではない。
  - **この判断で守るもの**：掲載個体はGONG / CASEBACKだけで切り替え、各カードにFIG番号・詳細型名を付けない。音を聴く導線を分類学より前に置き、同じCASEBACKでも構造が大きく違うこと自体を発見要素にする。
  - **旧4分類を棄却した理由**：GONG / CASEBACK / BELL / PINを同階層に置くと、大枠とCASEBACK内部の機構差が混在する。分類粒度が揃わず、個体ごとの細分類まで波及するため不採用。新しい一次資料で大枠そのものを変更すべき根拠が出ない限り復活させない。
- 上段の図は分類体系ではなく「同じ大分類でも鳴らし方の構造差がある」ことを見せる代表例。個体カードへFIG番号や詳細機構分類を持ち込まない。
- FIG.01 GONG: OMEGA MEMOMATIC。現行表示は「輪状の音バネを叩く」。2026-09-25にJA / EN / DEをこの現行表現へ同期済み。機構説明の資料境界は引き続き個別出典で管理し、一般論だけで拡張しない。
- FIG.02 CASEBACK: 「振動板型 — VULCAIN CRICKET」。旧「膜状バック型」は失効。
- FIG.03 CASEBACK: 「ピン伝達型 — JUNGHANS MINIVOX」。
- FIG.04 CASEBACK: 「BELL-BASE型 — LANCO-FON · CAL.1241」。Lanco-Fon全体へ一般化しない。Cal.1241は資料上hammerがGlockeを打つことを確認したため、このcaliberに限定する。
- HOW THEY RINGの機構図根拠は、各FIGにつき確定的な1出典だけを折りたたみ表示する。原則『The Alarm Wristwatch』『ALARM AM ARM』を優先し、2冊で直接支えられない場合のみ外部資料1件を採用する。補助資料は内部検証用で、閲覧者へ列挙しない。GONG / CASEBACKと各型名はVINTAGE ALARMでの整理として明示する。
- HOW THEY RINGの掲載個体・分類・音源は [`src/content/how-they-ring/`](src/content/how-they-ring/) を参照。表示対象は [`試聴室の実装`](src/pages/lab/how-they-ring/index.astro) の表示順に従い、WATCHと試聴項目の両方が公開状態の個体。この索引には本数・分類の一覧を複製しない。
- Pierce DuofonのWECKER / SIGNALの表示と音源は [`pierce-duofon.md`](src/content/how-they-ring/pierce-duofon.md)、多言語の表示・録音注記は [`how-they-ring-localizations.ts`](src/data/how-they-ring-localizations.ts) を参照。ファイル名由来の WAKER / SILENT を表示ラベルへ戻さない。
- HOW THEY RINGのページ名／TOP入口表示名は **HOW THEY RING**。日英独TOPの展示は表紙直後、CONTENTSの前。配置は [`HomeLanding.astro`](src/components/HomeLanding.astro)、公開設定は [`how-they-ring-settings.json`](src/data/how-they-ring-settings.json) を参照。旧「音で選ぶ」は失効し、共通ハンバーガーメニュー内の日本語ラベルは「音で見る」。
- 履歴保持: **PR / branch / commit / decision / rejected・superseded候補は、整理だけを理由に削除しない。** 現行作業キューと履歴保存を分離し、不要になった作業は close / draft / superseded / HOLD 等で退避する。過去の取捨選択・訂正・撤回理由はGitHub履歴と `CHANGE_DECISIONS.md` から再参照できる状態を維持する。
- active queueと履歴の境界: **open PR = 現在の作業候補、closed / superseded PRとPRなしbranch = 原則HISTORY**。例外は会話または正本で明示的に作業中指定されたbranchのみ。これによりbranch数が増えても、履歴保存と現在作業の発見性を両立する。
- Manager Control Plane pilot: `.codex/MANAGER_CONTROL_PLANE.md`。Task Envelope field正本は `.codex/TASK_ENVELOPE_TEMPLATE.md`。lifecycle / Chat Audit / VerifierはManager、分野固有CURRENT / write contractは各domain ownerを正とし、このStateへ再定義しない
- Fail-Closed Inference Guard: `.codex/FAIL_CLOSED_INFERENCE_GUARDS.md` + `.codex/inference-guard-cases.json`。推論規則本文はGuardを正とし、このStateはpointerのみ
- OWNER'S NOTE Slides PNG exporter: `tools/owner-note-slides/README.md` + `tools/owner-note-slides/manifest.json` + `scripts/export-owner-note-slides.mjs`。制作正本はprivate Google Slides `1Lcz0CEZncDw1GncI4RMY6qDmfO4Fknq4NvpGtBZAaLk`、現行6 WATCH × JA / EN / DE = 18 slideをmanifestで固定し、派生PNGは1600×2233を実ピクセル検査してartifact化する。GitHub Actions自動書き出しは `GOOGLE_SERVICE_ACCOUNT_JSON` secretと当該deckへのViewer共有が必要で、公開リンク化はしない
- `.codex/config.toml` では multi-agent は無効。Manager Control Plane pilotでも明示指示なしに有効化しない
- CouncilのCURRENT仕様本文はこのStateへ複製しない。`## 6. ACTIVE WORK / CURRENT OBSERVATION POINTERS` の **Council現行仕様** pointerから `council-worker/V3.md` / `council-worker/README.md` / `council-worker/src/v3.ts` / `council-worker/src/index.ts` を必要時だけ取得する。`焼いて` / 番号のlauncherは `PROJECT.md` §1を正とする。

この一覧だけで対象ページの実装状態を断定しない。編集前に必ず対象ファイルと、作業中branch / PRがある場合はそのdiffを確認する。

## 4. DO NOT CHANGE WITHOUT EXPLICIT INSTRUCTION

- OWNER'S NOTE原文
- 確定済みキャッチコピー
- 資料に基づく確定本文
- 日本語正本の意味・比喩・構成・温度・事実確度
- 一つの記事修正を理由とした共通テンプレート / サイト全体設計
- 指定外のレイアウト、画像、文言、導線

翻訳では自然さのための要約・意訳・追加説明・編集的再構成をしない。

ユーザーが「ここだけ」「他は変更不可」と指定した場合は、差分編集を優先し、指定外を改善しない。

## 5. CURRENT STATE SEMANTICS

作業状態は必ず分ける。

1. `IMPLEMENTED` — コード / 文書へ反映した
2. `VERIFIED` — 必要なbuild / test / browser / mobile / link / metadata等を確認した
3. `DEPLOYED` — 公開環境へ反映されたことを確認した
4. `OBSERVED` — 検索 / SNS / AI / analytics等で成果を観測した

`IMPLEMENTED` を `DEPLOYED` と呼ばない。`DEPLOYED` を検索・流入・AI露出の成功と呼ばない。

未実行の検査は未実行と記録する。

## 6. ACTIVE WORK / CURRENT OBSERVATION POINTERS

現在動いている施策・観測の具体値は、このファイルへ重複保存しません。最新状態は以下を確認します。

- 作業中の未merge変更: **open PRをactive queueの第一入口**とし、そのPRのbranch + `main`との差分を確認する。PRなしbranchは、会話・正本で明示的に作業中と指定されている場合のみactive扱いする。branchの存在だけではactiveとみなさない
- merge済みの本番実装: GitHub `main`
- 実際の公開状態: deploy成功後のlive site
- 検索 / SNS / Analytics施策: `measurement/experiment-log.md`
- 外部AI発見性 / 意味保持: `measurement/aio-observation-log.md`
- 検索・AIO全体方針: `strategy/seo-aio.md`
- Council現行仕様: `council-worker/V3.md` + `council-worker/README.md` + `council-worker/src/v3.ts` + `council-worker/src/index.ts`。四代目（2026-10-19ユーザー採用）の追加実装は `council-worker/src/fourth-jester.mjs`。正本は `council-worker/V3.md` 四代目 CURRENT 節。Worker配備は別結果。
- Modern De Luxe研究: **研究証拠のCURRENT owner**は `research/MODERN_DE_LUXE_LEDGER.md`、採用済みG0研究方針は `research/MODERN_DE_LUXE_STRATEGY_RESET_20261003_JESTER.md`。旧Draft PR #135のその他39ファイルは出典・履歴・未採用草稿として同PRに保持し、時計とライターの同一事業者／ムーブメントの未解決を解決済みにしない。公開WATCHへの自動転記はしない
- 個人時計台帳: `orima1995-create/watchdiary-ios` #21を主入口に、#60 / #23 / #25および個体別CURRENT Issueへroute

### CYMA Time-O-Vox Chronomètre — VA準拠テストページ

- 状態: `DEPLOYED`。本番の既存RESEARCHページは未変更
- 採用方向: A / OWNER'S NOTE寄り
- URL: `https://vintagealarm.github.io/lab/cyma-chronometre/owners-note/`
- 認証: なし。公開テストページのためID・パスワードは不要
- 検索: `noindex,nofollow`、sitemap対象外
- 本文の流れ: Chronomètre仕様の資料確認 → 現存17件の表記差 → TavannesのUNADJUSTED事例 → MIH／Neuchâtelで掲載個体を特定できなかった地点
- 観測表: 初期状態は閉じる。開くと18K／YGを表示し、SSは二段目で折りたたむ。Movement No.は番号帯表示
- 本文から除外: 編集メモ風の「根拠／観測／推論」、三段要約、Chronomètre論証と別系統の故障研究
- 対象実装: `src/components/CymaChronometrePrototype.astro`、`src/components/CymaSpecimenTables.astro`、`src/styles/cyma-chronometre-prototypes.css`

進捗照会では上記URLと「認証なし」を回答する。実在するパスワードは公開Gitリポジトリへ保存しない。将来認証付きページへ移す場合も、GitにはURLとユーザー名、利用するSecret名だけを記録し、パスワード本体はGitHubまたはCloudflareのSecretsで管理する。

理由: 数時間〜数日で変わる数値や公開状態をこのファイルにも複製すると、古い状態を復活させる原因になるため。上記のCYMAテストページは、進捗照会時にアクセス先を即答できるよう明示的に残す例外とする。

## 7. SUPERSEDED / REJECTED BASELINES

- HOW THEY RINGを GONG / CASEBACK / BELL / PIN 等の4分類へ戻す
- CASEBACK個体をFIG.02/03/04の詳細分類でカード分類する
- FIG.02の「膜状バック型」表記を復活させる
- FIG.04をcaliber指定なしの「LANCO-FON」全体へ一般化する
- HOW THEY RING入口名を「音で選ぶ」へ戻す
- Pierce Duofonの表示ラベルへ WAKER / SILENT を使う

新証拠または明示的な仕様変更がない限り復活させない。

- 旧公開ホストをcanonicalとして扱う
- `ownedSortYear` を復活させる。現在は `ownedSortKey`
- 所有個体年代からHISTORY年代を自動生成する
- WATCH末尾の「次の一本」を年代順へ自動フォールバックする
- RESEARCH非公開をCSSで隠す。非公開時は生成HTML自体へ出さない
- SMARTWATCHを通常の検索流入ページとして扱う
- SEO目的だけでOWNER'S NOTEや完成済みWATCH本文を書き換える
- Calibre DB化、ブランド百科事典化、FAQ大量生成、検索語差し替え型ページ量産
- AIOだけを理由にllms.txtやQ&A分割、本文細切れ化を増やす
- build成功だけでデザイン変更を検証済みとする
- `TEST SURFACE`、`非公開プレビュー`、`PUBLIC`、`CMS EDIT`、音源準備中、追加予定などの制作メタを視聴者画面へ表示する
- Council V1の「焼いて」で即2chスレを開始する仕様
- Council V1の `quick / project / deep-web-10` が人数と継続ラウンド数を一体で固定する仕様
- Council V1の QUICK=継続×2 / PROJECT=×3 / DEEP WEB=×4 の固定反復
- Council住民へ架空の人口属性を足して多様性の代用にする方向

個別案件の棄却候補は、その案件の研究台帳・PR・実験ログ側を正本とし、このファイルへ大量複製しない。

## 8. OPEN ISSUES

プロジェクト全体として常に確認が必要な未解決領域:

- 検索表示 / クリック / サイト来訪 / 回遊のどこで落ちているかは、同一指標として扱わない
- X / YouTube側のクリック・再生とCloudflare Entry Visitsを1対1対応とみなさない
- 外部AIがページを引用したことと、意味を正しく保持したことを分けて評価する
- AI Assistant ReferrerとAI回答内での自然露出を同一視しない
- 2026-09-10のホスト移行をまたぐ期間比較は同条件比較として扱わない

個別の未解決事項は `measurement/*`、`strategy/*`、研究用PR / 台帳を確認する。

## 9. COMPLETION CONDITIONS

作業開始時に最低限、次を固定する。

- 現在のbranch / PR / `main`との関係
- 対象URL / 対象ファイル
- 変更する内容
- 変更しない内容
- 合格条件
- どの状態まで行うか: IMPLEMENTED / VERIFIED / DEPLOYED / OBSERVED
- 多言語修正は、EN / DEの全公開routeをbuildで検査し、main merge後に全生成HTMLのlive artifact parityと全公開WATCH / 独立研究のsemantic live checkが通るまでDEPLOYEDとしない。branch / PRに修正文があるだけの状態は本番反映と扱わない。
- 現行仕様・判断・方針・棄却候補が変わる場合、`CHANGE_DECISIONS.md` へJST日時・変更・理由・旧状態/棄却・影響範囲・検証状態・関連PR/commit・日時根拠を同じ変更セットで記録する
- PR完了前にmerge-base以降のcommit / changed filesとdecision logを突合し、判断変更の未記録が0件であることを確認する
- GitHub時刻を根拠にする場合はUTC原文とJST換算を併記し、`npm run check:decision-log` を通す

通常の完了順序:

調査 → 作業コンテキスト確認 → 対象特定 → 差分編集 → **変更した表示文言・公開フラグと全build/live gateの旧文字列・旧仕様を突合** → 必要な検証 → diff確認 → deploy → live確認 → 必要なら成果観測

公開導線・ラベル・release flagを変更した場合は、`scripts/check-build-output.mjs` / `scripts/check-live-site.mjs` / layout対象route / workflowの該当gateを同時監査する。旧ラベルを検査条件に残したまま「反映待ち」と判断しない。過去に通常数分で反映していたサイトで長時間liveが変わらない場合は、待機やキャッシュを先に推測せず、**最後に成功したdeploy以降の変更とgateの不整合を最優先で調べる**。IMPLEMENTEDやmain pushを完了報告に使わず、ユーザーが公開まで求めた作業はliveで目的物を確認してDEPLOYEDとする。

エラーが自力で解決可能な場合は、そのままユーザーへ返さず原因を特定して再試行する。

## 10. STARTUP ROUTING

新しい作業を始めるときは、全資料を毎回読むのではなく次の順序にする。

1. `PROJECT_STATE.md`
2. 現在のbranch / PRを確認し、`main`との差分と未完了変更を把握する
3. 今回の対象ファイル / 対象URL
4. 今回に必要な分野別ルールだけ読む
5. 必要な実測ログ / Web / 資料を読む
6. 実装・検証へ進む

例:

- WATCH本文修正 → `SITE_RULES.md` + 対象WATCH
- UI / 画像 / mobile修正 → `DESIGN_ENGINEERING.md` + 関係する `SITE_RULES.md` + 対象component
- SEO / AIO → `strategy/seo-aio.md` + 必要な `measurement/*`
- Analytics → `measurement/metrics.md` + 対象worker / dashboard
- 翻訳 → `SITE_RULES.md` + 該当言語strategy + 日本語正本
- 焼いて / Council → `council-worker/README.md` + `council-worker/src/index.ts`

対象が絞れているのに、理由なくリポジトリ全走査や全ルール再読をしない。
