# VINTAGE ALARM ANALYTICS — Cloudflare Worker

VINTAGE ALARM専用の非公開アクセス解析ダッシュボード。

## 現在の目的

アクセス数を眺めるためではなく、

`X / YouTube / 検索 → 入口ページ → 次の興味`

が成立したかを確認する。

## 主な表示

- RANGE: 1H / 3H / 24H / 7D / 30D / ALL / CUSTOM
- GROUP BY: AUTO / 30 MIN / 1 HOUR / 1 DAY / 7 DAYS / MONTH
- Visits / Page views
- X Visits / YouTube Visits / Organic Search
- Pages per Visit
- Watch Entry Share
- Traffic Trend 折れ線
- Acquisition Trend 折れ線
- Entry Pages 横棒
- Traffic Mix ドーナツ
- Site Flow
- SNS → WATCH ENTRY（SNS別の入口回数を時計ページごとに集約。全SNSを分母に割合を補助表示）
- Campaign Funnel（折りたたみ）
- Referrer host / path
- Country / Device
- MAPPING AUDIT / UNMAPPED path
- LOW SAMPLE 警告

主要KPIとグラフを先に表示し、Campaign Funnel、流入元などの監査用テーブル、
SEO / GEOツールは必要なときだけ開ける折りたたみへまとめている。

Campaign Funnelの投稿情報はブラウザのlocalStorageにのみ保存し、GitHubやCloudflareへ書き込まない。
X / YouTubeを選び、投稿URL・投稿日時・リンク追加日時・対象ページ・手入力指標を登録できる。リンク追加日時をTraffic Trend / Acquisition Trend上のマーカーとして利用する。既存のplatform未指定レコードはXとして読み込む。

## データ

Cloudflare Web Analytics / RUMをGraphQL APIから読む。

時間粒度は選択期間に応じて細かいbucketを試し、利用できない場合は粗いbucketへフォールバックする。

- 1H: 5分 → 15分 → 1時間
- 3H: 15分 → 5分 → 1時間
- 24H: 1時間 → 15分
- 7D / 30D: 日 → 1時間

## セキュリティ

WorkerはBasic Authで保護する。

- CF_API_TOKEN
- CF_ACCOUNT_ID
- DASHBOARD_PASSWORD

はCloudflare Worker Secretにのみ保存する。
API token・Account ID・パスワードをGitHubへコミットしない。

## ホスト移行基準線

2026-09-10を旧GitHub Pagesから `https://vintagealarm.github.io/` への移行日として固定する。
Traffic Trend / Acquisition Trendには `HOST MIGRATION` マーカーを表示し、既存のX / YouTube施策マーカーと同じ時間軸で判別できるようにする。
これはJSTの日単位の基準線であり、正確な切替時刻を示すものではない。旧ホストと新ホストは別計測として保持し、移行をまたぐ数値を同条件の連続データとして比較しない。

Workerは `vintagealarm.github.io` と `orima1995-create.github.io` を別々のGraphQL filterで取得する。画面とAI exportでは合算を主指標として返し、NEW / OLDの内訳と別系列も保持する。合算Visitsはhost別Visitsの足し算であり、ドメインをまたいだユニーク人数ではない。施策比較は新ホストだけを対象にする。

## ChatGPT / AI向け read-only export

ダッシュボード本体のBasic AuthやCloudflare API tokenを共有せず、集計データだけを一時的に読み出すための経路を用意する。

流れ:

1. ダッシュボード右上の `AI COPY` を押す。
2. 現在選択中のwindowに対するread-only exportをブラウザ内で取得する。
3. 集計JSONに、このブラウザへ取込済みのSEO/GEOスナップショットと手動Index記録を `discovery` として付け、クリップボードへコピーする。
4. そのJSONをChatGPTへ貼る。

`workers.dev` のURLをChatGPT側Web取得が拒否する環境でも分析できるよう、通常運用はURL共有ではなくJSONコピーを使う。

`AI URL` は短縮URLの本文とexport markerを発行時に検証する。HTTP 200の静的案内ページは成功扱いしない。URL fragmentの `discovery` はブラウザ取込データの最新要約のみ（全行はAI COPY）、手動取込・未検証・対象期間を明示する。未取込は `NOT_IMPORTED`、読込不能は `UNREADABLE` であり、ゼロ件ではない。Googleの認証付き自動取得は未実装。詳細な共有契約は `measurement/metrics.md`。

手動でも、Basic Auth済みのブラウザで `/api/ai-share-link?window=7d` を開けば同じURLを取得できる。

対応range:

- 1h
- 3h
- 24h
- 7d
- 30d
- all
- custom（start / end必須）

`bucket` には auto / 30m / 1h / 1d / 7d / 1mo を指定できる。

`ttl` を秒で指定できる。最小5分、最大7日。省略時は24時間。

例:

`/api/ai-share-link?window=7d&ttl=86400`

export対象:

- Page views / Visits
- Pages / Entry Pages
- Channels
- Referrer host / path
- External entry flow
- Internal site flow
- SNS → WATCH entry
- Country / Device
- Traffic / Acquisition trend
- 直前同期間

含めないもの:

- Cloudflare API token
- Dashboard password
- IP address
- Cookie
- raw User-Agent
- Search Console / Google生成AIのImport snapshot

Search Console / Google生成AIのCSV Importは現時点でブラウザlocalStorageだけに保存されるため、Worker側exportには含まれない。取得不能なデータを自動取得済みとして扱わない。

署名鍵はWorker内だけにある `DASHBOARD_PASSWORD` と `CF_API_TOKEN` から専用鍵を導出し、HMAC-SHA256でRANGE / GROUP BY / CUSTOM日付を含むanalytics scopeと有効期限に結び付ける。どちらのSecretもURLやレスポンスには出さない。署名付きURLはread-onlyだが、有効期限内はURLを知る相手が閲覧できるため、必要な相手以外へ共有しない。

## URL表示名

Worker内のPAGE_NAMESで管理する。

- TOP
- HISTORY
- OWNER'S NOTES
- Basis Alarm
- Pierce Duofon
- Cyma Time-O-Vox
- Cyma OWNER'S NOTE
- Smartwatch / HISTORY

未知Pathは既存名称へ丸めずUNMAPPEDとして警告する。

## 注意

- X Link clicksとCloudflare X Visitsは同一指標ではない。
- YouTube Views / Likes / 平均視聴率とCloudflare YouTube Visitsも同一指標ではない。
- YouTubeアプリやWebViewでRefererが失われるアクセスはDirect / Unknownになり得る。
- Page viewsとVisitsは別定義。
- Cloudflare GraphQLのAdaptive datasetは長期間・複雑なqueryほどsampling解像度が変わり得るため、30D集計は最大7日単位に分割してWorker側で合算する。
- Search Consoleの表示回数 / Click / CTR / QueryとCloudflare訪問データを混同しない。
- Campaign Funnel内のCloudflare側数値は選択期間の比較値であり、投稿単位の完全帰属ではない。
- LOW SAMPLE中は数件差を傾向として断定しない。



## Zero-cost SEO / GEO Inbox

追加課金経路を作らない方針に変更した。

Google Cloud / Service Account / Search Console APIは使用しない。
Search Console本体のExportを入力にして、分析だけをVINTAGE ALARM ANALYTICSで行う。

入力:

- 通常Search Performance CSV
- Google生成AI Performance CSV
- URL Inspection結果は主要ページだけ手動記録

ダッシュボード:

- SEO Impressions
- SEO Clicks
- CTR
- Average Position
- Google AI Impressions
- Index Status
- CSV時系列
- Page / Query等のドリルダウン
- 前回Import比較
- conservative diagnosis

Search ConsoleでExportする際はCSVを選ぶ。
複数CSVが出た場合は、展開後にまとめて選択してImportする。

ImportデータとIndex Statusは現在ブラウザlocalStorageへ保存する。
API token、Google Cloud project、Billing accountは不要。

### Data interpretation

Search ConsoleのChartとTableは集計方法が異なる場合がある。
全体KPIはDate系CSVを優先し、Page / Queryはドリルダウンとして扱う。

Google生成AI Performanceは通常SEOと別Snapshotとして保存する。
AI ImpressionとAI ReferralとAI Citationを同一指標にしない。

### Cost rule

VINTAGE ALARM ANALYTICSの現段階では追加月額0円を優先する。
Billing accountや有料APIを前提とする実装は採用前に明示的に再評価する。


## Range / bucket comparison

Dashboard range and grouping are independent.

- Range presets: 1H / 3H / 24H / 7D / 30D / ALL
- CUSTOM: choose an inclusive JST start/end date.
- GROUP BY: AUTO / 30 MIN / 1 HOUR / 1 DAY / 7 DAYS / MONTH.
- AUTO maps short windows to 30m/1h, 7D to daily, 30D to fixed calendar 7-day blocks, and long ranges to monthly blocks.
- Seven-day buckets are calendar-fixed inside each month (1–7, 8–14, 15–21, 22–28, 29–month end), not rolling seven-day slices.
- The 29–month-end bucket is shorter than seven days and is marked SHORT. PARTIAL / SHORT / MIGRATION buckets are shown for context but are excluded from like-for-like delta comparison.
- The bucket containing the 2026-09-10 host migration is marked MIGRATION because OLD and NEW host conditions are mixed.
- The bucket comparison table shows PV / Visits / X / Search / Direct / Internal PV and the Visits delta only when both adjacent buckets are comparable.
- Cloudflare `sampleInterval` is surfaced as UNSAMPLED / SAMPLED / ESTIMATE. `sampleInterval=1` means the returned query group was not sampled; it does not mean the historical value can never be revised. A bucket cut by the selected range or current time is PARTIAL.
- Period-level quality uses the maximum `sampleInterval` across total / pages / referrers / flows / entries / countries / devices. Fixed GraphQL row limits are tracked separately as row coverage instead of silently assuming completeness.
- The dashboard/export also runs an arithmetic integrity cross-check. Complete unsampled mismatches are `FAIL`; sampled mismatches are `ESTIMATE_DRIFT`; sections that hit a row limit are `PARTIAL`.
- Analytics availability is conservatively bounded from the first repository evidence of the Web Analytics beacon on 2026-09-08 06:41:34 JST. Requests beginning earlier are clipped; periods entirely before the baseline return an error. The first measured day remains partial because activation time is not independently verified.
- ALL begins at the analytics availability baseline and has no previous-period comparison. Previous-period comparison is omitted whenever the preceding equal-length period would begin before the baseline.
- Long ALL / CUSTOM requests still use <=7-day Cloudflare slices, but slice fetching and top-level analytics tasks are concurrency-limited to avoid an unbounded GraphQL burst.
- Signed AI export links preserve RANGE / CUSTOM dates / GROUP BY so dashboard and AI analysis use the same slice.

- AI URL v2 preserves RANGE / GROUP BY / CUSTOM dates in the short relay path. Existing /s/v1/ preset links remain readable for compatibility.


## Rolling 30D sampling mitigation (2026-11-09 implementation scope)

Cloudflare Web Analytics retains 100% (unsampled) beacons for about 7 days, then downsamples older data. A 30D range that displays all query groups at ×10 is not precise for sparse VA traffic. Shorter GraphQL requests alone cannot reverse that loss.

To improve **future** 30D / ALL / long CUSTOM measurements, this Worker saves completed UTC day aggregates while they are unsampled. The existing SQLite Durable Object stores the daily period groups and a matching daily trend. A cron at 02:20 UTC captures the last six completed days, skipping already-stored days; a sampled, truncated, or mismatched day is rejected. Long-range queries preferentially use archived *full* UTC days, and fill missing/partial intervals from GraphQL. The response, dashboard, and AI URL report archived host-day coverage, while sampled fallback portions retain their `SAMPLED / ESTIMATE` status.

This preserves the existing Cloudflare measurement definitions, does not substitute Arrival Probe counts for Visits, does not require a new subscription, and does not claim to recover the past. Hourly / half-hourly historical source trends are still queried from Cloudflare rather than being reconstructed from daily archives. The archive is not a source for 7D live measurements.

Validation: `node check-analytics-archive.mjs`, `node check-entry-worker.mjs`, `node check-generated-html.mjs`, `node check-profile-wrapper.mjs`; check both PR CI and actual Worker deployment separately.

## AI COPY / AI URL — iOS Safari clipboard fix

A single tap of either button copies its contents. Safari requires a clipboard write to start inside the click gesture. The production handlers now synchronously call `navigator.clipboard.write([new ClipboardItem({ "text/plain": Promise<Blob> })])`, allowing the signed export or short relay API request to finish afterward. This fixes the prior `await fetch(...); clipboard.writeText(...)` ordering that routinely fell back to the iOS manual text-selection prompt. `COPIED` is shown only after successful write; failures show `ERROR`, not `READY` or a manual copy dialog. Existing payload format, auth, expiry and discovery integration are unchanged. Test with `node check-clipboard-gesture.mjs`.

This is **one tap to copy**, not silent clipboard modification on page load or automatic pasting into ChatGPT; browser security requires a user gesture and blocks cross-app paste automation.

## 音源別に記録された再生回数（初期設定はオフ）

TOPの2音源と試聴室の8音源を、音源ID・掲載場所・ページ言語ごとに集計する。再生中にメディア上の位置が計0.4秒進んだとき、音源ごとに1回。シーク、読込、エラー、プレーヤー上のミュート・音量ゼロは除く。一時停止からの再開は重複させず、TOPの停止操作・再生終了後の再生は新しい1回とする。端末の消音状態、人が聴いたか、人数、聴了は判定しない。

- 送信するのは音源ID、場所、言語、その再生限りの乱数のみ。既存の除外設定を開始時・送信時に参照し、読み取れなければ送らない。認証情報や参照URLを付けない。再送はしない。
- 保存するのはサーバー時刻の分単位の合計、上限管理用の単位時間と件数、重複防止の一時ハッシュと失効時刻。ハッシュは15分で失効し、アラームで削除する。合計には保存期限を設けない。到着・日次アーカイブとは別の名前付きオブジェクトを使う。
- 集計は認証済みの専用GETだけ。通常の解析、共有・AI向けデータには含めない。表示は直近の確定分まで。CUSTOMは日本時間の日付で指定する。開始前は「未計測」、開始をまたぐ場合は開始後のみ。取得失敗と記録0件は区別する。送信除外・通信障害・受付制限による未着は復元できない。Originは人による再生の証明ではない。

### 検証と有効化の順序

1. Node 22.13以降で `node --test cloudflare/analytics-dashboard/recording*.test.mjs`。実音源試験は隔離環境でのみ、ビルド変数 `PUBLIC_RECORDING_PLAY_ENABLED=true` を設定して `npm run build`、PlaywrightとM4Aを再生できるブラウザーで `node scripts/check-recording-play.mjs` を実行する。ブラウザーの選択は `RECORDING_BROWSER_CHANNEL`。テストは全通信をローカルで受け、実際の集計に書き込まない。
2. 有効化前に告知・除外手段・費用を確認する。Workerはオフのまま認証と非公開範囲を検証する。検証専用環境で既存SQLiteオブジェクトの名前分離・再起動後の保存・削除アラームを確認し、専用のレート制限バインディング `RECORDING_PLAY_GATE` を検証する。共有の識別子を流用しない。分・日ごとの全体上限はエッジ制限の代わりにはならない。
3. いずれかが未確認ならオフを維持する。公開承認後、Workerに将来のUTC正分 `RECORDING_PLAY_FROM`（形式：`YYYY-MM-DDTHH:mm:00.000Z`）と `RECORDING_PLAY_ENABLED=true` を設定し、開始前にサイトのビルド変数を有効にして反映を確認する。未設定・開始前・認証設定不足・制限または保存先の利用不可では書き込まない。サイトは送信失敗にかかわらず再生できる。反映が遅れた場合は開始時刻を繰り下げる。
4. 停止はWorkerの有効化フラグを外し、その後サイトをオフで再構築する。現行の開始時刻は連続した計測期間を1つだけ表す。中断後、旧開始時刻で再開してはならない。中断前も含める場合は、欠測期間を表現できるまで再開しない。
