export const MIN_SPEED = 100;
export const NORMAL_SPEED = 1000;
export const MAX_SPEED = 1500;
export const NORMAL_STEP_DURATION = 1000;

export const playbackSpeedMultiplier = (speed) => {
  const boundedSpeed = Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed));
  if (boundedSpeed <= NORMAL_SPEED) {
    return 0.4 + ((boundedSpeed - MIN_SPEED) / (NORMAL_SPEED - MIN_SPEED)) * 0.6;
  }
  return 1 + ((boundedSpeed - NORMAL_SPEED) / (MAX_SPEED - NORMAL_SPEED)) * 0.5;
};
