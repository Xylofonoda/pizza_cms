import { makeExecutableSchema } from "@graphql-tools/schema";
import { mergeTypeDefs, mergeResolvers } from "@graphql-tools/merge";

// Type definitions from each module
import { authTypeDefs } from "../modules/auth/auth.typeDefs.js";
import { reservationsTypeDefs } from "../modules/reservations/reservations.typeDefs.js";
import { staffTypeDefs } from "../modules/staff/staff.typeDefs.js";
import { inHouseOrdersTypeDefs } from "../modules/inHouseOrders/inHouseOrders.typeDefs.js";
import { shoppingTypeDefs } from "../modules/shopping/shopping.typeDefs.js";
import { dailyMenuTypeDefs } from "../modules/dailyMenu/dailyMenu.typeDefs.js";
import { financeTypeDefs } from "../modules/finance/finance.typeDefs.js";
import { deliveriesTypeDefs } from "../modules/deliveries/deliveries.typeDefs.js";
import { auditTypeDefs } from "../modules/audit/audit.typeDefs.js";

// Resolvers from each module
import { authResolvers } from "../modules/auth/auth.resolver.js";
import { reservationsResolvers } from "../modules/reservations/reservations.resolver.js";
import { staffResolvers } from "../modules/staff/staff.resolver.js";
import { inHouseOrdersResolvers } from "../modules/inHouseOrders/inHouseOrders.resolver.js";
import { shoppingResolvers } from "../modules/shopping/shopping.resolver.js";
import { dailyMenuResolvers } from "../modules/dailyMenu/dailyMenu.resolver.js";
import { financeResolvers } from "../modules/finance/finance.resolver.js";
import { deliveriesResolvers } from "../modules/deliveries/deliveries.resolver.js";
import { auditResolvers } from "../modules/audit/audit.resolver.js";

// ─── Base type defs (Query / Mutation roots) ────────────────────────
const baseTypeDefs = `#graphql
  type Query {
    _empty: String
  }
  type Mutation {
    _empty: String
  }
`;

// ─── Merge everything ───────────────────────────────────────────────
const typeDefs = mergeTypeDefs([
  baseTypeDefs,
  authTypeDefs,
  reservationsTypeDefs,
  staffTypeDefs,
  inHouseOrdersTypeDefs,
  shoppingTypeDefs,
  dailyMenuTypeDefs,
  financeTypeDefs,
  deliveriesTypeDefs,
  auditTypeDefs,
]);

const resolvers = mergeResolvers([
  authResolvers,
  reservationsResolvers,
  staffResolvers,
  inHouseOrdersResolvers,
  shoppingResolvers,
  dailyMenuResolvers,
  financeResolvers,
  deliveriesResolvers,
  auditResolvers,
]);

export const schema = makeExecutableSchema({ typeDefs, resolvers });
