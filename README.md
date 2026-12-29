# 打气工坊 · 个人小站

一个能上手玩的个人网站：访客进来先拖动打气泵把轮胎打到 100 PSI，
再往下逛「关于我 / 在做的事 / 零碎角落」。不是简历，是一件小玩具。

## 怎么改内容

所有文案都在 [`content.js`](content.js) 一个文件里，带【待填】的是占位，
替换成自己的文字即可，不用碰其他代码：

- `siteName` / `tagline`：站点名和首页小标签
- `about`：80 字自述
- `projects`：3–5 个项目卡片（标题、标签、一两句描述）
- `corner`：常用工具、最近在读的书、吐槽区
- `contact`：想公开的联系方式（不想公开就留空）

## 本地预览

纯静态站点，无构建步骤。任选一种：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

或直接双击 `index.html`（部分浏览器对本地文件有限制，推荐上面的方式）。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库（例如 `personal-site`），把本目录推上去。
2. 仓库 **Settings → Pages → Build and deployment**，
   Source 选 `Deploy from a branch`，Branch 选 `main` / `(root)`，保存。
3. 等一两分钟，访问 `https://<你的用户名>.github.io/personal-site/`。

## 结构

| 文件 | 作用 |
|---|---|
| `index.html` | 页面骨架（打气泵 SVG、四个区块） |
| `styles.css` | 工程图纸 × 工坊配色，手机优先 |
| `app.js` | 打气互动、彩蛋、滚动入场 |
| `content.js` | 全部文案，只改这个 |

## 设计约定

- 动效只用 `transform` / `opacity`，不卡不掉帧；尊重 `prefers-reduced-motion`。
- 无外部字体、无第三方脚本，打开即玩，国内网络也能秒开。
- 拖动、轻点、键盘（空格/回车/↓）都能打气。

<details>
<summary>彩蛋清单（剧透，慎点）</summary>

1. 一直打过头（接近 140 PSI）→ 爆胎，气放光重来。
2. 连点左上角 logo 5 次 → 切换蓝图模式。
3. 键盘敲 `pump`（或 ↑↑↓↓）→ 打气泵自己动起来。

</details>
