import { CardSkeletons } from "@/components/Skeleton";
export default function Loading() {
  return (<><div className="-mx-4 bg-black pt-[56.25%] sm:mx-0 sm:rounded-xl" /><CardSkeletons count={2} /></>);
}
