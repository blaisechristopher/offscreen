import React, { useMemo, useState } from 'react';
import { Shuffle, Play, Plus, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import type { Activity, VibeFilter, WhereFilter } from '../types/offscreen';
import { filterActivities, getQuestEffortMeta, pickRandomQuest } from '../utils/offscreenLogic';

interface QuestRouletteProps {
  activities: Activity[];
  activeQuest: Activity | null;
  whereFilter: WhereFilter;
  vibeFilter: VibeFilter;
  onChangeWhere: (where: WhereFilter) => void;
  onChangeVibe: (vibe: VibeFilter) => void;
  onSelectQuest: (quest: Activity) => void;
  onAcceptQuest: (quest: Activity) => void;
  onOpenAddIdea: () => void;
}

const WHERE_OPTIONS: WhereFilter[] = ['Anywhere', 'At Home', 'Walk / Bike', 'With Friends'];
const VIBE_OPTIONS: VibeFilter[] = ['All', 'Creative', 'Outdoors', 'Social', 'Cozy Solo', 'Active'];

export const QuestRoulette: React.FC<QuestRouletteProps> = ({
  activities,
  activeQuest,
  whereFilter,
  vibeFilter,
  onChangeWhere,
  onChangeVibe,
  onSelectQuest,
  onAcceptQuest,
  onOpenAddIdea,
}) => {
  const [showAllMatching, setShowAllMatching] = useState(false);

  const matchingActivities = useMemo(
    () => filterActivities(activities, whereFilter, vibeFilter),
    [activities, whereFilter, vibeFilter],
  );

  const displayedQuest = useMemo(() => {
    if (activeQuest && matchingActivities.some((a) => a.id === activeQuest.id)) {
      return activeQuest;
    }
    return matchingActivities[0] ?? null;
  }, [activeQuest, matchingActivities]);

  const displayedEffort = useMemo(
    () => (displayedQuest ? getQuestEffortMeta(displayedQuest.durationMinutes) : null),
    [displayedQuest],
  );

  const handleSpinRoulette = () => {
    const next = pickRandomQuest(activities, whereFilter, vibeFilter, displayedQuest?.id ?? null);
    if (next) {
      onSelectQuest(next);
    }
  };

  const handleResetFilters = () => {
    onChangeWhere('Anywhere');
    onChangeVibe('All');
    const next = pickRandomQuest(activities, 'Anywhere', 'All', displayedQuest?.id ?? null);
    if (next) {
      onSelectQuest(next);
    }
  };

  return (
    <section aria-labelledby="roulette-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1
            id="roulette-heading"
            className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1B18]"
            style={{ textWrap: 'balance' }}
          >
            Side Quest Roulette
          </h1>
          <p className="text-sm sm:text-base text-[#6E6A63] max-w-xl">
            Every activity is all-ages, free, and easy to start right now. Pick your setting and roll a quest.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddIdea}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF8F5] border border-[#E8E4DC] text-sm font-medium text-[#1C1B18] flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_2px_8px_rgba(28,27,24,0.03)]"
        >
          <Plus className="w-4 h-4 text-[#D96B43]" />
          <span>Add My Own Idea</span>
        </button>
      </div>

      {/* Main Centerpiece Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Filters Panel (Left on Desktop, Top on Mobile) */}
        <div className="lg:col-span-5 bg-white border border-[#E8E4DC] rounded-2xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(28,27,24,0.04)] space-y-5">
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[#6E6A63] tracking-wide">
              Where are you?
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by location">
              {WHERE_OPTIONS.map((opt) => {
                const active = whereFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeWhere(opt)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#1C1B18] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-[#6E6A63] hover:text-[#1C1B18] border border-[#E8E4DC]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E8E4DC]">
            <span className="block text-xs font-semibold text-[#6E6A63] tracking-wide">
              What&apos;s the vibe?
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by vibe">
              {VIBE_OPTIONS.map((opt) => {
                const active = vibeFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeVibe(opt)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#2D4F3E] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-[#6E6A63] hover:text-[#1C1B18] border border-[#E8E4DC]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8E4DC] flex items-center justify-between text-xs text-[#6E6A63]">
            <span className="tabular-nums">
              {matchingActivities.length} {matchingActivities.length === 1 ? 'quest' : 'quests'} matching
            </span>
            {(whereFilter !== 'Anywhere' || vibeFilter !== 'All') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[#D96B43] hover:underline font-medium flex items-center gap-1 cursor-pointer min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Roulette Card (Right on Desktop) */}
        <div className="lg:col-span-7 bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(28,27,24,0.05)] flex flex-col justify-between min-h-[310px] space-y-6">
          {displayedQuest && displayedEffort ? (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E6A63]">
                    <span>{displayedQuest.where}</span>
                    <span aria-hidden="true">·</span>
                    <span>{displayedQuest.vibe}</span>
                    {displayedQuest.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2D4F3E] font-semibold">Your Idea</span>
                      </>
                    )}
                  </div>

                  <span
                    data-testid="active-quest-effort"
                    className="text-xs font-semibold text-[#D96B43] bg-[#FAF8F5] border border-[#E8E4DC] rounded-lg px-2.5 py-1 tabular-nums whitespace-nowrap"
                  >
                    {displayedEffort.tierLabel} • {displayedEffort.durationLabel} • +{displayedEffort.xpReward} XP
                  </span>
                </div>

                <h2
                  data-testid="active-quest-title"
                  className="font-editorial text-2xl sm:text-3xl leading-[1.25] text-[#1C1B18]"
                  style={{ textWrap: 'balance' }}
                >
                  {displayedQuest.title}
                </h2>
              </div>

              <div className="pt-4 border-t border-[#E8E4DC] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleSpinRoulette}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#D96B43] hover:bg-[#c55d37] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer flex-1"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Give Me a Side Quest</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAcceptQuest(displayedQuest)}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#2D4F3E] hover:bg-[#233f31] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer flex-1"
                >
                  <Play className="w-4 h-4" />
                  <span>Accept Quest</span>
                </button>
              </div>
            </>
          ) : (
            <div className="py-8 text-center space-y-4">
              <p className="font-editorial text-2xl text-[#1C1B18]">
                No quests match that exact combo yet.
              </p>
              <p className="text-sm text-[#6E6A63]">
                Try broadening one filter or add your own idea for this setting.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#D96B43] text-white text-sm font-semibold cursor-pointer"
                >
                  Show All Quests
                </button>
                <button
                  type="button"
                  onClick={onOpenAddIdea}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] text-[#1C1B18] text-sm font-medium cursor-pointer"
                >
                  Add My Own Idea
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Full Matching Deck */}
      {matchingActivities.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAllMatching((prev) => !prev)}
            aria-expanded={showAllMatching}
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-[#6E6A63] hover:text-[#1C1B18] transition-colors cursor-pointer"
          >
            {showAllMatching ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            <span>
              {showAllMatching ? 'Hide' : 'Browse'} all {matchingActivities.length} matching ideas
            </span>
          </button>

          {showAllMatching && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matchingActivities.map((item) => {
                const isSelected = displayedQuest?.id === item.id;
                const effort = getQuestEffortMeta(item.durationMinutes);
                return (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#D96B43] shadow-[0_4px_16px_rgba(217,107,67,0.12)]'
                        : 'border-[#E8E4DC] shadow-[0_2px_8px_rgba(28,27,24,0.03)]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6E6A63]">
                        <span>
                          {item.where} · {item.vibe}
                        </span>
                        <span className="font-semibold text-[#D96B43] tabular-nums whitespace-nowrap">
                          {effort.durationLabel} • +{effort.xpReward} XP
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#1C1B18] leading-snug">
                        {item.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAcceptQuest(item)}
                      className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#2D4F3E] hover:text-white border border-[#E8E4DC] text-xs font-semibold text-[#1C1B18] transition-colors duration-200 cursor-pointer"
                    >
                      Start This Quest
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
