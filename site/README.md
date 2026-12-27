# 在线演示的构建与验证

从仓库根目录执行。GitHub Pages 直接发布 main 的 `/docs`。页面只使用本仓库静态资源，无需 API 密钥。克隆后可直接运行最后一行预览。

```sh
npm ci
node site/build.mjs
node site/test.mjs desktop
python3 -m http.server 8000 --directory docs --bind 127.0.0.1
```

浏览器打开 [本地首页](http://127.0.0.1:8000/)。角色链接末尾的动作从 0 编号，例如 `#ember/2` 是三连斩。战局使用 `#raid/12`。分享链接保留所选动作或战局编号，重新打开从头播放。

- `docs/index.html`、`hall.css`、`hall.js` 是大厅源文件。每次切换卸载上一个内嵌播放器。战局直接读取同一次模拟的每帧状态，竖屏显示队员血量与决策。
- `build.mjs` 仅重建 `docs/app` 和发布标记。它校验四个单人 GLB 与 V4 的一致性，打包每人的 GLB 与 WAV，共用 Three.js。需要支持 WebGL 2 和 DecompressionStream 的浏览器。
- 测试使用 Chrome 稳定版与 Playwright Core。默认截图在仓库旁的 `output/moonfall-pages/`。可设置 `SHOTS` 指定目录，结尾加斜线。设置 `PUBLIC_URL=https://zhgarylu.github.io/bob-blender-3d-game/` 后执行 `node site/test.mjs live` 可检查线上站点。测试包括切换全部动作、种子、镜头和模拟无 WebGL 的视频回退。
- `node site/test.mjs assets` 会重拍四个头像，常规构建不需要。备用视频已包含在 `docs/clips`。如需重压，用[视频索引](../videos/README.md)中的 V2 战士、法师、弓手、影刃完整版和 V4 第 12 局，按 `site/video.sh` 所列文件名还原到各工程的 deliver 目录，再运行 `bash site/video.sh`，需要 FFmpeg。
- 发布时一起提交大厅文件、`docs/app` 和更新的资源。等 Pages 构建成功后，用上面的线上测试检查子目录资源及深链接。
