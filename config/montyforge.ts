export const sitio = {
  url: "https://www.montyforge.com",
  name: "Montyforge",
  author: "Antonio Montero",
  description:
    "Drone and systems engineering: custom drones, mechanisms, control, artificial intelligence and simulation. By Antonio Montero, robotics engineer and professional drone operator.",
  email: "contact@montyforge.com",
  instagram: "https://instagram.com/montyforge",
  linkedin: "https://www.linkedin.com/in/montysub",
  location: "Stavanger, Norway",
  /** Dirección pública de Montyforge Cloud (https://cloud.…). Vacía: el botón explica que es un espacio privado. */
  cloudUrl: "",
  /** Hueco preparado: lo vacío no se enseña. */
  about: {
    certifications: [] as string[],
    languages: [] as string[],
    availability: "",
    cv: "",
  },
};

/** Titulo en la web de cada repositorio que se enseña. */
export const repoTitles: Record<string, string> = {
  "MontyC0de/AUTONOMUS_DRONE_PX4_SELF_DESIGN": "Autonomous drone on PX4",
};
