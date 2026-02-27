import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getFrameworkServer } from '@/lib/data-loader-server';
import { buildBreadcrumbPath, findRequirementById } from '@/lib/data-loader';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { Shield, CheckCircle, AlertCircle, BookOpen, ExternalLink } from 'lucide-react';
import { getServerLanguage } from '@/lib/server-language';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string; reqId: string };
}

export default async function RequirementPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';
  const framework = await getFrameworkServer(params.id, lang);

  if (!framework) {
    notFound();
  }

  const result = findRequirementById(framework, params.reqId);

  if (!result) {
    notFound();
  }

  const { requirement, category, subcategory } = result;
  const breadcrumbItems = buildBreadcrumbPath(framework, category, subcategory, requirement);
  const requirementTag = requirement.level?.trim();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbNav items={breadcrumbItems} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <span className="text-sm font-mono text-gray-500">{requirement.code}</span>
                    {requirementTag && (
                      <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                        {isZh ? `标签 ${requirementTag}` : `Tag ${requirementTag}`}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">{requirement.name}</h1>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
              </div>

              <div className="prose max-w-none mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{isZh ? '要求描述' : 'Requirement Description'}</h3>
                <p className="text-gray-700 leading-relaxed">{requirement.description}</p>
              </div>

              {requirement.verification && (
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <h3 className="text-sm font-semibold text-blue-900 mb-2 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {isZh ? '验证方法' : 'Verification'}
                  </h3>
                  <p className="text-blue-800 text-sm">{requirement.verification}</p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">{isZh ? '参考标准' : 'References'}</h3>
                <div className="flex flex-wrap gap-2">
                  {requirement.cwe && (
                    <a
                      href={`https://cwe.mitre.org/data/definitions/${requirement.cwe}.html`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm hover:bg-purple-200 transition-colors"
                    >
                      CWE-{requirement.cwe}
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  )}
                  {requirement.nist && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                      NIST {requirement.nist}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{isZh ? '上下文信息' : 'Context'}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">{isZh ? '所属框架' : 'Framework'}</div>
                  <Link
                    href={`/frameworks/${framework.id}`}
                    className="font-medium text-blue-600 hover:text-blue-800"
                  >
                    {framework.name}
                  </Link>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">{isZh ? '所属分类' : 'Category'}</div>
                  <div className="font-medium text-gray-900">{category.name}</div>
                  <div className="text-sm text-gray-600">{subcategory.name}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <BookOpen className="w-4 h-4 mr-2" />
                {isZh ? '同组要求' : 'Related Requirements'}
              </h3>
              <div className="space-y-2">
                {subcategory.requirements
                  .filter((r) => r.id !== requirement.id)
                  .slice(0, 5)
                  .map((req) => (
                    <Link
                      key={req.id}
                      href={`/frameworks/${framework.id}/requirements/${req.id}`}
                      className="block p-2 rounded hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono text-gray-500">{req.code}</span>
                        {req.level && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
                            {isZh ? `标签 ${req.level}` : `Tag ${req.level}`}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-700 mt-1 truncate">{req.name}</div>
                    </Link>
                  ))}
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                {isZh ? '导航提示' : 'Navigation Tips'}
              </h3>
              <p className="text-sm text-blue-800">
                {isZh
                  ? '可通过面包屑返回上级，或在框架页继续浏览其他要求。'
                  : 'Use breadcrumbs to go back, or browse additional requirements from the framework page.'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const framework = await getFrameworkServer(params.id);
  if (!framework) return { title: 'Requirement Not Found' };

  const result = findRequirementById(framework, params.reqId);
  return {
    title: result
      ? `${result.requirement.code} - ${result.requirement.name} - Security Framework Integration Platform`
      : 'Requirement Not Found',
  };
}
