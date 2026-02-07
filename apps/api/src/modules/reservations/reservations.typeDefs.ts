export const reservationsTypeDefs = `#graphql
  type Reservation {
    id: ID!
    tableId: String!
    table: RestaurantTable!
    customerName: String!
    customerPhone: String
    date: String!
    startTime: String!
    endTime: String!
    notes: String
    createdBy: String!
    creator: User!
    createdAt: String!
    updatedAt: String!
  }

  type RestaurantTable {
    id: ID!
    number: Int!
    label: String
    reservations: [Reservation!]!
  }

  input CreateReservationInput {
    tableNumber: Int!
    customerName: String!
    customerPhone: String
    date: String!
    startTime: String!
    endTime: String!
    notes: String
  }

  input UpdateReservationInput {
    customerName: String
    customerPhone: String
    date: String
    startTime: String
    endTime: String
    notes: String
  }

  extend type Query {
    reservations(date: String): [Reservation!]!
    tables: [RestaurantTable!]!
    tableReservations(tableNumber: Int!, date: String!): [Reservation!]!
  }

  extend type Mutation {
    createReservation(input: CreateReservationInput!): Reservation!
    updateReservation(id: ID!, input: UpdateReservationInput!): Reservation!
    deleteReservation(id: ID!): Boolean!
  }
`;
