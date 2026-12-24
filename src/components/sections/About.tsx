import { Section } from "@/components/primitives/Section";
import { SITE } from "@/data/site";

export function About() {
  return (
    <Section id="about" title="Sobre mí">
      <div className="grid gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10 lg:gap-14">
        <img
          src="/profile.webp"
          alt={`Retrato de ${SITE.author}`}
          width={256}
          height={256}
          loading="lazy"
          decoding="async"
          className="size-40 rounded-sm object-cover sm:size-48 lg:size-64"
        />
        <div className="max-w-[62ch] space-y-6 text-lg leading-relaxed text-pretty text-foreground/80 lg:text-xl lg:leading-relaxed">
          <p>
            Mi interés por la informática nació de una curiosidad simple: entender qué sucede detrás
            de cada sistema y qué ocurre cuando algo deja de comportarse como debería. Con el
            tiempo, esa curiosidad encontró su lugar en el Blue Team.
          </p>
          <p>
            Disfruto investigar, conectar evidencias y comprender una amenaza más allá de la alerta.
            Hoy busco mi primera experiencia profesional en un SOC.
          </p>
        </div>
      </div>
    </Section>
  );
}
