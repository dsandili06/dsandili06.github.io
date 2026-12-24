/**
 * What the known parts of a PowerShell command do, in plain words. Read in order, they make one
 * sentence: "abre PowerShell" + "sin mostrar la ventana" + "y corre algo escondido".
 */
export type Gloss = {
  /** Case-insensitive. The first gloss of the list wins when two of them overlap. */
  pattern: string;
  /** `do` starts an action. `how` completes the action before it. */
  role: "do" | "how";
  text: string | ((match: RegExpMatchArray) => string);
  /** The first group is only what separates the command from the one before it. */
  lead?: boolean;
  /** The first group is an encoded command, as in `-EncodedCommand`. */
  encoded?: boolean;
};

const ARGUMENT_LENGTH = 40;

/** A path, a word or a quoted text, after the parameter that names it. */
const ARGUMENT = String.raw`(?:\s+(?:-(?:Path|LiteralPath|FilePath|Name|ComputerName|Property|Uri)\s+)?("[^"]*"|'[^']*'|[^\s"'|;()-][^\s|;)]*))?`;
/** The arguments of a method: `('https://example.com/a.zip', 'a.zip')`. */
const CALL = String.raw`(?:\s*\([^()]*\))?`;

function shorten(argument: string): string {
  return argument.length > ARGUMENT_LENGTH ? `${argument.slice(0, ARGUMENT_LENGTH)}…` : argument;
}

/** A command by its name or its aliases, only where a command can start. */
function command(names: string, text: string, withArgument?: (argument: string) => string): Gloss {
  return {
    pattern: String.raw`(^\s*|[|;({&]\s*)(?:${names})(?![\w.:\\-])${withArgument ? ARGUMENT : ""}`,
    role: "do",
    lead: true,
    text: (match) => (withArgument && match[2] ? withArgument(shorten(match[2])) : text),
  };
}

export const POWERSHELL_GLOSSES: Gloss[] = [
  // Parts that the rules of the detector look for.
  {
    pattern: String.raw`Set-ExecutionPolicy(?:\s+\w+)?`,
    role: "do",
    text: "cambia la política de ejecución",
  },
  {
    pattern: String.raw`-e(?:c|n|nc[a-z]*)?\s+([a-z0-9+/=]{20,})`,
    role: "do",
    text: "corre algo escondido",
    encoded: true,
  },
  {
    pattern: String.raw`-(?:ep|exe?|exec[a-z]*)\s+bypass`,
    role: "how",
    text: "sin respetar la política de ejecución",
  },
  {
    pattern: String.raw`-(?:ep|exe?|exec[a-z]*)\s+unrestricted`,
    role: "how",
    text: "sin restricciones para correr scripts",
  },
  {
    pattern: String.raw`-(?:ep|exe?|exec[a-z]*)\s+remotesigned`,
    role: "how",
    text: "con permiso para scripts locales sin firma",
  },
  {
    pattern: String.raw`-W(?:in[a-z]*)?\s+(?:H(?:idden)?|1)\b`,
    role: "how",
    text: "sin mostrar la ventana",
  },
  { pattern: String.raw`-NonI[a-z]*`, role: "how", text: "sin hacer preguntas" },
  {
    pattern: String.raw`\bIEX\b|Invoke-Expression`,
    role: "do",
    text: "ejecuta un texto como si fuera código",
  },
  {
    pattern: String.raw`\(?New-Object\s+(?:System\.)?Net\.WebClient\)?`,
    role: "do",
    text: "crea un cliente web",
  },
  {
    pattern: String.raw`\.?DownloadString\w*${CALL}`,
    role: "do",
    text: "baja un texto de internet",
  },
  {
    pattern: String.raw`\.?DownloadFile\w*${CALL}`,
    role: "do",
    text: "baja un archivo de internet",
  },
  {
    pattern: String.raw`(?:System\.)?(?:Net\.)?WebClient\w*`,
    role: "do",
    text: "usa un cliente web",
  },
  {
    pattern: String.raw`(?:Invoke-WebRequest|Invoke-RestMethod|iwr|\birm\b|curl|wget)(?:\.exe)?(?:\s+(?:-Uri\s+)?["']?https?:\/\/([^\s"'/|;)]+)[^\s|;)]*)?`,
    role: "do",
    text: (match) => (match[1] ? `hace un pedido a ${shorten(match[1])}` : "hace un pedido web"),
  },
  {
    pattern: String.raw`System\.Net\.Http(?:\.\w+)?`,
    role: "do",
    text: "se conecta por HTTP",
  },
  {
    pattern: String.raw`Start-BitsTransfer`,
    role: "do",
    text: "transfiere un archivo con BITS",
  },
  { pattern: String.raw`FromBase64String`, role: "do", text: "decodifica Base64" },
  {
    pattern: String.raw`\[System\.Text\.Encoding\]::UTF8(?:\.Get\w+)?`,
    role: "do",
    text: "convierte entre bytes y texto",
  },
  { pattern: String.raw`base64`, role: "do", text: "usa Base64" },
  {
    pattern: String.raw`\[?(?:System\.)?Reflection\.Assembly\w*(?:\]?::Load\w*|\])?`,
    role: "do",
    text: "carga código .NET en memoria",
  },
  {
    pattern: String.raw`\[System\.Reflection[\w.]*\]?`,
    role: "do",
    text: "accede a partes internas de .NET",
  },
  {
    pattern: String.raw`Set-ItemProperty.*?HKLM[^\s"'|;]*|reg add(?:\s+[^\s"'|;]+)?|RegWrite`,
    role: "do",
    text: "escribe en el registro de Windows",
  },
  {
    pattern: String.raw`Expand-Archive`,
    role: "do",
    text: "descomprime un archivo",
  },
  {
    pattern: String.raw`(?:System\.)?IO\.Compression(?:\.\w+)?|GZipStream|DeflateStream`,
    role: "do",
    text: "comprime o descomprime datos",
  },
  {
    pattern: String.raw`'[a-z]'(?:\s*\+\s*'[a-z]')+`,
    role: "do",
    text: "arma un texto letra por letra",
  },
  {
    pattern: String.raw`[a-z0-9+/]{100,}={0,2}`,
    role: "do",
    text: "lleva un texto largo en Base64",
  },

  // Everyday commands: no rule looks for them.
  {
    pattern: String.raw`\b(?:powershell|pwsh)(?:\.exe)?(?![\w-])`,
    role: "do",
    text: "abre PowerShell",
  },
  { pattern: String.raw`-NoP(?:rofile)?\b`, role: "how", text: "sin cargar el perfil" },
  { pattern: String.raw`-WhatIf\b`, role: "how", text: "solo como simulacro" },
  { pattern: String.raw`-Recurse\b`, role: "how", text: "con todo lo de adentro" },
  command("Get-ChildItem|gci|ls|dir", "lista lo que hay en la carpeta", (path) => {
    return `lista lo que hay en ${path}`;
  }),
  command("Get-Content|gc|cat|type", "lee un archivo", (path) => `lee ${path}`),
  command("Get-Process|gps|ps", "lista los procesos", (name) => `busca el proceso ${name}`),
  command("Get-Service|gsv", "lista los servicios", (name) => `busca el servicio ${name}`),
  command("Get-ScheduledTask", "lista las tareas programadas"),
  command("Get-WinEvent|Get-EventLog", "lee los registros de eventos"),
  command("Get-NetTCPConnection|netstat", "lista las conexiones de red"),
  command("Get-LocalUser", "lista los usuarios locales"),
  command("Get-FileHash", "calcula el hash de un archivo", (path) => `calcula el hash de ${path}`),
  command("Get-Date", "da la fecha y la hora"),
  command("Get-Help|help|man", "muestra la ayuda"),
  command("whoami", "dice con qué usuario está abierta la sesión"),
  command("ipconfig|Get-NetIPAddress", "muestra la configuración de red"),
  command("Test-Connection|ping", "prueba la conexión", (host) => `prueba la conexión con ${host}`),
  command("Set-Location|cd", "cambia de carpeta", (path) => `va a ${path}`),
  command("Start-Process|saps|start", "abre un programa", (path) => `abre ${path}`),
  command("Stop-Process|kill", "cierra un proceso"),
  command("Copy-Item|copy|cp", "copia un archivo", (path) => `copia ${path}`),
  command("Move-Item|move|mv", "mueve un archivo", (path) => `mueve ${path}`),
  command("Remove-Item|del|rm", "borra un archivo", (path) => `borra ${path}`),
  command("Write-Output|Write-Host|echo", "escribe un texto", (text) => `escribe ${text}`),
  command("Out-File|Set-Content|Add-Content", "guarda en un archivo", (path) => {
    return `guarda en ${path}`;
  }),
  command("Sort-Object|sort", "ordena", (property) => {
    return `ordena por ${property.toLowerCase() === "length" ? "tamaño" : property}`;
  }),
  command("Where-Object|where", "se queda con lo que cumple una condición"),
  command("Select-Object|select", "elige qué mostrar"),
  command("Select-String|sls", "busca un texto"),
];
