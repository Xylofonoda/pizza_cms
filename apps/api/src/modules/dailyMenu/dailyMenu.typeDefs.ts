export const dailyMenuTypeDefs = `#graphql
  enum DayOfWeek {
    MONDAY
    TUESDAY
    WEDNESDAY
    THURSDAY
    FRIDAY
  }

  enum MenuItemType {
    SOUP
    MEAL
  }

  type DailyMenu {
    id: ID!
    dayOfWeek: DayOfWeek!
    weekStart: String!
    items: [DailyMenuItem!]!
    createdAt: String!
    updatedAt: String!
  }

  type DailyMenuItem {
    id: ID!
    type: MenuItemType!
    name: String!
    isCrossedOut: Boolean!
    position: Int!
  }

  input DailyMenuItemInput {
    type: MenuItemType!
    name: String!
    position: Int
  }

  input UpdateDailyMenuItemInput {
    name: String
    isCrossedOut: Boolean
  }

  extend type Query {
    weeklyMenu(weekStart: String!): [DailyMenu!]!
    dailyMenu(dayOfWeek: DayOfWeek!, weekStart: String!): DailyMenu
  }

  extend type Mutation {
    upsertDailyMenu(dayOfWeek: DayOfWeek!, weekStart: String!, items: [DailyMenuItemInput!]!): DailyMenu!
    updateDailyMenuItem(id: ID!, input: UpdateDailyMenuItemInput!): DailyMenuItem!
    deleteDailyMenu(id: ID!): Boolean!
  }
`;
