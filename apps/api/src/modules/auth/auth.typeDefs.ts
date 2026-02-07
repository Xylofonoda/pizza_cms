export const authTypeDefs = `#graphql
  type User {
    id: ID!
    email: String!
    name: String!
    surname: String!
    role: Role!
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type AuthResponse {
    token: String!
    user: User!
  }

  type InviteLink {
    id: ID!
    token: String!
    role: Role!
    expiresAt: String!
    revokedAt: String
    usedAt: String
    createdAt: String!
  }

  type Profile {
    id: ID!
    email: String!
    name: String!
    surname: String!
    role: Role!
    hoursWorked: Float!
    breaksTaken: Int!
    breaksAllowed: Int!
  }

  enum Role {
    OWNER
    MANAGER
    DRIVER
    WORKER
  }

  extend type Query {
    me: Profile
    users: [User!]!
    inviteLinks: [InviteLink!]!
  }

  extend type Mutation {
    login(email: String!, password: String!): AuthResponse!
    register(token: String!, email: String!, password: String!, name: String!, surname: String!): AuthResponse!
    changePassword(currentPassword: String!, newPassword: String!): Boolean!
    resetUserPassword(userId: ID!, newPassword: String!): Boolean!
    createInviteLink(role: Role!): InviteLink!
    revokeInviteLink(id: ID!): Boolean!
    terminateEmployee(userId: ID!): Boolean!
    updateUserRole(userId: ID!, role: Role!): User!
  }
`;
