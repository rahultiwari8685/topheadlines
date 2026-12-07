import cron from "node-cron";
import News from "../models/News.js";

let isRunning = false;

console.log("✅ Scheduled news service initialized");

cron.schedule("* * * * *", async () => {
  // Prevent overlapping executions
  if (isRunning) return;

  // Skip when MongoDB is disconnected
  if (News.db.readyState !== 1) return;

  isRunning = true;

  const startTime = Date.now();

  try {
    const now = new Date();

    const result = await News.updateMany(
      {
        type: 3,
        scheduledAt: { $lte: now },
      },
      {
        $set: {
          type: 1,
          isScheduled: false,
          publishedAt: now,
        },
      }
    );

    // Log only when news is actually published
    if (result.modifiedCount > 0) {
      console.log(
        `[${new Date().toISOString()}] ✅ Published: ${result.modifiedCount}`
      );
    }

  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] ❌ Scheduled publishing error:`,
      error.message
    );

  } finally {
    isRunning = false;

    const duration = Date.now() - startTime;

    // Log slow cron executions
    if (duration > 1000) {
      console.warn(
        `[${new Date().toISOString()}] ⚠️ Slow publishing cron: ${duration}ms`
      );
    }
  }
});