"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/heic": [".heic"],
  "image/heif": [".heif"],
};

interface ImageDropzoneProps {
  onFileSelect: (file: File) => void;
  preview: string | null;
  isLoading: boolean;
  onAnalyze: () => void;
  onClear: () => void;
  error: string | null;
  setError: (error: string | null) => void;
}

export default function ImageDropzone({
  onFileSelect,
  preview,
  isLoading,
  onAnalyze,
  onClear,
  error,
  setError,
}: ImageDropzoneProps) {
  const [activeTab, setActiveTab] = useState("upload");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0];
        if (err.code === "file-too-large") setError("File exceeds 10MB limit");
        else if (err.code === "file-invalid-type")
          setError("Unsupported format. Use JPG, PNG, WebP, or HEIC");
        else setError(err.message);
        return;
      }
      if (acceptedFiles.length > 0) {
        setError(null);
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect, setError]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_SIZE,
    multiple: false,
  });

  // Webcam
  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
    } catch {
      setError("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
  };

  // Attach stream to video element after render
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], "webcam-capture.jpg", { type: "image/jpeg" });
          onFileSelect(file);
          stopWebcam();
        }
      },
      "image/jpeg",
      0.9
    );
  };

  useEffect(() => {
    if (activeTab !== "webcam") stopWebcam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    return () => stopWebcam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" /> Upload
          </TabsTrigger>
          <TabsTrigger value="webcam" className="flex items-center gap-2">
            <Camera className="h-4 w-4" /> Webcam
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-4">
          {preview ? (
            <div className="relative rounded-lg overflow-hidden border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-80 object-contain mx-auto"
              />
              <button
                onClick={onClear}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-background border shadow-sm"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm font-medium">
                {isDragActive ? "Drop your image here" : "Drag & drop an image, or click to browse"}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                JPG, PNG, WebP, HEIC up to 10MB
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="webcam" className="mt-4">
          {preview ? (
            <div className="relative rounded-lg overflow-hidden border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-80 object-contain mx-auto"
              />
              <button
                onClick={onClear}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-background border shadow-sm"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {stream ? (
                <>
                  <div className="rounded-lg overflow-hidden border bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full max-h-80 object-contain mx-auto"
                    />
                  </div>
                  <Button onClick={capturePhoto} className="w-full">
                    <Camera className="h-4 w-4 mr-2" /> Capture Photo
                  </Button>
                </>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-10 text-center">
                  <Camera className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                  <Button onClick={startWebcam} variant="outline">
                    Start Camera
                  </Button>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}
        </TabsContent>
      </Tabs>

      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}

      <Button
        onClick={onAnalyze}
        disabled={!preview || isLoading}
        className="w-full"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
          </>
        ) : (
          "Analyze My Skin"
        )}
      </Button>
    </div>
  );
}
