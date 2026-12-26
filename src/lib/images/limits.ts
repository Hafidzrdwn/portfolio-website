export type StoredImage = { id: string; signature: string; width: number; height: number; preview?: string; file?: Blob };

export const maxBytes = 1.5 * 1024 * 1024;
export const maxSide = 1600;
export const ticketShape = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export const previewUrl = (image: StoredImage) => image.preview ?? imageUrl(image, true);
export const imageUrl = ({ id, signature }: StoredImage, small = false) => `/api/images/${id}-${signature}${small ? '-small' : ''}.webp`;
