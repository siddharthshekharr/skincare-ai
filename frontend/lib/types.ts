export interface ProductOption {
  name: string;
  price: string;
}

export interface RoutineStep {
  step: number;
  name: string;
  options: ProductOption[];
}

export interface Recommendation {
  description: string;
  morning: RoutineStep[];
  night: RoutineStep[];
  dos: string[];
  donts: string[];
}

export interface PredictionResult {
  predicted_class: "acne" | "dry" | "normal";
  confidence: number;
  probabilities: Record<string, number>;
  recommendation: Recommendation;
}
