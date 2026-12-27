# 蚀日王庭 · 四人小队 V2

[战斗演示](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/07-Moonfall-V2.mp4)　[离线实时回放](deliver/Moonfall.html)　[青翎第一轮箭雨对照](deliver/Compare.jpg)

## 改动

V1 里，镜头在两侧频繁切换。青翎第一轮箭雨命中时，BOSS 的红色落雷、己方的箭路和浮动伤害数字都压在角色身上。V2 的战斗部分沿同一方向看向荒神，镜头只在当前招式需要时平滑调整距离、高度和取景中心。击杀之后才切到四人正面。

- 烬角和蚀月分守前排左右，星璃和青翎留在后排两侧。弹道和大部分回收轨迹都在镜头内。当前施法者有脚下光圈和左下角头像，BOSS 状态收在左上角。护盾破裂后切换为生命百分比。
- 原版的连击计数、飘字、常驻队伍表和计时器均从画面移除。地面压暗，减少常亮法阵、粒子和反复闪白。弓手保留三轮箭雨，每轮从九条光箭调整为五条。影刃改走前方弧线，双环仍会从荒神两侧飞回。星门上方预留空间。
- 四人继续使用原招牌技和四个新奥义。重复的补刀减少，BOSS 的群体锁定安排在三人位移前。伤害事件由 75 次调整为 41 次，护盾和生命分别改为 66,000、163,000。节奏从 41 秒放宽至 48 秒。声音同步重新编排，降低金属重击和混响的密度。

## 观看顺序

|起点|战斗事件|
|---|---|
|00:00|集结。依次展示三连斩、引星三式、穿林连矢和月牙三切|
|00:10.13|荒神地面锁定，星璃用星隙、青翎用掠草步、蚀月用换影脱离|
|00:12.27|烬角 · 腾空旋斩|
|00:15.43|青翎 · 猎隼破空|
|00:17.97|蚀月 · 双月回猎|
|00:21.00|星璃 · 坠星天幕，23.60 秒破盾|
|00:24.23|荒神反击，星璃移动施法|
|00:27.03|[烬角 · 霜焰裂界](deliver/Rift.jpg)|
|00:31.47|[青翎 · 万羽天征](deliver/Tempest.jpg)|
|00:35.80|[蚀月 · 镜月千杀](deliver/Mirage.jpg)|
|00:40.33|[星璃 · 星门终焉](deliver/Gate.jpg)|
|00:44.07|最后一击命中，荒神倒下，四人集结|

网页可在支持 WebGL2 的桌面浏览器中离线使用。空格暂停，方向键逐帧，M 切换音效，H 隐藏界面，C 在全队、俯视和自由镜头间切换。底部可按招式跳转或选择半速、四分之一速度。自由视角允许拖动旋转、滚轮缩放。手动机位可能产生遮挡。

## 制作和数据

本地 Three.js 预设战斗演示，角色来自各自的 Bob 和 Blender 工程。浏览器按动作事件和作用距离计算伤害与闪避，时间轴可重放。技能释放按脚本安排，不支持手动选招或联机。弹体命中采用预排帧和距离判定，未做逐三角面连续碰撞。大招有局部交叠和短时闪光。

1. src/score.py 生成招式和伤害表，src/raid.js 处理时序、站位、根骨补偿、武器路径和战况。F708 破盾，F1322 清空生命。四人的剩余生命按烬角、星璃、青翎、蚀月顺序为 36%、76%、76%、62%。[事件日志](qa/report.json)记录命中和躲避结果。
2. src/world.js 构建场地和 BOSS，src/magic.js 根据骨骼采样生成拖尾和弹道，src/main.js 控制镜头，src/hud.js 绘制界面。src/sound.py 用四职业的原始动作音效和本地合成音效混音，无音乐。
3. src/export.js 按 120 Hz 采样，每个模型保留原动画，追加新奥义 [Rift](deliver/Emberhorn-Raid.glb)、[Tempest](deliver/Qingling-Raid.glb)、[Mirage](deliver/Shiyue-Raid.glb)、[Gate](deliver/Asteria-Raid.glb)。[重读检查](qa/baked.json)中各关节与回放对应位置最大差异低于 0.1 毫米。角色文件仅含网格、骨架和动作，场景特效和声音在网页里。这次的站位与影刃位移变了，要复用动作请采用本目录的文件。
4. src/capture.py 把每一张完整浏览器帧交给 FFmpeg 编码，临时浏览器在 finally 中关闭。视频固定时间步长，实时回放的帧率取决于设备。

## 重建

原版目录 bob-moonfall 保持不变。使用新副本，避免覆盖已有结果或复用旧帧。需要 Python 3.12、NumPy、Node、Chrome、FFmpeg 和 ffprobe，依赖见 package.json。录制脚本按 macOS 的 Metal 配置。

```bash
mkdir -p deliver work/frames work/grid qa
npm install
python3.12 src/score.py
python3.12 src/sound.py
ffmpeg -v error -y -i work/mix.wav -ar 48000 -c:a aac -b:a 160k work/mix.m4a
node src/build.cjs
node src/export.cjs
bash src/record.sh >qa/render.log 2>&1
bash src/stills.sh
bash src/sample.sh
bash src/compare.sh
python3.12 src/package.py
```

生成对照图需要同级原版目录中的第 800 帧。未提供时跳过该图，不影响其余交付。

## 验收

主片为 1920 × 1080、30 fps、1,440 帧，H.264 视频和 AAC 立体声音频均为 48 秒。完整解码无报错，黑场检测阈值 0.1 秒、冻结检测阈值 0.4 秒，均未触发。抽看前后半场、箭雨和终局，试听万羽天征片段，采样峰值 −1.5 dB。桌面 Chrome 已检查俯视、自由视角和半速有声播放。未测试手机真机。
