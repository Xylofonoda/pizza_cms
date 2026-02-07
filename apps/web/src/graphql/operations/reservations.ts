import { gql } from "@apollo/client";

export const RESERVATIONS = gql`
  query Reservations($date: String) {
    reservations(date: $date) {
      id tableId customerName customerPhone date startTime endTime notes createdAt
      table { id number label }
      creator { id name surname }
    }
  }
`;

export const TABLES = gql`
  query Tables {
    tables {
      id number label
      reservations { id customerName date startTime endTime }
    }
  }
`;

export const CREATE_RESERVATION = gql`
  mutation CreateReservation($input: CreateReservationInput!) {
    createReservation(input: $input) {
      id tableId customerName date startTime endTime
      table { id number }
    }
  }
`;

export const UPDATE_RESERVATION = gql`
  mutation UpdateReservation($id: ID!, $input: UpdateReservationInput!) {
    updateReservation(id: $id, input: $input) {
      id customerName date startTime endTime notes
    }
  }
`;

export const DELETE_RESERVATION = gql`
  mutation DeleteReservation($id: ID!) { deleteReservation(id: $id) }
`;
