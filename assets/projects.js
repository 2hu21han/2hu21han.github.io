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
    summary: "硕士毕业设计。一组用混凝土和青铜做的城市长椅与平台，我希望它们像路边的石头一样稳定、安静，放上几十年，让雨水和使用在表面留下痕迹。",
    description: "城市里很多公共座椅更像消耗品：材料薄，颜色鲜艳，坏了就整件换掉。它们不会慢慢变旧，也很难修，很少成为城市记忆的一部分。我想做的是另一种东西，像一块石头那样放在街上，不怕时间，把时间记下来。\n\n参考有两条线。粗野主义建筑（巴比肯屋村、马赛公寓、索尔克研究所）给了我体量、裸露的材料和光影；卡洛·斯卡帕给了我处理时间的方法。我从斯卡帕的作品里拆出四个可以重复使用的做法：退台、留缝、局部镶嵌、安排水的路径。退台的每一级既是一道阴影线，也是一条滴水线；不同材料之间留出阴影缝，各自老化，互不影响；贵重的材料只放在身体会碰到的地方；水槽和滴水决定雨水从哪里流过、在哪里留下痕迹。\n\n材料只用两种。基座和石块是凿毛混凝土，粗糙的表面会留住雨水的痕迹；薄的板和刀片状的部分用超高性能混凝土（UHPC），厚 60–70 mm；青铜只出现在身体接触或结构受力的位置，不上漆，常被摸到的地方会越磨越亮，其余部分慢慢变暗。\n\n系列一共六件：四张长椅（错层板、石块与刀板、穿孔板、半月石与刀板）和两个平台（37 根高度不同的方柱、一块被斜向劈开的倾斜石板）。最长的接近 5 米，同一套几何语言对应坐、靠、踩上去、躺下几种用法。每一件我都画了第 0 年、约 10 年、约 30 年三个状态：雨水沿坡面留下的痕迹越来越完整，青铜被坐过、摸过的地方变亮。这些年份是设计上的推演，不是材料实测。",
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
    summary: "一盏可以挂起来当射灯、放下来当台灯的灯。形态来自蜘蛛：它能站在地面上，也能倒挂在自己的丝上。",
    description: "在比较窄的工作台上，台灯的底座会占掉不少位置。如果灯能挂在桌子上方的绳子或横杆上，桌面就空出来了，光也可以从不同角度照下来。\n\n我在射灯的灯身上加了三条可以活动的金属腿，用转轴和灯身相连。挂起来的时候，三条腿向上收拢，夹住绳索一类的固定点；不用挂的时候，把腿张开放在桌上，就是一盏台灯。\n\n灯头可以旋转 270°，用来调整照射方向。灯身用铝，结实，也足够轻，挂在细绳上不会太吃力。草图阶段画得最多的是腿的弧度和关节的连接方式。",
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
    summary: "「新材料技术」课程的小组作业。我们找了几种会随时间变化的可降解材料，用它们颜色和形态的变化，告诉使用者已经过了多久。",
    description: "我们研究了三种材料。第一种是 Fujigoke，富士山脚下生长的苔藓冻干后包上一层橡胶涂层，不用浇水，不含化学染料，开封后大约一年会从绿色慢慢变黄。第二种是 Carraphane，从红藻里提取的海藻聚合物，可溶于水、可降解，能热封、热成型，也能注塑。第三种是叶片织物和叶片皮革，前者用针线把落叶缝合起来，后者把叶片清洁、软化、压平后在背面贴布加固。\n\n苔藓变黄的周期，和很多产品的「最佳使用期」差不多长。我们把它当成一种不用文字的时间标签，最后发展了三个方案。\n\n绿茶包装。绿茶在一年内品质最好，正好对应苔藓变色的时间。盒身用海藻聚合物，盒顶是一块苔藓，里面的茶包用绳子和贴纸捆在一起叠放。\n\n儿童存钱罐。造型借用橘子成熟的过程，苔藓变黄就表示「熟了」，孩子可以敲开底部，把硬币「收获」出来。投币口那一圈用海藻聚合物，用过一年后可以溶解或降解；罐子也可以留下来当收纳盒。\n\n面霜罐。护肤品常常还没用完就过期了。罐子内层用 Sulapac 的阻隔材料，一年失重 1.3%，低于化妆品包装通常接受的 3%；盖子覆盖苔藓，颜色变黄就提醒该用完了。\n\n三个方案都画了尺寸图。我在小组里负责建模和渲染。",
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
    summary: "景观设计课的小组作业。改造米兰布雷拉植物园的入口通道，让这条每天都有人匆匆走过的走廊，也能让人停下来。",
    description: "场地在 Via Fiori Oscuri，紧挨着布雷拉美术学院，由一个入口庭院和一条碎石铺地的走廊组成。走廊平均宽约 6 米、长约 109 米，比一般的过渡空间大得多。平时走这条路的，主要是去植物园的游客和去上课的学生。\n\n最初的方案是在走廊里放一列连续的混凝土拱，引导人流，也让爬藤植物攀附；庭院里放一座喷泉，作为水系的起点，水沿着一侧的水渠一路流向植物园。后来重新检视方案时，我们觉得喷泉放在学生经常经过和停留的庭院里用处有限，拱也太厚重，和水系不协调，于是改了两处。\n\n庭院里的喷泉换成了多级台阶式的水池，它是水渠的一部分，也可以坐下来吃午饭、聊天。水池的斜边和左侧墙面平行，给出一条清楚的视线方向。\n\n走廊前半段延续庭院的做法，用不靠墙的独立构件让水横穿过通道，不挡路；后半段把水渠直接做在一道矮墙上，连成一条完整的水路，把人一直带到植物园门口。到了入口，铺地方向反过来，两侧的绿地和铺装也左右对调，提示人已经从学院走进了植物园。\n\n石材铺地有规整的部分，也有故意打乱的部分，石缝里填上种植土，让草自己长出来。植物选的是适应米兰气候、好打理的品种，比如矮生海桐、粉花绣线菊、红瑞木和月桂，我们也画了这条路在春夏秋冬的样子。\n\n我在小组里负责建模、渲染和视频拍摄。",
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
    summary: "造型来自螳螂前肢的水龙头。几段金属肢节靠关节连在一起，弯出龙头的弧线，也能转到使用者顺手的角度。",
    description: "螳螂的前肢由几段硬的肢节组成，关节一折就能弯出很大的角度。我从这个结构开始画草图，先把肢节简化成一段段弯管，再试关节放在哪里、弯成什么样，慢慢推出现在的形态。\n\n有了关节，出水口可以转到使用者想要的位置，不用迁就固定的角度。\n\n结构上也借用了昆虫外骨骼的思路：水管和金属骨架是分开的两部分。骨架负责造型和转动，水走的是一根独立的软管，关节转动时软管跟着弯，不会被压扁。",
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
    summary: "平面设计课作业，课程主题是 Tabula Rasa，也就是清零、重新开始。我们的回应是：就算把一切擦掉，总有痕迹会留下来。项目从概念、海报一直做到展厅和声音。",
    description: "生活里到处是痕迹：纸上的折痕，墙上的划痕，身上的疤，还有远古生物留下的化石。它们看起来零碎、偶然，像被丢下的副产品，却记着时间、动作和消耗的过程。表面被刮掉以后，真的什么都不剩了吗？这是我们想讨论的问题。\n\n我们用骨骼、X 光片、划痕、胶带这些素材，表现长短不同的时间。化石是几百万年，X 光片里是一个人的一生，墙上的划痕和一截胶带也许只是几天前留下的。理论上参考了 Kathy Acker 关于身体的写作、Hanne Darboven 用数字和日期记录时间的作品，以及意大利激进设计中的「连续纪念碑」和 No-Stop City。\n\n海报把这些素材层层叠在一起，再盖上手抄的莎士比亚十四行诗和反复出现的「TRACCIA」（痕迹）字样。\n\n展厅是一个白色、安静的单间。文字、骨骼的形状、划痕、纸张的纹理和褪色的蓝色影像，像是从墙面里慢慢渗出来，墙本身变成了一层记录。房间中央放一张方形长凳，让人坐下来，慢慢看周围的痕迹。\n\n声音是另一层看不见的痕迹：铅笔划过纸面，揉纸，美工刀刻划，敲键盘，滚鼠标滚轮，对讲机的杂音，相机快门。这些都是创作时的日常动作。音频最后有一个声音说「I found you」，像是化石在说话，也像那些被埋起来、被忘掉的痕迹终于又被人发现。\n\n课程要求两人一组，概念、海报、展厅和声音主要由我完成。",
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
    summary: "一台 50 × 40 cm 的音箱。上面用几层亚克力板叠出山的轮廓，下面的 LED 随声音显示一条曲线，像山在水里的倒影。",
    description: "Riflesso Sonoro 在意大利语里是「声音的倒影」。我想在家里的桌面上放一小片山水：亚克力板切成山的形状，前后错开叠在一起，近山和远山就有了层次。\n\n山的轮廓画了十几版草图，从尖锐的折线到圆润的曲线都试过，最后选了现在这种起伏柔和、带一点卷曲的形状。\n\n箱体正面是一块打孔面板，后面有 3300 颗 LED，随音乐显示音调的起伏。这条曲线和上面的山形对应，就像山映在水面上。爆炸图里画出了内部的电路板、电池、两侧的扬声器单元和顶部的按键。",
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
    summary: "一根弯折的金属杆做成的落地灯，造型来自冬天荷塘里折弯低垂的枯荷。",
    description: "冬天的荷塘里，枯掉的荷梗会在某一处折弯，莲蓬垂下来。我很喜欢那个折角，草图从枯荷的照片和随手的线条开始，一点点把一枝荷梗画成一盏灯。\n\n灯身是一整根弯曲的不锈钢，底部盘成一圈作为底座，顶端在折弯处挂着灯头，像低垂的莲蓬。柔和的曲线来自植物，不锈钢让它看起来更现代。\n\n总高约 1.2 米，照明高度适合坐着的人。触摸开关做在折弯的位置，充电口藏在底座里。整盏灯没有活动关节，从头到脚是完整的一根线。",
    cover: "images/loptto-cover.jpg",
    images: ["images/loptto-01.jpg", "images/loptto-02.jpg", "images/loptto-03.jpg", "images/loptto-04.jpg", "images/loptto-05.jpg"],
    home: { col: 2, row: 3, w: 2, h: 3, tone: "#C9C3B6" }
  }
];

// 首页个人照片的桌面位置与大小，由本机排版工具保存。
window.HOME_PORTRAIT = { col: 13, row: 2, w: 1, h: 1 };
