import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getFrameworkServer } from '@/lib/data-loader-server';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { BookOpen, Target, Users, Lightbulb, Layers, Compass, Award, ArrowRight } from 'lucide-react';
import { getServerLanguage } from '@/lib/server-language';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

const getDefaultDescription = (framework: any, isZh: boolean) => {
  if (isZh) {
    return {
      overview: framework.description,
      purpose: '帮助组织建立和改进安全能力，持续降低风险。',
      scope: '适用于开发、运维和治理等相关团队。',
      targetAudience: ['安全团队', '研发团队', '管理层', '合规人员'],
      keyConcepts: [
        { title: '成熟度模型', description: '通过分级评估帮助组织逐步提升能力。' },
        { title: '最佳实践', description: '结合行业标准与实践经验形成可执行要求。' },
        { title: '可测量性', description: '通过明确指标支撑持续改进。' }
      ],
      structure: '框架由多个安全实践域组成，每个实践域包含若干可执行要求。',
      usageGuide: '1. 评估现状\n2. 设定目标\n3. 制定计划\n4. 跟踪改进',
      benefits: ['系统化提升安全能力', '支持合规审查', '降低风险和成本', '形成持续改进机制'],
      relatedFrameworks: ['OWASP ASVS', 'NIST SSDF', 'ISO 27001']
    };
  }

  return {
    overview: framework.description,
    purpose: 'Help organizations establish and improve security capability while reducing risk.',
    scope: 'Applicable to engineering, operations, governance, and compliance stakeholders.',
    targetAudience: ['Security Team', 'Engineering Team', 'Management', 'Compliance Team'],
    keyConcepts: [
      { title: 'Maturity Model', description: 'Use staged assessments to improve capability over time.' },
      { title: 'Best Practices', description: 'Translate standards and field practices into actionable requirements.' },
      { title: 'Measurability', description: 'Use clear metrics to support continuous improvement.' }
    ],
    structure: 'The framework consists of multiple practice domains, each containing implementable requirements.',
    usageGuide: '1. Assess current state\n2. Define target state\n3. Build roadmap\n4. Track improvements',
    benefits: ['Improve capability systematically', 'Support compliance reviews', 'Reduce risk and cost', 'Build continuous improvement'],
    relatedFrameworks: ['OWASP ASVS', 'NIST SSDF', 'ISO 27001']
  };
};

export default async function FrameworkDescriptionPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';
  const framework = await getFrameworkServer(params.id, lang);

  if (!framework) {
    notFound();
  }

  const breadcrumbItems = [
    { label: framework.name, href: `/frameworks/${framework.id}` },
    { label: isZh ? '体系描述' : 'Description', href: `/frameworks/${framework.id}/description` }
  ];

  const desc = framework.frameworkDescription || getDefaultDescription(framework, isZh);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbNav items={breadcrumbItems} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{framework.name} {isZh ? '体系描述' : 'Description'}</h1>
          <p className="text-gray-600">{isZh ? '了解框架目标、结构和使用方式' : 'Understand framework goals, structure, and usage'}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <Link
              href={`/frameworks/${framework.id}`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '框架结构' : 'Framework Structure'}
            </Link>
            <button className="px-6 py-3 text-sm font-medium text-blue-600 border-b-2 border-blue-600">
              {isZh ? '体系描述' : 'Description'}
            </button>
            <Link
              href={`/frameworks/${framework.id}/assessment`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '成熟度评估' : 'Assessment'}
            </Link>
            <Link
              href={`/frameworks/${framework.id}/mappings`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '框架映射' : 'Mappings'}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-900">{isZh ? '框架概述' : 'Overview'}</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">{desc.overview}</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Target className="w-5 h-5 text-green-600" />
                  <h2 className="text-lg font-bold text-gray-900">{isZh ? '框架目标' : 'Purpose'}</h2>
                </div>
                <p className="text-gray-700">{desc.purpose}</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Compass className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-bold text-gray-900">{isZh ? '适用范围' : 'Scope'}</h2>
                </div>
                <p className="text-gray-700">{desc.scope}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-5 h-5 text-orange-600" />
                <h2 className="text-lg font-bold text-gray-900">{isZh ? '目标受众' : 'Target Audience'}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {desc.targetAudience.map((audience: string, index: number) => (
                  <span
                    key={index}
                    className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm"
                  >
                    {audience}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                <h2 className="text-lg font-bold text-gray-900">{isZh ? '核心概念' : 'Key Concepts'}</h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {desc.keyConcepts.map((concept: { title: string; description: string }, index: number) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-1">{concept.title}</h3>
                    <p className="text-gray-600 text-sm">{concept.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-gray-900">{isZh ? '框架结构' : 'Structure'}</h2>
              </div>
              <p className="text-gray-700">{desc.structure}</p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{isZh ? '使用指南' : 'Usage Guide'}</h2>
              <div className="space-y-3">
                {desc.usageGuide.split('\n').map((step: string, index: number) => (
                  <div key={index} className="flex items-start space-x-3">
                    <span className="bg-blue-100 text-blue-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                      {index + 1}
                    </span>
                    <p className="text-gray-700">{step.replace(/^\d+\.\s*/, '')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Award className="w-5 h-5 text-pink-600" />
                <h2 className="text-lg font-bold text-gray-900">{isZh ? '实施收益' : 'Benefits'}</h2>
              </div>
              <ul className="space-y-2">
                {desc.benefits.map((benefit: string, index: number) => (
                  <li key={index} className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-span-4 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">{isZh ? '快速操作' : 'Quick Actions'}</h3>
              <div className="space-y-3">
                <Link
                  href={`/frameworks/${framework.id}/assessment`}
                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <span className="text-blue-700 font-medium">{isZh ? '开始成熟度评估' : 'Start Assessment'}</span>
                  <ArrowRight className="w-4 h-4 text-blue-600" />
                </Link>
                <Link
                  href={`/frameworks/${framework.id}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-gray-700">{isZh ? '浏览框架结构' : 'Browse Framework'}</span>
                  <ArrowRight className="w-4 h-4 text-gray-500" />
                </Link>
              </div>
            </div>

            {desc.relatedFrameworks && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">{isZh ? '相关框架' : 'Related Frameworks'}</h3>
                <div className="space-y-2">
                  {desc.relatedFrameworks.map((fw: string, index: number) => (
                    <div key={index} className="text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                      {fw}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">{isZh ? '框架统计' : 'Framework Stats'}</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '安全领域' : 'Domains'}</span>
                  <span className="font-medium">{framework.categories.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '总要求数' : 'Total requirements'}</span>
                  <span className="font-medium">{framework.stats?.totalRequirements || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '版本' : 'Version'}</span>
                  <span className="font-medium">{framework.version}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
