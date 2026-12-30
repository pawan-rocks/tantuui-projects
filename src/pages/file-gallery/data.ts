// Sample files for the File Gallery demo and playground. They live in public/samples and cover
// every kind the gallery shows: JPG, JPEG, PNG, video, audio and PDF.
const photos = Array.from({ length: 16 }, (_, i) => ({ src: `/samples/photo-${i + 1}.jpg`, name: `photo-${i + 1}.jpg`, type: "image" as const }));

export const sampleFiles = () => [
  { src: "/samples/mountains.jpg", name: "mountains.jpg", type: "image" as const },
  { src: "/samples/transparency.png", name: "transparency.png", type: "image" as const },
  { src: "/samples/flower.mp4", name: "flower.mp4", type: "video" as const, cover: "/samples/forest.jpg" },
  { src: "/samples/lake.jpeg", name: "lake.jpeg", type: "image" as const },
  { src: "/samples/roar.mp3", name: "roar.mp3", type: "audio" as const, cover: "/samples/forest.jpg" },
  { src: "/samples/sample.pdf", name: "sample.pdf", type: "pdf" as const },
  { src: "/samples/forest.jpg", name: "forest.jpg", type: "image" as const },
  ...photos,
  { src: "/samples/notes.txt", name: "notes.txt" },
  { src: "/samples/data.zip", name: "data.zip" },
  { src: "/samples/missing.png", name: "Broken image.png" },
];
