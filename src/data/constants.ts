export const CONSOLES = {
  "nintendo-switch-2": "switch 2",
  ps5: "playstation 5",
  "xbox-series-x": "xbox series x",
  pc: "pc",
} as const;

export type Consoles = keyof typeof CONSOLES;

export const CONSOLE_ID: Record<Consoles, number> = {
  "nintendo-switch-2": 508,
  ps5: 167,
  "xbox-series-x": 169,
  pc: 6,
};

export const TYPES = {
  new: "recent releases",
  coming_soon: "coming soon",
} as const;

export type Types = keyof typeof TYPES;

// Not `in`: it would match inherited keys like "constructor".
export const isConsole = (value: string): value is Consoles =>
  Object.hasOwn(CONSOLES, value);

export const isType = (value: string): value is Types =>
  Object.hasOwn(TYPES, value);
