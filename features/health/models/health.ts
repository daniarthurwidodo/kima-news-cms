export const HEALTH_STATUS = { OK: "ok", ERROR: "error" } as const;
export const DATABASE_STATUS = { UP: "up", DOWN: "down" } as const;

export type Health = {
  status: (typeof HEALTH_STATUS)[keyof typeof HEALTH_STATUS];
  database: (typeof DATABASE_STATUS)[keyof typeof DATABASE_STATUS];
  timestamp: string;
};
