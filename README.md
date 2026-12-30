# <img src="assets/logo.svg" width="40" height="40" alt="YC"/> coding-skill

面向 Codex 的编程规则，按任务组合使用。

[在线文档](https://boy-twilight-lee.github.io/coding-skill/) · [规范前后对比](https://boy-twilight-lee.github.io/coding-skill/#compare) · [安装指南](#安装与更新)

| Skill                                                       | 适用范围与主要要求                                                                                                                                                                          | 上下文占用：入口 / 含全部引用 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------: |
| [command-execution-rules](command-execution-rules/SKILL.md) | 执行命令或编写自动化时，选择直接命令或 Python 编排，规范参数安全、工作目录、输出编码、超时处理和失败报告。                                                                                  |                 1.22k / 2.42k |
| [ts-code-rules](ts-code-rules/SKILL.md)                     | 约束 TypeScript、TSX 和 Vue TS 脚本的改动范围、源码分层、公共入口、导入、抽象与清理、参数校验归属、中文业务注释、空行、异步异常，以及逻辑和 UI 的重复防御。                         |                1.45k / 17.33k |
| [vue-code-rules](vue-code-rules/SKILL.md)                   | 约束 Vue 3 的 SFC 顺序、模板属性与 class 写法、自动导入、编译宏、props 访问、响应式 API 选择、组件目录与拆分，以及 provide/inject 上下文模式；脚本和样式同时配合 TS、CSS 规则。                              |                1.75k / 16.06k |
| [css-code-rules](css-code-rules/SKILL.md)                   | 约束 CSS、Less、Sass、SCSS 和 Vue 样式块的语言选择、作用域与提取、类名、DOM 嵌套、deep、布局、冗余声明、注释、空行和属性顺序。                                                      |                1.96k / 16.54k |
| **合计**                                                    | 四个 Skill 的文本量，按实际 token 数求和后取近似值。                                                                                                                                        |            **6.37k / 52.35k** |

按 `o200k_base` 统计；入口为 `SKILL.md`，含全部引用为入口加本 Skill 的 `references/**/*.md`，1k = 1000 tokens。

## 调用示例

安装后，在 Codex 中选中相关代码或说明文件路径，再发送下表中的提示词。点击任务名可查看完整代码对比、对应规则和验证方法。

| 任务 | 调用提示词 | 修改前 → 修改后 |
| --- | --- | --- |
| [订单加载](https://boy-twilight-lee.github.io/coding-skill/?skill=ts#compare) | 使用 `$ts-code-rules` 修复订单加载失败后一直转圈的问题，保留原始异常供调用方提示。 | 仅成功时结束加载 → 在 `try` 中等待请求，在 `finally` 中恢复状态 |
| [Vue 订单按钮](https://boy-twilight-lee.github.io/coding-skill/?skill=vue#compare) | 使用 `$vue-code-rules` 整理订单按钮，保留已完成样式和 `select` 事件参数。 | 分写 `class` 和 `:class` → 用一个数组绑定固定类和状态类 |
| [列表滚动](https://boy-twilight-lee.github.io/coding-skill/?skill=css#compare) | 使用 `$css-code-rules` 调整定高订单页，让工具栏换行后仍完整可见，只有列表滚动。 | 假设工具栏高 48px → 用纵向 Flex 布局让列表占满剩余空间 |
| [命令执行](https://boy-twilight-lee.github.io/coding-skill/?skill=command#compare) | 使用 `$command-execution-rules` 在 Python 中调用 `rg` 按原文搜索，区分未命中和执行失败。 | 拼接命令并混淆退出码 → 独立传参，分别处理匹配、未匹配和错误 |

## 安装与更新

克隆并打开本仓库后，将以下提示词发送给 Codex：

```text
请安装或更新当前仓库中的四个 Skill：

- command-execution-rules
- ts-code-rules
- vue-code-rules
- css-code-rules

1. 将四个完整目录同步到 CODEX_HOME/skills；未配置 CODEX_HOME 时使用当前用户目录下的 .codex/skills。保留目录结构和其他已安装 Skill。
2. 在同一 Codex 根目录的 AGENTS.md 中写入以下路由；文件不存在时创建，已有路由更新并去重，保留其他规则。

# Command Execution Skill Routing

For every task that executes shell or system commands, or writes, modifies, refactors, reviews, debugs, or completes command-execution helpers or automation scripts, always use the command-execution-rules skill, read every reference required by its Required Reference Loading section in full before acting, and treat its execution-method selection, argument-safety, subprocess, output, encoding, timeout, and failure-reporting rules as mandatory unless higher-priority instructions conflict.

# Vue Skill Routing

For every task that writes, modifies, refactors, reviews, debugs, or completes Vue project code, always use the vue-code-rules skill, read every reference required by its Required Reference Loading section in full before acting, and treat its template and component-architecture rules as mandatory unless higher-priority instructions conflict.

# TypeScript Skill Routing

For every task that writes, modifies, refactors, reviews, debugs, or completes TypeScript, TSX, Vue <script lang="ts"> or <script setup lang="ts"> code, always use the ts-code-rules skill, read every reference required by its Required Reference Loading section in full before acting, and treat its coding, type, import, async, source-layer, and formatting rules as mandatory unless higher-priority instructions conflict.

# CSS Skill Routing

For every task that writes, modifies, refactors, reviews, debugs, or completes CSS, Less, Sass, SCSS, or a Vue <style> block, always use the css-code-rules skill, read every reference required by its Required Reference Loading section in full before acting, and treat its style architecture, naming, scope, and layout rules as mandatory unless higher-priority instructions conflict.

3. 检查安装文件与引用是否完整，报告安装目录、AGENTS.md 路径及结果。
```

安装后在新的 Codex 任务中使用；如尚未识别，可重启 Codex。显式调用示例：`使用 $ts-code-rules 审查这次改动`。

## License

[MIT](LICENSE)
