import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { DemoProps } from "../demo-registry";
import type { LitState } from "./lit-progress";

export type LitStateProps = DemoProps & Readonly<{ state: LitState }>;

// What an action leaves behind: the control that answers, the new state and what is said about it.
export type Act = (target: Element, next: LitState, reaction: Reaction) => void;

export type LitTabProps = LitStateProps & Readonly<{ onAct: Act }>;
