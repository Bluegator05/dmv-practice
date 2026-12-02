export type SignCategory =
  | 'Regulatory'
  | 'Warning'
  | 'School & Pedestrian'
  | 'Work Zone'
  | 'Guide & Service';

export interface Sign {
  id: string;
  name: string;
  category: SignCategory;
  shape: string;
  colorMeaning: string;
  description: string;
  dpsTip: string;
  imageUrl: string;
}

const encodeSVG = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const SIGN_CATEGORIES: SignCategory[] = [
  'Regulatory',
  'Warning',
  'School & Pedestrian',
  'Work Zone',
  'Guide & Service',
];

export const signs: Sign[] = [
  {
    id: 's1',
    name: 'Stop Sign',
    category: 'Regulatory',
    shape: 'Octagon (8 sides)',
    colorMeaning: 'Red means stop, yield, or prohibition.',
    description: 'Come to a complete stop behind the stop line or crosswalk. Yield to pedestrians and vehicles with right-of-way before proceeding.',
    dpsTip: 'The octagon shape is EXCLUSIVELY used for Stop signs so you can recognize it even from behind or covered in snow.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#CC0000" stroke="#FFFFFF" stroke-width="2"/>
        <polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="none" stroke="#FFFFFF" stroke-width="2.5" transform="scale(0.9) translate(5.5, 5.5)"/>
      </svg>
    `),
  },
  {
    id: 's2',
    name: 'Yield Sign',
    category: 'Regulatory',
    shape: 'Upside-Down Triangle',
    colorMeaning: 'Red & white indicate a regulatory yield requirement.',
    description: 'Slow down and be ready to stop to let any vehicle, bicyclist, or pedestrian in or approaching the intersection pass first.',
    dpsTip: 'Only Yield signs use a downward-pointing triangle.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,94 6,14 94,14" fill="#FFFFFF" stroke="#CC0000" stroke-width="11" stroke-linejoin="round"/>
        <polygon points="50,80 20,24 80,24" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 's3',
    name: 'Do Not Enter',
    category: 'Regulatory',
    shape: 'Square / Circle Symbol',
    colorMeaning: 'Red & white signals a strict prohibition.',
    description: 'You are approaching a one-way street, exit ramp, or lane against traffic. Do not enter.',
    dpsTip: 'Look for the red circle with a solid white horizontal bar across the middle.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="4" y="4" width="92" height="92" fill="#FFFFFF" stroke="#111111" stroke-width="2" rx="6"/>
        <circle cx="50" cy="50" r="40" fill="#CC0000"/>
        <rect x="18" y="42" width="64" height="16" fill="#FFFFFF" rx="2"/>
      </svg>
    `),
  },
  {
    id: 's27',
    name: 'Wrong Way',
    category: 'Regulatory',
    shape: 'Horizontal Rectangle',
    colorMeaning: 'Red background with white border means immediate prohibition.',
    description: 'You are driving the wrong direction on a one-way road or highway ramp. Pull over safely and turn around immediately.',
    dpsTip: 'Often posted just past a Do Not Enter sign on highway exit ramps.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="6" y="22" width="88" height="56" rx="6" fill="#CC0000" stroke="#FFFFFF" stroke-width="3"/>
        <rect x="10" y="26" width="80" height="48" rx="4" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <text x="50" y="47" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="900" font-size="16">WRONG</text>
        <text x="50" y="66" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="900" font-size="16">WAY</text>
      </svg>
    `),
  },
  {
    id: 's4',
    name: 'Railroad Crossing Ahead',
    category: 'Warning',
    shape: 'Circle (Round)',
    colorMeaning: 'Yellow & black warns of hazards ahead.',
    description: 'Advance warning that a railroad crossing is ahead. Slow down, look both ways, listen, and be ready to stop.',
    dpsTip: 'A round (circular) yellow sign ALWAYS means advance warning of a railroad crossing.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="#FFCC00" stroke="#000000" stroke-width="3"/>
        <circle cx="50" cy="50" r="41" fill="none" stroke="#000000" stroke-width="1.5"/>
        <line x1="20" y1="20" x2="80" y2="80" stroke="#000000" stroke-width="8"/>
        <line x1="20" y1="80" x2="80" y2="20" stroke="#000000" stroke-width="8"/>
        <text x="23" y="57" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="22">R</text>
        <text x="77" y="57" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="22">R</text>
      </svg>
    `),
  },
  {
    id: 's33',
    name: 'Railroad Crossbuck',
    category: 'Regulatory',
    shape: 'Crossbuck (X)',
    colorMeaning: 'White with black lettering marks the exact crossing point.',
    description: 'Marks the actual location of railroad tracks. Treat it like a Yield sign—yield to any approaching train and stop 15–50 feet from the nearest rail if a train is coming.',
    dpsTip: 'The yellow circle warns you ahead of time; the white X crossbuck is right at the tracks.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <g transform="rotate(35 50 50)">
          <rect x="6" y="42" width="88" height="16" rx="2" fill="#FFFFFF" stroke="#000000" stroke-width="2.5"/>
          <text x="50" y="53.5" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="10">RAILROAD</text>
        </g>
        <g transform="rotate(-35 50 50)">
          <rect x="6" y="42" width="88" height="16" rx="2" fill="#FFFFFF" stroke="#000000" stroke-width="2.5"/>
          <text x="50" y="53.5" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="10">CROSSING</text>
        </g>
      </svg>
    `),
  },
  {
    id: 's5',
    name: 'School Zone / School Crossing',
    category: 'School & Pedestrian',
    shape: 'Pentagon (5-sided house)',
    colorMeaning: 'Fluorescent yellow-green marks school, pedestrian, and bicycle zones.',
    description: 'You are entering a school zone or approaching a school crosswalk. Watch closely for children and obey posted school speed limits (typically 20 mph when flashing).',
    dpsTip: 'The 5-sided pentagon ("schoolhouse") shape is ONLY used for School Zone / School Crossing signs.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,6 92,42 86,94 14,94 8,42" fill="#D4FF00" stroke="#000000" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="40" cy="37" r="6" fill="#000000"/>
        <path d="M40,45 L38,63 L31,82 M38,63 L46,82 M33,52 L48,54" stroke="#000000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="63" cy="43" r="5" fill="#000000"/>
        <path d="M63,50 L62,65 L56,82 M62,65 L69,82 M56,56 L70,58" stroke="#000000" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>
    `),
  },
  {
    id: 's26',
    name: 'No Passing Zone',
    category: 'Warning',
    shape: 'Pennant (Sideways Triangle)',
    colorMeaning: 'Yellow warning posted on the LEFT side of a two-lane road.',
    description: 'Marks the exact beginning of a no-passing zone. Do not pass another vehicle once you reach this sign.',
    dpsTip: 'Unique in Texas: posted on the LEFT side of the road so drivers preparing to pass can see it clearly.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="8,18 94,50 8,82" fill="#FFCC00" stroke="#000000" stroke-width="3.5" stroke-linejoin="round"/>
        <text x="36" y="45" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="11">NO</text>
        <text x="39" y="57" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="10">PASSING</text>
        <text x="34" y="68" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="10">ZONE</text>
      </svg>
    `),
  },
  {
    id: 's6',
    name: 'No Right Turn',
    category: 'Regulatory',
    shape: 'Square / Vertical Rectangle',
    colorMeaning: 'White background with red circle & slash means an action is prohibited.',
    description: 'Right turns are prohibited at this intersection. Do not turn right.',
    dpsTip: 'A red circle with a diagonal slash ALWAYS means "NO" or "DO NOT".',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="5" y="5" width="90" height="90" fill="#FFFFFF" stroke="#000000" stroke-width="3" rx="6"/>
        <path d="M35,70 L35,48 Q35,38 45,38 L58,38 L58,28 L76,44 L58,60 L58,50 L47,50 Q45,50 45,53 L45,70 Z" fill="#000000"/>
        <circle cx="50" cy="50" r="36" fill="none" stroke="#CC0000" stroke-width="8"/>
        <line x1="24" y1="24" x2="76" y2="76" stroke="#CC0000" stroke-width="8"/>
      </svg>
    `),
  },
  {
    id: 's28',
    name: 'No Left Turn',
    category: 'Regulatory',
    shape: 'Square / Vertical Rectangle',
    colorMeaning: 'White background with red circle & slash means prohibited.',
    description: 'Left turns are prohibited at this intersection. Continue straight or turn right if permitted.',
    dpsTip: 'Check for this sign at busy urban intersections and medians.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="5" y="5" width="90" height="90" fill="#FFFFFF" stroke="#000000" stroke-width="3" rx="6"/>
        <path d="M65,70 L65,48 Q65,38 55,38 L42,38 L42,28 L24,44 L42,60 L42,50 L53,50 Q55,50 55,53 L55,70 Z" fill="#000000"/>
        <circle cx="50" cy="50" r="36" fill="none" stroke="#CC0000" stroke-width="8"/>
        <line x1="24" y1="24" x2="76" y2="76" stroke="#CC0000" stroke-width="8"/>
      </svg>
    `),
  },
  {
    id: 's7',
    name: 'No U-Turn',
    category: 'Regulatory',
    shape: 'Square / Vertical Rectangle',
    colorMeaning: 'White background with red circle & slash means prohibited.',
    description: 'U-turns are illegal at this location. Continue forward and find a legal turnaround.',
    dpsTip: 'Very common at divided intersections and busy Texas boulevards.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="5" y="5" width="90" height="90" fill="#FFFFFF" stroke="#000000" stroke-width="3" rx="6"/>
        <path d="M62,72 L62,42 Q62,26 50,26 Q38,26 38,42 L38,58" fill="none" stroke="#000000" stroke-width="8" stroke-linecap="round"/>
        <polygon points="27,54 49,54 38,72" fill="#000000"/>
        <circle cx="50" cy="50" r="36" fill="none" stroke="#CC0000" stroke-width="8"/>
        <line x1="24" y1="24" x2="76" y2="76" stroke="#CC0000" stroke-width="8"/>
      </svg>
    `),
  },
  {
    id: 's29',
    name: 'One Way',
    category: 'Regulatory',
    shape: 'Horizontal Rectangle',
    colorMeaning: 'Black & white regulatory sign states a traffic law.',
    description: 'Traffic moves ONLY in the direction of the arrow. Never turn against the arrow.',
    dpsTip: 'Remember: in Texas, you may turn LEFT on red ONLY from a one-way street onto another one-way street (after stopping and yielding).',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="4" y="28" width="92" height="44" rx="5" fill="#111111" stroke="#FFFFFF" stroke-width="2"/>
        <polygon points="12,42 64,42 64,33 88,50 64,67 64,58 12,58" fill="#FFFFFF"/>
        <text x="41" y="53.5" text-anchor="middle" fill="#111111" font-family="Arial, sans-serif" font-weight="900" font-size="11">ONE WAY</text>
      </svg>
    `),
  },
  {
    id: 's25',
    name: 'Keep Right',
    category: 'Regulatory',
    shape: 'Vertical Rectangle',
    colorMeaning: 'White & black regulatory signs give mandatory driving rules.',
    description: 'A traffic island, median, or divider is directly ahead. Stay to the right of the divider.',
    dpsTip: 'White vertical rectangle = Regulatory (law you MUST obey).',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="16" y="6" width="68" height="88" fill="#FFFFFF" stroke="#000000" stroke-width="3" rx="6"/>
        <path d="M36,22 Q44,22 44,30 L44,50 L32,50 L32,30 Q32,22 36,22 Z" fill="#000000"/>
        <path d="M52,82 L52,54 Q52,44 62,44 L62,36 L76,49 L62,62 L62,54 Q60,54 60,57 L60,82 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's30',
    name: 'Stop Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of upcoming road conditions or controls.',
    description: 'A Stop sign is located ahead—possibly around a curve or over a hill. Begin slowing down now.',
    dpsTip: 'Symbol signs combine a yellow warning diamond with the red Stop octagon.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="50,20 40,34 46,34 46,42 54,42 54,34 60,34" fill="#000000"/>
        <polygon points="41,47 59,47 69,57 69,71 59,81 41,81 31,71 31,57" fill="#CC0000" stroke="#FFFFFF" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 's31',
    name: 'Yield Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of an upcoming Yield sign.',
    description: 'There is a Yield sign ahead that may not yet be visible. Slow down and prepare to yield.',
    dpsTip: 'Notice the upward black arrow above the red-and-white Yield triangle.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="50,18 40,31 46,31 46,39 54,39 54,31 60,31" fill="#000000"/>
        <polygon points="50,82 31,48 69,48" fill="#FFFFFF" stroke="#CC0000" stroke-width="5" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: 's8',
    name: 'Slippery When Wet',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of a roadway hazard.',
    description: 'Road surface becomes very slick when wet. Reduce speed, increase following distance, and avoid sudden braking or sharp turns.',
    dpsTip: 'Roads are slickest during the FIRST 10–15 minutes of rain when oil rises to the surface.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="38" y="30" width="24" height="14" rx="4" fill="#000000"/>
        <path d="M32,44 L68,44 L70,56 L30,56 Z" fill="#000000"/>
        <rect x="33" y="56" width="7" height="6" fill="#000000"/>
        <rect x="60" y="56" width="7" height="6" fill="#000000"/>
        <path d="M38,65 C28,72 48,76 36,84" fill="none" stroke="#000000" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M62,65 C52,72 72,76 60,84" fill="none" stroke="#000000" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 's9',
    name: 'Merge Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of merging traffic.',
    description: 'Traffic from another roadway or entrance ramp will merge into your lane from the right. Adjust speed or change lanes to allow safe merging.',
    dpsTip: 'Remember: traffic ALREADY on the highway has right-of-way, but courteous drivers adjust speed to help others merge safely.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44,78 L44,36 L36,36 L50,18 L64,36 L56,36 L56,56 L72,42 L78,49 L56,68 L56,78 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's10',
    name: 'Divided Highway Begins',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of a roadway change ahead.',
    description: 'The highway ahead splits into two separate one-way roadways divided by a median or barrier. Keep to the right.',
    dpsTip: 'The median island is at the TOP of the sign = Divided Highway BEGINS ahead.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44,24 Q50,24 50,36 L50,48 Q50,53 45,53 L43,53 Q38,53 38,48 L38,36 Q38,24 44,24 Z" fill="#000000" transform="translate(6, 0)"/>
        <path d="M34,76 L34,54 Q34,42 28,36 L24,40 L26,24 L40,30 L35,34 Q42,42 42,54 L42,76 Z" fill="#000000"/>
        <path d="M66,76 L66,54 Q66,42 72,36 L76,40 L74,24 L60,30 L65,34 Q58,42 58,54 L58,76 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's11',
    name: 'Divided Highway Ends',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns that two-way traffic resumes ahead.',
    description: 'The divided highway ends ahead and becomes a two-way road without a median. Stay right and watch for oncoming traffic.',
    dpsTip: 'The median island is at the BOTTOM (behind you) = Divided Highway ENDS ahead.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <g transform="rotate(180 50 50)">
          <path d="M44,24 Q50,24 50,36 L50,48 Q50,53 45,53 L43,53 Q38,53 38,48 L38,36 Q38,24 44,24 Z" fill="#000000" transform="translate(6, 0)"/>
          <path d="M34,76 L34,54 Q34,42 28,36 L24,40 L26,24 L40,30 L35,34 Q42,42 42,54 L42,76 Z" fill="#000000"/>
          <path d="M66,76 L66,54 Q66,42 72,36 L76,40 L74,24 L60,30 L65,34 Q58,42 58,54 L58,76 Z" fill="#000000"/>
        </g>
      </svg>
    `),
  },
  {
    id: 's12',
    name: 'Two-Way Traffic Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of opposing traffic ahead.',
    description: 'You are leaving a one-way roadway and entering a two-way street with oncoming traffic in the left lane. Keep right.',
    dpsTip: 'Two opposing arrows = traffic flows in both directions ahead.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M34,26 L34,58 L26,58 L38,76 L50,58 L42,58 L42,26 Z" fill="#000000"/>
        <path d="M58,74 L58,42 L50,42 L62,24 L74,42 L66,42 L66,74 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's13',
    name: 'Right Curve Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of a roadway alignment change.',
    description: 'The roadway gently curves to the right ahead. Slow down before entering the curve and stay in your lane.',
    dpsTip: 'A smooth curved arrow = gentle curve; a 90° bent arrow = sharp turn.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M40,78 L40,56 Q40,36 60,36 L60,26 L78,42 L60,58 L60,48 Q51,48 51,56 L51,78 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's14',
    name: 'Sharp Right Turn Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of a sharp 90° turn.',
    description: 'The road makes a sharp 90-degree turn to the right. Significantly reduce your speed before reaching the turn.',
    dpsTip: 'Usually used when the recommended speed in the turn is 30 mph or less.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M38,78 L38,44 L62,44 L62,34 L80,50 L62,66 L62,56 L50,56 L50,78 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's15',
    name: 'Winding Road Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of multiple curves ahead.',
    description: 'A series of three or more curves lies ahead, starting in the direction shown. Slow down and stay centered in your lane.',
    dpsTip: 'Watch the first bend of the arrow—it tells you which direction the first curve goes.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M45,78 Q36,68 48,58 Q60,48 48,38 Q42,33 50,26" fill="none" stroke="#000000" stroke-width="9" stroke-linecap="round"/>
        <polygon points="37,28 50,15 63,28" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's16',
    name: 'Crossroad Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of an intersecting roadway.',
    description: 'Another road crosses the highway ahead. Watch for cross traffic and be prepared to yield.',
    dpsTip: 'Plus (+) symbol = 4-way crossroad intersection ahead.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="44" y="22" width="12" height="56" fill="#000000"/>
        <rect x="22" y="44" width="56" height="12" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's17',
    name: 'Side Road Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of traffic entering from the side.',
    description: 'A side road joins your road from the right. Watch carefully for vehicles turning onto your road.',
    dpsTip: 'Be ready to adjust speed if a vehicle pulls out from the right.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="42" y="22" width="12" height="56" fill="#000000"/>
        <rect x="54" y="44" width="24" height="12" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's18',
    name: 'T-Intersection Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns that your roadway terminates ahead.',
    description: 'The road you are traveling on ends ahead. Slow down, yield to cross traffic, and signal before turning left or right.',
    dpsTip: 'Drivers on the terminating road at a T-intersection must ALWAYS yield to through traffic.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="44" y="34" width="12" height="44" fill="#000000"/>
        <rect x="22" y="24" width="56" height="12" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's19',
    name: 'Y-Intersection Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of a split in the road.',
    description: 'The road splits into two directions ahead. Prepare to bear either right or left.',
    dpsTip: 'Choose your lane early and signal your direction.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="44" y="50" width="12" height="28" fill="#000000"/>
        <polygon points="44,53 54,48 34,22 25,28" fill="#000000"/>
        <polygon points="56,53 46,48 66,22 75,28" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's20',
    name: 'Traffic Signal Ahead',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of an upcoming traffic control light.',
    description: 'A traffic light is ahead on this roadway. Slow down and be prepared to stop if the signal changes.',
    dpsTip: 'Often placed on high-speed Texas highways before the first stoplight in town.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="37" y="21" width="26" height="58" fill="#111111" rx="5"/>
        <circle cx="50" cy="33" r="7" fill="#CC0000"/>
        <circle cx="50" cy="50" r="7" fill="#FFCC00"/>
        <circle cx="50" cy="67" r="7" fill="#00AA44"/>
      </svg>
    `),
  },
  {
    id: 's21',
    name: 'Right Lane Ends',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns that a lane is dropping.',
    description: 'The right lane ends ahead. Drivers in the right lane must check mirrors/blind spots, signal, and merge left.',
    dpsTip: 'Look at which vertical line bends inward—that is the lane that is ending.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <rect x="34" y="22" width="6" height="56" fill="#000000"/>
        <line x1="48" y1="26" x2="48" y2="74" stroke="#000000" stroke-width="2.5" stroke-dasharray="6,5"/>
        <path d="M58,78 L58,52 L48,34 L48,22 L54,22 L54,32 L64,50 L64,78 Z" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's22',
    name: 'Pedestrian Crossing',
    category: 'School & Pedestrian',
    shape: 'Diamond',
    colorMeaning: 'Yellow or fluorescent yellow-green warns of pedestrians.',
    description: 'Watch for people crossing the street. Slow down and always yield to pedestrians in a crosswalk.',
    dpsTip: 'Remember: a DIAMOND pedestrian sign is a general crosswalk; a PENTAGON (5-sided) sign is a SCHOOL zone.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="51" cy="28" r="6" fill="#000000"/>
        <path d="M50,36 L47,54 L39,72 M47,54 L59,72 M41,45 L50,42 L61,48" stroke="#000000" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <line x1="30" y1="76" x2="70" y2="76" stroke="#000000" stroke-width="3"/>
      </svg>
    `),
  },
  {
    id: 's23',
    name: 'Deer Crossing',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of wildlife crossing areas.',
    description: 'Deer frequently cross the road in this area—especially at dawn and dusk in Texas Hill Country and rural highways. Slow down and scan the shoulders.',
    dpsTip: 'If you see one deer, expect more right behind it.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <path d="M86.582 140.6c-.558.13-2.953-4.192-5.93-6.697-1.348-1.14-1.119-1.16-1.193-3.453-.17-5.3.896-5.221-2.35-10.94-.3-.53-1.527-2.55-.888-3.68.402-.72.818-1.22 1.118-1.71 1.185-1.951 2.618-.918 4.66-.413 3.19.783 7.694 2.124 10.675 3.207.868-4.177 1.711-7.885 3.75-11.014 3.588-5.503 2.738-3.99 2.378-10.665-.148-2.758.003-5.369.437-8.103-.723-1.77-3.02-2.31-4.74-2.353-.583-.018-1.99-1.016-2.474-1.5-.497-.504-1.947-.225-2.328-1.033-.522-1.097-.42-1.901.14-2.55.297-.343.71-.653 1.204-.928.49-.283 1.065-.537 1.668-.762 2.029-.762 4.477-1.267 5.867-1.715 3.817-1.044 4.717-.956 8.827-1.273 2.067-.16 2.695-.716 3.707-1.503.787-.61 1.662-1.563 1.46-2.692-.197-1.132-1.647-1.524-3.474-1.291-3.016.395-6.784 1.069-9.042-1.686-1.383-1.69-1.178-2.71-1.764-4.06.579 1.022 1.983 2.924 3.627 3.904 1.411.844 2.942 1.186 4.089.494 1.414-.857-1.76-2.776-.07-6.092-.498 4.48 4.113 6.029 6.063 5.112 2.526-1.182 1.03-9.434-2.61-11.201 4.046.007 4.36 4.36 5.419 7.218.589 1.587 2.148 1.14 3.002-.025 1.626-2.212 3.496-7.221-1.584-11.052 4.053 1.57 5.669 4.476 4.536 8.865-1.848 4.554-6.258 8.544-6.836 13.67 1.57-1.129 3.143-1.471 5.143-.811-1.704 2.72-1.83 4.244-4.939 5.147.237 3.037.678 6.16.014 9.15-.395 1.758-.568 2.587-.367 4.167 1.083 8.558-.402 9.945 7.73 19.371 3.26 3.782 8.466 5.352 12.636 8.227 2.918 2.01 3.542 2.23 7.052 2.77 5.867.902 8.425 1.156 13.399 6.123 3.683-.324 4.575-1.936 5.76-2.907 1.458-2.046 2.202-4.162 2.234-7.852 1.746 1.767 3.012 4.06 3.316 6.156.29 2.014-.967 3.351-2.844 4.811-2.067 1.352-3.778 2.706-6.632 2.77.939 2.734 1.31 5.327.674 7.99-.399 6.266-4.071 11.374 1.083 17.05 2.19 2.78 6.043 6.163 6.565 8.333.526 2.17-.74 4.808.07 13.331.904 2.067.019 2.854 3.994 5.14.088 1.944.18 3.88.272 5.824-3.383-1.358-4.04-3.143-5.55-4.265-3.728-2.773-3.756-6.699-4.099-15.021-.254-6.325-17.504-15.815-19.932-18.62-2.705-3.136-3.383-6.953-5.912-8.925-9.042-7.034-23.619-4.36-35.574-12.118-1.51-.614-3.299-.945-4.812-1.552-3.517-2.35-5.93-5.8-10.28-7.317.892 3.592.674 6.636 1.016 9.949.423 2.159 2.801 2.459 3.316 4.127-.138.815-.272 1.627-.41 2.441-.087.812.371 2.286-.267 2.431" fill="#000000" fill-rule="evenodd" transform="scale(0.3937)"/>
      </svg>
    `),
  },
  {
    id: 's24',
    name: 'Low Clearance',
    category: 'Warning',
    shape: 'Diamond',
    colorMeaning: 'Yellow diamond warns of overhead height limits.',
    description: 'An overpass, bridge, or tunnel ahead has limited overhead height. Do not enter if your vehicle or load is taller than posted.',
    dpsTip: 'Top and bottom triangles pointing inward = vertical clearance limit.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FFCC00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="50,33 41,22 59,22" fill="#000000"/>
        <text x="50" y="57" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="18">12'6"</text>
        <polygon points="50,67 41,78 59,78" fill="#000000"/>
      </svg>
    `),
  },
  {
    id: 's32',
    name: 'Road Work / Construction Ahead',
    category: 'Work Zone',
    shape: 'Diamond',
    colorMeaning: 'Orange ALWAYS indicates construction, maintenance, or work zones.',
    description: 'Highway construction or maintenance crew ahead. Slow down, follow flaggers, and obey work-zone speed limits.',
    dpsTip: 'In Texas, traffic fines DOUBLE in construction zones when workers are present!',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill="#FF6B00" stroke="#000000" stroke-width="3" stroke-linejoin="round"/>
        <text x="50" y="45" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="13">ROAD</text>
        <text x="50" y="61" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="900" font-size="13">WORK</text>
        <text x="50" y="75" text-anchor="middle" fill="#000000" font-family="Arial, sans-serif" font-weight="800" font-size="10">AHEAD</text>
      </svg>
    `),
  },
  {
    id: 's34',
    name: 'Slow-Moving Vehicle',
    category: 'Warning',
    shape: 'Triangle (Blunt Corners)',
    colorMeaning: 'Fluorescent orange with red reflective border marks slow vehicles.',
    description: 'Displayed on the rear of vehicles traveling 25 mph or slower—such as farm tractors, road machinery, or horse-drawn buggies. Slow down immediately.',
    dpsTip: 'Classic Texas rural highway DPS question: always means ≤ 25 mph!',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <polygon points="50,10 92,86 8,86" fill="#FF5A00" stroke="#CC0000" stroke-width="10" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: 's35',
    name: 'Hospital / Motorist Services',
    category: 'Guide & Service',
    shape: 'Square / Horizontal Rectangle',
    colorMeaning: 'Blue signs indicate motorist services (hospital, gas, food, lodging, rest areas).',
    description: 'Indicates a hospital or emergency medical services nearby, along with other blue motorist service signs.',
    dpsTip: 'Memorize the 3 guide colors: GREEN = directions/exits, BLUE = motorist services, BROWN = parks & recreation.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="8" y="8" width="84" height="84" rx="10" fill="#0055A5" stroke="#FFFFFF" stroke-width="3"/>
        <rect x="13" y="13" width="74" height="74" rx="7" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <text x="50" y="70" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="900" font-size="56">H</text>
      </svg>
    `),
  },
  {
    id: 's36',
    name: 'State Park / Recreation Area',
    category: 'Guide & Service',
    shape: 'Horizontal Rectangle',
    colorMeaning: 'Brown signs indicate public recreation, parks, and historic sites.',
    description: 'Guides drivers toward public parks, scenic areas, campsites, or historic Texas landmarks.',
    dpsTip: 'Brown = Parks, Recreation & Cultural/Historic Interest.',
    imageUrl: encodeSVG(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="6" y="20" width="88" height="60" rx="8" fill="#6B3E26" stroke="#FFFFFF" stroke-width="3"/>
        <rect x="10" y="24" width="80" height="52" rx="5" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
        <polygon points="34,64 46,38 58,64" fill="#FFFFFF"/>
        <polygon points="50,64 60,44 70,64" fill="#FFFFFF"/>
        <rect x="44" y="64" width="4" height="6" fill="#FFFFFF"/>
      </svg>
    `),
  },
];

export const getSignById = (id: string): Sign | undefined =>
  signs.find((sign) => sign.id === id);
