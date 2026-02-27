'use client';

import { useState, useMemo } from 'react';
import type { Framework, Category, Subcategory, Requirement } from '@/lib/data-loader';

interface AssessmentData {
  score: 0 | 1 | 2 | 3;
  notes: string;
}

interface RequirementTableProps {
  framework: Framework;
  selectedCategoryId?: string;
  selectedSubcategoryId?: string;
  assessments?: Record<string, AssessmentData>;
  onAssessmentChange?: (reqId: string, data: AssessmentData) => void;
}

type SortBy = 'code' | 'name';

const scoreLabels: Record<number, string> = {
  0: '未评估',
  1: '部分',
  2: '基本',
  3: '完全'
};

const scoreColors: Record<number, string> = {
  0: 'bg-gray-200',
  1: 'bg-red-500',
  2: 'bg-amber-500',
  3: 'bg-green-500'
};

const scoreTextColors: Record<number, string> = {
  0: 'text-gray-500',
  1: 'text-red-600',
  2: 'text-amber-600',
  3: 'text-green-600'
};

export default function RequirementTable({
  framework,
  selectedCategoryId,
  selectedSubcategoryId,
  assessments = {},
  onAssessmentChange
}: RequirementTableProps) {
  const [sortBy, setSortBy] = useState<SortBy>('code');
  const [expandedReqId, setExpandedReqId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');

  // Get all requirements with their category/subcategory info
  const allRequirements = useMemo(() => {
    const items: Array<{
      requirement: Requirement;
      category: Category;
      subcategory: Subcategory;
    }> = [];

    framework.categories.forEach(category => {
      // Filter by category if specified
      if (selectedCategoryId && category.id !== selectedCategoryId) return;

      category.subcategories.forEach(subcategory => {
        // Filter by subcategory if specified
        if (selectedSubcategoryId && subcategory.id !== selectedSubcategoryId) return;

        subcategory.requirements.forEach(req => {
          items.push({ requirement: req, category, subcategory });
        });
      });
    });

    return items;
  }, [framework, selectedCategoryId, selectedSubcategoryId]);

  // Sort requirements
  const sortedRequirements = useMemo(() => {
    let items = [...allRequirements];

    // Sort
    items.sort((a, b) => {
      if (sortBy === 'code') {
        return a.requirement.code.localeCompare(b.requirement.code);
      }
      return a.requirement.name.localeCompare(b.requirement.name);
    });

    return items;
  }, [allRequirements, sortBy]);

  // Calculate progress
  const progress = useMemo(() => {
    const total = sortedRequirements.length;
    const assessed = sortedRequirements.filter(
      item => assessments[item.requirement.id]?.score !== undefined && assessments[item.requirement.id]?.score > 0
    ).length;
    return total > 0 ? Math.round((assessed / total) * 100) : 0;
  }, [sortedRequirements, assessments]);

  const handleExpand = (reqId: string) => {
    if (expandedReqId === reqId) {
      setExpandedReqId(null);
    } else {
      setExpandedReqId(reqId);
      const existing = assessments[reqId];
      setTempNotes(existing?.notes || '');
    }
  };

  const handleScoreSelect = (reqId: string, score: 0 | 1 | 2 | 3) => {
    onAssessmentChange?.(reqId, { score, notes: tempNotes });
  };

  const handleSave = (reqId: string) => {
    const existing = assessments[reqId];
    if (existing) {
      onAssessmentChange?.(reqId, { ...existing, notes: tempNotes });
    }
    setExpandedReqId(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">排序:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="text-sm border border-gray-200 rounded-md px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="code">编号</option>
            <option value="name">名称</option>
          </select>

          {/* Progress indicator */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">评估进度</span>
            <div className="w-24 bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{progress}%</span>
          </div>
        </div>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-600">
        <div className="col-span-1">标签</div>
        <div className="col-span-2">编号</div>
        <div className="col-span-5">要求描述</div>
        <div className="col-span-2 text-center">评估</div>
        <div className="col-span-2">参考</div>
      </div>

      {/* Table body */}
      <div className="divide-y divide-gray-100">
        {sortedRequirements.map(({ requirement }) => {
          const assessment = assessments[requirement.id];
          const isExpanded = expandedReqId === requirement.id;
          const score = assessment?.score || 0;

          return (
            <div key={requirement.id} className="group">
              {/* Row */}
              <div
                className={`grid grid-cols-12 gap-4 px-4 py-3 text-sm hover:bg-gray-50 transition-colors cursor-pointer ${
                  isExpanded ? 'bg-blue-50' : ''
                }`}
                onClick={() => handleExpand(requirement.id)}
              >
                {/* Tag */}
                <div className="col-span-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">
                    {requirement.level || '-'}
                  </span>
                </div>

                {/* Code */}
                <div className="col-span-2 font-mono text-gray-700">
                  {requirement.code}
                </div>

                {/* Description */}
                <div className="col-span-5">
                  <div className="font-medium text-gray-900">{requirement.name}</div>
                  <div className="text-gray-500 text-xs mt-0.5 line-clamp-2">{requirement.description}</div>
                </div>

                {/* Assessment */}
                <div className="col-span-2 flex items-center justify-center">
                  {score > 0 ? (
                    <div className="flex items-center space-x-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${scoreColors[score]}`} />
                      <span className={`text-sm font-medium ${scoreTextColors[score]}`}>
                        {scoreLabels[score]}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExpand(requirement.id);
                      }}
                      className="px-3 py-1 text-xs bg-white border border-gray-300 rounded text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                    >
                      评估
                    </button>
                  )}
                </div>

                {/* References */}
                <div className="col-span-2 text-xs text-gray-500">
                  {requirement.cwe && (
                    <span className="inline-block mr-2">CWE-{requirement.cwe}</span>
                  )}
                  {requirement.nist && (
                    <span className="inline-block">{requirement.nist}</span>
                  )}
                </div>
              </div>

              {/* Inline Assessment Panel */}
              {isExpanded && (
                <div className="px-4 py-4 bg-blue-50 border-t border-blue-100">
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-1" />
                    <div className="col-span-11">
                      {/* Score selection */}
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          评分
                        </label>
                        <div className="flex space-x-2">
                          {[0, 1, 2, 3].map((s) => (
                            <button
                              key={s}
                              onClick={() => handleScoreSelect(requirement.id, s as 0 | 1 | 2 | 3)}
                              className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                                score === s
                                  ? 'border-blue-500 bg-blue-100 text-blue-700'
                                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                          <span className={`ml-3 self-center text-sm font-medium ${scoreTextColors[score]}`}>
                            {scoreLabels[score]}{score > 0 ? '实施' : ''}
                          </span>
                        </div>
                      </div>

                      {/* Notes */}
                      <div className="mb-4">
                        <label htmlFor={`notes-${requirement.id}`} className="block text-sm font-medium text-gray-700 mb-2">
                          备注
                        </label>
                        <textarea
                          id={`notes-${requirement.id}`}
                          name={`notes-${requirement.id}`}
                          value={tempNotes}
                          onChange={(e) => setTempNotes(e.target.value)}
                          placeholder="添加评估备注..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          rows={3}
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => setExpandedReqId(null)}
                          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                        >
                          取消
                        </button>
                        <button
                          onClick={() => handleSave(requirement.id)}
                          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          保存
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {sortedRequirements.length === 0 && (
        <div className="px-4 py-12 text-center text-gray-500">
          <p>没有找到匹配的要求</p>
        </div>
      )}
    </div>
  );
}
