# 写信 (Letter)

写信（Letter）的静态网站，发布在 https://letter.zenmind.club 。

一个安静写信的地方：选一张纸，用 Markdown 写一封信，导出为 Markdown、PNG 或 PDF。参考了 Letterfield 和 Platen — Paper & Ink。

`index.html`、`app.js`、`export.js`、`textures.js`、`decor.js`、`heads.js`、`sound.js`、`vendor/` 和 `fonts/` 都放在仓库根目录，要保持在一起。没有构建步骤，Cloudflare Pages 直接发布这些静态文件；本地用 file:// 打开也能写，但导出图片时字体可能嵌不进去，部署到网站上就正常。

- 视觉与排版规矩：`DESIGN.md`
- 信件只存在浏览器的 localStorage 里（键名 `letter.v1.docs`），不上传。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 界面和样式；`#paper-css` 那段是纸面排版样式，导出图片时会整段带走 |
| `app.js` | 纸张、尺寸、字体、Markdown 渲染、分页、信件夹、编辑快捷键 |
| `textures.js` | 纸张材质纹理（程序生成） |
| `decor.js` | 纸面装饰：草木、百合、梅花、大海、山脉、穆夏 |
| `heads.js` | 打字机导轨和 8 款艺术家风格字头 |
| `sound.js` | 打字声（Web Audio 合成） |
| `export.js` | 导出 Markdown / PNG（每页或长图）/ PDF（图像版）/ 打印（文字版 PDF） |
| `vendor/marked.min.js` | Markdown 解析（marked v18，MIT） |
| `fonts/` | 字体文件，和 Poster 同一套，外加 Lora、Crimson Text、Anonymous Pro |
| `_headers` | Cloudflare Pages 缓存设置（字体长期缓存） |

## 字体授权

思源宋体 / 思源黑体、霞鹜文楷、站酷小薇 / 站酷快乐 / 站酷庆科黄油体、Caveat、Lora、Crimson Text、Anonymous Pro、EB Garamond、Playfair Display 均为 SIL Open Font License；Special Elite 为 Apache License 2.0；悠哉字体、小赖字体同为 OFL 授权的开源字体。授权文本见 `fonts/OFL-*.txt`。

V4.8 新增（文件由「中文网字计划」npm 包 @chinese-fonts/* 的分片合并、按常用 7000 字子集化；英文来自 google/fonts）：
- SIL OFL：得意黑 Smiley Sans、寒蝉全圆体、猫啃网糖圆体、玄冬楷书、Courier Prime、Cormorant Garamond、Libre Baskerville、Dancing Script
- 作者声明免费商用（非 OFL，正式商用前请再核对官方授权页）：优设标题黑（优设网）

部署：推送到 `main` 后 Cloudflare Pages 自动发布。


## 中英文界面（V5.2）

- 文案在 `lang/zh.json`（全部中文文案清单）和 `lang/en.json`（英文）。键就是中文原文，值是英文；带 `{}` 的是模板，`{}` 按顺序填入数字、名字等。
- `i18n.js` 最先载入：默认中文（`localStorage` 的 `letter-lang` 记住手动选择的语言），再用 MutationObserver 把页面上和后来动态生成的文字、`title`/`placeholder`/`aria-label` 换成当前语言。HTML 和代码里照常写中文，不需要两套页面。
- 代码里拼接出来的提示用 `t('已导出 {} 页', n)`。
- 新加界面文字时：在 `lang/en.json` 加一行「中文: English」，`lang/zh.json` 加一行「中文: 中文」。漏了的话界面只会显示中文，不会出错。
- 不翻译：信的正文、标题、信件夹里的信名和摘要、大纲里的段落、灵感题目（题目有自己的中 / 英题库）。
- 想加第三种语言：复制 `en.json` 改名（比如 `ja.json`），翻译右边的值，再把 `i18n.js` 里的语言列表和右上角按钮加上。


## 桌面版更新提示

`update.js`：桌面版（Pake）打包时 workflow 用 `--inject` 写入 `window.LETTER_DESKTOP_BUILD = <run number>`。网页检测到 Pake（`pakeConfig` / `pakeToast` 等）后，半天查一次 GitHub Releases 最新的 `desktop-<N>`，比自己的编号新就在左下角提示下载；更早没有编号的安装包算 0。普通浏览器里不发请求。


## 本机字体
字体面板最下面「＋ 本机字体…」：导入自己电脑上的 TTF / OTF / WOFF 字体，只存在这个浏览器里（IndexedDB `zm-local-fonts`），不上传、不进仓库，适合只能自己用的商业字体。导出 PNG / PDF 时会把它嵌进去。换电脑或浏览器要重新导入；在 xhs、poster 也要各导入一次。代码：`localfonts.js`（三个工具同一份）。


## 手机简版（m.html）

手机打开 letter.zenmind.club 会自动进入简版 `m.html`；底部「我的信」里可以切换到完整版（`index.html?full`，这次打开期间有效）。
- 整屏一张纸，打开就写；键盘弹出时，正在写的那一行停在键盘上方
- 顶部三个按钮：纸（9 款纸 + 线格）、字（6 款字体、墨色、字号、打字声）、分享（生成 1080 宽的图片，可分享 / 存相册、复制、下载）
- 左上角「写信」：我的信（多封、新建、删除）
- 信只存在这台手机的浏览器里（localStorage `letter-m`），和电脑版不互通
- 可以装到手机桌面（PWA）：`m.webmanifest` 应用清单 + `sw-m.js` 离线缓存（只缓存简版用到的页面、脚本和 6 款字体）；装好后全屏打开，没网也能写
- 文件：`m.html`（页面和逻辑）、`m-md.js`（导出图片时的排版，和 xhs 同一份）；纸纹、打字声、色卡沿用 `textures.js`、`sound.js`、`colorpick.js`
