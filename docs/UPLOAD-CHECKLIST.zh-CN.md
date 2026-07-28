# 发布上传清单

发布时最简单的做法是：上传最终压缩包解压后的整个目录。下面是白名单内每个文件或目录的作用。

## 一、网页运行代码

| 文件或目录 | 作用 |
| --- | --- |
| `app/page.tsx` | 主页面和完整操作流程 |
| `app/layout.tsx` | 网页标题、说明和基础页面框架 |
| `app/globals.css` | 全部页面样式、两套配色和动画 |
| `app/api/distill/route.ts` | 把当前资料、当前提示词和 API Key 转发给所选模型 |
| `app/api/export/word/route.ts` | 把蒸馏结果生成 Word 文件 |
| `components/site-chrome.tsx` | 首屏、导航、教程入口、公众号和页尾 |
| `components/file-upload.tsx` | 文件上传和资料类型选择 |
| `components/theme-switcher.tsx` | 暖棕纸白、蓝天白云配色切换 |
| `components/desktop-pet.tsx` | 右下角猫咪状态和动作 |

## 二、蒸馏与产品配置

| 文件或目录 | 作用 |
| --- | --- |
| `config/subjects.ts` | 科目名称、顺序和对应提示词 |
| `config/providers.ts` | DeepSeek、通义千问、豆包、智谱和自定义接口配置 |
| `config/site.ts` | 公众号教程和 AI 学习网页链接 |
| `lib/materials.ts` | 文件读取、逐字稿识别和完整课程语料组合 |
| `lib/distillation-client.ts` | 浏览器端蒸馏请求和来源线索整理 |
| `lib/distillation-instructions.ts` | 课程地图、试蒸馏和全量蒸馏规则 |
| `lib/openai-compatible.ts` | 兼容国内模型平台的返回格式 |
| `lib/download.ts` | Markdown 等文件下载工具 |
| `public/prompts/verbal-v1.txt` | 言语理解提示词 |
| `public/prompts/data-v1.txt` | 资料分析提示词 |
| `public/prompts/judgment-text-v1.txt` | 判断推理文字题提示词 |
| `public/prompts/custom-v1.txt` | 其他科目自定义提示词模板 |

四份提示词需要一起上传，供用户选择科目时分别读取；每次蒸馏只发送当前选中的一份。

## 三、页面正式素材

| 文件或目录 | 作用 |
| --- | --- |
| `public/contact/yizhi-ai-map-qrcode.jpg` | 易知的 AI 地图公众号二维码 |
| `public/pet/idle.webp` | 猫咪空闲坐姿 |
| `public/pet/peek.webp` | 猫咪歪头动作 |
| `public/pet/smile.webp` | 猫咪微笑动作 |
| `public/pet/grooming.webp` | 猫咪舔爪动作 |
| `public/pet/sleep.webp` | 猫咪睡觉状态 |
| `public/pet/processing.webp` | 蒸馏时电脑工作状态 |
| `public/pet/success.webp` | 蒸馏完成举爪状态 |

## 四、Cloudflare Workers 发布配置

| 文件或目录 | 作用 |
| --- | --- |
| `package.json` | 项目名称、运行命令和依赖清单 |
| `package-lock.json` | 固定依赖版本，保证不同电脑安装结果一致 |
| `wrangler.jsonc` | Cloudflare Worker 名称、入口和兼容配置 |
| `vite.config.ts` | Cloudflare 专用构建配置 |
| `worker/index.ts` | Cloudflare Worker 入口 |
| `next.config.ts` | Next.js 配置入口 |
| `tsconfig.json` | TypeScript 检查配置 |
| `eslint.config.mjs` | 代码检查配置 |
| `.gitignore` | 防止把密钥、依赖和构建缓存上传到 GitHub |

## 五、说明与测试

| 文件或目录 | 作用 |
| --- | --- |
| `README.md` | 安装、运行和发布说明 |
| `docs/ARCHITECTURE.zh-CN.md` | 系统结构、蒸馏逻辑和维护位置 |
| `docs/UPLOAD-CHECKLIST.zh-CN.md` | 本上传清单 |
| `tests/product-contract.test.mjs` | 防止核心功能在以后修改时被误删 |

## 六、不要上传

以下内容不属于发布源码，最终压缩包中不应出现：

| 文件或目录 | 不上传原因 |
| --- | --- |
| `public/og.png` | 已废弃的旧版分享预览图 |
| `public/favicon.svg` | 已废弃的旧模板图标 |
| `.openai/` | Codex Sites 专用信息，与 Cloudflare Workers/GitHub 无关 |
| `build/sites-vite-plugin.ts` | Codex Sites 专用打包逻辑 |
| `app/_sites-preview/` | 已删除的旧站点预览目录 |
| `app/api/prompts/` | 已取消的旧提示词接口；当前提示词按科目直接读取 |
| `node_modules/` | 本机安装的依赖，体积大，Cloudflare 会重新安装 |
| `.next/` | Next.js 本机构建缓存 |
| `dist/` | Cloudflare 本机构建产物，发布平台会重新生成 |
| `.wrangler/` | Cloudflare 本机登录和缓存信息 |
| `.git/` | 本机 Git 历史，不应放进压缩包 |
| `.DS_Store`、`._*` | macOS 自动生成的无关文件 |
| `next-env.d.ts`、`*.tsbuildinfo` | 构建时自动生成 |
| `.env*`、`*.pem` | 可能包含密钥或私密配置 |
