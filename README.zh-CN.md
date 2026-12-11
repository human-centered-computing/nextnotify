[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[工作流程与算法（英文）](docs/WORKFLOW.md)

> 本私有仓库以 Framework 规范为基础。实现、发布和运行就绪情况需要分别审查。Framework 的原始材料和历史记录均予保留。
>
> [原始规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.md) · [规划与分析](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **本地化标准:** 英文是权威版本、默认语言和回退语言。语言选择器提供八种文档版本。 [HCC 政策](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## 仓库与模块依赖

- **独立产品仓库:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [Framework 仓库目录](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**相关模块与仓库（仅供设计参考，不代表已完成运行时集成）：**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [Framework 规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [Framework 规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [Framework 规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)

## 用途

NextLife 中针对事件触发警报、通知与投递偏好的应用工作区。

## 设计与验收标准（拟定）

规定事件来源、通信渠道、同意、投递偏好、重试和无障碍要求。避免不必要或误导的警报。

## 架构

应用专用配置、接口和集成在本模块维护。共享开源 Core 组件应独立管理版本，通过 [中央 Core 目录](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md)引用，而不是复制到本模块。

## 已有工作

NextLife 个人仓库中有 [现有应用工作区 NextNotify](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify)，可供后续评估和迁移参考；**其源代码和配置并未复制到本仓库**。迁移前须审查依赖、许可证、隐私与机密信息。

**状态:** 仅有文档框架；本仓库尚不包含迁移后的应用实现。

## 已实现的 MVP

独立通知 API、源端确认的已读生命周期和集成契约已实现。参见[实现与部署](docs/IMPLEMENTATION.md)。部署前还需在 NextLife 和 NextSupport 中进行配套修改。早期迁移说明描述的是历史上的文档框架。
