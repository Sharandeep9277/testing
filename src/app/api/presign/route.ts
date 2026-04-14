import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";
import { getBucketName, getS3Client, getUploadPrefix } from "@/lib/s3";

export const runtime = "nodejs";

/**
 * Returns a presigned PUT URL so the browser uploads directly to S3.
 * Configure bucket CORS to allow PUT from your app origin, e.g.:
 * AllowedMethods: PUT, AllowedOrigins: http://localhost:3000
 */
function safeFileName(name: string): string {
  const base = name.replace(/^.*[/\\]/, "").replace(/\0/g, "");
  return base || "unnamed";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      filename?: string;
      contentType?: string;
    };

    const filename = safeFileName(
      typeof body.filename === "string" ? body.filename : "unnamed",
    );
    const contentType =
      typeof body.contentType === "string" && body.contentType.trim()
        ? body.contentType.trim()
        : "application/octet-stream";

    const prefix = getUploadPrefix();
    const key = `${prefix}/${Date.now()}-${filename}`;

    const client = getS3Client();
    const bucket = getBucketName();

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(client, command, { expiresIn: 300 });

    return NextResponse.json({ url, key, bucket });
  } catch (err) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
