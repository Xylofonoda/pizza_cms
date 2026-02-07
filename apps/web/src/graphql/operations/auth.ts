import { gql } from "@apollo/client";

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user { id email name surname role }
    }
  }
`;

export const REGISTER = gql`
  mutation Register($token: String!, $email: String!, $password: String!, $name: String!, $surname: String!) {
    register(token: $token, email: $email, password: $password, name: $name, surname: $surname) {
      token
      user { id email name surname role }
    }
  }
`;

export const ME = gql`
  query Me {
    me { id email name surname role hoursWorked breaksTaken breaksAllowed }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($currentPassword: String!, $newPassword: String!) {
    changePassword(currentPassword: $currentPassword, newPassword: $newPassword)
  }
`;

export const RESET_USER_PASSWORD = gql`
  mutation ResetUserPassword($userId: ID!, $newPassword: String!) {
    resetUserPassword(userId: $userId, newPassword: $newPassword)
  }
`;

export const USERS = gql`
  query Users { users { id email name surname role isActive createdAt } }
`;

export const CREATE_INVITE_LINK = gql`
  mutation CreateInviteLink($role: Role!) {
    createInviteLink(role: $role) { id token role expiresAt createdAt }
  }
`;

export const REVOKE_INVITE_LINK = gql`
  mutation RevokeInviteLink($id: ID!) { revokeInviteLink(id: $id) }
`;

export const INVITE_LINKS = gql`
  query InviteLinks { inviteLinks { id token role expiresAt revokedAt usedAt createdAt } }
`;

export const TERMINATE_EMPLOYEE = gql`
  mutation TerminateEmployee($userId: ID!) { terminateEmployee(userId: $userId) }
`;

export const UPDATE_USER_ROLE = gql`
  mutation UpdateUserRole($userId: ID!, $role: Role!) {
    updateUserRole(userId: $userId, role: $role) { id role }
  }
`;
