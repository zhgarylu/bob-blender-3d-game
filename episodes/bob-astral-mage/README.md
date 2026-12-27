# 星璃 · 星陨法师　Asteria 01

[星陨法师 · 星璃](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/03-Asteria.mp4) · [全套视频和本地恢复](../../videos/README.md)

2026-12-27　｜　烬角小队 · 角色 02　｜　角色与动作展示

从 deliver/Asteria.mp4 看完整演示。打开 deliver/Asteria.html 可自由转动镜头、缩放、选动作、切换视角、线框和特效。M 开关声音，默认静音。H 隐藏界面，空格暂停，左右键逐帧。网页为自包含文件，需 WebGL 2。

## 看大招

影片从 7.73 秒开始「坠星天幕」。右手在 8.13 秒植杖，左手托起星体。约 9.2–9.7 秒，三层轨道和天幕星盘同时展开。9.83 秒翻掌，10.33 秒陨星撞地，三圈波纹向外扩散，星晶抛起后消散。网页可选「坠星天幕」再切 0.25×，从侧面或俯视检查轨道。影片另有专用相机运动。

| 影片起点 | 动作 | 30 fps 动作内帧号 |
|---|---|---|
| 0.00 | Idle 待机 | 周期 96 帧，开场取 42 帧。星盘旋转，掌上小星，帽尖月坠与披风有独立节奏 |
| 1.40 | Run 跑步 | 24 帧，原地跑 |
| 2.20 | Triad 引星三式 | 72 帧。F12、29、53 出手，按固定距离各飞行 9 帧，前两击留星印 |
| 4.60 | Blink 星隙 | 22 帧。F6–13 沿前方位移 1.85 米，以 F5 蒙皮顶点生成星尘残像，F20 消散 |
| 5.33 | RunCast 移动施法 | 72 帧，三次完整步态叠加施法动作。模型原地跑动，移动速度由游戏端控制 |
| 7.73 | Nova 坠星天幕 | 108 帧。F12 植杖，F26 牵引，F44 星轨聚合，F56 蓄力，F63 下压，F78 撞地 |
| 11.33 | Idle 收尾 | 截取 24 帧 |

## 角色与资产

- **Asteria.blend** 可编辑骨架、角色材质和六段已烘焙动作。骨架默认隐藏，可用 Alt+H 显示。Blender 动作编辑器中按英文名选择。两张 JPG 是网页实拍帧。
- **Asteria.glb** 采用米制，Y 向上、+Z 向前，23 关节、18 材质、54,884 三角面。披风和裙摆按分件驱动，手指无独立骨骼。RunCast 已合成完整动作，未交付引擎运行时分层控制器。Blink 有根位移，接入时避免重复施加位移。
- **Asteria.html** 内嵌角色、Three.js、程序特效和五条本地合成音效。星图、轨道、弹道、残像、发光、粒子、镜头与展台由网页绘制。无背景音乐。实机使用需将特效和声音事件接到对应游戏引擎。牵引、星印和爆发均为视觉演示，未接怪物、伤害或寻路系统。

## 制作与修正记录

1. 沿用烬角角色规格与播放器骨架，重写法师脚本、动作与特效。Bob v1.3.2 在断网容器中生成宽檐帽、流苏、链饰、双层袍摆、星盘法杖等。首版 404 件，调整帽檐弧度、背部纹章和月坠后 429 件，最终逐件闭合。原始 41,138 三角面，46 骨包含辅助关节。
2. Blender 5.2.1 LTS 焊接顶点、重算法线、倒角、重设骨位和刚性权重。右手跟杖，左手独立施法，按肩点和掌心解肘位，星盘围绕杖头旋转。修正初版移动施法杖尾入地、星隙右靴触地和下蹲披风入地。大招植杖后世界位置保持不动至 F92。
3. 网页逐帧计算光带、法阵、碎片、着色器星体和粒子。拉远大招镜头，降低掌心亮度，把星尘残像绑定到瞬移前姿态。修订后只更新星隙对应的 22 帧，再完整封装。
4. NumPy 生成 24 kHz 立体声 WAV。最终 H.264 1920×1080、30 fps、364 帧，AAC 48 kHz，音画均长 12.133 秒。没有上传参考视频或调用付费生成。

## 验收

qa/check.json 为导出 GLB 的 0.25 帧采样。数组第一项单位米，第二项为对应局部帧。grip、axis、stance、plant 记录最大偏差，其他项目记录最低点。六段握杖点和盘轴偏差均小于 0.001 毫米。靴底、法杖、裙摆和披风最低点没有负值，植杖时最低杖尖距地约 4.81 毫米。支撑脚位置检查限于 Idle、Triad、Nova，未做逐片碰撞或实机滑步验收。

qa/video.png 为影片每 9 帧抽样。qa/impact.jpg 为落星前后连续帧，qa/echo.jpg 为瞬移残影。网页按 1280×720、450×780 两种模拟视口查看待机和大招，并测试动作按钮、播放切换、步进、速度、声音、视角、线框和特效。未做手机真机或所有浏览器兼容性测试。

## 从副本重建

保留基线后在副本根目录运行。安装 package.json 中固定版本的依赖，使用本机 Chrome、Python 3.12 与 NumPy、FFmpeg 和 Blender。Bob 可直接跳过，work 已附中间模型与部件映射。需要重新建模时，把 BOB_DIST 指到含 bob-linux-x86_64 与 SHA256SUMS 的 Bob v1.3.2 dist 目录，预先准备 Docker alpine:3.21 amd64 镜像。仓库内共享说明见 workflows/bob-blender/README.md。

```bash
set -eu
mkdir -p work qa deliver
npm install
# 修改几何时才需要以下两条
python3.12 src/forge.py
bash src/bob.sh eval --json --out mage.glb mage.pipe > work/build.log
# 修改动作时从这里开始
bash src/finish.sh
node src/check.mjs > qa/metrics.txt
python3.12 src/sound.py
node src/build.cjs
node src/demo.cjs poster
cp qa/portrait.jpg deliver/Asteria.jpg
cp qa/nova.jpg deliver/Asteria-Nova.jpg
node src/demo.cjs controls > qa/controls.txt
node src/demo.cjs film
bash src/encode.sh > qa/codec.txt
```

默认 film 会覆盖同名帧。改时长时先移走整个 work/demo，并同步 motion.py、finish.py、view.js、vfx.js、sound.py、demo.cjs 和 encode.sh。film resume 仅用于同一版本中断恢复。film blink 仅用于其余帧完整、且只修改星隙时。退出前复查 Chrome 和 Blender 进程。

## 最终复查

两条流均为 12.133 秒。全片解码未报告错误，黑帧检测 0.1 秒、冻结检测 0.4 秒均未触发。音频峰值 −3.6 dBFS。检查过 364 张源帧的文件数量、成片抽帧和落星连续画面，静态页面检查为 0 FAIL、0 REFLEX、0 NOTE。收尾未发现归属本项目的残留渲染进程，系统整体内存压力仍为警告级。未操作其他作业。
