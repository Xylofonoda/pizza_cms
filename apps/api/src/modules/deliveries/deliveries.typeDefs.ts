export const deliveriesTypeDefs = `#graphql
  enum DeliveryStatus {
    PENDING
    DELIVERED
    UNDELIVERED
  }

  type DeliveryOrder {
    id: ID!
    clientName: String!
    orderDetails: String!
    orderedAt: String!
    address: String!
    status: DeliveryStatus!
    driverId: String
    driver: User
    createdBy: String!
    creator: User!
    createdAt: String!
    updatedAt: String!
  }

  input CreateDeliveryOrderInput {
    clientName: String!
    orderDetails: String!
    orderedAt: String!
    address: String!
    driverId: String
  }

  input UpdateDeliveryOrderInput {
    clientName: String
    orderDetails: String
    orderedAt: String
    address: String
    driverId: String
    status: DeliveryStatus
  }

  extend type Query {
    deliveryOrders(status: DeliveryStatus): [DeliveryOrder!]!
    deliveryOrder(id: ID!): DeliveryOrder
  }

  extend type Mutation {
    createDeliveryOrder(input: CreateDeliveryOrderInput!): DeliveryOrder!
    updateDeliveryOrder(id: ID!, input: UpdateDeliveryOrderInput!): DeliveryOrder!
    deleteDeliveryOrder(id: ID!): Boolean!
    updateDeliveryStatus(id: ID!, status: DeliveryStatus!): DeliveryOrder!
  }
`;
