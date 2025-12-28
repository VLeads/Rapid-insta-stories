/**
 * StoriesList Component
 * 
 * This component displays a horizontal scrollable list of story thumbnails.
 * Users can click on any story thumbnail to open it in the StoryViewer.
 * 
 * Features:
 * - Horizontal scrolling list
 * - Circular thumbnails with Instagram-style gradient borders
 * - Video indicator for video stories
 * - Loading state while fetching stories
 */

import { useState, useEffect } from 'react';
import { Story } from '../types/story';
import './StoriesList.css';

/**
 * Props interface for StoriesList component
 * 
 * @property stories - Array of Story objects to display
 * @property onStoryClick - Callback function called when a story is clicked
 *                         Receives the story ID as parameter
 */
interface StoriesListProps {
  stories: Story[];
  onStoryClick: (storyId: number) => void;
}

function StoriesList({ stories, onStoryClick }: StoriesListProps) {
  // State to track if stories are still loading
  // Shows a loading message while fetching data
  const [loading, setLoading] = useState(true);

  /**
   * Effect: Simulate loading delay
   * 
   * In a real app, this would be replaced with an actual API call.
   * We simulate a 500ms delay to show the loading state.
   * 
   * The cleanup function clears the timeout if component unmounts before delay completes.
   */
  useEffect(() => {
    // Simulate loading stories
    const timer = setTimeout(() => {
      setLoading(false); // Hide loading state after delay
    }, 500);

    // Cleanup: Clear timeout if component unmounts
    // This prevents memory leaks and state updates on unmounted components
    return () => clearTimeout(timer);
  }, []); // Empty dependency array = run only once on mount

  // Show loading state while fetching stories
  if (loading) {
    return (
      <div className="stories-list-container">
        <div className="stories-list-loading">Loading stories...</div>
      </div>
    );
  }

  /**
   * Helper function: Get thumbnail URL for a story
   * 
   * For images: Returns the image URL directly
   * For videos: Returns a placeholder image (in production, you'd use a video thumbnail)
   * 
   * @param story - The story object
   * @returns URL string for the thumbnail image
   */
  const getThumbnailUrl = (story: Story): string => {
    if (story.type === 'image') {
      // Images can be used directly as thumbnails
      return story.url;
    } else {
      // For videos, we use a placeholder image
      // In a real app, you'd generate or fetch a video thumbnail
      return `https://picsum.photos/70/70?random=${story.id}`;
    }
  };

  return (
    <div className="stories-list-container">
      {/* Horizontal scrollable container */}
      <div className="stories-list">
        {/* Map through each story and create a thumbnail */}
        {stories.map((story) => (
          <div
            key={story.id} // React key for efficient re-rendering
            className="story-item"
            onClick={() => onStoryClick(story.id)} // Call parent's click handler
          >
            {/* Wrapper div with Instagram-style gradient border */}
            <div className="story-item-image-wrapper">
              {/* Thumbnail image */}
              <img
                src={getThumbnailUrl(story)}
                alt={`Story ${story.id}`}
                className="story-item-image"
                loading="lazy" // Lazy load images for better performance
              />
              {/* Show video indicator if this is a video story */}
              {story.type === 'video' && (
                <div className="story-item-video-indicator">▶</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StoriesList;
