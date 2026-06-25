"use client";

import { useState } from "react";

type Segment = {
  index: number;
  subtitle: string;
  imagePrompt: string;
  shotType: string;
  aspectRatio: string;
  isHook: boolean;
  isEnding: boolean;
  truncated: boolean;
};

type VisualSetting = {
  style: string;
  colorTone: string;
  lighting: string;
  character: string;
  atmosphere: string;
};

export default function Home() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [rawResult, setRawResult] = useState("");
  const [reminder, setReminder] = useState("");
  const [segments, setSegments] = useState<Segment[]>([]);
  const [visualSetting, setVisualSetting] = useState<VisualSetting | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string>("");

  const handleGenerate = async () => {
    if (!title.trim() || !content.trim()) return;

    setIsLoading(true);
    setRawResult("");
    setReminder("");
    setSegments([]);
    setVisualSetting(null);
    setTruncated(false);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成失败');
      }

      const text: string = data.result || "";
      setRawResult(text);
      const parsed = parseResult(text);
      setReminder(parsed.reminder);
      setSegments(parsed.segments);
      setVisualSetting(parsed.visualSetting);
      setTruncated(parsed.truncated);
    } catch (error) {
      setRawResult('生成失败，请检查网络连接或稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-20 w-96 h-96 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-2xl relative z-10">
        {/* 标题区域 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-white rounded-full shadow-sm">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            <span className="text-sm text-gray-600">智能图文解说助手</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            AI 图文解说脚本生成
          </h1>
          <p className="text-gray-500">
            输入历史故事 / 世界奇闻素材，一键生成分段字幕与配图提示词
          </p>
        </div>

        {/* 输入区域 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                故事标题
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：玄武门之变"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                素材正文
                <span className="ml-2 text-xs font-normal text-gray-400">
                  （请粘贴真实的史料/百科/文章正文，系统只做改写，不编造事实）
                </span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="把你查到的故事资料粘到这里，越长越细越准确。系统会基于你给的素材分段改写，确保事实可靠、不被打假。"
                rows={8}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm resize-y leading-6"
              />
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!title.trim() || !content.trim() || isLoading}
            className="mt-5 w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-3.5 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-md text-sm"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                正在分段生成
              </span>
            ) : (
              "开始生成"
            )}
          </button>
        </div>

        {/* 结果区域 */}
        {(reminder || segments.length > 0 || visualSetting || rawResult) && (
          <div className="space-y-4">
            {/* 截断全局警告 */}
            {truncated && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4a2 2 0 00-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"></path>
                  </svg>
                  <div>
                    <div className="text-sm font-medium text-red-800 mb-1">输出被截断</div>
                    <div className="text-sm text-red-700 leading-6">
                      本次生成在末尾被截断，最后一段可能不完整。建议精简素材正文（保留核心情节，删掉冗余背景）后重新生成。
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 不适合提醒 */}
            {reminder && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4a2 2 0 00-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"></path>
                  </svg>
                  <div>
                    <div className="text-sm font-medium text-amber-800 mb-1">内容提醒</div>
                    <div className="text-sm text-amber-700 leading-6">{reminder}</div>
                  </div>
                </div>
              </div>
            )}

            {/* 视觉设定卡片 - 全片统一风格 */}
            {visualSetting && (
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-sm border border-slate-700 p-6 sm:p-8">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                    <h2 className="text-base font-semibold text-white">全片视觉设定</h2>
                    <span className="text-xs text-slate-400">每张配图都必须遵循</span>
                  </div>
                  <button
                    onClick={() => {
                      const fullSetting = `画风：${visualSetting.style}\n色调：${visualSetting.colorTone}\n光影：${visualSetting.lighting}\n核心人物：${visualSetting.character}\n场景基调：${visualSetting.atmosphere}`;
                      handleCopy(fullSetting, "visual");
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-slate-300 hover:text-white hover:bg-slate-700/50 text-sm rounded-lg transition-all duration-200"
                  >
                    {copiedKey === "visual" ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        已复制
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                        </svg>
                        复制设定
                      </>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SettingItem label="画风" value={visualSetting.style} />
                  <SettingItem label="色调" value={visualSetting.colorTone} />
                  <SettingItem label="光影" value={visualSetting.lighting} />
                  <SettingItem label="场景基调" value={visualSetting.atmosphere} />
                </div>
                <div className="mt-3 bg-slate-700/40 rounded-xl p-4 border border-slate-600/50">
                  <div className="text-xs text-amber-400 mb-1 tracking-wide">核心人物</div>
                  <div className="text-sm text-slate-200 leading-6">{visualSetting.character}</div>
                </div>
              </div>
            )}

            {/* 复制全部按钮 */}
            {rawResult && (
              <div className="flex justify-end">
                <button
                  onClick={() => handleCopy(rawResult, "all")}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 text-sm rounded-lg transition-all duration-200"
                >
                  {copiedKey === "all" ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      已复制全部
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                      </svg>
                      复制全部
                    </>
                  )}
                </button>
              </div>
            )}

            {/* 分段卡片 */}
            {segments.map((seg, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl shadow-sm p-6 sm:p-8 ${
                  seg.truncated
                    ? "border-2 border-red-300"
                    : seg.isHook
                    ? "border-2 border-blue-300"
                    : seg.isEnding
                    ? "border-2 border-emerald-300"
                    : "border border-gray-100"
                }`}
              >
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  <div className="w-7 h-7 bg-gray-900 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                    {seg.index}
                  </div>
                  <h2 className="text-base font-semibold text-gray-900">第 {seg.index} 段</h2>
                  {seg.isHook && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">钩子开场</span>
                  )}
                  {seg.isEnding && (
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium">收尾互动</span>
                  )}
                  {seg.shotType && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">景别 · {seg.shotType}</span>
                  )}
                  {seg.aspectRatio && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">画幅 · {seg.aspectRatio}</span>
                  )}
                  {seg.truncated && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-medium">输出被截断</span>
                  )}
                </div>
                {seg.truncated && (
                  <div className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    本段输出可能因长度限制被截断。建议精简素材正文后重试，或减少故事分段数量。
                  </div>
                )}

                <div className="space-y-4">
                  {/* 字幕 */}
                  <div className="bg-blue-50/60 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-blue-700 tracking-wide">字幕 · 解说词</span>
                      <button
                        onClick={() => handleCopy(seg.subtitle, `subtitle-${i}`)}
                        className="flex items-center gap-1 px-2 py-1 text-blue-700 hover:bg-blue-100 text-xs rounded-md transition-all duration-200"
                      >
                        {copiedKey === `subtitle-${i}` ? (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            已复制
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                            </svg>
                            复制
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-gray-700 whitespace-pre-wrap leading-7 text-sm">
                      {seg.subtitle}
                    </div>
                  </div>

                  {/* 配图提示词 */}
                  <div className="bg-amber-50/60 rounded-xl p-4 border border-amber-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-amber-700 tracking-wide">配图 · 提示词</span>
                      <button
                        onClick={() => handleCopy(seg.imagePrompt, `image-${i}`)}
                        className="flex items-center gap-1 px-2 py-1 text-amber-700 hover:bg-amber-100 text-xs rounded-md transition-all duration-200"
                      >
                        {copiedKey === `image-${i}` ? (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            已复制
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                            </svg>
                            复制
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-gray-700 whitespace-pre-wrap leading-7 text-sm">
                      {seg.imagePrompt}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* 兜底：解析失败时展示原始文本 */}
            {segments.length === 0 && rawResult && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
                  <h2 className="text-lg font-semibold text-gray-900">生成结果</h2>
                </div>
                <div className="bg-gray-50 rounded-xl p-5 text-gray-700 whitespace-pre-wrap leading-7 text-sm border border-gray-100">
                  {rawResult}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}

/**
 * 解析 AI 返回的纯文本，提取【提醒】、【视觉设定】和分段【字幕】+【配图】+景别。
 * 同时检测输出是否被 max_tokens 截断（最后一段缺【配图】或内容突兀结束）。
 * 容错：若格式不规整，segments/visualSetting 为空，由调用方展示原始文本兜底。
 */
function parseResult(text: string): {
  reminder: string;
  visualSetting: VisualSetting | null;
  segments: Segment[];
  truncated: boolean;
} {
  let reminder = "";
  let visualSetting: VisualSetting | null = null;
  let body = text;

  // 提取开头可能存在的【提醒】
  const reminderMatch = text.match(/【提醒】([\s\S]*?)(?=【视觉设定】|第\s*1\s*段|$)/);
  if (reminderMatch) {
    reminder = reminderMatch[1].trim();
    body = body.slice(reminderMatch[0].length);
  }

  // 提取【视觉设定】块
  const visualMatch = body.match(/【视觉设定】([\s\S]*?)(?=第\s*1\s*段|$)/);
  if (visualMatch) {
    const block = visualMatch[1];
    visualSetting = {
      style: extractField(block, "画风"),
      colorTone: extractField(block, "色调"),
      lighting: extractField(block, "光影"),
      character: extractField(block, "核心人物"),
      atmosphere: extractField(block, "场景基调"),
    };
    body = body.slice(visualMatch[0].length);
  }

  // 按"第N段"切分
  const parts = body.split(/第\s*\d+\s*段/).filter((s) => s.trim());
  const segments: Segment[] = [];

  parts.forEach((part, i) => {
    const subtitle = extractBetween(part, "【字幕】", "【配图】");
    let imagePrompt = extractAfter(part, "【配图】");
    // 清理掉结尾可能粘连的"最后1段"等
    imagePrompt = imagePrompt.replace(/最后\s*1\s*段[\s\S]*$/, "").trim();

    // 提取景别（"景别：特写" / "景别: 中景" 等多种写法）
    const shotMatch = imagePrompt.match(/景别\s*[:：]\s*([^，,。.\s]+)/);
    const shotType = shotMatch ? shotMatch[1].trim() : "";

    // 提取画幅（"画幅：16:9" / "画幅: 16:9" 等）
    const ratioMatch = imagePrompt.match(/画幅\s*[:：]\s*([0-9]+:[0-9]+)/);
    const aspectRatio = ratioMatch ? ratioMatch[1].trim() : "16:9";

    if (subtitle || imagePrompt) {
      segments.push({
        index: i + 1,
        subtitle: subtitle.trim(),
        imagePrompt: imagePrompt.trim(),
        shotType,
        aspectRatio,
        isHook: false,
        isEnding: false,
        truncated: false,
      });
    }
  });

  // 标记首尾段
  if (segments.length > 0) {
    segments[0].isHook = true;
    segments[segments.length - 1].isEnding = true;
  }

  // 截断检测：最后一段没有【配图】内容，或正文末尾不是完整句（无句号/问号/感叹号收尾）
  let truncated = false;
  if (segments.length > 0) {
    const last = segments[segments.length - 1];
    if (!last.imagePrompt) {
      truncated = true;
      last.truncated = true;
    } else {
      const trimmed = text.trim();
      const lastChar = trimmed.charAt(trimmed.length - 1);
      if (!/[。！？!?.]/.test(lastChar)) {
        truncated = true;
        last.truncated = true;
      }
    }
  }

  return { reminder, visualSetting, segments, truncated };
}

/** 从视觉设定块里提取某个字段值，如"画风：xxx"的 xxx */
function extractField(block: string, field: string): string {
  // 匹配 "字段：（值）"，值可能跨行直到下一个字段或换行结束
  const re = new RegExp(`${field}[：:]\\s*([\\s\\S]*?)(?=画风[：:]|色调[：:]|光影[：:]|核心人物[：:]|场景基调[：:]|$)`);
  const m = block.match(re);
  return m ? m[1].trim() : "";
}

function extractBetween(text: string, start: string, end: string): string {
  const startIdx = text.indexOf(start);
  const endIdx = text.indexOf(end, startIdx + start.length);
  if (startIdx === -1) return "";
  if (endIdx === -1) return text.slice(startIdx + start.length);
  return text.slice(startIdx + start.length, endIdx);
}

function extractAfter(text: string, marker: string): string {
  const idx = text.indexOf(marker);
  if (idx === -1) return "";
  return text.slice(idx + marker.length);
}

/** 视觉设定卡片里的单行项 */
function SettingItem({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="bg-slate-700/40 rounded-xl p-3 border border-slate-600/50">
      <div className="text-xs text-amber-400 mb-1 tracking-wide">{label}</div>
      <div className="text-sm text-slate-200 leading-6">{value}</div>
    </div>
  );
}
