import Link from 'next/link';

import { ArrowLeft, ArrowRight, Shell } from 'lucide-react';

import { ClassService } from '@/api/classService';
import Difficulty from '@/components/Difficulty';
import { getArchetypeStyle, getClassConfig, stripColorCodes } from '@/lib/utils';

export const metadata = { title: 'Classes' };

export default async function ClassesPage() {
    const classes = await Promise.all(Object.keys(await ClassService.getAll()).map(ClassService.getClass));

    return (
        <div className="global-container">
            <header className="global-header">
                <Link href="/" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title">
                    <Shell />
                    Classes
                </h1>
            </header>

            <div className="flex flex-col gap-6 lg:gap-8">
                {classes.map((info) => {
                    const { icon: Icon, textColor } = getClassConfig(info.id);

                    return (
                        <Link href={`/classes/${info.id}`} key={info.id} className="class-card">
                            <div className="flex items-start gap-5">
                                <div className="icon">
                                    <Icon className={textColor} />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="title">{info.name}</h2>
                                    <div className="flex items-center gap-2">
                                        <span className="difficulty-label">Difficulty</span>
                                        <Difficulty value={info.overallDifficulty} max={info.overallMax} />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4">
                                <p className="text-sm leading-relaxed text-black/70">{info.lore}</p>
                                <span className="text-link mt-auto">
                                    View class
                                    <ArrowRight />
                                </span>
                            </div>

                            <ul className="flex flex-col border-2 border-black">
                                {Object.entries(info.archetypes).map(([key, archetype]) => {
                                    const name = stripColorCodes(archetype.name);

                                    return (
                                        <li key={key} className="flex flex-1 items-center gap-3 px-3 py-2.5 not-last:border-b-2 border-black">
                                            <span className={`size-3 border border-black ${getArchetypeStyle(name).bg}`} />
                                            <span className="flex-1 font-jersey text-xl leading-none uppercase tracking-wide">{name}</span>
                                            <Difficulty value={archetype.difficulty} max={archetype.max} />
                                        </li>
                                    );
                                })}
                            </ul>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
