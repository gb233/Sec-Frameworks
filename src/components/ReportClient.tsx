'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { FileText, Download, BarChart3, PieChart, TrendingUp, AlertCircle, Target, Calendar, Shield } from 'lucide-react';
import type { Framework, Requirement } from '@/lib/data-loader';
import { useLanguage } from './LanguageProvider';

interface ReportClientProps {
  framework: Framework;
  requirements: Array<Requirement & { categoryName: string; subcategoryName: string }>;
}

interface AssessmentData {
  score: 0 | 1 | 2 | 3;
  notes: string;
  updatedAt: string;
}

interface AssessmentReport {
  assessedCount: number;
  totalRequirements: number;
  completionRate: number;
  scoreDistribution: { 0: number; 1: number; 2: number; 3: number };
  averageScore: number;
  maturityLevel: string;
  assessedRequirements: Array<{
    requirement: Requirement & { categoryName: string; subcategoryName: string };
    assessment: AssessmentData;
  }>;
}

const scoreColors: Record<number, string> = {
  0: 'bg-gray-100 text-gray-600',
  1: 'bg-red-100 text-red-700',
  2: 'bg-amber-100 text-amber-700',
  3: 'bg-green-100 text-green-700'
};

export default function ReportClient({ framework, requirements }: ReportClientProps) {
  const { language, t } = useLanguage();
  const isZh = language === 'zh';
  const [report, setReport] = useState<AssessmentReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const scoreLabels: Record<number, string> = isZh
    ? { 0: '未评估', 1: '部分实施', 2: '基本实施', 3: '完全实施' }
    : { 0: 'Not Assessed', 1: 'Partially', 2: 'Mostly', 3: 'Fully' };

  const maturityLabel = (averageScore: number) => {
    if (isZh) {
      if (averageScore < 1) return '初始级';
      if (averageScore < 2) return '发展级';
      if (averageScore < 3) return '管理级';
      return '优化级';
    }
    if (averageScore < 1) return 'Initial';
    if (averageScore < 2) return 'Developing';
    if (averageScore < 3) return 'Managed';
    return 'Optimized';
  };

  const generateReport = useCallback(() => {
    try {
      const stored = localStorage.getItem('security-framework-assessments');
      const assessments: Record<string, AssessmentData> = stored
        ? JSON.parse(stored)[framework.id]?.assessments || {}
        : {};

      const assessedRequirements = Object.entries(assessments)
        .map(([reqId, assessment]) => {
          const req = requirements.find(r => r.id === reqId);
          return req ? { requirement: req, assessment } : null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      const assessedCount = assessedRequirements.length;
      const totalRequirements = requirements.length;
      const completionRate = totalRequirements > 0
        ? Math.round((assessedCount / totalRequirements) * 100)
        : 0;

      const scoreDistribution = { 0: 0, 1: 0, 2: 0, 3: 0 };
      let totalScore = 0;

      Object.values(assessments).forEach(assessment => {
        scoreDistribution[assessment.score]++;
        totalScore += assessment.score;
      });

      const averageScore = assessedCount > 0 ? (totalScore / assessedCount) : 0;

      setReport({
        assessedCount,
        totalRequirements,
        completionRate,
        scoreDistribution,
        averageScore: Math.round(averageScore * 10) / 10,
        maturityLevel: maturityLabel(averageScore),
        assessedRequirements
      });
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setIsLoading(false);
    }
  }, [framework.id, requirements, isZh]);

  useEffect(() => {
    generateReport();
  }, [generateReport]);

  const handleExportJSON = () => {
    if (!report) return;

    const exportData = {
      framework: {
        id: framework.id,
        name: framework.name,
        version: framework.version
      },
      generatedAt: new Date().toISOString(),
      summary: {
        completionRate: report.completionRate,
        averageScore: report.averageScore,
        maturityLevel: report.maturityLevel,
        assessedCount: report.assessedCount,
        totalRequirements: report.totalRequirements
      },
      scoreDistribution: report.scoreDistribution,
      assessedRequirements: report.assessedRequirements.map(({ requirement, assessment }) => ({
        id: requirement.id,
        code: requirement.code,
        name: requirement.name,
        category: requirement.categoryName,
        subcategory: requirement.subcategoryName,
        ...(requirement.level ? { tag: requirement.level } : {}),
        score: assessment.score,
        notes: assessment.notes,
        assessedAt: assessment.updatedAt
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${framework.id}-assessment-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    if (!report) return;

    const headers = isZh
      ? ['代码', '名称', '分类', '子分类', '标签', '评分', '评估结果', '备注', '评估时间']
      : ['Code', 'Name', 'Category', 'Subcategory', 'Tag', 'Score', 'Result', 'Notes', 'Assessed At'];

    const rows = report.assessedRequirements.map(({ requirement, assessment }) => [
      requirement.code,
      requirement.name,
      requirement.categoryName,
      requirement.subcategoryName,
      requirement.level || '',
      assessment.score,
      scoreLabels[assessment.score],
      assessment.notes.replace(/"/g, '""'),
      new Date(assessment.updatedAt).toLocaleString(isZh ? 'zh-CN' : 'en-US')
    ]);

    const csv = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${framework.id}-assessment-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
        <span className="ml-3 text-gray-600">{isZh ? '生成报告中...' : 'Generating report...'}</span>
      </div>
    );
  }

  if (!report || report.assessedCount === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{isZh ? '暂无评估数据' : 'No assessment data yet'}</h3>
        <p className="text-gray-600 mb-6">
          {isZh
            ? '您还没有对任何要求进行评估。开始评估后，报告将在此处显示。'
            : 'You have not assessed any requirements yet. Start an assessment to generate the report.'}
        </p>
        <Link
          href={`/frameworks/${framework.id}`}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Target className="w-4 h-4 mr-2" />
          {isZh ? '开始评估' : 'Start Assessment'}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-3">
        <button
          onClick={handleExportJSON}
          className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          {t.report.exportJSON}
        </button>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          {t.report.exportCSV}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">{t.framework.completionRate}</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{report.completionRate}%</div>
          <div className="text-sm text-gray-500">{report.assessedCount} / {report.totalRequirements} {isZh ? '要求' : 'requirements'}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">{t.framework.averageScore}</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{report.averageScore}</div>
          <div className="text-sm text-gray-500">{isZh ? '满分 3.0' : 'Out of 3.0'}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">{t.framework.maturityLevel}</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{report.maturityLevel}</div>
          <div className="text-sm text-gray-500">{isZh ? '基于评估结果' : 'Based on assessment results'}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-sm text-gray-500">{t.assessment.lastUpdated}</span>
          </div>
          <div className="text-lg font-bold text-gray-900">
            {report.assessedRequirements.length > 0
              ? new Date(Math.max(...report.assessedRequirements.map(r => new Date(r.assessment.updatedAt).getTime()))).toLocaleDateString(isZh ? 'zh-CN' : 'en-US')
              : '-'}
          </div>
          <div className="text-sm text-gray-500">{t.assessment.assessmentDate}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <PieChart className="w-5 h-5 mr-2 text-blue-600" />
          {t.report.scoreDistribution}
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {[3, 2, 1, 0].map((score) => (
            <div key={score} className={`p-4 rounded-lg ${scoreColors[score]}`}>
              <div className="text-2xl font-bold">{report.scoreDistribution[score as keyof typeof report.scoreDistribution]}</div>
              <div className="text-sm">{scoreLabels[score]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2 text-amber-600" />
          {t.report.improvementSuggestions}
        </h3>
        <div className="space-y-3">
          {report.averageScore < 1 && (
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="font-medium text-red-900">{isZh ? '安全基础薄弱' : 'Security baseline is weak'}</div>
              <p className="text-sm text-red-700 mt-1">
                {isZh
                  ? '建议优先补齐核心基础控制，建立最小可运行的安全流程。'
                  : 'Prioritize essential baseline controls and establish minimum viable security processes.'}
              </p>
            </div>
          )}
          {report.averageScore >= 1 && report.averageScore < 2 && (
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="font-medium text-amber-900">{isZh ? '需要持续改进' : 'Continuous improvement needed'}</div>
              <p className="text-sm text-amber-700 mt-1">
                {isZh
                  ? '建议完善安全实践，提高实施覆盖率，向更高成熟度迈进。'
                  : 'Improve implementation coverage and strengthen repeatable security practices.'}
              </p>
            </div>
          )}
          {report.averageScore >= 2 && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="font-medium text-green-900">{isZh ? '表现良好' : 'Strong performance'}</div>
              <p className="text-sm text-green-700 mt-1">
                {isZh
                  ? '当前实践较成熟，建议关注高级控制并持续优化。'
                  : 'Current practices are mature; focus on advanced controls and optimization.'}
              </p>
            </div>
          )}
          {report.completionRate < 60 && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="font-medium text-blue-900">{isZh ? '评估覆盖率偏低' : 'Assessment coverage is low'}</div>
              <p className="text-sm text-blue-700 mt-1">
                {isZh
                  ? `当前仅评估了 ${report.completionRate}% 的要求，建议完成更多评估以提升分析准确度。`
                  : `Only ${report.completionRate}% of requirements are assessed; increase coverage for better accuracy.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
