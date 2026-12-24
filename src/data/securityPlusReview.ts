import type { ExamReview } from "@/types";

export const SECURITY_PLUS_REVIEW: ExamReview = {
  slug: "security-plus",
  score: 791,
  // Scale and passing score published by CompTIA for SY0-701.
  minScore: 100,
  passScore: 750,
  maxScore: 900,
  duration: "90 min",
  certificate: {
    src: "/certs/comptia-security-plus-sy0-701.webp",
    alt: "Certificado CompTIA Security+ de Santiago Daniel Sandili",
    caption: "Certificado de CompTIA.",
    width: 1584,
    height: 1224,
  },
  sections: [
    {
      heading: "Preparación",
      paragraphs: [
        "Mi recurso principal fueron los videos gratuitos de Professor Messer en YouTube. Los completé con el curso de preparación de Infosec en LinkedIn Learning, porque ya tenía Premium, y con el Set 1 de exámenes de práctica de Jason Dion.",
        "El primer simulacro de Dion me salió muy mal, pero fue lo más útil de toda la preparación: me mostró con claridad qué temas tenía flojos y en qué tenía que enfocarme. Para practicar armé mi propia herramienta, con simulacros, un glosario y los puertos más habituales. En total respondí unas 1.400 preguntas de práctica.",
      ],
    },
    {
      heading: "El examen",
      paragraphs: [
        "Aprobé en el primer intento con 791/900 y usé los 90 minutos completos. Lo más difícil fueron unas diez preguntas en las que dos o más respuestas parecían correctas y había que elegir la más adecuada para el escenario. Ahí es donde más tiempo invertí y donde más me costó mantener la calma. Las PBQ (preguntas prácticas) me resultaron accesibles, salvo una que no supe cómo resolver.",
      ],
    },
    {
      heading: "Lo que recomiendo",
      paragraphs: [
        "Si volviera a prepararme, no empezaría comprando recursos. Professor Messer es gratis y alcanza de sobra para construir la base. Los simulacros pagos ayudan, pero no son imprescindibles.",
        "Tampoco centraría el estudio en memorizar puertos y acrónimos. Me sirvió mucho más practicar, equivocarme y repasar por qué cada respuesta era la correcta. Mi consejo es usar los simulacros para encontrar los puntos débiles, no para acumular respuestas memorizadas.",
      ],
    },
  ],
};
