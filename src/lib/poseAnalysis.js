/**
 * Landmark indices from the MediaPipe Pose model (33 keypoints).
 */
export const LANDMARKS = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

function mid(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Computes the angle (in degrees) of the torso relative to horizontal.
 * 0 = horizontal (lying), 90 = vertical (standing).
 * Uses the midpoint of shoulders and midpoint of hips.
 */
export function torsoAngleFromHorizontal(landmarks) {
  const shoulder = mid(
    landmarks[LANDMARKS.LEFT_SHOULDER],
    landmarks[LANDMARKS.RIGHT_SHOULDER]
  );
  const hip = mid(
    landmarks[LANDMARKS.LEFT_HIP],
    landmarks[LANDMARKS.RIGHT_HIP]
  );

  const dx = hip.x - shoulder.x;
  const dy = hip.y - shoulder.y;

  const angleRad = Math.atan2(Math.abs(dy), Math.abs(dx));
  return (angleRad * 180) / Math.PI;
}

/**
 * Returns the normalized Y-distance between the nose and the average ankle position.
 * Large value = standing; small value = prostrate.
 * MediaPipe normalizes coordinates to [0, 1], so values are fractions of frame height.
 */
export function noseToAnkleDelta(landmarks) {
  const nose = landmarks[LANDMARKS.NOSE];
  const ankle = mid(
    landmarks[LANDMARKS.LEFT_ANKLE],
    landmarks[LANDMARKS.RIGHT_ANKLE]
  );
  return ankle.y - nose.y;
}

/**
 * The vertical spread: difference between the lowest and highest Y among key joints.
 * Small spread = body is flat/horizontal.
 */
export function verticalSpread(landmarks) {
  const indices = [
    LANDMARKS.NOSE,
    LANDMARKS.LEFT_SHOULDER,
    LANDMARKS.RIGHT_SHOULDER,
    LANDMARKS.LEFT_HIP,
    LANDMARKS.RIGHT_HIP,
    LANDMARKS.LEFT_KNEE,
    LANDMARKS.RIGHT_KNEE,
    LANDMARKS.LEFT_ANKLE,
    LANDMARKS.RIGHT_ANKLE,
  ];

  let minY = Infinity;
  let maxY = -Infinity;
  for (const i of indices) {
    const y = landmarks[i].y;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return maxY - minY;
}

/**
 * Whether the nose is above (lower Y value in image coords) the hip midpoint.
 */
export function isNoseAboveHip(landmarks) {
  const nose = landmarks[LANDMARKS.NOSE];
  const hip = mid(
    landmarks[LANDMARKS.LEFT_HIP],
    landmarks[LANDMARKS.RIGHT_HIP]
  );
  return nose.y < hip.y;
}

/**
 * Minimum visibility across key landmarks. If below a threshold the pose data
 * should not be trusted.
 */
export function minKeyVisibility(landmarks) {
  const indices = [
    LANDMARKS.LEFT_SHOULDER,
    LANDMARKS.RIGHT_SHOULDER,
    LANDMARKS.LEFT_HIP,
    LANDMARKS.RIGHT_HIP,
    LANDMARKS.LEFT_ANKLE,
    LANDMARKS.RIGHT_ANKLE,
  ];
  return Math.min(...indices.map((i) => landmarks[i].visibility ?? 0));
}

/**
 * Bundle all metrics into a single analysis object.
 */
export function analyzePose(landmarks) {
  return {
    torsoAngle: torsoAngleFromHorizontal(landmarks),
    noseAnkleDelta: noseToAnkleDelta(landmarks),
    spread: verticalSpread(landmarks),
    noseAboveHip: isNoseAboveHip(landmarks),
    visibility: minKeyVisibility(landmarks),
  };
}
