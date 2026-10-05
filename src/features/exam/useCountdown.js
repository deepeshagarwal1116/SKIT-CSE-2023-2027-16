import { useEffect, useRef, useState } from "react";

/**
 * Seconds left until `expiresAt`, measured against the server clock so a wrong computer
 * clock cannot add time. `serverTime` is the server's "now" when the exam was started.
 */
export function useCountdown(expiresAt, serverTime) {
  const offset = useRef(new Date(serverTime).getTime() - Date.now());
  const left = () => Math.max(0, Math.round((new Date(expiresAt).getTime() - (Date.now() + offset.current)) / 1000));
  const [seconds, setSeconds] = useState(left);

  useEffect(() => {
    const id = setInterval(() => setSeconds(left()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `left` only reads expiresAt and the ref
  }, [expiresAt]);

  return seconds;
}
