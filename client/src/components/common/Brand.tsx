import { CalendarDays } from "lucide-react";
import { APP_NAME } from "@/constants/app.constants";

export default function Brand() {
  return (
    <div className="flex items-center gap-2.5 font-semibold tracking-tight">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
        <CalendarDays className="size-5" aria-hidden="true" />
      </span>
      <span className="text-lg">{APP_NAME}</span>
    </div>
  );
}
