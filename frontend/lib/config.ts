export type AssetType = "tv" | "ip_phone" | "printer_scanner" | "pc";
export const TYPES: { id: AssetType; label: string; hint: string }[] = [
  { id: "tv", label: "TV", hint: "Power, display, audio, CCTV display" },
  { id: "ip_phone", label: "IP Phone", hint: "Power, IP registration, calls, display name" },
  { id: "printer_scanner", label: "Printer / Scanner", hint: "Print/scan function, connectivity, speed" },
  { id: "pc", label: "PC", hint: "Startup, performance, OS, storage, peripherals" },
];
export const PC_LOCATIONS = ["Luinab", "Gaisano", "Robinson", "Palao"];
const base = [["tag", "Tag"], ["purchased_year", "Purchased year"], ["po_id", "PO ID"]];
export const FIELDS: Record<AssetType, string[][]> = {
  tv: [["location", "Location"], ...base, ["brand_model", "Brand / model"], ["size", "Size"]],
  ip_phone: [["location", "Location"], ...base, ["brand_model", "Brand / model"]],
  printer_scanner: [["location", "Location"], ...base, ["brand_model", "Brand / model"], ["hostname", "Hostname"], ["network_type", "Network type (LAN / Wi-Fi / Hosted)"]],
  pc: [["tag", "PC tag"], ["purchased_year", "Purchased year"], ["po_id", "PO ID"], ["hostname", "Hostname"], ["os", "OS / version"],
    ["motherboard", "Motherboard"], ["cpu", "CPU"], ["ram", "RAM size / speed / type"], ["display_card", "Display card"],
    ["hard_disk", "Hard disk"], ["monitor", "Monitor brand / model"], ["ict_tag", "ICT tag"]],
};
export const CHECKS: Record<AssetType, string> = {
  tv: "Inspect TV: power, display, audio, intended use / CCTV display",
  ip_phone: "Inspect IP phone: power, IP registration, calls, assigned display name",
  printer_scanner: "Inspect printer/scanner: print/scan function, connectivity and speed",
  pc: "Inspect PC and peripherals: startup, performance, OS, storage, display, network/shared-file access; verify reported monitor replacements",
};
