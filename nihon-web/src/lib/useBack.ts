import { useNavigate } from "react-router-dom";
import { backStep } from "./navigation/back.ts";

/** The router's position in this tab's history, read where it is kept. */
const historyPosition = (): number | undefined => {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null && "idx" in state && typeof state.idx === "number" ? state.idx : undefined;
};

/** Goes back to the previous page, or, when there is none, to `parent` in place of this page (see navigation/back). */
export function useBack(parent = "/") {
  const navigate = useNavigate();
  return () => {
    const step = backStep(historyPosition(), parent);
    if (step.kind === "history") navigate(-1);
    else navigate(step.to, { replace: true });
  };
}
