/*
  作品数据 —— 首页的播放器和作品列表都从这里读取。
  加新作品：复制一个 { ... }，改内容；作品的详细过程页放在 work/<id>/index.html。

  id      网址名（小写英文、数字、短横线），同时也是过程页的文件夹名
  title   作品名            year   年份
  tags    分类标签           blurb  一句话介绍
  course  课程或项目性质
  color   卡片底色："orange" "lilac" "lime" "ink"
  slides  播放器里轮播的图片（每个作品 2–3 张效果最好）
  cover   作品列表卡片用的图
*/
window.WORKS = [
  {
    id: "supernova",
    title: "SUPERNOVA · 毁灭之美",
    year: "2026",
    tags: ["交互网页", "数据可视化"],
    blurb: "一场只有超新星自己发光的走秀：19 颗真实超新星的数据，化身外星人模特走过一条单行梯台。",
    course: "课程项目 · 外层空间主题",
    color: "lilac",
    cover: "images/supernova/cover.jpg",
    link: "https://hyrcjdsb.github.io/supernova/",
    slides: [
      { src: "images/supernova/cover.jpg", alt: "梯台尽头的门里是流动的液态汞，外星人模特正从汞里走出来" },
      { src: "images/supernova/01.jpg", alt: "超新星爆炸时四散的粒子和碎片" },
      { src: "images/supernova/02.jpg", alt: "五种颜色的模特走秀画面并排" }
    ]
  },
  {
    id: "two-sides-of-vinyl",
    title: "Two Sides of Vinyl",
    year: "2026",
    tags: ["交互网页", "数据叙事"],
    blurb: "一张可以翻面的唱片：A 面是虫胶和森林，B 面是石油和 PVC，数据藏在每一个动作后面。",
    course: "物件生命周期研究 · 交互网页",
    color: "orange",
    cover: "images/vinyl/cover.jpg",
    link: "work/two-sides-of-vinyl/live/",
    slides: [
      { src: "images/vinyl/cover.jpg", alt: "唱机上的唱片，一半森林绿一半墨黑" },
      { src: "images/vinyl/pump.jpg", alt: "线描抽油机和它周围的数据" }
    ]
  },
  {
    id: "moma-deconstruction",
    title: "The Art of Deconstruction",
    year: "2026",
    tags: ["字体设计", "展览视觉"],
    blurb: "为 John Galliano 的“解构”主题展设计一款会裂开的字体，再用它撑起整套展览视觉。",
    course: "Intermediate Typography · 课程概念项目",
    color: "ink",
    cover: "images/moma/05-subway-s.jpg",
    slides: [
      { src: "images/moma/09-atrium.jpg", alt: "美术馆中庭里的巨幅展览横幅" },
      { src: "images/moma/05-subway.jpg", alt: "地铁站里的两张展览海报" },
      { src: "images/moma/01-ticket.jpg", alt: "展览门票" }
    ]
  },
  {
    id: "christmas-iconography",
    title: "Christmas Iconography",
    year: "2026",
    tags: ["图标设计", "字体"],
    blurb: "从 Parabole Display 的笔画规则出发，画出十个能直接打进文字里的圣诞图标。",
    course: "Intermediate Typography · 课程项目",
    color: "lime",
    cover: "images/xmas/postcard-photo.jpg",
    slides: [
      { src: "images/xmas/postcard-photo.jpg", alt: "红绿配色的圣诞明信片" },
      { src: "images/xmas/paper-photo.jpg", alt: "用图标图案做的包装纸" },
      { src: "images/xmas/ornament-photo.jpg", alt: "印有图标的圣诞球" }
    ]
  }
];
