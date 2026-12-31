import { useEffect, useState } from "react";

// Counts down to 0, one step per second. "start" sets the number of seconds that are left.
export function useCountdown() {
  const [seconds, start] = useState(0);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => start(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return { seconds, start };
}
