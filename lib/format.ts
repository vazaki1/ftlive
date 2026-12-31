import { TIME_ZONE } from "./strings";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o });
export const clock = (unix: number) => fmt({ hour: "2-digit", minute: "2-digit" }).format(unix * 1000);
export const day = (unix: number) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(unix * 1000);
/** YYYY-MM-DD in Kampala. */
export const dateKey = (unix: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(unix * 1000);
export const now = () => Math.floor(Date.now() / 1000);
