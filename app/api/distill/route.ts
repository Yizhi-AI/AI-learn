import { NextRequest, NextResponse } from "next/server";
import {
  getProvider,
  isProviderId,
  ProviderId,
} from "@/config/providers";
import { buildDistillationMessages } from "@/lib/distillation-instructions";
import {
  extractModelError,
  extractModelText,
  normalizeChatCompletionsUrl,
} from "@/lib/openai-compatible";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      provider?: ProviderId;
      model?: string;
      apiKey?: string;
      customUrl?: string;
      prompt?: string;
      source?: string;
      courseMap?: string;
      mode?: "map" | "preview" | "full";
      expectedSubject?: string;
    };

    const {
      provider,
      model,
      apiKey,
      customUrl,
      prompt,
      source,
      courseMap = "",
      mode = "full",
      expectedSubject = "",
    } = body;

    if (!provider || !model || !apiKey || !prompt || !source) {
      return NextResponse.json(
        { error: "资料、提示词或模型配置不完整" },
        { status: 400 },
      );
    }

    if (!isProviderId(provider)) {
      return NextResponse.json({ error: "模型平台不受支持" }, { status: 400 });
    }

    if (provider === "custom" && !customUrl) {
      return NextResponse.json(
        { error: "请填写自定义接口地址" },
        { status: 400 },
      );
    }

    if (!["map", "preview", "full"].includes(mode)) {
      return NextResponse.json(
        { error: "无法识别这次蒸馏步骤" },
        { status: 400 },
      );
    }

    if (mode !== "map" && !courseMap.trim()) {
      return NextResponse.json(
        { error: "课程地图尚未生成，请先让模型通读完整资料" },
        { status: 400 },
      );
    }

    const providerConfig = getProvider(provider);
    const endpoint =
      provider === "custom"
        ? normalizeChatCompletionsUrl(customUrl ?? "")
        : providerConfig?.endpoint ?? "";

    let parsedEndpoint: URL;
    try {
      parsedEndpoint = new URL(endpoint);
      if (parsedEndpoint.protocol !== "https:") {
        throw new Error("invalid protocol");
      }
    } catch {
      return NextResponse.json(
        { error: "接口地址必须是有效的 HTTPS 地址" },
        { status: 400 },
      );
    }

    const { systemPrompt, userContent } = buildDistillationMessages({
      mode,
      prompt,
      source,
      courseMap,
      expectedSubject,
    });

    const requestBody: Record<string, unknown> = {
      model,
      stream: false,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    };

    if (providerConfig?.maxOutputTokens) {
      requestBody.max_tokens = providerConfig.maxOutputTokens;
    }

    const modelResponse = await fetch(parsedEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const payload = (await modelResponse.json()) as unknown;
    if (!modelResponse.ok) {
      const providerMessage = extractModelError(payload);
      return NextResponse.json(
        {
          error: providerMessage
            ? `模型平台返回错误：${providerMessage}`
            : `模型平台请求失败（${modelResponse.status}）`,
        },
        { status: 502 },
      );
    }

    const result = extractModelText(payload);
    if (!result) {
      return NextResponse.json(
        { error: "模型返回成功，但没有找到可用正文" },
        { status: 502 },
      );
    }

    const mismatch = result.match(
      /\[\[SUBJECT_MISMATCH\s*:\s*([^\]]+)\]\]/i,
    );
    if (mismatch) {
      const detectedSubject = mismatch[1].trim();
      return NextResponse.json(
        {
          code: "subject_mismatch",
          error: `检测到上传资料更接近“${detectedSubject}”，但当前选择的是“${expectedSubject}”。请确认科目后重新试蒸馏。`,
        },
        { status: 422 },
      );
    }

    const cleanedResult = result
      .replace(/\[\[SUBJECT_OK\]\]\s*/i, "")
      .trim();

    return NextResponse.json({ result: cleanedResult });
  } catch {
    return NextResponse.json(
      { error: "调用模型时出现异常，请检查网络和接口配置" },
      { status: 500 },
    );
  }
}
