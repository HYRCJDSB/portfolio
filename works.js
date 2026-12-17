/*
  作品数据 / Work data —— 首页播放器、作品区、导航栏搜索都从这里读取。
  加新作品：在 WORKS 里复制一个 { ... } 改内容；作品的详细过程页放在 work/<id>/index.html。

  id        网址名（小写英文、数字、短横线），也是过程页的文件夹名
  title     作品名 {zh, en}           year     年份
  tags      标签（用 TAGS 里的键）     blurb    一句话介绍 {zh, en}
  course    课程或项目性质 {zh, en}
  featured  true = 首页大卡片展示；其他作品在下方以文字行展示，悬停时出现图片
  theme     作品自己的颜色：bg 底色 / ink 文字 / a、b 强调色（首页卡片和悬停时使用）
  cover     卡片 / 搜索结果用的图
  link      在线版本（可选）
  REEL      首页播放器的顺序：视频（video + poster）或原稿图片（src），fit:"contain" = 完整显示不裁切
*/
window.TAGS = {
  web:          { zh: "交互网页",   en: "Interactive web" },
  "3d":         { zh: "3D",         en: "3D" },
  dataviz:      { zh: "数据可视化", en: "Data visualisation" },
  story:        { zh: "数据叙事",   en: "Data storytelling" },
  character:    { zh: "角色设计",   en: "Character design" },
  motion:       { zh: "动效",       en: "Motion" },
  brand:        { zh: "品牌视觉",   en: "Brand identity" },
  ai:           { zh: "AI 工作流",  en: "AI workflow" },
  science:      { zh: "天文",       en: "Astronomy" },
  type:         { zh: "字体设计",   en: "Type design" },
  exhibition:   { zh: "展览视觉",   en: "Exhibition graphics" },
  layout:       { zh: "版式系统",   en: "Layout system" },
  poster:       { zh: "海报",       en: "Posters" },
  signage:      { zh: "导视",       en: "Signage" },
  social:       { zh: "社交媒体",   en: "Social media" },
  icon:         { zh: "图标设计",   en: "Icon design" },
  pattern:      { zh: "图案",       en: "Pattern" },
  packaging:    { zh: "包装与周边", en: "Packaging & merch" },
  print:        { zh: "印刷品",     en: "Print" },
  illustration: { zh: "插画",       en: "Illustration" },
  sound:        { zh: "声音",       en: "Sound" },
  research:     { zh: "研究",       en: "Research" }
};

window.WORKS = [
  {
    id: "supernova",
    year: "2026",
    featured: true,
    title: { zh: "SUPERNOVA · 毁灭之美", en: "SUPERNOVA · The Beauty of Destruction" },
    short: "SUPERNOVA",
    tags: ["web", "3d", "dataviz", "character", "motion", "brand", "ai", "science"],
    blurb: {
      zh: "一场只有超新星自己发光的走秀：19 颗真实超新星的光变曲线化身原创外星人模特，沿单行梯台走过，在亮度峰值处爆炸。",
      en: "A fashion show lit only by the supernovae themselves: the light curves of 19 real supernovae become original alien models that walk a one-way runway and explode at their peak."
    },
    course: { zh: "课程项目 · 外层空间主题", en: "Course project · theme: outer space" },
    theme: { bg: "#040406", ink: "#F1ECE6", a: "#C85AFF", b: "#FF4FD8" },
    cover: "images/supernova/cover.jpg",
    clip: "images/supernova/explosion.mp4",
    link: "https://hyrcjdsb.github.io/supernova/",
    facts: [
      { n: "19", zh: "颗真实超新星", en: "real supernovae" },
      { n: "40 s", zh: "走完一条光变曲线", en: "to walk one light curve" },
      { n: "7,000", zh: "个爆炸光点", en: "burst particles" }
    ]
  },
  {
    id: "moma-deconstruction",
    year: "2026",
    featured: true,
    title: { zh: "The Art of Deconstruction", en: "The Art of Deconstruction" },
    short: "THE ART OF DECONSTRUCTION",
    tags: ["type", "exhibition", "layout", "poster", "signage", "social", "print"],
    blurb: {
      zh: "为 John Galliano 的“解构”主题展设计一款会裂开的字体，再用这一款字体撑起从门票到美术馆外墙的整套展览视觉。",
      en: "A typeface that splits apart, made for a John Galliano exhibition on deconstruction, and a whole exhibition identity, from ticket to façade, built with it."
    },
    course: { zh: "Intermediate Typography · 课程概念项目", en: "Intermediate Typography · concept project" },
    theme: { bg: "#0b0b0c", ink: "#f4f2ee", a: "#ffffff", b: "#9a9a9a" },
    cover: "images/moma/hero-banner.jpg",
    facts: [
      { n: "36", zh: "个字形", en: "glyphs" },
      { n: "93", zh: "块碎片", en: "fragments" },
      { n: "13", zh: "种物料", en: "formats" }
    ]
  },
  {
    id: "two-sides-of-vinyl",
    year: "2026",
    title: { zh: "Two Sides of Vinyl", en: "Two Sides of Vinyl" },
    tags: ["web", "story", "dataviz", "illustration", "motion", "sound", "research"],
    blurb: {
      zh: "一张可以翻面的唱片：A 面是虫胶和森林，B 面是石油和 PVC，数据藏在每一个动作后面。",
      en: "A record you can flip: side A is shellac and forests, side B is oil and PVC, with the data hidden behind every gesture."
    },
    course: { zh: "物件生命周期研究 · 交互网页", en: "Object life-cycle research · interactive web" },
    theme: { bg: "#081711", ink: "#e9e3d4", a: "#e2a94f", b: "#8cc3b2" },
    cover: "images/vinyl/flip.jpg",
    link: "work/two-sides-of-vinyl/live/"
  },
  {
    id: "christmas-iconography",
    year: "2026",
    title: { zh: "Christmas Iconography", en: "Christmas Iconography" },
    tags: ["icon", "type", "pattern", "packaging", "print"],
    blurb: {
      zh: "从 Parabole Display 的笔画规则出发，画出十个能直接打进文字里的圣诞图标，再铺成包装纸、圣诞球、毛衣和明信片。",
      en: "Ten Christmas icons drawn with the stroke rules of Parabole Display so they sit inside a line of text, then turned into wrapping paper, baubles, a sweater and postcards."
    },
    course: { zh: "Intermediate Typography · 课程项目", en: "Intermediate Typography · course project" },
    theme: { bg: "#9c1f25", ink: "#f1e8d7", a: "#f2c11c", b: "#194c2b" },
    cover: "images/xmas/hero-yellow.jpg"
  }
];

/* 首页播放器 / home reel —— 视频和原稿优先 */
window.REEL = [
  { work: "supernova", video: "images/supernova/entrance.mp4", poster: "images/supernova/entrance.jpg",
    alt: { zh: "开场：标题悬在全黑会场上空，镜头俯冲到门口，第一位模特从液态汞里走出来", en: "Opening: the title over the dark venue, the camera swoops to the door and the first model steps out of the liquid mercury" } },
  { work: "moma-deconstruction", src: "images/moma/hero-banner.jpg", fit: "contain", bg: "#000",
    alt: { zh: "中庭横幅原稿：JOHN / GALLIANO / FASHION 与 THE ART OF DECONSTRUCTION", en: "Atrium banner artwork: JOHN / GALLIANO / FASHION and THE ART OF DECONSTRUCTION" } },
  { work: "two-sides-of-vinyl", video: "images/vinyl/flip.mp4", poster: "images/vinyl/flip.jpg",
    alt: { zh: "唱针落下，A 面开始转动，再翻到金色的 B 面", en: "The needle drops, side A spins, then the record flips to the gold side B" } },
  { work: "supernova", video: "images/supernova/explosion.mp4", poster: "images/supernova/explosion.jpg",
    alt: { zh: "在亮度峰值处爆炸：白热闪光、冲击波和碎片", en: "The explosion at peak brightness: white-hot flash, shockwave and shards" } },
  { work: "moma-deconstruction", src: "images/moma/reel-posters.jpg", fit: "contain", bg: "#26242a",
    alt: { zh: "三张海报原稿", en: "Three poster artworks" } },
  { work: "christmas-iconography", src: "images/xmas/hero-yellow.jpg", fit: "contain", bg: "#f2c11c",
    alt: { zh: "十个圣诞图标，黄底白图配色", en: "The ten Christmas icons, white on yellow" } },
  { work: "christmas-iconography", src: "images/xmas/paper-red.jpg", fit: "cover",
    alt: { zh: "红色包装纸图案原稿", en: "Red wrapping-paper pattern artwork" } }
];
