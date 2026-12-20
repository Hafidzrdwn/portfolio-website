import type { ImageMetadata } from 'astro';
import instructor from '../assets/events/instructor.jpg';
import judge from '../assets/events/judge.jpg';
import mentor from '../assets/events/mentor.jpg';
import speaker from '../assets/events/speaker.jpg';

// AI placeholders from the design, to be swapped for real event photos.
export const eventPhotos: Record<string, ImageMetadata> = { mentor, instructor, speaker, judge };
