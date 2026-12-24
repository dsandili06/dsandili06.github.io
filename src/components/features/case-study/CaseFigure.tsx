import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { BEDROCK_CALLS } from "@/data/tiPot";
import { playWhenSeen } from "@/hooks/playWhenSeen";

/** Amber is what the attacker does, blue what ti-pot does, and red where it is cut. */
const STROKE = {
  attack: "stroke-[var(--accent-amber)]",
  sensor: "stroke-[var(--accent)]",
  stop: "stroke-[var(--accent-error)]",
  quiet: "stroke-[var(--muted-foreground)] opacity-45",
};
type Tone = keyof typeof STROKE;

/** Seconds from the start of the drawing until the piece appears. */
type At = { at?: number };
const wait = (at = 0) => ({ "--at": `${at}s` }) as CSSProperties;

function Line({
  d,
  tone = "attack",
  width = 2,
  at,
}: At & { d: string; tone?: Tone; width?: number }) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeWidth={width}
      className={`trace-line fill-none ${STROKE[tone]}`}
      style={wait(at)}
    />
  );
}

/** Points in a row, as a line of round dashes that are almost empty. */
function Points({ d, step, size, at }: At & { d: string; step: number; size: number }) {
  return (
    <path
      d={d}
      strokeWidth={size}
      strokeLinecap="round"
      strokeDasharray={`0.01 ${step - 0.01}`}
      className={`trace-mark fill-none ${STROKE.attack}`}
      style={wait(at)}
    />
  );
}

function Dot({ x, y, r = 6, at }: At & { x: number; y: number; r?: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      className="trace-mark fill-[var(--accent-amber)]"
      style={wait(at)}
    />
  );
}

type BoxProps = At & { x: number; y: number; w: number; h: number; tone?: Tone };
function Box({ x, y, w, h, tone = "quiet", at }: BoxProps) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={2}
      strokeWidth={2}
      className={`trace-mark fill-none ${STROKE[tone]}`}
      style={wait(at)}
    />
  );
}

type LabelProps = At & {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
  mono?: boolean;
};
function Label({ x, y, children, anchor, muted, mono, at }: LabelProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      className={`trace-mark text-[15px] ${mono ? "font-mono" : ""} ${
        muted ? "fill-[var(--muted-foreground)]" : "fill-[var(--foreground)]"
      }`}
      style={wait(at)}
    >
      {children}
    </text>
  );
}

const across = (x0: number, y0: number, x1: number, y1: number) =>
  `M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
const down = (x0: number, y0: number, x1: number, y1: number) =>
  `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`;

const each = (count: number, draw: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, index) => <g key={index}>{draw(index)}</g>);

const TESTS = 25;
const ORIGINS = 7;
const LOADS = 7;
const DIFFERENCES = 6;
/** The tests of the script, as one path of small boxes. */
const cells = (x: number, y: number, step: number, width: number, height: number) =>
  Array.from(
    { length: TESTS },
    (_, index) => `M${x + index * step} ${y}h${width}v${height}h${-width}z`,
  ).join("");
function Cells({ d, at }: At & { d: string }) {
  return (
    <path
      d={d}
      strokeWidth={1.5}
      className={`trace-mark fill-none ${STROKE.quiet}`}
      style={wait(at)}
    />
  );
}
/** One short line for each thing that is counted. */
function Ticks({ count, x, y, step, tone, at = 0 }: At & TicksProps) {
  return each(count, (index) => (
    <Line d={`M${x + index * step} ${y}v-22`} tone={tone} width={3} at={at + index * 0.12} />
  ));
}
type TicksProps = { count: number; x: number; y: number; step: number; tone: Tone };

const CALLS_PER_POINT = 10;
const POINTS_PER_ROW = 22;
/** Rows of points of an origin, against the wall that stops them. */
function Calls({ calls, end, y, step, at }: At & Record<"calls" | "end" | "y" | "step", number>) {
  const points = Math.round(calls / CALLS_PER_POINT);
  return each(Math.ceil(points / POINTS_PER_ROW), (row) => {
    const inRow = Math.min(POINTS_PER_ROW, points - row * POINTS_PER_ROW);
    const top = y + row * step;
    return (
      <Points
        d={`M${end - (inRow - 1) * step} ${top}H${end + 0.5}`}
        step={step}
        size={step / 2}
        at={(at ?? 0) + row * 0.08}
      />
    );
  });
}
const callsLabel = (calls: number) => `${calls.toLocaleString("es-AR")} llamadas`;

const REDIS_STEPS = [
  ["borra", "la base"],
  ["escribe", "un cron"],
  ["se declara", "réplica"],
  ["carga el", "módulo, 7 veces"],
  ["borra", "sus rastros"],
];
const BOT_ARGUMENTS = ["1", "2", "3", "4", "puerto"];

/** `wide` is 690 units across, and `narrow` 340: the text keeps its size on a phone. */
type Figure = {
  label: string;
  wide: { height: number; art: ReactNode };
  narrow: { height: number; art: ReactNode };
};

const FIGURES: Partial<Record<string, Figure>> = {
  "proxy-socks": {
    label:
      "La campaña entra por Redis y por Docker en la misma víctima, y desde ahí sale a internet como proxy.",
    wide: {
      height: 172,
      art: (
        <>
          <Label x={0} y={95} muted>
            campaña
          </Label>
          <Dot x={82} y={90} />
          <Line d={across(88, 90, 204, 45)} at={0.1} />
          <Line d={across(88, 90, 200, 135)} at={0.1} />
          <Label x={233} y={50} anchor="middle" at={0.4}>
            Redis
          </Label>
          <Label x={236} y={140} anchor="middle" at={0.4}>
            Docker
          </Label>
          <Line d={across(262, 45, 382, 90)} at={0.5} />
          <Line d={across(272, 135, 382, 90)} at={0.5} />
          <rect
            x={382}
            y={72}
            width={36}
            height={36}
            rx={2}
            className="trace-mark fill-[var(--accent-amber)]"
            style={wait(0.85)}
          />
          <Label x={400} y={134} anchor="middle" at={0.85}>
            víctima
          </Label>
          {each(4, (part) => (
            <Points d={`M${434 + part * 40} 90h30.5`} step={10} size={5} at={1.05 + part * 0.1} />
          ))}
          <Label x={509} y={68} anchor="middle" muted at={1.15}>
            sale como proxy
          </Label>
          <Label x={606} y={95} muted at={1.45}>
            internet
          </Label>
        </>
      ),
    },
    narrow: {
      height: 292,
      art: (
        <>
          <Label x={170} y={14} anchor="middle" muted>
            campaña
          </Label>
          <Dot x={170} y={30} />
          <Line d={down(170, 36, 90, 82)} at={0.1} />
          <Line d={down(170, 36, 250, 82)} at={0.1} />
          <Label x={90} y={103} anchor="middle" at={0.4}>
            Redis
          </Label>
          <Label x={250} y={103} anchor="middle" at={0.4}>
            Docker
          </Label>
          <Line d={down(90, 114, 170, 162)} at={0.5} />
          <Line d={down(250, 114, 170, 162)} at={0.5} />
          <rect
            x={152}
            y={162}
            width={36}
            height={36}
            rx={2}
            className="trace-mark fill-[var(--accent-amber)]"
            style={wait(0.85)}
          />
          <Label x={200} y={185} at={0.85}>
            víctima
          </Label>
          {each(3, (part) => (
            <Points d={`M170 ${212 + part * 20}v10.5`} step={10} size={5} at={1.05 + part * 0.1} />
          ))}
          <Label x={186} y={242} muted at={1.15}>
            sale como proxy
          </Label>
          <Label x={170} y={286} anchor="middle" muted at={1.4}>
            internet
          </Label>
        </>
      ),
    },
  },
  "escape-al-host": {
    label:
      "ti-pot decodifica la descarga, que viene en base64 y con barras invertidas en el dominio. El contenedor escribe un cron en el disco del host.",
    wide: {
      height: 172,
      art: (
        <>
          <Decoding />
          <Box x={320} y={14} w={369} h={148} at={0} />
          <Label x={336} y={38} muted at={0.1}>
            host
          </Label>
          <Box x={344} y={58} w={130} h={78} at={0.2} />
          <Label x={409} y={102} anchor="middle" at={0.3}>
            contenedor
          </Label>
          <Line d="M476 97H584" at={0.6} />
          <Label x={530} y={83} anchor="middle" muted at={0.7}>
            disco
          </Label>
          <Dot x={590} y={97} at={1} />
          <Label x={606} y={102} at={1.05}>
            cron
          </Label>
        </>
      ),
    },
    narrow: {
      height: 318,
      art: (
        <>
          <Box x={1} y={1} w={338} h={138} />
          <Label x={16} y={26} muted at={0.1}>
            host
          </Label>
          <Box x={18} y={44} w={116} h={76} at={0.2} />
          <Label x={76} y={87} anchor="middle" at={0.3}>
            contenedor
          </Label>
          <Line d="M136 82H244" at={0.6} />
          <Label x={190} y={68} anchor="middle" muted at={0.7}>
            disco
          </Label>
          <Dot x={250} y={82} at={1} />
          <Label x={266} y={87} at={1.05}>
            cron
          </Label>
          <g transform="translate(0 156)">
            <Decoding />
          </g>
        </>
      ),
    },
  },
  mirai: {
    label:
      "El bot recibe la IP en cuatro argumentos sueltos y el puerto en otro. ti-pot los junta en una sola dirección.",
    wide: {
      height: 172,
      art: (
        <>
          <Label x={0} y={39} mono muted>
            ./bot
          </Label>
          {BOT_ARGUMENTS.map((argument, index) => {
            const x = 110 + index * 116;
            const w = index === 4 ? 84 : 42;
            return (
              <g key={argument}>
                <Box x={x} y={14} w={w} h={40} tone="attack" at={0.1 + index * 0.1} />
                <Label x={x + w / 2} y={39} anchor="middle" mono at={0.1 + index * 0.1}>
                  {argument}
                </Label>
                <Line
                  d={down(x + w / 2, 56, 258 + index * 32, 118)}
                  tone="quiet"
                  width={1.5}
                  at={0.7 + index * 0.06}
                />
              </g>
            );
          })}
          <Box x={227} y={119} w={190} h={42} tone="sensor" at={1.2} />
          <Label x={322} y={145} anchor="middle" mono at={1.25}>
            1.2.3.4:puerto
          </Label>
          <Label x={436} y={145} muted at={1.35}>
            ti-pot arma la IP
          </Label>
        </>
      ),
    },
    narrow: {
      height: 204,
      art: (
        <>
          <Label x={0} y={14} mono muted>
            ./bot
          </Label>
          {BOT_ARGUMENTS.map((argument, index) => {
            const x = 1 + index * 62;
            const w = index === 4 ? 78 : 38;
            return (
              <g key={argument}>
                <Box x={x} y={28} w={w} h={38} tone="attack" at={0.1 + index * 0.1} />
                <Label x={x + w / 2} y={52} anchor="middle" mono at={0.1 + index * 0.1}>
                  {argument}
                </Label>
                <Line
                  d={down(x + w / 2, 68, 110 + index * 30, 124)}
                  tone="quiet"
                  width={1.5}
                  at={0.7 + index * 0.06}
                />
              </g>
            );
          })}
          <Box x={75} y={125} w={190} h={42} tone="sensor" at={1.2} />
          <Label x={170} y={151} anchor="middle" mono at={1.25}>
            1.2.3.4:puerto
          </Label>
          <Label x={170} y={194} anchor="middle" muted at={1.35}>
            ti-pot arma la IP
          </Label>
        </>
      ),
    },
  },
  "key-de-aws": {
    label:
      "Minutos después de leer el /.env, prueban la key en SES para mandar spam y en IAM para crear un usuario. Las dos cosas quedan denegadas.",
    wide: {
      height: 172,
      art: (
        <>
          <Dot x={8} y={88} />
          <Label x={0} y={120} at={0.05}>
            lee /.env
          </Label>
          <Line d="M14 88H216" at={0.15} />
          <Label x={115} y={74} anchor="middle" muted at={0.3}>
            minutos después
          </Label>
          <Dot x={222} y={88} at={0.6} />
          <Label x={222} y={120} anchor="middle" at={0.65}>
            prueba la key
          </Label>
          <Line d={across(228, 88, 402, 44)} at={0.8} />
          <Line d={across(228, 88, 402, 132)} at={0.8} />
          <Line d="M406 24V64" tone="stop" width={4} at={1.2} />
          <Line d="M406 112V152" tone="stop" width={4} at={1.2} />
          <Label x={424} y={41} at={1.3}>
            SES, para mandar spam
          </Label>
          <Label x={424} y={62} muted at={1.3}>
            denegado
          </Label>
          <Label x={424} y={129} at={1.3}>
            IAM, para crear un usuario
          </Label>
          <Label x={424} y={150} muted at={1.3}>
            denegado
          </Label>
        </>
      ),
    },
    narrow: {
      height: 250,
      art: (
        <>
          <Dot x={8} y={12} />
          <Label x={28} y={17} at={0.05}>
            lee /.env
          </Label>
          <Line d="M8 18V88" at={0.15} />
          <Label x={28} y={57} muted at={0.3}>
            minutos después
          </Label>
          <Dot x={8} y={94} at={0.6} />
          <Label x={28} y={99} at={0.65}>
            prueba la key
          </Label>
          <Line d="M8 100V130Q8 152 30 152H56" at={0.8} />
          <Line d="M8 100V198Q8 220 30 220H56" at={0.8} />
          <Line d="M60 132V172" tone="stop" width={4} at={1.2} />
          <Line d="M60 200V240" tone="stop" width={4} at={1.2} />
          <Label x={76} y={149} at={1.3}>
            SES, para mandar spam
          </Label>
          <Label x={76} y={170} muted at={1.3}>
            denegado
          </Label>
          <Label x={76} y={217} at={1.3}>
            IAM, para crear un usuario
          </Label>
          <Label x={76} y={238} muted at={1.3}>
            denegado
          </Label>
        </>
      ),
    },
  },
  llmjacking: {
    label: `Un origen hizo ${callsLabel(BEDROCK_CALLS[0])} y el otro ${callsLabel(BEDROCK_CALLS[1])}. Ninguna llegó a un modelo.`,
    wide: {
      height: 182,
      art: (
        <>
          <Label x={0} y={46}>
            Un origen
          </Label>
          <Label x={0} y={67} muted>
            {callsLabel(BEDROCK_CALLS[0])}
          </Label>
          <Calls calls={BEDROCK_CALLS[0]} end={440} y={24} step={14} at={0.2} />
          <Label x={0} y={125} at={0.5}>
            El otro
          </Label>
          <Label x={0} y={146} muted at={0.5}>
            {callsLabel(BEDROCK_CALLS[1])}
          </Label>
          <Calls calls={BEDROCK_CALLS[1]} end={440} y={130} step={14} at={0.7} />
          <Label x={440} y={172} anchor="end" muted at={0.9}>
            Cada punto son {CALLS_PER_POINT} llamadas
          </Label>
          <Line d="M464 10V150" tone="stop" width={4} at={0.9} />
          <Label x={486} y={76} at={1.2}>
            Ninguna llegó
          </Label>
          <Label x={486} y={97} at={1.2}>
            a un modelo
          </Label>
        </>
      ),
    },
    narrow: {
      height: 188,
      art: (
        <>
          <Label x={0} y={14}>
            Un origen, {callsLabel(BEDROCK_CALLS[0])}
          </Label>
          <Calls calls={BEDROCK_CALLS[0]} end={222} y={34} step={10} at={0.2} />
          <Label x={0} y={117} at={0.5}>
            El otro, {callsLabel(BEDROCK_CALLS[1])}
          </Label>
          <Calls calls={BEDROCK_CALLS[1]} end={222} y={138} step={10} at={0.7} />
          <Label x={0} y={176} muted at={0.9}>
            Cada punto son {CALLS_PER_POINT} llamadas
          </Label>
          <Line d="M238 26V148" tone="stop" width={4} at={0.9} />
          <Label x={256} y={72} at={1.2}>
            Ninguna
          </Label>
          <Label x={256} y={93} at={1.2}>
            llegó a
          </Label>
          <Label x={256} y={114} at={1.2}>
            un modelo
          </Label>
        </>
      ),
    },
  },
  "toma-de-redis": {
    label:
      "Cinco pasos: borra la base, escribe un cron, se declara réplica, intenta cargar el módulo 7 veces y borra sus rastros.",
    wide: {
      height: 136,
      art: (
        <>
          <Line d="M44 60H646" />
          {REDIS_STEPS.map(([first, second], index) => {
            const x = 44 + index * 150.5;
            return (
              <g key={index}>
                <Dot x={x} y={60} at={index * 0.12} />
                <Label x={x} y={93} anchor="middle" at={index * 0.12 + 0.05}>
                  {first}
                </Label>
                <Label x={x} y={114} anchor="middle" at={index * 0.12 + 0.05}>
                  {second}
                </Label>
              </g>
            );
          })}
          <Ticks count={LOADS} x={471.5} y={42} step={8} tone="stop" at={0.7} />
        </>
      ),
    },
    narrow: {
      height: 206,
      art: (
        <>
          <Line d="M8 14V190" />
          {REDIS_STEPS.map((words, index) => (
            <g key={index}>
              <Dot x={8} y={14 + index * 44} at={index * 0.12} />
              <Label x={30} y={19 + index * 44} at={index * 0.12 + 0.05}>
                {words.join(" ")}
              </Label>
            </g>
          ))}
          <Ticks count={LOADS} x={228} y={156} step={9} tone="stop" at={0.7} />
        </>
      ),
    },
  },
  detector: {
    label:
      "Siete orígenes corren el mismo script de 25 pruebas y ti-pot lo rechaza entero. Después corregí seis diferencias con un Ubuntu real.",
    wide: {
      height: 172,
      art: (
        <>
          {each(ORIGINS, (index) => (
            <>
              <Dot x={8} y={14 + index * 24} r={4.5} at={index * 0.05} />
              <Line d={across(8, 14 + index * 24, 176, 86)} at={0.1 + index * 0.05} />
            </>
          ))}
          <Label x={104} y={163} muted at={0.3}>
            {ORIGINS} orígenes
          </Label>
          <Dot x={176} y={86} at={0.8} />
          <Label x={222} y={28} at={0.9}>
            {TESTS} pruebas en un script
          </Label>
          <Label x={689} y={28} anchor="end" muted at={1.1}>
            rechazado entero
          </Label>
          <Cells d={cells(222, 42, 18.8, 14, 20)} at={0.9} />
          <Line d="M212 36V68" tone="stop" width={4} at={1.1} />
          <Ticks count={DIFFERENCES} x={224} y={142} step={9} tone="sensor" at={1.4} />
          <Label x={290} y={136} at={1.5}>
            {DIFFERENCES} diferencias con un Ubuntu real, corregidas
          </Label>
        </>
      ),
    },
    narrow: {
      height: 218,
      art: (
        <>
          {each(ORIGINS, (index) => (
            <>
              <Dot x={20 + index * 50} y={8} r={4.5} at={index * 0.05} />
              <Line d={down(20 + index * 50, 8, 170, 82)} at={0.1 + index * 0.05} />
            </>
          ))}
          <Label x={0} y={84} muted at={0.3}>
            {ORIGINS} orígenes
          </Label>
          <Dot x={170} y={82} at={0.8} />
          <Label x={0} y={122} at={0.9}>
            {TESTS} pruebas en un script
          </Label>
          <Label x={340} y={122} anchor="end" muted at={1.1}>
            rechazado entero
          </Label>
          <Cells d={cells(10, 134, 13.2, 9.5, 18)} at={0.9} />
          <Line d="M2 129V157" tone="stop" width={4} at={1.1} />
          <Ticks count={DIFFERENCES} x={2} y={204} step={9} tone="sensor" at={1.4} />
          <Label x={64} y={189} at={1.5}>
            {DIFFERENCES} diferencias con un Ubuntu
          </Label>
          <Label x={64} y={210} at={1.5}>
            real, corregidas
          </Label>
        </>
      ),
    },
  },
};

/** The two layers that hide the download. The word stands for the real domain. */
function Decoding() {
  return (
    <>
      <Label x={0} y={26} mono muted>
        base64
      </Label>
      <Line d="M22 38V66" tone="sensor" at={0.3} />
      <Label x={40} y={57} muted at={0.4}>
        ti-pot decodifica una capa
      </Label>
      <Label x={0} y={88} mono muted at={0.6}>
        {"d\\o\\m\\i\\n\\i\\o"}
      </Label>
      <Line d="M22 100V128" tone="sensor" at={0.8} />
      <Label x={40} y={119} muted at={0.9}>
        y la otra
      </Label>
      <Label x={0} y={150} mono at={1.1}>
        dominio
      </Label>
    </>
  );
}

/**
 * The drawing of a real attack. It draws itself once when it is seen, unless it is `still`.
 * The pieces of the system have none.
 */
export function CaseFigure({ id, still = false }: { id: string; still?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const figure = FIGURES[id];

  useEffect(() => {
    if (still || !ref.current) return;
    return playWhenSeen([ref.current], { name: "trace", stagger: 0, threshold: 0.2 });
  }, [still]);

  if (!figure) return null;
  const { label, wide, narrow } = figure;
  return (
    <div ref={ref} role="img" aria-label={label} className="mb-7 max-w-[46rem]">
      <svg viewBox={`0 0 690 ${wide.height}`} className="hidden w-full sm:block">
        {wide.art}
      </svg>
      <svg viewBox={`0 0 340 ${narrow.height}`} className="w-full max-w-[25rem] sm:hidden">
        {narrow.art}
      </svg>
    </div>
  );
}
