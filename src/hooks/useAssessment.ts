'use client';

import { useState, useEffect, useCallback } from 'react';

export interface AssessmentData {
  score: 0 | 1 | 2 | 3;
  notes: string;
  updatedAt: string;
}

export interface FrameworkAssessment {
  frameworkId: string;
  assessments: Record<string, AssessmentData>;
  lastUpdated: string;
}

const STORAGE_KEY = 'security-framework-assessments';

export function useAssessment(frameworkId: string) {
  const [assessments, setAssessments] = useState<Record<string, AssessmentData>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load assessments from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const allAssessments: Record<string, FrameworkAssessment> = JSON.parse(stored);
        const frameworkData = allAssessments[frameworkId];
        if (frameworkData) {
          setAssessments(frameworkData.assessments);
        }
      }
    } catch (error) {
      console.error('Failed to load assessments:', error);
    }
    setIsLoaded(true);
  }, [frameworkId]);

  // Save assessments to localStorage
  const saveAssessments = useCallback((newAssessments: Record<string, AssessmentData>) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const allAssessments: Record<string, FrameworkAssessment> = stored ? JSON.parse(stored) : {};

      allAssessments[frameworkId] = {
        frameworkId,
        assessments: newAssessments,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(allAssessments));
    } catch (error) {
      console.error('Failed to save assessments:', error);
    }
  }, [frameworkId]);

  // Update a single assessment
  const updateAssessment = useCallback((reqId: string, data: Omit<AssessmentData, 'updatedAt'>) => {
    setAssessments(prev => {
      const newAssessments = {
        ...prev,
        [reqId]: { ...data, updatedAt: new Date().toISOString() }
      };
      saveAssessments(newAssessments);
      return newAssessments;
    });
  }, [saveAssessments]);

  // Get assessment for a requirement
  const getAssessment = useCallback((reqId: string): AssessmentData | undefined => {
    return assessments[reqId];
  }, [assessments]);

  // Calculate progress statistics
  const getProgress = useCallback((totalRequirements: number) => {
    const assessedCount = Object.keys(assessments).length;
    const completionRate = totalRequirements > 0 ? (assessedCount / totalRequirements) * 100 : 0;

    const scoreDistribution = { 0: 0, 1: 0, 2: 0, 3: 0 };
    let totalScore = 0;

    Object.values(assessments).forEach(assessment => {
      scoreDistribution[assessment.score]++;
      totalScore += assessment.score;
    });

    const averageScore = assessedCount > 0 ? (totalScore / assessedCount) : 0;
    const assessmentBand = averageScore < 1 ? 'initial' : averageScore < 2 ? 'developing' : averageScore < 3 ? 'managed' : 'optimized';

    return {
      assessedCount,
      totalRequirements,
      completionRate: Math.round(completionRate),
      scoreDistribution,
      averageScore: Math.round(averageScore * 10) / 10,
      assessmentBand
    };
  }, [assessments]);

  // Clear all assessments for this framework
  const clearAssessments = useCallback(() => {
    setAssessments({});
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const allAssessments: Record<string, FrameworkAssessment> = JSON.parse(stored);
        delete allAssessments[frameworkId];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allAssessments));
      }
    } catch (error) {
      console.error('Failed to clear assessments:', error);
    }
  }, [frameworkId]);

  // Export assessments as JSON
  const exportAssessments = useCallback(() => {
    return {
      frameworkId,
      assessments,
      exportedAt: new Date().toISOString()
    };
  }, [frameworkId, assessments]);

  return {
    assessments,
    isLoaded,
    updateAssessment,
    getAssessment,
    getProgress,
    clearAssessments,
    exportAssessments
  };
}
