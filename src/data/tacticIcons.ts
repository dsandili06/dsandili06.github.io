/**
 * One drawing for each MITRE ATT&CK tactic of the writeups, as lines in a box of 24 by 24.
 * The key is the name of the tactic as the writeups say it.
 */
export const TACTIC_ICONS: Record<string, string> = {
  // Binoculars.
  Reconnaissance:
    "M4 16l2-8h3l1.500 8M20 16l-2-8h-3l-1.500 8M7 5v3M17 5v3M4 17a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0M13 17a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0M10.500 12h3",
  // An arrow that goes in through a door.
  "Initial Access": "M13 4h7v16h-7M3 12h11M10 8l4 4-4 4",
  // The prompt of a terminal.
  Execution: "M4 6l6 6-6 6M12 19h8",
  // An anchor.
  Persistence:
    "M9.500 5.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M12 8v13M8 11h8M5 13c0 5 3 8 7 8s7-3 7-8",
  // Stairs.
  "Privilege Escalation": "M3 20h5v-5h5v-5h5V5h3",
  // A crossed out eye.
  "Defense Evasion":
    "M3 12c2.500-4 5.500-6 9-6s6.500 2 9 6c-2.500 4-5.500 6-9 6s-6.500-2-9-6zM4 20L20 4",
  // A ghost.
  Stealth:
    "M5 20v-9a7 7 0 0 1 14 0v9l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2zM9.500 10.500v1M14.500 10.500v1",
  // A key.
  "Credential Access":
    "M3.500 15.500a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M11.300 12.300L20 3.500M16 7.500l3 3",
  // A magnifying glass.
  Discovery: "M4 10.500a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0M15.500 15.500L21 21",
  // From one machine to another.
  "Lateral Movement": "M2 7h5v10H2zM17 7h5v10h-5zM7 12h9M13 9l3 3-3 3",
  // A box of files.
  Collection: "M3 4h18v5H3zM5 9v11h14V9M10 13h4",
  // An antenna.
  "Command and Control":
    "M10.500 9.500a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0M12 11v10M8 13.500a5.600 5.600 0 0 1 0-8M16 13.500a5.600 5.600 0 0 0 0-8M5 16.500a9.800 9.800 0 0 1 0-14M19 16.500a9.800 9.800 0 0 0 0-14",
  // Something that goes out.
  Exfiltration: "M12 15V4M7.500 8.500L12 4l4.500 4.500M4 14v6h16v-6",
  // A lightning bolt.
  Impact: "M13 3L5 14h6l-1 7 8-11h-6z",
};
