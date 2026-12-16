import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Timer, BookOpen, CheckSquare, LogOut, User as UserIcon } from 'lucide-react';
import type { AppTab, ProgressionState, UserProfile } from '../types/offscreen';
import { PIXEL_EASE, PIXEL_HOVER, PIXEL_SPRING, PIXEL_TAP } from '../utils/motion';
import { getRankProgress } from '../utils/offscreenLogic';
import { BrandMark } from './BrandMark';

interface NavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: UserProfile;
  onSignOut: () => void;
  timerRunning: boolean;
  progression: ProgressionState;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'quest', label: 'Quest', icon: Compass },
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'scrapbook', label: 'Scrapbook', icon: BookOpen },
  { id: 'bucket', label: 'Bucket List', icon: CheckSquare },
];

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  user,
  onSignOut,
  timerRunning,
  progression,
}) => {
  const rankInfo = getRankProgress(progression.xp);

  return (
    <>
      {/* Top Bar: static on mobile (keeps sticky height <= 15%), sticky 3-zone contract on desktop */}
      <header className="md:sticky md:top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E4DC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-6">
          {/* Zone 1: Single-line brand wordmark */}
          <motion.button
            type="button"
            onClick={() => onSelectTab('quest')}
            whileHover={PIXEL_HOVER}
            whileTap={PIXEL_TAP}
            transition={PIXEL_SPRING}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D96B43] rounded-lg"
          >
            <BrandMark size={30} />
            <span className="font-editorial text-xl font-semibold tracking-tight text-[#1C1B18]">
              Offscreen
            </span>
          </motion.button>

          {/* Zone 2: Desktop single-line navigation links with shared sliding pill */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  whileHover={PIXEL_HOVER}
                  whileTap={PIXEL_TAP}
                  transition={PIXEL_SPRING}
                  className={`relative min-h-[40px] px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#1C1B18]'
                      : 'text-[#6E6A63] hover:text-[#1C1B18]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={PIXEL_SPRING}
                      className="absolute inset-0 rounded-full bg-[#D96B43]/12 border border-[#D96B43]/30"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 transition-colors duration-200 ${
                      isActive ? 'text-[#D96B43]' : ''
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                  {item.id === 'timer' && timerRunning && (
                    <span className="relative z-10 text-xs font-semibold text-[#D96B43]">
                      (Live)
                    </span>
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* Zone 3: Rank/XP progress pill + User profile & sign-out */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={() => onSelectTab('scrapbook')}
              aria-label={`Level ${rankInfo.currentRank.level}: ${rankInfo.currentRank.title}, ${progression.xp} XP`}
              data-testid="header-rank-pill"
              whileHover={PIXEL_HOVER}
              whileTap={PIXEL_TAP}
              transition={PIXEL_SPRING}
              className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full bg-white border border-[#E8E4DC] hover:border-[#D96B43]/60 flex items-center gap-2 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="text-xs font-semibold text-[#D96B43] tabular-nums">
                Lvl {rankInfo.currentRank.level}
              </span>
              <span className="hidden lg:inline text-xs font-medium text-[#1C1B18]">
                {rankInfo.currentRank.title}
              </span>
              <span className="w-10 h-1.5 rounded-full bg-[#E8E4DC] overflow-hidden hidden sm:block" aria-hidden="true">
                <motion.span
                  className="block h-full bg-[#D96B43] rounded-full"
                  initial={false}
                  animate={{ width: `${rankInfo.progressPercent}%` }}
                  transition={{ duration: 0.65, ease: PIXEL_EASE }}
                />
              </span>
              <span className="text-[11px] font-medium text-[#6E6A63] tabular-nums">
                {progression.xp.toLocaleString()} XP
              </span>
            </motion.button>

            <div className="hidden sm:flex items-center gap-2 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-[#E8E4DC]"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#E8E4DC]/70 flex items-center justify-center text-[#1C1B18]">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
              <span className="hidden lg:inline text-sm font-medium text-[#1C1B18] max-w-[120px] truncate">
                {user.displayName}
              </span>
            </div>

            <motion.button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              whileHover={PIXEL_HOVER}
              whileTap={PIXEL_TAP}
              transition={PIXEL_SPRING}
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#E8E4DC] bg-white hover:bg-[#FAF8F5] text-xs font-medium text-[#6E6A63] hover:text-[#1C1B18] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{user.isDemo ? 'Exit Demo' : 'Sign Out'}</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Thumb-Friendly Bottom Navigation (h-16 = 64px <= 8% of 844px viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E4DC] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                whileTap={PIXEL_TAP}
                transition={PIXEL_SPRING}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors duration-200 cursor-pointer ${
                  isActive ? 'text-[#D96B43]' : 'text-[#6E6A63] hover:text-[#1C1B18]'
                }`}
              >
                <div className="relative flex items-center justify-center w-14 h-7">
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={PIXEL_SPRING}
                      className="absolute inset-0 rounded-full bg-[#D96B43]/14"
                      aria-hidden="true"
                    />
                  )}
                  <motion.span
                    animate={{ scale: isActive ? 1.08 : 1 }}
                    transition={PIXEL_SPRING}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                  </motion.span>
                </div>
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
