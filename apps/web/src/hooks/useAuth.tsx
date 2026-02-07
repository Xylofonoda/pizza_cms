import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useLazyQuery, useMutation, gql } from "@apollo/client";
import { client } from "../graphql/client";

// ─── Types ──────────────────────────────────────────────────────────
export type Role = "OWNER" | "MANAGER" | "DRIVER" | "WORKER";

export interface User {
  id: string;
  email: string;
  name: string;
  surname: string;
  role: Role;
}

export interface Profile extends User {
  hoursWorked: number;
  breaksTaken: number;
  breaksAllowed: number;
}

interface AuthContextType {
  user: Profile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refetchMe: () => void;
}

// ─── GraphQL ────────────────────────────────────────────────────────
const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      name
      surname
      role
      hoursWorked
      breaksTaken
      breaksAllowed
    }
  }
`;

const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        name
        surname
        role
      }
    }
  }
`;

// ─── Context ────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => { },
  logout: () => { },
  refetchMe: () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token"),
  );
  const [loading, setLoading] = useState(true);

  const [fetchMe] = useLazyQuery(ME_QUERY, {
    fetchPolicy: "network-only",
    onCompleted: (data) => {
      setUser(data.me);
      setLoading(false);
    },
    onError: () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem("token");
      setLoading(false);
    },
  });

  const [loginMutation] = useMutation(LOGIN_MUTATION);

  useEffect(() => {
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [token, fetchMe]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await loginMutation({ variables: { email, password } });
      const { token: newToken } = data.login;
      localStorage.setItem("token", newToken);
      setToken(newToken);
      // refetch profile
      const meResult = await client.query({ query: ME_QUERY, fetchPolicy: "network-only" });
      setUser(meResult.data.me);
    },
    [loginMutation],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    client.clearStore();
  }, []);

  const refetchMe = useCallback(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}
