import { notFound } from "next/navigation";

/** Lo que no existe: la página de error, en su idioma. */
export default function Missing() {
  notFound();
}
