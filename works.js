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
  REEL      首页播放器的顺序：视频（video + poster）或原稿图片（src），fit:"contain" = 完整显示不裁切，
            kind:{zh,en} = 左上角的小标签（不写就是“实时渲染录屏”或“原稿”）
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
  research:     { zh: "研究",       en: "Research" },
  book:         { zh: "书籍设计",   en: "Book design" },
  photo:        { zh: "摄影",       en: "Photography" },
  app:          { zh: "App 设计",   en: "App design" },
  typeface:     { zh: "字库",       en: "Typeface" }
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
    id: "yiran-hirono-font",
    year: "2026",
    title: { zh: "YiranHironoFont", en: "YiranHironoFont" },
    tags: ["typeface", "type"],
    blurb: {
      zh: "这学期在 Typeface Design 课上做的一款字体：很粗、很圆润的衬线体，笔画末端常收成小圆球。109 个字符，可以直接在网页上打字试用。",
      en: "A typeface made this semester in Typeface Design: a heavy, soft serif whose strokes often end in small balls. 109 characters, ready to type with right on the page."
    },
    course: { zh: "Typeface Design · 2026 秋", en: "Typeface Design · Fall 2026" },
    theme: { bg: "#2b211b", ink: "#f4ead8", a: "#e4572e", b: "#f2c14e" },
    cover: "images/hirono/cover.jpg"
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
  },
  {
    id: "fontform26",
    year: "2026",
    title: { zh: "FontForm26", en: "FontForm26" },
    tags: ["brand", "type", "poster", "app", "packaging"],
    blurb: {
      zh: "为一场虚构的纽约字体大会做整套视觉：阶梯状的 F 标志、上下叠在一起的字标、海报、活动 App 和电子票。",
      en: "A full identity for an imagined typography conference in New York: a stepped F mark, a wordmark stacked over itself, a poster, an event app and an e-ticket."
    },
    course: { zh: "Typography · 视觉识别", en: "Typography · visual identity" },
    theme: { bg: "#2b2a2a", ink: "#f2f2f2", a: "#f46c1f", b: "#5b3f8c" },
    cover: "images/fontform/cover.jpg"
  },
  {
    id: "r-book",
    year: "2025",
    title: { zh: "R Book", en: "R Book" },
    tags: ["book", "type", "pattern", "print"],
    blurb: {
      zh: "一本只讲一个字母的 16 页方形书：先手绘，再用圆和直线搭出 R，然后转向、镜像，把它拼成徽章、玫瑰窗和墙纸。",
      en: "A 16-page square book about one letter: sketched by hand, built from circles and lines, then turned and mirrored into emblems, a rose window and wallpaper."
    },
    course: { zh: "书籍设计 · 16 页", en: "Book design · 16 pages" },
    theme: { bg: "#40141c", ink: "#faf7e3", a: "#b49876", b: "#faf7e3" },
    cover: "images/rbook/cover.jpg"
  },
  {
    id: "wilhelm-tell",
    year: "2025",
    title: { zh: "Wilhelm Tell", en: "Wilhelm Tell" },
    tags: ["poster", "photo", "type", "print"],
    blurb: {
      zh: "一个苹果，六张海报：先画六张小草图，再自己拍苹果，最后让字去回应苹果的形状——三张黑白，三张彩色。",
      en: "One apple, six posters: six thumbnail sketches, my own photographs of apples, then type that answers the apple's shape — three in black and white, three in colour."
    },
    course: { zh: "Graphic Design · 2025 秋", en: "Graphic Design · Fall 2025" },
    theme: { bg: "#1c1c1e", ink: "#f2efe9", a: "#e8202a", b: "#a8dcd9" },
    cover: "images/tell/cover.jpg"
  },
  {
    id: "graphic-design-fall-2025",
    year: "2025",
    title: { zh: "Graphic Design Fall 2025", en: "Graphic Design Fall 2025" },
    short: "GRAPHIC DESIGN FALL 2025",
    tags: ["book", "layout", "poster", "motion", "photo"],
    blurb: {
      zh: "一学期六个海报项目收进一本 44 页的合集书：包豪斯展览、ABC 构成、纽约、和平、威廉·退尔，还有会动的电影海报。",
      en: "A semester of six poster projects collected in a 44-page book: a Bauhaus exhibition, ABC compositions, New York, Peace, Wilhelm Tell and an animated film poster."
    },
    course: { zh: "Graphic Design · 2025 秋 · 作品合集", en: "Graphic Design · Fall 2025 · catalog" },
    theme: { bg: "#f6e1bb", ink: "#2d2a32", a: "#d22f27", b: "#efb21a" },
    cover: "images/gdcat/cover.jpg"
  }
];

/* 首页播放器 / home reel —— 视频和原稿优先 */
window.REEL = [
  { work: "supernova", video: "images/supernova/entrance.mp4", poster: "images/supernova/entrance.jpg",
    alt: { zh: "开场：标题悬在全黑会场上空，镜头俯冲到门口，第一位模特从液态汞里走出来", en: "Opening: the title over the dark venue, the camera swoops to the door and the first model steps out of the liquid mercury" } },
  { work: "moma-deconstruction", src: "images/moma/hero-banner.jpg", fit: "contain", bg: "#000",
    alt: { zh: "中庭横幅原稿：JOHN / GALLIANO / FASHION 与 THE ART OF DECONSTRUCTION", en: "Atrium banner artwork: JOHN / GALLIANO / FASHION and THE ART OF DECONSTRUCTION" } },
  { work: "yiran-hirono-font", src: "images/hirono/reel.jpg", fit: "contain", bg: "#f4ead8", kind: { zh: "字体样张", en: "Type specimen" },
    alt: { zh: "YiranHironoFont 字体样张：字体名、例句、全部字母和数字", en: "YiranHironoFont specimen: the name, a pangram, the full alphabet and figures" } },
  { work: "two-sides-of-vinyl", video: "images/vinyl/flip.mp4", poster: "images/vinyl/flip.jpg",
    alt: { zh: "唱针落下，A 面开始转动，再翻到金色的 B 面", en: "The needle drops, side A spins, then the record flips to the gold side B" } },
  { work: "r-book", video: "images/rbook/flip.mp4", poster: "images/rbook/flip.jpg", kind: { zh: "网页上翻书的录屏", en: "Page-turning on the site" },
    alt: { zh: "R Book 从封面翻到封底：手绘的 R、构造、玫瑰窗和墙纸", en: "R Book turned from cover to cover: hand-drawn Rs, the construction, a rose window and wallpaper" } },
  { work: "supernova", video: "images/supernova/explosion.mp4", poster: "images/supernova/explosion.jpg",
    alt: { zh: "在亮度峰值处爆炸：白热闪光、冲击波和碎片", en: "The explosion at peak brightness: white-hot flash, shockwave and shards" } },
  { work: "wilhelm-tell", src: "images/tell/reel.jpg", fit: "contain", bg: "#1a1a1c",
    alt: { zh: "三张黑白的威廉·退尔海报：苹果、水里的苹果片、苹果顶部的特写", en: "Three black-and-white Wilhelm Tell posters: the apple, apple slices in water, the top of the apple up close" } },
  { work: "moma-deconstruction", src: "images/moma/reel-posters.jpg", fit: "contain", bg: "#26242a",
    alt: { zh: "三张海报原稿", en: "Three poster artworks" } },
  { work: "fontform26", src: "images/fontform/hero.jpg", fit: "contain", bg: "#2b2b2b",
    alt: { zh: "FontForm26 视觉识别：橙色字标和大大的阶梯 F", en: "FontForm26 identity: the orange wordmark and the big stepped F" } },
  { work: "christmas-iconography", src: "images/xmas/hero-yellow.jpg", fit: "contain", bg: "#f2c11c",
    alt: { zh: "十个圣诞图标，黄底白图配色", en: "The ten Christmas icons, white on yellow" } },
  { work: "graphic-design-fall-2025", video: "images/gdcat/flip.mp4", poster: "images/gdcat/flip.jpg", kind: { zh: "网页上翻书的录屏", en: "Page-turning on the site" },
    alt: { zh: "Graphic Design Fall 2025 合集书一页页翻过：六个章节页和里面的海报", en: "The Graphic Design Fall 2025 catalog leafed through: six chapter openers and the posters inside" } },
  { work: "christmas-iconography", src: "images/xmas/paper-red.jpg", fit: "cover",
    alt: { zh: "红色包装纸图案原稿", en: "Red wrapping-paper pattern artwork" } }
];
