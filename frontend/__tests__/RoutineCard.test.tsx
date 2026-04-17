import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import RoutineCard from "@/components/RoutineCard";
import type { RoutineStep } from "@/lib/types";

describe("RoutineCard", () => {
  const step: RoutineStep = {
    step: 1,
    name: "Cleanser",
    options: [
      { name: "Himalaya Purifying Neem Face Wash", price: "\u20B9100" },
      { name: "Minimalist Salicylic Acid Face Wash", price: "\u20B9299" },
      { name: "Dot & Key Pore Clarifying Cleanser", price: "\u20B9595" },
    ],
  };

  it("renders step name", () => {
    render(<RoutineCard step={step} />);
    expect(screen.getByText("Cleanser")).toBeInTheDocument();
  });

  it("renders step number in badge", () => {
    render(<RoutineCard step={step} />);
    // Step number appears in badge, table cell, and mobile view
    const elements = screen.getAllByText("1");
    expect(elements.length).toBeGreaterThanOrEqual(1);
  });

  it("renders 3 product options", () => {
    render(<RoutineCard step={step} />);
    // Each product appears in both desktop table and mobile view
    const product1 = screen.getAllByText("Himalaya Purifying Neem Face Wash");
    const product2 = screen.getAllByText("Minimalist Salicylic Acid Face Wash");
    const product3 = screen.getAllByText("Dot & Key Pore Clarifying Cleanser");
    expect(product1.length).toBeGreaterThanOrEqual(1);
    expect(product2.length).toBeGreaterThanOrEqual(1);
    expect(product3.length).toBeGreaterThanOrEqual(1);
  });

  it("renders prices", () => {
    render(<RoutineCard step={step} />);
    // Prices appear in both desktop table and mobile view
    const price1 = screen.getAllByText("\u20B9100");
    const price2 = screen.getAllByText("\u20B9299");
    const price3 = screen.getAllByText("\u20B9595");
    expect(price1.length).toBeGreaterThanOrEqual(1);
    expect(price2.length).toBeGreaterThanOrEqual(1);
    expect(price3.length).toBeGreaterThanOrEqual(1);
  });
});
