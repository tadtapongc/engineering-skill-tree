import foundation from "./study/foundation.ts";
import mechanical from "./study/mechanical.ts";
import ece from "./study/ece.ts";
import software from "./study/software.ts";
import civil from "./study/civil.ts";
import environmental from "./study/environmental.ts";
import chemical from "./study/chemical.ts";
import industrial from "./study/industrial.ts";
import water from "./study/water.ts";
import transportation from "./study/transportation.ts";
import constructionPe from "./study/construction-pe.ts";
import geotechnical from "./study/geotechnical.ts";
import structuralPe from "./study/structural-pe.ts";
import hvacPe from "./study/hvac-pe.ts";
import machinePe from "./study/machine-pe.ts";
import thermalPe from "./study/thermal-pe.ts";
import powerPe from "./study/power-pe.ts";
import eccPe from "./study/ecc-pe.ts";
import computerPe from "./study/computer-pe.ts";
import controlPe from "./study/control-pe.ts";
import bioprocessEng from "./study/bioprocess-eng.ts";
import airQuality from "./study/air-quality.ts";
import siteRemediation from "./study/site-remediation.ts";
import operationsResearch from "./study/operations-research.ts";
import qualityReliability from "./study/quality-reliability.ts";
import supplyChain from "./study/supply-chain.ts";
import humanFactorsErgo from "./study/human-factors.ts";
import aiMl from "./study/ai-ml.ts";
import cybersecurity from "./study/cybersecurity.ts";
import dataEngineering from "./study/data-engineering.ts";
import gamesGraphics from "./study/games-graphics.ts";
import cloudDistributed from "./study/cloud-distributed.ts";
import webMobile from "./study/web-mobile.ts";

/**
 * What to learn in each topic. A thing is listed only when the exam list, a textbook or a university course names it,
 * or names the section it is a part of. What another topic in the tree teaches is not repeated.
 */
export interface Study {
  what: string;
  /** Term, short meaning, and where it is named: a list or book from sources.ts, the section, and its words there. */
  learn: [term: string, meaning: string, from: string][];
  /** Each goal finishes the sentence "You know it when you can ...". */
  goals: string[];
}

export const STUDY: Record<string, Study> = {
  ...foundation, ...mechanical, ...ece, ...software, ...civil, ...environmental, ...chemical, ...industrial, ...water, ...transportation, ...constructionPe, ...geotechnical, ...structuralPe, ...hvacPe, ...machinePe, ...thermalPe, ...powerPe, ...eccPe, ...computerPe, ...controlPe, ...bioprocessEng, ...airQuality, ...siteRemediation, ...operationsResearch, ...qualityReliability, ...supplyChain, ...humanFactorsErgo, ...aiMl, ...cybersecurity, ...dataEngineering, ...gamesGraphics, ...cloudDistributed, ...webMobile,
};
