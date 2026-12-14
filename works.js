/*
  作品数据 —— 以后加作品只需要改这个文件。
  每个作品是一个 { ... }，按显示顺序排列（最上面的最先播放）。

  id      网址里用的名字，只用小写英文、数字和短横线，例如 "tide-museum"
  title   作品名
  year    年份
  type    "brand" 品牌 / "ui" 界面 / "ill" 插画 / "web" 交互网页
  client  客户或项目性质
  role    你负责的部分
  text    一两段介绍
  color   这个作品区域的背景色："orange" "lilac" "lime" "ink" "paper"
  cover   封面图路径，例如 "images/tide-museum/cover.jpg"；留空 "" 会用自动生成的图形
  images  作品区域里的更多图片，例如 ["images/tide-museum/01.jpg", "images/tide-museum/02.jpg"]
  link    （可选）作品的在线网址，会显示一个“打开作品”按钮

  下面全部是示例内容，换成你自己的作品即可。
*/
window.WORKS = [
  {
    id: "supernova",
    title: "SUPERNOVA · 毁灭之美",
    year: "2026",
    type: "web",
    client: "课程项目 · 外层空间主题",
    role: "概念 · 角色设计 · 数据可视化 · 实时 3D 网页",
    text: "一场只有超新星自己发光的走秀。19 颗真实超新星的光变曲线（CfA 超新星档案）化身原创外星人模特，沿一条不可逆的单行梯台走过：亮度、颜色和爆炸的那一刻都由数据决定。",
    color: "ink",
    cover: "images/supernova/cover.jpg",
    images: ["images/supernova/01.jpg", "images/supernova/02.jpg", "images/supernova/03.jpg"],
    link: "https://hyrcjdsb.github.io/supernova/"
  },
  {
    id: "tide-museum",
    title: "潮汐美术馆",
    year: "2026",
    type: "brand",
    client: "海边美术馆（示例）",
    role: "视觉识别 · 导视 · 海报",
    text: "以涨落的潮线为母题，做了标志、字体规范、导视和开馆海报。线条粗细随展期变化，每一季都有新的面貌。",
    color: "orange",
    cover: "",
    images: []
  },
  {
    id: "slow-app",
    title: "慢慢 App",
    year: "2026",
    type: "ui",
    client: "冥想计时产品（示例）",
    role: "产品设计 · 交互动效",
    text: "把计时器做成一圈圈扩散的呼吸环，减少数字带来的焦虑，让每天打开它这件事变轻松。",
    color: "lilac",
    cover: "",
    images: []
  },
  {
    id: "summer-fest",
    title: "夏至音乐节",
    year: "2025",
    type: "ill",
    client: "城市音乐节（示例）",
    role: "主视觉 · 周边",
    text: "一轮被切成条带的太阳，随演出时间从早到晚变色。主视觉延展到门票、手环和舞台背景。",
    color: "lime",
    cover: "",
    images: []
  },
  {
    id: "paper-books",
    title: "纸间书店",
    year: "2025",
    type: "brand",
    client: "独立书店（示例）",
    role: "品牌策略 · 标志 · 店招",
    text: "标志由两页翻开的书叠成，两种颜色分别代表新书与旧书。门店招牌、书签和会员卡统一使用这套语言。",
    color: "ink",
    cover: "",
    images: []
  },
  {
    id: "fieldnote",
    title: "Fieldnote 数据面板",
    year: "2024",
    type: "ui",
    client: "科研记录工具（示例）",
    role: "界面设计 · 设计系统",
    text: "为野外科研记录工具重做数据面板，并建立一套组件库，让设计和开发之间的交付更顺。",
    color: "paper",
    cover: "",
    images: []
  },
  {
    id: "little-cosmos",
    title: "小宇宙绘本",
    year: "2024",
    type: "ill",
    client: "儿童绘本（示例）",
    role: "绘本插画",
    text: "一本讲给五岁孩子听的星空绘本，32 页都用大块的颜色和简单的形状，让夜空也变得热闹。",
    color: "orange",
    cover: "",
    images: []
  }
];
