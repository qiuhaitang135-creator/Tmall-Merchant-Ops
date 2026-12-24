<div align="center">

# 天猫双十一大促商家筛选与分层运营

活动前筛选重点扶持商家，活动后定位高互动、低转化店铺并制定跟进方案。

**[打开在线演示](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/)**　·　[直接体验选商回测](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#backtest-30)　·　[查看商家分层](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#merchants)　·　[下载离线版](https://github.com/qiuhaitang135-creator/Tmall-Merchant-Ops/raw/refs/heads/main/docs/index.html)

</div>

## 项目背景

针对双十一大促期间平台运营资源有限、商家转化表现参差不齐的问题，基于天猫 5,492 万余条真实用户行为记录，模拟平台商家运营场景，制定大促前商家筛选策略及大促后商家分层扶持方案。

## 核心工作

**活动前——商家筛选**　分析大促前 7 天用户的点击、收藏、加购及回访行为，发现多日访问且有收藏或加购行为的用户购买率为 **38.24%**，约为单日仅点击用户的 4 倍，据此将回访人数、收藏加购人数纳入商家筛选指标。

**活动前——策略验证**　模拟平台仅能重点支持 30 家商家的场景，对比三种选商策略。通过双十一实际购买数据回测，按多日回访人数筛选的商家覆盖购买人次较按互动人数筛选高 **7.55%**，为大促资源分配提供参考。

**活动后——商家分层**　结合预热期用户互动规模与活动当天购买转化率，对 **4,995 家商家**进行分层，筛选出 **676 家高互动、低转化商家**，作为重点经营诊断及后续扶持对象。

**活动后——经营诊断**　以典型低转化商家为例，发现其购买转化率为 **8.40%**，低于同类目商家的 10.93%。进一步分析主推商品表现，围绕库存、优惠门槛及活动页面制定排查清单、商家沟通话术和跟进方案。

**工具搭建**　借助 AI 对开源 EcomInsight 进行二次开发，搭建可视化商家运营工作台，支持商家分层、同类对标、策略回测及跟进名单导出。

[![选商回测：对比同样 30 个名额下的三种商家筛选策略](assets/backtest.png)](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#backtest-30)

## 如果只能支持 30 家商家，应该选谁？

在双十一样本中，按**多日回访人数**选出的 30 家店铺覆盖了 44,797 个购买配对，比按互动人数筛选多覆盖 3,143 对。把名额改成 20 家，两种规则的覆盖量持平。扩大到 100 家时，收藏或加购人数领先。

| 支持名额 | 按互动人数 | 按收藏或加购人数 | 按多日回访人数 |
| ---: | ---: | ---: | ---: |
| 10 家 | 22,362 | 21,953 | **23,318** |
| 20 家 | **34,058** | 33,211 | **34,058** |
| 30 家 | 41,654 | 44,355 | **44,797** |
| 50 家 | 57,275 | 61,136 | **61,278** |
| 100 家 | 87,308 | **91,515** | 91,273 |

> 一个购买配对指一名预热用户在验证日到同一家店购买。同一用户在同一店多次购买计一次，跨店分别计数。这些数字衡量名单覆盖的自然购买，不能据此推断运营扶持带来的新增成交。

## 三步体验

1. **[活动前选商](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#backtest-30)**　切换名额和排序规则。每期只用验证日前七天的行为选商，导出的活动前名单不含购买结果。
2. **[活动后诊断](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#merchants)**　在双十一的 4,995 家店铺中，676 家预热互动人数达到 500 人，购买率却低于样本整体水平。进入“重点诊断”并搜索 **3698**，可以看到该店购买率为 8.40%，其他 127 家同主类目店铺合计为 10.93%。
3. **跟进与复查**　点击商家编号查看主推商品，记录需要核实的库存、优惠门槛和活动页面问题，导出 CSV。跟进记录保存在浏览器本地，演示不会向商家发送消息。

<details>
<summary><strong>展开大促复盘截图与人群分析</strong></summary>

![大促复盘与四组用户的购买表现](assets/overview.png)

双十一前七天，312,553 名用户与 4,995 家商家形成 2,388,384 个互动配对，其中 336,306 对在活动当天发生同店购买。多日互动且有收藏或加购行为的组购买率为 38.24%，单日仅点击组为 9.62%。分组差异只能描述相关性。

</details>

## 数据与方法

原始数据来自 [Kaggle · Tmall 匿名行为日志](https://www.kaggle.com/datasets/ripeng/tmalldata)，共 54,925,330 行。项目截取 10 月 21 日至 11 月 11 日的记录，在 10 月 28 日、11 月 4 日、11 月 11 日分别验证。日志只提供月日。竞赛样本围绕双十一抽取，不能外推天猫全站表现。

每期只对预热互动至少 100 人的店铺排名。同分时依次按互动人数降序、商家编号升序。活动后分层使用验证日结果，与活动前排名分开。样本缺少成交金额、成本及真实库存，无法核算 GMV、利润或缺货损失。

[数据字典](data/README.md) · [指标配置](configs/tmall.yaml) · [完整统计口径](https://qiuhaitang135-creator.github.io/Tmall-Merchant-Ops/#method)

## 运行与复现

**直接使用**　下载 [离线 HTML](https://github.com/qiuhaitang135-creator/Tmall-Merchant-Ops/raw/refs/heads/main/docs/index.html) 后用浏览器打开，无需服务器。也可从仓库 ZIP 中打开 [docs/index.html](docs/index.html)。

**重建页面**　使用 Python 3.12，在仓库根目录运行以下命令。随附的商家级汇总足以重建演示，无需下载原始日志。

    python src/build.py
    python -m unittest discover -s tests

<details>
<summary><strong>从原始行为日志复现</strong></summary>

从数据源下载包含 tmall_user_log_.csv 的压缩包，保存至仓库上一级的 tmall.zip。先核对 [原始文件摘要](data/source.json)，然后运行以下命令。

    python -m pip install -r requirements.txt
    python src/prepare.py ../tmall.zip
    python src/analyse.py
    python src/build.py
    python -m unittest discover -s tests

准备脚本分块读取原始日志，筛出的 data/window.csv 仅在本地保存。分析脚本按用户与店铺去重后生成三期汇总，并校验购买配对数与指标分解结果。完整分析需要较多内存和磁盘空间。

</details>

<details>
<summary><strong>界面测试与项目结构</strong></summary>

界面测试使用 Node.js、Playwright 和 Microsoft Edge，涵盖页面直达链接、切换时间窗口、名单导出、本地跟进记录与移动端布局。

    npm install --no-save playwright
    node tests/smoke.cjs

| 路径 | 用途 |
| --- | --- |
| [src](src) | 数据准备、策略分析与静态站点构建 |
| [src/web](src/web) | HTML 模板、样式及交互逻辑 |
| [src/ecominsight](src/ecominsight) | 上游指标注册表与驱动树引擎 |
| [configs](configs) · [data](data) | 指标定义、商家汇总与来源摘要 |
| [docs](docs) · [assets](assets) | GitHub Pages 发布目录与项目截图 |
| [tests](tests) | 数据一致性与浏览器测试 |

</details>

## 项目来源与许可

基于 [EcomInsight · cf68e49](https://github.com/jiachenming77-art/EcomInsight/tree/cf68e49) 二次开发。复用指标注册表和驱动树，新增天猫日志处理、人群分析、商家诊断、选商回测及离线工作台。项目使用 AI 辅助开发，面向非商业学习与展示。

代码沿用 [PolyForm Noncommercial 1.0.0](LICENSE.md)，详见 [NOTICE.md](NOTICE.md)。数据使用受原数据源条款约束，仓库不分发用户级原始日志。

Required Notice: Copyright 小马学数分 (xiaomaxueshufen, https://github.com/xiaomaxueshufen)
