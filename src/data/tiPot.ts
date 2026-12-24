import type { CaseStudy } from "../types";

/**
 * ti-pot case study. The source repository is private, so the portfolio
 * describes the project here instead of linking to GitHub.
 * Relative imports only: the build-time prerender loads this file.
 */
const IMG = "/projects/ti-pot";

const TRAPS_INTRO =
  "Cinco servicios que imitan los objetivos que buscan bots y scanners. Ninguno ejecuta lo que recibe.";
const EXPORTS_INTRO = "La salida está pensada para el equipo y para el firewall.";

/** Calls to Bedrock with the decoy key, by origin. */
export const BEDROCK_CALLS = [1104, 98] as const;

export const TI_POT: CaseStudy = {
  slug: "ti-pot",
  title: "ti-pot",
  summary:
    "Honeypot propio expuesto a internet. Atrae ataques reales sobre SSH, Telnet, Redis, Docker API y HTTP, los clasifica con MITRE ATT&CK y los convierte en indicadores para bloquear o compartir.",
  facts: [
    { label: "Enfoque", value: "Detección y threat intelligence" },
    { label: "Superficie expuesta", value: "SSH · Telnet · Redis · Docker API · HTTP" },
    { label: "Marco", value: "MITRE ATT&CK, 44 técnicas" },
    { label: "Estado", value: "Con tráfico real desde nov. 2026" },
  ],
  hero: {
    src: `${IMG}/live-map-globe-dark.webp`,
    alt: "Dashboard de ti-pot: globo 3D con los ataques en vivo dirigidos al honeypot",
    caption: "Vista en vivo: origen de los ataques y feed de eventos.",
    width: 1440,
    height: 900,
  },
  highlights: [
    {
      term: "Proxy SOCKS",
      detail:
        "Una campaña atacó por Redis y por Docker a la vez para usar la víctima como nodo de una red de proxies.",
    },
    {
      term: "Escape al host",
      detail:
        "Un ataque vía Docker que coincide con la campaña de cryptojacking Kiss-a-dog. ti-pot decodificó la descarga oculta.",
    },
    {
      term: "Mirai",
      detail:
        "Variantes que parten la IP de su servidor de control en cuatro argumentos para esquivar extractores.",
    },
    {
      term: "Key de AWS",
      detail:
        "Bots que leyeron el /.env falso y, minutos después, probaron la key en 16 regiones. Todo denegado.",
    },
  ],
  sections: [
    {
      id: "problema",
      title: "El problema",
      paragraphs: [
        "La mayoría de los honeypots se quedan en el log. Para un SOC, lo útil viene después: qué ejecutó el atacante, si es la misma campaña que ayer, qué indicadores se pueden bloquear sin riesgo y qué se le puede pasar al equipo.",
        "ti-pot responde esas cuatro preguntas.",
      ],
    },
    {
      id: "estado",
      title: "Estado",
      paragraphs: [
        "Desde fines de noviembre de 2026 recibe tráfico real de internet: miles de eventos por día (entre 10.000 y 20.000 en diciembre, en su mayoría botnets por Telnet). Las reglas de detección y la calibración del riesgo se ajustan con esos datos.",
      ],
      bulletsTitle: "Próximos pasos",
      bullets: [
        "Evaluar el clasificador con datos reales y publicar lo aprendido.",
        "Claves de ingesta por sensor o mTLS.",
        "Autenticación multiusuario, RBAC y log de auditoría.",
      ],
    },
  ],
  plan: {
    title: "Cómo funciona",
    findings: [
      {
        id: "proxy-socks",
        label: "Proxy SOCKS",
        title: "Proxy SOCKS",
        paragraphs: [
          "Una campaña que atacó por Redis y por Docker a la vez para instalar un proxy SOCKS persistente (no un minero): usa la víctima como nodo de una red de proxies.",
        ],
        path: ["internet", "anti-deteccion", "redis", "docker", "deteccion"],
      },
      {
        id: "escape-al-host",
        label: "Escape al host",
        title: "Escape al host",
        paragraphs: [
          'Escape al host vía Docker que coincide con la campaña de cryptojacking conocida públicamente como "Kiss-a-dog": monta el disco del host, escribe un cron, y esconde la descarga en base64 y con barras invertidas en el dominio. ti-pot decodifica ambos y extrae los indicadores.',
        ],
        path: ["internet", "anti-deteccion", "docker", "deteccion", "intercambio", "bloqueo"],
      },
      {
        id: "mirai",
        label: "Mirai",
        title: "Mirai",
        paragraphs: [
          "Variantes de Mirai que pasan la IP de su servidor de control como cuatro argumentos sueltos (./bot 1 2 3 4 puerto) para esquivar extractores; ti-pot la reconstruye.",
        ],
        path: ["internet", "anti-deteccion", "ssh-telnet", "deteccion", "intercambio", "bloqueo"],
      },
      {
        id: "key-de-aws",
        label: "Key de AWS",
        title: "Key de AWS",
        paragraphs: [
          "Bots que, minutos después de leer el /.env falso, prueban la key de AWS en 16 regiones buscando cuentas para mandar spam por SES, y uno que intentó crear un usuario IAM para persistir. Todo denegado.",
        ],
        path: ["internet", "anti-deteccion", "http", "cebos", "deteccion"],
      },
      {
        id: "llmjacking",
        label: "LLMjacking",
        title: "LLMjacking",
        paragraphs: [
          "Dos orígenes probaron la key señuelo para usar modelos de IA a costa de otro: cerca de 1.200 llamadas a Amazon Bedrock en 16 regiones. Ninguna llegó a un modelo.",
        ],
        // Only the use of the key was seen, not which sensor it was taken from.
        path: ["cebos", "deteccion"],
      },
      {
        id: "toma-de-redis",
        label: "Toma de Redis",
        title: "Toma de Redis",
        paragraphs: [
          "Borró la base, escribió una tarea cron, se declaró réplica de su propio servidor para recibir un módulo malicioso, intentó cargarlo 7 veces y borró sus rastros. El patrón coincide con el gusano P2PInfect; no está confirmado, porque ti-pot no descarga el binario.",
        ],
        path: ["internet", "anti-deteccion", "redis", "deteccion"],
      },
      {
        id: "detector",
        label: "Detector",
        title: "Detector de honeypots",
        paragraphs: [
          "Siete orígenes corrieron por SSH el mismo script, con 25 pruebas para descubrir honeypots. El shell falso contestó un error que bash no tiene, y en las sesiones revisadas el atacante se desconectó poco después.",
          "Reproduje el script en local, encontré seis diferencias con un Ubuntu real y las corregí. Un test controla que un script así reciba respuestas coherentes.",
        ],
        path: ["internet", "anti-deteccion", "ssh-telnet", "deteccion"],
      },
    ],
    pieces: [
      {
        id: "anti-deteccion",
        label: "Anti-detección",
        title: "Anti-detección",
        intro:
          "Muchos bots prueban si están en un honeypot antes de atacar. Si lo detectan, se van y no dejan nada para analizar.",
        paragraphs: [
          "Un bot real detectó la versión anterior con estas pruebas y se fue sin atacar; ahora las pasa.",
        ],
        items: [
          {
            term: "Shell creíble",
            detail:
              "Responde bien a las pruebas que usan los bots reales: aritmética de shell, parámetros posicionales, funciones, lectura del binario ELF, /proc consistente con ps y uptime de semanas.",
          },
          {
            term: "SSH idéntico por fuera",
            detail:
              "Mismo orden de algoritmos que OpenSSH 8.9p1 de Ubuntu 22.04, tres claves de host (RSA, ECDSA, ed25519), demora real tras un login fallido, corte a los 6 intentos y rechazo de credenciales aleatorias, que los bots usan para detectar honeypots que aceptan cualquier cosa.",
          },
          {
            term: "Telnet de BusyBox",
            detail: "Misma negociación inicial que el telnetd de un dispositivo IoT real.",
          },
        ],
        outro:
          "Lo que exigiría ejecutar código o conectarse a internet, como que el servidor del atacante reciba la descarga, sigue siendo detectable a propósito.",
        path: ["internet", "anti-deteccion"],
      },
      {
        id: "redis",
        label: "Redis",
        title: "Redis abierto",
        intro: TRAPS_INTRO,
        paragraphs: [
          "Instancia sin autenticación que registra los abusos típicos: cron, authorized_keys, replicación y carga de módulos.",
        ],
        path: ["internet", "anti-deteccion", "redis", "deteccion"],
      },
      {
        id: "docker",
        label: "Docker",
        title: "Docker Engine API",
        intro: TRAPS_INTRO,
        paragraphs: [
          "Daemon expuesto que registra los contenedores de cryptojacking: montajes del host, modo privilegiado y comandos de mineros o descargadores. Ya capturó campañas reales.",
        ],
        path: ["internet", "anti-deteccion", "docker", "deteccion"],
      },
      {
        id: "ssh-telnet",
        label: "SSH y Telnet",
        title: "SSH y Telnet",
        intro: TRAPS_INTRO,
        paragraphs: [
          "Shell de Ubuntu emulada en memoria, con más de 200 comandos. Corre control de flujo real (loops, case, funciones, here-docs) y un awk completo, todo emulado y con límites de tiempo y pasos. Registra cada intento de login y cada comando; wget y curl simulan la descarga sin conectarse.",
        ],
        path: ["internet", "anti-deteccion", "ssh-telnet", "deteccion"],
      },
      {
        id: "http",
        label: "HTTP",
        title: "HTTP",
        intro: TRAPS_INTRO,
        paragraphs: [
          "Logins señuelo, archivos sensibles falsos (/.env, /.git/config) y páginas que imitan FortiGate, Confluence, Citrix y otros productos para atraer exploits.",
        ],
        path: ["internet", "anti-deteccion", "http", "deteccion"],
      },
      {
        id: "cebos",
        label: "Cebos",
        title: "Cebos",
        items: [
          {
            term: "Honeyfiles",
            detail:
              "Credenciales cebo únicas por sesión. Si el atacante las reutiliza, el evento se vincula con la sesión donde las leyó.",
          },
          {
            term: "Honeytokens de AWS",
            detail:
              "Keys de AWS reales que no permiten nada, plantadas como cebo. Si alguien las usa, CloudTrail dispara una alerta y el dashboard vincula a quien se llevó la key con quien la usó, aunque sean IPs distintas.",
          },
          {
            term: "Cebo para agentes de IA (experimento)",
            detail:
              "Notas que solo un agente basado en LLM seguiría, para medir cuántas intrusiones están guiadas por IA. Todavía sin hits.",
          },
        ],
        path: ["ssh-telnet", "http", "cebos", "deteccion"],
      },
      {
        id: "contencion",
        label: "Contención",
        title: "Contención",
        intro: "Un honeypot expuesto no puede convertirse en un punto de entrada.",
        items: [
          {
            term: "Sin ejecución",
            detail:
              "La shell es una emulación: nunca ejecuta, descarga ni se conecta a nada que envíe el atacante.",
          },
          {
            term: "Aislamiento",
            detail:
              "Contenedores sin root, con filesystem de solo lectura, sin capabilities y con límites de recursos.",
          },
          {
            term: "Segmentación",
            detail:
              "Los sensores y el SOC corren en instancias separadas. Cada sensor solo puede hablar con el collector: el firewall le bloquea internet y el servicio de metadata de AWS.",
          },
          {
            term: "Privado por defecto",
            detail:
              "Todo escucha en localhost y ninguna consulta externa sale de la máquina hasta que se habilita.",
          },
          {
            term: "Payloads inertes",
            detail:
              "El dashboard exige token y muestra lo que envía el atacante como texto plano, sin interpretarlo.",
          },
        ],
        path: ["contencion"],
      },
      {
        id: "deteccion",
        label: "Detección",
        title: "Detección",
        intro: "Todo lo capturado se clasifica con reglas deterministas que se pueden auditar.",
        items: [
          {
            term: "MITRE ATT&CK",
            detail:
              "44 técnicas, de Reconnaissance a Impact, incluidas escalada de privilegios, movimiento lateral y chequeos anti-honeypot.",
          },
          {
            term: "Explotación de CVEs",
            detail:
              "Unos 30 CVEs reconocidos por firmas pasivas: Log4Shell, Spring4Shell, FortiOS, BIG-IP, Citrix, Ivanti, PAN-OS y más.",
          },
          {
            term: "Payloads ofuscados",
            detail:
              "Decodificación estática de base64, hex, escapes y gzip hasta 4 capas, sin ejecutar nada.",
          },
          {
            term: "Riesgo por IP",
            detail:
              "Score de 0 a 100 según la etapa más avanzada de la cadena de ataque, con el desglose visible en cada investigación.",
          },
          {
            term: "Campañas",
            detail:
              "Las sesiones que repiten el mismo playbook de comandos o el mismo set de rutas HTTP se agrupan en una campaña.",
          },
          {
            term: "Fingerprints de clientes",
            detail:
              "HASSH de cada cliente SSH para reconocer la misma herramienta detrás de distintas IPs.",
          },
        ],
        path: ["redis", "docker", "ssh-telnet", "http", "cebos", "deteccion"],
      },
      {
        id: "enriquecimiento",
        label: "Enriquecimiento",
        title: "Enriquecimiento",
        paragraphs: [
          "Offline por defecto. Opcional con AbuseIPDB, GreyNoise, Shodan InternetDB, feeds públicos y abuse.ch.",
        ],
        path: ["enriquecimiento", "deteccion"],
      },
      {
        id: "intercambio",
        label: "Intercambio",
        title: "Intercambio",
        intro: EXPORTS_INTRO,
        paragraphs: [
          "Exportación a STIX 2.1, MISP y capas de ATT&CK Navigator, por campaña, familia de malware o búsqueda.",
        ],
        path: ["deteccion", "intercambio"],
      },
      {
        id: "bloqueo",
        label: "Bloqueo",
        title: "Bloqueo",
        intro: EXPORTS_INTRO,
        paragraphs: [
          "Blocklists para ipset y nftables con solo direcciones públicas. El riesgo decae con el tiempo, así que las IPs inactivas salen de la lista.",
        ],
        path: ["deteccion", "bloqueo"],
      },
      {
        id: "reporte",
        label: "Reporte diario",
        title: "Reporte diario",
        intro: EXPORTS_INTRO,
        paragraphs: ["Resumen con contraseñas enmascaradas y URLs defanged."],
        path: ["deteccion", "reporte"],
      },
    ],
  },
  gallery: [
    {
      src: `${IMG}/attackers-campaigns-dark.webp`,
      alt: "Vista Attackers: IPs de origen ordenadas por riesgo y campañas que comparten comandos",
      caption: "IPs de origen ordenadas por riesgo y campañas que comparten playbook.",
      width: 1440,
      height: 900,
    },
    {
      src: `${IMG}/activity-attack-matrix-dark.webp`,
      alt: "Vista Activity: volumen por hora y matriz MITRE ATT&CK en orden de kill chain",
      caption: "Volumen por hora y matriz ATT&CK en orden de kill chain.",
      width: 1440,
      height: 1213,
    },
    {
      src: `${IMG}/intel-exports-light.webp`,
      alt: "Vista Intel: ranking de credenciales, indicadores y exportaciones STIX, MISP y Navigator",
      caption: "Credenciales más usadas, indicadores y exportaciones.",
      width: 1600,
      height: 900,
    },
    {
      src: `${IMG}/live-map-flat-dark.webp`,
      alt: "Mapa plano con burbujas por país y tooltip con IPs, eventos y peor riesgo",
      caption: "Mapa de origen con detalle por país.",
      width: 1440,
      height: 900,
    },
  ],
  galleryNote:
    "Las capturas usan tráfico sintético del simulador incluido: todas las IPs son direcciones de documentación (RFC 5737). No se muestran datos reales de atacantes.",
};
