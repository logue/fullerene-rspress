---
description: 介绍 Logue 的 Rspress 主题是什么、包含哪些内容，以及其 CSS 的组织方式。
---

# 介绍

Fullerene 是 Logue 为 [Rspress](https://rspress.rs/) 制作的主题，其设计基于 [IBM Carbon](https://carbondesignsystem.com/)。它不是 Carbon 的官方主题。

## 主题包含的内容

- [IBM Plex](https://www.ibm.com/plex/) 字体（Sans、Mono、Sans JP、Sans KR、Sans SC、Sans TC），以及用于表情符号的 [Twemoji](https://github.com/jdecked/twemoji)。
- Carbon 的文字样式，以及 `cds--type-body-01` 等排版工具类。
- Carbon `white` 主题的 `--cds-*` 令牌；当 Rspress 处于深色模式（`html.rp-dark`）时，则使用 `g100` 主题的令牌。
- 从这些令牌到 Rspress CSS 变量（`--rp-*`）的映射：颜色、`:::tip` 等容器、代码块，以及 Shiki 的语法颜色。

主题只加载 Carbon 的这些部分，不包含 Carbon 的组件 CSS、网格和样式重置。

## 令牌命名

- 来自 Carbon 的令牌保留 Carbon 的名称（`--cds-*`）。`@carbon/web-components` 等 Carbon 自己的组件也读取同样的令牌。
- Fullerene 添加的令牌使用 `--c60-*` 前缀，因此不会与 Carbon 后续版本可能新增的令牌冲突。

Carbon 过去曾在主版本之间重命名令牌。因此 `@carbon/styles` 的主版本是固定的，升级主版本时需要检查令牌名称。

## Web Components

令牌以自定义属性的形式设置在 `html` 元素上。自定义属性会继承到 Shadow DOM 中，因此页面上的 Web Component 可以读取 `var(--cds-text-primary)`，无需额外代码即可跟随浅色和深色主题。
