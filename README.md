# 疯狂火锅 · Mad Hotpot

[直接开涮](https://sichaozhang1112.github.io/mad-hotpot/)　·　[地方锅物与器具图鉴](docs/guide/FLAVORS.md)　·　[下载单文件离线版](https://raw.githubusercontent.com/sichaozhang1112/mad-hotpot/main/docs/index.html)

一款用 Sprite Stacking 绘制的单人像素火锅游戏。从成都的第一卷肥牛开始，沿地图走过 12 座道馆，挑战 36 口锅，收集 108 颗星。

![成都麻辣火锅](docs/guide/images/chengdu.png)

## 第一次下筷

点「开涮」或按空格。先盯住左上角菜单里的肥牛卷。蓝条变绿时点它，接着夹青菜、花菇。越靠近最佳火候，得分越高。黄条仍能得分，夹生或煮老会断连击、扣分并损失两秒。

完成三项订单并达到计时器下方的分数就能三星过关。分数还差一点时，可以继续捞其他食材。三星解锁下一锅，星级和静音偏好保存在当前浏览器。不同设备、在线版和离线版各自存档。

| 操作 | 用途 |
| --- | --- |
| 鼠标点击或轻触 | 使用手中工具。触屏推荐横屏，轻触底部切换工具 |
| 1 筷子 | 夹取浮在汤面的食材 |
| 2 漏勺 | 托住沉底的食材五秒。大蟹要先托住再换筷子。遇到搅汤的鱼可以拍水驱鱼 |
| 3 汤勺 | 捞丸子、豆腐、水饺、蛋，或给冻住的食材浇热汤 |
| 右键或空格 | 对准食材，直接用一次漏勺 |
| Esc / M | 暂停或返回 / 切换声音 |

## 走一趟火锅地图

点击地图上的陆地，戴斗笠的旅人会走过去。点大建筑到访道馆，未解锁的锅也能看锅和翻图鉴。图鉴里的秒数专用于游戏计分。

![道馆地图](docs/guide/images/map.png)

| 北京 · 铜锅涮肉 | 天外 · 星河盛宴 |
| --- | --- |
| ![铜锅涮肉](docs/guide/images/beijing.png) | ![星河盛宴](docs/guide/images/galaxy.png) |

## 项目结构

| 目录 | 内容 |
| --- | --- |
| `src/game/` | 关卡菜单、火候、移动与计分 |
| `src/render/` | 像素食材、餐馆与界面，锅具单独放在 `pots/` |
| `src/map/` | 地图数据、地形、地标和旅人动画 |
| `assets/fonts/` | 字体和授权 |
| `scripts/`、`tests/` | 构建脚本和自动化测试 |
| `docs/` | GitHub Pages 发布页，`guide/` 存放图鉴和截图 |

## 运行和测试

双击 `docs/index.html` 即可离线游玩。开发时从项目根目录启动本地静态服务器即可加载未打包的 `index.html`。

```sh
npm ci
npm test
npm run build
npm run test:browser
```

浏览器测试使用本机 Chrome。GitHub Pages 从 main 分支的 `docs/` 发布。改动源文件后请重新构建，并一同提交 `docs/index.html`。

食材由水平像素切片逐层堆叠，绕共同轴旋转并随火候着色。音乐和音效用 Web Audio 合成。字体使用 [Fusion Pixel](assets/fonts/Fusion-Pixel-LICENSE.txt)。地图轮廓根据 [DataV.GeoAtlas 省级地理数据](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json) 绘制。道馆位置为方便操作略有偏移，河流、相邻地区与幻想场景采用艺术化处理。地图仅作游戏导览。
