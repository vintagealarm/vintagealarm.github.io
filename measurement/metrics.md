# VINTAGE ALARM — 計測定義

更新日: 2026-09-24

## 公開URL移行

- 2026-09-10以降の正規URL: `https://vintagealarm.github.io/`
- 旧URL: `https://orima1995-create.github.io/orima1995-creator.github.io/`
- 旧GitHub Pages URLはリポジトリ移管では転送されないため、旧リポジトリを転送専用サイトとして残す。
- 新旧は別のCloudflare Web Analyticsサイトとして保持する。2026-09-10をまたぐ比較では、ホスト変更と計測タグ変更を注記する。
- 管理ダッシュボードの正規集計ホストは`vintagealarm.github.io`とし、旧base pathは過去データの正規化対象として残す。

## 原則

数字を増やすことより、何が増えたかを区別できることを優先する。

同じ現象を複数の指標で二重計上しない。
取得できない指標を推測で埋めない。
計測条件が変わった場合は、比較期間に注記する。
**このファイルは計測定義の正本であり、個別スクリーンショットや時点観測の保存先ではない。** 新しい観測は、該当するdomain log / experiment log / canonical time seriesがある場合だけそちらへ記録する。

## 計測の役割分担

### Cloudflare Web Analytics — 来訪 + 性能

既存のCloudflare Web Analyticsを計測の主系統とする。

来訪:
- Page views
- Visits
- Path
- Referrer host / path
- Country
- Device

性能:
- LCP
- INP
- CLS
- Page load time

### VINTAGE ALARM ANALYTICS — 管理者用表示層

Cloudflare Web Analytics / RUMをGraphQL APIから読み、VINTAGE ALARM用の名称へ変換して表示する。

実装:
- 基礎集計: `cloudflare/analytics-dashboard/worker.js`
- 本番ラッパー / エントリ: `cloudflare/analytics-dashboard/profile-worker.js`
- Wrangler設定: `cloudflare/analytics-dashboard/wrangler.toml`
- デプロイ元: `vintagealarm/vintagealarm.github.io` の `Deploy Analytics Worker` workflow
- Worker: `vintage-alarm-analytics.orima1995.workers.dev`
- Basic Authで管理者だけが閲覧する

`profile-worker.js` は基礎集計を壊さず、公開URLの名称・SNS着地先・主要ページ集計とXプロフィール専用URLを本番表示へ正規化する。公開状態と、別運用上の measurement target の括りは混同しない。

GraphQLのsite scopeは原則 `requestHost` で切る。Cloudflare Web AnalyticsのsiteTagは、導入時の `3f7f9454e132415ebf8ffa04122e16e3` からcanonical host移行commit `0790f1f9` で `862adb1fcab1439f899cccf093361ee9` へ変更されている。全期間を現在のsiteTag 1個でfilterするとlegacy host期間を欠落させ得るため、単一siteTag固定filterは使わない。将来siteTagをqueryへ追加する場合は、先にlive GraphQLでhost × siteTag × 期間の分布を確認し、必要ならhost / 期間別に適用する。

表示:
- RANGE: 1時間 / 3時間 / 24時間 / 7日 / 30日 / ALL / CUSTOM
- GROUP BY: AUTO / 30分 / 1時間 / 1日 / 7日 / 月
- Page views / Visits
- 直前同期間比
- URL → ページ名
- ENTRY SOURCE → PAGE
- SITE FLOW
- X
- YouTube
- Instagram
- Facebook
- Other SNS
- Organic Search
- Direct / Unknown
- AI Assistant
- Other Referral
- Host Migration（旧・新ホスト間。内部回遊とは別）
- Internal Navigation（同一ホスト内のみ）
- Referrer host / path
- Country
- Device
- 未登録PathのMAPPING AUDIT

Cloudflare API tokenはWorker Secretにのみ保存し、GitHub Pagesやブラウザへ公開しない。

### ChatGPT / AI read-only export

施策判断をChatGPT側でも同じ集計値から行えるように、管理画面とは別に短時間だけ有効なread-only exportを使う。

- `/api/ai-share-link` はBasic Auth必須。
- WorkerがHMAC署名付きの `/api/ai-export` URLを発行する。
- 署名はRANGE / GROUP BY / CUSTOM日付を含むanalytics scopeと有効期限に結び付ける。
- 有効期限は最小5分、最大7日。
- exportはCloudflare Web Analyticsの集計値だけを返す。
- flowは `externalEntryFlows` / `internalFlows` / `migrationFlows` に分離する。旧ホスト↔新ホストの遷移を内部回遊へ混ぜない。
- SNS着地先の再配分はfull dashboardの `flows`、AI exportの `externalEntryFlows` のどちらでも同じ結果になるようにする。
- VA2 fallbackでは内部回遊を `internalVisits` と `internalPV` に分ける。`internalVisits` はInternal Navigation channelのVisits、`internalPV` は `internalFlows` のPage views合計。Visitsが0でも内部遷移PVは存在し得るため、単一の `internal` 値は使わない。
- VA2 fallbackの `pages` は全ページの `Page views/Visits`、`entries` は入口ページの `Visits/Page views` とする。内部遷移だけで増えたPage viewを入口数へ混ぜない。
- compact `external` / `flow` / `handoff` はcountry/deviceなど表示しない次元を先に集約してから上位20件へ切る。`externalCoverage` で表示group数・全group数・表示Visits・全Visits・flow行の完全性を明示し、省略を完全データのように見せない。
- `sampleParts` は total / pages / referrers / flows / entries / countries / devices の順で各query groupの `sampleInterval` を保持し、periodの `quality` はその最大値で判定する。`coverage` は pages / referrers / flows / entries / countries / devices の固定limit到達有無を明示する。
- freshnessの `latestBucket` は最終イベント時刻ではなく最新の非ゼロ集計bucket。`gapLower` はそのbucket終了からの経過下限で、現在進行中bucketでは0でも「計測遅延0」を意味しない。
- `integrity` は同じperiod内で total と pages / channels / flows / countries / devices の再集計値を突合する内部整合チェックとする。row coverageが完全かつ該当queryがunsampledなのに差が出た場合だけ `FAIL`、sampling中の差は `ESTIMATE_DRIFT`、row limit到達で完全性を保証できない項目は `PARTIAL` とする。これはCloudflareのconfidence intervalの代用ではなく、export内部の算術矛盾を検出する別レイヤー。
- VA2の `compare` は `previous-period` / `none` を明示し、比較対象期間が存在しないALL等では `previous=NA` とする。取得不能を `0/0` として表示しない。
- VA2のtrend statusは `PARTIAL / MIGRATION / SAMPLED / ESTIMATE` 等の複合状態を省略せず保持する。
- Cloudflare API token / Dashboard password / IP / Cookie / raw User-Agentは返さない。
- サーバーの `/api/ai-export` はブラウザlocalStorageを読めない。`AI COPY` はブラウザで取込済みSEO/GEOの全保存スナップショット・手動Index記録を `discovery` として付加する。`AI URL` はfragmentの `discovery` に最新要約のみを付加し、全CSV行は含めない。fragmentはHTTP取得本文には届かないので、要約を読むには共有されたURL文字列も参照する。
- `discovery` は手動取込・サーバー未検証であること、取込日時、CSV日付行から分かる期間を明示する。Analyticsの選択期間と自動的に揃えない。未取込は `NOT_IMPORTED`、読込不能は `UNREADABLE`、欠落指標は `null`。Googleからの自動取得・AI回答の引用や正確性の検証とは区別する。
- `AI URL` 発行時は渡す短縮URLそのものの本文・export markerを確認する。静的案内ページのHTTP 200は失敗にし、AI COPYを案内する。発行時の成功を将来の取得成功やAIクライアント側の取得保証へ拡張しない。

このexportを使ったChatGPT分析でも、`実装済み / 公開済み / 成果観測済み`を分け、X流入・検索流入・AI Assistant Referrerを混同しない。

## Arrival Probe（診断用・RUM前段）

X等のLink ClickとCloudflare Web Analytics Entryの差を切り分けるため、canonical siteではCloudflare RUM beaconより前に**診断専用のearly arrival probe**を送る。

目的は新しい成果KPIを増やすことではなく、次の2区間を分離すること。

- 外部click → HTML/inline script実行地点
- HTML/inline script実行地点 → Cloudflare RUM ingestion

実装条件:

- endpoint: `https://vintage-alarm-analytics.orima1995.workers.dev/api/arrival-probe`
- storage: SQLite-backed Durable Object `ArrivalProbeStore`（single named store `global`）
- 保存する次元: `requestPath` と粗いreferrer classのみ
- referrer class: X / Facebook / Instagram / YouTube / Search / Watchuseek / Internal / Direct / Other
- Cookie、localStorage ID、IP、raw User-Agent、raw referrer URLは保存しない
- 管理者opt-outがONのブラウザではprobeも送らない
- canonical origin以外からのbrowser POSTは受け付けない
- probe値はCloudflare Web Analytics Visitsへ混ぜない
- AI export/VA2では `probe` / `probeRows` として診断値を別レイヤーで返す
- `probe` は `available/total/x/sampleInterval/complete` の順。Durable Object側はsamplingしないため、available時の`sampleInterval`は1
- Durable Object binding / queryが利用不能な場合は0件扱いにせず `available=0` とする

判定例:

- X Link Click 3 / early probe 3 / RUM Entry 1 → HTML到達後〜RUMで欠落
- X Link Click 3 / early probe 1 / RUM Entry 1 → 2 clickはHTML実行地点まで未到達
- X Link Click 3 / early probe 2 / RUM Entry 1 → click→HTMLとHTML→RUMの両方で欠落

このprobeは**診断装置**であり、恒久的な訪問指標・ユニークユーザー指標ではない。原因特定後に維持・撤去・別方式への置換を判断する。

## Visits / Page views / Entryの扱い

Page viewsとVisitsを同一視しない。

Cloudflare Web AnalyticsのVisitsは、外部サイトまたはDirectから始まったページビューを基準にする。
**Visitsはユニークユーザー数・実人数ではない。** 同じ人物による別の入口発生を人物単位でdedupeした値として扱わない。
内部遷移ではPage viewが増えてもVisitsが0になり得る。

`Direct / Unknown` は、入口行で利用可能なreferrer hostが記録されていない分類とする。直打ち・ブックマークだけを意味せず、参照元を取得できなかった流入を含み得るため、`Direct` 単独へ縮めて確定表示しない。

`Internal Navigation` は **request hostとreferrer hostが同じ場合だけ** とする。正規ホスト `vintagealarm.github.io` と旧ホスト `orima1995-create.github.io` の間をまたぐreferrerは `Host Migration` として分離し、SITE FLOWや内部回遊数へ加えない。host移行導線は別表・`migrationFlows`で観測する。

ページ表の`ENTRY VISITS`は、そのページが外部流入またはDirectの入口になった回数として読む。

`ENTRY SOURCE → PAGE`では、`requestPath + refererHost + refererPath`を同じGraphQL集計行で取得する。
別々に集計したPageとReferrerを推測で結び付けない。

`SITE FLOW`では、同一ホストをRefererに持つ内部遷移だけを表示する。旧↔新ホスト間は `HOST MIGRATION FLOW` として別表示する。

## URL → 表示名の監査

表示名は必ずraw `requestPath`を残したまま変換する。

現在の主要マッピング:
- `/` → TOP
- `/history/` → HISTORY
- `/en/history/` → HISTORY (EN)
- `/de/history/` → HISTORY (DE)
- `/owners-notes/` → OWNER'S NOTES
- `/en/owners-notes/` → OWNER'S NOTES (EN)
- `/de/owners-notes/` → OWNER'S NOTES (DE)
- `/sources/` → SOURCES
- `/en/sources/` → SOURCES (EN)
- `/de/sources/` → SOURCES (DE)
- `/basis-alarm/` → Basis Alarm
- `/wittnauer-10wa/` → Wittnauer Cal.10WA
- `/pierce-duofon/` → Pierce Duofon
- `/cyma-time-o-vox/` → Cyma Time-O-Vox
- `/citizen-alarm/` → Citizen Alarm
- `/westclox-watchlarm/` → Westclox Watchlarm
- `/en/{watch}/` / `/de/{watch}/` → 各言語版WATCH名（公開route実体があるものを個別マッピング）
- `/how-they-ring/` → How They Ring
- `/en/how-they-ring/` → How They Ring (EN)
- `/de/how-they-ring/` → How They Ring (DE)
- `/cyma-time-o-vox/chronometre/` → Cyma Time-O-Vox Chronomètre
- `/en/cyma-time-o-vox/chronometre/` → Cyma Time-O-Vox Chronomètre (EN)
- `/de/cyma-time-o-vox/chronometre/` → Cyma Time-O-Vox Chronomètre (DE)
- `/cyma-time-o-vox/owners-note/` → Cyma OWNER'S NOTE
- `/history/smartwatch/` → Smartwatch / HISTORY

SNS着地先の再配分でもTOPを既知ページとして扱う。X等から `/` へ入ったVisitsを `other` に残さない。

base path、末尾スラッシュ、URLエンコード差を正規化する。
既知マッピングに一致しないPathは`UNMAPPED`として表示し、勝手に既存ページ名へ丸めない。

新規ページ公開時は表示名マッピング、SNS → WATCH ENTRY、主要ページリストを同時に確認する。`WATCH ENTRY SHARE` は公開WATCH route mapから自動導出し、公開状態とは別の `measurement target` groupingで絞り込まない。言語gateway（`/en/` / `/de/`）自体もWATCH entryへ数えない。
Analyticsの実測で新しい公開Pathが `MAPPING AUDIT` に出た場合は、その場で対象ページの実体を確認し、正規表示名・分類・主要ページリストを `measurement/metrics.md` と実装へ同期する。観測値そのものは `measurement/experiment-log.md` に残し、トップレベル状態ファイルへ重複保存しない。

## 管理者アクセス除外

母数が小さい段階では管理者自身の確認アクセスが結果を大きく歪めるため、最優先で除外する。

公開サイトはブラウザ単位のlocalStorageフラグ`vintageAlarmAnalyticsOptOut`を確認し、ONの場合Cloudflare beaconを読み込まない。

設定:
- 任意ページを `?__va_analytics=off` 付きで一度開く → そのブラウザを除外
- `?__va_analytics=on` → 計測へ戻す

PC / スマホなどブラウザごとに設定する。
除外設定前に発生した過去アクセスは遡って消えない。

## VINTAGE ALARMで分ける流入

最低限、次を分ける。

- X
- Instagram
- Facebook
- Other SNS
- Organic Search
- Direct / Unknown
- Other Referral
- AI Assistant系リファラー（取得できる場合）
- Internal Navigation

既知のAI Assistant hostは汎用検索ドメイン判定より先に分類する。特に `gemini.google.com` を `google.*` のOrganic Searchへ吸収しない。通常の `google.com` / `google.co.jp` 等はOrganic Searchのまま扱う。Google検索面に統合されたAI機能など、referrer hostだけで分離できないものはAI流入へ推測分類しない。

同じ流入を複数カテゴリへ二重計上しない。

## X / YouTube導線の検証

X Analytics / YouTube StudioとCloudflareを1対1の同一指標として扱わない。

X:
- Impressions
- Engagements
- Detail expands
- Link clicks

Cloudflare:
- X / YouTube / SNS Entry Visits
- Entry destination
- Referrer host / path
- その後のSITE FLOW

特定投稿のLink clicksやYouTubeの再生回数とCloudflareの7日集計を直接比較しない。YouTubeアプリ等でRefererが渡らない場合はDirect / Unknownになり得る。
投稿直後の検証には1H / 3H / 24Hを使い、同じ時間帯へ寄せる。

可能な場合はGraphQLの`refererPath`でX投稿のstatus pathを確認する。
ただしX / t.co / WebViewの仕様で完全な投稿単位識別ができない場合は、推測で補わない。

## ページ単位

優先して見るページ:

- TOP
- HISTORY
- OWNER'S NOTES
- Basis Alarm
- Pierce Duofon
- Cyma Time-O-Vox
- Citizen Alarm
- Westclox Watchlarm

WATCHページでは、
1. 入口になったか
2. どの流入元から入ったか
3. 次のページへ進んだか

を分けて見る。

## Duofon基準実験

基準日:
- 2026-09-07 — WATCH v1.0完成・ギャラリー実装
- X既存投稿へのサイト導線追加日は別途記録する

比較単位:
- 投稿直後: 1時間 / 3時間 / 24時間
- 継続: 7日 / 30日

見る項目:
- Duofon Page views / Entry Visits
- XからのEntry
- SearchからのEntry
- SITE FLOW
- Country
- Device

## 検索データ

Search ConsoleとCloudflareを混同しない。

Search Console:
- 表示回数
- クリック
- CTR
- 平均掲載順位
- Query

Cloudflare Web Analytics:
- 実際のサイト訪問
- ページ閲覧
- Entry source
- Referrer
- Country / Device
- Site flow

`Organic Search = 0`は、検索結果への表示が0という意味ではない。
表示されたがクリックされていない状態はSearch Consoleで確認する。

## Country / Device / Browser / OS

CountryとDeviceは継続観測するが、母数が小さい段階では成功指標にしない。

Browser / OS / Navigation typeは取得可能でも、現時点では常設KPIにしない。
表示崩れ・ブラウザ依存不具合・特殊な遷移を調査するときの診断項目とする。

## Core Web Vitals

LCP / INP / CLS / Page load timeは集客成果ではなく、集客を阻害する技術問題の健康診断として扱う。
VINTAGE ALARM ANALYTICSの主画面へ無理に統合せず、Cloudflare本体で確認してよい。

## AI検索観測

AI検索での露出は補助観測として扱う。

固定質問を使う場合は、
- サービス / モデル
- 日時
- 言語
- 地域
- 検索機能の有無

を記録する。

AI Assistant Referrerが取得できても、AI回答内での自然露出そのものとは同一視しない。

## 成果判定

VINTAGE ALARM ANALYTICSの目的はアクセスカウンターではなく、

`X / 検索 → 時計ページ → 次の興味`

が成立したかを見ること。

次を別々に扱う。

1. 実装できた
2. 正常に公開できた
3. 発見・露出が増えた
4. 来訪が増えた
5. 狙ったページが入口になった
6. 次ページへ回遊した

数字が増えた場合も、SNS投稿、外部言及、季節性、管理者アクセス、計測変更など別要因を確認する。


## SNSリファラー監査

X / Instagram / Facebookを同一カテゴリにまとめない。

raw `refererHost` が以下を含む場合のみ分類する。

- X: `x.com` / `twitter.com` / `t.co`
- Instagram: `instagram.com`
- Facebook: `facebook.com`
- Other SNS: Threads / WhatsApp / LINE / LinkedIn等

Facebook / InstagramのRefererがあることだけで「公開投稿から人間が来た」と断定しない。
Web Analyticsは既知Botを除外する設定を使うが、アプリ内プリフェッチ・未識別自動アクセス・Link Shim・DM等の経路は別途raw host / pathで確認する。

特定SNS投稿の成果判定は、SNS側のLink clicksと同時間帯のENTRY SOURCE → PAGEを照合して行う。


## ダッシュボード可視化原則

上段ほど意思決定、下段ほど原因調査とする。

1. KPI
2. Traffic Trend
3. Acquisition Trend
4. Entry Pages / Traffic Mix
5. Site Flow
6. Campaign Funnel
7. Raw / Audit

時間推移は選択期間に応じて粒度を切り替える。
Campaign情報は管理者ブラウザのlocalStorageにのみ保存し、GitHubへ分析値をコミットしない。X / YouTubeのプラットフォーム種別を保存し、既存のplatform未指定レコードはXとして扱う。

Campaign FunnelのCloudflare側値は選択期間全体の比較値であり、SNS側Link clicksへの完全帰属とは扱わない。
投稿時刻は折れ線グラフのマーカーとして利用する。

Visitsが30未満の選択期間ではLOW SAMPLEを表示し、数件差を傾向として断定しない。

### 期間比較 / samplingの扱い

- RANGEとGROUP BYは別概念として扱う。RANGEは 1H / 3H / 24H / 7D / 30D / ALL / CUSTOM、GROUP BYは AUTO / 30分 / 1時間 / 1日 / 7日 / 月。
- 7日bucketは暦固定で 1–7 / 8–14 / 15–21 / 22–28 / 29–月末。29–月末は7日未満なので SHORT とし、通常の前bucket差分比較から除外する。
- 選択期間や現在時刻で切れたbucketは PARTIAL。2026-09-10のホスト移行日を含むbucketは MIGRATION。PARTIAL / SHORT / MIGRATION は表示しても同条件比較として扱わない。
- Cloudflare `sampleInterval=1` はそのquery groupがsamplingされていないことを示すだけで、過去値が永久に確定したことを意味しない。表示は UNSAMPLED / SAMPLED / ESTIMATE とする。
- Web Analyticsの利用可能期間は、repository上でbeacon追加を確認できる 2026-09-08 06:41:34 JST を保守的な下限とする。それより前を0アクセスとして扱わず、完全に開始前の期間は取得不可、開始前を含む期間は下限までclipする。初日の完全性は別途未確認。
- previous-periodは同じ長さの直前期間が上記下限以後に全て収まる場合だけ表示する。
- ALL / 長期CUSTOMでもCloudflare問い合わせは最大7日sliceを維持するが、GraphQL burstを避けるため並列数を制限する。
- AI COPY / AI URL / relay / VA2も同じRANGE・GROUP BY・CUSTOM日付・sampling状態を保持し、ダッシュボードとAI分析の切り口を一致させる。


## Evidence-gated実装ループ

SEO / GEO / SNS / Analyticsの追加機能は、毎回次の順で進める。

1. 公式ドキュメントを優先して最新仕様をWeb確認する
2. 「何を知りたいか」を問いに分解する
3. 取得できる事実 / 推測 / 取得不能を分ける
4. そのデータで意思決定が変わるかを確認する
5. 最小実装する
6. 実データで表示・定義・欠損を監査する
7. 問題がなければ次の層へ進む

取得できるからという理由だけでKPIやグラフを追加しない。
公式APIやエクスポート経路が確認できない指標は、自動取得済みのように見せない。

## Search Console / GEOの現在方針

追加月額0円を優先し、Google Cloud / Service Account / Search Console APIは現段階では採用しない。

2026-10-18のユーザー承認は「金がかからないなら承認」。同日12:13 JSTに「課金類の契約は一切してない」と明示された（ユーザー説明ベース。料金APIでの独立確認とは区別）。PR #249は新規有料サービス・プラン変更・有料APIを追加しない既存構成の修復として公開承認済みとし、再承認を求めない。AIが09:03 JSTに追加した料金API照会必須条件は、この追加説明に基づき撤回する。403は料金情報への閲覧権限不足であり、有料契約の証拠ではない。契約・課金設定の変更、Billing Read権限の追加は行わない。今後、有料サービスを追加する変更は今回の承認範囲に含めない。

通常SEO:
- Search Console UIからCSV Export
- Date / Page / Query / Country / Device等をDISCOVERY INBOXへImport
- Clicks / Impressions / CTR / Average Positionを保存・比較

Google生成AI:
- 専用Performance ReportからCSV Export
- Google AI Impressionを通常SEOとは別Snapshotとして保存
- Date / Page / Country / Deviceを確認

INDEX STATUS:
- 主要ページだけURL検査を手動確認
- ダッシュボードへ状態と確認日を記録

Search Consoleの直接Exportは表示中のChartとTableを出力するが、レポートによって構造が異なる。
全体KPIはDate/Chart系を優先し、Page / Queryは原因調査用に使う。

CSV Import履歴は現在browser localStorageへ保存する。


## 30D / ALL historical sampling and daily archive (2026-11-09 implementation scope)

- Cloudflare Web Analytics retains unsampled beacon data for about seven days. Data older than that is downsampled for long-term storage; splitting a sampled 30D query into smaller requests does **not** recreate deleted raw observations. Official source: https://developers.cloudflare.com/web-analytics/faq/
- The existing Worker obtains a complete UTC calendar-day aggregate before raw retention expires and stores it immutably in the existing SQLite-backed `ARRIVAL_PROBE_STORE`, under a separate `analytics_daily_archive` table. The scheduled task runs at 02:20 UTC and retries the last six completed UTC days; no new third-party service or paid plan is introduced.
- Each archive snapshot includes both raw grouped GraphQL results and daily trend points. Only data with `sampleInterval=1`, rows below their limits, a reconciled grouped pageview/visit total, and matching trend totals may be archived. A partial, truncated, failed, or sampled day is not elevated to exact data.
- For 30D / ALL / long CUSTOM periods, the Worker combines archived **full UTC days** with live Cloudflare GraphQL results for unmatched or partial days. Archive and live ranges must not overlap. Short windows (7D or less) remain live queries. Historical records are never overwritten with later sampled GraphQL re-fetches.
- Daily archive trend points are used only with `date`-based trend queries; 30m / 1h source buckets keep their original Cloudflare querying path, which can be sampled for older history.
- `archiveCoverage.archivedHostDays / eligibleHostDays` and the portable URL's `archive=A/B` state how much of the combined long-range observation has a stored unsampled daily basis. These are **host-days**, not visits or unique people. If even one fallback slice is sampled, the combined quality remains `SAMPLED / ESTIMATE`.
- The initial archive cannot recover the site's already-downsampled earlier dates. Coverage increases only after the scheduled capture executes; GitHub merge, deploy, durable storage health, and actual historic quality must be verified separately.

### AI COPY / AI URL — Safari one-tap clipboard contract (2026-11-09)

- Both existing share controls must **copy into the clipboard on a single tap**; they must not show a manual select-and-copy prompt as the normal path.
- On iOS Safari, clipboard writes require user activation. Calling `navigator.clipboard.writeText()` after awaiting a network request can lose that activation. The handler must call `navigator.clipboard.write()` synchronously inside the click, with a `ClipboardItem` whose `text/plain` Blob is resolved from the asynchronous signed export / relay request.
- `AI URL` continues to copy the verified short relay URL with the user browser's discovery fragment. `AI COPY` continues to copy the JSON export with the browser-local SEO/GEO import. Range and bucket must be preserved.
- Show `COPIED` only when the clipboard write promise succeeds. On network or permission error, show `ERROR` and the actual failure; do not quietly downgrade to a manual prompt or claim success.
- A website cannot silently write to an iOS Safari clipboard at page-load time, nor paste into a separate ChatGPT conversation. A **single user tap to copy** remains the supported contract; pasting into ChatGPT still requires user action. This limitation is browser security, not a promise of completely automatic cross-app delivery.
- Include the browser-gesture regression fixture in both the PR check and deployment checks.


## ChatGPT direct Analytics retrieval (2026-11-10)

User requirement: **do not make the user generate/paste AI COPY / AI URL for every analysis**. In addition to the protected live dashboard and short-lived signed relay, the GitHub-connected agent may read the latest successful scheduled GitHub Actions report without a user-issued URL:

- Repository workflow: `.github/workflows/agent-analytics-snapshot.yml`, name `Publish safe AI analytics snapshot (GitHub connector)`.
- Schedule: `13 */6 * * *` in UTC (four times daily), plus an initial `main` push or an explicit workflow_dispatch. GitHub schedules may be delayed; use the run's actual `collectedAt` and generatedAt, not the nominal cron time.
- Run `scripts/agent-analytics-report.mjs` with existing repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. These are passed to GraphQL but **never logged**. Do not request the Basic Auth dashboard password or signed relay links from the user.
- **On-demand mode**: the connected GitHub agent may add exactly `/va-analytics refresh` to the designated PR #278 conversation, triggering the same workflow. The job checks the PR number, literal command and comment author `orima1995-create` before using any Cloudflare secrets. Do not run arbitrary commands from comments. Poll that resulting run and read its JSON output; if the trigger is unavailable, use the latest successful scheduled run and label its age. An assistant action is required, not a user-generated URL.
- ChatGPT procedure: via connected GitHub, list `actions/workflows/agent-analytics-snapshot.yml/runs?status=success&per_page=10`; select the newest successful `snapshot` job; get its log with the GitHub connector; parse JSON between `VA_AGENT_REPORT_V1_START` / `VA_AGENT_REPORT_V1_END`. Verify schema `vintage-alarm-github-agent-report-v1`, collectedAt, four period keys, integrity, sampling and source before analyzing. If no successful run, explicitly state **AUTO_REPORT_UNAVAILABLE**, do not invent values or ask for AI URL as the default path.
- Public scope: **GitHub Actions logs in this public repository are readable by others**. The automated report intentionally emits only aggregate Visits/PV, channel-category counts, top page paths, time buckets and quality flags. It omits raw referrer URLs, country, device, arrival-probe rows, IP, cookie, User-Agent, credentials, SEO/GEO localStorage and per-user events. Raw protected Analytics remains Basic Auth only; GitHub actions access remains read-only. This is not a private channel.
- Important: the GitHub Actions collector calls Cloudflare GraphQL directly without the deployed Worker's SQLite Durable Object binding. Its 30D/ALL observations can remain sampled and are **not the exact daily-archive-adjusted dashboard output**. Report marks `longRangeArchive=NOT_ACCESSIBLE_IN_GITHUB_ACTIONS`. This difference must be disclosed, not quietly presented as parity. The prior user-issued AI URL remains available for optional higher-fidelity snapshots, not a routine prerequisite.
- Operational social attribution: **USER_CONFIRMED** `Instagram運用集計 = raw Instagram + raw Facebook`. Report `channels.instagramOperational`; retain `channels.instagramRaw` and `channels.facebookRaw`. VA2 AI URL adds `instagramOperational`, and signed export includes `operationalInstagram`. FB referrer is not independently proof of Instagram app/user actions, and never overwrite the raw origin. Do not report `IG=0; FB=2` as Instagram campaign zero when operational total is 2.
- Public channel reconciliation: `channels.hostMigration` and `channels.internalNavigation` retain the existing aggregate classifications and stay separate from each other and from attribution channels. `channelReconciliation.includedVisits` sums the mutually exclusive public groups once (`instagramOperational`, not raw IG and FB again). `totalMinusIncludedVisits` is signed total Visits minus that subtotal. Underlying `integrityStatus` is not this public subtotal check. `MATCH` is numeric agreement, not unsampled evidence; `PARTIAL` and `UNKNOWN_COVERAGE` do not establish completeness even on a numeric match. With complete coverage, a nonzero difference is `SAMPLED_MISMATCH` if sampled, otherwise `MISMATCH`. Never allocate a residual to a channel without source evidence; older reports lacking the two fields cannot split their historical residual. No row-level or additional telemetry is exported.
- Confidence: an Actions run with completed success is a concrete server-side result; a scheduled configuration without any successful run is **not** a completed automation.
