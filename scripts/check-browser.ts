// Opens the app in an installed Edge or Chrome and checks what unit tests cannot see: clicks, focus and sizes.
// Run with: npm run test:browser   (set BROWSER to the program's path if it is not found)
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";

const program = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!program) throw new Error("No Edge or Chrome found. Set BROWSER to its path.");

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
async function until<T>(what: string, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (let i = 0; i < 100; i++) {
    const found = await look();
    if (found) return found;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

const server = await createServer({ logLevel: "error", server: { port: 0 } });
await server.listen();
const url = server.resolvedUrls!.local[0];
const profile = mkdtempSync(join(tmpdir(), "skill-tree-"));
const browser = spawn(program, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"]);
const portFile = join(profile, "DevToolsActivePort");
const port = (await until("the browser", () => (existsSync(portFile) ? readFileSync(portFile, "utf8") : ""))).split("\n")[0];

/** Opens one more tab; all tabs share the same storage. */
async function openTab(path = "") {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURI(url + path).replaceAll("#", "%23")}`, { method: "PUT" })).json();
  const socket = new WebSocket(webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map<number, (answer: any) => void>();
  socket.onmessage = ({ data }) => {
    const answer = JSON.parse(data);
    waiting.get(answer.id)?.(answer);
  };
  let count = 0;
  const send = (method: string, params = {}) =>
    new Promise<any>((done) => {
      waiting.set(++count, done);
      socket.send(JSON.stringify({ id: count, method, params }));
    });
  const run = async (expression: string) => {
    const { result } = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression);
    return result.result.value;
  };
  const size = async (width: number, height: number) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await sleep(200);
  };
  const escape = async () => {
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  };
  await size(1280, 720);
  await until("the app", () => run(`document.querySelectorAll(".node").length > 0`));
  return { run, size, escape };
}

const enter = (selector: string) =>
  `document.querySelector('${selector}').dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))`;
const press = (selector: string) => `document.querySelector('${selector}').click()`;
const zoom = `document.querySelector(".node").getScreenCTM().a`;

let failed = 0;
function check(name: string, passed: boolean, found: unknown) {
  if (!passed) failed++;
  console.log(passed ? "PASS" : "FAIL", name, passed ? "" : JSON.stringify(found));
}

try {
  const tab = await openTab();

  const wrong = await tab.run(`[...document.querySelectorAll(".node.named")].flatMap((node) => {
    const box = node.querySelector("text").getBoundingClientRect();
    if (!box.width) return [];
    const spots = [box.left + 3, box.left + box.width / 2, box.right - 3].map((x) => [x, box.top + box.height / 2]);
    return spots.flatMap(([x, y]) => {
      const target = document.elementFromPoint(x, y);
      if (target?.closest(".node") !== node) return []; // Another shape or a control is on top here.
      target.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));
      const popup = document.querySelector("#popup");
      const opened = popup.hidden ? null : document.querySelector("#popup-title").textContent;
      if (opened) document.querySelector(".close").click();
      return node.getAttribute("aria-label").startsWith(opened) ? [] : [[node.dataset.id, opened]];
    });
  })`);
  check("clicking a name opens that topic", wrong.length === 0, wrong);

  const covered = await tab.run(`(() => {
    const boxes = [...document.querySelectorAll(".badge")].map((badge) => badge.getBoundingClientRect());
    return [...document.querySelectorAll(".region-name")].filter((name) => {
      const matrix = name.getScreenCTM();
      return Array.from({ length: name.getNumberOfChars() }, (_, i) => {
        const letter = name.getExtentOfChar(i);
        return new DOMPoint(letter.x + letter.width / 2, letter.y + letter.height / 2).matrixTransform(matrix);
      }).some((p) => boxes.some((b) => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom));
    }).map((name) => name.textContent);
  })()`);
  check("specialization buttons do not cover major names", covered.length === 0, covered);

  const short = await tab.run(`[...document.querySelectorAll(".region-name")].filter((name) => {
    const arc = document.querySelector(name.firstChild.getAttribute("href"));
    const middle = parseFloat(name.firstChild.getAttribute("startOffset")) / 100 * arc.getTotalLength();
    return Math.min(middle, arc.getTotalLength() - middle) < name.getComputedTextLength() / 2;
  }).map((name) => name.textContent)`);
  check("major names are not cut off", short.length === 0, short);

  const hidden = await tab.run(`[...document.querySelectorAll(".badge")].filter((badge) => {
    badge.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const b = badge.getBoundingClientRect();
    const covers = [...document.querySelectorAll(".specialization.open .node :is(.dot, text)")].map((part) => part.getBoundingClientRect())
      .some((p) => p.width && p.left < b.right && p.right > b.left && p.top < b.bottom && p.bottom > b.top);
    badge.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    return covers;
  }).map((badge) => badge.dataset.specialization)`);
  check("no button covers its own small tree", hidden.length === 0, hidden);

  await tab.size(1440, 900);
  const behindBar = await tab.run(`[...document.querySelectorAll(".badge")].filter((badge) => {
    document.querySelector("#zoom-fit").click();
    badge.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    document.querySelector("#go").click();
    const b = document.querySelector("#specializations").getBoundingClientRect();
    const covered = [...document.querySelectorAll(".specialization.open .node .dot")].map((dot) => dot.getBoundingClientRect())
      .some((d) => d.left < b.right && d.right > b.left && d.top < b.bottom && d.bottom > b.top);
    badge.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    return covered;
  }).map((badge) => badge.dataset.specialization)`);
  check("the bar does not cover a small tree that opens", behindBar.length === 0, behindBar);

  await tab.size(390, 800);
  await tab.run(press("#zoom-fit"));
  await sleep(100);
  const outside = await tab.run(`[...document.querySelectorAll(".badge")].filter((badge) => {
    const box = badge.getBoundingClientRect();
    return box.left < 0 || box.right > innerWidth;
  }).map((badge) => badge.dataset.specialization)`);
  check("Fit shows every button on a phone", outside.length === 0, outside);
  await tab.size(1280, 720);
  await tab.run(press("#zoom-fit"));
  await sleep(100);

  const views = await tab.run(`(() => {
    const view = () => document.querySelector("#tree > g").getAttribute("transform");
    const start = view();
    const moved = [];
    const step = (name, act, done) => {
      act();
      if (view() !== start || !done()) moved.push(name);
    };
    const click = (selector) => document.querySelector(selector).click();
    const enter = (selector) => document.querySelector(selector).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const title = () => document.querySelector("#popup").hidden ? null : document.querySelector("#popup-title").textContent;
    const open = () => document.querySelector(".specialization.open") !== null;
    const search = document.querySelector("#search");
    step("search", () => {
      search.value = "Fluid Mechanics";
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    }, () => title() === "Fluid Mechanics");
    step("link in a popup", () => click("#popup .topics button"), () => title() && title() !== "Fluid Mechanics");
    step("close", () => click(".close"), () => !title());
    step("topic with the keyboard", () => enter("[data-id=calculus]"), () => title());
    step("close again", () => click(".close"), () => !title());
    step("major", () => click("#majors [data-region=civil]"), () => !open());
    step("open a specialization", () => enter("[data-specialization=geotechnical]"), open);
    step("close it", () => enter("[data-specialization=geotechnical]"), () => !open());
    step("open it in the bar", () => click('#specializations [data-key="geotechnical"]'), open);
    step("another major", () => click("#majors [data-region=ece]"), () => !open());
    return moved;
  })()`);
  check("clicking and opening never move or zoom the view", views.length === 0, views);

  await tab.run(enter("[data-specialization=geotechnical]"));
  const before = await tab.run(zoom);
  const offered = await tab.run(`!document.querySelector("#go").hidden`);
  await tab.run(press("#go"));
  const went = await tab.run(`(() => {
    const area = document.querySelector("main").getBoundingClientRect();
    return document.querySelector("#go").hidden && [...document.querySelectorAll(".specialization.open .dot")].every((dot) => {
      const box = dot.getBoundingClientRect();
      return box.top > area.top && box.bottom < area.bottom && box.left > area.left && box.right < area.right;
    });
  })()`);
  const after = await tab.run(zoom);
  check("the Go to button shows the specialization without zooming", offered && went && Math.abs(before - after) < 1e-6, [offered, went, before, after]);

  const find = await tab.run(`(() => {
    const hidden = () => document.querySelector("#popup .find").hidden;
    const open = (id) => document.querySelector("[data-id=" + id + "]").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    for (let i = 0; i < 6; i++) document.querySelector("#zoom-in").click();
    open("calculus");
    const away = hidden();
    document.querySelector("#popup .find").click();
    const there = hidden();
    document.querySelector(".close").click();
    return [away, there];
  })()`);
  check("a topic out of sight can be shown on the tree", !find[0] && find[1], find);

  await tab.run(press("#zoom-fit"));
  await sleep(100);
  const cut = await tab.run(`(() => {
    const area = document.querySelector("main").getBoundingClientRect();
    return [...document.querySelectorAll(".specialization.open .node text")]
      .filter((name) => { const box = name.getBoundingClientRect(); return box.width && (box.bottom > area.bottom || box.top < area.top); })
      .map((name) => name.textContent);
  })()`);
  check("Fit shows every name of the specialization", cut.length === 0, cut);

  await tab.run(`document.querySelector(".specialization.open .node").focus()`);
  await tab.escape();
  const focus = await tab.run(`document.activeElement.dataset.specialization ?? document.activeElement.tagName`);
  check("Escape moves focus to the specialization button", focus === "geotechnical", focus);

  await tab.run(enter("[data-specialization=water]"));
  // Pipe Materials needs a topic of the closed Geotechnical tree.
  const crossing = await tab.run(`(() => {
    const topic = document.querySelector("[data-id=pipemat]");
    topic.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const button = document.querySelector("[data-specialization=geotechnical]");
    const b = button.querySelector("rect").getBoundingClientRect();
    const dots = [...document.querySelectorAll(".node .dot")].map((dot) => dot.getBoundingClientRect()).filter((box) => box.width);
    const near = (p, box) => p.x > box.left - 3 && p.x < box.right + 3 && p.y > box.top - 3 && p.y < box.bottom + 3;
    const buttons = [...document.querySelectorAll(".badge rect")].map((rect) => rect.getBoundingClientRect());
    const ends = [...document.querySelectorAll(".link.reach.lit")].map((line) => {
      const matrix = line.getScreenCTM();
      return [1, 2].map((n) => new DOMPoint(line["x" + n].baseVal.value, line["y" + n].baseVal.value).matrixTransform(matrix));
    });
    const found = {
      fromButton: ends.some(([from]) => near(from, b)),
      loose: ends.filter(([from, to]) => ![...dots, ...buttons].some((box) => near(from, box)) || !dots.some((box) => near(to, box))).length,
      marked: button.classList.contains("needed") && !button.classList.contains("dim"),
      named: [...document.querySelectorAll("#popup .path small")].some((name) => name.textContent.includes("Geotechnical")),
      reasons: [...document.querySelectorAll("#popup .reasons li")].length > 0 && [...document.querySelectorAll("#popup .reasons li")].every((li) => li.querySelector("button")?.textContent && li.querySelector("span")?.textContent.trim().length > 10),
    };
    document.querySelector(".close").click();
    found.cleared = !document.querySelector(".badge.needed, .link.reach.lit");
    return found;
  })()`);
  check("a need in another specialization is linked from its button", crossing.fromButton && !crossing.loose && crossing.marked && crossing.named && crossing.reasons && crossing.cleared, crossing);
  await tab.run(press("[data-key=also]"));
  for (const [width, height] of [[1280, 720], [760, 800], [390, 800]]) {
    await tab.size(width, height);
    const [bar, list, area] = await tab.run(`["#specializations", "#panel", "main"].map((id) => {
      const { left, right, top, bottom } = document.querySelector(id).getBoundingClientRect();
      return { left, right, top, bottom };
    })`);
    const clear = list.left >= bar.right || list.top >= bar.bottom;
    const inside = list.left >= area.left && list.right <= area.right && list.top >= area.top && list.bottom <= area.bottom;
    check(`the list stays clear of the bar and inside the window at ${width} px`, clear && inside, { bar, list, area });
  }
  await tab.size(1280, 720);

  await tab.run(press("#method-toggle"));
  const methodCheck = await tab.run(`(() => {
    const el = document.querySelector("#method");
    const box = el.getBoundingClientRect();
    const area = document.querySelector("main").getBoundingClientRect();
    return {
      open: !el.hidden && document.querySelector("#method-toggle").getAttribute("aria-expanded") === "true",
      steps: el.querySelectorAll(".method-steps li").length,
      inside: box.left >= area.left - 1 && box.right <= area.right + 1 && box.top >= area.top - 1 && box.bottom <= area.bottom + 1,
    };
  })()`);
  await tab.escape();
  const methodClosed = await tab.run(`document.querySelector("#method").hidden && document.activeElement.id === "method-toggle"`);
  check("Method tab opens inside the window and closes on Escape", methodCheck.open && methodCheck.steps === 5 && methodCheck.inside && methodClosed, { methodCheck, methodClosed });

  await tab.run(enter("[data-id=heattransfer]"));
  const hashSet = await tab.run(`location.hash === "#heattransfer"`);
  await tab.run(`history.back()`);
  await sleep(100);
  const hashBacked = await tab.run(`document.querySelector("#popup").hidden && location.hash === ""`);
  const deep = await openTab("#heattransfer");
  const deepTitle = await deep.run(`document.querySelector("#popup").hidden ? null : document.querySelector("#popup-title").textContent`);
  check("topic URLs sync with the hash and open directly", hashSet && hashBacked && deepTitle === "Heat Transfer", { hashSet, hashBacked, deepTitle });

  await tab.run(enter("[data-id=algebra]"));
  await tab.run(press(".mark button"));
  const other = await openTab();
  await other.run(enter("[data-id=units]"));
  await other.run(press(".mark button"));
  // The browser tells the other tab a moment later. The message leaves by itself only after 10 seconds.
  let undo = true;
  for (let i = 0; i < 30 && undo; i++) {
    await sleep(100);
    undo = await tab.run(`!document.querySelector("#message").hidden`);
  }
  check("a change in another tab removes the old Undo", !undo, undo);
  const marks = await other.run(`Object.values(localStorage).join()`);
  check("marks from both tabs are kept", marks.includes('"algebra"') && marks.includes('"units"'), marks);
} finally {
  const closed = new Promise((done) => browser.once("exit", done));
  browser.kill();
  await closed;
  await server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
}
process.exit(failed ? 1 : 0);
