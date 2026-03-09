export type CaseItem = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  type: string;
  target: string;
  method: string;
  pinned: boolean;
  date: string;
  background: string;
  diagnosis: string;
  process: string;
  outcome: string;
  related: string[];
};

export type PortfolioItem = {
  id: number;
  slug: string;
  title: string;
  year: string;
  role: string;
  desc: string;
  tags: string[];
  background: string;
  approach: string;
  outcome: string;
  images: string[];
  pdf: string;
  related_cases: string[];
};

export type NoteItem = {
  id: number;
  slug: string;
  title: string;
  date: string;
  tag: string;
  type: string;
  url: string;
  excerpt: string;
};

export const CASES: CaseItem[] = [
  {
    id: 1, slug: "si-proposal-flow",
    title: "SI企業の提案フローが毎回ゼロリセットされる",
    summary: "フロントとデリバリーの間に翻訳者が不在。情報が劣化して伝わる構造的断絶を可視化し、ビジネスデザイナーという役割をスキームに埋め込んだ。",
    type: "断絶・分断", target: "法人", method: "アブダクション", pinned: true, date: "2026.01",
    background: "大手SI企業において、営業が取ってきた要件がデリバリーチームに渡る段階で常に情報が劣化していた。プロジェクトのたびに同じ認識齟齬が発生し、手戻りコストが慢性化。",
    diagnosis: "問題は個人のコミュニケーション能力ではなく、構造にあった。営業・PM・エンジニアの3者間に「意味を翻訳する役割」が設計されていなかった。",
    process: "ビジネスデザイナーという役職をプロセスに埋め込む提案を設計。要件定義フェーズに構造化の工程を追加し、情報の劣化ポイントを明示化。",
    outcome: "提案採択後、手戻り件数が従来比60%減。情報の構造化が習慣になりつつある。",
    related: ["ec-growth-plateau"],
  },
  {
    id: 2, slug: "ec-growth-plateau",
    title: "ECサイトの売上が頭打ち。施策を打っても効果が出ない",
    summary: "7つのECモデルにフラット分解し、現在地と目指すべきモデルの乖離を特定。CLG型へのシフトを提案することで成長ループを再設計した。",
    type: "停滞・ループ", target: "法人", method: "第一原理思考", pinned: true, date: "2026.02",
    background: "年商3億のD2CブランドがSNS広告費を増やしても売上が伸びない状態が1年以上続いていた。",
    diagnosis: "広告依存型のモデルのまま規模を拡大しようとしていた。コンテンツレッドグロース（CLG）への移行が必要な段階に来ていた。",
    process: "7つのECモデルマトリクスで現在地を特定。CLG型への移行ロードマップを3フェーズで設計。",
    outcome: "コンテンツ戦略の転換により6ヶ月でオーガニック流入が2.3倍。",
    related: [],
  },
  {
    id: 3, slug: "saas-growth-ceiling",
    title: "25億SaaSが100億に届かない",
    summary: "個別改修が恒常化した構造をマルチテナント設計に再定義。GM75%以上のモデルへの道筋を設計した。",
    type: "構造崩壊", target: "法人", method: "リゾーム的思考", pinned: false, date: "2026.01",
    background: "", diagnosis: "", process: "", outcome: "", related: [],
  },
  {
    id: 4, slug: "career-paralysis",
    title: "自分が何をしたいのか言語化できない",
    summary: "やりたいことという問いを解体。欲求・制約・文脈の3軸でフラット化し、行動可能な問いに再定義した。",
    type: "方向喪失", target: "個人", method: "現象学的還元", pinned: false, date: "2025.12",
    background: "", diagnosis: "", process: "", outcome: "", related: [],
  },
  {
    id: 5, slug: "idea-graveyard",
    title: "新規事業の企画が量産されるが何も実装されない",
    summary: "企画の発散と収束の設計が混在している構造を特定。ダブルダイヤモンドの正しい適用とBTC均衡の評価軸を組み込んだ。",
    type: "過剰・肥大化", target: "法人", method: "第二的思考", pinned: false, date: "2025.11",
    background: "", diagnosis: "", process: "", outcome: "", related: [],
  },
  {
    id: 6, slug: "career-options-overflow",
    title: "キャリアの選択肢が多すぎて選べない",
    summary: "選択肢の多さは問題ではなく判断軸が不在なことが問題。自己の価値構造をフラット化し北極星となる問いを一本立てた。",
    type: "過剰・肥大化", target: "個人", method: "正見", pinned: false, date: "2025.10",
    background: "", diagnosis: "", process: "", outcome: "", related: [],
  },
  {
    id: 7, slug: "pharma-account-locked",
    title: "大手製薬メーカーへの入り込みに20年誰も成功していなかった",
    summary: "競合他社を敵ではなく協業パートナーとして再定義。複数社を巻き込むスキームで予算の壁を超え、長年閉じていたアカウントを開拓した。",
    type: "断絶・分断", target: "法人", method: "アブダクション", pinned: true, date: "2013.04",
    background: "大手製薬メーカーのMR部門は既存ベンダーとの関係が固定化されており、新規参入の余地がないとされていた。予算構造も複雑で、単独案件では予算化が困難な規模感だった。",
    diagnosis: "問題は製品力や営業力ではなく、「単独で戦おうとしている」構造にあった。競合他社を敵ではなく協業パートナーとして再定義することで、予算の壁を超えられると判断した。",
    process: "デジタルフォトフレームの筐体を改良した「医師用情報ツール」を企画。複数の競合他社を巻き込む協業スキームを設計し、購買部門をまたいだ予算を創出。UIUXをMR職の営業文脈に最適化した。",
    outcome: "長年入り込めなかった大手製薬アカウントの開拓に成功。翌年は4倍の予算を獲得。年間売上7,200万円・予算比120%を達成し、主力収益源へと成長。",
    related: [],
  },
  {
    id: 8, slug: "vr-first-year",
    title: "VR元年、誰も使い方を知らない技術をどう事業にするか",
    summary: "VRを「体験装置」から「ドアノックツール＝新規接点の設計装置」に再定義。エンジニア2名・1ヶ月のMVPからリード獲得数初速30倍のエコシステムを構築した。",
    type: "停滞・ループ", target: "法人", method: "第一原理思考", pinned: false, date: "2016.06",
    background: "VRデバイスが登場した2016年、技術の存在は知られていたが「何に使うか」が定まっていなかった。既存事業は斜陽化しており、新しい収益の柱が必要だった。",
    diagnosis: "技術を「体験装置」として定義している限り、用途が限定される。VRを「ドアノックツール＝新規接点の設計装置」として再定義することで、既存事業のクロスセルまでを含んだエコシステムが設計できると判断した。",
    process: "エンジニア2名・1ヶ月でMVPを開発。飲料・ブライダル・ホテル等の大手企業にドアノックし、新規アカウントを開拓。「簡易VRゴーグルを資料請求に同梱」する体験型マーケティングも設計し、リード獲得の構造を変えた。",
    outcome: "リード獲得数初速30倍・UU率70%。VRによる新規接点から既存OEM事業へのクロスセルエコシステムを構築。先行者利益を確保し複数の大手企業アカウントを獲得。",
    related: [],
  },
  {
    id: 9, slug: "new-biz-os-conflict",
    title: "新規事業部門が立ち上がったが、既存組織のOSと噛み合わない",
    summary: "広告事業と新規Tech事業は評価軸・意思決定スピード・成功定義がすべて異なる。同一OSでの運用という構造的矛盾を早期に特定し、経営層に提言した。",
    type: "構造崩壊", target: "法人", method: "第二的思考", pinned: false, date: "2020.06",
    background: "東証上場のデジタル広告企業が会長直下で新規事業戦略部門を新設。イスラエルテック等の先端技術を事業化する使命を持っていたが、動き出しから既存事業との摩擦が慢性化していた。",
    diagnosis: "問題は人材や予算ではなく、「意思決定のOSが一つしかない」構造にあった。広告事業（短期収益・KPI明確）と新規Tech事業（中長期投資・不確実性高）は、評価軸・意思決定スピード・成功定義がすべて異なる。同一のOSで運用すること自体が構造的矛盾だった。",
    process: "現場マネージャー層へのヒアリングを通じ、「どこで意思決定が止まるか」のボトルネックを可視化。「既存事業OSのままでは新規事業が定着しない」という構造提言を経営層に提示した。",
    outcome: "提言は当時受け入れられなかったが、同部門は後に構造不一致を主因として解散。早期に課題を見抜いた分析力を評価され、経営企画部門への異動オファーを獲得。",
    related: [],
  },
  {
    id: 10, slug: "ec-cost-structure",
    title: "薄利多売のECが限界を迎えた。次のモデルをどう設計するか",
    summary: "コスト構造を先に変えなければ何を企画しても実装できない。物流拠点移管で投資原資を創出し、D2Cブランドの付加価値構造を再設計した。",
    type: "停滞・ループ", target: "法人", method: "リゾーム的思考", pinned: false, date: "2022.10",
    background: "デジタルマーケティング企業のEC事業部が薄利多売モデルの限界に直面。新規ブランド開発に再投資したいが、そのための社内リソースが存在しなかった。",
    diagnosis: "問題は商品力ではなく、「コスト構造が投資を許容しない設計になっている」ことだった。先に固定費の構造を変えなければ、何を企画しても実装できない。",
    process: "中国大連への物流拠点移管とSCM刷新で固定費を構造的に圧縮し、投資原資を創出。ターゲットインサイトを特定しD2Cブランド「&FUY」の付加価値構造を設計。生成AIとGASで発注・在庫管理ツールを20時間以内に自作し、オペレーションコストを最小化した。",
    outcome: "市場縮小局面でも利益創出できる筋肉質な体制を確立。高単価・高顧客満足度のプロトタイプを完成させ、アーティストコラボによる世界観構築まで推進。",
    related: ["ec-growth-plateau"],
  },
  {
    id: 11, slug: "exit-strategy-design",
    title: "事業を売るのか続けるのか。出口戦略をどう設計するか",
    summary: "感情とサンクコストを排し、市場ROIから客観的に判断するフレームを設計。知財スキームをバリュエーションに組み込み、資産価値を最大化した出口を実行した。",
    type: "方向喪失", target: "法人", method: "ベイズ的思考", pinned: false, date: "2015.03",
    background: "OEM製造販売事業が主力収益源へと成長した一方で、事業の持続的成長性と市場環境の変化を踏まえ、拡大・継続・撤退のいずれが最適かという判断を迫られていた。",
    diagnosis: "感情やサンクコストを排し、「市場ROIと事業特性から客観的に判断する」フレームを設計した。知財スキームをバリュエーションに組み込むことで、単純売却ではなく資産価値を最大化した出口が設計できると判断。",
    process: "事業の持続的成長性を背景とした出口戦略を策定。特定ステークホルダーが保有する知的財産権をスキーム内に組み込み、適正バリュエーションでの第三者への事業譲渡を設計・実行。",
    outcome: "事業規模および収益性に基づいた適正価格での売却を完遂。株主および関係各所への利益還元を実現。",
    related: [],
  },
];

export const PORTFOLIO: PortfolioItem[] = [
  {
    id: 1, slug: "sound-fragrance",
    title: "Sound Fragrance", year: "2015",
    role: "BizDev / Design / PdM / Manufacturing",
    desc: "電球型スピーカー。Zero-UIと深圳製造を組み合わせた3カ年収益モデル設計。",
    tags: ["BizDev", "Design", "PdM", "Manufacturing"],
    background: "音響機器という檻を外し、インフラ（電球ソケット）として再定義することで、設置コストゼロのスピーカーを設計。",
    approach: "BALMUDA×SONY要素分解→Zero-UI→深圳製造→3カ年収益モデルの順で構造化。TAM・SAM・SOMを市場推計。",
    outcome: "3カ年収益モデル完成。深圳メーカーとの製造交渉まで実施。",
    images: [], pdf: "", related_cases: [],
  },
  {
    id: 2, slug: "point",
    title: "POinT", year: "2017",
    role: "Business Design",
    desc: "加熱タンブラー。サーモスの温度UX欠陥をデバッグし60℃適温維持に特化。",
    tags: ["Business Design", "Product"],
    background: "サーモスの「保温」という設計思想が、実際の飲用体験と乖離していることを発見。60℃適温維持という新定義を提案。",
    approach: "TAM600億/SAM180億/SOM3億の市場推計。競合UX欠陥のデバッグから製品仕様を逆算。",
    outcome: "事業計画書・市場推計・製品仕様の完成。",
    images: [], pdf: "", related_cases: [],
  },
  {
    id: 3, slug: "vr-promotion",
    title: "VR Promotion", year: "2019",
    role: "BusDev / Strategy",
    desc: "VRプロモーション展開。資料請求数を導入前比12倍に。",
    tags: ["BusDev", "Strategy", "VR"],
    background: "展示会・営業ツールとしてのVR活用を体系化。",
    approach: "展示会・営業ツール・DM・WEBコンテンツの4領域でVR活用ガイドを設計。",
    outcome: "資料請求数がVR掲載前の12倍。",
    images: [], pdf: "", related_cases: ["vr-first-year"],
  },
];

export const NOTES: NoteItem[] = [
  { id: 1, slug: "go-concept", title: "号という概念について", date: "2026.03", tag: "思考", type: "internal", url: "", excerpt: "宮台真司の言葉の自動機械という概念と、ウェーバーの鉄の檻が重なる場所に号はある。" },
  { id: 2, slug: "si-structure", title: "SI産業の構造的欠陥をどう見るか", date: "2026.02", tag: "ビジネス設計", type: "internal", url: "", excerpt: "" },
  { id: 3, slug: "abduction-buddhism", title: "アブダクションと仏教認識論の接点", date: "2026.01", tag: "哲学", type: "internal", url: "", excerpt: "" },
];

export const PROFILE = {
  identity: "ビジネスアーキテクト・デザイナー。認知の檻を外し、構造を再設計する。BizDev / エンプラ / SMB領域。",
  links: [
    { label: "X", url: "https://x.com", type: "sns", icon: "X" },
    { label: "YouTube", url: "https://youtube.com", type: "sns", icon: "YT" },
    { label: "note", url: "https://note.com", type: "sns", icon: "N" },
    { label: "Shop", url: "#", type: "shop", icon: "◻" },
  ],
};

export const TYPE_COLORS: Record<string, string> = {
  "断絶・分断": "#4FC3F7",
  "停滞・ループ": "#81C784",
  "過剰・肥大化": "#FFB74D",
  "方向喪失": "#CE93D8",
  "構造崩壊": "#EF9A9A",
};
