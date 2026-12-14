// How each symbol sounds when Common Ground is read aloud.
// Roots and markers are one syllable each, from the sound chart: every family
// shares a consonant (senses m-, body b-, person and distance n-, direction p-,
// feeling l-, mind k-, nature h-, things s-, objects f-, time t-, size and
// action d-, amount g-, logic j-, markers y- and w-) and the vowel picks the
// member (a e i o u).
// A word is its recipe read in order, the same parts you can see in the symbol:
// eat = mouth + food + [action] = ma-sa-wo. The word recipes below were read off
// the glyph shapes and are a first draft: change any of them here.
window.SOUNDS = {
  // ---- roots ----
  mouth: "ma", eye: "me", see: "mi", hear: "mo", say: "mu",
  body: "ba", foot: "be", hand: "bi", touch: "bo", clothing: "bu",
  someone: "na", here: "ne", near: "ni", far: "no", inside: "nu",
  up: "pa", down: "pe", toward: "pi", toself: "po", move: "pu",
  feel: "la", heart: "le", good: "li", bad: "lo", want: "lu",
  mind: "ka", know: "ke", think: "ki", have: "ko", can: "ku",
  water: "ha", fire: "he", earth: "hi", night: "ho", day: "hu",
  food: "sa", house: "se", book: "si", money: "so", something: "su",
  word: "fa", container: "fe", enclosure: "fi", protection: "fo", value: "fu",
  time: "ta", before: "te", now: "ti", after: "to", happen: "tu",
  short: "da", long: "de", be: "di", do: "do", more: "du",
  one: "ga", few: "ge", all: "gi", same: "go", very: "gu",
  not: "ja", maybe: "je",
  // ---- grammar markers ----
  "[quality]": "ya", "[past]": "ye", "[question]": "yi", "[future]": "yo", "[intensity]": "yu",
  "[person-who]": "wa", "[place-for]": "we", "[many]": "wi", "[action]": "wo", "[opposite-of]": "wu",
  // ---- pronouns: a person, plus where they stand ----
  me: "na-ne", you: "na-pi", us: "na-wi",
  she: "na-i", he: "na-o", // the font draws these with ♀ / ♂, which have no root yet
  // ---- words (draft recipes, read off the glyphs) ----
  happy: "la-li-pa", sad: "la-lo-pe", like: "la-li-pi", love: "le-pi-yu", hate: "le-pi-yu-wu",
  fear: "la-lo-yo", need: "lu-ko-ja", remember: "ka-ko-ye", forget: "ka-ko-ja",
  understand: "ke-nu", agree: "ki-go", choose: "bi-po-ga", try: "do-je",
  learn: "ka-bi-po", teach: "ka-bi-pi", eat: "ma-sa-wo", drink: "ma-ha-wo", sleep: "ho-ba",
  walk: "be-pu", run: "be-pu-yu", sit: "ba-pe", stand: "ba-pa", wear: "ba-bu-wo",
  wash: "ha-bo-wo", cook: "he-sa-wo", play: "do-la-li-pa", sing: "mu-la-li-pa",
  go: "pu-pi-no", come: "pu-pi-ne", give: "bi-pi", take: "bi-po", send: "bi-pi-no",
  meet: "pu-ni-na", find: "mi-ko", lose: "ko-ja-ti", pay: "bi-pi-so", buy: "bi-pi-so-bi-po",
  help: "bi-li-pi", make: "bi-su-tu", work: "do-fu", live: "di-se", speak: "ma-fa-wo",
  read: "me-si", write: "bi-fa", question: "mu-yi", call: "mu-no", start: "tu-ga",
  finish: "do-gi", stop: "do-ja-ti", wait: "pu-ja-ta", open: "fi-ja", close: "fi-wo",
  win: "do-du-li", "lose-game": "do-du-li-wu", future: "ta-to", yesterday: "te-hu",
  today: "hu-ti", tomorrow: "hu-to", hot: "he-ya", cold: "he-ya-wu", new: "ta-da-ya",
  old: "ta-de-ya", fast: "pu-da-ta", slow: "pu-de-ta", easy: "do-ku-gu", hard: "do-ku-gu-wu",
  clean: "ha-li-ya", dirty: "ha-li-ya-wu", full: "fe-gi", empty: "fe-su-ja", safe: "fo-ya",
  dangerous: "lo-je", beautiful: "mi-li-gu", rich: "so-wi", poor: "so-ge", sick: "ba-lo",
  teacher: "ka-bi-pi-wa", doctor: "ba-bi-li-wa", friend: "na-le-go", enemy: "na-le-go-wu",
  school: "ka-bi-po-we", hospital: "se-ba-li-pi", city: "se-wi", world: "hi-gi",
};
