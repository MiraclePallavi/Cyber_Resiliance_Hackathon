import { useEffect, useState } from "react";
import { attackTimeline } from "./simulation";

export default function useSimulation(running) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!running) return;

    const timers = attackTimeline.map((event, index) =>
      setTimeout(() => {
        setStep(index);
      }, event.time)
    );

    return () => timers.forEach(clearTimeout);
  }, [running]);

  return attackTimeline[step];
}