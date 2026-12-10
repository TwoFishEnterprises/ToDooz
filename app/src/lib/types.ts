// Data model — see BRIEF.md, "Data model". Ask Drew before changing it.

export type ID = string;

export interface Project {
  id: ID;
  name: string;
  client: string;
  address: string;
  createdAt: number;
  updatedAt: number;
}

export interface Building {
  id: ID;
  projectId: ID;
  name: string;
  type: string;
  createdAt: number;
  updatedAt: number;
}

export interface Area {
  id: ID;
  buildingId: ID;
  name: string; // floor, elevation or room
  createdAt: number;
}

export const CATEGORIES = [
  'Roof / Walls',
  'Windows',
  'Stairwells',
  'Compartmentalization',
  'Wall openings',
  'Doors',
  'Other building item',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const SEVERITIES = ['Low', 'Medium', 'High'] as const;
export type Severity = (typeof SEVERITIES)[number];

export interface Finding {
  id: ID;
  areaId: ID;
  buildingId: ID;
  category: Category;
  issue: string;
  count: number;
  description: string;
  severity: Severity;
  createdAt: number;
  updatedAt: number;
}

export interface Media {
  id: ID;
  findingId: ID | null; // null = unassigned photo dump
  buildingId: ID;
  blob: Blob;
  verified: boolean;
  caption: string;
  source: 'camera' | 'google-photos';
  createdAt: number;
}

/** A finding is report-ready only with a written description and at least one verified photo. */
export function isReportReady(f: Finding, media: Media[]): boolean {
  return f.description.trim().length > 0 && media.some((m) => m.findingId === f.id && m.verified);
}
