import React from 'react';
import { Play, Pause, CheckCircle2, RotateCcw, Compass } from 'lucide-react';
import type { Activity } from '../types/offscreen';
import { formatClockSeconds } from '../utils/offscreenLogic';

export type TimerPresetMinutes = 20 | 45 | 60 | 120 | null; // null = Open-Ended

interface PresentTimerProps {
  quest: Activity | null;
  customSessionTitle: string;
  onChangeCustomTitle: (val: string) => void;
  goalMinutes: TimerPresetMinutes;
  onSelectGoal: (minutes: TimerPresetMinutes) => void;
  elapsedSeconds: number;
  isRunning: boolean;
  hasStarted: boolean;
  onStartOrResume: () => void;
  onPause: () => void;
  onReset: () => void;
  onCompleteSession: () => void;
  onPickQuestFromRoulette: () => void;
}

const PRESETS: { label: string; minutes: TimerPresetMinutes }[] = [
  { label: '20m', minutes: 20 },
  { label: '45m', minutes: 45 },
  { label: '1h', minutes: 60 },
  { label: '2h', minutes: 120 },
  { label: 'Open-Ended', minutes: null },
];

export const PresentTimer: React.FC<PresentTimerProps> = ({
  quest,
  customSessionTitle,
  onChangeCustomTitle,
  goalMinutes,
  onSelectGoal,
  elapsedSeconds,
  isRunning,
  hasStarted,
  onStartOrResume,
  onPause,
  onReset,
  onCompleteSession,
  onPickQuestFromRoulette,
}) => {
  const targetSeconds = goalMinutes ? goalMinutes * 60 : null;
  const remainingSeconds = targetSeconds !== null ? Math.max(0, targetSeconds - elapsedSeconds) : elapsedSeconds;
  const displayTime = formatClockSeconds(remainingSeconds);
  const progressRatio =
    targetSeconds && targetSeconds > 0
      ? Math.min(1, elapsedSeconds / targetSeconds)
      : Math.min(1, (elapsedSeconds % 3600) / 3600);

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const isGoalReached = targetSeconds !== null && elapsedSeconds >= targetSeconds;

  return (
    <section aria-labelledby="timer-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1
            id="timer-heading"
            className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1B18]"
            style={{ textWrap: 'balance' }}
          >
            Present Mode
          </h1>
          <p className="text-sm sm:text-base text-[#6E6A63] max-w-xl">
            Choose your offline window, start the clock, and set your phone face-down until you&apos;re ready to log the moment.
          </p>
        </div>

        <button
          type="button"
          onClick={onPickQuestFromRoulette}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E8E4DC] bg-white hover:bg-[#FAF8F5] text-sm font-medium text-[#1C1B18] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <Compass className="w-4 h-4 text-[#D96B43]" />
          <span>{quest ? 'Swap Quest' : 'Pick from Roulette'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Active Quest & Duration Setup */}
        <div className="lg:col-span-5 bg-white border border-[#E8E4DC] rounded-2xl p-6 shadow-[0_2px_12px_rgba(28,27,24,0.04)] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="block text-xs font-semibold text-[#6E6A63] tracking-wide">
              Current Offline Activity
            </span>

            {quest ? (
              <div className="space-y-2">
                <div className="text-xs text-[#6E6A63] flex items-center gap-1.5">
                  <span>{quest.where}</span>
                  <span aria-hidden="true">·</span>
                  <span>{quest.vibe}</span>
                </div>
                <h2 className="font-editorial text-2xl leading-snug text-[#1C1B18]">
                  {quest.title}
                </h2>
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor="custom-session-input"
                  className="block text-sm font-medium text-[#1C1B18]"
                >
                  What are you stepping away to do?
                </label>
                <input
                  id="custom-session-input"
                  type="text"
                  value={customSessionTitle}
                  onChange={(e) => onChangeCustomTitle(e.target.value)}
                  placeholder="e.g., Read on the porch with tea"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] text-sm text-[#1C1B18] focus:outline-none focus:border-[#D96B43]"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E8E4DC]">
            <span className="block text-xs font-semibold text-[#6E6A63] tracking-wide">
              Goal Duration
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Select focus duration">
              {PRESETS.map((preset) => {
                const active = goalMinutes === preset.minutes;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={hasStarted && isRunning}
                    aria-pressed={active}
                    onClick={() => onSelectGoal(preset.minutes)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium tabular-nums whitespace-nowrap transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-[#1C1B18] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-[#6E6A63] hover:text-[#1C1B18] border border-[#E8E4DC]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            {hasStarted && isRunning && (
              <p className="text-xs text-[#6E6A63]">
                Pause or reset the timer to change the goal duration.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Minimalist Focus Dial */}
        <div className="lg:col-span-7 bg-white border border-[#E8E4DC] rounded-2xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(28,27,24,0.05)] flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 212 212" aria-hidden="true">
              <circle
                cx="106"
                cy="106"
                r={radius}
                fill="none"
                stroke="#E8E4DC"
                strokeWidth="8"
              />
              <circle
                cx="106"
                cy="106"
                r={radius}
                fill="none"
                stroke={isGoalReached ? '#2D4F3E' : '#D96B43'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-[#6E6A63] mb-1">
                {goalMinutes === null
                  ? 'Elapsed'
                  : isGoalReached
                    ? 'Goal reached'
                    : 'Remaining'}
              </span>
              <span
                data-testid="timer-display"
                className="font-editorial text-4xl sm:text-5xl font-semibold tabular-nums text-[#1C1B18] tracking-tight"
              >
                {displayTime}
              </span>
              {hasStarted && (
                <span className="text-xs text-[#6E6A63] mt-1 tabular-nums">
                  {Math.max(1, Math.round(elapsedSeconds / 60))}m offline
                </span>
              )}
            </div>
          </div>

          <div className="w-full max-w-md flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {!isRunning ? (
              <button
                type="button"
                onClick={onStartOrResume}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#D96B43] hover:bg-[#c55d37] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer flex-1"
              >
                <Play className="w-4 h-4" />
                <span>{hasStarted ? 'Resume Session' : 'Start Session'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPause}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1C1B18] hover:bg-[#33312c] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer flex-1"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={onCompleteSession}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#2D4F3E] hover:bg-[#233f31] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer flex-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Session</span>
            </button>

            {hasStarted && (
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset timer"
                className="min-h-[48px] min-w-[48px] px-3 py-3 rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] hover:bg-[#EFEAE0] text-[#6E6A63] hover:text-[#1C1B18] flex items-center justify-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
