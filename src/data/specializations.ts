import civil from "./civilSpecializations.ts";
import mechanical from "./mechanicalSpecializations.ts";
import electrical from "./electricalSpecializations.ts";

/** Every specialization, by major. */
export default [...civil, ...mechanical, ...electrical];
