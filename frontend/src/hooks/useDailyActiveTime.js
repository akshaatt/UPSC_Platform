/*
import { useEffect, useState } from "react";


export default function useDailyActiveTime() {
  const [secondsToday, setSecondsToday] = useState(0);
  const [renderTick, setRenderTick] = useState(0); // only triggers React updates

  useEffect(() => {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem("activeDate");
    const savedSeconds = parseInt(localStorage.getItem("activeSeconds") || "0", 10);

    if (savedDate === today) {
      setSecondsToday(savedSeconds);
    } else {
      localStorage.setItem("activeDate", today);
      localStorage.setItem("activeSeconds", "0");
    }

    let timerId = null;

    const tick = () => {
      setSecondsToday((prev) => {
        const next = prev + 1;
        localStorage.setItem("activeSeconds", next);
        localStorage.setItem("activeDate", today);
        return next;
      });
    };

    const start = () => {
      if (!timerId) timerId = setInterval(tick, 1000);
    };

    const stop = () => {
      if (timerId) clearInterval(timerId);
      timerId = null;
    };

    if (document.visibilityState === "visible") start();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    document.addEventListener("visibilitychange", handleVisibility);

    // Reset at midnight
    const now = new Date();
    const msToMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() -
      now.getTime();
    const resetTimer = setTimeout(() => {
      localStorage.setItem("activeSeconds", "0");
      localStorage.setItem("activeDate", new Date().toDateString());
      setSecondsToday(0);
    }, msToMidnight);

    // 🧭 Separate render trigger (every 60s)
    const renderInterval = setInterval(() => {
      setRenderTick((t) => t + 1);
    }, 60000);

    return () => {
      clearInterval(timerId);
      clearInterval(renderInterval);
      clearTimeout(resetTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // React only re-renders once per minute because renderTick changes
  return secondsToday;
}
*/