/**
 * ProgressBar Component
 * 
 * This component displays a single progress bar for one story in the progress indicator.
 * It shows how much time has elapsed for the current story and which stories are completed.
 * 
 * How it works:
 * - Each story gets its own progress bar
 * - The bar fills from 0% to 100% as the story plays
 * - Completed stories show 100% filled
 * - Future stories show 0% filled
 */

import { useEffect, useRef } from 'react';
import './ProgressBar.css';

/**
 * Props interface for ProgressBar component
 * 
 * @property progress - Current progress percentage (0-100) for the active story
 * @property isCompleted - Whether this story has already been viewed (always shows 100%)
 * @property isActive - Whether this is the currently playing story
 */
interface ProgressBarProps {
  progress: number;
  isCompleted: boolean;
  isActive: boolean;
}

function ProgressBar({ progress, isCompleted, isActive }: ProgressBarProps) {
  // Ref to the actual progress fill div element
  // dynamically set the CSS custom property (--progress)
  const progressRef = useRef<HTMLDivElement>(null);

  /**
   * Effect: Update the CSS custom property when progress changes
   * 
   * The CSS variable --progress is used in ProgressBar.css to set the width
   */
  useEffect(() => {
    // Only update if the ref is attached to a DOM element
    if (progressRef.current) {
      // Set the CSS custom property '--progress' to the current progress percentage
      // This is read by the CSS file: width: var(--progress, 0%);
      progressRef.current.style.setProperty('--progress', `${progress}%`);
    }
  }, [progress]); // Re-run whenever progress value changes

  return (
    <div className="story-progress-bar">
      {/* 
        The fill div that actually shows the progress
        - 'completed' class: Applied when story is done (always 100%)
        - 'active' class: Applied to the currently playing story
        - The width is controlled by CSS variable --progress set above
      */}
      <div
        ref={progressRef}
        className={`story-progress-fill ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
      />
    </div>
  );
}

export default ProgressBar;
