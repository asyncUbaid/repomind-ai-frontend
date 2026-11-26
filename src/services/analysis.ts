import { api } from "./api";
import type { FeatureImpactReport } from "../types";

export async function analyzeImpact(repositoryId: number, featureRequest: string): Promise<FeatureImpactReport> {
  return (await api.post(`/api/repositories/${repositoryId}/analyze-impact`, { feature_request: featureRequest })).data;
}
