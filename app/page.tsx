import { ClassService } from '@/api/classService';
import { NewsService } from '@/api/newsService';
import { HOUR } from '@/api/wynnClient';
import Link from 'next/link';
import SearchPlayer from '@/components/SearchPlayer';
import {
    Newspaper,
    Star,
    ArrowRight,
    Flame,
    Trophy,
    ExternalLink,
    Shell
} from 'lucide-react';
import { CLASS_CONFIG } from '@/lib/constants';
import { formatDate } from '@/lib/format';

export default async function Home() {

    // Refreshed four times a day at most, so the page costs almost no ISR writes.
    const [classData, newsData] = await Promise.all([
        ClassService.getAll(),
        NewsService.getLatest(6 * HOUR),
    ]);

    return (
        <div className="global-container">

            <header className="global-header">

                <div className="inline-block frame bg-amber-400 px-6 py-2 -rotate-1 text-xl font-black uppercase tracking-[0.3em]">
                    Wynncraft v3
                </div>

            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 text-black">

                <div className="lg:col-span-8 min-w-0 lg:space-y-16">

                    <SearchPlayer />

                    {/* Hidden where the page is one column: it pushed the classes far down, and the menu links to /news. */}
                    <section className="hidden lg:block space-y-8">

                        <div className="flex items-center border-b-3 border-black pb-3">

                            <h2 className="text-5xl font-jersey text-black uppercase flex items-center gap-4">

                                <Newspaper className="w-8 h-8" />

                                News
                            </h2>

                        </div>

                        <div className="space-y-6">

                            {newsData.slice(0, 3).map((newsItem, idx) => (

                                    <Link
                                        key={idx}
                                        href={newsItem.forumThread}
                                        target="_blank"
                                        className="group block frame frame-press bg-white p-6"
                                    >

                                        <div className="flex justify-between items-start mb-4">

                                            <span className="bg-black text-white px-3 py-1 text-xs font-black uppercase tracking-widest">
                                                {formatDate(newsItem.date)}
                                            </span>

                                            <ExternalLink className="w-5 h-5 text-black/20 group-hover:text-black transition-colors" />

                                        </div>

                                        <h3 className="text-4xl font-jersey text-black group-hover:text-amber-600 transition-colors uppercase leading-none mb-2">
                                            {newsItem.title}
                                        </h3>

                                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-black/50 group-hover:text-black transition-colors">

                                            Read News

                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />

                                        </div>

                                    </Link>

                                ))}

                        </div>

                    </section>

                </div>

                <div className="lg:col-span-4 min-w-0 space-y-12">

                    <section className="space-y-8">

                        <div className="flex items-center gap-4 border-b-3 border-black pb-3">

                            <Shell className="w-8 h-8" />

                            <h2 className="text-5xl font-jersey text-black uppercase">
                                Classes
                            </h2>

                        </div>

                        <div className="grid grid-cols-1 gap-4">

                            {Object.entries(classData).map(([key, info]) => (

                                    <Link
                                        key={key}
                                        href={`/classes/${key}`}
                                        className="group frame frame-press bg-white p-4 hover:bg-black"
                                    >

                                        <div className="flex items-center justify-between gap-2">

                                            <div>

                                                <h3 className="text-3xl font-jersey text-black group-hover:text-white uppercase leading-none">
                                                    {info.name}
                                                </h3>

                                                <div className="flex gap-1 mt-1">

                                                    {[...Array(3)].map((_, i) => (

                                                        <Star
                                                            key={i}
                                                            className={`w-3 h-3 ${i < info.overallDifficulty ? 'fill-amber-400 text-amber-400' : 'text-black/10 fill-black/10 group-hover:text-white/10 group-hover:fill-white/10'}`}
                                                        />

                                                    ))}

                                                </div>

                                            </div>

                                            <div className="w-10 h-10 border-2 border-black group-hover:border-white bg-black/5 group-hover:bg-white/10 flex items-center justify-center transition-all">

                                                {(() => {

                                                    const config = CLASS_CONFIG[key.toUpperCase()];
                                                    const Icon = config?.icon || Trophy;

                                                    return <Icon className="w-5 h-5 text-black group-hover:text-white" />;

                                                })()}

                                            </div>

                                        </div>

                                    </Link>

                                ))}

                        </div>

                    </section>

                    <div className="border-3 border-black bg-black p-8 text-white space-y-6 shadow-[5px_5px_0px_0px_var(--color-amber-500)]">

                        <Flame className="w-12 h-12 text-amber-500" />

                        <h3 className="text-5xl font-jersey uppercase leading-none">

                            Start
                            <br />
                            Exploring!

                        </h3>

                        <p className="text-xs font-bold uppercase tracking-widest text-white/50 leading-relaxed">

                            Access the most up-to-date data of the Wynncraft world. Track guild wars, regions, and player statistics instantly.

                        </p>

                        <div className="pt-4">

                            <Link href="/leaderboards" className="block w-full py-4 bg-amber-400 text-black text-center font-black uppercase tracking-widest text-xs hover:bg-white transition-colors border-2 border-transparent hover:border-black">
                                Check Leaderboards
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}
