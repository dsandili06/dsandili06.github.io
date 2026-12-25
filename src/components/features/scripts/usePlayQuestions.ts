import { useEffect, useRef, type RefObject } from "react";
import { playWhenSeen } from "@/hooks/playWhenSeen";

/** Plays the entrance of each question (`.ask`) in the element that gets the ref. */
export function usePlayQuestions(): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const questions = ref.current?.querySelectorAll<HTMLElement>(".ask");
    return playWhenSeen([...(questions ?? [])], { name: "ask", stagger: 90, threshold: 0.3 });
  }, []);
  return ref;
}
