import { useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listDocuments, uploadDocument, deleteDocument } from "../api/documents";

export default function DocumentsPage() {
  const qc = useQueryClient();
  const inputRef = useRef();

  const { data, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => listDocuments().then((r) => r.data),
  });

  const upload = useMutation({
    mutationFn: (file) => uploadDocument(file),
    onSuccess: () => qc.invalidateQueries(["documents"]),
  });

  const remove = useMutation({
    mutationFn: (id) => deleteDocument(id),
    onSuccess: () => qc.invalidateQueries(["documents"]),
  });

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) upload.mutate(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) upload.mutate(file);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-bold mb-6">Documents</h2>

      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-400 transition-colors mb-8"
      >
        <input ref={inputRef} type="file" accept=".md,.txt" className="hidden" onChange={handleFile} />
        {upload.isPending ? (
          <p className="text-sm text-gray-500">Uploading…</p>
        ) : (
          <>
            <p className="text-gray-500 text-sm">Drop a Markdown file here or click to browse</p>
            <p className="text-xs text-gray-400 mt-1">.md, .txt supported</p>
          </>
        )}
      </div>

      {upload.isError && (
        <p className="text-sm text-red-600 mb-4">Upload failed. Please try again.</p>
      )}

      {/* Document list */}
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : data?.length === 0 ? (
        <p className="text-sm text-gray-500">No documents uploaded yet.</p>
      ) : (
        <ul className="space-y-2">
          {data?.map((doc) => (
            <li
              key={doc.document_id}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{doc.filename}</p>
                <p className="text-xs text-gray-400">ID: {doc.document_id}</p>
              </div>
              <button
                onClick={() => remove.mutate(doc.document_id)}
                disabled={remove.isPending}
                className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
