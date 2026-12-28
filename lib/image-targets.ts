export type ImageTarget = { label: string; width: number; height: number; responsive?: boolean };

export function imageTarget(page: string, gallery = false): ImageTarget {
  if (gallery) return { label: "Photo gallery", width: 1500, height: 1000, responsive: true };
  switch (page) {
    case "certificates": return { label: "Certificate frame", width: 1420, height: 1000 };
    case "projects": return { label: "Project cover", width: 1600, height: 900 };
    case "experience": return { label: "Experience image", width: 1200, height: 900, responsive: true };
    case "hackathons-achievements": return { label: "Achievement image", width: 1200, height: 900, responsive: true };
    case "leadership-beyond": return { label: "Leadership image", width: 1200, height: 900, responsive: true };
    default: return { label: "Image", width: 1200, height: 900, responsive: true };
  }
}
