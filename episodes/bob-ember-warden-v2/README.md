# 烬角 V2 · 霜焰重卫

[重甲战士 · 烬角 V2](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/02-Emberhorn-V2.mp4) · [全套视频和本地恢复](../../videos/README.md)

直接打开 deliver/Emberhorn.mp4 看 9.4 秒双技能有声预览。用支持 WebGL 2 的浏览器打开 deliver/Emberhorn.html 可切换四个动作、视角、逐帧和慢放。网页默认静音，M 切换音效，H 隐藏界面，空格暂停，左右键逐帧。点「特效」可看原始动作。网页中的视角可以自由拖动，影片另设摄影机运动。

## 角色

Bob 1.3.2 在本机离线生成 585 个部件，Blender 5.2.1 合并同材质网格并烘焙 20 骨的分件式盔甲动画。GLB 为 52,816 个三角面、17 种材质。V2 使用原创动作与本地合成的短音效，未用动捕或外部付费生成。V1 另存。

deliver/Emberhorn.blend 用于编辑角色，Emberhorn-Studio.blend 含相机、灯光和展台。Emberhorn.jpg 为网页实拍帧。打开工程后可按 Alt+H 显示骨架，在动作编辑器选择 Idle、Run、Triad 或 Vault。角色比例和装甲结构在 src/forge.py 与 src/chasing.py 中，动作在 src/combat.py 和 src/finish.py 中。

## 动作与验收

- 按 30 fps 设计，Idle 为 96 帧周期，Run 为 24 帧原地跑步周期。
- Triad 为 117 帧。第 24、46、82 帧分别完成横扫、反撩和下劈。命中后保留 2、2、3 帧的停顿。
- Vault 为 108 帧。第 25 帧蹬地，第 45 帧到达高点，第 65 帧落斧，停顿 4 帧后下蹲缓冲。
- 以 0.25 帧间隔检测了 GLB 的手部骨骼与握点、靴底顶点、斧头顶点和指定支撑脚。握点偏差小于 0.001 毫米，靴底与斧头未低于地平面。qa/check.json 数值单位为米，grip、stance 按最大误差的负值记录。head、chest、hips 只测到参考点的距离，未逐片验收碰撞。
- 两段攻击为无目标演示，命中时机是动画设计点。粒子、斧光、地裂、镜头反馈和声音都在播放器层实现，GLB 仅含角色和四套动作。手指没有单独骨骼，红巾按关键帧驱动。

## 再次构建

源文件可直接阅读。重建会覆盖同名文件，请在副本上操作。

1. 执行 python3 src/forge.py，在 work 内用 Bob v1.3.2 运行 bob eval --json --out warden.glb warden.pipe。已附中间模型和零件清单，通常可跳过。
2. 从项目根目录执行 bash src/finish.sh。macOS 以外请替换 Blender 路径。可用同样的后台方式运行 src/portrait.py 输出棚拍工程。
3. 以装有 NumPy 的 Python 运行 src/sound.py。安装 package.json 中的 Node 依赖后，执行 node src/build.cjs。node src/check.mjs 检查最终 GLB。
4. src/demo.cjs 在 Mac Chrome 的 Metal 后端逐帧生成画面，若有 work/demo 请先移到备份目录。运行 bash src/encode.sh 由 FFmpeg 合成视频。所有时机以 src/combat.py 为准，改动时同步调整 src/sound.py、src/vfx.js 和播放器中的帧数。
