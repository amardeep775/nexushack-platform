import { useEffect, useState } from 'react';

function calcTimeLeft(targetIso) {
  const diff = Math.max(0, Date.parse(targetIso) - Date.now());
  return {
    totalMs: diff,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: diff <= 0,
  };
}

export function useCountdown(targetIso = '2027-03-15T23:59:59.000Z') {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(targetIso));

  useEffect(() => {
    setTimeLeft(calcTimeLeft(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(calcTimeLeft(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return timeLeft;
}
