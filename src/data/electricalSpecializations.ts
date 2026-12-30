import type { SpecializationData, SpecializationTopic } from "./types.ts";

const PE = "https://ncees.org/wp-content/uploads";

/** `items` are the lettered items of the exam list that the topic covers. */
const t = (id: string, name: string, items: string, needs: string[], description: string, use: string): SpecializationTopic =>
  ({ id, name, items: items.split(" "), core: false, needs, description, use, also: [] });

/** The three NCEES PE Electrical and Computer exams (lists of October 2025 and April 2026). Listed clockwise from the top of the Electrical and Computer area. */
const specializations: SpecializationData[] = [
  {
    id: "computer-pe", name: "Computer Engineering", major: "ece", url: `${PE}/2025/01/FINAL_PE-Electrical_Computer_Oct_2025.pdf`,
    alsoOnExam: ["computerarch", "embedded", "reliability", "softdesign", "architecture", "os", "modeling", "requirements", "controlflow", "systems", "operations", "softsecurity", "testing", "codequality", "datastruct", "algorithms", "concurrency", "versioncontrol", "ml", "ai", "digital", "statemachines", "fpga", "ladder", "semiconductors", "transistors", "emc", "sensors", "opamps", "electronics", "dsp", "networks", "netsec", "projmgmt", "lifecycle", "quality", "unittest"],
    topics: [
      t("dataformats", "Number and Character Formats", "1A 1B", ["logic", "programming"], "How numbers and letters are stored as bits.", "Finding why a sum in a program is slightly wrong."),
      t("errorcodes", "Encoding and Error Correction", "1C 1D", ["logic", "discrete"], "Giving data a useful form and finding changed bits.", "Protecting the memory of a bank's server."),
      t("compression", "Data Compression", "1E", ["probability", "dsp"], "Storing the same information in fewer bits.", "Streaming video over a slow connection."),
      t("compperf", "Computer Performance", "2E", ["computerarch", "construct"], "Measuring what makes a computer fast or slow.", "Choosing a server for a busy website."),
      t("processor", "Processor Design", "2A", ["computerarch", "dataformats"], "How modern processors run many instructions at once.", "Designing the chip inside a phone."),
      t("cmos", "CMOS and Logic Families", "6B 6D", ["transistors", "logic"], "How transistor pairs make fast, low-power logic.", "Making a watch run for years on one small battery."),
      t("memdevices", "Memory Devices", "5A", ["transistors", "digital"], "The chips that store bits, for a moment or for years.", "Choosing the memory for a camera."),
      t("memsystems", "Memory and Storage Systems", "2D", ["memdevices", "os", "errorcodes"], "Joining fast and slow storage into one useful system.", "Keeping a hospital's records safe when a disk fails."),
      t("interfaces", "Embedded Interfaces", "2B 6D", ["embedded", "cmos"], "Connecting small computers to sensors, chips and other devices.", "Reading a dozen sensors in a car."),
      t("parallel", "Parallel, Cloud, and Distributed Systems", "2C", ["concurrency", "reliability", "cloudmodel"], "Making many computers work on one job.", "Forecasting tomorrow's weather in an hour."),
      t("rtos", "Real-Time Operating Systems", "3B", ["concurrency", "embedded"], "Making sure every task finishes on time.", "Firing an airbag at exactly the right moment."),
      t("virtualization", "Virtual Machines and Containers", "3C", ["os"], "Running many separate systems on one computer.", "Moving a web service to a new server without stopping it."),
      t("firmware", "Firmware and Exception Handling", "3D 3E", ["netsec", "embedded"], "The code that starts a device and handles sudden events.", "Updating a router safely from far away."),
      t("debugtools", "Debugging and Trace Tools", "4D", ["construct", "computerarch"], "Tools that show what a program is really doing.", "Finding a crash that happens once a week."),
      t("safetycritical", "Safety-Critical Systems", "4A", ["fmea", "testing"], "Building software that must not hurt anyone.", "Writing the control code of a medical pump."),
      t("timing", "Digital Timing and Clocks", "5E 6E", ["digital"], "Making sure signals arrive when the clock needs them.", "Finding why a circuit fails only when it is hot."),
      t("signaling", "High-Speed Digital Signals", "6B 6D", ["txlines", "digital", "signals"], "Sending very fast bits cleanly between chips.", "Connecting a camera chip to a processor."),
      t("chipdesign", "Chip Design", "5C 5G", ["fpga", "cmos", "costs", "probability", "timing"], "Turning a digital design into a real chip.", "Making a low-cost chip for millions of smart cards."),
      t("dft", "Design for Testability", "5F", ["digital"], "Adding circuits that make a chip easy to test.", "Checking thousands of new chips every hour."),
      t("hdlverify", "Hardware Verification", "8C", ["fpga", "testing"], "Proving that a hardware design is right before it is built.", "Testing a new processor in simulation."),
      t("netdesign", "Network Design and Testing", "7A", ["networks", "wireless"], "Planning and testing a network for real users.", "Designing the network of a new hospital."),
    ],
  },
  {
    id: "power-pe", name: "Power", major: "ece", url: `${PE}/2025/04/PE-Electrical_Power_Oct_2025.pdf`,
    alsoOnExam: ["threephase", "power", "phasors", "circuits", "dc", "powerelec", "logic", "motors", "transformers", "em"],
    topics: [
      t("elecdemand", "Electrical Demand and Energy Management", "2D", ["econ", "statistics", "metering"], "How much power a building or site needs, and when.", "Lowering a factory's electricity bill by moving work away from the peak."),
      t("lighting", "Lighting Design", "2C", ["lightvis", "energy"], "Putting the right amount of light where people need it.", "Lighting a library so people can read without tired eyes."),
      t("wiring", "Wiring and Conductor Sizing", "3A", ["elecdemand"], "Choosing wires, pipes and routes that carry power safely.", "Wiring a new school from the street to every classroom."),
      t("hazloc", "Wiring in Hazardous Areas", "3B", ["wiring", "processsafety"], "Keeping sparks and heat away from explosive gas and dust.", "Choosing a light that is safe inside a paint shop."),
      t("grounding", "Electrical Grounding (Earthing)", "1C 2E", ["threephase"], "Connecting a system to the earth so faults do not hurt people.", "Making sure a broken washing machine cannot shock anyone."),
      t("specialplaces", "Wiring for Special Places and Systems", "3C", ["wiring", "grounding", "safety"], "Extra rules for hospitals, pools, elevators and backup supplies.", "Keeping an operating room powered during a blackout."),
      t("surge", "Lightning and Surge Protection", "2A 2B", ["txlines", "grounding"], "Leading lightning and voltage spikes safely to earth.", "Protecting a hospital's computers during a storm."),
      t("metering", "Instrument Transformers and Metering", "1A", ["transformers"], "Measuring large voltages and currents with small, safe copies.", "Billing a factory that uses thousands of volts."),
      t("equiptest", "Insulation and Equipment Testing", "1B 7E", ["arcflash"], "Checking that insulation, windings and breakers are still good.", "Finding a weak transformer before it fails."),
      t("ladder", "Relays, Ladder Logic, and PLCs", "5B", ["dc"], "Switching and controlling machines with contacts, or with a small computer.", "Controlling a car wash from start to finish."),
      t("motorstart", "Motor Starting", "6B", ["ladder", "power", "motors"], "Getting a large motor to full speed without upsetting the supply.", "Starting a big water pump without making the lights go dim."),
      t("drives", "Variable Frequency Drives", "5A", ["powerelec", "motors", "fans", "dynamics"], "Changing a motor's speed by changing its frequency.", "Slowing the fans of an office building at night."),
      t("renewables", "Solar and Wind Generation", "5A 7D", ["powerelec", "hydrowind"], "Turning sunlight and wind into electricity for the grid.", "Planning solar panels for the roof of a supermarket."),
      t("gridstorage", "Electrical Energy Storage", "7C", ["batteries"], "Saving electrical energy now to use it later.", "Using daytime solar energy in the evening."),
      t("xfmrconn", "Three-Phase Transformer Connections", "8F", ["power"], "Joining transformer windings for three-phase supplies.", "Feeding a town from a high-voltage line."),
      t("voltreg", "Voltage Regulation and Support", "7B 8B", ["xfmrconn"], "Keeping the voltage right from the power plant to the last house.", "Fixing low voltage at the end of a long farm line."),
      t("powerquality", "Power Quality", "8D", ["powerelec", "threephase", "fourier"], "Finding and fixing dips, spikes and distortion in the supply.", "Finding out why a factory's robots stop at random."),
      t("powerflow", "Power Flow", "8G", ["power", "numerical", "costs"], "Calculating the voltage and power in every part of a network.", "Checking if a grid can take a new wind farm."),
      t("faults", "Power System Fault Analysis", "4B 4C 8E", ["xfmrconn", "linalg"], "Calculating the current that flows when something shorts.", "Choosing breakers for a new substation."),
      t("powerstab", "Power System Stability", "8H", ["controls", "dynamics", "faults", "motors"], "Keeping generators in step after a sudden change.", "Stopping one broken line from causing a national blackout."),
      t("overcurrent", "Overcurrent Protection", "9A 9C", ["faults", "wiring"], "Stopping dangerous current with fuses, breakers and reclosers.", "Preventing a fire when a cable is cut."),
      t("relaying", "Protective Relaying", "9B", ["faults", "metering"], "Devices that find a fault and tell the right breaker to open.", "Switching off a damaged power line in a fraction of a second."),
      t("coordination", "Protection Coordination", "9D", ["relaying", "overcurrent"], "Setting devices so that only the nearest one opens.", "Keeping a whole hospital on when one socket fails."),
      t("arcflash", "Electric Shock and Arc Flash", "3D", ["overcurrent", "safety"], "How electricity injures people, and how to work safely near it.", "Repairing a switchboard without getting hurt."),
    ],
  },
  {
    id: "ecc-pe", name: "Electronics, Controls, and Communications", major: "ece", url: `${PE}/2025/10/PE-Electrical_ECC_April_2026.pdf`,
    alsoOnExam: ["circuits", "transistors", "dc", "phasors", "sensors", "opamps", "safety", "grounding", "arcflash", "reliability", "uncertainty", "dsp", "fourier", "laplace", "electronics", "signals", "digital", "logic", "statemachines", "cmos", "fpga", "embedded", "ladder", "maxwell", "matprops", "txlines", "semiconductors", "powerelec", "feedback", "stability", "controls", "comms", "networks"],
    topics: [
      t("batteries", "Battery Characteristics and Uses", "1E", ["chemistry", "dc"], "How real batteries behave, and how to choose and charge them.", "Choosing the battery for a medical sensor."),
      t("circuitlimits", "Component Limits and Circuit Protection", "3A 8F", ["transistors", "conduction"], "Keeping parts below their limits and protecting them from faults.", "Designing a charger that survives a wrong connection."),
      t("filterdesign", "Analog Filter Design", "4D 8B", ["opamps", "signals", "laplace"], "Building circuits that keep the wanted frequencies.", "Removing a power-line hum from a heart monitor."),
      t("digfilter", "Digital Filter Design", "4D 4E", ["dsp", "filterdesign"], "Writing programs that clean or shape a sampled signal.", "Making speech clearer in a hearing aid."),
      t("digicontrol", "Digital Control Systems", "9F", ["controls", "dsp"], "Controlling machines with a program that runs at fixed moments.", "Keeping a drone level with a small computer."),
      t("waveguides", "Waveguides and Microwave Circuits", "6D", ["txlines", "circuits"], "Guiding microwaves through metal pipes and special parts.", "Carrying radar power from the transmitter to the dish."),
      t("antennas", "Antennas and Link Budgets", "6E", ["txlines", "waves", "circuits"], "Sending and receiving radio waves, and checking that enough power arrives.", "Planning the radio link to a small satellite."),
      t("emexposure", "Electromagnetic Field Exposure", "3B", ["antennas"], "Keeping people safe from strong radio waves.", "Setting a safe distance around a rooftop antenna."),
      t("fiber", "Optical Fibers", "6F", ["maxwell", "comms", "circuits"], "Carrying data as light through thin glass.", "Linking two cities with a fast data line."),
      t("emc", "Electromagnetic Compatibility", "6C 11B", ["maxwell", "circuits"], "Stopping circuits from disturbing each other.", "Making sure a phone does not disturb hospital equipment."),
      t("anamod", "Analog Modulation and Receivers", "10A", ["comms", "electronics"], "Putting sound on a radio wave, and getting it back.", "Building an FM radio."),
      t("digimod", "Digital Modulation", "10B", ["commnoise", "anamod"], "Sending bits by changing a wave's size, frequency or phase.", "Sending photos back from a spacecraft."),
      t("commnoise", "Noise in Communication Systems", "11A", ["comms", "electronics", "dsp"], "Predicting how noise limits a communication link.", "Designing a receiver for very weak signals."),
      t("chancoding", "Channel Coding", "11C", ["comms", "algorithms", "statemachines"], "Adding extra bits so that a receiver can repair mistakes.", "Reading data from a scratched disc."),
      t("wired", "Wired Communication", "12A", ["comms", "signaling"], "Sending data through copper cables.", "Bringing fast internet through old telephone wires."),
      t("wireless", "Wireless Communication", "12B", ["antennas", "multaccess", "digimod"], "Sending data to people and things that move.", "Planning mobile coverage for a train line."),
      t("multaccess", "Multiple Access", "12C", ["comms"], "Letting many users share one channel.", "Connecting a full stadium of phones."),
      t("trafficcap", "Communication Traffic Capacity", "12D", ["queues"], "Finding how many channels a group of users needs.", "Sizing an emergency call center."),
    ],
  },
];
export default specializations;
