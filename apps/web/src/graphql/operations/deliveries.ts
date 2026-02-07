import { gql } from "@apollo/client";

export const DELIVERY_ORDERS = gql`
  query DeliveryOrders($status: DeliveryStatus) {
    deliveryOrders(status: $status) {
      id clientName orderDetails orderedAt address status createdAt updatedAt
      driver { id name surname }
      creator { id name surname }
    }
  }
`;

export const CREATE_DELIVERY_ORDER = gql`
  mutation CreateDeliveryOrder($input: CreateDeliveryOrderInput!) {
    createDeliveryOrder(input: $input) {
      id clientName orderDetails address status
    }
  }
`;

export const UPDATE_DELIVERY_ORDER = gql`
  mutation UpdateDeliveryOrder($id: ID!, $input: UpdateDeliveryOrderInput!) {
    updateDeliveryOrder(id: $id, input: $input) {
      id clientName orderDetails address status driverId
    }
  }
`;

export const DELETE_DELIVERY_ORDER = gql`
  mutation DeleteDeliveryOrder($id: ID!) { deleteDeliveryOrder(id: $id) }
`;

export const UPDATE_DELIVERY_STATUS = gql`
  mutation UpdateDeliveryStatus($id: ID!, $status: DeliveryStatus!) {
    updateDeliveryStatus(id: $id, status: $status) {
      id status
    }
  }
`;
