import { notFound } from 'next/navigation';
import { getFrameworkServer, getFrameworksServer } from '@/lib/data-loader-server';
import FrameworkSidebar from '@/components/FrameworkSidebar';
import RequirementList from '@/components/RequirementList';
import FrameworkHeader from '@/components/FrameworkHeader';
import { getServerLanguage } from '@/lib/server-language';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default async function FrameworkPage({ params }: Props) {
  const lang = getServerLanguage();
  const isZh = lang === 'zh';

  const framework = await getFrameworkServer(params.id, lang);
  const allFrameworks = await getFrameworksServer(lang);

  if (!framework) {
    notFound();
  }

  const allRequirements = framework.categories.flatMap((category) =>
    category.subcategories.flatMap((subcategory) =>
      subcategory.requirements.map((requirement) => ({
        ...requirement,
        categoryName: category.name,
        subcategoryName: subcategory.name,
      }))
    )
  );

  return (
    <div className="min-h-screen px-4 pb-6">
      <div className="max-w-[1680px] mx-auto pt-6">
        <div className="rounded-2xl border border-slate-200 bg-white/85 shadow-lg overflow-hidden animate-rise-in">
          <header className="h-14 border-b border-slate-200 flex items-center px-4 bg-white/90 backdrop-blur shrink-0">
            <div className="flex items-center gap-2 mr-6">
              <div className="w-8 h-8 bg-cyan-700 rounded-md flex items-center justify-center shadow-sm">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="font-semibold text-slate-800 text-sm md:text-base truncate">
                {isZh ? '安规框架集成平台' : 'Security Framework Integration Platform'}
              </span>
            </div>

            <FrameworkHeader frameworkId={framework.id} totalRequirements={allRequirements.length} />
          </header>

          <div className="flex h-[calc(100vh-9rem)] min-h-[620px] overflow-hidden">
            <FrameworkSidebar framework={framework} allFrameworks={allFrameworks} />

            <main className="flex-1 flex flex-col min-w-0 bg-white/60">
              <div className="border-b border-slate-200 px-5 py-4 shrink-0 bg-gradient-to-r from-white to-cyan-50/50">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-cyan-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-white font-bold text-sm">{framework.id.slice(0, 4).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h1 className="text-lg md:text-xl font-semibold text-slate-900 text-balance">
                      {framework.fullName} {framework.version}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{framework.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>{isZh ? '版本' : 'Version'}: {framework.version}</span>
                      <span className="text-slate-300">•</span>
                      <span>{allRequirements.length} {isZh ? '项要求' : 'requirements'}</span>
                      <span className="text-slate-300">•</span>
                      <span>{framework.categories.length} {isZh ? '个分类' : 'categories'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-10 border-b border-slate-200 flex items-center px-5 text-sm text-slate-600 shrink-0 bg-white/70">
                {isZh
                  ? '当前显示完整框架要求，不按预设等级拆分。'
                  : 'Showing complete framework requirements without preset level grouping.'}
              </div>

              <RequirementList requirements={allRequirements} frameworkId={framework.id} />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const framework = await getFrameworkServer(params.id);
  return {
    title: framework ? `${framework.name} - Security Framework Integration Platform` : 'Framework Not Found',
    description: framework?.description,
  };
}
