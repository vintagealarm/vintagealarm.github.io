# Instagram / Social 運用・観測ログ

公開サイト本文から切り離した、VINTAGE ALARMのSNS運用・実測記録。Instagram単体ではなく、既存のX / YouTube Shorts / VAサイト導線を先行実績として照合する。

## 投稿案を作る前の確認順

1. 現行VINTAGE ALARM該当ページ / HOW THEY RING
2. `measurement/.internal/.virtual/social/` と `measurement/experiment-log.md` の過去SNS実績
3. 過去X / YouTube / Instagramの実投稿・ユーザー提供スクリーンショット
4. Project資料（『The Alarm Wrist Watch』『Alarm am Arm』等）
5. 必要な一次資料・Web
6. 投稿案

**禁止:** 既存投稿・既存コンセプトを確認せず、直近データから「新しい切り口」として再発明しない。会話記憶は確認先の索引としてのみ使う。

## 既存SNSの役割

- X: 短く現代的な入口。正式モデル名、固有機構、実機、音、VA記事への導線を使う。
- YouTube Shorts: 操作・音・ギミックを短尺動画として発見面へ出す。過去実績をInstagram企画の先行比較材料にする。
- Instagram Reels: 海外向け・英語主体。Xの単純英訳ではなく、実機・実音・操作・機構差を主役にする。
- VA: 長く残る根拠・研究・Owner's Note・HOW THEY RINGの受け皿。

SNS内の成功（再生・保存・共有・リポスト・フォロー）と、VAへの送客成功は別指標として扱う。

---

## 2026-09-09 — Basis Alarm (BFG90) YouTube Shorts: fidget/toy訴求の先行実績

### 実投稿（2026-09-27ユーザー提供YouTube画面で再確認）

URL: `https://youtube.com/shorts/MWoqA4L2wdM`

画面で確認できた内容:
- Title: `Basis alarm (BFG90) #vintage #watch#toys`
- Published: 2026-09-09
- Views: 2,598（2026-09-27 17:04頃のユーザー提供画面）
- Likes: 24
- 日本語本文: `まるで機械式腕時計版のフィジェットトイ。見て、聴いて、触って楽しい、小さなおもちゃ箱。`
- 英語本文: `Like a fidget toy in mechanical wristwatch form — something to watch, hear, touch, and enjoy.`
- CTA: `Which feature would you try first?`
- VA導線: `https://vintagealarm.github.io/basis-alarm/#owners-note`

### 既存ログとの時系列

`measurement/experiment-log.md` に残っている2026-09-13観測:
- 過去48h Views: 2,043
- Shorts feed: 97.4%
- Other YouTube features: 1.5%
- YouTube Search: 0.9%
- Channel pages: 0.2%
- Browse features: 0%
- 過去60分 Views: 12
- 直近60分 Shorts feed: 66.7%

当時の判定:
- 大きな初動後も直近60分に再生が発生。
- 「第3波」「YouTubeが高評価して再配信」等の内部要因は断定しない。
- 説明欄リンクの新host更新は当時ユーザー報告として記録されていたが、2026-09-27の画面で新host URLを改めて確認。

### この先行実績の意味

`mechanical wristwatch × fidget toy / toys` は2026-09-27にInstagram年齢層を見て新規発案したものではない。Instagram開始以前の2026-09-09にBasis Alarmで実投稿済みのコンセプトであり、2,598 views / 24 likesまで観測されている。

したがってInstagramでこの表現を使う場合は「新企画」ではなく、**YouTube Shortsで既に実行したコンセプトの媒体横断再検証**として扱う。

Basis自体のVA上の核は、BFG90、2香箱、回転ベゼル式アラーム設定、9時位置ON/OFFスライダー、1時／5時位置の巻上げ表示窓。SNSではこの操作密度を「見て・聴いて・触って楽しい」「mechanical wristwatch formのfidget toy」という入口へ変換した実績がある。

---

## Instagram 運用ルール

- 海外向け・英語主体。英語として自然な本文と、英語構文を引きずらない自然な日本語訳をセットで確認する。
- 実機・実音・操作・機構差を主役にする。InstagramをX投稿の単純英訳版にはしない。
- プロフィールの外部導線はHOW THEY RING英語版を主入口として観測する。
- 初期探索期間は大きな施策変更を避け、同条件で標本を増やす。広告、頻度変更、既存Reel削除・再投稿等は十分な比較データなしに行わない。
- 毎投稿、可能な範囲で同じ時間窓（初動 / 数時間 / 24h）を比較する。
- Analytics上の `facebook` / `instagram` は生データを保持する。FB値をInstagram実ユーザーへ無条件に加算しない。
- 投稿本文にVAリンクを置いていない状態で `l.instagram.com → /en/how-they-ring/` が観測された場合、Instagramから英語HOW THEY RINGへの到達は確認済み。ただしAnalyticsだけでプロフィール画面上のクリック操作までは直接証明しない。

## 2026-10-03 — 投稿頻度低下＋1本あたり品質優先をACTIVE仮説としてログへ接続

### Decision
- 初期運用より投稿頻度を落とし、投稿前にWeb / 外部事例・過去SNS実績・対象WATCHの正本を確認して、1本あたりの内容品質を上げる。
- 目的は「低頻度そのもの」ではなく、VINTAGE ALARMのミッションである `discovery → understanding → experience → verification → research when necessary` に対して、1投稿がより強い入口になるかを検証すること。
- 現時点で固定の最適投稿回数は正本化しない。過去会話に具体回数があっても、現行正本で確認できない数値は復元せず `UNRESOLVED` とする。

### Origin
- **USER起点**。ユーザーがWeb参照を踏まえて投稿頻度を落とし、1本あたりの質を上げる運用を採用したと再確認。
- AI / Councilはこの判断を「正解」と固定するのではなく、既存ログで真偽を審議する役割とする。

### External check — 一般論の扱い
- Meta公式のInstagram Best Practicesは、Creation領域で「how often to post」を扱い、一般的な助言に加えて**アカウントごとのpersonalized tips**を提供すると説明している。公開説明自体は一律の最適回数を示していない。
  - https://about.fb.com/news/2024/10/best-practices-education-hub-creators-instagram/
- MetaのInstagram ranking説明では、share等を含む多数の予測を組み合わせ、**単一の予測だけで価値を判断しない**としている。
  - https://about.fb.com/news/2023/06/how-ai-ranks-content-on-facebook-and-instagram/
- したがって外部情報は「固定頻度の答え」ではなく仮説形成に使い、VINTAGE ALARM自身の実測で判断する。

### Existing evidence — 新KPIを増やさず使う
- `instagram-insights-timeseries.md`: 非フォロワー配布、views / viewers、平均再生、skip、保存、共有、repost、follow、profile access、bio-link等の時系列。
- `instagram-published-copy.md`: 実投稿本文・hashtags・採用訴求。内容品質やフック差を後から照合する。
- 本ファイル: YouTube Shorts / X / Instagramの先行実績と媒体横断比較。
- `measurement/experiment-log.md` / VA Analytics: SNS側の反応とHOW THEY RING / WATCHへの到達・内部遷移を分離して確認する。
- 写真 / Reel等のformat差は検証材料へ含める。ただし単発結果だけで「写真は弱い」「動画は強い」と一般化しない。

### Revisit / falsifier
次のどれかが継続的に観測された場合、低頻度＋品質優先の運用を再審議する。
- 投稿前調査・制作負荷を増やしても、同程度の比較条件で非フォロワー配布や保存 / 共有 / follow / profile action / VA到達が改善しない。
- 投稿間隔を空けたことによる発見機会の減少が、1投稿あたりの改善を上回ると観測できる。
- format差・個体差・投稿時刻差で説明できる変動を、頻度効果と誤認していたことが分かる。

### Status
**ACTIVE / UNDER VALIDATION**。現行ログはこの判断の審議材料として使う。検証のためだけに新しい計測系・保存先・ダッシュボードは追加しない。

---

## Instagram 初期完成条件

フォロワー数単独ではなく、初見ユーザーがReelから機械式アラーム腕時計のアカウントだと理解し、別個体・プロフィール・VAへ進む導線が再現すること。

追跡項目:
- Reels / 発見からの非フォロワー配布
- 遅延した追加配布・既存投稿の再加速
- 保存 / 共有 / リポスト / フォロー
- Story再共有等の実行動
- 年齢 / 国 / 性別（少数投稿で恒常的audience像と断定しない）
- プロフィールから外部導線への到達
- VA側SNS流入、landing page、国、device、内部遷移
- `/en/how-they-ring/` が海外SNS流入の受け皿として再現性を持つか

---

## 2026-09-27 15:45 JST — Instagram初期2投稿

### Wittnauer 10WA

ユーザー提供Insights:
- Views: 689
- Accounts reached: 499
- Likes: 14
- Shares: 3
- Saves: 4

同日12:54頃:
- 164 views / 136 reached
- Reels tab 78.0%
- Explore 17.0%
- Profile 5.0%
- skip rate 43.4%
- share rate 0.7%
- save rate 1.5%

確認済み:
- 初動で停止せず、時間経過後に追加配布を観測。
- Reels / Explore主体の外部配布を観測。
- 保存・共有が複数発生。

未確認:
- CYMA投稿がWittnauer再配布を引き起こした因果。
- アカウント学習完了・勝ち筋確定。

### CYMA Time-O-Vox 18K Chronomètre

ユーザー提供Insights:
- Views: 232
- Accounts reached: 200
- Likes: 12
- Shares: 1
- Saves: 0
- Reposts: 1
- Follows: 1

同日12:53頃:
- 141 views / 92 reached
- 23秒動画
- 平均再生4秒
- skip rate 49.2%
- like rate 6.2%
- Reels tab 69.4%
- Explore 22.2%
- Feed 8.3%

確認済み:
- 新設アカウントでもReels / Explore主体の配布。
- Wittnauerより絶対viewsが小さい時点でもフォロー獲得。

未確認:
- CYMAという個体だけが配布原因。
- 18K / Chronomètre / 希少性 / 音 / 動画構成のどれが反応要因か。

## 2026-09-27 15:58 JST — VA 24h Analytics突合

Relay snapshot generated `20260927T065809270Z`:
- quality: UNSAMPLED
- sample: 1
- coverage: full
- integrity: PASS
- Visits: 10
- Pageviews: 10
- New: 10 / 10
- Previous: 5 / 5
- X: 1
- Instagram: 1
- Facebook: 6
- Direct: 2
- Search / AI: 0

Landing / pages:
- `/en/how-they-ring/`: 5
- `/`: 2
- `/how-they-ring/`: 1
- `/owners-notes/`: 1
- `/basis-alarm/`: 1

External:
- `FB@www.facebook.com → /en/how-they-ring/`: 4
- `FB@www.facebook.com → /`: 2
- `IG@l.instagram.com → /en/how-they-ring/`: 1
- `X@t.co → /basis-alarm/`: 1
- Direct → `/how-they-ring/`: 1
- Direct → `/owners-notes/`: 1

Countries: United States 7 / Japan 2 / India 1
Devices: Desktop 6 / Mobile 4

判定:
- Instagramとして明示された `/en/how-they-ring/` 到達を1 visit確認。
- 現在Instagram本文にはVAリンクを置かずプロフィール外部リンクをHOW THEY RINGへ置く運用（ユーザー説明ベース）のため、IG到達はプロフィール導線と整合。ただしクリック操作自体はAnalyticsだけでは証明しない。
- FB 6 + IG 1をMeta系として観測しても、FB 6をInstagram実ユーザー6人へ読み替えない。
- `/en/how-they-ring/` は24h全10 visits中5 visits。再現性はn=5のため未確認。
- previous 5→10とInstagram開始の因果は未確認。

## 2026-09-27 16:35–16:39 JST — audience / 1,000 views / Story再共有

### Wittnauer 10WA

16:35頃:
- Likes 25 / Comments 0 / Reposts 1 / Shares 3 / Saves 5
- Followers 0.3% / Non-followers 99.7%
- Age: 13–17 0.4% / 18–24 29.5% / 25–34 44.8% / 35–44 12.0% / 45–54 7.1% / 55–64 4.8% / 65+ 1.4%
- Country: India 36.5% / Turkey 8.5% / United States 4.8% / Mexico 4.5% / Iran 4.2%
- Gender: male 99.5% / female 0.5%

16:39頃:
- 500 / 750 / 1,000 views超の通知を確認。
- 別ユーザーがWittnauer ReelをStoryへ再共有し `vintagealarm` をメンション。
- Storyから `リール動画の全編を再生` へ遷移可能な表示を確認。
- Story再共有が1,000 views到達の原因とは断定しない。

### CYMA Time-O-Vox 18K Chronomètre

16:36頃:
- Likes 13 / Comments 0 / Reposts 1 / Shares 1 / Saves 0
- Followers 1.0% / Non-followers 99.0%
- Age: 13–17 2.2% / 18–24 32.9% / 25–34 37.2% / 35–44 10.8% / 45–54 9.4% / 55–64 6.1% / 65+ 1.4%
- Country: India 17.0% / United States 12.3% / Iran 7.6% / Mexico 7.2% / Brazil 4.7%
- Gender: male 98.6% / female 1.4%

横断判定:
- 2投稿とも非フォロワー99%以上。
- 18–34歳比率: Wittnauer 74.3%、CYMA 70.1%。
- ただし年齢と個々の保存・共有・フォロー行動のクロス集計はないため、「若年層がfidgetとして反応した」とは言えない。
- 国別分布は投稿間差が大きく、地域別勝ち筋として固定しない。

## 既存Basis fidget実績 × Instagram年齢観測の扱い

2026-09-27時点の新しい検討材料は「fidgetというアイデア」そのものではない。これはBasisで既にYouTube実投稿済み。

新しく検証できる問いは:

> YouTube Shortsで既に使った `mechanical wristwatch form — fidget toy / watch, hear, touch` というBasisの入口が、非フォロワー99%以上かつ18–34歳が約7割を占めた現在のInstagram配布面でも再現するか。

これは媒体横断検証として扱う。BasisをInstagramへ出す際にfidget/toy表現を使う場合、過去YouTube投稿をbaselineとして必ず比較対象へ入れる。

ただし以下は未確認:
- YouTubeの2,598 viewsがfidget文言そのものによって生じた因果。
- Instagramの18–34歳層がfidget/toy表現を好むこと。
- YouTubeとInstagramの配布母集団が同一であること。

## 次の固定観測

次回Pierce Duofon投稿でも、投稿前にVA現行Pierceページと過去SNS実績を確認し、Instagram InsightsとVA Analyticsを同じ時間窓で突合する。

比較時に伸びた個体へ都合よく説明を後付けしない。個体、フック、動画尺、操作、音、投稿時刻など複数変数が同時に変わるため、少数投稿から単一原因を確定しない。

将来Reel自体に外部URL導線を載せられる条件・機能が利用可能になった場合はプロフィール経由導線とは別実験とする。実装前後でInstagram側の配布・クリックとVA側landingを同じ時間窓で比較する。

## 2026-09-27 18:38 JST — Reel別 profile action / bio-link click 更新

ユーザー提供Instagram Insightsスクリーンショットで確認。

### CYMA Time-O-Vox 18K Chronomètre

Engagement / actions:
- Likes: 20
- Comments: 0
- Reposts: 1
- Shares: 1
- Saves: 0
- Profile accesses after display: 2
- Follows: 1
- Bio link clicks: 1

Audience:
- Followers: 0.6% / Non-followers: 99.4%
- Age: 13–17 1.3% / 18–24 33.1% / 25–34 39.0% / 35–44 12.6% / 45–54 7.4% / 55–64 4.4% / 65+ 2.3%
- 18–34 combined: 72.1%
- Country: India 24.0% / Turkey 8.7% / Iran 6.9% / United States 6.6% / Mexico 4.4%

判定:
- Instagram Insights上、このReel表示後の「自己紹介のリンククリック」を1件確認。
- 現行プロフィールTOP外部URLは英語版 HOW THEY RING のため、この1件はInstagram側でプロフィール外部リンクが押されたことの直接観測として扱う。
- ただし、Instagram側のlink click 1件とVA Analytics側の `IG@l.instagram.com → /en/how-they-ring/` 1 visitを、計測定義・時間窓を無視して同一イベントと断定しない。
- Profile access 2に対しbio link click 1だが、n=2のため50%を恒常的CVRとは扱わない。

### Wittnauer 10WA

Engagement / actions:
- Likes: 36
- Comments: 0
- Reposts: 1
- Shares: 10
- Saves: 9
- Profile accesses after display: 7
- Follows: 1
- Bio link clicks: 1

Audience:
- Followers: 0.2% / Non-followers: 99.8%
- Age: 13–17 0.9% / 18–24 30.5% / 25–34 43.3% / 35–44 13.1% / 45–54 6.2% / 55–64 4.2% / 65+ 1.7%
- 18–34 combined: 73.8%
- Country: India 34.9% / Turkey 9.4% / Iran 4.7% / South Korea 3.3% / United States 3.1%

判定:
- Instagram Insights上、このReel表示後の「自己紹介のリンククリック」を1件確認。
- Profile access 7 / bio link click 1。母数が小さいため14.3%を恒常的CVRとは扱わない。
- Shares 10 / Saves 9まで増加しており、Wittnauerは単なる再生だけでなく共有・保存行動が継続して増えている。
- Story再共有の既観測と合わせても、各共有が再生増加の直接原因とは断定しない。

### 2投稿横断で新しく確認できたこと

- **CYMAとWittnauerの両Reelで、Instagram Insights側からbio-link click 1件ずつを直接確認。**
- したがって現行ファネル
  `Reel → Instagram profile → TOP URL = /en/how-they-ring/`
  は、少なくともInstagram側のアクションとして両投稿から実際に発生した。
- これは従来のVA Analytics単独の `IG referrer → /en/how-they-ring/` より一段上流を直接観測できた更新。
- 一方、両Reelのlink click合計2件とVA側visit件数をそのまま1:1対応させない。計測タイミング、attribution、ページロード成立、RUM取得条件が異なる。
- 年齢構成は18–34がCYMA 72.1%、Wittnauer 73.8%で、16:35–16:36時点の「約7割」という観測が維持された。
- 国別構成は変動しており、固定audience像として扱わない。


## 2026-09-27 18:49 JST — VA 24h Analytics update after 18:38 Instagram Insights

User-provided Relay snapshot:
- generated: 2026-09-27 18:49:50 JST (`20260927T094950572Z`)
- quality: UNSAMPLED
- sample: 1
- coverage: full
- integrity: PASS

24h totals:
- Visits: 11
- Pageviews: 11
- New: 11 / 11
- Previous period: 4 / 4
- X: 1
- Instagram: 2
- Facebook: 6
- Direct: 2
- Search / AI / OtherSNS: 0

Pages / entries:
- `/en/how-they-ring/`: 6 / 6
- `/`: 2 / 2
- `/how-they-ring/`: 1 / 1
- `/owners-notes/`: 1 / 1
- `/basis-alarm/`: 1 / 1

External:
- `IG@l.instagram.com → /en/how-they-ring/`: 2
- `FB@www.facebook.com → /en/how-they-ring/`: 4
- `FB@www.facebook.com → /`: 2
- `X@t.co → /basis-alarm/`: 1
- Direct → `/how-they-ring/`: 1
- Direct → `/owners-notes/`: 1

Countries:
- United States: 7
- Japan: 2
- India: 2

Devices:
- Desktop: 6
- Mobile: 5

### Delta from 2026-09-27 15:58 JST snapshot

15:58 → 18:49:
- Visits: 10 → 11
- Pageviews: 10 → 11
- Instagram: 1 → 2
- `/en/how-they-ring/`: 5 → 6
- `IG@l.instagram.com → /en/how-they-ring/`: 1 → 2
- India: 1 → 2
- Mobile: 4 → 5

The increment is internally consistent: the one added visit is attributed to Instagram and lands on `/en/how-they-ring/`; mobile and India also each increase by one.

### Cross-check with 18:38 Instagram Insights

At 18:38, Instagram Insights directly showed:
- CYMA Reel: bio-link click 1
- Wittnauer Reel: bio-link click 1

At 18:49, VA Analytics shows:
- Instagram visits: 2
- `IG@l.instagram.com → /en/how-they-ring/`: 2

This is the strongest current evidence that the canonical funnel
`Reel → Instagram profile → TOP URL = /en/how-they-ring/`
is operating in practice.

However, do not equate the two Instagram bio-link clicks and the two VA visits as guaranteed one-to-one event identity. The counts align exactly, but the systems have different attribution and collection semantics. Treat as a strongly corroborated funnel observation, not event-level identity proof.

Also note: 6 / 11 visits (54.5%) land on English HOW THEY RING in this 24h window. This share is descriptive only; n=11 is still small.


## 2026-09-27 21:21 JST — Instagram profile snapshot

ユーザー提供Instagramプロフィール画面で確認。

Profile state:
- Account: `vintagealarm`
- Posts: 2
- Followers: 10
- Following: 38
- Bio:
  - `I have a thing for mechanical alarm watches. 🔔`
  - `Vintage watches that buzz, ring & rattle.`
  - `Photos, sounds and way too much digging.`
- Profile TOP external URL: `vintagealarm.github.io/en/how-they-ring/...`
- Professional dashboard card: `過去30日間に1,002回閲覧されました。`

Interpretation:
- The profile is no longer an empty/new-shell state: two Reels are visible, follower count has reached 10, and the canonical TOP URL to English HOW THEY RING is visibly installed.
- The 1,002 figure is recorded exactly as displayed by Instagram Professional Dashboard. Do not assume it equals the sum of Reel views; dashboard metric definition/update timing was not inspected in this screenshot.
- This snapshot should be used as an account-level baseline before Pierce Duofon is added.


## 2026-09-27 21:24–21:25 JST — Instagram Reels growth snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Content list

CYMA Time-O-Vox 18K Chronomètre — `A holy grail among alar...`:
- Age of post: 10h
- Views: 1,175（詳細画面では直後に1,177）
- Likes: 35
- Comments: 0
- Reposts: 1
- Shares: 3

Wittnauer 10WA — `This watch rings. And...`:
- Age of post: 22h
- Views: 1,786（詳細画面では直後に1,787）
- Likes: 55
- Comments: 0
- Reposts: 3
- Shares: 14

### CYMA detail at 21:25

Overview:
- Views: 1,177
- Viewers: 987
- Average watch time: 7s
- Follows: 1

Actions / engagement:
- Profile accesses after display: 3
- Follows: 1
- Bio-link taps: 1
- Likes: 35
- Comments: 0
- Reposts: 1
- Saves: 5
- Share count in this detailed panel is shown as `--`; content-list summary above shows 3 shares. Preserve both UI observations rather than forcing them into one field.

Delta from 18:38 CYMA snapshot:
- Likes: 20 → 35
- Profile accesses: 2 → 3
- Follows: 1 → 1
- Bio-link taps: 1 → 1
- Saves: 0 → 5
- Reposts: 1 → 1
- Content-list shares: 1 at earlier 18:38 snapshot → 3 at 21:24 list
- Views had previously been 232 at 15:45 and are now 1,177.

### Wittnauer detail at 21:25

Overview:
- Views: 1,787
- Viewers: 1,468
- Average watch time: 6s
- Follows: 2
- Skip rate: 42.4%

Content-list engagement:
- Likes: 55
- Comments: 0
- Reposts: 3
- Shares: 14

Delta from 18:38 Wittnauer snapshot:
- Likes: 36 → 55
- Reposts: 1 → 3
- Shares: 10 → 14
- Follows: 1 → 2
- Views: 1,787 at 21:25
- Saves were 9 at 18:38; no new Wittnauer save value is visible in the supplied 21:24–21:25 screenshots, so do not assume it changed.

### Current descriptive comparison

- Wittnauer still leads absolute distribution: 1,787 views vs CYMA 1,177.
- CYMA has also crossed 1,000 views and accelerated materially after its earlier low hundreds.
- CYMA average watch time is 7s on the 23s Reel (~30% of runtime); Wittnauer is 6s on the 12s Reel (~50% of runtime). This is a descriptive ratio only, not a causal explanation for distribution.
- Wittnauer continues to produce more outward interaction in the visible metrics (shares/reposts) and has now generated 2 follows.
- CYMA has developed stronger-than-earlier save behavior (0 → 5) while retaining its existing profile/bio-link/follow actions.
- Both Reels are now large enough relative to the account's current size that the initial "almost no one sees the new account" phase is no longer an accurate description.


## 2026-09-27 23:51 JST — Instagram broadcast-channel invitation observed

ユーザー提供Instagramスクリーンショットで確認。

Observed channel:
- Channel name: `The luckytimers`
- Creator/account shown: `luckytimelondon` (verified badge visible)
- Members shown: 3.5K
- UI states that anyone can join the channel created by `luckytimelondon`
- User is shown `参加` / `承認しない` controls
- Channel content visible in screenshot includes vintage-watch shop / Amsterdam-related posts and a message: `If your ever in Amsterdam check these places out`

Interpretation:
- This is an Instagram broadcast-channel invitation / join prompt, not evidence of a private one-to-one DM invitation.
- Because the creator/account is watch-related and the channel content is directly relevant to vintage-watch retail/discovery, this is a potentially useful passive networking / market-observation surface for the VINTAGE ALARM account.
- Do not record it as a confirmed personal outreach from the creator unless the UI later shows a direct message or explicit individualized invitation.


## 2026-09-28 00:03 JST — late-night Reel snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Wittnauer 10WA
- Views: 2,080
- Viewers: 1,661
- Average watch time: 6s
- Follows: 3
- Likes: 74
- Comments: 1
- Reposts: 3
- Saves: 17
- Skip rate: 40.9%
- Share rate: 1.1%
- Like rate: 4.4%
- Save rate: 1.0%
- Repost rate: 0.2%
- Comment rate: 0.1%

### CYMA Time-O-Vox 18K Chronomètre
- Views: 1,394
- Viewers: 1,205
- Average watch time: 7s
- Follows: 2
- Likes: 42
- Comments: 0
- Reposts: 1
- Saves: 6
- Skip rate: 52.6%
- Share rate: 0.2%
- Like rate: 3.4%
- Save rate: 0.5%
- Repost rate: 0.1%
- Comment rate: 0.0%

### Descriptive comparison only
- Wittnauer leads on absolute reach and visible interaction rates, especially skip/save/share/like metrics.
- CYMA has longer average watch time in seconds, but its Reel is also longer; do not compare seconds alone without normalizing by duration.
- These metrics support a difference in observed audience response, but do not by themselves identify the causal creative element or Instagram's internal distribution logic.


## 2026-09-28 06:59–07:00 JST — morning Reel comparison snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Wittnauer 10WA

Overview:
- Views: 2,563
- Viewers: 2,094
- Average watch time: 6s
- Follows: 6
- Likes: 101
- Comments: 1
- Reposts: 3
- Shares: 25
- Saves: 20

Rates:
- Skip rate: 41.0%
- Share rate: 1.2%
- Like rate: 4.9%
- Save rate: 1.0%
- Repost rate: 0.1%
- Comment rate: 0.0%

Post-view actions:
- Profile accesses: 29
- Follows: 6
- Bio-link clicks: 1

Audience:
- Followers: 0.7% / Non-followers: 99.3%
- Age: 13–17 0.7% / 18–24 24.5% / 25–34 42.3% / 35–44 16.1% / 45–54 8.1% / 55–64 5.3% / 65+ 3.0%
- 18–34 combined: 66.8%
- Country: India 27.1% / Turkey 8.3% / France 5.8% / Iran 4.6% / United States 3.8%

Delta from 2026-09-28 00:03 snapshot:
- Views: 2,080 → 2,563 (+483)
- Viewers: 1,661 → 2,094 (+433)
- Likes: 74 → 101 (+27)
- Follows: 3 → 6 (+3)
- Saves: 17 → 20 (+3)
- Shares: 25 remained 25
- Skip rate: 40.9% → 41.0% (essentially stable)

### CYMA Time-O-Vox 18K Chronomètre

Overview:
- Views: 1,553
- Viewers: 1,357
- Average watch time: 7s
- Follows: 2
- Likes: 53
- Comments: 1
- Reposts: 1
- Shares: 3
- Saves: 6

Rates:
- Skip rate: 53.7%
- Share rate: 0.2%
- Like rate: 3.9%
- Save rate: 0.4%
- Repost rate: 0.1%
- Comment rate: 0.1%

Post-view actions:
- Profile accesses: 8
- Follows: 2
- Bio-link clicks: 1

Audience:
- Followers: 1.0% / Non-followers: 99.0%
- Age: 13–17 0.7% / 18–24 27.3% / 25–34 35.0% / 35–44 14.6% / 45–54 10.1% / 55–64 6.8% / 65+ 5.5%
- 18–34 combined: 62.3%
- Country: India 18.7% / France 8.5% / Turkey 8.0% / Iran 5.7% / Italy 5.3%

Delta from 2026-09-28 00:03 snapshot:
- Views: 1,394 → 1,553 (+159)
- Viewers: 1,205 → 1,357 (+152)
- Likes: 42 → 53 (+11)
- Follows: 2 → 2
- Saves: 6 → 6
- Shares: 3 → 3
- Skip rate: 52.6% → 53.7% (+1.1pt)

### Cross-Reel descriptive comparison

- Wittnauer continues to outperform CYMA not only in absolute views but in visible engagement rates: lower skip, higher share, higher like, higher save, more profile accesses, and more follows.
- Approximate post-view profile-access rate by views: Wittnauer 29/2,563 ≈ 1.13%; CYMA 8/1,553 ≈ 0.52%.
- Approximate follow rate by views: Wittnauer 6/2,563 ≈ 0.23%; CYMA 2/1,553 ≈ 0.13%.
- Bio-link clicks remain 1 on each Reel; therefore site-driving behavior has not scaled in proportion to Wittnauer's additional distribution yet.
- Audience composition broadened with additional distribution: the 18–34 share fell from earlier ~70%+ observations to 66.8% (Wittnauer) and 62.3% (CYMA). India also declined in share on both, while France emerged among top countries. Treat this as audience broadening, not a fixed demographic pivot.
- Causality remains unproven: current evidence identifies response differences, not the creative/mechanical reason for them.


## 2026-09-28 08:07 JST — Pierce Duofon Reel posted

ユーザー提供の投稿済み動画ファイル `IMG_1739(1).mp4` を確認。

Video metadata:
- Duration: 10.97s
- Resolution: 512 × 710
- Frame rate: 30fps
- Audio track: present

Visual sequence confirmed from sampled frames:
- Pierce Duofon full-dial opening shot
- crown operation shown close-up
- return to full dial / crown state
- the watch remains the sole visual focus; no added graphic layer is visible in the sampled frames

Current post concept:
- Pierce Duofon
- primary historical/mechanical hook: the only series-produced / mass-produced alarm wristwatch described in the project sources as offering a choice of alarm volumes
- two selectable modes: `Wecker` / `Signal`
- 6 o'clock window indicates the selected mode
- canonical Instagram profile destination remains English HOW THEY RING

Interpretation:
- Compared with the earlier ~31.8s source clip, the published cut is materially shorter at ~11s.
- This gives Pierce a duration much closer to the successful short Wittnauer Reel than to the longer CYMA Reel, while preserving the core manipulation sequence.
- Do not infer performance from duration alone; record this as the creative state before Insights arrive.


## 2026-09-28 11:00 JST — Pierce Duofon first Insights report

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Pierce Duofon

Overview:
- Views: 275
- Viewers: 168
- Average watch time: 6s
- Follows: 0
- Likes: 5
- Comments: 0
- Reposts: 0
- Shares: 0
- Saves: 1

Rates shown by Instagram:
- Skip rate: 41.2%（低）
- Share rate: 0.0%（低）
- Like rate: 2.3%（低）
- Save rate: 0.5%（低）
- Repost rate: 0.0%（低）
- Comment rate: 0.0%（低）

Audience:
- Followers: 2.7% / Non-followers: 97.3%
- Age: 13–17 0.0% / 18–24 32.7% / 25–34 45.2% / 35–44 13.9% / 45–54 3.4% / 55–64 2.4% / 65+ 2.4%
- 18–34 combined: 77.9%
- Country: United States 15.3% / India 7.2% / United Kingdom 6.2% / Turkey 5.7% / Spain 5.3%

### First-report interpretation

- The published Reel duration is 10.97s. Average watch time 6s corresponds to roughly 54.7% of runtime; treat this as a descriptive ratio only.
- Skip rate 41.2% is shown by Instagram as `低` and is close to the later Wittnauer ~41% level, but Pierce is still at a much smaller sample and earlier lifecycle, so do not treat the two as equivalent performance.
- Early engagement beyond viewing is weak so far: 5 likes, 1 save, no share/repost/comment, no follows.
- Non-follower distribution is already dominant at 97.3%.
- Audience is especially young at this snapshot: 18–34 = 77.9%.
- Country mix differs from the earlier Wittnauer/CYMA snapshots: United States leads at 15.3%, while India is 7.2%. Do not treat this as a stable audience shift yet.
- No bio-link click or profile-access figure is visible in the supplied screenshots; do not record zero unless Instagram explicitly displays zero.


## 2026-09-28 11:15 JST — VA 24h Analytics snapshot after Pierce first report

User-provided Relay snapshot:
- generated: 2026-09-28 11:15:03 JST (`20260928T021503813Z`)
- quality: UNSAMPLED
- sample: 1
- integrity: PASS

24h totals:
- Visits: 10
- Pageviews: 11
- Previous period: 6 / 6
- Instagram: 4
- Facebook: 2
- Search: 3
- Direct: 1
- X / YouTube / AI / OtherSNS: 0
- internalVisits: 0
- internalPV: 1

Pages / entries:
- `/en/how-they-ring/`: 4 / 4
- `/en/pierce-duofon/`: 3 / 3
- `/`: 2 / 2
- `/how-they-ring/`: 1 / 1
- `/en/wittnauer-10wa/`: 1 pageview / 0 entries

External:
- `IG@l.instagram.com → /en/how-they-ring/`: 4
- `SEARCH@www.bing.com → /en/pierce-duofon/`: 3
- `FB@www.facebook.com → /`: 2
- Direct → `/how-they-ring/`: 1

Observed internal flow:
- `/en/how-they-ring/ → /en/wittnauer-10wa/`: 1 internal pageview

Countries:
- India: 4
- France: 3
- United States: 2
- Japan: 1
- Hong Kong: 1

Devices:
- Desktop: 6
- Mobile: 5

### Interpretation

- Instagram-to-site funnel remains active: 4 Instagram-attributed visits land on the canonical English HOW THEY RING profile destination.
- A concrete downstream internal navigation is now observed: one pageview from `/en/how-they-ring/` to `/en/wittnauer-10wa/`. This is the first explicit flow row in the current social-funnel tracking that directly matches the intended `HOW THEY RING → WATCH` next step.
- Search is simultaneously contributing a separate acquisition path: Bing delivered 3 entries directly to `/en/pierce-duofon/`.
- Do not compare raw total visits directly with the prior 18:49 snapshot as a simple delta because both are rolling 24h windows and the window contents changed.
- Do not attribute the three Pierce search entries to the newly posted Instagram Reel; Relay explicitly classifies them as Bing search.


## 2026-09-28 13:04–13:05 JST — Pierce Duofon second Insights report

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Pierce Duofon

Overview:
- Views: 1,421
- Viewers: 993
- Average watch time: 6s
- Follows: 0
- Likes: 30
- Comments: 0
- Reposts: 1
- Shares: UI summary shows `--`; Instagram rate panel shows share rate 0.6%
- Saves: 5

Rates shown by Instagram:
- Skip rate: 42.0%（低）
- Share rate: 0.6%（低）
- Like rate: 2.8%（低）
- Save rate: 0.5%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.0%（低）

Post-view actions:
- Profile accesses: 2
- Follows: 0

Audience:
- Followers: 0.8% / Non-followers: 99.2%
- Age: 13–17 2.0% / 18–24 39.2% / 25–34 43.0% / 35–44 9.4% / 45–54 3.2% / 55–64 1.6% / 65+ 1.7%
- 18–34 combined: 82.2%
- Country: India 28.6% / United States 15.5% / Mexico 5.1% / Brazil 4.8% / Canada 4.3%

### Delta from 11:00 first report

- Views: 275 → 1,421 (+1,146)
- Viewers: 168 → 993 (+825)
- Likes: 5 → 30 (+25)
- Saves: 1 → 5 (+4)
- Reposts: 0 → 1
- Follows: 0 → 0
- Skip rate: 41.2% → 42.0% (+0.8pt; essentially stable)
- Non-followers: 97.3% → 99.2%
- 18–34 audience: 77.9% → 82.2%
- India: 7.2% → 28.6%
- United States: 15.3% → 15.5% (essentially stable)

### Interpretation

- Pierce moved from 275 to 1,421 views in roughly two hours while skip rate remained nearly unchanged around 42%, indicating much broader distribution without a meaningful deterioration in the observed skip metric.
- The early country mix changed sharply: India rose from 7.2% to 28.6%, becoming the largest country share, while the United States remained near 15%.
- The audience became even younger by share: 18–34 increased to 82.2%.
- Engagement remains materially weaker than Wittnauer at a similar stage, but Pierce is no longer an early low-distribution case; it has clearly entered broader non-follower distribution.
- No follow conversion yet despite 2 profile accesses.
- Do not infer that India caused the growth; the observed change is demographic correlation within the expanded distribution, not a causal explanation.


## 2026-09-28 13:10 JST — Pierce like-timing hypothesis

ユーザー提供のPierce投稿済み動画（10.97s）と、13:04 Insightsの「リール動画が『いいね！』された時」グラフを突合。

Confirmed from video/audio:
- Alarm sound begins around 2.5–3.0s.
- User identifies the volume-switch point at about 6.5s; audio level also changes around the 6s台.
- The Reel is ~11s total.

Confirmed from like-timing graph:
- strongest visible like-timing peaks occur earlier in the Reel, including a prominent peak around the first alarm section.
- a smaller secondary local rise appears around the 6s台 before dropping again.

Interpretation:
- The secondary rise is temporally consistent with the ~6.5s volume-switch moment, so it is reasonable to treat the switch as a candidate reaction trigger.
- This is not causal proof. The graph is coarse, total likes at this snapshot are only 30, and Instagram does not expose sub-second event-level like data here.
- Do not rewrite the creative based on this alone; continue observing whether later larger samples preserve a secondary bump around the switch.


## 2026-09-28 13:58–14:00 JST — Pierce Duofon continued growth

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Pierce Duofon
- Views: 1,640
- Viewers: 1,136
- Average watch time: 7s
- Follows: 0
- Likes: 34
- Comments: 0
- Reposts: 1
- Saves: 5
- Share count: summary UI shows `--`; rate panel shows share rate 0.5%
- Skip rate: 40.7%（低）
- Share rate: 0.5%（低）
- Like rate: 2.8%（低）
- Save rate: 0.4%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.0%（低）
- Profile accesses: 4
- Followers / non-followers: 0.7% / 99.3%

Audience:
- Age: 13–17 1.8% / 18–24 38.5% / 25–34 42.3% / 35–44 9.4% / 45–54 4.2% / 55–64 2.2% / 65+ 1.5%
- 18–34 combined: 80.8%
- Country: India 29.0% / United States 14.5% / Mexico 5.2% / Brazil 4.4% / Canada 4.0%

Delta from 13:04:
- Views: 1,421 → 1,640 (+219)
- Viewers: 993 → 1,136 (+143)
- Average watch time: 6s → 7s
- Likes: 30 → 34
- Profile accesses: 2 → 4
- Saves: 5 → 5
- Skip rate: 42.0% → 40.7% (improved 1.3pt)
- India: 28.6% → 29.0% (stable)
- 18–34: 82.2% → 80.8% (still very high)

### Like-timing note
- The updated like-timing graph still shows multiple local peaks rather than a single monotonic concentration.
- A local rise remains visible in the mid-Reel region consistent with the previously noted volume-switch segment, but the graph is coarse and should not be interpreted as event-level causal proof.
- The end-of-Reel point also rises, so repeat/loop/end behavior may contribute to the timing distribution.

### Comparison caveat
- Pierce at 1,640 views exceeds the latest shared CYMA snapshot of 1,553 views from 07:00 JST.
- This is not a same-minute head-to-head comparison because no 13:58 CYMA snapshot was supplied. Record only that Pierce has surpassed the last observed CYMA count.


## 2026-09-28 17:35–17:37 JST — Pierce Duofon late-afternoon snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Pierce Duofon
- Views: 1,897
- Viewers: 1,378
- Average watch time: 7s
- Follows: 0
- Likes: 39
- Comments: 0
- Reposts: 1
- Saves: 5
- Share count: summary UI shows `--`; rate panel shows share rate 0.4%
- Skip rate: 43.5%（低）
- Share rate: 0.4%（低）
- Like rate: 2.8%（低）
- Save rate: 0.4%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.0%（低）
- Profile accesses: 5
- Followers / non-followers: 0.9% / 99.1%

Audience:
- Age: 13–17 1.6% / 18–24 35.8% / 25–34 41.6% / 35–44 10.1% / 45–54 5.7% / 55–64 3.0% / 65+ 2.1%
- 18–34 combined: 77.4%
- Country: India 28.2% / United States 12.3% / Mexico 4.6% / Iran 4.3% / Brazil 3.7%

Delta from 13:58:
- Views: 1,640 → 1,897 (+257)
- Viewers: 1,136 → 1,378 (+242)
- Average watch time: 7s → 7s
- Likes: 34 → 39 (+5)
- Profile accesses: 4 → 5
- Saves: 5 → 5
- Reposts: 1 → 1
- Follows: 0 → 0
- Skip rate: 40.7% → 43.5% (+2.8pt)
- India: 29.0% → 28.2%
- United States: 14.5% → 12.3%
- 18–34: 80.8% → 77.4%

### Like-timing update
- The updated like-timing graph shows its clearest early peak near the opening seconds and another distinct mid-Reel peak earlier than the previously hypothesized ~6.5s volume-switch point.
- Around ~6–7s there is no equally distinct new spike in this later snapshot.
- Therefore the earlier hypothesis that the 6.5s volume switch itself is producing a secondary like peak is weaker on this larger sample. Keep it as unconfirmed rather than supported.
- The end-of-Reel rise remains visible.

### Interpretation
- Distribution is still growing, but the curve has visibly flattened compared with the earlier 11:00→13:04 expansion.
- Skip worsened from 40.7% to 43.5% while remaining labeled `低` by Instagram; average watch time remains 7s.
- Interaction conversion remains weak relative to views: saves and follows did not increase, profile accesses only rose by one.
- India remains the largest country segment near 28%, but its share is no longer rising.


## 2026-09-28 17:35–17:37 JST — Wittnauer 10WA still-active snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Wittnauer 10WA
- Views: 2,744
- Viewers: 2,225
- Average watch time: 6s
- Follows: 12
- Likes: 112
- Comments: 1
- Reposts: 3
- Saves: 23
- Share count: summary UI shows `--`; rate panel shows share rate 1.1%
- Skip rate: 41.2%
- Share rate: 1.1%
- Like rate: 5.0%
- Save rate: 1.0%
- Repost rate: 0.1%
- Comment rate: 0.0%
- Profile accesses: 31
- Bio-link clicks: 2
- Followers / non-followers: 0.7% / 99.3%

Audience:
- Age: 13–17 0.7% / 18–24 24.2% / 25–34 41.7% / 35–44 16.3% / 45–54 8.6% / 55–64 5.4% / 65+ 3.2%
- 18–34 combined: 65.9%
- Country: India 26.2% / Turkey 8.2% / France 5.6% / Iran 4.5% / United States 4.4%

Delta from 2026-09-28 07:00:
- Views: 2,563 → 2,744 (+181)
- Viewers: 2,094 → 2,225 (+131)
- Likes: 101 → 112 (+11)
- Saves: 20 → 23 (+3)
- Follows: 6 → 12 (+6)
- Profile accesses: 29 → 31 (+2)
- Bio-link clicks: 1 → 2 (+1)
- Comments: 1 → 1
- Reposts: 3 → 3
- Skip rate: 41.0% → 41.2% (essentially stable)
- Like rate: 4.9% → 5.0%
- Save rate: 1.0% → 1.0%
- India: 27.1% → 26.2%
- 18–34: 66.8% → 65.9%

### Interpretation
- Wittnauer remains active well after its initial release window: views and viewers continue increasing while skip rate remains essentially unchanged around 41%.
- The most notable late change is attributed follows: 6 → 12 despite only +181 additional views in this interval. Profile accesses rose only 29 → 31, so do not assume all follows occurred through a profile visit; preserve Instagram's own attribution fields separately.
- Bio-link clicks increased from 1 → 2, giving the Reel a second directly observed link-click attribution.
- Saves also increased 20 → 23. This supports continued downstream action beyond passive viewing, unlike the contemporaneous Pierce snapshot where saves/follows were flat.
- Country and age composition remain broadly stable; India remains the largest country segment.


## 2026-09-28 17:47 JST — reconciliation: same-time CYMA snapshot not persisted

GitHub main / social log historyを監査。

- 17:35台のPierce Duofon snapshotは記録済み。
- 17:35台のWittnauer 10WA snapshotは記録済み。
- 同時刻に撮影されたとユーザーが説明したCYMA Time-O-Vox 18K Chronomètre snapshotは、GitHub mainのsocial logにも同時刻commitにも見つからない。
- GitHub上で最後に永続化されているCYMA snapshotは2026-09-28 07:00 JST:
  - Views 1,553
  - Viewers 1,357
  - Average watch time 7s
  - Follows 2
  - Likes 53
  - Comments 1
  - Reposts 1
  - Shares 3
  - Saves 6
  - Skip 53.7%
  - Profile accesses 8
  - Bio-link clicks 1
- したがって07:00 CYMA値を17:35の同時刻3-way comparisonとして扱わない。
- 17:35 Wittnauer snapshotが同内容で二重記録されていたため、重複ブロックを1件削除して正規化した。

Current same-time comparable pair at ~17:35:
- Pierce: 1,897 views / 1,378 viewers / avg 7s / 39 likes / 5 saves / 0 follows / 5 profile accesses / skip 43.5%
- Wittnauer: 2,744 views / 2,225 viewers / avg 6s / 112 likes / 23 saves / 12 follows / 31 profile accesses / 2 bio-link clicks / skip 41.2%


## 2026-09-28 17:49–17:50 JST — CYMA Time-O-Vox 18K Chronomètre same-window snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。先ほどGitHub上で欠けていた17:35台比較用のCYMA最新値を、17:49撮影として補完。

### CYMA Time-O-Vox 18K Chronomètre
- Views: 1,609
- Viewers: 1,408
- Average watch time: 7s
- Follows: 2
- Likes: 57
- Comments: 1
- Reposts: 1
- Saves: 6
- Share count: summary UI shows `--`; rate panel shows share rate 0.2%
- Skip rate: 53.8%（高）
- Share rate: 0.2%（低）
- Like rate: 4.0%（低）
- Save rate: 0.4%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.1%（高）
- Profile accesses: 10
- Bio-link clicks: 1
- Followers / non-followers: 1.1% / 98.9%

Audience:
- Age: 13–17 0.7% / 18–24 26.8% / 25–34 34.8% / 35–44 15.0% / 45–54 10.2% / 55–64 7.0% / 65+ 5.5%
- 18–34 combined: 61.6%
- Country: India 18.1% / France 8.4% / Turkey 7.9% / Iran 5.8% / Italy 5.3%

Delta from 07:00:
- Views: 1,553 → 1,609 (+56)
- Viewers: 1,357 → 1,408 (+51)
- Likes: 53 → 57 (+4)
- Profile accesses: 8 → 10 (+2)
- Follows: 2 → 2
- Bio-link clicks: 1 → 1
- Saves: 6 → 6
- Reposts: 1 → 1
- Comments: 1 → 1
- Skip rate: 53.7% → 53.8% (+0.1pt; essentially flat)
- 18–34: 62.3% → 61.6%
- India: 18.7% → 18.1%

### Same-window three-Reel comparison (~17:35–17:49)

Wittnauer 10WA:
- 2,744 views / 2,225 viewers / avg 6s
- 112 likes / 23 saves / 12 follows
- 31 profile accesses / 2 bio-link clicks
- skip 41.2%

Pierce Duofon:
- 1,897 views / 1,378 viewers / avg 7s
- 39 likes / 5 saves / 0 follows
- 5 profile accesses
- skip 43.5%

CYMA Time-O-Vox 18K Chronomètre:
- 1,609 views / 1,408 viewers / avg 7s
- 57 likes / 6 saves / 2 follows
- 10 profile accesses / 1 bio-link click
- skip 53.8%

### Interpretation
- Wittnauer remains strongest across both viewing and downstream action.
- Pierce has more total views than CYMA, but CYMA has slightly more unique viewers (1,408 vs 1,378). This means Pierce's lead in total views is not explained by reaching more unique people in this snapshot; repeat/looped viewing is a plausible contributor, but Instagram does not expose causal playback-level detail here.
- CYMA continues to have the weakest skip performance of the three (53.8%), yet its downstream conversion is clearly stronger than Pierce: 2 follows vs 0, 10 profile accesses vs 5, and 1 bio-link click vs no visible Pierce bio-link figure.
- CYMA is therefore not simply "weak": it is weaker at keeping viewers from skipping, but stronger than Pierce at turning a smaller view pool into profile/follow/site actions.
- This completes the missing same-window three-way comparison noted in the 17:47 reconciliation.


## 2026-09-29 06:13 JST — Wittnauer 10WA overnight long-tail snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Wittnauer 10WA
- Views: 2,998
- Viewers: 2,411
- Average watch time: 6s
- Follows: 13
- Likes: 124
- Comments: 1
- Reposts: 4
- Saves: 23
- Share count: detailed summary shows `--`; rate panel shows share rate 1.2%
- Skip rate: 42.1%
- Share rate: 1.2%
- Like rate: 5.1%
- Save rate: 0.9%
- Repost rate: 0.2%
- Comment rate: 0.0%
- Profile accesses: 37
- Bio-link clicks: 2
- Followers / non-followers: 0.7% / 99.3%

Audience:
- Age: 13–17 0.6% / 18–24 23.6% / 25–34 41.2% / 35–44 16.9% / 45–54 9.0% / 55–64 5.6% / 65+ 3.1%
- 18–34 combined: 64.8%
- Country: India 25.1% / Turkey 8.1% / France 5.7% / United States 4.5% / Iran 4.4%

Delta from 2026-09-28 17:35:
- Views: 2,744 → 2,998 (+254)
- Viewers: 2,225 → 2,411 (+186)
- Likes: 112 → 124 (+12)
- Follows: 12 → 13 (+1)
- Profile accesses: 31 → 37 (+6)
- Bio-link clicks: 2 → 2
- Reposts: 3 → 4 (+1)
- Saves: 23 → 23
- Comments: 1 → 1
- Skip rate: 41.2% → 42.1% (+0.9pt)
- Share rate: 1.1% → 1.2%
- Like rate: 5.0% → 5.1%
- Save rate: 1.0% → 0.9%
- India: 26.2% → 25.1%
- 18–34: 65.9% → 64.8%

### Interpretation
- Wittnauer continues receiving new viewers overnight rather than only accumulating repeat plays: +254 views accompanied by +186 unique viewers.
- Downstream action also continues: +6 profile accesses, +1 follow, +1 repost, +12 likes. Bio-link clicks and saves did not increase in this interval.
- Skip remains near the same band (41.2% → 42.1%) despite continued distribution, while like/share rates remain slightly stronger than the prior snapshot.
- This strengthens the observed long-tail pattern: Wittnauer is not merely retaining views; it continues to produce profile and follow actions after the main initial growth phase.
- India remains the largest country share but continues to ease gradually (26.2% → 25.1%), consistent with audience broadening rather than a single-country concentration.


## 2026-09-29 06:15 JST — Pierce Duofon overnight snapshot

Instagram Insights screenshots supplied by user.

- Views: 2,339
- Viewers: 1,679
- Average watch time: 7s
- Follows: 3
- Likes: 61
- Comments: 2
- Reposts: 1
- Saves: 8
- Skip rate: 43.6%
- Share rate: 0.3%
- Like rate: 3.5%
- Save rate: 0.5%
- Repost rate: 0.1%
- Comment rate: 0.1%
- Profile accesses: 15
- Followers / non-followers: 0.9% / 99.1%
- Age: 13–17 1.5% / 18–24 31.7% / 25–34 38.3% / 35–44 11.8% / 45–54 8.4% / 55–64 4.7% / 65+ 3.7%
- Country: India 26.2% / United States 10.4% / Iran 5.6% / Mexico 3.8% / Canada 3.3%

Delta from 2026-09-28 17:35:
- Views +442
- Viewers +301
- Likes +22
- Comments +2
- Saves +3
- Profile accesses +10
- Follows +3
- Reposts unchanged
- Skip 43.5% → 43.6%
- Like rate 2.8% → 3.5%
- Save rate 0.4% → 0.5%
- 18–34 share 77.4% → 70.0%

Interpretation:
Pierce showed a clear delayed-conversion phase overnight. Unlike the late-afternoon snapshot, profile visits, follows and saves all increased while skip stayed effectively flat. The earlier shorthand "viewed but did not convert" is no longer accurate as a current-state description.
## 2026-09-29 06:13–06:14 JST — CYMA Time-O-Vox 18K Chronomètre overnight snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### CYMA Time-O-Vox 18K Chronomètre
- Views: 1,678
- Viewers: 1,468
- Average watch time: 7s
- Follows: 2
- Likes: 61
- Comments: 2
- Reposts: 1
- Saves: 6
- Share count: summary UI shows `--`; rate panel shows share rate 0.2%
- Skip rate: 53.9%（高）
- Share rate: 0.2%（低）
- Like rate: 4.1%（低）
- Save rate: 0.4%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.1%（高）
- Profile accesses: 10
- Bio-link clicks: 1
- Followers / non-followers: 1.1% / 98.9%

Audience:
- Age: 13–17 0.7% / 18–24 26.7% / 25–34 34.9% / 35–44 14.9% / 45–54 10.4% / 55–64 7.1% / 65+ 5.2%
- 18–34 combined: 61.6%
- Country: India 18.4% / France 8.7% / Turkey 7.9% / Iran 5.7% / Italy 5.3%

Delta from 2026-09-28 17:49–17:50:
- Views: 1,609 → 1,678 (+69)
- Viewers: 1,408 → 1,468 (+60)
- Likes: 57 → 61 (+4)
- Comments: 1 → 2 (+1)
- Follows: 2 → 2
- Profile accesses: 10 → 10
- Bio-link clicks: 1 → 1
- Saves: 6 → 6
- Reposts: 1 → 1
- Skip rate: 53.8% → 53.9% (+0.1pt; essentially flat)
- Like rate: 4.0% → 4.1%
- Save rate: 0.4% → 0.4%
- 18–34: 61.6% → 61.6%
- India: 18.1% → 18.4%

### Interpretation
- CYMA continued to gain new viewers overnight (+69 views / +60 viewers), but the distribution pace remained much slower than Wittnauer or Pierce over their comparable overnight windows.
- Skip remained essentially unchanged and high at 53.9%, while average watch time stayed at 7s.
- The added overnight activity produced +4 likes and +1 comment, but no additional follows, profile accesses, bio-link clicks or saves.
- The current pattern is therefore a stable long tail with modest interaction growth, not a new downstream-conversion phase like the one observed for Pierce overnight.
- Audience composition remained effectively stable: 18–34 stayed at 61.6%, and India moved only 18.1% → 18.4%.
## 2026-09-29 07:03 JST — VA 7d Analytics snapshot after overnight Instagram updates

ユーザー提供Relay VA2 snapshotで確認。

Snapshot metadata:
- generated: 2026-09-29 07:03:50.695 JST (`20260928T220350695Z`)
- window / range: 7d / 7d
- bucket: 1d
- quality: UNSAMPLED
- sample: 1
- coverage: full
- integrity: PASS
- compare: previous-period

7d totals:
- Visits: 38
- Pageviews: 41
- Previous period: 20 visits / 30 pageviews
- Change vs previous period: Visits +18 (+90.0%) / Pageviews +11 (+36.7%)
- Internal Navigation: 0 visits / 3 pageviews

Channels:
- Direct / Unknown: 13
- Facebook: 9
- X: 5
- Instagram: 4
- Organic Search: 4
- Other Referral: 2
- YouTube: 0
- Other SNS: 0
- AI Assistant: 0

Key landing pages / visits:
- `/en/how-they-ring/`: 8 pageviews / 8 visits
- `/how-they-ring/`: 6 / 6
- `/en/pierce-duofon/`: 4 / 4
- `/cyma-time-o-vox/`: 4 / 4
- `/en/cyma-time-o-vox/chronometre/`: 3 / 3
- `/`: 3 / 3
- `/de/pierce-duofon/`: 2 / 2
- `/pierce-duofon/`: 2 / 2
- `/history/`: 2 pageviews / 1 visit

Key external entries:
- Instagram `l.instagram.com → /en/how-they-ring/`: 4 visits
- Facebook `www.facebook.com → /en/how-they-ring/`: 4
- Bing Search `www.bing.com → /en/pierce-duofon/`: 4
- Direct / Unknown `→ /how-they-ring/`: 3
- X `t.co → /how-they-ring/`: 3
- Direct / Unknown `→ /de/pierce-duofon/`: 2
- Direct / Unknown `→ /pierce-duofon/`: 2
- Facebook mobile `m.facebook.com → /en/cyma-time-o-vox/chronometre/`: 2
- Facebook `www.facebook.com → /`: 2
- Watchuseek `www.watchuseek.com → /cyma-time-o-vox/`: 2
- Facebook `www.facebook.com → /en/cyma-time-o-vox/chronometre/`: 1
- X `t.co → /basis-alarm/`: 1
- X `t.co → /wittnauer-10wa/`: 1

Observed internal flows:
- `/en/how-they-ring/ → /en/wittnauer-10wa/`: 1 internal pageview
- `/how-they-ring/ → /history/`: 1
- `/history/ → /history/smartwatch/`: 1

Host migration handoff:
- `orima1995-create.github.io/ → vintagealarm.github.io/cyma-time-o-vox/`: 1 visit / 1 pageview

Pageview geography:
- United States: 18
- Japan: 8
- India: 4
- France: 4
- Netherlands: 3
- Brazil / Hong Kong / Mexico / United Kingdom: 1 each

Devices by pageview:
- Desktop: 25
- Mobile: 16

### Interpretation
- The 7d period shows materially more entry activity than the immediately previous 7d period: Visits 20 → 38 (+90.0%) and Pageviews 30 → 41 (+36.7%). Visits are entry events, not unique people.
- The Instagram profile funnel is repeatedly visible on the VA side: all 4 Instagram-attributed entries land on the canonical English `/en/how-they-ring/` destination. This supports route-level reproducibility of the current Instagram → English HOW THEY RING entry design, but does not prove four distinct people or four specific profile-link clicks.
- HOW THEY RING is the largest combined landing family in this snapshot: English 8 visits + Japanese 6 visits = 14 of 38 visits. The source split is unusually clean: English HOW THEY RING is supplied by Instagram 4 + Facebook 4, while Japanese HOW THEY RING is supplied by X 3 + Direct / Unknown 3.
- Bing contributes a separate acquisition path independent of Instagram: all 4 Search visits land directly on `/en/pierce-duofon/`.
- Watchuseek contributes 2 entries to `/cyma-time-o-vox/`, providing a separate community-referral path for CYMA.
- The intended downstream funnel is present but still sparse at the internal-navigation layer: one observed `/en/how-they-ring/ → /en/wittnauer-10wa/` pageview. Do not infer that other HOW THEY RING visits failed to engage solely from the absence of a recorded internal flow.
- Facebook remains a separate source from Instagram; do not add its 9 visits to Instagram's 4 or reinterpret them as Instagram users.
- `latestBucket=2026-09-27T15:00:00Z` with `gapLower=25430` is a freshness diagnostic, not proof of zero collection delay; per metrics rules, latestBucket is the latest non-zero aggregate bucket rather than the last raw event timestamp.
## 2026-09-29 12:51–12:52 JST — Basis Alarm second Insights snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Basis Alarm (BFG90)
- Views: 1,741
- Viewers: 1,152
- Average watch time: 22s
- Follows: 2
- Likes: 45
- Comments: 0
- Reposts: 1
- Saves: 4
- Share count: summary UI shows `--`; rate panel shows share rate 0.1%
- Skip rate: 26.9%（低）
- Share rate: 0.1%（低）
- Like rate: 3.6%（低）
- Save rate: 0.3%（低）
- Repost rate: 0.1%（高）
- Comment rate: 0.0%（低）
- Profile accesses: 2
- Bio-link clicks: 1
- Followers / non-followers: 1.1% / 98.9%

Audience:
- Age: 13–17 1.2% / 18–24 33.2% / 25–34 40.5% / 35–44 14.9% / 45–54 6.5% / 55–64 2.4% / 65+ 1.3%
- 18–34 combined: 73.7%
- Country: India 26.4% / United States 10.5% / Turkey 6.6% / Brazil 5.9% / Iran 5.1%

Delta from 2026-09-29 10:21–10:22:
- Views: 648 → 1,741 (+1,093)
- Viewers: 425 → 1,152 (+727)
- Average watch time: 23s → 22s
- Likes: 25 → 45 (+20)
- Follows: 1 → 2 (+1)
- Saves: 1 → 4 (+3)
- Reposts: 1 → 1
- Comments: 0 → 0
- Skip rate: 29.2% → 26.9% (-2.3pt; improved)
- Share rate: 0.0% → 0.1%
- Like rate: 5.4% → 3.6%
- Save rate: 0.2% → 0.3%
- Repost rate: 0.2% → 0.1%
- 18–34: 70.5% → 73.7%
- India: 7.1% → 26.4%
- United States: 10.4% → 10.5% (stable)

### Interpretation
- Basis entered a much broader second distribution phase: +1,093 views and +727 viewers in roughly 2.5 hours.
- Skip improved rather than deteriorated during that expansion (29.2% → 26.9%), while average watch time remained extremely high at 22s for the ~16s Reel. Treat this as consistent with substantial repeat/loop viewing, not as direct proof of individual replays.
- Like rate fell as distribution widened (5.4% → 3.6%), while saves rose 1 → 4 and follows 1 → 2. This indicates broader reach diluted like conversion but did not eliminate downstream action.
- Profile accesses 2 and bio-link click 1 are directly visible in this snapshot. The earlier 10:21 screenshot did not show these fields, so do not compute a delta from zero.
- India rose sharply from 7.1% to 26.4% and became the largest country segment, while the United States stayed effectively flat at ~10.5%. Record this as a distribution-composition shift, not as evidence that India caused the growth.
- 18–34 share increased from 70.5% to 73.7%.
- Basis continues to show the strongest observed skip performance among the current Instagram set at this stage. The current evidence remains consistent with the working hypothesis that an explicit human action plus visible mechanical response is a strong Reels hook, but the specific contribution of the phrase `fidget toy` is not isolated.
## 2026-09-29 15:44 JST — Basis Alarm third Insights snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Basis Alarm (BFG90)
- Views: 2,534
- Viewers: 1,862
- Average watch time: 18s
- Follows: 2
- Likes: 58
- Comments: 0
- Reposts: 1
- Saves: 5
- Share count: summary UI shows `--`; rate panel shows share rate 0.1%
- Skip rate: 29.0%（低）
- Share rate: 0.1%（低）
- Like rate: 3.1%（低）
- Save rate: 0.3%（低）
- Repost rate: 0.1%（低）
- Comment rate: 0.0%（低）
- Profile accesses: 4
- Bio-link clicks: 1
- Followers / non-followers: 0.9% / 99.1%

Audience:
- Age: 13–17 0.9% / 18–24 31.8% / 25–34 40.0% / 35–44 15.2% / 45–54 7.4% / 55–64 3.1% / 65+ 1.7%
- 18–34 combined: 71.8%
- Country: India 31.0% / United States 8.7% / Turkey 5.7% / Iran 5.2% / Brazil 4.4%

Delta from 2026-09-29 12:51–12:52:
- Views: 1,741 → 2,534 (+793)
- Viewers: 1,152 → 1,862 (+710)
- Average watch time: 22s → 18s
- Likes: 45 → 58 (+13)
- Follows: 2 → 2
- Saves: 4 → 5 (+1)
- Reposts: 1 → 1
- Comments: 0 → 0
- Profile accesses: 2 → 4 (+2)
- Bio-link clicks: 1 → 1
- Skip rate: 26.9% → 29.0% (+2.1pt)
- Like rate: 3.6% → 3.1%
- Save rate: 0.3% → 0.3%
- Share rate: 0.1% → 0.1%
- 18–34: 73.7% → 71.8%
- India: 26.4% → 31.0%
- United States: 10.5% → 8.7%

### Like-timing update
- The graph continues to show a strong rise at the end of the Reel, with a smaller early peak and low-to-modest activity through most of the middle.
- Treat this as timing distribution only; it does not prove which visual or audio event caused each like.

### Interpretation
- Basis continued broad non-follower distribution through the afternoon: +793 views and +710 viewers since 12:51, with non-followers at 99.1%.
- Skip rose from the unusually low 26.9% to 29.0% but remains markedly lower than the current Wittnauer / Pierce / CYMA snapshots. The earlier improvement did not fully persist, yet the hook remains strong on the observed metric.
- Average watch time fell from 22s to 18s as distribution widened, but remains above the ~16s Reel runtime, still consistent with meaningful repeat/loop viewing at aggregate level.
- Downstream conversion has slowed: profile accesses rose 2 → 4 and saves 4 → 5, while follows and bio-link clicks were unchanged.
- India continued to increase as a share of the audience, 26.4% → 31.0%, while the United States fell 10.5% → 8.7%. Record this as changing distribution composition, not causal evidence.
- 18–34 remained dominant at 71.8%.
- The working hypothesis remains: Basis is particularly strong at stopping and retaining viewers through visible interaction/mechanical response, while downstream conversion is currently more modest than its viewing performance.
## 2026-09-29 17:57 JST — Wittnauer 10WA late-afternoon snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Wittnauer 10WA
- Views: 3,106
- Viewers: 2,480
- Average watch time: 6s
- Follows: 13
- Likes: 128
- Comments: 1
- Reposts: 4
- Saves: 23
- Share count: summary UI shows `--`; rate panel shows share rate 1.1%
- Skip rate: 42.6%
- Share rate: 1.1%
- Like rate: 5.1%
- Save rate: 0.9%
- Repost rate: 0.2%
- Comment rate: 0.0%
- Profile accesses: 42
- Bio-link clicks: 2
- Followers / non-followers: 0.9% / 99.1%

Audience:
- Age: 13–17 0.6% / 18–24 23.1% / 25–34 41.1% / 35–44 17.1% / 45–54 9.5% / 55–64 5.6% / 65+ 3.1%
- 18–34 combined: 64.2%
- Country: India 24.2% / Turkey 8.1% / France 5.7% / United States 5.0% / Iran 4.4%

Delta from 2026-09-29 06:13:
- Views: 2,998 → 3,106 (+108)
- Viewers: 2,411 → 2,480 (+69)
- Average watch time: 6s → 6s
- Likes: 124 → 128 (+4)
- Follows: 13 → 13
- Saves: 23 → 23
- Reposts: 4 → 4
- Comments: 1 → 1
- Profile accesses: 37 → 42 (+5)
- Bio-link clicks: 2 → 2
- Skip rate: 42.1% → 42.6% (+0.5pt)
- Share rate: 1.2% → 1.1%
- Like rate: 5.1% → 5.1%
- Save rate: 0.9% → 0.9%
- Followers / non-followers: 0.7% / 99.3% → 0.9% / 99.1%
- 18–34: 64.8% → 64.2%
- India: 25.1% → 24.2%
- United States: 4.5% → 5.0%

### Interpretation
- Wittnauer is still receiving incremental distribution, but the growth rate has slowed markedly versus the earlier long-tail phase.
- The clearest new downstream movement is profile access: 37 → 42, despite only +108 views. Follows, bio-link clicks and saves were unchanged.
- Skip remains stable in the same low-40% band and like rate remains 5.1%, so there is no sign of a sharp quality collapse as the long tail matures.
- The audience mix is broadly stable. India remains the largest country segment but continues to ease gradually, while the United States increased slightly.
- Wittnauer remains the strongest current example of sustained downstream conversion over time, even as its raw distribution curve flattens.
## 2026-09-29 17:57–17:58 JST — CYMA Time-O-Vox 18K Chronomètre snapshot

Instagram Insights screenshots supplied by user.

- Views: 1,712
- Viewers: 1,503
- Average watch time: 7s
- Follows: 2
- Likes: 65
- Comments: 2
- Reposts: 1
- Saves: 6
- Share count: summary UI shows `--`
- Skip rate: 53.7%
- Share rate: 0.2%
- Like rate: 4.3%
- Save rate: 0.4%
- Repost rate: 0.1%
- Comment rate: 0.1%
- Profile accesses: 10
- Bio-link clicks: 1
- Followers / non-followers: 1.3% / 98.7%
- Age: 13–17 0.7% / 18–24 26.2% / 25–34 35.0% / 35–44 15.2% / 45–54 10.7% / 55–64 7.1% / 65+ 5.1%
- 18–34 combined: 61.2%
- Country: India 18.1% / France 8.7% / Turkey 7.8% / Iran 5.7% / Italy 5.2%
- Delta from 2026-09-29 06:13–06:14: views +34, viewers +35, likes +4; follows, saves, profile accesses and bio-link clicks unchanged; skip 53.9% → 53.7%.

## 2026-09-29 18:07–18:08 JST — Pierce Duofon snapshot

Instagram Insights screenshots supplied by user.

- Views: 2,557
- Viewers: 1,852
- Average watch time: 7s
- Follows: 5
- Likes: 71
- Comments: 2
- Reposts: 1
- Saves: 10
- Share count: summary UI shows `--`
- Skip rate: 43.9%
- Share rate: 0.3%
- Like rate: 3.8%
- Save rate: 0.5%
- Repost rate: 0.1%
- Comment rate: 0.1%
- Profile accesses: 17
- Bio-link clicks: 1
- Followers / non-followers: 0.9% / 99.1%
- Age: 13–17 1.4% / 18–24 31.4% / 25–34 37.9% / 35–44 11.7% / 45–54 8.8% / 55–64 4.9% / 65+ 4.0%
- 18–34 combined: 69.3%
- Country: India 25.6% / United States 9.8% / Iran 5.7% / Mexico 3.7% / Turkey 3.6%
- Delta from 2026-09-29 06:15: views +218, viewers +173, likes +10, follows +2, saves +2, profile accesses +2; comments and reposts unchanged; skip 43.6% → 43.9%; like rate 3.5% → 3.8%; save rate 0.5% → 0.5%.
## 2026-09-29 18:08 JST — Basis Alarm (BFG90) fourth Insights snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Basis Alarm (BFG90)
- Views: 2,912
- Viewers: 2,144
- Average watch time: 17s
- Follows: 2
- Likes: 68
- Comments: 0
- Reposts: 1
- Saves: 5
- Share count: summary UI shows `--`
- Skip rate: 29.3%（低）
- Share rate: 0.0%（低）
- Like rate: 3.2%（低）
- Save rate: 0.2%（低）
- Repost rate: 0.0%（低）
- Comment rate: 0.0%（低）
- Profile accesses: 8
- Bio-link clicks: 1
- Followers / non-followers: 1.0% / 99.0%

Audience:
- Age: 13–17 0.8% / 18–24 31.0% / 25–34 40.1% / 35–44 15.6% / 45–54 7.4% / 55–64 3.2% / 65+ 1.9%
- 18–34 combined: 71.1%
- Country: India 31.9% / United States 7.8% / Turkey 5.6% / Iran 5.6% / Indonesia 4.0%

Delta from 2026-09-29 15:44:
- Views: 2,534 → 2,912 (+378)
- Viewers: 1,862 → 2,144 (+282)
- Average watch time: 18s → 17s
- Likes: 58 → 68 (+10)
- Follows: 2 → 2
- Saves: 5 → 5
- Reposts: 1 → 1
- Comments: 0 → 0
- Profile accesses: 4 → 8 (+4)
- Bio-link clicks: 1 → 1
- Skip rate: 29.0% → 29.3% (+0.3pt)
- Like rate: 3.1% → 3.2%
- Save rate: 0.3% → 0.2%
- Followers / non-followers: 0.9% / 99.1% → 1.0% / 99.0%
- 18–34: 71.8% → 71.1%
- India: 31.0% → 31.9%
- United States: 8.7% → 7.8%

### Like-timing update
- The like-timing curve still shows a strong rise at the end of the Reel, with a smaller early peak and relatively low activity through most of the middle.
- Treat this as timing distribution only; it does not identify the specific visual or audio event that caused each like.

### Interpretation
- Basis continues to receive broad non-follower distribution: +378 views and +282 viewers since 15:44, with non-followers still at 99.0%.
- Skip remains extremely stable around 29% despite the wider distribution. Average watch time eased from 18s to 17s but remains above the ~16s Reel runtime, still consistent with aggregate repeat/loop viewing.
- The clearest downstream movement in this interval is profile access, which doubled from 4 to 8, while follows, saves and bio-link clicks were unchanged.
- Like rate held essentially flat at 3.2%.
- India remained the largest country segment and increased slightly to 31.9%; the United States eased to 7.8%.
- Basis still stands out primarily for retention/rewatch performance rather than for follow/save conversion.
## 2026-09-30 06:26 JST — Basis Alarm (BFG90) overnight breakout snapshot

ユーザー提供Instagram Insightsスクリーンショットで確認。

### Basis Alarm (BFG90)
- Views: 7,631
- Viewers: 5,647
- Average watch time: 13s
- Follows: 6
- Likes: 159
- Comments: 2
- Reposts: 4
- Saves: 24
- Share count: summary UI shows `--`
- Skip rate: 29.2%（低）
- Share rate: 0.2%（低）
- Like rate: 2.9%（低）
- Save rate: 0.4%（低）
- Repost rate: 0.1%（高）
- Comment rate: 0.0%（低）
- Profile accesses: 34
- Bio-link clicks: 1
- Followers / non-followers: 0.5% / 99.5%

Audience:
- Age: 13–17 0.4% / 18–24 26.9% / 25–34 39.1% / 35–44 16.7% / 45–54 9.5% / 55–64 4.8% / 65+ 2.5%
- 18–34 combined: 66.0%
- Country: India 27.3% / Turkey 6.7% / Iran 6.0% / France 5.1% / United States 4.3%

Delta from 2026-09-29 18:08:
- Views: 2,912 → 7,631 (+4,719)
- Viewers: 2,144 → 5,647 (+3,503)
- Average watch time: 17s → 13s
- Likes: 68 → 159 (+91)
- Follows: 2 → 6 (+4)
- Saves: 5 → 24 (+19)
- Reposts: 1 → 4 (+3)
- Comments: 0 → 2 (+2)
- Profile accesses: 8 → 34 (+26)
- Bio-link clicks: 1 → 1
- Skip rate: 29.3% → 29.2% (-0.1pt)
- Like rate: 3.2% → 2.9%
- Save rate: 0.2% → 0.4%
- Followers / non-followers: 1.0% / 99.0% → 0.5% / 99.5%
- 18–34: 71.1% → 66.0%
- India: 31.9% → 27.3%
- United States: 7.8% → 4.3%

### Interpretation
- Basis entered a major overnight distribution expansion: +4,719 views and +3,503 viewers after 18:08.
- The most important stability signal is skip rate: 29.3% → 29.2% despite more than doubling total reach. The hook/retention advantage therefore persisted through a much broader audience.
- Average watch time fell from 17s to 13s as distribution widened, so the earlier above-runtime aggregate average did not persist. Retention is still strong relative to the observed skip rate, but do not describe the current snapshot as average rewatch above runtime.
- Downstream actions accelerated materially overnight: profile accesses +26, follows +4, saves +19, reposts +3, comments +2.
- Like rate diluted to 2.9% while absolute likes rose +91, consistent with broad audience expansion.
- Non-followers reached 99.5%, confirming that the breakout is overwhelmingly discovery-driven rather than follower-driven.
- India remains the largest country segment at 27.3% but eased from the prior 31.9%, showing continued audience diversification rather than concentration.
- Basis has now surpassed Wittnauer in raw views by a wide margin, while Wittnauer still remains stronger on follow/profile conversion efficiency in its latest snapshot.
## 2026-09-30 06:55 JST — VA 24h Analytics snapshot after Westclox first post

ユーザー提供Relay VA2 snapshotで確認。

Snapshot metadata:
- generated: 2026-09-30 06:55:17.904 JST (`20260929T215517904Z`)
- window / range: 24h / 24h
- bucket: 1h
- quality: UNSAMPLED
- sample: 1
- coverage: full
- integrity: PASS
- compare: previous-period
- latestBucket: 2026-09-29T13:00:00Z
- gapLower: 28517

24h totals:
- Visits: 8
- Pageviews: 12
- Previous period: 4 visits / 5 pageviews
- Change vs previous period: Visits +4 (+100.0%) / Pageviews +7 (+140.0%)
- Internal Navigation: 0 visits / 4 pageviews

Channels:
- X: 3
- Instagram: 3
- Organic Search: 1
- Direct / Unknown: 1
- Facebook: 0
- YouTube: 0
- Other SNS: 0
- AI Assistant: 0
- Other Referral: 0

Key pages / visits:
- `/x/`: 3 pageviews / 3 visits
- `/en/how-they-ring/`: 3 / 3
- `/de/westclox-watchlarm/`: 1 / 1
- `/`: 1 / 1
- `/history/`: 2 pageviews / 0 visits
- `/owners-notes/`: 1 / 0
- `/wittnauer-10wa/`: 1 / 0

External entries:
- Instagram `l.instagram.com → /en/how-they-ring/`: 3 visits
- X `t.co → /x/`: 3 visits
- Direct / Unknown `→ /de/westclox-watchlarm/`: 1 visit
- Bing Search `www.bing.com → /`: 1 visit

Observed internal flows:
- `/owners-notes/ → /wittnauer-10wa/`: 1 internal pageview
- `/ → /history/`: 1
- `/x/ → /history/`: 1
- `/x/ → /owners-notes/`: 1

SNS landing summary:
- `/en/how-they-ring/`: Instagram 3
- `/x/`: X 3

Pageview geography:
- Japan: 9
- United States: 1
- India: 1
- Spain: 1

Devices by pageview:
- Mobile: 8
- Desktop: 3
- Tablet: 1

Arrival Probe:
- available: 1
- total: 15
- X: 3
- sampleInterval: 1
- complete: 1
- key rows include `/en/how-they-ring/@instagram:3` and `/x/@x:3`

### Interpretation
- The current 24h window doubled entry events versus the immediately previous 24h: 4 → 8 visits, while pageviews rose 5 → 12. Visits are entry events, not unique people.
- X and Instagram account for 6 of the 8 recorded entry visits. Their landing behavior is cleanly separated: all 3 Instagram-attributed visits land on the canonical English `/en/how-they-ring/`, while all 3 X-attributed visits land on `/x/`.
- The X landing route shows observed downstream movement: one internal pageview from `/x/` to `/history/` and one from `/x/` to `/owners-notes/`. These are aggregate flow rows and should not be treated as a single reconstructed user journey.
- Instagram again shows repeat route-level delivery to the intended English HOW THEY RING landing page. The Relay alone does not prove three distinct people or match these visits one-to-one with Instagram Insights bio-link clicks.
- A Direct / Unknown entry to the German Westclox page is observed after the Westclox first post, but its source is not attributable to Instagram from this snapshot.
- Four internal pageviews are observed despite Internal Navigation visits being zero, which is expected under the current metric definition: internal transitions add pageviews without creating new visits.
- Japan dominates pageviews in this 24h window (9 of 12). This geography is pageview composition, not a unique-visitor count.
- `latestBucket` / `gapLower` are freshness diagnostics for aggregated buckets, not proof of raw-event collection delay.

## 2026-10-02 06:29–06:30 JST — Citizen Alarm approximately-24h Insights snapshot

ユーザー提供Instagram Insightsスクリーンショット6枚で確認。数値時系列の正本は `instagram-insights-timeseries.md` へ同時刻snapshotとして保存。

### Citizen Alarm
- Views: 1,423
- Viewers: 1,242
- Average watch time: 6s / 18s Reel
- Follows: 3
- Likes: 50
- Comments: 2
- Reposts: 0
- Saves: 4
- Share count: summary UI `--`
- Skip rate: 45.3%（Instagram表示: 低）
- Share rate: 0.1%（低）
- Like rate: 4.0%（通常）
- Save rate: 0.3%（低）
- Repost rate: 0.0%（低）
- Comment rate: 0.2%（高）
- Profile accesses: 4
- Bio-link clicks: 未表示
- Followers / non-followers: 4.6% / 95.4%

Audience:
- Age: 13–17 4.2% / 18–24 31.7% / 25–34 40.0% / 35–44 13.7% / 45–54 5.9% / 55–64 3.1% / 65+ 1.4%
- 18–34 combined: 71.7%
- Country: India 22.5% / Turkey 11.6% / Iran 7.9% / United States 6.6% / Mexico 2.7%

Delta from 2026-10-01 08:28–08:29:
- Views: 530 → 1,423 (+893)
- Viewers: 429 → 1,242 (+813)
- Likes: 15 → 50 (+35)
- Saves: 1 → 4 (+3)
- Follows: 2 → 3 (+1)
- Profile accesses: 1 → 4 (+3)
- Comments: 2 → 2
- Reposts: 0 → 0
- Average watch time: 6s → 6s
- Skip rate: 43.9% → 45.3% (+1.4pt)
- Like rate: 3.2% → 4.0% (+0.8pt)
- Save rate: 0.2% → 0.3% (+0.1pt)
- Share rate: 0.0% → 0.1%
- Non-followers: 98.9% → 95.4%
- 18–34: 76.6% → 71.7%
- India: 8.7% → 22.5%
- Turkey: 17.5% → 11.6%
- Iran: 11.9% → 7.9%
- United States: 5.1% → 6.6%

### Interpretation
- 2h snapshot以降も+893 views / +813 viewersまで広がったが、Instagramの閲覧数推移グラフでは約1,400付近で伸びが鈍化し、通常Reel比較線を下回っている。現時点ではBasisのような後発breakoutは観測されていない。
- Skipは43.9%→45.3%へ小幅悪化したものの、Instagram自身の判定は引き続き「低」。したがって開幕で即座に大崩れしたReelとは読まない。一方、平均再生時間は6sのままで、18s尺に対して約1/3という記述的比率に留まる。
- Like rateは3.2%→4.0%へ改善して「通常」。しかしshare/save/repostはInstagram判定で低く、拡散・保存行動は弱い。コメント率だけは「高」だが絶対数は2のままなので、コメント2件を成長要因と因果化しない。
- Profile accessesは1→4、followsは2→3。累積view基準ではprofile access約0.28%、follow約0.21%、save約0.28%。これは同一人物ファネルではなく記述的な累積比率としてのみ扱う。
- Non-followersは95.4%で依然として発見面中心だが、初期98.9%からは下がった。新規非フォロワー配布が止まったと断定せず、分布拡大の鈍化とフォロワー比率上昇が同時に観測された、と記録する。
- 18–34は71.7%で引き続き主体。Indiaは8.7%→22.5%へ上昇し、Turkey / Iranは低下。Pierce・Basisでも拡張時にIndia比率が上がった先行観測があるため、Citizen固有の嗜好と断定せず、Instagram側の配布構成変化の反復候補として扱う。
- 現段階の評価は「低skipで一定の初見停止は取れたが、平均再生・share/save/repost・profile actionがBasis級の再配布を呼ぶ形には至っていない」。6個体一巡比較のため、施策変更より同時間窓の比較を優先する。

## 2026-10-03 10:18 JST — Wittnauer 10WA static carousel follow-up early snapshot

ユーザー提供Instagram投稿画面・Post Insightsスクリーンショットで確認。公開時刻はユーザー報告で07:30頃。

### Observed
- Format: 2-image static carousel（1枚目ポケショ / 2枚目Cal.10WAムーブメント）
- Theme: `Longines — or AS 1200?` / base movement unresolved
- Views: 10
- Viewers: 6
- Likes: 1
- Comments: 0
- Reposts: 0
- Share count: UI `--`
- Saves: 0
- Follows: 0
- Profile accesses: UI `--`
- Followers / non-followers: 100.0% / 0.0%
- Carousel image likes: first image 1 / second image 0
- Top source label visible: Feed（shareは画面外のため数値化しない）
- Observed at: 2026-10-03 10:18 JST
- Elapsed: approximately 2h48m from the user-reported ~07:30 publish time

数値時系列の正本は `instagram-insights-timeseries.md` の `content_id=wittnauer-10wa-static-2026-10-03` snapshot。

### Interpretation
- この時点では6 viewersすべてがfollowersで、non-followersは0%。初回6 Reelsで観測された「大半がnon-followers」という配布状態とは明確に異なる。
- ただし1件の静止画カルーセル、約2時間48分、6 viewersという極小標本なので、「Instagramでは動画でなければ伸びない」という一般則までは確定しない。
- 現時点の運用判断としては、**discovery / reachを狙う主力をReelsから静止画へ置き換える根拠はない**。このカルーセルは研究・細部ネタの補助フォーマットとして追跡し、24h以降にnon-follower配布が発生するかを再確認する。
- 比較ではcontent format、distribution surface、投稿時刻、題材が同時に変わっているため、原因を「静止画だけ」に単独帰属しない。

## 2026-10-03 20:24 JST — Wittnauer 10WA static carousel follow-up ~13h snapshot

ユーザー提供Instagram Post Insightsスクリーンショット4枚で確認。公開時刻はユーザー報告で07:30頃。

### Observed
- Format: 2-image static carousel（1枚目ポケショ / 2枚目Cal.10WAムーブメント）
- Views: 22
- Viewers: 12
- Likes: 3
- Comments: 0
- Reposts: 0
- Share count: UI `--`
- Saves: 0
- Follows: 0
- Profile accesses: UI `--`
- Followers / non-followers: 100.0% / 0.0%
- Non-follower trend: 0のまま
- Carousel image-like attribution UI: first image 4 / second image 0（total likes 3と不一致。別UI指標として保持）
- Observed at: 2026-10-03 20:24 JST
- Elapsed: approximately 12h54m from the user-reported ~07:30 publish time

Delta from 2026-10-03 10:18:
- Views: 10 → 22 (+12)
- Viewers: 6 → 12 (+6)
- Likes: 1 → 3 (+2)
- Non-followers: 0.0% → 0.0%
- Follows: 0 → 0
- Saves: 0 → 0

数値時系列の正本は `instagram-insights-timeseries.md` の `content_id=wittnauer-10wa-static-2026-10-03`。

### Interpretation
- 約13時間時点でもnon-followersは0%。この投稿では、少なくとも観測時点までInstagram内の非フォロワー発見面への配布が確認できていない。
- 10:18→20:24の約10時間6分で +12 views / +6 viewers。配布規模は小さいままだが、既存フォロワー内ではlikesが1→3へ増えている。
- 現時点の主な差は「見た人が全く反応しない」より「非フォロワーへ配布されていない」にある。12 viewersという極小標本のため、題材そのものの魅力度をこの投稿だけで否定しない。
- 静止画カルーセル一般が必ず非フォロワーへ出ないとは断定しない。VAアカウントのこの1投稿で、Reels初回群と異なる配布状態が継続している観測として扱う。

## 2026-10-03 20:25 JST — VA資産をmicro-Reelへ細分化する運用をACTIVE化

### Decision
- **Decision**: `content-inventory.md` の独立資産を、原則 `1 Reel = 1要素` の短編へ分解して使う。画面文字は最小限、1本で1操作・1機構・1ディテールのみ。数を作る場合も、同じOWNER'S NOTEや同じ既出主題を言い換えて増殖させず、inventoryの別assetを使う。
- **Origin**: USER。2026-10-03のWittnauer静止画カルーセル観測後、「動画用に細かく分解して文字も少ない短編動画で数も稼ぎながら分解してやっていく」と明示。
- **Evidence**: Wittnauer静止画カルーセルは約12h54m時点で22 views / 12 viewers / non-followers 0%。一方、初回Reels群では非フォロワー配布を確認済み。ただしformat以外も異なるため、micro-Reelは原因確定ではなく次の比較手段として扱う。
- **Packaging rule**: 可能なら3–8秒程度の視覚的な1動作・1変化で成立させる。必要なら短いmacro pan / before→after / crown・slider・pusher操作を使う。長い字幕、WATCH本文の圧縮転載、OWNER'S NOTE分割はしない。
- **Inventory rule**: `CANDIDATE_NOT_IN_IG_TEXT` を優先。`PARTIAL` は別検証理由がある場合のみ。`USED` を新ネタとして再発明しない。投稿前にWATCH / research正本へ戻り、事実と操作を再確認する。
- **Revisit / falsifier**: micro-Reelを複数本実施しても非フォロワー配布が静止画と同程度に留まる、または保持・保存・共有が継続的に悪化する場合はformat仮説を再検討する。
- **Status**: ACTIVE。

## 2026-10-03 21:33 JST — micro-Reelをasset-first予約制へ

### Decision
- **Decision**: micro-Reel案は「候補を思いつく→即storyboard」の順にせず、6個体のContent Inventoryでassetを棚卸しし、既出 / PARTIAL / overlap / Other social / media状態を照合してから動画へ当て込む。final案はContent Assignment Registryへ `PLANNED` を作り、ASSET ID → CONTENT ID → MEDIA KEYで予約する。
- **Origin**: USER。micro-Reel方針提示後に「各資産の棚卸とそれの動画への当て込み」「重複はどう管理するの？」と順序・重複管理の欠落を指摘。
- **Evidence**: 既存inventoryはasset IDとIG stateの重複防止は持っていたが、どの動画へ割り当てたか、同じmediaを別案へ使っていないか、activeな企画予約を逆引きする構造がなかった。
- **Implementation**: asset rowsへ `Overlap / collision`、`Micro fit`、`Micro treatment` を追加。WATCH正本再監査で独立assetを追加し、Content Assignment Registryへ既存Instagram 7件・Basis YouTube・CYMA X timing wheel・Westclox YouTube過去予約を接続。active contentでは同一asset / media keyの二重予約をCIで失敗させる。
- **Guardrail**: `Micro treatment` は候補であって採用ではない。採用前に `PLANNED`、撮影 `SHOT`、編集 `EDITED`、予約投稿 `SCHEDULED`、公開確認 `PUBLISHED` と同一content IDを進める。中止は `DROPPED`。OWNER'S NOTE `WHOLE_ONLY` は維持。
- **Status**: ACTIVE。

## 2026-10-03 22:47 JST — AI単独のasset分解を撤回し、共同棚卸しへ修正

### Correction
- User correction: 「お前だけで分解したら意味ねーじゃん？」。目的はAIが全資産を勝手に原子分解して確定することではなく、各時計の資産をユーザーと棚卸しし、その確定assetを動画へ当て込むこと。
- 撤回: 2026-10-03 21:33の実装でAI単独追加した19 assetと、全assetへ付けた Overlap / Micro fit / Micro treatment の確定扱いを撤回。WES-02等のmicro-Reel当て込みも未採用候補へ戻す。
- 維持: ASSET → CONTENT → MEDIAのduplicate lockという管理構造は維持する。ただし新規contentをactive化するには USER_CONFIRMED が必須。
- 新手順: 1時計ずつSource-backed候補を提示 → ユーザーが KEEP / MERGE / SPLIT / DROP → asset正本更新 → その後に動画当て込み → ユーザー採用 → USER_CONFIRMED / PLANNED。
- Status: ACTIVE。6個体のAsset review stateは全て PENDING_USER_REVIEW から再開。

## 2026-10-04 07:33 JST — candidate classificationはAI先行、確定はユーザー相談へ

### Correction
- **User correction**: AIが候補を分解・分類すること自体は問題ではない。誤りは、分類済み候補をユーザーへ提示せず、そのまま正本assetとして確定・実装したこと。
- **Updated flow**: AIがSource-backed候補をCategory / relation / social-use / media / verify / video-fitまで `AI_PROPOSED` で先行分類 → その分類済み一覧をユーザーへ提示 → KEEP / MERGE / SPLIT / DROPを相談 → 相談結果だけを正本assetへ昇格。
- **Over-correction removed**: 2026-10-03 22:47の「AIはasset境界を決めない」という表現を修正。AIは**候補境界を提案・分類してよい**。禁止するのは、提示・相談を飛ばした正本化。
- **Reservation rule**: 動画への当て込みも候補提示は可能。実制作の `PLANNED` はユーザー採用後のみ。
- **Status**: ACTIVE。

## 2026-10-04 08:24–08:25 JST — Basis 12.8K到達 / 外部大型時計アカウント波及イベント

ユーザー提供Instagram InsightsスクリーンショットでBasis Alarm Reelの最新値を確認し、同Reelについて会話内で共有された外部大型時計アカウント（約40.3万フォロワー）による再編集・@vintagealarm attribution付き波及イベントを併記する。外部アカウント側の正確な投稿時刻・増分寄与はこの記録では未確定とし、Basis自身のInstagram Insights実測と因果を分離する。

### Basis latest observed snapshot
- Views: 12,823
- Viewers: 9,447
- Average watch time: 12s（約16s Reel）
- Follows: 20
- Likes: 277
- Comments: 3
- Reposts: 5
- Saves: 52
- Profile accesses: 55
- Bio-link clicks: 2
- Non-followers: 99.6%
- Skip rate: 29.1%（Meta UI: 低）
- Save rate: 0.6%（Meta UI: 高）
- Like rate: 3.1%（Meta UI: 低）
- Countries: India 24.7% / Turkey 6.7% / France 5.2% / Iran 5.1% / United States 4.5%
- Age 18–34 combined: 67.4%

### Comparison with prior canonical Basis snapshot — 2026-09-30 22:13 JST
- Views: 11,026 → 12,823 (+1,797 / +16.3%)
- Viewers: 8,167 → 9,447 (+1,280 / +15.7%)
- Likes: 224 → 277 (+53 / +23.7%)
- Saves: 41 → 52 (+11 / +26.8%)
- Follows: 14 → 20 (+6 / +42.9%)
- Profile accesses: 44 → 55 (+11 / +25.0%)
- Comments: 2 → 3 (+1)
- Reposts: 5 → 5 (unchanged)
- Average watch time: 13s → 12s
- Skip rate: 29.3% → 29.1% (-0.2pt)
- Save rate: 0.5% → 0.6% (+0.1pt)
- Non-followers: 99.6% → 99.6% (unchanged)
- 18–34 combined: 67.1% → 67.4% (+0.3pt)

### Cross-Reel comparison against stored mature snapshots
- Basis 12,823 views is 3.72× Wittnauer 10WA's 3,445 (2026-09-30 22:10), 4.55× Pierce Duofon's 2,815 (2026-09-30 22:12–22:13), 7.02× Westclox Watchlarm's 1,827 (2026-09-30 22:13–22:14), and 9.01× Citizen Alarm's 1,423 (2026-10-02 06:29–06:30). Observation ages differ, so these are absolute stored-snapshot comparisons, not equal-time performance ratios.
- Basis skip rate 29.1% is materially lower than the stored mature snapshots for Wittnauer 43.0%, Pierce 44.2%, Westclox 47.8%, and Citizen 45.3%.
- Basis average watch time 12s on ~16s is longer in absolute seconds than Wittnauer 6s, Pierce 7s, Westclox 9s, Citizen 6s, but Reel durations differ; do not treat seconds alone as a normalized retention ranking.

### Interpretation / event handling
- Confirmed from Basis Insights: the Reel continued to add distribution and conversion after the 2026-09-30 snapshot while retaining 99.6% non-follower exposure and ~29% skip rate.
- Descriptively, follows (+42.9%) and saves (+26.8%) grew faster than views (+16.3%) over the same snapshot interval.
- The external ~403K-account event is recorded as a distinct amplification event, not as proof that it caused the entire +1,797-view increase. Exact causal contribution remains unmeasured without source-level attribution / external-post timing evidence.
- Current evidence strengthens Basis as the strongest observed Instagram Reel in the stored set on absolute distribution and low skip rate, while the creative/mechanical cause remains unresolved.

## 2026-10-04 12:26 JST — 候補棚を時計横断rolling shelfとして運用

### Decision
- **User intent**: 1個体を完全に棚卸しして閉じることが目的ではない。VA正本から各時計の候補を継続的に分類し、実機で見せられる内容・既出／再利用・資料依存を整理した棚を増やし、そこからユーザーが次の「時計＋内容」を決められる状態を作る。
- **Workflow**: AI_PROPOSEDを複数WATCHへ並行追加 → ユーザーへ分類済み候補を提示 → KEEP / MERGE / SPLIT / DROP → KEEP済みassetは商品棚へ残す → 次回投稿として選んだものだけUSER_CONFIRMED / PLANNED。
- **Important distinction**: USER_KEEPはasset採用であって、次の投稿採用ではない。したがってWittnauerのKEEPを確定しても、次にCYMA / Pierce等を棚卸しして比較してよい。
- **Wittnauer user-confirmed KEEP**: WIT-03＝純正三角錐リューズが半分隠れる、WIT-04＝二階建てケース＋すり鉢状で手首への収まりが良い、WIT-06＝裏スケなのにアラーム機構は文字盤側で見えない。WIT-06の動画案として「裏スケ側を見せたまま鳴らす」がユーザー提案。
- **Status**: ACTIVE。新規PLANNEDはまだ0。

## 2026-10-04 17:58 JST — Wittnauer 10WA candidate review: WIT-04統合、PR-WIT-007/008棄却

### Decision
- **User decision**: PR-WIT-006（ケースより張り出すベゼル形状）は独立assetにせずWIT-04へMERGE。WIT-04は二階建て／すり鉢状ケース＋手首への収まり＋張り出した回転ベゼルまでを一つの側面形状assetとして扱う。
- **User decision**: PR-WIT-007（Wittnauer最初のアラーム腕時計）とPR-WIT-008（文献5–7秒 vs 掲載個体実測）はSNS candidate shelfからDROP。
- **Specimen correction carried forward**: WIT-03の純正三角錐リューズは掲載個体では見た目ほど巻き上げにくくない。Horlbeckの操作性評価を掲載個体の事実として一般化しない。
- **Still pending**: PR-WIT-004（数字インデックス）とPR-WIT-005（波打つアラーム針）はAI_PROPOSEDのまま。次のユーザー判断対象。
- **Clarification**: DROP対象はproposal PR-WIT-007/008であり、既存研究asset WIT-07（1952特許）/ WIT-08（1955 AS1475）は研究棚に残す。
- **Status**: ACTIVE。Wittnauer棚の完成判定はPR-WIT-004/005の判断後。

## 2026-10-04 18:55 JST — CYMA双方向alarm settingをKEEP

### Decision
- PR-CYM-010をUSER_KEEP。双方向でalarm時刻を設定できる操作自体を独立asset CYM-09として棚へ残す。
- WATCH guideで双方向設定は確認済み。精度重視時は反時計回り推奨の注記も維持。
- 『双方向設定は唯一』とは扱わない。資料上ほかにも例はあるが、一方向指定のcaliberも多く、少数派寄りの操作特徴として扱う。
- 次回投稿予約ではないためPLANNEDにはしない。

## 2026-10-05 07:22 JST — CYMA棚完成 / 次投稿はDuofon機能Reel / 画像→動画ローテーション

### Decision
- **CYMA review complete**: ユーザーは初期AI_PROPOSEDについて、明示的にNG／制約指定したもの以外を採用と確定。PR-CYM-001〜011は該当する既存assetまたは新規CYM-12/13へUSER_KEEP、双方向設定の補助機構はCYM-09へMERGE、CymaflexはCYM-10、段付きムーブメント構造はCYM-11として棚へ残す。
- **Constraint retained**: 裏スケ換装後の掲載個体ケース厚・実寸はSNS訴求に使わない。CYM-04は掲載個体観察として鳴動中にリューズが回らないを採用し、一般化しない。
- **Next content**: 直近のWittnauer静止画の次にPierce Duofonの機能動画を1本挟む。Primary=PIE-07、Secondary=PIE-05/06、content ID=`MR-PIE-001`、State=PLANNED、Approval=USER_CONFIRMED。
- **Cadence**: 当面は `画像 → 動画 → 画像 → 動画` を基本ローテーションにする。次の画像・動画の時計／assetはrolling shelfから都度選ぶ。
- **Evidence / purpose**: formatを交互に置き、静止画とmicro-Reel双方を継続観測しつつ、同一formatの連投偏りを避けるため。単一のWittnauer静止画結果から『画像は不利』と一般化しない。
- **Status**: ACTIVE。Duofon動画のmedia implementation / CMS uploadはPR #166側で進行中。


## 2026-10-05 08:23 JST — MR-PIE-001本文訂正 / 過去知見の持ち越しを明文化

### Correction / learning
- **Origin: USER.** 直前のAI草案は、実動画を確認した後も一般的な短文フックへ寄せ、これまでの実投稿・訂正で得た「映像の注目位置を先に示す」「映像と音を同時に見せる」「Source-backedな機構説明を省きすぎない」という知見を十分に反映しなかったため棄却。
- **Media reality to carry forward:** 現在のMR-PIE-001用動画は文字盤を出さず、ムーブメントの左上側にあるアラーム機構を見せながら実際に鳴動させ、WECKER / SIGNAL切替に伴う内部機構と音の変化を見せる。存在しない文字盤・6時表示窓・別カットを本文やstoryboardへ勝手に足さない。
- **Drafting behavior:** 最新のユーザー原稿をworking baseとして、説明順・情報量・CTAを維持したうえで自然な英語へ展開する。Instagram全文を求められた場合は **英語全文 → hashtags → 自然な日本語訳** の順で一括提示する。hashtagsは実投稿正本のprecedentを確認し、AI都合で勝手に増量しない。

### USER_WORKING_DRAFT — Japanese / not yet published
```text
左上のアラーム部分に注目👀
機構の動きを見ながら、音の変化も聴いてみてください。🔔
2種類の音を奏でられるアラーム腕時計　Pierce Duofonが、内部でWECKER（大音量）とSIGNAL（静音）を切り替えているところです。
アラームを鳴らしたまま4時位置の操作部を回すと、内部の連動機構が動き、打撃ピンの位置が切り替わります。
WECKERでは、打撃ピンが打撃位置に入り、ハンマーがゴングを打ちます。
SIGNALでは、打撃ピンが打撃位置から外れ、ハンマーはゴングを打たずに自由振動します。
リューズを約1/4回転させるだけで、アラームの鳴り方そのものが変わる。すべて機械仕掛けです。
これは1950年代に開発されたPierce Cal.135。
ほかの機械式アラーム腕時計の音も、プロフィールのリンクから聴き比べできます。🔔
```

### Status
- **WORKING_DRAFT_USER / NOT PUBLISHED / NOT YET PROMOTED TO instagram-published-copy.md**
- 次稿ではこの原稿と実動画を起点にし、旧AI草案へ巻き戻さない。


## 2026-10-05 08:44 JST — Assignment→Execution Brief→制作の引継ぎ層を追加

### Decision
- **Origin: USER + Council 1 correction.** ユーザーが「今までの分析の意味は？ 棚卸はその視点でしてなかったの？」と指摘し、2ch Councilで、棚卸し自体ではなく **asset選択後に過去SNS分析を実制作へ渡す層が無い**ことを根本原因と裁定。
- **Pipeline**: `Content Inventory → Content Assignment → Execution Brief → storyboard / caption → publish → Published Copy / Insights` とする。
- **No inventory bloat**: 過去に撤回した全assetへのMicro treatment固定化は復活させない。Execution BriefはUSER_CONFIRMEDでactive化したcontentだけに作り、asset棚は「何を持っているか」の軽量索引のまま維持する。
- **Brief inputs**: 実素材を最優先に、既存Published Copyの既出訴求、Operations / Insightsの関連学習、WATCH / researchの事実、最新ユーザー訂正を今回のcontent IDへ束ねる。
- **Media gate**: 実素材未確認のPLANNEDはMEDIA_PENDINGを許すがcaption / storyboardをfinal扱いしない。SHOT / EDITED / SCHEDULEDはMEDIA_VERIFIED必須。active Instagram assignmentにbriefがない状態は `check:social-inventory` で失敗させる。
- **First application**: `MR-PIE-001` を最初のExecution Briefとして登録。左上のalarm mechanism、鳴動しながらのWECKER / SIGNAL切替、視覚＋音の同時変化、初回Duofon Reelとの既出衝突、文字盤無しという実素材境界を一つのbriefへ接続した。

### Why this is different from the rejected 2026-10-03 Micro treatment model
- 旧案は全assetへAIが見せ方を先回り確定し、棚自体を肥大化させた。
- 新案はユーザーが選んだ**投稿contentだけ**に、実素材を確認したうえで制作判断を一時的／履歴的に束ねる。
- KEEP済みassetは今後もpresentationを固定されない。別の物理mediaを選べば別content ID / 別Execution Briefで再評価できる。

### Status
**IMPLEMENTED ON ACTIVE PR #169 BRANCH / CI PENDING**


## 2026-10-05 09:22 JST — MR-PIE-001 initial comparison

- MR-PIE-001 first-hour snapshot is canonicalized in `instagram-insights-timeseries.md`.
- Current Reel: 194 views, 95.4% non-followers, skip 12.9%.
- Stored Wittnauer static follow-up: 10 views / 0% non-followers at about 2h48m; 22 views / 0% non-followers at about 12h54m.
- Operational read: the current mechanism Reel broke out to non-followers immediately, while the stored static carousel did not.
- Keep this as an account-level observed contrast, not a universal photo-vs-Reel law. Other variables differ.


## 2026-10-05 16:06 JST — 観察箇所指定をReelの標準へ

### Decision
- **Origin: USER.** MR-PIE-001の16:03 Insightsを確認後、「見る箇所指定は今後のスタンダートになる」と確定。
- **Decision**: 視聴者が追うべき機構・部品・変化点が明確なInstagram Reelでは、冒頭で観察箇所を明示する。音の変化も主題なら、視線誘導と同時に聴覚誘導を置く。
- **First precedent**: MR-PIE-001の公開hook `Look at the alarm mechanism in the upper left. 👀 / And listen to how the sound changes. 🔔`。
- **Evidence**: 2026-10-05 16:03 JST時点で 3,264 views / 1,840 viewers / 6s average watch / 51 likes / 10 saves / 10 profile accesses / 3 bio-link clicks / 2 follows。non-followers 98.4%。Meta UIはskip 37.0%を「低」、share 0.6%とsave 0.5%を「高」と表示。
- **Interpretation boundary**: この1本だけから「観察箇所指定が伸びの単一原因」とは確定しない。動画内容、尺、投稿時刻、配布段階等も異なる。ただし、ユーザーが今後の制作標準として採用したため、因果確定とは分離して運用ルールへ昇格する。
- **Scope**: 観察対象が一点に定まる機構・操作・変化系Reelが対象。全景・雰囲気・複数要素を同時に見せる素材へ文言だけ機械的に付けない。
- **Revisit / falsifier**: 複数の適用例で視聴維持・非フォロワー配布・保存／共有・profile遷移が継続的に悪化する、または観察箇所指定が素材理解を妨げる場合は表現と適用範囲を見直す。
- **Status**: ACTIVE / STANDARD.

## 2026-10-06 09:17 JST — 週3〜4投稿を当面のInstagram試験レンジへ

### Decision
- **Origin: USER + INSTAGRAM OFFICIAL UI.**
- **User decision**: 「俺の思想ともかみ合うしね　代替週3-4投稿で様子見」と明示。以後、Instagramは**週3〜4投稿を目安に試験運用**する。
- **Official UI evidence**: 2026-10-06 07:18 JSTのユーザー提供Instagram画面に「9月は、リール動画5件をシェアしました」「毎週、リール動画2件と投稿1件を作成することで、勢いを保つことができます。」と表示。
- **Reversal target**: それまでの「初期運用より投稿頻度を落とし、品質優先で固定回数は置かない」方針。
- **What changes**: 低頻度寄りの既定から、週3〜4件の実験レンジへ引き上げる。
- **What does not change**: 投稿前の正本確認、Content Inventory → Assignment → Execution Brief、実素材優先、観察箇所指定、画像／動画の個別判断、品質優先は維持する。Instagram UIの「2 Reels + 1 post」は公式側の提案値であり、VAの固定内訳にはまだしない。
- **Evidence boundary**: 公式UIの提案は一次情報だが、週3件がVAの最適頻度・リーチ保証であることまでは証明しない。
- **Revisit / falsifier**: 週3〜4運用で、1投稿あたりの非フォロワー配布・skip・保存／共有・フォロー・profile遷移・HOW THEY RING到達が継続的に悪化する、または制作品質／素材選定が崩れる場合は頻度レンジを再検討する。
- **Status**: ACTIVE / USER_CONFIRMED.



## 2026-10-10 00:31 JST — Instagram 10投稿プロフィールとグリッド観測

### Evidence / scope
- **Origin: USER_SCREENSHOT** — 2026-10-10 00:31 JSTのInstagramプロフィール画面2枚。公式Instagram UIをユーザーが撮影したもので、APIによる直接取得ではない。
- Account: `vintagealarm` / display name `VintageAlarm` / **10 posts / 96 followers / 71 following**.
- Professional dashboard summary: **過去30日間に3.4万回閲覧**。丸めた表示（約34,000 views）であり、ユニーク閲覧者・サイト流入・10投稿の累計とは異なる。
- Bio: `I have a thing for mechanical alarm watches. 🔔 / Vintage watches that buzz, ring & rattle. / Photos, sounds and way too much digging.`
- Link displayed (truncated): `vintagealarm.github.io/en/how-they-rin...`; existing canonical profile destination is `/en/how-they-ring/`.

### Grid at 00:31 — latest to oldest, displayed views
| Grid position | Assigned post / creative | Format from displayed icon or existing inventory | Views (displayed) |
| --- | --- | --- | ---: |
| R1C1 | `IG-WIT-CYM-001` Wittnauer 10WA vs CYMA gong comparison | Reel | 2,477 |
| R1C2 | CYMA side-view still edited with music in Edits (user-described experiment) | Reel | 161 |
| R1C3 | `MR-PIE-001` Pierce Duofon mechanism switching | Reel | 6,782 |
| R2C1 | `IG-WIT-002` Wittnauer wrist/static follow-up | Static carousel (stack icon) | 67 |
| R2C2 | `IG-CIT-001` Citizen Alarm | Reel | 1,533 |
| R2C3 | `IG-WES-001` Westclox Watchlarm | Reel | 2,323 |
| R3C1 | `IG-BAS-001` Basis BFG90 | Reel | `1.3万` (approx 13,000; not exact) |
| R3C2 | `IG-PIE-001` first Pierce Duofon | Reel | 3,066 |
| R3C3 | `IG-CYM-001` first CYMA Time-O-Vox | Reel | 1,887 |
| R4C1 | `IG-WIT-001` first Wittnauer 10WA | Reel | 3,786 |

### Interpretation boundary / next audit
- These are **as-displayed lifetime post-grid views at one instant** and have unequal ages; do not rank performance by views/hour, skip, saves, follows or profile CTR from this screen.
- Grid top-left comparison 2,477 is newer than Insights snapshot 2026-10-09 22:45 views 2,154; difference +323 display views, not a new full Insights snapshot.
- The count `1.3万` is rounded, and the 30-day dashboard `3.4万` covers a different aggregation window/surface. Do not force them to sum.
- Photo vs Reel contrast includes post age, subject, hook, audio, audience and distribution differences. No controlled A/B causal claim.
- **Canonical entry** remains `Instagram Reel → Instagram profile → /en/how-they-ring/ → WATCH / OWNER'S NOTE → research`. The screenshot verifies visible profile link text, not actual user clickthrough.
- Next validation: compare equivalent elapsed-hour snapshots with individual Insights, use views/viewers/skip/saves/shares/follows/profile/bio funnel, and inspect VA Analytics separately before claiming website conversion.

## 2026-10-14 — time66.com.br — full external Basis caption / attribution observation

**Evidence:** user screenshots `IMG_3048.png` (21:20 JST, partial caption + Basis Alarm video frame) and `IMG_3050.png` (21:24 JST, expanded complete caption). Context: 2026-10-14 JST. External account `time66.com.br`; post age shown as `5日前`, approximately 2026-10-09 (exact publish timestamp and permalink not provided). Visible text does **not** attribute `@vintagealarm` or include an origin URL. At the bottom of the second screenshot a `vintagealarm` comment is shown with `4分・❤️ 投稿者から` (author liked comment); the comment text itself is cut off.

### Full visible external Portuguese caption (user screenshot, preserve text)

```text
Relógio mecânico ou fidget toy? 🤯

Este é o fascinante Basis Alarm, uma raridade mecânica suíça que desafia os designs tradicionais de relógios com despertador.

Em vez de usar duas coroas complicadas, ele traz soluções geniais da engenharia vintage:

1️⃣ Bezel Rotativo: Para ajustar o alarme, basta girar o próprio bezel externo integrado ao vidro de acrílico.

2️⃣ Orifícios Mágicos: As janelas à 1h e às 5h mudam de cor conforme você dá corda! Elas servem como indicadores visuais de energia para o movimento do relógio e para o mecanismo do despertador.

3️⃣ Controle Lateral: Uma chave deslizante na posição de 9 horas permite ativar ou silenciar o alarme de forma rápida.

Equipado com o calibre Baumgartner BFG 90 de duplo tambor, ele é o tipo de peça histórica que dá vontade de interagir e dar corda o dia inteiro.

#time66 #relogiosvintage #basisalarm #vintagewatch #alarmwatch relojaria relogiomecanico horologia
```

### Evidence assessment and provenance

- **Original VA precedents:** 2026-09-09 Basis YouTube Short `MWoqA4L2wdM` and 2026-09-30 first Basis Instagram Reel already used the `fidget toy` comparison, two barrels, winding windows, bezel, and 9h slider. Cite `instagram-published-copy.md` and the earlier sections of this operations ledger; similarity of topics and phrasing is observable, copying is *not* thereby established.
- **User account — corrected by owner, 2026-10-14 follow-up:** user explicitly stated `マジでなかったろ？ 完全無断転載` after viewing the full third-party caption, and identifies the reuse as unauthorized. Record **USER_FIRSTHAND_REPORT / UNAUTHORIZED_REPOST_ALLEGED_BY_OWNER** rather than treating permission as wholly unaddressed. The complete visible caption has no `@vintagealarm` or original link (SCREENSHOT_VERIFIED). Independent source-video identity matching, permissions documentation from the other account, and legal adjudication have not been performed. **The lack of independent verification does not negate or overwrite the user's explicit statement.**
- **Technical distinction:** `indicadores visuais de energia` is the account's expression; the BFG90's 1h/5h windows are winding-completion indicators, not quantitative power-reserve gauges (`src/content/watches/basis-alarm.md`). This external phrase by itself does not explicitly claim a calibrated power-reserve scale.
- **Outcomes:** third-party post views, referrals, confirmed platform/legal infringement determination and full comment text remain unknown; **permission is explicitly denied by the user's firsthand report**, not established from third-party records. Do not insert third-party numbers into VA Insights or count this as VA's own Instagram content.
- **Next checks only if requested:** post permalink, footage side-by-side, creator credit in tags/audio/comment section, and original source chronology. No complaint/contact/report initiated here.

### Correction: original-audio page did not show the third-party Reel
- Evidence: user screenshot `IMG_3051.jpeg`, 2026-10-14 21:44 JST. Instagram original-audio page credits `vintagealarm`, duration 0:12, and shows two Reel tiles, with rounded displayed counts 1.3万 and 2.8万.
- USER CORRECTION: Neither listed Reel is the `time66.com.br` video. Do not treat either tile or the 2.8万 count as the third party's post, or regard the original-audio page as a credit to `vintagealarm` on the third-party post.
- The external post is absent from that audio-use listing. This is consistent with downloading/reposting a separate video file, but the exact mechanism remains unverified. The Portuguese caption separately has no original-creator mention or source URL.

## 2026-10-14 22:12 JST — IG-MDL-001 mixed-carousel initial distribution review
- **Evidence / measures**: user screenshots `IMG_3052.jpeg`, `IMG_3053.png`, `IMG_3054.png` at 2026-10-14 22:12 JST; first published 2026-10-14 approximately 20:59 JST (UI 21:00 `46秒前`). 2-slide video+photo carousel; detailed Insights 23 plays, 4 unique viewers, 3 likes, 1 comment, 1 repost, 0 saves, 0 follows. Post-page view display 10 is preserved separately as a display discrepancy, not merged as an exact comparable value. Shares and profile visits UI `--` unknown.
- **Non-follower evidence**: non-follower filter view graph stays at 0 across shown 0–60m; Audience tab ratio **not displayed**. Do not claim verified 0% non-follower contribution to all 23 overview views or an algorithmic block. Top source `フィード` label visible, percentage clipped.
- **Decision**: HOLD any suppression/cause diagnosis at ~73min from approximate publication time. Post is a mixed-media carousel, **not** standalone Reel, so do not use the Reel discovery baseline as a controlled causal explanation. Compare future same-content snapshots at +3h / +6h / +24h with non-follower viewer counts, unique viewers and top sources when available; avoid early deletion or caption edits on this evidence alone.
- **Prior comparative anchor**: Basis second static carousel at ~24h 63 plays / 28 unique viewers and 98.4% follower share; Pierce Reel at +2h53m 275 plays / 168 viewers / 97.3% non-followers; Citizen Reel age UI ~2h 530 plays / 429 viewers / 98.9% non-followers. Times and media formats differ, so these are **contextual**, not matched-exposure A/B comparisons.
- **Canonical metrics**: corresponding unique snapshot under `IG-MDL-001` in `instagram-insights-timeseries.md`. Values here are analytical pointers, not second competing time series.

## 2026-10-14 22:49–23:00 JST — external Wittnauer 10WA / little_unnecessary_machines — engagement and AS1200 comment thread

**Scope / provenance:** Third-party Instagram account `little_unnecessary_machines`, not the VA-owned account. User-provided Instagram screenshots `IMG_3056.jpeg` and `IMG_3055.jpeg` (status bar 22:49), plus comment screenshot `IMG_3057.jpeg` (status bar 23:00) on 2026-10-14 JST. Screenshot clock is the visible screen clock, **not** independently confirmed capture/upload time. Instagram post permalink and exact publication time are not provided.

### Screenshot-observed public post / engagement

- Subject: vintage Wittnauer Alarm Watch / Cal.10WA, silver-toned case, black honeycomb-textured dial, rotating bezel, mesh-like multi-link steel-color bracelet; **case metal/composition and bracelet originality not verified**. Captured frame shows the watch being held and operated by hand; audio is not verified from still screenshots.
- Instagram post interface at 22:49 screen clock: **289 likes / 40 comments / 9 reposts / 30 shares** (public reaction counters as displayed, not Insights, and not views/follows). Published-at and views: **unknown**. Do not insert these numbers into VA-owned `instagram-insights-timeseries.md`.
- Visible English caption, third-party authored (transcribed from screenshot, with decorative period-only divider lines omitted):
  > Sound On - No extra crown. No pushers. No harsh buzz. Just pure 1950s horological genius with a rotating bezel and a gong.
  >
  > This rare Wittnauer Alarm Watch houses the modular Calibre 10WA (some say it is the first ever modular alarm watch calibre) built onto a Longines base movement. The entire alarm is wound and set simply by turning the knurled bezel counter-clockwise, sweeping that signature squiggly pointer into position.
  >
  > What truly sets it apart from its mid-century rivals is the sound. Many vintage alarm watches use a harsh “buzzing” system that pounds against the caseback. Wittnauer did something much more sophisticated - they built a miniature wire gong system directly inside the bezel of the case. When it triggers, a small hammer strikes the gong, producing a beautiful, melodic chime rather than an intrusive rattle or buzz.
  >
  > Because these bezel gears were notoriously fragile, few operational examples survive. Paired with a striking black honeycomb dial and sharp Art Deco numerals, it is undeniably a rare piece of audible horology.
- These are **the external poster's descriptions/claims**, not verified Cal.10WA findings. The original poster describes a Longines base as fact; VA's current Wittnauer WATCH keeps the Longines versus AS1200 identification **unresolved**, based on Horlbeck/Beitl versus period parts cross-reference.

### Screenshot-observed discussion under the external post

- Commenter `solaponz_bkk`, age shown `2時間` at 23:00 screen clock, discusses the alternative AS1200 identification, with an external X reference. Visible comment:
  > thank you for the great photo! we japanese alarm watch lover ever discussed the base movement of cal. 10WA, and we thought it was not based on Longines movement but on AS1200. anyway who knows the truth.... it's always fun to talk about iconic and lovely watches🥰 https://x.com/dragonfire_jp/status/2100537818837819580
- The commenter presents the AS1200 position as an earlier discussion/opinion and ends with uncertainty. **This is a public counterpoint, not a confirmed correction or definitive identification**. Referenced X URL is visible in the comment screenshot but its contents were not independently checked.
- Post author `little_unnecessary_machines`, reply age shown `2時間`, visibly replies:
  > @solaponz_bkk I am already in so many rabbit holes in watch collecting..don't drag me into another one 😂
- The reply is a humorous acknowledgement of the discussion, **not** acceptance/rejection of AS1200 and not a correction to the original caption. No inference about the poster's personal relationship with the user.
- User description calls `solaponz_bkk` a fellow enthusiast who posted a corrective comment; keep **USER_DESCRIPTION** distinct from actual screenshot wording. Screenshot source is limited to displayed portions of comment UI.
- **User follow-up (2026-10-14):** The user explicitly reported **「コメント済み」** (congratulatory comment posted) after previously intending to leave a supportive comment about the silver-toned case and black honeycomb dial. Treat as **USER_REPORT_COMMENT_POSTED**; exact published wording, Instagram comment permalink and whether the earlier draft was copied verbatim are **not screenshot-verified**.

**Status:** EXTERNAL_INSTAGRAM_SCREENSHOT_OBSERVED / COMMENT_THREAD_SCREENSHOT_OBSERVED / ANALYSIS_ONLY. No third-party view count, rate, account-follower count, attribution link, user-posted congratulation or new VA caption has been confirmed. No change to existing VA research conclusion, published copy, Insights, or social funnel.

## 2026-10-14 23:19–23:20 JST — TIME66 follow-up after user DM

- **Evidence / origin:** user screenshots `IMG_3058.jpeg` at 23:19 JST (VA Modern De Luxe post page) and `IMG_3059.jpeg` at 23:20 JST (the `time66.com.br` Reels grid); user reports `dm効果あったわw`. User had planned an appreciative DM about introducing alarm wristwatches; the actual sent message and delivery time are not shown in these two screenshots.
- **Modern De Luxe native repost UI:** screenshot displays the TIME66 avatar with a purple repost symbol over the VA post's video preview. At 23:19, the post page shows an eye count of **41**, 4 likes, 1 comment and 1 repost. A visible comment from `little_unnecessary_machines` reads `Incredible!`. This is **VA's original post** `IG-MDL-001` (two-slide mixed-media carousel), not a new content ID.
- **External Basis Reel:** `@time66.com.br` profile grid highlights its earlier Basis Alarm clip, with displayed **5,644** views at 23:20. This is a third-party account's approximate-to-the-moment displayed view count and **not** VA Insights. Do not conflate this with the unrelated 2.8万 tile on VA's original-audio listing.
- **Interpretation:** screenshot supports a TIME66 native repost interaction with Modern De Luxe alongside retention of its separate Basis upload. The user attributes the interaction to their DM (USER_REPORT). The exact time and causal reason for the repost cannot be independently established from screenshots alone; neither the repost nor the DM retroactively establishes permission for the earlier Basis use.
- **Metric boundary:** the post-page eye count 41 is on a different display surface from Modern De Luxe's 22:12 detailed Insights views 23; do not report `+18` as a verified like-for-like delta. 23:19 post-page counts belong to a separate snapshot in `instagram-insights-timeseries.md`.
- **Decision / provenance / revisit:** U discovered both the third-party Basis post and the subsequent TIME66 repost; A documents and distinguishes the two. Status `OBSERVED`; revisit only if more precise permissions, timing, account provenance, or Insights evidence arrives. No contact, report, or further action is initiated.
## 2026-10-14 23:21 JST — external Wittnauer 10WA screen-recorded video: motion-first opening, CYMA reuse hypothesis

**Evidence:** user-uploaded `ScreenRecording_10-14-2026 23-21-07_1.mp4`; 17.2667 s screen recording, 512×1108, 30 fps. Screen recording is a capture of third-party Instagram `little_unnecessary_machines` and is **not VA-owned production footage**. The Instagram video canvas visibly carries **`1/2`**, so it is part of a multi-item post. Do not attribute third-party post engagement uniquely to this video or reuse its pixels without permission.

### Frame-checked sequence (approximate, screen-record timeline)

- `0.0–3.0 s`: watch faces viewer in open palm, full watch and bracelet visible. Small hand/watch angle changes move specular highlights across polished silver-toned case, dark dial, and bracelet. This is a **visual object/finish introduction before controls**. Motion is relatively restrained rather than a conspicuous sweeping rotation.
- `~3.0–11.5 s`: opposite hand reaches into frame and turns the outer bezel while dial and alarm pointer remain visible. The movement makes the special bezel interaction legible as an action rather than static description.
- `~11.5–13.0 s`: brief forward/reframing movement; image enlarges/softens briefly and returns to full view.
- `~13.0–17.2 s`: held front view, bracelet and surrounding hand still visible, little additional visible action.
- **Audio observation limit:** screen recording contains an AAC track, but the captured waveform is effectively silent for the opening ~17 seconds, with only brief audio at the end. Therefore it **does not permit assessing the source post's actual chime, audio mixing, or sound-to-visual synchronization**. Do not treat screen-recording silence as the original upload's sound quality.

### Proposed mechanism of visual attention (hypothesis only)

1. **Physicality / scale:** palm + draping bracelet provides relative size/weight cues absent in a frontal static product shot.
2. **Specular motion:** moving reflected light communicates polish, curved case surfaces and dial texture before the viewer is asked to interpret a mechanism.
3. **Pacing:** opening with a short observational beat gives viewers a chance to notice a desirable object, then bezel manipulation supplies a different source of curiosity.
4. **Not causally established:** no individual-video retention breakdown, controlled static-versus-tilt A/B, follower baseline, post age, original media audio or second carousel item are available. The 289 likes/40 comments etc. in the earlier screenshot concern a public post and cannot isolate the tilt's contribution.

### CYMA Time-O-Vox 18K Chronomètre — scoped production hypothesis (AI_PROPOSED / NOT USER_APPROVED)

- **Keep original subject/identity:** VA's own 18KYG Time-O-Vox Chronomètre with open-work lugs, front `CHRONOMÈTRE` marking, 1 crown + 2 pushers, distinctive gong tone. This is a **new visual treatment of previously posted CYM-01**, not an invented new mechanism or an approved new inventory asset.
- **Tentative shot structure (target ~12–14 s, pending actual CYMA video/audio):** immediately show the entire CYMA in a hand (~0–1 s); slowly angle it (~1–3 s) to let gold highlights and open-work lugs register without washing out the dial text; introduce its actual gong sound early, approximately during/just after the tilt, and retain a stable full/three-quarter shot long enough for the sound to be heard. Do not lengthen the setup into an instructional alarm-setting demonstration. If the existing specimen's ringing lasts ~8–10 s, allow adequate time rather than cutting it to fit an arbitrary micro-duration. Camera angle and exact sequencing require **actual CYMA footage** verification.
- **Published-collision:** `IG-CYM-001` already used holy-grail / 18K / open-work lugs / CHRONOMÈTRE / sound; `IG-CYM-002` already used side-view and alarm pushers. This is an explicit re-test of **visual-object-first cinematography**, not a new claim that those features were previously unposted. Preserve current `Instagram Reel → profile → /en/how-they-ring/ → WATCH / OWNER'S NOTE → research` funnel.
- **Experiment/falsifier:** distinguish full-case tilt/finish-focused introduction from prior CYMA edits using comparable elapsed-time views, reach, early skip/retention (if exposed), shares/saves and follows. Different upload times, audio, formats, and audience exposures prevent attributing results to one movement from a single comparison.
- **Approval/authorization:** user requested analysis and use as a direction, **not** finalized footage, a posted caption, or public publication. No Content Assignment reservation, new creative asset approval, CYMA media claims, or site-copy edits are implied here. The third-party source video is research-only.

**Status:** SOURCE_VIDEO_FRAME_REVIEWED / USER_COMMENT_POSTED_REPORTED / CYMA_TREATMENT_AI_PROPOSED / MEDIA_PENDING / NOT_PUBLISHED.
## 2026-10-14 23:31–23:32 JST — external CYMA Time-O-Vox / infinitydials — motion and caption comparison

**Origin / evidence:** USER supplied `IMG_3061.jpeg` (Instagram search grid, screen clock 23:31), `IMG_3063.png` (public caption screenshot, screen clock 23:32), and screen recording `ScreenRecording_10-14-2026 23-31-38_1.mp4`. The screen recording is **37.6 seconds of UI capture at 512×1108, 30fps**, **not verified to be the length of the underlying posted Reel**. Account as shown: `infinitydials`, verified badge visible. Exact original permalink, post age, followers, publication time, original media file, original audio mix, and account Insights remain **unknown**. Do not infer account identity or watch ownership from visual similarity to a VA specimen.

### Screenshot-observed public performance (EXTERNAL ONLY)

- Instagram `alarm watch` search grid shows the CYMA thumbnail with an eye/play display reading **5,275**. Treat as an approximate-at-observation *public grid display count*, **not unique viewers** and not the screen recording's plays.
- External post screen recording shows **330 likes / 22 comments / 5 reposts / 17 shares** in the visible right-hand icons.
- These counts are **not VA Instagram Insights**. Do not add them to `instagram-insights-timeseries.md`. They are not necessarily a same-instant metric set across separate screen surfaces.
- Comparative VA anchors, **not matched-age tests**: VA CYMA `IG-CYM-001` profile-grid displayed **1,887** at 2026-10-14 prior grid observation (operations log); own detailed Insights at 2026-09-30 22:12 showed 1,772 views, 68 likes, 7s average watch, 53.3% skip on a 23s Reel. `IG-CYM-002` side-view still-image/BGM Reel at 2026-10-07 06:34 showed 107 views, 2s average watch and 75.0% skip at about +54 min. Different post ages, surfaces, followers and creative packages prevent performance-cause ranking.

### Direct video observation — visual grammar

- Visible watch: gold-color case, pale dial, distinctive elongated **open-work lugs**, leather strap, held against a light warm-colored background between fingers. The clip keeps most/all of the object in view.
- **Initial and repeated motion:** gently angle/rotate the entire watch to vary light reflections on the case and dial and bring the lugs/side depth into view. Finger movement and small camera re-framing are visible; the watch remains the central object.
- Across inspected screen-record frames, there is **no clearly demonstrated alarm-setting sequence or audible gong strike**. The interface identifies a music track titled **`Hypnotic Dark Neoclassical`** (display text partially truncated by UI). A low-level audio track exists in the screen recording but this is **not proof of the source post's original gong sound or whether a sound layer was available to viewers**.
- The reel's emphasis is **aesthetic reveal / gold finish / openwork lugs / material presence**, unlike the earlier third-party Wittnauer video where a short watch-in-palm intro leads to rotating-bezel operation. Avoid asserting that watch tilt itself caused the reach; no per-second retention, matched still control, or follower denominators have been supplied.
- The search-grid thumbnail is a fixed visually readable three-quarter view of the gold-colored CYMA and its openworked lugs. The post contains a long written historical/mechanical caption, so **minimal on-screen instruction and high textual depth can coexist**; engagement cannot be attributed solely to the long caption.

### External public caption — full visible transcription (screenshot; truncated hashtags preserved as shown)

```text
Cyma Time-O-Vox, chronometer version, 18k.

The alarm wristwatches of the 1950s solved the energy problem the same way: split it. Vulcain’s Cricket and Jaeger-LeCoultre’s Memovox each gave the alarm its own barrel, so the hammer could shout without stealing from the balance. Cyma’s cal. R.464 refused the compromise — a 12½-ligne hand-wound calibre feeding both the going train and the alarm from a single barrel, with small seconds, Cymaflex shock protection, and the alarm set and released through the second crown.

Then Cyma did something none of its rivals attempted: submitted it for chronometer certification, and passed. A certified rate from a movement that spends part of its power reserve striking at you.

How many were made? No one knows. Cyma was absorbed in 1966 and no production records survive. What the literature does say: Beitl devotes several pages to the model in Alarm am Arm (Vienna, 2009, p. 134ff.) and singles out this configuration — gold case, open-worked lugs, chronometer dial — as the one to covet. Horlbeck, in The Alarm Wristwatch, says of these elongated U-shaped lugs simply that very few are out there. And among surviving examples, chronometer markings appear only on gold cases — never steel.

The lugs get the compliments. The barrel earned them.

collectit et wearit

#horology #timeovox #cyma #chronometer...
```

**Transcription boundary:** User screenshot displays the hashtag line truncated at `#chronometer...`, so full hashtags beyond that point and any caption text behind a `more` expansion are not verified. Caption is third-party authored and its declarative claims are **not promoted to VA facts**.

### Fact checks against VA current WATCH / source boundary

- `second crown`: **conflicts with verified Cal.R.464 control layout**; it is a single crown with **two pushers**, used to select functions. Do not reproduce this phrasing.
- `none of its rivals attempted` chronometer: **incompatible with the scope of the current VA WATCH’s summary of Beitl** identifying other known alarm chronometer models including Fortis Manager and a Vulcain model. Do not generalize exclusivity.
- `submitted ... and passed`: whether **this specimen** has independently verified chronometer certification / a traceable exam record is **not established by this screenshot**, and VA's current research treats provenance/testing records with caution. `CHRONOMÈTRE` on the dial is visible designation, not independently confirmed certificate.
- `no production records survive`, `only on gold cases — never steel`, and `very few` are **the external poster's claims**, not newly source-verified here. An observed collection/sample cannot demonstrate universal non-existence.
- `single barrel`, `Cymaflex`, and open-worked lugs match VA's documented R.464 / pictured model-level characteristics in `src/content/watches/cyma-time-o-vox.md`, but that does not validate every statement in the external caption.

### Cross-post finding and next CYMA creative test (ANALYSIS / AI_PROPOSED)

- **Common structural candidate:** third-party Wittnauer 10WA and third-party infinitydials CYMA first make the whole watch visually interesting by small hand-held tilt/rotations, changing specular highlights and demonstrating tangible shape. In the former, bezel interaction follows; in the latter, almost all visual attention stays on the watch exterior. This is a **two-example qualitative creative pattern**, not a proven Instagram algorithm or definitive explanation of engagement.
- **VA opportunity:** user earlier identified the opening tilt as potentially meaningful (**U-origin hypothesis**). Combine a short real 18K CYMA full-object/tilt introduction with an **early genuine gong sound** while retaining a stable view of the dial and open-work lugs. Evaluate whether actual CYMA audio deserves its own brief sound beat rather than overloading this visually led micro-Reel with detailed pushers/Wippe instruction. Treat as **re-test of existing CYM-01 visual + sound**, not a new undisclosed asset or approved storyboard.
- **Alternative worth keeping open:** a pure visual 6–10s tilt-focused Reel with atmosphere/music, explicitly testing whether aesthetics alone produce engagement; unlike the sound-led option it cannot convey actual gong tone. Need own real CYMA footage and platform audio rights/permission for any external music.
- **Validation:** capture equivalent elapsed-age VA Insights (views, viewers, skip, average watch, saves, shares, follows, profile access and bio-click), compare internally with the first CYMA Reel and side-view Edits Reel. Do not equate external public counts to VA Insights or assume that larger third-party reach proves the tilt or music caused success.
- **State:** USER requested combined analysis and declared importance; no user approval of proposed treatment, no new content-assignment lock, no altered content-inventory asset state, no draft promoted to published caption, and no site-content changes. External video research only; use user's own footage for any future repost.

## 2026-10-15 01:27 JST — 音声についてのユーザー訂正

- USER_REPORT: little_unnecessary_machinesのWittnauer 10WA投稿とinfinitydialsのCYMA Time-O-Vox投稿は、いずれも元動画でアラームを鳴らしている。
- 訂正対象: 画面録画で音声を確認できなかったことを根拠に、CYMAが「音を鳴らさずBGMと外観のみ」とした従来のAI推定は撤回する。音の開始時刻・長さ・BGMとの重なりは未確認。
- 比較の現在位置: 両投稿は時計の全体像を小さく傾けて提示し、実機アラームも鳴らす（後者はUSER_REPORT）。違いは操作の見せ方と造形の提示にあり、アラーム音の有無ではない。閲覧数の原因は未確定。
- この訂正は未確認の映像音声を検証済みに格上げしない。VA再投稿の決定・予約・公開には変更なし。

## 2026-10-17 17:37 JST — ARSA初回Reel・約4時間後の配布／保持率判断

- **Status**: ACTIVE / AI provisional analysis; USER has not approved a new edit, deletion, repost, or content reservation.
- **Origin**: User screenshots from 2026-10-17 14:12–14:13 and 17:17–17:18 JST; user statement that ARSA is not being distributed as strongly as recent posts.
- **Content**: IG-ARS-001 / ARSA Blind Alarm, Reel published 2026-10-17 13:20 JST (USER_REPORT). About 28.73 seconds. Public WATCH remains unpublished.
- **Evidence canonical**: `measurement/.internal/.virtual/social/instagram-insights-timeseries.md` → ARSA Blind Alarm, snapshots 14:12–14:13 and 17:17–17:18; original screenshots IMG_3133–IMG_3138 / IMG_3140–IMG_3147.
- **Observed change**: Insights views 142 → 416 (+274); viewers 89 → 306 (+217); mean watch time 6s → 9s (+3s); skip rate 47.8% → 51.0% (+3.2 percentage points). Later UI: 11 likes, 2 comments, 1 save, 1 new follow, 1 profile access, repost 0, shares count `--` unverified.
- **Distribution observation**: 17:17 screenshot reports 91.7% non-followers (earlier 90.6%), Reels tab 68.3%, Explore 19.1%; platform chart's purple Reel trend below dashed grey usual-Reel curve over comparable post age. These show non-follower distribution exists, while growth pace is below the platform's presented baseline at the observed point. Do not claim shadowban or absence of distribution.
- **Retention observation**: Displayed curve drops steeply in the first several seconds; long low tail through 28s. Instagram's `hook is powerful / passes initial three seconds` UI is a separate platform assessment and does not negate observed early drop. Mean watch time 9s does not prove viewers reached the late alarm beat.
- **AI working interpretation**: Strong textual hook (taboo of touching dial and hands) appears in the caption, while physical novelty is revealed later in the Reel sequence. This mismatch is a **hypothesis**, not a demonstrated cause of reach or skipping. Video length alone and topic popularity cannot be isolated from these two snapshots.
- **Decision now**: Preserve the published Reel and continue measurement, not delete or immediately repost it. If proposing a follow-up cut, first compare a lead showing hinge opening / touching the dial and hands in the opening seconds with the current gradual-introduction cut; record as AI_PROPOSED only until USER approval. Do not silently alter user's 28.73-second footage or existing publication.
- **Revisit/falsifier**: Compare later 24h and matched-age snapshots for views, viewers, mean watch time, skip, saves, share count/rate, follows, profile accesses and non-follower composition. A later acceleration or stronger save/follow conversion would weaken the current weak-early-expansion hypothesis; A/B footage with similar timing would be needed to attribute results to opening edit.
- **Evidence caveat**: Own-post overlay 263 views vs Insights 416 views at the 17:17 window are two different UI surfaces, not verified growth. Audience-country slices and share count limitations remain in the time-series snapshot.
- **Record scope**: This is a new operational analysis entry only. No revision of the Social Router's current distribution rules, no change to WATCH published state, no public website or Instagram action.

## 2026-10-17 19:45 JST — ARSA配信加速とフォロー対象拡大のユーザー判断

- **Status**: ACTIVE。フォロー対象の幅を広げる方針はUSER_DECISION。多数アカウントをフォローしたのはUSER_REPORT。FF（相互フォロー）による拡散はUSER_HYPOTHESISであり、効果は未検証。
- **実測**: IG-ARS-001（13:20投稿）の17:17→19:39は416→1333 views（+917）、306→979 viewers、平均再生9→10秒、skip 51.0→46.7%、いいね11→33、保存1→8、フォロー獲得1→2、プロフィールアクセス1→4。非フォロワー91.7→96.4%、リールタブ68.3→79.2%。出典は`instagram-insights-timeseries.md`の同時点snapshot。
- **伸長速度**: 14:12→17:17は約89 views/h、17:17→19:39は約387 views/h、増加ペース約4.3倍。ただし短い観測区間の比較であり、一定速度を仮定しない。
- **以前の判断との関係**: 17:37の「序盤の配布が弱い」はその時点の観測として保持。19:39には加速しており、現在の弱勢を断定する判断としては採用しない。
- **新方針**: ユーザーはフォロー対象を絞りすぎず、趣味上の接点を持つ相手との交流を広げる。具体的フォロー数・時間・FF成立件数は未観測。AIは対象数を勝手に指定しない。
- **因果判定**: フォロー活動と再生増は同時期に起きたが、アルゴリズム上の因果やFF経由の視聴増は未証明。フォロワー外96.4%やリールタブ79.2%は推薦配布の現象であり、FF増加の証拠にはならない。
- **再検証条件**: 投稿後24時間の同指標、相互フォローの実際の成立状況、プロフィール→英語HOW THEY RINGへの導線と別Reelの同経過時間帯を比較。今回のReelは削除・差替せず保持。
- **範囲**: Social運用ログのみ。WATCH非公開状態、既存投稿、サイト、Routerのnormative ruleは未変更。

## 2026-10-19 19:46 JST — CYMA Time-O-Vox third Reel (IG-CYM-003), first ~2h

- **State**: ACTIVE / INITIAL OBSERVATION. Posted at approximately 17:00 JST on 2026-10-19 by user report; exact minute not independently verified. 19:04–19:05 JST screenshots from published Reel, 8 Insights screens and a 33s original video.
- **Observed**: 628 views, 375 viewers, average 7s watch (33s video), skip 31.2% (Instagram label LOW), 12 likes, 1 repost, 1 save, 0 follows, 3 profile visits, 0 comments. Share count UI `--` (unknown), share rate 0.0% as separately displayed. Nonfollowers 95.5%; Reels-tab 77.8%, Explore 16.4%, Feed 5.8%. The Reel curve was ahead of the UI's dashed usual-Reel reference around 2h, with unknown numeric baseline.
- **Creative verified**: moving close-up of small seconds at 6 in the first seconds, aged 18K dial with shifting light, side controls and movement-view late in the video. The visible published caption begins by directing attention to small seconds; it mentions autumn gold and bidirectional alarm setting. Screenshot cuts mid-gong sentence, so missing ending and hashtags remain unknown.
- **Prior CYMA observational contrast**: first CYMA Reel on 2026-09-27 early had 141 views, mean 4s, skip 49.2% (post age uncertain). 2026-10-07 static photo/Edits Reel at ~54m had 107 views, mean 2s, skip 75.0%. Not duration- or format-matched; do not attribute all improvement causally to craft.
- **Judgment**: early skip performance improved; 7s / 33s mean and small save/follow actions imply that hook success and downstream conversion must be separated. Check 6h and 24h snapshots before labeling breakout. User's statement that editing effort may have paid off is a hypothesis, not a proven mechanism.
- **Sources**: `instagram-insights-timeseries.md` IG-CYM-003 (19:04–19:05); `instagram-published-copy.md` screenshot-visible caption; `content-inventory.md` assignment. Source screens `IMG_3199.jpeg`–`IMG_3206.png`, user original `A11CE39E-6AF8-443F-8A56-B2EDAED0E3E2(1).mp4`.
- **Scope**: SNS documentation only. No WATCH/website/Instagram mutation.

## 2026-10-20 07:42 JST — CYMA IG-CYM-003 06:37 snapshot and distribution slowdown

- **Status**: ACTIVE / observational update, not a confirmed cause, policy reversal, editing approval, or repost decision. Screenshot-observed at 2026-10-20 06:37 JST. Exact publish minute remains unknown (USER_REPORT ~2026-10-19 17:00).
- **Canonical evidence**: `instagram-insights-timeseries.md` IG-CYM-003 snapshot 2026-10-20 06:37 (source IMG_3208–IMG_3215); previous snapshot 2026-10-19 19:04–19:05. Platform overlays and Insights can disagree by 1 view and must not be merged into one chronological sequence.
- **Observed later point**: 1,269 views / 1,091 viewers / average 6s (33s clip) / skip 50.4% / 27 likes / 2 saves / 1 repost / 0 follows / 9 profile accesses / 0 comments. Shares count unknown (`--`), displayed share rate 0.0%. Nonfollowers 96.3%; Reels tab 77.2%; Explore 17.7%; Feed 4.4%.
- **Within-post change**: 628 → 1,269 views (+641), 375 → 1,091 viewers (+716, separate metric definitions / refresh); mean watch 7s → 6s; skip 31.2% → 50.4% (+19.2 pp); likes 12 → 27; saves 1 → 2; profile accesses 3 → 9; follows 0 → 0. Nonfollower share 95.5% → 96.3%. Do not interpret viewers increment exceeding views increment as a quantitative replay pattern.
- **Distribution trace**: Early comparison chart was above Instagram's gray usual-Reels reference at ~2h, but by ~13.5h the reel visibly plateaued under the reference. A 96.3% nonfollower share and 77.2% Reels-tab origin confirm substantial recommendation-side exposure, not a claim of no delivery or shadowban.
- **Viewer response**: Early retention drops steeply; a displayed 6s mean on a 33s clip alone cannot prove exactly which late footage most viewers saw. Low saves (2), zero follows and profile accesses (9) coexist with growing reach. Relative rates are platform UI figures and should not be replaced by hand-calculated percentages.
- **Hypotheses (AI only, unproven)**: The watch's nuanced aesthetic / small-seconds entry may provide less immediately legible stakes to broader viewers than ARSA's tactile mechanism. Aesthetic-first pacing and later action might contribute to weak retention. These are creative hypotheses, not a finding that CYMA as a watch is intrinsically unpopular or that one edit caused the slowdown. ARSA comparisons differ in time, length and subject and cannot identify causality.
- **Action / recheck**: Preserve published Reel. Obtain a ~24h follow-up at matched elapsed age. Evaluate future material with visible mechanism-first or short visual experiment only if separately approved through Content Inventory / assignment; do not silently revise or repost. No site or content-inventory mutation here.
- **Origin attribution**: U reported the slowdown and questioned CYMA popularity; A advanced and explicitly qualified the presentation-vs-audience hypothesis (A → provisional A analysis; U approval absent).
- **Scope**: SNS operations evidence + time-series only. Existing publishing frequency, funnel, published caption and site unaffected.

## 2026-10-21 09:37 JST — Citizen × ARSA sound-comparison video (working draft)

- **Status**: USER_PROPOSED / WORKING / not published; no final approved copy. Uploaded source video `595661AA-E18A-45E1-88CE-40AF6A6D37E3.mp4` is 14.63 seconds, 512×910 H.264 with AAC audio. Conversation attachment only, not stored in GitHub.
- **User-origin Japanese working copy, verbatim**: 「シチズンアラームAs1475ベースと言われています。両者共に蝉の鳴き声と言われる音ですが、実はそれぞれ個性があります。同時再生で聴き比べてみて下さい。https://vintagealarm.github.io/en/how-they-ring/ みたいな感じでどうですかね」
- **Verified media beats**: 0–2 seconds Citizen Alarm watch with SOUND ON graphic and audio; 2–4 seconds ARSA Blind Alarm with hinged front opened; 4–7 seconds HOW THEY RING site view and CASEBACK scroll; ~8–10 seconds Citizen player; ~11–13 seconds ARSA player lower on the page. Site explicitly says multiple recordings may be played at same time. Video does not unambiguously show two simultaneously playing controls; the site scroll includes an approximately 4–7 second silent interval.
- **Source boundary**: ARSA Blind Alarm uses A. Schild AS1475 (current WATCH). Watch reference cited there describes Citizen alarm caliber lineage as based on AS1475; any licensing claim is not proven. Citizen 980 caliber is identified from same-type documentation rather than individually confirmed inside photographed Citizen. Cicada metaphor comes from USER wording.
- **User's retained creative premise**: Citizen Alarm vs ARSA Blind Alarm, related AS1475 history as reported, both cicada-like but distinct tones, invite listeners to compare on existing English HOW THEY RING. Separate user proposal from AI provisional refinements.
- **A assessment (not user-approved)**: Add two model labels immediately; remove prolonged silent scrolling if possible; consider showing active playback of both players together because simultaneous demonstration is not unambiguous in the captured Reel. Instagram caption links are not a clickable destination; use current Reel → profile → /en/how-they-ring/ funnel. Do not claim same movement or confirmed licensing.
- **Evidence owners consulted**: Social Router, content-inventory.md, instagram-published-copy.md, current Citizen and ARSA WATCH source, how-they-ring audio frontmatter. This is not an already published caption, Insights measurement, final assignment or site update.
- **Follow-up media / clarification (2026-10-21 09:44 JST)**: User provided new 6.20s iPhone screen recording `ScreenRecording_10-21-2026 09-41-48_1.mp4` of English HOW THEY RING CASEBACK section: Citizen Alarm player begins playback, user scrolls to ARSA Blind Alarm, then ARSA player starts. The site explicitly allows multi-track playback. This shows the intended two-player operation clearly enough; the AI's earlier concern that the video did not show how to trigger both was insufficiently qualified. Audio recording contains quiet intervals; do not claim verified continuous sonic overlap based solely on this clip. This is clarification/review of working material, not a new post or final user adoption.
- **Next action**: Give English candidate and Japanese translation; await explicit adoption before committing to content-inventory assignment or published copy.


## 2026-10-21 11:15 JST — Citizen × ARSA comparative caption: user revision and English candidate

- **Status**: USER_REVISED_WORKING / NOT_PUBLISHED / NOT_USER_FINAL_APPROVED. User wrote new Japanese text after reviewing earlier comparison idea. User then requested GitHub persistence. This request is to record the working material, not to declare the Instagram post published or confirm all AI wording.
- **Origin**: U → working draft. The cicada analogy, Citizen-AS1475/ARSA relation, simultaneous listening as the payoff, and profile HOW THEY RING CTA all originate in the user's draft. A → language refinement and English rendering proposed, not user-approved.

### User's latest Japanese draft — verbatim (working)
```text
どちらも蝉の鳴き声にたとえられる、2本の機械式アラーム腕時計。
でも、聴いてみると鳴り方は少し違います。🔔
専門書では、シチズンアラームのムーブメントはA. Schild AS1475を基にしたものと説明されています。今回のARSA Blind Alarmには、そのAS1475が搭載されています。
どちらも蝉のような独特の響き。
でも、それぞれに違う個性があります。
その違いは2本の録音を同時再生で初めて輪郭が得られるでしょう。
実機の録音は、プロフィールのリンク先「HOW THEY RING」で聴き比べられます。
```

- **AI proposal, not accepted**: Replace the sixth sentence with 「2本の録音を同時に鳴らすと、その違いがいっそう鮮明になります。」 Avoid implying the differences literally cannot be heard separately.

### AI English candidate — proposed, not published
```text
Two mechanical alarm wristwatches, both said to sound like cicadas. But listen closely, and they don't sound quite the same. 🔔

According to specialist literature, the Citizen Alarm's movement is based on the A. Schild AS1475. This ARSA Blind Alarm houses an AS1475.

Both have that distinctive cicada-like buzz, yet each has a character of its own.

Play the two recordings simultaneously, and those differences come into sharper focus.

Listen to the actual recordings on HOW THEY RING — link in bio.

#Citizen #ARSA #AlarmWatch #VintageWatch #horology
```

- **Evidence boundary**: Both references and audio comparison follow 2026-10-21 09:37/09:44 working-media notes above; no licensed-production or same-caliber claim for Citizen. User has not shown a published-post screenshot or approved final English copy.
- **Canonical handling**: This is a draft/correction in instagram-operations.md, not a published caption. Do not update instagram-published-copy.md or create a confirmed inventory assignment without separate evidence/approval. No public site changes.


## 2026-10-21 16:54 JST — Citizen × ARSA comparative Reel publication and initial Insights

- **Status:** PUBLISHED / FIRST SNAPSHOT OBSERVED; no change to existing posting policy, published WATCH/site pages or funnel. User supplied eight Instagram post/Insights screenshots `IMG_3225.jpeg`–`IMG_3232.png`.
- **Content ID:** `IG-CIT-ARS-001`; public copy and five hashtags verified, in `instagram-published-copy.md`; asset and published assignment in `content-inventory.md`; numerical source is the `instagram-insights-timeseries.md` 16:54 snapshot.
- **Observed reach:** 1168 views / 764 viewers / 5s mean on approximately 9s Reel; skip 37.0%. Nonfollower viewership 96.1%, with 76.9% of discovery through Reels tab, 15.9% Explore; significant nonfollower exposure but purple growth curve at observation is **below** user-account gray typical-Reels benchmark, exact reference unmeasured.
- **Observed engagement and funnel:** 24 likes, 3 saves, 0 comments, 0 reposts, 1 follow, 5 profile accesses and 1 biography-link click. Shares numeric count is unknown despite 0.4% UI share rate. The bio-link click is a native Instagram post-level metric. It does **not**, alone, verify landing page successful load or subsequent WATCH navigation; check Cloudflare/VA independently before reporting arrival.
- **Audience:** age 18–34 totals 80.7%; India 49.8% of displayed country distribution, Turkey 9.3%, USA 7.4%, Mexico 1.8%, South Korea 1.6%. Do not interpret this as proven organic interest by those countries from a single post.
- **Comparison (different subjects/durations/times):** ARSA first Reel `IG-ARS-001` at +6h19m had 1333 views, 979 viewers, 10s mean on 28s and 46.7% skip, 8 saves and 2 follows. Present comparison Reel has 1168 views, 764 viewers, 5s mean on about 9s and 37.0% skip, 3 saves and 1 follow, but its precise elapsed time is unknown (`6時間前` UI). Shorter content has a **better skip figure**, but fewer saves and does not exceed historical ARSA reach at the approximate same window. These posts vary in format, subject and exact elapsed time; no causal declaration that shortening or AS1475 is the sole cause.
- **Creative reading, hypothesis not a fact:** Quick audiovisual contrast and cicada proposition may reduce initial skipping relative to the longer ARSA concept, yet the informative AS1475 lineage and dual-player CTA do not translate into large save/follow volume at this capture. Short average watch time alone cannot establish which site-player visual was viewed. The 1 bio link click is meaningful directional evidence for intended funnel, but no matching VA arrival evidence was supplied.
- **Post UI versus Insights:** separate own-post screen reported 983 views / 23 likes at 16:54, Insights details 1168 / 24. Preserve both as simultaneous UI-surface difference, not chronological growth.
- **Next observation:** roughly matched 24h Insights snapshot, compare slope and saves, follows, link clicks; VA Analytics `IG@l.instagram.com → /en/how-they-ring/` from a compatible window (avoid inferring 1:1 link click = verified site visit). No intervention approved.
- **Origin:** U created comparison concept and supplied published evidence; A drafted adopted English wording (see published-copy provenance) and the above provisional analysis. U publication confirms final choice; it is not evidence of U approval of this analysis.

## 2026-10-21 22:26 JST — Citizen × ARSA later Insights and Wittnauer feature influence hypothesis

- **Latest VA post verified:** `IG-CIT-ARS-001`, 2026-10-21 Citizen Alarm × ARSA Blind Alarm (two cicada-like, distinct sounds; HOW THEY RING CTA), **not** a Wittnauer Reel and **not** a Modern De Luxe carousel. Source: `instagram-published-copy.md`, 2026-10-21 section.
- **Quantitative evidence:** Screenshot set `IMG_3236.jpeg`–`IMG_3243.png`, observed at 22:25–22:26 JST. Detailed `instagram-insights-timeseries.md` 22:26 snapshot records 1,917 views / 1,444 viewers / mean 5s on approximately 9s, skip 46.2%, 38 likes, 7 saves, 2 follows, 11 profile accesses, 2 bio-link clicks, nonfollowers 96.8%. Compared with 16:54 snapshot 1,168 views / 764 viewers / skip 37.0% / saves 3 / follows 1 / profile accesses 5 / link clicks 1: +749 views, +680 unique viewers, +4 saves, +1 follow, +6 profile accesses, +1 bio-link click, within two snapshots whose precise post age is rounded/unknown.
- **Current discovery evidence:** Reels tab 76.5%, Explore 18.3%, feed 3.7%, profile 0.9%, together showing mainly recommendation-surface distribution. This **does not identify which users encountered the Reel via an earlier third-party post**. A social link click alone does not establish a completed VA site visit.
- **Correct user-referenced external episode:** On 2026-10-14, account `little_unnecessary_machines` featured an independent Wittnauer 10WA wristwatch video; VA owner's supportive comment reported; same third-party account later commented `Incredible!` on VA Modern De Luxe post. Evidence for this is the **external Wittnauer section at 22:49–23:00**, above, **not** the `time66.com.br` Basis repost event. The user now corrects the assistant's mistaken assumption that the Citizen × ARSA growth question referred to TIME66.
- **Hypothesis (HOLD, not established):** New discovery of VA through `little_unnecessary_machines`' Wittnauer feature or related comments could have primed subsequent cross-account engagement; however no same-period tracked incoming referral, tagged-credit attribution, follower overlap, link click provenance, or per-view discovery chain connects that external post to the 2026-10-21 Reel's 1,917 views. A roughly week-long gap also precludes inferring a direct causal boost solely from chronology. Reels/Explore distribution points to platform recommendation surfaces as the **proximate observed entry surfaces**, not proof of a specific upstream creator.
- **Status:** OBSERVATION LOGGED / CROSS-ACCOUNT CAUSAL HYPOTHESIS HOLD. **User correction supersedes prior assistant's TIME66-focused interpretation**; do not invoke TIME66 as the referent without new evidence. No change to SNS posting policy, WATCH, or published copy.


## 2026-10-21 — External Wittnauer × Citizen promo with VA mention
- Screenshot: user-uploaded IMG_3233(1).jpeg, device clock 18:34, date not printed on image; supplied during 2026-10-21 conversation.
- Instagram account: little_unnecessary_machines. A two-slide post compares Wittnauer 10WA (gong) on the left with Citizen Alarm (caseback buzz) on the right. Visible 4 likes.
- Crucial direct creator recommendation in the caption: "Check out vintage alarm watch enthusiast @vintagealarm for more deep dives into these incredible complications!" This is an actual caption mention of VA, not the earlier Wittnauer-only post and not TIME66's Basis video.
- Context: VA Citizen × ARSA Reel IG-CIT-ARS-001 had 1,168 views at 16:54 and 1,917 at 22:26 on 2026-10-21. A visible third-party mention provides a plausible path for exposure to the VA account. External publication time, viewer paths, and any portion of the growth caused by the mention are unverified.
- User directly corrected prior assistant's wrong referent. Source is user screenshot, not independent platform inspection; third-party technical claims remain externally authored.

## 2026-10-28 00:05 JST — Basis Alarm IG-BAS-003 published / first 26-min screen

- **Decision**: User published Basis third Instagram Reel, moving from `IG-BAS-001`'s winding-window motion to the apparently winding-stopped BFG90 behavior; `IG-BAS-003` is a distinct post and time series.
- **Origin**: User-supplied two video versions and explicit correction: 5-o’clock indicator corresponds to the alarm barrel and is fully wound initially; during 9–15 s the alarm sounds and consumes stored alarm energy, allowing that indicator to spin again on re-winding. On-camera text remains as posted at user direction. Do not rewrite media or re-interpret 9–15 s as the other indicator spinning.
- **Evidence**: Post and Insights screenshots `IMG_3274.jpeg`, `IMG_3273.png`, `IMG_3272.png`, observation 2026-10-27 23:58–23:59 JST; UI `26分前`. Full copy in `instagram-published-copy.md`, initial metrics in `instagram-insights-timeseries.md`.
- **Initial result**: 10 views, 4 viewers, 3 likes, 70% non-follower, 0.0% displayed skip rate. 0 comments, 0 reposts, 0 saves, 0 follows; shares and watch time show `--` and remain unknown.
- **Interpretation / falsifier**: Early non-follower distribution was observed, not a proven viral start or strong hook. Revisit at comparable elapsed windows when views / skip / saves / profile visits update. Do not compare 26-min sample with 24h first-Basis outcome as same-age data.
- **Status**: PUBLISHED / early OBSERVED; publication minute, actual posted Reel URL and media byte identity unverified.

## 2026-10-28 00:11–00:12 JST — Basis IG-BAS-003 second early Insights

- **Evidence / timing**: Six user screenshots `IMG_3275.jpeg` through `IMG_3280.png`, device time 00:11–00:12 JST on 2026-10-28; separate earlier 23:58–23:59 snapshot remains intact.
- **Observed**: Insights 107 views, 63 viewers, average watch time 13 seconds, 6 likes, skip rate 2.2%, like rate 6.5% and non-followers 91.8%. Post surface displays 116 views at 00:11, not equated to Insights' 107. Source: feed 100.0% of displayed sources.
- **Comparison within same Reel**: prior Insights 10 views / 4 viewers / 3 likes / non-followers 70% -> 107 / 63 / 6 / 91.8%. Increased sampled observations, not attribution to a change or guaranteed organic breakout.
- **Visual curve**: retention graph appears around 75% after initial seconds, stays near that until approximately 15 seconds, falls toward 50% by approximately 16 seconds; these are visual estimates, not instrumented exact time-point data. Main lesson candidate is continued viewing into explanation; benchmark and extrapolation remain OPEN.
- **Unconfirmed**: published minute; share count `--` despite share rate 0.0%; external referrer and individual viewer identity; exact profile click/bio attribution; distribution after the screenshot.
- **Status**: second historical snapshot, no video edits, publication action or site changes.

## 2026-10-28 00:35–00:36 JST — Basis IG-BAS-003 third early Insights, non-follower discovery

- **Evidence**: Seven user screenshots `IMG_3282.png`, `IMG_3283(1).png` through `IMG_3288(1).png`, device clock 00:35–00:36 JST. Third historical snapshot for the same `IG-BAS-003`, after 23:58–23:59 and 00:11–00:12.
- **Observed**: 455 views / 107 viewers / average 9s / 15 likes / 1 save / 1 profile access / 0 new follows; displayed skip 11.4%, non-followers 93.4%. Reels tab 76.9%, Explore 12.7%, Feed 9.7% from displayed source rows.
- **Observed progression (not equal elapsed windows)**: Prior 00:11–00:12 107 views / 63 viewers / 13s / 6 likes / 0 saves / 91.8% non-followers -> 455 / 107 / 9s / 15 / 1 / 93.4%. View count rises faster than unique viewers at later observation: views and people are not interchangeable. Feed 100% at the earlier small sample shifted toward Reels/Explore discovery. This is distribution evidence, not proof of viral trajectory or site-link clicks.
- **Audience**: Instagram displays 18–24 = 44.0%, 25–34 = 41.8% (85.8% combined of displayed brackets); largest country in displayed top five India 31.3%, followed by US 9.7%, Germany 9%, Spain 3.7%, Turkey 3%. No universal audience conclusion from first hour.
- **Watch-time caveat**: Average decreases from 13s to 9s; current 20s curve falls toward roughly 20% near end. Curve is approximate graphical read, not precise per-second telemetry. This does not erase very low platform-classified skip 11.4%.
- **Open**: No evidence of bio clicks or VA Analytics attribution; profile access 1 but follow 0. Instagram share count remains unknown (`--`).


## 2026-10-28 08:36–08:37 JST — Basis IG-BAS-003 around 9h, strong initial distribution then visible deceleration

- **Evidence**: User's eight screenshots `IMG_3290.jpeg`–`IMG_3297.png`; device clock 08:36–08:37 JST. Full field-level snapshot is in `instagram-insights-timeseries.md` under `IG-BAS-003`. The post interface says `9時間前`, which is a rounded age, not an exact publication timestamp.
- **Observed**: 3,412 views / 2,797 viewers, 54 likes / 1 comment / 1 repost / 9 saves / 4 follows; average watch 10s on an approximately 20s Reel. Skip 34.3% (Instagram labels `低`), non-follower 97.9%, Reels tab 74.0%, Explore 20.3%; profile accesses 12 and bio-link clicks 1. Insights shares count `--` despite displayed 0.2% share rate; a separate own-post send icon shows 6. Do not reconcile these into an invented exact Insights share count.
- **Within-post progression**: From 00:35–00:36 (455 views, 107 viewers, 15 likes, 1 save, 0 follows, skip 11.4%) to 08:36–08:37 (3,412 / 2,797 / 54 / 9 / 4 / 34.3%), views increased by 2,957 and unique viewers by 2,690. These are cumulative snapshots roughly 8h apart, not instantaneous growth rates.
- **Distribution / audience**: Reels and Explore together account for 94.3% of displayed view sources. Ages 18–34 sum to 71.2% of displayed brackets (previous 00:36 85.8%); India remains largest listed country (30.9%). Audience composition changed as reach broadened; cause unverified.
- **Interpretation**: The user's purple view curve rises strongly early but flattens toward the end of the roughly 9h view, while remaining above the normal-Reel gray comparison. Further growth is visibly decelerating at this observation, not demonstrably ended. Compared with the first Basis Reel's canonical 12,823 views on 2026-10-04 (several days after launch), the third Reel has not matched its eventual total, but the elapsed windows differ. The first Basis Reel itself accelerated after its first day, so a later second wave cannot be ruled out.
- **Funnel**: 12 profile accesses and 1 bio-link click are Instagram-measured actions; no Cloudflare visit or HOW THEY RING traversal is verified here. A 24h/48h snapshot would test the eventual plateau before changing the established micro-Reel strategy.
- **Decision status**: OBSERVED / no strategy change. Do not infer a definitive algorithmic cause.

## 2026-12-03 08:07 JST — CYMA IG-CYM-004 timing-wheel Reel, 11h38m observation

- **Evidence:** User-supplied observation report, not independently re-read screenshots; publication 2026-12-02 20:29 JST corroborated by Content Assignment Registry. Field-level values in `instagram-insights-timeseries.md`.
- **Observed:** 1,318 views / 1,140 viewers / mean watch 7s / 33 likes / 7 saves / 2 reposts / 4 send-icon count / 7 profile accesses / 1 follow; non-followers 93.7%. Instagram UI rates: skip 39.9% (low), share 0.4% (high), like 2.9% (low), save 0.6% (high), repost 0.2% (high), comment 0.0% (low). Four of six favorable classifications. Reported trajectory slowed below usual Reel after several hours.
- **Comparison:** Reported prior CYMA first exterior/sound skip 53.3%, second side-still 75.0%; fourth 39.9%, lower by 13.4 and 35.1 percentage points respectively. Different elapsed windows; prior figures are report-supplied comparison values, not independently reconciled here. Content angle may matter; causal effect unproven.
- **Audience:** 18–34 = 69.9%; India 29.0%, Turkey 10.8%, France 6.3%, US 4.9%, Italy 3.7%; male 99.3%. Report notes similar prior ARSA demographics; not a verified audience overlap.
- **Discovery / funnel:** Reels tab 73.7% + Explore 17.2% = 90.9%; profile accesses / views = 7 / 1318 = approximately 0.53%. Canonical path Reel → profile → English HOW THEY RING → WATCH / OWNER'S NOTE / research. Actual VA referrals and bio-link clicks not reconciled.
- **Interpretation / next test:** Favorable return-post observation despite reported deceleration; further real-mechanism content is a test candidate, not a new adopted strategy. No causal algorithm claim or policy change.

## 2026-12-14 10:58–10:59 JST — X / ARSA launch-day, two distinct published posts (corrected)

**Correction / provenance:** User explicitly clarified that there are **two posts**, then supplied IMG_3684.png and IMG_3685.png in addition to IMG_3686.webp and IMG_3687.webp. Supersedes the combined observation in commit 58a625491b41681defb125f2e060ee325f057672; all prior observed metrics retained. Local observation keys below are not platform post IDs.

### X-ARS-20261214-0720 — Seiko patent / tactile hand displacement

- Published: 2026-12-14 07:20 JST. Observed: **10:58 JST**, elapsed **3h38m**.
- Evidence: `IMG_3684.png` (visible caption and full OWNER'S NOTE artwork) and `IMG_3685.png` (timestamp, counters and reply), both device clock 10:58. Actual screenshots; permalink/account handle not visible. Full visible caption:

> こいつについてまとめているのだけれど、針が動く問題で、seikoが面白い特許を取っていることを知った。
> 文字盤に指が近づいたら、モーター制御でブレーキをかけて針のズレを抑えるとかなんとか。

- Media: Japanese ARSA OWNER'S NOTE image, including open cover, introductory copy, operation guide and NOTE. No extra hashtag or link visible in caption. Patent discussed: [JP7898948B2](https://patents.google.com/patent/JP7898948B2/ja) (related VA appendix research; not a claim that the X post contains this link). No claim of commercialization.
- Counters: **909 displays, 14 likes, 2 reposts, 1 reply**; bookmark count not displayed, shares/clicks unknown. Visible reply: 「解説に突っ込んでみる　コナンかっ 😁」, relative age 59 minutes; reply itself displays 1 like. Exact reply timestamp unknown.
- Screenshot identification: IMG_3684.png, 1179×2556, 901200 bytes, SHA-256 674d22635e77bb816cc760aec76ad5b03b50a429b4aa9439c6f7eb88fba42263; IMG_3685.png, 1179×2556, 898786 bytes, SHA-256 9a787b26d0057e2185e28407e9542d72839892e7ebf39b55ddf7f105421095aa. TEMP_FETCHED; no public screenshot upload or verified durable private copy.

### X-ARS-20261214-0920 — Owner's specimen / research motivation

- Published: 2026-12-14 09:20 JST. Observed: **10:59 JST**, elapsed **1h39m**.
- Evidence: `IMG_3686.webp` and `IMG_3687.webp` supplied for the second post; user clarified two posts, and the added screenshots independently establish the distinct 07:20 post. Full visible text from IMG_3686:

> ちなみに所持個体はこうなっていたからずっと調べている🤔
> 各社めっちゃ頑張って問題解決してると考えると,,,,
> 汎用乗っけたこの子だとまあ耐性ないのかもしれないなあと😂
> なお、販売者は知らんっとのこと。
> まあマイナーすぎてそうだわな。

- Media: IMG_3686 shows the owner's open-front ARSA on the wrist with a finger near/over the dial and hands. Still screenshot alone cannot verify motion, contact force or whether a hand moves. IMG_3687 shows the OWNER'S NOTE lower section and public metrics. Exact original media file, complete thread structure and permalink remain unknown.
- Counters: **516 displays, 10 likes, 1 reply, 1 bookmark**; repost count not displayed, shares/clicks unknown. Visible reply: “Very nice!” (relative age 1 hour). Exact reply timestamp unknown.
- User's hypothesis about generic movement / tactile resistance and seller's reported lack of knowledge remain USER_REPORT / HOLD, not established technical facts. See ARSA research ledger ARSA-X-20261214-1059. Screenshot originals TEMP_FETCHED; durable private custody unverified.

### Combined observation boundary

- Across the two distinct posts: **1,425 displays, 24 likes, 2 replies, at least 2 reposts and at least 1 bookmark**. These are sums of displayed counters, not distinct people; observation times and post ages differ. Unknown counters are not zero. No causal attribution of views to the new appendix or VA visits.
- Related public pages: [指で読む腕時計](https://vintagealarm.github.io/arsa-blind-alarm/tactile-dials/) and [ARSA WATCH](https://vintagealarm.github.io/arsa-blind-alarm/). Neither post's clickable URL is confirmed. No changes to Instagram strategy, published-copy, Insights, research conclusions or public article.
- Status: OBSERVED, two posts confirmed by user and timestamp evidence; no matched-age performance comparison or strategy change.

## 2026-12-14 12:51 JST — Instagram 17-post profile and grid observation

### Evidence / scope
- Origin: USER_SCREENSHOT, `IMG_3688.webp` (709×1536, 97,362 bytes, SHA-256 `28000ac44a291a5ec3efe820b7f929de086ac71e40372be21efcec99718687e9`); device clock 12:51, date inferred from same-day 2026-12-14 conversation. Exact independent capture timestamp unavailable. TEMP_FETCHED; no public upload or verified durable private copy.
- Account: `vintagealarm` / display name `VintageAlarm` / **17 posts / 164 followers / 119 following**.
- Dashboard: 「過去30日間に2,299回閲覧されました。」 — exact displayed 30-day account views, not lifetime post views, unique viewers or VA visits.
- Bio unchanged from 2026-10-10 observation: `I have a thing for mechanical alarm watches. 🔔 / Vintage watches that buzz, ring & rattle. / Photos, sounds and way too much digging.`
- Displayed external link (truncated): `vintagealarm.github.io/en/how-they-rin...`; existing canonical destination remains English HOW THEY RING. Visible interest label: Alarm watch.

### Grid — six visible tile counters
| Position | Visible thumbnail / likely existing content | Views displayed | Evidence boundary |
| --- | --- | ---: | --- |
| R1C1 | CYMA front, pinned (consistent with first CYMA Reel) | 1,969 | Thumbnail-based match; exact post ID not visible |
| R1C2 | Basis Alarm front, pinned (consistent with first Basis Reel) | 1.4万 | Rounded display; not exact 14,000 |
| R1C3 | CYMA movement (consistent with December timing-wheel Reel IG-CYM-004) | 1,499 | Thumbnail-based match |
| R2C1 | Basis Alarm front (consistent with winding-stop Reel IG-BAS-003) | 4,337 | Thumbnail-based match |
| R2C2 | Citizen-like dial, hand at crown | 2,179 | Exact post ID not independently established |
| R2C3 | CYMA on wrist outdoors | 1,410 | Exact post ID not independently established |

- Only six visible tiles recorded; remaining eleven not observed. No extrapolation to all 17 latest post views. Grid counters are lifetime displayed values, not matched-age full Insights. Preserve the prior individual Insights snapshots; do not overwrite or synthesize missing metrics.
- Compared with 2026-10-10 00:31 JST profile snapshot (10 posts / 96 followers / 71 following, dashboard approx 34,000): **+7 net posts, +68 net followers (+70.8%), +48 net following**. Elapsed 65 days 12h20m by displayed device times. Current rolling 30-day views 2,299 vs prior rounded 34,000 (approx -93.2%); different rolling windows, no inference about the exact reason, gross follower additions, retention or distribution algorithm.
- Compared with 2026-09-27 21:21 JST baseline (2 posts / 10 followers / 38 following), net follower count increased by 154 (16.4× baseline). Do not equate following count changes with follower acquisition.
- No new publication copy, individual Insights, profile clicks, website arrivals or current post IDs supplied. No strategy change or new assignment. Account/grid observation follows existing 2026-10-10 operations-log precedent.

## 2026-12-14 13:05 JST — Personal X profile / VA referral context

- Origin: user-provided X profile screenshot, device clock 13:05; date 2026-12-14 JST from conversation context.
- **Personal account, not a dedicated VA account:** 447 followers / 446 following. Profile displays the public VA referral URL `https://vintagealarm.github.io/x/`.
- User reports gradual follower growth; no earlier comparable X profile count established in the SNS operations ledger. Do not calculate X growth rate without a prior dated observation.
- Account-wide follower counts are not VA-specific followers, unique site readers, or evidence that VA caused the growth. Keep separate from Instagram's dedicated VA account (164 followers at 12:51).
- Retain only VA-relevant aggregate counts and referral context; do not upload personal profile screenshot or duplicate personal bio/identity details. No new strategy or post-level attribution.
- Evidence file: `IMG_3689.webp` (709×1536, 69,696 bytes; SHA-256 `2a9a7348bb1d866c5fafff08264a0be437e42e74ac7b1332cb85be873f7e6052`). Screenshot bytes verified in conversation runtime; durable custody unverified.

## 2026-12-14 13:08 JST — ARSA X follow-up / Seiko tactile-watch reply

- Origin: USER_SCREENSHOT, IMG_3690.webp, 709×1536, 63,548 bytes, SHA-256 `9e3cc8dc24cde85dc6b20edc4c989db05bd6d999f86ded8e4d8a3b0138598666`. Device clock 13:08 JST; reply dated 2026-12-14. Screenshot bytes inspected in conversation runtime; durable custody unverified, no raw image uploaded.
- Visible parent shows the owner's ARSA wrist video and a quoted 07:20 Seiko-patent post, consistent with the 09:20 research-motivation post X-ARS-20261214-0920 (parent permalink and full timestamp not visible). Parent counters displayed: **26 likes, 2 replies, 2 reposts**; parent displays and bookmark count not shown. Relative to earlier 10:59 snapshot of the 09:20 post, likes +16 and replies +1 if same parent; no updated impression count.
- New visible English reply, 12:40 JST: “A braille watch, seems Seiko has one.” Reply itself displays 4 views. The reply recognizes the tactile-watch category and mentions Seiko; nationality, collector status, intent to read VA and site arrival are unknown. No reply from owner or link click confirmed yet.
- Related English appendix: https://vintagealarm.github.io/en/arsa-blind-alarm/tactile-dials/ . No strategy change or posting action.

## 2026-12-14 13:46 JST — ARSA X post activity snapshots and owner reply

- **Observation:** USER_SCREENSHOT, 2026-12-14 13:46 JST (device clock, date from same-day conversation). Two distinct existing posts, not new posts. Owner explicitly identifies the second image as the video in which the minute hand moves. Account is personal X, not VA dedicated Instagram.
- **X-ARS-20261214-0720 — Seiko patent / OWNER'S NOTE:** Published 07:20 JST; elapsed 6h26m. `IMG_3695.png`, 1179×2556 PNG, 269300 bytes, SHA-256 `fdb4ff94adc7cec21f75b37d6e66c154d75a7fe42a9ee867322f70ffa8adcc5e`. Caption and thumbnail identify the existing post. Post activity: 1,922 impressions, 101 engagements, 22 detail clicks, 2 profile accesses, 16 likes, 2 reposts, 1 reply. Engagements/impressions = 5.25%, detail clicks/impressions = 1.14%, profile accesses/impressions = 0.10%. Prior public display count 909 at 10:58; current impressions are a different UI metric label, not guaranteed identical measurement. Likes +2 from prior 14.
- **X-ARS-20261214-0920 — Owner's specimen / hand movement video:** Published 09:20 JST; elapsed 4h26m. `IMG_3694.png`, 1179×2556 PNG, 164256 bytes, SHA-256 `6d13b7ed4848e50fbebd40be4999eb8b6b2bb1802713b6cb38e029bb37540402`. Identification based on owner's explicit statement; caption above visible crop. Post activity: 1,411 impressions, 70 engagements, 23 detail clicks, 3 profile accesses, 27 likes, 2 reposts, 2 replies. Video: 531 unique video views, 577 video views. Engagements/impressions = 4.96%, detail clicks/impressions = 1.63%, profile accesses/impressions = 0.21%, video views/impressions = 40.89% (simple ratio, not platform-defined view rate); likes +17 from 10:59 and +1 from 13:08. Retention graph partially visible, exact checkpoints/percentages and duration not established. Prior public display count 516 at 10:59, not necessarily identical to activity impressions.
- **Combined at 13:46:** 3,333 impressions, 171 engagements (5.13% aggregate ratio), 45 detail clicks, 5 profile accesses, 43 likes, 4 reposts, 3 replies. Summed counters are not unique audience; unequal post ages. Detail clicks are not external link clicks; profile accesses are not site visits. Bookmarks, link clicks, shares not shown in these snapshots; unknown, not zero. No VA attribution or proof of general audience identity.
- **Owner reply:** User explicitly reported replying to the English-language ARSA/Seiko comment discussed at 13:08. Earlier proposed reply included the English appendix URL `https://vintagealarm.github.io/en/arsa-blind-alarm/tactile-dials/`. Actual sent wording, whether URL was included, posting timestamp, permalink and reader's subsequent reaction not independently shown. Mark reply action USER_REPORT / posted, not exact draft verification. Do not treat parent reply count as proof of the owner's reply appearing in the same counter.
- **Custody:** Both supplied screenshot files read and SHA-256 calculated in current runtime; TEMP_FETCHED, no public raw screenshot upload, durable private custody unverified.
- **Status:** OBSERVED, no strategy change. Preserve earlier snapshots and existing content inventory; no new Instagram post or assignment.

## 2026-12-21 20:33–20:34 JST — Citizen × Wittnauer sound-comparison Reel: follow-up
- Origin: USER_SCREENSHOT, IMG_3810.webp–IMG_3816.png. Same IG-CIT-WIT-001 as 07:49 published-copy and 08:17 Insights. Numerical record: instagram-insights-timeseries.md, 20:33–20:34 snapshot. No new post or assignment. Raw screenshots are not published; no durable raw custody verified.
- Earlier 08:17 → evening: combined views 370→588 (+218); Instagram 105→315 (+210), Facebook 265→273 (+8). Likes 5→23 (+18), follows 0→3, comments 1→1, saves 1→1, reposts 0→1. Viewer count 2→218, skip 1.2→60.8%, average watch 14→5s: preserve UI readings, not reliable early-vs-late cohort performance because initial viewer/rate denominator and reporting latency unknown. Non-follower share 86.3→74.7% (-11.6 percentage points); not unique-person attribution.
- Evening Instagram-only cumulative views are well below the account's usual Reel graph at comparable elapsed time (~300 vs ~1600 at ~12h, chart estimates, not exact baseline). Skip rate is flagged high; other displayed interaction rates flagged high. Three follows and nine profile accesses are observable outcomes, not evidence that the same nine people converted. Arithmetic follows/viewers=3/218=1.38% and profile_accesses/viewers=9/218=4.13%, only descriptive quotients; scope/denominators not established. Facebook accounts for 273/588=46.4% of displayed views, no Facebook likes/comments shown. Do not equate total views with Instagram graph.
- Audience: Japan 33.1%; residual non-Japan 66.9% assuming displayed national distribution covers 100%, other unlisted countries residual 40.0%; country/age cohort scope unknown. Ages 18–34 43.9%, 18–44 63.6%, 55+ 20.0%. Poll has 3 responses, option split unavailable.
- Decision candidate (AI_PROPOSED, not adopted): keep sound-comparison premise and test only early visual/audio cue (e.g. “Same complication. Completely different voices. Sound on.”), comparing similar post age and format; rationale: low reach despite displayed high reaction rates, high skip and some profile/follow actions. Video/audio and retention curve not inspected; cannot attribute skip to opening, mute state, BGM or sound sequence. No change to existing routing/frequency or creative policy. Revisit with actual retention and comparable posts; compare follows, profile visits, Instagram-only views, HOW THEY RING arrival when verified. No website clicks or attribution established.
- Validation: numerical reconciliation and old/new separation checked in this edit; npm check:instagram-insights and instagram:report not run in this connector session. Published caption already registered; no duplicate entry or inventory modification.

## 2026-12-22 08:01–08:02 JST — Citizen × Wittnauer sound comparison, approximately one-day snapshot
- Origin: USER_SCREENSHOT IMG_3824.webp–IMG_3831.png; same IG-CIT-WIT-001. Observation date inferred from device time, prior 2026-12-21 entries and user's approximate one-day description. Detailed values in instagram-insights-timeseries.md. Existing caption and inventory registration unchanged; raw screenshots not republished.
- Compared with 2026-12-21 20:33–20:34 (approximately 11.5h earlier): combined views 588→655 (+67, +11.4%, ~5.8/h), Instagram 315→382 (+67, +21.3%), Facebook 273→273; viewers 218→263 (+45), likes 23→30 (+7), comments 1→2, reposts 1→2, poll 3→4; follows 3→3, profile accesses 9→9, saves 1→1. Skip 60.8→63.3% (+2.5pp); mean 5s unchanged. Nonfollowers 74.7→73.8% (-0.9pp). UI shows like rate 10.8% high, share/repost/comment rates each 0.7% high; save rate 0.4% low, skip high. Denominators are not reconstructed; share count -- is not zero.
- Instagram-only typical-Reel graph: ~380 vs ~1,690 at latest purple endpoint (visual estimates, ~23% of typical; not exact baseline). Feed 53.7%, Reels tab + Explore 35.0%, Stories 8.6%, Profile 1.3%. Facebook accounts for 273/655=41.7% of combined displayed views, with zero displayed FB likes/comments. Distribution is comparatively weak; reaction among reached viewers remains promising but not proof of demand or causality. Three follows were already recorded at the prior observation; no new observed conversion overnight.
- Retention chart now supplied: ~57% at 2s, ~40% at 3s, ~14% at 9s (visual estimates). Largest visible decline in first 3s. Like timing has early peak near 1s (~29% of timed likes visually); not a retention metric or a per-view like rate. Opening sound order/timing, muted viewing and editing causes remain unverified without video/audio. No site arrival or poll winner established.
- Audience: Japan 33.1→38.2% (+5.1pp), US 7.2%, Spain 6.1%, France 5.6%, India 5.3%; 25–44 48.9%, 18–44 64.1%, 55+ 20.6%. No gender data. Descriptive quotients only: 3/263=1.14% follows/viewers, 9/263=3.42% profile accesses/viewers; cannot establish linked individual journey or metric scope. 
- AI analysis / decision candidate, not adopted: keep sound contrast as a candidate; prioritize one controlled change to the opening, e.g. visible comparison premise and first alarm immediately, both distinct sounds before major drop if technically possible; verify actual audio and current edit before judging cause. Compare same-age Instagram-only views, skip, 3-second retention, profile accesses/follows and confirmed HOW THEY RING arrivals; avoid treating Facebook totals as Instagram reach. Do not repost, change published caption, frequency or strategy on this observation alone.
- Validation at write: arithmetic (IG+FB), unique observation/field names, insertion position and unchanged existing text checked; full npm validator/report not executed locally in connector session.

## 2026-12-24 JST — Christmas special: Alarm Bells (USER_CONFIRMED concept / working copy; MEDIA_PENDING)

- User approved a newly filmed cross-watch Christmas chorus (fixed camera / watches join one by one, with rhythmic edits or layering of actual mechanical alarm sounds). Reject a simple montage of reused clips because it would feel repetitive; use only physically available watches, with no requirement to include absent specimens. No individual watch list, footage, final shot sequence, actual audio mix or publication has been verified. No personal-collection framing (user explicitly removed “my collection”). BGM-free real alarm audio is the working direction, subject to checking the newly shot material.
- Seasonal exception concept, not a change to the normal micro-Reel strategy. No new asset boundaries or media keys are confirmed; therefore do not create an Assignment/Execution Brief or mark existing assets reserved before the actual watch/media selection is agreed. This is a planning record, not a published-copy entry.
- Working English caption (user revision reflected; not media-verified):

> Jingle Bells? No, Alarm Bells. 🔔
>
> A little Christmas chorus of vintage mechanical alarm watches.
>
> Merry Christmas from VINTAGE ALARM. 🎄
>
> #VintageAlarm #AlarmWatch #VintageWatch #MechanicalWatch #MerryChristmas

- Japanese rendering: ジングルベル？ いや、アラームベル。ヴィンテージ機械式アラーム腕時計たちによる、小さなクリスマスの合奏。VINTAGE ALARMより、メリークリスマス。
- GPT timing recommendation (not user-confirmed or scheduled): 2026-12-24 23:00 JST (India 19:30, Germany 15:00, UK 14:00, New York 09:00, Los Angeles 06:00 on Dec 24). Alternative Dec 25 08:00 JST for Europe/US Christmas Eve; Dec 24 21:00 JST for Asia emphasis. Rationale: historical VA Insights record repeated India shares in the 20–30% range with US and European reach; this is a timezone-based judgment, not an experimentally established optimal slot. Current follower active hours / holiday performance unavailable. Actual filming and publish time remain unconfirmed.
- Source: user conversation 2026-12-24 JST; historical regional distribution in this operations log and instagram-insights-timeseries.md; date supplied by current conversation context. No external posting or scheduling performed.


## 2026-12-24 13:50 JST — Christmas special: Council 1 review

- Status: Council recommendation only (single ChatGPT, six role-based viewpoints; no separate external model runs). Existing user-confirmed concept and working caption above remain unchanged. No publication, scheduling, final media, individual watches or new asset assignment confirmed.
- Board / independent viewpoints: seasonal cross-watch chorus vs reused compilation; fixed camera vs tiny watches in a crowded frame; distinct individual sounds vs masking in overlap; opening retention; cross-region timing; greeting vs CTA. Cross-examination: all watches need not appear or ring simultaneously; optional final layering should be judged on actual audio, not assumed; no long introductory title; prioritize finished media over timing.
- Evidence: IG-CIT-WIT-001, 2026-12-22 08:01–08:02 snapshot: Japan 38.2%, US 7.2%, Spain 6.1%, France 5.6%, India 5.3%; approximately 57% retention at 2s and 40% at 3s (graph estimates). Historical posts sometimes had India 20–30% shares; regional distributions vary. Neither these observations nor timezone arithmetic proves an optimal posting time or a causal opening problem.
- Chair / re-evaluation: retain 2026-12-24 23:00 JST as first timing recommendation; fallback 2026-12-25 08:00 JST (Dec 24 18:00 New York / 15:00 Los Angeles / 23:00 UK, Dec 25 00:00 Germany). 24 Dec 21:00 JST is an Asia-focused alternative. Strong minority: Japan/Asia reach or earlier posting before holiday events could favor 21:00; follower active hours and Christmas-specific reach are unavailable, so no definitive ranking. Silent Jester hook: no additional material unexamined premise identified after the cross-examination.
- Creative recommendation: immediate first alarm; individual sounds before optional short layered finale; no mandatory all-watch wide shot, no BGM/CTA unless later media review or user decision changes this. Preserve caption and five hashtags from preceding record. Do not mark MEDIA_VERIFIED or final storyboard/caption before seeing material.
- Attribution: U proposed Christmas montage, rejected repetitive reused clips, restricted to physically available watches and removed “my collection”; A proposed progressive chorus, caption, 23:00 timing, and the above refinements; U accepted chorus concept and requested recording / Council 1, but exact timing and new refinements not explicitly adopted. Time source: current conversation JST context. No operating-policy change or new publication claim.
- Retrieval: if asked for Christmas VA caption, hashtags or recommended time, use the preceding Christmas working-copy entry and this review. Published Copy and Insights stay unchanged until evidence exists.
