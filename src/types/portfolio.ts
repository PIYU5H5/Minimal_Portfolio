import type { LucideIcon } from 'lucide-react';

export interface IdentityFacet {
  id: string;
  label: string;
  color: string;
  softBg: string;
  note: string;
}

export interface StudioNotification {
  id: string;
  time: string;
  title: string;
  body: string;
  impact: string;
  accent: string;
}

export interface TrustStat {
  target: number;
  prefix?: string;
  suffix: string;
  label: string;
}

export interface Chapter {
  id: string;
  num: string;
  short: string;
  title: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectLink {
  name: string;
  desc?: string;
  url: string;
}

export type ProjectArtwork =
  | 'elvion'
  | 'websites'
  | 'automation'
  | 'admission'
  | 'leadlens'
  | 'neptune'
  | 'neural'
  | 'truthteller';

export interface Project {
  id: string;
  index: string;
  title: string;
  category: 'Websites & Brands' | 'AI & Automation' | 'Platforms & Apps';
  badge: string;
  accent: string;
  period: string;
  oneLiner: string;
  problem: string;
  solution: string;
  impact: string;
  metrics: ProjectMetric[];
  liveUrl?: string;
  githubUrl?: string;
  showcaseSites?: ProjectLink[];
  demoLinks?: ProjectLink[];
  stack: string[];
  architecture: string;
  artwork: ProjectArtwork;
}

export interface ServiceItem {
  id: string;
  icon: LucideIcon;
  accent: string;
  title: string;
  short: string;
  timeline: string;
  idealFor: string;
  deliverables: string[];
}

export interface PlaygroundLetter {
  char: string;
  color: string;
  title: string;
  caption: string;
}

export interface SketchbookCard {
  id: string;
  tag: string;
  title: string;
  accent: string;
  body: string;
}

export interface JourneyRow {
  period: string;
  role: string;
  org: string;
  badge: string;
  summary: string;
}

export interface Recognition {
  title: string;
  org: string;
  desc: string;
}

export interface SkillEntry {
  name: string;
  level: number;
}

export interface CapabilityGroup {
  group: string;
  accent: string;
  desc: string;
  skills: SkillEntry[];
}
