// The loanword market's words (/katakana/loanwords): everyday Japanese words borrowed from abroad and so written in
// katakana, grouped by theme, each with its romaji (spelt as the katakana course spells it, long vowels doubled),
// its meaning in British English and in Vietnamese, and the word it came from. The "made in Japan" words (wasei-eigo)
// were built in Japan from foreign parts and mean something their source doesn't: マンション is a block of flats, not
// a mansion. Content only.
import type { Loanword, LoanwordTheme } from "../../lib/katakana/loanwordQuiz.ts";

/** The themes in the order the market shows them, with their names. */
export const LOANWORD_THEMES: readonly { id: LoanwordTheme; name: string }[] = [
  { id: "food", name: "Food and drink" },
  { id: "home", name: "At home" },
  { id: "town", name: "Around town" },
  { id: "study", name: "School and work" },
  { id: "hobbies", name: "Sport and hobbies" },
  { id: "tech", name: "Phones and the internet" },
  { id: "made-in-japan", name: "Made in Japan" },
];

const word = (theme: LoanwordTheme, katakana: string, romaji: string, english: string, vietnamese: string, origin: string): Loanword =>
  ({ theme, katakana, romaji, english, vietnamese, origin });

export const LOANWORDS: readonly Loanword[] = [
  word("food", "コーヒー", "koohii", "coffee", "cà phê", "Dutch koffie"),
  word("food", "ジュース", "juusu", "juice", "nước ép", "juice"),
  word("food", "パン", "pan", "bread", "bánh mì", "Portuguese pão"),
  word("food", "ケーキ", "keeki", "cake", "bánh ngọt", "cake"),
  word("food", "アイスクリーム", "aisukuriimu", "ice cream", "kem", "ice cream"),
  word("food", "サラダ", "sarada", "salad", "rau trộn", "salad"),
  word("food", "チーズ", "chiizu", "cheese", "phô mai", "cheese"),
  word("food", "ミルク", "miruku", "milk", "sữa", "milk"),
  word("food", "レストラン", "resutoran", "restaurant", "nhà hàng", "French restaurant"),
  word("home", "テレビ", "terebi", "television", "ti vi", "television"),
  word("home", "ベッド", "beddo", "bed", "giường", "bed"),
  word("home", "テーブル", "teeburu", "table", "cái bàn", "table"),
  word("home", "ドア", "doa", "door", "cửa", "door"),
  word("home", "シャワー", "shawaa", "shower", "vòi sen", "shower"),
  word("home", "トイレ", "toire", "toilet", "nhà vệ sinh", "toilet"),
  word("home", "カーテン", "kaaten", "curtain", "rèm cửa", "curtain"),
  word("town", "ホテル", "hoteru", "hotel", "khách sạn", "hotel"),
  word("town", "バス", "basu", "bus", "xe buýt", "bus"),
  word("town", "タクシー", "takushii", "taxi", "tắc xi", "taxi"),
  word("town", "デパート", "depaato", "department store", "cửa hàng bách hóa", "department store"),
  word("town", "スーパー", "suupaa", "supermarket", "siêu thị", "supermarket"),
  word("town", "エレベーター", "erebeetaa", "lift", "thang máy", "elevator"),
  word("town", "ビル", "biru", "office building", "tòa nhà", "building"),
  word("study", "ノート", "nooto", "notebook", "quyển vở", "notebook"),
  word("study", "ペン", "pen", "pen", "bút", "pen"),
  word("study", "テスト", "tesuto", "test", "bài kiểm tra", "test"),
  word("study", "クラス", "kurasu", "class", "lớp học", "class"),
  word("study", "アルバイト", "arubaito", "part-time job", "việc làm thêm", "German Arbeit"),
  word("study", "カメラ", "kamera", "camera", "máy ảnh", "camera"),
  word("hobbies", "サッカー", "sakkaa", "football", "bóng đá", "soccer"),
  word("hobbies", "テニス", "tenisu", "tennis", "quần vợt", "tennis"),
  word("hobbies", "ゲーム", "geemu", "game", "trò chơi", "game"),
  word("hobbies", "ギター", "gitaa", "guitar", "đàn ghi-ta", "guitar"),
  word("hobbies", "ピアノ", "piano", "piano", "đàn piano", "piano"),
  word("hobbies", "スポーツ", "supootsu", "sport", "thể thao", "sports"),
  word("hobbies", "ダンス", "dansu", "dance", "nhảy múa", "dance"),
  word("tech", "インターネット", "intaanetto", "the internet", "mạng internet", "internet"),
  word("tech", "メール", "meeru", "email", "thư điện tử", "mail"),
  word("tech", "スマホ", "sumaho", "smartphone", "điện thoại thông minh", "smartphone"),
  word("tech", "アプリ", "apuri", "app", "ứng dụng", "application"),
  word("tech", "パスワード", "pasuwaado", "password", "mật khẩu", "password"),
  word("tech", "ニュース", "nyuusu", "the news", "tin tức", "news"),
  word("made-in-japan", "マンション", "manshon", "block of flats", "chung cư", "mansion"),
  word("made-in-japan", "サラリーマン", "sarariiman", "office worker", "nhân viên văn phòng", "salary + man"),
  word("made-in-japan", "コンセント", "konsento", "plug socket", "ổ cắm điện", "concentric plug"),
  word("made-in-japan", "パソコン", "pasokon", "personal computer", "máy tính cá nhân", "personal computer"),
  word("made-in-japan", "ガソリンスタンド", "gasorinsutando", "petrol station", "cây xăng", "gasoline + stand"),
  word("made-in-japan", "ペットボトル", "pettobotoru", "plastic bottle", "chai nhựa", "PET bottle"),
  word("made-in-japan", "ベビーカー", "bebiikaa", "pushchair", "xe đẩy em bé", "baby + car"),
];
