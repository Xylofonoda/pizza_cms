import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../core/config.js";
import { prisma } from "../core/db.js";
import { logger } from "../core/logger.js";
import type { AuthPayload } from "../graphql/context.js";

/**
 * Express middleware that extracts the JWT from the Authorization header,
 * verifies it, and attaches the decoded user payload to `req.user`.
 */
export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return next();
    }

    const token = header.slice(7);
    const decoded = jwt.verify(token, config.jwt.secret) as {
      userId: string;
      role: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, surname: true, role: true, isActive: true },
    });

    if (user && user.isActive) {
      (req as any).user = user satisfies AuthPayload;
    }
  } catch (err) {
    logger.debug("Auth middleware: invalid token", { error: (err as Error).message });
  }

  next();
}
