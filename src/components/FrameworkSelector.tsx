'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Framework, FrameworkMeta } from '@/lib/data-loader';
import { useLanguage } from './LanguageProvider';

interface FrameworkSelectorProps {
  currentFramework: Framework;
  allFrameworks: FrameworkMeta[];
}

export default function FrameworkSelector({ currentFramework, allFrameworks }: FrameworkSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { language } = useLanguage();
  const isZh = language === 'zh';

  return (
    <>
      {/* Current Framework Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center gap-3 cursor-pointer hover:bg-cyan-50 transition-colors p-2 -m-2 rounded-lg"
      >
        <div className="w-10 h-10 bg-cyan-700 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-xs">
            {currentFramework.id.slice(0, 4).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="font-semibold text-slate-900 text-sm">
            {currentFramework.name}
          </div>
          <div className="text-xs text-slate-500">
            v{currentFramework.version}
          </div>
        </div>
        <svg
          className="w-4 h-4 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 bg-cyan-50/45 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{isZh ? '选择框架' : 'Select Framework'}</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <svg
                  className="w-5 h-5 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-3">
                {allFrameworks.map((fw) => {
                  const isCurrent = fw.id === currentFramework.id;

                  return (
                    <Link
                      key={fw.id}
                      href={`/frameworks/${fw.id}`}
                      className={`w-full flex items-start gap-4 p-4 rounded-xl text-left transition-colors ${
                        isCurrent
                          ? 'bg-cyan-50 border-2 border-cyan-600'
                          : 'border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50'
                      }`}
                      onClick={() => setIsOpen(false)}
                    >
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          isCurrent ? 'bg-cyan-700' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`font-bold text-lg ${
                            isCurrent ? 'text-white' : 'text-slate-600'
                          }`}
                        >
                          {fw.id.slice(0, 4).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {fw.name} {fw.version}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 text-xs bg-cyan-100 text-cyan-700 rounded-full">
                              {isZh ? '当前' : 'Current'}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                          {fw.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span>{fw.requirements} {isZh ? '要求' : 'requirements'}</span>
                          <span>•</span>
                          <span>{fw.domain}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
