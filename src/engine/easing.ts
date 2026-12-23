import { Easing } from "remotion";

export const EASE_EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const EASE_WHIP = Easing.bezier(0.65, 0, 0.35, 1);

export const EASE_LIFT = Easing.bezier(0.22, 1, 0.36, 1);

export const EASE_HINGE = Easing.bezier(0.33, 1, 0.68, 1);

export const EASE_DOLLY = Easing.bezier(0.25, 1, 0.5, 1);

export const SPRING_BUBBLE = {
  stiffness: 320,
  damping: 26,
  mass: 1,
};

export const SPRING_NOTIFICATION = {
  stiffness: 280,
  damping: 24,
  mass: 0.9,
};
