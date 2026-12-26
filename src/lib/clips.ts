/** Phones, as the pages' own layouts draw the line. */
export const PHONE = "(max-width: 767px)";

/**
 * The lighter cut of a clip in public/videos, for phones: 854 pixels wide,
 * and a good deal smaller to download on a phone network. Every clip that is
 * played through here has one beside it, encoded from video-originals:
 * "/videos/ai%20web.mp4" is also "/videos/ai-web-854.mp4".
 */
export const phoneCut = (video: string) => video.replace(/%20/g, "-").replace(/(-1280)?\.mp4$/, "-854.mp4");
