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
  himmelblau: { name: "Basic Principles and Calculations in Chemical Engineering (Himmelblau)", url: "https://www.informit.com/store/basic-principles-and-calculations-in-chemical-engineering-9780137327171" },
  turton: { name: "Analysis, Synthesis, and Design of Chemical Processes (Turton)", url: "https://www.informit.com/store/analysis-synthesis-and-design-of-chemical-processes-9780134177403" },
  cbe: { name: "Foundations of Chemical and Biological Engineering (Verret, Qiao and Barghout)", url: "https://eng.libretexts.org/Bookshelves/Chemical_Engineering/Foundations_of_Chemical_and_Biological_Engineering_I_(Verret_Qiao_Barghout)" },
  matsoukas: { name: "Fundamentals of Chemical Engineering Thermodynamics (Matsoukas)", url: "https://www.informit.com/store/fundamentals-of-chemical-engineering-thermodynamics-9780132693165" },
  oxorg: { name: "Organic Chemistry (OpenStax)", url: "https://openstax.org/details/books/organic-chemistry" },
  shuler: { name: "Bioprocess Engineering (Shuler and Kargi)", url: "https://www.informit.com/store/bioprocess-engineering-basic-concepts-9780132901437" },
  mihelcic: { name: "Environmental Engineering (Mihelcic and Zimmerman)", url: "https://catalogimages.wiley.com/images/db/pdf/9781119604457.toc.pdf" },
  fogler: { name: "Elements of Chemical Reaction Engineering (Fogler)", url: "https://www.informit.com/store/elements-of-chemical-reaction-engineering-9780135486269" },
  ahtt: { name: "A Heat Transfer Textbook (Lienhard)", url: "https://ahtt.mit.edu/table-of-contents/" },
  lamm: { name: "Chemical Engineering Separations (Lamm and Jarboe)", url: "https://eng.libretexts.org/Bookshelves/Chemical_Engineering/Chemical_Engineering_Separations%3A_A_Handbook_for_Students_(Lamm_and_Jarboe)" },
  woolf: { name: "Chemical Process Dynamics and Controls (Woolf)", url: "https://eng.libretexts.org/Bookshelves/Industrial_and_Systems_Engineering/Chemical_Process_Dynamics_and_Controls_(Woolf)" },
  crowl: { name: "Chemical Process Safety (Crowl and Louvar)", url: "https://www.informit.com/store/chemical-process-safety-fundamentals-with-applications-9780134857770" },
  udoeyo: { name: "Structural Analysis (Udoeyo)", url: "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Structural_Analysis_(Udoeyo)" },
  mccormac: { name: "Structural Steel Design (McCormac and Csernak)", url: "https://www.pearson.com/en-au/subject-catalog/p/structural-steel-design-international-edition/P200000004973/9781447930136" },
  roylance: { name: "Mechanics of Materials (Roylance)", url: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Mechanics_of_Materials_(Roylance)" },
  wight: { name: "Reinforced Concrete: Mechanics and Design (Wight)", url: "https://www.pearson.com/en-us/subject-catalog/p/reinforced-concrete-mechanics-and-design/P200000003141/9780136834243" },
  chopra: { name: "Dynamics of Structures (Chopra)", url: "https://www.pearson.com/en-gb/subject-catalog/p/dynamics-of-structures-in-si-units/P200000012180/9781292745381" },
  mit1051: { name: "MIT 1.051 Structural Engineering Design", url: "https://ocw.mit.edu/courses/1-051-structural-engineering-design-fall-2003/pages/lecture-notes/" },
  mamlouk: { name: "Materials for Civil and Construction Engineers (Mamlouk and Zaniewski)", url: "https://www.pearson.com/en-us/subject-catalog/p/materials-for-civil-and-construction-engineers/P200000003271/9780137505586" },
  coduto: { name: "Geotechnical Engineering (Coduto)", url: "https://www.pearson.com/en-us/subject-catalog/p/geotechnical-engineering-principles--practices/P200000003314/9780132368681" },
  ghilani: { name: "Elementary Surveying (Ghilani)", url: "https://www.pearson.com/en-us/subject-catalog/p/elementary-surveying-an-introduction-to-geomatics/P200000003148/9780136822691" },
  transp: { name: "Fundamentals of Transportation (Wikibooks/LibreTexts)", url: "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Fundamentals_of_Transportation" },
  mannering: { name: "Principles of Highway Engineering and Traffic Analysis (Mannering and Washburn)", url: "https://catalogimages.wiley.com/images/db/pdf/9781119494140.toc.pdf" },
  mit1060: { name: "MIT 1.060 Engineering Mechanics II", url: "https://ocw.mit.edu/courses/1-060-engineering-mechanics-ii-spring-2006/pages/lecture-notes/" },
  chin: { name: "Water-Resources Engineering (Chin)", url: "https://www.pearson.com/en-us/subject-catalog/p/water-resources-engineering/P200000003327/9780135357750" },
  cmf: { name: "Construction Management Fundamentals", url: "https://highered.mheducation.com/sites/0073401048/information_center_view0/table_of_contents.html" },
  halpin: { name: "Construction Management (Halpin)", url: "https://www.perlego.com/book/3865769/construction-management-pdf" },
  osha: { name: "OSHA construction safety rules (29 CFR 1926)", url: "https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XVII/part-1926" },
  segui: { name: "Steel Design (Segui)", url: "https://www.cengageasia.com/TitleDetails/isbn/9781337094740" },
  groover: { name: "Principles of Modern Manufacturing (Groover)", url: "https://www.wileyindia.com/wileyproductpdf/download/pdf/id/423/" },
  dcf: { name: "DC Electrical Circuit Analysis (Fiore)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/DC_Electrical_Circuit_Analysis_-_A_Practical_Approach_(Fiore)" },
  acf: { name: "AC Electrical Circuit Analysis (Fiore)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/AC_Electrical_Circuit_Analysis%3A_A_Practical_Approach_(Fiore)" },
  semif: { name: "Semiconductor Devices (Fiore)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Semiconductor_Devices_-_Theory_and_Application_(Fiore)" },
  matsup: { name: "Materials Science modules (LibreTexts)", url: "https://eng.libretexts.org/Bookshelves/Materials_Science/Supplemental_Modules_(Materials_Science)" },
  opf: { name: "Operational Amplifiers and Linear Integrated Circuits (Fiore)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Operational_Amplifiers_and_Linear_Integrated_Circuits_-_Theory_and_Application_(Fiore)" },
  m6334: { name: "MIT 6.334 Power Electronics", url: "https://ocw.mit.edu/courses/6-334-power-electronics-spring-2007/pages/lecture-notes/" },
  sigb: { name: "Signals and Systems (Baraniuk)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Signal_Processing_and_Modeling/Signals_and_Systems_(Baraniuk_et_al.)" },
  johnson: { name: "Electrical Engineering (Johnson)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Introductory_Electrical_Engineering/Electrical_Engineering_(Johnson)" },
  lebl: { name: "Differential Equations for Engineers (Lebl)", url: "https://math.libretexts.org/Bookshelves/Differential_Equations/Differential_Equations_for_Engineers_(Lebl)" },
  algtrig: { name: "OpenStax Algebra and Trigonometry", url: "https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-introduction-to-prerequisites" },
  mechat: { name: "Mechatronics (Zhu)", url: "https://eng.libretexts.org/Bookshelves/Introductory_Engineering/Mechatronics%3A_Fundamentals_Design_Integration_and_Validation_(Zhu)" },
  figl: { name: "Theory and Design for Mechanical Measurements (Figliola and Beasley)", url: "https://www.wiley-vch.de/en/areas-interest/engineering/theory-and-design-for-mechanical-measurements-978-1-119-70640-3" },
  kirt: { name: "Introduction to Electric Power Systems (Kirtley)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Introduction_to_Electric_Power_Systems_(Kirtley)" },
  phys2: { name: "OpenStax University Physics 2", url: "https://openstax.org/books/university-physics-volume-2/pages/1-introduction" },
  em1: { name: "Electromagnetics I (Ellingson)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book%3A_Electromagnetics_I_(Ellingson)" },
  dordal: { name: "An Introduction to Computer Networks (Dordal)", url: "https://eng.libretexts.org/Bookshelves/Computer_Science/Networks/An_Introduction_to_Computer_Networks_(Dordal)" },
  m6450: { name: "MIT 6.450 Principles of Digital Communications", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006/pages/lecture-notes/" },
  kahn: { name: "Digital Circuit Projects (Kahn)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Digital_Circuit_Projects_-_An_Overview_of_Digital_Circuits_Through_Implementing_Integrated_Circuits_(Kahn)" },
  m6004: { name: "MIT 6.004 Computation Structures", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/" },
  m6111: { name: "MIT 6.111 Introductory Digital Systems Laboratory", url: "https://ocw.mit.edu/courses/6-111-introductory-digital-systems-laboratory-spring-2006/pages/lecture-notes/" },
  ember: { name: "Embedded Controllers Using C and Arduino (Fiore)", url: "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Embedded_Controllers_Using_C_and_Arduino_(Fiore)" },
  thinkos: { name: "Think OS (Downey)", url: "https://eng.libretexts.org/Bookshelves/Computer_Science/Operating_Systems/Think_OS_-_A_Brief_Introduction_to_Operating_Systems_(Downey)" },
  mit172: { name: "MIT 1.72 Groundwater Hydrology", url: "https://ocw.mit.edu/courses/1-72-groundwater-hydrology-fall-2005/pages/lecture-notes/" },
  oxmicro: { name: "OpenStax Microbiology", url: "https://openstax.org/books/microbiology/pages/1-introduction" },
  envsci: { name: "Introduction to Environmental Science (Zehnder)", url: "https://eng.libretexts.org/Bookshelves/Environmental_Engineering_(Sustainability_and_Conservation)/Book%3A_Introduction_to_Environmental_Science_(Zehnder_et_al.)" },
  masters: { name: "Introduction to Environmental Engineering and Science (Masters and Ela)", url: "https://www.pearson.com/en-us/subject-catalog/p/introduction-to-environmental-engineering-and-science/P200000003392/9780137848584" },
  davis: { name: "Introduction to Environmental Engineering (Davis and Cornwell)", url: "https://highered.mheducation.com/sites/0073401145/information_center_view0/table_of_contents.html" },
  statics: { name: "Engineering Statics (Baker and Haynes)", url: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Engineering_Statics%3A_Open_and_Interactive_(Baker_and_Haynes)" },
  calc3: { name: "OpenStax Calculus 3", url: "https://openstax.org/books/calculus-volume-3/pages/1-introduction" },
  kuttler: { name: "A First Course in Linear Algebra (Kuttler)", url: "https://math.libretexts.org/Bookshelves/Linear_Algebra/A_First_Course_in_Linear_Algebra_(Kuttler)" },
  chasnov: { name: "Numerical Methods (Chasnov)", url: "https://math.libretexts.org/Bookshelves/Applied_Mathematics/Numerical_Methods_(Chasnov)" },
  schas: { name: "Scientific Computing (Chasnov)", url: "https://math.libretexts.org/Bookshelves/Scientific_Computing_Simulations_and_Modeling/Scientific_Computing_(Chasnov)" },
  levin: { name: "Discrete Mathematics (Levin)", url: "https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Discrete_Mathematics_(Levin)" },
  stats: { name: "OpenStax Introductory Statistics", url: "https://openstax.org/books/introductory-statistics-2e/pages/1-introduction" },
  gum: { name: "Guide to the Expression of Uncertainty in Measurement (JCGM)", url: "https://www.bipm.org/documents/20126/2071204/JCGM_100_2008_E.pdf" },
  mmap: { name: "Mechanics Map (Moore)", url: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Mechanics_Map_(Moore_2nd_Edition)" },
  oxchem: { name: "OpenStax Chemistry", url: "https://openstax.org/books/chemistry-2e/pages/1-introduction" },
  oxbio: { name: "OpenStax Biology", url: "https://openstax.org/books/biology-2e/pages/1-introduction" },
  tlp2: { name: "DoITPoMS Materials Library, part 2 (Cambridge)", url: "https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_II" },
  tlp1: { name: "DoITPoMS Materials Library, part 1 (Cambridge)", url: "https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_I" },
  white: { name: "Fluid Mechanics (White)", url: "https://highered.mheducation.com/sites/0072402172/information_center_view0/table_of_contents.html" },
  barmeir: { name: "Fluid Mechanics (Bar-Meir)", url: "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Fluid_Mechanics_(Bar-Meir)" },
  yan: { name: "Introduction to Engineering Thermodynamics (Yan)", url: "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Introduction_to_Engineering_Thermodynamics_(Yan)" },
  pyox: { name: "OpenStax Introduction to Python Programming", url: "https://openstax.org/books/introduction-python-programming/pages/1-introduction" },
  park: { name: "Fundamentals of Engineering Economics (Park)", url: "https://www.pearson.com/en-us/subject-catalog/p/fundamentals-of-engineering-economics/P200000003523/9780134870076" },
  fledd: { name: "Engineering Ethics (Fleddermann)", url: "https://www.pearson.com/en-ca/subject-catalog/p/engineering-ethics/P200000003404/9780137848263" },
  kendall: { name: "Principles of Engineering Ethics and Professional Practice", url: "https://he.kendallhunt.com/product/principles-engineering-ethics-professional-practice" },
  engdraw: { name: "Engineering Graphics and Design (University of Washington)", url: "https://uw.pressbooks.pub/enggraphics/" },
  cad: { name: "CAD Skills for First-Year Engineers", url: "https://eng.libretexts.org/Bookshelves/Introductory_Engineering/CAD_Skills_for_First-Year_Engineers%3A_A_Hands-On_Guide_to_Sketching_Drafting_and_Prototyping" },
  codutof: { name: "Foundation Design (Coduto)", url: "https://www.pearson.com/en-au/subject-catalog/p/foundation-design-principles-and-practices/P200000003423/9780133411898" },
  nist: { name: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/dtoc.htm" },
  heizer: { name: "Operations Management (Heizer, Render and Munson)", url: "https://www.pearson.com/en-au/media/olsotuc1/9781292444833-toc.pdf" },
  hillier: { name: "Introduction to Operations Research (Hillier and Lieberman)", url: "https://highered.mheducation.com/sites/0073017795/information_center_view0/table_of_contents.html" },
  grooverauto: { name: "Automation, Production Systems, and Computer-Integrated Manufacturing (Groover)", url: "https://www.pearson.com/en-us/subject-catalog/p/automation-production-systems-and-computer-integrated-manufacturing/P200000003297/9780134632681" },
  niebel: { name: "Niebel's Methods, Standards, and Work Design (Freivalds)", url: "https://highered.mheducation.com/sites/dl/free/0073376361/1008076/Freivalds13e_TOC.pdf" },
  blanchard: { name: "Systems Engineering and Analysis (Blanchard and Fabrycky)", url: "https://pearson.com/en-gb/subject-catalog/p/systems-engineering-and-analysis-pearson-new-international-edition/P200000003749/9781292025971" },
  nasa6: { name: "NASA Systems Engineering Handbook", url: "https://www.nasa.gov/reference/6-0-crosscutting-technical-management/" },
  oxmgmt: { name: "OpenStax Principles of Management", url: "https://openstax.org/books/principles-management/pages/1-introduction" },
  board: { name: "Introduction to Industrial Engineering (Boardman)", url: "https://eng.libretexts.org/Bookshelves/Industrial_and_Systems_Engineering/Introduction_to_Industrial_Engineering_(Boardman)" },
  cmumech: { name: "Introduction to Mechanisms (Carnegie Mellon)", url: "https://www.cs.cmu.edu/~rapidproto/mechanisms/tablecontents.html" },
  rao: { name: "Mechanical Vibrations (Rao)", url: "https://www.pearson.com/en-us/subject-catalog/p/mechanical-vibrations/P200000003425/9780134361307" },
  unif: { name: "MIT 16.Unified Thermodynamics and Propulsion", url: "https://web.mit.edu/16.unified/www/FALL/thermodynamics/notes/notes.html" },
  moran: { name: "Fundamentals of Engineering Thermodynamics (Moran and Shapiro)", url: "https://catalogimages.wiley.com/images/db/pdf/9781119391463.toc.pdf" },
  oxcs: { name: "OpenStax Introduction to Computer Science", url: "https://openstax.org/books/introduction-computer-science/pages/1-introduction" },
  justo: { name: "Algorithm Design and Analysis (Justo)", url: "https://eng.libretexts.org/Bookshelves/Computer_Science/Programming_and_Computation_Fundamentals/Algorithm_Design_and_Analysis_(Justo)" },
  watt: { name: "Database Design (Watt)", url: "https://eng.libretexts.org/Bookshelves/Computer_Science/Databases_and_Data_Structures/Database_Design_2e_(Watt)" },
  progit: { name: "Pro Git", url: "https://git-scm.com/book/en/v2" },
  nng: { name: "10 Usability Heuristics (Nielsen Norman Group)", url: "https://www.nngroup.com/articles/ten-usability-heuristics/" },
  owasp: { name: "OWASP Top 10", url: "https://owasp.org/Top10/2025/" },
  sklearn: { name: "scikit-learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html" },
  oxds: { name: "OpenStax Principles of Data Science", url: "https://openstax.org/books/principles-data-science/pages/1-introduction" },
  d2l: { name: "Dive into Deep Learning", url: "https://d2l.ai/" },
  naaman: { name: "Prestressed Concrete Analysis and Design (Naaman and Chao)", url: "https://websites.uta.edu/schao/files/2023/01/PC-4th-Front-Matter-web-R.23685552.pdf" },
  awc: { name: "Manual for Engineered Wood Construction (American Wood Council)", url: "https://web-media.awc.org/wp-content/uploads/2022/01/17210413/AWC-2018-Manual-1810.pdf" },
  tanner: { name: "Masonry Structural Design (Tanner and Klingner)", url: "https://catalog.libraries.psu.edu/catalog/37107396" },
  aci355: { name: "Guide for Design of Anchorage to Concrete (ACI 355.3R)", url: "https://www.concrete.org/Portals/0/Files/PDF/Previews/355.3R_11web.pdf" },
  ufcpc: { name: "Design of Buildings to Resist Progressive Collapse (UFC 4-023-03)", url: "https://www.wbdg.org/FFC/DOD/UFC/ufc_4_023_03_2009_c4.pdf" },
  seattle: { name: "Seattle Building Code, Chapter 17: Special Inspections", url: "https://www.seattle.gov/documents/departments/sdci/codes/seattlebuildingcode/2018sbcchapter17.pdf" },
  roess: { name: "Traffic Engineering (Roess, Prassas and McShane)", url: "https://www.pearson.com/us/higher-education/program/Roess-Traffic-Engineering-5th-Edition/PGM1102339.html" },
  garber: { name: "Traffic and Highway Engineering (Garber and Hoel)", url: "https://www.cengageasia.com/title/default/detail?isbn=9781337631044" },
  prowag: { name: "Accessibility Guidelines for Streets (U.S. Access Board)", url: "https://www.access-board.gov/prowag/technical.html" },
  usgsflow: { name: "How Streamflow is Measured (USGS)", url: "https://www.usgs.gov/water-science-school/science/how-streamflow-measured" },
  epabmp: { name: "Construction Stormwater Practices (EPA)", url: "https://www.epa.gov/npdes/national-menu-best-management-practices-bmps-stormwater-construction" },
  epatmdl: { name: "Overview of Total Maximum Daily Loads (EPA)", url: "https://www.epa.gov/tmdl/overview-total-maximum-daily-loads-tmdls" },
  epadbp: { name: "Disinfection Byproducts Rules (EPA)", url: "https://www.epa.gov/dwreginfo/stage-1-and-stage-2-disinfectants-and-disinfection-byproducts-rules" },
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
