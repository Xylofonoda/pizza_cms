export const inHouseOrdersTypeDefs = `#graphql
  enum InHouseOrderStatus {
    PENDING
    PREPARING
    SERVED
    PAID
    CANCELLED
  }

  type InHouseOrder {
    id: ID!
    tableNumber: Int!
    orderDetails: String!
    notes: String
    status: InHouseOrderStatus!
    createdBy: String!
    creator: User!
    createdAt: String!
    updatedAt: String!
  }

  input CreateInHouseOrderInput {
    tableNumber: Int!
    orderDetails: String!
    notes: String
  }

  input UpdateInHouseOrderInput {
    tableNumber: Int
    orderDetails: String
    notes: String
    status: InHouseOrderStatus
  }

  extend type Query {
    inHouseOrders(status: InHouseOrderStatus): [InHouseOrder!]!
    inHouseOrder(id: ID!): InHouseOrder
  }

  extend type Mutation {
    createInHouseOrder(input: CreateInHouseOrderInput!): InHouseOrder!
    updateInHouseOrder(id: ID!, input: UpdateInHouseOrderInput!): InHouseOrder!
    deleteInHouseOrder(id: ID!): Boolean!
  }
`;
