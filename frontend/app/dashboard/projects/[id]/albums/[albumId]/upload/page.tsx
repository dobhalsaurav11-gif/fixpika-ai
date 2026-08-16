"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function UploadPhotosPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const projectId = String(params.id);
  const albumId = String(params.albumId);

  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload() {
    if (!files.length || uploading) return;

    setUploading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw new Error(`AUTH ERROR: ${authError.message}`);
      }

      if (!user) {
        throw new Error("AUTH ERROR: No authenticated user");
      }

      setMessage(`Authenticated: ${user.id}`);

      for (const file of files) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${projectId}/${albumId}/${crypto.randomUUID()}-${safeName}`;

        const { error: storageError } = await supabase.storage
          .from("photos")
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });

        if (storageError) {
          throw new Error(`STORAGE ERROR: ${storageError.message}`);
        }

        setMessage("Storage upload OK. Saving photo record...");

        const {
          data: { publicUrl },
        } = supabase.storage.from("photos").getPublicUrl(path);

        const { error: photoError } = await supabase
          .from("photos")
          .insert({
            album_id: albumId,
            filename: file.name,
            file_url: publicUrl,
            mime_type: file.type,
            file_size: file.size,
          });

        if (photoError) {
          throw new Error(`PHOTOS INSERT ERROR: ${photoError.message}`);
        }
      }

      setMessage(`${files.length} photo(s) uploaded successfully.`);
      setFiles([]);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">

        <Link
          href={`/dashboard/projects/${projectId}/albums/${albumId}`}
          className="text-sm text-zinc-500 hover:text-white"
        >
          ← Back to Album
        </Link>

        <div className="mt-8">
          <p className="text-sm text-violet-300">PHOTO UPLOAD</p>

          <h1 className="mt-2 text-3xl font-bold">
            Upload photos
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            Select one or more photos to add to this album.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) =>
              setFiles(Array.from(event.target.files || []))
            }
            className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-xl file:border-0 file:bg-violet-500 file:px-4 file:py-2 file:font-semibold file:text-white"
          />

          {files.length > 0 && (
            <p className="mt-4 text-sm text-zinc-400">
              {files.length} photo(s) selected
            </p>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={!files.length || uploading}
            className="mt-6 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload photos"}
          </button>

          {message && (
            <p className="mt-5 rounded-2xl bg-white/[0.05] p-4 text-sm text-zinc-300">
              {message}
            </p>
          )}
        </div>

      </div>
    </main>
  );
}
