// 作品内容只需修改本文件。图片路径相对于 portfolio-site/，留空显示占位块。
// home 为桌面网格坐标；w / h 是整数格数。新增作品请避开已有作品及图注。
// titleEn 是作品原名，鼠标悬停时显示在页面底部大字处。
window.PROJECTS = [
  {
    id: "rocce",
    title: "城市中的岩石",
    titleEn: "Le rocce nella città",
    category: "Urban Furniture",
    year: "2025–2026",
    role: "独立完成 · 硕士毕业设计",
    tools: ["Rhino", "Blender", "Figma", "Photoshop", "AutoCAD"],
    summary: "粗野主义城市家具：设计像岩石一样稳定、安静、持久的城市物件，不惧怕时间，而是记录时间。",
    description: "布雷拉美术学院产品设计二级学位毕业设计。\n一个系列六件物品：四张长椅和两个平台，使用同一套几何语言。\n只用两种材料：体量交给混凝土（凿毛混凝土与 UHPC），细节交给青铜。雨水和使用留下的痕迹被当作设计的一部分——体量留存，细节记录时间。",
    cover: "images/rocce-cover.jpg",
    images: ["images/rocce-01.jpg", "images/rocce-02.jpg", "images/rocce-03.jpg", "images/rocce-04.jpg", "images/rocce-05.jpg"],
    home: { col: 5, row: 3, w: 2, h: 2, tone: "#1C1C1B" }
  },
  {
    id: "arachne",
    title: "Arachne 蜘蛛灯",
    titleEn: "Arachne",
    category: "Lighting Design",
    year: "2024",
    role: "独立完成",
    tools: ["Rhino", "Blender", "KeyShot"],
    summary: "把射灯和台灯合二为一的灯具，灵感来自蜘蛛：可以站在平面上，也可以倒挂在自己的丝上。",
    description: "射灯上加了三条可活动的金属腿，能抓住绳索一类的固定点悬挂起来，作为射灯使用；不需要时放在桌上就是台灯。\n灯头可旋转 270°，灯身为铝制，结实而轻，适合挂在各种地方。",
    cover: "images/arachne-cover.jpg",
    images: ["images/arachne-01.jpg", "images/arachne-02.jpg", "images/arachne-03.jpg", "images/arachne-04.jpg", "images/arachne-05.jpg"],
    home: { col: 4, row: 2, w: 1, h: 1, tone: "#E4E4DE" }
  },
  {
    id: "biodegradabili",
    title: "可降解材料与时间",
    titleEn: "Biodegradabili",
    category: "Material Research",
    year: "2024–2025",
    role: "小组合作 · 负责建模与渲染",
    tools: ["Rhino", "Blender", "KeyShot"],
    summary: "研究带有时间特性的可降解材料，并把它们用在包装和产品上：让材料的变化来显示时间。",
    description: "布雷拉美术学院「新材料技术」课程作业。\n研究的材料包括富士苔藓（Fujigoke）、海藻聚合物（Carraphane）以及叶片皮革与织物。\n苔藓会随时间慢慢由绿变黄，方案用这种变色来提示保质期或「成熟」的时刻：儿童存钱罐、绿茶包装和面霜包装。",
    cover: "images/muschio-cover.jpg",
    images: ["images/muschio-01.jpg", "images/muschio-02.jpg", "images/muschio-03.jpg", "images/muschio-04.jpg", "images/muschio-05.jpg"],
    home: { col: 14, row: 3, w: 2, h: 1, tone: "#8F8F86" }
  },
  {
    id: "land-design",
    title: "布雷拉植物园入口景观",
    titleEn: "Via Fiori Oscuri",
    category: "Land Design",
    year: "2024–2025",
    role: "小组合作 · 负责建模、渲染与视频拍摄",
    tools: ["Rhino", "Blender", "AutoCAD", "KeyShot"],
    summary: "米兰市中心、布雷拉植物园入口的景观改造：把一条每天被人穿过的通道，变成可以停留的公共空间。",
    description: "布雷拉美术学院「Land Design」课程作业。场地在 Via Fiori Oscuri，紧邻美术学院，由一个入口庭院和一条狭长的碎石走廊组成。\n方案围绕铺地、视线引导和水的流动展开：裸土、石材与水渠之间的空间，加上能适应米兰四季的绿植。",
    cover: "images/land-cover.jpg",
    images: ["images/land-01.jpg", "images/land-02.jpg", "images/land-03.jpg", "images/land-04.jpg", "images/land-05.jpg"],
    home: { col: 11, row: 3, w: 2, h: 2, tone: "#D6D2C6" }
  },
  {
    id: "articolazione",
    title: "关节水龙头",
    titleEn: "L'Articolazione",
    category: "Product Design",
    year: "2024",
    role: "独立完成",
    tools: ["Rhino", "Blender", "KeyShot"],
    summary: "灵感来自昆虫肢体的水龙头：用关节的组合形成曲线，以仿生结构重新诠释水管的形态。",
    description: "关节让水龙头可以轻松转到使用者想要的角度。\n和昆虫的外骨骼一样，水管与金属骨架是分开的：里面是一根软管，关节转动时不会被压扁。",
    cover: "images/articolazione-cover.jpg",
    images: ["images/articolazione-01.jpg", "images/articolazione-02.jpg", "images/articolazione-03.jpg", "images/articolazione-04.jpg", "images/articolazione-05.jpg"],
    home: { col: 7, row: 5, w: 1, h: 1, tone: "#DADAD4" }
  },
  {
    id: "fossile",
    title: "化石",
    titleEn: "Fossile",
    category: "Graphic & Exhibition",
    year: "2025–2026",
    role: "小组课程作业 · 负责主要设计与制作",
    tools: ["Rhino", "Blender", "Photoshop", "KeyShot"],
    summary: "以「痕迹」为主题的平面与展览设计：从概念、海报，到展览空间与声音。",
    description: "布雷拉美术学院「Graphic Design」课程作业。\n用骨骼、X 光片、划痕、胶带等带着时间痕迹的素材，呈现不同长短的时间跨度。\n这些素材从平面延伸到空间，最终构成一个试验性的展厅。",
    cover: "images/fossile-cover.jpg",
    images: ["images/fossile-01.jpg", "images/fossile-02.jpg", "images/fossile-03.jpg", "images/fossile-04.jpg"],
    home: { col: 10, row: 5, w: 1, h: 1, tone: "#55524C" }
  },
  {
    id: "riflesso-sonoro",
    title: "声音的倒影",
    titleEn: "Riflesso Sonoro",
    category: "Product Design",
    year: "2024",
    role: "独立完成",
    tools: ["Rhino", "Blender", "Photoshop", "KeyShot"],
    summary: "一台 50 × 40 cm 的音箱：上方的亚克力层板叠成山的轮廓，底座的 LED 音频曲线是山在水中的倒影。",
    description: "音箱上部由多片亚克力板组成山形剪影，多层叠加出层层远山的效果。\n底座上 3300 颗 LED 显示的音调曲线，与山的轮廓相呼应，像山映在水里。用现代的设计，把一点自然山水带进家里。",
    cover: "images/riflesso-cover.jpg",
    images: ["images/riflesso-01.jpg", "images/riflesso-02.jpg", "images/riflesso-03.jpg", "images/riflesso-04.jpg", "images/riflesso-05.jpg"],
    home: { col: 8, row: 2, w: 2, h: 2, tone: "#B9B7B1" }
  },
  {
    id: "loptto",
    title: "Loptto 落地灯",
    titleEn: "Loptto",
    category: "Lighting Design",
    year: "2024",
    role: "独立完成",
    tools: ["Rhino", "Blender", "KeyShot"],
    summary: "灵感来自枯荷茎秆折弯的角度：柔和的线条是自然的美，不锈钢带来现代感。",
    description: "落地灯总高约 1.2 米，为坐着的人提供舒适的照明。\n触摸开关设在折弯处，充电口藏在底座里；整盏灯没有活动关节，保持形体的完整。",
    cover: "images/loptto-cover.jpg",
    images: ["images/loptto-01.jpg", "images/loptto-02.jpg", "images/loptto-03.jpg", "images/loptto-04.jpg", "images/loptto-05.jpg"],
    home: { col: 2, row: 3, w: 2, h: 3, tone: "#C9C3B6" }
  }
];

// 首页个人照片的桌面位置与大小，由本机排版工具保存。
window.HOME_PORTRAIT = { col: 13, row: 2, w: 1, h: 1 };
