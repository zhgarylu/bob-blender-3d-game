# 14 个视频文件

原始 MP4 在 [v1.0.0 Release](https://github.com/zhgarylu/bob-blender-3d-game/releases/tag/v1.0.0)。下表可逐个下载，每个工程的 README 给出了对应的动作和检查方法。[manifest.json](manifest.json) 记录源路径、文件名、字节数、SHA-256、片长与尺寸。

|视频下载|时长|画幅|文件大小|
|---|---:|---:|---:|
|[重甲战士 · 烬角 V1](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/01-Emberhorn-V1.mp4)|10.57 秒|1280 × 960|9.0 MiB|
|[重甲战士 · 烬角 V2](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/02-Emberhorn-V2.mp4)|9.40 秒|1152 × 864|8.9 MiB|
|[星陨法师 · 星璃](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/03-Asteria.mp4)|12.13 秒|1920 × 1080|22.2 MiB|
|[疾风弓手 · 青翎](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/04-Qingling.mp4)|14.67 秒|1920 × 1080|19.8 MiB|
|[双环影刃 · 蚀月，半速接刃无特效](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/05-Shiyue-Clean.mp4)|6.00 秒|1920 × 1080|7.0 MiB|
|[双环影刃 · 蚀月](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/05-Shiyue.mp4)|15.00 秒|1920 × 1080|26.4 MiB|
|[四人团战 V1](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/06-Moonfall-V1.mp4)|41.00 秒|1920 × 1080|131.6 MiB|
|[四人团战 V1 预览](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/06-Moonfall-V1-Preview.mp4)|41.00 秒|1280 × 720|26.3 MiB|
|[清晰视角 V2](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/07-Moonfall-V2.mp4)|48.00 秒|1920 × 1080|51.0 MiB|
|[追击与闪避 V3](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/08-Moonfall-V3.mp4)|36.00 秒|1920 × 1080|57.9 MiB|
|[追击与闪避 V3 预览](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/08-Moonfall-V3-Preview.mp4)|36.00 秒|1280 × 720|14.4 MiB|
|[自主战斗 V4 · 上下同步对照](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Compare.mp4)|32.00 秒|1088 × 1230|25.3 MiB|
|[自主战斗 V4 · 12 号局](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Seed12.mp4)|32.00 秒|1920 × 1080|51.8 MiB|
|[自主战斗 V4 · 17 号局](https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/09-Moonfall-V4-Seed17.mp4)|32.20 秒|1920 × 1080|49.5 MiB|

## 恢复到项目目录

在仓库根目录使用 Python 3.11 或更高版本。脚本从本仓库的正式发行版下载，校验大小和 SHA-256 后才写入每个工程的 deliver 目录。已有文件如果与原片不同，脚本会保留现有文件并报告差异。

```bash
python3 videos/fetch.py 09          # 仅 V4
python3 videos/fetch.py 01 02 03 04 05   # 所有单人演示
python3 videos/fetch.py             # 全部 14 个
python3 videos/fetch.py --verify    # 离线复验
```

[上下同步对照](../episodes/bob-moonfall-v4/deliver/Compare.mp4) 也随 Git 仓库提供。其他 MP4 在第一次下载后可按项目说明中的本地路径打开。
