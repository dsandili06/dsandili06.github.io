import type { StackGroup } from "@/types";

export const STACK_GROUPS: StackGroup[] = [
  {
    title: "Forense y triage",
    tools: [
      "Volatility 3",
      "Autopsy",
      "FTK Imager",
      "Timeline Explorer",
      "DB Browser",
      "Zimmerman Tools",
      "Velociraptor",
    ],
  },
  {
    title: "Análisis de malware",
    tools: ["ExtAnalysis", "CRX Viewer", "Hybrid Analysis", "Any.Run", "dnSpy"],
  },
  {
    title: "Red y SIEM",
    tools: ["Wireshark", "TShark", "Splunk SPL", "ELK Stack", "Kibana", "Suricata", "Snort"],
  },
  {
    title: "Scripting y OSINT",
    tools: [
      "Python",
      "PowerShell",
      "CyberChef",
      "VirusTotal",
      "MalwareBazaar",
      "ThreatFox",
      "Bash",
      "Shodan",
      "AbuseIPDB",
    ],
  },
];
