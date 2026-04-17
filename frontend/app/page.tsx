"use client";

import { useRef, useState } from "react";
import { CheckCircle2, RefreshCw, Sun, Moon, XCircle } from "lucide-react";
import type { PredictionResult } from "@/lib/types";
import ImageDropzone from "@/components/ImageDropzone";
import ConfidenceBar from "@/components/ConfidenceBar";
import RoutineCard from "@/components/RoutineCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const CLASS_META: Record<string, { emoji: string; color: string }> = {
  acne: { emoji: "\uD83D\uDD34", color: "text-red-500" },
  dry: { emoji: "\uD83D\uDFE1", color: "text-yellow-500" },
  normal: { emoji: "\uD83D\uDFE2", color: "text-green-500" },
};

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const uploaderRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = (f: File) => {
    setFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(f));
    setError(null);
    setResult(null);
  };

  const handleClear = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || `Analysis failed (${res.status})`);
      }

      const data: PredictionResult = await res.json();
      setResult(data);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const meta = result ? CLASS_META[result.predicted_class] : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <section className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          Skincare AI
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          Upload a photo of your skin and get an AI-powered diagnosis with a personalized
          skincare routine — complete with product recommendations.
        </p>
        <Button
          size="lg"
          onClick={() => uploaderRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          Get Started
        </Button>
      </section>

      {/* Uploader */}
      <section ref={uploaderRef} className="max-w-lg mx-auto mb-16" id="uploader">
        <ImageDropzone
          onFileSelect={handleFileSelect}
          preview={preview}
          isLoading={isLoading}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
          error={error}
          setError={setError}
        />
      </section>

      {/* Loading skeleton */}
      {isLoading && (
        <section className="max-w-4xl mx-auto space-y-6 mb-16">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-48 rounded-lg" />
            <Skeleton className="h-48 rounded-lg" />
          </div>
        </section>
      )}

      {/* Results */}
      {result && meta && (
        <section ref={resultRef} className="max-w-4xl mx-auto space-y-8 mb-16">
          {/* Prediction card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl sm:text-3xl">
                <span className="text-4xl">{meta.emoji}</span>
                <span className={meta.color + " capitalize"}>{result.predicted_class} Skin</span>
                <Badge variant="secondary" className="ml-auto text-base">
                  {result.confidence.toFixed(1)}%
                </Badge>
              </CardTitle>
              <CardDescription className="text-base mt-2">
                {result.recommendation.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ConfidenceBar probabilities={result.probabilities} />
            </CardContent>
          </Card>

          {/* Routine tabs */}
          <Tabs defaultValue="morning">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="morning" className="flex items-center gap-2">
                <Sun className="h-4 w-4" /> Morning Routine
              </TabsTrigger>
              <TabsTrigger value="night" className="flex items-center gap-2">
                <Moon className="h-4 w-4" /> Night Routine
              </TabsTrigger>
            </TabsList>
            <TabsContent value="morning" className="mt-4 space-y-4">
              {result.recommendation.morning.map((step) => (
                <RoutineCard key={step.step} step={step} />
              ))}
            </TabsContent>
            <TabsContent value="night" className="mt-4 space-y-4">
              {result.recommendation.night.map((step) => (
                <RoutineCard key={step.step} step={step} />
              ))}
            </TabsContent>
          </Tabs>

          {/* Do's and Don'ts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-green-600 dark:text-green-400 text-lg">
                  Do&apos;s
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.recommendation.dos.map((tip, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400 mt-0.5" />
                    <span className="text-sm">{tip}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-red-600 dark:text-red-400 text-lg">
                  Don&apos;ts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.recommendation.donts.map((tip, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <XCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                    <span className="text-sm">{tip}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Reset */}
          <div className="text-center">
            <Button variant="outline" size="lg" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-2" /> Analyze Another Photo
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
