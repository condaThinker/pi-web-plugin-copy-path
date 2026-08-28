# 变更日志（Changelog）

## 1.1.0 — 2026-08-29

### 摘要

适配 pi-web 1.202608.2 的浏览器端插件机制变更（插件 API v1 → v2，以及 manifest 对 `browserRoot` 的强制要求）。本次升级后插件一度失效，排查确认两个独立根因并均已修复，本地验证运行正常。

### 问题 1：升级后插件未被发现（manifest 缺失）

- **现象**：pi-web 升级到 1.202608.2 后，插件未出现在插件列表中，如同从未安装。
- **根因**：新版要求 `package.json` 的 `piWeb.plugins` 条目必须声明 `browserRoot` 字段。旧版插件包缺少该字段，catalog 在解析时将其**静默跳过**，诊断信息为：

  ```
  invalid-package: PI WEB plugin <id> with a browser module must declare browserRoot
  ```

  由于是静默跳过，manifest 中直接缺失该插件，界面上无任何错误提示。
- **修复**：在 `package.json` 的 `piWeb.plugins` 条目中增加 `"browserRoot": "."`。

### 问题 2：插件被发现但功能不生效（activate 从未执行）

- **现象**：修复问题 1 后插件出现在列表中，但右键菜单（铃铛图标 / 复制绝对路径右键项）均不出现，且无任何日志输出。
- **根因**：pi-web 1.202608.2 将浏览器端插件 API 从 v1 升级到 v2，并在注册阶段做**硬校验**（源码逻辑近似 `if (o !== 2) throw`）。`apiVersion: 1` 的插件在注册校验时被直接拒绝，报错：

  ```
  Unsupported browser plugin API version ... expected 2
  ```

  因此 `activate` 函数从不执行，导致插件功能完全不生效。
- **修复**：将 `pi-web-plugin.js` 中的 `apiVersion` 从 `1` 改为 `2`。

### 诊断方法（可选，供复现与排查）

若插件再次出现"未被发现"或"不生效"的情况，可通过以下方式在 Node 侧打印插件 catalog 的 snapshot 诊断：

```js
import { PiWebPluginCatalog } from "pi-web"; // 或相应的 catalog 导出
// piWebDataDir 为 PI WEB 数据目录（存放插件 manifest）
const catalog = new PiWebPluginCatalog({ piWebDataDir });
const diag = catalog.getPluginSnapshots(); // 或等价 API
console.log(diag); // 查看各插件的 valid / invalid-package 诊断
```

上述诊断可确认插件是否因 `browserRoot` 缺失或 API 版本不符被 catalog 跳过/拒绝。

### 变更文件

- `package.json`：版本 `1.0.0` → `1.1.0`；`piWeb.plugins` 条目新增 `"browserRoot": "."`。
- `pi-web-plugin.js`：`apiVersion` `1` → `2`。
- `README.md`：更新 API 版本描述，新增兼容性说明。
