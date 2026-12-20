import { NextRequest, NextResponse } from "next/server";
import { fetchMediaContent } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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
