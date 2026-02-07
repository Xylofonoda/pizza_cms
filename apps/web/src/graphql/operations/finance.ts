import { gql } from "@apollo/client";

export const SPENDINGS = gql`
  query Spendings($from: String, $to: String) {
    spendings(from: $from, to: $to) {
      id note price createdAt
      creator { id name surname }
    }
  }
`;

export const EARNINGS = gql`
  query Earnings($from: String, $to: String) {
    earnings(from: $from, to: $to) {
      id note amount date createdAt
      creator { id name surname }
    }
  }
`;

export const CREATE_SPENDING = gql`
  mutation CreateSpending($input: CreateSpendingInput!) {
    createSpending(input: $input) { id note price createdAt }
  }
`;

export const DELETE_SPENDING = gql`
  mutation DeleteSpending($id: ID!) { deleteSpending(id: $id) }
`;

export const CREATE_EARNING = gql`
  mutation CreateEarning($input: CreateEarningInput!) {
    createEarning(input: $input) { id note amount date createdAt }
  }
`;

export const DELETE_EARNING = gql`
  mutation DeleteEarning($id: ID!) { deleteEarning(id: $id) }
`;

export const EXPORT_SPENDINGS_URL = gql`
  query ExportSpendingsUrl($from: String, $to: String) {
    exportSpendingsUrl(from: $from, to: $to)
  }
`;

export const EXPORT_EARNINGS_URL = gql`
  query ExportEarningsUrl($from: String, $to: String) {
    exportEarningsUrl(from: $from, to: $to)
  }
`;
