// 活動内容（Activities）
// 項目をクリックすると詳細ウィンドウが開きます。
//   title:   見出し
//   en:      英語表記
//   model:   ワイヤーフレームの図（"laptop" / "mic" / "network"）
//   summary: 一覧に出す一行説明
//   lead:    詳細ウィンドウの説明文（<br> で改行位置を指定できます）
//   groups:  詳細ウィンドウの項目（label と items）
//   note:    補足（省略可）
window.ACTIVITIES = [
  {
    title: "技術",
    en: "Technical",
    model: "laptop",
    summary: "機材を使った PA や、番組・動画の制作",
    lead: "音響や映像の機材を扱い、<br>PA や番組・動画の制作を行っています。",
    groups: [
      { label: "主な内容", items: ["番組・動画制作", "PA（音響）", "機材の運用"] },
      { label: "作品づくり", items: ["創作活動", "放送作品", "YouTube 向けの動画"] }
    ]
  },
  {
    title: "アナウンス・台詞",
    en: "Announce & Voice",
    model: "mic",
    summary: "発声・朗読の練習と、司会・録音・ラジオ",
    lead: "声を使った表現に取り組んでいます。<br>日々の練習をもとに、依頼での司会・録音やラジオも行っています。",
    groups: [
      { label: "普段の練習", items: ["発声", "滑舌", "原稿読み", "朗読"] },
      { label: "依頼・制作", items: ["司会", "アナウンス", "録音", "ラジオ"] }
    ]
  },
  {
    title: "渉外",
    en: "Relations",
    model: "network",
    summary: "他大学の放送・アナウンス団体との交流",
    lead: "他大学の放送・アナウンス団体との<br>渉外活動を行っています。",
    groups: [
      { label: "主な相手", items: ["他大学の放送団体", "他大学のアナウンス団体"] }
    ]
  }
];
