import ContributionCalendar from "@/components/ContributionCalendar";
import { getRecentRepos, getContributionCalendar, GITHUB_USERNAME } from "@/lib/github";
import { formatDate } from "@/lib/utils";

export default async function GitHubActivity() {
  const [repos, calendar] = await Promise.all([
    getRecentRepos(),
    getContributionCalendar(),
  ]);

  if (repos.length === 0 && !calendar) return null;

  return (
    <section id="github-activity" className="bg-white dark:bg-slate-900 py-20">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          GitHub Activity
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-10">
          Recent contributions and active repositories
        </p>

        {calendar && <ContributionCalendar calendar={calendar} />}

        {/* Repo cards */}
        {repos.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {repos.map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-sm p-5 flex flex-col hover:shadow-md hover:border-green-100 dark:hover:border-green-800 transition-all"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">
                      {repo.name}
                    </h3>
                    {repo.stargazers_count > 0 && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        <span aria-hidden="true">★ </span>
                        {repo.stargazers_count}
                        <span className="sr-only">
                          {repo.stargazers_count === 1 ? " star" : " stars"}
                        </span>
                      </span>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-3 line-clamp-2">
                      {repo.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-auto pt-3 border-t border-slate-50 dark:border-slate-700">
                    {repo.language ? (
                      <span className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">
                        {repo.language}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span>{formatDate(repo.pushed_at, "short")}</span>
                  </div>
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              ))}
            </div>

            <div className="text-center">
              <a
                href={`https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-700 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium"
              >
                View full GitHub profile →<span className="sr-only"> (opens in new tab)</span>
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
