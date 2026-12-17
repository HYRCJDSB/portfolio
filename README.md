# Yiran Portfolio

个人作品集网站 / Personal portfolio: https://hyrcjdsb.github.io/portfolio/

全站中英双语，右上角的「中 / EN」按钮切换，选择会被记住；第一次打开时按浏览器语言决定。
The whole site is bilingual; the 中 / EN switch top right remembers the choice.

## 文件结构

```
index.html                         首页：作品播放器（视频和原稿优先）、作品区、About、联系
works.js                           作品数据：WORKS（标题、简介、标签、配色）、TAGS（标签中英文）、REEL（首页播放器顺序）
assets/site.css                    所有页面共用的样式（导航、搜索、语言按钮、过程页组件）
assets/site.js                     所有页面共用的交互：导航栏（自动生成）、作品搜索、中英切换、灯箱、视频
assets/glyphs.js                   Deconstruction 字体：36 个字形（矢量）和每一对字母的字距
assets/xmas-icons.js               十个圣诞图标（矢量）
assets/flipbook.js                 可以翻的书：跨页、拖动书页翻页、滚动翻页（R Book 和合集书都用它）
work/supernova/                    SUPERNOVA 过程页（sn-data.js：19 颗超新星的数据；supernova.js：交互）
work/moma-deconstruction/          The Art of Deconstruction 过程页（moma.js：交互）
work/two-sides-of-vinyl/           Two Sides of Vinyl 过程页（live/ 是作品本身）
work/christmas-iconography/        Christmas Iconography 过程页
work/fontform26/                   FontForm26 过程页（ff-data.js：标志和字标的矢量）
work/r-book/                       R Book：可翻阅的书 + R 的构造、变形实验
work/wilhelm-tell/                 Wilhelm Tell：草图 → 照片 → 海报
work/graphic-design-fall-2025/     Graphic Design Fall 2025 合集书：可翻阅的 44 页 + 六个项目
work/yiran-hirono-font/            YiranHironoFont 字体页：打字试用、字符轮廓（hfont-data.js：从字体文件导出的轮廓和点）
fonts/                             网页用的字体文件（YiranHironoFont-Medium.woff2）
images/<作品>/                     作品图片和视频（书页在 images/rbook/、images/gdcat/：p01.webp… 是整页，t01.webp… 是缩略图）
```

## 加一个新作品

1. 在 `images/` 里建一个新文件夹放图片和视频（图片宽 1800px 左右，视频 mp4 / H.264，几 MB 以内）。
2. 在 `works.js` 的 `WORKS` 里加一条：中英文标题 `title`、简介 `blurb`、课程 `course`、标签 `tags`（用 `TAGS` 里的键，没有的就先在 `TAGS` 里加一个）、作品配色 `theme`、封面 `cover`。
   - `featured: true`：首页以大卡片展示（目前是 SUPERNOVA 和 The Art of Deconstruction）。
   - 不写 `featured`：首页下方只显示文字行，鼠标悬停时出现封面。
   - 想放进首页播放器，就在 `REEL` 里加一条（视频写 `video` + `poster`，原稿图片写 `src`）。
3. 复制 `work/` 里任意一个作品文件夹，改名成新作品的 id，替换文字和图片。
4. 上传后网站一两分钟内自动更新；导航栏的搜索会自动收录新作品和它的标签。

## 放一本可以翻的书

书页导出成图片（每页一张，按页码命名 `p01.webp`、`p02.webp`…，再各配一张很小的缩略图 `t01.webp`…），然后在页面里：

```html
<div class="fbtrack" id="myTrack"><div class="fbstage" id="myStage"></div></div>
<script src="../../assets/flipbook.js"></script>
<script>
YHBook(document.getElementById("myStage"),{
  n:16,                       // 总页数（偶数：封面单独一页，之后两页一开，最后封底单独一页）
  ratio:1,                    // 单页的宽 / 高
  track:document.getElementById("myTrack"), per:"60svh",   // 有 track 就是“滚动翻页”，per = 每翻一页要滚多少
  src:i=>"../../images/xxx/p"+String(i+1).padStart(2,"0")+".webp",
  thumb:i=>"../../images/xxx/t"+String(i+1).padStart(2,"0")+".webp",
  caps:[{zh:"封面",en:"Cover"}, …],                       // 每个跨页一句说明（封面、2–3、4–5 …、封底）
  chapters:[{s:0,zh:"封面",en:"Cover"}, …]                 // 可选：书下面的章节按钮，s = 第几个跨页
});
</script>
```

读者可以往下滚动翻页、拖动书页、点左右两边、用键盘左右键，右下角按钮放大当前跨页。系统设置了“减少动态效果”时，书不再跟着滚动，只用按钮翻。

## 写双语内容

- 文字成对写：`<span lang="zh-CN">中文</span><span lang="en">English</span>`，整段可以用 `<p lang="zh-CN">` / `<p lang="en">`。
- 图片说明：`alt="中文" data-alt-en="English"`；按钮说明：`aria-label="中文" data-label-en="English"`；网页标题：`<title data-en="English">中文</title>`。
- 灯箱图片说明：`data-cap="中文" data-cap-en="English"`。
- 脚本生成的文字用 `window.YHI18N.lang()` 判断语言，并监听 `langchange` 事件重新生成。

## 配色

| 名字 | 色值 | 用途 |
|---|---|---|
| Orange | `#FF5B14` | 主色：Logo、按钮、语言按钮、主要色块 |
| Lilac | `#C7B6FF` | 辅助色：标签、图表 |
| Lime | `#DDF35A` | 点缀色：高亮 |
| Ink | `#17151A` | 文字、深色区块 |
| Paper | `#FFF8F2` | 背景 |

每个作品在首页和过程页里另外用自己的颜色（见 `works.js` 里的 `theme`）。

## 换成自己的字体

把字体文件（推荐 .woff2）放进 `fonts/`，打开 `assets/site.css`，找到「以后换成你自己的字体」那段注释，按说明去掉注释并改名字即可。
