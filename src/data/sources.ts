import civilSpecializations from "./civilSpecializations.ts";

const FE = "https://ncees.org/wp-content/uploads/2022/09";

/** The published lists the topics were chosen from, with the title of each numbered section used. */
const LISTS: Record<string, { name: string; url: string; sections: string[] }> = {
  chem: { name: "NCEES FE Chemical", url: `${FE}/FE-Che-CBT-specs.pdf`, sections: ["Mathematics", "Probability and Statistics", "Engineering Sciences", "Materials Science", "Chemistry and Biology", "Fluid Mechanics/Dynamics", "Thermodynamics", "Material/Energy Balances", "Heat Transfer", "Mass Transfer and Separation", "Solids Handling", "Chemical Reaction Engineering", "Economics", "Process Design", "Process Control", "Safety, Health, and Environment", "Ethics and Professional Practice"] },
  civil: { name: "NCEES FE Civil", url: `${FE}/FE-Civil-CBT-specs-1.pdf`, sections: ["Mathematics and Statistics", "Ethics and Professional Practice", "Engineering Economics", "Statics", "Dynamics", "Mechanics of Materials", "Materials", "Fluid Mechanics", "Surveying", "Water Resources and Environmental Engineering", "Structural Engineering", "Geotechnical Engineering", "Transportation Engineering", "Construction Engineering"] },
  ece: { name: "NCEES FE Electrical and Computer", url: `${FE}/FE-Electrical-and-Computer-CBT-specs.pdf`, sections: ["Mathematics", "Probability and Statistics", "Ethics and Professional Practice", "Engineering Economics", "Properties of Electrical Materials", "Circuit Analysis", "Linear Systems", "Signal Processing", "Electronics", "Power Systems", "Electromagnetics", "Control Systems", "Communications", "Computer Networks", "Digital Systems", "Computer Systems", "Software Engineering"] },
  env: { name: "NCEES FE Environmental", url: `${FE}/FE-Environmental-CBT-specs.pdf`, sections: ["Mathematics", "Probability and Statistics", "Ethics and Professional Practice", "Engineering Economics", "Fundamental Principles", "Environmental Chemistry", "Health Hazards and Risk Assessment", "Fluid Mechanics and Hydraulics", "Thermodynamics", "Surface Water Resources and Hydrology", "Groundwater, Soils, and Sediments", "Water and Wastewater", "Air Quality and Control", "Solid and Hazardous Waste", "Energy and Environment"] },
  ind: { name: "NCEES FE Industrial and Systems", url: `${FE}/FE-Industrial-and-Systems-CBT-specs.pdf`, sections: ["Mathematics", "Engineering Sciences", "Ethics and Professional Practice", "Engineering Economics", "Probability and Statistics", "Modeling and Quantitative Analysis", "Engineering Management", "Manufacturing, Service, and Other Production Systems", "Facilities and Supply Chain", "Human Factors, Ergonomics, and Safety", "Work Design", "Quality", "Systems Engineering, Analysis, and Design"] },
  mech: { name: "NCEES FE Mechanical", url: `${FE}/FE-Mechanical-CBT-specs.pdf`, sections: ["Mathematics", "Probability and Statistics", "Ethics and Professional Practice", "Engineering Economics", "Electricity and Magnetism", "Statics", "Dynamics, Kinematics, and Vibrations", "Mechanics of Materials", "Material Properties and Processing", "Fluid Mechanics", "Thermodynamics", "Heat Transfer", "Measurements, Instrumentation, and Controls", "Mechanical Design and Analysis"] },
  swebok: { name: "SWEBOK v4", url: "https://www.computer.org/education/bodies-of-knowledge/software-engineering", sections: ["Software Requirements", "Software Architecture", "Software Design", "Software Construction", "Software Testing", "Software Engineering Operations", "Software Maintenance", "Software Configuration Management", "Software Engineering Management", "Software Engineering Process", "Software Engineering Models and Methods", "Software Quality", "Software Security", "Software Engineering Professional Practice", "Software Engineering Economics", "Computing Foundations", "Mathematical Foundations", "Engineering Foundations"] },
};

/**
 * "list section" for each topic: "mech 6C" is section 6, item C; "swebok 16.5" is chapter 16, topic 5.
 * "own" marks a topic that is not an item on any of the lists.
 */
export const SOURCES: Record<string, string> = {
  // Shared foundation
  algebra: "ece 1A", vectors: "civil 1C", linalg: "ece 1G", calculus: "ece 1E", multivar: "mech 1B", ode: "ece 1F",
  complex: "ece 1B", numerical: "mech 1E", discrete: "ece 1C", probability: "ind 5A", statistics: "mech 2",
  regression: "mech 2D", hypothesis: "env 2E", uncertainty: "mech 13D", units: "chem 1F", kinematics: "mech 7A", newton: "mech 7C",
  energy: "mech 7D", em: "mech 5", gases: "env 9C", atoms: "own", reactions: "env 6A", chemistry: "chem 5A",
  biology: "chem 5D", matprops: "mech 9A", materials: "mech 9", corrosion: "mech 9I", fluidprops: "mech 10A",
  fluidstatics: "mech 10B", bernoulli: "chem 6D", fluids: "mech 10", pipeflow: "mech 10D", pumps: "env 8D",
  thermolaws: "mech 11C", thermo: "mech 11", programming: "swebok 16.4", tvm: "mech 4A", costs: "mech 4B",
  econ: "mech 4", ethics: "mech 3A", safety: "mech 3B", contracts: "chem 17B", practice: "mech 3", drawing: "mech 14M",
  // Mechanical
  forces: "mech 6A", equilibrium: "mech 6C", centroids: "mech 6E", statics: "mech 6", rigidbody: "mech 7F", impulse: "mech 7E", vessels: "mech 14E", combustion: "mech 11K",
  dynamics: "mech 7", vibrations: "mech 7K", mechanisms: "mech 7G", stress: "civil 6B", bending: "mech 8D",
  torsion: "mech 8E", mom: "mech 8", mohr: "mech 8B", fatigue: "mech 9J", machine: "mech 14", gears: "mech 14F",
  joining: "mech 14I", gdt: "mech 14J", conduction: "mech 12A", convection: "mech 12B", radiation: "mech 12C",
  heattransfer: "mech 12", heatex: "mech 12E", powercycles: "mech 11F", hvac: "mech 11J", compressible: "mech 10F",
  // Electrical and Computer
  dc: "ece 6A", thevenin: "ece 6C", phasors: "ece 6F", circuits: "ece 6", semiconductors: "ece 5A",
  transistors: "ece 9A", opamps: "ece 9B", electronics: "ece 9", powerelec: "ece 9E", fourier: "ece 13B",
  laplace: "ece 7C", signals: "ece 7", dsp: "ece 8", feedback: "ece 12A", stability: "ece 12C", controls: "ece 12",
  pid: "chem 15B", sensors: "mech 13A", threephase: "ece 10A", transformers: "ece 10C", motors: "ece 10D",
  power: "ece 10", maxwell: "ece 11B", txlines: "ece 11C", comms: "ece 13", logic: "ece 15B", statemachines: "ece 15G",
  digital: "ece 15", fpga: "ece 15F", computerarch: "ece 16", embedded: "own",
  // Software
  controlflow: "ece 17C", datastruct: "ece 17B", complexity: "ece 17A", algorithms: "swebok 16.3",
  databases: "swebok 16.6", os: "swebok 16.5", concurrency: "swebok 3.3", networks: "ece 14", netsec: "ece 14E",
  versioncontrol: "swebok 8", unittest: "swebok 5.2", testing: "swebok 5", requirements: "swebok 1",
  usability: "swebok 16.8", modeling: "swebok 11.1", patterns: "swebok 3.4", softdesign: "swebok 3",
  architecture: "swebok 2", codequality: "swebok 12", cicd: "swebok 7.4", operations: "swebok 6", maintenance: "swebok 7",
  lifecycle: "swebok 10.2", softsecurity: "swebok 13", ml: "swebok 16.9",
  // Civil
  trusses: "civil 4D", loads: "civil 11F", deflection: "civil 11B", buckling: "mech 8J", structural: "civil 11",
  indeterminate: "civil 11E", steel: "civil 11G", concretemix: "civil 7A", concrete: "civil 11H", soils: "civil 12A",
  effstress: "civil 12D", soilstrength: "civil 12F", consolidation: "civil 12I", geotech: "civil 12",
  foundations: "civil 12H", slopes: "civil 12J", leveling: "civil 9E", surveying: "civil 9", earthwork: "civil 9C",
  roads: "civil 13A", traffic: "civil 13C", transport: "civil 13", pavement: "civil 13B", openchannel: "env 8C",
  waterdist: "civil 10D", stormwater: "civil 10F", waterres: "civil 10", estimating: "civil 14D", construction: "civil 14",
  // Environmental
  watercycle: "env 10E", runoff: "env 10A", hydrology: "env 10", groundwater: "env 11B", partitioning: "env 6D",
  transportcontam: "env 11B", remediation: "env 11D", waterquality: "env 12A", microbiology: "chem 5D",
  phystreat: "env 12C", chemtreat: "env 12D", biotreat: "env 12E", watertreat: "env 12", sludge: "env 12F",
  reuse: "env 12G", airpollutants: "env 13A", dispersion: "env 13D", aircontrol: "env 13E", airquality: "env 13",
  solidwaste: "env 14B", landfill: "env 14C", hazwaste: "env 14F", waste: "env 14", toxicology: "env 7A",
  riskassess: "env 7", envhealth: "env 3C", energyimpact: "env 15B",
  // Chemical
  massbalance: "chem 8A", recycle: "chem 8E", energybalance: "chem 8C", balances: "chem 8", phaseeq: "chem 7F",
  rxneq: "chem 7G", chemthermo: "chem 7", organic: "chem 5B", biochem: "chem 5D", kinetics: "chem 12A",
  catalysis: "chem 12F", reactors: "chem 12E", rxneng: "chem 12", bioprocess: "chem 5E", diffusion: "chem 10A",
  masstransfer: "chem 10B", distillation: "chem 10C", absorption: "chem 10C", separations: "chem 10",
  drying: "chem 10F", solids: "chem 11", pfd: "chem 14A", processdesign: "chem 14", processcontrol: "chem 15",
  hazop: "chem 16C", processsafety: "chem 16",
  // Industrial and Systems
  doe: "ind 5E", lp: "ind 6B", queues: "ind 6C", opsresearch: "ind 6", simulation: "ind 6C", forecasting: "ind 8C",
  inventory: "ind 8D", mfg: "ind 8A", prodplanning: "ind 8D", layout: "ind 9A", production: "ind 8",
  supplychain: "ind 9C", methods: "ind 11A", timestudy: "ind 11B", lean: "ind 8E", workdesign: "ind 11",
  ergonomics: "ind 10C", humanfactors: "ind 10A", controlcharts: "ind 12B", quality: "ind 12", sixsigma: "ind 12A",
  schedulingcpm: "ind 7B", projmgmt: "ind 7B", depreciation: "ind 4D", decisions: "ind 7D", reliability: "ind 13E", fmea: "ind 13C",
  systems: "ind 13",
};

/** The published list a topic came from, or null when it was added for this tree. */
/** Textbooks and university courses that name things to learn which the exam lists leave out. */
const BOOKS: Record<string, { name: string; url: string }> = {
  phys: { name: "OpenStax University Physics 1", url: "https://openstax.org/books/university-physics-volume-1/pages/1-introduction" },
  calc1: { name: "OpenStax Calculus 1", url: "https://openstax.org/books/calculus-volume-1/pages/1-introduction" },
  calc2: { name: "OpenStax Calculus 2", url: "https://openstax.org/books/calculus-volume-2/pages/1-introduction" },
  iqbal: { name: "Introduction to Control Systems (Iqbal)", url: "https://eng.libretexts.org/Bookshelves/Industrial_and_Systems_Engineering/Introduction_to_Control_Systems_(Iqbal)" },
  mit1606: { name: "MIT 16.06 Principles of Automatic Control", url: "https://ocw.mit.edu/courses/16-06-principles-of-automatic-control-fall-2012/pages/lecture-notes/" },
  shigley: { name: "Shigley's Mechanical Engineering Design", url: "https://highered.mheducation.com/sites/dl/free/0073398209/1036702/TOC.pdf" },
  mit311: { name: "MIT 3.11 Mechanics of Materials", url: "https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/pages/modules/" },
  mit2002: { name: "MIT 2.002 Mechanics and Materials II", url: "https://ocw.mit.edu/courses/2-002-mechanics-and-materials-ii-spring-2004/pages/lecture-notes/" },
  kouretzis: { name: "Fundamentals of Foundation Engineering (Kouretzis)", url: "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Fundamentals_of_Foundation_Engineering_and_their_Applications_2e" },
  verruijt: { name: "Soil Mechanics (Verruijt)", url: "https://ocw.tudelft.nl/wp-content/uploads/SoilMechBook.pdf" },
  mit185: { name: "MIT 1.85 Water and Wastewater Treatment", url: "https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/pages/lecture-notes/" },
  isu: { name: "Chemical Engineering Separations (Iowa State)", url: "https://iastate.pressbooks.pub/chemicalengineeringseparations/chapter/distillation/" },
  wankat: { name: "Separation Process Engineering (Wankat)", url: "https://www.informit.com/store/separation-process-engineering-includes-mass-transfer-9780133443653" },
  adan: { name: "Queueing Systems (Adan and Resing)", url: "https://www.win.tue.nl/~iadan/queueing.pdf" },
};

/** The list, book or course that a study note's source, such as "calc1 4.1 Related Rates", starts with. */
export function studySource(from: string): { name: string; url: string } | undefined {
  const key = from.split(" ")[0];
  const exam = civilSpecializations.find(({ id }) => id === key);
  return exam ? { name: `NCEES PE Civil: ${exam.name}`, url: exam.url } : LISTS[key] ?? BOOKS[key];
}

export function sourceOf(id: string): { text: string; url: string } | null {
  for (const { name, url, topics } of civilSpecializations) {
    const topic = topics.find((candidate) => candidate.id === id);
    if (topic) return { text: `NCEES PE Civil: ${name}, ${topic.items.length > 1 ? "items" : "item"} ${topic.items.join(", ")}`, url };
  }
  if (SOURCES[id] === "own") return null;
  const [key, place] = SOURCES[id].split(" ");
  const list = LISTS[key];
  const title = list.sections[parseInt(place) - 1];
  return { text: `${list.name}, ${key === "swebok" ? "chapter" : "section"} ${place} (${title})`, url: list.url };
}
