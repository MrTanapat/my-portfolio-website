import { mkdir, unlink, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { StorageProviderType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PUBLIC_CACHE_TAG } from "@/lib/public-data";
import { slugify } from "@/lib/utils";
import {
  MEDIA_FOLDERS,
  resolveMediaFolder,
  type MediaFolder,
} from "./folders";

export { MEDIA_FOLDERS, resolveMediaFolder, type MediaFolder };

export const MAX_UPLOAD_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB Vercel Function limit

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

/**
 * Verifies file magic bytes to prevent disguised executable / HTML XSS uploads.
 */
export function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/gif":
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export function isGoogleDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_DRIVE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_DRIVE_CLIENT_SECRET?.trim() &&
      process.env.GOOGLE_DRIVE_REFRESH_TOKEN?.trim()
  );
}

// ============================================================================
// Native Fetch Google Drive REST API v3 Client (Node 22/24/26+ compatible)
// Avoids legacy gaxios/node-fetch@2 Gunzip ERR_STREAM_PREMATURE_CLOSE on Node 26
// ============================================================================
interface CachedAccessToken {
  token: string;
  expiresAtMs: number;
}

const gdriveGlobal = globalThis as typeof globalThis & {
  __gdriveCachedAccessToken?: CachedAccessToken | null;
  __gdriveAccessTokenPromise?: Promise<string> | null;
};

let cachedFolderId: string | null = null;
const cachedSubfolderPromises = new Map<string, Promise<string>>();

function escapeDriveQueryValue(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

async function readDriveJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function getGoogleDriveAccessToken(): Promise<string> {
  const cached = gdriveGlobal.__gdriveCachedAccessToken;
  if (cached && cached.expiresAtMs > Date.now() + 60_000) {
    return cached.token;
  }

  if (gdriveGlobal.__gdriveAccessTokenPromise) {
    return gdriveGlobal.__gdriveAccessTokenPromise;
  }

  const promise = (async () => {
    try {
      const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_DRIVE_CLIENT_ID!.trim(),
          client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET!.trim(),
          refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN!.trim(),
          grant_type: "refresh_token",
        }),
      });

      const data = (await res.json()) as {
        access_token?: string;
        expires_in?: number;
        error?: string;
        error_description?: string;
      };

      if (!res.ok || !data.access_token) {
        throw new Error(
          `Google Drive OAuth refresh failed: ${data.error_description || data.error || res.status}`
        );
      }

      gdriveGlobal.__gdriveCachedAccessToken = {
        token: data.access_token,
        expiresAtMs: Date.now() + (data.expires_in ?? 3500) * 1000,
      };

      return data.access_token;
    } finally {
      gdriveGlobal.__gdriveAccessTokenPromise = null;
    }
  })();

  gdriveGlobal.__gdriveAccessTokenPromise = promise;
  return promise;
}

async function ensureDrivePortfolioFolder(accessToken: string): Promise<string> {
  const envFolder = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  if (envFolder) return envFolder;
  if (cachedFolderId) return cachedFolderId;

  const folderName = "Portfolio-CMS-Uploads";
  const queryUrl = new URL("https://www.googleapis.com/drive/v3/files");
  queryUrl.searchParams.set(
    "q",
    `mimeType='application/vnd.google-apps.folder' and name='${folderName}' and trashed=false`
  );
  queryUrl.searchParams.set("fields", "files(id,name)");
  queryUrl.searchParams.set("spaces", "drive");

  const listRes = await fetch(queryUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (listRes.ok) {
    const listData = (await listRes.json()) as {
      files?: Array<{ id: string; name: string }>;
    };
    const existingId = listData.files?.[0]?.id;
    if (existingId) {
      cachedFolderId = existingId;
      return existingId;
    }
  }

  const createRes = await fetch(
    "https://www.googleapis.com/drive/v3/files?fields=id",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: "application/vnd.google-apps.folder",
      }),
    }
  );

  const createData = (await createRes.json()) as { id?: string };
  if (!createRes.ok || !createData.id) {
    throw new Error(
      "ไม่สามารถสร้างโฟลเดอร์ Portfolio-CMS-Uploads บน Google Drive ได้"
    );
  }

  cachedFolderId = createData.id;
  return createData.id;
}

async function ensureDriveSubfolder(
  accessToken: string,
  parentFolderId: string,
  folder: MediaFolder
): Promise<string> {
  const safeFolder = resolveMediaFolder(folder);
  const cacheKey = `${parentFolderId}:${safeFolder}`;
  const inFlight = cachedSubfolderPromises.get(cacheKey);
  if (inFlight) return inFlight;

  const lookupOrCreate = (async () => {
    const escapedParent = escapeDriveQueryValue(parentFolderId);
    const queryUrl = new URL("https://www.googleapis.com/drive/v3/files");
    queryUrl.searchParams.set(
      "q",
      `mimeType='application/vnd.google-apps.folder' and name='${safeFolder}' and '${escapedParent}' in parents and trashed=false`
    );
    queryUrl.searchParams.set("fields", "files(id,name)");
    queryUrl.searchParams.set("spaces", "drive");
    queryUrl.searchParams.set("pageSize", "1");

    const listRes = await fetch(queryUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!listRes.ok) {
      const listErr = await readDriveJson<{ error?: { message?: string } }>(listRes);
      throw new Error(
        `ค้นหาโฟลเดอร์ย่อย "${safeFolder}" บน Google Drive ไม่สำเร็จ: ${listErr?.error?.message || `HTTP ${listRes.status}`}`
      );
    }

    const listData = await readDriveJson<{
      files?: Array<{ id: string; name: string }>;
    }>(listRes);
    const existingId = listData?.files?.[0]?.id;
    if (existingId) {
      return existingId;
    }

    const createRes = await fetch(
      "https://www.googleapis.com/drive/v3/files?fields=id",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: safeFolder,
          mimeType: "application/vnd.google-apps.folder",
          parents: [parentFolderId],
        }),
      }
    );

    const createData = await readDriveJson<{
      id?: string;
      error?: { message?: string };
    }>(createRes);
    if (!createRes.ok || !createData?.id) {
      throw new Error(
        `ไม่สามารถสร้างโฟลเดอร์ย่อย "${safeFolder}" บน Google Drive ได้: ${createData?.error?.message || `HTTP ${createRes.status}`}`
      );
    }

    return createData.id;
  })();

  cachedSubfolderPromises.set(cacheKey, lookupOrCreate);
  lookupOrCreate.catch(() => {
    cachedSubfolderPromises.delete(cacheKey);
  });

  return lookupOrCreate;
}

export async function uploadMediaFile(params: {
  fileBuffer: Buffer;
  originalName: string;
  mimeType: string;
  altText?: string;
  folder?: MediaFolder;
}) {
  const folder = resolveMediaFolder(params.folder);
  const ext = ALLOWED_MIME_TYPES[params.mimeType];
  if (!ext) {
    throw new Error(
      "ชนิดไฟล์ไม่รองรับ (อนุญาตเฉพาะ JPG, PNG, WebP, GIF และ PDF เท่านั้น)"
    );
  }

  if (params.fileBuffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("ขนาดไฟล์เกิน 4.5 MB กรุณาย่อขนาดไฟล์ก่อนอัปโหลด");
  }

  if (!verifyMagicBytes(params.fileBuffer, params.mimeType)) {
    throw new Error("โครงสร้างไฟล์ไม่ตรงกับนามสกุลจริง (Magic Bytes Mismatch)");
  }

  const baseName = path.basename(
    params.originalName,
    path.extname(params.originalName)
  );
  const safeBase = slugify(baseName) || "asset";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const generatedName = `${uniqueSuffix}-${safeBase}${ext}`;

  // 1. Google Drive 4TB Mode (Native Fetch multipart/related)
  if (isGoogleDriveConfigured()) {
    const accessToken = await getGoogleDriveAccessToken();
    const rootFolderId = await ensureDrivePortfolioFolder(accessToken);

    const postToDrive = async (targetFolderId: string) => {
      const boundary = `----PortfolioDriveBoundary${Date.now().toString(16)}`;
      const metadataPart = Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
          {
            name: generatedName,
            parents: [targetFolderId],
          }
        )}\r\n--${boundary}\r\nContent-Type: ${params.mimeType}\r\n\r\n`,
        "utf-8"
      );
      const closingPart = Buffer.from(`\r\n--${boundary}--`, "utf-8");
      const multipartBody = Buffer.concat([
        metadataPart,
        params.fileBuffer,
        closingPart,
      ]);

      return fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": `multipart/related; boundary=${boundary}`,
            "Content-Length": String(multipartBody.byteLength),
          },
          body: new Uint8Array(multipartBody),
        }
      );
    };

    const cacheKey = `${rootFolderId}:${folder}`;
    let targetFolderId = await ensureDriveSubfolder(
      accessToken,
      rootFolderId,
      folder
    );
    let uploadRes = await postToDrive(targetFolderId);

    // If the cached subfolder was deleted/trashed externally, evict cache and retry once.
    if (uploadRes.status === 404) {
      cachedSubfolderPromises.delete(cacheKey);
      targetFolderId = await ensureDriveSubfolder(
        accessToken,
        rootFolderId,
        folder
      );
      uploadRes = await postToDrive(targetFolderId);
    }

    const uploadData = await readDriveJson<{
      id?: string;
      error?: { message?: string };
    }>(uploadRes);

    if (!uploadRes.ok || !uploadData?.id) {
      throw new Error(
        `อัปโหลดขึ้น Google Drive ไม่สำเร็จ: ${uploadData?.error?.message || `HTTP ${uploadRes.status}`}`
      );
    }

    const created = await prisma.mediaAsset.create({
      data: {
        fileName: generatedName,
        originalName: params.originalName.slice(0, 200),
        mimeType: params.mimeType,
        sizeBytes: params.fileBuffer.byteLength,
        provider: StorageProviderType.GOOGLE_DRIVE,
        driveFileId: uploadData.id,
        url: "pending",
        altText: params.altText ?? null,
      },
    });

    const proxyUrl = `/api/media/${created.id}`;
    return prisma.mediaAsset.update({
      where: { id: created.id },
      data: { url: proxyUrl },
    });
  }

  // 2. Local Disk Fallback Mode (Dev / Self-hosted)
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const relativeDir = path.posix.join("uploads", folder, yearMonth);
  const absoluteDir = path.join(process.cwd(), "public", "uploads", folder, yearMonth);

  await mkdir(absoluteDir, { recursive: true });
  const absoluteFilePath = path.join(absoluteDir, generatedName);
  await writeFile(absoluteFilePath, params.fileBuffer);

  const publicUrl = `/${relativeDir}/${generatedName}`;
  const relativeFsPath = path.posix.join("public", relativeDir, generatedName);

  return prisma.mediaAsset.create({
    data: {
      fileName: generatedName,
      originalName: params.originalName.slice(0, 200),
      mimeType: params.mimeType,
      sizeBytes: params.fileBuffer.byteLength,
      provider: StorageProviderType.LOCAL,
      localPath: relativeFsPath,
      url: publicUrl,
      altText: params.altText ?? null,
    },
  });
}

const LOCAL_UPLOADS_ROOT = path.resolve(process.cwd(), "public", "uploads");

function resolveLocalMediaPath(localPath: string): string | null {
  const resolved = path.resolve(process.cwd(), localPath);
  if (!resolved.startsWith(LOCAL_UPLOADS_ROOT + path.sep)) {
    return null;
  }
  return resolved;
}

const getCachedMediaAssetById = unstable_cache(
  async (assetId: string) => {
    return prisma.mediaAsset.findUnique({
      where: { id: assetId },
    });
  },
  ["public-media-asset-by-id"],
  { revalidate: 3600, tags: [PUBLIC_CACHE_TAG] }
);

export async function fetchMediaContent(assetId: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  fileName: string;
} | null> {
  const asset = await getCachedMediaAssetById(assetId);

  if (!asset) return null;

  if (asset.provider === StorageProviderType.GOOGLE_DRIVE && asset.driveFileId) {
    const accessToken = await getGoogleDriveAccessToken();
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(asset.driveFileId)}?alt=media`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (!res.ok) {
      throw new Error(`Google Drive download failed: HTTP ${res.status}`);
    }
    const arrayBuf = await res.arrayBuffer();
    return {
      buffer: Buffer.from(arrayBuf),
      mimeType: asset.mimeType,
      fileName: asset.originalName || asset.fileName,
    };
  }

  if (asset.provider === StorageProviderType.LOCAL && asset.localPath) {
    const absPath = resolveLocalMediaPath(asset.localPath);
    if (!absPath) return null;
    const buffer = await readFile(absPath);
    return {
      buffer,
      mimeType: asset.mimeType,
      fileName: asset.originalName || asset.fileName,
    };
  }

  return null;
}

export async function deleteMediaAsset(assetId: string) {
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: assetId },
  });
  if (!asset) return;

  if (
    asset.provider === StorageProviderType.GOOGLE_DRIVE &&
    asset.driveFileId &&
    isGoogleDriveConfigured()
  ) {
    try {
      const accessToken = await getGoogleDriveAccessToken();
      await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(asset.driveFileId)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
    } catch (err) {
      console.warn("[Google Drive Delete Warning]", err);
    }
  } else if (asset.provider === StorageProviderType.LOCAL && asset.localPath) {
    const absPath = resolveLocalMediaPath(asset.localPath);
    if (absPath) {
      await unlink(absPath).catch(() => null);
    }
  }

  await prisma.mediaAsset.delete({ where: { id: assetId } });
}
