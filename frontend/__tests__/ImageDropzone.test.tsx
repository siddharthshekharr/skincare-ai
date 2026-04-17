import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ImageDropzone from "@/components/ImageDropzone";

describe("ImageDropzone", () => {
  const defaultProps = {
    onFileSelect: vi.fn(),
    preview: null,
    isLoading: false,
    onAnalyze: vi.fn(),
    onClear: vi.fn(),
    error: null,
    setError: vi.fn(),
  };

  it("renders upload instructions when no preview", () => {
    render(<ImageDropzone {...defaultProps} />);
    expect(screen.getByText(/drag & drop/i)).toBeInTheDocument();
  });

  it("shows Analyze button disabled when no file", () => {
    render(<ImageDropzone {...defaultProps} />);
    const btn = screen.getByRole("button", { name: /analyze my skin/i });
    expect(btn).toBeDisabled();
  });

  it("shows Analyze button enabled when preview present", () => {
    render(<ImageDropzone {...defaultProps} preview="blob:test" />);
    const btn = screen.getByRole("button", { name: /analyze my skin/i });
    expect(btn).toBeEnabled();
  });

  it("shows preview image when provided", () => {
    render(<ImageDropzone {...defaultProps} preview="blob:test" />);
    const img = screen.getByAltText("Preview");
    expect(img).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<ImageDropzone {...defaultProps} preview="blob:test" isLoading={true} />);
    expect(screen.getByText(/analyzing/i)).toBeInTheDocument();
  });

  it("displays error message", () => {
    render(<ImageDropzone {...defaultProps} error="File too large" />);
    expect(screen.getByText("File too large")).toBeInTheDocument();
  });
});
