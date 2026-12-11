# 逐拍成片 · Beat-Synced Canvas Film

> 用代码逐帧画一部宣传片，并且每一刀都切在鼓点上。

这是一个 [Qoder](https://qoder.com) Skill，也是一套可直接运行的视频生产工程。仓库里的 43 秒宝鸡文理学院宣传片没有打开任何剪辑软件：1290 帧全部由 Canvas 逐帧绘制，JPEG 管道交给 FFmpeg 编码；镜头边界、字卡切换、推镜峰值全部落在 120 BPM 的 `15k+2` 帧网格上。

<p align="center">
  <img src="screenshots/01-opener.jpg" width="49%" alt="一镜到底：地球 → 高新校区街图" />
  <img src="screenshots/02-identity.jpg" width="49%" alt="校名十六闪：每拍四张纸卡" />
</p>
<p align="center">
  <img src="screenshots/03-galaxy.jpg" width="49%" alt="学院星图：四分之一拍点亮一个学院" />
  <img src="screenshots/04-research.jpg" width="49%" alt="研究页：图层逐层拖出" />
</p>
<p align="center">
  <img src="screenshots/05-titanium.jpg" width="49%" alt="钛盘：34 片叶片逐片装齐" />
  <img src="screenshots/06-seal.jpg" width="49%" alt="校徽：半拍一笔描完" />
</p>

## 它解决什么问题

做卡点宣传片通常靠剪辑软件对拍，改一帧就要重剪一遍。这里换一种做法：

- **确定性**：画面是帧号的纯函数，`drawFrame(f)` 只依赖 `f` 和预计算状态；渲染一万次结果一致。
- **同一份代码**：浏览器预览、关键帧导出、成片渲染跑的是同一套 `content.js + film.js`，所见即所得。
- **网格化节奏**：先测鼓点相位 `N`，所有切点用 `15k+N` 表达，改音乐只需重排一张表。
- **可验证**：自带单帧闪扫描、联系表、成片抽帧脚本，交付前按帧检查，而不是靠眼睛。

## 快速开始

### 方式一：作为 Qoder Skill 使用

```bash
git clone https://github.com/geo-bjwlxylkj/beat-synced-canvas-film.git \
  ~/.qoder-cn/skills/beat-synced-canvas-film
```

在 Qoder 中执行 `/skills reload`，然后 `/beat-synced-canvas-film`。也可以把整个目录复制到任意项目的 `.qoder/skills/` 下。

### 方式二：直接跑模板

```bash
cp -r assets/template ~/my-film && cd ~/my-film
npm install                    # @napi-rs/canvas
node /path/to/beat-synced-canvas-film/scripts/render.cjs --film . --out out/demo.mp4
```

得到 180 帧 / 6.00 秒 / 1920×1080 的演示片。浏览器预览：在该目录运行 `python -m http.server 8000`，打开 `http://localhost:8000/` 拖动检查。

带音轨导出：

```bash
node scripts/render.cjs --film . --out out/film.mp4 \
  --audio assets/music.m4a --audio-offset-ms 21 --fade-out 41.75,1.23
```

## 目录

```
.
├── SKILL.md                  # Skill 正文：原则、流程、坑位清单
├── assets/template/          # 可运行模板（180 帧演示）
│   ├── content.js            # 镜头表 SHOTS + 文案 COPY
│   ├── film.js               # 三个场景函数 + drawFrame 调度
│   └── index.html            # 浏览器逐帧预览
├── scripts/
│   ├── render.cjs            # 成片 / 区间 / 关键帧导出，可选音轨混流
│   ├── beats.cjs             # PCM → 鼓点帧 + 网格相位
│   ├── flash.cjs             # 单帧闪 / 硬切 / 暗帧扫描
│   ├── contact.cjs           # 关键帧联系表
│   └── spot.cjs              # 从成片精确抽取指定帧
├── references/
│   ├── pipeline.md           # 坐标、对数缩放、编码参数、音频对齐
│   ├── motion-cookbook.md    # 12 类踩拍动效配方
│   └── case-bwu/             # 43 秒案例：film.js / geo.js / content.js / 分镜表
└── screenshots/              # 本片截帧（流程演示）
```

## 制作流程

1. **定拍**：`ffmpeg -i track.m4a -ac 1 -ar 48000 -f s16le track.raw`，再跑 `beats.cjs`，得到网格 `15k+2` 这类相位。
2. **写分镜表**：每行是时间、帧区间、镜头名、逐帧动作；右边界必须是下一镜首帧。
3. **落到 `content.js`**：`SHOTS`、`TOTAL_FRAMES` 与文案。
4. **写场景函数**：一个镜头一个函数，统一走 `drawFrame` 调度；动效从 cookbook 里取。
5. **浏览器预览**：逐拍拖动，先抓空帧、溢出、豆腐字。
6. **导出**：全片或指定帧；音轨偏移用 `adelay` 补偿，不改编排。
7. **逐帧验收**：`flash.cjs` 无单帧闪，`spot.cjs` 抽帧内容正确，`ffmpeg -i` 元数据精确。

## 逐帧 QA

```bash
node scripts/flash.cjs out.mp4 --cuts 77,92,107,122,137
node scripts/spot.cjs out.mp4 out/spot 0 77 137 179
node scripts/render.cjs --film . --stills out/stills --frames 0,77,92,132,179
node scripts/contact.cjs out/stills out/contact.jpg
```

判定标准：单帧闪必须为 `none`；每个切点的相邻差符合设计；抽帧内容与分镜一致；成片时长 = 帧数 / 30。

## 43 秒案例

`references/case-bwu/` 是本片的完整源码：17 个镜头、1290 帧、`15k+2` 网格。包含一镜到底的 430→2,000,000 px 对数缩放、十六闪、星图散点、下拉换页、34 片钛叶装配与半拍描边的校徽收尾。分镜与卡点表见 `storyboard-beat-grid.md`。

学校照片、校徽、书法校名与音乐有版权，**未随仓库分发**；`case-bwu/ASSETS.md` 列出了精确文件名，补齐素材即可 1:1 还原。截图仅用于展示流程。

## 环境

- Node.js 18+，`@napi-rs/canvas`（模板内 `package.json` 已声明）
- FFmpeg：在 PATH 中，或用 `FFMPEG_PATH` 指向可执行文件
- 中文字体：Windows 自带微软雅黑即可；Linux 建议安装 Noto Sans SC / Noto Serif SC
- 一个已踩过的坑：`type()` 用等宽字体，只能写 ASCII；中文必须走 `txt(..., sans|serif)`

## 许可

代码与文档用于学习与二次创作。案例中的院校素材与音乐版权归原权利人，仓库不包含这些文件。
