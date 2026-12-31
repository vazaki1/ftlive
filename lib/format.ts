import { TIME_ZONE } from "./strings";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o });
export const clock = (unix: number) => fmt({ hour: "2-digit", minute: "2-digit" }).format(unix * 1000);
export const day = (unix: number) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(unix * 1000);
