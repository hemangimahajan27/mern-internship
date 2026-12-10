import { useEffect, useState } from "react";

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    // Cleanup: stop the interval when the component unmounts.
    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <section>
      <h2>Current Time</h2>
      <p className="big-number" aria-live="off">{time.toLocaleTimeString()}</p>
      <p className="muted">{time.toLocaleDateString(undefined, { dateStyle: "full" })}</p>
    </section>
  );
}
