import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  ExternalLink,
  PlayCircle,
  Search,
  Video,
} from '../lib/icons';
import {
  EXTRA_VIDEO_RESOURCES,
  getVideosForModule,
} from '../data/videoResources';
import { ALL_MODULES } from '../data/curriculum';
import { useI18n } from '../lib/i18n';
import { SoundKind } from '../lib/sound';

interface ModuleVideoPanelProps {
  moduleId: string;
  playSound: (kind: SoundKind) => void;
}

/**
 * Compact, tactile extra video resources section embedded inside every lesson/module.
 */
export const ModuleVideoResourcesPanel: React.FC<ModuleVideoPanelProps> = ({
  moduleId,
  playSound,
}) => {
  const { t } = useI18n();
  const [langFilter, setLangFilter] = useState<'all' | 'es' | 'en'>('all');
  const videos = useMemo(() => getVideosForModule(moduleId), [moduleId]);

  const visibleVideos = useMemo(() => {
    if (langFilter === 'all') return videos;
    return videos.filter((v) => v.lang === langFilter);
  }, [videos, langFilter]);

  if (videos.length === 0) return null;

  return (
    <section className="atlas-card-lilac rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
            <Video className="w-4 h-4" />
            <span>{t.videosExtraBadge}</span>
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.videosSectionTitle}
          </h3>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/80 dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252] self-start sm:self-auto">
          {(
            [
              { id: 'all', label: t.videosFilterAll },
              { id: 'es', label: 'ES' },
              { id: 'en', label: 'EN' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playSound('toggle');
                setLangFilter(tab.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                langFilter === tab.id
                  ? 'atlas-pastel-active'
                  : 'text-[#475569] dark:text-[#C5CEEA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visibleVideos.map((video) => (
          <motion.a
            key={video.id}
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2 }}
            onClick={() => playSound('click')}
            className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] p-4 flex flex-col justify-between gap-3 hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-all group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
                <span
                  className={
                    video.lang === 'es'
                      ? 'text-[#0284C7] dark:text-[#38BDF8]'
                      : 'text-[#498A73] dark:text-[#9EE6CA]'
                  }
                >
                  {video.lang === 'es' ? 'Español (ES)' : 'English (EN)'} · {video.channel}
                </span>
                <span className="inline-flex items-center gap-1 text-[#564B7A] dark:text-[#C5CEEA] shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {video.duration}
                </span>
              </div>

              <div className="text-[15px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] leading-snug">
                {video.title}
              </div>

              <p className="text-xs leading-relaxed text-[#475569] dark:text-[#C5CEEA]">
                {video.focus}
              </p>
            </div>

            <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-[#233252] flex items-center justify-between text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4" />
                {t.videosWatchBtn}
              </span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  );
};

interface VideoResourcesLibraryProps {
  onOpenModule: (moduleId: string, lessonId?: string, step?: number) => void;
  playSound: (kind: SoundKind) => void;
}

/**
 * Full browsable Video Library (42 ES & EN curated resources across all 5 stages & 21 modules)
 * rendered inside Atlas -> Videos (ES / EN).
 */
export const VideoResourcesLibrary: React.FC<VideoResourcesLibraryProps> = ({
  onOpenModule,
  playSound,
}) => {
  const { t, getStageTitle, getModuleTitle } = useI18n();
  const [stageFilter, setStageFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'es' | 'en'>('all');
  const [query, setQuery] = useState('');

  const moduleMap = useMemo(() => {
    const map = new Map<string, (typeof ALL_MODULES)[number]>();
    ALL_MODULES.forEach((m) => map.set(m.id, m));
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXTRA_VIDEO_RESOURCES.filter((v) => {
      if (stageFilter !== 'all' && v.stageNumber !== stageFilter) return false;
      if (langFilter !== 'all' && v.lang !== langFilter) return false;
      if (!q) return true;
      const mod = moduleMap.get(v.moduleId);
      const modTitle = mod ? getModuleTitle(mod.id, mod.title) : '';
      return (
        v.title.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        v.focus.toLowerCase().includes(q) ||
        modTitle.toLowerCase().includes(q)
      );
    });
  }, [stageFilter, langFilter, query, moduleMap, getModuleTitle]);

  const stagesToShow = useMemo(() => {
    const nums: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];
    return nums
      .map((num) => ({
        stageNumber: num,
        items: filtered.filter((v) => v.stageNumber === num),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Controls card */}
      <div className="atlas-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">
              <Video className="w-4 h-4" />
              <span>
                {EXTRA_VIDEO_RESOURCES.length} videos · 21 módulos · ES & EN
              </span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.videosSectionTitle}
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#C5CEEA]">
              {t.videosSectionDesc}
            </p>
          </div>

          <div className="relative w-full md:w-[320px]">
            <Search className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.videosSearchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#98A4C7] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>
        </div>

        {/* Stage & Language filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 1, 2, 3, 4, 5] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playSound('click');
                  setStageFilter(st);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap ${
                  stageFilter === st
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#334155] dark:text-[#D5DDF4] hover:border-[#38BDF8]'
                }`}
              >
                {st === 'all' ? t.practiceAllStages : `${t.routeStageOf} ${st}`}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F5F9FF] dark:bg-[#0B1120] border border-[#D6E4F5] dark:border-[#233252]">
            {(
              [
                { id: 'all', label: t.videosFilterAll },
                { id: 'es', label: t.videosFilterEs },
                { id: 'en', label: t.videosFilterEn },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setLangFilter(opt.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  langFilter === opt.id
                    ? 'atlas-pastel-active'
                    : 'text-[#475569] dark:text-[#C5CEEA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped by Stage */}
      <div className="space-y-8">
        {stagesToShow.map(({ stageNumber, items }) => (
          <section key={stageNumber} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D6E4F5] dark:border-[#233252] pb-3">
              <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {t.routeStageOf} {stageNumber} · {getStageTitle(stageNumber, '')}
              </h3>
              <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {items.length} videos
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((video) => {
                const mod = moduleMap.get(video.moduleId);
                const modTitle = mod ? getModuleTitle(mod.id, mod.title) : '';
                return (
                  <motion.article
                    key={video.id}
                    whileHover={{ y: -2 }}
                    className="atlas-card rounded-3xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
                        <span
                          className={
                            video.lang === 'es'
                              ? 'text-[#0284C7] dark:text-[#38BDF8]'
                              : 'text-[#498A73] dark:text-[#9EE6CA]'
                          }
                        >
                          {video.lang === 'es' ? 'ES · Español' : 'EN · English'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#564B7A] dark:text-[#C5CEEA]">
                          <Clock className="w-3.5 h-3.5" />
                          {video.duration}
                        </span>
                      </div>

                      {mod && (
                        <div className="text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] truncate">
                          {mod.stageNumber}.{mod.orderInStage} {modTitle}
                        </div>
                      )}

                      <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                        {video.title}
                      </h4>

                      <p className="text-xs leading-relaxed text-[#475569] dark:text-[#C5CEEA]">
                        {video.focus}
                      </p>

                      <div className="text-xs font-mono font-semibold text-[#564B7A] dark:text-[#B6AED6]">
                        {video.channel}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('step');
                          onOpenModule(video.moduleId);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] dark:text-[#C5CEEA] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {t.videosOpenModule}
                      </button>

                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('click')}
                        className="atlas-pastel-cta inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        {t.videosWatchBtn}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
