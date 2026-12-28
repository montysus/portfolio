import { t } from "@/lib/texto";

import { Loop } from "./loop";
import { Tag } from "./shots";

const VIEWS = [
  { name: "Real flight", kind: "Footage" },
  { name: "Digital twin", kind: "Simulation" },
  { name: "Follow camera", kind: "Simulation" },
] as const;

/** El mismo despegue en tres vistas a la vez: el vuelo real, su gemelo digital y el gemelo seguido de cerca. */
export function Triple({ first }: { first?: boolean }) {
  return (
    <Loop
      src="/p/autonomous-uav/twin.mp4"
      small="/p/autonomous-uav/twin-s.mp4"
      poster="/p/autonomous-uav/twin.webp"
      posterSmall="/p/autonomous-uav/twin-s.webp"
      width={2176}
      height={1200}
      alt={t("Three views of the same take-off: the real drone, its digital twin and the digital twin followed from behind")}
      first={first}
      under={
        <ul className="tercios">
          {VIEWS.map((v) => (
            <li key={v.name}>
              <span>{t(v.name)}</span> <Tag is={v.kind} />
            </li>
          ))}
        </ul>
      }
    >
      <span>{t("Take-off of 31 August 2025 and its digital twin, in sync.")}</span>
    </Loop>
  );
}
