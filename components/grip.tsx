import { Player } from "./player";
import { t } from "@/lib/texto";

/** Anvil III agarra, levanta y suelta un cilindro. Render del diseño, con las piezas y los ejes del CAD. */
export function Grip({ first, children }: { first?: boolean; children: React.ReactNode }) {
  return (
    <Player
      src="/p/anvil/grip.mp4"
      small="/p/anvil/grip-s.mp4"
      poster="/p/anvil/grip.webp"
      posterSmall="/p/anvil/grip-s.webp"
      width={1200}
      height={1094}
      duration={8}
      alt={t("Render of the Anvil III claw above a white cylinder: it closes on it, lifts it and lets it go")}
      first={first}
      steps={[
        { at: 0.45, value: "100 mm", text: t("Grip opening") },
        { at: 3.5, value: "5 kg+", text: t("Payload") },
        { at: 5.25, value: "<1 s", text: t("Release time") },
      ]}
    >
      <div className="dicho">{children}</div>
    </Player>
  );
}