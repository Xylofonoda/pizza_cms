import cron from "node-cron";
import { shoppingService } from "../modules/shopping/shopping.service.js";
import { dailyMenuService } from "../modules/dailyMenu/dailyMenu.service.js";
import { logger } from "./logger.js";

/**
 * Schedule daily resets at 00:00 CET (Europe/Prague).
 * node-cron supports timezone via the options object.
 */
export function startCronJobs() {
  // Every day at midnight CET
  cron.schedule(
    "0 0 * * *",
    async () => {
      logger.info("Running daily reset cron jobs");
      try {
        await shoppingService.dailyReset();
        logger.info("Shopping list reset complete");
      } catch (err) {
        logger.error("Shopping list reset failed", { error: (err as Error).message });
      }

      try {
        await dailyMenuService.dailyReset();
        logger.info("Daily menu cross-out reset complete");
      } catch (err) {
        logger.error("Daily menu reset failed", { error: (err as Error).message });
      }
    },
    { timezone: "Europe/Prague" },
  );

  logger.info("Cron jobs scheduled (daily reset at 00:00 CET)");
}
