import { api } from "./api";
import type { Repository, RepositoryFile } from "../types";

export async function listRepositories(): Promise<Repository[]> {
  return (await api.get("/api/repositories")).data;
}

export async function addRepository(url: string): Promise<Repository> {
  return (await api.post("/api/repositories", { url })).data;
}

export async function getRepository(id: number): Promise<Repository> {
  return (await api.get(`/api/repositories/${id}`)).data;
}

export async function deleteRepository(id: number): Promise<void> {
  await api.delete(`/api/repositories/${id}`);
}

export async function indexRepository(id: number) {
  return (await api.post(`/api/repositories/${id}/index`)).data;
}

export async function getIndexStatus(id: number) {
  return (await api.get(`/api/repositories/${id}/index-status`)).data;
}

export async function getRepositoryFiles(id: number): Promise<RepositoryFile[]> {
  return (await api.get(`/api/repositories/${id}/files`)).data;
}

export async function getRepositoryStructure(id: number) {
  return (await api.get(`/api/repositories/${id}/structure`)).data;
}
