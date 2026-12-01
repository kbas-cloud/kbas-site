// 活動内容（Activities）
// 項目をクリックすると詳細ウィンドウが開きます。
//   title:   見出し
//   en:      英語表記
//   model:   ワイヤーフレームの図（"speaker" / "mic" / "network"）
//   summary: 一覧に出す一行説明
//   lead:    詳細ウィンドウの説明文（<br> で改行位置を指定できます）
//   groups:  詳細ウィンドウの項目（label と items）
//   note:    補足（省略可）
window.ACTIVITIES = [
  {
    title: "技術",
    en: "Technical",
    model: "speaker",
    summary: "PA・動画編集・番組制作など、機材を使う活動",
    lead: "音響や映像の機材を扱い、<br>PA や動画編集、番組制作を担当します。",
    groups: [
      { label: "主な内容", items: ["PA（音響）", "動画編集", "番組制作", "機材の運用"] },
      { label: "創作活動", items: ["音楽", "放送作品", "YouTube 向けの動画"] }
    ]
  },
  {
    title: "アナウンス・台詞",
    en: "Announce & Voice",
    model: "mic",
    summary: "発声・朗読などの練習と、司会・録音・ラジオ",
    lead: "声を使った表現を担当します。<br>日々の練習をもとに、依頼での司会や録音、ラジオにも取り組みます。",
    groups: [
      { label: "普段の練習", items: ["発声", "滑舌", "原稿読み", "朗読"] },
      { label: "依頼・制作", items: ["司会", "アナウンス", "録音", "ラジオ"] }
    ]
  },
  {
    title: "渉外",
    en: "Relations",
    model: "network",
    summary: "他大学や放送・アナウンス団体との交流",
    lead: "他大学や、放送・アナウンス団体との<br>渉外活動を行っています。",
    groups: [
      { label: "主な相手", items: ["他大学", "アナウンス団体", "放送団体"] }
    ]
  }
];
