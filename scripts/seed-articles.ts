import { randomUUID } from "crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import { articleTextContent, sanitizeArticleHtml } from "../src/lib/article-html";
import "./load-env";

const sources = {
  mass: {
    title: "Massachusetts Division of Fisheries & Wildlife - Deer hunting tips",
    url: "https://www.mass.gov/info-details/deer-hunting-tips",
  },
  texas: {
    title: "Texas Parks & Wildlife Department - After the Shot",
    url: "https://tpwd.texas.gov/education/hunter-education/online-course/hunting-skills-1/after-the-shot",
  },
  nc: {
    title: "North Carolina Wildlife Resources Commission - After the Hunt",
    url: "https://www.ncwildlife.gov/hunting/after-hunt",
  },
  alaska: {
    title: "Alaska Department of Fish and Game - Recovering Wounded Game",
    url: "https://www.adfg.alaska.gov/index.cfm?adfg=hunting.wounded",
  },
  nys: {
    title: "New York State DEC - Leashed Tracking Dog Guide",
    url: "https://extapps.dec.ny.gov/docs/wildlife_pdf/ltdguide.pdf",
  },
  missouri: {
    title: "Missouri Department of Conservation - Hunting White-Tailed Deer in Missouri",
    url: "https://mdc.mo.gov/sites/default/files/2024-10/Hunting%20White-Tailed%20Deer%20in%20Missouri_2024_508.pdf",
  },
  psu: {
    title: "Penn State Extension - Proper Field Dressing and Handling of Wild Game and Fish",
    url: "https://extension.psu.edu/proper-field-dressing-and-handling-of-wild-game-and-fish",
  },
};

const commonIntro = `<p>Recovery begins with observation, not movement. Make the firearm or bow safe, keep watching and listening, and record the exact place the deer stood and the last place it was visible. Blood is one clue among several. Color, amount, tracks, hair, shot angle and the deer's reaction must be considered together, and none of them can diagnose a wound with certainty from the field.</p>`;

const legalReminder = `<div class="field-note"><strong>Check the law before you continue:</strong> Tagging and reporting deadlines, legal hunting hours, possession of a loaded firearm, use of lights or tracking dogs, crossing property lines and dispatch of a wounded animal vary by state. Review the current regulations for the state and unit where the deer was taken, obtain landowner permission before entering private property, and contact the wildlife agency or a conservation officer when the rule is unclear.</div>`;

const articles = [
  {
    slug: "how-to-blood-track-a-deer",
    title: "How to Blood Track a Deer: A Step-by-Step Field Guide",
    excerpt:
      "Wait before taking the trail, start at the exact hit site, mark every confirmed sign and let blood, hair, tracks and the deer's reaction tell one consistent story.",
    image: "/images/articles/how-to-blood-track-a-deer.webp",
    alt: "Hunter carefully examining sign on an autumn forest trail",
    seo: "How to Blood Track a Deer: Step-by-Step Guide",
    desc: "Learn how to blood track a deer methodically: what to mark, how to read sign, when to back out and how to restart a lost trail.",
    take: [
      "Mark the shot location, hit site and last sighting before moving.",
      "Work from one confirmed clue to the next without walking on the trail.",
      "If the evidence changes or a deer is bumped from a bed, stop and reassess.",
    ],
    faq: [
      {
        question: "How soon should you start blood tracking a deer?",
        answer:
          "There is no single wait for every hit. Current state hunter-education guidance commonly starts at 30 minutes when a deer is not visibly down, while archery, uncertain, liver or digestive hits may call for more time. Use all available evidence and the weather, not the clock alone.",
      },
      {
        question: "What should you mark on a deer trail?",
        answer:
          "Mark the shooting position, where the deer stood, its last visible location and every confirmed clue. Keep markers beside rather than on the trail, record GPS points when practical and remove non-biodegradable flagging afterward.",
      },
    ],
    sources: [sources.mass, sources.texas, sources.nc, sources.alaska, sources.missouri],
    content:
      commonIntro +
      `<h2>Before taking the trail: build a reliable starting record</h2>
<p>Remain at the shot position long enough to reconstruct what happened. Note the deer's body angle, the point you aimed at, the last visible direction of travel and any sound after it entered cover. Choose landmarks that can be recognized from ground level. A branch that looks obvious from a stand can disappear once you climb down.</p>
<p>Use a phone, compass or paper map to record three locations: the shooting position, the place the deer stood and the last sighting. Alaska Fish and Game recommends preserving the sight picture and using a bearing toward the point where the animal disappeared. That simple line can keep the first search from drifting toward the route a hunter expects instead of the route the deer actually took.</p>
<div class="field-note"><strong>Field note:</strong> Record the shot time before calling anyone. Add short notes about the reaction, impact sound, direction and weather while the memory is fresh. Do not convert those observations into a confident wound diagnosis yet.</div>

<h2>Step 1: choose the wait from the evidence</h2>
<p>If the deer is not visibly down, resist the urge to follow immediately. Massachusetts wildlife guidance says to wait at least 30 minutes after a firearm shot and 45 to 60 minutes after an archery shot. Texas hunter education gives a general range of 30 minutes to one hour. These are useful baselines, not promises that every deer will be ready to recover at that time.</p>
<p>A shot believed to be farther back, minimal dark blood, digestive material, a hunched reaction or a deer that slows and beds are reasons to make a more cautious decision. Missouri's current deer guide notes that liver or gut hits may require about four hours to avoid pushing the animal. When clues conflict, use the slower interpretation and review the detailed <a href="/deer-recovery/how-long-to-wait-after-shooting-a-deer">wait-time decision guide</a>.</p>

<h2>Step 2: approach the hit site without erasing it</h2>
<p>Walk to the exact location where the deer stood, approaching from the side when possible. Do not lead a group directly through the suspected path. Photograph each clue before moving leaves or picking up an arrow. Search a full circle around the location because initial blood may be absent. North Carolina Wildlife notes that a mortally wounded deer may travel several yards before visible blood begins.</p>
<p>Look for tracks, cut or displaced hair, blood, tissue, disturbed leaves, clipped vegetation, skid marks, an arrow, bullet or broadhead impact marks, and blood on brush above the ground. A lack of blood at the hit site does not prove a miss. Compare the full set of clues with the <a href="/deer-recovery/deer-blood-color-chart">deer blood color chart</a>, which treats every color as an indication rather than a verdict.</p>

<h2>Step 3: move from one confirmed sign to the next</h2>
<ol>
<li>Stand beside the last confirmed clue and look ahead before stepping.</li>
<li>Scan the ground, the undersides of leaves and low vegetation on both sides.</li>
<li>Mark the clue beside the trail and save a GPS point when useful.</li>
<li>Move only when the next clue or the travel direction is reasonably supported.</li>
<li>If the next sign is not found, return to the marker instead of wandering forward.</li>
</ol>
<p>Walk alongside the trail so evidence remains intact. Look back at the markers periodically. Their alignment may reveal a turn that is hard to see one drop at a time. Keep the number of searchers small and assign one person to remain at the last confirmed sign. Other helpers can scan ahead or to the sides, but everyone should stop when new evidence appears.</p>

<h2>Step 4: interpret changes over distance</h2>
<p>A single drop has limited value. The useful story is how sign changes. Note droplet size and spacing, blood height on vegetation, whether the trail appears on one or both sides, tracks that show an uneven stride, and whether blood becomes more or less frequent. Shot angle can affect where external blood appears. A high entry with a lower exit may produce sign on only one side; a wound can also bleed internally before much reaches the ground.</p>
<p>Do not assume that abundant bright blood always means a short trail, or that sparse blood means the deer survived. State recovery guides describe overlapping patterns from arteries, muscles and other wounds. Use color and texture to choose caution, then let tracks, hair, angle, reaction and the developing trail test that choice.</p>

<h2>Step 5: respond correctly when the trail stops</h2>
<p>Protect the last sign first. Mark it clearly, then check the immediate line of travel, both sides of nearby brush and likely crossings. Search in small arcs that always return to the anchor. If no blood appears, look for fresh tracks, kicked leaves, broken stems and body contact on narrow openings. Only after the probable corridor is checked should the search expand.</p>
<p>Do not let several people fan out without a plan. That can cover sign, add footprints and make a later dog track harder. Use the controlled lanes in the <a href="/deer-recovery/how-to-track-a-deer-with-no-blood">no-blood search plan</a> if the visual trail cannot be restarted.</p>

<h2>Step 6: know when to back out or call a handler</h2>
<p>A fresh bed without the deer, pooled blood that abruptly becomes sparse, a deer seen getting up ahead, or evidence that the suspected hit was farther back are signals to stop and reconsider the wait. Record the bed or last sign, leave along the route used to enter and avoid walking the expected line.</p>
<p>If legal in the state, a trained leashed tracking-dog team can work scent even when visible blood ends. Contact a handler early, describe where people have walked and follow the handler's instructions about preserving the site. New York DEC's current licensing page is a reminder that dog use, handler licensing and nighttime recovery rules are jurisdiction-specific.</p>

<h2>Compact blood-tracking checklist</h2>
<ul>
<li>Make the hunting implement safe and record the time.</li>
<li>Mark the shooter, hit site and last sighting.</li>
<li>Select the wait from the complete evidence.</li>
<li>Photograph hair, blood, tracks and tissue before touching them.</li>
<li>Walk beside the trail and mark each confirmed clue.</li>
<li>Keep one person at the last sign during a difficult restart.</li>
<li>Back out when a deer is bumped or the evidence calls for more time.</li>
<li>Remove flagging and follow tagging, reporting and access rules.</li>
</ul>
<p>For the sequence from the first second after the shot through field care, keep the <a href="/deer-recovery/what-to-do-after-shooting-a-deer">post-shot recovery checklist</a> available offline.</p>` +
      legalReminder,
  },
  {
    slug: "deer-blood-color-chart",
    title: "Deer Blood Color Chart: What the Trail May Indicate",
    excerpt:
      "Pink foam, bright red drops, dark blood and digestive material can point in different directions, but color alone never confirms where a deer was hit.",
    image: "/images/articles/deer-blood-color-chart.webp",
    alt: "Subtle examples of different blood signs on autumn leaves",
    seo: "Deer Blood Color Chart: Colors, Patterns & Next Steps",
    desc: "Use this deer blood color chart to compare color, texture and pattern, then combine the sign with shot angle, hair and the deer's reaction.",
    take: [
      "Blood color is a clue, not a field diagnosis.",
      "Texture, height, amount and change over distance matter with color.",
      "When clues disagree, protect the trail and choose the more cautious response.",
    ],
    faq: [
      {
        question: "What can pink, bubbly deer blood indicate?",
        answer:
          "Light red or pink frothy blood can be consistent with lung or airway involvement, especially when the shot path and trail pattern support it. Bubbles in one sample cannot confirm the wound by themselves.",
      },
      {
        question: "Can a seriously wounded deer leave little visible blood?",
        answer:
          "Yes. Government recovery guides note that a high entry, no exit, a wound that closes or is blocked, and internal bleeding can all reduce external sign. Search for hair, tracks and disturbed vegetation before concluding that the shot missed.",
      },
    ],
    sources: [sources.mass, sources.nc, sources.alaska, sources.nys],
    content:
      commonIntro +
      `<h2>How to use this chart responsibly</h2>
<p>Compare four things before deciding what the blood may mean: color, texture, amount and pattern over distance. Then add the shot angle, the deer's reaction, hair, tracks and any material on an arrow. Official recovery guides use terms such as "can indicate" and "may signal" because the patterns overlap. Lighting, wet leaves, soil and time can also change the way a sample looks.</p>
<p>The chart is therefore a decision aid, not a wound calculator. Its best use is to help a hunter decide whether to continue slowly, wait longer, back out or call qualified help. If the trail contradicts the original shot impression, follow the evidence rather than defending the first guess.</p>

<h2>Deer blood color and sign chart</h2>
<table><thead><tr><th>Observed sign</th><th>What it may indicate</th><th>What else to verify</th><th>Cautious next step</th></tr></thead><tbody>
<tr><td>Light red or pink, bubbly or frothy</td><td>Possible lung or airway involvement</td><td>Chest-level spray, shot path, blood on both sides, reaction</td><td>Use the normal wait, then trail from confirmed sign</td></tr>
<tr><td>Bright crimson or bright red</td><td>Arterial blood, muscle or another oxygenated source</td><td>Volume over distance, hair, bone, track and wound height</td><td>Do not label it a heart hit from color alone</td></tr>
<tr><td>Dark red or maroon</td><td>Venous blood; possible liver, kidney or muscle involvement</td><td>Rearward angle, sparse trail, beds, deer posture</td><td>Allow more time when a liver hit is plausible</td></tr>
<tr><td>Dark blood with green or brown material or strong odor</td><td>Possible stomach or intestinal involvement</td><td>Arrow residue, coarse hair, hunched reaction, shot angle</td><td>Back out and use a longer wait</td></tr>
<tr><td>Small drops that end quickly</td><td>Several possibilities, including a superficial or plugged wound</td><td>Track changes, hair, disturbed cover and beds</td><td>Protect the last sign; do not chase an assumption</td></tr>
<tr><td>Little or no blood</td><td>High entry, no exit, internal bleeding, blocked wound or miss</td><td>Hair, arrow, impact mark, tracks and exact shot line</td><td>Search the hit site and first travel corridor carefully</td></tr>
</tbody></table>
<div class="field-note"><strong>Field limit:</strong> This information cannot determine whether a deer is dead, where it will be found or whether a specific wound is survivable. It organizes observations so the next recovery choice is slower and more deliberate.</div>

<h2>Light red, pink or frothy blood</h2>
<p>Alaska Fish and Game says a lung or tracheal-area wound can produce light frothy blood, and North Carolina Wildlife describes bright bubbly or frothy blood as a possible lung sign. That makes froth useful evidence when the shot path crossed the chest. It is still necessary to look at the whole trail. Foam can be easier to see in a larger patch than in a single drop, and rain or leaf texture can create reflections that resemble bubbles.</p>
<p>Check the height of sign on vegetation and whether blood appears on both sides of the escape route. A horizontal pass-through can leave sign on both sides, while a downward angle may produce a higher entry and lower exit. Continue with the method in <a href="/deer-recovery/how-to-blood-track-a-deer">How to Blood Track a Deer</a> rather than skipping directly ahead because the first blood looks encouraging.</p>

<h2>Bright crimson or bright red blood</h2>
<p>Bright blood has more than one possible source. North Carolina's guide associates bright crimson with arterial blood, while New York DEC notes that muscle wounds can also leave substantial bright red blood. A dramatic beginning can therefore taper quickly. The key questions are whether the amount holds over distance, where the blood sits on vegetation, whether bone or hair is present and how the deer is traveling.</p>
<p>Do not use brightness alone to shorten the wait or declare a heart hit. Mark the trail and observe its direction. If blood falls to occasional dots, return to the last strong clue and reassess instead of moving faster to catch up.</p>

<h2>Dark red or maroon blood</h2>
<p>Dark blood may be venous and can be associated with liver, kidney or muscle wounds in government recovery materials. It becomes more meaningful when paired with a rearward shot angle, a deer that hunches or slows, limited external blood, or a nearby bed. Those clues should make the decision more conservative, not more certain.</p>
<p>If liver involvement is plausible, review <a href="/deer-recovery/how-long-to-wait-after-shooting-a-deer">How Long to Wait After Shooting a Deer</a>. Extending the wait may avoid moving a deer from its first bed. If a bed is found empty and appears recent, mark it and back out rather than treating the bed as proof that the deer is close.</p>

<h2>Green or brown material, watery sign or strong odor</h2>
<p>Partially digested vegetation, green staining or a distinctive digestive odor can indicate stomach or intestinal involvement. New York DEC explains that stomach or intestinal wounds may produce only a small amount of dark blood and that the wound can be blocked, leaving little external sign. The same guide advises at least four hours before tracking a suspected stomach hit.</p>
<p>Do not handle material unnecessarily. Photograph it, record the location and leave the trail quiet. Conditions such as heat or approaching severe weather complicate recovery and meat care, but they do not turn an uncertain wound into a fast-track situation. Contact a legal tracking-dog handler early if that option is available.</p>

<h2>When blood is sparse or absent</h2>
<p>No visible blood is not the same as no hit. Alaska's guide notes that wounds away from large vessels can produce little blood and that a high lung hit may not show externally until blood accumulates. North Carolina also notes that blood may begin several yards beyond the shot site. Search for clipped hair, disturbed ground, tracks, broken vegetation and impact evidence before drawing a conclusion.</p>
<p>When visual sign ends, preserve the last location and move to the <a href="/deer-recovery/how-to-track-a-deer-with-no-blood">systematic no-blood search plan</a>. A controlled search provides more information than repeatedly walking the same likely-looking trail.</p>

<h2>Read the pattern, not a favorite clue</h2>
<ul>
<li><strong>Amount:</strong> Is sign increasing, steady or fading?</li>
<li><strong>Spacing:</strong> Are drops close together or separated by long gaps?</li>
<li><strong>Height:</strong> Is blood on the ground, low brush or both?</li>
<li><strong>Sides:</strong> Does sign appear on one or both sides of travel?</li>
<li><strong>Movement:</strong> Do tracks show a turn, uneven stride or a bed?</li>
<li><strong>Consistency:</strong> Do hair, angle, reaction and blood support the same cautious hypothesis?</li>
</ul>
<p>Record those observations before moving forward. The <a href="/deer-recovery/what-to-do-after-shooting-a-deer">post-shot recovery checklist</a> provides a compact way to capture them while the event is fresh.</p>` +
      legalReminder,
  },
  {
    slug: "how-long-to-wait-after-shooting-a-deer",
    title: "How Long to Wait After Shooting a Deer",
    excerpt:
      "Start with at least 30 minutes when the deer is not visibly down, then extend the wait whenever the shot, reaction or sign suggests liver, stomach or an uncertain hit.",
    image: "/images/articles/how-long-to-wait-after-shooting-a-deer.webp",
    alt: "Hunter checking a watch while waiting quietly after a shot",
    seo: "How Long to Wait After Shooting a Deer",
    desc: "A practical deer wait-time guide based on shot evidence, deer reaction, blood sign and conditions, not one oversimplified number.",
    take: [
      "Thirty minutes is a common baseline, not a universal answer.",
      "Uncertain, liver and digestive evidence usually calls for substantially more time.",
      "A recently used bed without the deer or a bumped deer means stop and reassess.",
    ],
    faq: [
      {
        question: "Is 30 minutes long enough to wait after shooting a deer?",
        answer:
          "Thirty minutes is a common minimum in official hunter-education guidance, but it is not enough for every situation. Archery equipment, uncertain placement, liver or digestive evidence and a bumped deer can all justify more time.",
      },
      {
        question: "How long should you wait on a suspected gut-shot deer?",
        answer:
          "New York DEC and Missouri conservation guidance use about four hours as a minimum or possible wait for stomach, liver or gut evidence. Conditions and local regulations matter, and an experienced legal tracking-dog handler may recommend a different plan for the specific trail.",
      },
    ],
    sources: [sources.mass, sources.texas, sources.nc, sources.nys, sources.missouri, sources.psu],
    content:
      commonIntro +
      `<h2>The short answer: use a baseline, then adjust</h2>
<p>If the deer is not visibly down, official hunter-education sources commonly advise an initial wait before trailing. Massachusetts recommends at least 30 minutes after a firearm shot and 45 to 60 minutes after an archery shot. Texas Parks & Wildlife teaches a general wait of at least 30 minutes to one hour. Missouri's current deer guide says to wait a minimum of 30 minutes and notes that a liver or gut shot may require four hours.</p>
<p>Those numbers are not interchangeable guarantees. The purpose of the wait is to reduce the chance of pushing a wounded deer from cover or a bed. The correct decision uses the least optimistic reasonable interpretation of the shot, reaction and sign.</p>

<h2>Wait-time field matrix</h2>
<table><thead><tr><th>Working assessment</th><th>Clues that may support it</th><th>Conservative planning range</th><th>Recheck before moving</th></tr></thead><tbody>
<tr><td>Chest / heart-lung area</td><td>Chest shot path, light red or frothy sign, strong initial run</td><td>At least 30 to 60 minutes when not visibly down</td><td>Do angle, blood and reaction agree?</td></tr>
<tr><td>Possible liver</td><td>Dark blood, rear-chest angle, slowing, bedding</td><td>Several hours; official guidance may use about four</td><td>Would entering now risk moving it from a bed?</td></tr>
<tr><td>Possible stomach / intestine</td><td>Hunched reaction, odor, green or brown material, sparse dark sign</td><td>At least four hours in DEC guidance; longer may be chosen</td><td>Call a legal handler before contaminating the trail</td></tr>
<tr><td>Muscle, leg or superficial wound possible</td><td>Bright blood, coarse hair, bone, uneven track, trail that fades</td><td>No universal number; assess carefully and seek qualified help</td><td>Do not infer outcome from blood volume alone</td></tr>
<tr><td>Unknown or conflicting</td><td>No sign, uncertain impact, mixed evidence</td><td>Treat as the slower plausible hit</td><td>Rebuild the shot line before starting a large search</td></tr>
</tbody></table>
<div class="field-note"><strong>Planning note:</strong> The ranges summarize official education materials; they do not predict time of death. Never delay required tagging or reporting, violate legal hours, enter property without permission or compromise personal safety to follow a generic timetable.</div>

<h2>Four inputs should control the clock</h2>
<h3>1. Shot path, not the aim point</h3>
<p>Reconstruct where the projectile likely entered and exited based on the deer's angle and elevation. The intended aiming point is not evidence that the shot landed there. A steep angle or quartering position can move the internal path away from the visible entry. Write down what was actually seen rather than what was planned.</p>
<h3>2. The deer's reaction</h3>
<p>A hard run, jump, hunch, stumble or slow walk can add context, but no reaction alone confirms a wound. North Carolina Wildlife cautions that deer may show little obvious response even after a hit. Use reaction to form a cautious hypothesis, then test it against sign at the hit site.</p>
<h3>3. Hair, blood and other material</h3>
<p>Compare blood color and texture, hair, tracks, tissue, the arrow if recovered and any digestive material. Use the <a href="/deer-recovery/deer-blood-color-chart">deer blood color chart</a> to organize the clues. If they conflict, do not average them into a best-case answer. Give the slower plausible wound more time.</p>
<h3>4. What happens after tracking starts</h3>
<p>The clock can restart. A recently used bed with no deer, a deer that rises ahead, or a trail that changes sharply may mean the first wait was insufficient. Mark the location, leave quietly and reconsider. Pressing forward simply because the original wait has elapsed can turn a recoverable trail into a more difficult one.</p>

<h2>When a chest hit appears likely</h2>
<p>Light red or frothy sign plus a plausible chest path may support using the shorter end of the official ranges. Even then, begin at the exact hit site and follow confirmed sign. Do not skip ahead to where a deer "usually" goes. A high entry, no exit or vegetation can produce less external blood than expected.</p>
<p>If the trail begins well and then ends, return to the last sign and use the method in <a href="/deer-recovery/how-to-blood-track-a-deer">the step-by-step blood-tracking guide</a>. A promising first patch is not a reason to abandon the process.</p>

<h2>When liver or digestive evidence is plausible</h2>
<p>Dark blood may be associated with several wound types, so combine it with angle, reaction, odor and digestive material. New York DEC says stomach and intestinal wounds may leave little dark blood, can be blocked internally and may include a strong odor or stomach contents. Its guide says at least four hours is generally appropriate for a stomach hit. Missouri's 2024 guide also says liver or gut shots may require four hours.</p>
<p>This is the moment to minimize disturbance. Keep people away from the suspected route, note where anyone already walked and contact a legal dog handler before a broad search. If a warm or freshly used bed is found empty, back out rather than rushing the next section.</p>

<h2>Weather and meat care change the risk balance</h2>
<p>Rain or snow may hide visual sign, darkness raises navigation and firearm-safety risks, and warm temperatures increase the need to cool recovered meat promptly. None of those conditions reveals the wound location. They create competing risks that should be discussed with an experienced local handler or conservation officer when the choice is unclear.</p>
<p>Prepare cooling capacity before beginning the hunt. Penn State Extension emphasizes prompt field dressing and refrigeration below 40 degrees Fahrenheit for food safety and quality. That planning reduces pressure to make an impulsive recovery decision after the shot.</p>

<h2>Use the waiting period productively</h2>
<ul>
<li>Record time, shooting position, hit site and last sighting.</li>
<li>Write the deer's angle, reaction, direction and any impact sound.</li>
<li>Check the forecast, remaining light and legal recovery restrictions.</li>
<li>Charge or conserve navigation and lighting equipment.</li>
<li>Contact the landowner or a legal tracking-dog handler early if needed.</li>
<li>Review the <a href="/deer-recovery/what-to-do-after-shooting-a-deer">complete post-shot checklist</a>.</li>
</ul>
<p>When the chosen wait ends, approach the hit site without walking on the escape trail. If no blood is present, do not immediately assume a miss; follow the <a href="/deer-recovery/how-to-track-a-deer-with-no-blood">systematic no-blood plan</a>.</p>` +
      legalReminder,
  },
  {
    slug: "how-to-track-a-deer-with-no-blood",
    title: "How to Track a Deer With No Blood: A Systematic Search Plan",
    excerpt:
      "Return to the exact hit site, rebuild the shot line and search for hair, tracks and disturbed cover before expanding from the last confirmed sign in a controlled grid.",
    image: "/images/articles/how-to-track-a-deer-with-no-blood.webp",
    alt: "Two hunters conducting a careful grid search through autumn woods",
    seo: "How to Track a Deer With No Blood: Search Plan",
    desc: "No blood does not prove a miss. Use this systematic search plan to inspect the hit site, follow non-blood sign and run a controlled grid.",
    take: [
      "No visible blood at the hit site does not prove a miss.",
      "Protect one last confirmed sign before expanding the search.",
      "Search the likely travel corridor before committing people to a grid.",
    ],
    faq: [
      {
        question: "Can a seriously wounded deer leave no blood trail?",
        answer:
          "Yes. Alaska Fish and Game notes that a high lung hit or a wound away from large vessels can produce little initial blood. No exit, internal bleeding or a blocked wound can also limit external sign, so inspect hair, tracks and disturbed vegetation.",
      },
      {
        question: "How wide should a no-blood grid search be?",
        answer:
          "There is no universal spacing. Begin tightly around the last confirmed sign and set parallel lanes narrow enough for searchers to see the ground and low cover between them. Dense vegetation requires closer spacing than open woods.",
      },
    ],
    sources: [sources.nc, sources.alaska, sources.texas, sources.nys, sources.missouri],
    content:
      commonIntro +
      `<h2>First, separate "no blood" from "no hit"</h2>
<p>A clean-looking hit site does not settle the question. North Carolina Wildlife says blood may not appear until several yards after the shot, and Alaska Fish and Game notes that a high lung shot may not show a trail until blood accumulates internally. A wound away from major vessels, no exit or a wound blocked by tissue can also reduce external sign.</p>
<p>The correct response is not to search everywhere at once. It is to establish a reliable origin, inspect the first travel corridor and expand only from confirmed evidence. If the recommended wait has not passed, stop and consult <a href="/deer-recovery/how-long-to-wait-after-shooting-a-deer">the wait-time guide</a> before doing anything else.</p>

<h2>Step 1: rebuild the shot line</h2>
<p>Return to the shooting position. Identify the deer's location and last sighting using two fixed landmarks, a compass bearing or saved map pins. Check that the apparent line still makes sense from ground level. If another person saw the shot, ask for an independent description before sharing your own; agreement reached after discussion is less useful than two original observations.</p>
<p>Mark the shooting position and the exact or best-supported hit site. Do not let helpers walk freely between them. A single controlled approach preserves tracks, hair and impact marks that may be small.</p>

<h2>Step 2: conduct a detailed hit-site search</h2>
<p>Begin at the place the deer stood and inspect a circle around it. Search under leaves, not only on top. Look at low vegetation, bark and stems on the departure side. Official wildlife guidance lists tracks, hair, blood, tissue, disturbed soil, skid marks, broken vegetation, projectile marks and the arrow as useful evidence.</p>
<table><thead><tr><th>Clue</th><th>Where to look</th><th>What to record</th></tr></thead><tbody>
<tr><td>Hair</td><td>Ground, bark, brush and arrow</td><td>Color, length, quantity and exact location</td></tr>
<tr><td>Tracks</td><td>Soft soil, leaf edges, mud and trail crossings</td><td>Direction, stride and any drag or uneven print</td></tr>
<tr><td>Disturbed cover</td><td>Leaves, grass, narrow openings and broken stems</td><td>Fresh underside color and direction of displacement</td></tr>
<tr><td>Impact evidence</td><td>Tree, soil, branch or recovered arrow</td><td>Location relative to the intended line</td></tr>
<tr><td>Small blood sign</td><td>Undersides of leaves and vegetation above ground</td><td>Photo, height, color and GPS point</td></tr>
</tbody></table>
<p>Photograph clues before moving them. If blood is found, switch back to <a href="/deer-recovery/how-to-blood-track-a-deer">the normal blood-tracking workflow</a>.</p>

<h2>Step 3: follow non-blood sign along the departure line</h2>
<p>Move beside the route, one short segment at a time. Freshly overturned leaves often show a darker or wetter underside. A running deer may cut a deeper track, kick soil backward, break small stems or brush hair onto vegetation. Pause and look ahead at body height as well as down at the ground.</p>
<p>Do not assume every fresh deer track belongs to the animal being recovered. Compare track direction with the last sighting and keep the shot line behind you. When a clue is strong enough to guide the next segment, mark it as the last confirmed sign. A suspected trail without a defensible anchor is only a search lead.</p>

<h2>Step 4: check the most likely travel corridor</h2>
<p>Before forming a grid, examine the path the evidence actually supports: the line of departure, the first narrow opening, nearby game-trail intersections, the edge of security cover and the first reasonable bedding pocket. Scan both sides of obstacles. A deer may turn sharply after entering cover, so stop at each transition and look back toward the last marker.</p>
<p>Avoid claims that every wounded deer goes downhill, toward water or into the thickest cover. Those locations can be useful search features, but they are not rules. New York's tracking guide specifically notes that wounded deer may travel uphill or downhill. Follow evidence first and terrain theories second.</p>

<h2>Step 5: run a one-person reset before a full grid</h2>
<ol>
<li>Leave one marker and, if possible, one person at the last confirmed sign.</li>
<li>Walk a small arc across the likely direction, scanning toward the anchor.</li>
<li>Return to the anchor after each arc rather than connecting random loops.</li>
<li>Check brush at several heights and inspect crossings carefully.</li>
<li>Stop immediately when new sign appears.</li>
</ol>
<p>This reset limits trampling and may relocate a trail that simply changed direction. It also preserves the site for a dog team. If the reset adds no evidence, record the completed area before bringing in more searchers.</p>

<h2>Step 6: organize a controlled grid</h2>
<p>Choose a straight baseline such as a trail, fence, field edge or compass bearing. Place searchers in parallel lanes close enough that the ground and low cover between people can be inspected. Ten yards may be too wide in dense saplings and unnecessarily tight in open timber; visibility should determine spacing.</p>
<ol>
<li>Assign a leader and one person to record the map.</li>
<li>Mark the beginning and end of every lane.</li>
<li>Move at the pace of the slowest searcher.</li>
<li>Pause together at ditches, fences, creeks and thick-cover edges.</li>
<li>Use standard words such as "stop" and "sign" so everyone freezes when a clue is found.</li>
<li>Return to the last confirmed sign to start a new sector; do not let the grid drift.</li>
</ol>
<p>If any blood, hair, bed or distinctive track is found, stop the grid. Photograph and mark the clue, then return to sign-following mode. More people and more distance are not automatically better.</p>

<h2>When to call a tracking-dog handler</h2>
<p>Call before a large grid when the hit is believed to be serious, visible sign ends early or property and darkness will complicate recovery. Describe the shot, wait, clues and every area already searched. Do not create an artificial blood trail, move the arrow or allow pets to roam the site. A licensed handler may ask searchers to leave by the same route they entered.</p>
<p>Dog use is regulated differently across states. New York, for example, licenses certified leashed tracking-dog handlers. Confirm the rules where the hunt occurred rather than assuming a handler can cross a boundary, track at night or carry a firearm.</p>

<h2>Common mistakes that reduce the quality of the search</h2>
<ul>
<li>Starting before the selected wait because rain or darkness creates pressure.</li>
<li>Searching the last sighting while ignoring the actual hit site.</li>
<li>Walking on the suspected trail and covering small evidence.</li>
<li>Following the most obvious deer trail without a matching clue.</li>
<li>Letting an unmarked circular search grow until no one knows what is complete.</li>
<li>Crossing private property without permission.</li>
<li>Continuing when fatigue, darkness or terrain makes the search unsafe.</li>
</ul>
<p>Before the next recovery, save the <a href="/deer-recovery/what-to-do-after-shooting-a-deer">post-shot checklist</a> offline. A precise starting record is the best protection against a no-blood search becoming random.</p>` +
      legalReminder,
  },
  {
    slug: "what-to-do-after-shooting-a-deer",
    title: "What to Do After Shooting a Deer: Recovery Checklist",
    excerpt:
      "Stay in place, make the weapon safe, watch and listen, mark the deer's position and last sighting, record the time, then choose the wait before approaching the hit site.",
    image: "/images/articles/what-to-do-after-shooting-a-deer.webp",
    alt: "Hunter recording landmarks and shot details from the original position",
    seo: "What to Do After Shooting a Deer: Checklist",
    desc: "Follow this after-the-shot deer checklist to record the hit, choose a wait, preserve evidence and begin a safe, ethical recovery.",
    take: [
      "Do not rush from the shooting position to the hit site.",
      "Record landmarks, reaction, direction and time before perspective and memory change.",
      "Choose the wait and confirm legal access before assembling a search party.",
    ],
    faq: [
      {
        question: "What is the first thing to do after shooting a deer?",
        answer:
          "Keep watching and listening while making the firearm or bow safe. Record where the deer stood, how it reacted, its direction of travel, the last place it was visible and the time.",
      },
      {
        question: "Should you go straight to where the deer was standing?",
        answer:
          "Usually not when the deer is out of sight and not known to be down. Official hunter-education guidance commonly recommends a wait first, followed by a careful approach that preserves tracks, hair and blood.",
      },
    ],
    sources: [sources.mass, sources.texas, sources.nc, sources.alaska, sources.missouri, sources.psu],
    content: `<p>The work of recovery starts while the deer is still in view. Keep watching and listening, make the hunting implement safe and resist the impulse to climb down or run forward. The first observations are often the only clean record of where the deer stood and how it left.</p>

<h2>The first 60 seconds</h2>
<ol>
<li>Keep your eyes on the deer and the route it takes.</li>
<li>Make the firearm or bow safe while maintaining awareness of the scene.</li>
<li>Choose a fixed landmark at the deer's position and another at the last sighting.</li>
<li>Listen for brush, a crash, continued travel or silence.</li>
<li>Record the exact time.</li>
</ol>
<p>Do not rely on memory alone. Adrenaline and a change from an elevated position to ground level can alter distance and alignment. Texas Parks & Wildlife teaches hunters to note landmarks before and after the shot, while Alaska Fish and Game recommends preserving the sight picture and direction of travel.</p>
<div class="field-note"><strong>Use neutral words:</strong> Record "mule kick," "hunched," "hard run" or "no clear reaction" rather than writing "lung hit" or "miss." Observations can be checked later; a conclusion written too early can steer the whole search in the wrong direction.</div>

<h2>Build a post-shot record before moving</h2>
<table><thead><tr><th>Observation</th><th>Record this detail</th><th>Why it matters</th></tr></thead><tbody>
<tr><td>Shot geometry</td><td>Broadside, quartering, elevation and estimated impact point</td><td>Helps reconstruct the possible internal path</td></tr>
<tr><td>Reaction</td><td>Jump, hard run, hunch, stumble, slow walk or no clear cue</td><td>Adds context without proving wound location</td></tr>
<tr><td>Travel</td><td>Direction, trail opening and last visible location</td><td>Creates a line for the initial search</td></tr>
<tr><td>Sound</td><td>Impact, brush, crash and the point sound ended</td><td>May identify a corridor or stopping area</td></tr>
<tr><td>Conditions</td><td>Time, temperature, rain, snow, wind and remaining light</td><td>Affects visibility, safety and meat-care planning</td></tr>
</tbody></table>
<p>Drop map pins for the shooter, the deer's position and the last sighting. If there is no signal, use an offline map, compass bearing or written landmarks. Tell a partner what you observed before hearing their version.</p>

<h2>Choose the wait before approaching the hit site</h2>
<p>If the deer is out of sight and not known to be down, official guidance recommends patience. Massachusetts says at least 30 minutes after a firearm shot and 45 to 60 minutes after an archery shot. Texas teaches a general wait of 30 minutes to one hour. Missouri notes that suspected liver or gut hits may require about four hours.</p>
<p>The wait should grow when the shot was uncertain, farther back than intended, paired with a hunched reaction, or later supported by dark blood or digestive material. Read <a href="/deer-recovery/how-long-to-wait-after-shooting-a-deer">How Long to Wait After Shooting a Deer</a> before entering the route. Weather and warm temperatures create real pressure, but they do not reveal wound location.</p>

<h2>Use the waiting period to prepare, not to speculate</h2>
<ul>
<li>Save the shot notes and share the return time with a trusted person.</li>
<li>Check current legal hours, tagging and reporting requirements.</li>
<li>Confirm permission for any private property the deer may enter.</li>
<li>Prepare a headlamp, backup light, navigation, removable markers and gloves.</li>
<li>Arrange cooling equipment and a safe way to move the recovered deer.</li>
<li>Contact a legal tracking-dog handler early if the evidence is uncertain.</li>
</ul>
<p>A compact recovery kit should solve visibility, marking, navigation and field-care problems without adding clutter. Test batteries and download maps before the hunt. Keep any firearm unloaded or carried as required by local law, maintain muzzle control and never use a carry method that has not been practiced safely.</p>

<h2>Approach the hit site as an evidence area</h2>
<p>After the selected wait, approach the place the deer stood from the side when possible. Keep companions behind until the first inspection is complete. Photograph sign before touching it. Search for blood, cut hair, tracks, tissue, displaced leaves, broken stems, an arrow and impact marks. North Carolina Wildlife notes that initial blood may not appear for several yards, so an empty hit site does not prove a miss.</p>
<p>Compare any color or material with the <a href="/deer-recovery/deer-blood-color-chart">deer blood color chart</a>, but do not let one drop override the shot angle and developing pattern. Mark the hit site even if no sign is found.</p>

<h2>Begin the trail without destroying it</h2>
<p>Follow the exact sequence in <a href="/deer-recovery/how-to-blood-track-a-deer">How to Blood Track a Deer</a>: walk beside the trail, mark every confirmed clue and return to the last marker when sign is lost. Scan low vegetation as well as the ground. Keep one person anchored at the last sign during difficult restarts.</p>
<p>If there is no visible blood, do not release a group in every direction. Check tracks, hair and disturbed cover along the known departure line, then use the lanes in <a href="/deer-recovery/how-to-track-a-deer-with-no-blood">the systematic no-blood search plan</a>. Protecting evidence is especially important if a tracking dog may be called.</p>

<h2>Approach a downed deer cautiously</h2>
<p>Stop at a distance and watch for breathing or movement. Approach from behind rather than toward the head, antlers or hooves, and maintain a safe route away. A wounded deer can move suddenly. Do not attempt to dispatch an animal with a knife. Any follow-up shot must be safe, legal, within legal hours and consistent with the current rules for the hunting method and location.</p>
<p>Once the deer is confirmed dead, make the hunting implement safe before handling the carcass. Complete the tag and harvest report in the order and time required by the state. Do not copy a tagging procedure from another jurisdiction.</p>

<h2>Protect the meat after recovery</h2>
<p>Field dress and begin cooling promptly while avoiding contamination. Penn State Extension recommends disposable gloves, clean tools, removal of visible dirt or digestive material and refrigeration below 40 degrees Fahrenheit as soon as practical. If the digestive tract was damaged, trim visible contamination with a clean knife, clean the knife between cuts and dry the cavity after any necessary rinsing.</p>
<p>Prepare ice and a cooler before an early-season hunt. Keep the carcass away from engine heat and direct sun, allow air circulation and transport it to refrigeration or a processor promptly. Consult current chronic wasting disease testing and carcass-transport rules for both the harvest state and the destination.</p>

<h2>Printable recovery checklist</h2>
<ul>
<li>Watch, listen and make the hunting implement safe.</li>
<li>Record shot time, position, deer location and last sighting.</li>
<li>Describe angle, reaction and direction without diagnosing the hit.</li>
<li>Select a wait from the full evidence.</li>
<li>Confirm legal hours, property access and dog-use rules.</li>
<li>Prepare lights, navigation, markers, gloves and cooling equipment.</li>
<li>Photograph and mark the hit site.</li>
<li>Follow sign from one confirmed point to the next.</li>
<li>Back out if a deer is bumped or a fresh bed changes the assessment.</li>
<li>Tag, report, cool and transport according to current state rules.</li>
</ul>` +
      legalReminder,
  },
];

type SeedArticle = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  alt: string;
  seo: string;
  desc: string;
  take: string[];
  faq: { question: string; answer: string }[];
  sources: { title: string; url: string }[];
  content: string;
  categorySlug: string;
  focusKeyword?: string | null;
  canonicalUrl?: string | null;
  reviewedBy?: string | null;
};

type ImportedArticle = {
  schemaVersion: 1;
  title: string;
  slug: string;
  categorySlug: string;
  excerpt: string;
  focusKeyword: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  reviewedBy?: string;
  imageAlt: string;
  keyTakeaways: string[];
  faqs: { question: string; answer: string }[];
  sources: { title: string; url: string }[];
  content: string;
};

const generatedImageAlts: Record<string, string> = {
  "lung-hit-deer": "Pink frothy blood droplets on wet autumn leaves beside a trail marker",
  "liver-hit-deer": "Sparse dark red blood drops on oak leaves beside a trail marker",
  "gut-shot-deer": "Hunter checking a map and GPS beside a marked recovery route in autumn woods",
  "shoulder-muscle-hit-deer": "Two hunters carefully examining and marking sparse sign along a woodland trail",
  "carry-rifle-while-blood-tracking": "Hunter using a flashlight while a rifle remains secured on a sling during tracking",
};

async function loadImportedArticles(): Promise<SeedArticle[]> {
  const bundlePath = path.join(process.cwd(), "content", "articles-6-10.json");
  const bundle = JSON.parse(await readFile(bundlePath, "utf8")) as {
    schemaVersion?: number;
    articles?: ImportedArticle[];
  };

  if (bundle.schemaVersion !== 1 || !Array.isArray(bundle.articles) || bundle.articles.length !== 5) {
    throw new Error("content/articles-6-10.json must contain exactly five schema v1 articles");
  }

  const slugs = new Set<string>();
  return bundle.articles.map((article) => {
    if (article.schemaVersion !== 1 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) {
      throw new Error(`Invalid imported article slug: ${article.slug || "(missing)"}`);
    }
    if (slugs.has(article.slug)) throw new Error(`Duplicate imported article slug: ${article.slug}`);
    slugs.add(article.slug);

    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      image: `/images/articles/${article.slug}.webp`,
      alt: generatedImageAlts[article.slug] || article.imageAlt,
      seo: article.seoTitle,
      desc: article.seoDescription,
      take: article.keyTakeaways,
      faq: article.faqs,
      sources: article.sources,
      content: sanitizeArticleHtml(article.content),
      categorySlug: article.categorySlug,
      focusKeyword: article.focusKeyword,
      canonicalUrl: article.canonicalUrl,
      reviewedBy: article.reviewedBy?.trim() || null,
    };
  });
}

async function main() {
  const client = await new MongoClient(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  ).connect();
  const db = client.db(process.env.MONGODB_DB || "huntinglords");
  const allArticles: SeedArticle[] = [
    ...articles.map((article) => ({
      ...article,
      categorySlug: "deer-recovery",
      focusKeyword: null,
      canonicalUrl: `/deer-recovery/${article.slug}`,
      reviewedBy: null,
    })),
    ...(await loadImportedArticles()),
  ];
  const categorySlugs = [...new Set(allArticles.map((article) => article.categorySlug))];
  const categories = await db.collection("categories").find({ slug: { $in: categorySlugs } }).toArray();
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
  const missingCategories = categorySlugs.filter((slug) => !categoryBySlug.has(slug));
  if (missingCategories.length) throw new Error(`Run db:seed first; missing categories: ${missingCategories.join(", ")}`);

  const user = await db.collection("users").findOne({
    email: (process.env.ADMIN_EMAIL || "admin@huntinglords.com").toLowerCase(),
  });

  for (const [index, article] of allArticles.entries()) {
    const category = categoryBySlug.get(article.categorySlug)!;
    const now = index < articles.length
      ? new Date(Date.UTC(2026, 7, 13, 14, index))
      : new Date(Date.UTC(2026, 7, 26, 6, index - articles.length));
    const wordCount = articleTextContent(article.content).split(/\s+/).filter(Boolean).length;

    await db.collection("posts").updateOne(
      { slug: article.slug },
      {
        $set: {
          slug: article.slug,
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          featuredImage: article.image,
          imageAlt: article.alt,
          seoTitle: article.seo,
          seoDescription: article.desc,
          focusKeyword: article.focusKeyword || null,
          canonicalUrl: article.canonicalUrl || `/deer-recovery/${article.slug}`,
          categoryId: category.id,
          status: "published",
          featured: index < 3,
          publishedAt: now,
          updatedAt: now,
          readingMinutes: Math.max(5, Math.ceil(wordCount / 200)),
          authorId: user?.id || null,
          reviewedBy: article.reviewedBy || null,
          keyTakeaways: article.take,
          faqs: article.faq,
          sources: article.sources,
        },
        $setOnInsert: { id: randomUUID() },
      },
      { upsert: true },
    );
  }

  await Promise.all([
    db.collection("posts").createIndex({ slug: 1 }, { unique: true }),
    db.collection("posts").createIndex({ status: 1, publishedAt: -1 }),
    db.collection("posts").createIndex({ categoryId: 1, status: 1, publishedAt: -1 }),
  ]);

  console.log(`Published ${allArticles.length} launch articles`);
  await client.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
