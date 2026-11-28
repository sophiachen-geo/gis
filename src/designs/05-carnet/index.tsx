import type { DesignProps } from "../../core/design";

/** Gabarit provisoire — remplacé par le prototype. */
export default function Carnet({ exp }: DesignProps) {
  return <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", font: "20px system-ui" }}>Carnet — expérience {exp} (à venir)</div>;
}
