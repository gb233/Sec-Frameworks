'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Framework, FrameworkMeta } from '@/lib/data-loader';
import FrameworkSelector from './FrameworkSelector';
import { useLanguage } from './LanguageProvider';

interface FrameworkSidebarProps {
  framework: Framework;
  allFrameworks: FrameworkMeta[];
}

export default function FrameworkSidebar({ framework, allFrameworks }: FrameworkSidebarProps) {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  const [expandedCategories, setExpandedCategories] = useState<string[]>([framework.categories[0]?.id]);
  const [expandedSubcategories, setExpandedSubcategories] = useState<string[]>([]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleSubcategory = (subcategoryId: string) => {
    setExpandedSubcategories(prev =>
      prev.includes(subcategoryId)
        ? prev.filter(id => id !== subcategoryId)
        : [...prev, subcategoryId]
    );
  };

  // Calculate stats
  const totalRequirements = framework.categories.reduce(
    (sum, cat) => sum + cat.subcategories.reduce((acc, sub) => acc + sub.requirements.length, 0),
    0
  );
  const totalSubcategories = framework.categories.reduce(
    (sum, cat) => sum + cat.subcategories.length,
    0
  );

  return (
    <aside className="w-72 border-r border-slate-200 bg-white/90 backdrop-blur flex flex-col h-full">
      {/* Framework Info - Clickable */}
      <div className="p-4 border-b border-slate-200 bg-cyan-50/35">
        <FrameworkSelector
          currentFramework={framework}
          allFrameworks={allFrameworks}
        />

        <div className="mt-3 text-xs text-slate-500 space-y-1">
          <div className="flex justify-between">
            <span>{isZh ? '安全要求' : 'Requirements'}</span>
            <span className="font-medium text-slate-700">{totalRequirements}</span>
          </div>
          <div className="flex justify-between">
            <span>{isZh ? '分类' : 'Categories'}</span>
            <span className="font-medium text-slate-700">{framework.categories.length}</span>
          </div>
          <div className="flex justify-between">
            <span>{isZh ? '子分类' : 'Subcategories'}</span>
            <span className="font-medium text-slate-700">{totalSubcategories}</span>
          </div>
        </div>
      </div>

      {/* Tree Navigation */}
      <div className="flex-1 overflow-y-auto py-2">
        {framework.categories.map((category) => {
          const isExpanded = expandedCategories.includes(category.id);
          const categoryRequirementCount = category.subcategories.reduce(
            (sum, sub) => sum + sub.requirements.length,
            0
          );

          return (
            <div key={category.id} className="mb-1">
              <button
                onClick={() => toggleCategory(category.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-r-lg ${
                  isExpanded
                    ? 'font-medium text-cyan-800 bg-cyan-50'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <svg
                  className={`w-4 h-4 ${isExpanded ? '' : 'text-slate-400'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={isExpanded ? 'M19 9l-7 7-7-7' : 'M9 5l7 7-7 7'}
                  />
                </svg>
                <span className="flex-1 text-left">{category.code} {category.name}</span>
                <span className={`text-xs ${isExpanded ? 'text-cyan-700' : 'text-slate-400'}`}>
                  {categoryRequirementCount}
                </span>
              </button>

              {isExpanded && (
                <div className="ml-4 border-l-2 border-slate-100">
                  {category.subcategories.map((subcategory) => {
                    const isSubExpanded = expandedSubcategories.includes(subcategory.id);

                    return (
                      <div key={subcategory.id} className="mb-0.5">
                        <button
                          onClick={() => toggleSubcategory(subcategory.id)}
                          className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-r-md ${
                            isSubExpanded
                              ? 'text-cyan-800 bg-cyan-50 font-medium'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <svg
                            className={`w-3 h-3 ${isSubExpanded ? '' : 'text-slate-400'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d={isSubExpanded ? 'M19 9l-7 7-7-7' : 'M9 5l7 7-7 7'}
                            />
                          </svg>
                          <span className="flex-1 text-left">{subcategory.code} {subcategory.name}</span>
                          <span className={`text-xs ${isSubExpanded ? 'text-cyan-700' : 'text-slate-400'}`}>
                            {subcategory.requirements.length}
                          </span>
                        </button>

                        {isSubExpanded && (
                          <div className="ml-4 py-1">
                            {subcategory.requirements.map((req) => (
                              <Link
                                key={req.id}
                                href={`/frameworks/${framework.id}/requirements/${req.id}`}
                                className="block px-3 py-1 text-xs text-slate-500 hover:text-cyan-700 hover:bg-cyan-50 rounded flex items-center gap-2"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                                {req.code} {req.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
