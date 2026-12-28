import type { SpecializationData, SpecializationTopic } from "./types.ts";

/** `items` are the lettered items of the exam list that the topic covers. */
const t = (id: string, name: string, items: string, needs: string[], description: string, use: string): SpecializationTopic =>
  ({ id, name, items: items.split(" "), core: false, needs, description, use, also: [] });

/** The NCEES PE Control Systems exam (list of April 2027). It belongs to no single major; it is placed here because most of its topics are about process plants. */
const specializations: SpecializationData[] = [
  {
    id: "control-pe", name: "Control Systems", major: "chemical", url: "https://ncees.org/wp-content/uploads/2026/09/PE-Control-Systems-2027-Specs_.pdf",
    note: "Control Systems is shared by several majors. Electrical and Mechanical students can follow it too. It is placed under Chemical because most of its topics are about process plants.",
    alsoOnExam: ["sensors", "uncertainty", "units", "gases", "pfd", "ladder", "processcontrol", "controls", "stability", "processsafety", "motorstart", "drives", "motors", "electronics", "dsp", "hazloc", "grounding", "emc", "dc", "circuits", "networks", "fiber", "wired", "hazop"],
    topics: [
      t("instrchar", "Instrument Performance and Selection", "1E 1F", ["sensors", "corrosion"], "Judging how well an instrument measures and whether it will last.", "Choosing a sensor for hot, dirty water."),
      t("pressuremeas", "Pressure and Level Measurement", "1A 1I 1J", ["instrchar", "fluidstatics"], "Finding pressure, and the height of liquid in a tank.", "Keeping a boiler drum from running dry."),
      t("flowmeter", "Process Flow Meters", "1A 1H 1J", ["pressuremeas", "pipeflow", "gases"], "Measuring how much liquid or gas moves through a pipe.", "Billing a factory for the natural gas it uses."),
      t("tempmeas", "Temperature Measurement and Thermowells", "1A 1K", ["instrchar", "fluids", "vibrations"], "Measuring temperature inside pipes and tanks with protected sensors.", "Watching the steam going into a turbine."),
      t("analyzers", "Process Analyzers and Sampling", "1B", ["instrchar", "analytical"], "Measuring what a fluid contains while the plant runs.", "Checking the acidity of treated water before release."),
      t("firegas", "Fire and Gas Detection", "1C", ["instrchar", "processsafety"], "Finding flames and leaks before they spread.", "Warning workers about gas on an oil platform."),
      t("machmon", "Machinery Monitoring and Protection", "1D", ["instrchar", "vibrations"], "Watching large machines and stopping them before they break.", "Protecting a power plant turbine."),
      t("instinstall", "Instrument Installation", "1G", ["flowmeter", "tempmeas", "instdiag"], "Placing and connecting instruments so that they read correctly.", "Mounting a transmitter on a steam pipe."),
      t("instdiag", "Control Drawings and Symbols", "2A", ["processcontrol", "pfd", "logic"], "Drawings that show how instruments and controls are connected.", "Finding the right wire during a repair."),
      t("unitcontrol", "Control Strategies for Plant Equipment", "2B", ["processcontrol", "rxneng", "separations", "drying", "heatex", "pumps"], "Choosing the control loops for columns, reactors, boilers and pumps.", "Keeping fuel quality steady in a refinery."),
      t("sequence", "Control Logic and Batch Sequences", "2B 2D", ["processcontrol", "statemachines"], "Programming the steps and conditions that run equipment.", "Making the same paint recipe every time."),
      t("hmi", "Operator Displays and Alarm Management", "2C", ["processcontrol", "humanfactors"], "Screens and alarms that help operators act in time.", "Showing one clear alarm instead of a hundred."),
      t("ctrlarch", "Control System Architecture", "2E", ["processcontrol", "networks", "reliability"], "Choosing and arranging the computers that run a plant.", "Planning the control room of a new water plant."),
      t("ctrlsec", "Control System Security", "2G", ["ctrlarch", "netsec"], "Protecting plant controls from attacks and mistakes.", "Keeping attackers away from a city's water pumps."),
      t("ctrlvalves", "Control Valve Selection and Installation", "3A 3B 3G", ["processcontrol", "pipeflow", "corrosion"], "Choosing the valve body, inner parts and position in the pipe.", "Picking a valve for acid."),
      t("valvesizing", "Control Valve Sizing", "3C 3E", ["ctrlvalves", "compressible"], "Finding the valve size that gives good control without damage.", "Stopping a valve from rattling and wearing out."),
      t("actuators", "Valve Actuators and Accessories", "3D 3F 3K 3L", ["ctrlvalves"], "The parts that move a valve and report where it is.", "Making a fuel valve close when the power fails."),
      t("regulators", "Self-Acting Regulators", "3N", ["ctrlvalves"], "Valves that control a value by themselves, without power.", "Lowering the gas pressure for a house."),
      t("reliefdev", "Pressure Relief Devices", "3H 3I", ["processsafety", "pipeflow", "compressible"], "Devices that open by themselves before a vessel bursts.", "Protecting a gas tank in a fire."),
      t("loopwiring", "Instrument Signals and Loop Wiring", "4A 4B 4E", ["sensors"], "Carrying a measurement over wires to the control room.", "Finding why a level reading is stuck at zero."),
      t("instpower", "Instrument Power, Grounding, and Noise", "4D", ["loopwiring"], "Giving instruments steady power and keeping noise out of signals.", "Stopping a reading from jumping when a motor starts."),
      t("fieldbus", "Industrial Communication Networks", "4A 4F", ["loopwiring", "networks"], "Digital links between instruments, controllers and computers.", "Reading a hundred sensors over a few cables."),
      t("commission", "Control System Testing and Commissioning", "1L 2F 3O", ["instinstall", "loopwiring", "actuators", "ctrlarch"], "Proving that every loop works before the plant starts.", "Checking a new factory before its first batch."),
      t("siscycle", "Functional Safety Life Cycle", "5A 5G", ["hazop"], "Managing a safety system from the first idea to its removal.", "Planning the emergency stop of a chemical plant."),
      t("lopa", "Safety Integrity Levels and Layers of Protection", "5B", ["siscycle", "reliability"], "Deciding how reliable each safety function must be.", "Checking whether a tank needs another overfill protection."),
      t("sisdesign", "Safety Instrumented System Design", "5C 5D", ["lopa", "actuators", "ctrlarch"], "Building automatic shutdowns that work when they are needed.", "Shutting a gas pipeline before it bursts."),
      t("sisops", "Safety System Validation and Operation", "5E 5F 5G", ["sisdesign", "commission"], "Testing and maintaining safety systems for their whole life.", "Showing that a shutdown valve is not stuck."),
    ],
  },
];

export default specializations;
