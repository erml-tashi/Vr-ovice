import * as THREE from 'three';
import type { CircleCollider, PlatformCollider } from './collision';

/** Exact OSM building IDs replaced by bespoke 3D architectural landmark models. */
export const CUSTOM_LANDMARK_IDS = new Set<string>([
  'osm-b-33755862', // Kostel sv. Mikuláše (50.0693484, 14.4519849)
  'osm-b-32609520', // Vršovický zámeček / Rangherka (50.0698901, 14.4523178)
  'osm-b-28253095', // Walk-in wooden gazebo (50.0686606, 14.4443373)
  'osm-b-28254108', // Gröbeho vila (50.0692927, 14.4450786)
  'osm-b-28254109', // Wooden summer pavilion / Pavilon Grébovka (50.0697091, 14.4456096)
  'osm-b-49731033', // Ďolíček west main grandstand (50.0668548, 14.4536831)
  'osm-b-211776891', // Ďolíček north grandstand (rendered as part of full stadium)
  'osm-b-49728052', // Benzínka (50.0666141, 14.4456405)
  'osm-b-332114426', // Nemocnice Vršovice (50.0677717, 14.4478364)
  'osm-b-49728108', // 2-story concrete cube with Bitcoin mural facing Grébovka (50.0681327, 14.4490637)
  'osm-b-28254250', // Dolní Landhauska (50.0684442, 14.4473573)
  'osm-b-341324473', // Grotta artificial cave (50.0700879, 14.4433112)
  'osm-b-49728053', // 1-story car wash (50.0666874, 14.4453385)
  'osm-b-49728038', // Socialist winter stadium Hasa complex (50.0672587, 14.4458585)
  'osm-b-531268335', // Hasa ice-rink hall (rendered inside createHasaIceStadium)
  'osm-b-49728037', // Hasa east frontage/apron facing Sámova (rendered inside createHasaIceStadium)
  'osm-b-866452144', // 1-story house with gray roof (50.0705607, 14.4449153)
  'osm-b-332112908', // Second hospital building with flat gray roof (50.0672971, 14.4478989)
  'osm-b-905787085', // Luxury 2-story villa with flat roof (50.0688678, 14.4495579)
  'osm-b-204989834', // Simple 1-story concrete cube 1 (50.0664138, 14.4545137)
  'osm-b-204989795', // Simple 1-story concrete cube 2 (50.0663999, 14.4547155)
  'osm-b-204989895', // Neighboring concrete cube west of cube 1 (50.0663994, 14.4544331)
  'osm-b-373891284', // Simple 1-story gray concrete cube (50.0677106, 14.4484686)
  'osm-b-49728101', // Long block with two 1F walk-through tunnels (50.0672861,14.4498576 & 50.0672859,14.4505171)
  'osm-b-390778809', // Angled block with one 2F walk-through tunnel (50.0685446,14.4498854)
  'osm-b-49723933', // 1-story family house "Smolenská 10" (50.0688242,14.4499632)
  'osm-b-49728040', // Modern 4-story building with flat bronze roof, green glazed balconies & ground-floor LIDL (50.0668155,14.4446990)
  'osm-b-49723942', // Corner cafe "Antonínova kavárna" (50.0698412, 14.4498197)
  'osm-b-49723971', // Corner cafe "KRO" (50.0699779, 14.4512959)
  'osm-b-49723988', // School building "Kouzelné školy" with arched ground-floor windows (50.0711873, 14.4523896)
  'osm-b-49724031', // Corner cafe "FLAT" (50.0711154, 14.4513348)
  // Sámova street photo-matched facades (looking East from 50.0671417, 14.4488347)
  'osm-b-49728076', // North left foreground functionalist sage-gray (#9 shopfront + bay windows)
  'osm-b-49728078', // North left functionalist sage-gray continuation
  'osm-b-390210820', // North left warm peach-apricot apartment block
  'osm-b-390210821', // North east warm terracotta-apricot apartment block
  'osm-b-49728104', // North far east cream-sandstone apartment block
  'osm-b-49728105', // North far east pale gray corner block
  'osm-b-49731007', // South right foreground pale yellow historicist (+ PHARMACY)
  'osm-b-49731008', // South right pale yellow historicist continuation
  'osm-b-49731009', // South right warm mustard-ochre rusticated historicist block
  'osm-b-179555634', // South right classic cream transition
  'osm-b-49731020', // South mid mustard-ochre historicist block
  'osm-b-49731021', // South mid classic sandstone-cream block
  'osm-b-49731023', // South east light-gray modernist block 1
  'osm-b-49731024', // South east light-gray modernist block 2
  'osm-b-49731022', // South east light-gray modernist block 3
  'osm-b-49731013', // South east light-gray modernist block 4
  'osm-b-49731031', // South far east classic gray corner block
  'osm-b-49731032', // South far east sandstone corner block
  // Grébovka blank-west / orange+gray-north house (50.0695931, 14.4490670)
  'osm-b-49723956',
  // Rostovská street photo-matched facades (looking East from 50.0681962, 14.4486627)
  'osm-b-49723945', // Corner mauve-gray house with green copper cupola turret
  'osm-b-49723944', // Muted taupe-brown historicist house north of corner
  'osm-b-306149208', // Crisp white modernist infill building north of taupe
  'osm-b-49728107', // Terracotta / burnt-orange gable building directly behind Bitcoin mural
  'osm-b-49728106', // Brick-red / terracotta continuation east of 49728107
  'osm-b-49728118', // South Rostovská soft gray apartment block
  'osm-b-49728119', // South Rostovská warm cream apartment block
  'osm-b-49728120', // South Rostovská cool gray apartment block
  'osm-b-49728121', // South Rostovská low cream corner block
  'osm-b-49723939', // North Rostovská gray apartment block with projecting balconies
  'osm-b-390778817', // North Rostovská balcony apartment east of 2F tunnel
  'osm-b-49723967', // North Rostovská cream-gray apartment further east
  // Smolenská street photo-matched facades around Smolenská 10 (50.0686736,14.4492648 & 50.0688373,14.4497845)
  'osm-b-49723979', // Crisp white modern block with dark garage undercroft & square windows behind Smolenská 10
  'osm-b-49723963', // Warm cream 4-story apartment with terracotta roof, dormers & balconies
  'osm-b-49723962', // Soft pale off-white apartment with terracotta roof, dormers & balconies
  'osm-b-49723964', // Warm sandstone apartment with terracotta roof, dormers & balconies
  'osm-b-49723935', // Low brick-terracotta annex right of row
  'osm-b-49723937', // Warm brick-terracotta garden house far right of Photo 2
  'osm-b-49723981', // Warm brick-terracotta house east of Smolenská
  'osm-b-49723980', // Warm brick-terracotta corner house east of Smolenská
  'osm-b-49723978', // Cream courtyard house adjacent to Smolenská 10
  'osm-b-49723931', // Cream courtyard house north of Smolenská 10
  'osm-b-49723977', // Cream courtyard house northeast of Smolenská 10
  'osm-b-49723943', // Low muted garden wall structure west of Smolenská
  // KRO surroundings — North toward Krymská (50.0700924, 14.4514736 Photo 1)
  'osm-b-49723973', // Beige-tan functionalist block immediately north of KRO
  'osm-b-49723918', // Cream-stone functionalist ribbon-window block + OBKLADY | DLAŽBY
  'osm-b-49724009', // Brown historicist corner tower house with pointed slate spire
  'osm-b-49724028', // Sandstone-cream historicist continuation north of 49724009
  'osm-b-49724012', // Pale sandstone historicist block near FLAT
  'osm-b-49723301', // Butter-yellow neo-renaissance 4F building + POTRAVINY
  'osm-b-49723300', // Ornate cream-sandstone neo-renaissance building with parapet crest
  'osm-b-49723299', // Ornate cream-sandstone neo-renaissance twin building
  'osm-b-49723298', // Muted gray-taupe historicist block east of 49723299
  'osm-b-49723232', // Warm cream-sandstone historicist continuation
  'osm-b-49724027', // Obchodní akademie Praha 10 — grand sandstone corner building
  'osm-b-49724005', // Sandstone-cream neo-renaissance building NW of Obchodní akademie
  // KRO surroundings — South toward Kostel sv. Mikuláše (50.0700924, 14.4514736 Photo 2)
  'osm-b-49723972', // Warm orange-apricot historicist gable building + PIZZA KEBAB
  'osm-b-49723970', // Vršovická záložna — pale cream ornate facade + copper cupola turret
  'osm-b-49723968', // Soft rose-salmon historicist building south of záložna
  'osm-b-49723987', // Fara — cream-yellow baroque parish wing behind church
  'osm-b-49723938', // Cream-ochre civic hall wing behind fara
  // Antonínova kavárna surroundings — Košická W (Photo 1) & Černomořská NW (Photo 2)
  'osm-b-49723986', // Modern olive-khaki / white apartment block with dark anthracite base
  'osm-b-49723985', // Cool pale ice-blue 4F historicist building on Košická left
  'osm-b-49723984', // Crisp pale white 4F building on Košická left
  'osm-b-49723983', // Warm butter-yellow historicist building on Košická left
  'osm-b-49723904', // Soft rose-salmon upper + cream barred ground floor on Košická right
  'osm-b-49723906', // Ornate pale cream-ivory historicist building on Košická right
  'osm-b-49723908', // Matching pale cream-ivory historicist building on Košická right
  'osm-b-49723909', // Pale cream-yellow mansard building with dormers
  'osm-b-49723957', // Pale sage-cream wing seamlessly matching Antonínova kavárna
  'osm-b-49723930', // Warm ivory-cream ornate corner building on right of square
  'osm-b-49723928', // Warm apricot-peach mansard building with dormers
  'osm-b-49724000', // Soft pale cream-yellow mansard building with dormers
  'osm-b-49723959', // Soft dusty-rose ornate corner building up Černomořská
  'osm-b-49723958', // Soft pistachio-yellow corner building at top of Černomořská
  'osm-b-49723999', // Pale warm cream historicist building closing Černomořská
  // Košická park corner (Photo 1 NE) & Na Královce × Rybálkova (Photo 2 N)
  'osm-b-49723961', // Blank cream-beige firewall w/ dark-gray center strip + peach Košická facade
  'osm-b-49723960', // Warm apricot-terracotta historicist building stepped behind firewall house
  'osm-b-49723954', // Minimalist pale cream-gray building + recessed balconies + window grilles
  'osm-b-49723955', // Ornate pale warm sandstone-cream historicist building on Košická right
  'osm-b-49723946', // Warm cream-ochre historicist continuation on Košická right
  'osm-b-49723941', // Low cream-sandstone annex on Košická right
  'osm-b-49723949', // Hero cool slate-blue-gray corner building (Na Královce × Rybálkova)
  'osm-b-49723948', // Soft pastel pink / dusty rose ornate building along Rybálkova
  'osm-b-49723950', // Deep burgundy-wine historicist building along Rybálkova
  'osm-b-49723952', // Muted burgundy-rose continuation on Rybálkova
  'osm-b-49723953', // Muted gray-beige historicist house closing Rybálkova ridge
  'osm-b-932327935', // Pale cream-peach ornate historicist building above corner
  'osm-b-932327937', // Warm golden-ochre ornate neo-renaissance building (Photo 2 right)
  'osm-b-932327936', // Matching golden-ochre continuation (Photo 2 far right)
  // Sokol & neighboring pink TOPSUN corner building (50.0691468, 14.4533917 looking SW)
  'osm-b-49730212', // TJ Sokol Vršovice (apricot-tan 4F modernist + SOKOL parapet sign)
  'osm-b-49730216', // Sokol 1-story side wing
  'osm-b-49730177', // Neighboring coral-pink corner house + TOPSUN yellow storefront
  'osm-b-49730176', // Adjacent coral-pink balcony wing facing Sokol
  'osm-b-49730178', // Matching coral-pink/cream corner continuation
  // Moskevská street looking East (50.0690646, 14.4539396)
  'osm-b-49511899', // MISTRO ornate cream-sandstone Neo-Renaissance + white awning
  'osm-b-49511898', // Rich butter-yellow ornate historicist building
  'osm-b-49511897', // Crisp off-white modernist 5-6F building
  'osm-b-49511896', // Terracotta & cream striped ornate historicist building
  'osm-b-49511895', // Historic building behind cobalt-blue scaffolding mesh
  'osm-b-49511887', // Receding warm cream building (N side)
  'osm-b-49511915', // Receding soft peach-cream building (N side)
  'osm-b-49511916', // Receding light cream-gray building (N side)
  'osm-b-49511914', // Receding warm ochre-cream corner (N side)
  'osm-b-34920348', // Foreground-right pale blue-gray corner + terracotta roof + planters (S side)
  'osm-b-34920346', // Receding warm gray-cream building (S side)
  'osm-b-34920343', // Receding cream-sandstone historicist (S side)
  'osm-b-34920341', // Receding warm pale-yellow historicist (S side)
  'osm-b-34920339', // Receding terracotta-cream historicist (S side)
  // Moskevská × Holandská corner looking North (50.0691679, 14.4533562 — photo 20261222_115840)
  'osm-b-49511892', // Hero cream-ivory Neo-Renaissance corner + MARKET / POTRAVINY wrap sign
  'osm-b-49511890', // Warm pale-yellow 4F apartment building uphill on Holandská
  'osm-b-49511891', // Soft pale sage-mint / cool gray-green 4F building uphill on Holandská
  'osm-b-49511894', // Dusty salmon-pink / mauve 5F building uphill on Holandská
  'osm-b-49511893', // Warm cream rear courtyard wing behind MISTRO
  // Petrohradská street — looking North (20261222_120214) & South (20261222_120251)
  'osm-b-49730183', // Sage-green 5F apartment house w/ stone plinth & iron Juliette balconies
  'osm-b-49730182', // Pale olive-gray neighboring apartment block
  'osm-b-49730181', // Pale cream-gray historic apartment building
  'osm-b-49730188', // Tall salmon-pink 5F apartment building (far right of N view)
  'osm-b-49730180', // Matching salmon-beige rear apartment wing
  'osm-b-49723969', // Low terracotta-roofed annex behind dark green hedge
  'osm-b-49723974', // Grand off-white historicist building w/ central copper turret
  'osm-b-49723975', // Warm butter-yellow historicist house left of turret
  'osm-b-49728116', // Gray panel block #1477 w/ brown vent ribbon & weathered ochre south wall
  'osm-b-49728117', // Modern pale-yellow REZIDENCE block w/ gray balcony bands
  'osm-b-49728123', // Vila Jitřenka — low yellow-ochre hipped-roof house behind hedge & piers
  'osm-b-49728122', // Recessed pale-yellow inner apartment wing
  'osm-b-49728061', // Cream 4F corner house w/ blank beige-gray north firewall, arched gable & yellow shop sign
  'osm-b-49728062', // Modern 5F yellow-white block w/ dark recessed balconies & barrel attic roof
  'osm-b-220077997', // Small light-gray corner enclosure
  // Kodaňská street looking East (Screenshot_20261223_110249_Maps)
  'osm-b-390014524', // Warm ivory 4-5F w/ ochre window trims & cobalt-blue BYTOVÝ TEXTIL shopfront
  'osm-b-49724030', // Pale cream/yellow 5F w/ pilasters & yellow storefront base
  'osm-b-49724032', // Pale gray-white historicist east continuation
  'osm-b-49723318', // Crisp white modernist block on north side
  'osm-b-49723317', // Pale cool-white modernist block continuing east
  // Charkovská × Rybálkova intersection looking North (Screenshot_20261223_105735_Maps)
  'osm-b-49723262', // Hero 3F cool light-gray Neo-Renaissance corner w/ arched windows, pediments & terracotta hip roof
  'osm-b-49707442', // NW corner 5F beige-taupe cantilevered modernist block over pale-yellow ground floor
  'osm-b-49707446', // Warm terracotta-peach 4F uphill block
  'osm-b-49707445', // Crisp white modernist uphill block
  'osm-b-49707441', // Pale cream historic uphill block
  'osm-b-49723253', // Narrow peach-salmon uphill block
  'osm-b-49723264', // Taller warm cream-yellow ornate 5F behind hero
  'osm-b-49723260', // Cream-buff 5F continuation behind hero
  // White 4-story building with rounded street-facing corner (50.0687758, 14.4487850)
  'osm-b-306149203',
  // Krymská street looking North from Košická intersection (20261223_123855)
  'osm-b-49724020', // Hero dark taupe-brown Neo-Renaissance corner w/ blue-white BART barbershop, bay/loggia & corner spire
  'osm-b-49724019', // Dark olive-taupe historicist row left side uphill
  'osm-b-49724018', // Warm gray-brown historicist continuation left side
  'osm-b-49724021', // Dark warm taupe historicist neighbor west of BART
  'osm-b-49724022', // Muted beige-ochre historicist block west
  'osm-b-49724010', // Warm brown-ochre historicist row right side north of yellow corner
  'osm-b-49724011', // Olive-taupe historicist continuation right side
  'osm-b-49724013', // Stone-beige historicist uphill right side
  'osm-b-49724006', // Pale cream modern curve-closing background block
  'osm-b-49724026', // Pale ivory background block
  // Charkovská street looking West from 50.0708012, 14.4505757 (Screenshot_20261224_125150_Maps)
  'osm-b-49724017', // Left hero: warm peach-apricot curved-balcony + terracotta-rose bay panel
  'osm-b-49724016', // Left: cool pale gray-white 5F
  'osm-b-49724015', // Left: pale light gray-white 5F
  'osm-b-49723992', // Left: cool pale blue-gray 5F
  'osm-b-49723997', // Left: soft cream-yellow 4F corner
  'osm-b-49723998', // Left past Černomořská: warm pale cream 4F
  'osm-b-49723926', // Left: pale cream-yellow 5F
  'osm-b-49723925', // Left: cool off-white 4F
  'osm-b-49723921', // Left: soft pale cream 4F
  'osm-b-49723923', // Left: warm beige-yellow 4F
  'osm-b-49724007', // Right foreground: warm stone-beige ornate historicist + doorway + red plaque + bollards
  'osm-b-49724008', // Right: cool pale blue-gray / off-white 5F
  'osm-b-49724014', // Right: cool off-white / light gray 5F
  'osm-b-49723991', // Right: distinct mint-sage green 4-5F historicist
  'osm-b-49723995', // Right: warm ochre-yellow 4F
  'osm-b-49723996', // Right: pale cream-yellow 4-5F corner
  'osm-b-49723282', // Right past Černomořská: warm pale apricot-cream 5F
  'osm-b-49723283', // Right: pale cream-gray 4F
  'osm-b-49723281', // Right: soft pastel yellow 5F
  'osm-b-49723248', // Right: cool pale gray-blue 4F
  // U Vršovického nádraží street looking SE/S from 50.0670950, 14.4486291 (20261224_125709)
  'osm-b-49731000', // Coral-salmon pink 4F Neo-Renaissance house right of LÉKÁRNA corner
  'osm-b-49731006', // Muted cool olive-gray 4F building
  'osm-b-49731005', // Crisp pale off-white / light-gray 4-5F building
  'osm-b-49731004', // Warm ochre-olive / mustard-beige 4F historicist building
  'osm-b-49731003', // Soft warm cream-beige 4F corner building
]);

/** OSM building:part IDs that sit inside our replaced landmark footprints (must be skipped to prevent Z-fighting). */
export const REPLACED_PART_IDS = new Set<string>([
  'osm-bp-531268344',
  'osm-bp-531268345',
  'osm-bp-531268346',
  'osm-bp-906879228',
  // Gas station overlapping parts
  'osm-bp-531268330',
  'osm-bp-531375352',
  'osm-bp-531375353',
  // Hasa winter stadium overlapping parts
  'osm-bp-531268331',
  'osm-bp-531268332',
  'osm-bp-531268333',
  'osm-bp-531268334',
  'osm-bp-531268336',
]);

/** Exact oriented placement computed from the real OSM footprints in `osmVrsoviceData.ts`. */
export const LANDMARK_PLACEMENTS = {
  church: { x: 74.13, z: -8.09, rotY: 0.1106 },       // +X points East (presbytery), -X West (volute facade)
  chateau: { x: 90.19, z: -35.3, rotY: 0.0245 },      // +Z faces South toward Heroldovy sady & Vršovické nám.
  gazebo: { x: -152.53, z: 23.19, rotY: 1.2908 },     // open doorways at local +X / -X aligned along promenade–vineyard
  villa: { x: -133.76, z: -4.1, rotY: 0.3447 },       // +X along ridge (18.8 m), +Z facing SSE vineyard
  pavilion: { x: -117.35, z: -29.56, rotY: 0.27 },    // +X along hall, +Z facing SSE toward park
  stadium: { x: 141.5, z: 99.8, rotY: 0.3405 },       // -X = real west stand (49731033), -Z = real north stand (211776891)
  gasStation: { x: -112.84, z: 119.13, rotY: 1.4076 }, // oriented along real 14.2 × 7.7 m fuel footprint
  hospital: { x: -48.84, z: 66.45, rotY: 0 },          // exact world-aligned T-shape matching 27-pt OSM polygon
  bitcoinCube: { x: -10.68, z: 49.11, rotY: -1.3558 }, // local +Z faces Grébovka (dot = +0.812) with giant ₿ logo & NO windows!
  landhauska: { x: -61.75, z: 33.64, rotY: -0.0831 },  // 3-story Italianate neo-Renaissance villa
  grotta: { x: -182.76, z: -39.9, rotY: 0.94 },        // cavern entrance & Triton basin face SE into Grébovka park
  carWash: { x: -122.66, z: 115.16, rotY: 1.3814 },   // 1-story drive-through wash bay beside gas station
  hasa: { x: -101.38, z: 79.22, rotY: 0 },             // exact world-aligned L-complex + vaulted ice rink hall
  cube3: { x: 163.96, z: 127.33, rotY: -0.26 },        // 1-story concrete cube 3 (50.0664298, 14.4548706)
  cube4: { x: 167.34, z: 121.95, rotY: -0.92 },        // 1-story concrete cube 4 (50.0665450, 14.4549829)
  treeMarket: { x: 43.57, z: -102.65, rotY: -0.45 },   // fenced Christmas tree sales lot (50.0713569, 14.4508620)
} as const;

export interface GazeboCollisionSpec {
  posts: CircleCollider[];
  railings: PlatformCollider[];
  deck: PlatformCollider;
  /** Local half-width (along X, doorway axis) and half-depth (along Z, railing axis). */
  halfW: number;
  halfD: number;
}

/**
 * Pure collision layout for the walk-in wooden gazebo (`osm-b-28253095`).
 * Leaves wide open doorways (`~2.8 m` clear width) on both local +X and -X ends so the player
 * can freely walk inside, stand on the timber deck, or jump over the low wooden railings.
 */
export function buildGazeboColliders(
  cx: number,
  cz: number,
  rotY: number,
  deckTopOffset = 0.26,
): GazeboCollisionSpec {
  const halfW = 2.6;
  const halfD = 2.15;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  const toWorld = (lx: number, lz: number) => ({
    x: cx + lx * cosY + lz * sinY,
    z: cz - lx * sinY + lz * cosY,
  });

  // 4 solid corner timber posts (thin so entry feels generous)
  const postCoords: [number, number][] = [
    [-halfW + 0.16, -halfD + 0.16],
    [halfW - 0.16, -halfD + 0.16],
    [-halfW + 0.16, halfD - 0.16],
    [halfW - 0.16, halfD - 0.16],
  ];
  const posts: CircleCollider[] = postCoords.map(([lx, lz]) => {
    const w = toWorld(lx, lz);
    return { x: w.x, z: w.z, r: 0.22 };
  });

  // 2 jumpable wooden railings along the local +Z and -Z sides (leaving +X and -X completely open!)
  const railings: PlatformCollider[] = [-1, 1].map((side) => {
    const w = toWorld(0, side * (halfD - 0.14));
    return {
      cx: w.x,
      cz: w.z,
      halfW: halfW - 0.36,
      halfD: 0.12,
      yaw: rotY,
      topY: deckTopOffset + 0.92,
      walkableTop: false,
    };
  });

  // Low walkable timber deck floor
  const deck: PlatformCollider = {
    cx,
    cz,
    halfW: halfW + 0.12,
    halfD: halfD + 0.12,
    yaw: rotY,
    topY: deckTopOffset,
    walkableTop: true,
  };

  return { posts, railings, deck, halfW, halfD };
}

/** Shared helper for creating crisp striped winter football pitch texture (Bohemians green-white theme). */
function createFootballPitchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Mowed winter grass stripes
  const stripeCount = 12;
  const stripeH = canvas.height / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f7238' : '#26612e';
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH + 1);
  }

  // Subtle frost dusting along touchlines & corners
  const edgeGrad = ctx.createRadialGradient(256, 384, 150, 256, 384, 460);
  edgeGrad.addColorStop(0, 'rgba(205, 224, 240, 0.0)');
  edgeGrad.addColorStop(0.78, 'rgba(205, 224, 240, 0.08)');
  edgeGrad.addColorStop(1, 'rgba(215, 232, 246, 0.28)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Crisp white FIFA pitch markings
  ctx.strokeStyle = 'rgba(242, 247, 250, 0.94)';
  ctx.lineWidth = 6;
  const pad = 28;
  const pw = canvas.width - pad * 2;
  const ph = canvas.height - pad * 2;
  ctx.strokeRect(pad, pad, pw, ph);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(pad, canvas.height / 2);
  ctx.lineTo(canvas.width - pad, canvas.height / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f2f7fa';
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes & 6-yard boxes (top and bottom)
  for (const top of [true, false]) {
    const dir = top ? 1 : -1;
    const baseY = top ? pad : canvas.height - pad;
    const boxW = 248;
    const boxH = 104;
    ctx.strokeRect(canvas.width / 2 - boxW / 2, top ? baseY : baseY - boxH, boxW, boxH);

    const sixW = 122;
    const sixH = 38;
    ctx.strokeRect(canvas.width / 2 - sixW / 2, top ? baseY : baseY - sixH, sixW, sixH);

    // Penalty spot & arc
    const spotY = baseY + dir * 72;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, spotY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    if (top) ctx.arc(canvas.width / 2, spotY, 52, 0.28 * Math.PI, 0.72 * Math.PI);
    else ctx.arc(canvas.width / 2, spotY, 52, 1.28 * Math.PI, 1.72 * Math.PI);
    ctx.stroke();
  }

  // Corner arcs
  const corners: [number, number, number, number][] = [
    [pad, pad, 0, Math.PI / 2],
    [canvas.width - pad, pad, Math.PI / 2, Math.PI],
    [canvas.width - pad, canvas.height - pad, Math.PI, Math.PI * 1.5],
    [pad, canvas.height - pad, Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 16, a0, a1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Iconic dark-enamel & gold-numeral round clock face matching Kostel sv. Mikuláše (photo 115912). */
function createDarkGoldClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e2124';
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e5be62';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(64, 64, 57, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f2ce72';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 5 : 2.8;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
    ctx.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f7d87c';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(86, 74);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(75, 29);
  ctx.stroke();

  ctx.fillStyle = '#f7d87c';
  ctx.beginPath();
  ctx.arc(64, 64, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Translucent white glass-block stairwell grid (`luxfery`) matching Hospital east wing (photo 120544). */
function createGlassBlockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dce2e7';
  ctx.fillRect(0, 0, 256, 512);
  const cols = 8;
  const rows = 20;
  const cw = 256 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 206 + ((r * 7 + c * 13) % 24);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 9})`;
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      ctx.strokeStyle = '#f3f6f8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Warm terracotta-orange hospital brickwork texture matching photo 120544. */
function createTerracottaBrickTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9c4e33';
  ctx.fillRect(0, 0, 128, 128);
  const bh = 8;
  const bw = 20;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * (bw * 0.5);
    for (let col = -1; col < 8; col++) {
      const v = (row * 17 + col * 31) % 20 - 10;
      ctx.fillStyle = `rgb(${168 + v}, ${86 + Math.round(v * 0.6)}, ${56 + Math.round(v * 0.4)})`;
      ctx.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Grouped 4-pane dark-framed horizontal window strip for slate-gray Hospital wing (photo 120544). */
function createRibbonWindowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4a3d36';
  ctx.fillRect(0, 0, 256, 96);
  const panes = 4;
  const pw = (256 - 20) / panes;
  for (let i = 0; i < panes; i++) {
    const px = 6 + i * (pw + 2.6);
    ctx.fillStyle = '#364452';
    ctx.fillRect(px, 8, pw, 80);
    ctx.fillStyle = 'rgba(205, 224, 240, 0.25)';
    ctx.fillRect(px + 2, 10, pw * 0.42, 74);
    ctx.strokeStyle = '#dfd9cf';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 1, 9, pw - 2, 78);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Shared helper for a warm-lit arched window panel. */
function addArchedWindow(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rotY: number,
  glassMat: THREE.Material,
  frameMat: THREE.Material,
): void {
  const wg = new THREE.Group();
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;

  const rectH = Math.max(0.2, h - w * 0.5);
  const frameRect = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, rectH + 0.12, 0.12), frameMat);
  frameRect.position.y = -w * 0.25;
  const glassRect = new THREE.Mesh(new THREE.BoxGeometry(w, rectH, 0.16), glassMat);
  glassRect.position.y = -w * 0.25;

  const archFrame = new THREE.Mesh(
    new THREE.CylinderGeometry((w + 0.16) * 0.5, (w + 0.16) * 0.5, 0.12, 12, 1, false, 0, Math.PI),
    frameMat,
  );
  archFrame.rotation.z = Math.PI / 2;
  archFrame.rotation.y = Math.PI / 2;
  archFrame.position.y = rectH * 0.5 - w * 0.25;

  const archGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(w * 0.5, w * 0.5, 0.16, 12, 1, false, 0, Math.PI),
    glassMat,
  );
  archGlass.rotation.z = Math.PI / 2;
  archGlass.rotation.y = Math.PI / 2;
  archGlass.position.y = rectH * 0.5 - w * 0.25;

  wg.add(frameRect, glassRect, archFrame, archGlass);
  parent.add(wg);
}

/**
 * 1. Kostel svatého Mikuláše (Vršovice, Praha 10) at GPS 50.0693484, 14.4519849 (`osm-b-33755862`).
 * Baroque single-nave church with neo-Baroque western volute gable, polygonal eastern apse,
 * north prismatic bell tower, astronomical moon-phase clock, and copper-patina onion dome.
 */
export function createStNicholasChurch(): THREE.Group {
  const g = new THREE.Group();

  // Weathered pale cream-beige baroque stucco & crisp terracotta tiled roof matching photo 115912
  const ochreWall = new THREE.MeshStandardMaterial({ color: 0xdcd3bf, roughness: 0.88 });
  const creamTrim = new THREE.MeshStandardMaterial({ color: 0xede8dc, roughness: 0.8 });
  const stonePlinth = new THREE.MeshStandardMaterial({ color: 0x62666c, roughness: 0.92 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0xa94a30, roughness: 0.78 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x568b7a, roughness: 0.44, metalness: 0.36 });
  const darkCopper = new THREE.MeshStandardMaterial({ color: 0x3b6357, roughness: 0.5, metalness: 0.34 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4ca62,
    emissive: 0x8c5e14,
    emissiveIntensity: 0.32,
    roughness: 0.24,
    metalness: 0.85,
  });
  const stainedGlow = new THREE.MeshStandardMaterial({
    color: 0xffd584,
    emissive: 0xf59f3d,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const belfryDark = new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.86 });
  const woodDoor = new THREE.MeshStandardMaterial({ color: 0x4d311f, roughness: 0.85 });
  const clockTex = createDarkGoldClockTexture();
  const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });

  // Deep granite plinth skirt so church never floats on Vršovické nám. slope
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.2, 5.6), stonePlinth);
  plinth.position.set(-0.5, -1.6, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main single-nave Baroque body
  const naveLen = 8.4;
  const naveW = 5.0;
  const naveH = 6.2;
  const nave = new THREE.Mesh(new THREE.BoxGeometry(naveLen, naveH, naveW), ochreWall);
  nave.position.set(-1.1, 1.0 + naveH * 0.5, 0);
  nave.castShadow = true;
  nave.receiveShadow = true;
  g.add(nave);

  // Cream pilaster strips & heavy cornice band along nave sides
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(naveLen + 0.55, 0.42, naveW + 0.55), creamTrim);
  cornice.position.set(-1.1, 1.0 + naveH, 0);
  g.add(cornice);

  for (const side of [-1, 1]) {
    for (const px of [-4.9, -2.5, -0.1, 2.3]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, naveH, 0.18), creamTrim);
      pil.position.set(px, 1.0 + naveH * 0.5, side * (naveW * 0.5 + 0.06));
      g.add(pil);
    }
    for (const wx of [-3.7, -1.3, 1.1]) {
      addArchedWindow(g, wx, 4.5, side * (naveW * 0.5 + 0.06), 0.95, 2.45, side > 0 ? 0 : Math.PI, stainedGlow, creamTrim);
    }
  }

  // Terracotta tiled pitched gable roof (clean photo-accurate red-orange tiles)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-naveW * 0.5 - 0.4, 0);
  gableShape.lineTo(0, 3.25);
  gableShape.lineTo(naveW * 0.5 + 0.4, 0);
  gableShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(gableShape, { depth: naveLen + 0.55, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-1.1 - (naveLen + 0.55) * 0.5, 1.0 + naveH + 0.18, 0);
  const roof = new THREE.Mesh(roofGeo, terracottaRoof);
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Small terracotta roof dormers matching photo 115912
  for (const dx of [-3.2, -0.5]) {
    const dorm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 1.3), ochreWall);
    dorm.position.set(dx, 1.0 + naveH + 1.15, 1.65);
    const dCap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.65, 4), terracottaRoof);
    dCap.rotation.y = Math.PI / 4;
    dCap.position.set(dx, 1.0 + naveH + 1.9, 1.65);
    g.add(dorm, dCap);
  }

  // Polygonal eastern presbytery / apse (+X)
  const apsePlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.4, 5.2, 6), stonePlinth);
  apsePlinth.position.set(3.5, -1.6, 0);
  const apse = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 5.3, 6), ochreWall);
  apse.position.set(3.5, 1.0 + 2.65, 0);
  apse.castShadow = true;
  const apseCornice = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.3, 0.35, 6), creamTrim);
  apseCornice.position.set(3.5, 6.4, 0);
  const apseRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.65, 6), terracottaRoof);
  apseRoof.position.set(3.5, 7.85, 0);
  g.add(apsePlinth, apse, apseCornice, apseRoof);
  addArchedWindow(g, 5.62, 4.1, 0, 0.85, 2.2, Math.PI / 2, stainedGlow, creamTrim);

  // Neo-Baroque western entrance facade (-X) with stepped volute gable, arched portal & rose window
  const frontX = -5.35;
  const gableVolute = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.6, 3.3), ochreWall);
  gableVolute.position.set(frontX, 8.5, 0);
  const gablePed = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 0.5, 3), creamTrim);
  gablePed.rotation.z = Math.PI / 2;
  gablePed.rotation.y = Math.PI / 2;
  gablePed.position.set(frontX - 0.1, 10.2, 0);
  for (const s of [-1, 1]) {
    const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.44, 10), creamTrim);
    vol.rotation.z = Math.PI / 2;
    vol.position.set(frontX, 8.0, s * 1.9);
    g.add(vol);
  }
  const frontCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), goldMat);
  frontCrossV.position.set(frontX - 0.1, 11.4, 0);
  const frontCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.65), goldMat);
  frontCrossH.position.set(frontX - 0.1, 11.58, 0);
  g.add(gableVolute, gablePed, frontCrossV, frontCrossH);

  const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.25, 2.2), creamTrim);
  portalFrame.position.set(frontX - 0.12, 2.62, 0);
  const portalDoor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.45, 1.4), woodDoor);
  portalDoor.position.set(frontX - 0.28, 2.22, 0);
  const portalGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 1.4), stainedGlow);
  portalGlow.position.set(frontX - 0.28, 3.65, 0);
  const roseWin = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.22, 14), stainedGlow);
  roseWin.rotation.z = Math.PI / 2;
  roseWin.position.set(frontX - 0.12, 6.2, 0);
  const roseRim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 14), creamTrim);
  roseRim.rotation.z = Math.PI / 2;
  roseRim.position.set(frontX - 0.1, 6.2, 0);
  g.add(portalFrame, portalDoor, portalGlow, roseRim, roseWin);

  // Iconic North Baroque Bell Tower (-Z side) with black-and-gold round clock dials & verdigris copper onion spire
  const tx = 1.9;
  const tz = -2.35;
  const towerH = 14.2;
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5.2, 3.5), stonePlinth);
  tBase.position.set(tx, -1.6, tz);
  const towerShaft = new THREE.Mesh(new THREE.BoxGeometry(3.35, towerH, 3.35), ochreWall);
  towerShaft.position.set(tx, 1.0 + towerH * 0.5, tz);
  towerShaft.castShadow = true;
  const tBand = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.34, 3.7), creamTrim);
  tBand.position.set(tx, 9.6, tz);
  const tCornice = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.48, 3.95), creamTrim);
  tCornice.position.set(tx, 1.0 + towerH, tz);
  g.add(tBase, towerShaft, tBand, tCornice);

  // Dark arched belfry openings on all 4 sides (matching photo 115912)
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const bx = tx + Math.sin(ang) * 1.7;
    const bz = tz + Math.cos(ang) * 1.7;
    addArchedWindow(g, bx, 11.4, bz, 0.98, 2.0, ang, belfryDark, creamTrim);
  }

  // 4 curved baroque clock gables + black-and-gold clock dials directly under the copper dome eaves
  const clockOffsets: [number, number, number][] = [
    [-1.72, 0, -Math.PI / 2],
    [1.72, 0, Math.PI / 2],
    [0, 1.72, 0],
    [0, -1.72, Math.PI],
  ];
  for (const [ox, oz, ry] of clockOffsets) {
    const dialRim = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.14, 18), goldMat);
    if (Math.abs(ox) > 0.5) {
      dialRim.rotation.z = Math.PI / 2;
    } else {
      dialRim.rotation.x = Math.PI / 2;
    }
    dialRim.position.set(tx + ox * 0.99, 13.95, tz + oz * 0.99);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.76, 18), clockMat);
    dial.position.set(tx + ox * 1.05, 13.95, tz + oz * 1.05);
    dial.rotation.y = ry;
    g.add(dialRim, dial);
  }

  // Sculpted Baroque verdigris-copper onion cupola + tall octagonal lantern & slender needle spire
  const onionPts = [
    new THREE.Vector2(1.92, 0.0),
    new THREE.Vector2(2.15, 0.48),
    new THREE.Vector2(2.42, 1.2),
    new THREE.Vector2(2.12, 2.2),
    new THREE.Vector2(1.28, 3.05),
    new THREE.Vector2(0.76, 3.55),
    new THREE.Vector2(0.76, 3.78),
  ];
  const onion = new THREE.Mesh(new THREE.LatheGeometry(onionPts, 8), copperMat);
  onion.position.set(tx, 1.0 + towerH + 0.24, tz);
  onion.castShadow = true;

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 2.2, 8), darkCopper);
  lantern.position.set(tx, 1.0 + towerH + 4.95, tz);
  const lanternBand = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.84, 0.34, 8), copperMat);
  lanternBand.position.set(tx, 1.0 + towerH + 6.08, tz);

  const upperBulbPts = [
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(1.06, 0.48),
    new THREE.Vector2(0.56, 1.4),
    new THREE.Vector2(0.14, 3.1),
    new THREE.Vector2(0.03, 4.15),
  ];
  const upperBulb = new THREE.Mesh(new THREE.LatheGeometry(upperBulbPts, 8), copperMat);
  upperBulb.position.set(tx, 1.0 + towerH + 6.18, tz);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), goldMat);
  orb.position.set(tx, 1.0 + towerH + 10.38, tz);
  const tCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.25, 0.11), goldMat);
  tCrossV.position.set(tx, 1.0 + towerH + 11.1, tz);
  const tCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.11), goldMat);
  tCrossH.position.set(tx, 1.0 + towerH + 11.35, tz);

  g.add(onion, lantern, lanternBand, upperBulb, orb, tCrossV, tCrossH);

  return g;
}

/**
 * 2. Vršovický zámeček / Rangherka (Praha 10) at GPS 50.0698901, 14.4523178 (`osm-b-32609520`).
 * Warm mustard-ochre Neo-Renaissance palace with terracotta tiled pitched roof, 3 ornate stepped
 * gables along the south facade, central octagonal dark turret + green copper lantern spire, and
 * stone terrace balustrade above the grassy embankment (photo 20261222_115912).
 */
export function createVrsovickyZamek(): THREE.Group {
  const g = new THREE.Group();

  const yellowWall = new THREE.MeshStandardMaterial({ color: 0xd3b579, roughness: 0.84 });
  const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xe7dcc3, roughness: 0.78 });
  const stoneBase = new THREE.MeshStandardMaterial({ color: 0x7a7467, roughness: 0.92 });
  const terraceWallMat = new THREE.MeshStandardMaterial({ color: 0xcbc2ae, roughness: 0.86 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0xa4543c, roughness: 0.78 });
  const darkTurretMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.72, metalness: 0.22 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x4f8474, roughness: 0.42, metalness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4ca62, roughness: 0.25, metalness: 0.85 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xf2a442,
    emissiveIntensity: 0.78,
    roughness: 0.3,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x2d353e, roughness: 0.24, metalness: 0.4 });
  const clockTex = createDarkGoldClockTexture();
  const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });

  const W = 28.4;
  const D = 12.6;
  const baseH = 1.6;
  const bodyH = 9.2;

  // Deep rusticated foundation skirt
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 6.2, D + 0.6), stoneBase);
  plinth.position.set(0, baseH - 3.1, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  g.add(plinth);

  // Main chateau south-facing horizontal block + slight U-shape north courtyard wings
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(W, bodyH, 8.2), yellowWall);
  mainBody.position.set(0, baseH + bodyH * 0.5, 2.0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  g.add(mainBody);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, bodyH, 4.6), yellowWall);
    wing.position.set(side * (W * 0.5 - 3.1), baseH + bodyH * 0.5, -4.0);
    wing.castShadow = true;
    g.add(wing);

    const wRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.0, 4), terracottaRoof);
    wRoof.rotation.y = Math.PI / 4;
    wRoof.scale.set(1.08, 1.0, 0.9);
    wRoof.position.set(side * (W * 0.5 - 3.1), baseH + bodyH + 1.5, -4.0);
    g.add(wRoof);

    // Subtle cream corner pilasters
    const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.65, bodyH + 0.1, 8.55), whiteTrim);
    quoin.position.set(side * (W * 0.5 - 0.1), baseH + bodyH * 0.5, 2.0);
    g.add(quoin);
  }

  // Horizontal sandstone belt cornices (3 stories) & deep eaves cornice
  for (const by of [baseH + 0.1, baseH + 3.05, baseH + 6.05, baseH + bodyH]) {
    const h = by === baseH + bodyH ? 0.54 : 0.26;
    const band = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, h, 8.85), whiteTrim);
    band.position.set(0, by, 2.0);
    g.add(band);
  }

  // Helper to build ornate Neo-Renaissance stepped gables along the south facade
  const addSteppedGable = (gx: number, gw: number, gh: number, gz: number) => {
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(gw, gh * 0.45, 0.72), yellowWall);
    tier1.position.set(gx, baseH + bodyH + gh * 0.225, gz);
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.42, 0.24, 0.88), whiteTrim);
    band1.position.set(gx, baseH + bodyH + gh * 0.45, gz);

    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(gw * 0.68, gh * 0.34, 0.68), yellowWall);
    tier2.position.set(gx, baseH + bodyH + gh * 0.62, gz);
    const band2 = new THREE.Mesh(new THREE.BoxGeometry(gw * 0.76, 0.22, 0.86), whiteTrim);
    band2.position.set(gx, baseH + bodyH + gh * 0.79, gz);

    // Arched crest pediment crown (curves strictly +Y upward facing +Z!)
    const crestShape = new THREE.Shape();
    crestShape.absarc(0, 0, gw * 0.28, 0, Math.PI, false);
    crestShape.lineTo(gw * 0.28, 0);
    crestShape.closePath();
    const archGeo = new THREE.ExtrudeGeometry(crestShape, { depth: 0.68, bevelEnabled: false });
    archGeo.translate(0, 0, -0.34);
    const arch = new THREE.Mesh(archGeo, whiteTrim);
    arch.position.set(gx, baseH + bodyH + gh * 0.79, gz);

    // Volute scrolls flanking middle tier
    for (const s of [-1, 1]) {
      const vol = new THREE.Mesh(new THREE.CylinderGeometry(gw * 0.14, gw * 0.14, 0.62, 10), whiteTrim);
      vol.rotation.x = Math.PI / 2;
      vol.position.set(gx + s * (gw * 0.42), baseH + bodyH + gh * 0.56, gz);
      g.add(vol);
    }

    // Small twin attic windows in gable
    for (const wx of [-gw * 0.14, gw * 0.14]) {
      const aw = new THREE.Mesh(new THREE.BoxGeometry(gw * 0.16, gh * 0.24, 0.16), winDark);
      aw.position.set(gx + wx, baseH + bodyH + gh * 0.24, gz + 0.34);
      g.add(aw);
    }

    g.add(tier1, band1, tier2, band2, arch);
  };

  // Central projecting entrance rizalit facing south (+Z) toward Vršovické nám.
  const rizW = 7.4;
  const riz = new THREE.Mesh(new THREE.BoxGeometry(rizW, bodyH + 0.35, 9.4), yellowWall);
  riz.position.set(0, baseH + (bodyH + 0.35) * 0.5, 2.1);
  riz.castShadow = true;
  g.add(riz);

  const rizCornice = new THREE.Mesh(new THREE.BoxGeometry(rizW + 0.6, 0.46, 9.9), whiteTrim);
  rizCornice.position.set(0, baseH + bodyH + 0.35, 2.1);
  g.add(rizCornice);

  // 3 signature ornate stepped Renaissance gables along South facade (photo 115912!)
  addSteppedGable(0, 6.2, 4.4, 6.65);
  addSteppedGable(-11.2, 4.0, 2.95, 5.98);
  addSteppedGable(11.2, 4.0, 2.95, 5.98);

  // South terrace balustrade wall in front of the manor overlooking the grassy embankment
  const terraceSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 4.4, 1.4, 2.2), terraceWallMat);
  terraceSlab.position.set(0, 0.0, 8.6);
  const railPosts = Math.floor((W + 4.0) / 1.45);
  for (let i = 0; i <= railPosts; i++) {
    const px = -W * 0.5 - 2.0 + i * 1.45;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(i % 4 === 0 ? 0.42 : 0.16, 0.9, 0.32),
      terraceWallMat,
    );
    post.position.set(px, 1.15, 9.45);
    g.add(post);
  }
  const railCap = new THREE.Mesh(new THREE.BoxGeometry(W + 4.4, 0.18, 0.38), whiteTrim);
  railCap.position.set(0, 1.65, 9.45);
  g.add(terraceSlab, railCap);

  // Triple arched portal doors & small ceremonial balcony on central rizalit
  for (const ox of [-1.8, 0, 1.8]) {
    addArchedWindow(g, ox, baseH + 1.5, 6.85, 1.12, 2.35, 0, winGlow, whiteTrim);
  }
  const balc = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 1.3), whiteTrim);
  balc.position.set(0, baseH + 3.1, 7.2);
  const balcRail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 0.2), whiteTrim);
  balcRail.position.set(0, baseH + 3.58, 7.75);
  g.add(balc, balcRail);

  // Rhythmic 3-story rectangular Neo-Renaissance windows across South facade (+Z)
  const southXs = [-12.2, -9.8, -7.4, -5.2, -2.0, 0, 2.0, 5.2, 7.4, 9.8, 12.2];
  for (let fi = 0; fi < 3; fi++) {
    const wy = baseH + 1.55 + fi * 3.0;
    for (let xi = 0; xi < southXs.length; xi++) {
      const x = southXs[xi];
      const isRiz = Math.abs(x) < 3.2;
      if (fi === 0 && isRiz) continue;
      const wz = isRiz ? 6.84 : 6.14;
      const isLit = (xi * 3 + fi * 5) % 4 === 0;
      const wg = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.72, 0.14), isLit ? winGlow : winDark);
      wg.position.set(x, wy, wz);
      const frm = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.9, 0.1), whiteTrim);
      frm.position.set(x, wy, wz - 0.02);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.22), whiteTrim);
      hood.position.set(x, wy + 1.0, wz + 0.04);
      g.add(frm, wg, hood);
    }
  }
  // North wing back windows & East/West end windows
  for (const side of [-1, 1]) {
    for (const wx of [side * 8.6, side * 11.2]) {
      for (const wy of [baseH + 1.9, baseH + 5.8]) {
        addArchedWindow(g, wx, wy, -6.32, 0.95, 1.9, Math.PI, winGlow, whiteTrim);
      }
    }
    for (const wz of [-0.4, 2.0, 4.4]) {
      for (const wy of [baseH + 1.9, baseH + 5.8]) {
        addArchedWindow(g, side * (W * 0.5 + 0.08), wy, wz, 0.95, 1.9, side > 0 ? Math.PI / 2 : -Math.PI / 2, winGlow, whiteTrim);
      }
    }
  }

  // Warm terracotta tiled pitched roof (matching photo 115912!)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-4.5, 0);
  roofShape.lineTo(0, 3.3);
  roofShape.lineTo(4.5, 0);
  roofShape.closePath();
  const mainRoofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: W + 0.4, bevelEnabled: false });
  mainRoofGeo.rotateY(Math.PI / 2);
  mainRoofGeo.translate(-(W + 0.4) * 0.5, baseH + bodyH + 0.16, 2.0);
  const mainRoof = new THREE.Mesh(mainRoofGeo, terracottaRoof);
  mainRoof.castShadow = true;
  mainRoof.receiveShadow = true;
  g.add(mainRoof);

  // Rhythmic small ochre dormer windows along terracotta roof slope
  for (const dx of [-8.0, -5.0, 5.0, 8.0]) {
    const dorm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 1.3), yellowWall);
    dorm.position.set(dx, baseH + bodyH + 1.35, 5.15);
    const dCap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.72, 4), terracottaRoof);
    dCap.rotation.y = Math.PI / 4;
    dCap.position.set(dx, baseH + bodyH + 2.3, 5.15);
    const dormWin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.78, 1.36), winDark);
    dormWin.position.set(dx, baseH + bodyH + 1.32, 5.18);
    g.add(dorm, dCap, dormWin);
  }

  // Iconic central octagonal dark cupola drum + verdigris green-copper lantern dome & tall spire
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.98, 2.6, 8), darkTurretMat);
  turretBase.position.set(0, baseH + bodyH + 4.0, 2.0);
  const turretGall = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.92, 0.36, 8), darkTurretMat);
  turretGall.position.set(0, baseH + bodyH + 5.4, 2.0);
  const turretLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.48, 2.1, 8), darkTurretMat);
  turretLantern.position.set(0, baseH + bodyH + 6.6, 2.0);
  const turretDomePts = [
    new THREE.Vector2(1.58, 0.0),
    new THREE.Vector2(1.68, 0.45),
    new THREE.Vector2(1.12, 1.45),
    new THREE.Vector2(0.45, 2.35),
    new THREE.Vector2(0.28, 2.75),
  ];
  const turretDome = new THREE.Mesh(new THREE.LatheGeometry(turretDomePts, 8), copperMat);
  turretDome.position.set(0, baseH + bodyH + 7.62, 2.0);
  const turretFinial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), goldMat);
  turretFinial.position.set(0, baseH + bodyH + 10.6, 2.0);
  const turretSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.9, 6), goldMat);
  turretSpire.position.set(0, baseH + bodyH + 11.65, 2.0);
  g.add(turretBase, turretGall, turretLantern, turretDome, turretFinial, turretSpire);

  // Subtle dark-and-gold clock dial on turret base facing South
  const dialRim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 16), goldMat);
  dialRim.rotation.x = Math.PI / 2;
  dialRim.position.set(0, baseH + bodyH + 4.35, 3.85);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), clockMat);
  dial.position.set(0, baseH + bodyH + 4.35, 3.92);
  g.add(dialRim, dial);

  return g;
}

/**
 * 3. Walk-in Wooden Gazebo at GPS 50.0686606, 14.4443373 (`osm-b-28253095`).
 * Open timber pavilion with wide opposing arch doorways (`+X` and `-X`), carved knee braces,
 * cozy timber deck, low wooden side railings, central brass hanging lantern, and snow-capped hipped roof.
 */
export function createWalkInWoodenGazebo(): THREE.Group {
  const g = new THREE.Group();

  const halfW = 2.6;
  const halfD = 2.15;
  const deckY = 0.26;
  const eaveH = 3.55;

  const darkTimber = new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.86 });
  const warmWood = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.82 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x764c2b, roughness: 0.88 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5b5f66, roughness: 0.94 });
  const shingleRoof = new THREE.MeshStandardMaterial({ color: 0x45515e, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b9d1, roughness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.3, metalness: 0.78 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffb347,
    emissiveIntensity: 1.55,
    roughness: 0.25,
  });

  // Stone foundation footing below timber deck (extends deep so slopes never expose air)
  const footing = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.3, 3.2, halfD * 2 + 0.3), stoneMat);
  footing.position.set(0, deckY - 1.72, 0);
  footing.receiveShadow = true;
  g.add(footing);

  // Raised warm timber plank floor deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.45, 0.24, halfD * 2 + 0.45), deckMat);
  deck.position.set(0, deckY - 0.12, 0);
  deck.receiveShadow = true;
  g.add(deck);

  // Subtle entrance steps/ramps on BOTH wide-open ends (+X and -X)
  for (const sx of [-1, 1]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 2.9), warmWood);
    step.position.set(sx * (halfW + 0.42), deckY - 0.19, 0);
    g.add(step);
  }

  // 4 sturdy chamfered corner timber posts + decorative top knee braces framing wide open archways
  for (const px of [-halfW + 0.16, halfW - 0.16]) {
    for (const pz of [-halfD + 0.16, halfD - 0.16]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, eaveH - deckY, 0.28), darkTimber);
      post.position.set(px, deckY + (eaveH - deckY) * 0.5, pz);
      post.castShadow = true;
      g.add(post);

      // Post stone base collar
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), stoneMat);
      collar.position.set(px, deckY + 0.19, pz);
      g.add(collar);

      // Decorative diagonal wooden knee braces
      const braceX = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.14), darkTimber);
      braceX.position.set(px - Math.sign(px) * 0.42, eaveH - 0.48, pz);
      braceX.rotation.z = Math.sign(px) * 0.72;
      g.add(braceX);

      const braceZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.85), darkTimber);
      braceZ.position.set(px, eaveH - 0.48, pz - Math.sign(pz) * 0.38);
      braceZ.rotation.x = -Math.sign(pz) * 0.72;
      g.add(braceZ);
    }
  }

  // Low wooden railings along the TWO long sides (+Z and -Z), leaving +X and -X WIDE OPEN for walk-in!
  for (const side of [-1, 1]) {
    const rz = side * (halfD - 0.14);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.3, 0.12, 0.18), warmWood);
    topRail.position.set(0, deckY + 0.92, rz);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.3, 0.1, 0.14), darkTimber);
    botRail.position.set(0, deckY + 0.22, rz);
    g.add(topRail, botRail);

    // Carved vertical wooden balusters + X-lattice detail
    for (let bx = -halfW + 0.65; bx <= halfW - 0.65; bx += 0.56) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), warmWood);
      bal.position.set(bx, deckY + 0.57, rz);
      g.add(bal);
    }
  }

  // Top eaves ring beams + festive warm fairy light bulbs along the open archways
  for (const sz of [-1, 1]) {
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.6, 0.26, 0.28), darkTimber);
    beamX.position.set(0, eaveH, sz * (halfD - 0.14));
    g.add(beamX);
  }
  for (const sx of [-1, 1]) {
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, halfD * 2 + 0.4), darkTimber);
    beamZ.position.set(sx * (halfW - 0.14), eaveH, 0);
    g.add(beamZ);
  }

  // Steep hipped wooden-shingle roof with overhanging eaves + cupola vent + snow blanket
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.35, 2.35, 4), shingleRoof);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.18, 1.0, 0.98);
  roof.position.set(0, eaveH + 1.25, 0);
  roof.castShadow = true;
  g.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(4.42, 0.85, 4), snowMat);
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.scale.set(1.18, 1.0, 0.98);
  roofSnow.position.set(0, eaveH + 2.02, 0);
  g.add(roofSnow);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), brassMat);
  finial.position.set(0, eaveH + 2.55, 0);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.55, 6), brassMat);
  spire.position.set(0, eaveH + 2.85, 0);
  g.add(finial, spire);

  // Cozy central hanging brass Christmas lantern suspended inside the open ceiling!
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6), brassMat);
  chain.position.set(0, eaveH - 0.35, 0);
  const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 6), brassMat);
  lampCap.position.set(0, eaveH - 0.82, 0);
  const lampCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lanternGlow);
  lampCore.position.set(0, eaveH - 1.0, 0);
  g.add(chain, lampCap, lampCore);

  return g;
}

/**
 * 4. Gröbeho vila (Havlíčkovy sady / Grébovka, Praha 2) at GPS 50.0692927, 14.4450786 (`osm-b-28254108`).
 * Italianate neo-Renaissance `villa suburbana` (Barvitius & Schulz, 1871–74):
 * ivory/sandstone facade, Ionic colonnaded south loggia, grand double-flight staircase descending
 * toward the vineyard, lunette frieze band, shallow hipped terracotta roof, balustrade & twin chimneys.
 */
export function createGrobeVilla(): THREE.Group {
  const g = new THREE.Group();

  const ivoryWall = new THREE.MeshStandardMaterial({ color: 0xeee2ca, roughness: 0.83 });
  const sandstoneTrim = new THREE.MeshStandardMaterial({ color: 0xd9c7a8, roughness: 0.8 });
  const frescoFrieze = new THREE.MeshStandardMaterial({ color: 0xc99c62, roughness: 0.84 });
  const stonePlinth = new THREE.MeshStandardMaterial({ color: 0x616266, roughness: 0.92 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0x994c38, roughness: 0.74 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x9db2cc, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe09c,
    emissive: 0xf4a846,
    emissiveIntensity: 0.98,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263549, roughness: 0.22, metalness: 0.44 });
  const wreathMat = new THREE.MeshStandardMaterial({ color: 0x2f5f3b, roughness: 0.88 });

  const W = 18.4;
  const D = 10.6;
  const baseH = 2.0;
  const bodyH = 8.0;

  // Deep rusticated stone basement extending -5.5 m down the Grébovka vineyard hillside
  const basement = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 7.5, D + 0.8), stonePlinth);
  basement.position.set(0, baseH - 3.75, 0);
  basement.receiveShadow = true;
  basement.castShadow = true;
  g.add(basement);

  // Main Palladian rectangular villa core
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, bodyH, D), ivoryWall);
  body.position.set(0, baseH + bodyH * 0.5, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Flanking shallow side rizality (matching Barvitius' symmetrical Italianate footprint)
  for (const side of [-1, 1]) {
    const riz = new THREE.Mesh(new THREE.BoxGeometry(4.4, bodyH + 0.2, D + 1.4), ivoryWall);
    riz.position.set(side * (W * 0.5 - 2.2), baseH + (bodyH + 0.2) * 0.5, 0);
    riz.castShadow = true;
    g.add(riz);
  }

  // Signature golden-ochre painted lunette fresco frieze under the deep overhanging eaves
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.72, D + 1.55), frescoFrieze);
  frieze.position.set(0, baseH + bodyH - 0.55, 0);
  g.add(frieze);

  // Heavy sandstone string courses & overhanging Italianate roof cornice
  const midBand = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.34, D + 1.65), sandstoneTrim);
  midBand.position.set(0, baseH + 4.1, 0);
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(W + 1.3, 0.55, D + 2.3), sandstoneTrim);
  topCornice.position.set(0, baseH + bodyH + 0.2, 0);
  g.add(midBand, topCornice);

  // Open colonnaded ground-floor loggia facing SSE vineyard (+Z) with Ionic columns & glowing interior doors
  const loggiaBack = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.8, 0.25), winGlow);
  loggiaBack.position.set(0, baseH + 1.9, D * 0.5 - 0.2);
  g.add(loggiaBack);

  const colSpacing = [-4.2, -2.1, 0, 2.1, 4.2];
  for (const cx of colSpacing) {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.68), sandstoneTrim);
    colBase.position.set(cx, baseH + 0.21, D * 0.5 + 1.15);
    const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 12), sandstoneTrim);
    colShaft.position.set(cx, baseH + 2.02, D * 0.5 + 1.15);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 0.66), sandstoneTrim);
    colCap.position.set(cx, baseH + 3.75, D * 0.5 + 1.15);
    g.add(colBase, colShaft, colCap);
  }
  const loggiaDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.36, 2.2), sandstoneTrim);
  loggiaDeck.position.set(0, baseH - 0.12, D * 0.5 + 0.9);
  const loggiaTerrace = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.34, 2.2), sandstoneTrim);
  loggiaTerrace.position.set(0, baseH + 4.02, D * 0.5 + 0.9);
  const loggiaRail = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.72, 0.22), sandstoneTrim);
  loggiaRail.position.set(0, baseH + 4.55, D * 0.5 + 1.88);
  g.add(loggiaDeck, loggiaTerrace, loggiaRail);

  // Festive Christmas wreath hanging inside the central loggia bay
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.14, 7, 14), wreathMat);
  wreath.position.set(0, baseH + 2.9, D * 0.5 + 1.25);
  g.add(wreath);

  // Grand double-flight stone staircase descending south (+Z) toward the vineyard terrace
  for (let i = 0; i < 4; i++) {
    const sy = baseH - 0.45 - i * 0.45;
    const sz = D * 0.5 + 2.25 + i * 0.55;
    const step = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.48, 0.62), stonePlinth);
    step.position.set(0, sy, sz);
    g.add(step);
  }

  // North park-side entrance portico (-Z)
  for (const cx of [-2.6, 0, 2.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.6, 10), sandstoneTrim);
    col.position.set(cx, baseH + 1.8, -D * 0.5 - 1.0);
    g.add(col);
  }
  const nCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.36, 1.8), sandstoneTrim);
  nCanopy.position.set(0, baseH + 3.8, -D * 0.5 - 0.75);
  g.add(nCanopy);

  // Palladian arched glowing windows across upper & lower floors (South, North, East, West)
  for (const side of [-1, 1]) {
    const wz = side * (D * 0.5 + 0.08);
    // Upper floor across entire width
    for (const wx of [-7.0, -4.0, -2.0, 0, 2.0, 4.0, 7.0]) {
      const extra = Math.abs(wx) > 5.5 ? side * 0.7 : 0;
      const isLit = (Math.abs(Math.round(wx)) + (side > 0 ? 1 : 0)) % 3 !== 0;
      addArchedWindow(g, wx, baseH + 5.7, wz + extra, 1.1, 2.3, side > 0 ? 0 : Math.PI, isLit ? winGlow : winDark, sandstoneTrim);
    }
    // Lower floor on side wings (and north center)
    for (const wx of [-7.0, 7.0]) {
      addArchedWindow(g, wx, baseH + 2.05, wz + side * 0.7, 1.1, 2.15, side > 0 ? 0 : Math.PI, winGlow, sandstoneTrim);
    }
    if (side < 0) {
      for (const wx of [-2.4, 0, 2.4]) {
        addArchedWindow(g, wx, baseH + 2.05, wz, 1.05, 2.15, Math.PI, winGlow, sandstoneTrim);
      }
    }
  }
  // East & West flank windows
  for (const side of [-1, 1]) {
    for (const wz of [-3.1, 0, 3.1]) {
      for (const wy of [baseH + 2.05, baseH + 5.7]) {
        addArchedWindow(g, side * (W * 0.5 + 0.08), wy, wz, 1.05, 2.1, side > 0 ? Math.PI / 2 : -Math.PI / 2, winGlow, sandstoneTrim);
      }
    }
  }

  // Shallow Italianate hipped terracotta roof + gentle snow blanket + rooftop parapet balustrades
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 2.7, 4), terracottaRoof);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.22, 1.0, 0.76);
  roof.position.set(0, baseH + bodyH + 1.65, 0);
  roof.castShadow = true;
  g.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(12.3, 1.0, 4), snowMat);
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.scale.set(1.22, 1.0, 0.76);
  roofSnow.position.set(0, baseH + bodyH + 2.55, 0);
  g.add(roofSnow);

  // Twin symmetrical Renaissance tall chimneys
  for (const chx of [-4.6, 4.6]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.2, 1.05), sandstoneTrim);
    ch.position.set(chx, baseH + bodyH + 2.4, -0.4);
    const chCap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 1.38), ivoryWall);
    chCap.position.set(chx, baseH + bodyH + 4.1, -0.4);
    g.add(ch, chCap);
  }

  return g;
}

/**
 * 5. Wooden Summer Pavilion / Pavilon Grébovka at GPS 50.0697091, 14.4456096 (`osm-b-28254109`).
 * Romantic 19th-century two-story timber garden pavilion on a rusticated stone base with
 * symmetrical side pergola wings, carved wooden framing, glowing café windows, slate hipped roofs,
 * small central cupola spire, and festive Christmas garland lights.
 */
export function createWoodenSummerPavilion(): THREE.Group {
  const g = new THREE.Group();

  const stoneBase = new THREE.MeshStandardMaterial({ color: 0x67635c, roughness: 0.92 });
  const ochreWood = new THREE.MeshStandardMaterial({ color: 0xc28a52, roughness: 0.82 });
  const darkWalnut = new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.86 });
  const slateRoof = new THREE.MeshStandardMaterial({ color: 0x4f6070, roughness: 0.74, metalness: 0.12 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x4a7d72, roughness: 0.45, metalness: 0.42 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa0b5cf, roughness: 0.92 });
  const cafeGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf96,
    emissive: 0xf4a43f,
    emissiveIntensity: 1.08,
    roughness: 0.3,
  });

  // Deep masonry ground terrace skirt
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(14.8, 5.8, 12.6), stoneBase);
  plinth.position.set(0, -1.9, 0.2);
  plinth.receiveShadow = true;
  g.add(plinth);

  // Central elevated romantic timber hall
  const hallW = 8.4;
  const hallD = 6.2;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(hallW, 5.4, hallD), ochreWood);
  hall.position.set(0, 1.0 + 2.7, -1.6);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  // Exterior dark walnut half-timber pilasters & cross-braces
  for (const fx of [-4.0, -2.0, 0, 2.0, 4.0]) {
    for (const fz of [-4.76, 1.56]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.5, 0.2), darkWalnut);
      beam.position.set(fx, 3.7, fz);
      g.add(beam);
    }
  }
  for (const by of [1.2, 3.65, 6.25]) {
    const hBeam = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.3, 0.24, hallD + 0.26), darkWalnut);
    hBeam.position.set(0, by, -1.6);
    g.add(hBeam);
  }

  // Warm illuminated conservatory café windows across central hall
  for (const wx of [-3.0, -1.0, 1.0, 3.0]) {
    for (const fz of [1.56, -4.76]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.9, 0.14), cafeGlow);
      win.position.set(wx, 2.45, fz);
      const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.45, 0.14), cafeGlow);
      upperWin.position.set(wx, 4.95, fz);
      g.add(win, upperWin);
    }
  }

  // Steep hipped slate roof + snow cap + central wooden spire cupola
  const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.4, 4), slateRoof);
  hallRoof.rotation.y = Math.PI / 4;
  hallRoof.scale.set(1.18, 1.0, 0.88);
  hallRoof.position.set(0, 8.05, -1.6);
  hallRoof.castShadow = true;
  const hallSnow = new THREE.Mesh(new THREE.ConeGeometry(6.86, 1.15, 4), snowMat);
  hallSnow.rotation.y = Math.PI / 4;
  hallSnow.scale.set(1.18, 1.0, 0.88);
  hallSnow.position.set(0, 9.25, -1.6);
  g.add(hallRoof, hallSnow);

  const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 1.45, 8), darkWalnut);
  cupBase.position.set(0, 10.1, -1.6);
  const cupGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.72, 8), cafeGlow);
  cupGlow.position.set(0, 10.1, -1.6);
  const cupSpire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.2, 8), copperMat);
  cupSpire.position.set(0, 11.85, -1.6);
  g.add(cupBase, cupGlow, cupSpire);

  // Symmetrical projecting wooden side pergola wings (U-shaped terrace framing!)
  for (const side of [-1, 1]) {
    const wingX = side * 5.6;
    // Covered open wooden arcade wings running toward +Z
    const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 9.6), slateRoof);
    wingRoof.position.set(wingX, 4.35, 1.4);
    const wingSnow = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.14, 9.64), snowMat);
    wingSnow.position.set(wingX, 4.54, 1.4);
    const wingRailing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 9.2), darkWalnut);
    wingRailing.position.set(wingX + side * 1.4, 1.44, 1.4);
    g.add(wingRoof, wingSnow, wingRailing);

    // Timber posts supporting each pergola wing
    for (const pz of [-2.8, 0, 2.8, 5.6]) {
      for (const pxOff of [-1.35, 1.35]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), darkWalnut);
        post.position.set(wingX + pxOff, 2.65, pz);
        post.castShadow = true;
        g.add(post);
      }
    }

    // Warm string-light dots glowing along inner terrace fascia
    for (const pz of [-2.0, -0.4, 1.2, 2.8, 4.4]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), cafeGlow);
      bulb.position.set(wingX - side * 1.35, 4.18, pz);
      g.add(bulb);
    }

    // End timber gazebo turrets flanking the U-court entrance
    const turret = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.4, 2.8), ochreWood);
    turret.position.set(wingX, 3.0, 5.6);
    const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 2.2, 4), slateRoof);
    turretRoof.rotation.y = Math.PI / 4;
    turretRoof.position.set(wingX, 6.2, 5.6);
    const turretSnow = new THREE.Mesh(new THREE.ConeGeometry(2.7, 0.85, 4), snowMat);
    turretSnow.rotation.y = Math.PI / 4;
    turretSnow.position.set(wingX, 6.95, 5.6);
    const tWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 2.9), cafeGlow);
    tWin.position.set(wingX, 3.0, 5.6);
    g.add(turret, turretRoof, turretSnow, tWin);
  }

  return g;
}

/**
 * 6. Football Stadium Ďolíček (Bohemians Praha 1905, Vršovice) at GPS 50.0668548, 14.4536831.
 * Covers real OSM grandstands `osm-b-49731033` (west main stand) and `osm-b-211776891` (north stand)
 * with a crisp mowed winter green-white pitch, 3D goals with nets, perimeter boards, 4 stands,
 * glass VIP/press box band, team dugouts, and 4 glowing floodlight pylons!
 */
export function createDolicekStadium(): THREE.Group {
  const g = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x626a73, roughness: 0.9 });
  const bohemiansGreen = new THREE.MeshStandardMaterial({ color: 0x1e6f40, roughness: 0.72 });
  const bohemiansWhite = new THREE.MeshStandardMaterial({ color: 0xebf0ed, roughness: 0.65 });
  const steelRoof = new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.56, metalness: 0.42 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa1b5cd, roughness: 0.92 });
  const seatGreen = new THREE.MeshStandardMaterial({ color: 0x24834b, roughness: 0.76 });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const vipGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xf4ad4e,
    emissiveIntensity: 1.05,
    roughness: 0.28,
  });
  const floodGlow = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });

  const pitchW = 22.0;
  const pitchL = 36.0;

  // Deep leveled retaining concrete base extending far below sloped Vršovice terrain (-6.5 m)
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(34.6, 6.8, 46.8), concreteMat);
  foundation.position.set(0, -3.4, 0);
  foundation.receiveShadow = true;
  g.add(foundation);

  // Outer pitch surround apron
  const apron = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.26, 40.6), bohemiansGreen);
  apron.position.set(0, 0.13, 0);
  apron.receiveShadow = true;
  g.add(apron);

  // Crisp mowed winter football pitch with white lines
  const pitchTex = createFootballPitchTexture();
  const pitchMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pitchTex,
    roughness: 0.86,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(pitchW, pitchL), pitchMat);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(0, 0.28, 0);
  pitch.receiveShadow = true;
  g.add(pitch);

  // Perimeter advertising boards (alternating Bohemians green & white)
  const boardSides: [number, number, number, number][] = [
    [-pitchW * 0.5 - 1.15, 0, 0.22, pitchL + 2.2],
    [pitchW * 0.5 + 1.15, 0, 0.22, pitchL + 2.2],
    [0, -pitchL * 0.5 - 1.15, pitchW + 2.2, 0.22],
    [0, pitchL * 0.5 + 1.15, pitchW + 2.2, 0.22],
  ];
  for (const [bx, bz, bw, bd] of boardSides) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.72, bd), bohemiansWhite);
    board.position.set(bx, 0.62, bz);
    g.add(board);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.26, bd + 0.04), bohemiansGreen);
    stripe.position.set(bx, 0.62, bz);
    g.add(stripe);
  }

  // Two detailed 3D football goals (North -Z and South +Z) with netted backs
  const goalW = 5.2;
  const goalH = 2.05;
  const goalD = 1.55;
  for (const endZ of [-1, 1]) {
    const gz = endZ * (pitchL * 0.5 - 1.3);
    const goalGroup = new THREE.Group();
    goalGroup.position.set(0, 0.28, gz);

    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, goalH, 6), bohemiansWhite);
    postL.position.set(-goalW * 0.5, goalH * 0.5, 0);
    const postR = postL.clone();
    postR.position.x = goalW * 0.5;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, goalW + 0.16, 6), bohemiansWhite);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, goalH, 0);

    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(goalW, goalH), netMat);
    backNet.position.set(0, goalH * 0.5, endZ * goalD);
    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(goalW, goalD), netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(0, goalH, endZ * goalD * 0.5);
    const sideNetL = new THREE.Mesh(new THREE.PlaneGeometry(goalD, goalH), netMat);
    sideNetL.rotation.y = Math.PI / 2;
    sideNetL.position.set(-goalW * 0.5, goalH * 0.5, endZ * goalD * 0.5);
    const sideNetR = sideNetL.clone();
    sideNetR.position.x = goalW * 0.5;

    goalGroup.add(postL, postR, bar, backNet, topNet, sideNetL, sideNetR);
    g.add(goalGroup);
  }

  // Team dugouts on the west touchline
  for (const dz of [-4.2, 4.2]) {
    const dugout = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 3.8), steelRoof);
    dugout.position.set(-pitchW * 0.5 - 1.55, 0.94, dz);
    const dugBench = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 3.5), seatGreen);
    dugBench.position.set(-pitchW * 0.5 - 1.45, 0.52, dz);
    g.add(dugout, dugBench);
  }

  // Helper to build a tiered grandstand along local X or Z
  const addStand = (
    cx: number,
    cz: number,
    length: number,
    depth: number,
    tiers: number,
    rotY: number,
    covered: boolean,
    vipBox = false,
  ) => {
    const sg = new THREE.Group();
    sg.position.set(cx, 0.25, cz);
    sg.rotation.y = rotY;

    // Concrete backing wall facing outward (-Z in local stand coords)
    const wallH = tiers * 1.15 + (covered ? 2.4 : 0.7);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(length, wallH, 1.0), concreteMat);
    backWall.position.set(0, wallH * 0.5, -depth * 0.5 + 0.5);
    backWall.castShadow = true;
    sg.add(backWall);

    // Stepped seating tiers facing pitch (+Z)
    for (let t = 0; t < tiers; t++) {
      const th = (t + 1) * 1.05;
      const td = (depth - 0.8) / tiers;
      const tz = depth * 0.5 - t * td - td * 0.5;
      const riser = new THREE.Mesh(new THREE.BoxGeometry(length - 0.2, th, td + 0.1), t % 2 === 0 ? seatGreen : bohemiansWhite);
      riser.position.set(0, th * 0.5, tz);
      sg.add(riser);
    }

    // Glowing VIP / press skybox band at top of main grandstand
    if (vipBox) {
      const vip = new THREE.Mesh(new THREE.BoxGeometry(length * 0.72, 1.45, 1.6), vipGlow);
      vip.position.set(0, tiers * 1.05 + 0.9, -depth * 0.5 + 1.3);
      sg.add(vip);
    }

    if (covered) {
      const canopyY = tiers * 1.15 + 2.35;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 0.8, 0.36, depth + 1.8), steelRoof);
      roof.position.set(0, canopyY, 0.6);
      roof.rotation.x = -0.08;
      roof.castShadow = true;
      const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(length + 0.7, 0.16, depth + 1.6), snowMat);
      roofSnow.position.set(0, canopyY + 0.24, 0.6);
      roofSnow.rotation.x = -0.08;
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(length + 0.86, 0.52, 0.18), bohemiansGreen);
      fascia.position.set(0, canopyY + 0.18, depth * 0.5 + 1.48);
      const fasciaStripe = new THREE.Mesh(new THREE.BoxGeometry(length + 0.88, 0.16, 0.2), bohemiansWhite);
      fasciaStripe.position.set(0, canopyY + 0.18, depth * 0.5 + 1.5);
      sg.add(roof, roofSnow, fascia, fasciaStripe);
    }

    g.add(sg);
  };

  // West main grandstand (`osm-b-49731033`) with VIP glass box & cantilevered canopy
  addStand(-14.6, 0, 41.0, 5.4, 5, Math.PI / 2, true, true);
  // North covered fan terrace ("kotel", `osm-b-211776891`)
  addStand(0, -20.8, 28.0, 5.0, 4, 0, true, false);
  // East slim "la bombonera" stand
  addStand(14.4, 0, 38.0, 4.0, 3, -Math.PI / 2, false, false);
  // South low terrace closing the Ďolíček bowl
  addStand(0, 20.6, 26.0, 3.8, 2, Math.PI, false, false);

  // 4 iconic tall steel stadium floodlight pylons casting crisp winter light over the pitch!
  const pylonCoords: [number, number][] = [
    [-16.0, -22.2],
    [16.0, -22.2],
    [-16.0, 22.2],
    [16.0, 22.2],
  ];
  for (const [px, pz] of pylonCoords) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 16.5, 6), steelRoof);
    mast.position.set(px, 8.25, pz);
    const head = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.48), steelRoof);
    head.position.set(px, 16.9, pz);
    head.lookAt(0, 0.5, 0);
    const lamps = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 0.54), floodGlow);
    lamps.position.set(px, 16.9, pz);
    lamps.lookAt(0, 0.5, 0);
    g.add(mast, head, lamps);
  }

  return g;
}

/* -------------------------------------------------------------------------- */
/*  Additional Vršovice & Grébovka bespoke landmarks (Batch 2: 7 structures)  */
/* -------------------------------------------------------------------------- */

/** High-contrast crisp procedural raw concrete wall texture with formwork seams and tie holes. */
function createConcreteWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural board-formed shading variation
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(20,24,28,0.06)';
    ctx.fillRect(0, y, 512, 64);
    ctx.strokeStyle = 'rgba(42,46,52,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x < 512; x += 128) {
    ctx.strokeStyle = 'rgba(42,46,52,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Formwork tie-rod holes
  ctx.fillStyle = 'rgba(34,38,44,0.52)';
  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 128) {
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.arc(x + 64, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Giant crisp Bitcoin (₿) mural painted across the entire windowless Grébovka-facing concrete wall. */
function createBitcoinWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base exposed concrete panel backdrop matching the other 3 walls
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(18,22,26,0.05)';
    ctx.fillRect(0, y, 512, 64);
    ctx.strokeStyle = 'rgba(42,46,52,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Subtle dark painted halo so the giant orange Bitcoin emblem pops dramatically in twilight
  const halo = ctx.createRadialGradient(256, 256, 150, 256, 256, 240);
  halo.addColorStop(0, 'rgba(247, 147, 26, 0.32)');
  halo.addColorStop(1, 'rgba(247, 147, 26, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 512);

  // Iconic giant Bitcoin orange disc filling almost the entire wall
  ctx.fillStyle = '#f7931a';
  ctx.beginPath();
  ctx.arc(256, 256, 206, 0, Math.PI * 2);
  ctx.fill();

  // Crisp subtle white inner rim ring
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 190, 0, Math.PI * 2);
  ctx.stroke();

  // Authentic tilted white ₿ symbol
  ctx.save();
  ctx.translate(256, 262);
  ctx.rotate(0.24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 285px "DejaVu Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('₿', 0, 4);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Illuminated text marquee texture helper for crisp Czech building signs. */
function createBannerSignTexture(
  bgHex: string,
  text: string,
  textHex: string,
  stripeHex?: string,
  subText?: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);

  if (stripeHex) {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 112, 512, 16);
  }

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (subText) {
    ctx.font = 'bold 46px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText(text, 256, 48);
    ctx.font = 'bold 28px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText(subText, 256, 90);
  } else {
    ctx.font = 'bold 54px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText(text, 256, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Illuminated gas station totem price sign (`95`, `DIESEL`, `E85`). */
function createFuelTotemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b2029';
  ctx.fillRect(0, 0, 160, 384);
  ctx.fillStyle = '#cf2a2f';
  ctx.fillRect(0, 0, 160, 82);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FUEL', 80, 54);

  const rows: [string, string, string][] = [
    ['95', '35.90', '#38e86b'],
    ['DIESEL', '36.50', '#ffd24d'],
    ['98+', '39.90', '#63d2ff'],
  ];
  rows.forEach(([label, price, color], i) => {
    const y = 126 + i * 84;
    ctx.fillStyle = '#252c38';
    ctx.fillRect(10, y - 28, 140, 68);
    ctx.fillStyle = '#dce4ee';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 18, y);
    ctx.fillStyle = color;
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(price, 142, y + 26);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 7. Gas Station (Benzínka) at GPS 50.0666141, 14.4456405 (`osm-b-49728052`, 14.2 × 7.7 m).
 * Modern Prague twilight petrol station with bright glowing canopy, steel columns, 3 pump islands,
 * price totem pylon, and warm-lit glass convenience shop kiosk.
 */
export function createGasStation(): THREE.Group {
  const g = new THREE.Group();

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x3a404a, roughness: 0.9 });
  const canopyWhite = new THREE.MeshStandardMaterial({ color: 0xedf1f5, roughness: 0.48, metalness: 0.14 });
  const brandRed = new THREE.MeshStandardMaterial({ color: 0xcf292e, roughness: 0.42, metalness: 0.18 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x5f6875, roughness: 0.46, metalness: 0.58 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa2b6ce, roughness: 0.92 });
  const ceilGlow = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  const shopGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4ab,
    emissive: 0xffc068,
    emissiveIntensity: 1.08,
    roughness: 0.25,
  });

  // Concrete forecourt slab extending below sloped street level
  const apron = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.8, 8.6), asphaltMat);
  apron.position.set(0, -1.3, 0);
  apron.receiveShadow = true;
  g.add(apron);

  // Rear convenience shop kiosk (+X end)
  const shop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.3, 6.4), canopyWhite);
  shop.position.set(4.8, 1.75, 0);
  shop.castShadow = true;
  const shopStripe = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.45, 6.52), brandRed);
  shopStripe.position.set(4.8, 3.25, 0);
  const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 5.2), shopGlow);
  shopGlass.position.set(2.58, 1.32, 0);
  const shopSnow = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.14, 6.1), snowMat);
  shopSnow.position.set(4.8, 3.55, 0);
  g.add(shop, shopStripe, shopGlass, shopSnow);

  // Soaring illuminated canopy over fuel pumps
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.65, 7.6), canopyWhite);
  canopy.position.set(-2.2, 4.55, 0);
  canopy.castShadow = true;
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(9.72, 0.28, 7.72), brandRed);
  canopyTrim.position.set(-2.2, 4.78, 0);
  const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.8), ceilGlow);
  canopyGlow.position.set(-2.2, 4.21, 0);
  const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 7.2), snowMat);
  canopySnow.position.set(-2.2, 4.98, 0);
  g.add(canopy, canopyTrim, canopyGlow, canopySnow);

  // 4 steel canopy support columns
  for (const cx of [-5.6, 1.2]) {
    for (const cz of [-2.4, 2.4]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.3, 10), steelMat);
      col.position.set(cx, 2.15, cz);
      col.castShadow = true;
      g.add(col);
    }
  }

  // 3 fuel dispenser islands with modern dual-hose pumps
  for (const ix of [-4.6, -2.2, 0.2]) {
    const island = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 4.2), steelMat);
    island.position.set(ix, 0.18, 0);
    g.add(island);
    for (const pz of [-1.25, 1.25]) {
      const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.72), canopyWhite);
      pumpBody.position.set(ix, 1.05, pz);
      const pumpTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.76), brandRed);
      pumpTop.position.set(ix, 1.9, pz);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.4), shopGlow);
      screen.position.set(ix, 1.48, pz);
      g.add(pumpBody, pumpTop, screen);
    }
  }

  // Illuminated price totem sign standing at the street corner
  const totemTex = createFuelTotemTexture();
  const totemMat = new THREE.MeshBasicMaterial({ map: totemTex });
  const totem = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.4, 0.38), [steelMat, steelMat, steelMat, steelMat, totemMat, totemMat]);
  totem.position.set(-7.1, 2.2, 3.4);
  g.add(totem);

  return g;
}

/**
 * 8. Single-Story Car Wash (Myčka aut) at GPS 50.0666874, 14.4453385 (`osm-b-49728053`, 4.5 × 2.3 m).
 * Crisp drive-through Czech wash bay with illuminated MYČKA sign, blue gantry brushes, and wet apron.
 */
export function createCarWash(): THREE.Group {
  const g = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9dfe6, roughness: 0.76 });
  const blueTrim = new THREE.MeshStandardMaterial({ color: 0x206fa8, roughness: 0.42, metalness: 0.25 });
  const brushBlue = new THREE.MeshStandardMaterial({ color: 0x2a8cd1, roughness: 0.92 });
  const darkTunnel = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.88 });
  const concreteBase = new THREE.MeshStandardMaterial({ color: 0x4b535e, roughness: 0.7 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const ledGlow = new THREE.MeshStandardMaterial({
    color: 0xd9f6ff,
    emissive: 0x56c8f5,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  // Wet concrete driveway plinth
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.0, 4.4), concreteBase);
  slab.position.set(0, -0.92, 0);
  slab.receiveShadow = true;
  g.add(slab);

  // Two side walls forming an open drive-through single-story bay along local X
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.46), wallMat);
    wall.position.set(0, 1.65, side * 1.72);
    wall.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.36, 0.5), blueTrim);
    stripe.position.set(0, 2.65, side * 1.72);
    g.add(wall, stripe);
  }

  // Flat roof slab with light winter snow & rooftop blower unit
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.42, 4.05), wallMat);
  roof.position.set(0, 3.4, 0);
  roof.castShadow = true;
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 3.65), snowMat);
  roofSnow.position.set(0, 3.66, 0);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 1.1), blueTrim);
  vent.position.set(0.6, 3.85, 0);
  g.add(roof, roofSnow, vent);

  // Dark recessed wash bay interior backdrop + spinning blue cylindrical brushes
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 3.0), darkTunnel);
  bayFloor.position.set(0, 0.12, 0);
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.1, 0.25), ledGlow);
  ledStrip.position.set(0, 3.12, 0);
  g.add(bayFloor, ledStrip);

  for (const bz of [-0.88, 0.88]) {
    const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 10), brushBlue);
    brush.position.set(0, 1.45, bz);
    g.add(brush);
  }
  const topBrush = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.1, 10), brushBlue);
  topBrush.rotation.x = Math.PI / 2;
  topBrush.position.set(0.4, 2.38, 0);
  g.add(topBrush);

  // Crisp glowing MYČKA signs above both drive-through entrances (+X and -X)
  const signTex = createBannerSignTexture('#165a8a', 'MYČKA', '#f0fbff', '#56c8f5');
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  for (const sx of [-1, 1]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.72), signMat);
    sign.position.set(sx * 2.94, 3.22, 0);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(sign);
  }

  return g;
}

/**
 * 9. Nemocnice Vršovice at GPS 50.0677717, 14.4478364 (`osm-b-332114426`, T-shaped 38.4 × 18.8 m).
 * Clean clinical white/sage hospital wings matching the real 27-point OSM footprint,
 * projecting south entrance wing with red medical cross, ambulance canopy, and lit ward windows.
 */
export function createVrsoviceHospital(): THREE.Group {
  const g = new THREE.Group();

  // Photo 120544: light cool-gray Penta Hospitals wing + terracotta brick stairwell wing w/ white glass-block tower
  const lightGray = new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.86 });
  const trimBand = new THREE.MeshStandardMaterial({ color: 0x8e959c, roughness: 0.82 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x5d646b, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x626971, roughness: 0.86 });
  const brickTex = createTerracottaBrickTexture();
  // Untinted canvas texture so terracotta orange brick stays bright and warm under night lighting
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.84 });
  const glassBlockTex = createGlassBlockTexture();
  const glassBlockMat = new THREE.MeshStandardMaterial({
    map: glassBlockTex,
    roughness: 0.36,
    metalness: 0.12,
    emissive: 0xdfe8ef,
    emissiveIntensity: 0.18,
  });
  const soffitYellow = new THREE.MeshStandardMaterial({ color: 0xe3ca70, roughness: 0.74 });
  const balconyOrange = new THREE.MeshStandardMaterial({ color: 0xe07b39, roughness: 0.72 });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.56 });
  const winPaneMat = new THREE.MeshStandardMaterial({ color: 0x3b4855, roughness: 0.28, metalness: 0.35 });
  const winWarm = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: 0xf4b45c,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });

  const H = 12.2;

  // Deep plinth skirt matching exact T-footprint (main E–W wing + projecting S wing)
  const mainBase = new THREE.Mesh(new THREE.BoxGeometry(38.6, 5.2, 6.6), plinthMat);
  mainBase.position.set(0, -1.3, -6.3);
  const southBase = new THREE.Mesh(new THREE.BoxGeometry(8.1, 5.2, 12.8), plinthMat);
  southBase.position.set(1.55, -1.3, 3.1);
  g.add(mainBase, southBase);

  // West & center light cool-gray hospital wing (`x: -19.2..+5.5`, `z: -9.4..-3.2`)
  const westWing = new THREE.Mesh(new THREE.BoxGeometry(24.7, H, 6.2), lightGray);
  westWing.position.set(-6.85, 1.3 + H * 0.5, -6.3);
  westWing.castShadow = true;
  westWing.receiveShadow = true;
  g.add(westWing);

  // Projecting south light cool-gray wing (`x: -2.3..+5.4`, `z: -3.2..+9.5`) — visible center-back in photo 120544!
  const southWing = new THREE.Mesh(new THREE.BoxGeometry(7.7, H + 0.2, 12.5), lightGray);
  southWing.position.set(1.55, 1.3 + (H + 0.2) * 0.5, 3.15);
  southWing.castShadow = true;
  southWing.receiveShadow = true;
  g.add(southWing);

  // Clean horizontal recessed gray trim bands & shallow roof parapet on light-gray wings
  for (const by of [4.2, 7.2, 10.2, 13.45]) {
    const mat = by > 13 ? roofMat : trimBand;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(24.95, by > 13 ? 0.36 : 0.24, 6.42), mat);
    b1.position.set(-6.85, by, -6.3);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(7.96, by > 13 ? 0.36 : 0.24, 12.75), mat);
    b2.position.set(1.55, by, 3.15);
    g.add(b1, b2);
  }
  const hipCap = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.45, 4), roofMat);
  hipCap.rotation.y = Math.PI / 4;
  hipCap.position.set(1.55, 14.3, 6.2);
  g.add(hipCap);

  // Subtle horizontal "Penta Hospitals" sign raised clearly above the courtyard tree canopy
  const pentaTex = makeFacadeSignTexture('Penta Hospitals', '#e5ebf0', '#1f443a', '#7d928e', 512, 86, 44);
  const pentaMat = new THREE.MeshBasicMaterial({ map: pentaTex });
  const pentaEast = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.0), pentaMat);
  pentaEast.rotation.y = Math.PI / 2;
  pentaEast.position.set(5.46, 10.65, 3.15);
  const pentaSouth = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.92), pentaMat);
  pentaSouth.position.set(1.55, 10.35, 9.46);
  g.add(pentaEast, pentaSouth);

  // Neat regular square white-framed windows on light-gray wings
  const winGeo = new THREE.BoxGeometry(1.18, 1.38, 0.14);
  const frameGeo = new THREE.BoxGeometry(1.36, 1.56, 0.1);
  for (let f = 0; f < 4; f++) {
    const wy = 2.85 + f * 3.0;
    for (let xi = -17.5; xi <= 3.8; xi += 2.8) {
      for (const side of [-1, 1]) {
        if (side > 0 && xi > -3.0) continue;
        const paneMat = (f * 3 + Math.abs(Math.round(xi))) % 5 === 0 ? winWarm : winPaneMat;
        const fm = new THREE.Mesh(frameGeo, winFrameMat);
        fm.position.set(xi, wy, -6.3 + side * 3.12);
        const wm = new THREE.Mesh(winGeo, paneMat);
        wm.position.set(xi, wy, -6.3 + side * 3.14);
        g.add(fm, wm);
      }
    }
    // West end wall facing the park (`x = -19.2`)
    for (const wz of [-7.8, -4.8]) {
      const paneMat = (f + Math.abs(Math.round(wz))) % 4 === 0 ? winWarm : winPaneMat;
      const fm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 1.3), winFrameMat);
      fm.position.set(-19.22, wy, wz);
      const wm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 1.12), paneMat);
      wm.position.set(-19.25, wy, wz);
      g.add(fm, wm);
    }
    // South end wall of projecting south wing facing U Vršovického nádraží (`z = +9.44`)
    for (const wx of [-0.4, 1.55, 3.5]) {
      const paneMat = (f * 2 + Math.abs(Math.round(wx * 2))) % 5 === 0 ? winWarm : winPaneMat;
      const fm = new THREE.Mesh(frameGeo, winFrameMat);
      fm.position.set(wx, wy, 9.42);
      const wm = new THREE.Mesh(winGeo, paneMat);
      wm.position.set(wx, wy, 9.45);
      g.add(fm, wm);
    }
  }
  const sWinGeo = new THREE.BoxGeometry(0.14, 1.32, 1.12);
  const sFrameGeo = new THREE.BoxGeometry(0.1, 1.5, 1.3);
  for (let f = 0; f < 4; f++) {
    const wy = 2.85 + f * 3.0;
    for (const wz of [-0.6, 2.0, 4.6, 7.2]) {
      for (const side of [-1, 1]) {
        if (side > 0 && f === 2 && (wz === 2.0 || wz === 4.6)) continue; // keep Penta sign clear
        const paneMat = (f + Math.round(wz)) % 5 === 0 ? winWarm : winPaneMat;
        const fm = new THREE.Mesh(sFrameGeo, winFrameMat);
        fm.position.set(1.55 + side * 3.87, wy, wz);
        const wm = new THREE.Mesh(sWinGeo, paneMat);
        wm.position.set(1.55 + side * 3.9, wy, wz);
        g.add(fm, wm);
      }
    }
  }

  // East Wing (`x: +5.5..+19.1`, `z: -9.4..-3.2`) — RIGHT SIDE of photo 120544!
  // Warm terracotta-orange brick building with huge translucent white glass-block stairwell wall
  // and cantilevered flat roof overhang with warm yellow soffit!
  const brickLen = 13.6;
  const brickD = 6.2;
  const brickH = 12.6;
  const brickCenterX = 5.5 + brickLen * 0.5;
  const brickBody = new THREE.Mesh(new THREE.BoxGeometry(brickLen, brickH, brickD), brickMat);
  brickBody.position.set(brickCenterX, 1.3 + brickH * 0.5, -6.3);
  brickBody.castShadow = true;
  brickBody.receiveShadow = true;
  g.add(brickBody);

  // Full-height white glass-block (`luxfery`) stairwell grid wrapping the north-east corner facing camera!
  const luxEast = new THREE.Mesh(new THREE.BoxGeometry(0.18, brickH - 0.8, 2.55), glassBlockMat);
  luxEast.position.set(19.14, 1.3 + (brickH - 0.8) * 0.5 + 0.2, -8.12);
  const luxNorth = new THREE.Mesh(new THREE.BoxGeometry(2.8, brickH - 0.8, 0.18), glassBlockMat);
  luxNorth.position.set(17.75, 1.3 + (brickH - 0.8) * 0.5 + 0.2, -9.44);
  g.add(luxEast, luxNorth);

  // Cantilevered flat overhang roof with signature warm yellow soffit underside (photo 120544!)
  const overhangCap = new THREE.Mesh(new THREE.BoxGeometry(brickLen + 1.4, 0.36, brickD + 1.6), roofMat);
  overhangCap.position.set(brickCenterX + 0.25, 1.3 + brickH + 0.36, -6.3);
  const overhangSoffit = new THREE.Mesh(new THREE.BoxGeometry(brickLen + 1.35, 0.18, brickD + 1.55), soffitYellow);
  overhangSoffit.position.set(brickCenterX + 0.25, 1.3 + brickH + 0.1, -6.3);
  g.add(overhangCap, overhangSoffit);

  // Open courtyard-facing balconies with warm orange railing trim + glazed bays on south face of brick wing
  for (let f = 0; f < 3; f++) {
    const by = 4.0 + f * 3.1;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.2, 1.05), trimBand);
    slab.position.set(11.8, by, -2.75);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.82, 0.14), balconyOrange);
    rail.position.set(11.8, by + 0.5, -2.28);
    g.add(slab, rail);
  }
  // Regular windows on north wall (toward park), south balcony wall, and east brick face (toward U Vršovického nádraží)
  for (let f = 0; f < 4; f++) {
    const wy = 2.85 + f * 3.05;
    for (const bx of [7.2, 9.8, 12.4, 15.0]) {
      // North park-facing wall (keeps NE glass-block strip at x=16.35..19.15 untouched)
      const nPane = (f * 3 + Math.round(bx)) % 4 === 0 ? winWarm : winPaneMat;
      const nFm = new THREE.Mesh(frameGeo, winFrameMat);
      nFm.position.set(bx, wy, -9.42);
      const nWm = new THREE.Mesh(winGeo, nPane);
      nWm.position.set(bx, wy, -9.45);
      g.add(nFm, nWm);

      // South courtyard balcony window/door bays
      const sPane = (f * 2 + Math.round(bx)) % 5 === 0 ? winWarm : winPaneMat;
      const sFm = new THREE.Mesh(frameGeo, winFrameMat);
      sFm.position.set(bx, wy, -3.18);
      const sWm = new THREE.Mesh(winGeo, sPane);
      sWm.position.set(bx, wy, -3.15);
      g.add(sFm, sWm);
    }
    // East brick end wall facing U Vršovického nádraží (south of the glass-block stairwell tower)
    for (const bz of [-5.2]) {
      const ePane = f % 2 === 0 ? winWarm : winPaneMat;
      const eFm = new THREE.Mesh(sFrameGeo, winFrameMat);
      eFm.position.set(19.12, wy, bz);
      const eWm = new THREE.Mesh(sWinGeo, ePane);
      eWm.position.set(19.15, wy, bz);
      g.add(eFm, eWm);
    }
  }

  // Low courtyard gate/signpost near SE corner of brick wing matching photo 120544
  const entryPost1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), brickMat);
  entryPost1.position.set(18.8, 1.1, -2.6);
  const infoSign = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.1), winFrameMat);
  infoSign.position.set(19.35, 1.25, -2.55);
  g.add(entryPost1, infoSign);

  return g;
}

/**
 * 10. Two-Story Minimalist Concrete Cube with giant Bitcoin (₿) mural at GPS 50.0681327, 14.4490637 (`osm-b-49728108`).
 * Local +Z faces Grébovka (`dot = +0.812`): ZERO windows on +Z and giant orange Bitcoin logo covering the entire wall!
 * Sparse asymmetric modern steel-framed windows decorate the other 3 concrete facades.
 */
export function createBitcoinConcreteCube(): THREE.Group {
  const g = new THREE.Group();

  const concreteTex = createConcreteWallTexture();
  const btcTex = createBitcoinWallTexture();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: concreteTex, roughness: 0.88, metalness: 0.04 });
  const btcWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: btcTex,
    emissive: 0xf7931a,
    emissiveMap: btcTex,
    emissiveIntensity: 0.24,
    roughness: 0.8,
  });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.48, metalness: 0.58 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x565b62, roughness: 0.94 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa0b5cf, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf9a,
    emissive: 0xf4a842,
    emissiveIntensity: 0.95,
    roughness: 0.26,
  });

  const W = 6.2; // X width
  const H = 6.4; // exact 2-story height (2 × 3.2 m)
  const D = 6.8; // Z depth

  // Deep concrete plinth skirt extending below hill slope
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 2.6, D + 0.16), plinthMat);
  plinth.position.set(0, -1.2, 0);
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main 2-story raw concrete cube — +Z (material index 4!) is the windowless Bitcoin mural wall facing Grébovka!
  const materials = [
    concreteMat, // +X
    concreteMat, // -X
    concreteMat, // +Y (roof base)
    concreteMat, // -Y
    btcWallMat,  // +Z (faces Grébovka — NO windows, giant Bitcoin ₿ logo!)
    concreteMat, // -Z
  ];
  const cube = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), materials);
  cube.position.set(0, H * 0.5, 0);
  cube.castShadow = true;
  cube.receiveShadow = true;
  g.add(cube);

  // Subtle architectural LED wall-wash bar illuminating the giant Bitcoin mural from above
  const washBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.35), darkSteel);
  washBar.position.set(0, H + 0.04, D * 0.5 + 0.18);
  const washLight = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.06, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xffe0ad }),
  );
  washLight.position.set(0, H - 0.04, D * 0.5 + 0.2);
  g.add(washBar, washLight);

  // Flat parapet coping & fresh winter snow cap
  const coping = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, 0.28, D + 0.24), darkSteel);
  coping.position.set(0, H + 0.14, 0);
  const snow = new THREE.Mesh(new THREE.BoxGeometry(W - 0.3, 0.18, D - 0.3), snowMat);
  snow.position.set(0, H + 0.32, 0);
  g.add(coping, snow);

  // Helper for minimalist steel-framed glowing windows (NEVER called on +Z!)
  const addCubeWin = (x: number, y: number, z: number, w: number, h: number, rotY: number) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.14), darkSteel);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), winGlow);
    wg.add(frame, glass);
    g.add(wg);
  };

  // Sparse deliberate windows on -Z (rear street side) + steel entrance door
  addCubeWin(-1.4, 4.7, -D * 0.5 - 0.05, 1.5, 1.25, Math.PI);
  addCubeWin(1.5, 4.7, -D * 0.5 - 0.05, 1.0, 1.25, Math.PI);
  addCubeWin(1.5, 2.0, -D * 0.5 - 0.05, 1.35, 1.2, Math.PI);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.25, 0.18), darkSteel);
  door.position.set(-1.35, 1.12, -D * 0.5 - 0.05);
  g.add(door);

  // Sparse deliberate windows on +X side
  addCubeWin(W * 0.5 + 0.05, 4.7, -1.3, 1.6, 1.25, Math.PI / 2);
  addCubeWin(W * 0.5 + 0.05, 2.0, 1.2, 1.3, 1.25, Math.PI / 2);

  // Sparse deliberate windows on -X side
  addCubeWin(-W * 0.5 - 0.05, 4.7, 0.8, 1.55, 1.25, -Math.PI / 2);
  addCubeWin(-W * 0.5 - 0.05, 2.0, -1.4, 1.15, 1.15, -Math.PI / 2);

  return g;
}

/**
 * 11. Dolní Landhauska at GPS 50.0684442, 14.4473573 (`osm-b-28254250`, 8.5 × 6.7 m).
 * Charming smaller 3-story Barvitius neo-Renaissance villa in lower Grébovka matching Gröbeho vila:
 * cream-ochre stucco, rusticated stone base, sandstone pilasters, 3 floors of arched glowing windows,
 * gilded "MG" pediment emblem, hipped terracotta roof with snow, and twin chimneys.
 */
export function createDolniLandhauska(): THREE.Group {
  const g = new THREE.Group();

  const creamWall = new THREE.MeshStandardMaterial({ color: 0xebd9b8, roughness: 0.84 });
  const sandstoneTrim = new THREE.MeshStandardMaterial({ color: 0xd6c39e, roughness: 0.8 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x62605c, roughness: 0.92 });
  const terracottaRoof = new THREE.MeshStandardMaterial({ color: 0x9c4c37, roughness: 0.74 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x9fb3cc, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdfb252, roughness: 0.34, metalness: 0.72 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xf4a846,
    emissiveIntensity: 0.96,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263448, roughness: 0.24, metalness: 0.42 });

  const W = 8.4;
  const D = 6.7;
  const H = 8.4; // 3 charming historic stories (2.8 m each)

  // Deep rusticated stone basement plinth extending down Grébovka slope
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 4.2, D + 0.4), plinthMat);
  plinth.position.set(0, -1.6, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  g.add(plinth);

  // Main 3-story neo-Renaissance stucco body
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), creamWall);
  body.position.set(0, 0.5 + H * 0.5, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Sandstone corner pilasters & horizontal string courses separating all 3 stories
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, H + 0.1, 0.46), sandstoneTrim);
      pil.position.set(sx * (W * 0.5 - 0.12), 0.5 + H * 0.5, sz * (D * 0.5 - 0.12));
      g.add(pil);
    }
  }
  for (const by of [3.2, 6.0, 8.9]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(W + 0.48, by > 8.5 ? 0.42 : 0.24, D + 0.48), sandstoneTrim);
    band.position.set(0, by, 0);
    g.add(band);
  }

  // Front entrance steps & arched doorway (+Z)
  const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 1.15), plinthMat);
  step.position.set(0, 0.22, D * 0.5 + 0.48);
  g.add(step);
  addArchedWindow(g, 0, 1.75, D * 0.5 + 0.08, 1.15, 2.25, 0, winGlow, sandstoneTrim);

  // 3 stories of arched Palladian windows across front (+Z), back (-Z), and flanks (±X)
  const floorYs = [1.85, 4.65, 7.4];
  for (let fi = 0; fi < floorYs.length; fi++) {
    const wy = floorYs[fi];
    for (const side of [-1, 1]) {
      for (const wx of [-2.4, 0, 2.4]) {
        if (side > 0 && fi === 0 && wx === 0) continue; // doorway already placed
        const isLit = (fi * 3 + Math.abs(Math.round(wx)) + (side > 0 ? 1 : 0)) % 3 !== 0;
        addArchedWindow(g, wx, wy, side * (D * 0.5 + 0.07), 0.88, 1.65, side > 0 ? 0 : Math.PI, isLit ? winGlow : winDark, sandstoneTrim);
      }
      for (const wz of [-1.7, 1.7]) {
        const isLit = (fi + Math.round(wz) + 2) % 2 === 0;
        addArchedWindow(g, side * (W * 0.5 + 0.07), wy, wz, 0.86, 1.65, side > 0 ? Math.PI / 2 : -Math.PI / 2, isLit ? winGlow : winDark, sandstoneTrim);
      }
    }
  }

  // Historic gilded "MG" Moritz Gröbe medallion on front eaves frieze
  const mgDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), goldMat);
  mgDisc.rotation.x = Math.PI / 2;
  mgDisc.position.set(0, 8.65, D * 0.5 + 0.18);
  g.add(mgDisc);

  // Hipped terracotta roof + snow cap + twin brick chimneys
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.65, 4), terracottaRoof);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.12, 1.0, 0.9);
  roof.position.set(0, 10.35, 0);
  roof.castShadow = true;
  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(6.26, 0.95, 4), snowMat);
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.scale.set(1.12, 1.0, 0.9);
  roofSnow.position.set(0, 11.25, 0);
  g.add(roof, roofSnow);

  for (const chx of [-2.0, 2.0]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.1, 0.75), sandstoneTrim);
    ch.position.set(chx, 10.9, -0.5);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.95), creamWall);
    cap.position.set(chx, 12.0, -0.5);
    g.add(ch, cap);
  }

  return g;
}

/**
 * 12. Grotta Artificial Cave at GPS 50.0700879, 14.4433112 (`osm-b-341324473`, 6.9 × 8.6 m).
 * Romantic mossy cement/limestone stalactite rock massif with dramatic glowing cavern arch,
 * hanging icicles & stalactites, upper viewing terrace balustrade, side rock stairs, and Triton fountain pool!
 */
export function createGrottaCave(): THREE.Group {
  const g = new THREE.Group();

  const rockLight = new THREE.MeshStandardMaterial({ color: 0x7b756b, roughness: 0.96, flatShading: true });
  const rockMid = new THREE.MeshStandardMaterial({ color: 0x5c5851, roughness: 0.98, flatShading: true });
  const rockDark = new THREE.MeshStandardMaterial({ color: 0x3b3834, roughness: 0.99, flatShading: true });
  const stoneTrim = new THREE.MeshStandardMaterial({ color: 0x8b8478, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b9d1, roughness: 0.92 });
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xb9daf2, roughness: 0.22, metalness: 0.18, transparent: true, opacity: 0.86 });
  const caveGlow = new THREE.MeshStandardMaterial({
    color: 0xffd07a,
    emissive: 0xf49830,
    emissiveIntensity: 1.35,
    roughness: 0.5,
  });

  // Sculptural rocky mound built from layered craggy polyhedra (anchored deep into Grébovka hilltop!)
  const rockMasses: [number, number, number, number, number, number, THREE.Material][] = [
    [0, 1.4, -1.0, 4.4, 3.6, 3.8, rockMid],
    [-2.8, 1.8, -0.4, 2.8, 4.1, 3.2, rockLight],
    [2.7, 1.7, -0.3, 2.9, 3.9, 3.3, rockLight],
    [-1.8, 4.2, -1.4, 2.6, 2.8, 2.6, rockMid],
    [1.8, 4.0, -1.5, 2.5, 2.9, 2.5, rockMid],
    [0, 4.6, -2.0, 3.2, 2.6, 2.4, rockLight],
    [-3.6, 0.2, 1.2, 1.8, 2.4, 2.1, rockDark],
    [3.5, 0.1, 1.3, 1.9, 2.3, 2.0, rockDark],
    [0, -1.6, -0.8, 5.2, 2.4, 4.6, rockDark],
  ];
  for (const [rx, ry, rz, sx, sy, sz, mat] of rockMasses) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), mat);
    m.position.set(rx, ry, rz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }

  // Deep shadowy arched cavern recess facing +Z (toward Grébovka park) with warm interior amber glow
  const cavernHole = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 2.6, 10), rockDark);
  cavernHole.rotation.x = Math.PI / 2;
  cavernHole.position.set(0, 1.45, 1.45);
  const cavernLight = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), caveGlow);
  cavernLight.scale.set(1.15, 0.9, 0.45);
  cavernLight.position.set(0, 1.35, 1.72);
  g.add(cavernHole, cavernLight);

  // Hanging sculpted stalactites / winter icicles inside the cave arch
  for (let i = -3; i <= 3; i++) {
    const len = 0.75 + (Math.abs(i * 7) % 3) * 0.28;
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.16, len, 6), i % 2 === 0 ? rockLight : iceMat);
    st.rotation.x = Math.PI;
    st.position.set(i * 0.48, 3.0 - Math.abs(i) * 0.14 - len * 0.35, 2.38);
    g.add(st);
  }

  // Upper neo-Renaissance viewing terrace & balustrade atop Grotta
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 3.8), stoneTrim);
  terrace.position.set(0, 6.2, -1.6);
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.78, 0.24), stoneTrim);
  railFront.position.set(0, 6.75, 0.18);
  const railSnow = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 3.5), snowMat);
  railSnow.position.set(0, 6.45, -1.6);
  g.add(terrace, railFront, railSnow);

  // Snow patches draped across rocky ledges
  for (const [sx, sy, sz, w, d] of [
    [-2.8, 5.2, -0.4, 2.2, 2.0],
    [2.7, 5.0, -0.3, 2.3, 1.9],
    [-3.6, 2.3, 1.2, 1.6, 1.6],
    [3.5, 2.2, 1.3, 1.6, 1.5],
  ] as [number, number, number, number, number][]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.55, w * 0.65, 0.32, 7), snowMat);
    cap.position.set(sx, sy, sz);
    cap.scale.set(1, 1, d / w);
    g.add(cap);
  }

  // Small frozen stone basin & stylized Triton fountain sculpture in front of Grotta (+Z)
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.8, 0.58, 14), stoneTrim);
  rim.position.set(0, 0.16, 4.4);
  const icePool = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.52, 14), iceMat);
  icePool.position.set(0, 0.22, 4.4);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.05, 8), stoneTrim);
  pedestal.position.set(0, 0.72, 4.4);
  const triton = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 7), stoneTrim);
  triton.position.set(0, 1.65, 4.4);
  const conch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 6), stoneTrim);
  conch.position.set(0, 2.35, 4.55);
  g.add(rim, icePool, pedestal, triton, conch);

  return g;
}

/**
 * 13. Socialist Winter Stadium Hasa (Zimní stadion Hasa, Vršovice) at GPS 50.0672587, 14.4458585.
 * Replaces `osm-b-49728038` & `osm-b-531268335` with exact L-shaped Czechoslovak 1970s modernist massing:
 * broad barrel-vaulted corrugated ice-rink hall, boxy břizolit hotel wing with burgundy spandrel bands,
 * strip windows, concrete entrance canopy, and glowing retro `ZIMNÍ STADION HASA` marquee sign!
 */
export function createHasaIceStadium(): THREE.Group {
  const g = new THREE.Group();

  const mkTex = (
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
  ): THREE.CanvasTexture | null => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  // Photo-matched palette (20261224_125531_cfadfc50 — Hasa from Sámova looking west)
  const terracottaBrick = new THREE.MeshStandardMaterial({ color: 0xb66343, roughness: 0.84 });
  const terracottaDark = new THREE.MeshStandardMaterial({ color: 0x974e34, roughness: 0.86 });
  const orangeArenaBrick = new THREE.MeshStandardMaterial({ color: 0xc6744c, roughness: 0.82 });
  const stairBeige = new THREE.MeshStandardMaterial({ color: 0xcbc2b1, roughness: 0.86 });
  const ochreTowerMat = new THREE.MeshStandardMaterial({ color: 0xcbb98f, roughness: 0.86 });
  const concretePale = new THREE.MeshStandardMaterial({ color: 0xb7b9ba, roughness: 0.88 });
  const concreteDark = new THREE.MeshStandardMaterial({ color: 0x5c6064, roughness: 0.92 });
  const garageDoorMat = new THREE.MeshStandardMaterial({ color: 0xd3d6d8, roughness: 0.62, metalness: 0.2 });
  const frameWhite = new THREE.MeshStandardMaterial({ color: 0xecedee, roughness: 0.6 });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x26313c, roughness: 0.24, metalness: 0.35 });
  const winWarm = new THREE.MeshStandardMaterial({
    color: 0xffe2a8,
    emissive: 0xee9e40,
    emissiveIntensity: 0.42,
    roughness: 0.3,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xaabed4, roughness: 0.92 });
  const scaffMat = new THREE.MeshStandardMaterial({ color: 0x7b8187, roughness: 0.55, metalness: 0.55 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x9b8668, roughness: 0.9 });
  const whiteTarpMat = new THREE.MeshStandardMaterial({
    color: 0xe9edf0,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const blueTarpMat = new THREE.MeshStandardMaterial({ color: 0x1e60a8, roughness: 0.68, side: THREE.DoubleSide });
  const greenTarpMat = new THREE.MeshStandardMaterial({ color: 0x1b7a44, roughness: 0.72, side: THREE.DoubleSide });
  const fenceMetalMat = new THREE.MeshStandardMaterial({ color: 0x6f757c, roughness: 0.55, metalness: 0.48 });

  // -------------------------------------------------------------------------
  // 1. Rear/West Ice-Rink Hall (keeps original footprint x: -23.7..8.3, z: 0.5..15.9)
  // -------------------------------------------------------------------------
  const hallW = 31.6;
  const hallD = 15.2;
  const hallH = 6.6;
  const hallPlinth = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.6, 5.2, hallD + 0.6), concreteDark);
  hallPlinth.position.set(-7.7, -1.6, 8.2);
  g.add(hallPlinth);

  const hallBody = new THREE.Mesh(new THREE.BoxGeometry(hallW, hallH, hallD), orangeArenaBrick);
  hallBody.position.set(-7.7, 1.0 + hallH * 0.5, 8.2);
  hallBody.castShadow = true;
  hallBody.receiveShadow = true;
  g.add(hallBody);

  // Horizontal concrete parapet & sill bands wrapping the west hall
  for (const by of [5.2, 7.65]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.35, 0.55, hallD + 0.35), concretePale);
    band.position.set(-7.7, by, 8.2);
    g.add(band);
  }
  // Vertical tall narrow arena windows along South (+Z) and North (-Z) walls
  for (let rx = -21.6; rx <= 6.2; rx += 2.2) {
    for (const side of [-1, 1]) {
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.9, 0.16), winDark);
      wMesh.position.set(rx, 6.4, 8.2 + side * (hallD * 0.5 + 0.08));
      g.add(wMesh);
    }
  }
  // Flat slightly vaulted snow-dusted roof over west hall
  const westRoofSnow = new THREE.Mesh(new THREE.BoxGeometry(hallW - 0.6, 0.25, hallD - 0.6), snowMat);
  westRoofSnow.position.set(-7.7, 8.05, 8.2);
  g.add(westRoofSnow);

  // -------------------------------------------------------------------------
  // 2. SOUTH-LEFT WING: lower terracotta-brick Hotel Hasa + beige stair bay & vertical red "HASA" sign
  //    (local x: 8.2..16.2, z: 10.6..16.8 — seen on LEFT of Sámova view)
  // -------------------------------------------------------------------------
  const southPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.8, 6.4), concreteDark);
  southPlinth.position.set(12.2, -1.6, 13.7);
  const southBody = new THREE.Mesh(new THREE.BoxGeometry(7.8, 8.6, 6.2), terracottaDark);
  southBody.position.set(12.2, 4.9, 13.7);
  southBody.castShadow = true;
  southBody.receiveShadow = true;
  const southCap = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.35, 6.4), concretePale);
  southCap.position.set(12.2, 9.25, 13.7);
  const southSnow = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.16, 5.8), snowMat);
  southSnow.position.set(12.2, 9.5, 13.7);
  g.add(southPlinth, southBody, southCap, southSnow);

  // South wing east-facing windows
  for (const wy of [4.2, 7.0]) {
    for (const wz of [12.3, 14.9]) {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.3), frameWhite);
      fr.position.set(16.12, wy, wz);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.28, 1.1), wz > 13.5 ? winWarm : winDark);
      gl.position.set(16.14, wy, wz);
      g.add(fr, gl);
    }
  }

  // Pale warm-beige vertical staircase bay projecting east with vertical red-and-white "HASA" sign
  const stairBay = new THREE.Mesh(new THREE.BoxGeometry(2.6, 9.2, 3.0), stairBeige);
  stairBay.position.set(16.3, 4.7, 13.0);
  stairBay.castShadow = true;
  g.add(stairBay);

  const vertHasaTex = mkTex(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d4d0c8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8b2622';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#b91f1f';
    ctx.font = 'bold 104px "DejaVu Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letters = ['H', 'A', 'S', 'A'];
    letters.forEach((ch, idx) => {
      ctx.fillText(ch, w * 0.5, 92 + idx * 108);
    });
  });
  const vertHasaSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 5.2, 1.18),
    vertHasaTex ? new THREE.MeshStandardMaterial({ map: vertHasaTex, roughness: 0.45 }) : terracottaDark,
  );
  vertHasaSign.position.set(17.7, 6.2, 13.0);
  g.add(vertHasaSign);

  // Small flagpole pair on the staircase side
  for (let fi = 0; fi < 2; fi++) {
    const fz = 14.9 + fi * 0.55;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), scaffMat);
    pole.position.set(17.0, 5.8, fz);
    pole.rotation.z = -0.35;
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.45),
      new THREE.MeshBasicMaterial({ color: fi === 0 ? 0x1e5599 : 0xc62828, side: THREE.DoubleSide }),
    );
    flag.position.set(17.45, 6.65, fz);
    g.add(pole, flag);
  }

  // -------------------------------------------------------------------------
  // 3. CENTER HERO FRONT BLOCK: terracotta-orange 3–4F box facing Sámova (+X)
  //    ("HOTEL HASA / ZIMNÍ STADION / TENISOVÁ HALA" plaque, italic "zimní stadion / hotel",
  //     dark "G A R Á Ž E" strip over rolling white garage doors & VSTUP)
  //    (local x: 7.4..17.6, z: 2.0..11.4, height ~10.6m)
  // -------------------------------------------------------------------------
  const heroPlinth = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.0, 9.8), concreteDark);
  heroPlinth.position.set(12.5, -1.6, 6.7);
  const heroBody = new THREE.Mesh(new THREE.BoxGeometry(10.2, 10.2, 9.4), terracottaBrick);
  heroBody.position.set(12.5, 5.7, 6.7);
  heroBody.castShadow = true;
  heroBody.receiveShadow = true;
  const heroGround = new THREE.Mesh(new THREE.BoxGeometry(10.35, 3.3, 9.55), stairBeige);
  heroGround.position.set(12.5, 2.05, 6.7);
  const heroCoping = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.34, 9.7), concreteDark);
  heroCoping.position.set(12.5, 10.9, 6.7);
  const heroSnow = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.18, 9.0), snowMat);
  heroSnow.position.set(12.5, 11.15, 6.7);
  g.add(heroPlinth, heroBody, heroGround, heroCoping, heroSnow);

  // White top rectangular sign plaque: HOTEL HASA / ZIMNÍ STADION / TENISOVÁ HALA
  const topPlaqueTex = mkTex(512, 224, (ctx, w, h) => {
    ctx.fillStyle = '#f1f0ec';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#33363a';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#22252a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 56px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText('HOTEL HASA', w * 0.5, 64);
    ctx.font = 'bold 44px "DejaVu Sans", Arial, sans-serif';
    ctx.fillText('ZIMNÍ STADION', w * 0.5, 124);
    ctx.fillText('TENISOVÁ HALA', w * 0.5, 174);
  });
  const topPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.55),
    topPlaqueTex ? new THREE.MeshBasicMaterial({ map: topPlaqueTex }) : frameWhite,
  );
  topPlaque.position.set(17.7, 9.45, 7.6);
  topPlaque.rotation.y = Math.PI / 2;
  g.add(topPlaque);

  // Italic white script signage on brick wall: "zimní stadion" / "hotel"
  const scriptTex = mkTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic bold 66px "DejaVu Sans", Arial, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#2a1812';
    ctx.fillStyle = '#f5f4f0';
    ctx.strokeText('zimní', 28, 56);
    ctx.fillText('zimní', 28, 56);
    ctx.strokeText('stadion', 110, 118);
    ctx.fillText('stadion', 110, 118);
    ctx.font = 'italic bold 60px "DejaVu Sans", Arial, sans-serif';
    ctx.strokeText('hotel', 28, 178);
    ctx.fillText('hotel', 28, 178);
  });
  const scriptSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.0),
    scriptTex
      ? new THREE.MeshBasicMaterial({ map: scriptTex, transparent: true })
      : new THREE.MeshBasicMaterial({ color: 0xf4f4f0 }),
  );
  scriptSign.position.set(17.72, 6.75, 7.9);
  scriptSign.rotation.y = Math.PI / 2;
  g.add(scriptSign);

  // Upper right window + dark square gym emblem beside script sign
  const heroWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 2.0), frameWhite);
  heroWinFrame.position.set(17.64, 7.0, 3.85);
  const heroWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.56, 1.76), winDark);
  heroWinGlass.position.set(17.66, 7.0, 3.85);
  const heroEmblemTex = mkTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1f2326';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e5e2d5';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#e5e2d5';
    ctx.font = 'bold 26px "DejaVu Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TENIS', w * 0.5, 48);
    ctx.fillText('HASA', w * 0.5, 86);
  });
  const heroEmblem = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    heroEmblemTex ? new THREE.MeshBasicMaterial({ map: heroEmblemTex }) : concreteDark,
  );
  heroEmblem.position.set(17.72, 5.2, 4.1);
  heroEmblem.rotation.y = Math.PI / 2;
  g.add(heroWinFrame, heroWinGlass, heroEmblem);

  // Ground-floor dark brown-olive "G A R Á Ž E" fascia strip
  const garazeTex = mkTex(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#3f4030';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8be9d';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#e9e1c4';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letters = ['G', 'A', 'R', 'Á', 'Ž', 'E'];
    letters.forEach((ch, idx) => {
      const lx = 48 + idx * 82;
      if (idx > 0) {
        ctx.strokeStyle = '#8b8466';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx - 41, 8);
        ctx.lineTo(lx - 41, h - 8);
        ctx.stroke();
      }
      ctx.fillText(ch, lx, h * 0.52);
    });
  });
  const garazeSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.05),
    garazeTex ? new THREE.MeshBasicMaterial({ map: garazeTex }) : concreteDark,
  );
  garazeSign.position.set(17.74, 3.85, 6.2);
  garazeSign.rotation.y = Math.PI / 2;
  g.add(garazeSign);

  // Rolling light-gray garage doors & right VSTUP panel under GARÁŽE
  const gDoor1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 2.85), garageDoorMat);
  gDoor1.position.set(17.68, 1.75, 7.6);
  const gDoor2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 2.6), frameWhite);
  gDoor2.position.set(17.68, 1.75, 4.4);
  for (let sy = 0.7; sy <= 2.9; sy += 0.36) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 2.82), concreteDark);
    slat.position.set(17.69, sy, 7.6);
    g.add(slat);
  }
  const vstupTex = mkTex(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#eceee8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#25292e';
    ctx.font = 'bold 46px "DejaVu Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VSTUP', w * 0.5, h * 0.52);
  });
  const vstupSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.5),
    vstupTex ? new THREE.MeshBasicMaterial({ map: vstupTex }) : frameWhite,
  );
  vstupSign.position.set(17.75, 2.05, 4.4);
  vstupSign.rotation.y = Math.PI / 2;
  // Left recessed shop bay glass on south end of hero
  const leftBay = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 1.9), winDark);
  leftBay.position.set(17.68, 1.7, 10.15);
  g.add(gDoor1, gDoor2, vstupSign, leftBay);

  // Subtle side-wall cornice & windows on hero's south (+Z) side facing street
  for (const wy of [5.4, 8.2]) {
    const sWin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 0.16), winDark);
    sWin.position.set(13.6, wy, 11.44);
    g.add(sWin);
  }

  // -------------------------------------------------------------------------
  // 4. CENTER-RIGHT: Taller 4F warm pale-ochre building wrapped in steel scaffolding
  //    + white top tarp sheeting + KNAUF & Cemix cylindrical silos at its east base!
  //    (local x: 5.5..15.2, z: -5.4..2.8, height ~13.8m)
  // -------------------------------------------------------------------------
  const twrPlinth = new THREE.Mesh(new THREE.BoxGeometry(10.0, 5.0, 8.6), concreteDark);
  twrPlinth.position.set(10.3, -1.6, -1.3);
  const twrBody = new THREE.Mesh(new THREE.BoxGeometry(9.6, 13.0, 8.2), ochreTowerMat);
  twrBody.position.set(10.3, 7.1, -1.3);
  twrBody.castShadow = true;
  twrBody.receiveShadow = true;
  const twrSnow = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.2, 7.8), snowMat);
  twrSnow.position.set(10.3, 13.7, -1.3);
  g.add(twrPlinth, twrBody, twrSnow);

  // Windows peeking behind scaffolding on east (+X) & south (+Z) faces
  for (const wy of [4.2, 7.0, 9.8, 12.1]) {
    for (const wz of [-4.0, -1.4, 1.2]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 1.3), frameWhite);
      wf.position.set(15.12, wy, wz);
      const wg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.18, 1.1), wy > 11 ? winDark : winWarm);
      wg.position.set(15.14, wy, wz);
      g.add(wf, wg);
    }
    for (const wx of [7.6, 10.3, 13.0]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 0.14), frameWhite);
      wf.position.set(wx, wy, 2.82);
      const wg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.18, 0.18), winDark);
      wg.position.set(wx, wy, 2.84);
      g.add(wf, wg);
    }
  }

  // Steel tubular scaffolding wrapping east (+X) and south (+Z) faces
  const scaffX = 15.85;
  const scaffZ = 3.45;
  // Vertical poles (east face)
  for (let pz = -5.4; pz <= 3.4; pz += 2.2) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 13.6, 5), scaffMat);
    pole.position.set(scaffX, 7.4, pz);
    g.add(pole);
  }
  // Vertical poles (south face)
  for (let px = 6.0; px <= 15.8; px += 2.45) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 13.6, 5), scaffMat);
    pole.position.set(px, 7.4, scaffZ);
    g.add(pole);
  }
  // Horizontal ledgers + wooden plank decks
  for (const ly of [3.2, 5.7, 8.2, 10.7, 13.2]) {
    const ledgerE = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 9.1), scaffMat);
    ledgerE.position.set(scaffX, ly, -1.0);
    const deckE = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.09, 8.9), plankMat);
    deckE.position.set(scaffX - 0.36, ly - 0.08, -1.0);
    const ledgerS = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.09, 0.09), scaffMat);
    ledgerS.position.set(10.9, ly, scaffZ);
    const deckS = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.09, 0.75), plankMat);
    deckS.position.set(10.9, ly - 0.08, scaffZ - 0.36);
    g.add(ledgerE, deckE, ledgerS, deckS);
  }
  // Diagonal X-bracing on east scaffolding face
  for (const bz of [-4.3, 0.1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.2, 0.055), scaffMat);
    brace.position.set(scaffX + 0.03, 6.95, bz);
    brace.rotation.x = 0.72;
    g.add(brace);
  }
  // White construction tarp sheeting across top level of scaffolding
  const topTarpE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 9.0), whiteTarpMat);
  topTarpE.position.set(scaffX + 0.06, 12.6, -1.0);
  const topTarpS = new THREE.Mesh(new THREE.BoxGeometry(9.9, 2.25, 0.14), whiteTarpMat);
  topTarpS.position.set(10.9, 12.6, scaffZ + 0.06);
  const topTarpCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 9.2), whiteTarpMat);
  topTarpCap.position.set(scaffX - 0.3, 13.75, -1.0);
  g.add(topTarpE, topTarpS, topTarpCap);

  // Two iconic cylindrical construction silos at east base: KNAUF (left/south) & Cemix (right/north)
  const buildSilo = (
    sx: number,
    sz: number,
    drawLabel: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
    fallbackColor: number,
  ) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    const tex = mkTex(512, 256, drawLabel);
    const bodyMat = tex
      ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.15 })
      : new THREE.MeshStandardMaterial({ color: fallbackColor, roughness: 0.42 });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 4.75, 22), bodyMat);
    cyl.position.y = 4.35;
    // CylinderGeometry maps u=0.25 to +X (east toward Sámova) when rotation.y === 0 (zero UV seam on front face!)
    cyl.rotation.y = 0;
    cyl.castShadow = true;
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 0.26, 1.38, 16),
      new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.48, metalness: 0.25 }),
    );
    cone.position.y = 1.3;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.45 }),
    );
    dome.position.y = 6.72;
    dome.scale.y = 0.36;
    // Steel frame legs
    for (let li = 0; li < 4; li++) {
      const a = (li * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.35, 6), scaffMat);
      leg.position.set(Math.cos(a) * 0.96, 1.05, Math.sin(a) * 0.96);
      sg.add(leg);
    }
    sg.add(cyl, cone, dome);
    return sg;
  };

  // Left silo: White KNAUF silo with bold blue lettering
  const knaufSilo = buildSilo(
    17.4,
    0.45,
    (ctx, w, h) => {
      ctx.fillStyle = '#eaedf0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0e6ab8';
      ctx.font = 'bold 50px "DejaVu Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KNAUF', w * 0.25, h * 0.46);
      ctx.fillText('KNAUF', w * 0.75, h * 0.46);
    },
    0xeaedf0,
  );
  // Right silo: White upper / blue lower Cemix silo
  const cemixSilo = buildSilo(
    17.4,
    -2.55,
    (ctx, w, h) => {
      ctx.fillStyle = '#eaedf0';
      ctx.fillRect(0, 0, w, h * 0.56);
      ctx.fillStyle = '#1560b4';
      ctx.fillRect(0, h * 0.56, w, h * 0.44);
      ctx.fillStyle = '#1458a8';
      ctx.font = 'bold 18px "DejaVu Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SE MNOU', w * 0.25, h * 0.27);
      ctx.fillText('JE VŠECHNO', w * 0.25, h * 0.38);
      ctx.fillText('HLADŠÍ', w * 0.25, h * 0.49);
      ctx.fillStyle = '#f4f7fa';
      ctx.font = 'bold 46px "DejaVu Sans", Arial, sans-serif';
      ctx.fillText('Cemix', w * 0.25, h * 0.79);
      ctx.fillText('Cemix', w * 0.75, h * 0.79);
    },
    0x1560b4,
  );
  g.add(knaufSilo, cemixSilo);

  // Low green & blue tarps behind construction fence flanking silos
  const gTarp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 1.5), greenTarpMat);
  gTarp.position.set(16.6, 1.65, 1.9);
  const bTarp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.85, 2.0), blueTarpMat);
  bTarp.position.set(16.7, 1.55, -4.3);
  g.add(gTarp, bTarp);

  // -------------------------------------------------------------------------
  // 5. RIGHT/NORTH LONG ARENA HALL: orange-brick clad wing with crisp row of
  //    tall narrow vertical rectangular upper windows & pale concrete cornice bands!
  //    (local x: 5.5..15.2, z: -17.2..-5.2, height ~8.3m)
  // -------------------------------------------------------------------------
  const northPlinth = new THREE.Mesh(new THREE.BoxGeometry(10.0, 5.0, 12.6), concreteDark);
  northPlinth.position.set(10.3, -1.6, -11.3);
  const northBody = new THREE.Mesh(new THREE.BoxGeometry(9.6, 7.6, 12.2), orangeArenaBrick);
  northBody.position.set(10.3, 4.4, -11.3);
  northBody.castShadow = true;
  northBody.receiveShadow = true;
  // Pale concrete horizontal parapet band & middle spandrel band
  const northTopBand = new THREE.Mesh(new THREE.BoxGeometry(9.95, 1.15, 12.55), concretePale);
  northTopBand.position.set(10.3, 7.95, -11.3);
  const northMidBand = new THREE.Mesh(new THREE.BoxGeometry(9.88, 0.55, 12.48), concretePale);
  northMidBand.position.set(10.3, 4.45, -11.3);
  const northSnow = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.18, 11.9), snowMat);
  northSnow.position.set(10.3, 8.62, -11.3);
  g.add(northPlinth, northBody, northTopBand, northMidBand, northSnow);

  // Repeating tall narrow vertical rectangular windows separated by orange-brick piers along east (+X)
  for (let wz = -16.4; wz <= -6.0; wz += 1.48) {
    // Upper tall narrow window
    const uFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.05, 0.82), concreteDark);
    uFrame.position.set(15.16, 6.22, wz);
    const uGlass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.85, 0.64), winDark);
    uGlass.position.set(15.18, 6.22, wz);
    // Lower rectangular window
    const lFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.4, 0.82), concreteDark);
    lFrame.position.set(15.16, 3.25, wz);
    const lGlass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 0.64), winDark);
    lGlass.position.set(15.18, 3.25, wz);
    g.add(uFrame, uGlass, lFrame, lGlass);
  }
  // Continue north-facing (-Z) end windows so side looks clean
  for (let wx = 6.8; wx <= 14.0; wx += 1.8) {
    const nWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.18), winDark);
    nWin.position.set(wx, 6.22, -17.44);
    g.add(nWin);
  }

  // Low gray metal construction fence along the east base (silos + long brick arena hall)
  const fencePanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 19.8), fenceMetalMat);
  fencePanel.position.set(19.3, 1.25, -7.2);
  g.add(fencePanel);
  for (let fz = -17.1; fz <= 2.7; fz += 3.3) {
    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 0.14), scaffMat);
    fp.position.set(19.3, 1.25, fz);
    g.add(fp);
  }

  return g;
}

/** Convert a world-space polygon into a centered THREE.Shape aligned with ExtrudeGeometry rotated -Math.PI/2 around X. */
function polygonToLocalShape(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < polygon.length; i++) {
    // When rotated by rx = -PI/2, shape (x, y) maps to world (x, 0, -y) -> pass (dx, -dz)
    const sx = polygon[i].x - centerX;
    const sy = -(polygon[i].z - centerZ);
    if (i === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  }
  shape.closePath();
  return shape;
}

/** Place glowing or dark windows along straight polygon walls facing outward. */
function addWindowsAlongPolygon(
  parent: THREE.Group,
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  floors: number[],
  winW: number,
  winH: number,
  spacing: number,
  minEdgeLen: number,
  litMat: THREE.Material,
  darkMat: THREE.Material,
  frameMat: THREE.Material | null,
  seed: number,
): void {
  // Compute signed area to orient outward normal cleanly
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const sign = signedArea >= 0 ? 1 : -1;

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < minEdgeLen) continue;

    // Outward normal in XZ plane (for positive signedArea in XZ with x-right, z-down: (dz, -dx) points outward!)
    const nx = (dz / len) * sign;
    const nz = (-dx / len) * sign;
    const rotY = Math.atan2(nx, nz);

    const count = Math.max(1, Math.floor((len - 0.8) / spacing));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.16;
      const wz = a.z + dz * t - centerZ + nz * 0.16;
      for (let f = 0; f < floors.length; f++) {
        const hash = Math.abs(Math.sin((i * 13.7 + k * 7.3 + f * 3.1 + seed) * 43.1));
        const mat = hash > 0.34 ? litMat : darkMat;
        if (frameMat) {
          const fr = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.14), frameMat);
          fr.position.set(wx, floors[f], wz);
          fr.rotation.y = rotY;
          parent.add(fr);
        }
        const gl = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.2), mat);
        gl.position.set(wx, floors[f], wz);
        gl.rotation.y = rotY;
        parent.add(gl);
      }
    }
  }
}

/**
 * 14. Exact-footprint 1-story house with gray pitched/hipped roof at GPS 50.0705607, 14.4449153 (`osm-b-866452144`).
 */
export function createOneStoryGrayRoofHouse(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.86 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x62666d, roughness: 0.94 });
  const grayRoofMat = new THREE.MeshStandardMaterial({ color: 0x5c646f, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8cf, roughness: 0.92 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.82 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xf2a442,
    emissiveIntensity: 0.92,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263547, roughness: 0.24, metalness: 0.35 });

  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const wallH = 3.8;

  // Deep terrain skirt (strictly y: -4.2 .. +0.2 — zero overlap with main body!)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 4.4, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -4.2, 0);
  const skirt = new THREE.Mesh(skirtGeo, plinthMat);
  skirt.receiveShadow = true;
  g.add(skirt);

  // 1-story main wall volume preserving exact real OSM footprint (strictly y: +0.2 .. wallH + 0.12)
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: wallH - 0.08, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, 0.2, 0);
  const body = new THREE.Mesh(bodyGeo, wallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle eaves cornice band (bottom at wallH + 0.14 > body top wallH + 0.12)
  const eaveGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.08, bevelSegments: 1 });
  eaveGeo.rotateX(-Math.PI / 2);
  eaveGeo.translate(0, wallH + 0.22, 0);
  g.add(new THREE.Mesh(eaveGeo, trimMat));

  // Gray pitched/hipped roof (beveled pyramid extrusion fitting exact footprint) + snow cap
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 1.55,
    bevelSize: -0.95,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, wallH + 0.36, 0);
  // Keep roof safely above walls by replacing any negative-scale weirdness with a clean capped roof slab
  roofGeo.dispose();

  const roofLowerGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.18, bevelSegments: 1 });
  roofLowerGeo.rotateX(-Math.PI / 2);
  roofLowerGeo.translate(0, wallH + 0.32, 0);
  const roofLower = new THREE.Mesh(roofLowerGeo, grayRoofMat);
  roofLower.castShadow = true;
  g.add(roofLower);

  const xs = polygon.map((p) => p.x - centerX);
  const zs = polygon.map((p) => p.z - centerZ);
  const rw = Math.max(2.0, Math.max(...xs) - Math.min(...xs));
  const rd = Math.max(2.0, Math.max(...zs) - Math.min(...zs));
  const roofPeak = new THREE.Mesh(new THREE.ConeGeometry(Math.max(rw, rd) * 0.58, 2.05, 4), grayRoofMat);
  roofPeak.rotation.y = Math.PI / 4;
  roofPeak.scale.set((rw / Math.max(rw, rd)) * 1.15, 1, (rd / Math.max(rw, rd)) * 1.15);
  roofPeak.position.set(0, wallH + 1.55, 0);
  roofPeak.castShadow = true;
  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(Math.max(rw, rd) * 0.56, 0.72, 4), snowMat);
  roofSnow.rotation.y = Math.PI / 4;
  roofSnow.scale.set((rw / Math.max(rw, rd)) * 1.1, 1, (rd / Math.max(rw, rd)) * 1.1);
  roofSnow.position.set(0, wallH + 2.28, 0);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.55), plinthMat);
  chimney.position.set(rw * 0.16, wallH + 1.95, -rd * 0.12);
  g.add(roofPeak, roofSnow, chimney);

  addWindowsAlongPolygon(g, polygon, centerX, centerZ, [2.05], 0.95, 1.15, 2.5, 2.4, winGlow, winDark, trimMat, 14.2);

  return g;
}

/**
 * 15. Second Nemocnice Vršovice building with flat gray roof at GPS 50.0672971, 14.4478989 (`osm-b-332112908`).
 * Preserves the exact 31-vertex real OSM wing footprint.
 */
export function createHospitalFlatGrayBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  // Photo 120544 left side: tall 5F cool slate-gray modernist wing with blank east end wall & ribbon windows
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x81878e, roughness: 0.86 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x5d636a, roughness: 0.92 });
  const flatGrayRoof = new THREE.MeshStandardMaterial({ color: 0x565c64, roughness: 0.86 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0xa4acb4, roughness: 0.45, metalness: 0.6 });
  const ribbonTex = createRibbonWindowTexture();
  const ribbonMat = new THREE.MeshStandardMaterial({ map: ribbonTex, roughness: 0.28, metalness: 0.25 });

  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const wallH = 14.8; // true 5-story height matching photo 120544

  // Deep terrain foundation skirt (strictly y: -4.5 .. +0.2)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 4.7, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -4.5, 0);
  g.add(new THREE.Mesh(skirtGeo, plinthMat));

  // Main slate-gray block preserving exact OSM footprint
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: wallH - 0.08, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, 0.2, 0);
  const body = new THREE.Mesh(bodyGeo, wallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Clean flat dark-gray parapet coping
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelSize: 0.14,
    bevelThickness: 0.06,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, wallH + 0.18, 0);
  const roof = new THREE.Mesh(roofGeo, flatGrayRoof);
  roof.receiveShadow = true;
  g.add(roof);

  // Rooftop vent pipes & radio mast seated squarely on the solid south roof slab (avoiding north courtyard void)
  for (const [vx, vz, vh] of [[10.5, 6.2, 1.25], [2.5, 6.6, 0.9], [-6.5, 6.8, 1.1]]) {
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, vh, 6), pipeMat);
    vent.position.set(vx, wallH + 0.62 + vh * 0.5, vz);
    g.add(vent);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6), pipeMat);
  mast.position.set(17.2, wallH + 1.8, -5.5);
  g.add(mast);

  // Outward polygon edge normals for blank east wall + horizontal ribbon windows on north/south/west sides
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors = [2.2, 5.0, 7.8, 10.6, 13.3];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.6) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;

    const wallYaw = Math.atan2(nx, nz);
    const count = Math.max(1, Math.floor(segLen / 4.2));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.08;
      const wz = a.z + dz * t - centerZ + nz * 0.08;
      for (const fy of floors) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.12, 0.1), ribbonMat);
        win.position.set(wx, fy, wz);
        win.rotation.y = wallYaw;
        g.add(win);
      }
      // Subtle vertical galvanized rainwater downpipe between bays
      if (c === 1 && segLen > 8) {
        const px = a.x + dx * (c / count) - centerX + nx * 0.12;
        const pz = a.z + dz * (c / count) - centerZ + nz * 0.12;
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, wallH, 5), pipeMat);
        pipe.position.set(px, wallH * 0.5 + 0.2, pz);
        g.add(pipe);
      }
    }
  }

  // Low courtyard gate fence extending northward from the east wing corner (photo 120544 center-bottom)
  const fenceBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 5.2), plinthMat);
  fenceBase.position.set(17.6, 0.52, -13.2);
  const fenceBars = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 5.1), pipeMat);
  fenceBars.position.set(17.6, 1.65, -13.2);
  g.add(fenceBase, fenceBars);

  return g;
}

/**
 * 16. Luxury modern 2-story villa with flat roof at GPS 50.0688678, 14.4495579 (`osm-b-905787085`).
 * Preserves the exact 20-vertex real OSM footprint.
 */
export function createLuxuryFlatRoofVilla(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const whiteStucco = new THREE.MeshStandardMaterial({ color: 0xebedf0, roughness: 0.62 });
  const anthraciteUpper = new THREE.MeshStandardMaterial({ color: 0x434850, roughness: 0.56, metalness: 0.14 });
  const darkSlate = new THREE.MeshStandardMaterial({ color: 0x2f353d, roughness: 0.5, metalness: 0.32 });
  const balconyGlassMat = new THREE.MeshStandardMaterial({
    color: 0x9fc5dc,
    roughness: 0.16,
    metalness: 0.25,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
  });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x4d5157, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const glassGlow = new THREE.MeshStandardMaterial({
    color: 0xffebb8,
    emissive: 0xf2b55c,
    emissiveIntensity: 0.96,
    roughness: 0.18,
    metalness: 0.25,
  });
  const glassDark = new THREE.MeshStandardMaterial({ color: 0x1e2c3a, roughness: 0.14, metalness: 0.6 });

  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const wallH = 6.9; // crisp modern 2-story villa matching Smolenská Photo 1

  // Deep dark granite plinth skirt (strictly y: -4.2 .. +0.2 — zero overlap with ground floor!)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 4.4, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -4.2, 0);
  g.add(new THREE.Mesh(skirtGeo, plinthMat));

  // Crisp architectural WHITE ground floor (strictly y: +0.2 .. +3.52)
  const lowerGeo = new THREE.ExtrudeGeometry(shape, { depth: 3.32, bevelEnabled: false });
  lowerGeo.rotateX(-Math.PI / 2);
  lowerGeo.translate(0, 0.2, 0);
  const lower = new THREE.Mesh(lowerGeo, whiteStucco);
  lower.castShadow = true;
  lower.receiveShadow = true;
  g.add(lower);

  // Dark ANTHRACITE upper story matching Photo 1 (strictly y: +3.52 .. wallH + 0.16)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: wallH + 0.16 - 3.52, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, 3.52, 0);
  const upper = new THREE.Mesh(upperGeo, anthraciteUpper);
  upper.castShadow = true;
  upper.receiveShadow = true;
  g.add(upper);

  // Projecting horizontal terrace slab & translucent light-blue glass balcony balustrade (bevelSize expands outward)
  const midBandGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.34, bevelThickness: 0.04, bevelSegments: 1 });
  midBandGeo.rotateX(-Math.PI / 2);
  midBandGeo.translate(0, 3.38, 0);
  g.add(new THREE.Mesh(midBandGeo, whiteStucco));

  const railGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.92, bevelEnabled: true, bevelSize: 0.36, bevelThickness: 0.02, bevelSegments: 1 });
  railGeo.rotateX(-Math.PI / 2);
  railGeo.translate(0, 3.7, 0);
  // Hollow-looking outer glass wrap stays slightly proud of the dark upper story
  g.add(new THREE.Mesh(railGeo, balconyGlassMat));

  // Sleek cantilevered dark anthracite flat roof slab & parapet overhang (strictly starts at wallH + 0.24 above body!)
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.56, bevelEnabled: true, bevelSize: 0.34, bevelThickness: 0.08, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, wallH + 0.24, 0);
  const roof = new THREE.Mesh(roofGeo, darkSlate);
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Rooftop glass skylight & clean snow blanket sitting strictly above roof slab (top = wallH + 0.88)
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, wallH + 0.9, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  const skylight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 1.9), glassGlow);
  skylight.position.set(1.2, wallH + 1.12, 0.4);
  const skylightFrame = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 2.15), darkSlate);
  skylightFrame.position.set(1.2, wallH + 1.38, 0.4);
  g.add(snow, skylight, skylightFrame);

  // Large floor-to-ceiling panoramic luxury glass windows clearly visible on ALL exterior facades!
  addWindowsAlongPolygon(g, polygon, centerX, centerZ, [1.85, 5.25], 1.65, 2.25, 2.45, 1.6, glassGlow, glassDark, darkSlate, 77.9);

  return g;
}

/**
 * 17a. Simple 1-story flat concrete cube preserving an exact OSM polygon (for `cube1` and `cube2`).
 */
export function createConcreteCubeFromPolygon(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const concreteTex = createConcreteWallTexture();
  concreteTex.repeat.set(1, 0.6);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb2b8bf, map: concreteTex, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6f767f, roughness: 0.92 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.94 });

  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const h = 3.2;

  // Foundation skirt (strictly y: -3.2 .. +0.1 — zero overlap with concrete body!)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 3.3, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -3.2, 0);
  g.add(new THREE.Mesh(skirtGeo, roofMat));

  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, 0.1, 0);
  const body = new THREE.Mesh(bodyGeo, wallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const capGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.04, bevelSegments: 1 });
  capGeo.rotateX(-Math.PI / 2);
  capGeo.translate(0, h + 0.16, 0);
  g.add(new THREE.Mesh(capGeo, roofMat));

  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, h + 0.44, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(snow);

  return g;
}

/**
 * 17b. Simple 1-story flat concrete cube (for `cube3` and `cube4` beside Ďolíček).
 */
export function createSimpleConcreteCube(w = 4.8, d = 3.8, h = 3.2): THREE.Group {
  const g = new THREE.Group();
  const concreteTex = createConcreteWallTexture();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb2b8bf, map: concreteTex, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6f767f, roughness: 0.92 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.94 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 3.2, d + 0.1), roofMat);
  base.position.y = -1.6;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), roofMat);
  cap.position.y = h + 0.11;
  const snow = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.1, d - 0.3), snowMat);
  snow.position.y = h + 0.27;
  g.add(base, body, cap, snow);
  return g;
}

export interface TreeMarketCollisionSpec {
  fences: PlatformCollider[];
  booth: PlatformCollider;
  trees: CircleCollider[];
}

/** Pure collision layout for the fenced Christmas tree sales lot at 50.0713569, 14.4508620. */
export function buildTreeMarketColliders(cx: number, cz: number, rotY: number): TreeMarketCollisionSpec {
  const hw = 4.6;
  const hd = 4.0;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const toWorld = (lx: number, lz: number) => ({
    x: cx + lx * cosY + lz * sinY,
    z: cz - lx * sinY + lz * cosY,
  });

  // Jumpable wooden fences around north (-Z), west (-X), east (+X), and split south (+Z) leaving open entrance gate!
  const fences: PlatformCollider[] = [
    { ...(() => { const p = toWorld(0, -hd); return { cx: p.x, cz: p.z }; })(), halfW: hw, halfD: 0.14, yaw: rotY, topY: 0.92, walkableTop: false },
    { ...(() => { const p = toWorld(-hw, 0); return { cx: p.x, cz: p.z }; })(), halfW: 0.14, halfD: hd, yaw: rotY, topY: 0.92, walkableTop: false },
    { ...(() => { const p = toWorld(hw, 0); return { cx: p.x, cz: p.z }; })(), halfW: 0.14, halfD: hd, yaw: rotY, topY: 0.92, walkableTop: false },
    { ...(() => { const p = toWorld(-2.9, hd); return { cx: p.x, cz: p.z }; })(), halfW: 1.7, halfD: 0.14, yaw: rotY, topY: 0.92, walkableTop: false },
    { ...(() => { const p = toWorld(2.9, hd); return { cx: p.x, cz: p.z }; })(), halfW: 1.7, halfD: 0.14, yaw: rotY, topY: 0.92, walkableTop: false },
  ];

  const bp = toWorld(-2.6, -2.2);
  const booth: PlatformCollider = { cx: bp.x, cz: bp.z, halfW: 1.45, halfD: 1.05, yaw: rotY, topY: 2.55, walkableTop: true };

  const treeLocal: [number, number][] = [
    [0.8, -2.4], [2.4, -2.4], [3.5, -1.6],
    [1.1, -0.5], [2.6, -0.5], [3.5, 0.7],
    [-3.1, 0.9], [-1.7, 1.3], [1.9, 1.5],
  ];
  const trees: CircleCollider[] = treeLocal.map(([lx, lz]) => {
    const p = toWorld(lx, lz);
    return { x: p.x, z: p.z, r: 0.42 };
  });

  return { fences, booth, trees };
}

/**
 * 18. Fenced Christmas Tree Sales Lot (`PRODEJ VÁNOČNÍCH STROMKŮ`) at GPS 50.0713569, 14.4508620.
 */
export function createChristmasTreeMarket(): THREE.Group {
  const g = new THREE.Group();
  const hw = 4.6;
  const hd = 4.0;

  const woodFence = new THREE.MeshStandardMaterial({ color: 0x7d512f, roughness: 0.88 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x4f321c, roughness: 0.9 });
  const groundPad = new THREE.MeshStandardMaterial({ color: 0x4d5661, roughness: 0.95 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x225335, roughness: 0.85 });
  const pineLight = new THREE.MeshStandardMaterial({ color: 0x2e6b43, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const redCloth = new THREE.MeshStandardMaterial({ color: 0xa82d32, roughness: 0.78 });
  const bulbGlow = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const boothGlow = new THREE.MeshStandardMaterial({
    color: 0xffe09c,
    emissive: 0xf4a846,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });

  // Compacted winter lot floor pad with deep terrain skirt
  const pad = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 0.4, 2.2, hd * 2 + 0.4), groundPad);
  pad.position.y = -1.04;
  pad.receiveShadow = true;
  g.add(pad);

  // Fence builder helper (posts + top/bottom horizontal rails + vertical wooden slats)
  const addFenceRun = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const yaw = Math.atan2(x1 - x0, z1 - z0);
    const fg = new THREE.Group();
    fg.position.set((x0 + x1) * 0.5, 0, (z0 + z1) * 0.5);
    fg.rotation.y = yaw;
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, len), woodFence);
    rTop.position.y = 0.82;
    const rBot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, len), woodFence);
    rBot.position.y = 0.3;
    fg.add(rTop, rBot);
    const slats = Math.max(2, Math.floor(len / 0.55));
    for (let i = 0; i <= slats; i++) {
      const sz = -len * 0.5 + (i / slats) * len;
      const isPost = i === 0 || i === slats || i % 3 === 0;
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(isPost ? 0.18 : 0.1, isPost ? 1.0 : 0.88, isPost ? 0.18 : 0.14),
        isPost ? darkWood : woodFence,
      );
      s.position.set(0, isPost ? 0.5 : 0.44, sz);
      fg.add(s);
    }
    g.add(fg);
  };

  addFenceRun(-hw, -hd, hw, -hd);
  addFenceRun(-hw, -hd, -hw, hd);
  addFenceRun(hw, -hd, hw, hd);
  addFenceRun(-hw, hd, -1.2, hd); // Open 2.4 m front gate!
  addFenceRun(1.2, hd, hw, hd);

  // Corner wooden light poles + warm string light garlands + overhead welcome banner
  const corners: [number, number][] = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  for (const [px, pz] of corners) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 6), darkWood);
    pole.position.set(px, 1.8, pz);
    g.add(pole);
  }
  const addStringBulbs = (ax: number, az: number, bx: number, bz: number, sag: number, count: number) => {
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const x = ax + (bx - ax) * t;
      const z = az + (bz - az) * t;
      const y = 3.45 - Math.sin(t * Math.PI) * sag;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), bulbGlow);
      b.position.set(x, y, z);
      g.add(b);
    }
  };
  addStringBulbs(-hw, -hd, hw, -hd, 0.35, 9);
  addStringBulbs(-hw, hd, hw, hd, 0.35, 9);
  addStringBulbs(-hw, -hd, -hw, hd, 0.35, 8);
  addStringBulbs(hw, -hd, hw, hd, 0.35, 8);

  // Small wooden sales hut in back-left corner
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.25, 2.0), woodFence);
  booth.position.set(-2.6, 1.12, -2.2);
  booth.castShadow = true;
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 0.14), boothGlow);
  boothWin.position.set(-2.6, 1.38, -1.18);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 2.4), redCloth);
  boothRoof.position.set(-2.6, 2.38, -2.2);
  boothRoof.rotation.x = 0.12;
  const boothSnow = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 2.2), snowMat);
  boothSnow.position.set(-2.6, 2.52, -2.2);
  boothSnow.rotation.x = 0.12;
  g.add(booth, boothWin, boothRoof, boothSnow);

  // Banner sign above entrance gate (`VÁNOČNÍ STROMKY`)
  const signTex = createBannerSignTexture('#1e4d32', 'VÁNOČNÍ STROMKY', '#fff7e0', '#b83232', 'PRODEJ · VRŠOVICE');
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.95), signMat);
  sign.position.set(0, 3.05, hd + 0.05);
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.5, 6), darkWood);
  postL.position.set(-1.35, 1.75, hd);
  const postR = postL.clone();
  postR.position.x = 1.35;
  g.add(postL, postR, sign);

  // Rows of fresh Christmas spruces & firs on display inside the lot
  const displayTrees: [number, number, number][] = [
    [0.8, -2.4, 1.05], [2.4, -2.4, 1.2], [3.5, -1.6, 0.92],
    [1.1, -0.5, 0.95], [2.6, -0.5, 1.15], [3.5, 0.7, 1.0],
    [-3.1, 0.9, 1.05], [-1.7, 1.3, 0.9], [1.9, 1.5, 1.12],
  ];
  for (let i = 0; i < displayTrees.length; i++) {
    const [tx, tz, sc] = displayTrees[i];
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    tg.scale.setScalar(sc);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.2, 6), darkWood);
    stand.position.y = 0.1;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.45, 6), darkWood);
    trunk.position.y = 0.3;
    const mat = i % 2 === 0 ? pineMat : pineLight;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.2, 7), mat);
    c1.position.y = 0.98;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.64, 1.05, 7), mat);
    c2.position.y = 1.62;
    const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.85, 7), mat);
    c3.position.y = 2.18;
    const sn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 7), snowMat);
    sn.position.y = 2.45;
    tg.add(stand, trunk, c1, c2, c3, sn);
    g.add(tg);
  }

  return g;
}

export interface TramRig {
  root: THREE.Group;
  brakeMat: THREE.MeshStandardMaterial;
  headsignMat: THREE.MeshBasicMaterial;
}

/**
 * 19. Iconic Prague Single-Car Tatra T3 Tram (ruby-red & cream classic Czech livery).
 * Oriented facing local +Z, length ~13.8 m, width ~2.5 m, height ~3.35 m (+ pantograph).
 */
export function createTatraT3Tram(): TramRig {
  const root = new THREE.Group();

  const redBody = new THREE.MeshStandardMaterial({ color: 0xb82428, roughness: 0.36, metalness: 0.18 });
  const creamUpper = new THREE.MeshStandardMaterial({ color: 0xebe3cc, roughness: 0.38, metalness: 0.12 });
  const roofGray = new THREE.MeshStandardMaterial({ color: 0x5d646d, roughness: 0.72, metalness: 0.25 });
  const chassisDark = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.82, metalness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.24, metalness: 0.82 });
  const windowGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6a8,
    emissive: 0xf4b656,
    emissiveIntensity: 0.92,
    roughness: 0.2,
  });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d4,
    emissive: 0xffeba8,
    emissiveIntensity: 2.2,
  });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xff4040,
    emissive: 0xd61c1c,
    emissiveIntensity: 0.7,
  });

  const headCanvas = document.createElement('canvas');
  headCanvas.width = 128;
  headCanvas.height = 48;
  const hctx = headCanvas.getContext('2d')!;
  hctx.fillStyle = '#1b1d20';
  hctx.fillRect(0, 0, 128, 48);
  hctx.fillStyle = '#ffd562';
  hctx.font = 'bold 30px sans-serif';
  hctx.textAlign = 'center';
  hctx.textBaseline = 'middle';
  hctx.fillText('22', 64, 24);
  const headTex = new THREE.CanvasTexture(headCanvas);
  headTex.colorSpace = THREE.SRGBColorSpace;
  const headsignMat = new THREE.MeshBasicMaterial({ map: headTex });

  const W = 2.48;
  const L = 13.4;

  // Twin wheel bogies underneath
  for (const bz of [-3.6, 3.6]) {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 2.2), chassisDark);
    bogie.position.set(0, 0.35, bz);
    root.add(bogie);
    for (const wz of [-0.7, 0.7]) {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.15, 10), chassisDark);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(0, 0.32, bz + wz);
      root.add(axle);
    }
  }

  // Lower iconic ruby-red T3 body skirt
  const lower = new THREE.Mesh(new THREE.BoxGeometry(W, 1.38, L), redBody);
  lower.position.set(0, 1.15, 0);
  lower.castShadow = true;
  root.add(lower);

  // Cream belt stripe separating red & cream
  const belt = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.14, L + 0.04), creamUpper);
  belt.position.set(0, 1.88, 0);
  root.add(belt);

  // Upper cream cabin body
  const upper = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 1.15, L - 0.06), creamUpper);
  upper.position.set(0, 2.48, 0);
  upper.castShadow = true;
  root.add(upper);

  // Rounded front & rear T3 nose caps (distinctive rounded Tatra silhouette!)
  for (const end of [-1, 1]) {
    const redNose = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.49, W * 0.5, 1.38, 12, 1, false, 0, Math.PI), redBody);
    redNose.rotation.y = end > 0 ? Math.PI / 2 : -Math.PI / 2;
    redNose.scale.set(0.36, 1, 1);
    redNose.position.set(0, 1.15, end * (L * 0.5 - 0.02));
    const creamNose = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.48, W * 0.49, 1.15, 12, 1, false, 0, Math.PI), creamUpper);
    creamNose.rotation.y = end > 0 ? Math.PI / 2 : -Math.PI / 2;
    creamNose.scale.set(0.34, 1, 1);
    creamNose.position.set(0, 2.48, end * (L * 0.5 - 0.04));
    // Bumpers
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, 0.24, 0.22), chassisDark);
    bumper.position.set(0, 0.54, end * (L * 0.5 + 0.42));
    // Curved panoramic windshield glow
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.85, 0.14), windowGlow);
    wind.position.set(0, 2.42, end * (L * 0.5 + 0.34));
    // Illuminated line number `22` headsign box
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.32), headsignMat);
    sign.position.set(0, 3.02, end * (L * 0.5 + 0.39));
    sign.rotation.y = end > 0 ? 0 : Math.PI;
    root.add(redNose, creamNose, bumper, wind, sign);

    // Classic twin round T3 headlights on front (+Z), twin red tail lights on rear (-Z)
    for (const hx of [-0.62, 0.62]) {
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.14, 10),
        end > 0 ? headLightMat : brakeMat,
      );
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(hx, 1.05, end * (L * 0.5 + 0.44));
      root.add(lamp);
    }
  }

  // Long side passenger window line (warm glowing interior) + thin cream pillars
  for (const side of [-1, 1]) {
    for (let wz = -5.1; wz <= 5.1; wz += 1.7) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 1.28), windowGlow);
      win.position.set(side * (W * 0.5 - 0.01), 2.42, wz);
      root.add(win);
    }
  }

  // Curved gray T3 roof + roof resistor hump + raised diamond pantograph
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W - 0.22, 0.34, L + 0.1), roofGray);
  roof.position.set(0, 3.18, 0);
  const hump = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 3.8), roofGray);
  hump.position.set(0, 3.45, -1.5);
  root.add(roof, hump);

  // Classic raised T3 pantograph on top (+Z half)
  const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.95), chassisDark);
  pBase.position.set(0, 3.42, 2.2);
  const pArm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), chromeMat);
  pArm1.position.set(0, 3.92, 1.85);
  pArm1.rotation.x = 0.58;
  const pArm2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), chromeMat);
  pArm2.position.set(0, 3.92, 2.55);
  pArm2.rotation.x = -0.58;
  const pBow = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.12), chromeMat);
  pBow.position.set(0, 4.42, 2.2);
  root.add(pBase, pArm1, pArm2, pBow);

  return { root, brakeMat, headsignMat };
}

/**
 * 20. Distant historic Praha-Vršovice railway station backdrop (outside playable south edge).
 * Local -Z faces North toward Vršovická street so players admire the illuminated main facade.
 */
export function createVrsovickeNadraziStation(): THREE.Group {
  const root = new THREE.Group();

  const facadeMat = new THREE.MeshStandardMaterial({ color: 0xe6d3b0, roughness: 0.86 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4ead6, roughness: 0.82 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x777168, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.72, metalness: 0.16 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x9cb1cb, roughness: 0.93 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.55, metalness: 0.65 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffebb0,
    emissive: 0xf2b758,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });

  // Deep foundation skirt so the station never floats above uneven terrain outside map bounds
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(52, 8, 16), plinthMat);
  skirt.position.set(0, -3.5, 0);
  root.add(skirt);

  // Main central 2-story pale ochre station building
  const hall = new THREE.Mesh(new THREE.BoxGeometry(34, 11.2, 11.8), facadeMat);
  hall.position.set(0, 5.8, 0);
  hall.castShadow = true;
  hall.receiveShadow = true;
  root.add(hall);

  // Side projecting neoclassical wings (left & right)
  for (const sx of [-20.5, 20.5]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 12.6, 13.8), facadeMat);
    wing.position.set(sx, 6.5, 0);
    root.add(wing);

    const wCornice = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.55, 14.5), trimMat);
    wCornice.position.set(sx, 12.7, 0);
    root.add(wCornice);

    const wRoof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 4.4, 4), roofMat);
    wRoof.rotation.y = Math.PI / 4;
    wRoof.scale.set(1.0, 1.0, 1.24);
    wRoof.position.set(sx, 15.1, 0);
    root.add(wRoof);

    const wSnow = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.2, 4), snowMat);
    wSnow.rotation.y = Math.PI / 4;
    wSnow.scale.set(1.0, 1.0, 1.22);
    wSnow.position.set(sx, 16.3, 0);
    root.add(wSnow);
  }

  // Main hall cornice + hipped dark slate roof + snowy cap
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(35.0, 0.5, 12.5), trimMat);
  cornice.position.set(0, 11.4, 0);
  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(35.2, 2.8, 12.2), roofMat);
  mainRoof.position.set(0, 12.9, 0);
  const mainSnow = new THREE.Mesh(new THREE.BoxGeometry(34.6, 0.35, 11.6), snowMat);
  mainSnow.position.set(0, 14.42, 0);
  root.add(cornice, mainRoof, mainSnow);

  // Raised central entrance gable with illuminated round station clock (facing North = -Z)
  const gable = new THREE.Mesh(new THREE.BoxGeometry(12.2, 13.8, 12.8), trimMat);
  gable.position.set(0, 7.1, -0.3);
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(7.4, 3.6, 4), trimMat);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.22, 1.0, 0.9);
  pediment.position.set(0, 15.6, -0.3);
  root.add(gable, pediment);

  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.25, 20), ironMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 12.2, -6.78);
  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(1.24, 1.24, 0.3, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff8df, emissive: 0xffe49e, emissiveIntensity: 1.65 }),
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 12.2, -6.82);
  root.add(clockRim, clockFace);

  // Illuminated dark-blue Czech station sign board: PRAHA-VRŠOVICE
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 96;
  const sctx = signCanvas.getContext('2d')!;
  sctx.fillStyle = '#14335c';
  sctx.fillRect(0, 0, 512, 96);
  sctx.strokeStyle = '#d9e4f2';
  sctx.lineWidth = 6;
  sctx.strokeRect(5, 5, 502, 86);
  sctx.fillStyle = '#f5f8fc';
  sctx.font = 'bold 46px sans-serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('PRAHA-VRŠOVICE', 256, 50);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.generateMipmaps = true;
  signTex.minFilter = THREE.LinearMipmapLinearFilter;
  signTex.magFilter = THREE.LinearFilter;
  signTex.anisotropy = 4;
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 1.65, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xdce8fa, emissiveIntensity: 0.72 }),
  );
  signBoard.position.set(0, 5.2, -6.92);
  root.add(signBoard);

  // Warm illuminated station windows across front (-Z) & rear (+Z) facades
  const groundXs = [-23, -18, -13, -9.5, 9.5, 13, 18, 23];
  for (const side of [-1, 1]) {
    for (const wx of groundXs) {
      const wTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.22), winGlow);
      wTop.position.set(wx, 8.2, side * (Math.abs(wx) > 15 ? 6.95 : 5.95));
      const wLow = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.8, 0.22), winGlow);
      wLow.position.set(wx, 2.8, side * (Math.abs(wx) > 15 ? 6.95 : 5.95));
      root.add(wTop, wLow);
    }
    // Tall arched lobby windows in center gable
    for (const lx of [-3.4, 0, 3.4]) {
      const archWin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.4, 0.26), winGlow);
      archWin.position.set(lx, 2.6, side * 6.72);
      const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.3, 0.26), winGlow);
      upperWin.position.set(lx, 8.3, side * 6.72);
      root.add(archWin, upperWin);
    }
  }

  // Front entrance canopy awning on North side (-Z)
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 3.4), ironMat);
  canopy.position.set(0, 4.15, -7.8);
  const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.14, 3.1), snowMat);
  canopySnow.position.set(0, 4.35, -7.8);
  root.add(canopy, canopySnow);

  return root;
}

export interface CookieRig {
  group: THREE.Group;
  body: THREE.Group;
  halo: THREE.Mesh;
}

/**
 * 21. Floating Czech Christmas cookie (*cukroví*) collectible — Linecké kolečko or sugar-iced star.
 */
export function createChristmasCookieRig(
  kind: 'linecke' | 'star',
  warmGlowTex: THREE.Texture,
): CookieRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const doughMat = new THREE.MeshStandardMaterial({
    color: 0xe3b15b,
    emissive: 0x6b3e10,
    emissiveIntensity: 0.32,
    roughness: 0.65,
  });

  if (kind === 'linecke') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.14, 14), doughMat);
    disc.rotation.x = Math.PI / 2;
    const jam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xb51c29, emissive: 0x5c0910, emissiveIntensity: 0.38, roughness: 0.25 }),
    );
    jam.rotation.x = Math.PI / 2;
    const sugarRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.055, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0xf9f3e8, roughness: 0.92 }),
    );
    sugarRing.position.z = 0.07;
    body.add(disc, jam, sugarRing);
  } else {
    const starShape = new THREE.Shape();
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.5 : 0.22;
      const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
    starGeo.translate(0, 0, -0.07);
    const star = new THREE.Mesh(starGeo, doughMat);
    const icing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.18, 5),
      new THREE.MeshStandardMaterial({ color: 0xfff8ea, emissive: 0x5c4820, emissiveIntensity: 0.28, roughness: 0.4 }),
    );
    icing.rotation.x = Math.PI / 2;
    body.add(star, icing);
  }

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      color: 0xffd56b,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.08;
  group.add(halo);

  return { group, body, halo };
}

/**
 * 22. Grébovka cream plastered masonry gate (*branka*) matched to photo 20261222_113434:
 * tall ochre-cream square piers with stepped stone caps, dark rusticated corner quoins,
 * warm recessed crest plaque, flanking black wrought-iron vertical-bar fence bays,
 * and open double-leaf dark wrought-iron gate swung inward so player walks straight through.
 */
export function createWallGateArch(): THREE.Group {
  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xdccba1, roughness: 0.88 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0xcab88d, roughness: 0.92 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe6d9b6, roughness: 0.84 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x777368, roughness: 0.9 });
  const quoinMat = new THREE.MeshStandardMaterial({ color: 0x4b4840, roughness: 0.86 });
  const crestMat = new THREE.MeshStandardMaterial({ color: 0xb99153, roughness: 0.65, metalness: 0.18 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1d2128, roughness: 0.44, metalness: 0.72 });

  const span = 3.85;
  for (const side of [-1, 1]) {
    const px = side * (span * 0.5 + 0.44);

    // Tall square cream masonry pier with dark plinth + stepped cap
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.92), plinthMat);
    plinth.position.set(px, 0.12, 0);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.08, 0.84), creamMat);
    pier.position.set(px, 1.28, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    const capBase = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.98), capMat);
    capBase.position.set(px, 2.38, 0);
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 0.82), capMat);
    capTop.position.set(px, 2.52, 0);
    const capApex = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.18, 4), capMat);
    capApex.rotation.y = Math.PI / 4;
    capApex.position.set(px, 2.7, 0);
    g.add(plinth, pier, capBase, capTop, capApex);

    // Rusticated dark-stone corner quoins on the outer edge of each gate pier (front + back faces)
    for (let q = 0; q < 5; q++) {
      const qy = 0.52 + q * 0.36;
      const qw = q % 2 === 0 ? 0.24 : 0.16;
      for (const fz of [-1, 1]) {
        const quoin = new THREE.Mesh(new THREE.BoxGeometry(qw, 0.2, 0.08), quoinMat);
        quoin.position.set(px + side * (0.42 - qw * 0.5 + 0.01), qy, fz * 0.43);
        g.add(quoin);
      }
    }

    // Small warm heraldic medallion/crest plaque on the outer front face of the right pier
    if (side === 1) {
      for (const fz of [-1, 1]) {
        const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.06), recessMat);
        plaqueFrame.position.set(px, 1.56, fz * 0.43);
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.07), crestMat);
        plaque.position.set(px, 1.56, fz * 0.445);
        g.add(plaqueFrame, plaque);
      }
    }

    // Open wrought-iron double-leaf gate swung inward so player walks straight through cleanly
    const leaf = new THREE.Group();
    leaf.position.set(side * (span * 0.5 - 0.02), 0.1, 0);
    leaf.rotation.y = side * -1.32;
    const leafW = span * 0.45;
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.07, 0.06), ironMat);
    railTop.position.set(-side * leafW * 0.5, 1.62, 0);
    const railMid = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.05, 0.05), ironMat);
    railMid.position.set(-side * leafW * 0.5, 1.24, 0);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.07, 0.06), ironMat);
    railBot.position.set(-side * leafW * 0.5, 0.22, 0);
    leaf.add(railTop, railMid, railBot);
    for (let b = 0; b <= 7; b++) {
      const bx = -side * (b / 7) * leafW;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.52, 5), ironMat);
      bar.position.set(bx, 0.94, 0);
      leaf.add(bar);
    }
    g.add(leaf);

    // Low wrought-iron flanking fence bay linking gate pier to the adjoining cream park wall
    const bayW = 1.25;
    const bayCx = px + side * (0.42 + bayW * 0.5);
    const bayPlinth = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.42, 0.36), plinthMat);
    bayPlinth.position.set(bayCx, 0.16, 0);
    const bayTop = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.06, 0.06), ironMat);
    bayTop.position.set(bayCx, 1.58, 0);
    const bayMid = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.05, 0.05), ironMat);
    bayMid.position.set(bayCx, 1.22, 0);
    g.add(bayPlinth, bayTop, bayMid);
    for (let b = 1; b <= 5; b++) {
      const bx = px + side * (0.42 + (b / 6) * bayW);
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.22, 5), ironMat);
      picket.position.set(bx, 0.98, 0);
      g.add(picket);
    }
  }

  return g;
}

/**
 * 23. Long Prague apartment block `osm-b-49728101` (`x: 4.9..41.1, z: 85.0..92.6`) with
 * TWO genuine 1-floor-high walk-through tunnels (`x = 13.40` and `x = 33.21`, height = 3.8 m).
 */
export function createTunnelBuilding49728101(baseY: number): THREE.Group {
  const g = new THREE.Group();
  const sageWall = new THREE.MeshStandardMaterial({ color: 0xaeb8b0, roughness: 0.84 });
  const apricotWall = new THREE.MeshStandardMaterial({ color: 0xdfbc96, roughness: 0.84 });
  const creamWall = new THREE.MeshStandardMaterial({ color: 0xded2bd, roughness: 0.84 });
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x565a56, roughness: 0.9 });
  const groundWarmMat = new THREE.MeshStandardMaterial({ color: 0x7c6a56, roughness: 0.9 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x4f5154, roughness: 0.92 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x864736, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa2b6ce, roughness: 0.92 });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.65 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6ad,
    emissive: 0xeea342,
    emissiveIntensity: 0.86,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x2a3644, roughness: 0.22, metalness: 0.35 });
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xffe09c });

  const zMin = 85.0;
  const zMax = 92.6;
  const cz = (zMin + zMax) * 0.5;
  const D = zMax - zMin;
  const tunnelH = 3.8;
  const fullH = 14.0;

  // Solid ground-floor piers flanking BOTH open 1F walk-through tunnels (EXACT preserved geometry!)
  const piers: [number, number, THREE.Material][] = [
    [4.9, 11.6, groundWarmMat],
    [15.2, 31.4, groundMat],
    [35.0, 41.1, groundWarmMat],
  ];
  for (const [x0, x1, mat] of piers) {
    const w = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(w, tunnelH + 3.0, D), mat);
    pier.position.set(cx, baseY + (tunnelH - 3.0) * 0.5, cz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
  }

  // Interior tunnel ceilings, stone portal arches & warm overhead passage lamps
  for (const tx of [13.4, 33.21]) {
    const tw = 3.6;
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.1, 0.25, D + 0.08), innerMat);
    soffit.position.set(tx, baseY + tunnelH - 0.12, cz);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.4), lampGlow);
    lamp.position.set(tx, baseY + tunnelH - 0.26, cz);
    for (const sz of [zMin - 0.08, zMax + 0.08]) {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.72, 0.4, 0.28), trimMat);
      lintel.position.set(tx, baseY + tunnelH + 0.12, sz);
      g.add(lintel);
      for (const side of [-1, 1]) {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.32, tunnelH, 0.28), trimMat);
        jamb.position.set(tx + side * (tw * 0.5 + 0.16), baseY + tunnelH * 0.5, sz);
        g.add(jamb);
      }
    }
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(tw, 0.18, D + 0.6),
      new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.9 }),
    );
    floor.position.set(tx, baseY + 0.05, cz);
    floor.receiveShadow = true;
    g.add(soffit, lamp, floor);
  }

  // Three non-overlapping photo-accurate upper facade bays spanning full width cleanly overhead (y = 3.8 .. 14.0 m)
  const upperH = fullH - tunnelH;
  const bays: [number, number, THREE.Material, boolean][] = [
    [4.9, 16.8, apricotWall, false],
    [16.8, 29.6, sageWall, true], // functionalist bay windows (*arkýře*) matching Sámova photo!
    [29.6, 41.1, creamWall, false],
  ];
  for (const [bx0, bx1, mat, hasBays] of bays) {
    const bw = bx1 - bx0;
    const bcx = (bx0 + bx1) * 0.5;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(bw, upperH, D), mat);
    upper.position.set(bcx, baseY + tunnelH + upperH * 0.5, cz);
    upper.castShadow = true;
    upper.receiveShadow = true;
    g.add(upper);

    // Subtle cantilevered functionalist bay windows (*arkýře*) on the south Sámova facade
    if (hasBays) {
      for (const ax of [20.1, 26.3]) {
        const arkyr = new THREE.Mesh(new THREE.BoxGeometry(2.85, upperH - 0.55, 0.6), mat);
        arkyr.position.set(ax, baseY + tunnelH + upperH * 0.5 - 0.08, zMax + 0.3);
        arkyr.castShadow = true;
        g.add(arkyr);
        for (let r = 0; r < 3; r++) {
          const wy = baseY + tunnelH + 1.85 + r * 3.1;
          const isLit = (r + Math.round(ax)) % 3 !== 0;
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.48, 0.1), winFrameMat);
          frame.position.set(ax, wy, zMax + 0.62);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.26, 0.08), isLit ? winGlow : winDark);
          pane.position.set(ax, wy, zMax + 0.66);
          const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.06), winFrameMat);
          mull.position.set(ax, wy, zMax + 0.71);
          g.add(frame, pane, mull);
        }
      }
    }
  }

  // Crisp white horizontal stringcourses & eaves cornice
  const fullW = 41.1 - 4.9;
  const fullCx = (4.9 + 41.1) * 0.5;
  for (const cy of [baseY + tunnelH + 0.02, baseY + tunnelH + 3.25, baseY + tunnelH + 6.45, baseY + fullH]) {
    const isMajor = Math.abs(cy - (baseY + fullH)) < 0.2 || Math.abs(cy - (baseY + tunnelH)) < 0.25;
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(fullW + (isMajor ? 0.52 : 0.26), isMajor ? 0.32 : 0.16, D + (isMajor ? 0.44 : 0.22)),
      trimMat,
    );
    cornice.position.set(fullCx, cy, cz);
    g.add(cornice);
  }

  // Crisp white-framed casement windows on north & south facades (skipping south sage arkyr slots)
  let seed = 0;
  for (const side of [-1, 1]) {
    const wz = cz + side * (D * 0.5 + 0.06);
    for (let r = 0; r < 3; r++) {
      const wy = baseY + tunnelH + 1.85 + r * 3.1;
      for (let wx = 7.0; wx <= 39.2; wx += 3.1) {
        if (side === 1 && (Math.abs(wx - 20.1) < 1.85 || Math.abs(wx - 26.3) < 1.85)) continue;
        seed++;
        const isLit = (Math.sin(seed * 19.3) * 0.5 + 0.5) > 0.32;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.88, 0.1), winFrameMat);
        frame.position.set(wx, wy, wz);
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.66, 0.08), isLit ? winGlow : winDark);
        win.position.set(wx, wy, wz + side * 0.04);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.2), trimMat);
        sill.position.set(wx, wy - 0.94, wz + side * 0.08);
        g.add(frame, win, sill);
      }
    }
  }

  // Sloped terracotta-toned roof & snow dusting strictly above upper wall
  const roof = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.6, 2.2, D - 0.4), roofMat);
  roof.position.set(fullCx, baseY + fullH + 1.24, cz);
  const snow = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.4, 0.2, D - 0.7), snowMat);
  snow.position.set(fullCx, baseY + fullH + 2.4, cz);
  g.add(roof, snow);

  return g;
}

/**
 * 24. Angled Prague apartment block `osm-b-390778809` with a 2-floor-high (`6.6 m`) walk-through tunnel.
 */
export function createTunnelBuilding390778809(): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xcbc7c1, roughness: 0.85 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x6f6e6d, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xeae6df, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6b453c, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x9fb3cc, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xeca342,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xffe29e });

  const W = 3.5;
  const D = 5.42;
  const tunnelH = 6.6; // 2 full floors tall!
  const fullH = 14.0;
  const pierW = 0.52;

  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, tunnelH + 3.0, D), baseMat);
    pier.position.set(side * (W * 0.5 - pierW * 0.5), (tunnelH - 3.0) * 0.5, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
  }

  // Tall 2-story tunnel soffit, stone portals & warm hanging lamp
  const innerW = W - pierW * 2;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.08, 0.28, D + 0.06), baseMat);
  soffit.position.set(0, tunnelH - 0.14, 0);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), lampGlow);
  lamp.position.set(0, tunnelH - 0.42, 0);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.16, D + 0.5),
    new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.9 }),
  );
  floor.position.set(0, 0.05, 0);
  g.add(soffit, lamp, floor);

  for (const sideZ of [-1, 1]) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.26, 0.4, 0.26), trimMat);
    lintel.position.set(0, tunnelH + 0.1, sideZ * (D * 0.5 + 0.04));
    g.add(lintel);
  }

  // Upper 2 stories cleanly overhead
  const upperH = fullH - tunnelH;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(W, upperH, D), wallMat);
  upper.position.set(0, tunnelH + upperH * 0.5, 0);
  upper.castShadow = true;
  upper.receiveShadow = true;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.32, D + 0.4), trimMat);
  cornice.position.set(0, fullH, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.45, 2.0, D - 0.2), roofMat);
  roof.position.set(0, fullH + 1.0, 0);
  const snow = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.18, D - 0.4), snowMat);
  snow.position.set(0, fullH + 2.08, 0);
  g.add(upper, cornice, roof, snow);

  for (const sideZ of [-1, 1]) {
    for (const wy of [tunnelH + 2.0, tunnelH + 4.9]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.6, 0.14), winGlow);
      win.position.set(0, wy, sideZ * (D * 0.5 + 0.05));
      g.add(win);
    }
  }

  return g;
}

/**
 * 25. Cozy 1-story family house `Smolenská 10` (`osm-b-49723933`) preserving its real OSM polygon,
 * with a crisp bronze plaque bearing white lettering `"Smolenská 10"` on its front facade.
 */
export function createSmolenska10House(
  polygon: Array<{ x: number; z: number }>,
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xecead5, roughness: 0.86 }); // pale cream stucco from Photos 1 & 2
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb05336, roughness: 0.78 }); // warm terracotta tile roof
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa2b6ce, roughness: 0.92 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.82 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xeeaa48,
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });

  const shape = new THREE.Shape();
  polygon.forEach((p, i) => {
    const lx = p.x - centerX;
    const ly = -(p.z - centerZ);
    if (i === 0) shape.moveTo(lx, ly);
    else shape.lineTo(lx, ly);
  });
  shape.closePath();

  const h = 4.0;
  const extrude = new THREE.ExtrudeGeometry(shape, { depth: h + 3.0, bevelEnabled: false });
  extrude.rotateX(-Math.PI / 2);
  extrude.translate(0, -3.0, 0);
  const body = new THREE.Mesh(extrude, wallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.95, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.35, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, h + 0.05, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, h + 1.48, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  g.add(roof, snow);

  // Cozy front windows, door & bronze street plaque with crisp white lettering "Smolenská 10"
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 144);
  grad.addColorStop(0, '#7c532d');
  grad.addColorStop(0.5, '#a4703c');
  grad.addColorStop(1, '#6c4623');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#d7ad73';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 124);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Smolenská 10', 256, 74);

  const plaqueTex = new THREE.CanvasTexture(c);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  plaqueTex.generateMipmaps = true;
  plaqueTex.minFilter = THREE.LinearMipmapLinearFilter;
  plaqueTex.magFilter = THREE.LinearFilter;
  plaqueTex.anisotropy = 4;

  // Mount plaque, door & glowing windows on the south street-facing facade (+Z local)
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.74, 0.16),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.36, metalness: 0.45 }),
  );
  plaque.position.set(-0.6, 2.55, 3.05);
  plaque.rotation.y = 0.25;
  g.add(plaque);

  // Two vintage black wall lanterns flanking the "Smolenská 10" plaque (matching Photo 2!)
  const lanternBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.45, metalness: 0.65 });
  const lanternBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  for (const side of [-1.52, 1.52]) {
    const lx = -0.6 + Math.cos(0.25) * side;
    const lz = 3.05 - Math.sin(0.25) * side + 0.14;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), lanternBodyMat);
    housing.position.set(lx, 2.58, lz);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), lanternBulbMat);
    bulb.position.set(lx, 2.54, lz + 0.03);
    g.add(housing, bulb);
  }

  // Matching bronze plaque with white "S10" lettering mounted proud on the west-facing wall (-X, Edge 6)
  const cW = document.createElement('canvas');
  cW.width = 256;
  cW.height = 144;
  const ctxW = cW.getContext('2d')!;
  const gradW = ctxW.createLinearGradient(0, 0, 256, 144);
  gradW.addColorStop(0, '#7c532d');
  gradW.addColorStop(0.5, '#a4703c');
  gradW.addColorStop(1, '#6c4623');
  ctxW.fillStyle = gradW;
  ctxW.fillRect(0, 0, 256, 144);
  ctxW.strokeStyle = '#d7ad73';
  ctxW.lineWidth = 10;
  ctxW.strokeRect(10, 10, 236, 124);
  ctxW.fillStyle = '#ffffff';
  ctxW.font = 'bold 90px Georgia, serif';
  ctxW.textAlign = 'center';
  ctxW.textBaseline = 'middle';
  ctxW.fillText('S10', 128, 76);

  const plaqueWestTex = new THREE.CanvasTexture(cW);
  plaqueWestTex.colorSpace = THREE.SRGBColorSpace;
  plaqueWestTex.generateMipmaps = true;
  plaqueWestTex.minFilter = THREE.LinearMipmapLinearFilter;
  plaqueWestTex.magFilter = THREE.LinearFilter;
  plaqueWestTex.anisotropy = 4;

  const plaqueWest = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.82, 0.16),
    new THREE.MeshStandardMaterial({ map: plaqueWestTex, roughness: 0.36, metalness: 0.45 }),
  );
  // Exact Edge 6: (13.53,18.43)->(13.20,16.23), mid local (-4.20, +1.85), outward normal (-0.989, +0.148)
  plaqueWest.position.set(-4.38, 2.45, 1.88);
  plaqueWest.rotation.y = Math.atan2(-0.989, 0.148);
  g.add(plaqueWest);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.18), doorMat);
  door.position.set(-2.3, 1.02, 2.98);
  door.rotation.y = 0.25;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.2, 0.12), trimMat);
  doorFrame.position.set(-2.3, 1.08, 2.92);
  doorFrame.rotation.y = 0.25;
  g.add(doorFrame, door);

  for (const wx of [1.25, -0.35]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.15, 0.18), winGlow);
    win.position.set(wx, 1.45, 2.75 - wx * 0.22);
    win.rotation.y = 0.25;
    g.add(win);
  }

  return g;
}

export interface IceRinkRig {
  group: THREE.Group;
  skaters: Array<{ root: THREE.Group; legL: THREE.Mesh; legR: THREE.Mesh; phase: number; speed: number; trackScale: number }>;
}

/**
 * 26. Rounded-rectangle winter ice rink with shimmering ice surface,
 * low wooden boards, frosted snowbanks, festive corner lamps, and 3 skating figures gliding in loops.
 */
export function createOvalIceRink(rx: number, rz: number, cornerR = 2.6): IceRinkRig {
  const group = new THREE.Group();
  const r = Math.min(cornerR, rx - 0.1, rz - 0.1);

  // Glistening procedural ice surface texture (normalized UV mapping over rounded rectangle)
  const ic = document.createElement('canvas');
  ic.width = 256;
  ic.height = 256;
  const ictx = ic.getContext('2d')!;
  const ig = ictx.createRadialGradient(128, 128, 10, 128, 128, 145);
  ig.addColorStop(0, '#cfeafb');
  ig.addColorStop(0.65, '#9bc9ec');
  ig.addColorStop(1, '#79acd4');
  ictx.fillStyle = ig;
  ictx.fillRect(0, 0, 256, 256);
  // Subtle skate blade scratch arcs
  ictx.strokeStyle = 'rgba(255,255,255,0.28)';
  ictx.lineWidth = 1.5;
  for (let i = 0; i < 18; i++) {
    ictx.beginPath();
    ictx.roundRect(18 + i * 4.8, 18 + i * 4.4, 220 - i * 9.6, 220 - i * 8.8, Math.max(8, 52 - i * 2.2));
    ictx.stroke();
  }
  const iceTex = new THREE.CanvasTexture(ic);
  iceTex.colorSpace = THREE.SRGBColorSpace;
  iceTex.generateMipmaps = true;
  iceTex.minFilter = THREE.LinearMipmapLinearFilter;

  // Rounded-rectangle 2D shape extruded vertically then rotated into XZ plane
  const shape = new THREE.Shape();
  shape.moveTo(-rx + r, -rz);
  shape.lineTo(rx - r, -rz);
  shape.absarc(rx - r, -rz + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(rx, rz - r);
  shape.absarc(rx - r, rz - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-rx + r, rz);
  shape.absarc(-rx + r, rz - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-rx, -rz + r);
  shape.absarc(-rx + r, -rz + r, r, Math.PI, Math.PI * 1.5, false);

  const iceGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false, curveSegments: 10 });
  // Map UVs cleanly to 0..1 across full rink bounds so radial ice texture centers nicely
  const posAttr = iceGeo.attributes.position as THREE.BufferAttribute;
  const uvAttr = iceGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvAttr.setXY(i, (px + rx) / (rx * 2), (py + rz) / (rz * 2));
  }
  uvAttr.needsUpdate = true;
  iceGeo.rotateX(-Math.PI / 2);

  const iceMesh = new THREE.Mesh(
    iceGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: iceTex,
      roughness: 0.14,
      metalness: 0.25,
      emissive: 0x3b6894,
      emissiveIntensity: 0.22,
    }),
  );
  iceMesh.position.y = -0.04; // top face sits cleanly at y = 0.20 matching skaters & player ice height
  iceMesh.receiveShadow = true;
  group.add(iceMesh);

  // Solid recessed snow-packed embankment base skirt so no edge ever looks floating across terrain triangles
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false, curveSegments: 8 });
  skirtGeo.rotateX(-Math.PI / 2);
  const skirtMesh = new THREE.Mesh(skirtGeo, new THREE.MeshStandardMaterial({ color: 0x8ea3bf, roughness: 0.94 }));
  skirtMesh.position.y = -0.92;
  skirtMesh.scale.set(1.03, 1, 1.04);
  skirtMesh.receiveShadow = true;
  group.add(skirtMesh);

  // Low outer snow collar & wooden rink boards following rounded-rectangle perimeter
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8cf, roughness: 0.92 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.85 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.5, metalness: 0.7 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe09c });

  const bx = rx + 0.16;
  const bz = rz + 0.16;
  const br = r + 0.16;
  const cx = bx - br;
  const cz = bz - br;
  const pts: Array<{ x: number; z: number }> = [];
  const corners = [
    { x: cx, z: cz, startA: 0 },
    { x: -cx, z: cz, startA: Math.PI * 0.5 },
    { x: -cx, z: -cz, startA: Math.PI },
    { x: cx, z: -cz, startA: Math.PI * 1.5 },
  ];
  const segsPerCorner = 6;
  for (const c of corners) {
    for (let s = 0; s <= segsPerCorner; s++) {
      const a = c.startA + (s / segsPerCorner) * (Math.PI * 0.5);
      pts.push({ x: c.x + Math.cos(a) * br, z: c.z + Math.sin(a) * br });
    }
  }

  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % pts.length];
    const mx = (p0.x + p1.x) * 0.5;
    const mz = (p0.z + p1.z) * 0.5;
    const segLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    if (segLen < 0.05) continue;
    const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);

    const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, segLen + 0.09), boardMat);
    board.position.set(mx, 0.34, mz);
    board.rotation.y = yaw;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, segLen + 0.13), snowMat);
    rim.position.set(mx, 0.65, mz);
    rim.rotation.y = yaw;
    group.add(board, rim);
  }

  // Four festive corner lamp posts outside the rounded corners
  const lampPos: Array<[number, number]> = [
    [rx - 0.5, rz - 0.5],
    [-rx + 0.5, rz - 0.5],
    [-rx + 0.5, -rz + 0.5],
    [rx - 0.5, -rz + 0.5],
  ];
  for (const [lx, lz] of lampPos) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), postMat);
    pole.position.set(lx, 1.6, lz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), bulbMat);
    bulb.position.set(lx, 3.28, lz);
    group.add(pole, bulb);
  }

  // Three cheerful skating figures gliding smoothly in rounded-rectangle loops!
  const coats = [0xa8323e, 0x2c6e58, 0x3b588e];
  const scarves = [0xf2c65e, 0xf2ece1, 0xd8554e];
  const hats = [0xe8e0d2, 0xd89f3c, 0x9c2f3c];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1ccb0, roughness: 0.72 });
  const skateMat = new THREE.MeshStandardMaterial({ color: 0xdbe6f2, roughness: 0.25, metalness: 0.8 });

  const skaters: IceRinkRig['skaters'] = [];
  for (let i = 0; i < 3; i++) {
    const sRoot = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: coats[i], roughness: 0.78 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: scarves[i], roughness: 0.88 });
    const hatMat = new THREE.MeshStandardMaterial({ color: hats[i], roughness: 0.88 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.88, 8), coatMat);
    body.position.y = 0.88;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skinMat);
    head.position.y = 1.5;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 6, 12), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.3;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.34, 8), hatMat);
    hat.position.y = 1.76;

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.2), skateMat);
    legL.position.set(-0.12, 0.32, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;

    sRoot.add(body, head, scarf, hat, legL, legR);
    group.add(sRoot);
    skaters.push({
      root: sRoot,
      legL,
      legR,
      phase: (i / 3) * Math.PI * 2,
      speed: 0.42 + i * 0.11,
      trackScale: 0.56 + (i % 2) * 0.22,
    });
  }

  return { group, skaters };
}

/**
 * 27. Classic charming 3-ball Czech snowman (*sněhulák*) with carrot nose, scarf, bucket hat & stick arms.
 */
export function createSnowman(): THREE.Group {
  const g = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdfe9f5, roughness: 0.92 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x1c1f26, roughness: 0.8 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe66d24, roughness: 0.72 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xb83034, roughness: 0.88 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x2c3645, roughness: 0.82 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b3424, roughness: 0.94 });

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), snowMat);
  b1.position.y = 0.58;
  b1.castShadow = true;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.49, 12, 10), snowMat);
  b2.position.y = 1.48;
  b2.castShadow = true;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), snowMat);
  b3.position.y = 2.16;
  b3.castShadow = true;

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.84;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.06), scarfMat);
  tail.position.set(0.22, 1.56, 0.34);
  tail.rotation.z = -0.25;

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.16, 0.44);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), coalMat);
  eyeL.position.set(-0.12, 2.26, 0.31);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;

  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), coalMat);
    btn.position.set(0, 1.62 - i * 0.22, 0.47 - Math.abs(i - 1) * 0.04);
    g.add(btn);
  }

  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.38, 10), hatMat);
  hat.position.set(0, 2.58, 0);
  hat.rotation.z = 0.1;

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.85, 5), woodMat);
    arm.position.set(side * 0.68, 1.58, 0);
    arm.rotation.z = side * -1.1;
    g.add(arm);
  }

  g.add(b1, b2, b3, scarf, tail, nose, eyeL, eyeR, hat);
  return g;
}

/**
 * 28. Terrain-following outdoor Prague stone staircase linking exact world points A and B with iron handrails.
 */
export function createOutdoorStairs(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  width: number,
): THREE.Group {
  const g = new THREE.Group();
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x7a7f87, roughness: 0.9 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0x5c6068, roughness: 0.92 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x222730, roughness: 0.42, metalness: 0.78 });

  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const dy = by - ay;
  const stepCount = Math.max(12, Math.round(len / 0.68));
  const stepDepth = len / stepCount;

  g.position.set(ax, ay, az);
  g.rotation.y = yaw;

  for (let i = 0; i < stepCount; i++) {
    const t = (i + 0.5) / stepCount;
    const sy = dy * t;
    const sz = len * t;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, stepDepth + 0.1), stepMat);
    tread.position.set(0, sy, sz);
    tread.receiveShadow = true;
    tread.castShadow = true;
    g.add(tread);
  }

  // Low stone stringers & dark wrought-iron handrails along both sides
  const slopeAngle = -Math.atan2(dy, len);
  const slopeLen = Math.hypot(len, dy);
  for (const side of [-1, 1]) {
    const sx = side * (width * 0.5 + 0.14);
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.6, slopeLen + 0.3), cheekMat);
    cheek.position.set(sx, dy * 0.5 + 0.1, len * 0.5);
    cheek.rotation.x = slopeAngle;
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, slopeLen + 0.2, 6), railMat);
    rail.rotation.x = Math.PI / 2 + slopeAngle;
    rail.position.set(sx, dy * 0.5 + 1.02, len * 0.5);
    g.add(cheek, rail);
    for (let p = 0; p <= 4; p++) {
      const pt = p / 4;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.96, 5), railMat);
      post.position.set(sx, dy * pt + 0.54, len * pt);
      g.add(post);
    }
  }

  return g;
}

/**
 * 29. Crisp black-and-white hexagonal-patterned football for Ďolíček pitch.
 */
export function createSoccerBall(radius = 0.34): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2f4f7';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#1d222b';
  const spots: [number, number, number][] = [
    [32, 32, 16], [96, 28, 16], [160, 32, 16], [224, 28, 16],
    [64, 68, 17], [128, 64, 17], [192, 68, 17], [0, 64, 16], [256, 64, 16],
    [32, 102, 15], [96, 100, 15], [160, 102, 15], [224, 100, 15],
  ];
  for (const [x, y, r] of spots) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.04 }),
  );
  ball.castShadow = true;
  ball.receiveShadow = true;
  return ball;
}

/**
 * 30. Modern 4-story apartment building (`osm-b-49728040`, GPS 50.0668155, 14.4446990) with:
 * - flat metallic bronze roof (*plochá bronzová střecha*),
 * - irregularly placed green glazed balconies (*zelené prosklené balkóny*) on all four sides,
 * - brightly illuminated ground-floor **LIDL** supermarket on the SE corner facing the car wash & gas station!
 */
export function createLidlModernBuilding(
  polygon: Array<{ x: number; z: number }>,
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();

  const facadeMat = new THREE.MeshStandardMaterial({ color: 0xe3e6ea, roughness: 0.72 });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x3b4450, roughness: 0.82 });
  const bronzeRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c5c3b, roughness: 0.34, metalness: 0.68 });
  const bronzeTrimMat = new THREE.MeshStandardMaterial({ color: 0x987248, roughness: 0.3, metalness: 0.72 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const greenGlassMat = new THREE.MeshStandardMaterial({
    color: 0x3fa86a,
    emissive: 0x1e5c38,
    emissiveIntensity: 0.32,
    transparent: true,
    opacity: 0.72,
    roughness: 0.16,
    metalness: 0.35,
  });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b5,
    emissive: 0xeca94c,
    emissiveIntensity: 0.82,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.2, metalness: 0.45 });

  // Build exact OSM footprint shape
  const shape = new THREE.Shape();
  polygon.forEach((p, i) => {
    const lx = p.x - centerX;
    const ly = -(p.z - centerZ);
    if (i === 0) shape.moveTo(lx, ly);
    else shape.lineTo(lx, ly);
  });
  shape.closePath();

  const fullH = 13.6; // 4 generous modern floors (3.4m each)
  const groundH = 3.4;

  // Dark commercial ground plinth strictly y ∈ [-3.2, 3.4] (ZERO overlap with upper facade!)
  const baseExt = new THREE.ExtrudeGeometry(shape, { depth: groundH + 3.2, bevelEnabled: false });
  baseExt.rotateX(-Math.PI / 2);
  baseExt.translate(0, -3.2, 0);
  const base = new THREE.Mesh(baseExt, darkBaseMat);
  base.receiveShadow = true;
  g.add(base);

  // Upper 3 residential floors strictly y ∈ [3.4, 13.6] (eliminates ground-floor Z-fighting flicker!)
  const ext = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundH, bevelEnabled: false });
  ext.rotateX(-Math.PI / 2);
  ext.translate(0, groundH, 0);
  const body = new THREE.Mesh(ext, facadeMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle bronze drip-trim cornice dividing commercial ground floor and upper floors (bevelSize clears wall!)
  const dividerExt = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.16, bevelSegments: 1 });
  dividerExt.rotateX(-Math.PI / 2);
  dividerExt.translate(0, groundH - 0.1, 0);
  g.add(new THREE.Mesh(dividerExt, bronzeTrimMat));

  // Flat metallic bronze roof + projecting parapet rim + gentle winter snow drift (strictly above body!)
  const roofExt = new THREE.ExtrudeGeometry(shape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.28, bevelSegments: 1 });
  roofExt.rotateX(-Math.PI / 2);
  roofExt.translate(0, fullH + 0.12, 0);
  const roof = new THREE.Mesh(roofExt, bronzeRoofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowExt = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowExt.rotateX(-Math.PI / 2);
  snowExt.translate(0, fullH + 0.72, 0);
  const snow = new THREE.Mesh(snowExt, snowMat);
  g.add(roof, snow);

  // Signed area guarantees accurate outward normals even on concave L-shaped walls
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Place windows & IRREGULAR green glazed balconies along every outer polygon wall segment (all 4 sides!)
  const detHash = (n: number) => {
    const s = Math.sin(n * 91.7 + 13.3) * 43758.5453;
    return s - Math.floor(s);
  };
  let wSeed = 1;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 3.6) continue;
    const count = Math.floor(segLen / 3.8);
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);

    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.14;
      const wz = a.z + dz * t - centerZ + nz * 0.14;

      for (let floor = 1; floor <= 3; floor++) {
        const wy = floor * 3.25 + 1.85;
        // Keep floor-1 clear right above the glowing LIDL corner fascia signs
        if (floor === 1 && wx > 3.5 && wz > 4.0) continue;
        wSeed++;
        const isLit = detHash(wSeed * 7.1) > 0.34;
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.75, 0.16), isLit ? winGlow : winDark);
        win.position.set(wx, wy, wz);
        win.rotation.y = wallYaw;
        g.add(win);

        // Irregularly mount projecting GREEN GLAZED BALCONIES on all four sides!
        if (detHash(wSeed * 13.7 + floor * 5.3) > 0.52) {
          const balc = new THREE.Group();
          balc.position.set(wx + nx * 0.68, wy - 0.78, wz + nz * 0.68);
          balc.rotation.y = wallYaw;
          const slab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 1.25), bronzeTrimMat);
          const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 0.08), greenGlassMat);
          frontGlass.position.set(0, 0.6, 0.6);
          const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 1.25), greenGlassMat);
          sideL.position.set(-1.14, 0.6, 0);
          const sideR = sideL.clone();
          sideR.position.x = 1.14;
          balc.add(slab, frontGlass, sideL, sideR);
          g.add(balc);
        }
      }
    }
  }

  // Brightly illuminated ground-floor LIDL supermarket on the SE corner facing the car wash & gas station!
  const lc = document.createElement('canvas');
  lc.width = 512;
  lc.height = 192;
  const lctx = lc.getContext('2d')!;
  lctx.fillStyle = '#0050aa';
  lctx.fillRect(0, 0, 512, 192);
  lctx.strokeStyle = '#ffed00';
  lctx.lineWidth = 14;
  lctx.strokeRect(10, 10, 492, 172);
  // Classic yellow disc emblem behind LIDL wordmark
  lctx.beginPath();
  lctx.arc(96, 96, 62, 0, Math.PI * 2);
  lctx.fillStyle = '#ffed00';
  lctx.fill();
  lctx.lineWidth = 7;
  lctx.strokeStyle = '#e30613';
  lctx.stroke();
  lctx.fillStyle = '#0050aa';
  lctx.font = 'bold 46px sans-serif';
  lctx.textAlign = 'center';
  lctx.textBaseline = 'middle';
  lctx.fillText('L', 96, 98);
  // Bold LIDL text
  lctx.fillStyle = '#ffed00';
  lctx.font = '900 108px sans-serif';
  lctx.fillText('LIDL', 318, 104);

  const lidlTex = new THREE.CanvasTexture(lc);
  lidlTex.colorSpace = THREE.SRGBColorSpace;
  lidlTex.generateMipmaps = true;
  lidlTex.minFilter = THREE.LinearMipmapLinearFilter;
  lidlTex.magFilter = THREE.LinearFilter;
  lidlTex.anisotropy = 4;

  const lidlMat = new THREE.MeshStandardMaterial({
    map: lidlTex,
    emissiveMap: lidlTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });
  const lidlBackMat = new THREE.MeshStandardMaterial({ color: 0x004088, roughness: 0.5 });
  const signBoxMats = [lidlMat, lidlMat, lidlBackMat, lidlBackMat, lidlMat, lidlMat];
  const shopGlow = new THREE.MeshStandardMaterial({
    color: 0xe6f2ff,
    emissive: 0xffe4a8,
    emissiveIntensity: 0.88,
    roughness: 0.22,
  });

  // Mount proudly OUTSIDE the real SE walls (centerX=-149.83, centerZ=96.94):
  // Real East wall Edge 3 sits at x=-137.09..-137.45 -> local x ≈ +12.68; place glass/sign at +12.96/+13.14!
  const glassE = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 11.4), shopGlow);
  glassE.position.set(12.98, 1.45, 10.6);
  const signE = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.25, 7.6), signBoxMats);
  signE.position.set(13.22, 4.15, 10.6);
  signE.rotation.y = 0.015;

  // Real South SE wall bump Edge 6 reaches max z=-115.60 -> local z ≈ +18.66; place glass/sign at +18.96/+19.22!
  const glassS = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.7, 0.16), shopGlow);
  glassS.position.set(7.4, 1.45, 18.96);
  const signS = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.25, 0.28), signBoxMats);
  signS.position.set(7.4, 4.15, 19.22);

  g.add(signE, glassE, signS, glassS);
  return g;
}

export interface CornerCafeOptions {
  label: string;
  subtitle?: string;
  signEdges: number[];
  upperColor: number;
  baseColor: number;
  signBg: string;
  signFg: string;
  signBorder: string;
  awningColor: number;
  awningStripeColor: number;
  roofColor: number;
  height: number;
}

function makeCafeSignTexture(
  label: string,
  bg: string,
  fg: string,
  border: string,
  subtitle?: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = label.length > 12 ? 62 : label.length > 6 ? 86 : 112;
  ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(label, c.width * 0.5, subtitle ? 82 : 98, c.width - 48);
  if (subtitle) {
    ctx.globalAlpha = 0.85;
    ctx.font = '600 28px sans-serif';
    ctx.fillText(subtitle, c.width * 0.5, 144, c.width - 48);
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return tex;
}

function makeStripedAwningTexture(mainHex: number, stripeHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const a = '#' + mainHex.toString(16).padStart(6, '0');
  const b = '#' + stripeHex.toString(16).padStart(6, '0');
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? a : b;
    ctx.fillRect(i * sw, 0, sw, c.height);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

/**
 * Corner cafe apartment building preserving the exact real OSM footprint with zero Z-fighting.
 * Ground-floor shopfront sits strictly on y: -3.4 .. +3.55; upper floors sit strictly on y: +3.55 .. height.
 */
export function createCornerCafeBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  opts: CornerCafeOptions,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(8.5, opts.height);
  const groundTop = 3.55;

  const baseMat = new THREE.MeshStandardMaterial({ color: opts.baseColor, roughness: 0.78 });
  const upperMat = new THREE.MeshStandardMaterial({ color: opts.upperColor, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.76 });
  const roofMat = new THREE.MeshStandardMaterial({ color: opts.roofColor, roughness: 0.84 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const cafeGlow = new THREE.MeshStandardMaterial({
    color: 0xffefc9,
    emissive: 0xffb95e,
    emissiveIntensity: 0.96,
    roughness: 0.2,
  });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: 0xf2a544,
    emissiveIntensity: 0.86,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x22303e, roughness: 0.22, metalness: 0.42 });

  // Ground-floor commercial base (strictly -3.4 .. groundTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: groundTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly groundTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, groundTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Projecting stone belt cornice between cafe shopfront and apartments
  const beltGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.04, bevelSegments: 1 });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, groundTop - 0.14, 0);
  g.add(new THREE.Mesh(beltGeo, trimMat));

  // Flat/parapet roof slab sitting strictly above upper volume
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelSize: 0.24, bevelThickness: 0.08, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.12, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.68, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.95, 1, 0.95);
  g.add(roof, snow);

  // Compute outward normal sign from signed polygon area
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Upper residential windows along all sides
  const upperFloors: number[] = [];
  for (let fy = groundTop + 1.85; fy < fullH - 1.0; fy += 3.1) upperFloors.push(fy);
  addWindowsAlongPolygon(g, polygon, centerX, centerZ, upperFloors, 1.15, 1.65, 2.55, 2.4, winGlow, winDark, trimMat, centerX * 0.7 + centerZ * 1.1);

  // Crisp cafe signage, glowing vitrine glass, and striped awnings on requested corner edges
  const signTex = makeCafeSignTexture(opts.label, opts.signBg, opts.signFg, opts.signBorder, opts.subtitle);
  const signFrontMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.62,
    roughness: 0.3,
  });
  const signSideMat = new THREE.MeshStandardMaterial({ color: opts.baseColor, roughness: 0.6 });
  const signMats = [signSideMat, signSideMat, signSideMat, signSideMat, signFrontMat, signSideMat];

  const awningTex = makeStripedAwningTexture(opts.awningColor, opts.awningStripeColor);
  const awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.85, side: THREE.DoubleSide });

  for (const edgeIdx of opts.signEdges) {
    if (edgeIdx < 0 || edgeIdx >= polygon.length) continue;
    const a = polygon[edgeIdx];
    const b = polygon[(edgeIdx + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.8) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    const glassW = Math.max(1.8, Math.min(segLen - 0.55, 4.9));
    const glass = new THREE.Mesh(new THREE.BoxGeometry(glassW, 2.15, 0.14), cafeGlow);
    glass.position.set(mx + nx * 0.14, 1.32, mz + nz * 0.14);
    glass.rotation.y = wallYaw;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.24, 2.38, 0.08), signSideMat);
    frame.position.set(mx + nx * 0.08, 1.32, mz + nz * 0.08);
    frame.rotation.y = wallYaw;
    g.add(frame, glass);

    // Striped slanted canvas awning over the warm cafe window
    const awning = new THREE.Mesh(new THREE.PlaneGeometry(glassW + 0.35, 1.05), awningMat);
    awning.position.set(mx + nx * 0.56, 2.52, mz + nz * 0.56);
    awning.rotation.set(-0.98, wallYaw, 0, 'YXZ');
    g.add(awning);

    // Crisp proud signboard mounted right on the fascia band above the awning
    const signW = Math.max(2.1, Math.min(segLen - 0.3, 4.8));
    const signH = signW < 3.0 ? 0.88 : 1.1;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, signH, 0.18), signMats);
    sign.position.set(mx + nx * 0.26, groundTop + 0.42, mz + nz * 0.26);
    sign.rotation.y = wallYaw;
    g.add(sign);
  }

  return g;
}

/**
 * 18. School building "Kouzelné školy" at GPS 50.0711873, 14.4523896 (`osm-b-49723988`).
 * Features crisp non-overlapping wall/skirt/roof volumes, "Kouzelné školy" fascia signage,
 * and ALL ground-floor windows genuinely arched (*oblouková okna*) on every facade.
 */
export function createKouzelneSkolyBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const wallH = 5.4;

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x5d5752, roughness: 0.92 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0e4cd, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xcfb997, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4c535e, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.65 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffebb8,
    emissive: 0xf5b14e,
    emissiveIntensity: 0.94,
    roughness: 0.2,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x243444, roughness: 0.22, metalness: 0.36 });

  // Deep terrain foundation skirt (strictly y: -3.2 .. +0.2 — zero overlap with main walls!)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 3.4, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -3.2, 0);
  g.add(new THREE.Mesh(skirtGeo, plinthMat));

  // Main warm cream facade (strictly y: +0.2 .. wallH + 0.12)
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: wallH - 0.08, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, 0.2, 0);
  const body = new THREE.Mesh(bodyGeo, wallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle horizontal belt course separating arched ground floor from upper floor
  const beltGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.03, bevelSegments: 1 });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, 2.95, 0);
  g.add(new THREE.Mesh(beltGeo, trimMat));

  // Flat cornice roof slab + snow cap (bevel bottom strictly above body top)
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelSize: 0.26, bevelThickness: 0.08, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, wallH + 0.24, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, wallH + 0.78, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.95, 1, 0.95);
  g.add(roof, snow);

  // Reusable genuine arched window geometry (2D shape extruded along +Z so arch points strictly +Y!)
  const wW = 1.06;
  const rectH = 1.18;
  const makeArchGeo = (pad: number, depth: number) => {
    const rw = wW * 0.5 + pad;
    const s = new THREE.Shape();
    s.moveTo(-rw, 0);
    s.lineTo(rw, 0);
    s.lineTo(rw, rectH);
    s.absarc(0, rectH, rw, 0, Math.PI, false);
    s.lineTo(-rw, 0);
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 12 });
  };
  const archFrameGeo = makeArchGeo(0.11, 0.12);
  const archGlassGeo = makeArchGeo(0, 0.08);
  const sillGeo = new THREE.BoxGeometry(wW + 0.34, 0.14, 0.28);
  const mullionVGeo = new THREE.BoxGeometry(0.06, rectH + wW * 0.48, 0.05);
  const mullionHGeo = new THREE.BoxGeometry(wW + 0.02, 0.06, 0.05);

  // Signed polygon area handles negative winding cleanly on osm-b-49723988
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // ALL ground-floor windows on EVERY exterior facade are arched (*oblouková okna*)
  let seed = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.8) continue;
    const count = Math.max(1, Math.floor(segLen / 2.2));
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);

    for (let c = 0; c < count; c++) {
      seed++;
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.02;
      const wz = a.z + dz * t - centerZ + nz * 0.02;
      const isLit = (Math.sin(seed * 17.3) * 0.5 + 0.5) > 0.22;

      const winGroup = new THREE.Group();
      winGroup.position.set(wx, 0.88, wz);
      winGroup.rotation.y = wallYaw;

      const frame = new THREE.Mesh(archFrameGeo, frameMat);
      frame.position.z = 0.02;
      const glass = new THREE.Mesh(archGlassGeo, isLit ? winGlow : winDark);
      glass.position.z = 0.1;
      const sill = new THREE.Mesh(sillGeo, trimMat);
      sill.position.set(0, -0.05, 0.12);
      const mV = new THREE.Mesh(mullionVGeo, frameMat);
      mV.position.set(0, (rectH + wW * 0.48) * 0.5, 0.19);
      const mH = new THREE.Mesh(mullionHGeo, frameMat);
      mH.position.set(0, rectH, 0.19);

      winGroup.add(frame, glass, sill, mV, mH);
      g.add(winGroup);
    }
  }

  // Neat upper-floor rectangular windows
  addWindowsAlongPolygon(g, polygon, centerX, centerZ, [4.25], 1.0, 1.35, 2.5, 2.2, winGlow, winDark, trimMat, 52.7);

  // Proud crisp "Kouzelné školy" signage on the main North & South facades (edges 5, 7, 1, 3)
  const schoolTex = makeCafeSignTexture('Kouzelné školy', '#1e3552', '#f7df9d', '#d8b468');
  const schoolSignFront = new THREE.MeshStandardMaterial({
    map: schoolTex,
    emissiveMap: schoolTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.58,
    roughness: 0.3,
  });
  const schoolSignSide = new THREE.MeshStandardMaterial({ color: 0x16293f, roughness: 0.5 });
  const schoolMats = [schoolSignSide, schoolSignSide, schoolSignSide, schoolSignSide, schoolSignFront, schoolSignSide];

  for (const edgeIdx of [1, 5, 7]) {
    if (edgeIdx >= polygon.length) continue;
    const a = polygon[edgeIdx];
    const b = polygon[(edgeIdx + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    const sign = new THREE.Mesh(new THREE.BoxGeometry(Math.min(4.6, segLen - 0.5), 0.92, 0.16), schoolMats);
    sign.position.set(mx + nx * 0.28, 3.06, mz + nz * 0.28);
    sign.rotation.y = wallYaw;
    g.add(sign);
  }

  return g;
}

export type SamovaFacadeStyle =
  | 'functionalist-sage'
  | 'warm-apricot'
  | 'historic-pharmacy'
  | 'historic-ochre'
  | 'classic-cream'
  | 'classic-gray';

export interface SamovaFacadeSpec {
  style: SamovaFacadeStyle;
  streetSide: 'north' | 'south';
  isShop9?: boolean;
  isPharmacy?: boolean;
  hasGarage?: boolean;
  upperTint?: number;
}

/** Exact mapping of Sámova street OSM buildings (looking East from 50.0671417, 14.4488347) to reference photo styles. */
export const SAMOVA_FACADE_SPECS: Record<string, SamovaFacadeSpec> = {
  // Left (North) side looking East toward Ďolíček
  'osm-b-49728076': { style: 'functionalist-sage', streetSide: 'north', isShop9: true },
  'osm-b-49728078': { style: 'functionalist-sage', streetSide: 'north' },
  'osm-b-390210820': { style: 'warm-apricot', streetSide: 'north' },
  'osm-b-390210821': { style: 'warm-apricot', streetSide: 'north', upperTint: 0xcf9458 },
  'osm-b-49728104': { style: 'classic-cream', streetSide: 'north' },
  'osm-b-49728105': { style: 'classic-gray', streetSide: 'north' },
  // Right (South) side looking East toward Ďolíček
  'osm-b-49731007': { style: 'historic-pharmacy', streetSide: 'south', isPharmacy: true },
  'osm-b-49731008': { style: 'historic-pharmacy', streetSide: 'south' },
  'osm-b-49731009': { style: 'historic-ochre', streetSide: 'south', hasGarage: true },
  'osm-b-179555634': { style: 'classic-cream', streetSide: 'south' },
  'osm-b-49731020': { style: 'historic-ochre', streetSide: 'south' },
  'osm-b-49731021': { style: 'classic-cream', streetSide: 'south' },
  'osm-b-49731023': { style: 'classic-gray', streetSide: 'south' },
  'osm-b-49731024': { style: 'classic-gray', streetSide: 'south' },
  'osm-b-49731022': { style: 'classic-gray', streetSide: 'south' },
  'osm-b-49731013': { style: 'classic-gray', streetSide: 'south' },
  'osm-b-49731031': { style: 'classic-gray', streetSide: 'south' },
  'osm-b-49731032': { style: 'classic-cream', streetSide: 'south' },
};

function makePharmacySignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3f1e9';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#0e7a48';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  // Green pharmacy cross circle badge
  ctx.beginPath();
  ctx.arc(96, 72, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#0e7a48';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(86, 44, 20, 56);
  ctx.fillRect(68, 62, 56, 20);
  // Bold green PHARMACY lettering
  ctx.fillStyle = '#0b6e41';
  ctx.font = '800 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PHARMACY', 442, 76);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return tex;
}

function makeLekarnaSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 416;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3f1e9';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#0e7a48';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  ctx.fillStyle = '#0b6e41';
  ctx.font = '800 68px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LÉKÁRNA', c.width / 2, c.height / 2 + 5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 2;
  return tex;
}

function makeWireShutterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f2b22';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#557d5a';
  ctx.lineWidth = 4;
  for (let i = -256; i < 512; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  return tex;
}

function makeRusticatedStuccoTexture(baseHex: number, lineHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#' + lineHex.toString(16).padStart(6, '0');
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1.5);
  return tex;
}

function makeHouseNumberPlaqueTexture(num: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1c2f59';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#f2efe6';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 112, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num, 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Photo-accurate Sámova street facade builder preserving the exact real OSM footprint
 * with strictly stacked non-overlapping base/upper/roof volumes (zero Z-fighting).
 */
export function createSamovaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: SamovaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(8.4, height);
  const groundTop = 3.45;

  const palette = {
    'functionalist-sage': { upper: 0xaeb8b0, base: 0x525753, roof: 0x595e62, trim: 0xf1eee6 },
    'warm-apricot': { upper: spec.upperTint ?? 0xdfbc96, base: 0x736352, roof: 0x864736, trim: 0xf2ebe0 },
    'historic-pharmacy': { upper: 0xede0a8, base: 0xc9b482, roof: 0x824c3a, trim: 0xf8f5ec },
    'historic-ochre': { upper: 0xcf8f3f, base: 0x997043, roof: 0x734433, trim: 0xf4eee0 },
    'classic-cream': { upper: 0xded2bd, base: 0x786e60, roof: 0x675b53, trim: 0xf3eee3 },
    'classic-gray': { upper: 0xc7ccd0, base: 0x4c5156, roof: 0x525860, trim: 0xeff2f4 },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.88 });
  const upperMat =
    spec.style === 'historic-ochre'
      ? new THREE.MeshStandardMaterial({
          map: makeRusticatedStuccoTexture(palette.upper, 0xa86f2c),
          roughness: 0.84,
        })
      : new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1f, roughness: 0.76 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0x7f858b, roughness: 0.55, metalness: 0.4 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.86,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  // Ground-floor base (strictly y: -3.2 .. groundTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: groundTop + 3.2, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.2, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: groundTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, groundTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Horizontal cornice belt separating ground floor & upper apartments
  const beltGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.04, bevelSegments: 1 });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, groundTop - 0.12, 0);
  g.add(new THREE.Mesh(beltGeo, trimMat));

  // Historicist intermediate floor ledges matching the Neo-Renaissance right side of Sámova photo
  if (spec.style === 'historic-pharmacy' || spec.style === 'historic-ochre' || spec.style === 'classic-cream') {
    for (let fy = groundTop + 3.1; fy < fullH - 1.4; fy += 3.1) {
      const fGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.03, bevelSegments: 1 });
      fGeo.rotateX(-Math.PI / 2);
      fGeo.translate(0, fy, 0);
      g.add(new THREE.Mesh(fGeo, trimMat));
    }
  }

  // Roof overhang & snow blanket strictly above upper wall
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.08, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.78, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.95, 1, 0.95);
  g.add(roof, snow);

  // Outward normal sign from signed polygon area
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor Y levels matching Prague multi-story ceiling heights
  const upperFloors: number[] = [];
  for (let fy = groundTop + 1.8; fy < fullH - 1.1; fy += 3.1) upperFloors.push(fy);

  // Ornate street-facing architectural details matching the exact attached photograph!
  const targetNz = spec.streetSide === 'north' ? 1 : -1;
  const isOrnate = spec.style === 'historic-pharmacy' || spec.style === 'historic-ochre';
  let seed = Math.round(centerX * 13 + centerZ * 7);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.9) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const isUvnFace = !!spec.isPharmacy && nx < -0.75 && segLen >= 4.0;
    const isChamfer = !!spec.isPharmacy && nx < -0.45 && nz < -0.45;
    const isStreetFace = nz * targetNz > 0.72 || isUvnFace;
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Hero LÉKÁRNA chamfered NW corner facing 50.0670950, 14.4486291 (dark door, green cross, 2 statue niches, curved gable dormer)
    if (isChamfer) {
      const greenCrossMat = new THREE.MeshBasicMaterial({ color: 0x10a357 });
      const statueMat = new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.78 });
      const nicheRecessMat = new THREE.MeshStandardMaterial({ color: 0xa4946e, roughness: 0.9 });
      // Dark wood corner portal door + framed white transom bar
      const cDoorFr = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.48, 0.2), trimMat);
      cDoorFr.position.set(mx + nx * 0.14, 1.24, mz + nz * 0.14);
      cDoorFr.rotation.y = wallYaw;
      const cDoor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.26, 0.24), doorMat);
      cDoor.position.set(mx + nx * 0.15, 1.13, mz + nz * 0.15);
      cDoor.rotation.y = wallYaw;
      // Glowing green pharmacy cross nestled cleanly inside the corner transom
      const cCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.08), greenCrossMat);
      const cCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.08), greenCrossMat);
      cCrossV.position.set(mx + nx * 0.27, 2.02, mz + nz * 0.27);
      cCrossH.position.set(mx + nx * 0.27, 2.02, mz + nz * 0.27);
      cCrossV.rotation.y = wallYaw;
      cCrossH.rotation.y = wallYaw;
      // Wrapping LÉKÁRNA fascia plaque flush with flanking PHARMACY signs (y=2.98, h=1.0, offset=0.22, d=0.18)
      const lekTex = makeLekarnaSignTexture();
      const lekMat = new THREE.MeshStandardMaterial({
        map: lekTex,
        emissiveMap: lekTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.55,
        roughness: 0.28,
      });
      const cSign = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.0, 0.18), [
        trimMat, trimMat, trimMat, trimMat, lekMat, trimMat,
      ]);
      cSign.position.set(mx + nx * 0.22, 2.98, mz + nz * 0.22);
      cSign.rotation.y = wallYaw;
      g.add(cDoorFr, cDoor, cCrossV, cCrossH, cSign);

      // Two stacked ornate white-framed arched niches with classical statues (2F & 3F)
      for (const ny of [upperFloors[0] ?? 5.2, upperFloors[1] ?? 8.3]) {
        const ng = new THREE.Group();
        ng.position.set(mx + nx * 0.22, ny, mz + nz * 0.22);
        ng.rotation.y = wallYaw;
        const nFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.16), trimMat);
        const nBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.56, 0.18), nicheRecessMat);
        const nCorbel = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 0.32), trimMat);
        nCorbel.position.set(0, -1.04, 0.08);
        const nArch = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.2, 12, 1, false, 0, Math.PI), trimMat);
        nArch.rotation.z = Math.PI / 2;
        nArch.rotation.y = Math.PI / 2;
        nArch.position.set(0, 0.96, 0.02);
        // Sculpted classical figure with plinth, draped robe, shoulders, and head
        const sPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), trimMat);
        sPlinth.position.set(0, -0.7, 0.12);
        const sRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.62, 8), statueMat);
        sRobe.position.set(0, -0.32, 0.14);
        const sTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.22), statueMat);
        sTorso.position.set(0, 0.1, 0.14);
        const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), statueMat);
        sHead.position.set(0, 0.35, 0.14);
        ng.add(nFrame, nBack, nCorbel, nArch, sPlinth, sRobe, sTorso, sHead);
        g.add(ng);
      }

      // Iconic curved Baroque/Neo-Renaissance gable dormer above the corner chamfer
      const cg = new THREE.Group();
      cg.position.set(mx + nx * 0.18, fullH + 0.82, mz + nz * 0.18);
      cg.rotation.y = wallYaw;
      const gBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.5, 0.45), upperMat);
      const gCap = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.52, 12, 1, false, 0, Math.PI), trimMat);
      gCap.rotation.z = Math.PI / 2;
      gCap.rotation.y = Math.PI / 2;
      gCap.position.y = 0.72;
      const gWin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.95, 0.52), winDark);
      const gFinial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), trimMat);
      gFinial.position.set(0, 1.78, 0.04);
      cg.add(gBase, gCap, gWin, gFinial);
      g.add(cg);
      continue;
    }
    if (segLen < 2.2) continue;

    if (isStreetFace && segLen >= 4.2 && (spec.style === 'functionalist-sage' || spec.style === 'warm-apricot')) {
      // Cantilevered boxy bay windows (*arkýře*) matching the left foreground of Sámova photo!
      const bayCount = segLen >= 7.2 ? 2 : 1;
      for (let bi = 0; bi < bayCount; bi++) {
        const bt = (bi + 0.5) / bayCount;
        const bx = a.x + dx * bt - centerX;
        const bz = a.z + dz * bt - centerZ;
        const bayH = fullH - groundTop - 0.5;
        const bayW = Math.min(2.6, (segLen / bayCount) * 0.58);
        const bay = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, 0.58), upperMat);
        bay.position.set(bx + nx * 0.29, groundTop + 0.22 + bayH * 0.5, bz + nz * 0.29);
        bay.rotation.y = wallYaw;
        bay.castShadow = true;
        g.add(bay);

        // Wide crisp white-framed casement windows mounted proud on bay window face
        for (const fy of upperFloors) {
          seed++;
          const isLit = (Math.sin(seed * 21.7) * 0.5 + 0.5) > 0.3;
          const wg = new THREE.Group();
          wg.position.set(bx + nx * 0.62, fy, bz + nz * 0.62);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(bayW * 0.72, 1.38, 0.1), trimMat));
          const glass = new THREE.Mesh(new THREE.BoxGeometry(bayW * 0.62, 1.18, 0.08), isLit ? winGlow : winDark);
          glass.position.z = 0.04;
          const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, 0.06), trimMat);
          mull.position.z = 0.09;
          wg.add(glass, mull);
          g.add(wg);
        }
      }
    } else if (isStreetFace && isOrnate && segLen >= 3.2) {
      // Historicist Neo-Renaissance white window surrounds with alternating triangular & curved pediments!
      const count = Math.max(2, Math.floor(segLen / 2.25));
      for (let c = 0; c < count; c++) {
        const t = (c + 0.5) / count;
        const wx = a.x + dx * t - centerX;
        const wz = a.z + dz * t - centerZ;
        upperFloors.forEach((fy, fIdx) => {
          seed++;
          const isLit = (Math.sin(seed * 15.1) * 0.5 + 0.5) > 0.28;
          const wg = new THREE.Group();
          wg.position.set(wx + nx * 0.08, fy, wz + nz * 0.08);
          wg.rotation.y = wallYaw;

          // Molded white surround + recessed glass + central mullion + sill
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.88, 0.12), trimMat));
          const pane = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.54, 0.08), isLit ? winGlow : winDark);
          pane.position.z = 0.05;
          const mV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.58, 0.06), trimMat);
          mV.position.z = 0.1;
          const sill = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.24), trimMat);
          sill.position.set(0, -0.96, 0.08);
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.22), trimMat);
          lintel.position.set(0, 0.98, 0.07);
          wg.add(pane, mV, sill, lintel);

          // Alternate triangular pediment and curved segmental arch pediment across floors!
          if ((fIdx + c) % 2 === 0) {
            const triShape = new THREE.Shape();
            triShape.moveTo(-0.82, 0);
            triShape.lineTo(0.82, 0);
            triShape.lineTo(0, 0.36);
            triShape.closePath();
            const pedGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.18, bevelEnabled: false });
            const ped = new THREE.Mesh(pedGeo, trimMat);
            ped.position.set(0, 1.05, 0.01);
            wg.add(ped);
          } else {
            const archShape = new THREE.Shape();
            archShape.moveTo(-0.78, 0);
            archShape.absarc(0, -0.45, 0.89, Math.PI * 0.17, Math.PI * 0.83, false);
            archShape.closePath();
            const pedGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.18, bevelEnabled: false, curveSegments: 10 });
            const ped = new THREE.Mesh(pedGeo, trimMat);
            ped.position.set(0, 1.04, 0.01);
            wg.add(ped);
          }

          g.add(wg);
        });
      }
    } else if (segLen >= 2.6) {
      // Clean standard white-framed Prague windows along side/rear walls and gray modernist blocks
      const spacing = spec.style === 'classic-gray' ? 2.15 : 2.5;
      const count = Math.max(1, Math.floor(segLen / spacing));
      for (let c = 0; c < count; c++) {
        const t = (c + 0.5) / count;
        const wx = a.x + dx * t - centerX + nx * 0.06;
        const wz = a.z + dz * t - centerZ + nz * 0.06;
        for (const fy of upperFloors) {
          seed++;
          const isLit = (Math.sin(seed * 17.9) * 0.5 + 0.5) > 0.34;
          const wg = new THREE.Group();
          wg.position.set(wx, fy, wz);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.62, 0.1), trimMat));
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.42, 0.08), isLit ? winGlow : winDark);
          pane.position.z = 0.04;
          wg.add(pane);
          g.add(wg);
        }
      }
    }

    // Ground-floor photo-specific storefronts on the street-facing wall!
    if (isStreetFace && segLen >= 4.0) {
      if (spec.isShop9) {
        // White fascia band + green wire-mesh shuttered storefront + roll-up metal door + blue "9" plaque
        const fascia = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.8, 0.68, 0.16), trimMat);
        fascia.position.set(mx + nx * 0.12, 2.86, mz + nz * 0.12);
        fascia.rotation.y = wallYaw;
        const wireMat = new THREE.MeshStandardMaterial({ map: makeWireShutterTexture(), roughness: 0.7 });
        const shopWin = new THREE.Mesh(new THREE.BoxGeometry(Math.min(4.8, segLen - 2.6), 2.1, 0.12), wireMat);
        shopWin.position.set(mx - (dx / segLen) * 0.7 + nx * 0.1, 1.38, mz - (dz / segLen) * 0.7 + nz * 0.1);
        shopWin.rotation.y = wallYaw;
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.14), shutterMat);
        door.position.set(mx + (dx / segLen) * (segLen * 0.28) + nx * 0.12, 1.24, mz + (dz / segLen) * (segLen * 0.28) + nz * 0.12);
        door.rotation.y = wallYaw;
        const plaqueMat = new THREE.MeshBasicMaterial({ map: makeHouseNumberPlaqueTexture('9') });
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.08), plaqueMat);
        plaque.position.set(mx + (dx / segLen) * (segLen * 0.16) + nx * 0.18, 2.35, mz + (dz / segLen) * (segLen * 0.16) + nz * 0.18);
        plaque.rotation.y = wallYaw;
        g.add(fascia, shopWin, door, plaque);
      } else if (spec.isPharmacy) {
        // Classic white & green "+ PHARMACY" sign + twin glowing shopfront windows + paneled wooden portal door
        const pharmTex = makePharmacySignTexture();
        const pharmMat = new THREE.MeshStandardMaterial({
          map: pharmTex,
          emissiveMap: pharmTex,
          emissive: 0xffffff,
          emissiveIntensity: 0.55,
          roughness: 0.28,
        });
        const signMats = [trimMat, trimMat, trimMat, trimMat, pharmMat, trimMat];
        const signW = Math.min(6.7, segLen - 0.15);
        const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 1.0, 0.18), signMats);
        sign.position.set(mx + nx * 0.22, 2.98, mz + nz * 0.22);
        sign.rotation.y = wallYaw;
        const pDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 0.14), doorMat);
        pDoor.position.set(mx - (dx / segLen) * (segLen * 0.24) + nx * 0.12, 1.22, mz - (dz / segLen) * (segLen * 0.24) + nz * 0.12);
        pDoor.rotation.y = wallYaw;
        for (const off of [0.1, 0.3]) {
          const pw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.12), winGlow);
          pw.position.set(mx + (dx / segLen) * (segLen * off) + nx * 0.12, 1.48, mz + (dz / segLen) * (segLen * off) + nz * 0.12);
          pw.rotation.y = wallYaw;
          g.add(pw);
        }
        g.add(sign, pDoor);
        // Add flanking curved Baroque gable dormer above Sámova & U Vršovického nádraží facades
        if (segLen >= 6.0) {
          const dDorm = new THREE.Group();
          dDorm.position.set(mx + nx * 0.12, fullH + 0.78, mz + nz * 0.12);
          dDorm.rotation.y = wallYaw;
          const db = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 0.42), upperMat);
          const dc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.48, 12, 1, false, 0, Math.PI), trimMat);
          dc.rotation.z = Math.PI / 2;
          dc.rotation.y = Math.PI / 2;
          dc.position.y = 0.6;
          const dw = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.78, 0.48), winDark);
          dDorm.add(db, dc, dw);
          g.add(dDorm);
        }
      } else if (spec.hasGarage) {
        // Dark brown wooden portal door + wide gray garage shutter on mustard-ochre building
        const gDoor = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.35, 0.14), shutterMat);
        gDoor.position.set(mx - (dx / segLen) * 1.1 + nx * 0.12, 1.22, mz - (dz / segLen) * 1.1 + nz * 0.12);
        gDoor.rotation.y = wallYaw;
        const pDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.3, 0.14), doorMat);
        pDoor.position.set(mx + (dx / segLen) * 1.65 + nx * 0.12, 1.22, mz + (dz / segLen) * 1.65 + nz * 0.12);
        pDoor.rotation.y = wallYaw;
        g.add(gDoor, pDoor);
      } else if (spec.style === 'classic-gray') {
        // Dark ground-floor shopfront windows typical of the far eastern Sámova block
        const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen - 1.2, 4.4), 2.0, 0.12), winDark);
        shopGlass.position.set(mx + nx * 0.1, 1.35, mz + nz * 0.1);
        shopGlass.rotation.y = wallYaw;
        g.add(shopGlass);
      }
    }
  }

  return g;
}

/**
 * Grébovka-side 4-story apartment house `osm-b-49723956` (GPS 50.0695931, 14.4490670):
 * - West-facing facade (`edge 4`, toward Grébovka): COMPLETELY BLANK (zero windows).
 * - North-facing facade (`edge 0`, toward Grébovka): BRIGHT ORANGE with small windows
 *   side-by-side across 4 floors, and a central vertical GRAY panel (~1/5 width).
 */
export function createGrebovkaOrangeGrayHouse(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(14.5, height);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x565a5e, roughness: 0.92 });
  const sideWallMat = new THREE.MeshStandardMaterial({ color: 0xdccdb8, roughness: 0.86 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xe0782d, roughness: 0.82 });
  const grayStripMat = new THREE.MeshStandardMaterial({ color: 0x8e9399, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1ede5, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x61564f, roughness: 0.84 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.86,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x243342, roughness: 0.22, metalness: 0.36 });

  // Ground plinth skirt (strictly y: -3.2 .. +0.35 — zero overlap with main body!)
  const skirtGeo = new THREE.ExtrudeGeometry(shape, { depth: 3.55, bevelEnabled: false });
  skirtGeo.rotateX(-Math.PI / 2);
  skirtGeo.translate(0, -3.2, 0);
  g.add(new THREE.Mesh(skirtGeo, plinthMat));

  // Main body volume (strictly y: +0.35 .. fullH)
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - 0.35, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, 0.35, 0);
  const body = new THREE.Mesh(bodyGeo, sideWallMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Roof overhang & snow blanket strictly above body
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelSize: 0.24, bevelThickness: 0.08, bevelSegments: 1 });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.14, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.72, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.95, 1, 0.95);
  g.add(roof, snow);

  // Compute outward normals via signed area
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const panelH = fullH - 0.4;
  const floors4 = [2.45, 6.0, 9.55, 13.1]; // 4 crisp horizontal window rows

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.8) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // West-facing blank facade toward Grébovka (edge 4: n ≈ (-0.80, +0.60)): ZERO windows!
    if (nx < -0.65 && nz > 0.25) {
      continue;
    }

    // North-facing orange facade toward Grébovka (edge 0: n ≈ (-0.67, -0.74)):
    // Bright orange wall + vertical center gray panel (~1/5 width) + small windows side-by-side in 4 floors!
    if (nz < -0.55 && segLen > 7.5) {
      const orangePanel = new THREE.Mesh(new THREE.BoxGeometry(segLen, panelH, 0.14), orangeMat);
      orangePanel.position.set(mx + nx * 0.08, 0.35 + panelH * 0.5, mz + nz * 0.08);
      orangePanel.rotation.y = wallYaw;
      orangePanel.receiveShadow = true;
      g.add(orangePanel);

      // Vertical gray center section (~1/5 of facade width) proud of orange wall so zero Z-fighting
      const grayW = segLen * 0.2;
      const grayPanel = new THREE.Mesh(new THREE.BoxGeometry(grayW, panelH + 0.04, 0.16), grayStripMat);
      grayPanel.position.set(mx + nx * 0.15, 0.35 + panelH * 0.5, mz + nz * 0.15);
      grayPanel.rotation.y = wallYaw;
      grayPanel.receiveShadow = true;
      g.add(grayPanel);

      // Small windows placed side-by-side across 4 floors (5 columns across the facade: 2 orange, 1 gray, 2 orange)
      const cols = 5;
      for (let c = 0; c < cols; c++) {
        const t = (c + 0.5) / cols;
        const wx = a.x + dx * t - centerX;
        const wz = a.z + dz * t - centerZ;
        const isCenterGray = c === 2;
        const outDist = isCenterGray ? 0.25 : 0.18;
        for (let f = 0; f < floors4.length; f++) {
          const isLit = (c + f * 2) % 3 !== 0;
          const wg = new THREE.Group();
          wg.position.set(wx + nx * outDist, floors4[f], wz + nz * outDist);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.08), trimMat));
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.06), isLit ? winGlow : winDark);
          pane.position.z = 0.03;
          wg.add(pane);
          g.add(wg);
        }
      }
      continue;
    }

    // Standard windows on the other (east/south) walls
    const count = Math.max(1, Math.floor(segLen / 2.6));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.06;
      const wz = a.z + dz * t - centerZ + nz * 0.06;
      for (let f = 0; f < floors4.length; f++) {
        const isLit = (i + c + f) % 3 !== 1;
        const wg = new THREE.Group();
        wg.position.set(wx, floors4[f], wz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.48, 0.1), trimMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.28, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);
        g.add(wg);
      }
    }
  }

  return g;
}

export type RostovskaFacadeStyle =
  | 'corner-turret'
  | 'taupe-historic'
  | 'modern-white'
  | 'terracotta-gable'
  | 'balcony-gray';

export interface RostovskaFacadeSpec {
  style: RostovskaFacadeStyle;
  streetSide?: 'north' | 'south';
  upperTint?: number;
  roofTint?: number;
  hasBalconies?: boolean;
  /** Hero north-of-Botič treatment (Photo 20261223_093359): off-white south face, dark glass penthouse, gray-blue standing-seam gable roof. */
  southHeroMode?: boolean;
}

/** Exact mapping of Rostovská street buildings matching corner photo & elevated Botič-north photo (50.0674103, 14.4494482). */
export const ROSTOVSKA_FACADE_SPECS: Record<string, RostovskaFacadeSpec> = {
  'osm-b-49723945': { style: 'corner-turret', streetSide: 'north' },
  'osm-b-49723944': { style: 'taupe-historic', streetSide: 'north' },
  'osm-b-306149208': { style: 'modern-white', streetSide: 'north' },
  'osm-b-49728107': { style: 'terracotta-gable', streetSide: 'south', upperTint: 0xcc7b52, roofTint: 0x6f8092, southHeroMode: true },
  'osm-b-49728106': { style: 'terracotta-gable', streetSide: 'south', upperTint: 0xdfb193, roofTint: 0xb45c3c },
  'osm-b-49728118': { style: 'balcony-gray', streetSide: 'south', upperTint: 0xd9bfab, roofTint: 0xa8583c, hasBalconies: true },
  'osm-b-49728119': { style: 'balcony-gray', streetSide: 'south', upperTint: 0xe3ba3e, roofTint: 0xb05c3c },
  'osm-b-49728120': { style: 'balcony-gray', streetSide: 'south', upperTint: 0xc2c9d0, roofTint: 0x4e5966, hasBalconies: true },
  'osm-b-49728121': { style: 'balcony-gray', streetSide: 'south', upperTint: 0xcfd4d8, roofTint: 0x545f6c },
  'osm-b-49723939': { style: 'balcony-gray', streetSide: 'north', upperTint: 0xe0d5c3, roofTint: 0xb25838, hasBalconies: true },
  'osm-b-390778817': { style: 'balcony-gray', streetSide: 'north', upperTint: 0xcbc7c1, hasBalconies: true },
  'osm-b-49723967': { style: 'balcony-gray', streetSide: 'north', upperTint: 0xd6d0c7, hasBalconies: true },
};

/**
 * Photo-accurate Rostovská street facade builder preserving exact real OSM footprints
 * with strictly stacked non-overlapping base/upper/roof volumes (zero Z-fighting).
 */
export function createRostovskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: RostovskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(9.6, height);

  const palette = {
    'corner-turret': { upper: 0xbab5b8, base: 0x8b8689, roof: 0x5c5b5f, trim: 0xcec8cc, frame: 0x4b2f24 },
    'taupe-historic': { upper: 0xa99687, base: 0x625750, roof: 0x7b4232, trim: 0xe6dfd4, frame: 0x3b2c25 },
    'modern-white': { upper: 0xe8eaec, base: 0x3b4046, roof: 0x4f545b, trim: 0xf4f6f7, frame: 0x2a313a },
    'terracotta-gable': { upper: spec.upperTint ?? 0xc95e2f, base: 0x7a4b38, roof: 0x753122, trim: 0xeddcc8, frame: 0x45352d },
    'balcony-gray': { upper: spec.upperTint ?? 0xc4c2be, base: 0x626160, roof: 0x595755, trim: 0xe8e4dd, frame: 0x433b35 },
  }[spec.style];
  const roofHex = spec.roofTint ?? palette.roof;

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.9 });
  const upperMat = new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: spec.southHeroMode ? 0.56 : 0.82, metalness: spec.southHeroMode ? 0.28 : 0.04 });
  const whiteFacadeMat = new THREE.MeshStandardMaterial({ color: 0xeaecef, roughness: 0.82 });
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x24303c, roughness: 0.22, metalness: 0.42 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x4c5b6c, roughness: 0.5, metalness: 0.35 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x54796e, roughness: 0.45, metalness: 0.45 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.6, metalness: 0.4 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.82,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x25323f, roughness: 0.22, metalness: 0.36 });

  const groundTop = spec.style === 'corner-turret' ? 3.2 : 3.4;

  // Plinth base (strictly y: -3.2 .. groundTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: groundTop + 3.2, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.2, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: groundTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, groundTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Crisp cornice belt at eaves (and above ground floor on corner house)
  if (spec.style === 'corner-turret') {
    const lowBelt = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.03, bevelSegments: 1 });
    lowBelt.rotateX(-Math.PI / 2);
    lowBelt.translate(0, groundTop - 0.08, 0);
    g.add(new THREE.Mesh(lowBelt, trimMat));
  }
  if (spec.southHeroMode) {
    // Standing-seam gray-blue pitched gable roof aligned exactly with edge 5/8 (+0.233 rad)
    const roofGrp = new THREE.Group();
    roofGrp.position.set(-0.22, fullH - 0.08, -0.18);
    roofGrp.rotation.y = 0.233;
    const roofW = 7.3;
    const roofD = 4.65;
    const ridgeH = 2.35;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-roofD * 0.5, 0);
    gableShape.lineTo(roofD * 0.5, 0);
    gableShape.lineTo(0, ridgeH);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: roofW, bevelEnabled: false });
    gableGeo.translate(0, 0, -roofW * 0.5);
    gableGeo.rotateY(Math.PI / 2); // ridge runs along local +X, slopes face ±Z
    const pitchedRoof = new THREE.Mesh(gableGeo, roofMat);
    pitchedRoof.castShadow = true;
    pitchedRoof.receiveShadow = true;
    roofGrp.add(pitchedRoof);

    // Standing-seam vertical ribs seated neatly on the south-facing slope (+Z)
    const slopeLen = Math.hypot(roofD * 0.5, ridgeH);
    const slopeAngle = Math.atan2(ridgeH, roofD * 0.5);
    for (let sx = -3.1; sx <= 3.1; sx += 1.03) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, slopeLen - 0.15), seamMat);
      rib.position.set(sx, ridgeH * 0.5 + 0.03, roofD * 0.25);
      rib.rotation.x = slopeAngle;
      roofGrp.add(rib);
    }

    // Small rooftop vent block anchored cleanly near ridge
    const ventBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.82), seamMat);
    ventBox.position.set(-1.1, ridgeH + 0.25, 0);
    roofGrp.add(ventBox);
    g.add(roofGrp);
  } else {
    const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: true, bevelSize: 0.28, bevelThickness: 0.08, bevelSegments: 1 });
    roofGeo.rotateX(-Math.PI / 2);
    roofGeo.translate(0, fullH + 0.16, 0);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.castShadow = true;
    roof.receiveShadow = true;
    const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
    snowGeo.rotateX(-Math.PI / 2);
    snowGeo.translate(0, fullH + 0.78, 0);
    const snow = new THREE.Mesh(snowGeo, snowMat);
    snow.scale.set(0.95, 1, 0.95);
    g.add(roof, snow);
  }

  // Outward normal sign from signed polygon area
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor heights
  const upperFloors: number[] = [];
  for (let fy = groundTop + 1.8; fy < fullH - 1.0; fy += 3.0) upperFloors.push(fy);
  if (spec.style === 'corner-turret' && upperFloors.length < 3) {
    upperFloors.length = 0;
    upperFloors.push(4.75, 7.6);
  }

  let seed = Math.round(centerX * 11 + centerZ * 17);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.0) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Iconic chamfered corner turret with green oxidized-copper dome on osm-b-49723945!
    if (spec.style === 'corner-turret' && i === 7) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.35, fullH + 1.2, 0.55), upperMat);
      bay.position.set(mx + nx * 0.25, (fullH + 1.2) * 0.5, mz + nz * 0.25);
      bay.rotation.y = wallYaw;
      bay.castShadow = true;
      g.add(bay);

      // Green oxidized copper domed cupola turret + finial spike!
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.55, 8), trimMat);
      drum.position.set(mx + nx * 0.28, fullH + 1.38, mz + nz * 0.28);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        copperMat,
      );
      dome.position.set(mx + nx * 0.28, fullH + 1.62, mz + nz * 0.28);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.05, 6), copperMat);
      spire.position.set(mx + nx * 0.28, fullH + 2.9, mz + nz * 0.28);
      g.add(drum, dome, spire);

      // Corner brown wooden shop entrance door + crisp white sign above
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.35, 0.14), frameMat);
      door.position.set(mx + nx * 0.54, 1.22, mz + nz * 0.54);
      door.rotation.y = wallYaw;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.38, 0.14), trimMat);
      sign.position.set(mx + nx * 0.58, 2.66, mz + nz * 0.58);
      sign.rotation.y = wallYaw;
      g.add(door, sign);

      // Stacked 3-pane mahogany-framed corner windows
      for (const fy of upperFloors) {
        const wg = new THREE.Group();
        wg.position.set(mx + nx * 0.56, fy, mz + nz * 0.56);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.62, 0.12), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.08), winGlow);
        pane.position.z = 0.04;
        const mV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.42, 0.06), frameMat);
        mV.position.z = 0.09;
        const mH = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.06), frameMat);
        mH.position.set(0, 0.22, 0.09);
        wg.add(pane, mV, mH);
        g.add(wg);
      }
      continue;
    }

    // On hero block osm-b-49728107: crisp off-white south facade + dark glass penthouse terrace band!
    const isHeroSouthFace = Boolean(spec.southHeroMode && nz > 0.65 && segLen >= 5.0);
    if (isHeroSouthFace) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.1, fullH - groundTop - 0.1, 0.12), whiteFacadeMat);
      panel.position.set(mx + nx * 0.04, groundTop + (fullH - groundTop) * 0.5, mz + nz * 0.04);
      panel.rotation.y = wallYaw;
      g.add(panel);
      // Dark glass recessed top penthouse band with slim white mullions
      const pent = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.5, 2.35, 0.16), darkGlassMat);
      pent.position.set(mx + nx * 0.12, fullH - 1.55, mz + nz * 0.12);
      pent.rotation.y = wallYaw;
      g.add(pent);
      for (const mxOff of [-2.2, 0, 2.2]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.2), whiteFacadeMat);
        mullion.position.set(
          mx + nx * 0.14 + (dx / segLen) * mxOff,
          fullH - 1.55,
          mz + nz * 0.14 + (dz / segLen) * mxOff,
        );
        mullion.rotation.y = wallYaw;
        g.add(mullion);
      }
    }

    // Rhythmic tall narrow dark-brown windows on corner turret house, or clean modern/balcony windows elsewhere
    const isCornerFlank = spec.style === 'corner-turret';
    const spacing = isCornerFlank ? 2.1 : spec.style === 'modern-white' ? 2.5 : 2.6;
    const count = Math.max(1, Math.floor(segLen / spacing));
    const isStreetFace =
      spec.streetSide === 'north' ? nz > 0.65 : spec.streetSide === 'south' ? nz < -0.65 : false;
    const winOut = isHeroSouthFace ? 0.16 : 0.06;

    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * winOut;
      const wz = a.z + dz * t - centerZ + nz * winOut;
      for (const fy of upperFloors) {
        if (isHeroSouthFace && fy > fullH - 2.9) continue; // keep penthouse glass band unobstructed
        seed++;
        const isLit = (Math.sin(seed * 23.1) * 0.5 + 0.5) > 0.34;
        const wg = new THREE.Group();
        wg.position.set(wx, fy, wz);
        wg.rotation.y = wallYaw;
        const winW = isCornerFlank ? 0.78 : spec.style === 'modern-white' ? 1.1 : 1.18;
        const winH = isCornerFlank ? 1.56 : spec.style === 'modern-white' ? 1.25 : 1.58;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.1), isHeroSouthFace ? trimMat : frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isHeroSouthFace ? darkGlassMat : isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);
        g.add(wg);

        // Projecting concrete balconies with dark metal railings on Rostovská east apartment rows!
        if (spec.hasBalconies && isStreetFace && c % 2 === 1 && segLen >= 5.2) {
          const balc = new THREE.Group();
          balc.position.set(wx + nx * 0.54, fy - 0.72, wz + nz * 0.54);
          balc.rotation.y = wallYaw;
          balc.add(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.0), trimMat));
          const railFront = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.78, 0.07), railMat);
          railFront.position.set(0, 0.44, 0.46);
          const railL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 1.0), railMat);
          railL.position.set(-1.04, 0.44, 0);
          const railR = railL.clone();
          railR.position.x = 1.04;
          balc.add(railFront, railL, railR);
          g.add(balc);
        }
      }

      // Ground-floor narrow brown-framed windows on the mauve-gray corner house
      if (isCornerFlank && segLen >= 4.0) {
        const gw = new THREE.Group();
        gw.position.set(wx, 1.78, wz);
        gw.rotation.y = wallYaw;
        gw.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.48, 0.1), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.28, 0.08), c % 2 === 0 ? winGlow : winDark);
        pane.position.z = 0.04;
        gw.add(pane);
        g.add(gw);
      }
    }

    // Dark brown entrance door halfway along the long left flank of the corner turret house (`edge 8`)
    if (spec.style === 'corner-turret' && i === 8) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.14), frameMat);
      door.position.set(mx + nx * 0.1, 1.22, mz + nz * 0.1);
      door.rotation.y = wallYaw;
      g.add(door);
    }
  }

  return g;
}

export type SmolenskaFacadeStyle =
  | 'modern-undercroft-white'
  | 'terracotta-dormer'
  | 'brick-terracotta'
  | 'cream-courtyard';

export interface SmolenskaFacadeSpec {
  style: SmolenskaFacadeStyle;
  upperTint?: number;
  hasBalconies?: boolean;
}

/** Exact mapping of Smolenská street buildings around Smolenská 10 matching Photos 1 & 2. */
export const SMOLENSKA_FACADE_SPECS: Record<string, SmolenskaFacadeSpec> = {
  'osm-b-49723979': { style: 'modern-undercroft-white' },
  'osm-b-49723963': { style: 'terracotta-dormer', upperTint: 0xe4dcc8, hasBalconies: true },
  'osm-b-49723962': { style: 'terracotta-dormer', upperTint: 0xe8e5df, hasBalconies: true },
  'osm-b-49723964': { style: 'terracotta-dormer', upperTint: 0xded4c0, hasBalconies: true },
  'osm-b-49723935': { style: 'brick-terracotta' },
  'osm-b-49723937': { style: 'brick-terracotta', upperTint: 0xa6462e },
  'osm-b-49723981': { style: 'brick-terracotta' },
  'osm-b-49723980': { style: 'brick-terracotta', upperTint: 0x9b402b },
  'osm-b-49723978': { style: 'cream-courtyard' },
  'osm-b-49723931': { style: 'cream-courtyard' },
  'osm-b-49723977': { style: 'cream-courtyard' },
  'osm-b-49723943': { style: 'cream-courtyard', upperTint: 0xcbc6bd },
};

/**
 * Photo-accurate Smolenská street building builder preserving exact real OSM footprints
 * with strictly stacked non-overlapping plinth/body/roof volumes (zero Z-fighting).
 */
export function createSmolenskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: SmolenskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(3.9, height);

  const palette = {
    'modern-undercroft-white': { upper: 0xedeeef, base: 0x2a2f35, roof: 0x5c6269, trim: 0xf4f5f6, frame: 0x623b26 },
    'terracotta-dormer': { upper: spec.upperTint ?? 0xe4dcc8, base: 0x7b756c, roof: 0xb6593a, trim: 0xf4f0e8, frame: 0x593a29 },
    'brick-terracotta': { upper: spec.upperTint ?? 0xb24c32, base: 0x6d3528, roof: 0x7e3726, trim: 0xe6d8c8, frame: 0x3b2a22 },
    'cream-courtyard': { upper: spec.upperTint ?? 0xecead5, base: 0x8d887d, roof: 0xad5236, trim: 0xf3f0e5, frame: 0x4d3728 },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.9 });
  const upperMat = new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.8 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x4b5158, roughness: 0.58, metalness: 0.4 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.84,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  const baseTop = spec.style === 'modern-undercroft-white' ? 2.45 : fullH > 5.0 ? 0.5 : 0.3;

  // Ground base / dark undercroft (strictly y: -3.2 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.2, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.2, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Terracotta pitched-look overhang or flat modern zinc parapet strictly above wall
  const roofThickness = spec.style === 'terracotta-dormer' ? 1.15 : spec.style === 'modern-undercroft-white' ? 0.35 : 0.65;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofThickness,
    bevelEnabled: true,
    bevelSize: spec.style === 'modern-undercroft-white' ? 0.16 : 0.32,
    bevelThickness: spec.style === 'terracotta-dormer' ? 0.35 : 0.1,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + (spec.style === 'terracotta-dormer' ? 0.36 : 0.12), 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowTopY = fullH + roofThickness + (spec.style === 'terracotta-dormer' ? 0.78 : 0.28);
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, snowTopY, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Compute outward normals via signed area
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor Y levels
  const floors: number[] = [];
  if (spec.style === 'modern-undercroft-white') {
    floors.push(3.65, 5.95);
  } else if (fullH >= 10) {
    for (let fy = 2.4; fy < fullH - 1.2; fy += 2.95) floors.push(fy);
  } else if (fullH >= 5.0) {
    floors.push(2.1, 4.4);
  } else {
    floors.push(2.1);
  }

  let seed = Math.round(centerX * 15 + centerZ * 9);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);

    const spacing = spec.style === 'modern-undercroft-white' ? 2.0 : 2.35;
    const count = Math.max(1, Math.floor(segLen / spacing));

    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.06;
      const wz = a.z + dz * t - centerZ + nz * 0.06;

      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 18.7) * 0.5 + 0.5) > 0.34;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        const winW = spec.style === 'modern-undercroft-white' ? 0.92 : 1.1;
        const winH = spec.style === 'modern-undercroft-white' ? 1.0 : 1.48;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.1), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);
        g.add(wg);

        // Projecting balconies with crisp white slabs & metal railings on Photo 2 curved row!
        if (spec.hasBalconies && nz < -0.55 && f >= 1 && c % 2 === 0 && segLen >= 4.2) {
          const balc = new THREE.Group();
          balc.position.set(wx + nx * 0.5, floors[f] - 0.68, wz + nz * 0.5);
          balc.rotation.y = wallYaw;
          balc.add(new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 0.92), trimMat));
          const rFront = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 0.07), railMat);
          rFront.position.set(0, 0.4, 0.42);
          const rL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.92), railMat);
          rL.position.set(-0.94, 0.4, 0);
          const rR = rL.clone();
          rR.position.x = 0.94;
          balc.add(rFront, rL, rR);
          g.add(balc);
        }
      }

      // Neat terracotta-roofed attic dormers along Photo 2 curved row!
      if (spec.style === 'terracotta-dormer' && nz < -0.5 && c % 2 === 1 && segLen >= 4.2) {
        const dormer = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 1.05), trimMat);
        dormer.position.set(wx - nx * 0.28, fullH + 0.85, wz - nz * 0.28);
        dormer.rotation.y = wallYaw;
        const dCap = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 1.18), roofMat);
        dCap.position.set(wx - nx * 0.28, fullH + 1.38, wz - nz * 0.28);
        dCap.rotation.y = wallYaw;
        const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.08), winGlow);
        dWin.position.set(wx + nx * 0.26, fullH + 0.82, wz + nz * 0.26);
        dWin.rotation.y = wallYaw;
        g.add(dormer, dCap, dWin);
      }
    }
  }

  return g;
}

function makeShopFasciaTexture(
  text: string,
  bgHex: string,
  fgHex: string,
  borderHex?: string,
  fontScale = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (borderHex) {
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  }
  ctx.fillStyle = fgHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(44 * fontScale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 36);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoundKroSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#181a1d';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9c598';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#faf5ea';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 38px system-ui, -apple-system, sans-serif';
  ctx.fillText('KRO', 64, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Upgraded KRO building (`osm-b-49723971`) matched to Photo 2 looking south:
 * warm mustard-ochre/amber-brown stucco upper facade with ornate cream window trims & relief plaque,
 * smooth cream-limestone ground-floor shopfront with dark vitrine glass, round black KRO blade sign,
 * and gold/dark "VELKROBCHOD" fascia lettering over the doorway.
 */
export function createKroCafeBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(11.5, height);
  const groundTop = 3.65;

  const baseMat = new THREE.MeshStandardMaterial({ color: 0xded6bd, roughness: 0.8 });
  const upperMat = new THREE.MeshStandardMaterial({ color: 0xb78436, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1ead8, roughness: 0.78 });
  const reliefMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.76 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x242629, roughness: 0.62 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xa44c33, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const cafeGlow = new THREE.MeshStandardMaterial({
    color: 0xffecc2,
    emissive: 0xffb355,
    emissiveIntensity: 0.92,
    roughness: 0.2,
  });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: 0xf0a13e,
    emissiveIntensity: 0.84,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x24313d, roughness: 0.22, metalness: 0.36 });

  // Ground-floor smooth cream-limestone shopfront base (strictly y: -3.4 .. groundTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: groundTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper mustard-ochre stucco volume (strictly y: groundTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, groundTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Cream stone belt cornice separating shopfront and upper stucco
  const beltGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelSize: 0.16,
    bevelThickness: 0.04,
    bevelSegments: 1,
  });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, groundTop - 0.12, 0);
  g.add(new THREE.Mesh(beltGeo, trimMat));

  // Terracotta cornice roof + snow layer strictly above wall
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.55,
    bevelEnabled: true,
    bevelSize: 0.26,
    bevelThickness: 0.12,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.85, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Outward normal sign
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Ornate upper windows with white pediment hoods
  const upperFloors: number[] = [];
  for (let fy = groundTop + 1.9; fy < fullH - 1.1; fy += 3.05) upperFloors.push(fy);
  addWindowsAlongPolygon(
    g,
    polygon,
    centerX,
    centerZ,
    upperFloors,
    1.18,
    1.62,
    2.55,
    2.4,
    winGlow,
    winDark,
    trimMat,
    centerX * 0.7 + centerZ * 1.1,
  );

  // Ground-floor dark storefronts, relief plaque, "VELKROBCHOD" fascia, and round black "KRO" signs
  const velkroTex = makeShopFasciaTexture('VELKROBCHOD', '#ded6bd', '#2d2316', undefined, 0.92);
  const velkroMat = new THREE.MeshStandardMaterial({ map: velkroTex, roughness: 0.65 });
  const kroBannerTex = makeCafeSignTexture('KRO', '#1b1d20', '#faf5ea', '#c9a978', 'COFFEE • BAKERY');
  const kroBannerFront = new THREE.MeshStandardMaterial({
    map: kroBannerTex,
    emissiveMap: kroBannerTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });
  const kroBannerMats = [frameMat, frameMat, frameMat, frameMat, kroBannerFront, frameMat];
  const roundKroTex = makeRoundKroSignTexture();
  const roundKroMat = new THREE.MeshStandardMaterial({ map: roundKroTex, roughness: 0.38 });

  for (const edgeIdx of [0, 1]) {
    if (edgeIdx >= polygon.length) continue;
    const a = polygon[edgeIdx];
    const b = polygon[(edgeIdx + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Dark recessed storefront window & entry frame
    const glassW = Math.max(2.2, Math.min(segLen - 0.85, 5.2));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.3, 2.45, 0.12), frameMat);
    frame.position.set(mx + nx * 0.08, 1.38, mz + nz * 0.08);
    frame.rotation.y = wallYaw;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(glassW, 2.15, 0.1), cafeGlow);
    glass.position.set(mx + nx * 0.13, 1.36, mz + nz * 0.13);
    glass.rotation.y = wallYaw;
    g.add(frame, glass);

    if (edgeIdx === 0) {
      // East facade facing camera in Photo 2: "VELKROBCHOD" cream fascia + cream relief plaque above
      const velkro = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen - 0.4, 5.2), 0.72, 0.12), velkroMat);
      velkro.position.set(mx + nx * 0.16, groundTop - 0.55, mz + nz * 0.16);
      velkro.rotation.y = wallYaw;
      const relief = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 0.14), reliefMat);
      relief.position.set(mx + nx * 0.11, groundTop + 5.1, mz + nz * 0.11);
      relief.rotation.y = wallYaw;
      // Sleek round projecting "KRO" blade sign on the south-east corner
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 16), [frameMat, roundKroMat, roundKroMat]);
      blade.rotation.z = Math.PI / 2;
      blade.rotation.y = wallYaw + Math.PI / 2;
      blade.position.set(b.x - centerX + nx * 0.55, groundTop - 0.45, b.z - centerZ + nz * 0.55);
      // Also crisp illuminated "KRO" cafe box above the north half so cafe name stays readable from far away
      const kroSign = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.16), kroBannerMats);
      kroSign.position.set(a.x + dx * 0.28 - centerX + nx * 0.26, groundTop + 0.58, a.z + dz * 0.28 - centerZ + nz * 0.26);
      kroSign.rotation.y = wallYaw;
      g.add(velkro, relief, blade, kroSign);
    } else {
      // South corner facade: crisp illuminated KRO signboard
      const kroSign = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen - 0.4, 4.4), 0.96, 0.18), kroBannerMats);
      kroSign.position.set(mx + nx * 0.26, groundTop + 0.52, mz + nz * 0.26);
      kroSign.rotation.y = wallYaw;
      g.add(kroSign);
    }
  }

  return g;
}

export type KroAreaFacadeStyle =
  | 'func-beige'
  | 'func-ribbon'
  | 'corner-spire'
  | 'historic-yellow'
  | 'historic-cream-ornate'
  | 'historic-sandstone'
  | 'historic-orange-gable'
  | 'zalozna-cupola'
  | 'historic-rose'
  | 'parish-cream';

export interface KroAreaFacadeSpec {
  style: KroAreaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
  shopLabel?: string;
  shopBg?: string;
  shopFg?: string;
  shopEdge?: number;
  secondShopLabel?: string;
  secondShopBg?: string;
  secondShopFg?: string;
  secondShopEdge?: number;
  neorenaissanceBand?: boolean;
  turretCorner?: number;
  /** Render as the ornate butter-yellow Neo-Baroque corner house on Krymská × Košická (Photo 20261223_123855). */
  krymskaYellowBaroque?: boolean;
  /** Render as the 2.5F butter-yellow Neo-Classical house w/ steep dark slate roof on Borodinská (Photo 20261223_123330). */
  borodinskaYellowHouse?: boolean;
}

/** Exact mapping of buildings visible north toward Krymská & south toward Kostel sv. Mikuláše from KRO. */
export const KRO_AREA_FACADE_SPECS: Record<string, KroAreaFacadeSpec> = {
  // North toward Krymská (Photo 1)
  'osm-b-49723973': { style: 'func-beige' },
  'osm-b-49723918': {
    style: 'func-ribbon',
    shopLabel: 'OBKLADY | DLAŽBY',
    shopBg: '#9d2c28',
    shopFg: '#f8ece2',
    shopEdge: 3,
  },
  'osm-b-49724009': {
    style: 'corner-spire',
    turretCorner: 5,
    krymskaYellowBaroque: true,
    neorenaissanceBand: true,
    shopLabel: 'POTRAVINY • MINI MARKET',
    shopBg: '#27292e',
    shopFg: '#efe6c6',
    shopEdge: 5,
  },
  'osm-b-49724028': { style: 'historic-sandstone', upperTint: 0xd8cbb4 },
  'osm-b-49724012': { style: 'historic-sandstone', upperTint: 0xd4cab8 },
  'osm-b-49723301': {
    style: 'historic-yellow',
    upperTint: 0xedd386,
    baseTint: 0xdec893,
    shopLabel: 'POTRAVINY',
    shopBg: '#eed678',
    shopFg: '#28231a',
    shopEdge: 10,
    secondShopLabel: 'RÁMOVÁNÍ • OBRAZY',
    secondShopBg: '#ead99e',
    secondShopFg: '#352c1f',
    secondShopEdge: 6,
    neorenaissanceBand: true,
  },
  'osm-b-49723300': { style: 'historic-cream-ornate', upperTint: 0xdda7a2, baseTint: 0xb8837e },
  'osm-b-49723299': { style: 'historic-cream-ornate', upperTint: 0xeadf9e, baseTint: 0xcaba7e },
  'osm-b-49723298': { style: 'func-ribbon', upperTint: 0xedf0f2, baseTint: 0xb8bec4, roofTint: 0x5f6770 },
  'osm-b-49723232': { style: 'historic-sandstone', upperTint: 0xe3e7eb, baseTint: 0xb2b8bf, roofTint: 0x626a72 },
  'osm-b-49724027': { style: 'historic-sandstone', upperTint: 0xdccbb2, baseTint: 0xc4b196 },
  'osm-b-49724005': { style: 'historic-sandstone', upperTint: 0xd9cbb3 },
  // South toward Kostel sv. Mikuláše (Photo 2)
  'osm-b-49723972': {
    style: 'historic-orange-gable',
    shopLabel: 'PIZZA KEBAB',
    shopBg: '#2e6b3e',
    shopFg: '#f6edcf',
    shopEdge: 8,
  },
  'osm-b-49723970': { style: 'zalozna-cupola' },
  'osm-b-49723968': { style: 'historic-rose' },
  'osm-b-49723987': { style: 'parish-cream' },
  'osm-b-49723938': { style: 'parish-cream', upperTint: 0xf0de9a, roofTint: 0x46515c, borodinskaYellowHouse: true },
};

/**
 * Photo-accurate builder for KRO neighborhood buildings (north toward Krymská & south toward
 * Kostel sv. Mikuláše). Preserves exact OSM footprints with strictly stacked non-overlapping volumes.
 */
export function createKroAreaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: KroAreaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = spec.borodinskaYellowHouse
    ? Math.max(8.8, height)
    : spec.neorenaissanceBand
      ? Math.max(11.6, height)
      : Math.max(3.9, height);

  const palette = {
    'func-beige': { upper: spec.upperTint ?? 0xc8bba4, base: spec.baseTint ?? 0x7c4830, roof: spec.roofTint ?? 0x62666d, trim: 0xece8df, frame: 0xf4f4f2 },
    'func-ribbon': { upper: spec.upperTint ?? 0xded7c4, base: spec.baseTint ?? 0x453b34, roof: spec.roofTint ?? 0x5c6066, trim: 0xeeebe2, frame: 0xf5f5f3 },
    'corner-spire': spec.krymskaYellowBaroque
      ? { upper: spec.upperTint ?? 0xf0d878, base: spec.baseTint ?? 0xe2c96d, roof: spec.roofTint ?? 0x8e8368, trim: 0xf7efd0, frame: 0xf4f1e6 }
      : { upper: spec.upperTint ?? 0x827060, base: spec.baseTint ?? 0x594d43, roof: spec.roofTint ?? 0x627385, trim: 0xe6dfd2, frame: 0x443931 },
    'historic-yellow': { upper: spec.upperTint ?? 0xeed077, base: spec.baseTint ?? 0xdccaa2, roof: spec.roofTint ?? 0xb6593a, trim: 0xf6f0dc, frame: 0x4e3c2c },
    'historic-cream-ornate': { upper: spec.upperTint ?? 0xe4dac6, base: spec.baseTint ?? 0x3b3835, roof: spec.roofTint ?? 0xb35638, trim: 0xf4efe3, frame: 0x4c3f34 },
    'historic-sandstone': { upper: spec.upperTint ?? 0xd8cbb4, base: spec.baseTint ?? 0xb8a68c, roof: spec.roofTint ?? 0xb25437, trim: 0xf1ebdc, frame: 0x4d4034 },
    'historic-orange-gable': { upper: spec.upperTint ?? 0xe19a53, base: spec.baseTint ?? 0xc98b4e, roof: spec.roofTint ?? 0x9e4931, trim: 0xf5ebd6, frame: 0x4a3322 },
    'zalozna-cupola': { upper: spec.upperTint ?? 0xe7e5dc, base: spec.baseTint ?? 0xd4d2c9, roof: spec.roofTint ?? 0x6d757a, trim: 0xf6f5f0, frame: 0x3c4347 },
    'historic-rose': { upper: spec.upperTint ?? 0xd49a8d, base: spec.baseTint ?? 0xb58176, roof: spec.roofTint ?? 0x9d4b34, trim: 0xf2e8e2, frame: 0x493530 },
    'parish-cream': { upper: spec.upperTint ?? 0xe6d4ae, base: spec.baseTint ?? 0xc8b896, roof: spec.roofTint ?? 0xb04e32, trim: 0xf3ecd8, frame: 0x4b3828 },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.88 });
  const upperMat = new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.66 });
  const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.8 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x4b8779, roughness: 0.44, metalness: 0.46 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x8fa8b8, roughness: 0.35, metalness: 0.3, transparent: true, opacity: 0.72 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x44494f, roughness: 0.55, metalness: 0.45 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.82,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  const isFunc = spec.style === 'func-beige' || spec.style === 'func-ribbon';
  const baseTop = spec.style === 'parish-cream' ? 0.55 : fullH > 8 ? 3.2 : 1.0;

  // Ground base (strictly y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Crisp belt cornice between ground floor and upper floors
  if (fullH > 7.5) {
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, baseTop - 0.1, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Roof volume strictly above fullH (zero Z-fighting)
  const roofDepth = isFunc
    ? 0.35
    : spec.borodinskaYellowHouse
      ? 1.15
      : spec.krymskaYellowBaroque
        ? 0.48
        : spec.style === 'parish-cream'
          ? 1.1
          : 0.88;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isFunc ? 0.15 : spec.borodinskaYellowHouse ? 0.38 : 0.34,
    bevelThickness: isFunc ? 0.08 : spec.borodinskaYellowHouse ? 0.82 : 0.32,
    bevelSegments: spec.borodinskaYellowHouse ? 2 : 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(
    0,
    fullH + 0.16 + roofDepth + (isFunc ? 0.12 : spec.borodinskaYellowHouse ? 0.56 : 0.38),
    0,
  );
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(spec.borodinskaYellowHouse ? 0.82 : 0.94, 1, spec.borodinskaYellowHouse ? 0.82 : 0.94);
  g.add(roof, snow);

  // Ornate Neo-Baroque dentil crown cornice for the Krymská × Košická yellow corner hero
  if (spec.krymskaYellowBaroque) {
    const crownGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSize: 0.24,
      bevelThickness: 0.08,
      bevelSegments: 1,
    });
    crownGeo.rotateX(-Math.PI / 2);
    crownGeo.translate(0, fullH - 0.1, 0);
    g.add(new THREE.Mesh(crownGeo, trimMat));
  }

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor Y levels
  const floors: number[] = [];
  if (fullH >= 10) {
    const step = isFunc ? 2.55 : 2.95;
    for (let fy = baseTop + 1.5; fy < fullH - 0.9; fy += step) floors.push(fy);
  } else if (fullH >= 5.0) {
    floors.push(2.4, 4.4);
  } else {
    floors.push(2.0);
  }

  let seed = Math.round(centerX * 13 + centerZ * 17);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.1) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    if (spec.style === 'func-ribbon' && segLen >= 4.0) {
      // Continuous horizontal functionalist ribbon windows + cantilevered corner balconies!
      for (let f = 0; f < floors.length; f++) {
        const ribbonW = segLen - 0.85;
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(ribbonW, 1.05, 0.1),
          f % 2 === 0 ? winGlow : winDark,
        );
        pane.position.set(mx + nx * 0.08, floors[f], mz + nz * 0.08);
        pane.rotation.y = wallYaw;
        const rFrame = new THREE.Mesh(new THREE.BoxGeometry(ribbonW + 0.18, 1.24, 0.08), frameMat);
        rFrame.position.set(mx + nx * 0.04, floors[f], mz + nz * 0.04);
        rFrame.rotation.y = wallYaw;
        g.add(rFrame, pane);

        // Cantilevered balconies near the south/east corner facing the cobblestone square
        if (nx > 0.6 && f < 4) {
          const bx = a.x + dx * 0.78 - centerX + nx * 0.56;
          const bz = a.z + dz * 0.78 - centerZ + nz * 0.56;
          const balc = new THREE.Group();
          balc.position.set(bx, floors[f] - 0.58, bz);
          balc.rotation.y = wallYaw;
          balc.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.05), trimMat));
          const glassR = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.78, 0.06), railMat);
          glassR.position.set(0, 0.44, 0.49);
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.06, 0.08), metalMat);
          topBar.position.set(0, 0.85, 0.49);
          balc.add(glassR, topBar);
          g.add(balc);
        }
      }
      // Subtle rooftop terrace rail on functionalist ribbon building
      const roofRail = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.5, 0.08, 0.08), metalMat);
      roofRail.position.set(mx + nx * 0.02, fullH + 1.15, mz + nz * 0.02);
      roofRail.rotation.y = wallYaw;
      g.add(roofRail);
    } else {
      const spacing = spec.style === 'func-beige' ? 2.5 : 2.3;
      const count = Math.max(1, Math.floor(segLen / spacing));
      const winW = spec.style === 'func-beige' ? 1.55 : 1.08;
      const winH = spec.style === 'func-beige' ? 1.12 : 1.52;

      for (let c = 0; c < count; c++) {
        const t = (c + 0.5) / count;
        const wx = a.x + dx * t - centerX + nx * 0.07;
        const wz = a.z + dz * t - centerZ + nz * 0.07;
        for (let f = 0; f < floors.length; f++) {
          seed++;
          const isLit = (Math.sin(seed * 14.3) * 0.5 + 0.5) > 0.36;
          const wg = new THREE.Group();
          wg.position.set(wx, floors[f], wz);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, winH + 0.18, 0.1), frameMat));
          const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
          pane.position.z = 0.04;
          wg.add(pane);
          if (!isFunc) {
            const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.12, 0.18), trimMat);
            sill.position.set(0, -winH * 0.5 - 0.08, 0.06);
            wg.add(sill);
            if (spec.neorenaissanceBand && f === 0) {
              // Classical triangular pediment above 2F windows (RÁMOVÁNÍ • OBRAZY Neo-Renaissance facade)
              const pedShape = new THREE.Shape();
              pedShape.moveTo(-winW * 0.68, 0);
              pedShape.lineTo(winW * 0.68, 0);
              pedShape.lineTo(0, 0.42);
              pedShape.closePath();
              const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 0.16, bevelEnabled: false });
              const ped = new THREE.Mesh(pedGeo, new THREE.MeshStandardMaterial({ color: 0xceb27c, roughness: 0.78 }));
              ped.position.set(0, winH * 0.5 + 0.12, 0.02);
              const lintel = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.34, 0.14, 0.2), trimMat);
              lintel.position.set(0, winH * 0.5 + 0.08, 0.07);
              wg.add(lintel, ped);
            }
          }
          g.add(wg);
        }
      }
      // Subtle horizontal rustication grooves on Neo-Renaissance yellow facade
      if (spec.neorenaissanceBand && segLen >= 3.2) {
        const bandMat = new THREE.MeshStandardMaterial({ color: 0xd8be78, roughness: 0.88 });
        for (let by = baseTop + 0.55; by < fullH - 0.35; by += 0.62) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.08, 0.06, 0.04), bandMat);
          band.position.set(mx + nx * 0.02, by, mz + nz * 0.02);
          band.rotation.y = wallYaw;
          g.add(band);
        }
      }
    }

    // Storefront fascia signs matching Photo 1 & Photo 2 ("OBKLADY | DLAŽBY", "POTRAVINY", "PIZZA KEBAB")
    if (spec.shopLabel && spec.shopEdge === i) {
      const signTex = makeShopFasciaTexture(
        spec.shopLabel,
        spec.shopBg ?? '#222222',
        spec.shopFg ?? '#ffffff',
        undefined,
        spec.shopLabel.length > 12 ? 0.78 : 0.96,
      );
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.36,
        roughness: 0.45,
      });
      const signW = Math.max(2.4, Math.min(segLen - 0.45, 5.2));
      const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 0.72, 0.14), [
        metalMat,
        metalMat,
        metalMat,
        metalMat,
        signMat,
        metalMat,
      ]);
      sign.position.set(mx + nx * 0.18, Math.min(baseTop - 0.45, 2.55), mz + nz * 0.18);
      sign.rotation.y = wallYaw;
      g.add(sign);
    }

    // Optional second storefront fascia sign (e.g., "RÁMOVÁNÍ • OBRAZY" along south Kodaňská face)
    if (spec.secondShopLabel && spec.secondShopEdge === i) {
      const signTex = makeShopFasciaTexture(
        spec.secondShopLabel,
        spec.secondShopBg ?? '#ead99e',
        spec.secondShopFg ?? '#352c1f',
        '#c2ab6e',
        0.68,
      );
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xfff8e2,
        emissiveIntensity: 0.28,
        roughness: 0.5,
      });
      const signW = Math.max(2.8, Math.min(segLen - 0.3, 5.4));
      const signSideMat = new THREE.MeshStandardMaterial({ color: 0xbaa166, roughness: 0.72 });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 0.66, 0.08), [
        signSideMat,
        signSideMat,
        signSideMat,
        signSideMat,
        signMat,
        signSideMat,
      ]);
      sign.position.set(mx + nx * 0.11, Math.min(baseTop - 0.38, 2.75), mz + nz * 0.11);
      sign.rotation.y = wallYaw;
      g.add(sign);
      // Tall picture-framing shop display windows under the fascia (strictly below baseTop)
      const shopWinCount = Math.max(2, Math.floor((segLen - 0.8) / 1.8));
      for (let sw = 0; sw < shopWinCount; sw++) {
        const st = (sw + 0.5) / shopWinCount;
        const sx = a.x + dx * st - centerX + nx * 0.07;
        const sz = a.z + dz * st - centerZ + nz * 0.07;
        const wg = new THREE.Group();
        wg.position.set(sx, 1.38, sz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.92, 0.08), new THREE.MeshStandardMaterial({ color: 0xcab27a, roughness: 0.72 })));
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.72, 0.08), sw % 2 === 0 ? winGlow : winDark);
        glass.position.z = 0.03;
        wg.add(glass);
        g.add(wg);
      }
    }

    // Ornate gables / parapet crests matching Photo 1 & Photo 2
    if (
      (spec.style === 'historic-orange-gable' && nx > 0.6) ||
      (spec.style === 'historic-cream-ornate' && nz > 0.6) ||
      (spec.style === 'zalozna-cupola' && nx > 0.6 && segLen >= 7.0)
    ) {
      const gable = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen * 0.52, 4.2), 1.65, 0.36), upperMat);
      gable.position.set(mx - nx * 0.08, fullH + 1.05, mz - nz * 0.08);
      gable.rotation.y = wallYaw;
      const gCap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, Math.min(segLen * 0.32, 2.4), 0.34, 3), trimMat);
      gCap.rotation.z = Math.PI / 2;
      gCap.rotation.y = wallYaw + Math.PI / 2;
      gCap.position.set(mx - nx * 0.08, fullH + 2.08, mz - nz * 0.08);
      g.add(gable, gCap);
    }
    // Ornate Krymská × Košická corner details on yellow Neo-Baroque hero (osm-b-49724009)
    if (spec.krymskaYellowBaroque && (i === 6 || i === 7)) {
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b362a, roughness: 0.48, metalness: 0.6 });
      const plaqueRedMat = new THREE.MeshStandardMaterial({
        map: makeFacadeSignTexture(i === 6 ? 'KOŠICKÁ' : 'KRYMSKÁ', '#a62622', '#f8f6f0', '#f4f2ec', 192, 64, 30),
        roughness: 0.42,
      });
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.32, 0.05), plaqueRedMat);
      plaque.position.set(mx + nx * 0.11, 2.95, mz + nz * 0.11);
      plaque.rotation.y = wallYaw;
      g.add(plaque);

      // Add cozy glowing arched corner window & upper windows even on short 1.9m corner edges
      const gWin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.38, 0.08), frameMat);
      gWin.position.set(mx + nx * 0.06, 1.75, mz + nz * 0.06);
      gWin.rotation.y = wallYaw;
      const gPane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.22, 0.08), i === 6 ? winGlow : winDark);
      gPane.position.set(mx + nx * 0.09, 1.75, mz + nz * 0.09);
      gPane.rotation.y = wallYaw;
      g.add(gWin, gPane);
      for (let f = 0; f < floors.length; f++) {
        const uw = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.48, 0.08), frameMat);
        uw.position.set(mx + nx * 0.06, floors[f], mz + nz * 0.06);
        uw.rotation.y = wallYaw;
        const up = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.32, 0.08), f === 1 || i === 7 ? winGlow : winDark);
        up.position.set(mx + nx * 0.09, floors[f], mz + nz * 0.09);
        up.rotation.y = wallYaw;
        g.add(uw, up);
      }

      if (i === 6) {
        // Blue hanging MINI MARKET corner sign & two ornate wrought-iron balconies on 2F & 3F
        const mmMat = new THREE.MeshStandardMaterial({
          map: makeFacadeSignTexture('MINI\nMARKET', '#1d4c8c', '#f5f8fc', '#e2ebf6', 128, 128, 28),
          roughness: 0.45,
        });
        const mmSign = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.08), mmMat);
        mmSign.position.set(mx - dx * 0.25 + nx * 0.34, 2.85, mz - dz * 0.25 + nz * 0.34);
        mmSign.rotation.y = wallYaw;
        g.add(mmSign);

        for (const by of [floors[0] - 0.62, floors[1] - 0.62]) {
          const balc = new THREE.Group();
          balc.position.set(mx + nx * 0.36, by, mz + nz * 0.36);
          balc.rotation.y = wallYaw;
          balc.add(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.68), trimMat));
          const frontRail = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 0.05), ironMat);
          frontRail.position.set(0, 0.36, 0.31);
          const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.66), ironMat);
          leftRail.position.set(-0.86, 0.36, 0);
          const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.66), ironMat);
          rightRail.position.set(0.86, 0.36, 0);
          balc.add(frontRail, leftRail, rightRail);
          g.add(balc);
        }
      }
    }
  }

  // Tall pointed slate-blue corner turret spire on corner-spire (moved to BART 49724020 in Krymská view)
  if (spec.style === 'corner-spire' && !spec.krymskaYellowBaroque) {
    const corner = polygon[spec.turretCorner ?? 5] ?? polygon[0];
    const tx = corner.x - centerX;
    const tz = corner.z - centerZ;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.72, 2.6, 8), upperMat);
    drum.position.set(tx, fullH + 1.25, tz);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.88, 5.8, 8), roofMat);
    spire.position.set(tx, fullH + 5.35, tz);
    spire.castShadow = true;
    g.add(drum, spire);
  }

  // Green oxidized-copper cupola turret rising above Vršovická záložna (osm-b-49723970, Photo 2)
  if (spec.style === 'zalozna-cupola') {
    const tx = 1.6;
    const tz = 1.8;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 2.2, 8), trimMat);
    drum.position.set(tx, fullH + 1.15, tz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), copperMat);
    dome.position.set(tx, fullH + 2.1, tz);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 8), copperMat);
    finial.position.set(tx, fullH + 4.1, tz);
    g.add(drum, dome, finial);
  }

  return g;
}

function makeRoundWhiteApTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f6f5f0';
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6c7465';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#363b33';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('AP', 64, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRedStreetPlateTexture(street: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#a82928';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#f4eee8';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(street, canvas.width / 2, canvas.height / 2 + 1, canvas.width - 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Upgraded "Antonínova kavárna" (`osm-b-49723942`) matching Photo 2 (50.0698064, 14.4499753):
 * pale sage-cream stucco upper floors, muted sage-olive ground-floor shopfront, warm vitrine glass,
 * crisp dark "Antonínova kavárna" lettering on the sage wall, red Prague street plaques
 * ("KOŠICKÁ" / "ČERNOMOŘSKÁ"), round white "AP" blade sign, and wooden sidewalk benches.
 */
export function createAntoninovaCafeBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(10.2, height);
  const groundTop = 3.45;

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x97a28e, roughness: 0.84 });
  const upperMat = new THREE.MeshStandardMaterial({ color: 0xe0dfd1, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf2efe4, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b4836, roughness: 0.62 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xa64935, roughness: 0.82 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x9e7445, roughness: 0.84 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const cafeGlow = new THREE.MeshStandardMaterial({
    color: 0xffefc9,
    emissive: 0xffba60,
    emissiveIntensity: 0.96,
    roughness: 0.2,
  });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: 0xf0a13e,
    emissiveIntensity: 0.82,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x24313d, roughness: 0.22, metalness: 0.36 });

  // Ground-floor sage-olive bakery base (strictly y: -3.4 .. groundTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: groundTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper pale sage-cream stucco facade (strictly y: groundTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - groundTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, groundTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Subtle cream belt cornice between cafe shopfront and upper wall
  const beltGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.14,
    bevelThickness: 0.04,
    bevelSegments: 1,
  });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, groundTop - 0.1, 0);
  g.add(new THREE.Mesh(beltGeo, trimMat));

  // Crisp terracotta roof overhang + snow layer strictly above wall
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelSize: 0.24,
    bevelThickness: 0.1,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.14, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.74, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Clean recessed cream-white framed upper windows
  const upperFloors: number[] = [];
  for (let fy = groundTop + 1.85; fy < fullH - 1.1; fy += 3.05) upperFloors.push(fy);
  addWindowsAlongPolygon(
    g,
    polygon,
    centerX,
    centerZ,
    upperFloors,
    1.12,
    1.56,
    2.55,
    2.4,
    winGlow,
    winDark,
    trimMat,
    centerX * 0.5 + centerZ * 0.9,
  );

  // Authentic sage-wall lettering, red Prague street plaques, round white "AP" blade sign & benches
  const signTex = makeShopFasciaTexture('Antonínova kavárna', '#97a28e', '#262d22', undefined, 0.78);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.28,
    roughness: 0.55,
  });
  const kosTex = makeRedStreetPlateTexture('KOŠICKÁ');
  const cerTex = makeRedStreetPlateTexture('ČERNOMOŘSKÁ');
  const apTex = makeRoundWhiteApTexture();
  const apMat = new THREE.MeshStandardMaterial({ map: apTex, roughness: 0.35 });

  for (const edgeIdx of [7, 8, 9]) {
    if (edgeIdx >= polygon.length) continue;
    const a = polygon[edgeIdx];
    const b = polygon[(edgeIdx + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Warm bakery vitrine window
    const glassW = Math.max(1.8, Math.min(segLen - 0.95, 3.8));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(glassW + 0.24, 2.05, 0.12), frameMat);
    frame.position.set(mx + nx * 0.08, 1.38, mz + nz * 0.08);
    frame.rotation.y = wallYaw;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(glassW, 1.82, 0.1), cafeGlow);
    glass.position.set(mx + nx * 0.13, 1.38, mz + nz * 0.13);
    glass.rotation.y = wallYaw;
    g.add(frame, glass);

    // Crisp dark "Antonínova kavárna" lettering on the sage fascia
    const signW = Math.max(2.3, Math.min(segLen - 0.35, 4.4));
    const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 0.66, 0.12), [
      baseMat,
      baseMat,
      baseMat,
      baseMat,
      signMat,
      baseMat,
    ]);
    sign.position.set(mx + nx * 0.16, groundTop - 0.48, mz + nz * 0.16);
    sign.rotation.y = wallYaw;
    g.add(sign);

    // Red street plaques & round white "AP" blade sign on the prominent corner edges
    if (edgeIdx === 8) {
      const plateK = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.3, 0.06),
        new THREE.MeshStandardMaterial({ map: kosTex, roughness: 0.45 }),
      );
      plateK.position.set(b.x - dx * 0.18 - centerX + nx * 0.18, groundTop - 0.52, b.z - dz * 0.18 - centerZ + nz * 0.18);
      plateK.rotation.y = wallYaw;
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), [trimMat, apMat, apMat]);
      blade.rotation.z = Math.PI / 2;
      blade.rotation.y = wallYaw + Math.PI / 2;
      blade.position.set(b.x - centerX + nx * 0.48, groundTop - 0.78, b.z - centerZ + nz * 0.48);
      g.add(plateK, blade);

      // Small wooden sidewalk bench along the facade
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 0.44), benchMat);
      bench.position.set(a.x + dx * 0.3 - centerX + nx * 0.34, 0.21, a.z + dz * 0.3 - centerZ + nz * 0.34);
      bench.rotation.y = wallYaw;
      g.add(bench);
    } else if (edgeIdx === 9) {
      const plateC = new THREE.Mesh(
        new THREE.BoxGeometry(0.98, 0.3, 0.06),
        new THREE.MeshStandardMaterial({ map: cerTex, roughness: 0.45 }),
      );
      plateC.position.set(a.x + dx * 0.2 - centerX + nx * 0.18, groundTop - 0.52, a.z + dz * 0.2 - centerZ + nz * 0.18);
      plateC.rotation.y = wallYaw;
      g.add(plateC);
    }
  }

  return g;
}

export type AntoninovaAreaFacadeStyle =
  | 'modern-olive-white'
  | 'historic-pastel'
  | 'salmon-barred-base'
  | 'cream-ornate'
  | 'mansard-dormer'
  | 'sage-annex';

export interface AntoninovaAreaFacadeSpec {
  style: AntoninovaAreaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
}

/** Exact mapping of Košická (Photo 1 looking W) & Černomořská (Photo 2 looking NW) buildings. */
export const ANTONINOVA_AREA_FACADE_SPECS: Record<string, AntoninovaAreaFacadeSpec> = {
  // Košická looking West (Photo 1)
  'osm-b-49723986': { style: 'modern-olive-white' },
  'osm-b-49723985': { style: 'historic-pastel', upperTint: 0xc8d2df, baseTint: 0xb0bccb, roofTint: 0xa85038 },
  'osm-b-49723984': { style: 'historic-pastel', upperTint: 0xe1e3e6, baseTint: 0xc8cbd0, roofTint: 0xa24d36 },
  'osm-b-49723983': { style: 'historic-pastel', upperTint: 0xeac86b, baseTint: 0xd2b15c, roofTint: 0xaa4f33 },
  'osm-b-49723904': { style: 'salmon-barred-base' },
  'osm-b-49723906': { style: 'cream-ornate', upperTint: 0xeae3cf },
  'osm-b-49723908': { style: 'cream-ornate', upperTint: 0xe5dec9 },
  'osm-b-49723909': { style: 'mansard-dormer', upperTint: 0xeae0be },
  // Antonínova kavárna wing & Černomořská looking NW (Photo 2)
  'osm-b-49723957': { style: 'sage-annex' },
  'osm-b-49723930': { style: 'cream-ornate', upperTint: 0xe6dfd0 },
  'osm-b-49723928': { style: 'mansard-dormer', upperTint: 0xe2b49c },
  'osm-b-49724000': { style: 'mansard-dormer', upperTint: 0xeae0be },
  'osm-b-49723959': { style: 'historic-pastel', upperTint: 0xd6b8b6, baseTint: 0xc2a6a4, roofTint: 0x9b4b38 },
  'osm-b-49723958': { style: 'historic-pastel', upperTint: 0xe3de93, baseTint: 0xcfc97f, roofTint: 0xa64e34 },
  'osm-b-49723999': { style: 'cream-ornate', upperTint: 0xe6dfd0 },
};

/**
 * Photo-accurate builder for Košická & Černomořská buildings around Antonínova kavárna.
 * Preserves exact real OSM footprints with strictly stacked non-overlapping volumes.
 */
export function createAntoninovaAreaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: AntoninovaAreaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(4.2, height);

  const palette = {
    'modern-olive-white': { upper: 0xe3e3df, base: 0x1e2226, roof: 0x3b4046, trim: 0x9e9c83, frame: 0x22262b },
    'historic-pastel': {
      upper: spec.upperTint ?? 0xd8dce0,
      base: spec.baseTint ?? 0xb8bec6,
      roof: spec.roofTint ?? 0xa64f36,
      trim: 0xf4f1ea,
      frame: 0x453b34,
    },
    'salmon-barred-base': { upper: 0xd49d8d, base: 0xd9cebc, roof: 0x9d4b34, trim: 0xf2e8de, frame: 0x463a33 },
    'cream-ornate': { upper: spec.upperTint ?? 0xeae3cf, base: 0xd2c8b2, roof: 0xa75238, trim: 0xf6f1e4, frame: 0x493d32 },
    'mansard-dormer': { upper: spec.upperTint ?? 0xeae0be, base: 0xd0c6a8, roof: 0xb14d31, trim: 0xf5efe0, frame: 0x4b3c2d },
    'sage-annex': { upper: 0xe0dfd1, base: 0x97a28e, roof: 0xa64935, trim: 0xf2efe4, frame: 0x3b4836 },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.88 });
  const upperMat = new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.62 });
  const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.52, metalness: 0.48 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.82,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  const isModern = spec.style === 'modern-olive-white';
  const baseTop = fullH > 7.0 ? 3.2 : 2.3;

  // Ground base (strictly y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Crisp belt cornice separating base and upper floors
  if (!isModern) {
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, baseTop - 0.1, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Roof strictly above wall (mansard-style taller roof for mansard-dormer houses!)
  const roofDepth = isModern ? 0.32 : spec.style === 'mansard-dormer' ? 1.65 : 0.72;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isModern ? 0.14 : spec.style === 'mansard-dormer' ? 0.3 : 0.28,
    bevelThickness: isModern ? 0.06 : spec.style === 'mansard-dormer' ? 0.55 : 0.22,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.16 + roofDepth + (isModern ? 0.1 : 0.58), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor Y levels
  const floors: number[] = [];
  const step = isModern ? 2.4 : 2.95;
  for (let fy = baseTop + 1.45; fy < fullH - 0.85; fy += step) floors.push(fy);
  if (floors.length === 0) floors.push(baseTop + 1.4);

  let seed = Math.round(centerX * 19 + centerZ * 11);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    if (isModern) {
      // Modern olive-khaki left strip + crisp white right bay + dark vertical window slot (Photo 1!)
      const bayW = segLen * 0.42;
      const olivePanel = new THREE.Mesh(new THREE.BoxGeometry(bayW, fullH - baseTop, 0.08), trimMat);
      olivePanel.position.set(
        a.x + dx * 0.22 - centerX + nx * 0.04,
        baseTop + (fullH - baseTop) * 0.5,
        a.z + dz * 0.22 - centerZ + nz * 0.04,
      );
      olivePanel.rotation.y = wallYaw;
      g.add(olivePanel);

      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.68, fullH - baseTop - 0.2, 0.1), winDark);
      slot.position.set(
        a.x + dx * 0.45 - centerX + nx * 0.06,
        baseTop + (fullH - baseTop) * 0.5,
        a.z + dz * 0.45 - centerZ + nz * 0.06,
      );
      slot.rotation.y = wallYaw;
      g.add(slot);

      for (let f = 0; f < floors.length; f++) {
        const winR = new THREE.Mesh(
          new THREE.BoxGeometry(Math.max(1.2, segLen * 0.44), 1.25, 0.1),
          f % 2 === 0 ? winGlow : winDark,
        );
        winR.position.set(a.x + dx * 0.74 - centerX + nx * 0.08, floors[f], a.z + dz * 0.74 - centerZ + nz * 0.08);
        winR.rotation.y = wallYaw;
        g.add(winR);
      }

      // Rooftop black metal terrace rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.3, 0.08, 0.08), metalMat);
      rail.position.set(mx + nx * 0.04, fullH + 0.92, mz + nz * 0.04);
      rail.rotation.y = wallYaw;
      g.add(rail);
    } else {
      const spacing = 2.3;
      const count = Math.max(1, Math.floor(segLen / spacing));
      for (let c = 0; c < count; c++) {
        const t = (c + 0.5) / count;
        const wx = a.x + dx * t - centerX + nx * 0.07;
        const wz = a.z + dz * t - centerZ + nz * 0.07;
        for (let f = 0; f < floors.length; f++) {
          seed++;
          const isLit = (Math.sin(seed * 16.9) * 0.5 + 0.5) > 0.35;
          const wg = new THREE.Group();
          wg.position.set(wx, floors[f], wz);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.64, 0.1), frameMat));
          const pane = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.46, 0.08), isLit ? winGlow : winDark);
          pane.position.z = 0.04;
          wg.add(pane);
          if (spec.style === 'cream-ornate' || spec.style === 'mansard-dormer') {
            const hood = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.18), trimMat);
            hood.position.set(0, 0.88, 0.06);
            wg.add(hood);
          }
          g.add(wg);
        }

        // Mansard dormer windows matching Photo 2 right side!
        if (spec.style === 'mansard-dormer' && nz > 0.35 && c % 2 === 0 && segLen >= 4.2) {
          const dormer = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.05, 1.05), trimMat);
          dormer.position.set(wx - nx * 0.32, fullH + 1.05, wz - nz * 0.32);
          dormer.rotation.y = wallYaw;
          const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.08), winGlow);
          dWin.position.set(wx + nx * 0.22, fullH + 1.02, wz + nz * 0.22);
          dWin.rotation.y = wallYaw;
          g.add(dormer, dWin);
        }
      }

      // Ground-floor barred security windows on salmon building (Photo 1 right foreground!)
      if (spec.style === 'salmon-barred-base' && nz > 0.45) {
        const gfWin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.55, 0.1), winDark);
        gfWin.position.set(mx + nx * 0.08, 1.6, mz + nz * 0.08);
        gfWin.rotation.y = wallYaw;
        const barH = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.14), metalMat);
        barH.position.set(mx + nx * 0.1, 1.6, mz + nz * 0.1);
        barH.rotation.y = wallYaw;
        const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.56, 0.14), metalMat);
        barV.position.set(mx + nx * 0.1, 1.6, mz + nz * 0.1);
        barV.rotation.y = wallYaw;
        g.add(gfWin, barH, barV);
      }
    }
  }

  return g;
}

export type RybalkovaKosickaStyle =
  | 'blank-firewall-peach'
  | 'modern-balcony-grilles'
  | 'slate-corner-hero'
  | 'historic-ornate';

export interface RybalkovaKosickaSpec {
  style: RybalkovaKosickaStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
}

/** Exact mapping of Košická park corner (Photo 1 NE) & Na Královce × Rybálkova (Photo 2 N). */
export const RYBALKOVA_KOSICKA_FACADE_SPECS: Record<string, RybalkovaKosickaSpec> = {
  // Košická near park looking NE (Photo 1)
  'osm-b-49723961': { style: 'blank-firewall-peach' },
  'osm-b-49723960': { style: 'historic-ornate', upperTint: 0xe3b98e, baseTint: 0xc99c72, roofTint: 0xa64d33 },
  'osm-b-49723954': { style: 'modern-balcony-grilles' },
  'osm-b-49723955': { style: 'historic-ornate', upperTint: 0xe5dccb, baseTint: 0xcfc4b0, roofTint: 0xa34d36 },
  'osm-b-49723946': { style: 'historic-ornate', upperTint: 0xe4d5b6, baseTint: 0xc9b999, roofTint: 0xa85035 },
  'osm-b-49723941': { style: 'historic-ornate', upperTint: 0xe0d8c7, baseTint: 0xc6beae, roofTint: 0x9b4b35 },
  // Na Královce × Rybálkova looking N (Photo 2)
  'osm-b-49723949': { style: 'slate-corner-hero' },
  'osm-b-49723948': { style: 'historic-ornate', upperTint: 0xdcaeb0, baseTint: 0xc49597, roofTint: 0x994a38 },
  'osm-b-49723950': { style: 'historic-ornate', upperTint: 0x8e4c50, baseTint: 0x763e42, roofTint: 0x7f3d32 },
  'osm-b-49723952': { style: 'historic-ornate', upperTint: 0x9a595c, baseTint: 0x80494c, roofTint: 0x844136 },
  'osm-b-49723953': { style: 'historic-ornate', upperTint: 0xe6dfbc, baseTint: 0xd4cda8, roofTint: 0x9b543a },
  'osm-b-932327935': { style: 'historic-ornate', upperTint: 0xe9dac5, baseTint: 0xd2c2ac, roofTint: 0xa84f34 },
  'osm-b-932327937': { style: 'historic-ornate', upperTint: 0xcfa35d, baseTint: 0xb88c48, roofTint: 0xa14a30 },
  'osm-b-932327936': { style: 'historic-ornate', upperTint: 0xd8aa60, baseTint: 0xc0934b, roofTint: 0xa44d31 },
};

/**
 * Photo-accurate builder for Košická park-corner & Na Královce × Rybálkova buildings.
 * Preserves exact real OSM footprints with strictly stacked non-overlapping volumes.
 */
export function createRybalkovaKosickaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: RybalkovaKosickaSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(3.9, height);

  const palette = {
    'blank-firewall-peach': { upper: 0xefd0aa, base: 0xd8b891, roof: 0xb34334, trim: 0xf4eee0, frame: 0x4e3f32 },
    'modern-balcony-grilles': { upper: 0xdad8cf, base: 0xc4c2b8, roof: 0x62666c, trim: 0xeeece5, frame: 0x2d3238 },
    'slate-corner-hero': { upper: 0x8e97a1, base: 0x767f89, roof: 0xb45536, trim: 0xe8ecf0, frame: 0xf4f6f8 },
    'historic-ornate': {
      upper: spec.upperTint ?? 0xe5dccb,
      base: spec.baseTint ?? 0xcfc4b0,
      roof: spec.roofTint ?? 0xa64e34,
      trim: 0xf5f1e6,
      frame: 0x493d32,
    },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.88 });
  const upperMat = new THREE.MeshStandardMaterial({ color: palette.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.64 });
  const roofMat = new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.8 });
  const blankCreamMat = new THREE.MeshStandardMaterial({ color: 0xe1dac9, roughness: 0.9 });
  const blankStripMat = new THREE.MeshStandardMaterial({ color: 0x5c5b57, roughness: 0.92 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2f3136, roughness: 0.54, metalness: 0.5 });
  const grilleMat = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.25 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.82,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  const isModern = spec.style === 'modern-balcony-grilles';
  const baseTop = fullH > 6.5 ? 2.65 : 0.7;

  // Ground base (strictly y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Crisp belt cornice for ornate & slate-corner-hero buildings
  if (!isModern && fullH > 6.5) {
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSize: 0.16,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, baseTop - 0.1, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Roof strictly above wall (zero Z-fighting)
  const roofDepth = isModern ? 0.34 : 0.86;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isModern ? 0.16 : 0.32,
    bevelThickness: isModern ? 0.08 : 0.26,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.16 + roofDepth + (isModern ? 0.12 : 0.34), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  // Floor Y levels
  const floors: number[] = [];
  if (fullH >= 10) {
    for (let fy = baseTop + 1.5; fy < fullH - 0.9; fy += 2.95) floors.push(fy);
  } else if (fullH >= 6.0) {
    floors.push(baseTop + 1.5, baseTop + 3.8);
  } else {
    floors.push(2.0);
  }

  let seed = Math.round(centerX * 11 + centerZ * 17);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.1) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Iconic blank cream-beige SW firewall with dark-gray center strip (Photo 1 left foreground!)
    if (spec.style === 'blank-firewall-peach' && nx < -0.4 && nz > 0.45) {
      const blankWall = new THREE.Mesh(new THREE.BoxGeometry(segLen, fullH + 0.1, 0.12), blankCreamMat);
      blankWall.position.set(mx + nx * 0.06, fullH * 0.5, mz + nz * 0.06);
      blankWall.rotation.y = wallYaw;
      const grayStrip = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.28, fullH + 0.12, 0.15), blankStripMat);
      grayStrip.position.set(mx + nx * 0.08, fullH * 0.5, mz + nz * 0.08);
      grayStrip.rotation.y = wallYaw;
      g.add(blankWall, grayStrip);
      continue;
    }

    const spacing = isModern ? 2.4 : 2.15;
    const count = Math.max(1, Math.floor(segLen / spacing));

    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.07;
      const wz = a.z + dz * t - centerZ + nz * 0.07;

      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 15.1) * 0.5 + 0.5) > 0.36;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        const winW = isModern ? 1.15 : 1.0;
        const winH = isModern ? 1.2 : 1.48;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, winH + 0.18, 0.1), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);

        if (spec.style === 'slate-corner-hero' || spec.style === 'historic-ornate') {
          const hood = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.14, 0.18), trimMat);
          hood.position.set(0, winH * 0.5 + 0.1, 0.06);
          wg.add(hood);
        }
        g.add(wg);

        // White lattice security grilles on lower windows of Photo 1 right minimalist building
        if (isModern && f === 0 && nx < -0.5) {
          const bar1 = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, 0.05, 0.06), grilleMat);
          bar1.position.set(wx + nx * 0.14, floors[f] - 0.08, wz + nz * 0.14);
          bar1.rotation.set(0, wallYaw, 0.48);
          const bar2 = bar1.clone();
          bar2.rotation.z = -0.48;
          g.add(bar1, bar2);
        }
      }
    }

    // Minimalist concrete balconies with dark metal railings on upper NW facade of 49723954 (Photo 1 right)
    if (isModern && nx < -0.5 && segLen >= 4.2 && floors.length >= 2) {
      for (let f = 1; f < Math.min(floors.length, 3); f++) {
        const balc = new THREE.Group();
        balc.position.set(mx + nx * 0.45, floors[f] - 0.56, mz + nz * 0.45);
        balc.rotation.y = wallYaw;
        balc.add(new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen * 0.55, 3.6), 0.14, 0.92), trimMat));
        const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen * 0.55, 3.6), 0.72, 0.07), ironMat);
        rail.position.set(0, 0.42, 0.42);
        balc.add(rail);
        g.add(balc);
      }
    }

    // Slate-blue-gray hero corner building: stepped parapet gables + dark wrought-iron balconies (Photo 2!)
    if (spec.style === 'slate-corner-hero' && nz > 0.45) {
      const gW = Math.min(segLen * 0.46, 2.8);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(gW, 1.35, 0.32), upperMat);
      parapet.position.set(mx - nx * 0.05, fullH + 0.92, mz - nz * 0.05);
      parapet.rotation.y = wallYaw;
      const pCap = new THREE.Mesh(new THREE.BoxGeometry(gW + 0.24, 0.18, 0.38), trimMat);
      pCap.position.set(mx - nx * 0.05, fullH + 1.66, mz - nz * 0.05);
      pCap.rotation.y = wallYaw;
      g.add(parapet, pCap);

      // Projecting wrought-iron upper balcony facing park / Na Královce
      const balc = new THREE.Group();
      balc.position.set(mx + nx * 0.52, floors[floors.length - 1] - 0.6, mz + nz * 0.52);
      balc.rotation.y = wallYaw;
      balc.add(new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen * 0.68, 3.4), 0.14, 0.96), trimMat));
      const bRail = new THREE.Mesh(new THREE.BoxGeometry(Math.min(segLen * 0.68, 3.4), 0.74, 0.08), ironMat);
      bRail.position.set(0, 0.42, 0.44);
      balc.add(bRail);
      g.add(balc);
    }
  }

  return g;
}

function makeFacadeSignTexture(
  text: string,
  bg: string,
  fg: string,
  border?: string,
  width = 512,
  height = 112,
  fontPx = 58,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, width - 10, height - 10);
  }
  ctx.fillStyle = fg;
  ctx.font = `700 ${fontPx}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export type SokolAreaStyle =
  | 'sokol-main'
  | 'sokol-annex'
  | 'pink-topsun-corner'
  | 'pink-balcony-wing'
  | 'pink-neighbor';

export interface SokolAreaFacadeSpec {
  style: SokolAreaStyle;
}

/** Exact mapping for TJ Sokol Vršovice & neighboring pink TOPSUN corner house (50.0691468, 14.4533917 looking SW). */
export const SOKOL_AREA_FACADE_SPECS: Record<string, SokolAreaFacadeSpec> = {
  'osm-b-49730212': { style: 'sokol-main' },
  'osm-b-49730216': { style: 'sokol-annex' },
  'osm-b-49730177': { style: 'pink-topsun-corner' },
  'osm-b-49730176': { style: 'pink-balcony-wing' },
  'osm-b-49730178': { style: 'pink-neighbor' },
};

/**
 * Photo-accurate builder for TJ Sokol Vršovice (warm apricot-tan modernist + SOKOL parapet lettering)
 * and neighboring coral-pink corner building (terracotta tiled roof, eyebrow dormers, recessed balconies, TOPSUN yellow fascia).
 */
export function createSokolAreaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: SokolAreaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isSokol = spec.style === 'sokol-main' || spec.style === 'sokol-annex';
  const fullH = spec.style === 'sokol-annex' ? 4.4 : Math.max(10.5, height);

  const wallColor = isSokol ? 0xcfa476 : spec.style === 'pink-neighbor' ? 0xd88589 : 0xcf6c74;
  const baseColor = isSokol ? 0xc29568 : 0xbd5d65;
  const roofColor = isSokol ? 0xb5916c : 0xb35232;
  const trimColor = isSokol ? 0xe0be95 : 0xf0ebe6;
  const frameColor = 0xf4f3ef;

  const baseMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.88 });
  const upperMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x352c2f, roughness: 0.5, metalness: 0.55 });
  const glassSlate = new THREE.MeshStandardMaterial({ color: 0x6f8194, roughness: 0.24, metalness: 0.38 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe7b5,
    emissive: 0xeea342,
    emissiveIntensity: 0.78,
    roughness: 0.25,
  });
  const sokolDarkGlass = new THREE.MeshStandardMaterial({ color: 0x262e36, roughness: 0.25, metalness: 0.32 });

  const baseTop = spec.style === 'sokol-annex' ? 0.6 : 2.75;

  // Ground base volume (strictly y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Cornice band at baseTop & parapet/roof
  if (spec.style !== 'sokol-annex') {
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSize: isSokol ? 0.08 : 0.14,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, baseTop - 0.08, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  if (isSokol) {
    // Clean modernist flat roof with slight coping parapet
    const parapetGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.06,
      bevelSegments: 1,
    });
    parapetGeo.rotateX(-Math.PI / 2);
    parapetGeo.translate(0, fullH + 0.08, 0);
    g.add(new THREE.Mesh(parapetGeo, trimMat));

    const flatCapGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
    flatCapGeo.rotateX(-Math.PI / 2);
    flatCapGeo.translate(0, fullH + 0.54, 0);
    const snow = new THREE.Mesh(flatCapGeo, snowMat);
    snow.scale.set(0.95, 1, 0.95);
    g.add(snow);
  } else {
    // Steep terracotta-orange tiled roof with crisp cornice & snow patches
    const eavesGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelSize: 0.28,
      bevelThickness: 0.08,
      bevelSegments: 1,
    });
    eavesGeo.rotateX(-Math.PI / 2);
    eavesGeo.translate(0, fullH + 0.06, 0);
    g.add(new THREE.Mesh(eavesGeo, trimMat));

    const roofLayers = [
      { h: 0.72, s: 0.97, dy: 0.4 },
      { h: 0.85, s: 0.82, dy: 1.12 },
      { h: 0.85, s: 0.62, dy: 1.97 },
      { h: 0.68, s: 0.38, dy: 2.82 },
    ];
    for (const rl of roofLayers) {
      const rGeo = new THREE.ExtrudeGeometry(shape, { depth: rl.h, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 });
      rGeo.rotateX(-Math.PI / 2);
      rGeo.translate(0, fullH + rl.dy, 0);
      const rm = new THREE.Mesh(rGeo, roofMat);
      rm.scale.set(rl.s, 1, rl.s);
      rm.castShadow = true;
      rm.receiveShadow = true;
      g.add(rm);
    }
    const rSnow = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
    rSnow.rotateX(-Math.PI / 2);
    rSnow.translate(0, fullH + 3.55, 0);
    const rSnowMesh = new THREE.Mesh(rSnow, snowMat);
    rSnowMesh.scale.set(0.32, 1, 0.32);
    g.add(rSnowMesh);
  }

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const sokolSignTex =
    spec.style === 'sokol-main' ? makeFacadeSignTexture('SOKOL', '#cfa476', '#4a2b1d', undefined, 512, 96, 68) : null;
  const topsunTex =
    spec.style === 'pink-topsun-corner'
      ? makeFacadeSignTexture('TOPSUN   SOLÁRIUM', '#f2bd24', '#3b2416', '#c99110', 512, 88, 42)
      : null;

  // Find longest north-facing wall on Sokol for the central projecting SOKOL entrance bay
  let bestSokolIdx = -1;
  let bestSokolScore = 0;
  if (spec.style === 'sokol-main') {
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      const nx = ((b.z - a.z) / (segLen || 1)) * nSign;
      const nz = (-(b.x - a.x) / (segLen || 1)) * nSign;
      // Front faces toward the road / NE viewpoint (nz < -0.25 or nx > 0.35)
      if (segLen > 5.5 && (nz < -0.25 || nx > 0.35)) {
        const sc = segLen * (nz < -0.4 ? 1.5 : 1.0);
        if (sc > bestSokolScore) {
          bestSokolScore = sc;
          bestSokolIdx = i;
        }
      }
    }
  }

  const floors: number[] = [];
  if (spec.style === 'sokol-annex') {
    floors.push(2.1);
  } else {
    for (let fy = baseTop + 1.55; fy < fullH - 1.1; fy += 2.75) floors.push(fy);
  }

  let seed = Math.round(centerX * 13 + centerZ * 19);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Projecting central bay & crisp SOKOL lettering on main Sokol front facade
    if (spec.style === 'sokol-main' && i === bestSokolIdx && sokolSignTex) {
      const bayW = Math.min(segLen * 0.52, 8.2);
      const bay = new THREE.Mesh(new THREE.BoxGeometry(bayW, fullH + 0.95, 0.55), upperMat);
      bay.position.set(mx + nx * 0.28, (fullH + 0.95) * 0.5, mz + nz * 0.28);
      bay.rotation.y = wallYaw;
      bay.castShadow = true;
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(bayW * 0.72, 4.6), 0.88, 0.1),
        new THREE.MeshStandardMaterial({ map: sokolSignTex, roughness: 0.7 }),
      );
      sign.position.set(mx + nx * 0.6, fullH + 0.25, mz + nz * 0.6);
      sign.rotation.y = wallYaw;
      g.add(bay, sign);
    }

    // Yellow/amber TOPSUN storefront fascia & lit windows along NE/E ground-floor walls of pink corner building
    const isPinkFront = !isSokol && (nx > 0.25 || nz < -0.25);
    if (spec.style === 'pink-topsun-corner' && isPinkFront && topsunTex && segLen >= 4.2) {
      const fascia = new THREE.Mesh(
        new THREE.BoxGeometry(segLen * 0.88, 0.68, 0.16),
        new THREE.MeshStandardMaterial({ map: topsunTex, roughness: 0.42, emissive: 0x6b4d08, emissiveIntensity: 0.25 }),
      );
      fascia.position.set(mx + nx * 0.18, 2.42, mz + nz * 0.18);
      fascia.rotation.y = wallYaw;
      g.add(fascia);
    }

    const spacing = isSokol ? 2.55 : 2.3;
    const count = Math.max(1, Math.floor(segLen / spacing));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.08;
      const wz = a.z + dz * t - centerZ + nz * 0.08;
      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 12.7) * 0.5 + 0.5) > 0.42;
        const winW = isSokol ? 1.65 : 1.38;
        const winH = isSokol ? 1.32 : 1.44;
        const offsetOut = spec.style === 'sokol-main' && i === bestSokolIdx && Math.abs(t - 0.5) < 0.28 ? 0.56 : 0;

        const wg = new THREE.Group();
        wg.position.set(wx + nx * offsetOut, floors[f], wz + nz * offsetOut);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.1), frameMat));
        const paneMat = isSokol ? (f === 0 && isLit ? winGlow : f === 0 ? sokolDarkGlass : glassSlate) : isLit ? winGlow : glassSlate;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), paneMat);
        pane.position.z = 0.04;
        // White center mullion bars for unmistakable multi-pane Prague casement windows
        const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, 0.12), frameMat);
        mullV.position.z = 0.05;
        const mullH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.06, 0.12), frameMat);
        mullH.position.set(0, 0.14, 0.05);
        wg.add(pane, mullV, mullH);
        g.add(wg);
      }
    }

    // Arched eyebrow dormers along the terracotta roof of the pink corner building
    if (!isSokol && isPinkFront && segLen >= 4.0) {
      const dormerCount = Math.max(1, Math.floor(segLen / 5.2));
      for (let d = 0; d < dormerCount; d++) {
        const dt = (d + 0.5) / dormerCount;
        const dxp = a.x + dx * dt - centerX - nx * 0.65;
        const dzp = a.z + dz * dt - centerZ - nz * 0.65;
        const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.9, 10, 1, false, 0, Math.PI), roofMat);
        hood.rotation.set(0, wallYaw + Math.PI / 2, Math.PI / 2);
        hood.position.set(dxp, fullH + 1.08, dzp);
        const dGlass = new THREE.Mesh(new THREE.CircleGeometry(0.56, 10, 0, Math.PI), sokolDarkGlass);
        dGlass.position.set(dxp + nx * 0.47, fullH + 1.02, dzp + nz * 0.47);
        dGlass.rotation.y = wallYaw;
        g.add(hood, dGlass);
      }
    }

    // Dark-railed balconies on pink balcony wing facing Sokol / road
    if (
      (spec.style === 'pink-balcony-wing' || spec.style === 'pink-topsun-corner') &&
      isPinkFront &&
      segLen >= 5.2 &&
      floors.length >= 2
    ) {
      const bw = Math.min(segLen * 0.42, 3.2);
      for (let f = 0; f < Math.min(floors.length, 3); f++) {
        const balc = new THREE.Group();
        balc.position.set(mx + nx * 0.48, floors[f] - 0.62, mz + nz * 0.48);
        balc.rotation.y = wallYaw;
        balc.add(new THREE.Mesh(new THREE.BoxGeometry(bw, 0.14, 0.9), trimMat));
        const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.72, 0.07), ironMat);
        rail.position.set(0, 0.42, 0.42);
        balc.add(rail);
        g.add(balc);
      }
    }

    // Ground-floor wide dark gym windows on Sokol main front
    if (spec.style === 'sokol-main' && (nz < -0.25 || nx > 0.35) && segLen >= 4.0) {
      const gwCount = Math.max(1, Math.floor(segLen / 3.8));
      for (let k = 0; k < gwCount; k++) {
        const kt = (k + 0.5) / gwCount;
        const gwx = a.x + dx * kt - centerX + nx * 0.12;
        const gwz = a.z + dz * kt - centerZ + nz * 0.12;
        const gfWin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.75, 0.1), sokolDarkGlass);
        gfWin.position.set(gwx, 1.35, gwz);
        gfWin.rotation.y = wallYaw;
        g.add(gfWin);
      }
    }
  }

  return g;
}

export type MoskevskaFacadeStyle =
  | 'mistro-cream'
  | 'yellow-ornate'
  | 'modern-white'
  | 'terracotta-ornate'
  | 'scaffolding-blue'
  | 'bluegray-corner'
  | 'market-corner'
  | 'pekarna-ochre'
  | 'pale-yellow-holandska'
  | 'sage-mint-holandska'
  | 'salmon-holandska'
  | 'historic-pastel';

export interface MoskevskaFacadeSpec {
  style: MoskevskaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
}

/** Exact mapping of Moskevská street looking East (photos 20261222_114418 & 20261222_115054). */
export const MOSKEVSKA_FACADE_SPECS: Record<string, MoskevskaFacadeSpec> = {
  // North / Left side (west → east)
  'osm-b-49511899': { style: 'mistro-cream' },
  'osm-b-49511898': { style: 'yellow-ornate' },
  'osm-b-49511897': { style: 'modern-white' },
  'osm-b-49511896': { style: 'terracotta-ornate' },
  'osm-b-49511895': { style: 'scaffolding-blue' },
  'osm-b-49511887': { style: 'historic-pastel', upperTint: 0xe3dacb, baseTint: 0xc9bfb0, roofTint: 0xa45136 },
  'osm-b-49511915': { style: 'historic-pastel', upperTint: 0xdfb8b0, baseTint: 0xc49c94, roofTint: 0x9c4e35 },
  'osm-b-49511916': { style: 'historic-pastel', upperTint: 0xd6d4cf, baseTint: 0xbcb9b4, roofTint: 0x8f4a37 },
  'osm-b-49511914': { style: 'historic-pastel', upperTint: 0xe2d2ba, baseTint: 0xc9b89f, roofTint: 0xa65034 },
  // South / Right side (west → east; photo 115054 golden-ochre PEKAŘSTVÍ + gray-taupe + pale-yellow + terracotta)
  'osm-b-34920348': { style: 'bluegray-corner' },
  'osm-b-34920346': { style: 'pekarna-ochre' },
  'osm-b-34920343': { style: 'historic-pastel', upperTint: 0xbab8b2, baseTint: 0x9c9a94, roofTint: 0x8a4e38 },
  'osm-b-34920341': { style: 'historic-pastel', upperTint: 0xdcd3a8, baseTint: 0xc2b990, roofTint: 0x9c5138 },
  'osm-b-34920339': { style: 'historic-pastel', upperTint: 0xd2b39c, baseTint: 0xb89984, roofTint: 0xa35035 },
};

/** Exact mapping of Moskevská × Holandská corner looking North (50.0691679, 14.4533562 — photo 20261222_115840). */
export const HOLANDSKA_CORNER_FACADE_SPECS: Record<string, MoskevskaFacadeSpec> = {
  'osm-b-49511892': { style: 'market-corner' },
  'osm-b-49511890': { style: 'pale-yellow-holandska' },
  'osm-b-49511891': { style: 'sage-mint-holandska' },
  'osm-b-49511894': { style: 'salmon-holandska' },
  'osm-b-49511893': { style: 'historic-pastel', upperTint: 0xdfd6c6, baseTint: 0xc4baa9, roofTint: 0xa05136 },
};

/**
 * Photo-accurate builder for Moskevská street & Holandská corner facades (MISTRO, MARKET/POTRAVINY,
 * PEKAŘSTVÍ golden-ochre ornate, yellow/pale-yellow/sage-mint/salmon Holandská uphill row,
 * white modern block, blue scaffolding, and pale blue-gray corner building).
 */
export function createMoskevskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: MoskevskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isModern = spec.style === 'modern-white';
  const fullH = isModern
    ? Math.max(15.2, height + 2.4)
    : spec.style === 'salmon-holandska'
      ? Math.max(14.0, height + 2.2)
      : Math.max(11.6, height + 1.4);

  const pal = {
    'mistro-cream': { upper: 0xd9cbb7, base: 0x3b3d41, roof: 0x9c5138, trim: 0xede5d7, frame: 0xf4f1eb },
    'yellow-ornate': { upper: 0xe3c864, base: 0x5c5347, roof: 0x9f4f33, trim: 0xf6f0de, frame: 0xf6f4ee },
    'modern-white': { upper: 0xdcdfe2, base: 0xc5c9cd, roof: 0x8e9399, trim: 0xeef0f2, frame: 0xd6d9dc },
    'terracotta-ornate': { upper: 0xc8825a, base: 0x5f4e45, roof: 0x9e4b31, trim: 0xe7dcc6, frame: 0xf2eee5 },
    'scaffolding-blue': { upper: 0xd9cbb7, base: 0x625a50, roof: 0x9b4f36, trim: 0xeae1d0, frame: 0xf0ece3 },
    'bluegray-corner': { upper: 0xaeb7c5, base: 0x45413e, roof: 0xb35736, trim: 0xe7ebf0, frame: 0xf4f6f9 },
    'market-corner': { upper: 0xdfd5c3, base: 0x6e6a63, roof: 0x9f4f34, trim: 0xf2ece0, frame: 0xf7f4ee },
    'pekarna-ochre': { upper: 0xcfaa64, base: 0xd8cdb8, roof: 0xa05136, trim: 0xf5efe0, frame: 0xf8f6f0 },
    'pale-yellow-holandska': { upper: 0xe5ddab, base: 0x8a7d6d, roof: 0x964e36, trim: 0xf2edd6, frame: 0xf4f2e8 },
    'sage-mint-holandska': { upper: 0xb8c5c0, base: 0x8f9793, roof: 0x707775, trim: 0xe2e7e5, frame: 0xf0f2f0 },
    'salmon-holandska': { upper: 0xc89a90, base: 0xa97b72, roof: 0x9b4c35, trim: 0xe8d9d2, frame: 0xf4edea },
    'historic-pastel': {
      upper: spec.upperTint ?? 0xe3dacb,
      base: spec.baseTint ?? 0xc9bfb0,
      roof: spec.roofTint ?? 0xa45136,
      trim: 0xf3eee3,
      frame: 0xf2efe8,
    },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: pal.base, roughness: 0.86 });
  const upperMat = new THREE.MeshStandardMaterial({ color: pal.upper, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.76 });
  const frameMat = new THREE.MeshStandardMaterial({ color: pal.frame, roughness: 0.62 });
  const roofMat = new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.74,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x26323e, roughness: 0.22, metalness: 0.35 });
  const brickPlanterMat = new THREE.MeshStandardMaterial({ color: 0x6e3a34, roughness: 0.9 });

  const baseTop = spec.style === 'market-corner' || spec.style === 'pekarna-ochre' ? 3.2 : 2.9;

  // Ground base (strictly y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (strictly y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Horizontal Neo-Renaissance belt cornices (skipped on sleek modern-white block)
  if (!isModern) {
    for (const bandY of [baseTop, fullH - 0.14]) {
      const bandGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.28,
        bevelEnabled: true,
        bevelSize: 0.2,
        bevelThickness: 0.05,
        bevelSegments: 1,
      });
      bandGeo.rotateX(-Math.PI / 2);
      bandGeo.translate(0, bandY, 0);
      g.add(new THREE.Mesh(bandGeo, trimMat));
    }
    if (
      spec.style === 'terracotta-ornate' ||
      spec.style === 'mistro-cream' ||
      spec.style === 'yellow-ornate' ||
      spec.style === 'market-corner' ||
      spec.style === 'pekarna-ochre'
    ) {
      const midGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelSize: 0.12,
        bevelThickness: 0.03,
        bevelSegments: 1,
      });
      midGeo.rotateX(-Math.PI / 2);
      midGeo.translate(0, baseTop + (fullH - baseTop) * 0.44, 0);
      g.add(new THREE.Mesh(midGeo, trimMat));
    }
  }

  // Roof strictly above wall
  const roofDepth = isModern ? 0.36 : 1.05;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isModern ? 0.16 : 0.32,
    bevelThickness: isModern ? 0.08 : 0.3,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.18, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.18 + roofDepth + (isModern ? 0.14 : 0.36), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.93, 1, 0.93);
  g.add(roof, snow);

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const mistroTex =
    spec.style === 'mistro-cream'
      ? makeFacadeSignTexture('MISTRO', '#2b2d30', '#f7e5b4', '#d8be82', 512, 92, 58)
      : null;
  const marketTex =
    spec.style === 'market-corner'
      ? makeFacadeSignTexture('MARKET · POTRAVINY', '#f7f5f0', '#b82528', '#c82b2e', 512, 92, 42)
      : null;
  const pekarnaTex =
    spec.style === 'pekarna-ochre'
      ? makeFacadeSignTexture('PEKAŘSTVÍ', '#eee4d0', '#4a3d2b', '#c6b696', 512, 92, 50)
      : null;
  const scaffoldMeshMat =
    spec.style === 'scaffolding-blue'
      ? new THREE.MeshStandardMaterial({
          color: 0x2659b0,
          roughness: 0.85,
          transparent: true,
          opacity: 0.78,
        })
      : null;
  const poleMat =
    spec.style === 'scaffolding-blue'
      ? new THREE.MeshStandardMaterial({ color: 0xaab2ba, roughness: 0.45, metalness: 0.7 })
      : null;
  const awningWhite = new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.82 });
  const awningDark = new THREE.MeshStandardMaterial({ color: 0x2c3035, roughness: 0.82 });
  const redPostMat = new THREE.MeshStandardMaterial({ color: 0xb8292b, roughness: 0.52, metalness: 0.2 });

  const floors: number[] = [];
  for (let fy = baseTop + 1.55; fy < fullH - 1.05; fy += 2.9) floors.push(fy);
  let seed = Math.round(centerX * 17 + centerZ * 23);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    const isStreetFront = Math.abs(nz) > 0.55;

    // MARKET / POTRAVINY red-and-white corner wrap strip on 49511892 (photo 115840!)
    if (spec.style === 'market-corner' && marketTex && (nz > 0.55 || nx < -0.55) && segLen >= 3.2) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(segLen * 0.94, 0.72, 0.14),
        new THREE.MeshStandardMaterial({ map: marketTex, roughness: 0.48 }),
      );
      strip.position.set(mx + nx * 0.14, 2.75, mz + nz * 0.14);
      strip.rotation.y = wallYaw;
      g.add(strip);
    }

    // PEKAŘSTVÍ cream fascia sign on golden-ochre ornate south-side building (photo 115054!)
    if (spec.style === 'pekarna-ochre' && pekarnaTex && nz < -0.55 && segLen >= 3.6) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(segLen * 0.82, 4.8), 0.72, 0.14),
        new THREE.MeshStandardMaterial({ map: pekarnaTex, roughness: 0.48 }),
      );
      sign.position.set(mx + nx * 0.14, 2.75, mz + nz * 0.14);
      sign.rotation.y = wallYaw;
      // Arched Neo-Renaissance roof pediment crest (curves strictly +Y upward facing wall outward!)
      const crestShape = new THREE.Shape();
      crestShape.absarc(0, 0, 1.1, 0, Math.PI, false);
      crestShape.lineTo(1.1, 0);
      crestShape.closePath();
      const crestGeo = new THREE.ExtrudeGeometry(crestShape, { depth: 0.36, bevelEnabled: false });
      crestGeo.translate(0, 0, -0.18);
      const crest = new THREE.Mesh(crestGeo, trimMat);
      crest.rotation.y = wallYaw;
      crest.position.set(mx + nx * 0.08, fullH + 0.25, mz + nz * 0.08);
      g.add(sign, crest);
    }

    // MISTRO lit sign + white striped cafe awning on foreground-left Moskevská building
    if (spec.style === 'mistro-cream' && isStreetFront && nz > 0.55 && mistroTex && segLen >= 4.0) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(segLen * 0.78, 4.4), 0.72, 0.14),
        new THREE.MeshStandardMaterial({ map: mistroTex, emissive: 0x5c4b22, emissiveIntensity: 0.35, roughness: 0.45 }),
      );
      sign.position.set(mx + nx * 0.14, 2.55, mz + nz * 0.14);
      sign.rotation.y = wallYaw;
      const awning = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.86, 0.12, 1.05), awningWhite);
      awning.position.set(mx + nx * 0.52, 2.02, mz + nz * 0.52);
      awning.rotation.set(0.28, wallYaw, 0);
      g.add(sign, awning);
    }

    // Blue construction scaffolding tarp across street face of 49511895 + red tram-stop totem sign (photo 115054!)
    if (spec.style === 'scaffolding-blue' && isStreetFront && nz > 0.55 && scaffoldMeshMat && poleMat) {
      const tarp = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.96, fullH - 1.2, 0.16), scaffoldMeshMat);
      tarp.position.set(mx + nx * 0.58, 1.2 + (fullH - 1.2) * 0.5, mz + nz * 0.58);
      tarp.rotation.y = wallYaw;
      g.add(tarp);
      const poleCount = Math.max(2, Math.round(segLen / 2.2));
      for (let p = 0; p <= poleCount; p++) {
        const pt = p / poleCount;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, fullH + 0.8, 5), poleMat);
        pole.position.set(a.x + dx * pt - centerX + nx * 0.68, (fullH + 0.8) * 0.5, a.z + dz * pt - centerZ + nz * 0.68);
        g.add(pole);
      }
      if (segLen >= 3.0) {
        const totem = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.6, 0.16), redPostMat);
        totem.position.set(mx + nx * 2.1, 1.3, mz + nz * 2.1);
        totem.rotation.y = wallYaw;
        const signTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.2), frameMat);
        signTop.position.set(mx + nx * 2.1, 2.4, mz + nz * 2.1);
        signTop.rotation.y = wallYaw;
        g.add(totem, signTop);
      }
      continue;
    }

    // Dark cafe awning & low dark-brick planter walls on south-side pale blue-gray corner building
    if (spec.style === 'bluegray-corner' && isStreetFront && nz < -0.55 && segLen >= 4.0) {
      const awning = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.68, 0.14, 0.95), awningDark);
      awning.position.set(mx + nx * 0.48, 2.45, mz + nz * 0.48);
      awning.rotation.set(-0.22, wallYaw, 0);
      const planter = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.58, 1.08, 0.46), brickPlanterMat);
      planter.position.set(mx + nx * 0.95, 0.54, mz + nz * 0.95);
      planter.rotation.y = wallYaw;
      g.add(awning, planter);
    }

    const spacing = isModern ? 2.45 : 2.15;
    const count = Math.max(1, Math.floor(segLen / spacing));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.08;
      const wz = a.z + dz * t - centerZ + nz * 0.08;

      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 14.3) * 0.5 + 0.5) > 0.44;
        const winW = isModern ? 1.1 : 0.98;
        const winH = isModern ? 1.24 : 1.56;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.1), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);

        // Ornate cream pediments & arched Neo-Renaissance headers
        if (!isModern) {
          const hood = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.32, 0.16, 0.2), trimMat);
          hood.position.set(0, winH * 0.5 + 0.12, 0.06);
          wg.add(hood);
          if (
            spec.style === 'market-corner' &&
            f === 0
          ) {
            const ped = new THREE.Mesh(new THREE.ConeGeometry(winW * 0.65, 0.36, 3), trimMat);
            ped.scale.set(1, 1, 0.35);
            ped.position.set(0, winH * 0.5 + 0.32, 0.08);
            wg.add(ped);
          }
          if (
            (f === 0 && (spec.style === 'mistro-cream' || spec.style === 'yellow-ornate' || spec.style === 'pekarna-ochre')) ||
            (f === 1 && spec.style === 'market-corner')
          ) {
            const archShape = new THREE.Shape();
            archShape.absarc(0, 0, winW * 0.54, 0, Math.PI, false);
            archShape.lineTo(winW * 0.54, 0);
            archShape.closePath();
            const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.16, bevelEnabled: false });
            archGeo.translate(0, 0, -0.08);
            const arch = new THREE.Mesh(archGeo, trimMat);
            arch.position.set(0, winH * 0.5 + 0.06, 0.06);
            wg.add(arch);
          }
        }
        g.add(wg);
      }

      // Ground-floor dark shopfront bays on street-facing historic buildings
      if ((isStreetFront || (spec.style === 'market-corner' && nx < -0.55)) && !isModern && c % 2 === 0) {
        const gf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.85, 0.12), winDark);
        gf.position.set(wx, 1.25, wz);
        gf.rotation.y = wallYaw;
        g.add(gf);
      }
    }
  }

  return g;
}

export type PetrohradskaFacadeStyle =
  | 'sage-juliette'
  | 'sage-neighbor'
  | 'historic-cream'
  | 'salmon-tall'
  | 'low-annex'
  | 'white-turret'
  | 'yellow-historic'
  | 'panel-1477'
  | 'modern-rezidence'
  | 'yellow-villa-hedge'
  | 'pale-yellow-wing'
  | 'cream-firewall-gable'
  | 'modern-barrel-yellow'
  | 'low-annex-gray';

export interface PetrohradskaFacadeSpec {
  style: PetrohradskaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  /** Render low-annex as the weathered taupe-beige cottage w/ steep dark terracotta hipped roof (Borodinská south Photo 20261223_123330). */
  borodinskaCottage?: boolean;
}

/** Exact mapping of Petrohradská street looking North (50.0681614, 14.4511836) and South (50.0679150, 14.4512376). */
export const PETROHRADSKA_FACADE_SPECS: Record<string, PetrohradskaFacadeSpec> = {
  // Photo 1 — looking North (20261222_120214)
  'osm-b-49730183': { style: 'sage-juliette' },
  'osm-b-49730182': { style: 'sage-neighbor' },
  'osm-b-49730181': { style: 'historic-cream', upperTint: 0xcbd2d8 },
  'osm-b-49730188': { style: 'salmon-tall' },
  'osm-b-49730180': { style: 'salmon-tall', upperTint: 0xcca193 },
  'osm-b-49723969': { style: 'low-annex', upperTint: 0xb39f85, baseTint: 0x706252, borodinskaCottage: true },
  'osm-b-49723974': { style: 'white-turret' },
  'osm-b-49723975': { style: 'yellow-historic' },
  'osm-b-49728116': { style: 'panel-1477' },
  'osm-b-49728117': { style: 'modern-rezidence' },
  // Photo 2 — looking South (20261222_120251)
  'osm-b-49728123': { style: 'yellow-villa-hedge' },
  'osm-b-49728122': { style: 'pale-yellow-wing' },
  'osm-b-49728061': { style: 'cream-firewall-gable' },
  'osm-b-49728062': { style: 'modern-barrel-yellow' },
  'osm-b-220077997': { style: 'low-annex-gray' },
};

/**
 * Photo-accurate builder for Petrohradská street buildings matching both the north view toward
 * Rostovská / Pod stupni and the south view toward the Sámova corner.
 */
export function createPetrohradskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: PetrohradskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isLow =
    spec.style === 'low-annex' ||
    spec.style === 'yellow-villa-hedge' ||
    spec.style === 'low-annex-gray';
  const fullH = isLow
    ? Math.max(4.1, Math.min(height + 0.6, 6.2))
    : Math.max(12.2, height + 1.1);

  const pal = {
    'sage-juliette': { upper: 0x9eb29d, base: 0x766c5e, roof: 0x707570, trim: 0xdfe6dc, frame: 0xf4f6f2 },
    'sage-neighbor': { upper: 0xaab4a5, base: 0x6f6a60, roof: 0x767a75, trim: 0xe3e7e0, frame: 0xf2f4f0 },
    'historic-cream': { upper: spec.upperTint ?? 0xdad2c4, base: 0x6b655d, roof: 0xa45136, trim: 0xf2ede3, frame: 0xf6f3ee },
    'salmon-tall': { upper: spec.upperTint ?? 0xd1a292, base: 0x6d5b54, roof: 0xa14e35, trim: 0xf0e6de, frame: 0xf6f3f0 },
    'low-annex': {
      upper: spec.upperTint ?? 0xd9c29e,
      base: spec.baseTint ?? 0x867a68,
      roof: spec.borodinskaCottage ? 0x683a2c : 0xb15534,
      trim: 0xede3d2,
      frame: spec.borodinskaCottage ? 0x3b2c22 : 0xf4f1ea,
    },
    'white-turret': { upper: 0xece6da, base: 0x8f897e, roof: 0xa85234, trim: 0xf8f5ef, frame: 0xfaf9f5 },
    'yellow-historic': { upper: 0xe3cc7c, base: 0x8d8265, roof: 0xa65034, trim: 0xf7f2e0, frame: 0xf7f5ef },
    'panel-1477': { upper: 0xd8d5ce, base: 0x767470, roof: 0x6f757a, trim: 0xebe8e2, frame: 0xf0f1f3 },
    'modern-rezidence': { upper: 0xc2d0de, base: 0x8994a0, roof: 0x707b88, trim: 0xeaf0f6, frame: 0x26323f },
    'yellow-villa-hedge': { upper: 0xceb05c, base: 0x7c7054, roof: 0x9e4b30, trim: 0xede2c0, frame: 0xf5f3ec },
    'pale-yellow-wing': { upper: 0xe2dca0, base: 0x8f8a75, roof: 0x9f4f33, trim: 0xf3f0dc, frame: 0xf5f3ed },
    'cream-firewall-gable': { upper: 0xeae3be, base: 0x9b947c, roof: 0xa35135, trim: 0xf6f2e2, frame: 0xf6f4ee },
    'modern-barrel-yellow': { upper: 0xd8c66c, base: 0x7f7d76, roof: 0x8c9298, trim: 0xe9e7e0, frame: 0xdfe2e5 },
    'low-annex-gray': { upper: 0xcfd1d3, base: 0x888b8e, roof: 0x808488, trim: 0xe6e7e8, frame: 0xecedef },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: spec.baseTint ?? pal.base, roughness: 0.9 });
  const upperMat = new THREE.MeshStandardMaterial({ color: pal.upper, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: pal.frame, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.48, metalness: 0.65 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2d4528, roughness: 0.94 });
  const firewallMat = new THREE.MeshStandardMaterial({ color: 0xb8ad97, roughness: 0.96 });
  const ochreSideMat = new THREE.MeshStandardMaterial({ color: 0xc8c2b8, roughness: 0.9 });
  const ventBrownMat = new THREE.MeshStandardMaterial({ color: 0x6c4c3c, roughness: 0.85 });
  const mintPenthouseMat = new THREE.MeshStandardMaterial({ color: 0xb6d2c2, roughness: 0.78 });
  const balcGrayMat = new THREE.MeshStandardMaterial({ color: 0x7a838c, roughness: 0.76 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x45695b, roughness: 0.56, metalness: 0.35 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.78,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x26323e, roughness: 0.22, metalness: 0.32 });
  const shopSignTex =
    spec.style === 'cream-firewall-gable'
      ? makeFacadeSignTexture('POTRAVINY', '#f0cf38', '#22211d', '#b8961c', 384, 96, 52)
      : null;

  const baseTop = isLow ? 1.15 : 2.65;

  // Ground plinth / ashlar stone base (y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper main body (y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Cornices / top light-gray band
  if (!isLow) {
    const corniceMat = spec.style === 'panel-1477' ? trimMat : trimMat;
    const bandTop = new THREE.ExtrudeGeometry(shape, {
      depth: spec.style === 'panel-1477' ? 1.05 : 0.26,
      bevelEnabled: true,
      bevelSize: spec.style === 'panel-1477' ? 0.08 : 0.2,
      bevelThickness: 0.06,
      bevelSegments: 1,
    });
    bandTop.rotateX(-Math.PI / 2);
    bandTop.translate(0, spec.style === 'panel-1477' ? fullH - 0.9 : fullH - 0.12, 0);
    g.add(new THREE.Mesh(bandTop, corniceMat));
  }

  // Roof + gentle snow cap
  const isFlat =
    spec.style === 'panel-1477' ||
    spec.style === 'modern-rezidence' ||
    spec.style === 'modern-barrel-yellow' ||
    spec.style === 'low-annex-gray';
  const roofDepth = isFlat ? 0.34 : spec.borodinskaCottage ? 0.62 : isLow ? 1.35 : 1.08;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isFlat ? 0.14 : spec.borodinskaCottage ? 0.32 : 0.34,
    bevelThickness: isFlat ? 0.08 : spec.borodinskaCottage ? 0.62 : isLow ? 0.55 : 0.38,
    bevelSegments: spec.borodinskaCottage ? 2 : 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.14, 0);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.14 + roofDepth + (isFlat ? 0.12 : 0.48), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(roofMesh, snow);

  // Special hero rooflines matching both photos
  if (spec.style === 'white-turret') {
    const turret = new THREE.Group();
    turret.position.set(0, fullH + 1.4, 2.2);
    turret.add(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 2.4, 8), trimMat));
    const dome = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.1, 8), copperMat);
    dome.position.y = 2.15;
    turret.add(dome);
    g.add(turret);
  }
  if (spec.style === 'modern-barrel-yellow') {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.8, 12.0, 12, 1, false, 0, Math.PI),
      roofMat,
    );
    barrel.rotation.set(0, 0, Math.PI / 2);
    barrel.rotation.y = Math.PI / 2;
    barrel.position.set(-1.5, fullH + 0.2, -1.5);
    g.add(barrel);
  }

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors: number[] = [];
  if (isLow) {
    floors.push(baseTop + 1.4);
  } else {
    for (let fy = baseTop + 1.5; fy < fullH - 1.1; fy += 2.85) floors.push(fy);
  }
  let seed = Math.round(centerX * 19 + centerZ * 29);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Cream corner house (49728061): large BLANK beige-gray north firewall + curved attic dormer gable!
    if (spec.style === 'cream-firewall-gable' && nz < -0.55) {
      const firewall = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.12, fullH - 0.1, 0.22),
        firewallMat,
      );
      firewall.position.set(mx + nx * 0.08, (fullH - 0.1) * 0.5, mz + nz * 0.08);
      firewall.rotation.y = wallYaw;
      const gable = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.min(segLen * 0.34, 2.2), Math.min(segLen * 0.34, 2.2), 0.38, 12, 1, false, 0, Math.PI),
        upperMat,
      );
      gable.rotation.set(Math.PI / 2, wallYaw, 0);
      gable.position.set(mx + nx * 0.04, fullH + 0.18, mz + nz * 0.04);
      g.add(firewall, gable);
      continue;
    }

    // Small yellow shop sign on west/street facade of 49728061
    if (spec.style === 'cream-firewall-gable' && nx < -0.55 && shopSignTex && segLen >= 4.0) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.62, 0.12),
        new THREE.MeshStandardMaterial({ map: shopSignTex, roughness: 0.45 }),
      );
      sign.position.set(mx + nx * 0.14, 2.45, mz + nz * 0.14);
      sign.rotation.y = wallYaw;
      g.add(sign);
    }

    // Panel block #1477 (49728116): warm cream-gray facade w/ dark brown horizontal balcony/window bands & mint penthouse
    if (spec.style === 'panel-1477' && nz > 0.55) {
      const sidePlaster = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.1, fullH - baseTop, 0.16),
        ochreSideMat,
      );
      sidePlaster.position.set(mx + nx * 0.06, baseTop + (fullH - baseTop) * 0.5, mz + nz * 0.06);
      sidePlaster.rotation.y = wallYaw;
      g.add(sidePlaster);
      for (const fy of floors) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.88, 0.52, 0.24), ventBrownMat);
        band.position.set(mx + nx * 0.12, fy - 0.55, mz + nz * 0.12);
        band.rotation.y = wallYaw;
        g.add(band);
      }
      const mintTop = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.86, 2.2, 4.2), mintPenthouseMat);
      mintTop.position.set(mx - nx * 1.9, fullH + 1.15, mz - nz * 1.9);
      mintTop.rotation.y = wallYaw;
      g.add(mintTop);
    } else if (spec.style === 'panel-1477' && nx > 0.45 && segLen >= 4.5) {
      const ribbon = new THREE.Mesh(
        new THREE.BoxGeometry(segLen - 0.4, 0.62, 0.18),
        ventBrownMat,
      );
      ribbon.position.set(mx + nx * 0.1, fullH - 1.45, mz + nz * 0.1);
      ribbon.rotation.y = wallYaw;
      g.add(ribbon);
    }

    // Low evergreen hedge & concrete fence piers in front of Vila Jitřenka (49728123), low annex (49723969), & pale blue-gray box (49728117)
    if (
      (spec.style === 'yellow-villa-hedge' && (nx < -0.45 || nz < -0.45)) ||
      (spec.style === 'low-annex' && nz > 0.45) ||
      (spec.style === 'modern-rezidence' && nz > 0.55 && segLen >= 3.2)
    ) {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.94, 1.55, 0.72), hedgeMat);
      hedge.position.set(mx + nx * 1.1, 0.78, mz + nz * 1.1);
      hedge.rotation.y = wallYaw;
      g.add(hedge);
      if (spec.style === 'yellow-villa-hedge') {
        const pierCount = Math.max(2, Math.floor(segLen / 3.4));
        for (let p = 0; p <= pierCount; p++) {
          const pt = p / pierCount;
          const pier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.72, 0.42), balcGrayMat);
          pier.position.set(
            a.x + dx * pt - centerX + nx * 1.55,
            0.86,
            a.z + dz * pt - centerZ + nz * 1.55,
          );
          g.add(pier);
        }
      }
    }

    // Continuous gray balcony bands on barrel-roof block (49728062); keep 49728117 clean boxy pale blue-gray (Photo 20261223_093359)
    if (
      spec.style === 'modern-barrel-yellow' &&
      Math.abs(nx) > 0.45 &&
      segLen >= 5.0
    ) {
      for (const fy of floors) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.88, 0.72, 0.95), balcGrayMat);
        slab.position.set(mx + nx * 0.5, fy - 0.35, mz + nz * 0.5);
        slab.rotation.y = wallYaw;
        g.add(slab);
      }
    }

    const spacing = isLow ? 3.2 : spec.style === 'modern-rezidence' ? 4.4 : 2.35;
    const count = Math.max(1, Math.floor(segLen / spacing));
    const winOff = spec.style === 'panel-1477' && nz > 0.55 ? 0.18 : 0.08;
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * winOff;
      const wz = a.z + dz * t - centerZ + nz * winOff;
      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 13.7) * 0.5 + 0.5) > 0.4;
        const winW = isLow ? 1.15 : 1.02;
        const winH = isLow ? 1.15 : 1.48;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, winH + 0.16, 0.1), frameMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);

        // Small open black wrought-iron Juliette balconies on sage-green apartment house (49730183)
        if (spec.style === 'sage-juliette' && c % 2 === 0 && nx < -0.35) {
          const bw = winW + 0.34;
          const bd = 0.34;
          const railY = -winH * 0.22;
          const jg = new THREE.Group();
          jg.position.set(0, railY, 0);
          const slab = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.06, bd), trimMat);
          slab.position.set(0, -0.27, bd * 0.5);
          const topFront = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.045, 0.045), ironMat);
          topFront.position.set(0, 0.24, bd);
          const botFront = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.04, 0.04), ironMat);
          botFront.position.set(0, -0.2, bd);
          jg.add(slab, topFront, botFront);
          for (const side of [-1, 1]) {
            const sideTop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, bd), ironMat);
            sideTop.position.set(side * (bw * 0.5 - 0.02), 0.24, bd * 0.5);
            const sideBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, bd), ironMat);
            sideBot.position.set(side * (bw * 0.5 - 0.02), -0.2, bd * 0.5);
            jg.add(sideTop, sideBot);
          }
          const barCount = 6;
          for (let bi = 0; bi <= barCount; bi++) {
            const bx = -bw * 0.5 + 0.04 + (bi / barCount) * (bw - 0.08);
            const picket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.03), ironMat);
            picket.position.set(bx, 0.02, bd);
            jg.add(picket);
          }
          wg.add(jg);
        }
        g.add(wg);
      }
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Kodaňská street looking East (Screenshot_20261223_110249_Maps)
// ---------------------------------------------------------------------------

export type KodanskaFacadeStyle =
  | 'bytovy-textil'
  | 'cream-pilaster'
  | 'pale-historic'
  | 'white-modern';

export interface KodanskaFacadeSpec {
  style: KodanskaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  trimTint?: number;
  roofTint?: number;
  forcedHeight?: number;
  shopLabel?: string;
  shopEdge?: number;
}

/** Exact mapping of Kodaňská east buildings complementing KRO_AREA_FACADE_SPECS (north side). */
export const KODANSKA_FACADE_SPECS: Record<string, KodanskaFacadeSpec> = {
  // South side (right in photo — OSM heights are 3.8m stubs, raised to realistic 4–5F heights)
  'osm-b-390014524': {
    style: 'bytovy-textil',
    upperTint: 0xeee8dc,
    baseTint: 0xe4ddd0,
    trimTint: 0xc89a70,
    roofTint: 0xa45438,
    forcedHeight: 13.2,
    shopLabel: 'BYTOVÝ TEXTIL',
    shopEdge: 1,
  },
  'osm-b-49724030': {
    style: 'cream-pilaster',
    upperTint: 0xeae3cf,
    baseTint: 0xdcc378,
    trimTint: 0xf4efe2,
    roofTint: 0xa6593b,
    forcedHeight: 14.8,
  },
  'osm-b-49724032': {
    style: 'pale-historic',
    upperTint: 0xe3e7eb,
    baseTint: 0xbac2ca,
    trimTint: 0xf2f4f6,
    roofTint: 0x676f78,
    forcedHeight: 13.8,
  },
  // North side continuation east (left in photo)
  'osm-b-49723318': {
    style: 'white-modern',
    upperTint: 0xedf0f2,
    baseTint: 0xbfc5cb,
    trimTint: 0xf6f8fa,
    roofTint: 0x626a72,
  },
  'osm-b-49723317': {
    style: 'white-modern',
    upperTint: 0xe6eaee,
    baseTint: 0xb8bec4,
    trimTint: 0xf2f4f6,
    roofTint: 0x5d656d,
  },
};

/** Helper: builds a crisp +Y-up semicircular arch pane + surround using ExtrudeGeometry (never sideways cylinders). */
function createArchedWindowGroup(
  width: number,
  rectH: number,
  frameMat: THREE.Material,
  paneMat: THREE.Material,
  trimMat: THREE.Material,
  withPediment: boolean,
): THREE.Group {
  const wg = new THREE.Group();
  const r = width * 0.5;
  const totalH = rectH + r;
  const y0 = -totalH * 0.5;

  const outerShape = new THREE.Shape();
  const pad = 0.11;
  const ro = r + pad;
  outerShape.moveTo(-ro, y0 - pad);
  outerShape.lineTo(ro, y0 - pad);
  outerShape.lineTo(ro, y0 + rectH);
  outerShape.absarc(0, y0 + rectH, ro, 0, Math.PI, false);
  outerShape.closePath();

  const innerShape = new THREE.Shape();
  innerShape.moveTo(-r, y0);
  innerShape.lineTo(r, y0);
  innerShape.lineTo(r, y0 + rectH);
  innerShape.absarc(0, y0 + rectH, r, 0, Math.PI, false);
  innerShape.closePath();

  const frameMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outerShape, { depth: 0.08, bevelEnabled: false }),
    frameMat,
  );
  const paneMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(innerShape, { depth: 0.07, bevelEnabled: false }),
    paneMat,
  );
  paneMesh.position.z = 0.04;
  wg.add(frameMesh, paneMesh);

  // Subtle cross muntins
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, totalH - 0.08, 0.04), frameMat);
  vBar.position.set(0, 0, 0.105);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, 0.04), frameMat);
  hBar.position.set(0, y0 + rectH, 0.105);
  wg.add(vBar, hBar);

  // Window sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.34, 0.11, 0.18), trimMat);
  sill.position.set(0, y0 - pad - 0.04, 0.06);
  wg.add(sill);

  if (withPediment) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.42, 0.13, 0.22), trimMat);
    lintel.position.set(0, y0 + totalH + pad + 0.06, 0.07);
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-width * 0.72, 0);
    pedShape.lineTo(width * 0.72, 0);
    pedShape.lineTo(0, 0.42);
    pedShape.closePath();
    const ped = new THREE.Mesh(
      new THREE.ExtrudeGeometry(pedShape, { depth: 0.2, bevelEnabled: false }),
      trimMat,
    );
    ped.position.set(0, y0 + totalH + pad + 0.12, 0.02);
    wg.add(lintel, ped);
  }
  return wg;
}

/** Photo-accurate builder for Kodaňská east facades (BYTOVÝ TEXTIL ivory house, cream pilaster block & white modernist row). */
export function createKodanskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: KodanskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(4.5, spec.forcedHeight ?? height);
  const baseTop = spec.style === 'white-modern' ? 2.6 : 3.45;
  const isModern = spec.style === 'white-modern';

  const baseMat = new THREE.MeshStandardMaterial({ color: spec.baseTint ?? 0xdcd5c7, roughness: 0.88 });
  const upperMat = new THREE.MeshStandardMaterial({ color: spec.upperTint ?? 0xeee8dc, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: spec.trimTint ?? 0xc89a70, roughness: 0.78 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofTint ?? 0xa45438, roughness: 0.82 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.52, metalness: 0.45 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e28, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.76,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Horizontal cornice band above ground floor
  const beltGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSize: 0.14,
    bevelThickness: 0.04,
    bevelSegments: 1,
  });
  beltGeo.rotateX(-Math.PI / 2);
  beltGeo.translate(0, baseTop - 0.1, 0);
  g.add(new THREE.Mesh(beltGeo, spec.style === 'bytovy-textil' ? trimMat : whiteMat));

  // Roof + thin winter snow cap
  const roofDepth = isModern ? 0.38 : 0.92;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isModern ? 0.16 : 0.32,
    bevelThickness: isModern ? 0.08 : 0.3,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.12, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.12 + roofDepth + (isModern ? 0.12 : 0.34), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.94, 1, 0.94);
  g.add(roof, snow);

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors: number[] = [];
  const step = isModern ? 2.65 : 2.9;
  for (let fy = baseTop + 1.5; fy < fullH - 0.9; fy += step) floors.push(fy);

  let seed = Math.round(centerX * 19 + centerZ * 23);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    const spacing = isModern ? 2.6 : 2.2;
    const count = Math.max(1, Math.floor(segLen / spacing));
    const winW = isModern ? 1.52 : 1.06;
    const winH = isModern ? 1.15 : 1.56;

    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.07;
      const wz = a.z + dz * t - centerZ + nz * 0.07;

      // Subtle vertical pilasters on pale cream-yellow 5F building
      if (spec.style === 'cream-pilaster' && c < count - 1) {
        const pt = (c + 1) / count;
        const px = a.x + dx * pt - centerX + nx * 0.04;
        const pz = a.z + dz * pt - centerZ + nz * 0.04;
        const pil = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, fullH - baseTop - 0.3, 0.1),
          whiteMat,
        );
        pil.position.set(px, (fullH + baseTop) * 0.5, pz);
        pil.rotation.y = wallYaw;
        g.add(pil);
      }

      for (let f = 0; f < floors.length; f++) {
        seed++;
        const isLit = (Math.sin(seed * 12.7) * 0.5 + 0.5) > 0.38;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        // Bold warm ochre-terracotta window surrounds on BYTOVÝ TEXTIL ivory building
        const surroundMat = spec.style === 'bytovy-textil' ? trimMat : whiteMat;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, winH + 0.28, 0.1), surroundMat));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), isLit ? winGlow : winDark);
        pane.position.z = 0.04;
        wg.add(pane);
        if (!isModern) {
          const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.38, 0.12, 0.18), surroundMat);
          sill.position.set(0, -winH * 0.5 - 0.14, 0.06);
          wg.add(sill);
        }
        g.add(wg);
      }

      // Projecting modernist balconies on south Kodaňská-facing white blocks
      if (isModern && nz > 0.6 && c % 2 === 1) {
        for (let f = 0; f < Math.min(floors.length, 3); f++) {
          const bx = wx + nx * 0.48;
          const bz = wz + nz * 0.48;
          const balc = new THREE.Group();
          balc.position.set(bx, floors[f] - 0.55, bz);
          balc.rotation.y = wallYaw;
          balc.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.9), whiteMat));
          const railFront = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.85, 0.08), baseMat);
          railFront.position.set(0, 0.46, 0.42);
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.09), darkMetal);
          topBar.position.set(0, 0.9, 0.42);
          balc.add(railFront, topBar);
          g.add(balc);
        }
      }
    }

    // Cobalt-blue BYTOVÝ TEXTIL storefront fascia & shop windows on north Kodaňská face
    if (spec.shopLabel && spec.shopEdge === i) {
      const signTex = makeShopFasciaTexture(
        spec.shopLabel,
        '#294a8f',
        '#f4f7ff',
        '#1b3368',
        0.86,
      );
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xdce8ff,
        emissiveIntensity: 0.32,
        roughness: 0.42,
      });
      const signW = Math.max(3.6, Math.min(segLen - 0.5, 6.8));
      const blueSideMat = new THREE.MeshStandardMaterial({ color: 0x1d356b, roughness: 0.55 });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 0.82, 0.09), [
        blueSideMat,
        blueSideMat,
        blueSideMat,
        blueSideMat,
        signMat,
        blueSideMat,
      ]);
      sign.position.set(mx + nx * 0.12, 2.75, mz + nz * 0.12);
      sign.rotation.y = wallYaw;
      g.add(sign);

      // Dark-framed display windows + brown wooden door below fascia
      for (let sw = 0; sw < 3; sw++) {
        const st = 0.22 + sw * 0.28;
        const sx = a.x + dx * st - centerX + nx * 0.09;
        const sz = a.z + dz * st - centerZ + nz * 0.09;
        const sf = new THREE.Group();
        sf.position.set(sx, 1.18, sz);
        sf.rotation.y = wallYaw;
        sf.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.15, 0.09), darkMetal));
        const inner = new THREE.Mesh(
          new THREE.BoxGeometry(1.68, 1.92, 0.08),
          sw === 2 ? woodMat : winGlow,
        );
        inner.position.z = 0.03;
        sf.add(inner);
        g.add(sf);
      }
    }

    // Storefront display windows along pale cream-pilaster building's warm yellow ground base (Kodaňská north face)
    if (spec.style === 'cream-pilaster' && nz < -0.7 && segLen >= 5.0) {
      for (let sw = 0; sw < 2; sw++) {
        const st = 0.28 + sw * 0.44;
        const sx = a.x + dx * st - centerX + nx * 0.08;
        const sz = a.z + dz * st - centerZ + nz * 0.08;
        const sf = new THREE.Group();
        sf.position.set(sx, 1.38, sz);
        sf.rotation.y = wallYaw;
        sf.add(new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.1, 0.09), darkMetal));
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.88, 0.08), sw === 0 ? winGlow : winDark);
        glass.position.z = 0.03;
        sf.add(glass);
        g.add(sf);
      }
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Charkovská × Rybálkova intersection looking North (Screenshot_20261223_105735_Maps)
// ---------------------------------------------------------------------------

export type CharkovskaFacadeStyle =
  | 'gray-neorenaissance-hero'
  | 'beige-cantilever-mod'
  | 'historic-uphill'
  | 'modern-uphill';

export interface CharkovskaFacadeSpec {
  style: CharkovskaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
  forcedHeight?: number;
}

/** Exact mapping of Charkovská × Rybálkova intersection & uphill north buildings. */
export const CHARKOVSKA_FACADE_SPECS: Record<string, CharkovskaFacadeSpec> = {
  // Center hero 3F cool light-gray Neo-Renaissance corner building
  'osm-b-49723262': {
    style: 'gray-neorenaissance-hero',
    upperTint: 0xdce1e5,
    baseTint: 0x8c97a4,
    roofTint: 0xc8643e,
  },
  // Left foreground NW corner 5F beige-taupe cantilevered modernist block over yellow base
  'osm-b-49707442': {
    style: 'beige-cantilever-mod',
    upperTint: 0xbba88f,
    baseTint: 0xd9cc9c,
    roofTint: 0x5c6066,
    forcedHeight: 14.5,
  },
  // Background buildings going north uphill along Donská / Charkovská
  'osm-b-49707446': { style: 'historic-uphill', upperTint: 0xd89d7e, baseTint: 0xbd8568, roofTint: 0x9b4f36 },
  'osm-b-49707445': { style: 'modern-uphill', upperTint: 0xeef1f3, baseTint: 0xc2c8ce, roofTint: 0x626a72, forcedHeight: 12.5 },
  'osm-b-49707441': { style: 'historic-uphill', upperTint: 0xe5ddc8, baseTint: 0xc8bfaa, roofTint: 0x9c553b },
  'osm-b-49723253': { style: 'historic-uphill', upperTint: 0xd99f84, baseTint: 0xbe866c, roofTint: 0x9e4e35, forcedHeight: 11.5 },
  'osm-b-49723264': { style: 'historic-uphill', upperTint: 0xede3b8, baseTint: 0xd2c79a, roofTint: 0xa45838, forcedHeight: 14.5 },
  'osm-b-49723260': { style: 'historic-uphill', upperTint: 0xe2d8c0, baseTint: 0xc6bba2, roofTint: 0x9e5338 },
};

/** Photo-accurate builder for Charkovská × Rybálkova corner & uphill buildings. */
export function createCharkovskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: CharkovskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const fullH = Math.max(4.5, spec.forcedHeight ?? height);

  const upperMat = new THREE.MeshStandardMaterial({ color: spec.upperTint ?? 0xdce1e5, roughness: 0.82 });
  const baseMat = new THREE.MeshStandardMaterial({ color: spec.baseTint ?? 0x8c97a4, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofTint ?? 0xc05d3a, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xedf0f2, roughness: 0.72 });
  const rustBandMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.86 });
  const quoinMat = new THREE.MeshStandardMaterial({ color: 0xcbd2d8, roughness: 0.82 });
  const whiteFrameMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.65 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.5, metalness: 0.45 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x5d4430, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xeea342,
    emissiveIntensity: 0.74,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x263442, roughness: 0.22, metalness: 0.36 });

  // Signed-area outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  if (spec.style === 'gray-neorenaissance-hero') {
    // Blue-gray stone plinth (y: -3.4 .. 0.95)
    const plinthGeo = new THREE.ExtrudeGeometry(shape, { depth: 4.35, bevelEnabled: false });
    plinthGeo.rotateX(-Math.PI / 2);
    plinthGeo.translate(0, -3.4, 0);
    const plinth = new THREE.Mesh(plinthGeo, baseMat);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Main 3-story cool light-gray plaster body (y: 0.95 .. fullH)
    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - 0.95, bevelEnabled: false });
    bodyGeo.rotateX(-Math.PI / 2);
    bodyGeo.translate(0, 0.95, 0);
    const body = new THREE.Mesh(bodyGeo, upperMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Horizontal belt cornice above rusticated ground floor (y = 4.25) & overhanging roof cornice (y = fullH)
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSize: 0.16,
      bevelThickness: 0.05,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, 4.18, 0);
    const eavesGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSize: 0.34,
      bevelThickness: 0.12,
      bevelSegments: 1,
    });
    eavesGeo.rotateX(-Math.PI / 2);
    eavesGeo.translate(0, fullH - 0.12, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat), new THREE.Mesh(eavesGeo, trimMat));

    // Bright terracotta pitched hip roof (stepped inset bevels over exact OSM footprint)
    const hip1 = new THREE.ExtrudeGeometry(shape, {
      depth: 0.85,
      bevelEnabled: true,
      bevelSize: 0.25,
      bevelThickness: 0.25,
      bevelSegments: 1,
    });
    hip1.rotateX(-Math.PI / 2);
    hip1.translate(0, fullH + 0.32, 0);
    const hipMesh1 = new THREE.Mesh(hip1, roofMat);
    hipMesh1.castShadow = true;
    hipMesh1.receiveShadow = true;
    const hip2 = new THREE.ExtrudeGeometry(shape, { depth: 1.05, bevelEnabled: false });
    hip2.rotateX(-Math.PI / 2);
    hip2.translate(0, fullH + 1.05, 0);
    const hipMesh2 = new THREE.Mesh(hip2, roofMat);
    hipMesh2.scale.set(0.76, 1, 0.76);
    const snowCap = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }),
      snowMat,
    );
    snowCap.geometry.rotateX(-Math.PI / 2);
    snowCap.position.set(0, fullH + 2.1, 0);
    snowCap.scale.set(0.72, 1, 0.72);
    // Subtle rooftop chimney & small white dish
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.65), roofMat);
    chimney.position.set(0.8, fullH + 2.45, -0.4);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.08, 0.14, 10), whiteFrameMat);
    dish.rotation.x = Math.PI * 0.38;
    dish.position.set(-1.3, fullH + 2.18, 0.6);
    g.add(hipMesh1, hipMesh2, snowCap, chimney, dish);

    // Find SW corner vertex (maximizing z - x) for alternating corner quoins & bollards
    let swIdx = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < polygon.length; i++) {
      const score = polygon[i].z - polygon[i].x;
      if (score > bestScore) {
        bestScore = score;
        swIdx = i;
      }
    }
    const sw = polygon[swIdx];
    const swx = sw.x - centerX;
    const swz = sw.z - centerZ;
    for (let qy = 1.25; qy < fullH - 0.35; qy += 0.56) {
      const wide = Math.floor(qy * 2) % 2 === 0;
      const quoin = new THREE.Mesh(
        new THREE.BoxGeometry(wide ? 0.48 : 0.3, 0.38, wide ? 0.48 : 0.3),
        quoinMat,
      );
      quoin.position.set(swx, qy, swz);
      g.add(quoin);
    }

    let seed = 107;
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 2.2) continue;
      const nx = (dz / segLen) * nSign;
      const nz = (-dx / segLen) * nSign;
      const wallYaw = Math.atan2(nx, nz);
      const mx = (a.x + b.x) * 0.5 - centerX;
      const mz = (a.z + b.z) * 0.5 - centerZ;

      // Ground-floor horizontal rustication bands (dark-gray alternating stripes)
      for (let ry = 1.22; ry < 4.05; ry += 0.46) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.08, 0.14, 0.05), rustBandMat);
        stripe.position.set(mx + nx * 0.025, ry, mz + nz * 0.025);
        stripe.rotation.y = wallYaw;
        g.add(stripe);
      }

      // Subtle bay counts matching the photo (6 on south edge, 4 on west edge)
      const count = segLen >= 8 ? 6 : Math.max(2, Math.round(segLen / 1.85));
      for (let c = 0; c < count; c++) {
        const t = (c + 0.5) / count;
        const wx = a.x + dx * t - centerX + nx * 0.06;
        const wz = a.z + dz * t - centerZ + nz * 0.06;

        // 1F arched windows (or center doorway on south edge facing camera)
        seed++;
        const isSouthDoor = nz > 0.7 && segLen >= 8 && c === Math.floor(count / 2);
        if (isSouthDoor) {
          const doorFrame = new THREE.Group();
          doorFrame.position.set(wx, 2.15, wz);
          doorFrame.rotation.y = wallYaw;
          doorFrame.add(new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.45, 0.12), trimMat));
          const door = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.16, 0.1), woodDoorMat);
          door.position.z = 0.04;
          doorFrame.add(door);
          g.add(doorFrame);
        } else {
          const w1 = createArchedWindowGroup(
            0.96,
            1.18,
            whiteFrameMat,
            (Math.sin(seed * 9.1) * 0.5 + 0.5) > 0.42 ? winGlow : winDark,
            trimMat,
            false,
          );
          w1.position.set(wx, 2.45, wz);
          w1.rotation.y = wallYaw;
          g.add(w1);
        }

        // 2F rectangular windows with flat lintel hoods
        seed++;
        const w2 = new THREE.Group();
        w2.position.set(wx, 5.75, wz);
        w2.rotation.y = wallYaw;
        w2.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.66, 0.09), whiteFrameMat));
        const p2 = new THREE.Mesh(
          new THREE.BoxGeometry(0.94, 1.48, 0.08),
          (Math.sin(seed * 11.3) * 0.5 + 0.5) > 0.4 ? winGlow : winDark,
        );
        p2.position.z = 0.04;
        const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.2), trimMat);
        lintel2.position.set(0, 0.92, 0.07);
        const sill2 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.11, 0.18), trimMat);
        sill2.position.set(0, -0.88, 0.06);
        w2.add(p2, lintel2, sill2);
        g.add(w2);

        // 3F arched windows with prominent triangular pediments
        seed++;
        const w3 = createArchedWindowGroup(
          0.96,
          1.12,
          whiteFrameMat,
          (Math.sin(seed * 13.7) * 0.5 + 0.5) > 0.45 ? winGlow : winDark,
          trimMat,
          true,
        );
        w3.position.set(wx, 9.05, wz);
        w3.rotation.y = wallYaw;
        g.add(w3);
      }

      // Row of small green-and-white bollards along the SW/S corner sidewalk edge
      if (nz > 0.7 && segLen >= 8) {
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x1e8f4e, roughness: 0.55 });
        for (let bi = 0; bi < 6; bi++) {
          const bt = 0.06 + bi * 0.17;
          const bx = a.x + dx * bt - centerX + nx * 1.15;
          const bz = a.z + dz * bt - centerZ + nz * 1.15;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.72, 8), greenMat);
          post.position.set(bx, 0.36, bz);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.14, 8), whiteFrameMat);
          band.position.set(bx, 0.56, bz);
          g.add(post, band);
        }
      }
    }
    return g;
  }

  if (spec.style === 'beige-cantilever-mod') {
    const baseTop = 3.2;
    const pentStart = fullH - 2.4;

    // Recessed pale butter-yellow ground base
    const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
    baseGeo.rotateX(-Math.PI / 2);
    baseGeo.translate(0, -3.4, 0);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    g.add(baseMesh);

    // Cantilevered warm beige-taupe upper volume overhanging the yellow base
    const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: pentStart - baseTop, bevelEnabled: false });
    upperGeo.rotateX(-Math.PI / 2);
    upperGeo.translate(0, baseTop, 0);
    const upperMesh = new THREE.Mesh(upperGeo, upperMat);
    upperMesh.scale.set(1.04, 1, 1.04);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    g.add(upperMesh);

    // Recessed top penthouse floor + thin metal terrace rail
    const pentGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - pentStart, bevelEnabled: false });
    pentGeo.rotateX(-Math.PI / 2);
    pentGeo.translate(0, pentStart, 0);
    const pentMesh = new THREE.Mesh(pentGeo, upperMat);
    pentMesh.scale.set(0.95, 1, 0.95);
    pentMesh.castShadow = true;
    g.add(pentMesh);

    const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false });
    roofGeo.rotateX(-Math.PI / 2);
    roofGeo.translate(0, fullH + 0.02, 0);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(0.96, 1, 0.96);
    g.add(roof);

    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 3.0) continue;
      const nx = (dz / segLen) * nSign;
      const nz = (-dx / segLen) * nSign;
      const wallYaw = Math.atan2(nx, nz);

      // Pale yellow base windows (2 wide square/horizontal panes on south face)
      const gCount = segLen >= 6 ? 2 : 1;
      for (let c = 0; c < gCount; c++) {
        const t = (c + 0.5) / gCount;
        const gx = a.x + dx * t - centerX + nx * 0.06;
        const gz = a.z + dz * t - centerZ + nz * 0.06;
        const wg = new THREE.Group();
        wg.position.set(gx, 1.85, gz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.28, 0.1), whiteFrameMat));
        const gp = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.08, 0.08), winDark);
        gp.position.z = 0.04;
        wg.add(gp);
        g.add(wg);
      }

      // Wide 3-part white-framed horizontal windows on cantilevered upper block
      const uCount = segLen >= 6.5 ? 2 : 1;
      const uFloors = [baseTop + 1.55, baseTop + 4.25, baseTop + 6.95];
      for (let c = 0; c < uCount; c++) {
        const t = (c + 0.5) / uCount;
        const ux = (a.x + dx * t - centerX) * 1.04 + nx * 0.08;
        const uz = (a.z + dz * t - centerZ) * 1.04 + nz * 0.08;
        for (let f = 0; f < uFloors.length; f++) {
          if (uFloors[f] > pentStart - 0.8) continue;
          const wg = new THREE.Group();
          wg.position.set(ux, uFloors[f], uz);
          wg.rotation.y = wallYaw;
          wg.add(new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.22, 0.1), whiteFrameMat));
          const pane = new THREE.Mesh(
            new THREE.BoxGeometry(2.44, 1.0, 0.08),
            (f + c) % 2 === 0 ? winGlow : winDark,
          );
          pane.position.z = 0.04;
          const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.09), whiteFrameMat);
          m1.position.set(-0.78, 0, 0.055);
          const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.09), whiteFrameMat);
          m2.position.set(0.78, 0, 0.055);
          wg.add(pane, m1, m2);
          g.add(wg);
        }
      }
      // Subtle metal terrace guardrail at pentStart
      if (nz > 0.5 || nx > 0.5) {
        const mx = (a.x + b.x) * 0.5 - centerX;
        const mz = (a.z + b.z) * 0.5 - centerZ;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.4, 0.06, 0.06), darkMetal);
        rail.position.set(mx * 1.01 + nx * 0.12, pentStart + 0.92, mz * 1.01 + nz * 0.12);
        rail.rotation.y = wallYaw;
        g.add(rail);
      }
    }
    return g;
  }

  // Background uphill historicist & white modernist buildings along Donská / Charkovská
  const isMod = spec.style === 'modern-uphill';
  const baseTop = isMod ? 2.6 : 3.2;

  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  const roofDepth = isMod ? 0.36 : 0.88;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isMod ? 0.14 : 0.28,
    bevelThickness: isMod ? 0.08 : 0.24,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.1, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  g.add(roof);

  const floors: number[] = [];
  for (let fy = baseTop + 1.5; fy < fullH - 0.9; fy += isMod ? 2.65 : 2.95) floors.push(fy);
  let seed = Math.round(centerX * 17 + centerZ * 13);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 2.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);

    const count = Math.max(1, Math.floor(segLen / (isMod ? 2.5 : 2.2)));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.07;
      const wz = a.z + dz * t - centerZ + nz * 0.07;
      for (let f = 0; f < floors.length; f++) {
        seed++;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(isMod ? 1.55 : 1.08, isMod ? 1.12 : 1.5, 0.09), whiteFrameMat));
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(isMod ? 1.38 : 0.92, isMod ? 0.95 : 1.34, 0.08),
          (Math.sin(seed * 15.1) * 0.5 + 0.5) > 0.4 ? winGlow : winDark,
        );
        pane.position.z = 0.04;
        wg.add(pane);
        g.add(wg);
      }
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Street gap green construction fence, square tree+shrubs, willow, and rounded white house
// ---------------------------------------------------------------------------

/** Jumpable green construction fence sealing the street gap at 50.0700127, 14.4504711 between 49723986 & 49723985. */
export const CONSTRUCTION_FENCE_SPEC = {
  lat: 50.0700127,
  lon: 14.4504711,
  ax: 34.7,
  az: -41.8,
  bx: 26.2,
  bz: -37.1,
  height: 1.55,
} as const;

/** Small deciduous winter tree & standalone shrubs on the square (50.0689925, 14.4529874). */
export const SQUARE_SMALL_TREE_SPOT = { lat: 50.0689925, lon: 14.4529874 } as const;

/** Weeping willow tree (vrba) at 50.0686733, 14.4529358. */
export const WILLOW_TREE_SPOT = { lat: 50.0686733, lon: 14.4529358 } as const;

/** Builds a jumpable corrugated green construction hoarding fence following local sidewalk slope with steel posts, concrete feet & snow cap. */
export function createGreenConstructionFence(
  length: number,
  height = 1.55,
  yOffsetAt?: (localX: number) => number,
): THREE.Group {
  const g = new THREE.Group();
  const panelMatA = new THREE.MeshStandardMaterial({ color: 0x2f9451, roughness: 0.68, metalness: 0.14 });
  const panelMatB = new THREE.MeshStandardMaterial({ color: 0x278046, roughness: 0.68, metalness: 0.14 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x677078, roughness: 0.52, metalness: 0.48 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x858b92, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xb6cae0, roughness: 0.9 });

  const sampleY = (lx: number) => (yOffsetAt ? yOffsetAt(lx) : 0);
  const panelCount = Math.max(3, Math.round(length / 1.9));
  const panelW = length / panelCount;
  const x0 = -length * 0.5;

  for (let i = 0; i < panelCount; i++) {
    const lxA = x0 + i * panelW;
    const lxB = lxA + panelW;
    const px = (lxA + lxB) * 0.5;
    const yA = sampleY(lxA);
    const yB = sampleY(lxB);
    const py = (yA + yB) * 0.5;
    const slopeAngle = Math.atan2(yB - yA, panelW);
    const segLen = Math.hypot(panelW, yB - yA);

    // Corrugated green panel matching local ground slope (with -0.35 m ground anchor skirt)
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(segLen - 0.04, height + 0.35, 0.09),
      i % 2 === 0 ? panelMatA : panelMatB,
    );
    sheet.position.set(px, py + (height - 0.35) * 0.5, 0);
    sheet.rotation.z = slopeAngle;
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    g.add(sheet);

    // Corrugated vertical ribs on both faces
    for (let ri = -2; ri <= 2; ri++) {
      const rx = px + ri * (panelW * 0.18);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.08, 0.125), frameMat);
      rib.position.set(rx, sampleY(rx) + height * 0.5, 0);
      g.add(rib);
    }

    // Sloped top rail, bottom rail & snow cap per panel so the fence silhouette is seamless
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.04, 0.08, 0.15), frameMat);
    topRail.position.set(px, py + height, 0);
    topRail.rotation.z = slopeAngle;
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.04, 0.08, 0.15), frameMat);
    botRail.position.set(px, py + 0.16, 0);
    botRail.rotation.z = slopeAngle;
    const snowCap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.02, 0.075, 0.145), snowMat);
    snowCap.position.set(px, py + height + 0.07, 0);
    snowCap.rotation.z = slopeAngle;
    g.add(topRail, botRail, snowCap);
  }

  // Steel posts & concrete footing blocks grounded at each station
  for (let i = 0; i <= panelCount; i++) {
    const px = x0 + i * panelW;
    const py = sampleY(px);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, height + 0.5, 0.145), frameMat);
    post.position.set(px, py + (height - 0.3) * 0.5, 0);
    post.castShadow = true;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.36), footMat);
    foot.position.set(px, py + 0.08, 0);
    g.add(post, foot);
  }

  return g;
}

/** Small deciduous winter tree with 4 standalone snow-dusted shrubs around its base. */
export function createSmallSquareTreeWithShrubs(): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4a382b, roughness: 0.92 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x707e78, roughness: 0.9 });
  const shrubMatA = new THREE.MeshStandardMaterial({ color: 0x3b5440, roughness: 0.9 });
  const shrubMatB = new THREE.MeshStandardMaterial({ color: 0x49614a, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xa4b8d0, roughness: 0.92 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xc2352c, roughness: 0.55 });

  // Small deciduous tree (~5.3 m tall)
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.5, 7), barkMat);
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  g.add(trunk);

  const boughs: [number, number, number, number, number][] = [
    [0.32, 2.4, 0.14, -0.35, 0.25],
    [-0.28, 2.5, -0.18, 0.32, -0.22],
    [0.08, 2.6, -0.28, -0.12, -0.38],
  ];
  for (const [bx, by, bz, rz, rx] of boughs) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.45, 5), barkMat);
    b.position.set(bx, by, bz);
    b.rotation.set(rx, 0, rz);
    g.add(b);
  }

  const puffs: [number, number, number, number][] = [
    [0, 3.85, 0, 1.38],
    [0.85, 3.45, 0.38, 0.92],
    [-0.78, 3.55, -0.35, 0.96],
    [0.18, 3.55, -0.78, 0.88],
    [0.0, 4.65, 0.08, 0.95],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), crownMat);
    p.position.set(px, py, pz);
    p.scale.set(1.08, 0.84, 1.04);
    p.castShadow = true;
    const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(pr * 0.72, 1), snowMat);
    cap.position.set(px, py + pr * 0.42, pz);
    cap.scale.set(1.06, 0.48, 1.0);
    g.add(p, cap);
  }

  // 4 standalone snow-dusted rounded winter shrubs
  const shrubs: [number, number, number][] = [
    [-2.1, 1.35, 0.62],
    [2.25, 0.85, 0.56],
    [-1.45, -2.05, 0.52],
    [1.85, -1.85, 0.68],
  ];
  shrubs.forEach(([sx, sz, sr], idx) => {
    const sg = new THREE.Group();
    sg.position.set(sx, sr * 0.58, sz);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(sr, 1), idx % 2 === 0 ? shrubMatA : shrubMatB);
    bush.scale.set(1.15, 0.82, 1.08);
    bush.castShadow = true;
    const sCap = new THREE.Mesh(new THREE.IcosahedronGeometry(sr * 0.68, 1), snowMat);
    sCap.position.y = sr * 0.38;
    sCap.scale.set(1.08, 0.44, 1.02);
    sg.add(bush, sCap);
    for (let bi = 0; bi < 3; bi++) {
      const a = bi * 2.1 + idx;
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), berryMat);
      berry.position.set(Math.cos(a) * sr * 0.72, 0.08 + (bi % 2) * 0.14, Math.sin(a) * sr * 0.68);
      sg.add(berry);
    }
    g.add(sg);
  });

  return g;
}

/** Graceful 3D weeping willow tree (vrba) with leaning gnarled trunk, layered rounded crown & soft draping foliage curtains. */
export function createWeepingWillow(): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4c3c2d, roughness: 0.94 });
  const canopyMatA = new THREE.MeshStandardMaterial({ color: 0x5c7146, roughness: 0.88 });
  const canopyMatB = new THREE.MeshStandardMaterial({ color: 0x6b8052, roughness: 0.88 });
  const frondMatA = new THREE.MeshStandardMaterial({ color: 0x556a41, roughness: 0.86, side: THREE.DoubleSide });
  const frondMatB = new THREE.MeshStandardMaterial({ color: 0x6a7f50, roughness: 0.86, side: THREE.DoubleSide });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xb0c3d9, roughness: 0.92 });

  // Gently curving gnarled trunk
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.3, 8), barkMat);
  lower.position.set(0, 1.05, 0);
  lower.rotation.z = -0.09;
  lower.castShadow = true;
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.15, 8), barkMat);
  upper.position.set(0.2, 3.05, 0.06);
  upper.rotation.z = 0.08;
  upper.castShadow = true;
  g.add(lower, upper);

  // Spreading arched main boughs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 2.2, 6), barkMat);
    branch.position.set(0.18 + Math.cos(a) * 0.85, 4.3, 0.06 + Math.sin(a) * 0.85);
    branch.rotation.set(Math.sin(a) * 0.62, 0, -Math.cos(a) * 0.62);
    g.add(branch);
  }

  // Organic multi-lobed dome crown (replaces single bulbous pancake)
  const lobes: [number, number, number, number, number, number][] = [
    [0.18, 5.55, 0.06, 1.85, 1.25, 1.75],
    [1.25, 5.05, 0.45, 1.35, 1.05, 1.25],
    [-0.95, 5.1, -0.35, 1.3, 1.0, 1.25],
    [0.35, 5.0, -1.15, 1.25, 0.95, 1.2],
    [-0.25, 4.95, 1.22, 1.28, 0.98, 1.2],
    [0.2, 6.2, 0.05, 1.28, 0.82, 1.18],
  ];
  lobes.forEach(([lx, ly, lz, sx, sy, sz], idx) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 1), idx % 2 === 0 ? canopyMatA : canopyMatB);
    puff.position.set(lx, ly, lz);
    puff.scale.set(sx, sy, sz);
    puff.castShadow = true;
    g.add(puff);
    if (ly >= 5.05) {
      const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), snowMat);
      cap.position.set(lx, ly + sy * 0.56, lz);
      cap.scale.set(sx * 0.92, sy * 0.34, sz * 0.9);
      g.add(cap);
    }
  });

  // Two concentric rings of soft ribbon-like weeping foliage curtains draping gracefully down
  const rings: { count: number; rMin: number; rSpread: number; topY: number; lenBase: number; width: number }[] = [
    { count: 16, rMin: 1.55, rSpread: 0.42, topY: 5.05, lenBase: 3.3, width: 0.62 },
    { count: 14, rMin: 2.08, rSpread: 0.48, topY: 4.75, lenBase: 2.95, width: 0.72 },
  ];
  let seed = 0;
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      seed++;
      const a = (i / ring.count) * Math.PI * 2 + (seed % 2) * 0.14;
      const rad = ring.rMin + ((seed * 37) % 10) * 0.042 * ring.rSpread * 2.2;
      const totalLen = ring.lenBase + ((seed * 19) % 5) * 0.24;
      const segTopLen = totalLen * 0.48;
      const segBotLen = totalLen * 0.56;
      const fx = 0.18 + Math.cos(a) * rad;
      const fz = 0.06 + Math.sin(a) * rad;
      const mat = seed % 2 === 0 ? frondMatA : frondMatB;

      // Draping ribbon built as a curved 2-segment angled foliage sheet (tapered tip, never straight stilts)
      const drape = new THREE.Group();
      drape.position.set(fx, ring.topY, fz);
      drape.rotation.y = -a + Math.PI * 0.5;

      const upperCurtain = new THREE.Mesh(
        new THREE.BoxGeometry(ring.width, segTopLen, 0.12),
        mat,
      );
      upperCurtain.position.set(0, -segTopLen * 0.46, 0.12);
      upperCurtain.rotation.x = -0.18;
      upperCurtain.castShadow = true;

      const tipShape = new THREE.Shape();
      const hw = ring.width * 0.52;
      tipShape.moveTo(-hw, 0);
      tipShape.lineTo(hw, 0);
      tipShape.lineTo(hw * 0.42, -segBotLen);
      tipShape.lineTo(0, -segBotLen * 1.12);
      tipShape.lineTo(-hw * 0.42, -segBotLen);
      tipShape.closePath();
      const lowerCurtain = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tipShape, { depth: 0.08, bevelEnabled: false }),
        mat,
      );
      lowerCurtain.position.set(0, -segTopLen * 0.88, 0.22);
      lowerCurtain.rotation.x = -0.04;
      lowerCurtain.castShadow = true;

      drape.add(upperCurtain, lowerCurtain);
      g.add(drape);
    }
  }

  return g;
}

/**
 * 4-story crisp white residential building with a smooth rounded street-facing NW corner
 * replacing osm-b-306149203 at 50.0687758, 14.4487850.
 */
export function createWhiteRoundedCornerBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
): THREE.Group {
  const g = new THREE.Group();
  const fullH = 13.6; // crisp 4 stories
  const baseTop = 3.2;

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fb, roughness: 0.72 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xb6bec6, roughness: 0.86 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x5c646c, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xb6cae0, roughness: 0.9 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xe2e6eb, roughness: 0.55, metalness: 0.15 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b6,
    emissive: 0xeea646,
    emissiveIntensity: 0.76,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x3b536b, roughness: 0.24, metalness: 0.35 });

  // Build local polygon points in (x, -z) space matching polygonToLocalShape orientation
  const pts2 = polygon.map((p) => ({ x: p.x - centerX, y: -(p.z - centerZ) }));
  // Identify NW street-facing corner (minimum x and minimum world z -> maximum local y)
  let nwIdx = 0;
  let bestScore = -Infinity;
  for (let i = 0; i < pts2.length; i++) {
    const score = -pts2[i].x + pts2[i].y;
    if (score > bestScore) {
      bestScore = score;
      nwIdx = i;
    }
  }

  // Round the NW street corner smoothly using quadratic Bézier fillet sampling
  const n = pts2.length;
  const prev = pts2[(nwIdx - 1 + n) % n];
  const curr = pts2[nwIdx];
  const next = pts2[(nwIdx + 1) % n];
  const toPrevLen = Math.hypot(prev.x - curr.x, prev.y - curr.y) || 1;
  const toNextLen = Math.hypot(next.x - curr.x, next.y - curr.y) || 1;
  const filletR = Math.min(1.65, toPrevLen * 0.45, toNextLen * 0.45);
  const pA = {
    x: curr.x + ((prev.x - curr.x) / toPrevLen) * filletR,
    y: curr.y + ((prev.y - curr.y) / toPrevLen) * filletR,
  };
  const pB = {
    x: curr.x + ((next.x - curr.x) / toNextLen) * filletR,
    y: curr.y + ((next.y - curr.y) / toNextLen) * filletR,
  };

  const sampled: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (i === nwIdx) {
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const omt = 1 - t;
        sampled.push({
          x: omt * omt * pA.x + 2 * omt * t * curr.x + t * t * pB.x,
          y: omt * omt * pA.y + 2 * omt * t * curr.y + t * t * pB.y,
        });
      }
    } else {
      sampled.push(pts2[i]);
    }
  }

  const shape = new THREE.Shape();
  shape.moveTo(sampled[0].x, sampled[0].y);
  for (let i = 1; i < sampled.length; i++) shape.lineTo(sampled[i].x, sampled[i].y);
  shape.closePath();

  // Ground stone plinth (y: -3.4 .. baseTop)
  const plinthGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  plinthGeo.rotateX(-Math.PI / 2);
  plinthGeo.translate(0, -3.4, 0);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main 4-story crisp white body (y: baseTop .. fullH)
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, baseTop, 0);
  const body = new THREE.Mesh(bodyGeo, whiteMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle horizontal belt courses separating all 4 stories (following rounded corner seamlessly!)
  for (const beltY of [baseTop, 6.2, 9.2, fullH - 0.1]) {
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: beltY === fullH - 0.1 ? 0.34 : 0.16,
      bevelEnabled: true,
      bevelSize: beltY === fullH - 0.1 ? 0.18 : 0.08,
      bevelThickness: 0.03,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, beltY, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Flat parapet roof + winter snow cap
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.12, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.38, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(roof, snow);

  // Convert sampled shape back to world-local XZ for outward normals & window placement
  const worldPoly = sampled.map((p) => ({ x: p.x, z: -p.y }));
  let signedArea = 0;
  for (let i = 0, j = worldPoly.length - 1; i < worldPoly.length; j = i++) {
    signedArea += worldPoly[j].x * worldPoly[i].z - worldPoly[i].x * worldPoly[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors = [1.85, 4.75, 7.75, 10.95];
  const addFlushWindow = (wx: number, wy: number, wz: number, yaw: number, w: number, h: number, lit: boolean) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = yaw;
    wg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.045), frameMat));
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), lit ? winGlow : winDark);
    pane.position.z = 0.012;
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), frameMat);
    vBar.position.z = 0.018;
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.05), frameMat);
    hBar.position.set(0, h * 0.18, 0.018);
    wg.add(pane, vBar, hBar);
    g.add(wg);
  };

  let seed = 419;
  for (let i = 0; i < worldPoly.length; i++) {
    const a = worldPoly[i];
    const b = worldPoly[(i + 1) % worldPoly.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.2) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    // Skip rear south face directly touching osm-b-49723944
    if (nz > 0.85) continue;
    const wallYaw = Math.atan2(nx, nz);

    if (segLen < 0.9) {
      // Curved corner micro-segments: add a sleek centered window right on the middle curved segment
      const nextSegLen = Math.hypot(
        worldPoly[(i + 2) % worldPoly.length].x - b.x,
        worldPoly[(i + 2) % worldPoly.length].z - b.z,
      );
      const prevSegLen = Math.hypot(
        a.x - worldPoly[(i - 1 + worldPoly.length) % worldPoly.length].x,
        a.z - worldPoly[(i - 1 + worldPoly.length) % worldPoly.length].z,
      );
      // Place window only at the middle of the arc (or evenly spaced if long curve)
      if (!(prevSegLen < 0.9 && nextSegLen < 0.9 && i % 4 === 0)) continue;
      const mx = (a.x + b.x) * 0.5 + nx * 0.02;
      const mz = (a.z + b.z) * 0.5 + nz * 0.02;
      for (let f = 1; f < floors.length; f++) {
        seed++;
        addFlushWindow(mx, floors[f], mz, wallYaw, 0.72, 1.32, (Math.sin(seed * 7.3) * 0.5 + 0.5) > 0.25);
      }
      continue;
    }

    const count = Math.max(1, Math.floor(segLen / 1.85));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t + nx * 0.022;
      const wz = a.z + dz * t + nz * 0.022;
      for (let f = 0; f < floors.length; f++) {
        seed++;
        const winW = f === 0 ? 1.02 : 1.08;
        const winH = f === 0 ? 1.24 : 1.4;
        addFlushWindow(wx, floors[f], wz, wallYaw, winW, winH, (Math.sin(seed * 11.7 + f * 1.9) * 0.5 + 0.5) > 0.34);
      }
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Krymská street looking North from Košická (20261223_123855)
// ---------------------------------------------------------------------------

export type KrymskaFacadeStyle =
  | 'bart-corner-spire'
  | 'historic-taupe'
  | 'historic-ochre-row'
  | 'modern-cream-bg';

export interface KrymskaFacadeSpec {
  style: KrymskaFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
  charkovskaCreamRusticated?: boolean;
}

/** Exact mapping of Krymská street buildings looking NW/N from Košická (Photo 20261223_123855). */
export const KRYMSKA_FACADE_SPECS: Record<string, KrymskaFacadeSpec> = {
  // Left foreground hero corner building with blue-white BART barbershop & spire turret
  'osm-b-49724020': { style: 'bart-corner-spire' },
  // Left continuation uphill along Krymská
  'osm-b-49724019': { style: 'historic-taupe', upperTint: 0x766e62 },
  'osm-b-49724018': {
    style: 'historic-taupe',
    upperTint: 0xe6decb,
    baseTint: 0xf0eee8,
    roofTint: 0x7c7874,
    charkovskaCreamRusticated: true,
  },
  'osm-b-49724021': { style: 'historic-taupe', upperTint: 0x7a7165 },
  'osm-b-49724022': { style: 'historic-ochre-row', upperTint: 0xa89b86 },
  // Right continuation uphill north of yellow corner (49724009)
  'osm-b-49724010': { style: 'historic-ochre-row', upperTint: 0x9c8b70 },
  'osm-b-49724011': { style: 'historic-taupe', upperTint: 0x7d7567 },
  'osm-b-49724013': { style: 'historic-ochre-row', upperTint: 0xc9bba4 },
  // Far background closing the slight curve uphill
  'osm-b-49724006': { style: 'modern-cream-bg', upperTint: 0xe6e0d2 },
  'osm-b-49724026': { style: 'modern-cream-bg', upperTint: 0xede8dc },
};

/**
 * Photo-accurate builder for Krymská street looking north from Košická.
 * Highlights the dark taupe-brown Neo-Renaissance BART barbershop corner hero with
 * blue-white fascia ("Life is too short to have a bad haircut"), niche statue,
 * projecting corner bay loggia, and pointed slate corner spire.
 */
export function createKrymskaPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: KrymskaFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isBart = spec.style === 'bart-corner-spire';
  const isMod = spec.style === 'modern-cream-bg';
  const fullH = isBart ? Math.max(13.2, height) : Math.max(11.6, height);
  const baseTop = isBart ? 3.35 : 3.0;

  const pal = {
    'bart-corner-spire': { upper: 0x6f675d, base: 0x26599c, roof: 0x5c6975, trim: 0xcbc2b4, frame: 0xf4f5f7 },
    'historic-taupe': { upper: spec.upperTint ?? 0x7a7266, base: spec.baseTint ?? 0x565047, roof: spec.roofTint ?? 0x585c62, trim: 0xcfc7ba, frame: 0xf0eee9 },
    'historic-ochre-row': { upper: spec.upperTint ?? 0x9c8b70, base: spec.baseTint ?? 0x6a5e4e, roof: spec.roofTint ?? 0x8d4a36, trim: 0xe3dac8, frame: 0xf3f1ec },
    'modern-cream-bg': { upper: spec.upperTint ?? 0xe8e2d6, base: spec.baseTint ?? 0xb8b2a6, roof: spec.roofTint ?? 0x697076, trim: 0xf3f0e9, frame: 0xdfe3e8 },
  }[spec.style];

  const baseMat = new THREE.MeshStandardMaterial({ color: pal.base, roughness: 0.78 });
  const upperMat = new THREE.MeshStandardMaterial({ color: pal.upper, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.76 });
  const frameMat = new THREE.MeshStandardMaterial({ color: pal.frame, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.82 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x854434, roughness: 0.88 });
  const shutterBlueMat = new THREE.MeshStandardMaterial({ color: 0x27589a, roughness: 0.56 });
  const statueMat = new THREE.MeshStandardMaterial({ color: 0xbcb3a4, roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xb0c3d9, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b6,
    emissive: 0xeea646,
    emissiveIntensity: 0.72,
    roughness: 0.25,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x35485c, roughness: 0.24, metalness: 0.32 });

  // Ground base (y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, isBart ? brickMat : baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Belt & crown cornices
  for (const beltY of isMod ? [baseTop, fullH - 0.1] : [baseTop, 6.4, fullH - 0.12]) {
    const isCrown = beltY > fullH - 0.5;
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: isCrown ? 0.32 : 0.16,
      bevelEnabled: true,
      bevelSize: isCrown ? 0.24 : 0.1,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, beltY, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Roof + winter snow cap
  const roofDepth = isMod ? 0.32 : 0.85;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: isMod ? 0.1 : 0.28,
    bevelThickness: isMod ? 0.05 : 0.28,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.16 + roofDepth + (isMod ? 0.1 : 0.32), 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(roof, snow);

  // Outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors = [baseTop + 1.6, baseTop + 4.65, baseTop + 7.75];
  if (fullH > baseTop + 10.6) floors.push(baseTop + 10.4);
  let seed = Math.round(centerX * 17 + centerZ * 31);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.3) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Cream Neo-Renaissance white-rusticated ground floor & balustrade facing Charkovská (osm-b-49724018)
    if (spec.charkovskaCreamRusticated && nz < -0.75 && segLen >= 2.8) {
      const grooveMat = new THREE.MeshStandardMaterial({ color: 0xbcb9b2, roughness: 0.9 });
      for (let ry = 0.65; ry <= baseTop - 0.15; ry += 0.42) {
        const groove = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.04, 0.07, 0.08), grooveMat);
        groove.position.set(mx + nx * 0.04, ry, mz + nz * 0.04);
        groove.rotation.y = wallYaw;
        g.add(groove);
      }
      // Arched ground-floor window centered on street edge
      const archWin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.85, 0.09), winDark);
      archWin.position.set(mx + nx * 0.06, 1.7, mz + nz * 0.06);
      archWin.rotation.y = wallYaw;
      const archFr = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.02, 0.07), frameMat);
      archFr.position.set(mx + nx * 0.04, 1.7, mz + nz * 0.04);
      archFr.rotation.y = wallYaw;
      // Balustrade sill band beneath 2F windows
      const balust = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.85, 0.48, 0.18), trimMat);
      balust.position.set(mx + nx * 0.09, baseTop + 0.42, mz + nz * 0.09);
      balust.rotation.y = wallYaw;
      g.add(archFr, archWin, balust);
    }

    // BART barbershop blue & white corner storefront (edges 2, 3, 4 on osm-b-49724020)
    if (isBart && (i === 2 || i === 3 || i === 4)) {
      const storePanel = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.16, baseTop - 0.55, 0.14),
        shutterBlueMat,
      );
      storePanel.position.set(mx + nx * 0.08, 0.55 + (baseTop - 0.55) * 0.5, mz + nz * 0.08);
      storePanel.rotation.y = wallYaw;
      g.add(storePanel);

      // White fascia banner across top of shopfront
      const bannerText = i === 4 ? 'Life is too short to have a bad haircut' : 'BART';
      const bannerTex = makeShopFasciaTexture(bannerText, '#f3f5f8', '#1d324c', '#26599c', i === 4 ? 0.52 : 0.92);
      const bannerMat = new THREE.MeshStandardMaterial({
        map: bannerTex,
        emissiveMap: bannerTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.24,
        roughness: 0.45,
      });
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.22, 0.62, 0.18), [
        shutterBlueMat, shutterBlueMat, shutterBlueMat, shutterBlueMat, bannerMat, shutterBlueMat,
      ]);
      fascia.position.set(mx + nx * 0.14, baseTop - 0.34, mz + nz * 0.14);
      fascia.rotation.y = wallYaw;
      g.add(fascia);

      // Illuminated shop window in center of SE front (edge 4)
      if (i === 4) {
        const glass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.85, 0.1), winGlow);
        glass.position.set(mx + nx * 0.14, 1.52, mz + nz * 0.14);
        glass.rotation.y = wallYaw;
        g.add(glass);
        // White mullions trimmed precisely to shop window height (never bleeding onto brick plinth)
        for (const ox of [-1.36, -0.45, 0.45, 1.36]) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.92, 0.14), frameMat);
          p.position.set(mx + (dx / segLen) * ox + nx * 0.15, 1.52, mz + (dz / segLen) * ox + nz * 0.15);
          p.rotation.y = wallYaw;
          g.add(p);
        }
        // Small carved niche statue centered on the solid wall pier right between the 2F windows
        const niche = new THREE.Group();
        niche.position.set(mx + nx * 0.16, floors[1] - 0.08, mz + nz * 0.16);
        niche.rotation.y = wallYaw;
        const backRecess = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.06), new THREE.MeshStandardMaterial({ color: 0x4b443c, roughness: 0.9 }));
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.84, 8), statueMat);
        body.position.set(0, -0.06, 0.1);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), statueMat);
        head.position.set(0, 0.48, 0.1);
        const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.28), trimMat);
        corbel.position.set(0, -0.52, 0.09);
        niche.add(backRecess, body, head, corbel);
        g.add(niche);
      }

      // Projecting corner bay window / arched loggia balcony tucked flush onto east chamfer (edge 3)
      if (i === 3) {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.7, 0.72), upperMat);
        bay.position.set(mx + nx * 0.34, floors[0], mz + nz * 0.34);
        bay.rotation.y = wallYaw;
        const loggiaSlab = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.18, 0.82), trimMat);
        loggiaSlab.position.set(mx + nx * 0.38, floors[1] - 0.72, mz + nz * 0.38);
        loggiaSlab.rotation.y = wallYaw;
        const loggiaRail = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 0.12), trimMat);
        loggiaRail.position.set(mx + nx * 0.73, floors[1] - 0.36, mz + nz * 0.73);
        loggiaRail.rotation.y = wallYaw;
        const bayWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.08), winGlow);
        bayWin.position.set(mx + nx * 0.72, floors[0], mz + nz * 0.72);
        bayWin.rotation.y = wallYaw;
        g.add(bay, loggiaSlab, loggiaRail, bayWin);

        // Iconic pointed slate corner turret spire rising above BART corner
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 2.1, 8), upperMat);
        drum.position.set(mx - nx * 0.2, fullH + 1.1, mz - nz * 0.2);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.36, 4.6, 8), roofMat);
        spire.position.set(mx - nx * 0.2, fullH + 4.4, mz - nz * 0.2);
        spire.castShadow = true;
        g.add(drum, spire);
      }
    }

    // Upper floor windows with crisp white cross-mullions & stone sills/lintels
    if (isBart && i === 3) continue; // chamfer windows live on projecting bay
    const spacing = isMod ? 2.15 : 2.25;
    const count = Math.max(1, Math.floor(segLen / spacing));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.03;
      const wz = a.z + dz * t - centerZ + nz * 0.03;
      for (let f = 0; f < floors.length; f++) {
        if (floors[f] > fullH - 0.9) continue;
        seed++;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        const winW = isMod ? 1.22 : 1.06;
        const winH = isMod ? 1.18 : 1.46;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, winH + 0.14, 0.05), frameMat));
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(winW, winH, 0.045),
          (Math.sin(seed * 13.1 + f * 1.7) * 0.5 + 0.5) > 0.36 ? winGlow : winDark,
        );
        pane.position.z = 0.014;
        wg.add(pane);
        if (!isMod) {
          const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.11, 0.14), trimMat);
          sill.position.set(0, -winH * 0.5 - 0.07, 0.04);
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.32, 0.13, 0.16), trimMat);
          lintel.position.set(0, winH * 0.5 + 0.08, 0.045);
          wg.add(sill, lintel);
        }
        g.add(wg);
      }
    }
  }

  return g;
}

export type CharkovskaWestFacadeStyle =
  | 'peach-curved-balcony-hero'
  | 'stone-ornate-fg-right'
  | 'mint-historic'
  | 'cool-gray-row'
  | 'warm-cream-row'
  | 'ochre-historic';

export interface CharkovskaWestFacadeSpec {
  style: CharkovskaWestFacadeStyle;
  upperTint?: number;
  baseTint?: number;
  roofTint?: number;
  forcedHeight?: number;
}

/**
 * Exact mapping of Charkovská street buildings looking West from 50.0708012, 14.4505757
 * (Screenshot_20261224_125150_Maps).
 */
export const CHARKOVSKA_WEST_FACADE_SPECS: Record<string, CharkovskaWestFacadeSpec> = {
  // Left (South) side receding west from cream rusticated osm-b-49724018
  'osm-b-49724017': {
    style: 'peach-curved-balcony-hero',
    upperTint: 0xf0c99e,
    baseTint: 0xe3b589,
    roofTint: 0x944e3c,
    forcedHeight: 14.2,
  },
  'osm-b-49724016': { style: 'cool-gray-row', upperTint: 0xdce1e6, baseTint: 0xbac2ca, roofTint: 0x5c646c },
  'osm-b-49724015': { style: 'cool-gray-row', upperTint: 0xe4e8ec, baseTint: 0xc2c8ce, roofTint: 0x626870 },
  'osm-b-49723992': { style: 'cool-gray-row', upperTint: 0xd2d9e0, baseTint: 0xb0b9c2, roofTint: 0x5a626b },
  'osm-b-49723997': { style: 'warm-cream-row', upperTint: 0xe8ddc2, baseTint: 0xc9be9e, roofTint: 0x8f563e },
  'osm-b-49723998': { style: 'warm-cream-row', upperTint: 0xebe0c6, baseTint: 0xcdbfa2, roofTint: 0x91543a },
  'osm-b-49723926': { style: 'warm-cream-row', upperTint: 0xe3d6b2, baseTint: 0xc4b692, roofTint: 0x8d523a },
  'osm-b-49723925': { style: 'cool-gray-row', upperTint: 0xdce0e2, baseTint: 0xb8bec4, roofTint: 0x646a70 },
  'osm-b-49723921': { style: 'warm-cream-row', upperTint: 0xe7dfc7, baseTint: 0xc8bfaa, roofTint: 0x90543b },
  'osm-b-49723923': { style: 'ochre-historic', upperTint: 0xe1c992, baseTint: 0xc2aa74, roofTint: 0x8f4e36 },
  // Right (North) side receding west from foreground stone-beige ornate house
  'osm-b-49724007': {
    style: 'stone-ornate-fg-right',
    upperTint: 0xd7cfc2,
    baseTint: 0xc6bdb0,
    roofTint: 0x62666c,
    forcedHeight: 14.4,
  },
  'osm-b-49724008': { style: 'cool-gray-row', upperTint: 0xd3dbe3, baseTint: 0xb3bcc6, roofTint: 0x5c646c },
  'osm-b-49724014': { style: 'cool-gray-row', upperTint: 0xe0e3e6, baseTint: 0xbec4ca, roofTint: 0x666c72 },
  'osm-b-49723991': {
    style: 'mint-historic',
    upperTint: 0x95b8a4,
    baseTint: 0x7a9c88,
    roofTint: 0x5e6568,
    forcedHeight: 14.0,
  },
  'osm-b-49723995': { style: 'ochre-historic', upperTint: 0xdcb87e, baseTint: 0xbe9a64, roofTint: 0x8c5138, forcedHeight: 13.0 },
  'osm-b-49723996': { style: 'warm-cream-row', upperTint: 0xe8dfc5, baseTint: 0xc9bfa2, roofTint: 0x8f553c },
  'osm-b-49723282': { style: 'warm-cream-row', upperTint: 0xe4c8ac, baseTint: 0xc4a88d, roofTint: 0x8e523a },
  'osm-b-49723283': { style: 'cool-gray-row', upperTint: 0xdce0e4, baseTint: 0xbac0c6, roofTint: 0x60666e },
  'osm-b-49723281': { style: 'warm-cream-row', upperTint: 0xeadfa9, baseTint: 0xccc08c, roofTint: 0x94583c },
  'osm-b-49723248': { style: 'cool-gray-row', upperTint: 0xd4dce4, baseTint: 0xb4bec8, roofTint: 0x5d666e },
};

/**
 * Photo-accurate builder for Charkovská street facades looking west from 50.0708012, 14.4505757.
 * Features the peach-apricot curved-balcony hero with terracotta-rose bay panel (left),
 * stone-beige ornate foreground-right historicist house with doorway & black bollards,
 * cool pale-gray apartment row, and distinct mint-sage green historicist block (right).
 */
export function createCharkovskaWestPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: CharkovskaWestFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isPeachHero = spec.style === 'peach-curved-balcony-hero';
  const isStoneRight = spec.style === 'stone-ornate-fg-right';
  const fullH = Math.max(10.5, spec.forcedHeight ?? height);
  const baseTop = isStoneRight ? 3.5 : 3.2;

  const upperMat = new THREE.MeshStandardMaterial({ color: spec.upperTint ?? 0xdce1e6, roughness: 0.84 });
  const baseMat = new THREE.MeshStandardMaterial({ color: spec.baseTint ?? 0xb8bec4, roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofTint ?? 0x626870, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: isPeachHero ? 0xf2e1cb : 0xedeae4, roughness: 0.72 });
  const roseAccentMat = new THREE.MeshStandardMaterial({ color: 0xb5655d, roughness: 0.82 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.62 });
  const doorDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.75 });
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.5, metalness: 0.4 });
  const plaqueRedMat = new THREE.MeshStandardMaterial({ color: 0xa62c2b, roughness: 0.6 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xaec2d8, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b8,
    emissive: 0xeea442,
    emissiveIntensity: 0.68,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x2c3c4c, roughness: 0.24, metalness: 0.34 });

  // Ground base (y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume (y: baseTop .. fullH)
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Belt & crown cornices
  for (const beltY of [baseTop, 6.45, fullH - 0.14]) {
    const isCrown = beltY > fullH - 0.5;
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: isCrown ? 0.34 : 0.16,
      bevelEnabled: true,
      bevelSize: isCrown ? 0.26 : 0.11,
      bevelThickness: 0.05,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, beltY, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Steep mansard or hip roof + winter snow cap
  const roofDepth = isPeachHero ? 1.8 : 0.9;
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelSize: 0.28,
    bevelThickness: 0.3,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.18, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 0.22 + roofDepth + 0.3, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(roof, snow);

  // Signed area for outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors = [baseTop + 1.55, baseTop + 4.45, baseTop + 7.35, baseTop + 10.1];
  let seed = Math.round(centerX * 19 + centerZ * 37);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.3) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Street-facing hero detail on peach-apricot curved-balcony building (faces NNE toward Charkovská: nz < -0.75)
    if (isPeachHero && nz < -0.75) {
      // Terracotta-rose vertical accent panel / bay gable on 3F–4F
      const rosePanel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 4.95, 0.28), roseAccentMat);
      rosePanel.position.set(mx + nx * 0.14, 10.1, mz + nz * 0.14);
      rosePanel.rotation.y = wallYaw;
      const gablePed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.5, 0.36), upperMat);
      gablePed.position.set(mx + nx * 0.18, fullH + 0.55, mz + nz * 0.18);
      gablePed.rotation.y = wallYaw;
      g.add(rosePanel, gablePed);

      // Curved rounded projecting balcony on 2F (theta=0..PI faces +Z when rotated wallYaw - PI/2!)
      const balc2 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.12, 0.96, 16, 1, false, 0, Math.PI), upperMat);
      balc2.position.set(mx + nx * 0.08, 4.92, mz + nz * 0.08);
      balc2.rotation.y = wallYaw - Math.PI / 2;
      const balc2Slab = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.18, 0.18, 16, 1, false, 0, Math.PI), trimMat);
      balc2Slab.position.set(mx + nx * 0.08, 4.38, mz + nz * 0.08);
      balc2Slab.rotation.y = wallYaw - Math.PI / 2;
      // Wide continuous 3F curved balcony overhang
      const balc3Slab = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.9, 0.24, 1.25), trimMat);
      balc3Slab.position.set(mx + nx * 0.58, 7.22, mz + nz * 0.58);
      balc3Slab.rotation.y = wallYaw;
      const balc3Rail = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.9, 0.92, 0.2), upperMat);
      balc3Rail.position.set(mx + nx * 1.1, 7.72, mz + nz * 1.1);
      balc3Rail.rotation.y = wallYaw;
      g.add(balc2, balc2Slab, balc3Slab, balc3Rail);
    }

    // Street-facing hero detail on right foreground stone-beige ornate house (faces SSW toward Charkovská: nz > 0.75)
    if (isStoneRight && nz > 0.75 && segLen >= 5.0) {
      // Dark recessed paneled street doorway with horizontal transom, center divider & stone step
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 3.02, 0.2), trimMat);
      doorFrame.position.set(mx + nx * 0.08, 1.5, mz + nz * 0.08);
      doorFrame.rotation.y = wallYaw;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.7, 0.22), doorDarkMat);
      door.position.set(mx + nx * 0.09, 1.38, mz + nz * 0.09);
      door.rotation.y = wallYaw;
      const transom = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 0.26), trimMat);
      transom.position.set(mx + nx * 0.1, 2.25, mz + nz * 0.1);
      transom.rotation.y = wallYaw;
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 0.25), trimMat);
      mullion.position.set(mx + nx * 0.1, 1.12, mz + nz * 0.1);
      mullion.rotation.y = wallYaw;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.5), trimMat);
      step.position.set(mx + nx * 0.25, 0.09, mz + nz * 0.25);
      step.rotation.y = wallYaw;
      // Red house-number plaque
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.14), plaqueRedMat);
      plaque.position.set(mx + nx * 0.12 - (dx / segLen) * 1.35, 2.25, mz + nz * 0.12 - (dz / segLen) * 1.35);
      plaque.rotation.y = wallYaw;
      g.add(doorFrame, door, transom, mullion, step, plaque);

      // Pair of classic Prague black sidewalk bollards
      for (const bt of [0.22, 0.56]) {
        const bx = a.x + dx * bt - centerX + nx * 1.55;
        const bz = a.z + dz * bt - centerZ + nz * 1.55;
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.85, 8), bollardMat);
        bollard.position.set(bx, 0.42, bz);
        g.add(bollard);
      }
    }

    // Upper floor windows with crisp white mullions & sills/pediments
    const spacing = isPeachHero ? 2.1 : 2.2;
    const count = Math.max(1, Math.floor(segLen / spacing));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.04;
      const wz = a.z + dz * t - centerZ + nz * 0.04;
      for (let f = 0; f < floors.length; f++) {
        if (floors[f] > fullH - 0.85) continue;
        seed++;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        const winW = 1.06;
        const winH = isStoneRight && f === 0 ? 1.6 : 1.44;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, winH + 0.14, 0.05), frameMat));
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(winW, winH, 0.045),
          (Math.sin(seed * 11.7 + f * 2.3) * 0.5 + 0.5) > 0.36 ? winGlow : winDark,
        );
        pane.position.z = 0.015;
        wg.add(pane);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, 0.11, 0.15), trimMat);
        sill.position.set(0, -winH * 0.5 - 0.07, 0.045);
        const lintel = new THREE.Mesh(
          new THREE.BoxGeometry(winW + 0.36, isStoneRight ? 0.2 : 0.13, 0.18),
          trimMat,
        );
        lintel.position.set(0, winH * 0.5 + 0.09, 0.05);
        wg.add(sill, lintel);
        g.add(wg);
      }
      // Ground-floor windows (skip center door slot on stone-right foreground)
      if (!(isStoneRight && nz > 0.75 && Math.abs(t - 0.5) < 0.18) && segLen >= 2.6) {
        const gwg = new THREE.Group();
        gwg.position.set(wx, 1.85, wz);
        gwg.rotation.y = wallYaw;
        gwg.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.56, 0.05), frameMat));
        const gPane = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.4, 0.045), winDark);
        gPane.position.z = 0.015;
        gwg.add(gPane);
        g.add(gwg);
      }
    }
  }

  return g;
}

export type UvnFacadeStyle =
  | 'coral-salmon-hero'
  | 'olive-gray-row'
  | 'pale-white-row'
  | 'ochre-olive-row'
  | 'warm-cream-end';

export interface UvnFacadeSpec {
  style: UvnFacadeStyle;
  upperTint: number;
  baseTint: number;
  roofTint: number;
  forcedHeight?: number;
}

/**
 * Exact mapping of U Vršovického nádraží facades receding SE/S right of the LÉKÁRNA corner
 * (viewed from 50.0670950, 14.4486291, photo 20261224_125709).
 */
export const UVN_FACADE_SPECS: Record<string, UvnFacadeSpec> = {
  // Distinctive coral-salmon pink Neo-Renaissance 4F house directly south of LÉKÁRNA corner
  'osm-b-49731000': {
    style: 'coral-salmon-hero',
    upperTint: 0xe69890,
    baseTint: 0xd0837b,
    roofTint: 0x7c4638,
    forcedHeight: 11.4,
  },
  // Muted cool olive-gray / stone-gray 4F building
  'osm-b-49731006': {
    style: 'olive-gray-row',
    upperTint: 0x9aa09a,
    baseTint: 0x6f7570,
    roofTint: 0x5c6062,
    forcedHeight: 11.0,
  },
  // Crisp pale off-white / light-gray 4-5F building
  'osm-b-49731005': {
    style: 'pale-white-row',
    upperTint: 0xe6e7e3,
    baseTint: 0x9da0a2,
    roofTint: 0x5f656a,
    forcedHeight: 11.8,
  },
  // Warm ochre-olive / mustard-beige 4F historicist building
  'osm-b-49731004': {
    style: 'ochre-olive-row',
    upperTint: 0xc9b583,
    baseTint: 0x9c8a5e,
    roofTint: 0x7f4c36,
    forcedHeight: 12.2,
  },
  // Soft warm cream-beige 4F corner building closing the row
  'osm-b-49731003': {
    style: 'warm-cream-end',
    upperTint: 0xdcd0b2,
    baseTint: 0xa69b80,
    roofTint: 0x865038,
    forcedHeight: 12.0,
  },
};

/**
 * Photo-accurate builder for U Vršovického nádraží facades receding south from the LÉKÁRNA corner.
 * Highlights the coral-salmon pink Neo-Renaissance house with crisp white window surrounds,
 * vertical pilasters, belt cornices, and arched ground doorway.
 */
export function createUvnPhotoBuilding(
  polygon: { x: number; z: number }[],
  centerX: number,
  centerZ: number,
  height: number,
  spec: UvnFacadeSpec,
): THREE.Group {
  const g = new THREE.Group();
  const shape = polygonToLocalShape(polygon, centerX, centerZ);
  const isCoral = spec.style === 'coral-salmon-hero';
  const fullH = Math.max(10.0, spec.forcedHeight ?? height);
  const baseTop = 3.25;

  const upperMat = new THREE.MeshStandardMaterial({ color: spec.upperTint, roughness: 0.84 });
  const baseMat = new THREE.MeshStandardMaterial({ color: spec.baseTint, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofTint, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.7 });
  const doorDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.76 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xafc2d8, roughness: 0.92 });
  const winGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b6,
    emissive: 0xeea442,
    emissiveIntensity: 0.68,
    roughness: 0.28,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: 0x2c3c4c, roughness: 0.24, metalness: 0.34 });

  // Ground base (y: -3.4 .. baseTop)
  const baseGeo = new THREE.ExtrudeGeometry(shape, { depth: baseTop + 3.4, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -3.4, 0);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Upper facade volume
  const upperGeo = new THREE.ExtrudeGeometry(shape, { depth: fullH - baseTop, bevelEnabled: false });
  upperGeo.rotateX(-Math.PI / 2);
  upperGeo.translate(0, baseTop, 0);
  const upperMesh = new THREE.Mesh(upperGeo, upperMat);
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  g.add(upperMesh);

  // Belt & crown cornices
  for (const beltY of isCoral ? [baseTop, 5.95, 8.75, fullH - 0.14] : [baseTop, fullH - 0.14]) {
    const isCrown = beltY > fullH - 0.5;
    const beltGeo = new THREE.ExtrudeGeometry(shape, {
      depth: isCrown ? 0.3 : 0.14,
      bevelEnabled: true,
      bevelSize: isCrown ? 0.24 : 0.1,
      bevelThickness: 0.04,
      bevelSegments: 1,
    });
    beltGeo.rotateX(-Math.PI / 2);
    beltGeo.translate(0, beltY, 0);
    g.add(new THREE.Mesh(beltGeo, trimMat));
  }

  // Roof + winter snow cap
  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.85,
    bevelEnabled: true,
    bevelSize: 0.24,
    bevelThickness: 0.26,
    bevelSegments: 1,
  });
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, fullH + 0.16, 0);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  const snowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  snowGeo.rotateX(-Math.PI / 2);
  snowGeo.translate(0, fullH + 1.32, 0);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.scale.set(0.92, 1, 0.92);
  g.add(roof, snow);

  // Outward normals
  let signedArea = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    signedArea += polygon[j].x * polygon[i].z - polygon[i].x * polygon[j].z;
  }
  const nSign = signedArea >= 0 ? 1 : -1;

  const floors = [baseTop + 1.35, baseTop + 4.15, baseTop + 6.95];
  let seed = Math.round(centerX * 23 + centerZ * 41);

  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.8) continue;
    const nx = (dz / segLen) * nSign;
    const nz = (-dx / segLen) * nSign;
    const wallYaw = Math.atan2(nx, nz);
    const mx = (a.x + b.x) * 0.5 - centerX;
    const mz = (a.z + b.z) * 0.5 - centerZ;

    // Street-facing pilasters & arched doorway on coral-salmon pink hero facing U Vršovického nádraží (nx < -0.75)
    if (isCoral && nx < -0.75) {
      for (const pt of [0.06, 0.5, 0.94]) {
        const px = a.x + dx * pt - centerX + nx * 0.08;
        const pz = a.z + dz * pt - centerZ + nz * 0.08;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, fullH - baseTop, 0.14), trimMat);
        pil.position.set(px, baseTop + (fullH - baseTop) * 0.5, pz);
        pil.rotation.y = wallYaw;
        g.add(pil);
      }
      const dFr = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.75, 0.18), trimMat);
      dFr.position.set(mx + nx * 0.08, 1.38, mz + nz * 0.08);
      dFr.rotation.y = wallYaw;
      const dPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.45, 0.2), doorDarkMat);
      dPanel.position.set(mx + nx * 0.09, 1.24, mz + nz * 0.09);
      dPanel.rotation.y = wallYaw;
      g.add(dFr, dPanel);
    }

    const count = Math.max(1, Math.floor(segLen / 2.2));
    for (let c = 0; c < count; c++) {
      const t = (c + 0.5) / count;
      const wx = a.x + dx * t - centerX + nx * 0.05;
      const wz = a.z + dz * t - centerZ + nz * 0.05;
      for (let f = 0; f < floors.length; f++) {
        if (floors[f] > fullH - 0.8) continue;
        seed++;
        const wg = new THREE.Group();
        wg.position.set(wx, floors[f], wz);
        wg.rotation.y = wallYaw;
        wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.54, 0.06), trimMat));
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.96, 1.34, 0.05),
          (Math.sin(seed * 13.7 + f * 1.9) * 0.5 + 0.5) > 0.34 ? winGlow : winDark,
        );
        pane.position.z = 0.02;
        wg.add(pane);
        if (isCoral && nx < -0.75) {
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.16), trimMat);
          lintel.position.set(0, 0.84, 0.05);
          const sill = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.11, 0.14), trimMat);
          sill.position.set(0, -0.82, 0.045);
          wg.add(lintel, sill);
        }
        g.add(wg);
      }
      if (!(isCoral && nx < -0.75 && Math.abs(t - 0.5) < 0.25) && segLen >= 3.2) {
        const gw = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.48, 0.08), winDark);
        gw.position.set(wx, 1.72, wz);
        gw.rotation.y = wallYaw;
        g.add(gw);
      }
    }
  }

  return g;
}




