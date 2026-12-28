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
    console.error("[Upload API Error]", err);
    const rawMessage = err instanceof Error ? err.message : "";
    if (rawMessage === "UNAUTHORIZED") {
      return NextResponse.json(
        { ok: false, error: "UNAUTHORIZED" },
        { status: 401 }
      );
    }
    const isValidationError =
      rawMessage.includes("ขนาดไฟล์") ||
      rawMessage.includes("ประเภทไฟล์") ||
      rawMessage.includes("รูปแบบไฟล์") ||
      rawMessage.includes("MIME");
    return NextResponse.json(
      {
        ok: false,
        error: isValidationError
          ? rawMessage
          : "อัปโหลดไฟล์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      },
      { status: isValidationError ? 400 : 500 }
    );
  }
}
