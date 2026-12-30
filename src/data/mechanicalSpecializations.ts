import type { SpecializationData, SpecializationTopic } from "./types.ts";

const PE = "https://ncees.org/wp-content/uploads/2025/10";

/** `items` are the lettered items of the exam list that the topic covers. */
const t = (id: string, name: string, items: string, needs: string[], description: string, use: string): SpecializationTopic =>
  ({ id, name, items: items.split(" "), core: false, needs, description, use, also: [] });

/** The three NCEES PE Mechanical exams (lists of October 2025). Listed clockwise from the top of the Mechanical area. */
const specializations: SpecializationData[] = [
  {
    id: "hvac-pe", name: "HVAC and Refrigeration", major: "mechanical", url: `${PE}/HVAC_Oct-2025_CBT11.pdf`,
    alsoOnExam: ["boilers", "combustion", "heatex", "pumps", "compressors", "safety", "econ", "motors", "threephase"],
    topics: [
      t("coolload", "Heating and Cooling Loads", "1A", ["heattransfer", "hvac"], "How much heat a building gains or loses, and what the equipment must supply.", "Sizing the air conditioner for a new classroom."),
      t("airproc", "Air Conditioning Processes", "1B 1C", ["coolload"], "Heating, cooling, drying and adding moisture to air on a chart.", "Keeping a hospital room at the right temperature and humidity."),
      t("ducts", "Ducts and Air Distribution", "2A", ["coolload", "pipeflow"], "Sizing the ducts and outlets that carry air to each room.", "Making sure the last office on a floor gets enough air."),
      t("ventilation", "Ventilation and Air Quality", "2B", ["airquality", "fans", "drawing"], "Bringing in fresh air and cleaning the air people breathe.", "Keeping the air fresh in a full lecture hall."),
      t("hydronic", "Hydronic, Steam, and Fuel Piping", "2C", ["pumps", "coolload"], "Carrying hot water, chilled water, steam and fuel through a building.", "Bringing hot water from a basement boiler to every floor."),
      t("hvaccontrol", "HVAC Controls", "2D", ["pid", "hydronic"], "Using sensors, valves and dampers to hold the right conditions.", "Lowering airflow at night when a building is empty."),
      t("refrig", "Refrigeration Systems", "2E", ["hvac", "compressors"], "Building cooling systems for food, ice and process equipment.", "Keeping a frozen food warehouse cold in summer."),
      t("chillers", "Chillers and Heat Pumps", "3D", ["refrig", "coolload", "econ"], "Machines that make chilled water, or move heat into or out of a building.", "Cooling a whole campus from one plant."),
      t("coolingtower", "Cooling Towers and Fluid Coolers", "3A", ["coolload", "massbalance"], "Cooling water by letting a little of it evaporate.", "Removing heat from the chillers on a hospital roof."),
      t("fans", "Fans", "3E", ["pumps", "ducts"], "Choosing a fan that moves enough air without wasting power.", "Replacing a noisy fan in a school."),
      t("coils", "Heating and Cooling Coils", "3F", ["heatex", "airproc"], "Passing heat between water or refrigerant and the air.", "Choosing the cooling coil inside an air handler."),
      t("recovery", "Air-to-Air Energy Recovery", "3G", ["heatex", "ventilation"], "Using outgoing air to warm or cool the fresh air coming in.", "Cutting the heating bill of a swimming pool."),
      t("acoustics", "HVAC Noise and Vibration Control", "4B", ["envhealth", "vibrations"], "Keeping fans, ducts and machines quiet enough for the room.", "Making a concert hall quiet while the air is on."),
    ],
  },
  {
    id: "machine-pe", name: "Machine Design and Materials", major: "mechanical", url: `${PE}/MDM_Oct-2025_CBT32.pdf`,
    alsoOnExam: ["drawing", "gdt", "joining", "projmgmt", "schedulingcpm", "econ", "engdesign", "fmea", "systems", "matprops", "stress", "bending", "buckling", "torsion", "mohr", "fatigue", "vessels", "mfg", "gears", "mechanisms", "motors", "engines", "powercycles", "pipeflow", "trusses", "deflection", "vibrations", "sensors", "dc", "feedback", "embedded", "materials", "safety", "numerical", "quality", "corrosion"],
    topics: [
      t("pins", "Non-Threaded Fasteners", "3B", ["joining", "bending"], "Joining parts without screw threads.", "Holding a wheel on an axle with a small ring."),
      t("belts", "Belts and Chains", "4C", ["gears", "dynamics"], "Passing power between shafts that are some distance apart.", "Driving a car's alternator from its engine."),
      t("brakes", "Clutches and Brakes", "4C", ["heattransfer", "statics", "dynamics"], "Using friction to connect, slow down or stop moving parts.", "Stopping an elevator safely in a power cut."),
      t("shafts", "Shafts and Keys", "4D", ["machine", "vibrations"], "Sizing a turning shaft, and fixing parts to it.", "Designing the shaft of an industrial mixer."),
      t("springs", "Springs", "5D", ["buckling", "fatigue"], "Choosing springs that give the right force and do not break.", "Designing the valve springs of an engine."),
      t("fluidpower", "Hydraulic and Pneumatic Systems", "5B", ["pumps"], "Using liquid or compressed air to push, lift and turn things.", "Lifting the arm of an excavator."),
      t("fea", "Finite Element Analysis", "6D", ["linalg", "deflection"], "Splitting a part into small pieces so a computer can find its stress.", "Checking a bracket before the first one is made."),
      t("ndt", "Material Testing and Inspection", "6E", ["joining", "materials"], "Testing materials, and finding cracks without cutting the part.", "Checking an aircraft wing for hidden cracks."),
    ],
  },
  {
    id: "thermal-pe", name: "Thermal and Fluid Systems", major: "mechanical", url: `${PE}/TF_Oct-2025_CBT83.pdf`,
    alsoOnExam: ["heattransfer", "thermo", "thermolaws", "hvac", "fluids", "fluidstatics", "bernoulli", "pipeflow", "compressible", "massbalance", "vessels", "ducts", "hvaccontrol", "pumps", "fans", "powercycles", "combustion", "heatex", "coolingtower", "refrig", "chillers", "econ", "tvm", "energyimpact", "schedulingcpm", "projmgmt", "resources", "dc", "motors", "stress", "fatigue", "materials", "safety"],
    topics: [
      t("valves", "Valves, Fittings, and Pipe Joints", "2A", ["pipeflow", "vessels"], "The parts that connect pipes and control the flow in them.", "Choosing a valve that can shut off a gas line quickly."),
      t("compressors", "Compressors", "2D", ["compressible", "pumps"], "Machines that raise the pressure of a gas.", "Supplying compressed air to a factory."),
      t("turbines", "Steam and Gas Turbines", "3A", ["powercycles", "compressors"], "Turning the energy of hot gas or steam into shaft power.", "Driving the generator of a power plant."),
      t("hydrowind", "Water and Wind Turbines", "2C 3A", ["bernoulli"], "Making power from falling water or moving air, and storing it.", "Choosing a turbine for a small river dam."),
      t("boilers", "Boilers, Furnaces, and Waste Heat Recovery", "3B", ["combustion", "heatex"], "Burning fuel, or using hot exhaust, to make steam and heat.", "Heating a factory with steam from its own boiler."),
      t("condensers", "Steam Condensers", "3C", ["heatex", "powercycles"], "Turning a turbine's exhaust steam back into water.", "Using river water to cool a power plant."),
      t("engines", "Internal Combustion Engines", "3D", ["powercycles", "combustion", "torsion"], "How real gasoline and diesel engines breathe, burn and perform.", "Tuning an engine for less fuel and less pollution."),
      t("steamplant", "Steam Power Plants", "3D 4A", ["boilers", "turbines", "condensers"], "How boiler, turbine and condenser work together as one plant.", "Finding why a power plant burns more coal than expected."),
      t("combined", "Combined Cycles and Cogeneration", "3D", ["steamplant"], "Using heat that would be wasted for more power or for heating.", "Heating a university with its own power plant."),
    ],
  },
];
export default specializations;
