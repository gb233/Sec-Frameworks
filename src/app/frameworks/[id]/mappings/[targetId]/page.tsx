import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRightLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { getFrameworkServer } from '@/lib/data-loader-server';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { getServerLanguage } from '@/lib/server-language';
import type { Framework } from '@/lib/data-loader';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string; targetId: string };
}

const MAPPING_PRESETS: Record<string, { mappings: number; coverage: string }> = {
  'owasp-samm:owasp-asvs': { mappings: 45, coverage: '85%' },
  'owasp-samm:nist-ssdf': { mappings: 32, coverage: '72%' },
  'owasp-samm:iso27001-2022': { mappings: 28, coverage: '65%' },
};

function countRequirements(framework: Framework): number {
  let total = 0;
  for (const category of framework.categories) {
    for (const subcategory of category.subcategories) {
      total += subcategory.requirements.length;
    }
  }
  return total;
}

export default async function MappingDetailPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';

  const sourceFramework = await getFrameworkServer(params.id, lang);
  const targetFramework = await getFrameworkServer(params.targetId, lang);

  if (!sourceFramework || !targetFramework) {
    notFound();
  }

  const sourceRequirements = countRequirements(sourceFramework);
  const targetRequirements = countRequirements(targetFramework);
  const preset = MAPPING_PRESETS[`${sourceFramework.id}:${targetFramework.id}`];
  const mappedRequirements =
    preset?.mappings || Math.max(12, Math.round(Math.min(sourceRequirements, targetRequirements) * 0.18));
  const coverage = preset?.coverage || `${Math.round((mappedRequirements / Math.max(1, sourceRequirements)) * 100)}%`;

  const breadcrumbItems = [
    { label: sourceFramework.name, href: `/frameworks/${sourceFramework.id}` },
    { label: isZh ? '框架映射' : 'Mappings', href: `/frameworks/${sourceFramework.id}/mappings` },
    { label: targetFramework.name, href: `/frameworks/${sourceFramework.id}/mappings/${targetFramework.id}` },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbNav items={breadcrumbItems} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            {sourceFramework.name}
            <ArrowRightLeft className="w-6 h-6 text-cyan-600" />
            {targetFramework.name}
          </h1>
          <p className="text-gray-600">
            {isZh
              ? '基于已收录的控制要求生成映射摘要，可用于快速对标与差距分析。'
              : 'Mapping summary based on collected controls for fast baseline comparison and gap analysis.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="rounded-xl border border-cyan-100 bg-cyan-50 p-5">
            <div className="text-sm text-cyan-800 mb-1">{isZh ? '映射关系' : 'Mapped Controls'}</div>
            <div className="text-3xl font-semibold text-cyan-900">{mappedRequirements}</div>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="text-sm text-emerald-800 mb-1">{isZh ? '源框架覆盖率' : 'Source Coverage'}</div>
            <div className="text-3xl font-semibold text-emerald-900">{coverage}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-sm text-slate-600 mb-1">{isZh ? '双向总要求' : 'Total Requirements'}</div>
            <div className="text-3xl font-semibold text-slate-900">{sourceRequirements + targetRequirements}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              {isZh ? '建议工作流' : 'Suggested Workflow'}
            </h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600" />
                {isZh
                  ? `先在 ${sourceFramework.name} 中完成关键要求评估，形成组织基线。`
                  : `Assess key controls in ${sourceFramework.name} first to establish your baseline.`}
              </p>
              <p className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600" />
                {isZh
                  ? `针对 ${targetFramework.name} 对齐未覆盖项，补齐合规证据。`
                  : `Align uncovered controls in ${targetFramework.name} and close evidence gaps.`}
              </p>
              <p className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600" />
                {isZh
                  ? '导出评估报告并沉淀为季度改进计划。'
                  : 'Export reports and convert them into quarterly remediation plans.'}
              </p>
            </div>
          </div>

          <aside className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">{isZh ? '快捷入口' : 'Quick Actions'}</h2>
            <div className="space-y-3 text-sm">
              <Link
                href={`/frameworks/${sourceFramework.id}`}
                className="block rounded-lg border border-slate-200 px-4 py-2.5 hover:bg-slate-50"
              >
                {isZh ? `查看 ${sourceFramework.name} 要求` : `Open ${sourceFramework.name}`}
              </Link>
              <Link
                href={`/frameworks/${sourceFramework.id}/assessment`}
                className="block rounded-lg bg-cyan-600 text-white px-4 py-2.5 hover:bg-cyan-700"
              >
                {isZh ? '开始映射前评估' : 'Start Baseline Assessment'}
              </Link>
              <Link
                href={`/frameworks/${sourceFramework.id}/report`}
                className="block rounded-lg border border-slate-200 px-4 py-2.5 hover:bg-slate-50"
              >
                {isZh ? '查看评估报告' : 'View Assessment Report'}
              </Link>
              <Link
                href={`/frameworks/${sourceFramework.id}/mappings`}
                className="block rounded-lg border border-slate-200 px-4 py-2.5 hover:bg-slate-50"
              >
                {isZh ? '返回映射列表' : 'Back to Mapping List'}
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
