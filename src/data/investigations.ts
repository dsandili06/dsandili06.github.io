import type { Investigation } from "@/types";

const CD_BASE = "https://github.com/dsandili06/Artifakt-Labs/blob/main/Writeups/CyberDefenders/";
const BTLO_BASE =
  "https://github.com/dsandili06/Artifakt-Labs/blob/main/Writeups/BlueTeamLabsOnline/";

export const INVESTIGATIONS: Investigation[] = [
  {
    id: "LAB_001",
    title: "FakeGPT",
    slug: "fakegpt",
    platform: "CyberDefenders",
    summary:
      "Una extensión que se hacía pasar por ChatGPT robaba credenciales de Facebook y registraba lo que se tecleaba. Mandaba todo cifrado dentro de la URL de una imagen.",
    categories: ["Malware Analysis"],
    proof: {
      before: "Una extensión ",
      wrong: "de ChatGPT",
      right: "que robaba contraseñas de Facebook",
      after: ".",
    },
    href: CD_BASE + "FakeGPT.md",
    visual: {
      src: "/investigations/fakegpt-exfiltracion.webp",
      alt: "Código de la extensión: cifra los datos con AES y los envía al servidor del atacante en la dirección de una imagen",
      caption:
        "Código de app.js: la función sendToServer envía los datos robados como si pidiera una imagen.",
      width: 960,
      height: 532,
      evidence: { left: 5.1, top: 45.5, width: 93.3, height: 16.2 },
    },
  },
  {
    id: "LAB_002",
    title: "3CX Supply Chain",
    slug: "3cx-supply-chain",
    platform: "CyberDefenders",
    summary:
      "El instalador oficial de 3CX venía comprometido: traía dos DLL maliciosas, ffmpeg.dll y d3dcompiler_47.dll. Los reportes consultados atribuyen el ataque a Lazarus.",
    categories: ["Threat Intel"],
    proof: {
      before: "El instalador oficial de 3CX",
      right: " con dos DLL maliciosas",
      after: ".",
    },
    href: CD_BASE + "3CX-Supply%20Chain.md",
  },
  {
    id: "LAB_003",
    title: "Insider",
    slug: "insider",
    platform: "CyberDefenders",
    summary:
      "El historial de Bash y los archivos de una Kali muestran qué hizo la empleada investigada: bajó Mimikatz, revisó una imagen con binwalk y escribió un script para mirar la red.",
    categories: ["Endpoint Forensics"],
    proof: { before: "La PC de una empleada", right: " con Kali y Mimikatz", after: "." },
    href: CD_BASE + "Insider.md",
  },
  {
    id: "LAB_004",
    title: "Kraken Keylogger",
    slug: "kraken-keylogger",
    platform: "CyberDefenders",
    summary:
      "Un ZIP enviado por Telegram traía un LNK malicioso. Greenshot lo volvía a ejecutar con cada captura de pantalla, y por AnyDesk salieron unos 2,9 GB.",
    categories: ["Endpoint Forensics"],
    proof: {
      before: "Un ZIP con ",
      wrong: "una prueba del trabajo",
      right: "un LNK malicioso",
      after: ".",
    },
    href: CD_BASE + "KrakenKeylogger.md",
  },
  {
    id: "LAB_005",
    title: "Silent Breach",
    slug: "silent-breach",
    platform: "CyberDefenders",
    summary:
      "IMF-Info.pdf.exe, descargado con Edge, escondía un script de PowerShell que cifraba dos archivos puntuales. La contraseña estaba en el código y permitió recuperarlos.",
    categories: ["Endpoint Forensics"],
    proof: {
      before: "Un ",
      wrong: "PDF de la IMF",
      right: "ejecutable que cifraba archivos",
      after: ".",
    },
    href: CD_BASE + "Silent%20Breach.md",
  },
  {
    id: "LAB_006",
    title: "Lockdown",
    slug: "lockdown",
    platform: "CyberDefenders",
    summary:
      "El atacante subió shell.aspx por SMB a un servidor IIS, abrió una reverse shell por el puerto 4443 y dejó un ejecutable en la carpeta de inicio. La muestra era AgentTesla.",
    categories: ["Network Forensics", "Endpoint Forensics"],
    proof: {
      before: "updatenow.exe, ",
      wrong: "una actualización",
      right: "AgentTesla",
      after: ".",
    },
    href: CD_BASE + "Lockdown.md",
  },
  {
    id: "LAB_007",
    title: "Oski",
    slug: "oski",
    platform: "CyberDefenders",
    summary:
      "Un stealer (Stealc, según Any.Run) que roba las contraseñas guardadas en el navegador y las manda a su servidor. Cinco segundos después se borra, junto con las DLL de ProgramData.",
    categories: ["Threat Intel"],
    proof: {
      before: "Un PowerPoint con ",
      wrong: "un pedido urgente",
      right: "Stealc, que roba contraseñas",
      after: ".",
    },
    href: CD_BASE + "Oski.md",
  },
  {
    id: "LAB_008",
    title: "PsExec Hunt",
    slug: "psexec-hunt",
    platform: "CyberDefenders",
    summary:
      "Con la cuenta ssales, el atacante usó PsExec para pasar a Sales-PC y después apuntó a Marketing-PC. El tráfico SMB2 muestra el servicio instalado en ADMIN$.",
    categories: ["Network Forensics"],
    proof: {
      before: "Una conexión de ",
      wrong: "ssales",
      right: "un atacante",
      after: " por PsExec.",
    },
    href: CD_BASE + "PsExec-Hunt.md",
  },
  {
    id: "LAB_009",
    title: "RamnIt",
    slug: "ramnit",
    platform: "CyberDefenders",
    summary:
      "ChromeSetup.exe seguía activo en memoria, algo que un instalador real no hace. Se conectaba a una IP de Hong Kong. Según el lab, es Ramnit.",
    categories: ["Endpoint Forensics"],
    proof: { before: "El instalador de ", wrong: "Chrome", right: "Ramnit", after: "." },
    href: CD_BASE + "RamnIt.md",
  },
  {
    id: "LAB_010",
    title: "Red Stealer",
    slug: "red-stealer",
    platform: "CyberDefenders",
    summary:
      "wextract.exe era RedLine Stealer. A partir del hash aparecen la familia, su alias RecordStealer y la DLL que usa para escalar privilegios.",
    categories: ["Threat Intel"],
    proof: {
      before: "Un ejecutable ",
      wrong: "sospechoso",
      right: "de RedLine Stealer",
      after: ".",
    },
    href: CD_BASE + "Red%20Stealer.md",
  },
  {
    id: "LAB_011",
    title: "Web Investigation",
    slug: "web-investigation",
    platform: "CyberDefenders",
    summary:
      "Una inyección SQL en search.php expuso la tabla de clientes. Después el atacante encontró /admin/ con GoBuster, entró con credenciales válidas y subió un archivo PHP.",
    categories: ["Network Forensics"],
    proof: {
      before: "Una búsqueda de ",
      wrong: "libros",
      right: "la tabla de clientes",
      after: ".",
    },
    href: CD_BASE + "Web%20Investigation.md",
  },
  {
    id: "LAB_012",
    title: "Brave",
    slug: "brave",
    platform: "CyberDefenders",
    summary:
      "La memoria de un Windows sospechoso guardaba diez conexiones activas, una de Chrome hacia ProtonMail. UserAssist mostró además cuatro horas de uso de Brave.",
    categories: ["Endpoint Forensics"],
    proof: {
      before: "La memoria de un Windows",
      right: " con una conexión a ProtonMail",
      after: ".",
    },
    href: CD_BASE + "Brave.md",
  },
  {
    id: "LAB_013",
    title: "SysInternals",
    slug: "sysinternals",
    platform: "CyberDefenders",
    summary:
      "Un SysInternals.exe falso dejó vmtoolsIO.exe en Windows y lo instaló como servicio con nombre de VMware para sobrevivir a los reinicios.",
    categories: ["Endpoint Forensics"],
    proof: {
      before: "SysInternals.exe, ",
      wrong: "una herramienta legítima",
      right: "malware de la familia Rozena",
      after: ".",
    },
    href: CD_BASE + "SysInternals.md",
  },
  {
    id: "LAB_014",
    title: "TheCrime",
    slug: "thecrime",
    platform: "CyberDefenders",
    summary:
      "El teléfono de una persona desaparecida guardaba una amenaza por una deuda de 250.000 libras egipcias, un pasaje a Las Vegas y un encuentro acordado por Discord.",
    categories: ["Android Forensics"],
    proof: {
      before: "Una persona desaparecida",
      right: " que debía 250.000 libras egipcias",
      after: ".",
    },
    href: CD_BASE + "TheCrime.md",
  },
  {
    id: "LAB_015",
    title: "WebStrike",
    slug: "webstrike",
    platform: "CyberDefenders",
    summary:
      "El sitio rechazó image.php, pero aceptó image.jpg.php. Esa webshell abrió una conexión al puerto 8080 del atacante, que después fue por /etc/passwd.",
    categories: ["Network Forensics"],
    proof: { before: "La foto de una reseña: image.jpg", right: ".php", after: "" },
    href: CD_BASE + "WebStrike.md",
  },
  {
    id: "LAB_016",
    title: "BlackEnergy",
    slug: "blackenergy",
    platform: "CyberDefenders",
    summary:
      "En la memoria de una máquina con BlackEnergy v2, rootkit.exe abrió un cmd y se cerró en el mismo segundo. Un svchost.exe tenía un ejecutable inyectado y el archivo str.sys abierto.",
    categories: ["Endpoint Forensics"],
    proof: {
      before: "Un svchost.exe",
      right: " con un ejecutable inyectado",
      after: ".",
    },
    href: CD_BASE + "BlackEnergy.md",
  },
  {
    id: "LAB_017",
    title: "Tomcat Takeover",
    slug: "tomcat-takeover",
    platform: "CyberDefenders",
    summary:
      "El atacante escaneó el servidor, encontró el panel de Tomcat y entró con admin:tomcat. Subió JXQOZY.war para abrir una reverse shell y dejó un cron para volver a conectarse.",
    categories: ["Network Forensics"],
    proof: {
      before: "JXQOZY.war, ",
      wrong: "una aplicación web",
      right: "una reverse shell",
      after: ".",
    },
    href: CD_BASE + "Tomcat%20Takeover.md",
  },
  {
    id: "LAB_018",
    title: "Meta",
    slug: "meta",
    platform: "Blue Team Labs Online",
    summary:
      "Un prófugo publicó dos fotos y dijo que nunca lo iban a atrapar. Los metadatos dieron la cámara y la fecha. La ciudad, Katmandú, salió de buscar la imagen en Google.",
    categories: ["Forensics"],
    proof: {
      before: "La ciudad salió de ",
      wrong: "los metadatos",
      right: "buscar la foto en Google",
      after: ".",
    },
    href: BTLO_BASE + "Meta.md",
  },
];

/** Shown on the home page: one per kind of evidence. The first one leads. */
export const FEATURED_INVESTIGATIONS = ["LAB_001", "LAB_012", "LAB_003", "LAB_006", "LAB_015"]
  .map((id) => INVESTIGATIONS.find((i) => i.id === id))
  .filter((i): i is Investigation => Boolean(i));
