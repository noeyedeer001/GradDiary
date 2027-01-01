# 给 404 写一个故事

故事可以从一个细节开始。譬如离校前整理公用电脑，发现师兄留下一个叫「先看我」的文件。打开以后，里面只有一行字。「别动桌面上的新建文件夹。」

你会先翻旧记录，还是约师兄远程认领？几周后，轮到你交接了。

[写下你的版本](https://github.com/noeyedeer001/GradDiary/issues/new?template=story.md)。请隐去单位、姓名、未发表数据和项目细节。避免羞辱特定群体或美化学术不端。公开 Issue 会显示你的 GitHub 账号。提交素材时请说明创作来源和授权范围。

## 从源码运行

用浏览器打开 `src/index.html` 可调试游戏，保留完整目录结构。使用 Node.js 22 或更新版本，在根目录执行以下命令，常规构建与测试不依赖第三方包。

```sh
node bundle.cjs
node tests/run.cjs
node tests/standalone.cjs
node tests/showcase.cjs
```

| 位置 | 用途 |
| --- | --- |
| `src/game.js`、`src/research.js` | 周结算、研究、投稿与评审 |
| `src/chat.js`、`src/legacy.js` | 群聊约定和研三纪念任务 |
| `src/screens.js`、`src/ui.js`、`src/play.js` | 界面、交互与输入 |
| `src/vault.js` | 存档、备份、导出 |
| `src/story.js`、`data/` | 事件、路线、导师与成就 |
| `docs/assets/` | 游戏与项目介绍页共用的两张原画 |
| `src/about.html` | 项目介绍页模板，构建时读取第一条群聊与六条路线 |
| `docs/index.html`、`docs/about.html` | 构建生成的离线游戏和互动介绍页 |

修改源码后请重新构建并提交生成结果。提交前复查存档兼容、键盘操作、小屏布局和导出。请勿提交个人进度、调试日志和测试截图。浏览器检查使用 Playwright，具体命令见[工作流](.github/workflows/game.yml)。

## 静态部署

发布目录为 `docs/`。GitHub Pages 的分支部署使用 `main` 下的 `/docs`，游戏入口在根路径，项目介绍页为 `about.html`。如部署到其他账号或路径，请替换仓库链接和社交分享图地址。部署与测试分别运行，建议在分支完成检查后再合并。
