import { gql } from "@apollo/client";

export const IN_HOUSE_ORDERS = gql`
  query InHouseOrders($status: InHouseOrderStatus) {
    inHouseOrders(status: $status) {
      id tableNumber orderDetails notes status createdAt updatedAt
      creator { id name surname }
    }
  }
`;

export const CREATE_IN_HOUSE_ORDER = gql`
  mutation CreateInHouseOrder($input: CreateInHouseOrderInput!) {
    createInHouseOrder(input: $input) {
      id tableNumber orderDetails notes status
    }
  }
`;

export const UPDATE_IN_HOUSE_ORDER = gql`
  mutation UpdateInHouseOrder($id: ID!, $input: UpdateInHouseOrderInput!) {
    updateInHouseOrder(id: $id, input: $input) {
      id tableNumber orderDetails notes status
    }
  }
`;

export const DELETE_IN_HOUSE_ORDER = gql`
  mutation DeleteInHouseOrder($id: ID!) { deleteInHouseOrder(id: $id) }
`;
