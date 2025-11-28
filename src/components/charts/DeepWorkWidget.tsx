import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';
import { useEffect, useState } from 'react';

export const DeepWorkWidget = () => {
  const { deepWork, deepWorkSessionsToday, startDeepWork, pauseDeepWork, resumeDeepWork, stopDeepWork, updateDeepWorkTime } = useTaskStore();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // Calculate elapsed time - use store value if paused, otherwise calculate from startTime
  const getElapsedMinutes = () => {
    if (deepWork.isPaused) {
      return deepWork.elapsedMinutes;
    }
    if (deepWork.isActive && deepWork.startTime) {
      return Math.floor((new Date().getTime() - deepWork.startTime.getTime()) / 60000);
    }
    return deepWork.elapsedMinutes;
  };

  useEffect(() => {
    if (deepWork.isActive && deepWork.startTime && !deepWork.isPaused) {
      // Update every second for real-time display
      const interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - deepWork.startTime!.getTime()) / 1000);
        setElapsedSeconds(elapsed);
        // Also update store every 10 seconds to save state and check for auto-pause
        if (elapsed % 10 === 0) {
          updateDeepWorkTime();
        }
      }, 1000);
      
      return () => clearInterval(interval);
    } else {
      // When paused or stopped, use the stored elapsed minutes
      const minutes = getElapsedMinutes();
      setElapsedSeconds(minutes * 60);
    }
  }, [deepWork.isActive, deepWork.isPaused, deepWork.startTime, deepWork.elapsedMinutes, updateDeepWorkTime]);

  const elapsedMinutes = getElapsedMinutes();
  const hasStarted = deepWork.isActive || deepWork.isPaused || elapsedMinutes > 0;
  
  // Progress calculation: 70% teal, 30% orange
  const progress = deepWork.targetMinutes > 0 
    ? Math.min((elapsedMinutes / deepWork.targetMinutes) * 100, 100)
    : 0;
  
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate arc lengths for 70-30 split
  // Teal: 70% of progress, Orange: 30% of progress
  const tealProgressPercent = Math.min(progress, 70);
  const orangeProgressPercent = Math.max(0, progress - 70);
  
  // Convert to arc length (only show up to 45 minutes, not full circle)
  const totalArcDegrees = (deepWork.targetMinutes / 60) * 360; // 270 degrees for 45 minutes
  const tealArcDegrees = (tealProgressPercent / 100) * totalArcDegrees;
  const orangeArcDegrees = (orangeProgressPercent / 100) * totalArcDegrees;
  
  const tealLength = (tealArcDegrees / 360) * circumference;
  const orangeLength = (orangeArcDegrees / 360) * circumference;

  // Start from 7h position: -150 degrees from top (12h = -90, so 7h = -150)
  const startRotation = -150;

  const handleStart = () => {
    const todayTasks = useTaskStore.getState().getTodayTasks();
    const pendingTask = todayTasks.find(t => t.status === 'pending' || t.status === 'in-progress');
    if (pendingTask) {
      startDeepWork(pendingTask.id, pendingTask.estimatedMinutes || 45);
    } else if (todayTasks.length > 0) {
      startDeepWork(todayTasks[0].id, todayTasks[0].estimatedMinutes || 45);
    }
    // If no tasks available, don't start deep work
  };

  const handlePause = () => {
    pauseDeepWork();
  };

  const handleResume = () => {
    resumeDeepWork();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex items-center gap-3">
        <div className="relative w-24 h-24">
          <svg 
            className="transform" 
            width="96" 
            height="96"
            style={{ transform: `rotate(${startRotation}deg)` }}
          >
            {/* Only show progress arcs when started, no background circle */}
            {hasStarted && progress > 0 && (
              <>
                {/* Teal segment (70%) */}
                {tealLength > 0 && (
                  <motion.circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="#00C2CB"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${tealLength} ${circumference}`}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{ strokeDasharray: `${tealLength} ${circumference}` }}
                    transition={{ duration: 0.3 }}
                  />
                )}
                {/* Orange segment (30%) */}
                {orangeLength > 0 && (
                  <motion.circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="#FF5F3D"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${orangeLength} ${circumference}`}
                    strokeDashoffset={-tealLength}
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 ${circumference}`, strokeDashoffset: 0 }}
                    animate={{ 
                      strokeDasharray: `${orangeLength} ${circumference}`,
                      strokeDashoffset: -tealLength
                    }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs font-semibold text-white leading-tight">Deep Work</span>
            {hasStarted ? (
              <span className="text-xs font-semibold text-white leading-tight">
                {elapsedMinutes} minutes
              </span>
            ) : null}
          </div>
        </div>
        
        {/* Control Buttons */}
        <div className="flex flex-col gap-2">
          {!hasStarted && (
            <button
              onClick={handleStart}
              className="p-2 bg-electric-teal/20 hover:bg-electric-teal/30 text-electric-teal rounded-lg transition-all"
              title="Bắt đầu Deep Work"
            >
              <Play size={16} fill="currentColor" />
            </button>
          )}
          
          {deepWork.isActive && !deepWork.isPaused && (
            <button
              onClick={handlePause}
              className="p-2 bg-sunset-orange/20 hover:bg-sunset-orange/30 text-sunset-orange rounded-lg transition-all"
              title="Tạm dừng Deep Work"
            >
              <Pause size={16} fill="currentColor" />
            </button>
          )}

          {deepWork.isPaused && (
            <button
              onClick={handleResume}
              className="p-2 bg-electric-teal/20 hover:bg-electric-teal/30 text-electric-teal rounded-lg transition-all"
              title="Tiếp tục Deep Work"
            >
              <Play size={16} fill="currentColor" />
            </button>
          )}

          {(deepWork.isPaused || (!deepWork.isActive && hasStarted)) && (
            <button
              onClick={stopDeepWork}
              className="p-2 bg-white/10 hover:bg-white/20 text-white/70 rounded-lg transition-all text-xs"
              title="Dừng Deep Work"
            >
              Stop
            </button>
          )}
        </div>
      </div>

      {/* Session Counter */}
      {deepWorkSessionsToday > 0 && (
        <div className="text-xs text-white/60 text-center">
          {deepWorkSessionsToday} session{deepWorkSessionsToday !== 1 ? 's' : ''} today
        </div>
      )}
    </div>
  );
};

