# 三视角视频评测

[打开 GitHub Pages 演示](https://isqingyun.github.io/robot-video-metrics-demo/)

公开演示沿用计算工作台的界面。按头部、左腕和右腕分别选择原始视频与压缩视频，即可预览文件配对与双腕中央 24×24 像素的计分区域。打开[合成样例](https://isqingyun.github.io/robot-video-metrics-demo/#demo)可以查看 MS-SSIM、PSNR、SSIM、VSD 和 MV-RoleLocal 实际计算得到的分视角与汇总结果。

[指标目录](https://isqingyun.github.io/robot-video-metrics-demo/#catalog)按传统指标、代理指标和关键指标分组，共 23 项。展开指标可查看定义、所需输入和计算状态。计算服务已实现 5 项，另有 18 项预留接口。

演示页中的文件选择只在当前浏览器中生效。页面上的示例分数来自合成测试视频。需要评测自己的文件时，请使用已部署的计算工作台。

站点使用仓库根目录的静态文件，无需安装依赖或执行构建。发布来源可在仓库的 `Settings → Pages` 中查看。
