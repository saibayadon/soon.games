const url = (size: string, imageId: string) =>
  `https://images.igdb.com/igdb/image/upload/${size}/${imageId}.jpg`;

export const coverUrl = (imageId: string) => url("t_cover_big", imageId);

/** 569×320, to print. */
export const screenshotUrl = (imageId: string) =>
  url("t_screenshot_med", imageId);

/** Up to 1920×1080, to open. */
export const fullScreenshotUrl = (imageId: string) => url("t_1080p", imageId);
