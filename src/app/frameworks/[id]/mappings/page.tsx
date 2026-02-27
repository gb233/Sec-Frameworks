import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getFrameworkServer } from '@/lib/data-loader-server';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { GitCompare, Info, ArrowRightLeft } from 'lucide-react';
import { getServerLanguage } from '@/lib/server-language';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default async function FrameworkMappingsPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';
  const framework = await getFrameworkServer(params.id, lang);

  if (!framework) {
    notFound();
  }

  const breadcrumbItems = [
    { label: framework.name, href: `/frameworks/${framework.id}` },
    { label: isZh ? '框架映射' : 'Framework Mappings', href: `/frameworks/${framework.id}/mappings` }
  ];

  const relatedFrameworks = [
    { id: 'owasp-asvs', name: 'OWASP ASVS', mappings: 45, coverage: '85%' },
    { id: 'nist-ssdf', name: 'NIST SSDF', mappings: 32, coverage: '72%' },
    { id: 'iso27001-2022', name: 'ISO 27001', mappings: 28, coverage: '65%' },
  ].filter(fw => fw.id !== framework.id);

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
            {framework.name} {isZh ? '框架映射' : 'Framework Mappings'}
          </h1>
          <p className="text-gray-600">
            {isZh
              ? `查看 ${framework.name} 与其他安全框架之间的映射关系`
              : `See mapping relationships between ${framework.name} and other frameworks`}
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
            <Link
              href={`/frameworks/${framework.id}/assessment`}
              className="px-6 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            >
              {isZh ? '成熟度评估' : 'Assessment'}
            </Link>
            <button className="px-6 py-3 text-sm font-medium text-blue-600 border-b-2 border-blue-600">
              {isZh ? '框架映射' : 'Mappings'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8">
            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">{isZh ? '关于框架映射' : 'About Mappings'}</h3>
                  <p className="text-blue-800 text-sm">
                    {isZh
                      ? '框架映射展示不同框架之间的对应关系，帮助进行合规复用和差距分析。'
                      : 'Mappings show relationships across frameworks to support control reuse and gap analysis.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {relatedFrameworks.map((relatedFw) => (
                <div
                  key={relatedFw.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-gray-100 p-3 rounded-lg">
                        <GitCompare className="w-6 h-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{relatedFw.name}</h3>
                        <p className="text-sm text-gray-600">
                          {isZh
                            ? `${relatedFw.mappings} 个映射关系 · 覆盖率 ${relatedFw.coverage}`
                            : `${relatedFw.mappings} mappings · coverage ${relatedFw.coverage}`}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/frameworks/${framework.id}/mappings/${relatedFw.id}`}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-800"
                    >
                      <span className="text-sm">{isZh ? '查看详情' : 'View details'}</span>
                      <ArrowRightLeft className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-gray-50 rounded-lg p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 rounded-full mb-4">
                <GitCompare className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{isZh ? '更多映射正在开发中' : 'More mappings are in progress'}</h3>
              <p className="text-gray-600">
                {isZh ? '我们会持续补充更多框架映射关系。' : 'Additional framework mappings will be added continuously.'}
              </p>
            </div>
          </div>

          <div className="col-span-4 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">{isZh ? '框架信息' : 'Framework Info'}</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '框架名称' : 'Name'}</span>
                  <span className="font-medium">{framework.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '安全要求' : 'Requirements'}</span>
                  <span className="font-medium">{framework.stats?.totalRequirements || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{isZh ? '版本' : 'Version'}</span>
                  <span className="font-medium">{framework.version}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">{isZh ? '快速操作' : 'Quick Actions'}</h3>
              <div className="space-y-3">
                <Link
                  href={`/frameworks/${framework.id}/assessment`}
                  className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {isZh ? '开始成熟度评估' : 'Start Assessment'}
                </Link>
                <Link
                  href={`/frameworks/${framework.id}`}
                  className="block w-full text-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  {isZh ? '查看框架结构' : 'View Framework Structure'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
