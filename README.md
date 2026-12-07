# 夜牌

个人用的塔罗抽牌应用。纯移动端 App 风格、完全离线、数据只存在本机，不上传任何内容。

## 怎么打开

1. 直接双击 `index.html`，任何现代浏览器都能跑（不需要服务器、不需要构建）。
2. 想装到手机桌面（PWA 离线缓存需要 http 环境）：
   - 本地：在目录里跑 `python3 -m http.server 8080`，手机连同一个 Wi-Fi 访问电脑 IP。
   - 线上：部署到 GitHub Pages（见下），首次加载后断网可用。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库（公开即可，如 `yepai`）。
2. 把本目录所有文件推上去：

   ```bash
   git init
   git add .
   git commit -m "夜牌 v0.2"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/yepai.git
   git push -u origin main
   ```

3. 仓库 → Settings → Pages → Source 选 `main` 分支、`/ (root)`，保存。
4. 一分钟后访问 `https://<你的用户名>.github.io/yepai/`，手机浏览器打开后「添加到主屏幕」即可当 App 用。

## 目录

```
index.html                 唯一页面外壳
manifest.webmanifest       PWA 配置（竖屏、独立窗口）
sw.js                      离线缓存
assets/icon.svg            应用图标
assets/css/app.css         全部样式（设计变量在 :root）
assets/js/icons.js         线性图标集（24px / 线宽 1.5）
assets/js/data/cards.js    78 张牌元数据 + 韦特对应
assets/js/data/r-major.js  大阿卡纳 22 张解读
assets/js/data/r-wands.js  权杖 14 张解读
assets/js/data/r-cups.js   圣杯 14 张解读
assets/js/data/r-swords.js 宝剑 14 张解读
assets/js/data/r-pents.js  星币 14 张解读
assets/js/data/readings.js 合并层：把上面五份合成 READINGS
assets/js/faces.js         卡面生成（自定义图 / 韦特皮肤 / 符号皮肤）
assets/js/customfaces.js   本机自定义卡面（IndexedDB 存图）
assets/js/store.js         本地存储、每日一签、备份
assets/js/spreads.js       牌阵结构与预置
assets/js/draw.js          抽牌引擎（洗牌、选中、飞牌、翻面）
assets/js/app.js           路由与各页面
```

## 已经能用的

- **开屏动画页**：星点渐现 → 牌面翻出「星星」→ 点「进入夜牌」才进主界面
- **首页**：极简。左上品牌与日期，右上常驻「每日一签」书签挂件（图标 + 文字，不折叠），中央牌堆点击进入牌阵选择
- **底部三栏**：首页 / 历史 / 我的，后续新增牌阵都收纳在「选择牌阵」页里
- **解读文案**：78 张全部写完，每张正逆位各一段 + 一句建议
- **韦特原版对应**：结果页、牌义词典、每日一签里每张牌都标注「韦特原版」对应行（如 战车 · The Chariot · 大阿卡纳 VII）
- **牌阵**：无牌阵（1–10 张可调）、单张、三张、身心灵、二选一（5 张：现状 / A 路径 / A 结果 / B 路径 / B 结果）
- **抽牌**：洗牌 → 点选（抬起放大、紫色投影、其余压暗）→ 再点落位 → 飞入牌位 → 翻面 → 正逆位
- **结果页**：逐张解读、关键词、建议、韦特对应行、整体气韵、复制文字、再抽一次
- **历史**：按月分组的行式列表（不是多列）、搜索（问题 / 牌名 / 牌阵 / 日期）、长按删除、点开原样回放
- **我的**：逆位开关、音效、震动、卡面皮肤、牌义词典、自定义卡面、自定义牌阵、导出 / 导入 / 清空
- **自定义牌阵**：拖拽摆位、改名称与含义、增删牌位（1–12）、保存复用
- **每日一签**：按日期做种子，同一天永远同一张，零点刷新
- **自定义卡面**：78 张逐张换图，图存 IndexedDB，可单张恢复或全部恢复；优先级 自定义图 > 韦特图包 > 符号

## 牌面图怎么放

**韦特原版 78 张牌面已经内置**（`assets/img/waite/`，默认皮肤就是韦特原版）。图片为公有领域的 1909 年 Rider-Waite 扫描，来源 [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards)，已压缩到 400px 宽（约 5.6 MB，首次打开时随 PWA 一起缓存）。

另外两种自定义方式仍然可用：

1. **换成自己的整包图**：图片按 `a00.jpg`、`w01.jpg` 这样的 id 命名，替换 `assets/img/waite/` 里的同名文件即可。
2. **单张换图**：「我的 → 自定义卡面」，点任意一张牌选本地图片，只存在这台设备上。想换回默认，点行尾的 ×。

单张自定义的优先级最高，所以某张牌换了图，它仍然是你的图。

## 改文案

解读文案在 `assets/js/data/r-*.js` 里，每张牌是 `[正位, 逆位, 正位建议, 逆位建议]` 四个字符串，改完刷新即可，`readings.js` 会自己合并。

## 数据

- 记录、设置、自定义牌阵都存在 `localStorage`（键前缀 `yepai.v1.`），清缓存或换设备会丢。
- 「我的 → 导出备份」会下载一个 JSON，换设备时用「导入备份」恢复。
- 音效用 Web Audio 现场合成，不加载任何音频文件；震动走 `navigator.vibrate`，iOS 不支持，只保留视觉反馈。

## 设计约定

改动界面时守住这几条，不然会跑偏：

- 浅色蓝紫梦幻底，径向极光渐层做氛围，卡片纯白，不做毛玻璃。
- 圆角：卡片 12、按钮与输入 10、标签 6。按钮可以胶囊，标签不出现胶囊。
- 图标全部线性、单色、24px、线宽 1.5，不用渐变和拟物。
- 数据一律行式列表（一行一条），不用多列网格。
- 全站只有一个实心主按钮，其余是文字按钮。
- 间距 8pt 栅格，页边距 20，行高 ≥ 44 的可点区域。
