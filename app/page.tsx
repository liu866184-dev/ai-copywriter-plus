"use client";

import { useState } from "react";

export default function Home() {
  const [formData, setFormData] = useState({
    productName: '',
    features: '',
    targetAudience: '',
    scene: '',
  });
  const [result, setResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!formData.productName.trim()) return;
    
    setIsLoading(true);
    try {
      const aiInput = `
产品名称：${formData.productName}
核心卖点：${formData.features}
目标人群：${formData.targetAudience || '大众消费者'}
适用场景：${formData.scene || '通用电商平台'}
`;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input: aiInput }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '生成失败');
      }

      setResult(data.result);
    } catch (error) {
      setResult('生成失败，请检查网络连接或稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-20 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      
      <div className="w-full max-w-2xl relative z-10">
        {/* 标题区域 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-white rounded-full shadow-sm">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            <span className="text-sm text-gray-600">智能文案助手</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            产品文案生成
          </h1>
          <p className="text-gray-500">
            输入产品信息，一键生成专业营销文案
          </p>
        </div>

        {/* 输入区域 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                产品名称
              </label>
              <input
                type="text"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="例如：时尚手提包"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                核心卖点
              </label>
              <input
                type="text"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="例如：优质牛皮、简约设计、多色可选"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                目标人群
              </label>
              <input
                type="text"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="例如：20-35岁都市女性"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                营销场景
              </label>
              <input
                type="text"
                value={formData.scene}
                onChange={(e) => setFormData({ ...formData, scene: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="例如：天猫、抖音、小红书"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-400 focus:bg-white focus:ring-0 outline-none transition-all duration-200 text-gray-700 placeholder-gray-400 text-sm"
              />
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!formData.productName.trim() || isLoading}
            className="mt-5 w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-3.5 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-md text-sm"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                生成中
              </span>
            ) : (
              "开始生成"
            )}
          </button>
        </div>

        {/* 结果区域 */}
        {result && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
                <h2 className="text-lg font-semibold text-gray-900">生成结果</h2>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 text-sm rounded-lg transition-all duration-200"
              >
                {copied ? (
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
                    复制
                  </>
                )}
              </button>
            </div>
            <div className="bg-gray-50 rounded-xl p-5 text-gray-700 whitespace-pre-wrap leading-7 text-sm border border-gray-100">
              {result}
            </div>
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
