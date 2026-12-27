'use client';

import { useState, useMemo } from 'react';

import { ChevronLeft, ChevronRight, Shield, Book, ArrowLeft, Sparkles, X, Pin } from 'lucide-react';

import Link from 'next/link';


import type { ClassDetails } from '@/api/classService';

import { RARITY_COLORS, CLASS_CONFIG } from '@/lib/constants';

import { stripHtml, stripColorCodes, getArchetypeStyle } from '@/lib/utils';
import { useApi } from '@/lib/useApi';


import ConnectorSvg from '@/components/ConnectorSvg';
import Difficulty from '@/components/Difficulty';
import ListError from '@/components/ListError';
import Skeleton from '@/components/Skeleton';


interface TreeData {
    archetypes: Record<string, any>;
    pages: Record<string, Record<string, any>>;
}

interface AspectTier {
    threshold: number;
    description: string[];
}

interface AspectData {
    name: string;
    icon: any;
    rarity: string;
    tiers: Record<string, AspectTier>;
}

/** Column and row of the grey squares standing in for abilities. */
const PLACEHOLDER_NODES = [[4, 0], [4, 2], [2, 2], [6, 2], [1, 4], [4, 4], [7, 4], [4, 5]];

const TREE_PAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Roughly what a class has: a few mythic aspects with long texts, and ten of the other two. */
const PLACEHOLDER_ASPECTS: Record<string, AspectData> = Object.fromEntries(
    Object.entries({ mythic: 4, legendary: 10, fabled: 10 }).flatMap(([rarity, count]) =>
        Array.from({ length: count }, (_, i) => [`${rarity}-${i}`, {
            name: 'Aspect of the placeholder',
            icon: null,
            rarity,
            tiers: Object.fromEntries((rarity === 'legendary' ? [1, 2, 3, 4] : [1, 2, 3]).map(tier => [tier, {
                threshold: 10,
                description: Array.from({ length: rarity === 'mythic' ? 2 : 1 }, () => 'A line of text about what this tier of the aspect does'),
            }])),
        }])
    )
);

interface ClassViewProps {
    className: string;
    details: ClassDetails;
    /** Archetype descriptions, which only the ability tree has. */
    archetypes: Record<string, any>;
}

export default function ClassView({ className, details: classData, archetypes }: ClassViewProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedAbilityIds, setSelectedAbilityIds] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState<'archetypes' | 'tree' | 'aspects'>('archetypes');
    // The tree is 300 KB, so it and the aspects load when their tab is first opened, and are kept after that.
    const [opened, setOpened] = useState({ tree: false, aspects: false });

    const tree = useApi<TreeData>(opened.tree ? `/api/proxy/ability/tree/${className}` : null);
    const map = useApi<Record<string, any>>(opened.tree ? `/api/proxy/ability/map/${className}` : null);
    const aspects = useApi<Record<string, AspectData>>(opened.aspects ? `/api/proxy/aspects/${className}` : null);

    const pageNumbers = useMemo(() => map.data ? Object.keys(map.data).map(Number).sort((a, b) => a - b) : TREE_PAGES, [map.data]);

    const openTab = (tab: 'archetypes' | 'tree' | 'aspects') => {
        setActiveTab(tab);
        if (tab !== 'archetypes') setOpened(prev => ({ ...prev, [tab]: true }));
    };

    const retryTree = () => {
        tree.retry();
        map.retry();
    };

    return (
        <div className="global-container">

            <header className="global-header">

                <Link href="/classes" className="global-back-btn" aria-label="Go back">

                    <ArrowLeft />

                </Link>

                <h1 className="global-title">
                    {(() => {
                        const config = CLASS_CONFIG[className.toUpperCase()] || CLASS_CONFIG.WARRIOR;
                        const Icon = config.icon;
                        return <Icon className={config.textColor} />;
                    })()}

                    {classData.name}

                </h1>

            </header>

            <p className="text-base sm:text-lg text-black/70 leading-relaxed mb-10">
                {classData.lore}
            </p>


            <div className="flex flex-col gap-4 mb-12">

                <div className="flex flex-wrap items-center gap-4">

                    <button
                        onClick={() => openTab('archetypes')}
                        className={`flex items-center gap-3 px-5 sm:px-8 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all cursor-pointer
                                    ${activeTab === 'archetypes'
                                ? 'bg-emerald-400 text-black border-2 border-black shadow-retro-sm'
                                : 'bg-white text-black/50 border-2 border-black hover:bg-black/5 hover:text-black'}`}
                    >

                        <Sparkles className={`w-4 h-4 ${activeTab === 'archetypes' ? 'text-black' : 'text-emerald-500'}`} />

                        Archetypes

                    </button>

                    <button
                        onClick={() => openTab('tree')}
                        className={`flex items-center gap-3 px-5 sm:px-8 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all cursor-pointer
                                    ${activeTab === 'tree'
                                ? 'bg-amber-400 text-black border-2 border-black shadow-retro-sm'
                                : 'bg-white text-black/50 border-2 border-black hover:bg-black/5 hover:text-black'}`}
                    >

                        <Book className={`w-4 h-4 ${activeTab === 'tree' ? 'text-black' : 'text-amber-500'}`} />

                        Ability Tree

                    </button>

                    <button
                        onClick={() => openTab('aspects')}
                        className={`flex items-center gap-3 px-5 sm:px-8 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all cursor-pointer
                                    ${activeTab === 'aspects'
                                ? 'bg-violet-400 text-black border-2 border-black shadow-retro-sm'
                                : 'bg-white text-black/50 border-2 border-black hover:bg-black/5 hover:text-black'}`}
                    >

                        <Shield className={`w-4 h-4 ${activeTab === 'aspects' ? 'text-black' : 'text-violet-500'}`} />

                        Aspects

                    </button>

                </div>

            </div>

            {
                activeTab === 'archetypes' && (
                    <ArchetypesModuleView archetypes={archetypes} classArchetypes={classData.archetypes} />
                )
            }

            {
                activeTab === 'tree' && (tree.failed || map.failed ? <ListError onRetry={retryTree} /> : (
                    <TreeModuleView
                        treeData={map.data ? tree.data : null}
                        mapData={tree.data ? map.data : null}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageNumbers={pageNumbers}
                        selectedAbilityIds={selectedAbilityIds}
                        setSelectedAbilityIds={setSelectedAbilityIds}
                    />
                ))
            }

            {
                activeTab === 'aspects' && (aspects.failed ? <ListError onRetry={aspects.retry} /> : (
                    <Skeleton active={!aspects.data}>
                        <AspectsModuleView aspects={aspects.data ?? PLACEHOLDER_ASPECTS} />
                    </Skeleton>
                ))
            }

        </div>

    );

}

function AspectsModuleView({ aspects }: { aspects: Record<string, AspectData> }) {

    const aspectEntries = Object.entries(aspects || {});

    return (

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 items-start">

            {['mythic', 'legendary', 'fabled'].map(rarity => {

                const filtered = aspectEntries.filter(([, a]) => a.rarity === rarity);
                if (filtered.length === 0) return null;
                const colors = RARITY_COLORS[rarity] || RARITY_COLORS.fabled;

                return (

                    <div key={rarity}>


                        <h4 className={`text-2xl font-jersey uppercase tracking-[0.2em] flex items-center text-center justify-center gap-3 mb-6 ${colors.text}`}>

                            <Sparkles className="size-6" />

                            {rarity}

                            <span className='ml-1'>
                                ({filtered.length})
                            </span>

                        </h4>


                        <div className="flex flex-col gap-8">

                            {filtered.map(([key, aspect]) => {

                                const tierEntries = Object.entries(aspect.tiers || {}).sort(([a], [b]) => Number(a) - Number(b));

                                return (

                                    <div key={key} className="group">

                                        <div className="relative frame bg-white flex flex-col h-full overflow-hidden">

                                            <div className={`h-2 w-full border-b-3 border-black box-content ${colors.bg}`} />

                                            <div className="p-4 sm:p-6 2xl:p-8">

                                                <div className="mb-8">

                                                    <h3 className="text-4xl font-jersey text-black uppercase tracking-wider mb-2 leading-none group-hover:underline">
                                                        {aspect.name}
                                                    </h3>

                                                    <div className="flex items-center gap-3">

                                                        <span className={`text-xs px-2.5 py-1 ${colors.badge} uppercase tracking-widest font-bold border-2`}>
                                                            {rarity}
                                                        </span>

                                                        <div className="h-0.5 flex-1 bg-black/5" />

                                                    </div>

                                                </div>

                                                <div className="space-y-6">

                                                    {tierEntries.map(([tier, tierData]) => (

                                                        <div key={tier}>

                                                            <div className="flex items-center justify-between gap-1 mb-3 border-b-2 border-dashed border-black/20 pb-2">

                                                                <div className={`size-10 border-2 border-black flex items-center justify-center text-sm font-bold bg-white z-10 shrink-0 ${colors.text}`}>
                                                                    {tier}
                                                                </div>

                                                                <div className="flex gap-2 items-center justify-end">

                                                                    <span className="text-xs font-bold text-black/50 uppercase">
                                                                        Threshold:
                                                                    </span>

                                                                    <span className={`text-lg font-jersey ${colors.text}`}>
                                                                        {tierData.threshold}
                                                                    </span>

                                                                </div>


                                                            </div>

                                                            <div className="bg-black/5 p-4">

                                                                {tierData.description.map((line: string, i: number) => {

                                                                    const cleaned = stripHtml(line);

                                                                    if (!cleaned) return null;

                                                                    return (
                                                                        <p key={i} className="text-xs text-black/50 leading-relaxed font-bold italic mb-1.5 last:mb-0">
                                                                            {cleaned}
                                                                        </p>
                                                                    );

                                                                })}

                                                            </div>

                                                        </div>

                                                    ))}

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    </div>

                );

            })}

        </div>

    );

}

function StatBarLine({ value, max, label }: { value: number; max: number; label: string }) {

    return (

        <div className="flex items-center gap-4">

            <span className="text-xs font-bold uppercase tracking-widest text-black/50 w-16 shrink-0">
                {label}
            </span>

            <div className="flex-1 flex gap-1.5">

                {[...Array(max)].map((_, i) => (

                    <div
                        key={i}
                        className={`h-2 flex-1 border border-black/20 ${i < value ? 'bg-amber-400 shadow-[inset_0px_1px_1px_rgba(255,255,255,0.4)]' : 'bg-black/5'}`}
                    />
                ))}

            </div>

        </div>

    );

}

function ArchetypesModuleView({ archetypes, classArchetypes }: { archetypes: Record<string, any>; classArchetypes: Record<string, any> }) {

    const archEntries = Object.entries(archetypes || {});

    return (

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">

            {archEntries.map(([key, arch]) => {

                const cleanName = stripHtml(arch.name);
                const cleanDesc = stripHtml(arch.description);
                const archStyle = getArchetypeStyle(cleanName);

                const classArchKey = Object.keys(classArchetypes || {}).find(k => {
                    const cleanClassApiName = stripColorCodes(classArchetypes[k].name).toLowerCase().trim();
                    const cleanTreeApiName = stripHtml(arch.name).toLowerCase().trim();
                    return k.toLowerCase() === cleanTreeApiName || cleanClassApiName === cleanTreeApiName;
                });

                const detailedStats = classArchKey ? classArchetypes[classArchKey] : null;

                return (

                    <div key={key} className="relative frame bg-white p-5 sm:p-6 flex flex-col">

                        <div className={`absolute top-0 left-0 w-full h-2 ${archStyle.bg} border-b-3 border-black box-content`} />

                        <div className="flex items-center gap-6 mb-8 mt-4 relative z-10">

                            <div className="size-18 border-2 border-black bg-white flex items-center justify-center shrink-0">

                                <img
                                    src={`https://cdn.wynncraft.com/nextgen/abilities/2.1/archetype/${arch.icon?.name || arch.icon?.value?.name || ''}_active.png`}
                                    alt={cleanName}
                                    className="size-12 object-contain"
                                />

                            </div>

                            <div className="flex-1">

                                <h3 className={`text-2xl font-jersey uppercase tracking-wider leading-none mb-1 ${archStyle.text}`}>
                                    {cleanName}
                                </h3>

                                <p className="text-xs font-bold uppercase tracking-widest text-black/50">
                                    {stripHtml(arch.shortDescription)}
                                </p>

                            </div>

                        </div>

                        {detailedStats && (

                            <div className="z-10 mb-8 p-6 border-2 border-black relative overflow-hidden">

                                <div className={`absolute top-0 left-0 w-1 h-full ${archStyle.bg}`} />

                                <div className="flex justify-between items-center mb-5 pb-3 border-b-2 border-black/10">

                                    <span className="text-xs font-bold uppercase tracking-widest text-black/50">Difficulty</span>

                                    <Difficulty value={detailedStats.difficulty || 0} max={detailedStats.max || 3} />

                                </div>

                                <div className="space-y-3.5">
                                    <StatBarLine value={detailedStats.damage} max={3} label="Damage" />
                                    <StatBarLine value={detailedStats.defence} max={3} label="Defence" />
                                    <StatBarLine value={detailedStats.range} max={3} label="Range" />
                                    <StatBarLine value={detailedStats.speed} max={3} label="Speed" />
                                </div>

                            </div>

                        )}

                        {cleanDesc.split('\n').filter(Boolean).map((desc, i) => (

                            <p key={i} className="text-xs leading-relaxed font-semibold text-black/50 italic">
                                {desc}
                            </p>

                        ))}

                    </div>

                );

            })}

        </div>
    );
}

function TreeModuleView({
    treeData,
    mapData,
    currentPage,
    setCurrentPage,
    pageNumbers,
    selectedAbilityIds,
    setSelectedAbilityIds
}: {
    /** Null while loading, like `mapData`. */
    treeData: TreeData | null;
    mapData: Record<string, any> | null;
    currentPage: number;
    setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
    pageNumbers: number[];
    selectedAbilityIds: string[];
    setSelectedAbilityIds: React.Dispatch<React.SetStateAction<string[]>>;
}) {
    const CELL = 56;
    // Every page fits in this grid; a fixed size keeps the box still between pages and while loading.
    const GRID_COLS = 9;
    const GRID_ROWS = 6;
    const HOVER_CARD_WIDTH = 384;
    // Narrowest the box gets on screens that show the hover card.
    const BOX_WIDTH = 600;

    /** Centers the hover card on its node, but keeps it inside the tree's box. */
    const getHoverCardLeft = (x: number) => {
        const margin = Math.max(0, (BOX_WIDTH - cols * CELL) / 2);
        const left = Math.min(Math.max(x + CELL / 2 - HOVER_CARD_WIDTH / 2, -margin), cols * CELL + margin - HOVER_CARD_WIDTH);
        return left - x;
    };

    const handleNavigatePath = (targetIdOrName: string) => {
        if (!treeData || !treeData.pages) return;
        const searchStr = targetIdOrName.toLowerCase().trim();
        for (const [p, pageData] of Object.entries(treeData.pages)) {
            for (const [id, logic] of Object.entries(pageData)) {
                if (id.toLowerCase() === searchStr || (logic.name && stripHtml(logic.name).toLowerCase().trim() === searchStr)) {
                    setCurrentPage(Number(p));
                    setSelectedAbilityIds(prev => prev.includes(id) ? prev : [...prev, id]);
                    return;
                }
            }
        }
    };

    const getAbilityNameById = (id: string): string => {
        if (!treeData || !treeData.pages) return id;
        for (const pageData of Object.values(treeData?.pages ?? {})) {
            if (pageData[id] && pageData[id].name) {
                return stripHtml(pageData[id].name);
            }
        }
        return id;
    };

    const handleNodeClick = (logicId: string) => {
        setSelectedAbilityIds(prev => prev.includes(logicId) ? prev.filter(id => id !== logicId) : [...prev, logicId]);
    };

    const { gridNodes, cols, rows, minX, minY } = useMemo(() => {
        if (!mapData || !treeData) return { gridNodes: [], cols: 0, rows: 0, minX: 0, minY: 0 };

        const rawMapNodes = (mapData[String(currentPage)] || []) as any[];

        let mX = Infinity, maX = -Infinity, mY = Infinity, maY = -Infinity;
        if (rawMapNodes.length > 0) {
            const xs = rawMapNodes.map(n => n.coordinates.x);
            const ys = rawMapNodes.map(n => n.coordinates.y);
            mX = Math.min(...xs);
            maX = Math.max(...xs);
            mY = Math.min(...ys);
            maY = Math.max(...ys);
        } else {
            mX = 1; maX = 9; mY = 1; maY = 6;
        }

        const nodes: any[] = [];
        const seen = new Set<string>();

        for (const mNode of rawMapNodes) {
            const key = `${mNode.type}-${mNode.coordinates.x},${mNode.coordinates.y}`;
            if (seen.has(key)) continue;
            seen.add(key);

            const unifiedNode: any = { ...mNode };

            if (mNode.type === 'ability') {
                const abilityId = mNode.meta.id || mNode.family?.[0];
                const treeLogic = treeData.pages[String(currentPage)]?.[abilityId];

                unifiedNode.logicId = abilityId;
                unifiedNode.treeLogic = treeLogic;
            }
            nodes.push(unifiedNode);
        }

        return {
            gridNodes: nodes,
            cols: maX - mX + 1,
            rows: maY - mY + 1,
            minX: mX,
            minY: mY
        };
    }, [currentPage, mapData, treeData]);

    return (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_27rem] gap-10 xl:gap-8 items-start relative">

            <div className="flex flex-col gap-8 min-w-0">

            <div className="w-full relative frame bg-white">

                {/* Wide trees scroll sideways on phones; the hover card is desktop only, tapping pins the details below */}
                <div role={treeData ? undefined : "status"} aria-label={treeData ? undefined : "Loading"} className="relative flex flex-col max-md:overflow-x-auto py-10 px-4 md:py-14 md:px-8 z-20">

                    <div
                        className="relative shrink-0 mx-auto"
                        style={{
                            width: (cols || GRID_COLS) * CELL,
                            height: Math.max(rows, GRID_ROWS) * CELL,
                        }}
                    >
                        {!treeData && PLACEHOLDER_NODES.map(([x, y]) => (
                            <div
                                key={`${x},${y}`}
                                className="absolute size-12 border-3 border-black/10 bg-black/10 animate-pulse"
                                style={{ left: x * CELL + 4, top: y * CELL + 4 }}
                            />
                        ))}

                        {gridNodes.filter((n: any) => n.type === 'connector').map((node: any, i: number) => {

                            const x = (node.coordinates.x - minX) * CELL;

                            const y = (node.coordinates.y - minY) * CELL;

                            const cType = typeof node.meta?.icon === 'string' ? node.meta.icon : 'connector_up_down';

                            return (
                                <div
                                    key={`c-${i}`}
                                    className="absolute flex items-center justify-center pointer-events-none"
                                    style={{
                                        left: x + (CELL - 44) / 2,
                                        top: y + (CELL - 44) / 2,
                                        opacity: 0.6,
                                    }}
                                >

                                    <div className="relative animate-pulse">

                                        <ConnectorSvg type={cType} color="oklch(66.6% 0.179 58.318)" />

                                    </div>

                                </div>

                            );

                        })}

                        {gridNodes.filter((n: any) => n.type === 'ability').map((node: any, i: number) => {

                            const x = (node.coordinates.x - minX) * CELL;

                            const y = (node.coordinates.y - minY) * CELL;

                            const logicId = node.logicId;

                            const treeLogic = node.treeLogic;

                            const iconName = typeof node.meta.icon === 'object' ? node.meta.icon?.value?.name || '' : '';

                            const isSelected = selectedAbilityIds.includes(logicId);

                            return (
                                <div
                                    key={`a-${i}`}
                                    className="absolute flex items-center justify-center cursor-pointer group/node z-30"
                                    style={{ left: x, top: y, width: CELL, height: CELL }}
                                    onClick={() => handleNodeClick(logicId)}
                                >

                                    <div className={`
                                        relative w-12 h-12 flex items-center justify-center transition-all duration-500
                                          border-3  
                                        ${isSelected
                                            ? 'border-amber-400 scale-115 -rotate-3'
                                            : 'border-black/30 group-hover/node:scale-110 group-hover/node:-rotate-3'
                                        }
                                    `}>

                                        <img
                                            alt=""
                                            src={`https://cdn.wynncraft.com/nextgen/abilities/2.1/nodes/${iconName}_active.png`}
                                            className="w-9 h-9 object-contain relative z-10"
                                        />

                                    </div>

                                    {treeLogic && (
                                        <div className="max-md:hidden absolute bottom-full mb-6 pointer-events-none opacity-0 group-hover/node:opacity-100 transition-[opacity,translate] duration-300 z-50 w-[24rem] translate-y-4 group-hover/node:translate-y-0" style={{ left: getHoverCardLeft(x) }}>
                                            <div className="relative bg-white border-3 border-black p-5 overflow-hidden">
                                                <div className="flex items-start gap-4 mb-4">
                                                    <div className="size-14 border-2 border-black bg-black/5 flex items-center justify-center p-2 shrink-0">
                                                        <img
                                                            alt=""
                                                            src={`https://cdn.wynncraft.com/nextgen/abilities/2.1/nodes/${iconName}_active.png`}
                                                            className="w-full h-full object-contain relative z-10"
                                                        />
                                                    </div>
                                                    <div className="flex-1 pt-1">
                                                        <h3 className="text-2xl font-jersey uppercase tracking-wide leading-none text-black mb-1">
                                                            {stripHtml(treeLogic.name || logicId)}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-xs font-bold uppercase tracking-widest ${isSelected ? 'text-emerald-500' : 'text-black/50'}`}>
                                                                {isSelected ? '● Pinned' : '○ Not Pinned'}
                                                            </span>
                                                            {treeLogic.requirements?.points && (
                                                                <span className="text-xs font-bold uppercase tracking-widest text-amber-500 bg-amber-50 px-1.5 py-0.5 border border-amber-200">
                                                                    {treeLogic.requirements.points} Points
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mb-4 text-xs leading-relaxed text-black/60 font-semibold italic border-l-2 border-black/10 pl-3 whitespace-pre-wrap">
                                                    {treeLogic.description?.map((line: string) => stripHtml(line)).filter(Boolean).join('\n')}
                                                </div>

                                                {((treeLogic.requirements && Object.keys(treeLogic.requirements).length > 0) || (treeLogic.links && treeLogic.links.length > 0) || (treeLogic.locks && treeLogic.locks.length > 0)) && (
                                                    <div className="mt-4 pt-4 border-t-2 border-black/10 space-y-3">
                                                        {treeLogic.requirements && Object.entries(treeLogic.requirements).map(([reqKey, val]) => {
                                                            if (reqKey === 'points') return null; 
                                                            return (
                                                                <div key={reqKey} className="flex justify-between items-center gap-2 text-xs">
                                                                    <span className="text-black/50 uppercase font-black shrink-0">{reqKey.replace(/_/g, ' ')}:</span>
                                                                    <span className="text-amber-600 font-bold truncate">
                                                                        {reqKey.toLowerCase() === 'node' 
                                                                            ? getAbilityNameById(String(val))
                                                                            : (typeof val === 'object' && val !== null ? `${(val as any).name} (x${(val as any).amount})` : String(val))
                                                                        }
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}

                                                        {treeLogic.links && treeLogic.links.length > 0 && (
                                                            <div className="flex flex-wrap gap-1 pt-1">
                                                                {treeLogic.links.map((l: string) => (
                                                                    <span key={l} className="text-[9px] px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold uppercase">
                                                                        + {getAbilityNameById(l)}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {treeLogic.locks && treeLogic.locks.length > 0 && (
                                                            <div className="flex flex-wrap gap-1">
                                                                {treeLogic.locks.map((l: string) => (
                                                                    <span key={l} className="text-[9px] px-1.5 py-0.5 bg-red-50 text-red-700 border border-red-100 font-bold uppercase">
                                                                        × {getAbilityNameById(l)}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t-2 border-dashed border-black/10 flex items-center justify-center">
                                                    <span className="text-xs font-bold text-black/50 uppercase tracking-widest animate-pulse">
                                                        Click to Toggle Pin
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="absolute top-full left-1/2 -translate-y-1/2 -translate-x-1/2 size-3 bg-white border-r-2 border-b-2 border-black rotate-45" />
                                        </div>
                                    )}

                                </div>

                            );

                        })}

                    </div>

                </div>

            </div>

            <div className="flex items-center justify-center gap-2">

                <button
                    onClick={() => setCurrentPage(p => Math.max(pageNumbers[0], p - 1))}
                    disabled={currentPage === pageNumbers[0]}
                    className="size-10 border-2 border-black flex items-center justify-center not-disabled:cursor-pointer bg-white not-disabled:transition-all not-disabled:hover:bg-black not-disabled:hover:text-white disabled:opacity-20 not-disabled:active:translate-y-0.5"
                >

                    <ChevronLeft className="size-5" />

                </button>

                <div className="flex items-center">

                    {pageNumbers.map(pageNum => (

                        <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`size-8 flex items-center justify-center text-sm font-bold transition-all
                                        ${pageNum === currentPage
                                    ? 'bg-black text-white'
                                    : 'hover:bg-black/10 text-black/50 cursor-pointer'
                                }`}
                        >

                            {pageNum}

                        </button>

                    ))}

                </div>

                <button
                    onClick={() => setCurrentPage(p => Math.min(pageNumbers[pageNumbers.length - 1], p + 1))}
                    disabled={currentPage === pageNumbers[pageNumbers.length - 1]}
                    className="size-10 border-2 border-black flex items-center justify-center not-disabled:cursor-pointer bg-white not-disabled:transition-all not-disabled:hover:bg-black not-disabled:hover:text-white disabled:opacity-20 not-disabled:active:translate-y-0.5"
                >

                    <ChevronRight className="size-5" />

                </button>

            </div>

            </div>

            <section className="panel xl:sticky xl:top-6">

                    <div className="flex items-center justify-between gap-4 min-h-9 mb-6">
                        <h2 className="panel-title">
                            <Pin />
                            Pinned abilities
                        </h2>

                        {selectedAbilityIds.length > 0 && (
                            <button
                                onClick={() => setSelectedAbilityIds([])}
                                className="px-3 py-2 border-2 border-black cursor-pointer text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {selectedAbilityIds.length > 0 ? (

                        <div className="grid grid-cols-1 md:max-xl:grid-cols-2 gap-6">

                            {selectedAbilityIds.map(selectedId => {
                                let logic = null;
                                for (const pageData of Object.values(treeData?.pages ?? {})) {
                                    if (pageData[selectedId]) { logic = pageData[selectedId]; break; }
                                }
                                if (!logic) return null;

                                return (

                                    <div key={selectedId} className="relative p-4 sm:p-5 border-2 border-black">

                                        <div className="absolute top-2 right-2">

                                            <button onClick={() => handleNodeClick(selectedId)} aria-label="Unpin" className="cursor-pointer p-2 text-black/50 hover:text-red-700 transition-colors">
                                                <X className="size-6" />
                                            </button>

                                        </div>

                                        <div className="flex gap-4 mb-5 pr-8 items-center">

                                            <div className="size-16 shrink-0 border-2 border-black bg-black/5 p-2">

                                                <img
                                                    alt=""
                                                    src={`https://cdn.wynncraft.com/nextgen/abilities/2.1/nodes/${logic.icon?.value?.name || 'abilityTree.nodeWhite'}_active.png`}
                                                    className="w-full h-full object-contain brightness-125"
                                                />

                                            </div>

                                            <div>

                                                <h3 className="text-3xl font-jersey text-black uppercase tracking-wide leading-none">
                                                    {stripHtml(logic.name)}
                                                </h3>

                                                

                                            </div>

                                        </div>

                                        <div className="mb-5 text-sm text-black/70 leading-relaxed border-l-2 border-black/10 pl-4 whitespace-pre-wrap">
                                            {logic.description?.map((line: string) => stripHtml(line)).filter(Boolean).join('\n')}
                                        </div>

                                        <div className="space-y-3 pt-6 border-t-2 border-black/10">

                                            {logic.requirements && Object.keys(logic.requirements).length > 0 && (

                                                <div className="border-2 border-black/10 p-5 mb-8 relative">

                                                    <div className="absolute -top-3 left-4 bg-white px-3 text-xs font-black uppercase tracking-widest border-2 border-black/10">
                                                        Requirements
                                                    </div>

                                                    <div className="space-y-1.5 mt-2">

                                                        {Object.entries(logic.requirements).map(([reqKey, val]) => (

                                                            <div key={reqKey} className="flex justify-between items-center py-2 border-b-2 border-black/10 last:border-0 text-xs">

                                                                <span className="text-black/50 uppercase tracking-widest font-black">

                                                                    {reqKey.replace(/_/g, ' ')}

                                                                </span>

                                                                {reqKey.toLowerCase() === 'node' ? (

                                                                    <button onClick={() => handleNavigatePath(String(val))} className="text-amber-500 font-black hover:underline uppercase tracking-wider">

                                                                        {getAbilityNameById(String(val))}

                                                                    </button>

                                                                ) : (

                                                                    <span className="text-amber-500 font-black uppercase tracking-wider">

                                                                        {typeof val === 'object' && val !== null ? `${(val as any).name} (x${(val as any).amount})` : String(val)}

                                                                    </span>

                                                                )}

                                                            </div>

                                                        ))}

                                                    </div>

                                                </div>

                                            )}

                                            {(logic.links?.filter(Boolean).length > 0 || logic.locks?.filter(Boolean).length > 0) && (

                                                <div className="flex flex-col gap-6">

                                                    {logic.links?.filter(Boolean).length > 0 && (

                                                        <div className="p-5 border-2 border-black/10 bg-emerald-50 relative">

                                                            <div className="absolute -top-3 left-4 bg-white px-3 text-xs font-black uppercase tracking-widest border-2 border-black/10 text-emerald-600">
                                                                Linked Extensions
                                                            </div>

                                                            <div className="flex flex-wrap gap-2 mt-2">

                                                                {logic.links.filter(Boolean).map((l: string) => (

                                                                    <button key={l} onClick={() => handleNavigatePath(l)} className="cursor-pointer text-xs px-3 py-1.5 bg-white border-2 border-black/10 hover:bg-emerald-500 hover:text-white group font-black transition-all uppercase tracking-widest flex items-center gap-2">

                                                                        <div className="size-1.5 rounded-full bg-emerald-500 group-hover:bg-white transition-colors" />

                                                                        {getAbilityNameById(l)}

                                                                    </button>

                                                                ))}

                                                            </div>
                                                        </div>
                                                    )}
                                                    {logic.locks?.filter(Boolean).length > 0 && (

                                                        <div className="p-5 border-2 border-black/10 bg-red-50 relative">

                                                            <div className="absolute -top-3 left-4 bg-white px-3 text-xs font-black uppercase tracking-widest border-2 border-black/10 text-red-600">
                                                                Conflict Warning
                                                            </div>

                                                            <div className="flex flex-wrap gap-2 mt-2">

                                                                {logic.locks.filter(Boolean).map((l: string) => (

                                                                    <button key={l} onClick={() => handleNavigatePath(l)} className="cursor-pointer text-xs px-3 py-1.5 bg-white border-2 border-black/10 hover:bg-red-500 hover:text-white font-black transition-all uppercase tracking-widest">

                                                                        {getAbilityNameById(l)}

                                                                    </button>

                                                                ))}

                                                            </div>

                                                        </div>
                                                    )}

                                                </div>

                                            )}

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    ) : (

                        <p className="border-2 border-dashed border-black/30 p-5 text-sm leading-relaxed text-black/60">
                            Click an ability in the tree to pin its description, requirements and links here.
                        </p>
                    )}

            </section>

        </div>

    );

}
