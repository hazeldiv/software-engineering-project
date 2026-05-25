"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, AlertTriangle, Lightbulb } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalyze: (file: File, strictMatch: boolean, saveTheFood: boolean) => Promise<void>;
}

export function ScanModal({ isOpen, onClose, onAnalyze }: ScanModalProps) {
  const [strictMatch, setStrictMatch] = useState(false);
  const [saveTheFood, setSaveTheFood] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
      setSelectedFile(file);
    } else {
      toast("Please upload a valid JPEG or PNG image.", "error");
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "image/jpeg" || file.type === "image/png") {
        setSelectedFile(file);
      } else {
        toast("Please upload a valid JPEG or PNG image.", "error");
      }
    }
  }, []);

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast("Please select an image first.", "error");
      return;
    }

    setIsLoading(true);
    try {
      await onAnalyze(selectedFile, strictMatch, saveTheFood);
      handleClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Analysis failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setIsDragging(false);
    setStrictMatch(false);
    setSaveTheFood(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Scan Fridge or Pantry</h3>
          <p className="text-xs text-slate-500">Analyze a picture of your kitchen contents to extract ingredients.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Dropzone */}
          <div className="flex flex-col justify-center">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center gap-3 group min-h-[220px] shadow-sm
                ${isDragging
                  ? "border-teal-500 bg-teal-50/20"
                  : "border-slate-300 bg-[#FAF9F5]/50 hover:border-teal-500 hover:bg-teal-50/20"
                }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileSelect}
                className="hidden"
              />

              {selectedFile ? (
                <>
                  <div className="p-3.5 bg-teal-50 rounded-xl border border-teal-200">
                    <Upload className="w-8 h-8 text-teal-650" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-teal-650 block">{selectedFile.name}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3.5 bg-white rounded-xl border border-slate-200 group-hover:border-teal-200 group-hover:bg-teal-50 group-hover:shadow-[0_0_15px_rgba(20,184,166,0.05)] transition-all">
                    <svg className="w-8 h-8 text-slate-400 group-hover:text-teal-650 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-700 block group-hover:text-teal-650 transition-colors">Upload Fridge Image</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Drag & drop JPEG/PNG or click to browse</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Tips & Warning */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="bg-amber-50/50 border border-amber-200/50 rounded-2xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                Scanning Tips
              </h4>
              <ul className="list-disc list-inside text-[10px] text-slate-650 space-y-1 pl-0.5 leading-relaxed">
                <li><strong>Spread items out:</strong> Lay your foodstuffs out clearly.</li>
                <li><strong>Good lighting:</strong> Make sure the interior is well-lit.</li>
                <li><strong>Single angle:</strong> Capture everything in a single, clear view.</li>
              </ul>
            </div>

            <div className="bg-rose-50/50 border border-rose-200/50 rounded-2xl p-4">
              <h4 className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                AI Notice
              </h4>
              <p className="text-[10px] text-slate-650 leading-relaxed mt-1">
                The computer vision model makes predictions based on the image contents and <strong>may not be 100% perfect</strong>. Please verify all ingredients before saving them.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAnalyze} isLoading={isLoading} disabled={!selectedFile} className="flex-1">
                Analyze Image
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export type { ScanModalProps };