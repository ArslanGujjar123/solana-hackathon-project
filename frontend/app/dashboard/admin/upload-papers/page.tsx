"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, FileText, History, TrendingUp, UploadCloud } from "lucide-react";
import { uploadApi, type Upload } from "@/lib/api/client";

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AdminUploadPapersPage() {
  const [recentUploads, setRecentUploads] = useState<Upload[]>([]);
  const [totalMonthly, setTotalMonthly] = useState<number>(0);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Form state
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [board, setBoard] = useState("");
  const [paperType, setPaperType] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<Upload | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    uploadApi
      .history(10, 0)
      .then((uploads) => {
        setRecentUploads(uploads);
        setTotalMonthly(uploads.length);
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError("Please select a PDF file.");
      return;
    }
    setUploadError(null);
    setUploadSuccess(null);
    setUploading(true);
    try {
      const result = await uploadApi.submit(file);
      setUploadSuccess(result);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      // Refresh history
      const updated = await uploadApi.history(10, 0);
      setRecentUploads(updated);
      setTotalMonthly(updated.length);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const statusDot = (status: string) => {
    if (status === "scored") return "bg-emerald-500";
    if (status === "processing") return "bg-amber-500";
    return "bg-muted-foreground";
  };

  const statusLabel = (status: string) => {
    if (status === "scored") return "Completed";
    if (status === "processing") return "Processing";
    return status;
  };

  const statusTone = (status: string) => {
    if (status === "scored") return "text-emerald-600";
    if (status === "processing") return "text-amber-600";
    return "text-muted-foreground";
  };

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row">
        {/* Upload form */}
        <section className="flex-1">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Upload New Paper
            </h1>
            <p className="mt-1 text-sm text-muted-foreground md:text-base">
              Fill in the metadata and upload the educational paper PDF.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                <FileText className="size-5 text-primary" />
                Paper Metadata
              </h2>
            </div>

            <form className="space-y-8 p-8" onSubmit={handleSubmit}>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Grade */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">
                    Class / Grade
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select Grade</option>
                    <option>Grade 9</option>
                    <option>Grade 10</option>
                    <option>Grade 11 (First Year)</option>
                    <option>Grade 12 (Second Year)</option>
                  </select>
                </div>

                {/* Subject */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select Subject</option>
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Chemistry</option>
                    <option>Biology</option>
                    <option>Computer Science</option>
                  </select>
                </div>

                {/* Board */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">
                    Board
                  </label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select Board</option>
                    <option>FBISE (Federal Board)</option>
                    <option>BISE Lahore</option>
                    <option>BISE Karachi</option>
                    <option>Cambridge O-Level</option>
                  </select>
                </div>

                {/* Paper Type */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">
                    Paper Type
                  </label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select Type</option>
                    <option>Annual Examination</option>
                    <option>Supplementary Examination</option>
                    <option>Mock Paper</option>
                    <option>Model Paper</option>
                  </select>
                </div>
              </div>

              {/* File upload */}
              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground">
                  Upload PDF File
                </label>
                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-12 text-center transition-all hover:border-primary/50 hover:bg-primary/5">
                  <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-card text-primary shadow-sm transition-transform group-hover:scale-110">
                    <UploadCloud className="size-8" />
                  </div>
                  <p className="text-lg font-bold text-foreground">
                    {file ? file.name : "Drag and drop PDF here"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    or click to browse from your computer
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-6 py-2.5 text-sm font-bold text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                    <UploadCloud className="size-4" />
                    Browse Files
                  </span>
                  <p className="mt-4 text-xs italic text-muted-foreground">
                    Supported format: PDF (Max size: 10 MB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              {uploadError && (
                <p className="text-sm text-destructive">{uploadError}</p>
              )}

              {uploadSuccess && (
                <div className="rounded-xl border border-green-300 bg-green-50 p-4 dark:bg-green-900/20">
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    Upload successful! AI is scoring the paper.
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    Reward: {uploadSuccess.reward_tokens} COIN
                    {uploadSuccess.ai_score !== null
                      ? ` · AI Score: ${uploadSuccess.ai_score}`
                      : ""}
                  </p>
                </div>
              )}

              <div className="flex justify-center pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex min-w-[240px] items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90 disabled:opacity-60"
                >
                  <UploadCloud className="size-5" />
                  {uploading ? "Uploading…" : "Upload Paper"}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Sidebar */}
        <aside className="w-full space-y-6 lg:w-80">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h3 className="mb-6 flex items-center gap-2 text-base font-bold text-foreground">
              <History className="size-5 text-primary" />
              Recent Uploads
            </h3>
            {loadingHistory ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : recentUploads.length === 0 ? (
              <p className="text-sm text-muted-foreground">No uploads yet.</p>
            ) : (
              <div className="space-y-5">
                {recentUploads.map((upload) => (
                  <div key={upload.id} className="flex gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                      <FileText className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {upload.filename}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(upload.created_at).toLocaleDateString()}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span
                          className={`size-2 rounded-full ${statusDot(upload.status)}`}
                        />
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${statusTone(upload.status)}`}
                        >
                          {statusLabel(upload.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats card */}
          <div className="group relative overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/30">
            <Activity className="absolute -bottom-4 -right-4 size-20 text-white/10 transition-transform group-hover:scale-110" />
            <p className="text-xs font-medium uppercase tracking-wider text-primary-foreground/80">
              Total Uploads (Recent)
            </p>
            <h4 className="mt-2 text-3xl font-black">{totalMonthly}</h4>
            <div className="mt-4 flex items-center gap-1 text-emerald-300">
              <TrendingUp className="size-4" />
              <span className="text-xs font-bold">Live from backend</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
