import type { ScriptProject, TimelineProject } from "@/types";

const REPOSITORY = "https://github.com/dsandili06/BlueTeam-Scripts";
const source = (path: string) => `${REPOSITORY}/blob/main/${path}`;

/** Public scripts. ti-pot is private and has its own section and case study. */
export const BLUETEAM_SCRIPTS: ScriptProject = {
  title: "BlueTeam-Scripts",
  description:
    "12 scripts en Python y PowerShell para triage de endpoints, análisis de logs y detección de persistencia.",
  href: REPOSITORY,
  detector: {
    name: "suspicious_powershell_detector.py",
    href: source("log-analysis/suspicious_powershell_detector.py"),
  },
  // In the order of an investigation: the computer first, and then what was found in it.
  scripts: [
    {
      question: "¿Quién entró?",
      name: "event_log_parser.py",
      answer:
        "Lee los registros de eventos de Windows, de un archivo o en vivo, y se queda con los que le pidas: accesos, privilegios, procesos creados, tareas o cuentas nuevas.",
      command: "python event_log_parser.py --file Security.evtx --eventid 4624 4625",
      output: ["4624  Logon exitoso", "4625  Logon fallido"],
      href: source("log-analysis/event_log_parser.py"),
    },
    {
      question: "¿Qué está corriendo?",
      name: "process_checker.ps1",
      answer:
        "Lista los procesos, comprueba su firma digital y muestra sus conexiones de red. Marca los que no tienen una firma válida.",
      command: String.raw`.\process_checker.ps1`,
      output: ["Procesos totales", "Procesos sospechosos", "Conexiones activas"],
      href: source("endpoint-triage/process_checker.ps1"),
    },
    {
      question: "¿De dónde salió esta DLL?",
      name: "dll_checker.ps1",
      answer:
        "Recorre las DLL que cargó cada proceso y marca las que no tienen una firma válida o están en carpetas como Temp, AppData o Descargas.",
      command: String.raw`.\dll_checker.ps1 -ProcessName svchost`,
      output: ["DLLs escaneadas", "DLLs sospechosas"],
      href: source("endpoint-triage/dll_checker.ps1"),
    },
    {
      question: "¿Qué arranca solo?",
      name: "autoruns_analyzer.ps1",
      answer:
        "Revisa las Run keys del registro, las tareas programadas y los servicios, y marca las entradas sospechosas.",
      command: String.raw`.\autoruns_analyzer.ps1`,
      output: ["Run Keys totales", "Tareas programadas", "Servicios analizados"],
      href: source("endpoint-triage/autoruns_analyzer.ps1"),
    },
    {
      question: "¿Qué cuentas hay?",
      name: "user_enumerator.py",
      answer:
        "Lista los usuarios locales en Windows o en Linux y señala los que tienen privilegios.",
      command: "python user_enumerator.py",
      output: ["Usuarios encontrados", "[PRIVILEGIADO]"],
      href: source("host-enumeration/user_enumerator.py"),
    },
    {
      question: "¿Qué archivos aparecieron?",
      name: "file_enumerator.py",
      answer:
        "Busca archivos por extensión, por carpeta o por los días que pasaron desde que cambiaron. Si se lo pedís, calcula el MD5 de cada uno.",
      command: String.raw`python file_enumerator.py --path C:\Temp --all-suspicious`,
      output: ["Archivos encontrados", "[RUTA SOSPECHOSA]"],
      href: source("host-enumeration/file_enumerator.py"),
    },
    {
      question: "¿Qué puertos responden?",
      name: "port_scanner.py",
      answer:
        "Prueba los puertos TCP de un equipo, dice qué servicio suele usar cada uno de los que están abiertos y marca los riesgosos.",
      command: "python port_scanner.py --target 192.168.1.10",
      output: ["Puertos abiertos", "[OPEN]", "[!] RIESGOSO"],
      href: source("host-enumeration/port_scanner.py"),
    },
    {
      question: "¿Ya denunciaron esta IP?",
      name: "ip_lookup.py",
      answer:
        "Le pregunta a AbuseIPDB por el puntaje de abuso, el país, el proveedor, los reportes que recibió y si es un nodo de Tor.",
      command: "python ip_lookup.py --ip 1.2.3.4",
      output: ["Resultado", "ISP", "Reportes", "Tor node"],
      href: source("threat-intel/ip_lookup.py"),
    },
    {
      question: "¿Alguien conoce este hash?",
      name: "hash_checker.py",
      answer:
        "Le pregunta a VirusTotal cuántos antivirus lo detectan. Si le das un archivo, calcula el SHA256 y consulta solo el hash.",
      command: "python hash_checker.py --scan archivo.exe",
      output: ["Resultado", "Detecciones", "Nombre", "Tipo"],
      href: source("threat-intel/hash_checker.py"),
    },
    {
      question: "¿Y este dominio?",
      name: "domain_checker.py",
      answer:
        "Le pregunta a VirusTotal por las detecciones, la reputación, el registrador, la fecha de creación y las categorías.",
      command: "python domain_checker.py --domain evil.example.com",
      output: ["Dominio", "Resultado", "Detecciones", "Registrador"],
      href: source("threat-intel/domain_checker.py"),
    },
    {
      question: "¿Y esta URL?",
      name: "url_checker.py",
      answer:
        "Le pregunta a VirusTotal por las detecciones, a qué dirección lleva al final, el título de la página y las categorías.",
      command: "python url_checker.py --file urls.txt --json",
      output: ["URL", "Resultado", "Detecciones", "URL final"],
      href: source("threat-intel/url_checker.py"),
    },
  ],
};

/** Its images are what the tool exports for the case of the writeup, with the dark theme. */
export const TIMELINE_DRAWER: TimelineProject = {
  title: "TimelineDrawer",
  heading: "TimelineDrawer organiza una investigación paso a paso",
  description:
    "Sirve para una investigación o un lab. Cargo las preguntas y en cada una anoto los pasos, el comando, la captura y la respuesta. Con eso se va armando el writeup.",
  href: "https://github.com/dsandili06/TimelineDrawer",
  writeup: "tomcat-takeover",
  editor: {
    landscape: { src: "/timelinedrawer/lab-landscape", width: 2560, height: 1600 },
    portrait: { src: "/timelinedrawer/lab-portrait", width: 1018, height: 1068 },
    alt: "Editor de TimelineDrawer con las preguntas de Tomcat Takeover y sus respuestas. La tercera está abierta, con sus pasos, el filtro de Wireshark y la captura.",
  },
  timeline:
    "Con lo que encontré también dibuja la línea de tiempo del ataque, con forma de huella. Lo rojo es el equipo en manos del atacante.",
  seconds: 8.45,
  images: {
    landscape: { src: "/timelinedrawer/tomcat-takeover-landscape", width: 1200, height: 627 },
    portrait: { src: "/timelinedrawer/tomcat-takeover-portrait", width: 1080, height: 1350 },
  },
  alt: "Línea de tiempo de Tomcat Takeover, el 10 de septiembre de 2023 en UTC. 18:18:54, escaneo de puertos. 18:19:34, enumera directorios. 18:19:57, encuentra el panel. 18:20:25, entra al panel. 18:22:15, sube un WAR malicioso. 18:22:24, reverse shell como root: desde acá el servidor está comprometido. 18:23:49, deja un cron. 18:25:01, el cron se conecta.",
};

/** Public repository of the writeups. */
export const ARTIFAKT_LABS_URL = "https://github.com/dsandili06/Artifakt-Labs";
