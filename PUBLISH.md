# 在 GitHub 展示《云灯》

这份是环境音展示版。GitHub Pages 会公开 docs 里的内容，公开仓库还会展示全部源码。上传前请确认所用素材的展示许可。

## 上传仓库

1. 在 GitHub 创建空仓库。建议英文名 forget-it-cloudlight，保留默认分支 main。
2. 解压 ZIP，在能看到 README.md 与 docs 的那一层，选中其中的文件和文件夹，拖入仓库的 **uploading an existing file** 或 **Add file → Upload files** 页面。保留子目录结构。使用本地 Git 的话，直接从这一层推送即可。
3. 提交后检查仓库首页能否显示动图，顶层应包含 **README.md、docs、source、tools 和 train.gif**。如果只有一个 ZIP 或多套了一层项目目录，请先把上述内容放到仓库顶层。

## 开启网站

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment** 下，把 **Source** 选为 **Deploy from a branch**。
3. 选择 **main** 分支，再选择 **/docs** 文件夹，点击 **Save**。如果实际默认分支有不同名字，选择包含作品的那个分支。
4. 等待部署完成。在 Pages 设置中点击 **Visit site**，把实际网址填到仓库右侧 **About → Website**。访客可以从仓库直接进入作品。详见 [GitHub Pages 官方发布指南](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

发布后打开首页，先试播云海片段，再切到第四幕并点击时间。播放器应定位在约 01:53，点播放后开始运镜。仓库的文件浏览页面显示 HTML 源码属于正常情况，实际页面从 Pages 网址打开。

## 后续更新

- 只改介绍或样式时，提交 docs 中的相应文件即可。修改三维代码后，按 [README](README.md) 的步骤构建，并提交更新后的交互版。
- 当前所有文件都小于 [GitHub 网页上传的单文件上限](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)。不要把本地的 node_modules、review、原始 MP4 母版或其他 ZIP 加入仓库。
- 首页使用相对路径，支持项目子目录和自定义域名。运行时无需 CDN、后端服务、令牌或第三方统计服务。
