# 烬角 · 双刃重卫

[重甲战士 · 烬角 V1](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/01-Emberhorn-V1.mp4) · [全套视频和本地恢复](../../videos/README.md)

这是一名原创的 Q 版战士。头盔、分层肩甲、护手和双刃斧由 Bob 脚本构建。Blender 对边角、比例、骨骼层级和动作做了二次处理。建模与动作全程本地完成，没有使用 Tripo、动捕或 Mixamo 动作。

## 查看效果

直接用支持 WebGL 2 的浏览器打开 deliver/Emberhorn.html。模型、动作和 Three.js 已内嵌，可以离线查看。鼠标拖动或单指滑动可转动镜头，滚轮或双指缩放。点击主视角可复位。按空格暂停，用左右方向键逐帧看，H 键隐藏或显示控件。速度按钮可以循环切换 1×、0.5× 和 0.25×。

- Emberhorn.png 是 Blender Cycles 棚拍效果。
- Emberhorn.mp4 是四个动作的静音网页录制版，30 fps。
- Emberhorn.glb 含 29,132 个三角面、20 根骨骼和 17 种材质。网页的展台、武器拖尾、落地闪光不在角色文件里。
- Emberhorn.blend 是角色工程。Emberhorn-Studio.blend 另含渲染用的灯光、相机与布景。
- work/warden.pipe 和 work/warden.glb 是 Bob 原始源稿与中间模型。原始几何用生成时的装配坐标，斧头和手臂要靠后续脚本定位。请用 deliver 中的文件查看最终动作。

## 动作编辑

工程使用 Blender 5.2.1 和 30 fps。按 Alt+H 显示隐藏的骨架并选择 Emberhorn，打开动画摄影表的动作编辑器，按下表切换动作并调整播放区间。手部骨在 axe 下，脚部骨在 root 下，便于锁定接触点。双手和肘部由 src/finish.py 的解析式逆向运动学计算，导出的骨架使用烘焙关键帧。改握杆间距或挥砍幅度建议修改脚本后重新导出。

| 动作 | 帧区间 | 内容 |
| --- | --- | --- |
| Idle | 0–96 | 持斧呼吸 |
| Run | 0–24 | 原地跑步，角色位移由游戏控制 |
| Triad | 0–84 | 横扫、反斩和下劈 |
| Vault | 0–78 | 蓄力、跃起、空中转体和下劈 |

本轮检查以 0.25 帧间隔读取 GLB。双握点的骨骼位置与斧柄目标最大偏差小于 0.001 毫米。四段里斧头和靴底顶点均未低于地面。该结果只测指定位置和地平面，不代表逐个甲片的碰撞验收。红巾为关键帧驱动，手甲采用整体绑定，手指没有独立骨骼。

## 重建

保留原文件副本后再运行，构建会覆盖同名导出物。目录下已附可编辑源文件，可从任意对应中间产物继续。

1. 运行 `python3 src/forge.py` 写入 work/warden.pipe 和 work/parts.json。
2. 使用 [Bob v1.3.2](https://github.com/Bndrwe/bob/releases/tag/v1.3.2)。在 work 内运行 `bob eval --json --out warden.glb warden.pipe`。也可设置 BOB_DIST 指向含 bob-linux-x86_64、SHA256SUMS 的目录，从工程根目录运行 `bash src/bob.sh eval --json --out warden.glb warden.pipe`。封装脚本仅调用本机已缓存的 Alpine 3.21 amd64 Docker 镜像。
3. 从工程根目录运行 `blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python src/finish.py`。再用相同命令把文件名改成 src/portrait.py 可生成棚拍工程与 PNG。
4. Node 工具需要 three、esbuild、playwright-core 和本机 Chrome。安装 package.json 中依赖后，运行 `node src/build.cjs` 重新打包网页，`node src/check.mjs` 检查握点和地面，`node src/qa.cjs` 检查网页。代码检查输出 qa/check.json 中 grip 和 stance 用负值保存最大绝对误差，单位为米。head、chest、hips 仅为与参考点的最近距离。
5. 如需重渲染短片，先将已有 work/demo 移至备份目录。运行 `node src/demo.cjs`，然后用已安装的 FFmpeg 运行 `bash src/encode.sh`。
