import type { ImageMetadata } from 'astro';
import aksiBelajar2024 from '../assets/events/aksi-belajar-2024.webp';
import lks2024 from '../assets/events/lks-2024.webp';
import pemira2025Card from '../assets/events/pemira-2025-card.webp';
import pemira2025 from '../assets/events/pemira-2025.webp';
import workshop2025 from '../assets/events/workshop-2025.webp';
import workshop2026 from '../assets/events/workshop-2026.webp';

interface EventPhoto {
	/** Always 3:2, as the viewer shows it. */
	src: ImageMetadata;
	/** Upright version for the card, when the wide one loses people there. */
	card?: ImageMetadata;
	/** object-position of the photo in an open card. */
	position: string;
	/** Slice of that crop a closed card shows, from 0 (left edge) to 1 (right edge). */
	peek: number;
}

export const eventPhotos: Record<string, EventPhoto> = {
	workshop2026: { src: workshop2026, position: '50% 50%', peek: 0.5 },
	workshop2025: { src: workshop2025, position: '0% 50%', peek: 0.25 },
	pemira2025: { src: pemira2025, card: pemira2025Card, position: '50% 35%', peek: 0.5 },
	aksiBelajar2024: { src: aksiBelajar2024, position: '100% 50%', peek: 0.88 },
	lks2024: { src: lks2024, position: '20% 50%', peek: 0.17 },
};
