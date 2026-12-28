export const APP_DESIGN_RATIO = 9 / 19.5;
export const MAX_APP_FRAME_WIDTH = 430;

export function getAppFrameWidth(width: number, height: number, usePhoneWidth = false) {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : MAX_APP_FRAME_WIDTH;
  if (usePhoneWidth && safeWidth <= 600 && height >= safeWidth) return safeWidth;
  const safeHeight =
    Number.isFinite(height) && height > 0
      ? height
      : safeWidth / APP_DESIGN_RATIO;

  return Math.min(
    safeWidth,
    safeHeight * APP_DESIGN_RATIO,
    MAX_APP_FRAME_WIDTH,
  );
}
