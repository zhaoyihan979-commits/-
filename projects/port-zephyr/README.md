# 长风港 · Port Zephyr

[**进入云海飞行**](https://port-zephyr.zhaoyihan979.workers.dev/)　｜　[浏览源代码](./web/)　｜　[返回 GitHub 主页](https://github.com/zhaoyihan979-commits)

[![白天的长风港，远处有风车、石桥与红白相间的灯塔](./images/day.jpg)](https://port-zephyr.zhaoyihan979.workers.dev/)

长风港是一座由浏览器实时绘制的浮空港口。你可以驾驶飞艇寻找六道金色航门，也可以让飞艇沿固定航线巡航，站在艇首，看灯塔的光束扫过云海。

*A browser-based WebGL airship flight through floating islands. Press **F** for a guided loop, **C** to switch cameras and **T** to cycle through daylight, sunset and night.*

| 黄昏 · 艇首视角 | 夜间 · 灯塔巡航 |
| --- | --- |
| ![黄昏时从艇首看向风车和圆环](./images/sunset.jpg) | ![月光下的浮岛与灯塔光束](./images/night.jpg) |

## 第一次飞行

1. 打开[在线版](https://port-zephyr.zhaoyihan979.workers.dev/)，点击 **开启巡航**。飞艇会回到固定航线并自动穿过六道航门。
2. 连按两次 **C** 切到艇首。按 **T** 进入黄昏，再按一次就能看见夜航灯光。
3. 按 **W** 接管飞艇。右下角雷达上，金色圆环代表尚未通过的航门，绿色代表已通过。完成全部六道后，可在右上角 **?** 里重置。

## 操作

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 加速 / 减速至悬停 | W / S | ＋ / − |
| 左转 / 右转 | A / D | 左右转向键 |
| 上升 / 下降 | Q / E | 上下方向键 |
| 环视 / 缩放 | 拖动 / 滚轮 | 单指拖动 / 双指缩放 |
| 跟随、俯瞰、艇首 | C | 底部视角按钮 |
| 开启或退出巡航 | F | 底部巡航按钮 |
| 晴空、黄昏、星夜 | T | 太阳图标 |
| 保存无界面 PNG | P | 相机图标 |

双击画面可恢复跟随视角。声音默认关闭，点击扬声器开启风声、引擎声和穿环提示音。

## 实现细节

- **场景**　用 JavaScript 生成浮岛、风车、桥梁和飞艇的三角网格。静态建筑合并绘制，螺旋桨、风车与其他飞艇独立运动。
- **光照**　WebGL 着色器绘制天空、雾和水流。静态港区预先生成阴影贴图，入夜后叠加灯光与旋转光束。
- **航线与判定**　自动巡航沿椭圆移动并随航线改变高度。每一帧检查飞艇的运动线段是否穿过航门平面，再判断交点是否位于圆环内。
- **声音**　Web Audio 在浏览器内合成风声、引擎声与穿环和弦。引擎音高随航速变化。

## 本地运行

网页无需安装前端依赖。将 [web](./web/) 目录完整下载到本地，进入该目录后使用 Python 3 启动静态服务器。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器中打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。若画面未启动，请确认浏览器支持 WebGL 并已开启图形加速。

| 文件 | 用途 |
| --- | --- |
| [index.html](./web/index.html) | 界面、仪表、触控与飞行指南 |
| [engine.js](./web/engine.js) | 矩阵运算、网格、着色器、云层和阴影 |
| [port.js](./web/port.js) | 港区建筑、飞艇、航门与场景布局 |
| [light.js](./web/light.js) | 夜航光晕和灯塔光束 |
| [flight.js](./web/flight.js) | 飞行控制、镜头、音频、雷达与穿环判定 |

## 在线版本

Cloudflare Workers 提供 HTML 和四个 JavaScript 文件。渲染与交互都在浏览器内完成，试玩无需登录。当前版本由 Cloudflare 直接部署，修改 GitHub 文件后需要重新部署才会更新线上页面。
