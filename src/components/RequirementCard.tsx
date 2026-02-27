'use client';

import { useState } from 'react';
import type { Requirement } from '@/lib/data-loader';
import { useLanguage } from './LanguageProvider';

interface AssessmentData {
  score: 0 | 1 | 2 | 3;
  notes: string;
}

interface RequirementCardProps {
  requirement: Requirement;
  assessment?: AssessmentData;
  onAssessmentChange?: (reqId: string, data: AssessmentData) => void;
}

const scoreTextColors: Record<number, string> = {
  0: 'text-slate-500',
  1: 'text-red-600',
  2: 'text-amber-600',
  3: 'text-green-600'
};

export default function RequirementCard({
  requirement,
  assessment,
  onAssessmentChange
}: RequirementCardProps) {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  const scoreLabels: Record<number, string> = isZh
    ? { 0: '未评估', 1: '部分实施', 2: '基本实施', 3: '完全实施' }
    : { 0: 'Not assessed', 1: 'Partially', 2: 'Mostly', 3: 'Fully' };
  const [notes, setNotes] = useState(assessment?.notes || '');

  const score = assessment?.score || 0;
  const requirementTag = requirement.level?.trim();
  const notesFieldId = `assessment-notes-${requirement.id}`;

  const handleScoreSelect = (newScore: 0 | 1 | 2 | 3) => {
    onAssessmentChange?.(requirement.id, { score: newScore, notes });
  };

  const handleNotesChange = (newNotes: string) => {
    setNotes(newNotes);
    if (assessment) {
      onAssessmentChange?.(requirement.id, { ...assessment, notes: newNotes });
    }
  };

  return (
    <div className="border-b border-slate-200 p-4 hover:bg-cyan-50/30 transition-colors">
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono text-slate-500 text-xs">{requirement.code}</span>
              <span className="font-semibold text-slate-900">{requirement.name}</span>
              {requirementTag && (
                <span className="px-2 py-0.5 text-xs rounded border bg-slate-100 text-slate-600 border-slate-200">
                  {isZh ? `标签 ${requirementTag}` : `Tag ${requirementTag}`}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {requirement.description}
            </p>
          </div>

          {/* Assessment Status & References */}
          <div className="flex items-center gap-3">
            {score > 0 ? (
              <div className="flex items-center gap-2">
                <span className={`score-dot score-dot-${score}`} />
                <span className={`text-xs font-medium ${scoreTextColors[score]}`}>
                  {scoreLabels[score]}
                </span>
              </div>
            ) : (
              <span className="px-3 py-1 text-xs text-cyan-700 bg-cyan-50 rounded border border-cyan-200">
                {isZh ? '评估' : 'Assess'}
              </span>
            )}
            <div className="text-xs text-slate-400">
              {requirement.cwe && `CWE-${requirement.cwe}`}
              {requirement.cwe && requirement.nist && ' | '}
              {requirement.nist}
            </div>
          </div>
        </div>

        {/* Assessment Section */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-slate-500">{isZh ? '评估' : 'Assessment'}:</span>
            {[0, 1, 2, 3].map((s) => (
              <button
                key={s}
                onClick={() => handleScoreSelect(s as 0 | 1 | 2 | 3)}
                className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                  score === s
                    ? s === 0
                      ? 'border-2 border-slate-400 bg-slate-100 text-slate-700'
                      : s === 1
                      ? 'border-2 border-red-500 bg-red-50 text-red-600'
                      : s === 2
                      ? 'border-2 border-amber-500 bg-amber-50 text-amber-600'
                      : 'border-2 border-green-500 bg-green-50 text-green-600'
                    : 'border border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
            {score > 0 && (
              <span className={`text-xs ${scoreTextColors[score]}`}>
                {scoreLabels[score]}
              </span>
            )}
          </div>
          <textarea
            id={notesFieldId}
            name={notesFieldId}
            value={notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder={isZh ? '添加评估备注...' : 'Add assessment notes...'}
            className="w-full max-w-lg px-3 py-2 text-sm border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}
