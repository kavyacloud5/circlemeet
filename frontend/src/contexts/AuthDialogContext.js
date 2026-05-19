import { createContext, useContext } from "react";

export const AuthDialogContext = createContext({
  openAuth: () => {},
  closeAuth: () => {},
});

export function useAuthDialog() {
  return useContext(AuthDialogContext);
}
