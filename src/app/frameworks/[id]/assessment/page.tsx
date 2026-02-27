import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getFrameworkServer } from '@/lib/data-loader-server';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import AssessmentClient from '@/components/AssessmentClient';
import { ClipboardCheck, BarChart3, Info } from 'lucide-react';
import { getServerLanguage } from '@/lib/server-language';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

const generateDefaultQuestions = (framework: any, isZh: boolean) => {
  const questions: any[] = [];
  let questionId = 1;

  framework.categories.forEach((cat: any) => {
    cat.subcategories.forEach((sub: any) => {
      questions.push({
        id: `q-${questionId++}`,
        category: cat.name,
        subcategory: sub.name,
        question: isZh
          ? `您的组织是否实施了“${sub.name}”相关的安全实践？`
          : `Has your organization implemented security practices related to "${sub.name}"?`,
        description: sub.description,
        level: 1,
        requirementId: sub.id
      });
    });
  });

  return questions.slice(0, 20);
};

const getDefaultMaturityLevels = (isZh: boolean) => {
  if (isZh) {
    return [
      {
        level: 0,
        name: '未开始',
        description: '尚未开始实施相关安全实践',
        characteristics: ['无正式流程', '无资源分配', '无安全意识']
      },
      {
        level: 1,
        name: '初始级',
        description: '开始实施基本的安全实践',
        characteristics: ['有基本流程', '部分资源分配', '初步安全意识']
      },
      {
        level: 2,
        name: '定义级',
        description: '安全实践已定义并文档化',
        characteristics: ['标准化流程', '充分资源', '培训计划']
      },
      {
        level: 3,
        name: '管理级',
        description: '安全实践被测量和管理',
        characteristics: ['量化管理', '持续改进', '度量指标']
      }
    ];
  }

  return [
    {
      level: 0,
      name: 'Not Started',
      description: 'Related security practices have not been started',
      characteristics: ['No formal process', 'No dedicated resources', 'Low security awareness']
    },
    {
      level: 1,
      name: 'Initial',
      description: 'Basic security practices are started',
      characteristics: ['Basic process exists', 'Partial resources assigned', 'Initial awareness']
    },
    {
      level: 2,
      name: 'Defined',
      description: 'Security practices are defined and documented',
      characteristics: ['Standardized process', 'Sufficient resources', 'Training plan in place']
    },
    {
      level: 3,
      name: 'Managed',
      description: 'Security practices are measured and actively managed',
      characteristics: ['Quantified management', 'Continuous improvement', 'Metrics-driven']
    }
  ];
};

export default async function FrameworkAssessmentPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';
  const framework = await getFrameworkServer(params.id, lang);

  if (!framework) {
    notFound();
  }

  const breadcrumbItems = [
    { label: framework.name, href: `/frameworks/${framework.id}` },
    { label: isZh ? '成熟度评估' : 'Maturity Assessment', href: `/frameworks/${framework.id}/assessment` }
  ];

  const questions = framework.assessmentQuestions || generateDefaultQuestions(framework, isZh);
  const maturityLevels = framework.maturityLevels || getDefaultMaturityLevels(isZh);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbNav items={breadcrumbItems} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {framework.name} {isZh ? '成熟度评估' : 'Maturity Assessment'}
          </h1>
          <p className="text-gray-600">
            {isZh
              ? `评估组织在 ${framework.name} 框架中的成熟度水平，并获取改进建议`
              : `Assess your organization's maturity in ${framework.name} and get improvement guidance`}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <Link
              href={`/frameworks/${framework.id}`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '框架结构' : 'Framework Structure'}
            </Link>
            <Link
              href={`/frameworks/${framework.id}/description`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '体系描述' : 'Description'}
            </Link>
            <button className="px-6 py-3 text-sm font-medium text-blue-600 border-b-2 border-blue-600">
              {isZh ? '成熟度评估' : 'Assessment'}
            </button>
            <Link
              href={`/frameworks/${framework.id}/mappings`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '框架映射' : 'Mappings'}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8">
            <AssessmentClient
              framework={framework}
              questions={questions}
              maturityLevels={maturityLevels}
            />
          </div>

          <div className="col-span-4 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Info className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">{isZh ? '评估说明' : 'Assessment Notes'}</h3>
              </div>
              <div className="space-y-3 text-sm text-gray-600">
                <p>
                  {isZh
                    ? `本评估基于 ${framework.name} 的安全实践要求，帮助您了解当前成熟度水平。`
                    : `This assessment is based on ${framework.name} practices to help evaluate your current maturity level.`}
                </p>
                <p>
                  {isZh
                    ? '请结合组织实际情况作答，系统将自动生成评估结果和改进建议。'
                    : 'Answer based on your current practices, and the system will generate results and recommendations.'}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <BarChart3 className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-gray-900">{isZh ? '成熟度级别' : 'Maturity Levels'}</h3>
              </div>
              <div className="space-y-4">
                {maturityLevels.map((level) => (
                  <div key={level.level} className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-center space-x-2">
                      <span className="bg-blue-100 text-blue-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium">
                        {level.level}
                      </span>
                      <span className="font-medium text-gray-900">{level.name}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{level.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <ClipboardCheck className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">{isZh ? '评估统计' : 'Assessment Stats'}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '评估问题' : 'Questions'}</span>
                  <span className="font-medium">{questions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '覆盖领域' : 'Covered Categories'}</span>
                  <span className="font-medium">{framework.categories.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '预计时间' : 'Estimated Time'}</span>
                  <span className="font-medium">{Math.ceil(questions.length * 2)} {isZh ? '分钟' : 'mins'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
