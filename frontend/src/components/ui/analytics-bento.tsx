type Revenue = {
	label: string;
	value: number;
	delta: string;
	note: string;
	caption: string;
	series: { label: string; value: number }[];
};

type SessionStats = {
	label: string;
	value: number;
	delta: string;
	note: string;
};

type CategoryStats = {
	title: string;
	groups: { id: string; name: string; color: string }[];
	periods: { label: string; total: number; delta: string; compare: string }[];
	items: { name: string; group: string; values: number[] }[];
	table: { columns: string[]; rows: { label: string; values: string[] }[] };
};

type SeasonalityStats = {
	title: string;
	axis: string[];
	years: {
		label: string;
		values: number[];
		stats: { label: string; value: number; delta: string; note: string }[];
	}[];
};

type AnalyticsBentoProps = {
	revenue: Revenue;
	sessions: SessionStats;
	categories: CategoryStats;
	seasonality: SeasonalityStats;
};

const cardClass = "rounded-2xl border border-border bg-card p-5 shadow-sm";

export default function AnalyticsBento({ revenue, sessions, categories, seasonality }: AnalyticsBentoProps) {
	const maxMinutes = Math.max(...categories.items.flatMap((item) => item.values));

	return (
		<div className="grid gap-4 lg:grid-cols-2">
			<article className={cardClass}>
				<p className="text-sm text-muted-foreground">{revenue.label}</p>
				<div className="mt-2 flex items-baseline gap-2">
					<strong className="text-4xl font-semibold">{revenue.value}%</strong>
					<span className="text-sm text-emerald-700">{revenue.delta}</span>
				</div>
				<p className="mt-1 text-xs text-muted-foreground">{revenue.note}. {revenue.caption}.</p>
				<div className="mt-6 grid grid-cols-4 items-end gap-3" aria-label="Time saved by target">
					{revenue.series.map((point) => (
						<div className="min-w-0 text-center" key={point.label}>
							<div className="mx-auto flex h-24 w-full max-w-12 items-end rounded-t bg-muted">
								<div className="w-full rounded-t bg-emerald-600" style={{ height: `${point.value}%` }} />
							</div>
							<div className="mt-2 text-sm font-medium">{point.value}%</div>
							<div className="truncate text-xs text-muted-foreground">{point.label}</div>
						</div>
					))}
				</div>
			</article>

			<article className={cardClass}>
				<p className="text-sm text-muted-foreground">{sessions.label}</p>
				<div className="mt-2 flex items-baseline gap-2">
					<strong className="text-4xl font-semibold">{sessions.value.toLocaleString()}</strong>
					<span className="text-sm text-emerald-700">{sessions.delta}</span>
				</div>
				<p className="mt-1 text-xs text-muted-foreground">{sessions.note}</p>
				<div className="mt-6 space-y-3">
					{categories.periods.map((period) => (
						<div key={period.label}>
							<div className="mb-1 flex justify-between gap-3 text-xs">
								<span className="font-medium">{period.label}</span>
								<span className="text-muted-foreground">{period.total.toLocaleString()} min · {period.delta} saved</span>
							</div>
							<div className="h-2 overflow-hidden rounded-full bg-muted">
								<div className="h-full rounded-full bg-sky-600" style={{ width: `${Math.min(100, period.total / categories.periods[0].total * 100)}%` }} />
							</div>
							<p className="mt-1 text-xs text-muted-foreground">{period.compare}</p>
						</div>
					))}
				</div>
			</article>

			<article className={cardClass}>
				<h3 className="font-semibold">{categories.title}</h3>
				<div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
					{categories.periods.map((period, periodIndex) => (
						<span className="flex items-center gap-1.5 text-xs text-muted-foreground" key={period.label}>
							<span className={`size-2 rounded-full ${periodIndex === 0 ? "bg-slate-400" : periodIndex === 1 ? "bg-sky-600" : "bg-amber-500"}`} />
							{period.label}
						</span>
					))}
				</div>
				<div className="mt-5 space-y-4">
					{categories.items.map((item) => {
						const group = categories.groups.find((entry) => entry.id === item.group);
						return (
							<div key={item.name}>
								<div className="mb-1 text-xs font-medium">{item.name}</div>
								<div className="space-y-1">
									{item.values.map((value, periodIndex) => (
										<div className="flex items-center gap-2" key={`${item.name}-${periodIndex}`}>
											<div className="h-2 overflow-hidden rounded-full bg-muted" style={{ width: `${Math.max(3, value / maxMinutes * 100)}%` }}>
												<div className="h-full w-full rounded-full" style={{ backgroundColor: group?.color ?? "#64748b" }} />
											</div>
											<span className="text-xs tabular-nums text-muted-foreground">{value.toLocaleString()} min</span>
										</div>
									))}
								</div>
							</div>
						);
					})}
				</div>
			</article>

			<article className={cardClass}>
				<h3 className="font-semibold">{seasonality.title}</h3>
				<div className="mt-4 grid grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-3 text-xs">
					<span />
					{seasonality.years.map((year) => <span className="font-medium" key={year.label}>{year.label}</span>)}
					{seasonality.axis.map((name, index) => (
						<div className="contents" key={name}>
							<span className="text-muted-foreground">{name}</span>
							{seasonality.years.map((year) => (
								<span className="tabular-nums" key={`${name}-${year.label}`}>{year.values[index]}%</span>
							))}
						</div>
					))}
				</div>
				<div className="mt-6 grid grid-cols-2 gap-3">
					{seasonality.years.map((year) => (
						<div className="rounded-xl bg-muted/50 p-3" key={year.label}>
							<div className="text-xs font-medium">{year.label}</div>
							{year.stats.map((stat) => (
								<div className="mt-3" key={stat.label}>
									<div className="text-xs text-muted-foreground">{stat.label}</div>
									<div className="font-semibold">{stat.value}% <span className="text-xs font-normal text-muted-foreground">{stat.delta} {stat.note}</span></div>
								</div>
							))}
						</div>
					))}
				</div>
			</article>
		</div>
	);
}
