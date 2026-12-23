window.ENTRIES = [
  {
    "id": "misregistration",
    "cat": "graphics",
    "zh": "套印错位",
    "en": "Misregistration",
    "meaning": "两层本应套准的印版发生轻微位移，留下有方向的边缘。关键是还看得出原本该重合；任意叠两层霓虹光并不等同于套印。",
    "shortPrompt": "为实验音乐会 AFTERIMAGE 做一张网页首屏。视觉词：套印错位 / misregistration。使用 SVG。",
    "longPrompt": "为实验音乐会 AFTERIMAGE 做一张网页首屏。视觉词：套印错位 / misregistration。只用纸白、钴蓝和朱红两版油墨。让两色印版出现局部偏移，而黑色小字保持锐利。主形与标题共享一次错版，留下能辨认的叠印边缘。使用 SVG。",
    "observations": "短词版出现暗底与荧光色分离；加上油墨、纸色、局部位移和小字限制后，长词版变成浅底双色套印。两张都出现边缘错位，但只有后一张保留了单色小字。这个对照是一次生成，不是模型的一般规律。",
    "accent": "#173eae",
    "bg": "#fff6ea",
    "ink": "#202129",
    "model": "GPT-6.2 Astra",
    "demo": "demos/misregistration.html",
    "images": [
      {
        "src": "assets/misregistration-0.svg",
        "caption": "短词输出 · 屏幕色分离"
      },
      {
        "src": "assets/misregistration-1.svg",
        "caption": "详述输出 · 局部错版"
      },
      {
        "src": "assets/misregistration-2.svg",
        "caption": "部位研究 · 记录封套"
      }
    ],
    "themeCSS": ".entry-context .entry-title{text-shadow:2px 0 #eb4d2f,-2px 0 #2354a5;letter-spacing:-.04em}.entry-context .entry-en{font-weight:900;letter-spacing:-.035em}.entry-context .entry-mast{border-color:#23479b}.entry-context .sample-gallery{background-image:linear-gradient(97deg,transparent 99%,#e24e37 99%)}"
  },
  {
    "id": "contact-sheet",
    "cat": "graphics",
    "zh": "接触印样",
    "en": "Contact sheet",
    "meaning": "把一组底片以统一的小画幅排在同一张印相纸上。视觉上最重要的是一批连续的镜头和从中挑选的痕迹，而不只是方格。",
    "shortPrompt": "把空间摄影档案首页设计成接触印样。",
    "longPrompt": "把空间摄影档案做成一张可筛选的接触印样，不要做成圆角相册卡片。让同一建筑在连续编号的格子中出现不同取景：远景、局部、阴影。保留窄黑缝、底片边号与一处手写选片记号；选中时展开该帧，旁边仍看得见相邻底片。",
    "observations": "连续的取景差异比添加胶片边框更能让网格像一卷底片。预览里用绘制的空间剪影代替真实照片，目的是看取景与编排。",
    "accent": "#bddd37",
    "bg": "#181a18",
    "ink": "#f0f0dc",
    "model": "GPT-6.2 Astra",
    "demo": "demos/contact-sheet.html",
    "images": [
      {
        "src": "assets/contact-sheet-0.svg",
        "caption": "街角档案 · 九张连拍"
      },
      {
        "src": "assets/contact-sheet-1.svg",
        "caption": "螺旋楼梯 · 纵向底片"
      },
      {
        "src": "assets/contact-sheet-2.svg",
        "caption": "房间采样 · 选片笔迹"
      }
    ],
    "themeCSS": ".entry-context .entry-mast{border-block:1px solid #798072}.entry-context .entry-en{font-family:monospace;letter-spacing:.11em;text-transform:uppercase}.entry-context .sample-gallery{background:#141614;padding:12px;color:#eee9d6;gap:6px}"
  },
  {
    "id": "smear-frame",
    "cat": "motion",
    "zh": "拉伸中间帧",
    "en": "Smear frame",
    "meaning": "快速运动时，只在极短的中间帧拉长或复制形体，使眼睛读到运动方向。起点与终点仍是正常形状；它不是一直开着的模糊滤镜。",
    "shortPrompt": "给一个网页物件设计 smear frame 切换。",
    "longPrompt": "为实验打击乐剧场做一个横向传递的物件。点击触发后先蓄力，运动最快的中段沿路径拉长轮廓并留两三片紧贴的残影；落点恢复原轮廓，静止时没有拖尾。提供三种关键帧的定格，以便比较它和普通模糊。",
    "observations": "静帧无法显示持续时间，所以示例图分开展示动作瞬间，案例用按钮完整触发。拉长方向始终与移动方向相同，让短暂变形不被读成材质改变。",
    "accent": "#ff462a",
    "bg": "#14120f",
    "ink": "#fff2c8",
    "model": "GPT-6.2 Astra",
    "demo": "demos/smear-frame.html",
    "images": [
      {
        "src": "assets/smear-frame-0.svg",
        "caption": "羽梭 · 从静止到落点"
      },
      {
        "src": "assets/smear-frame-1.svg",
        "caption": "字形 · 掠过中线"
      },
      {
        "src": "assets/smear-frame-2.svg",
        "caption": "节拍 · 拉伸瞬间"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "overshoot",
    "cat": "motion",
    "zh": "越位回弹",
    "en": "Overshoot",
    "meaning": "物件先越过目标，再沿反方向回到目标。它描述的是轨迹而不是特定曲线：宽泛的「弹性」未必真的越过终点。",
    "shortPrompt": "让控件切换时带越位回弹。",
    "longPrompt": "为调音台做一个可切换的姿态指示器。清楚画出目标位置，让指针先加速越过目标，再用幅度更小的一次回摆停稳。把终点和越过的最远点区分开；提供无回弹的对照，不要让整个界面都摇晃。",
    "observations": "只看终点无法判断是否发生越位。案例保留目标刻线，并提供有无越位的切换。按下后看指针是否从目标的另一侧回来。",
    "accent": "#543bf2",
    "bg": "#eeeff8",
    "ink": "#282433",
    "model": "GPT-6.2 Astra",
    "demo": "demos/overshoot.html",
    "images": [
      {
        "src": "assets/overshoot-0.svg",
        "caption": "灯柱 · 超过目标线"
      },
      {
        "src": "assets/overshoot-1.svg",
        "caption": "轨迹 · 最远点与终点"
      },
      {
        "src": "assets/overshoot-2.svg",
        "caption": "转针 · 回摆前一刻"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "anisotropic-sheen",
    "cat": "material",
    "zh": "各向异性光泽",
    "en": "Anisotropic sheen",
    "meaning": "表面沿不同方向反射光的方式不同。拉丝金属、丝缎都可能出现方向性的高光；仅靠粉紫渐变不会自动获得这种质感。",
    "shortPrompt": "为纤维样本做有各向异性光泽的网页。",
    "longPrompt": "做一张斜纹丝缎的材质采样页。让高光是一条顺着纤维弯曲的窄带，并在带边过渡到相邻反光色。改变照明角度时，亮带沿褶皱滑动，但经线纹理仍固定在布面。不要用白色发光描边或全屏 bloom 来假装丝绸。",
    "observations": "通过渐变带、流向一致的纤维纹和可拖动光源演示方向性。它是二维 SVG 的视觉近似，不是基于物理的丝绸反射模型。",
    "accent": "#d06d69",
    "bg": "#1c1420",
    "ink": "#fbd4bc",
    "model": "GPT-6.2 Astra",
    "demo": "demos/anisotropic-sheen.html",
    "images": [
      {
        "src": "assets/anisotropic-sheen-0.svg",
        "caption": "玫瑰铜 · 横向经线"
      },
      {
        "src": "assets/anisotropic-sheen-1.svg",
        "caption": "墨青绸 · 侧光褶皱"
      },
      {
        "src": "assets/anisotropic-sheen-2.svg",
        "caption": "银缎 · 逆向亮带"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "stippling",
    "cat": "graphics",
    "zh": "点描",
    "en": "Stippling",
    "meaning": "用独立的小点表示明暗与体积。暗部依靠点的密度堆起来，亮部把纸白留出来；均匀铺上噪点只会得到颗粒感。",
    "shortPrompt": "用点描表现一件自然物的网页。",
    "longPrompt": "制作自然标本的点描研究页，只用一种墨色。点的尺寸大致固定，密度跟着体积和光照变化：亮面主动留白，阴影区积聚墨点。不要使用均匀噪点，不要先画灰色渐变再撒点；保留稀疏到几乎空白的边缘。",
    "observations": "三个矢量样张通过确定性散点和受光面筛选改变密度，没有铺底部灰渐变。放大可以看出每一个点。",
    "accent": "#ad602f",
    "bg": "#f7efd8",
    "ink": "#382f28",
    "model": "GPT-6.2 Astra",
    "demo": "demos/stippling.html",
    "images": [
      {
        "src": "assets/stippling-0.svg",
        "caption": "标本 01 · 向光卵石"
      },
      {
        "src": "assets/stippling-1.svg",
        "caption": "标本 02 · 双侧剖面"
      },
      {
        "src": "assets/stippling-2.svg",
        "caption": "标本 03 · 偏心凹面"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "hanging-punctuation",
    "cat": "type",
    "zh": "标点悬挂",
    "en": "Hanging punctuation",
    "meaning": "把开头或结尾的标点微微悬在文本块之外，让有视觉重量的文字对齐。需要调整的是光学边缘，不是把整段文章统一缩进。",
    "shortPrompt": "为访谈页面使用标点悬挂。",
    "longPrompt": "做一页编辑访谈。给正文画出明确的左侧光学边界，把段首引号单独定位在边界之外，让引号后的第一个汉字和下一行首字对齐。英文 pull quote 也示范一次。切换开关时，只改变引号和文字的对齐方式，字号和栏宽保持不变。",
    "observations": "在窄屏下直接依赖浏览器的标点悬挂属性不够可控。案例把段首引号拆成独立元素；此例演示段首，而不覆盖所有语言的行尾标点规则。",
    "accent": "#cd351e",
    "bg": "#f8f4e9",
    "ink": "#22201f",
    "model": "GPT-6.2 Astra",
    "demo": "demos/hanging-punctuation.html",
    "images": [
      {
        "src": "assets/hanging-punctuation-0.svg",
        "caption": "采访引文 · 中文左悬"
      },
      {
        "src": "assets/hanging-punctuation-1.svg",
        "caption": "短句 · 英文光学边缘"
      },
      {
        "src": "assets/hanging-punctuation-2.svg",
        "caption": "校对页 · 基线对照"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "concrete-poetry",
    "cat": "type",
    "zh": "具象诗排版",
    "en": "Concrete poetry",
    "meaning": "用文字自身的排列构成可见的形状，让阅读路径成为意义的一部分。不是先画一个图标，再把一段字放在旁边。",
    "shortPrompt": "用具象诗排版做一个声音档案页。",
    "longPrompt": "让声音档案首页由文字本身构成回声的空间。不同字号的短语沿弧线分层排列，向远处逐渐缩短，留出一个清楚的负形；不要叠加独立的喇叭图标。提供线性阅读选项，以免读者只能从图形猜内容。",
    "observations": "预览用环、阶梯和往复路径比较三种阅读方向。交互案例能在线性阅读和图形阅读间切换，文本内容不变。",
    "accent": "#346860",
    "bg": "#eaf3e9",
    "ink": "#12342d",
    "model": "GPT-6.2 Astra",
    "demo": "demos/concrete-poetry.html",
    "images": [
      {
        "src": "assets/concrete-poetry-0.svg",
        "caption": "循环 · 回音相遇"
      },
      {
        "src": "assets/concrete-poetry-1.svg",
        "caption": "阶梯 · 音量衰减"
      },
      {
        "src": "assets/concrete-poetry-2.svg",
        "caption": "径流 · 缓慢折返"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "split-flap",
    "cat": "component",
    "zh": "翻片显示器",
    "en": "Split-flap display",
    "meaning": "每个字格沿水平轴拆成上下半片，通过轮换叶片更新文字。关键是转轴、半片遮挡和字格独立切换，而不是把整个元素做一次翻面。",
    "shortPrompt": "做一个会翻片的目的地选择组件。",
    "longPrompt": "构建一行机械翻片目的地显示器。每一格中央留细窄铰缝，上下片能独立遮住旧字；更换目的地时只驱动发生变化的字格，稍稍错开启动时间。提供可点击的目的地选项、清晰的最终文字与减少动效版本。",
    "observations": "每个字符有自己的转片过程；案例选站后才能看到进入下一状态。字格上下两片的接缝永久保留，和普通 3D 翻牌有所区别。",
    "accent": "#ffb232",
    "bg": "#202124",
    "ink": "#efe9d5",
    "model": "GPT-6.2 Astra",
    "demo": "demos/split-flap.html",
    "images": [
      {
        "src": "assets/split-flap-0.svg",
        "caption": "站台 · 五格报站"
      },
      {
        "src": "assets/split-flap-1.svg",
        "caption": "播出室 · 频率字牌"
      },
      {
        "src": "assets/split-flap-2.svg",
        "caption": "剧院 · 即将开场"
      }
    ],
    "themeCSS": ""
  },
  {
    "id": "detent-slider",
    "cat": "component",
    "zh": "档位滑轨",
    "en": "Detented slider",
    "meaning": "滑轨的手柄会对准一组离散档位。档位有可辨认的间隔和固定状态，不是把任意连续值四舍五入后写在旁边。",
    "shortPrompt": "做一条有机械档位感的设置滑轨。",
    "longPrompt": "把档位切换做成一条横向滑轨，有六个可见槽口和一个厚实的拇指柄。拖动时就近吸附，键盘左右键一次只换一档；把档位标号与当前状态写清楚。不要用彩虹渐变来暗示连续数值，不要在视觉上保留无效中间位置。",
    "observations": "滑块使用明确的整数步进，触摸、鼠标和方向键控制同一个状态；档位与所选文字联动。屏幕上的「段落感」不等同于硬件触觉反馈。",
    "accent": "#a23728",
    "bg": "#ece6d9",
    "ink": "#25211f",
    "model": "GPT-6.2 Astra",
    "demo": "demos/detent-slider.html",
    "images": [
      {
        "src": "assets/detent-slider-0.svg",
        "caption": "光圈盘 · 六个档位"
      },
      {
        "src": "assets/detent-slider-1.svg",
        "caption": "监听台 · 离散输入"
      },
      {
        "src": "assets/detent-slider-2.svg",
        "caption": "冲印室 · 曝光档"
      }
    ],
    "themeCSS": ""
  }
];
