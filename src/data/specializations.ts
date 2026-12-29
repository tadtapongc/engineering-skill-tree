import civil from "./civilSpecializations.ts";
import mechanical from "./mechanicalSpecializations.ts";
import electrical from "./electricalSpecializations.ts";
import chemical from "./chemicalSpecializations.ts";
import environmental from "./environmentalSpecializations.ts";
import industrial from "./industrialSpecializations.ts";
import software from "./softwareSpecializations.ts";

/** Every specialization, by major. */
export default [...civil, ...mechanical, ...electrical, ...chemical, ...environmental, ...industrial, ...software];
