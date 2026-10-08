import { useState, useEffect, useCallback } from "react";
import { playbackSpeedMultiplier, NORMAL_STEP_DURATION } from "../speed";

/**
 * Reusable hook for managing algorithm visualization states.
 * 
 * @param {Object} options
 * @param {number} [options.defaultSpeed=1200] - Default playback speed
 * @returns {Object} Visualizer state and handlers
 */
export function useVisualizer({ defaultSpeed = 1200 } = {}) {
  const [history, setHistory] = useState([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hold, setHold] = useState(false);

  const stepForward = useCallback(() => {
    setCurrentStep((curr) => {
      if (curr < history.length - 1) return curr + 1;
      setIsPlaying(false);
      return curr;
    });
  }, [history.length]);

  const stepBackward = useCallback(() => {
    setCurrentStep((curr) => (curr > 0 ? curr - 1 : curr));
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((playing) => !playing);
  }, []);

  const reset = useCallback(() => {
    setIsLoaded(false);
    setHistory([]);
    setCurrentStep(-1);
    setIsPlaying(false);
  }, []);

  /** Swap the steps (e.g. after translating them) without moving the current position. */
  const replaceHistory = useCallback((newHistory) => {
    setHistory((old) => (newHistory.length === old.length ? newHistory : old));
  }, []);

  const load = useCallback((newHistory) => {
    if (!newHistory || newHistory.length === 0) return;
    setHistory(newHistory);
    setCurrentStep(0);
    setIsLoaded(true);
    setIsPlaying(false);
  }, []);

  // Autoplay: advance one step at a time. While `hold` is set (for example while the
  // narration is still speaking the current step) the next step waits.
  useEffect(() => {
    if (!isPlaying || hold) return;
    if (currentStep >= history.length - 1) {
      setIsPlaying(false);
      return;
    }
    const id = setTimeout(() => {
      setCurrentStep((curr) => Math.min(curr + 1, history.length - 1));
    }, NORMAL_STEP_DURATION / playbackSpeedMultiplier(speed));
    return () => clearTimeout(id);
  }, [isPlaying, hold, speed, history.length, currentStep]);

  // Keyboard shortcut listeners (Space = play/pause, ArrowRight = next, ArrowLeft = back)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isLoaded) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === "ArrowRight") {
        stepForward();
      } else if (e.key === "ArrowLeft") {
        stepBackward();
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoaded, stepForward, stepBackward, togglePlay]);

  return {
    history,
    currentStep,
    currentState: history[currentStep] || {},
    isPlaying,
    speed,
    isLoaded,
    stepForward,
    stepBackward,
    togglePlay,
    reset,
    load,
    replaceHistory,
    setSpeed,
    setCurrentStep,
    setHold
  };
}
