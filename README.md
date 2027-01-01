<h1 align="center">最后一班车 · 2027</h1>
<p align="center"><em>The Last Train</em>　·　60 秒　·　九个镜头　·　Three.js / WebGL 2</p>

<p align="center">
  <a href="https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/the-last-train.html"><strong>下载离线短片</strong></a>　·　
  <a href="https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/the-last-train.mp4"><strong>下载 1080p 视频</strong></a>　·　
  <a href="https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/snow-globe.html"><strong>下载互动雪景球</strong></a>
</p>

<p align="center">
  <a href="https://github.com/hackof17/the-last-train-2027/releases/tag/v1.0.0"><img src="docs/preview.webp" width="880" alt="《最后一班车》无声预告。列车驶过雪夜的石桥，女孩提灯等在站台上，烟花照亮钟楼。"></a>
</p>

> 这一年，爸爸都在电话里跟我说晚安。<br>
> 可我想把第一句「新年快乐」当面说给他听。

12 月 31 日，冬雪站。一个戴红帽子的小女孩提着灯笼，等着这一年最后一班车。离零点只剩一分钟了。

浏览器在这一分钟里实时绘制列车、站台和人物。钟声过后，整座小镇收进一只玻璃雪景球。打开配套的互动贺卡，你还可以把小镇转到另一面，再为它放一场烟花。

## 观看与互动

从 [Releases](https://github.com/hackof17/the-last-train-2027/releases/latest) 下载任意一份成品即可观看，无需安装开发工具。上方动图是约 10 秒的无声剪辑。

| 文件 | 怎么看 |
| --- | --- |
| [the-last-train.html](https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/the-last-train.html) | 用支持 WebGL 2 的浏览器打开，横竖屏均可。短片自动静音播放，点击右上角开启配乐与环境音，对白以中文字幕呈现。 |
| [the-last-train.mp4](https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/the-last-train.mp4) | 带声音的横屏成片，1920 × 1080，24 fps。适合投屏、分享或在不支持 WebGL 2 的设备上播放。 |
| [snow-globe.html](https://github.com/hackof17/the-last-train-2027/releases/download/v1.0.0/snow-globe.html) | 拖动旋转雪景球，轻点球体扬起雪花，点击夜空放烟花。按下「绽放烟花」还能换一句祝福。 |

短片支持点击画面或按空格暂停与继续。拖动进度条可以跳到任意镜头，`←` / `→` 每次移动 5 秒，`M` 切换声音，`F` 切换全屏，`Home` 从头播放。

两个 HTML 都已内嵌脚本、字体与音轨，可断网打开。如果希望短片在无法启动 WebGL 2 时也能通过「播放视频版」打开 MP4，请把同一版的 HTML 和 MP4 保存在同一目录，并保留下载时的文件名。

## 本地运行

推荐使用 Node.js 22.12 或更高版本和 npm。

```sh
git clone https://github.com/hackof17/the-last-train-2027.git
cd the-last-train-2027
npm ci
npm run dev
```

开发服务器默认在 [localhost:5173](http://localhost:5173/) 播放短片，[card.html](http://localhost:5173/card.html) 打开互动贺卡。如果端口已被占用，以终端打印的地址为准。

## 画面是怎样生成的

每一帧都从时间 `t` 开始。程序先确定这一秒属于哪个镜头，再计算列车的位置、父女的动作和相机朝向。Three.js 绘制立体场景，Canvas 2D 合成远山、飘雪、烟花、光晕与字幕。这样，拖动进度条回到第 29 秒和直接导出第 29 秒，用的是同一套场景和动作。

| 想改什么 | 从这里入手 |
| --- | --- |
| 分镜、字幕与片尾祝福 | [film.js](src/film/film.js) 的 `cuts` 是镜头边界，`lines` 每行依次为开始秒数、结束秒数和台词。 |
| 相机与舞台 | [direction.js](src/film/direction.js) 控制运镜和灯光，[set.js](src/film/set.js) 安排站台、列车与人物走位。 |
| 人物与道具 | [actors.js](src/film/actors.js) 搭建父女的关节、衣帽、表情、灯笼和行李箱。 |
| 小镇与烟花 | [village.js](src/village.js)、[railway.js](src/railway.js)、[globe.js](src/globe.js) 搭建雪景球，[fireworks.js](src/fireworks.js) 控制烟花的形态与颜色。 |
| 播放器与音画同步 | [player.js](src/film/player.js) 管理播放、跳转和声音，[screen.css](src/film/screen.css) 定义控件样式。 |
| 贺卡上的祝福 | 在 [card.html](card.html) 修改首句，在 [main.js](src/main.js) 的 `blessings` 中添加后续祝福。 |

中文字体按作品用字做了子集化。添加新台词或祝福时，若出现缺字或字形不一致，请更新短片的 `assets/film.woff2` 或贺卡的 `assets/song.woff2`。

## 构建与导出

```sh
npm run build
npm run preview
```

- **静态托管**　发布整个 `dist/` 目录，入口为 `index.html` 和 `greeting/card.html`。如需为主入口提供视频备用链接，先将视频命名为 `最后一班车.mp4` 放在项目根目录，再执行构建。
- **单文件分发**　[打包脚本](scripts/portable.mjs) 生成 `dist/the-last-train.html` 和 `dist/greeting/snow-globe.html`，同时保留中文文件名版本 `最后一班车_新年短片.html` 和 `dist/greeting/互动雪景球.html`。

### 导出 MP4 或剧照

[渲染脚本](scripts/film-render.mjs) 使用 Playwright 驱动本机的 Google Chrome。导出视频还需要支持 `libx264` 的 FFmpeg，并确保终端能直接运行 `ffmpeg`。

```sh
# 生成 1920 × 1080 横屏版，会覆盖根目录已有的「最后一班车.mp4」
npm run export

# 另存为「竖屏版.mp4」
node scripts/film-render.mjs movie 1080x1920 竖屏版

# 将四张指定时刻的剧照保存到 output/film/
node scripts/film-render.mjs 3,16,29,48 1280x720 shot
```

视频按每秒 24 帧逐帧绘制，共 1,440 帧，再与 `assets/night-train.mp3` 合成。渲染耗时取决于设备性能。

## 许可与致谢

项目代码采用 [MIT 许可](LICENSE)。Three.js 使用 [MIT 许可](public/licenses/Three.js.txt)，[Noto Serif SC](public/licenses/Noto-Serif-SC.txt) 和 [Cormorant Garamond](public/licenses/Cormorant-Garamond.txt) 字体使用 SIL Open Font License 1.1。配乐与环境音由 Sound 生成，短片音轨混入了列车、钟声与烟花声。

<p align="center"><em>愿你想念的人，就在身边。</em></p>
