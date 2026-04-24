import { useState } from 'react';
import floorPlan from './assets/jin-lg.jpg';
import segmentsData from './data/segments.json';

const IMAGE_WIDTH = 2003;
const IMAGE_HEIGHT = 1264;

type ZoneGroup = 'Entertainment' | 'Spiritual' | 'Service' | 'Bathrooms' | 'Dressing';

const ZONE_CONFIG: Record<ZoneGroup, { color: string }> = {
    Entertainment: { color: '#3b82f6' },
    Spiritual:     { color: '#a855f7' },
    Service:       { color: '#f59e0b' },
    Bathrooms:     { color: '#14b8a6' },
    Dressing:      { color: '#ec4899' },
};

const ALL_GROUPS = Object.keys(ZONE_CONFIG) as ZoneGroup[];

export default function App() {
    const [hovered, setHovered] = useState<number | null>(null);
    const [selected, setSelected] = useState<number | null>(null);
    const [activeGroup, setActiveGroup] = useState<ZoneGroup | null>(null);

    const segments = segmentsData.segments;
    const selectedSeg = segments.find((s) => s.segment_number === selected) ?? null;
    const hoveredSeg = segments.find((s) => s.segment_number === hovered);
    const hoveredLabel = hoveredSeg?.label;

    function handleSegmentClick(num: number) {
        setSelected((prev) => (prev === num ? null : num));
    }

    function handleGroupClick(group: ZoneGroup) {
        setActiveGroup((prev) => (prev === group ? null : group));
        setSelected(null);
    }

    function handleClear() {
        setSelected(null);
        setActiveGroup(null);
    }

    return (
        <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="shrink-0 bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center gap-6 flex-wrap">
                <div className="shrink-0">
                    <h1 className="text-white font-semibold text-base leading-none tracking-wide">Floor Plan Viewer</h1>
                    <p className="text-gray-500 text-xs mt-1 h-3.5">
                        {hoveredLabel
                            ? hoveredLabel
                            : selected && selectedSeg
                              ? selectedSeg.label
                              : activeGroup
                                ? `${activeGroup} — ${segments.filter((s) => s.zone_group === activeGroup).length} zones`
                                : 'Hover or click a zone to inspect'}
                    </p>
                </div>

                {/* Zone group filter pills */}
                <div className="flex items-center gap-2 flex-wrap">
                    {ALL_GROUPS.map((group) => {
                        const isActive = activeGroup === group;
                        const { color } = ZONE_CONFIG[group];
                        const count = segments.filter((s) => s.zone_group === group).length;
                        return (
                            <button
                                key={group}
                                onClick={() => handleGroupClick(group)}
                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-150"
                                style={
                                    isActive
                                        ? { backgroundColor: color, borderColor: color, color: '#fff' }
                                        : { borderColor: '#374151', color: '#9ca3af', backgroundColor: 'transparent' }
                                }
                            >
                                <span
                                    className="inline-block w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.6)' : color }}
                                />
                                {group}
                                <span
                                    className="text-[10px] font-mono"
                                    style={{ opacity: isActive ? 0.7 : 0.5 }}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {(selected || activeGroup) && (
                    <button
                        onClick={handleClear}
                        className="ml-auto text-xs text-gray-400 hover:text-white px-3 py-1.5 rounded border border-gray-700 hover:border-gray-500 transition-colors"
                    >
                        Clear
                    </button>
                )}
            </header>

            {/* Body */}
            <div className="flex flex-1 min-h-0">
                {/* Floor Plan Canvas */}
                <div className="flex-1 flex items-center justify-center p-6 overflow-auto min-w-0">
                    <div className="relative inline-block select-none">
                        <img
                            src={floorPlan}
                            alt="Floor Plan"
                            className="block w-auto max-w-full"
                            style={{ maxHeight: 'calc(100vh - 80px)' }}
                            draggable={false}
                        />

                        {/* Segment overlay */}
                        <svg
                            className="absolute inset-0 w-full h-full"
                            viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}
                            preserveAspectRatio="none"
                        >
                            {segments.map((seg) => {
                                const isHovered = hovered === seg.segment_number;
                                const isSelected = selected === seg.segment_number;
                                const group = seg.zone_group as ZoneGroup;
                                const { color } = ZONE_CONFIG[group];
                                const dimmed = activeGroup !== null && activeGroup !== group;

                                const large = seg.area_px > 70000;
                                const medium = seg.area_px > 20000;
                                const small = !medium;

                                const fontSize = large ? 20 : medium ? 15 : 11;
                                const lineHeight = fontSize * 1.25;

                                const words = seg.label.split(' ');
                                const lines: string[] =
                                    words.length <= 1 || small
                                        ? [seg.label]
                                        : words.length === 2
                                          ? words
                                          : [
                                                words.slice(0, Math.ceil(words.length / 2)).join(' '),
                                                words.slice(Math.ceil(words.length / 2)).join(' '),
                                            ];

                                const totalTextHeight = lines.length * lineHeight;
                                const startY = seg.centroid.y - totalTextHeight / 2 + lineHeight / 2;

                                let fillOpacity: number;
                                let strokeOpacity: number;
                                let strokeWidth: number;

                                if (dimmed) {
                                    fillOpacity = 0;
                                    strokeOpacity = 0.08;
                                    strokeWidth = 1;
                                } else if (isSelected) {
                                    fillOpacity = 0.28;
                                    strokeOpacity = 1;
                                    strokeWidth = 3;
                                } else if (isHovered) {
                                    fillOpacity = 0.18;
                                    strokeOpacity = 0.8;
                                    strokeWidth = 2;
                                } else if (activeGroup === group) {
                                    fillOpacity = 0.12;
                                    strokeOpacity = 0.55;
                                    strokeWidth = 1.5;
                                } else {
                                    fillOpacity = 0.06;
                                    strokeOpacity = 0.3;
                                    strokeWidth = 1.5;
                                }

                                const labelColor = isSelected || isHovered
                                    ? color
                                    : dimmed
                                      ? 'rgba(148,163,184,0.15)'
                                      : 'rgba(148,163,184,0.75)';

                                return (
                                    <g
                                        key={seg.segment_number}
                                        style={{ cursor: 'pointer' }}
                                        onMouseEnter={() => setHovered(seg.segment_number)}
                                        onMouseLeave={() => setHovered(null)}
                                        onClick={() => handleSegmentClick(seg.segment_number)}
                                    >
                                        <rect
                                            x={seg.bbox.x_left}
                                            y={seg.bbox.y_top}
                                            width={seg.bbox.width}
                                            height={seg.bbox.height}
                                            fill={color}
                                            fillOpacity={fillOpacity}
                                            stroke={color}
                                            strokeOpacity={strokeOpacity}
                                            strokeWidth={strokeWidth}
                                        />
                                        <text
                                            fontFamily="system-ui, sans-serif"
                                            fontWeight="600"
                                            fontSize={fontSize}
                                            fill={labelColor}
                                            textAnchor="middle"
                                            pointerEvents="none"
                                        >
                                            {lines.map((line, i) => (
                                                <tspan
                                                    key={i}
                                                    x={seg.centroid.x}
                                                    y={startY + i * lineHeight}
                                                    dominantBaseline="middle"
                                                >
                                                    {line}
                                                </tspan>
                                            ))}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                {/* Detail Panel */}
                <aside
                    className={`shrink-0 bg-gray-900 border-l border-gray-800 transition-all duration-200 overflow-hidden ${
                        selected ? 'w-64' : 'w-0'
                    }`}
                >
                    {selectedSeg && (
                        <div className="w-64 h-full flex flex-col">
                            {/* Panel header */}
                            <div className="p-5 border-b border-gray-800 flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span
                                            className="inline-block w-2 h-2 rounded-full"
                                            style={{ backgroundColor: ZONE_CONFIG[selectedSeg.zone_group as ZoneGroup].color }}
                                        />
                                        <span
                                            className="text-xs uppercase tracking-widest font-medium"
                                            style={{ color: ZONE_CONFIG[selectedSeg.zone_group as ZoneGroup].color }}
                                        >
                                            {selectedSeg.zone_group}
                                        </span>
                                    </div>
                                    <span className="text-xs text-gray-500 uppercase tracking-widest font-medium">
                                        Zone {selectedSeg.segment_number}
                                    </span>
                                    <h2 className="text-white font-semibold text-sm mt-1 leading-snug">
                                        {selectedSeg.label}
                                    </h2>
                                </div>
                                <button
                                    onClick={() => setSelected(null)}
                                    className="text-gray-600 hover:text-white transition-colors text-xl leading-none mt-0.5"
                                    aria-label="Close"
                                >
                                    ×
                                </button>
                            </div>

                            {/* Metrics */}
                            <div className="p-5 flex flex-col gap-4 border-b border-gray-800">
                                {(
                                    [
                                        ['Width', `${selectedSeg.bbox.width} px`],
                                        ['Height', `${selectedSeg.bbox.height} px`],
                                        ['Area', `${selectedSeg.area_px.toLocaleString()} px²`],
                                        ['Origin', `${selectedSeg.bbox.x_left}, ${selectedSeg.bbox.y_top}`],
                                        ['Centroid', `${selectedSeg.centroid.x}, ${selectedSeg.centroid.y}`],
                                    ] as [string, string][]
                                ).map(([label, value]) => (
                                    <div key={label} className="flex justify-between items-baseline gap-2">
                                        <span className="text-xs text-gray-500 uppercase tracking-wide shrink-0">
                                            {label}
                                        </span>
                                        <span className="text-gray-200 font-mono text-xs text-right">{value}</span>
                                    </div>
                                ))}
                            </div>

                            {/* All zones grouped */}
                            <div className="flex flex-col min-h-0 flex-1 overflow-y-auto p-5">
                                {ALL_GROUPS.map((group) => {
                                    const groupSegments = segments.filter((s) => s.zone_group === group);
                                    const { color } = ZONE_CONFIG[group];
                                    return (
                                        <div key={group} className="mb-4 last:mb-0">
                                            <div className="flex items-center gap-1.5 mb-1.5">
                                                <span
                                                    className="inline-block w-2 h-2 rounded-full shrink-0"
                                                    style={{ backgroundColor: color }}
                                                />
                                                <p
                                                    className="text-[10px] uppercase tracking-widest font-semibold"
                                                    style={{ color }}
                                                >
                                                    {group}
                                                </p>
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                {groupSegments.map((s) => {
                                                    const isActive = s.segment_number === selected;
                                                    return (
                                                        <button
                                                            key={s.segment_number}
                                                            onClick={() => setSelected(s.segment_number)}
                                                            className="text-left text-xs px-2.5 py-2 rounded transition-colors flex items-center gap-2 border"
                                                            style={
                                                                isActive
                                                                    ? { backgroundColor: `${color}22`, borderColor: `${color}55`, color: '#fff' }
                                                                    : { borderColor: 'transparent', color: '#9ca3af' }
                                                            }
                                                        >
                                                            <span className="font-mono text-[10px] shrink-0" style={{ color: '#4b5563' }}>
                                                                {String(s.segment_number).padStart(2, '0')}
                                                            </span>
                                                            <span className="truncate">{s.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}
