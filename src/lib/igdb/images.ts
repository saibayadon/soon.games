const url = (size: string, imageId: string) =>
  `https://images.igdb.com/igdb/image/upload/${size}/${imageId}.jpg`;

export const coverUrl = (imageId: string) => url("t_cover_big", imageId);

/** 1280×720, both to print and to open in a tab: by then it's cached. */
export const screenshotUrl = (imageId: string) => url("t_720p", imageId);
