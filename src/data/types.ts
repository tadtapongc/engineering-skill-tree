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

export interface SpecializationTopic extends Topic {
  /** Lettered items of the exam list, such as "1D". Without an exam: sources, such as "doran section 13.4". */
  items: string[];
}

/** A small extra tree that continues from one major. Its topics may need main-tree topics, each other, or topics of other specializations. */
export interface SpecializationData {
  id: string;
  name: string;
  major: MajorId;
  /** The official exam list the topics come from. Left out when there is no exam. */
  url?: string;
  /** Something the reader should know about where it is placed. */
  note?: string;
  /** Topics elsewhere, in the main tree or another specialization, that cover the remaining exam items. */
  alsoOnExam: string[];
  topics: SpecializationTopic[];
}

type Make = (id: string, name: string, needs: string[], description: string, use: string, also?: MajorId[]) => Topic;

/** A single topic. */
export const t: Make = (id, name, needs, description, use, also = []) => ({ id, name, core: false, needs, description, use, also });
/** A core subject. */
export const c: Make = (id, name, needs, description, use, also = []) => ({ id, name, core: true, needs, description, use, also });
