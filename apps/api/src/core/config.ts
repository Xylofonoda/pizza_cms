import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",

  jwt: {
    secret: process.env.JWT_SECRET || "change-me",
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  },

  inviteLinkBaseUrl:
    process.env.INVITE_LINK_BASE_URL || "http://localhost:5173/register",
  inviteLinkExpiryMinutes: 10,

  restaurant: {
    openTime: "09:00",
    closeTime: "22:00",
    kitchenCloseTime: "21:00",
    tableCount: 15,
    timezone: "Europe/Prague", // CET
  },

  shift: {
    startTime: "09:00",
    endTime: "22:00",
    maxBreaks: 5,
    breakMaxMinutes: 10,
    lunchBreakMinutes: 30,
    toleranceMinutes: 20,
  },
} as const;
