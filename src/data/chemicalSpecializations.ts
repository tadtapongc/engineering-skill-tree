import type { SpecializationData, SpecializationTopic } from "./types.ts";

/** `items` are the lettered items of the exam list that the topic covers. */
const t = (id: string, name: string, items: string, needs: string[], description: string, use: string): SpecializationTopic =>
  ({ id, name, items: items.split(" "), core: false, needs, description, use, also: [] });

/** `from` lists the books, courses and guidelines that name the topic. Each starts with a key from sources.ts. */
const s = (id: string, name: string, from: string[], needs: string[], description: string, use: string): SpecializationTopic =>
  ({ id, name, items: from, core: false, needs, description, use, also: [] });

/** The NCEES PE Control Systems exam (list of April 2027). It belongs to no single major; it is placed here because most of its topics are about process plants. */
const specializations: SpecializationData[] = [
  {
    id: "control-pe", name: "Control Systems", major: "chemical", url: "https://ncees.org/wp-content/uploads/2026/09/PE-Control-Systems-2027-Specs_.pdf",
    note: "Control Systems is shared by several majors. Electrical and Mechanical students can follow it too. It is placed under Chemical because most of its topics are about process plants.",
    alsoOnExam: ["sensors", "uncertainty", "units", "gases", "pfd", "ladder", "processcontrol", "controls", "stability", "processsafety", "motorstart", "drives", "motors", "electronics", "dsp", "hazloc", "grounding", "emc", "dc", "circuits", "networks", "fiber", "wired", "hazop"],
    topics: [
      t("instrchar", "Instrument Performance and Selection", "1E 1F", ["sensors", "corrosion"], "Judging how well an instrument measures and whether it will last.", "Choosing a sensor for hot, dirty water."),
      t("pressuremeas", "Pressure and Level Measurement", "1A 1I 1J", ["instrchar", "fluidstatics"], "Finding pressure, and the height of liquid in a tank.", "Keeping a boiler drum from running dry."),
      t("flowmeter", "Process Flow Meters", "1A 1H 1J", ["pipeflow", "gases", "instrchar"], "Measuring how much liquid or gas moves through a pipe.", "Billing a factory for the natural gas it uses."),
      t("tempmeas", "Temperature Measurement and Thermowells", "1A 1K", ["instrchar", "vibrations", "fluids"], "Measuring temperature inside pipes and tanks with protected sensors.", "Watching the steam going into a turbine."),
      t("analyzers", "Process Analyzers and Sampling", "1B", ["analytical", "instrchar", "fluids"], "Measuring what a fluid contains while the plant runs.", "Checking the acidity of treated water before release."),
      t("firegas", "Fire and Gas Detection", "1C", ["processsafety"], "Finding flames and leaks before they spread.", "Warning workers about gas on an oil platform."),
      t("machmon", "Machinery Monitoring and Protection", "1D", ["vibrations", "gears", "instrchar", "processcontrol"], "Watching large machines and stopping them before they break.", "Protecting a power plant turbine."),
      t("instinstall", "Instrument Installation", "1G", ["pressuremeas", "valves"], "Placing and connecting instruments so that they read correctly.", "Mounting a transmitter on a steam pipe."),
      t("instdiag", "Control Drawings and Symbols", "2A", ["processcontrol", "loopwiring"], "Drawings that show how instruments and controls are connected.", "Finding the right wire during a repair."),
      t("unitcontrol", "Control Strategies for Plant Equipment", "2B", ["processcontrol", "distillation", "rxneng", "pumps"], "Choosing the control loops for columns, reactors, boilers and pumps.", "Keeping fuel quality steady in a refinery."),
      t("sequence", "Control Logic and Batch Sequences", "2B 2D", ["ladder"], "Programming the steps and conditions that run equipment.", "Making the same paint recipe every time."),
      t("hmi", "Operator Displays and Alarm Management", "2C", ["humanfactors", "processcontrol"], "Screens and alarms that help operators act in time.", "Showing one clear alarm instead of a hundred."),
      t("ctrlarch", "Control System Architecture", "2E", ["processcontrol", "reliability", "loopwiring"], "Choosing and arranging the computers that run a plant.", "Planning the control system for a new water plant."),
      t("ctrlsec", "Control System Security", "2G", ["softsecurity", "ctrlarch"], "Protecting plant controls from attacks and mistakes.", "Keeping attackers away from a city's water pumps."),
      t("ctrlvalves", "Control Valve Selection and Installation", "3A 3B 3G", ["processcontrol", "valves", "corrosion"], "Choosing the valve body, inner parts and position in the pipe.", "Picking a valve for acid."),
      t("valvesizing", "Control Valve Sizing", "3C 3E", ["ctrlvalves", "compressible", "pumps"], "Finding the valve size that gives good control without damage.", "Stopping a valve from rattling and wearing out."),
      t("actuators", "Valve Actuators and Accessories", "3D 3F 3K 3L", ["ctrlvalves", "fluidpower", "processsafety"], "The parts that move a valve and report where it is.", "Making a fuel valve close when the power fails."),
      t("regulators", "Self-Acting Regulators", "3N", ["valvesizing"], "Valves that control a value by themselves, without power.", "Lowering the gas pressure for a house."),
      t("reliefdev", "Pressure Relief Devices", "3H 3I", ["processsafety", "valves", "corrosion"], "Devices that open by themselves before a vessel bursts.", "Protecting a gas tank in a fire."),
      t("loopwiring", "Instrument Signals and Loop Wiring", "4A 4B 4E", ["instrchar"], "Carrying a measurement over wires to the control room.", "Finding why a level reading is stuck at zero."),
      t("instpower", "Instrument Power, Grounding, and Noise", "4D", ["dc"], "Giving instruments steady power and keeping noise out of signals.", "Stopping a reading from jumping when a motor starts."),
      t("fieldbus", "Industrial Communication Networks", "4A 4F", ["loopwiring", "networks"], "Digital links between instruments, controllers and computers.", "Reading a hundred sensors over a few cables."),
      t("commission", "Control System Testing and Commissioning", "1L 2F 3O", ["instdiag", "actuators", "flowmeter"], "Proving that every loop works before the plant starts.", "Checking a new factory before its first batch."),
      t("siscycle", "Functional Safety Life Cycle", "5A 5G", ["lopa", "systems"], "Managing a safety system from the first idea to its removal.", "Planning the emergency stop of a chemical plant."),
      t("lopa", "Safety Integrity Levels and Layers of Protection", "5B", ["hazop", "reliability"], "Deciding how reliable each safety function must be.", "Checking whether a tank needs another overfill protection."),
      t("sisdesign", "Safety Instrumented System Design", "5C 5D", ["lopa", "fmea"], "Building automatic shutdowns that work when they are needed.", "Shutting a gas pipeline before it bursts."),
      t("sisops", "Safety System Validation and Operation", "5E 5F 5G", ["sisdesign", "siscycle"], "Testing and maintaining safety systems for their whole life.", "Showing that a shutdown valve is not stuck."),
    ],
  },
  {
    id: "bioprocess-eng", name: "Bioprocess Engineering", major: "chemical",
    note: "We found no license exam for Bioprocess Engineering. Its topics come from textbooks, university courses and guidelines for making medicines. At least two independent sources name each topic.",
    alsoOnExam: [],
    topics: [
      s("enzbio", "Enzyme Kinetics and Biocatalysis", ["shuler sections 3.2, 3.4, 3.5", "doran sections 12.3, 12.4, 12.5, 12.6", "edin", "ncsu BEC 577", "mit442 sessions 2 to 5, 8"], ["biochem", "kinetics"], "How fast enzymes work, what slows them, and how industry uses them.", "Turning corn starch into sweet syrup."),
      s("immob", "Immobilized Enzymes and Cells", ["shuler sections 3.3, 9.3", "doran chapter 13", "mit442 sessions 6 to 7"], ["catalysis", "enzbio", "masstransfer"], "Fixing enzymes or cells on a support so they can be used again.", "Making lactose-free milk with enzymes that stay in the column."),
      s("growthstoich", "Cell Growth Stoichiometry and Heat", ["shuler chapter 7", "doran sections 4.6, 5.9, 5.10, 5.11, 12.7, 12.14", "mit442 sessions 11 to 12"], ["bioprocess", "biochem"], "Balancing what cells eat, breathe, make and give off as heat.", "Finding how much sugar and cooling a yeast factory needs."),
      s("growthkin", "Cell Growth and Product Kinetics", ["shuler chapter 6", "doran sections 12.8, 12.10, 12.11, 12.12, 12.13, 12.15", "uab week 6", "mit442 sessions 9 to 10, 13 to 16"], ["bioprocess", "regression"], "Models of how fast cells grow, use food, make product and die.", "Predicting when a tank of yeast is ready to harvest."),
      s("media", "Culture Medium Design", ["shuler section 2.3", "ncsu BEC 426", "uab week 3", "mit442 sessions 29 to 30"], ["growthstoich", "doe"], "Choosing the food, salts and other things that cells need.", "Feeding a mold so that it makes more penicillin."),
      s("steril", "Sterilization and Aseptic Operation", ["shuler section 10.3", "doran section 14.6", "ncsu BEC 426", "mit442 session 22"], ["bioprocess"], "Killing or removing unwanted microbes from liquid, air and equipment, and keeping them out.", "Heating a large tank of sugar water before the cells go in."),
      s("oxygen", "Oxygen Transfer and Aeration", ["shuler section 10.1", "doran sections 7.7, 7.8, 8.6, 10.5 to 10.14", "ncsu BEC 488", "mit442 sessions 20 to 21"], ["growthkin"], "Giving cells enough oxygen, which dissolves poorly in water.", "Keeping baker's yeast breathing in a full tank."),
      s("bioreactor", "Bioreactor Design and Operation", ["shuler sections 9.1, 9.2, 9.4, 9.5", "doran sections 14.1, 14.2, 14.3, 14.5", "edin", "ncsu BEC 488", "uab weeks 4, 8", "mit442 sessions 17 to 19"], ["oxygen"], "Choosing the tank and the way to run it: batch, fed-batch, continuous or perfusion.", "Choosing a fed-batch tank to make insulin."),
      s("bioscale", "Bioreactor Scale-Up and Scale-Down", ["shuler section 10.1", "doran sections 8.11, 8.12, 8.13, 8.14, 8.16, 9.7", "edin", "ncsu BEC 480", "mit442 sessions 23 to 24"], ["heattransfer", "bioreactor"], "Keeping cells productive in a larger tank, and copying large-tank conditions in a small one.", "Moving a new vaccine from a small flask to a factory tank."),
      s("biocontrol", "Bioreactor Monitoring and Control", ["shuler section 10.2", "doran section 14.4", "ncsu BEC 488", "uab week 5"], ["bioreactor", "processcontrol"], "Measuring and controlling acidity, oxygen, temperature and feed.", "Slowing the sugar feed when the oxygen level drops."),
      s("recdna", "Genetic Engineering of Cells", ["shuler chapter 8", "doran section 1.1", "ncsu BEC 425", "uab week 2", "mit442 sessions 31 to 33"], ["biochem"], "Changing a cell's genes so that it makes a useful product.", "Making human insulin in bacteria."),
      s("hostsys", "Production Hosts and Genetic Stability", ["shuler sections 14.1 to 14.5", "doran section 12.9", "ncsu BEC 445, BEC 463", "uab week 2"], ["recdna", "growthkin"], "Choosing the cell that makes the product, and keeping its new genes working.", "Choosing hamster cells or yeast to make a medicine."),
      s("proteng", "Protein Engineering", ["shuler section 14.9", "ncsu BEC 577", "mit442 sessions 34 to 35"], ["recdna", "biotest"], "Changing a protein to make it faster, stronger or more useful.", "Making a laundry enzyme that works in cold water."),
      s("metaeng", "Metabolic Engineering and Synthetic Biology", ["shuler sections 14.7, 14.8", "doran section 12.16", "edin", "ncsu BEC 577"], ["recdna", "growthstoich", "linalg"], "Redirecting a cell's reactions toward the product you want.", "Changing yeast so that it makes a malaria medicine."),
      s("animalcell", "Animal Cell Culture", ["shuler chapter 12", "edin", "ncsu BEC 488", "uab week 1", "mit442 sessions 25 to 26"], ["hostsys", "bioreactor"], "Growing delicate animal cells that make medicines such as antibodies.", "Making antibodies that treat cancer."),
      s("plantcell", "Plant Cell Culture", ["shuler chapter 13", "iitplant weeks 1 to 8"], ["bioreactor", "econ"], "Growing plant cells in tanks to make medicines, colors and flavors.", "Making a cancer medicine from the cells of a yew tree."),
      s("mixedcult", "Mixed Cultures", ["shuler sections 16.1 to 16.5", "mit442 sessions 27 to 28"], ["growthkin"], "Several kinds of microbes living together, as in cheese or wastewater.", "Making yogurt with two kinds of bacteria."),
      s("therapy", "Tissue Engineering and Gene Therapy", ["shuler chapter 15", "ncsu BEC 488, BEC 483"], ["animalcell", "materials", "finishing"], "Growing tissue, or using viruses to carry a healthy gene into cells.", "Growing skin for people with serious burns."),
      s("downstream", "Downstream Process Strategy", ["shuler sections 11.1, 11.6", "doran section 11.1", "harrison chapters 1, 2", "edin", "ncsu BEC 330", "uab week 10", "mit445 sessions 1 to 2", "iitdown weeks 1 to 2"], ["cellremoval", "biotest", "disrupt"], "Planning the steps from a tank of broth to a pure product.", "Planning how to purify an antibody from thousands of liters."),
      s("cellremoval", "Cell Removal and Clarification", ["shuler section 11.2", "doran sections 11.2, 11.3, 11.4", "harrison chapters 4, 5", "edin", "ncsu BEC 330", "uab week 9", "mit445 sessions 4, 7, 9", "iitdown weeks 3 to 4"], ["bioprocess", "solids"], "Taking cells and solids out of the broth by filtering or spinning.", "Spinning yeast out of beer."),
      s("disrupt", "Cell Disruption", ["shuler section 11.3", "doran section 11.5", "harrison chapters 1, 3", "edin", "ncsu BEC 330", "mit445 sessions 3, 6", "iitdown weeks 2 to 3"], ["hostsys"], "Breaking cells open to release a product inside them.", "Breaking bacteria open to collect an enzyme."),
      s("bioextract", "Precipitation and Extraction of Bioproducts", ["shuler section 11.4", "doran sections 11.7, 11.8", "harrison chapters 6, 8", "ncsu BEC 330", "iitdown weeks 6 to 7, 9"], ["biochem", "absorption"], "Separating a product from the broth with salts or a second liquid.", "Moving penicillin from the broth into a solvent."),
      s("memfilt", "Membrane Filtration of Bioproducts", ["shuler section 11.4", "doran section 11.10", "harrison chapter 4", "edin", "ncsu BEC 330", "mit445 session 8", "iitdown weeks 7 to 8"], ["membrane"], "Using membranes to concentrate, wash or sterilize a product.", "Concentrating the protein left over from making cheese."),
      s("biochrom", "Protein Chromatography", ["shuler section 11.4", "doran sections 11.9, 11.11", "harrison chapter 7", "edin", "ncsu BEC 330", "mit445 session 5", "iitdown weeks 9 to 11"], ["downstream"], "Purifying proteins in a column by charge, size or attraction.", "Separating an antibody from thousands of other proteins."),
      s("finishing", "Product Finishing and Formulation", ["shuler section 11.5", "doran sections 11.12, 11.13", "harrison chapters 9, 10, 11", "ncsu BEC 532", "uab week 11", "iitdown weeks 11 to 12"], ["drying", "downstream"], "Turning a purified product into a stable form that can be stored.", "Freeze drying a vaccine so that it is easier to store."),
      s("biotest", "Bioproduct Testing", ["harrison chapter 2", "ncsu BEC 515"], ["analytical", "biochem", "microbiology"], "Measuring how much product there is, how pure it is, and whether it works.", "Checking that a batch of insulin is pure and works."),
      s("gmp", "Good Manufacturing Practice and Validation", ["shuler sections 1.4, 14.6", "ncsu BEC 480, BEC 485, BEC 575", "uab week 12", "ichq7", "ichq5a", "mit445 session 13"], ["biotest", "steril", "quality"], "Rules and proof that every batch of a medicine is safe and the same.", "Proving that every vial of a vaccine was made the same way."),
      s("biodesign", "Bioprocess Plant Design and Economics", ["doran section 14.7", "harrison chapter 12", "uab week 13", "ncsu BEC 220", "mit445 sessions 10 to 12", "iitdown weeks 1 to 2"], ["processdesign", "bioreactor", "downstream", "layout"], "Joining all steps into a plant, and finding what a dose or kilogram costs.", "Estimating what one dose of a new medicine will cost."),
    ],
  },
];
export default specializations;
