import { GITHUB_USERNAME, GitHubCalendar, GitHubDay } from "@/lib/github";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function getCellClass(level: number): string {
  const colors = [
    "bg-[#f0fdf4] dark:bg-[#161b22]",
    "bg-[#bbf7d0] dark:bg-[#0e4429]",
    "bg-[#4ade80] dark:bg-[#006d32]",
    "bg-[#16a34a] dark:bg-[#26a641]",
    "bg-[#14532d] dark:bg-[#39d353] dark:shadow-[0_0_6px_rgba(57,211,83,0.4)]",
  ];
  return colors[level] ?? colors[0];
}

function getLevel(count: number, max: number): number {
  if (count === 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  return 4;
}

function buildMonthLabels(weeks: GitHubDay[][]): Map<number, string> {
  const labels = new Map<number, string>();
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const firstDay = week[0];
    if (!firstDay) return;
    const month = new Date(firstDay.date + "T00:00:00").getMonth();
    if (month !== lastMonth) {
      labels.set(wi, MONTHS[month]);
      lastMonth = month;
    }
  });
  return labels;
}

export default function ContributionCalendar({ calendar }: { calendar: GitHubCalendar }) {
  const max = Math.max(...calendar.weeks.flatMap((w) => w.map((d) => d.contributionCount)));
  const monthLabels = buildMonthLabels(calendar.weeks);

  return (
    <div className="relative mb-12 rounded-xl border border-[#bbf7d0] dark:border-[#21262d] bg-[#f6fef9] dark:bg-[#0d1117] p-3 sm:p-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-semibold text-green-800 dark:text-slate-200">
          {calendar.totalContributions.toLocaleString()} contributions in the last year
        </span>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-green-700 dark:text-[#39d353] hover:underline"
        >
          {GITHUB_USERNAME} →<span className="sr-only"> (opens in new tab)</span>
        </a>
      </div>

      <div className="relative">
        <div className="overflow-x-auto">
          <div className="flex gap-1 items-start">
            {/* Day labels - hidden on mobile */}
            <div className="hidden sm:flex flex-col gap-[3px] pt-[18px] mr-1 shrink-0">
              {DAY_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="h-[10px] w-6 text-[9px] text-slate-500 dark:text-[#484f58] leading-[10px]"
                >
                  {label}
                </div>
              ))}
            </div>

            <div className="flex flex-col">
              {/* Month labels */}
              <div className="flex gap-[3px] mb-1 h-[14px]">
                {calendar.weeks.map((_, wi) => (
                  <div
                    key={wi}
                    className="w-[10px] shrink-0 text-[9px] text-slate-500 dark:text-[#484f58] leading-[14px] overflow-visible whitespace-nowrap"
                  >
                    {monthLabels.get(wi) ?? ""}
                  </div>
                ))}
              </div>

              {/* Tile grid */}
              <div className="flex gap-[3px]">
                {calendar.weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[3px]">
                    {week.map((day) => (
                      <div
                        key={day.date}
                        title={`${day.date}: ${day.contributionCount} contribution${day.contributionCount !== 1 ? "s" : ""}`}
                        className={`w-[10px] h-[10px] rounded-[2px] ${getCellClass(getLevel(day.contributionCount, max))}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-fade affordance - mobile only */}
        <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#f6fef9] dark:from-[#0d1117] to-transparent pointer-events-none sm:hidden" />
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1 mt-2 justify-end text-[10px] text-slate-500 dark:text-[#484f58]">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`w-[10px] h-[10px] rounded-[2px] ${getCellClass(level)}`}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
