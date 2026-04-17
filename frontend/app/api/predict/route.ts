import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { message: "No image file provided" },
        { status: 400 }
      );
    }

    // Forward multipart to FastAPI backend
    const backendForm = new FormData();
    backendForm.append("image", file);

    const backendRes = await fetch(`${BACKEND_URL}/api/predict`, {
      method: "POST",
      body: backendForm,
      signal: AbortSignal.timeout(30000),
    });

    if (!backendRes.ok) {
      const errorBody = await backendRes.json().catch(() => null);
      const detail = errorBody?.detail;

      const statusMessages: Record<number, string> = {
        400: detail?.error || "Invalid file type",
        413: "Image file is too large (max 10MB)",
        422: detail?.error || "Could not process this image. Please try a clearer photo.",
        503: "Analysis service is temporarily unavailable. Please try again.",
      };

      return NextResponse.json(
        {
          message: statusMessages[backendRes.status] || "Analysis failed. Please try again.",
          code: detail?.code || "UNKNOWN_ERROR",
        },
        { status: backendRes.status >= 500 ? 502 : backendRes.status }
      );
    }

    const data = await backendRes.json();
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      return NextResponse.json(
        { message: "Analysis is taking too long. Please try again with a smaller image." },
        { status: 504 }
      );
    }
    console.error("Proxy error:", err);
    return NextResponse.json(
      { message: "Unable to connect to analysis service. Please try again later." },
      { status: 502 }
    );
  }
}
