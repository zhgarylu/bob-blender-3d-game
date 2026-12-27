# Bob + Blender · 烬角小队与蚀日王庭

一支 Q 版四人小队的制作实录。从 Bob 参数建模、Blender 骨架与武器约束，到 Three.js 技能特效、荒神追击与自主战斗。仓库保留了 **5 套角色工程、4 个团战版本、9 个离线播放器和 14 个视频文件**。

## [直接在线体验 · 蚀日王庭](https://zhgarylu.github.io/bob-blender-3d-game/)

点击头像切换角色，拖动模型旋转视角。选好招式后，关掉特效，用方向键逐帧看武器与手的接触。右上角的链接按钮可分享当前动作或战局。

[烬角 · 腾空旋斩](https://zhgarylu.github.io/bob-blender-3d-game/#ember/3) · [星璃](https://zhgarylu.github.io/bob-blender-3d-game/#aster/3) · [青翎](https://zhgarylu.github.io/bob-blender-3d-game/#gale/3) · [蚀月](https://zhgarylu.github.io/bob-blender-3d-game/#moon/3) ｜ [AI 讨伐战 12 号](https://zhgarylu.github.io/bob-blender-3d-game/#raid/12) · [17 号](https://zhgarylu.github.io/bob-blender-3d-game/#raid/17)

页面按需加载，无需安装。手机看团战建议横屏。若设备无法启动 3D，页面会显示对应实录，团战备用视频固定为 12 号局。[网页构建与测试](site/README.md)

**[看两局同步对照](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Compare.mp4)** · [下载 V4 离线播放器](https://github.com/zhgarylu/bob-blender-3d-game/raw/refs/heads/main/episodes/bob-moonfall-v4/deliver/Moonfall.html) · [全部视频](videos/README.md) · [制作手册](workflows/bob-blender/README.md) · [从单人到团战](workflows/bob-blender/团战与自主决策.md)

[![烬角、青翎、蚀月、星璃的四个奥义近景，取自 V3](episodes/bob-moonfall-v3/deliver/Ultimate.jpg)](https://github.com/zhgarylu/bob-blender-3d-game/releases/tag/v1.0.0)

## 离线回放与战局对照

下载上面的 HTML 文件，用支持 WebGL 2 的桌面浏览器直接打开。模型、音效、决策和场景已内嵌，无需服务器或 API 密钥。移动鼠标调出底栏，点「再战一局」随机换种子，或填入下表编号，点「按种子开局」。M 开声音，C 切换机位，空格暂停，左右键逐帧，H 隐藏界面。

| 战局 | 大招先后 | 日蚀灭界的结果 |
|---|---|---|
| [12 号 · 32 秒](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Seed12.mp4) | 星璃 → 青翎 → 烬角 → 蚀月 | 22.77 秒，星璃补上坠星天幕，打断施法。四人存活 |
| [17 号 · 32.2 秒](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Seed17.mp4) | 蚀月 → 烬角 → 青翎 → 星璃 | 26.37 秒，三人同时倒地。星璃独自反击后被追上 |

V4 采用本地规则与评分驱动的 AI。每局先按每秒 30 步模拟，再实时渲染，支持倒退和慢放。当前为自动战斗演示，未实现手动操作角色或联机。查看 [决策源码](episodes/bob-moonfall-v4/src/brain.mjs)、[战斗机制与实测](episodes/bob-moonfall-v4/README.md)、[256 局统计](episodes/bob-moonfall-v4/qa/stress.json)。

## 四职业案例

角色工程下的 `work/` 保存 Bob 输入、部件表和中间 GLB，`src/` 保存生成与检查脚本，`deliver/` 保存 Blender 工程、成品 GLB、离线 HTML 与剧照，`qa/` 保存验收记录。

| 案例与方法 | 工程与模型 | 视频 |
|---|---|---|
| [烬角 V1](episodes/bob-ember-warden/README.md) · 分件盔甲、骨架与双手持斧 | [Blender](episodes/bob-ember-warden/deliver/Emberhorn.blend) · [GLB](episodes/bob-ember-warden/deliver/Emberhorn.glb) | [初版](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/01-Emberhorn-V1.mp4) |
| [烬角 V2](episodes/bob-ember-warden-v2/README.md) · 护甲精修、三连斩与腾空旋斩 | [Blender](episodes/bob-ember-warden-v2/deliver/Emberhorn.blend) · [GLB](episodes/bob-ember-warden-v2/deliver/Emberhorn.glb) | [精修版](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/02-Emberhorn-V2.mp4) |
| [星璃](episodes/bob-astral-mage/README.md) · 星盘、移动施法与坠星天幕 | [Blender](episodes/bob-astral-mage/deliver/Asteria.blend) · [GLB](episodes/bob-astral-mage/deliver/Asteria.glb) | [法师](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/03-Asteria.mp4) |
| [青翎](episodes/bob-gale-archer/README.md) · 弓臂、箭尾、腾空拉弦与释放 | [Blender](episodes/bob-gale-archer/deliver/Qingling.blend) · [GLB](episodes/bob-gale-archer/deliver/Qingling.glb) | [弓手](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/04-Qingling.mp4) |
| [蚀月](episodes/bob-eclipse/README.md) · 双环投掷、回收与接刃 | [Blender](episodes/bob-eclipse/deliver/Shiyue.blend) · [GLB](episodes/bob-eclipse/deliver/Shiyue.glb) | [影刃](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/05-Shiyue.mp4) · [无特效慢放](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/05-Shiyue-Clean.mp4) |

[四职业与招式设计](workflows/bob-blender/烬角小队-四职业与招式设计.md) · [战士精修记录](workflows/bob-blender/制作记录.md) · [改版记录模板](workflows/bob-blender/改版记录模板.md)

## 同一场战斗的四次迭代

| 工程 | 解决的问题 | 视频 |
|---|---|---|
| [V1 · 四人组队](episodes/bob-moonfall/README.md) | 把四套骨架、四个新奥义、荒神与战斗数值放入同一场景 | [41 秒](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/06-Moonfall-V1.mp4) |
| [V2 · 清晰视角](episodes/bob-moonfall-v2/README.md) | 稳定镜头并精简飘字、常亮法阵与粒子，减少遮挡 | [48 秒](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/07-Moonfall-V2.mp4) |
| [V3 · 动态追击](episodes/bob-moonfall-v3/README.md) | 跑位避险、追击反制、标记配合与四段奥义近景 | [36 秒](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/08-Moonfall-V3.mp4) |
| [V4 · 自主战斗](episodes/bob-moonfall-v4/README.md) | 双方根据战况决策，机位随站位变化，种子可重放 | [上下对照](episodes/bob-moonfall-v4/deliver/Compare.mp4) |

## 从源码复现

```bash
git clone https://github.com/zhgarylu/bob-blender-3d-game.git
cd bob-blender-3d-game
npm ci
npm test
npm run build
```

根目录命令分别运行 256 局逻辑测试并重新生成 `episodes/bob-moonfall-v4/deliver/Moonfall.html`。其他案例进入对应工程运行 `node src/build.cjs`。完整录制和验收进入 V4 工程运行 `bash src/rebuild.sh`，请在副本操作，生成文件会更新。

- **仅看效果**　Git 仓库直接带有 9 个播放器和 V4 同步对照。所有 MP4 原片与预览放在 [Release](https://github.com/zhgarylu/bob-blender-3d-game/releases/tag/v1.0.0)。如需按历史文档中的路径恢复视频，运行 `python3 videos/fetch.py`。查看 [视频清单与校验方法](videos/README.md)。
- **改动作**　已有中间 GLB 与零件表，可从 Blender 精修阶段开始。要改角色几何，按[手册](workflows/bob-blender/README.md)准备 Bob v1.3.2。建模与烘焙脚本基于 Blender 5.2.1 LTS。
- **改战斗**　先读[调度与决策说明](workflows/bob-blender/团战与自主决策.md)。本地验证使用 Node 26、Python 3.12、NumPy、Chrome、FFmpeg 和 ffprobe。录制脚本主要在 macOS 验证，其他平台需调整 Blender 路径和图形后端。

发布副本保留原始制作方式与历史数据，剔除了本机用户路径、临时渲染帧、缓存、备份和冗余压缩包。第三方 Bob、Blender 和浏览器需要另备。Three.js 许可随各工程保留。外部动作参考在设计文档中以原帖链接列出。
