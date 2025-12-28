/**
 * Type definitions for Story data structure
 * 
 * This file defines the TypeScript types/interfaces used throughout the application
 * to ensure type safety and better code documentation.
 */

// Defines the possible types of media a story can contain
// 'image' = static image file (jpg, png, etc.)
// 'video' = video file (mp4, webm, etc.)
export type StoryType = 'image' | 'video';

/**
 * Story Interface
 * 
 * Represents a single story item in the application
 * 
 * @property id - Unique identifier for the story (used for tracking and navigation)
 * @property type - The media type: either 'image' or 'video'
 * @property url - The URL/path to the media file (image or video)
 * 
 * Example:
 * {
 *   id: 1,
 *   type: 'image',
 *   url: 'https://example.com/image.jpg'
 * }
 */
export interface Story {
  id: number;
  type: StoryType;
  url: string;
}
