# Bob + Blender 角色制作工作流

从 [烬角 V2 工程](../../episodes/bob-ember-warden-v2/README.md) 开始。先看 [9.4 秒有声演示](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/02-Emberhorn-V2.mp4)，再用 [离线播放器](../../episodes/bob-ember-warden-v2/deliver/Emberhorn.html) 暂停、转视角和逐帧检查。复盘请读 [V1 → V2 制作记录](制作记录.md)，新一轮制作可复制 [改版记录模板](改版记录模板.md)。

适用于能按参数分件建模的原创角色、机甲、武器和硬质装甲。几何由代码构建，Blender 负责精修和动作，Three.js 负责回放与特效。复杂软体、表情、手指、布料模拟需要另行设计。烬角没有使用图生 3D、动捕或外部付费生成。参考图可辅助确定比例，本例直接从参数开始。

## 1. 决定从哪一步接手

| 目标 | 首先修改 | 后续工作 |
|---|---|---|
| 看效果或提反馈 | 打开现成 HTML，记录动作名、帧号、视角和问题 | 播放器可切主视角、侧面、俯视、环绕、线框、特效和声音 |
| 调整颜色或金属质感 | `forge.py` 的色板与 `finish.py` 的材质设置 | 色板写入 parts.json 后再进 Blender。保留原始部件映射 |
| 加甲片、更换角色比例或换武器 | `forge.py`、`chasing.py` | 重建 Bob，核对骨位、武器原点、握距和最低点，再烘焙 |
| 调整重心、挥砍力度或命中时刻 | `combat.py`、`finish.py` | 可沿用原始 Bob GLB 与配套 parts.json。改帧号时同步第 5 节 |
| 仅改特效、界面或音效 | `vfx.js`、`view.js`、`page.html`、`sound.py` | 可沿用成品 GLB。修改画面后重建网页并重新出帧，纯混音改动可沿用原画帧 |
| 只改影片运镜 | `demo.cjs` | 沿用 HTML 与动作，清出新的帧目录再录制。改变剪辑时同步 mix.wav |
| 只出棚拍图 | `portrait.py` 或已保存的 Studio 工程 | 从角色 .blend 起步，独立渲染，不影响视频 |

本页的 `src/`、`work/`、`qa/`、`deliver/` 均相对于**一个角色版本的根目录**。所有命令按 V2 的文件名编写。复制到新角色后先统一改文件名、骨名与动作列表，避免沿用烬角的检测坐标。

## 2. 建立独立版本，确认工具

从本仓库根目录执行。以下示例创建一个新的工作副本。重复试做应另选目录名。

```bash
(
  set -eu
  base=episodes/bob-ember-warden-v2
  next=episodes/bob-ember-warden-v3
  mkdir "$next"
  mkdir "$next/work" "$next/qa" "$next/deliver"
  cp -R "$base/src" "$base/package.json" "$next/"
  cp "$base/work/warden.glb" "$base/work/parts.json" "$base/work/warden.pipe" "$next/work/"
  cp "$base/deliver/Three-LICENSE.txt" "$base/deliver/Emberhorn.glb" "$next/deliver/"
  cp workflows/bob-blender/改版记录模板.md "$next/制作记录.md"
)
cd episodes/bob-ember-warden-v3
```

复制进来的 GLB 是对照基线。修改几何或动作后要替换为新导出物，不能当作新结果交付。纯棚拍可从上一版复制角色 .blend。主工程和成片保留在原版本。

| 环节 | 烬角实测环境与依赖 |
|---|---|
| 生成几何 | Python 生成 Bob-Pipe。Bob 1.3.2，Linux x86-64，Mac 上用 Docker 的 alpine:3.21 amd64 缓存运行 |
| 骨架与输出 | Blender 5.2.1 LTS 自带 Python、bpy、bmesh、mathutils。外部 Python 不直接执行 finish.py |
| 本地音效 | Python 3.12 + NumPy 2.4.2。脚本读写 WAV，无网络调用 |
| 预览和录制 | Node v26.12.1，three 0.187.0，esbuild 0.25.12，playwright-core 1.44.1，本机 Google Chrome 和 WebGL 2 |
| 封装 | FFmpeg 与 ffprobe 9.0.1，libx264、AAC。本机 Chrome 实测可用 ANGLE Metal |

仓库根目录可统一安装 Node 依赖。独立工程可在新副本中运行 `npm install`，使用 package.json 的固定版本，保留生成的 lock 文件。Playwright Core 调用本机 Chrome。若已有依赖，可跳过安装。NumPy 缺失时可以在独立虚拟环境安装 `numpy==2.4.2`。下文假定 `python3.12` 能导入 NumPy。

### 恢复 Bob 工具

原工程使用临时检出的 Bob，旧的 third_party/bob 不能据此视为已升级。归档只带项目源文件与原始模型。仅修改动作、预览或声音可以直接跳到第 4 或第 5 节。

需要重建几何时，可从 [Bob v1.3.2](https://github.com/Bndrwe/bob/releases/tag/v1.3.2) 取得 dist 下的二进制和 SHA256SUMS。下面示例在新目录固定版本。下载源码和准备镜像需要联网，运行模型时容器断网。

```bash
git clone --depth=1 --branch v1.3.2 --filter=blob:none --sparse https://github.com/Bndrwe/bob tools/bob
git -C tools/bob sparse-checkout set dist
git -C tools/bob rev-parse HEAD
(cd tools/bob/dist && shasum -a 256 -c SHA256SUMS)
docker image inspect alpine:3.21 --format '{{.Architecture}}'
bash src/bob.sh version
bash src/bob.sh spec rig
```

实测提交为 `689603988d84789473f795b675bbe93106859ee0`，`bob-linux-x86_64` 的 SHA-256 为 `9212bc7411080f0880584c9f9f05c652a9970831685c6d01a7e5c534b813fc68`。工具已在其他固定目录时，把 `BOB_DIST` 指到含这两个文件的目录，使用绝对路径。缺少本地 amd64 镜像时可先单独运行 `docker pull --platform linux/amd64 alpine:3.21`。封装脚本不会自动拉取镜像，挂载只读工具目录及可写 work，限制为 4 个 CPU、3 GiB 内存。上述参数描述此次项目脚本。

## 3. 参数建模和装配

1. 写清角色轮廓和可动边界。用正、侧、背和俯视对照头身比、肩宽、胯宽、武器长度、双手间距、脚跟和鞋底。可先做一条手臂加握杆的小样，检查 GLB 是否保留骨骼、蒙皮和动作。烬角先做过这个验证。
2. 在 [forge.py](../../episodes/bob-ember-warden-v2/src/forge.py) 设定以米为单位的骨架。Bob 和 Blender 中 Z 向上，面朝 −Y，角色左侧为 +X。几何使用 loft、tube、extrude2d、镜像和分层壳体。让手、前臂、肩甲、披巾和武器有独立控制。
3. [chasing.py](../../episodes/bob-ember-warden-v2/src/chasing.py) 在主脚本作用域内运行。它复用已有形状函数和色板，为 V2 添加装饰。每组新几何先设所属骨骼变量 b，再生成唯一部件名。固定盔甲采用刚性权重。弯曲处留搭接量，检查屈肘、转腰、屈膝和举斧。
4. 生成 `warden.pipe` 与 `parts.json`，再用同次脚本生成 `warden.glb`。三者按版本成组保存，防止部件名、骨位和材质错配。

```bash
python3.12 src/forge.py
bash src/bob.sh eval --json --out warden.glb warden.pipe > work/build.log
python3.12 - <<'PY'
import json, pathlib
w = pathlib.Path('work')
report = json.loads((w/'build.log').read_text().splitlines()[-1])
mapping = json.loads((w/'parts.json').read_text())['parts']
assert report['ok'] and set(mapping) == set(report['parts'])
bad = [k for k, v in report['parts'].items() if not v['watertight']]
print(len(mapping), 'parts. Open parts:', bad)
PY
```

检查有意开口与异常破面。单件闭合无法证明相邻装甲互不相交。原始 GLB 使用装配坐标，武器尚未由动作脚本定位。预览最终外观应打开 deliver 下的文件。

## 4. Blender 精修、骨架与动作

[finish.py](../../episodes/bob-ember-warden-v2/src/finish.py) 导入原始网格，重置骨骼静止位，移除本例不使用的 `_half` 辅助骨，按 parts.json 重建材质与刚性权重。它还会焊接分离顶点、重算法线、给金属棱边倒角、合并部件、加厚武器并建立斧头凸包。面数以最终导出的三角面统计。

- **双手握持**。斧柄局部 Z 轴上取 ±0.224 米，握点相距 0.448 米。斧头驱动双手，肩点和握点确定两段手臂，弯肘方向向外下。两手以 axe 为父骨，双脚挂 root，前臂从胸部空间求解。烘焙保存的是关键帧，想改 IK 目标需改计算脚本。手指没有逐根控制。
- **砍击节奏**。[combat.py](../../episodes/bob-ember-warden-v2/src/combat.py) 对每列参数做分段 Hermite 插值。按帧依次定义躯干偏航、斧柄相对竖直轴的角度、额外偏航、握点高度、向前伸出距离、骨盆升降、前倾、刃面旋转、腾空量、握点横移。角度用度，位移用米。Vault 抛物线高度和落地步法在 finish.py 中另算。
- **力量传递**。先下沉、转髋，再带肩和武器加速。命中处重复关键姿态，保留短暂停顿，随后让身体消化惯性。腾空旋转使用连续角度，避免角度跨零后反向插值。脚接地期间单独约束，披巾用滞后关键帧。
- **落点**。由真实武器凸包计算最低点。当前重劈接触区间留 5 毫米，其余动作留 14 毫米作为求解下限。修改武器长度、握距或动作时同步检查手臂拉伸和肩甲碰撞。最终必须再测 GLB 插值结果。

```bash
bash src/finish.sh
node src/check.mjs > qa/metrics.txt
cat qa/metrics.txt
```

当前脚本把 Blender 日志写入 work/bake.log。首轮制作的日志名为 work/blender.log。若沙箱内 Blender 在 Metal 检测阶段崩溃，可在有相应权限的 Mac 后台运行相同命令。保持 factory startup 和 disable autoexec。手改 .blend 时另存新版本，重跑脚本会覆盖同名工程。

需要棚拍时独立执行下列命令。脚本先保存带相机和灯光的 Studio 工程，再渲染 PNG。分别确认工程和图片存在。

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 1 --python src/portrait.py > work/studio.log 2>&1
```

## 5. 锁定动作时机、特效和声音

按 30 fps、从 0 开始计帧。动作编辑以局部帧为准，剪辑和整段混音以成片帧为准。动作长度为 N 时，演示采样 0 至 N−1。末端键可用于闭合曲线，不额外占用一帧视频。V2 的具体帧表见[制作记录](制作记录.md)。

| 修改位置 | 同步检查 |
|---|---|
| combat.py、finish.py | 动作长度、发力、停顿、腾空、触地和恢复。改变握点、脚步或骨名还要改 check.mjs |
| [view.js](../../episodes/bob-ember-warden-v2/src/view.js) | 动作名、顺序和 lens。V2 依次为 Idle 96、Run 24、Triad 117、Vault 108 |
| [vfx.js](../../episodes/bob-ember-warden-v2/src/vfx.js) | 按半帧缓存武器变换，沿斧刃生成冰蓝和金色弧光。蓄力、纹章、震波、地裂、飞屑、光照和震屏分别对齐动作局部帧 |
| [sound.py](../../episodes/bob-ember-warden-v2/src/sound.py) | 先对齐脚步、挥风、撞击和余响，再按成片偏移安排混音。24 kHz 下每视频帧对应 800 个采样时刻 |
| [demo.cjs](../../episodes/bob-ember-warden-v2/src/demo.cjs)、qa.cjs、encode.sh | 镜头起止、摄像机跟随、抽帧位置、总时长、拼图容量。时长变化后同步混音总采样数 |

先关掉特效看剪影。横扫看起手和回拉，反撩看换边时髋部是否先动，重劈看斧头停住后身体有无继续下沉。腾空时看最高点是否有明确蓄力，落地看前后脚、斧刃和地裂的先后。再打开特效，检查弧光跟刃、亮部遮挡、镜头裁切和爆发后的收束。

在版本根目录执行以下命令。V1 无声音环节。V2 沿用归档音效时可跳过第一条。

```bash
python3.12 src/sound.py
node src/build.cjs
```

本地合成使用固定随机种子 101，输出 24 kHz、16 位立体声 WAV。work/sfx1.wav、sfx2.wav、sfx3.wav 分别给跑步、三连斩、腾空旋斩使用。work/mix.wav 给影片使用。浏览器声音与影片混音分开，画面录制不采集系统音频。改音效后重打网页和视频，避免再叠一份声音。V2 未加背景音乐。

## 6. 验收模型和离线播放器

[check.mjs](../../episodes/bob-ember-warden-v2/src/check.mjs) 重新加载成品 GLB，每 0.25 帧在 Three.js 中采样。打开 qa/check.json 和 qa/metrics.txt 看实际数值。脚本输出测量结果，退出码只表示执行状态。

| 字段 | 读数与边界 |
|---|---|
| grip | 两手骨原点对斧柄局部 Y 轴 ±0.224 米的偏差。GLB 已转为 Y 朝上。第一项为最大误差的负值，取绝对值乘 1000 得毫米，第二项为对应局部帧 |
| stance | 同上换算。仅 Idle 双脚和 Triad 右支撑脚。Run、Vault 需按接地段另测，不能从字段缺失推断零滑动 |
| footY、floor | 全动作最低靴底和最低斧头顶点的世界高度，单位米。负值先定位帧号，再查脚底、武器长度、握点和下沉量 |
| head、chest、hips | 到参考点的距离，可用来找最近帧。不能证明盔甲表面、斧柄和身体之间没有穿插 |

采样器依赖当前刚性单骨权重。软蒙皮需按各骨权重求顶点位置。脚底最低值也无法判断腾空以外每一帧是否贴地。对照侧面和俯视图复核肩甲、手臂、胯甲、斧刃和披巾。接入游戏时单独验证碰撞体、根运动、单位、事件和判定窗口。

`build.cjs` 用 esbuild 将 page.html、Three.js、特效、模型、三条动作音效及 Three.js 许可写入 deliver/Emberhorn.html。用支持 WebGL 2 的浏览器打开。空格暂停，左右键逐帧，M 切换声音，H 切换界面。默认静音。检查 1×、0.5×、0.25×、动作切换、视角复位、拖动缩放、线框与特效开关。

```bash
# 在原仓库中可用，便携包未附这项公共工具
node ../../.agents/skills/code-animation-video-workflow/scripts/animlint.mjs deliver/Emberhorn.html > qa/static.txt
# 两种检查按需执行。完整版已包含前五张图
node src/qa.cjs quick
node src/qa.cjs
```

快速检查输出 hero、charge、spin、strike、combo。完整版另查桌面 1280×720、手机模拟视口 450×780、动作抽帧及部分控件。查看终端错误和截图，静态检查不能替代实际播放。页面加载后在开发者控制台输入 `window.__seek(2,82/30)` 可定位三连斩第三击。第二个参数为秒。`__renderAt` 顺序播放四段动作，影片另用 `__capture` 按镜头表采集。

## 7. 逐帧出片

**一旦模型、动作、画面或镜头有变，先移走旧帧目录。** demo.cjs 按文件名跳过已有帧，重跑时不检查内容。只有同一次出片中断且旧帧完好时才直接续跑。以下命令按 V2 固定的 282 帧编写。

```bash
(
  set -eu
  if [ -d work/demo ]; then
    archive=$(mktemp -d work/previous-frames.XXXXXX)
    mv work/demo "$archive/demo"
  fi
  node src/demo.cjs
  python3.12 - <<'PY'
from pathlib import Path
d = Path('work/demo')
assert {p.name for p in d.glob('*.jpg')} == {f'{n:04d}.jpg' for n in range(282)}
for p in d.glob('*.jpg'):
    b = p.read_bytes()
    assert b.startswith(b'\xff\xd8') and b.endswith(b'\xff\xd9'), p
PY
  cp qa/new-hero.jpg deliver/Emberhorn.jpg
  bash src/encode.sh
  ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of json deliver/Emberhorn.mp4 > qa/codec.txt
)
```

V2 的 [encode.sh](../../episodes/bob-ember-warden-v2/src/encode.sh) 将 JPG 序列编码为 H.264、BT.709、yuv420p、CRF 16，混音衰减 3 dB 并限幅，编码为 48 kHz AAC、目标 160 kbps。复核 qa/codec.txt 的帧率、帧数、音视频时长，查看 qa/frames.txt 中持续 0.1 秒的黑屏和持续 0.4 秒的冻结事件，逐张看 qa/video.png 的每 9 帧抽样拼图。完整播放确认首尾、声音同步、镜头裁切及短暂闪帧。静音版、改时长版需相应调整脚本。

## 8. 归档与续作

- 每版保留 README、制作记录、src、依赖声明、Bob 三件套、动作工程、成品、许可和 QA。额外保留混音、关键截图与构建摘要。临时帧、软件安装目录和私有配置不放入交付包。
- GLB 只含角色和四段骨骼动作。要复现镜头、场地、粒子和声音需使用网页或移植相应源码。棚拍工程和网页画面分开标明来源。
- 归档展开后，从包含 episodes 和 workflows 的目录运行 `shasum -a 256 -c SHA256SUMS`。在干净副本中改版，按[模板](改版记录模板.md)填写变更、验收和遗留项。保留前版作为回退点。

## 9. 渲染结束后的资源检查

在 macOS 上用以下只读命令确认后台作业已结束。记录检查时间、任务归属、内存压力和交换空间。浏览器录制脚本应在 finally 中关闭自身启动的实例。

```bash
date
sysctl vm.swapusage kern.memorystatus_vm_pressure_level
memory_pressure -Q
ps -axo pid,ppid,etime,%cpu,rss,comm -m | head -20
ps -axo pid,ppid,etime,%cpu,rss,command | grep -Ei '[/]Blender |[f]fmpeg|[b]ob-linux|[s]rc/(demo|qa).cjs|[-]-headless'
docker ps --format '{{.Names}} {{.Status}}'
```

可用 `lsof -a -p PID -d cwd` 查工作目录，`lsof -nP -iTCP:端口号` 查控制连接。结合任务记录、父进程、启动参数和输出是否仍在更新判断归属。仅有监听端口或父进程为 1 都不足以单独判定残留。避免将可能含私密参数的完整命令行写入归档。

先分清正常浏览器、后台录制、blender-mcp 连接服务和 Blender 渲染。对已确认可以停止的任务，退出前再次核验 PID 和项目，优先正常关闭对应实例。复查原进程及其子进程、保留应用和系统压力。不要按 Chrome、Python 或 Docker 名称批量清理。交换空间可能延迟回落，避免将交换空间读数直接当成某个进程的内存占用。
