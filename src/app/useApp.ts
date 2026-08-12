import { useContext } from "react";
import { AppContext, type AppState } from "./AppProvider";

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp doit être utilisé sous <AppProvider>");
  return ctx;
}
