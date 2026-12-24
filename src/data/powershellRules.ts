/**
 * Rules of suspicious_powershell_detector.py (BlueTeam-Scripts): same names, expressions and
 * severities. The four CRITICAL rules look for names of offensive tools, which antivirus
 * software flags on sight, so they are left out of the page on purpose. Do not add them.
 */
export type Severity = "HIGH" | "MEDIUM" | "LOW";

export type PowerShellRule = { name: string; severity: Severity; pattern: string };

/** Rules in the original script, including the ones left out here. */
export const SCRIPT_RULE_COUNT = 16;

export const POWERSHELL_RULES: PowerShellRule[] = [
  {
    name: "Encoded Command",
    severity: "HIGH",
    pattern: String.raw`-e(c|n|nc[a-z]*)?\s+[A-Za-z0-9+/=]{20,}`,
  },
  {
    name: "Bypass Execution Policy",
    severity: "HIGH",
    pattern: String.raw`-(ep|exe?|exec[a-z]*)\s+(bypass|unrestricted|remotesigned)`,
  },
  {
    name: "Invoke Expression",
    severity: "HIGH",
    pattern: String.raw`\bIEX\b|Invoke-Expression`,
  },
  {
    name: "DownloadString",
    severity: "MEDIUM",
    pattern: String.raw`(DownloadString|DownloadFile|WebClient|Invoke-WebRequest|Invoke-RestMethod|iwr|\birm\b|curl|wget)`,
  },
  {
    name: "Net Download",
    severity: "MEDIUM",
    pattern: String.raw`Net\.WebClient|System\.Net\.Http|Start-BitsTransfer`,
  },
  {
    name: "Base64 Decode",
    severity: "MEDIUM",
    pattern: String.raw`FromBase64String|base64|\[System\.Text\.Encoding\]::UTF8`,
  },
  {
    name: "Reflection / Assembly",
    severity: "MEDIUM",
    pattern: String.raw`Reflection\.Assembly|\[System\.Reflection`,
  },
  {
    name: "Registry Modification",
    severity: "MEDIUM",
    pattern: String.raw`Set-ItemProperty.*HKLM|reg add|RegWrite`,
  },
  {
    name: "Hidden Window",
    severity: "LOW",
    pattern: String.raw`-W(in[a-z]*)?\s+(H(idden)?|1)\b|-NonI[a-z]*`,
  },
  {
    name: "Compression / Expand",
    severity: "LOW",
    pattern: String.raw`IO\.Compression|GZipStream|DeflateStream|Expand-Archive`,
  },
  {
    name: "String Concatenation Obf",
    severity: "LOW",
    pattern: String.raw`'[a-z]'\s*\+\s*'[a-z]'`,
  },
  {
    name: "Long Base64 String",
    severity: "LOW",
    pattern: String.raw`[A-Za-z0-9+/]{100,}={0,2}`,
  },
];

/** Harmless commands: the encoded text is `Write-Output "hola"` and the address is reserved. */
export const POWERSHELL_EXAMPLES = [
  {
    label: "Codificado",
    command:
      "powershell.exe -W Hidden -Exec Bypass -Enc VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAiAGgAbwBsAGEAIgA=",
  },
  {
    label: "Descarga",
    command: "(New-Object Net.WebClient).DownloadFile('https://example.com/a.zip', 'a.zip')",
  },
  {
    label: "Uso normal",
    command: String.raw`Get-ChildItem C:\Logs -Recurse | Sort-Object Length`,
  },
];
