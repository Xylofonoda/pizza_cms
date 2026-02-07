import { gql } from "@apollo/client";

export const SHOPPING_ITEMS = gql`
  query ShoppingItems {
    shoppingItems { id name isChecked lastResetAt createdAt creator { id name } }
  }
`;

export const CREATE_SHOPPING_ITEM = gql`
  mutation CreateShoppingItem($name: String!) {
    createShoppingItem(name: $name) { id name isChecked }
  }
`;

export const UPDATE_SHOPPING_ITEM = gql`
  mutation UpdateShoppingItem($id: ID!, $name: String, $isChecked: Boolean) {
    updateShoppingItem(id: $id, name: $name, isChecked: $isChecked) { id name isChecked }
  }
`;

export const DELETE_SHOPPING_ITEM = gql`
  mutation DeleteShoppingItem($id: ID!) { deleteShoppingItem(id: $id) }
`;

export const RESET_SHOPPING_ITEM = gql`
  mutation ResetShoppingItem($id: ID!) {
    resetShoppingItem(id: $id) { id name isChecked lastResetAt }
  }
`;

export const RESET_ALL_SHOPPING = gql`
  mutation ResetAllShoppingItems { resetAllShoppingItems }
`;
