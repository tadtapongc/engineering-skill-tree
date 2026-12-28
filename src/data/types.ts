export type MajorId = "software" | "ece" | "mechanical" | "civil" | "environmental" | "chemical" | "industrial";
export type RegionId = MajorId | "foundation";

export interface Topic {
  id: string;
  name: string;
  /** Core subjects are drawn larger than single topics. */
  core: boolean;
  /** Topics to learn first. */
  needs: string[];
  description: string;
  use: string;
  /** Majors that teach this directly, besides the topic's own region. */
  also: MajorId[];
}

type Make = (id: string, name: string, needs: string[], description: string, use: string, also?: MajorId[]) => Topic;

/** A single topic. */
export const t: Make = (id, name, needs, description, use, also = []) => ({ id, name, core: false, needs, description, use, also });
/** A core subject. */
export const c: Make = (id, name, needs, description, use, also = []) => ({ id, name, core: true, needs, description, use, also });
