export const auditTypeDefs = `#graphql
  enum AuditAction {
    CREATE
    UPDATE
    DELETE
  }

  type AuditLog {
    id: ID!
    userId: String!
    user: User!
    action: AuditAction!
    entity: String!
    entityId: String!
    changes: String
    createdAt: String!
  }

  extend type Query {
    auditLogs(entity: String, entityId: String, limit: Int): [AuditLog!]!
  }
`;
