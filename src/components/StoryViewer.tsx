/**
 * StoryViewer Component
 * 
 * This is the main component that displays stories in full-screen mode.
 * It handles:
 * - Displaying images and videos
 * - Auto-advancing stories after 5 seconds
 * - Manual navigation (click/tap left/right)
 * - Swipe gestures
 * - Pause on long press
 * - Progress tracking
 * - Loading and error states
 * 
 * How navigation works:
 * - Click/tap left side → Previous story
 * - Click/tap right side → Next story
 * - Swipe left → Next story
 * - Swipe right → Previous story
 * - Long press → Pause story
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Story } from '../types/story';
import ProgressBar from './ProgressBar';
import './StoryViewer.css';

/**
 * Props interface for StoryViewer component
 * 
 * @property stories - Array of all stories to navigate through
 * @property initialStoryId - ID of the story to show first when viewer opens
 * @property onClose - Callback function to close the viewer
 */
interface StoryViewerProps {
  stories: Story[];
  initialStoryId: number;
  onClose: () => void;
}

/**
 * Interface for tracking touch start position and time
 * Used to detect swipes vs taps
 */
interface TouchStart {
  x: number;  // X coordinate where touch started
  y: number;  // Y coordinate where touch started
  time: number; // Timestamp when touch started
}

function StoryViewer({ stories, initialStoryId, onClose }: StoryViewerProps) {
  // ========== STATE VARIABLES ==========
  
  // Current story index in the stories array (0-based)
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Whether the current media (image/video) has finished loading
  const [mediaLoaded, setMediaLoaded] = useState(false);
  
  // Whether there was an error loading the media
  const [mediaError, setMediaError] = useState(false);
  
  // Progress percentage (0-100) for the current story
  const [progress, setProgress] = useState(0);
  
  // Whether the story is currently paused (long press)
  const [isPaused, setIsPaused] = useState(false);
  
  // Whether we're transitioning between stories (for smooth animations)
  const [isTransitioning, setIsTransitioning] = useState(false);


  // Timer for auto-advancing to next story after 5 seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Interval for updating progress bar every 50ms
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Timestamp when current story started playing (for calculating elapsed time)
  const startTimeRef = useRef<number | null>(null);
  
  // Reference to the image element (for images)
  const mediaRef = useRef<HTMLImageElement>(null);
  
  // Reference to the video element (for videos)
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Timestamp of last click/tap (for debouncing - preventing rapid clicks)
  const lastClickTimeRef = useRef(0);
  
  // Touch start position and time (for swipe detection)
  const touchStartRef = useRef<TouchStart | null>(null);
  
  // Timer for long press detection (to pause story)
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ========== CONSTANTS ==========
  const STORY_DURATION = 5000; // How long each story plays (5 seconds)
  const PROGRESS_UPDATE_INTERVAL = 50; // How often to update progress bar (every 50ms)
  const CLICK_DEBOUNCE = 300; // Minimum time between clicks to prevent double-triggers (300ms)

  // ========== EFFECT: Initialize with correct story ==========
  /**
   * When component mounts or initialStoryId changes, find and set the correct story index
   * This ensures we open to the story the user clicked on
   */
  useEffect(() => {
    // Find the index of the story with matching ID
    const initialIndex = stories.findIndex((story) => story.id === initialStoryId);
    if (initialIndex !== -1) {
      setCurrentIndex(initialIndex);
    }
  }, [initialStoryId, stories]);

  // ========== NAVIGATION HANDLERS ==========
  
  /**
   * handleNext: Move to the next story
   * 
   * How it works:
   * 1. Check if enough time has passed since last click (debouncing)
   * 2. Show transition animation
   * 3. After 150ms, update to next story index
   * 4. If on last story, close the viewer instead
   */
  const handleNext = useCallback(() => {
    const now = Date.now();
    // Prevent rapid clicks that could cause skipping stories
    if (now - lastClickTimeRef.current < CLICK_DEBOUNCE) {
      return; // Ignore this click
    }
    lastClickTimeRef.current = now; // Update last click time

    // Show transition animation
    setIsTransitioning(true);
    
    // After animation delay, actually change the story
    setTimeout(() => {
      setCurrentIndex((prevIndex) => {
        if (prevIndex < stories.length - 1) {
          // Move to next story
          return prevIndex + 1;
        } else {
          // We're on the last story, close the viewer
          onClose();
          return prevIndex;
        }
      });
      setIsTransitioning(false); // Hide transition animation
    }, 150); // 150ms transition duration
  }, [stories.length, onClose]);

  /**
   * handlePrevious: Move to the previous story
   * 
   * Same logic as handleNext but in reverse direction
   */
  const handlePrevious = useCallback(() => {
    const now = Date.now();
    if (now - lastClickTimeRef.current < CLICK_DEBOUNCE) {
      return;
    }
    lastClickTimeRef.current = now;

    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => {
        if (prevIndex > 0) {
          // Move to previous story
          return prevIndex - 1;
        } else {
          // We're on the first story, close the viewer
          onClose();
          return prevIndex;
        }
      });
      setIsTransitioning(false);
    }, 150);
  }, [onClose]);

  // ========== PROGRESS TIMER MANAGEMENT ==========
  
  /**
   * startProgressTimer: Start the progress bar and auto-advance timer
   * 
   * This function:
   * 1. Clears any existing timers (to prevent duplicates)
   * 2. Resets progress to 0%
   * 3. Starts an interval that updates progress every 50ms
   * 4. Sets a timeout to auto-advance after 5 seconds
   * 
   * Why useCallback? Prevents the function from being recreated on every render,
   * which would cause useEffect dependencies to change unnecessarily.
   */
  const startProgressTimer = useCallback(() => {
    // Don't start if paused
    if (isPaused) return;

    // Clear any existing timers to prevent memory leaks
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    // Reset progress bar to 0%
    setProgress(0);
    // Record when we started (for calculating elapsed time)
    startTimeRef.current = Date.now();

    // Start interval that updates progress bar every 50ms
    // This creates smooth animation of the progress bar
    progressIntervalRef.current = setInterval(() => {
      if (startTimeRef.current && !isPaused) {
        // Calculate how much time has elapsed
        const elapsed = Date.now() - startTimeRef.current;
        // Convert to percentage (0-100%)
        const newProgress = Math.min((elapsed / STORY_DURATION) * 100, 100);
        setProgress(newProgress); // Update progress bar
      }
    }, PROGRESS_UPDATE_INTERVAL);

    // Set timeout to auto-advance to next story after 5 seconds
    timerRef.current = setTimeout(() => {
      if (!isPaused) {
        handleNext(); // Move to next story
      }
    }, STORY_DURATION);
  }, [handleNext, isPaused]);

  /**
   * pauseProgress: Pause the current story
   * 
   * Called when user long-presses the screen
   * - Pauses video if it's a video
   * - Calculates remaining time and reschedules the auto-advance timer
   */
  const pauseProgress = useCallback(() => {
    setIsPaused(true);
    
    // If it's a video, pause the video element
    if (videoRef.current) {
      videoRef.current.pause();
    }
    
    // Calculate how much time is left and reschedule the timer
    if (startTimeRef.current) {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = STORY_DURATION - elapsed;
      
      // Clear the current auto-advance timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      
      // Reschedule timer for remaining time (will fire when user resumes)
      timerRef.current = setTimeout(() => {
        if (!isPaused) {
          handleNext();
        }
      }, remaining);
    }
  }, [handleNext, isPaused]);

  /**
   * resumeProgress: Resume the paused story
   * 
   * Called when user releases long-press
   * - Resumes video if it's a video
   * - Adjusts the start time to account for pause duration
   * - Restarts the progress timer
   */
  const resumeProgress = useCallback(() => {
    setIsPaused(false);
    
    // If it's a video, resume playback
    if (videoRef.current) {
      videoRef.current.play();
    }
    
    // Adjust start time to account for the pause
    // This ensures progress bar continues from where it left off
    if (startTimeRef.current) {
      const elapsed = Date.now() - startTimeRef.current;
      // Set new start time to current time minus elapsed time
      // This makes it seem like we never paused
      startTimeRef.current = Date.now() - elapsed;
      startProgressTimer(); // Restart the timer
    }
  }, [startProgressTimer]);

  // ========== EFFECT: Handle story changes ==========
  /**
   * This effect runs whenever currentIndex changes (user navigates to different story)
   * 
   * It:
   * 1. Resets all state (loading, error, progress, pause)
   * 2. Clears all timers
   * 3. Checks if media is already cached/loaded
   * 4. If cached, immediately start the timer
   */
  useEffect(() => {
    // Reset all state when story changes
    setMediaLoaded(false);
    setMediaError(false);
    setProgress(0);
    setIsPaused(false);
    startTimeRef.current = null;

    // Clear all existing timers to prevent memory leaks
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }

    const currentStory = stories[currentIndex];
    if (!currentStory) return; // Safety check

    /**
     * Check if media is already loaded (cached by browser)
     * 
     * For images: Check if image.complete && naturalHeight > 0
     * For videos: Check if video.readyState >= 2 (HAVE_CURRENT_DATA)
     * 
     * We use a small delay (50ms) to let the DOM update first
     */
    const checkCachedMedia = setTimeout(() => {
      if (currentStory.type === 'image' && mediaRef.current) {
        // Image is cached if it's complete and has dimensions
        if (mediaRef.current.complete && mediaRef.current.naturalHeight !== 0) {
          setMediaLoaded(true);
          setMediaError(false);
          startProgressTimer(); // Start immediately if cached
        }
      } else if (currentStory.type === 'video' && videoRef.current) {
        // Video is ready if readyState >= 2 (has current frame data)
        if (videoRef.current.readyState >= 2) {
          setMediaLoaded(true);
          setMediaError(false);
          startProgressTimer();
        }
      }
    }, 50); // Small delay to let DOM update

    // Cleanup function: Clear timeout and timers if component unmounts
    return () => {
      clearTimeout(checkCachedMedia);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, [currentIndex, stories, startProgressTimer]);

  // ========== EFFECT: Start timer when media loads ==========
  /**
   * This effect starts the progress timer when media finishes loading
   * 
   * It only runs if:
   * - Media is loaded
   * - Timer hasn't started yet (startTimeRef is null)
   * - Not paused
   */
  useEffect(() => {
    if (mediaLoaded && startTimeRef.current === null && !isPaused) {
      startProgressTimer();
    }
  }, [mediaLoaded, startProgressTimer, isPaused]);

  // ========== EFFECT: Handle video end ==========
  /**
   * This effect listens for video 'ended' event
   * 
   * When a video finishes playing, automatically move to next story
   * We add/remove the event listener whenever currentIndex or handleNext changes
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return; // No video element yet

    const handleVideoEnd = () => {
      handleNext(); // Move to next story when video ends
    };

    // Add event listener
    video.addEventListener('ended', handleVideoEnd);
    
    // Cleanup: Remove event listener when component unmounts or dependencies change
    return () => {
      video.removeEventListener('ended', handleVideoEnd);
    };
  }, [currentIndex, handleNext]);

  // ========== CLICK HANDLER ==========
  /**
   * handleClick: Handle mouse clicks on the story viewer
   * 
   * Determines which side of screen was clicked:
   * - Left half → Previous story
   * - Right half → Next story
   * 
   * Includes debouncing to prevent rapid clicks
   */
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't navigate if clicking on close button
    const target = e.target as HTMLElement;
    if (target.closest('.story-viewer-close')) {
      return; // Let close button handle its own click
    }

    // Debouncing: Prevent rapid clicks
    const now = Date.now();
    if (now - lastClickTimeRef.current < CLICK_DEBOUNCE) {
      return; // Ignore this click (too soon after last one)
    }
    lastClickTimeRef.current = now; // Update last click time
    
    // Get X coordinate of click
    const clickX = e.clientX;
    if (clickX === undefined) return;
    
    // Determine which half of screen was clicked
    const screenWidth = window.innerWidth;
    const leftHalf = clickX < screenWidth / 2;

    // Navigate based on which side was clicked
    if (leftHalf) {
      handlePrevious(); // Left side = previous
    } else {
      handleNext(); // Right side = next
    }
  };

  // ========== TOUCH HANDLERS ==========
  /**
   * for swiping
   * handleTouchStart: Handle when user starts touching the screen
   * 
   * Records touch position and starts a timer for long-press detection
   * If user holds for 300ms, it will pause the story
   */
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    // Record where and when touch started
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now()
    };
    
    // Start timer for long-press detection
    // If user holds for 300ms, pause the story
    pauseTimerRef.current = setTimeout(() => {
      pauseProgress();
    }, 300);
  };

  /**
   * handleTouchEnd: Handle when user releases touch
   * 
   * Determines if it was:
   * - A swipe (move > 50px) → Navigate
   * - A tap (small movement) → Navigate based on side
   * - A long press release → Resume if paused
   */
  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    // Clear long-press timer (user released before 300ms)
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }

    // If paused, resume on release
    if (isPaused) {
      resumeProgress();
      return;
    }

    // Need touch start data to calculate swipe
    if (!touchStartRef.current) return;

    /** Get touch end position and time
    * clientX property is the horizontal coordinate of a touch point relative to the browser's viewport. clientY property is the vertical coordinate of the touch point relative to the browser's viewport
    */
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
      time: Date.now()
    };

    // Calculate movement delta (how far user moved)
    const deltaX = touchEnd.x - touchStartRef.current.x;
    const deltaY = touchEnd.y - touchStartRef.current.y;
    const deltaTime = touchEnd.time - touchStartRef.current.time;

    /**
     * Swipe detection logic:
     * - Horizontal movement > vertical movement (swipe left/right, not up/down)
     * - Movement > 50px (significant enough to be intentional)
     * - Time < 300ms (quick swipe, not slow drag)
     */
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50 && deltaTime < 300) {
      // It's a swipe!
      if (deltaX > 0) {
        // Swiped right → Previous story
        handlePrevious();
      } else {
        // Swiped left → Next story
        handleNext();
      }
    } else {
      // It's a tap (not a swipe)
      // Navigate based on which side of screen was tapped
      const screenWidth = window.innerWidth;
      const leftHalf = touchEnd.x < screenWidth / 2;

      if (leftHalf) {
        handlePrevious(); // Left side = previous
      } else {
        handleNext(); // Right side = next
      }
    }

    // Clear touch start data
    touchStartRef.current = null;
  };

  // ========== MEDIA LOAD HANDLERS ==========
  
  /**
   * handleImageLoad: Called when image finishes loading
   * Updates state to show image and hide loading spinner
   */
  const handleImageLoad = () => {
    setMediaLoaded(true);
    setMediaError(false);
  };

  /**
   * handleImageError: Called when image fails to load
   * Shows error message to user
   */
  const handleImageError = () => {
    setMediaError(true);
    setMediaLoaded(false);
  };

  /**
   * handleVideoLoad: Called when video data is ready
   * Starts video playback automatically
   */
  const handleVideoLoad = () => {
    setMediaLoaded(true);
    setMediaError(false);
    // Auto-play video (muted to avoid browser restrictions)
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // If play fails (e.g., browser restrictions), show error
        setMediaError(true);
      });
    }
  };

  /**
   * handleVideoError: Called when video fails to load
   * Shows error message to user
   */
  const handleVideoError = () => {
    setMediaError(true);
    setMediaLoaded(false);
  };

  // ========== RENDER ==========
  
  // Get current story object
  const currentStory = stories[currentIndex];

  // Safety check: Don't render if no story
  if (!currentStory) {
    return null;
  }

  return (
    <div 
      className={`story-viewer ${isTransitioning ? 'transitioning' : ''}`}
      onClick={handleClick}      // Handle mouse clicks
      onTouchStart={handleTouchStart}  // Handle touch start
      onTouchEnd={handleTouchEnd}      // Handle touch end
    >
      {/* Header with close button and progress bars */}
      <div className="story-viewer-header">
        {/* Close button */}
        <button 
          className="story-viewer-close" 
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering navigation
            onClose(); // Close the viewer
          }}
        >
          ✕
        </button>
        
        {/* Progress bars for all stories */}
        <div className="story-progress-container">
          {stories.map((story, index) => {
            // Determine state of each progress bar
            const isCurrent = index === currentIndex;      // Currently playing
            const isCompleted = index < currentIndex;      // Already viewed
            // Calculate progress value: current story uses actual progress, completed = 100%, future = 0%
            const progressValue = isCurrent ? progress : isCompleted ? 100 : 0;
            
            return (
              <ProgressBar
                key={story.id}
                progress={progressValue}
                isCompleted={isCompleted}
                isActive={isCurrent}
              />
            );
          })}
        </div>
      </div>

      {/* Main content area with media */}
      <div className="story-viewer-content">
        {/* Loading spinner - shown while media is loading */}
        {!mediaLoaded && !mediaError && (
          <div className="story-loading">
            <div className="story-loading-spinner"></div>
          </div>
        )}
        
        {/* Error message - shown if media fails to load */}
        {mediaError && (
          <div className="story-error">
            <div className="story-error-icon">⚠</div>
            <p>Failed to load {currentStory.type}</p>
          </div>
        )}
        
        {/* Pause indicator - shown when story is paused */}
        {isPaused && (
          <div className="story-pause-indicator">
            <div className="pause-icon">⏸</div>
          </div>
        )}
        
        {/* Render image or video based on story type */}
        {currentStory.type === 'image' ? (
          <img
            ref={mediaRef}
            src={currentStory.url}
            alt={`Story ${currentStory.id}`}
            className={`story-media story-image ${mediaLoaded ? 'loaded' : ''}`}
            onLoad={handleImageLoad}    // Called when image loads
            onError={handleImageError}  // Called if image fails
          />
        ) : (
          <video
            ref={videoRef}
            src={currentStory.url}
            className={`story-media story-video ${mediaLoaded ? 'loaded' : ''}`}
            onLoadedData={handleVideoLoad}  // Called when video data is ready
            onError={handleVideoError}      // Called if video fails
            playsInline                     // Play inline on mobile (not fullscreen)
            muted={false}                   
            loop={false}                    // Don't loop (we auto-advance instead)
          />
        )}
      </div>

      {/* Navigation hints at bottom */}
      <div className="story-viewer-nav-hint">
        <div className="nav-hint-left">← Previous</div>
        <div className="nav-hint-right">Next →</div>
      </div>
    </div>
  );
}

export default StoryViewer;
