// SNS・連絡先の一覧（Connection）
//   name: 表示名（X / Instagram / YouTube / Mail はアイコン付きで表示されます）
//   id:   アカウント名・アドレス
//   url:  リンク先（空のときは「準備中」と表示されます）
//   note: 何に使っているか（一覧に小さく表示されます）
//   copy: 入れるとリンクではなく「クリックでコピー」になります（メールアドレス用）
//   dm:   DM を送るためのリンク（入れると「DM する」ボタンに表示されます）
window.CONNECTION = [
  { name: "Instagram", id: "@kbas_jindai",           url: "https://www.instagram.com/kbas_jindai/",  note: "お知らせ・DM でのお問い合わせ", dm: "https://ig.me/m/kbas_jindai" },
  { name: "X",         id: "@kbas_jp",               url: "https://x.com/kbas_jp",                    note: "お知らせ・DM でのお問い合わせ", dm: "https://x.com/kbas_jp" },
  { name: "YouTube",   id: "@YokohamaKBAS",          url: "https://www.youtube.com/@YokohamaKBAS",    note: "動画の公開" },
  { name: "Mail",      id: "jindaihouken@gmail.com", copy: "jindaihouken@gmail.com",                  note: "依頼・お問い合わせ" }
];
