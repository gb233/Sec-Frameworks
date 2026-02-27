'use client';

import type { Requirement } from '@/lib/data-loader';
import RequirementCard from './RequirementCard';
import { useAssessment } from '@/hooks/useAssessment';
import { useLanguage } from './LanguageProvider';

interface RequirementWithContext extends Requirement {
  categoryName: string;
  subcategoryName: string;
}

interface RequirementListProps {
  requirements: RequirementWithContext[];
  frameworkId: string;
  onProgressChange?: (progress: {
    assessedCount: number;
    totalRequirements: number;
    completionRate: number;
    scoreDistribution: { 0: number; 1: number; 2: number; 3: number };
    averageScore: number;
    assessmentBand: string;
  }) => void;
}

export default function RequirementList({ requirements, frameworkId, onProgressChange }: RequirementListProps) {
  const { language } = useLanguage();
  const { getAssessment, updateAssessment, getProgress } = useAssessment(frameworkId);

  const handleAssessmentChange = (reqId: string, data: { score: 0 | 1 | 2 | 3; notes: string }) => {
    updateAssessment(reqId, data);

    // Calculate and dispatch progress update
    const progress = getProgress(requirements.length);

    // Dispatch custom event for FrameworkHeader
    window.dispatchEvent(new CustomEvent('assessment-progress-update', {
      detail: {
        frameworkId,
        ...progress
      }
    }));

    // Notify parent of progress change
    if (onProgressChange) {
      onProgressChange(progress);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {requirements.map((requirement) => (
        <RequirementCard
          key={requirement.id}
          requirement={requirement}
          assessment={getAssessment(requirement.id)}
          onAssessmentChange={handleAssessmentChange}
        />
      ))}

      {requirements.length === 0 && (
        <div className="flex items-center justify-center h-64 text-slate-500">
          <p>{language === 'zh' ? '没有找到匹配的要求' : 'No matching requirements found'}</p>
        </div>
      )}
    </div>
  );
}
