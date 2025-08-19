import { useState, useEffect } from 'react';

export const useCurrentTime = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  return {
    // Returns time in format like 08:18:37 PM
    timeString: time.toLocaleTimeString('en-US', { hour12: true }),
  };
};