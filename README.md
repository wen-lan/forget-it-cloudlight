<div align="center">

# forget it　｜　云灯

**雨夜吉祥寺与夜行电车**　　·　　CLOUDLIGHT

<img src="./train.gif" width="100%" alt="云海中的中央线列车驶向晚霞，城市灯火从云间露出">

**Three.js　 /　 WebGL 2　 /　 Web Audio**　　·　　03:19　　·　　24 个镜头

[在线体验](https://wen-lan.github.io/forget-it-cloudlight/)　·　[云海片段 MP4](docs/assets/cloudlight.mp4)　·　[创作提示词](prompts/README.md)　·　[制作手记](MAKING-OF.md)　·　[部署说明](PUBLISH.md)

</div>

雨滴沿车窗滑下，车站的灯牌被拉成一条细线。穿过吉祥寺的路口、夜里的便利店和弁天堂前的桥，下一站是云海。

这是一部受ロクデナシ《forget it》启发的非官方互动短片。展示版使用程序合成的雨声、车轮和电机声。原曲、歌词文本和专辑封面文件没有随仓库分发。

## 观看

- **在线**　打开[作品首页](https://wen-lan.github.io/forget-it-cloudlight/)，点击缩略图或按左右方向键切换五幕剧照，再点时间即可跳到对应镜头。
- **离线**　下载并解压项目，双击 `docs/index.html`。只想看 3D 作品时，单独复制 `docs/experience/index.html` 就能运行。
- **视频**　首页提供 27.87 秒的云海片段，1920 × 1080、60 fps。完整互动版需要 WebGL 2 和硬件加速，实际帧率取决于设备。在 3D 页面点击播放或按空格开始。

<p align="center">
  <img src="./docs/assets/night.jpg" width="49%" alt="雨中高架铁路与中央线列车">
  <img src="./docs/assets/crossing.jpg" width="49%" alt="斑马线、透明伞与雨夜倒影"><br>
  <img src="./docs/assets/window.jpg" width="49%" alt="车厢窗外的云海">
  <img src="./docs/assets/moon.jpg" width="49%" alt="湖岸的月亮、暮光和少女">
</p>

## 走进车厢

| 操作 | 效果 |
| --- | --- |
| 空格 / ← / → | 播放或暂停 / 后退或前进 5 秒 |
| 1 / 2 / 3 / 4 / 5 | 自动导演 / 车厢窗边 / 站台 / 车尾 / 自由探索 |
| 拖动鼠标、滚轮、WASD | 在自由探索视角中转动与移动 |
| C | 双语、仅日文、仅中文、关闭字幕 |
| H / F / M | 隐藏界面 / 全屏 / 静音 |

使用文件夹按钮或拖放文件。先导入本地音频，再导入 SRT 或 LRC 字幕。文件在本机处理。仓库保留了数字时间轴。导入匹配的双语时间轴时，反复段的 32 个起唱点会逐词显示。其他字幕按时间自动分组。

## 创作提示词

从[总提示词](prompts/README.md)开始，或把某个镜头的指令单独复制到自己的项目里。

| 想了解什么 | 从这里开始 |
| --- | --- |
| 为什么留下清晰的伞，却把女孩变成短横线？ | [创作原话选摘](prompts/ORIGINAL.md) |
| 从站台到云海，镜头怎么接？ | [24 镜分镜表与回看链接](prompts/DIRECTOR.md) |
| 怎样分工、修正穿帮并检查逐词字幕？ | [工作室分工与单项修订提示词](prompts/WORKSHOP.md) |

## 构建与测试

首页是静态文件，直接发布 `docs/` 即可。修改 3D 源码后，在仓库根目录使用 Node.js 18 或更高版本和 npm。测试还需要桌面 Google Chrome。

```sh
npm --prefix source/studio ci
npm --prefix source/studio run build
npm --prefix source/studio test
```

构建会生成 `docs/experience/index.html`。发布前将它和源码一起提交。测试会通过临时本地服务器模拟 GitHub Pages 的仓库子路径，验证移动布局、视频播放、进度跳转和返回操作。

| 路径 | 内容 |
| --- | --- |
| [docs](docs/) | 展示页、剧照、视频与可独立运行的交互版 |
| [source/studio/edition.js](source/studio/edition.js) | 24 段导演时间轴和手动机位 |
| [source/studio/film.js](source/studio/film.js) | 景深、辉光、云层合成和调色 |
| [source/studio/player.js](source/studio/player.js) | 音频分析、播放器和本地导入 |
| [source/studio/vertical.js](source/studio/vertical.js) | 日中竖排字幕、逐词动画与镜头避让 |
| [tools](tools/) | 合成环境声、从本地母版提取网页预览 |

## 鸣谢与使用

灵感来自ロクデナシ《点線》收录曲《forget it》，词曲、编曲为 Guiano。本项目与艺人及铁路运营方无隶属关系。请只导入自己有权使用的素材。

[`prompts/` 中的原创提示词文字](prompts/LICENSE.md)按 CC BY 4.0 共享。构建文件保留 Three.js 的 MIT 许可。字体子集附有[版权声明](source/studio/art/type-notice.txt)和 [SIL Open Font License](source/studio/art/type-OFL.txt)。本仓库未为其余素材或项目代码另行授予开源许可。
