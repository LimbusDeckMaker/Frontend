import { create } from "zustand";
import { persist } from "zustand/middleware";
import { decodeJwt } from "@/utils/jwt";

interface User {
  username: string;
  avatarUrl: string | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setTokens: (accessToken, refreshToken) => {
        const payload = decodeJwt(accessToken);
        set({
          accessToken,
          refreshToken,
          user: payload
            ? { username: payload.username, avatarUrl: payload.avatarUrl ?? null }
            : null,
        });
      },
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    { name: "auth" }
  )
);

export default useAuthStore;
