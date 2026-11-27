// Un "type" describe la forma que tiene cada objeto
export type EnlaceNav = {
  texto: string;
  href: string;
};

export const enlaces: EnlaceNav[] = [
  { texto: "Inicio", href: "#inicio" },
  { texto: "Invitación", href: "#invitacion" },
  { texto: "Pilares", href: "#pilares" },
  { texto: "Programa", href: "#programa" },
  { texto: "Expositores", href: "#expositores" },
  { texto: "Informes", href: "#informes" },
  { texto: "Comisiones", href: "#comisiones" },
  { texto: "Ubicación", href: "#ubicacion" },
];