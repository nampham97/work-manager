import { WeeklyVelocityChart } from '../charts/WeeklyVelocityChart';
import { Pipeline } from './Pipeline';
import { DeepWorkWidget } from '../charts/DeepWorkWidget';
import { useTaskStore } from '../../store/useTaskStore';
import { ToggleSwitch } from '../ui/ToggleSwitch';

export const WeeklyPanel = () => {
  const { appState, setWeeklyView } = useTaskStore();
  const { weeklyView } = appState;

  return (
    <div className="w-[35%] min-w-[300px] h-screen overflow-y-auto scrollbar-hide bg-deep-charcoal border-l border-white/10 p-6 space-y-6">
      {/* Top Section: Deep Work Widget and Toggle Switch */}
      <div className="glass-card p-4 mb-6">
        <div className="flex items-center justify-between">
          <DeepWorkWidget />
          <div className="flex flex-col items-end gap-2">
            {/* This Week label and Toggle Switch on same row */}
            <div className="flex items-center gap-3">
              <span className={`text-sm ${weeklyView === 'this-week' ? 'text-white font-medium' : 'text-white/50'}`}>
                This Week
              </span>
              <ToggleSwitch
                leftLabel=""
                rightLabel=""
                isLeft={weeklyView === 'next-week'}
                onChange={(isLeft) => setWeeklyView(isLeft ? 'next-week' : 'this-week')}
              />
            </div>
            {/* Next Week label below the switch */}
            <div className="flex items-center gap-3">
              <div className="w-[calc(1.5rem+12px)]" /> {/* Spacer to align with "This Week" text */}
              <span className={`text-sm ${weeklyView === 'next-week' ? 'text-white font-medium' : 'text-white/50'}`}>
                Next Week
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Velocity Chart */}
      <WeeklyVelocityChart />

      {/* Pipeline */}
      <Pipeline />
    </div>
  );
};

