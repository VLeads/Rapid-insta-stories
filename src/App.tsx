/**
 * App Component
 * 
 * This is the root component of the application.
 * It manages:
 * - Loading stories from the data file
 * - Displaying the stories list
 * - Opening/closing the story viewer
 * - Passing data between components
 */

import { useState, useEffect } from 'react';
import { Story } from './types/story';
import StoriesList from './components/StoriesList';
import StoryViewer from './components/StoryViewer';
import storiesData from './data/stories.json';
import './App.css';

function App() {
  // ========== STATE VARIABLES ==========
  
  // Array of all stories loaded from the data file
  const [stories, setStories] = useState<Story[]>([]);
  
  // Whether we're currently loading stories (shows loading spinner)
  const [loading, setLoading] = useState(true);
  
  // ID of the story that was clicked (to open viewer at correct story)
  const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
  
  // Whether the story viewer is currently open
  const [showViewer, setShowViewer] = useState(false);

  // ========== EFFECT: Load stories on mount ==========
  /**
   * This effect runs once when the component first mounts
   * 
   * In a real application, this would make an API call to fetch stories.
   * For this demo, we're loading from a local JSON file.
   * 
   * The async function simulates a network delay (500ms) to show loading state.
   */
  useEffect(() => {
    // Fetch stories from external file
    const fetchStories = async () => {
      try {
        setLoading(true); // Show loading spinner
        
        // Simulate API call delay (in real app, this would be an actual fetch/axios call)
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        // Load stories from JSON file
        // 'as Story[]' tells TypeScript to treat this as Story array
        setStories(storiesData as Story[]);
      } catch (error) {
        // Handle any errors (e.g., file not found, network error)
        console.error('Error loading stories:', error);
      } finally {
        // Always hide loading spinner, whether success or error
        setLoading(false);
      }
    };

    // Call the async function
    fetchStories();
  }, []); // Empty dependency array = run only once on mount

  // ========== EVENT HANDLERS ==========
  
  /**
   * handleStoryClick: Called when user clicks a story in the list
   * 
   * @param storyId - The ID of the story that was clicked
   * 
   * This function:
   * 1. Stores which story was clicked
   * 2. Opens the story viewer
   */
  const handleStoryClick = (storyId: number) => {
    setSelectedStoryId(storyId); // Remember which story to show
    setShowViewer(true);         // Open the viewer
  };

  /**
   * handleCloseViewer: Called when user closes the story viewer
   * 
   * This function:
   * 1. Closes the viewer
   * 2. Clears the selected story ID
   */
  const handleCloseViewer = () => {
    setShowViewer(false);        // Hide the viewer
    setSelectedStoryId(null);    // Clear selection
  };

  // ========== RENDER ==========
  
  // Show loading spinner while fetching stories
  if (loading) {
    return (
      <div className="app-loading">
        <div className="app-loading-spinner"></div>
        <p>Loading stories...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* App header with title */}
      <div className="app-header">
        <h1>Rapid Insta Stories</h1>
      </div>
      
      {/* Stories list - horizontal scrollable list of story thumbnails */}
      <StoriesList 
        stories={stories} 
        onStoryClick={handleStoryClick} 
      />
      
      {/* Story viewer - full-screen viewer that appears when a story is clicked */}
      {/* Only render if viewer should be shown AND a story is selected */}
      {showViewer && selectedStoryId && (
        <StoryViewer
          stories={stories}              // Pass all stories for navigation
          initialStoryId={selectedStoryId} // Start at the clicked story
          onClose={handleCloseViewer}    // Callback to close viewer
        />
      )}
    </div>
  );
}

export default App;
