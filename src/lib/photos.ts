// Header photos, all under the free Unsplash licence. They set the scene; none shows a mill named on this site.
import coils from "@/photos/coils.jpg";
import furnace from "@/photos/furnace.jpg";
import melt from "@/photos/melt.jpg";
import port from "@/photos/port.jpg";

export const PHOTOS = {
  coils: { src: coils, caption: "Illustrative photo: steel coils", by: "Morteza Mohammadi", url: "https://unsplash.com/photos/-kWkoUkFyp0", position: "30% 55%" },
  melt: { src: melt, caption: "Illustrative photo: molten metal in a foundry", by: "Morteza Mohammadi", url: "https://unsplash.com/photos/P8jEvckndSE", position: "50% 62%" },
  furnace: { src: furnace, caption: "Illustrative photo: a blast furnace at night", by: "Gérard Griffay", url: "https://unsplash.com/photos/bhpyQFlKysQ", position: "50% 72%" },
  port: { src: port, caption: "Container terminal Tollerort, Hamburg", by: "Jacob Meissner", url: "https://unsplash.com/photos/6sN40ubCpeg", position: "50% 72%" },
} as const;
export type PhotoId = keyof typeof PHOTOS;
