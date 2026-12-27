# 青翎 · 疾风弓手　Qingling 01

[疾风弓手 · 青翎](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/04-Qingling.mp4) · [全套视频和本地恢复](../../videos/README.md)

烬角小队第 03 位角色　｜　2026-12-27　｜　Bob + Blender + Three.js

在 deliver 中打开 Qingling.mp4 查看有声演示。Qingling.html 是内嵌模型和音效的单文件播放器，用支持 WebGL 2 的浏览器打开。动作、角度、特效和线框可以切换。默认静音，M 开关声音，H 隐藏界面，空格暂停，方向键前后逐帧。点击「猎隼破空」，关特效，转到侧面，用 0.25× 查看拉距、松弦与落地。

## 动作和镜头

以下按播放器 30 fps 从 0 计帧。Blender 以 120 fps 烘焙，编辑时帧号乘 4。两者实际时长相同。影片大招后追加一次半速回放，使用另一条摄像机路径。

| 影片时间 | 动作 | 要看的细节 |
|---|---|---|
| 0.00 s | Idle · 搭箭待机 | 呼吸、羽冠、弓臂和短披的滞后。待机周期 96 帧 |
| 1.20 s | Run · 奔跑 | 24 帧周期，影片中两轮。原地跑，弓朝外，右臂随步伐摆动 |
| 2.80 s | Slip · 掠草步 | 20 帧，低姿侧移约 1.49 米，落点卷起叶片 |
| 3.47 s | Barrage · 穿林连矢 | 60 帧。F10 低位速射，F24 侧步平射，F40–44 满弦，F45 贯穿箭。用光箭快速补箭 |
| 5.47 s | Falcon · 猎隼破空 | 84 帧。F9 下压，F15 蹬地，F33–37 空中满弦，F38 放箭，F42 展翼，F54 前脚触地，F60 后脚压实 |
| 8.27 s | 猎隼破空 · 0.5× | 侧面观察屈腿，再从斜上方看两翼和射线。10.80 秒离弦，约 11.4 秒风翼充分展开 |
| 13.87 s | Idle · 收尾 | 回到角色近景 |

## 模型和动画

- Qingling.blend 可编辑骨架、模型和五段动作。骨架默认隐藏，Alt+H 显示，在动作编辑器选择相应英文名。Qingling.glb 使用米制、Y 向上、+Z 朝前。反曲弓、弦、三支箭都随 GLB 一同导出。Slip 与 Falcon 包含根位移。Falcon 设计的额外抬升峰值 1.57 米，后跃 1.417 米。
- 风翼由独立的三维羽片构成，沿箭离弦时的方向张开、侧倾和收束。气流、碎叶、光迹、粒子、镜头、展台与声音由网页运行。GLB 可单独查看无特效动作。攻击按固定距离演示，未接敌方单位、伤害或游戏命中系统。实机若用引擎的飞行物，需要关掉相应展示箭，取发射帧的姿态。
- 使用烬角与星璃的头身比例、金边和宝石语言。新增猎隼兜帽、金线缝边、翎羽、护颊、弓手护腕、腰袋、分片短披和背部箭筒。手指是固定造型，快速补箭用新箭显现，未做从背后逐支取箭的完整动作。

## 制作记录

1. 本地 Bob 1.3.2 断网求值，生成首版 370 件，补充帽兜纹饰、背部细节、皮绳和弓饰至 456 件，逐件闭合。原始模型 33,556 三角面、62 关节。Blender 5.2.1 LTS 焊接顶点、倒角、材质重建、刚性蒙皮、骨架整理和烘焙后成品 47,208 三角面、16 材质、31 关节。
2. src/motion.py 分别算持弓和扣弦手位、肘部弯曲方向、支撑脚、后跃和遮挡避让。以弦长 1.889 米反求上下弓臂的弯折角，弦端接弓梢，箭尾与扣弦点同步，放箭后留两轮衰减回弹。用不同的骨骼保存三支箭的轨迹。起跳与落地的关键帧分开，降低接地时的冲击。
3. 初版整帧烘焙在松弦中间时刻出现约 20 毫米的弦端偏移。提高至 120 Hz，修改手部与箭的父骨，增加弦端和箭尾检查。随后按采样结果修正跑步时的转腕、起跳举弓路径和换箭时的兜帽避让。
4. src/vfx.js 从实际箭骨取发射原点和朝向。正常播放与半速镜头共用动作，后者重采样帧和音效。src/sound.py 本地合成弦音、弓臂震动、气流、弓箭冲击和脚步，无配乐、无外部素材上传或付费生成。

## 在副本重建

依赖与工具安装详见项目 workflows/bob-blender/README.md。使用 Python 3.12 和 NumPy、Mac Blender、Node、Chrome、FFmpeg 和 ffprobe。已保留 Bob 中间结果，改动作或特效可跳过建模。重建几何时将 BOB_DIST 指向 Bob v1.3.2 的 dist 绝对路径，准备 Docker alpine:3.21 amd64 本地镜像。

```bash
set -eu
mkdir -p work qa deliver
npm install
# 几何修改后执行
python3.12 src/forge.py
bash src/bob.sh eval --json --out archer.glb archer.pipe >work/build.log
# 骨架与动作
bash src/finish.sh
node src/check.mjs >qa/metrics.txt
node src/clearance.mjs >qa/clearance.json
# 音效和网页
python3.12 src/sound.py
node src/build.cjs
node src/demo.cjs controls >qa/controls.txt
node src/demo.cjs poster
cp qa/portrait.jpg deliver/Qingling.jpg
cp qa/falcon.jpg deliver/Qingling-Falcon.jpg
# 演示镜头
bash src/outline.sh
node src/demo.cjs film
bash src/encode.sh >qa/codec.txt
```

在新副本制作。变更时长须同步调整 motion.py、finish.py、view.js、vfx.js、sound.py、demo.cjs、encode.sh 并备份移走旧帧。film resume 限同版中断恢复，film falcon 只重做大招及回放，前提为其余帧均已验证可复用。

## 复核范围

- qa/check.json 每 0.25 个播放器帧一次，数值为米与局部帧。leftGrip 检查持弓手，rightGrip 检查扣弦阶段的右手。arrowToString 在搭箭到离弦阶段测箭尾与弦中点，cableTip 检查两端到弓梢，cableLengthDelta 检查总长度变化。上述采样误差均小于 0.002 毫米。鞋底、上下弓臂、弓把和短披的顶点最低值没有低于地平面。支撑脚固定点只测待机与连射右脚。
- 发现低位第一击 F5.25–7.75 箭杆穿过左护腕。抬弓并外转手腕，重新烘焙、替换连射镜头、完整重封装。src/clearance.mjs 对头部和持弓前臂的三角面做弦线、可见整支箭的中心线段交叉检查，qa/clearance.json 记录命中的帧。最终五段均无交叉。没有把箭羽厚度、手指、全身接触或两采样时刻之间的扫掠体积纳入这项检查。
- 影片是 1920×1080、30 fps、440 帧、H.264 与立体声 AAC。qa/video.png 为每 9 帧抽样，qa/first.jpg 和 qa/release.jpg 分别对应首箭与大招半速放箭的连续画面。网页检查桌面和模拟手机视口，以及选动作、暂停、步进、速度、音效、视角、线框与特效开关。尚未做手机真机或引擎接入测试。
- 在保有全部原始帧的工作目录运行 bash src/verify.sh 可复核。归档省略了原始帧缓存和自动备份。首次重新制作需完整录制。只有确定其它帧未改变时才使用 film barrage 或 film falcon 局部更新。

最终复查通过。音频和视频均长 14.667 秒，音轨峰值 −3.6 dBFS。未触发持续 0.1 秒黑屏或 0.4 秒画面冻结。收尾未发现本项目残留的渲染任务。整机内存压力仍在警告级别，未操作其它应用与常驻容器。
