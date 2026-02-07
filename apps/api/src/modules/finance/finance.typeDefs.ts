export const financeTypeDefs = `#graphql
  type Spending {
    id: ID!
    note: String!
    price: Float!
    createdBy: String!
    creator: User!
    createdAt: String!
  }

  type Earning {
    id: ID!
    note: String!
    amount: Float!
    date: String!
    createdBy: String!
    creator: User!
    createdAt: String!
  }

  input CreateSpendingInput {
    note: String!
    price: Float!
  }

  input CreateEarningInput {
    note: String!
    amount: Float!
    date: String!
  }

  extend type Query {
    spendings(from: String, to: String): [Spending!]!
    earnings(from: String, to: String): [Earning!]!
    exportSpendingsUrl(from: String, to: String): String!
    exportEarningsUrl(from: String, to: String): String!
  }

  extend type Mutation {
    createSpending(input: CreateSpendingInput!): Spending!
    deleteSpending(id: ID!): Boolean!
    createEarning(input: CreateEarningInput!): Earning!
    deleteEarning(id: ID!): Boolean!
  }
`;
