import { useRef, useState, useCallback } from "react";
import { analyzePose } from "../lib/poseAnalysis";

export const STATES = {
  STANDING: "STANDING",
  GOING_DOWN: "GOING_DOWN",
  PROSTRATE: "PROSTRATE",
  RISING: "RISING",
};

const THRESHOLDS = {
  standingAngle: 55,
  goingDownAngle: 35,
  prostrateAngle: 25,
  prostrateSpread: 0.18,
  risingAngle: 30,
  prostrateHoldMs: 300,
  minVisibility: 0.3,
};

export default function useDandvatState() {
  const [count, setCount] = useState(0);
  const [state, setState] = useState(STATES.STANDING);
  const prostrateStartRef = useRef(null);
  const stateRef = useRef(STATES.STANDING);

  const processPose = useCallback((landmarks) => {
    if (!landmarks) return;

    const analysis = analyzePose(landmarks);

    if (analysis.visibility < THRESHOLDS.minVisibility) return;

    const { torsoAngle, spread, noseAboveHip } = analysis;
    const current = stateRef.current;
    let next = current;

    switch (current) {
      case STATES.STANDING:
        if (torsoAngle < THRESHOLDS.goingDownAngle) {
          next = STATES.GOING_DOWN;
          prostrateStartRef.current = null;
        }
        break;

      case STATES.GOING_DOWN:
        if (
          torsoAngle < THRESHOLDS.prostrateAngle &&
          spread < THRESHOLDS.prostrateSpread
        ) {
          if (!prostrateStartRef.current) {
            prostrateStartRef.current = performance.now();
          }
          if (
            performance.now() - prostrateStartRef.current >=
            THRESHOLDS.prostrateHoldMs
          ) {
            next = STATES.PROSTRATE;
          }
        } else if (torsoAngle > THRESHOLDS.standingAngle && noseAboveHip) {
          next = STATES.STANDING;
          prostrateStartRef.current = null;
        }
        break;

      case STATES.PROSTRATE:
        if (torsoAngle > THRESHOLDS.risingAngle) {
          next = STATES.RISING;
        }
        break;

      case STATES.RISING:
        if (torsoAngle > THRESHOLDS.standingAngle && noseAboveHip) {
          next = STATES.STANDING;
          setCount((c) => c + 1);
        } else if (
          torsoAngle < THRESHOLDS.prostrateAngle &&
          spread < THRESHOLDS.prostrateSpread
        ) {
          next = STATES.PROSTRATE;
        }
        break;

      default:
        next = STATES.STANDING;
    }

    if (next !== current) {
      stateRef.current = next;
      setState(next);
    }
  }, []);

  const resetCount = useCallback(() => {
    setCount(0);
    setState(STATES.STANDING);
    stateRef.current = STATES.STANDING;
    prostrateStartRef.current = null;
  }, []);

  return { count, state, processPose, resetCount, setCount };
}
