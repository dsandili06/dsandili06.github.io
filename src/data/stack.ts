import type { StackGroup } from "@/types";

export const STACK_GROUPS: StackGroup[] = [
  {
    title: "Forense y triage",
    tools: [
      { name: "Volatility 3", usedIn: ["blackenergy", "brave", "lockdown", "ramnit"] },
      { name: "Autopsy", usedIn: ["kraken-keylogger", "sysinternals"] },
      { name: "FTK Imager", usedIn: ["insider", "silent-breach"] },
      { name: "Timeline Explorer", usedIn: ["kraken-keylogger", "sysinternals"] },
      { name: "DB Browser", usedIn: ["kraken-keylogger", "silent-breach"] },
      { name: "Zimmerman Tools", usedIn: ["kraken-keylogger", "sysinternals"] },
      { name: "ALEAPP", usedIn: ["thecrime"] },
      { name: "HxD", usedIn: ["brave"] },
      { name: "ExifTool", usedIn: ["meta"] },
      { name: "Velociraptor", usedIn: ["soc-l1-path"] },
    ],
  },
  {
    title: "Análisis de malware",
    tools: [
      { name: "ExtAnalysis", usedIn: ["fakegpt"] },
      { name: "CRX Viewer", usedIn: ["fakegpt"] },
      { name: "Hybrid Analysis", usedIn: ["oski"] },
      { name: "Any.Run", usedIn: ["oski", "red-stealer"] },
      { name: "dnSpy", usedIn: ["soc-l1-path"] },
    ],
  },
  {
    title: "Red y SIEM",
    tools: [
      {
        name: "Wireshark",
        usedIn: ["lockdown", "psexec-hunt", "tomcat-takeover", "web-investigation", "webstrike"],
      },
      { name: "NetworkMiner", usedIn: ["web-investigation"] },
      { name: "TShark", usedIn: ["soc-l1-path"] },
      { name: "Splunk SPL", usedIn: ["soc-l1-path"] },
      { name: "ELK Stack", usedIn: ["soc-l1-path"] },
      { name: "Kibana", usedIn: ["soc-l1-path"] },
      { name: "Suricata", usedIn: ["soc-l1-path"] },
      { name: "Snort", usedIn: ["soc-l1-path"] },
    ],
  },
  {
    title: "Scripting y OSINT",
    tools: [
      { name: "Python", usedIn: ["scripts", "ti-pot"] },
      { name: "PowerShell", usedIn: ["scripts", "brave"] },
      { name: "CyberChef", usedIn: ["fakegpt", "oski", "silent-breach"] },
      {
        name: "VirusTotal",
        usedIn: [
          "3cx-supply-chain",
          "lockdown",
          "oski",
          "ramnit",
          "red-stealer",
          "sysinternals",
          "scripts",
        ],
      },
      { name: "MalwareBazaar", usedIn: ["red-stealer"] },
      { name: "ThreatFox", usedIn: ["red-stealer"] },
      { name: "Bash", usedIn: ["ti-pot"] },
      { name: "Shodan", usedIn: ["ti-pot"] },
      { name: "AbuseIPDB", usedIn: ["scripts", "ti-pot"] },
    ],
  },
];
