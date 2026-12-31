import { useState, useEffect, useCallback, useRef } from "react";
import { playbackSpeedMultiplier, NORMAL_STEP_DURATION } from "../speed";

/**
 * Reusable hook for managing algorithm visualization states.
 * 
 * @param {Object} options
 * @param {number} [options.defaultSpeed=1200] - Default playback speed
 * @returns {Object} Visualizer state and handlers
 */
export function useVisualizer({ defaultSpeed = 1200, initialState = {} } = {}) {
  const [history, setHistory] = useState([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(defaultSpeed);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hold, setHold] = useState(false);
  const playbackTimer = useRef(null);

  const stopPlayback = useCallback(() => {
    clearTimeout(playbackTimer.current);
    playbackTimer.current = null;
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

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
    if (isPlaying) {
      clearTimeout(playbackTimer.current);
      playbackTimer.current = null;
      setIsPaused(true);
    } else {
      setIsPaused(false);
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const reset = useCallback(() => {
    clearTimeout(playbackTimer.current);
    playbackTimer.current = null;
    setIsLoaded(false);
    setHistory([]);
    setCurrentStep(-1);
    setIsPlaying(false);
    setIsPaused(false);
    setHold(false);
  }, []);

  /** Swap the steps (e.g. after translating them) without moving the current position. */
  const replaceHistory = useCallback((newHistory) => {
    setHistory((old) => (newHistory.length === old.length ? newHistory : old));
  }, []);

  const load = useCallback((newHistory) => {
    if (!newHistory || newHistory.length === 0) return;
    clearTimeout(playbackTimer.current);
    playbackTimer.current = null;
    setHistory(newHistory);
    setCurrentStep(0);
    setIsLoaded(true);
    setIsPlaying(false);
    setIsPaused(false);
    setHold(false);
  }, []);

  // Autoplay: advance one step at a time. While `hold` is set (for example while the
  // narration is still speaking the current step) the next step waits.
  useEffect(() => {
    if (!isPlaying || hold) return;
    if (currentStep >= history.length - 1) {
      setIsPlaying(false);
      return;
    }
    playbackTimer.current = setTimeout(() => {
      playbackTimer.current = null;
      setCurrentStep((curr) => Math.min(curr + 1, history.length - 1));
    }, NORMAL_STEP_DURATION / playbackSpeedMultiplier(speed));
    return () => {
      clearTimeout(playbackTimer.current);
      playbackTimer.current = null;
    };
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
    currentState: history[currentStep] || initialState,
    isPlaying,
    isPaused,
    speed,
    isLoaded,
    stepForward,
    stepBackward,
    togglePlay,
    stopPlayback,
    reset,
    load,
    replaceHistory,
    setSpeed,
    setCurrentStep,
    setHold
  };
}
