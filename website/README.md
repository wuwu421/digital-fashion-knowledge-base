# METIS · 数字时尚知识库
首页采用浅暖灰渐变、半透明毛玻璃流体与随曲面朝向变化的文字入口。

## 当前首页
- 档案库 / Archive、知识探索 / Explore、知识关联 / Connect、对话检索 / Ask 共享同一套表面绑定、透视、缩放和正面白色发光效果。
- 拖动流体旋转，中心位置固定，释放后保留朝向。
- 点击入口体验平滑形变，再次点击或双击流体恢复球形。
- 对话检索暂为入口，不连接 AI 服务。
- 键盘聚焦流体后可用方向键旋转，R 或 Escape 恢复球形。
- 尊重减少动态效果设置；页面隐藏时暂停更新。

## 本地运行
需要 Node.js 22 或更新版本：
npm ci
npm start

打开 http://127.0.0.1:4173/ 。

## 静态构建
npm run build

将 dist/ 作为静态站点目录。三维依赖由 npm 安装后复制到 vendor/，运行时不依赖 CDN。

## 代码
index.html 为原生清晰文字和四入口；app.js 为场景及交互；surface-labels.js 为表面文字投影；
morphs.js 为目标形变；shaders.js 为毛玻璃、曲面虹彩和持续起伏。

本仓库不包含 Obsidian source 原始资料、私人内容、内部管理文件或 API 密钥。

## 开源来源
- Three.js 0.180.0：https://github.com/mrdoob/three.js ，MIT。
- three-custom-shader-material 6.4.0：https://github.com/FarazzShaikh/THREE-CustomShaderMaterial ，MIT。
安装及构建会保留两者的版权和许可文件。项目当前未使用 React Bits 源码。
