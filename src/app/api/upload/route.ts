import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { resolveMediaFolder, uploadMediaFile } from "@/lib/storage";
import { logAudit } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const { session, ipAddress, userAgent } = await requireAdmin();

    const formData = await request.formData();
    const file = formData.get("file");
    const altText = formData.get("altText");
    const folder = resolveMediaFolder(formData.get("folder"));

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "ไม่พบไฟล์ที่อัปโหลด" },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    const asset = await uploadMediaFile({
      fileBuffer: buffer,
      originalName: file.name,
      mimeType: file.type,
      altText: typeof altText === "string" ? altText : undefined,
      folder,
    });

    await logAudit({
      adminId: session.sub,
      action: "MEDIA_UPLOAD",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: `อัปโหลดไฟล์ ${asset.originalName} → ${folder}/ (${asset.provider})`,
      metadata: {
        provider: asset.provider,
        folder,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        url: asset.url,
      },
      ipAddress,
      userAgent,
    });

    return NextResponse.json({ ok: true, asset, folder });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "อัปโหลดไฟล์ไม่สำเร็จ";
    const status = message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
