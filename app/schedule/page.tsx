import { redirect } from "next/navigation";
import { dateKey, now } from "@/lib/format";
export const dynamic = "force-dynamic";
export default function ScheduleToday() { redirect(`/schedule/${dateKey(now())}`); }
