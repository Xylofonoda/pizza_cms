import { gql } from "@apollo/client";

export const WEEKLY_MENU = gql`
  query WeeklyMenu($weekStart: String!) {
    weeklyMenu(weekStart: $weekStart) {
      id dayOfWeek weekStart
      items { id type name isCrossedOut position }
    }
  }
`;

export const UPSERT_DAILY_MENU = gql`
  mutation UpsertDailyMenu($dayOfWeek: DayOfWeek!, $weekStart: String!, $items: [DailyMenuItemInput!]!) {
    upsertDailyMenu(dayOfWeek: $dayOfWeek, weekStart: $weekStart, items: $items) {
      id dayOfWeek items { id type name isCrossedOut position }
    }
  }
`;

export const UPDATE_DAILY_MENU_ITEM = gql`
  mutation UpdateDailyMenuItem($id: ID!, $input: UpdateDailyMenuItemInput!) {
    updateDailyMenuItem(id: $id, input: $input) { id name isCrossedOut }
  }
`;

export const DELETE_DAILY_MENU = gql`
  mutation DeleteDailyMenu($id: ID!) { deleteDailyMenu(id: $id) }
`;
