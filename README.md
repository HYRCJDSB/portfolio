# Yiran Portfolio

个人作品集网站：https://hyrcjdsb.github.io/portfolio/

## 文件结构

```
index.html   网页本身（版式、颜色、播放器）
works.js     作品数据 —— 加作品只改这个文件
images/      作品图片，每个作品一个文件夹，例如 images/tide-museum/cover.jpg
fonts/       以后放你自己设计的字体
```

## 加一个新作品

1. 在 `images/` 里新建一个文件夹，名字用小写英文，比如 `images/new-brand/`，把封面 `cover.jpg` 和其他图放进去。
   图片宽度 2000px 左右、单张 500KB 以内最好。
2. 打开 `works.js`，复制一个 `{ ... }`，改成新作品的信息，`cover` 填 `"images/new-brand/cover.jpg"`。
3. 保存后网站一两分钟内自动更新。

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
