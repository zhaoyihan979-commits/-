# 长风港 · Port Zephyr

[**在线试玩 · Fly now**](https://port-zephyr.zhaoyihan979.workers.dev/)　｜　[飞行指南与技术说明](./projects/port-zephyr/README.md)　｜　[浏览源代码](./projects/port-zephyr/web/)

[![点击进入长风港。飞艇正飞向云海上方的金色航门，远处是风车和灯塔。](./projects/port-zephyr/images/day.jpg)](https://port-zephyr.zhaoyihan979.workers.dev/)

驾驶飞艇，在浮岛之间找齐六道金色航门。也可以把航线交给自动巡航，站在艇首看夕阳，等灯塔亮起来。

*Fly an airship through six golden rings above the clouds, or take a guided tour and watch the harbor lights come on.*

## 试试这条航线

按 **F** 开启巡航，连按两次 **C** 切到艇首。穿过第一道航门时，按 **T** 看黄昏，再按一次进入夜航。遇到喜欢的画面，按 **P** 就能保存一张不带仪表的照片。

| 黄昏 · 艇首 | 夜航 · 灯塔 |
| --- | --- |
| [![从艇首看夕阳下的风车](./projects/port-zephyr/images/sunset.jpg)](https://port-zephyr.zhaoyihan979.workers.dev/) | [![夜航时的灯塔与浮岛](./projects/port-zephyr/images/night.jpg)](https://port-zephyr.zhaoyihan979.workers.dev/) |

## 关于项目

- **实时 3D**　用 JavaScript 生成港口与飞艇的几何模型，通过 WebGL 和 GLSL 绘制云层、水流与灯光。
- **自由飞行**　支持键盘和手机触控，可在跟随、全港俯瞰和艇首视角间切换。
- **环境音效**　Web Audio 在浏览器里合成风声、引擎声和穿环提示音，点击扬声器即可开启。

[Cloudflare 在线版](https://port-zephyr.zhaoyihan979.workers.dev/) 可直接在支持 WebGL 的浏览器中打开，无需登录。想在本地运行，请看[启动说明](./projects/port-zephyr/README.md#本地运行)。
