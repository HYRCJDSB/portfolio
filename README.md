# Yiran Portfolio

个人作品集网站：https://hyrcjdsb.github.io/portfolio/

## 文件结构

```
index.html                         首页：播放器、作品卡片、About、联系
works.js                           首页用的作品数据（播放器图片、卡片文字）
work/moma-deconstruction/          作品过程页：The Art of Deconstruction
work/christmas-iconography/        作品过程页：Christmas Iconography
assets/site.css  assets/site.js    所有页面共用的样式和交互
assets/glyphs.js                   Deconstruction 字体的 36 个字形（矢量）
assets/xmas-icons.js               十个圣诞图标（矢量）
images/<作品>/                     作品图片
```

## 加一个新作品

1. 在 `images/` 里建一个新文件夹放图片（宽 1800px 左右，单张 500KB 以内）。
2. 在 `works.js` 里加一条，填标题、标签、简介、卡片图和播放器图片。
3. 复制 `work/` 里任意一个作品文件夹，改名成新作品的 id，替换里面的文字和图片，写这个作品的过程。
4. 上传后网站一两分钟内自动更新。

## 配色

| 名字 | 色值 | 用途 |
|---|---|---|
| Orange | `#FF5B14` | 主色：Logo、按钮、主要色块 |
| Lilac | `#C7B6FF` | 辅助色：界面类作品、标签 |
| Lime | `#DDF35A` | 点缀色：高亮、插画类作品 |
| Ink | `#17151A` | 文字、深色区块 |
| Paper | `#FFF8F2` | 背景 |

## 换成自己的字体

把字体文件（推荐 .woff2）放进 `fonts/`，打开 `index.html`，找到 `以后换成你自己的字体` 那段注释，按说明去掉注释并改名字即可。
