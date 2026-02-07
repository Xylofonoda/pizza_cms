import { gql } from "@apollo/client";

export const AUDIT_LOGS = gql`
  query AuditLogs($entity: String, $entityId: String, $limit: Int) {
    auditLogs(entity: $entity, entityId: $entityId, limit: $limit) {
      id
      userId
      user { id name surname }
      action
      entity
      entityId
      changes
      createdAt
    }
  }
`;
