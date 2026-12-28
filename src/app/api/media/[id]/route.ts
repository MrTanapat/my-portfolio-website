import { NextRequest, NextResponse } from "next/server";
import { fetchMediaContent } from "@/lib/storage";

const MEDIA_ID_PATTERN = /^[a-zA-Z0-9_-]{4,128}$/;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!MEDIA_ID_PATTERN.test(id)) {
      return NextResponse.json({ error: "Invalid media id" }, { status: 400 });
    }
    const media = await fetchMediaContent(id);

    if (!media) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const encodedFileName = encodeURIComponent(media.fileName);

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        "Content-Type": media.mimeType,
        "Content-Length": String(media.buffer.byteLength),
        "Content-Disposition": `inline; filename*=UTF-8''${encodedFileName}`,
        "Cache-Control":
          "public, max-age=31536000, s-maxage=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error("[Media Proxy Error]", err);
    return NextResponse.json(
      { error: "Failed to load media" },
      { status: 500 }
    );
  }
}
