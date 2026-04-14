import { FileUpload } from "@/components/FileUpload";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col items-stretch gap-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            S3 file upload
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            The app requests a presigned URL from the server, then your browser
            uploads the file directly to your bucket. Fill in{" "}
            <code className="rounded bg-zinc-200 px-1 py-0.5 text-xs dark:bg-zinc-800">
              .env
            </code>{" "}
            from{" "}
            <code className="rounded bg-zinc-200 px-1 py-0.5 text-xs dark:bg-zinc-800">
              .env.example
            </code>
            .
          </p>
        </div>
        <FileUpload />
      </main>
    </div>
  );
}
