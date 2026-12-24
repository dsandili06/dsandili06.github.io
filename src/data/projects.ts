import type { ScriptProject } from "@/types";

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
  scripts: [
    {
      name: "event_log_parser.py",
      desc: "Lee Security.evtx: logons (4624/4625), privilegios (4672) y procesos (4688)",
      href: source("log-analysis/event_log_parser.py"),
    },
    {
      name: "autoruns_analyzer.ps1",
      desc: "Enumera persistencia: Run keys, servicios y tareas programadas",
      href: source("endpoint-triage/autoruns_analyzer.ps1"),
    },
    {
      name: "dll_checker.ps1",
      desc: "Revisa las DLL cargadas por cada proceso para detectar hijacking y side-loading",
      href: source("endpoint-triage/dll_checker.ps1"),
    },
  ],
};

/** Public repository of the writeups. */
export const ARTIFAKT_LABS_URL = "https://github.com/dsandili06/Artifakt-Labs";
