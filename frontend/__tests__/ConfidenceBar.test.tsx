import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ConfidenceBar from "@/components/ConfidenceBar";

describe("ConfidenceBar", () => {
  const probabilities = { acne: 0.8, dry: 0.15, normal: 0.05 };

  it("renders 3 bars", () => {
    render(<ConfidenceBar probabilities={probabilities} />);
    const bars = screen.getByTestId("confidence-bar");
    const labels = bars.querySelectorAll(".capitalize");
    expect(labels).toHaveLength(3);
  });

  it("displays correct percentages", () => {
    render(<ConfidenceBar probabilities={probabilities} />);
    expect(screen.getByText("80.0%")).toBeInTheDocument();
    expect(screen.getByText("15.0%")).toBeInTheDocument();
    expect(screen.getByText("5.0%")).toBeInTheDocument();
  });

  it("displays class names", () => {
    render(<ConfidenceBar probabilities={probabilities} />);
    expect(screen.getByText("acne")).toBeInTheDocument();
    expect(screen.getByText("dry")).toBeInTheDocument();
    expect(screen.getByText("normal")).toBeInTheDocument();
  });
});
