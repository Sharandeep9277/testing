"use client";

import { useState } from "react";

export function FileUpload() {
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);

    const input = e.currentTarget.elements.namedItem(
      "file",
    ) as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      setStatus("Choose a file first.");
      return;
    }

    const contentType = file.type || "application/octet-stream";

    setUploading(true);
    try {
      const presignRes = await fetch("/api/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType,
        }),
      });

      const data = (await presignRes.json()) as {
        error?: string;
        url?: string;
        key?: string;
        bucket?: string;
      };

      if (!presignRes.ok) {
        throw new Error(data.error || "Failed to get upload URL");
      }
      if (!data.url) {
        throw new Error("No upload URL returned");
      }

      const putRes = await fetch(data.url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": contentType },
      });

      if (!putRes.ok) {
        throw new Error(`S3 upload failed (${putRes.status})`);
      }

      setStatus(
        `Uploaded to s3://${data.bucket}/${data.key ?? "(unknown key)"}`,
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full max-w-lg flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
    >
      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
        File
        <input
          name="file"
          type="file"
          className="font-normal text-zinc-600 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800 dark:text-zinc-400 dark:file:bg-zinc-100 dark:file:text-zinc-900 dark:hover:file:bg-zinc-200"
        />
      </label>
      <button
        type="submit"
        disabled={uploading}
        className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {uploading ? "Uploading…" : "Upload to S3"}
      </button>
      {status ? (
        <p className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">
          {status}
        </p>
      ) : null}
    </form>
  );
}
