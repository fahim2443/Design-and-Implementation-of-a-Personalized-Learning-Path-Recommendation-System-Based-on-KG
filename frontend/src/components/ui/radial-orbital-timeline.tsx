import { useState } from "react";

type TimelineItem = {
	id: number;
	title: string;
	date: string;
	content: string;
	category: string;
	icon: React.ComponentType<{ size?: number }>;
	relatedIds: number[];
	status: string;
	energy: number;
};

type RadialOrbitalTimelineProps = { timelineData: TimelineItem[] };

export default function RadialOrbitalTimeline({ timelineData }: RadialOrbitalTimelineProps) {
	const [selectedId, setSelectedId] = useState(timelineData[0]?.id ?? null);
	const selected = timelineData.find((item) => item.id === selectedId) ?? timelineData[0];

	if (!timelineData.length) return null;

	return (
		<div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/20 p-4">
			<div className="relative aspect-square w-full max-w-[560px] flex-none">
				<div className="absolute inset-[15%] rounded-full border border-dashed border-border" />
				<div className="absolute inset-[31%] rounded-full border border-border/70" />
				<div className="absolute left-1/2 top-1/2 flex size-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-border bg-card text-center shadow-sm">
					<span className="text-2xl font-semibold tabular-nums">{timelineData.length}</span>
					<span className="text-xs text-muted-foreground">study steps</span>
				</div>
				<svg className="absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden="true">
					{timelineData.slice(0, -1).map((item, index) => {
						const angleA = (index / timelineData.length) * Math.PI * 2 - Math.PI / 2;
						const angleB = ((index + 1) / timelineData.length) * Math.PI * 2 - Math.PI / 2;
						const x1 = 50 + Math.cos(angleA) * 35;
						const y1 = 50 + Math.sin(angleA) * 35;
						const x2 = 50 + Math.cos(angleB) * 35;
						const y2 = 50 + Math.sin(angleB) * 35;
						return <line key={item.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.24" strokeWidth="0.35" />;
					})}
				</svg>
				{timelineData.map((item, index) => {
					const angle = (index / timelineData.length) * Math.PI * 2 - Math.PI / 2;
					const x = 50 + Math.cos(angle) * 35;
					const y = 50 + Math.sin(angle) * 35;
					const Icon = item.icon;
					const active = item.id === selected?.id;
					return (
						<button
							aria-label={`Step ${index + 1}: ${item.title}`}
							aria-pressed={active}
							className={`absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition hover:scale-110 ${active ? "border-sky-600 bg-sky-600 text-white" : "border-border bg-card text-foreground"}`}
							key={item.id}
							onClick={() => setSelectedId(item.id)}
							style={{ left: `${x}%`, top: `${y}%` }}
							title={`${index + 1}. ${item.title}`}
							type="button"
						>
							<Icon size={18} />
							<span className="absolute left-1/2 top-full mt-1 max-w-24 -translate-x-1/2 truncate text-[10px] text-foreground">{index + 1}. {item.title}</span>
						</button>
					);
				})}
			</div>
			{selected && (
				<div aria-live="polite" className="w-full max-w-[560px] rounded-xl border border-border bg-card px-4 py-3">
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0">
							<p className="truncate text-sm font-medium">{selected.title}</p>
							<p className="mt-1 text-xs text-muted-foreground">Step {selected.id} of {timelineData.length} · {selected.category} · {selected.date}</p>
							<p className="mt-2 text-xs text-muted-foreground">{selected.content}</p>
						</div>
						<span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{selected.status}</span>
					</div>
				</div>
			)}
		</div>
	);
}
