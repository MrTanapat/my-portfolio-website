export const MEDIA_FOLDERS = [
  "profile",
  "resume",
  "projects",
  "certificates",
  "blog",
  "media",
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export const MEDIA_FOLDER_LABELS: Record<MediaFolder, string> = {
  profile: "profile — รูปโปรไฟล์ / OG",
  resume: "resume — ไฟล์เรซูเม่ PDF",
  projects: "projects — รูปโปรเจกต์",
  certificates: "certificates — ใบรับรอง",
  blog: "blog — รูปบทความ",
  media: "media — ไฟล์ทั่วไป",
};

export function resolveMediaFolder(input: unknown): MediaFolder {
  if (
    typeof input === "string" &&
    (MEDIA_FOLDERS as readonly string[]).includes(input)
  ) {
    return input as MediaFolder;
  }
  return "media";
}
