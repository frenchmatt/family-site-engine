import type { Conf, Union } from "./types";

export function unionLineConf(union: Union, childConf?: Conf): Conf {
  if (union.conf) return union.conf;
  if (union.lead) return "Lead";
  return childConf ?? "Confirmed";
}

export function unionMarksLeadLine(union: Union, childConf?: Conf): boolean {
  if (union.conf) return union.conf === "Lead";
  return Boolean(union.lead) || childConf === "Lead";
}

export function unionFadesChildCard(union: Union): boolean {
  return Boolean(union.lead) && union.conf === undefined;
}
