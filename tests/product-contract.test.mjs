import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("保留首版的核心流程与国内模型入口", async () => {
  const [page, subjects, providers] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("config/subjects.ts", root), "utf8"),
    readFile(new URL("config/providers.ts", root), "utf8"),
  ]);
  const productSource = `${page}\n${subjects}\n${providers}`;

  assert.match(productSource, /课程主要资料/);
  assert.match(productSource, /题本、答案、笔记等补充资料/);
  assert.match(productSource, /言语理解/);
  assert.match(productSource, /资料分析/);
  assert.match(productSource, /判断推理/);
  assert.match(productSource, /其他科目/);
  assert.match(productSource, /待更新｜可自定义本次蒸馏提示词/);
  assert.match(productSource, /DeepSeek/);
  assert.match(productSource, /通义千问/);
  assert.match(productSource, /豆包大模型/);
  assert.match(productSource, /智谱 GLM/);
  assert.match(productSource, /先试蒸馏一部分/);
  assert.match(productSource, /效果满意，继续蒸馏全部/);
});

test("结果区只保留 Word 与 Markdown 下载", async () => {
  const page = await readFile(new URL("app/page.tsx", root), "utf8");

  assert.match(page, /下载 Word/);
  assert.match(page, /下载 Markdown/);
  assert.match(page, /下载课程地图/);
  assert.match(page, /蒸馏成品/);
  assert.match(page, /来源线索/);
  assert.match(page, /用于回到题本或逐字稿快速核对/);
  assert.doesNotMatch(page, /进入简单校对/);
  assert.doesNotMatch(page, /重新蒸馏本节/);
  assert.doesNotMatch(page, /复制全部/);
  assert.doesNotMatch(page, /navigator\.clipboard/);
});

test("公众号教程支持直接打开和复制，二维码绕过图片优化", async () => {
  const [site, chrome, copyButton] = await Promise.all([
    readFile(new URL("config/site.ts", root), "utf8"),
    readFile(new URL("components/site-chrome.tsx", root), "utf8"),
    readFile(new URL("components/copy-link-button.tsx", root), "utf8"),
  ]);

  assert.match(site, /mp\.weixin\.qq\.com\/s\/5BmyD26MxQUNGQFzvWAC5Q/);
  assert.match(chrome, /直接打开教程/);
  assert.match(chrome, /<CopyLinkButton/);
  assert.match(chrome, /unoptimized/);
  assert.match(copyButton, /navigator\.clipboard\.writeText/);
  assert.match(copyButton, /已复制，去微信打开/);
});

test("模型调用、内置提示词和 Word 导出均已存在", async () => {
  await Promise.all([
    access(new URL("app/api/distill/route.ts", root)),
    access(new URL("app/api/export/word/route.ts", root)),
    access(new URL("public/prompts/verbal-v1.txt", root)),
    access(new URL("public/prompts/data-v1.txt", root)),
    access(new URL("public/prompts/judgment-text-v1.txt", root)),
    access(new URL("public/prompts/custom-v1.txt", root)),
  ]);
});

test("科目核验与老师思路保留规则已经接入", async () => {
  const [page, materials, fileUpload, distill, verbal, data, judgment] =
    await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("lib/materials.ts", root), "utf8"),
    readFile(new URL("components/file-upload.tsx", root), "utf8"),
    Promise.all([
      readFile(new URL("app/api/distill/route.ts", root), "utf8"),
      readFile(new URL("lib/distillation-instructions.ts", root), "utf8"),
    ]).then((parts) => parts.join("\n")),
    readFile(new URL("public/prompts/verbal-v1.txt", root), "utf8"),
    readFile(new URL("public/prompts/data-v1.txt", root), "utf8"),
    readFile(new URL("public/prompts/judgment-text-v1.txt", root), "utf8"),
    ]);

  assert.match(distill, /SUBJECT_MISMATCH/);
  assert.match(distill, /expectedSubject/);
  assert.match(`${page}\n${materials}`, /buildCourseCorpus/);
  assert.match(`${materials}\n${fileUpload}`, /逐字稿\/字幕/);
  for (const prompt of [verbal, data, judgment]) {
    assert.match(prompt, /最高优先级：保留老师的思路和个人方法/);
    assert.match(prompt, /整理后的复习结论/);
  }
});

test("课程地图、全局蒸馏和来源线索已接入", async () => {
  const [page, css, route, instructions] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
    readFile(new URL("app/api/distill/route.ts", root), "utf8"),
    readFile(new URL("lib/distillation-instructions.ts", root), "utf8"),
  ]);
  const distill = `${route}\n${instructions}`;

  assert.match(page, /课程地图/);
  assert.match(page, /整节课一次性全局整理/);
  assert.match(page, /完成一次蒸馏约 0\.2 元起/);
  assert.doesNotMatch(page, /预计输入|预计输出区间|填写当前模型单价/);
  assert.doesNotMatch(`${page}\n${css}`, /cat-assistant|golden-cat/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(distill, /mode === "map"/);
  assert.match(distill, /SOURCE:/);
  assert.doesNotMatch(page, /暂停/);
});

test("桌面宠物独立接入任务状态，并使用本地轻量素材", async () => {
  const [page, pet, css] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/desktop-pet.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
    ...[
      "idle.webp",
      "peek.webp",
      "smile.webp",
      "grooming.webp",
      "sleep.webp",
      "processing.webp",
      "success.webp",
    ].map((file) => access(new URL(`public/pet/${file}`, root))),
  ]);

  assert.match(page, /DesktopPet/);
  assert.match(page, /status === "previewing" \|\| status === "running"/);
  assert.match(page, /setStatus\("done"\)/);
  assert.match(page, /showPetSuccess\(\)/);
  assert.match(pet, /PetStatus = "idle" \| "processing" \| "success"/);
  assert.match(pet, /120_000/);
  assert.match(pet, /randomIdleDelay/);
  assert.match(pet, /processing\.webp/);
  assert.match(pet, /success\.webp/);
  assert.doesNotMatch(pet, /mousemove/);
  assert.match(css, /desktop-pet/);
  assert.match(css, /prefers-reduced-motion/);
});

test("系统不再按字符分片、限制文件大小或设置短输出和请求超时", async () => {
  const [materials, route, instructions] = await Promise.all([
    readFile(new URL("lib/materials.ts", root), "utf8"),
    readFile(new URL("app/api/distill/route.ts", root), "utf8"),
    readFile(new URL("lib/distillation-instructions.ts", root), "utf8"),
  ]);
  const distill = `${route}\n${instructions}`;

  assert.doesNotMatch(materials, /unitPartSize|splitLongText|maxFileSize|12MB/);
  assert.doesNotMatch(distill, /8192|AbortSignal\.timeout|maxDuration/);
  assert.match(distill, /providerConfig\?\.maxOutputTokens/);
  assert.match(distill, /完整课程资料/);
  assert.match(distill, /不得把各片段机械拼接/);
});

test("科目、模型和公众号入口均有单一配置入口", async () => {
  const [subjects, providers, site, page, distillRoute] = await Promise.all([
    readFile(new URL("config/subjects.ts", root), "utf8"),
    readFile(new URL("config/providers.ts", root), "utf8"),
    readFile(new URL("config/site.ts", root), "utf8"),
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/api/distill/route.ts", root), "utf8"),
  ]);

  assert.match(subjects, /promptUrl/);
  assert.match(providers, /endpoint/);
  assert.match(site, /preparationGuide/);
  assert.match(site, /learningSystem/);
  assert.match(page, /promptUrl/);
  assert.match(distillRoute, /getProvider/);
});

test("只读取并发送当前选择科目的提示词", async () => {
  const [page, subjects, client] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("config/subjects.ts", root), "utf8"),
    readFile(new URL("lib/distillation-client.ts", root), "utf8"),
  ]);

  assert.match(subjects, /\/prompts\/verbal-v1\.txt/);
  assert.match(subjects, /\/prompts\/data-v1\.txt/);
  assert.match(subjects, /\/prompts\/judgment-text-v1\.txt/);
  assert.match(page, /fetch\(promptUrl\)/);
  assert.match(page, /prompt,/);
  assert.match(client, /body: JSON\.stringify\(input\)/);
  assert.doesNotMatch(page, /Promise\.all\([^)]*prompts/s);
});

test("国内平台默认使用高能力长上下文模型，并预留学习系统入口", async () => {
  const [providers, page, site] = await Promise.all([
    readFile(new URL("config/providers.ts", root), "utf8"),
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("config/site.ts", root), "utf8"),
  ]);

  assert.match(providers, /deepseek-v4-pro/);
  assert.match(providers, /qwen3\.7-max/);
  assert.match(providers, /doubao-seed-2-0-pro-260215/);
  assert.match(providers, /glm-5\.2/);
  assert.match(`${page}\n${site}`, /一键进入 AI 学习系统/);
});

test("新首屏与两套固定皮肤已经接入", async () => {
  const [chrome, switcher, css] = await Promise.all([
    readFile(new URL("components/site-chrome.tsx", root), "utf8"),
    readFile(new URL("components/theme-switcher.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
  ]);

  assert.match(chrome, /把学习资料/);
  assert.match(chrome, /变成你的 AI 伴学系统/);
  assert.match(
    chrome,
    /上传讲义、逐字稿和题本，提炼老师的思路、方法、例题和易错点，接入你的专注学习网页/,
  );
  assert.match(chrome, /从资料到 AI 伴学/);
  assert.match(chrome, /AI 伴学系统/);
  assert.match(chrome, /追问老师思路/);
  assert.match(chrome, /生成针对练习/);
  assert.match(switcher, /暖棕纸白/);
  assert.match(switcher, /蓝天白云/);
  assert.match(switcher, /localStorage/);
  assert.match(css, /data-theme="warm"/);
  assert.match(css, /data-theme="sky"/);
});
