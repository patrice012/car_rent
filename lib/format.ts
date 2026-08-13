export const iso = (d: Date): string => d.toISOString().slice(0, 10);

export const dansNJours = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const nbJours = (a: string, b: string): number =>
  Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);

export const nombre = (n: number): string => new Intl.NumberFormat("fr-FR").format(n);

export const fcfa = (n: number): string => `${nombre(n)} F CFA`;

export const dateCourte = (s: string): string =>
  new Date(s).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
