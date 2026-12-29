/**
 * Helpful background links (soft, non-transitive; may cross specializations).
 * Unlike `needs`, these are not drawn on the map and do not block "Ready to learn" or pull in upstream chains.
 */
export const HELPFUL: Record<string, [topicId: string, reason: string][]> = {
  sensors: [["opamps", "op-amp gain and buffering help when conditioning tiny sensor signals"]],
  testing: [["requirements", "acceptance and specification-based tests check against written requirements"]],
  stream: [["openchannel", "stream velocity and depth come from open-channel flow"]],
  problem: [["foundations", "choosing foundations for swelling or collapsible soil uses shallow and deep foundation types"]],
  windseis: [["structural", "lateral force distribution and story drift draw on structural analysis"]],
  corrosive: [["em", "soil resistivity and site grounding use basic electrical resistance"]],
  signaldesign: [["roads", "signal head placement and detection use speed and stopping sight distance"]],
  weldbolt: [["safety", "welding fire and fume safety draw on safety data sheets and protective gear"]],
  recovery: [["fans", "estimating the extra fan power from pressure drop uses fan curves"]],
  parallel: [["reliability", "availability of redundant servers uses series and parallel reliability rules"]],
  emisinv: [["stacktest", "source testing is one of the main ways to measure stack emissions"]],
  excav: [["slopes", "keeping deep excavation walls safe connects to slope stability and earth pressure"]],
  speech: [["dsp", "spectrograms and short audio frames come from sampling and Fourier analysis"]],
  mlpipes: [["vectorsearch", "document search by meaning uses embeddings and vector indexes"]],
  vrtrack: [["sensors", "headset tracking fuses motion sensors and corrects drift"]],
  seriousgames: [["hypothesis", "testing whether players changed before and after uses paired statistical tests"]],
};
