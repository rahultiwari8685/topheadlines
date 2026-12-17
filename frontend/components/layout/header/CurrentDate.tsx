"use client";

import { useEffect, useState } from "react";

export default function CurrentDate() {
  const [today, setToday] = useState("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const updateDate = () => {
      setToday(formatter.format(new Date()));
    };

    updateDate();

    const timer = window.setInterval(updateDate, 30000);

    window.addEventListener("focus", updateDate);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", updateDate);
    };
  }, []);

  return (
    <span className="fw-semibold" data-header-date="india">
      {today}
    </span>
  );
}