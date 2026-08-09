import React, { useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Select from "../../components/ui/Select";
// Input removed
import { StatusBadge } from "../../components/ui/Badge";
import { useNotifications } from "../../contexts/NotificationContext";
import { FileText, FileDigit, Calendar, Trash2, Plus, Upload } from "lucide-react";
import { formatDate } from "../../utils/formatters";

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
}

export const Documents: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [docType, setDocType] = useState("resume");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);

  const [documents, setDocuments] = useState<DocumentItem[]>([
    { id: "DOC-101", name: "Rajan_Mehta_Mining_Resume.pdf", type: "Resume", uploadedAt: "2026-06-15T00:00:00Z", status: "approved" },
    { id: "DOC-102", name: "Aadhaar_Card_Verified.pdf", type: "ID Proof", uploadedAt: "2026-06-15T00:00:00Z", status: "approved" },
    { id: "DOC-103", name: "DGMS_Overman_Certificate.pdf", type: "Certification", uploadedAt: "2026-06-16T00:00:00Z", status: "pending" },
  ]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName) {
      showError("Please attach a file first");
      return;
    }
    setUploading(true);
    setTimeout(() => {
      const typeLabel = docType === "resume" ? "Resume" : docType === "id_proof" ? "ID Proof" : "Certification";
      const newDoc: DocumentItem = {
        id: `DOC-${Date.now().toString().slice(-3)}`,
        name: fileName,
        type: typeLabel,
        uploadedAt: new Date().toISOString(),
        status: "pending",
      };
      setDocuments([newDoc, ...documents]);
      setUploading(false);
      setIsOpen(false);
      setFileName("");
      showSuccess("Document uploaded successfully! Pending verification queue review.");
    }, 1000);
  };

  const handleDelete = (id: string) => {
    setDocuments(documents.filter((d) => d.id !== id));
    showSuccess("Document deleted successfully");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center justify-between select-none">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-black text-text-primary tracking-wide">My Credentials & Documents</h2>
          <p className="text-xs text-text-secondary">Keep your certifications, resume, and ID records updated.</p>
        </div>
        <Button size="sm" onClick={() => setIsOpen(true)} icon={Plus}>
          Upload Document
        </Button>
      </div>

      {/* Documents Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
        {documents.map((doc) => (
          <Card key={doc.id} className="relative flex flex-col justify-between gap-5 select-none group border-border/80">
            {/* Hover Glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none border border-primary/20 rounded-xl glow-blue" />

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-surface border border-border flex items-center justify-center text-primary shrink-0">
                {doc.type === "Resume" ? <FileText className="h-5 w-5" /> : <FileDigit className="h-5 w-5" />}
              </div>
              <div className="flex-1 overflow-hidden">
                <h4 className="text-sm font-bold text-text-primary truncate">{doc.name}</h4>
                <span className="text-[10px] text-text-muted mt-0.5 block font-mono">{doc.id}</span>
                <span className="text-xs font-semibold text-text-secondary mt-1.5 block">{doc.type}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-4.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-text-muted">
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDate(doc.uploadedAt)}</span>
              </div>
              <div className="flex items-center gap-3 z-10">
                <StatusBadge status={doc.status} />
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="text-text-muted hover:text-danger p-1 rounded transition"
                  aria-label="Delete document"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Upload Document Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Upload Credentials">
        <form onSubmit={handleUploadSubmit} className="flex flex-col gap-5">
          <Select
            label="Document Classification"
            options={[
              { value: "resume", label: "Resume (PDF)" },
              { value: "id_proof", label: "National ID Proof (Aadhaar/PAN/Passport)" },
              { value: "certification", label: "Industrial Certification Certificate" },
            ]}
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
              Attach Credentials File (PDF only, max 5MB)
            </label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFileName(`${docType === "resume" ? "My_New_Resume" : "Cert_Verified"}_${Date.now().toString().slice(-4)}.pdf`)}
                icon={Upload}
              >
                Choose File
              </Button>
              <span className="text-xs font-semibold text-text-secondary truncate">
                {fileName || "No file selected"}
              </span>
            </div>
          </div>

          <Button type="submit" loading={uploading} className="w-full py-3 mt-4">
            Upload Credentials File
          </Button>
        </form>
      </Modal>
    </div>
  );
};
export default Documents;
