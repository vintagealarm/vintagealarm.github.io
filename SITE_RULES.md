# VINTAGE ALARM — 編集・実装ルール

作業前に `AGENTS.md`、`strategy/seo-aio.md`、`measurement/metrics.md` も確認する。

## 原則

- 資料で確認した事実を書く。必要な関係だけ示し、そこで止める。
- 未確認事項は断定しない。資料間の差は差のまま扱う。
- OWNER'S NOTE原文は、明示指示なしに改変しない。
- キャッチコピー、感想、意味づけ、読者への煽りをAIが追加しない。
- 「面白いのは」「つまり」「単なる〜ではない」「現代につながる」等の編集的解釈を追加しない。
- OWNER'S NOTEのキャッチをDEEP DIVEで回収・説明しない。
- 通常の確定事実では著者名・文献名を本文で連呼しない。文献差そのものが論点の場合のみ本文で区別する。
- 外国語（英語・ドイツ語・フランス語など）の文案・UI文言・コピー・引用・説明を提示する場合、必ず直下に自然な日本語訳を併記する。短いラベルも例外なし。外国語だけを単独で提示しない。
- 多言語版の翻訳では日本語サイト本文を絶対正本とし、意味・比喩・構成・温度・事実の確度を勝手に変更しない。
- 原典・一次資料・専門資料の外国語表現は、時計専門用語や当時語の確認・補強に使う。原典に存在する表現を理由に、日本語正本へない意味・説明・コピーを翻訳本文へ輸入しない。
- 翻訳は逐語性だけを優先した不自然な直訳にはせず、正本の意味と役割を保ったまま対象言語として自然に読める文にする。ただし自然さのための要約・意訳・追加説明・編集的再構成はしない。
- 翻訳者は編集者にならない。OWNER'S NOTE、キャッチ、DEEP DIVEの役割分担を維持し、翻訳時に別セクションの表現を移植・統合・置換しない。

## サイト階層

- `HISTORY`：時代と技術上の問題を追う全体史。
- `OWNER'S NOTES / WATCH`：実機・個体から読む。
- `DEEP DIVE`：個別時計の機構、変遷、文献差、供給関係などを掘る。
- HISTORY本文で個別時計のDEEP DIVEまで説明しない。必要ならWATCHページへ送る。
- `RESEARCH`は`src/data/research-settings.json`の`published`で公開可否を制御し、`locales`で公開言語を限定する。公開対象言語ではTOP・セクションメニュー・HISTORY上の表示を同時に切り替える。中身がない間は非公開にする。
- `RESEARCH`が非公開のときはCSSで隠すのではなく、生成HTML自体へ出力しない。

## HISTORY

- 主題は「アラームを、腕へ。」。
- 年表を並べるだけではなく、腕時計へ載せる際に発生した小型化・動力・設定・音響・ケース・装着時の可聴性などの問題を軸にする。
- 1950年代を中心章として扱い、Vulcain Cricket / Jaeger-LeCoultre Memovox / Pierce Duofon / Cyma Time-O-Vox / Citizen Alarmなど、異なる構造上の回答を並べる。
- HISTORYの年代は、モデル・機構の歴史上の初出や節目を基準にする。所有個体の製造年代から決めない。
- HISTORYの年代データをOWNER'S NOTES一覧やWATCHの`spec.era`から自動生成しない。
- HISTORYからWATCHへリンクし、WATCHから該当時代のHISTORYへ戻れるようにする。
- HISTORY内のOWNER'S NOTESレールは、`owners-directory.json`に存在し、かつWATCHが公開済みの所有個体だけを表示する。未公開の予告カードをOWNER'S NOTESとして混在させない。
- `history-content.json`にはOWNERカードを重複保持しない。HISTORY内の所有個体表示も`owners-directory.json`を単一ソースとする。
- 最終章の見出しは「現状の到達点」。入口では皮肉やオチを説明しない。
- SMARTWATCHページはHISTORYから辿るエピローグとして扱い、検索流入を目的としない。`noindex,follow`とし、`sitemap.xml`から外す。
- SMARTWATCHページ内部でのみ通知過多のビジュアルを見せる。
- SMARTWATCHを機械式アラーム腕時計の直接的な系譜として断定しない。
- SMARTWATCH画像の前に「通知地獄」「皮肉」などのネタバレ見出しを追加しない。

## OWNER'S NOTES一覧

- `OWNER'S NOTES`は、完成したOWNER'S NOTEを所有個体の年代順に並べる一覧ページ。
- 一覧のデータソースは`src/data/owners-directory.json`とする。
- `ownedGroup`は一覧の大見出し用年代。短い年代ラベルだけを使い、個体の推定年代レンジをそのまま見出しにしない。
- `ownedEra`はカード内に表示できる所有個体の年代ラベル。個体年を確定できない場合は`c.1959–early 1960s`のように幅を持たせ、推定年を確定値として見せない。
- `ownedSortKey`は一覧順を決めるためだけの内部キーで、正確な製造年を意味しない。HISTORYの初出年代とは別データとして管理する。
- 旧フィールド`ownedSortYear`を復活させない。CMS・テンプレート・検証スクリプトも`ownedSortKey`へ揃える。
- 公開済みOWNER'S NOTEは`historyEra`を明示し、WATCHから戻るHISTORY上の位置を所有個体年代から自動推定しない。
- WATCH末尾の「次の一本」は`src/data/watch-recommendations.ts`の編集推薦を使い、年代順へ自動送出しない。推薦先と推薦理由をセットで管理し、個別WATCH名をテンプレートへハードコードしない。
- WATCH末尾では「次の一本」とは別に、`OWNER'S NOTES`一覧へ戻れる小さな全件導線をHISTORY導線と同じ補助ナビゲーション群に置く。
- 推薦先が存在しない、または未公開の場合は「次の一本」を表示しない。年代順の別WATCHへ勝手にフォールバックしない。
- 例：Pierce DuofonはHISTORYでは1950年代の初出として扱えても、所有個体一覧では掲載個体に合わせて1960sへ置ける。
- 一覧でWATCHページ用の`catch`や`spec.era`を自動流用しない。一覧専用の`directoryCatch`と所有個体年代を使う。
- 一覧・HISTORYのサムネイルは`fallbackThumbnail`を持たせ、画像取得に失敗してもbroken imageアイコンを露出させない。fallbackも失敗した場合はカード内プレースホルダへ落とす。
- カードはヒーロー画像、ブランド、モデル名、必要な場合だけ補足年代、短い一覧専用キャッチに絞る。
- カード全体をOWNER'S NOTEへのリンクとし、「OWNER'S NOTEを見る」と「個体ページへ」の重複導線を置かない。
- OWNER'S NOTE原文・WATCH本文を一覧都合で変更しない。

## OWNER'S NOTE本文構造

OWNER'S NOTEは、キャッチコピーを置いたあとに同じ内容を薄く言い換えるだけの場所ではない。作業時点で公開中の日本語WATCHにあるOWNER'S NOTE全体を参照し、次の役割を分ける。固定の代表WATCHだけを永続基準にしない。

1. **Catch** — その時計を一言で掴ませる編集上の入口。比喩や現代語への置換など、OWNER'S NOTE側の温度を持たせてよい。
2. **Lead / Sub** — Catchの意味を、複数行でもよいので具体へ展開する。機構、操作、外観、構造など「なぜそのキャッチになるのか」を読者が理解できる材料を置く。一言で済ませることを目的にしない。
3. **簡易操作ガイド** — 実際の扱い方を短く整理する。Lead / Subと同じ機構や操作が出ても、役割が「魅力の説明」と「手順」で異なるなら重複扱いしない。重複語を消すことを優先して必要な操作説明を削らない。
4. **NOTE** — Lead / Subで既に説明した主題をもう一度言い換える場所ではない。外観、所有個体の観察、別の機構的特徴、歴史的位置など、まだ使っていない別の面へ進む。

- 本当に避けるべき重複は、Lead / SubとNOTEが同じ論点を同じ役割で再説明し、情報が前へ進まないこと。
- CatchとLead / Subの近さは欠点ではない。Lead / SubはCatchを理解させるための展開なので、核心となる機構を明示的に言い直してよい。
- Lead / Subの長さは固定しない。Pierceのように短くても、Cyma / Basis / Westcloxのように数行を畳みかけてもよい。時計ごとの「一番見せたい理由」に必要な長さを使う。
- OWNER'S NOTEはDEEP DIVEの短縮版ではない。キャッチとLead / Subでは編集的な温度を許容し、NOTEでは観察可能な具体へ戻る。DEEP DIVEはより低温度で、機構・変遷・資料差・根拠を扱う。
### Catch / Lead開発プロトコル（全WATCH共通・必須）

このプロトコルはARSA専用ではない。今後追加する時計を含め、OWNER'S NOTEの `catch` / `ownersNote.lead` を**新規作成・大幅改稿・候補選別**するすべてのWATCHへ適用する。既存原文の軽微な誤字修正は対象外。

1. **Reality pinを先に固定する**
   - 対象時計の「変なところ／面白いところ」を、確認済みの機能・操作・外観・構造・実機観察から先に抜く。
   - 未確認の由来や意味をキャッチのために発明しない。比喩は編集上の入口であり、歴史事実へ昇格させない。
2. **現在公開中の日本語WATCHを全件ベンチマークする**
   - 固定の代表4本・6本ではなく、作業時点で `src/content/watches/*.md` の `published: true` になっている日本語WATCH**すべて**の `catch` と `ownersNote.lead` を横並びで読む。
   - ローカル作業環境では `npm run owner-copy:benchmark` で現行公開WATCHのCatch / Leadを動的に一覧化できる。GitHub connector等で作業する場合は同じ対象を正本ファイルから取得する。
   - 既存コピーの語句を流用するためではなく、サイト全体の**温度レンジ**を校正するために使う。
3. **身近なものへ置換してから案を出す**
   - 時計固有のReality pinを、身体感覚、日常動作、身の回りの道具・ガジェット、一般に通じる文化的フレーム等へ翻訳してから候補化する。
   - 抽象的な詩語から逆算して時計へ当てはめない。専門用語だけで初見をふるい落とさない。
   - **置換語そのものが意味を作っているかを確認する。** 「物理です」のように当たり前の性質を言い換えただけの比喩、元の機能より説明力が下がる比喩は棄却する。
   - Catch / Leadは断片表現を使ってよいが、**各行の主語・目的語・述語・指示先が読者に回収できること**を必須とする。「〜も。」だけ残して何をするのか不明になる、省略語や機構名を初出説明なしで置く、曖昧な「時間」だけで済ませる等は避ける。専門語が必要なら先に平易な言葉で対象を示す。
4. **候補ごとの帰属と派生元を保持する**
   - 発案元を `USER` / `AI` / `COUNCIL` / `SOURCE` 等で混同しない。
   - ユーザー案をAIが削った、AI案をユーザーが変えた等の派生は「共同案」に丸めず、**起点 → 変更者 → 変更内容**を残す。
5. **VA温度比較で選別する**
   - 最低限、**初見理解 / 親しみやすさ / 時計固有機能への接続 / 遊び・比喩の濃さ / 外部ネタ依存 / Leadが具体説明へ戻れる余地**を比較する。
   - 現行VAは低温度から高温度まで共存してよい。平均化・均一化しない。ただし単独で詩的すぎる、硬すぎる、説明的すぎる、外部作品が時計本人より前に立つ案は再検討する。
   - 外部作品・番組・ミームを使う場合、元ネタを知らなくても最低限の意味が残り、写真や機構を見ることで**時計本人がオチを回収できるか**を確認する。
   - **Sensitive-context collision check**：対象の歴史に障害、戦傷、リハビリなど当事者の被害・回復に関わる背景が資料で確認できる場合、その背景そのものを軽い戦闘ネタやミームの笑いどころに使わない。遊びを入れるなら機構・操作・外観・ガジェット性など別の軸へ移す。因果関係が未証明でも、確認済みの周辺史との衝突を無視する理由にはしない。
6. **状態を明示して取捨選択する**
   - 候補は `WORKING_MAIN` / `SUB` / `HOLD` / `REJECTED` / `FINAL_PENDING_REALITY_CHECK` / `FINAL` のいずれかで扱う。
   - ユーザーが最終確定していない案を `FINAL` にしない。到着後の実機操作・音・触感等が意味を左右する場合は `FINAL_PENDING_REALITY_CHECK` に留める。
   - 既存のper-WATCH Research Map / Current Task Boardがある場合、**短いCURRENT確認はそこを先に読む**。採否・起点・撤回理由の履歴は `CHANGE_DECISIONS.md` に残すが、履歴全文をquery-time CURRENT ownerとして使わない。
7. **判断履歴へ残す**
   - 採用・降格・棄却・最終確定など後から再構成すると帰属や理由が失われる判断は `CHANGE_DECISIONS.md` へ残す。
   - Catch / Leadの実ファイルを変更するPRでは、判断履歴に少なくとも **`対象WATCH` / `起点・帰属` / `VA温度比較` / `採否・現在状態`** を明記する。CIはこの4項目を検査する。
   - 記録は案の作者を評価するためではなく、同じ案の再発明、棄却案の無断復活、発案者の入れ替わりを防ぐために使う。

Catch / Leadの目的は「VAっぽい言い回し」へ寄せることではない。**時計固有の面白さを、既存VAの温度レンジから逸脱せず、初見でも掴める入口へ翻訳すること**を優先する。

## WATCHページ固定順序

1. Header / Title / Catch
2. OWNER'S NOTE
3. SPEC
4. 実機鳴動（YouTube 1本 + Original post on X）
5. 掲載個体ギャラリー（画像がある場合）
6. DEEP DIVE
7. 参考資料・出典
8. 次の一本（編集推薦）

- `参考資料・出典`の内部は、研究メタデータがあるWATCHでは `SOURCES → RESEARCH NOTE → REVISION` の順序を固定する。
- `RESEARCH NOTE` / `REVISION` は既存の参考資料・出典details内に置き、本文途中のカードや独立セクションとして前面化しない。
- 研究メタデータがないWATCHへ空の `RESEARCH NOTE` / `REVISION` を表示しない。

## SPEC

固定ラベル：年代 / ケースサイズ / Cal / 石 / 振動 / 香箱 / 手巻き / 音響 / 特記事項。
ラベルをAI判断で言い換えない。

## 実機鳴動

- 動画は1本。
- WECKER / SIGNALの別プレイヤーや説明カードを追加しない。
- 自動再生しない。

## コード変更範囲

- 通常の記事追加・文章修正：`src/content/watches/` と `public/images/` を中心に変更する。
- WATCHの研究メタデータ・修正履歴：`src/data/watch-research/` と `src/data/watch-research.ts` を正本とし、その追加だけを理由に承認済みWATCH本文を変更しない。
- OWNER'S NOTES一覧の追加・修正：`src/pages/owners-notes/` と `src/data/owners-directory.json` を中心に変更する。
- HISTORYの追加・修正：`src/pages/history/`、`src/data/history-content.json`、`src/data/history-catalog.ts` と必要なHISTORY用画像を変更する。
- デザイン変更の明示指示がある場合のみ：`src/components/`、`src/layouts/`、`src/styles/` を変更可。
- 一つの記事修正を理由に共通テンプレートを勝手に変更しない。

## モバイル

- 基準幅は390px。320pxでも横スクロールを発生させない。
- 日本語本文・HISTORY見出しは `line-break: strict` / `word-break: normal` を基準とし、`break-all` を使わない。
- 日本語の見た目調整を目的に、語句ごとの大量な`white-space: nowrap`や自動分割ラッパーを入れない。
- 本文へ見た目調整だけを目的とした `<br>` を追加しない。
- タイトルやキャッチなど意図した行単位は構造側で固定する。

## 検索・公開の最低基準

- TOP / HISTORY / OWNER'S NOTES / WATCHは、それぞれ固有の `title` と `description` を持つ。
- 公開ページには canonical URL を付ける。
- OGP / Twitter Cardの基本メタデータを付ける。利用できる実画像があるページは `og:image` を設定する。
- TOP / HISTORY / OWNER'S NOTESは同じWATCH画像の使い回しを前提にせず、既存の実画像・サイト画像からページ内容に合う画像を指定する。
- `robots.txt` でクロールを許可し、`sitemap.xml` を明示する。
- 検索対象ページを追加したら `sitemap.xml` にURLを追加する。
- TOPは `WebSite`、HISTORYは `Article`、OWNER'S NOTESは `CollectionPage`、日本語WATCHは `Article`、SMARTWATCHは `CreativeWork` を基本に構造化データを付ける。階層ページには `BreadcrumbList` を付ける。
- 日本語WATCHの `Article` には、表示内容と一致する `headline` / `author` / `publisher` / `mainEntityOfPage` / `dateModified` を持たせる。`dateModified` はGitの実更新日を使い、ビルド日時を偽の更新日として入れない。
- 検索用タイトルやdescriptionに未確認事項・過剰主張を追加しない。
- SEO目的で本文を水増ししない。本文の編集品質と検索メタデータを分離する。

## 計測・成果観測

- 実装済み / 検証済み / 公開済み / 成果観測済みを分ける。
- 公開成功を、順位・流入・AI検索露出の成功として報告しない。
- Search Consoleの表示・クリックと、Web AnalyticsのVisits / Page viewsを混同しない。
- X / SNS、Organic Search、Direct、その他Referralを可能な範囲で分ける。
- 同じ流入を複数カテゴリへ二重計上しない。
- 変更前後を比較する場合は、公開日・変更内容・計測条件を残す。
- 数字が増減した場合も、SNS投稿、外部言及、季節性、計測変更など別の説明を確認する。
- 完成済みページは、観測された不足がない限りSEO目的だけで改稿しない。
- 詳細な定義は `measurement/metrics.md` に従う。

## 公開前確認

- Astro build成功。
- TOP / HISTORY / OWNER'S NOTES / WATCH / SMARTWATCHの必要ページが生成される。
- OWNER'S NOTES一覧では所有個体年代とHISTORY初出年代が混在していない。
- OWNER'S NOTESの大見出しは`ownedGroup`、補足年代は`ownedEra`から生成し、推定年代レンジを巨大見出しにしない。
- OWNER'S NOTES / HISTORYの一覧画像はprimary/fallbackとも存在し、broken imageアイコンを露出させない。
- WATCHではタイトル、OWNER'S NOTE、SPEC、動画、DEEP DIVE、出典が存在する。
- 研究メタデータがあるWATCHでは、参考資料・出典details内が `SOURCES → RESEARCH NOTE → REVISION` の順で、研究メタデータがないWATCHへ漏れない。
- 日本語WATCHは `Article` + `BreadcrumbList`、SMARTWATCHは `CreativeWork` + `BreadcrumbList` の構造化データを持つ。
- WATCHの「次の一本」は公開済みWATCHを指し、`watch-recommendations.ts`の推薦理由が表示される。
- WATCHの各DEEP DIVEで、段落数と`citationRefs`数が一致し、参照番号が存在する`sourceMeta` / `sources`を指している。
- HISTORYからWATCH、WATCHからHISTORYの往復リンクが存在する。
- `RESEARCH`が非公開の場合、TOP・セクションメニュー・HISTORY生成HTMLのすべてにRESEARCH導線・本文が存在しない。
- `robots.txt` と `sitemap.xml` が生成物に存在する。
- canonical / description / OGP / 構造化データが主要ページに存在する。
- `data:image/...base64` を生成HTMLへ残さない。
- `word-break: break-all` を生成物へ入れない。
- HISTORY本文・見出しに語句ごとのnowrapラッパーを残さない。
- 既存ページの原文を意図なく変更していない。

<a name="research-resume-pilot"></a>

## 研究再開条件（pilot）

- **未解決事項の再開条件（pilot）**: 重要なOPEN / HOLDを他担当へ引き継ぐ、または研究を中断する時は、既存Research Map / Current Task Boardの該当項目に `UNKNOWN`（判断対象）、`REQUIRED EVIDENCE`（何が判明すれば判断できるか・必要な原資料）、`FALSIFIER`（仮説がある場合の具体的な反証条件。該当なしはN/A）、`NEXT ACTION`（次の担当・行動、障害があれば明示）を必要な分だけ併記する。詳細出典・探索済み範囲・反証は既存Ledgerへの参照で足りる。未確認を事実へ昇格させず、探索失敗は探索範囲の否定結果として残し、単一の未解決事項で独立して進められる研究を止めない。既存項目に追記し、過去全件の書き直し・新台帳・公開本文の自動変更はしない。実共同研究で再指示回数・重複探索・再開精度・証拠脱落を比較し、効果未確認の間はpilotとする。
