export const shoppingTypeDefs = `#graphql
  type ShoppingItem {
    id: ID!
    name: String!
    isChecked: Boolean!
    lastResetAt: String!
    createdBy: String!
    creator: User!
    createdAt: String!
    updatedAt: String!
  }

  extend type Query {
    shoppingItems: [ShoppingItem!]!
  }

  extend type Mutation {
    createShoppingItem(name: String!): ShoppingItem!
    updateShoppingItem(id: ID!, name: String, isChecked: Boolean): ShoppingItem!
    deleteShoppingItem(id: ID!): Boolean!
    resetShoppingItem(id: ID!): ShoppingItem!
    resetAllShoppingItems: Boolean!
  }
`;
