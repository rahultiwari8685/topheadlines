"use client";

import { useEffect, useState } from "react";

export default function CurrentDate() {
  const [date, setDate] = useState("");

  useEffect(() => {
    const updateDate = () => {
      setDate(
        new Date().toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      );
    };

    updateDate();

    const timer = setInterval(updateDate, 60000);

    return () => clearInterval(timer);
  }, []);

  return (
    <span className="fw-semibold" data-header-date="india">
      {date}
    </span>
  );
}