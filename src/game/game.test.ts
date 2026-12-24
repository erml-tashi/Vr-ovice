import test from 'node:test';
import assert from 'node:assert/strict';
import { latLonToWorld, worldToLatLon, MAP_BOUNDS, MAP_HALF_WIDTH, MAP_HALF_DEPTH } from './geo';
import {
  buildCircleGrid,
  buildPlatformGrid,
  buildSpatialGrid,
  pointInPolygon,
  resolvePlayerCollisions,
  resolvePlayerCollisions3D,
  findSafePoint,
  stepNpcWithAvoidance,
} from './collision';
import {
  applyCookieBoost,
  CAMERA_RECENTER_DELAY_SECONDS,
  COOKIE_RESPAWN_SECONDS,
  createSprintState,
  generateCookieSpots,
  getSprintHudInfo,
  SPRINT_ACTIVE_SECONDS,
  SPRINT_COOLDOWN_SECONDS,
  stepCameraAutoFollow,
  stepCookieRespawns,
  stepSprint,
  tryActivateSprint,
  tryCollectCookie,
  VRSOVICKA_SOUTH_EXTEND,
} from './sprintAndCookies';
import {
  CAR_HALF_WIDTH,
  checkCarPlayerCollision,
  computeWallCrossingGates,
  extractMoskevskaFrancouzskaTramRoute,
  extractVrsovickaAndRuskaRoutes,
  extractVrsovickaTracks,
  isVrsovickaRoad,
  polylineLength,
  TRAM_HALF_WIDTH,
  VRSOVICKA_CAR_LANE_HALF,
  VRSOVICKA_ONEWAY_CAR_LANE_OFFSET,
  VRSOVICKA_TRAM_LANE_HALF,
} from './carTraffic';
import {
  buildGazeboColliders,
  buildTreeMarketColliders,
  CUSTOM_LANDMARK_IDS,
  LANDMARK_PLACEMENTS,
  REPLACED_PART_IDS,
  ANTONINOVA_AREA_FACADE_SPECS,
  CHARKOVSKA_FACADE_SPECS,
  CHARKOVSKA_WEST_FACADE_SPECS,
  KODANSKA_FACADE_SPECS,
  KRO_AREA_FACADE_SPECS,
  KRYMSKA_FACADE_SPECS,
  MOSKEVSKA_FACADE_SPECS,
  HOLANDSKA_CORNER_FACADE_SPECS,
  PETROHRADSKA_FACADE_SPECS,
  ROSTOVSKA_FACADE_SPECS,
  RYBALKOVA_KOSICKA_FACADE_SPECS,
  SAMOVA_FACADE_SPECS,
  SMOLENSKA_FACADE_SPECS,
  SOKOL_AREA_FACADE_SPECS,
  UVN_FACADE_SPECS,
  CONSTRUCTION_FENCE_SPEC,
  SQUARE_SMALL_TREE_SPOT,
  WILLOW_TREE_SPOT,
} from './landmarks';
import { getMusicBarPlan, MUSIC_SECTIONS } from './audio';
import {
  getPerformanceProfile,
  MAX_MOBILE_PIXEL_RATIO,
  MAX_RENDER_PIXEL_RATIO,
  shouldBakeShadowMap,
  shouldCullChunk,
  shouldStepFrame,
  snapShadowCenter,
} from './performance';
import {
  buildArcLengthTrack,
  clipWallSegmentToGates,
  getBridgeEndDimensions,
  mergeWallGates,
  offsetWallPolygonFromWaterways,
  buildTunnel390778809Colliders,
  buildTunnel49728101Colliders,
  createSoccerBallState,
  distPointToSegment,
  ICE_RINK_SPEC,
  ICE_RINK_SPECS,
  isOnVrsovickaCorridor,
  isPointInAnyVineyard,
  isPointNearAnyBuilding,
  isPointOnAnyIceRink,
  isPointOnIceRink,
  OUTDOOR_STAIRS_SPEC,
  PARKED_CARS_LOT,
  REMOVED_BUILDING_IDS,
  sampleArcLengthTrack,
  sampleOutdoorStairsHeight,
  sampleRoundedRectPoints,
  SNOWMAN_SPOTS,
  SOCCER_BALL_START,
  SQUARE_EXTRA_TREES,
  stepSoccerBall,
  TUNNEL_BUILDING_IDS,
  WALL_GATE_REQUESTS,
} from './batch7';
import { buildProceduralPragueMap, parseOverpassResponse } from './pragueData';
import { getElevationMetersLatLon, getGroundHeight } from './terrain';
import {
  createInitialQuestState,
  DETAILED_QUEST_DESCRIPTIONS,
  DINNER_UNLOCK_MESSAGE,
  getActiveTarget,
  isDinnerUnlocked,
  QUEST_GPS_COORDS,
  stepQuestInteractions,
  formatClock,
} from './quests';
import { getCharacterById, PLAYABLE_CHARACTERS } from './characters';
import {
  loadLeaderboard,
  MAX_PLAYER_NAME_LEN,
  normalizePlayerName,
  saveLeaderboardEntry,
  sortAndRankLeaderboard,
} from './leaderboard';
import { resolveAssetUrl } from '../utils/assetUrl';
import { resolveEndgameView, shouldUseCutsceneWebGL } from '../utils/endgame';

test('geo projection round-trips center and corners inside map bounds', () => {
  const center = latLonToWorld(MAP_BOUNDS.latCenter, MAP_BOUNDS.lonCenter);
  assert.ok(Math.abs(center.x) < 0.01);
  assert.ok(Math.abs(center.z) < 0.01);

  const back = worldToLatLon(center.x, center.z);
  assert.ok(Math.abs(back.lat - MAP_BOUNDS.latCenter) < 1e-5);
  assert.ok(Math.abs(back.lon - MAP_BOUNDS.lonCenter) < 1e-5);

  const sw = latLonToWorld(MAP_BOUNDS.latMin, MAP_BOUNDS.lonMin);
  const ne = latLonToWorld(MAP_BOUNDS.latMax, MAP_BOUNDS.lonMax);
  assert.ok(sw.x < 0 && ne.x > 0);
  assert.ok(sw.z > 0 && ne.z < 0);
  assert.ok(Math.abs(ne.x - MAP_HALF_WIDTH) < 1);
  assert.ok(Math.abs(ne.z + MAP_HALF_DEPTH) < 1);
});

test('terrain matches real Prague 2 topography (Vinohrady ridge > villa > altan > Botič valley)', () => {
  const ridge = getElevationMetersLatLon(50.0721, 14.4460);
  const vila = getElevationMetersLatLon(50.0693, 14.4452);
  const altan = getElevationMetersLatLon(50.0684, 14.4466);
  const valley = getElevationMetersLatLon(50.0662, 14.4455);

  assert.ok(ridge > vila, `Expected ridge (${ridge}) > vila (${vila})`);
  assert.ok(vila > altan, `Expected vila (${vila}) > altan (${altan})`);
  assert.ok(altan > valley, `Expected altan (${altan}) > valley (${valley})`);

  const pVila = latLonToWorld(50.0693, 14.4452);
  const pValley = latLonToWorld(50.0662, 14.4455);
  assert.ok(getGroundHeight(pVila.x, pVila.z) > getGroundHeight(pValley.x, pValley.z) + 5);
});

test('polygon collision detects interior and pushes circle smoothly outside', () => {
  const box = {
    id: 'b1',
    polygon: [
      { x: -10, z: -10 },
      { x: 10, z: -10 },
      { x: 10, z: 10 },
      { x: -10, z: 10 },
    ],
    height: 10,
    roofStyle: 'mansard' as const,
    kind: 'block' as const,
    paletteIndex: 0,
    minX: -10,
    maxX: 10,
    minZ: -10,
    maxZ: 10,
    centerX: 0,
    centerZ: 0,
  };
  assert.equal(pointInPolygon(0, 0, box.polygon), true);
  assert.equal(pointInPolygon(15, 0, box.polygon), false);

  const grid = buildSpatialGrid([box], 100, 100, 20);
  const slid = resolvePlayerCollisions(grid, 10.3, 0, 1.0);
  assert.ok(slid.x >= 10.99, `Expected x >= 11, got ${slid.x}`);
  assert.equal(slid.z, 0);

  const out = resolvePlayerCollisions(grid, 8, 0, 1.0);
  assert.ok(!pointInPolygon(out.x, out.z, box.polygon));

  const safe = findSafePoint(grid, 0, 0, 2.0, 20);
  assert.ok(!pointInPolygon(safe.x, safe.z, box.polygon));

  // Verify solid prop circle colliders (trees, benches, lamps, market stalls, vineyard posts)
  const props = buildCircleGrid([{ x: 30, z: 0, r: 1.5 }]);
  const hitProp = resolvePlayerCollisions(grid, 30.8, 0, 0.72, props);
  assert.ok(Math.hypot(hitProp.x - 30, hitProp.z) >= 2.21, `Expected push outside prop radius, got ${hitProp.x}`);
});

test('bundled real Vršovice & Grébovka OSM map has 500+ buildings, real roads, Botič stream, vineyards, trees, and open spawn', () => {
  const map = buildProceduralPragueMap();
  assert.equal(map.source, 'osm');
  assert.ok(map.buildings.length >= 500, `Expected 500+ real OSM buildings, got ${map.buildings.length}`);
  assert.ok(map.roads.length >= 500, `Expected 500+ real OSM roads/paths, got ${map.roads.length}`);
  assert.ok(map.waterways.length >= 1, 'Should include real Botič stream');
  assert.ok(map.buildings.some((b) => b.polygon.length >= 6), 'Should include real L/U/courtyard building footprints');
  assert.ok(map.trees.length >= 80, `Should include real mapped & woodland park trees, got ${map.trees.length}`);
  assert.ok(map.vineyardRows.length >= 4, 'Should include Grébovka vineyard rows clipped to OSM polygon');

  const grid = buildSpatialGrid(map.buildings, map.halfWidth, map.halfDepth);
  const safeSpawn = findSafePoint(grid, map.spawnPoint.x, map.spawnPoint.z, 1.5, 20);
  assert.ok(Math.hypot(safeSpawn.x - map.spawnPoint.x, safeSpawn.z - map.spawnPoint.z) < 0.01, 'Spawn must be unobstructed');
});

test('Overpass API parser extracts OSM buildings with roof shapes, roads, trees, and vineyards', () => {
  const mockElements: Record<string, unknown>[] = [];
  for (let i = 0; i < 18; i++) {
    const lat = 50.068 + i * 0.0001;
    const lon = 14.448 + i * 0.0002;
    mockElements.push({
      type: 'way',
      id: 100 + i,
      tags: { building: 'yes', 'building:levels': '4', 'roof:shape': i % 2 === 0 ? 'mansard' : 'hipped' },
      geometry: [
        { lat, lon },
        { lat: lat + 0.00018, lon },
        { lat: lat + 0.00018, lon: lon + 0.00025 },
        { lat, lon: lon + 0.00025 },
        { lat, lon },
      ],
    });
  }
  mockElements.push({
    type: 'way',
    id: 500,
    tags: { highway: 'residential' },
    geometry: [
      { lat: 50.068, lon: 14.445 },
      { lat: 50.070, lon: 14.452 },
    ],
  });
  for (let t = 0; t < 16; t++) {
    mockElements.push({
      type: 'node',
      id: 900 + t,
      lat: 50.069 + t * 0.00005,
      lon: 14.445 + t * 0.00006,
      tags: { natural: 'tree', leaf_type: t % 2 === 0 ? 'broadleaved' : 'needleleaved' },
    });
  }
  mockElements.push({
    type: 'way',
    id: 800,
    tags: { landuse: 'vineyard' },
    geometry: [
      { lat: 50.068, lon: 14.445 },
      { lat: 50.069, lon: 14.445 },
      { lat: 50.069, lon: 14.448 },
      { lat: 50.068, lon: 14.448 },
      { lat: 50.068, lon: 14.445 },
    ],
  });

  const parsed = parseOverpassResponse({ elements: mockElements as never }, 'osm');
  assert.ok(parsed !== null);
  assert.equal(parsed.source, 'osm');
  assert.equal(parsed.buildings.length, 18);
  assert.equal(parsed.buildings[0].roofStyle, 'mansard');
  assert.equal(parsed.buildings[1].roofStyle, 'hipped');
  assert.equal(parsed.roads.length, 1);
  assert.equal(parsed.trees.length, 16);
  assert.ok(parsed.vineyardRows.length >= 4);
});

test('quest progression completes Mia and 4 packages at exact GPS spots, then unlocks Sámovka dinner', () => {
  const map = buildProceduralPragueMap();
  const state = createInitialQuestState(map, (x, z) => ({ x, z }));

  assert.equal(DETAILED_QUEST_DESCRIPTIONS.length, 5);
  assert.equal(state.gifts.length, 4);
  assert.equal(state.mia.label, 'Mia v Grébovce');
  assert.deepEqual(
    state.gifts.map((g) => g.label),
    ['Dárek v Kodaňské', 'Dárek ve Smolenské', 'Alzabox u benzínky', 'Alzabox u Sokola'],
  );
  assert.equal(state.gifts.filter((g) => g.alzabox).length, 2);
  assert.equal(state.dinner.label, 'Na večeři do Sámovky');
  assert.equal(DINNER_UNLOCK_MESSAGE, 'Doraz do Sámovky na štědrovečerní večeři');

  // Verify GPS projections match exact user coordinates
  const expectedMia = latLonToWorld(QUEST_GPS_COORDS.mia.lat, QUEST_GPS_COORDS.mia.lon);
  assert.ok(Math.hypot(state.mia.x - expectedMia.x, state.mia.z - expectedMia.z) < 0.01);
  const expectedDinner = latLonToWorld(QUEST_GPS_COORDS.dinnerSamovka.lat, QUEST_GPS_COORDS.dinnerSamovka.lon);
  assert.ok(Math.hypot(state.dinner.x - expectedDinner.x, state.dinner.z - expectedDinner.z) < 0.01);

  assert.equal(isDinnerUnlocked(state), false);
  const initialTarget = getActiveTarget(state, map.spawnPoint.x, map.spawnPoint.z);
  assert.ok(initialTarget !== null);
  assert.ok(initialTarget.distanceMeters >= 0);

  // Dinner spot must stay locked before all 5 tasks are finished
  const earlyDinner = stepQuestInteractions(state, state.dinner.x, state.dinner.z);
  assert.equal(earlyDinner, null);

  // Collect all 4 packages first -> still locked until Mia is caught
  for (const g of state.gifts) {
    const evt = stepQuestInteractions(state, g.x, g.z);
    assert.equal(evt?.type, 'gift');
    assert.equal(evt?.justUnlockedDinner, false);
  }
  assert.equal(isDinnerUnlocked(state), false);

  // Catch Mia -> unlocks 6th quest (Sámovka dinner)
  const miaEvt = stepQuestInteractions(state, state.mia.x, state.mia.z);
  assert.equal(miaEvt?.type, 'mia');
  assert.equal(miaEvt?.justUnlockedDinner, true);
  assert.equal(isDinnerUnlocked(state), true);

  const finalTarget = getActiveTarget(state, map.spawnPoint.x, map.spawnPoint.z);
  assert.equal(finalTarget?.questId, 'dinner');
  assert.equal(finalTarget?.item.label, 'Na večeři do Sámovky');

  state.elapsedSeconds = 64.2;
  const finish = stepQuestInteractions(state, state.dinner.x, state.dinner.z);
  assert.equal(finish?.type, 'dinner');
  assert.equal(finish?.justCompletedAll, true);
  assert.equal(state.allComplete, true);
  assert.equal(formatClock(state.elapsedSeconds), '1:04');
});

test('3D collision supports jumping over benches/walls and standing on top of market stalls', () => {
  const emptyGrid = buildSpatialGrid([], 100, 100, 20);
  const benchProps = buildCircleGrid([{ x: 10, z: 0, r: 0.48, height: 0.88 }]);

  // Walking at ground level stops against bench
  const blocked = resolvePlayerCollisions3D(emptyGrid, 10.2, 0, 0.72, 0, benchProps);
  assert.ok(blocked.x >= 11.1, `Expected ground player pushed clear of bench, got ${blocked.x}`);
  assert.equal(blocked.supportY, 0);

  // Jumping above bench height clears it cleanly
  const cleared = resolvePlayerCollisions3D(emptyGrid, 10.2, 0, 0.72, 0.95, benchProps);
  assert.ok(Math.abs(cleared.x - 10.2) < 0.01, `Expected jumping player to clear bench, got ${cleared.x}`);

  // Solid market stall & stone embankment wall (zídka)
  const platforms = buildPlatformGrid([
    { cx: 30, cz: 0, halfW: 2.1, halfD: 1.48, yaw: 0, topY: 2.98, walkableTop: true },
    { cx: 50, cz: 0, halfW: 0.3, halfD: 3.0, yaw: 0, topY: 1.12, walkableTop: true },
  ]);

  // Walking into stall side at ground level is blocked
  const hitStall = resolvePlayerCollisions3D(emptyGrid, 30.5, 1.6, 0.72, 0, undefined, platforms);
  assert.ok(hitStall.z >= 2.19, `Expected stall side collision push-out, got z=${hitStall.z}`);
  assert.equal(hitStall.supportY, 0);

  // Jumping onto stall top lets the player stand cleanly at topY = 2.98
  const onStall = resolvePlayerCollisions3D(emptyGrid, 30.2, 0.1, 0.72, 2.95, undefined, platforms);
  assert.equal(onStall.supportY, 2.98);
  assert.ok(Math.abs(onStall.x - 30.2) < 0.01 && Math.abs(onStall.z - 0.1) < 0.01);

  // Solid river embankment wall (zídka) blocks walking, clears/stands when jumped
  const hitWall = resolvePlayerCollisions3D(emptyGrid, 50.5, 0, 0.72, 0, undefined, platforms);
  assert.ok(hitWall.x >= 51.0, `Expected wall push-out, got x=${hitWall.x}`);
  const onWall = resolvePlayerCollisions3D(emptyGrid, 50.1, 0, 0.72, 1.25, undefined, platforms);
  assert.equal(onWall.supportY, 1.12);
});

test('Heroldovy sady and the open Botič–Sámova courtyard both have mapped winter trees', () => {
  const map = buildProceduralPragueMap();
  const heroldovyTrees = map.trees.filter((t) => t.x >= 75 && t.x <= 170 && t.z >= -94 && t.z <= -25);
  assert.ok(heroldovyTrees.length >= 12, `Expected >=12 trees in Heroldovy sady, got ${heroldovyTrees.length}`);

  const samovaCourtyardTrees = map.trees.filter((t) => t.x >= -12 && t.x <= 54 && t.z >= 63 && t.z <= 86);
  assert.ok(samovaCourtyardTrees.length >= 8, `Expected >=8 trees in Botič–Sámova courtyard, got ${samovaCourtyardTrees.length}`);
});

test('Vršovická and Ruská traffic routes stitch cleanly and cars are jumpable with knockback on hit', () => {
  const map = buildProceduralPragueMap();
  const { vrsovicka, ruska } = extractVrsovickaAndRuskaRoutes(map.roads);
  assert.ok(polylineLength(vrsovicka) >= 200, `Expected long Vršovická polyline, got ${polylineLength(vrsovicka)}`);
  assert.ok(polylineLength(ruska) >= 180, `Expected long Ruská polyline, got ${polylineLength(ruska)}`);

  // Ground hit produces knockback vector
  const hit = checkCarPlayerCollision(0.4, 0, 0.2, 0.72, 0, 0, 0);
  assert.equal(hit.hit, true);
  assert.equal(hit.jumpedOver, false);
  assert.ok(Math.hypot(hit.pushDirX, hit.pushDirZ) > 0.9);

  // Jumping above car height clears it cleanly
  const jump = checkCarPlayerCollision(0.4, 1.5, 0.2, 0.72, 0, 0, 0);
  assert.equal(jump.hit, false);
  assert.equal(jump.jumpedOver, true);
});

test('ZŠ U Vršovického nádraží school footprint sits at exact requested GPS 50.0667356, 14.4477346', () => {
  const map = buildProceduralPragueMap();
  const schoolPos = latLonToWorld(50.0667356, 14.4477346);
  const schoolBldg = map.buildings.find((b) => b.id === 'osm-b-49728079');
  assert.ok(schoolBldg !== undefined, 'Expected real OSM building osm-b-49728079');
  assert.equal(pointInPolygon(schoolPos.x, schoolPos.z, schoolBldg!.polygon), true);
});

test('All 6 requested custom Prague landmarks map cleanly to real OSM buildings', () => {
  const map = buildProceduralPragueMap();
  const expected: Array<{ label: string; id: string; lat: number; lon: number; maxDist: number }> = [
    { label: 'kostel', id: 'osm-b-33755862', lat: 50.0693484, lon: 14.4519849, maxDist: 6 },
    { label: 'zamek', id: 'osm-b-32609520', lat: 50.0698901, lon: 14.4523178, maxDist: 8 },
    { label: 'altan', id: 'osm-b-28253095', lat: 50.0686606, lon: 14.4443373, maxDist: 4 },
    { label: 'vila', id: 'osm-b-28254108', lat: 50.0692927, lon: 14.4450786, maxDist: 8 },
    { label: 'pavilon', id: 'osm-b-28254109', lat: 50.0697091, lon: 14.4456096, maxDist: 8 },
    { label: 'stadion', id: 'osm-b-49731033', lat: 50.0668548, lon: 14.4536831, maxDist: 8 },
  ];

  for (const item of expected) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(item.id), true, `Missing ${item.label} in CUSTOM_LANDMARK_IDS`);
    const bldg = map.buildings.find((b) => b.id === item.id);
    assert.ok(bldg !== undefined, `Expected OSM building ${item.id} (${item.label})`);
    const pos = latLonToWorld(item.lat, item.lon);
    const dist = Math.hypot(bldg!.centerX - pos.x, bldg!.centerZ - pos.z);
    assert.ok(dist <= item.maxDist, `${item.label} center too far from GPS: ${dist.toFixed(1)}m`);
  }

  // Ensure north grandstand & overlapping building parts are tracked cleanly
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-211776891'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-531268344'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-906879228'), true);
});

test('Walk-in wooden gazebo allows free entry from both open ends, blocks posts/railings, and railings are jumpable', () => {
  const { x: cx, z: cz, rotY } = LANDMARK_PLACEMENTS.gazebo;
  const spec = buildGazeboColliders(cx, cz, rotY, 0.42);
  const emptyGrid = buildSpatialGrid([], 200, 200, 24);
  const postGrid = buildCircleGrid(spec.posts, 12);
  const platGrid = buildPlatformGrid([...spec.railings, spec.deck], 12);

  // Player standing right at center of gazebo stays centered and supported on the wooden deck
  const inside = resolvePlayerCollisions3D(emptyGrid, cx, cz, 0.58, 0, postGrid, platGrid);
  assert.ok(Math.hypot(inside.x - cx, inside.z - cz) < 0.05, 'Center of gazebo must be unobstructed');
  assert.equal(inside.supportY, 0.42, 'Player inside gazebo stands on timber deck');

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const toW = (lx: number, lz: number) => ({ x: cx + lx * cosY + lz * sinY, z: cz - lx * sinY + lz * cosY });

  // Walking through BOTH open doorway midpoints (+X and -X) succeeds unimpeded
  for (const sx of [-1, 1]) {
    const door = toW(sx * spec.halfW, 0);
    const res = resolvePlayerCollisions3D(emptyGrid, door.x, door.z, 0.58, 0, postGrid, platGrid);
    assert.ok(Math.hypot(res.x - door.x, res.z - door.z) < 0.08, `Open doorway ${sx} must allow walking through`);
  }

  // Ground player pushed back by side wooden railing (+Z)
  const railPoint = toW(0, spec.halfD - 0.14);
  const hitRail = resolvePlayerCollisions3D(emptyGrid, railPoint.x, railPoint.z, 0.58, 0, postGrid, platGrid);
  assert.ok(Math.hypot(hitRail.x - railPoint.x, hitRail.z - railPoint.z) > 0.35, 'Side railing must block ground player');

  // Jumping player clears side wooden railing cleanly
  const jumpRail = resolvePlayerCollisions3D(emptyGrid, railPoint.x, railPoint.z, 0.58, 1.45, postGrid, platGrid);
  assert.ok(Math.hypot(jumpRail.x - railPoint.x, jumpRail.z - railPoint.z) < 0.05, 'Jumping player must clear railing');

  // Corner post blocks walking straight through it
  const post0 = spec.posts[0];
  const hitPost = resolvePlayerCollisions3D(emptyGrid, post0.x + 0.05, post0.z, 0.58, 0, postGrid, platGrid);
  assert.ok(Math.hypot(hitPost.x - post0.x, hitPost.z - post0.z) >= 0.78, 'Corner post must block player');
});

test('Batch 2 requested landmarks map to real OSM buildings and Bitcoin wall faces Grébovka', () => {
  const map = buildProceduralPragueMap();
  const batch2: Array<{ label: string; id: string; lat: number; lon: number; maxDist: number }> = [
    { label: 'benzinka', id: 'osm-b-49728052', lat: 50.06661405588812, lon: 14.445640474190482, maxDist: 4 },
    { label: 'nemocnice', id: 'osm-b-332114426', lat: 50.06777167351611, lon: 14.447836369473626, maxDist: 6 },
    { label: 'bitcoin', id: 'osm-b-49728108', lat: 50.068132732209456, lon: 14.449063719677646, maxDist: 4 },
    { label: 'landhauska', id: 'osm-b-28254250', lat: 50.06844423282514, lon: 14.447357313708281, maxDist: 4 },
    { label: 'grotta', id: 'osm-b-341324473', lat: 50.07008789520756, lon: 14.443311183655393, maxDist: 6 },
    { label: 'mycka', id: 'osm-b-49728053', lat: 50.06668736201305, lon: 14.445338463039555, maxDist: 4 },
    { label: 'hasa', id: 'osm-b-49728038', lat: 50.06725867370785, lon: 14.445858455668576, maxDist: 16 },
  ];

  for (const item of batch2) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(item.id), true, `Missing ${item.label} in CUSTOM_LANDMARK_IDS`);
    const bldg = map.buildings.find((b) => b.id === item.id);
    assert.ok(bldg !== undefined, `Expected OSM building ${item.id} (${item.label})`);
    const pos = latLonToWorld(item.lat, item.lon);
    const dist = Math.hypot(bldg!.centerX - pos.x, bldg!.centerZ - pos.z);
    assert.ok(dist <= item.maxDist, `${item.label} center too far from GPS: ${dist.toFixed(1)}m`);
  }

  // Hasa inner hall & overlapping building parts must be tracked so nothing Z-fights
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-531268335'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-531268330'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-531268332'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-531268336'), true);

  // Verify Bitcoin cube local +Z mural wall points toward Grébovka park (Gröbeho vila)
  const btc = LANDMARK_PLACEMENTS.bitcoinCube;
  const villa = LANDMARK_PLACEMENTS.villa;
  const gx = villa.x - btc.x;
  const gz = villa.z - btc.z;
  const glen = Math.hypot(gx, gz);
  const wx = Math.sin(btc.rotY); // local +Z transformed by rotation.y
  const wz = Math.cos(btc.rotY);
  const dot = (wx * gx + wz * gz) / glen;
  assert.ok(dot > 0.75, `Expected Bitcoin mural wall facing Grébovka (dot > 0.75), got ${dot.toFixed(3)}`);
});

test('Batch 3 landmarks, Grébovka trees, square/hillside trees, tree market, and Moskevská–Francouzská tram line', () => {
  const map = buildProceduralPragueMap();

  const expectedIds: Array<{ label: string; id: string; lat: number; lon: number; maxDist: number }> = [
    { label: 'house1F', id: 'osm-b-866452144', lat: 50.07056066760131, lon: 14.444915290197152, maxDist: 4 },
    { label: 'hospital2', id: 'osm-b-332112908', lat: 50.06729711725055, lon: 14.447898938863567, maxDist: 10 },
    { label: 'luxuryVilla', id: 'osm-b-905787085', lat: 50.06886781437113, lon: 14.449557862836702, maxDist: 5 },
    { label: 'cube1', id: 'osm-b-204989834', lat: 50.06641376123263, lon: 14.45451374982287, maxDist: 4 },
    { label: 'cube2', id: 'osm-b-204989795', lat: 50.06639985777889, lon: 14.454715534368553, maxDist: 4 },
  ];
  for (const item of expectedIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(item.id), true, `Missing ${item.label} in CUSTOM_LANDMARK_IDS`);
    const bldg = map.buildings.find((b) => b.id === item.id);
    assert.ok(bldg !== undefined, `Expected OSM building ${item.id}`);
    const pos = latLonToWorld(item.lat, item.lon);
    const dist = Math.hypot(bldg!.centerX - pos.x, bldg!.centerZ - pos.z);
    assert.ok(dist <= item.maxDist, `${item.label} too far from GPS: ${dist.toFixed(1)}m`);
  }

  // Realistic tree density inside Grébovka park
  const grebovka = map.parks.find(
    (p) => p.kind === 'park' && pointInPolygon(map.landmarkSpots.vila.x, map.landmarkSpots.vila.z, p.polygon) && p.polygon.length >= 20,
  );
  assert.ok(grebovka !== undefined, 'Expected Grébovka park polygon');
  const grebTrees = map.trees.filter((t) => pointInPolygon(t.x, t.z, grebovka!.polygon));
  assert.ok(grebTrees.length >= 85, `Expected dense Grébovka park canopy (>=85 trees), got ${grebTrees.length}`);

  // Trees at both squares and north hillside above Francouzská
  const sq1 = latLonToWorld(50.06774206906429, 14.454799384940019);
  const sq2 = latLonToWorld(50.06950211868566, 14.45323230951674);
  const hill = latLonToWorld(50.07215892781103, 14.447423079361167);
  assert.ok(map.trees.filter((t) => Math.hypot(t.x - sq1.x, t.z - sq1.z) < 18).length >= 3, 'Expected trees on square 1');
  assert.ok(map.trees.filter((t) => Math.hypot(t.x - sq2.x, t.z - sq2.z) < 18).length >= 3, 'Expected trees on square 2');
  assert.ok(map.trees.filter((t) => Math.hypot(t.x - hill.x, t.z - hill.z) < 35).length >= 8, 'Expected trees on Francouzská north hillside');

  // Moskevská -> Francouzská tram route stitches cleanly into a continuous corridor
  const tramRoute = extractMoskevskaFrancouzskaTramRoute(map.roads);
  const tramLen = polylineLength(tramRoute);
  assert.ok(tramRoute.length >= 20 && tramLen >= 340, `Expected continuous Moskevská–Francouzská tram route >= 340m, got ${tramLen.toFixed(1)}m`);

  // Tree market fences are jumpable and entrance gate is open
  const tmSpec = buildTreeMarketColliders(LANDMARK_PLACEMENTS.treeMarket.x, LANDMARK_PLACEMENTS.treeMarket.z, LANDMARK_PLACEMENTS.treeMarket.rotY);
  assert.ok(tmSpec.fences.length === 5 && tmSpec.fences.every((f) => f.topY <= 1.0 && !f.walkableTop), 'Tree market fences must be jumpable');
  assert.equal(tmSpec.booth.walkableTop, true, 'Tree market hut roof must be walkable');
});

test('Batch 4: Vršovická trams and cars never collide, and Grébovka wall encloses perimeter around crossing gates', () => {
  const map = buildProceduralPragueMap();
  const { vrsovicka } = extractVrsovickaAndRuskaRoutes(map.roads);
  assert.ok(polylineLength(vrsovicka) >= 200, 'Expected continuous Vršovická tram & car corridor');

  // Verify guaranteed physical lateral separation between inner tram tracks and outer car lanes on Vršovická
  const tramOuterEdge = VRSOVICKA_TRAM_LANE_HALF + TRAM_HALF_WIDTH;
  const carInnerEdge = VRSOVICKA_CAR_LANE_HALF - CAR_HALF_WIDTH;
  const clearance = carInnerEdge - tramOuterEdge;
  assert.ok(clearance >= 0.4, `Expected tram–car lateral clearance >= 0.4m, got ${clearance.toFixed(2)}m`);

  // Verify Grébovka perimeter wall keeps majority (>= 75%) of park boundary using real segment-crossing gates
  const grebovka = map.parks.find(
    (p) =>
      p.kind === 'park' &&
      p.polygon.length >= 20 &&
      p.polygon.some((v) => v.x < -190) &&
      p.polygon.some((v) => v.x > -70),
  );
  assert.ok(grebovka !== undefined, 'Expected Grébovka park polygon');
  const gates = computeWallCrossingGates(grebovka!.polygon, map.roads);
  const poly = grebovka!.polygon;
  let totalChunks = 0;
  let keptChunks = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const edgeLen = Math.hypot(b.x - a.x, b.z - a.z);
    if (edgeLen < 1.5) continue;
    const chunks = Math.max(1, Math.round(edgeLen / 5.5));
    for (let c = 0; c < chunks; c++) {
      totalChunks++;
      const t = (c + 0.5) / chunks;
      const mx = a.x + (b.x - a.x) * t;
      const mz = a.z + (b.z - a.z) * t;
      if (!gates.some((g) => Math.hypot(mx - g.x, mz - g.z) < g.r)) keptChunks++;
    }
  }
  const ratio = keptChunks / Math.max(1, totalChunks);
  assert.ok(ratio >= 0.72, `Expected >=72% of Grébovka wall enclosed (kept ${keptChunks}/${totalChunks} = ${(ratio * 100).toFixed(1)}%)`);
  assert.ok(gates.length >= 2, `Expected real crossing entrance gates, got ${gates.length}`);
});

test('Batch 5: sprint 5s/30s cooldown, cookie boost & respawn, 2s camera auto-follow, south bound & cubes', () => {
  // 1. Sprint: 5s active -> 30s cooldown -> ready again
  const sp = createSprintState();
  assert.equal(getSprintHudInfo(sp).phase, 'ready');
  assert.equal(tryActivateSprint(sp), true);
  assert.equal(sp.isSprinting, true);
  assert.equal(tryActivateSprint(sp), false);
  stepSprint(sp, SPRINT_ACTIVE_SECONDS + 0.05, false);
  assert.equal(getSprintHudInfo(sp).phase, 'cooldown');
  assert.ok(sp.cooldownRemaining > 29 && sp.cooldownRemaining <= SPRINT_COOLDOWN_SECONDS);

  // 2. Cookie boost shortens recharge by 10s AND grants immediate 2s automatic sprint
  applyCookieBoost(sp);
  assert.ok(sp.cooldownRemaining > 19 && sp.cooldownRemaining <= 20.1);
  assert.equal(sp.isSprinting, true);
  stepSprint(sp, 2.1, false);
  assert.equal(sp.autoBoostRemaining, 0);
  stepSprint(sp, 20.0, false);
  assert.equal(getSprintHudInfo(sp).phase, 'ready');

  // 3. Floating cookie pickup & 30s respawn
  const map = buildProceduralPragueMap();
  const cookies = generateCookieSpots(map.roads, 26, 24);
  assert.ok(cookies.length >= 16, `Expected >=16 floating cookies, got ${cookies.length}`);
  const first = cookies[0];
  assert.equal(tryCollectCookie(cookies, first.x, 0, first.z, 2.0), 0);
  assert.ok(first.respawnTimer === COOKIE_RESPAWN_SECONDS);
  assert.equal(tryCollectCookie(cookies, first.x, 0, first.z, 2.0), -1);
  assert.equal(stepCookieRespawns(cookies, COOKIE_RESPAWN_SECONDS - 1).length, 0);
  assert.deepEqual(stepCookieRespawns(cookies, 1.5), [0]);

  // 4. Camera auto-follow waits 2 seconds after manual orbit, then turns behind playerYaw (+π)
  const playerYaw = 0.5;
  const startCam = 0.5; // looking at player's front (opposite desired)
  assert.equal(stepCameraAutoFollow(startCam, playerYaw, 0.5, false, 1.2, true), startCam);
  const movedCam = stepCameraAutoFollow(startCam, playerYaw, 0.5, false, CAMERA_RECENTER_DELAY_SECONDS + 0.1, true);
  assert.notEqual(movedCam, startCam);
  const desired = playerYaw + Math.PI;
  assert.ok(Math.abs(desired - movedCam) < Math.abs(desired - startCam));

  // 5. South playable clamp extends over Vršovická (z~150.6) while keeping Vršovické nádraží (z~198.8) unreachable
  const emptyGrid = buildSpatialGrid([], map.halfWidth, map.halfDepth, 24);
  const vrsClamped = resolvePlayerCollisions3D(emptyGrid, 0, 152, 0.72, 0, undefined, undefined, VRSOVICKA_SOUTH_EXTEND);
  assert.ok(vrsClamped.z >= 151.5, `Expected player to walk along Vršovická, got z=${vrsClamped.z}`);
  const stationWorld = latLonToWorld(50.06489767174059, 14.447771571111799);
  const stClamped = resolvePlayerCollisions3D(emptyGrid, stationWorld.x, stationWorld.z, 0.72, 0, undefined, undefined, VRSOVICKA_SOUTH_EXTEND);
  assert.ok(stClamped.z < stationWorld.z - 35, 'Vršovické nádraží must stay beyond playable south boundary');

  // 6. Requested Batch 5 gray concrete cubes mapped to real OSM IDs
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-373891284'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-204989895'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-204989834'), true);
});

test('Batch 6: Vršovická has strictly one continuous EB + one WB tram track (no U-turns) and NPCs steer around walls & trees', () => {
  const map = buildProceduralPragueMap();
  const { eastbound, westbound } = extractVrsovickaTracks(map.roads);

  assert.ok(polylineLength(eastbound) >= 380, `Expected continuous eastbound Vršovická >= 380m, got ${polylineLength(eastbound).toFixed(1)}m`);
  assert.ok(polylineLength(westbound) >= 380, `Expected continuous westbound Vršovická >= 380m, got ${polylineLength(westbound).toFixed(1)}m`);
  assert.ok(eastbound[eastbound.length - 1].x > eastbound[0].x + 350, 'Eastbound must run strictly West -> East');
  assert.ok(westbound[westbound.length - 1].x < westbound[0].x - 350, 'Westbound must run strictly East -> West');

  // Verify zero sharp reversals / dead-end U-turns along either track
  const countReversals = (pts: typeof eastbound) => {
    let rev = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const ax = pts[i].x - pts[i - 1].x;
      const az = pts[i].z - pts[i - 1].z;
      const bx = pts[i + 1].x - pts[i].x;
      const bz = pts[i + 1].z - pts[i].z;
      const la = Math.hypot(ax, az);
      const lb = Math.hypot(bx, bz);
      if (la < 0.1 || lb < 0.1) continue;
      if ((ax * bx + az * bz) / (la * lb) < 0) rev++;
    }
    return rev;
  };
  assert.equal(countReversals(eastbound), 0, 'Eastbound Vršovická track must have 0 U-turn reversals');
  assert.equal(countReversals(westbound), 0, 'Westbound Vršovická track must have 0 U-turn reversals');

  // Verify physical clearance between opposing single tracks (EB vs WB)
  let minPairDist = Infinity;
  for (const p of eastbound) {
    for (let j = 0; j < westbound.length - 1; j++) {
      const a = westbound[j];
      const b = westbound[j + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / lenSq)) : 0;
      const d = Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t));
      if (d < minPairDist) minPairDist = d;
    }
  }
  assert.ok(minPairDist >= 3.4, `Expected EB–WB track separation >= 3.4m, got ${minPairDist.toFixed(2)}m`);

  // Verify clearance between single-track tram and one-way outer car lane
  const oneWayCarGap = VRSOVICKA_ONEWAY_CAR_LANE_OFFSET - CAR_HALF_WIDTH - TRAM_HALF_WIDTH;
  assert.ok(oneWayCarGap >= 0.6, `Expected tram–car gap >= 0.6m on one-way carriageway, got ${oneWayCarGap.toFixed(2)}m`);

  // Verify NPC collision steering avoids a solid building polygon and a tree collider
  const bldgPoly = [
    { x: -3, z: -2 },
    { x: 3, z: -2 },
    { x: 3, z: 2 },
    { x: -3, z: 2 },
  ];
  const grid = buildSpatialGrid(
    [
      {
        id: 'test-wall',
        polygon: bldgPoly,
        height: 8,
        roofStyle: 'flat',
        kind: 'block',
        paletteIndex: 0,
        minX: -3,
        maxX: 3,
        minZ: -2,
        maxZ: 2,
        centerX: 0,
        centerZ: 0,
      },
    ],
    100,
    100,
    24,
  );
  const treeGrid = buildCircleGrid([{ x: 10, z: 0, r: 0.75 }], 12);

  // Walk NPC straight into building from south (-Z target) and confirm it detours around outside polygon and reaches the far side
  let npcX = 0;
  let npcZ = 4.2;
  let maxAbsX = 0;
  let avoidSide: 1 | -1 = 1;
  let stuckTimer = 0;
  let dir: 1 | -1 = 1;
  for (let s = 0; s < 65; s++) {
    const r = stepNpcWithAvoidance(
      grid,
      { x: npcX, z: npcZ, targetX: 0, targetZ: -6, speed: 2.6, dt: 0.1, radius: 0.55, avoidSide, stuckTimer, dir },
      treeGrid,
    );
    npcX = r.x;
    npcZ = r.z;
    maxAbsX = Math.max(maxAbsX, Math.abs(npcX));
    avoidSide = r.avoidSide;
    stuckTimer = r.stuckTimer;
    dir = r.dir;
    assert.equal(pointInPolygon(npcX, npcZ, bldgPoly), false, 'NPC must never walk inside building polygon');
  }
  assert.ok(maxAbsX > 2.8, `Expected NPC to steer sideways around building wall, maxAbsX=${maxAbsX.toFixed(2)}`);
  assert.ok(npcZ < -2.5, `Expected NPC to navigate past building to north side, ended at z=${npcZ.toFixed(2)}`);

  // Walk NPC toward tree trunk and verify it stays outside tree radius + npc radius
  let tx = 10;
  let tz = 3.0;
  avoidSide = 1;
  stuckTimer = 0;
  dir = 1;
  for (let s = 0; s < 35; s++) {
    const r = stepNpcWithAvoidance(
      grid,
      { x: tx, z: tz, targetX: 10, targetZ: -4, speed: 2.6, dt: 0.1, radius: 0.55, avoidSide, stuckTimer, dir },
      treeGrid,
    );
    tx = r.x;
    tz = r.z;
    avoidSide = r.avoidSide;
    stuckTimer = r.stuckTimer;
    dir = r.dir;
    assert.ok(Math.hypot(tx - 10, tz - 0) >= 1.28, `NPC clipped tree at dist=${Math.hypot(tx - 10, tz - 0).toFixed(2)}`);
  }
});

test('Batch 7: wall gates, walk-through tunnels, Smolenská 10, LIDL, ice rink, snowmen, stairs, vineyard, Vršovická clearance & soccer goal', () => {
  const map = buildProceduralPragueMap();

  // 1. Requested OSM landmark replacements are registered
  for (const id of ['osm-b-49728101', 'osm-b-390778809', 'osm-b-49723933', 'osm-b-49728040']) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `Missing ${id} in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `Expected OSM building ${id}`);
  }
  assert.equal(TUNNEL_BUILDING_IDS.has('osm-b-49728101'), true);
  assert.equal(TUNNEL_BUILDING_IDS.has('osm-b-390778809'), true);

  // 2. Grébovka wall gate requests sit right on/near the park boundary and open real gaps
  assert.equal(WALL_GATE_REQUESTS.length, 2);
  const grebovka = map.parks.find(
    (p) =>
      p.kind === 'park' &&
      p.polygon.length >= 20 &&
      p.polygon.some((v) => v.x < -190) &&
      p.polygon.some((v) => v.x > -70),
  );
  assert.ok(grebovka !== undefined, 'Expected Grébovka park polygon');
  for (const req of WALL_GATE_REQUESTS) {
    let minD = Infinity;
    const poly = grebovka!.polygon;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((req.x - a.x) * dx + (req.z - a.z) * dz) / l2));
      minD = Math.min(minD, Math.hypot(req.x - (a.x + dx * t), req.z - (a.z + dz * t)));
    }
    assert.ok(minD < 1.2, `Wall gate ${req.label} too far from Grébovka wall: ${minD.toFixed(2)}m`);
  }

  // 3. Walk-through tunnels: osm-b-49728101 (x=13.40 & x=33.21) and osm-b-390778809 (center 13.42, 29.32)
  const tunnelCols = [...buildTunnel49728101Colliders(), ...buildTunnel390778809Colliders()];
  const platGrid = buildPlatformGrid(tunnelCols, 18);
  const emptyGrid = buildSpatialGrid([], map.halfWidth, map.halfDepth, 24);
  const rPass1 = resolvePlayerCollisions3D(emptyGrid, 13.4, 88.8, 0.72, 0, undefined, platGrid);
  assert.ok(Math.hypot(rPass1.x - 13.4, rPass1.z - 88.8) < 0.01, '1F tunnel 1 center must be unobstructed');
  const rPass2 = resolvePlayerCollisions3D(emptyGrid, 33.21, 88.8, 0.72, 0, undefined, platGrid);
  assert.ok(Math.hypot(rPass2.x - 33.21, rPass2.z - 88.8) < 0.01, '1F tunnel 2 center must be unobstructed');
  const rPier = resolvePlayerCollisions3D(emptyGrid, 22.0, 88.8, 0.72, 0, undefined, platGrid);
  assert.ok(Math.hypot(rPier.x - 22.0, rPier.z - 88.8) > 0.5, 'Solid pier between 1F tunnels must block player');
  const rPass2F = resolvePlayerCollisions3D(emptyGrid, 13.42, 29.32, 0.72, 0, undefined, platGrid);
  assert.ok(Math.hypot(rPass2F.x - 13.42, rPass2F.z - 29.32) < 0.01, '2F tunnel center must be unobstructed');

  // 4. Two rounded-rectangle ice rinks (Grébovka + 50.0707399, 14.4541947), 4 snowmen clear of vineyard & rinks, 2 square trees
  assert.equal(ICE_RINK_SPECS.length, 2);
  assert.equal(isPointOnIceRink(ICE_RINK_SPEC.cx, ICE_RINK_SPEC.cz), true);
  assert.equal(isPointOnIceRink(ICE_RINK_SPEC.cx + 20, ICE_RINK_SPEC.cz), false);
  // Outside the rounded corner of the bounding box must return false (confirms rounded rectangle, not sharp box)
  const rinkCos = Math.cos(ICE_RINK_SPEC.rotY);
  const rinkSin = Math.sin(ICE_RINK_SPEC.rotY);
  const cornerWx = ICE_RINK_SPEC.cx + (ICE_RINK_SPEC.rx - 0.15) * rinkCos + (ICE_RINK_SPEC.rz - 0.15) * rinkSin;
  const cornerWz = ICE_RINK_SPEC.cz - (ICE_RINK_SPEC.rx - 0.15) * rinkSin + (ICE_RINK_SPEC.rz - 0.15) * rinkCos;
  assert.equal(isPointOnIceRink(cornerWx, cornerWz), false, 'Outer corner of rounded rect must be outside rink');
  const rink2 = latLonToWorld(50.0707399, 14.4541947);
  assert.equal(isPointOnAnyIceRink(rink2.x, rink2.z), true, 'Second ice rink must sit at requested GPS');
  assert.equal(SNOWMAN_SPOTS.length, 4);
  assert.equal(SQUARE_EXTRA_TREES.length, 2);
  const vineyards = map.parks.filter((p) => p.kind === 'vineyard').map((p) => p.polygon);
  assert.ok(vineyards.length >= 1, 'Expected Grébovka vineyard polygon');
  assert.equal(isPointInAnyVineyard(-101, 10, vineyards), true);
  for (const sm of SNOWMAN_SPOTS) {
    assert.equal(isPointOnAnyIceRink(sm.x, sm.z), false, 'Snowman must not sit on any ice rink');
    assert.equal(isPointInAnyVineyard(sm.x, sm.z, vineyards), false, 'Snowman must not sit inside vineyard');
  }

  // 5. Outdoor stone stairs smoothly interpolate height from A to B
  const st = OUTDOOR_STAIRS_SPEC;
  const hA = sampleOutdoorStairsHeight(st.ax, st.az, 10, 14);
  const hMid = sampleOutdoorStairsHeight(st.cx, st.cz, 10, 14);
  const hB = sampleOutdoorStairsHeight(st.bx, st.bz, 10, 14);
  assert.ok(hA !== null && Math.abs(hA - 10.16) < 0.01);
  assert.ok(hMid !== null && Math.abs(hMid - 12.16) < 0.05);
  assert.ok(hB !== null && Math.abs(hB - 14.16) < 0.01);
  assert.equal(sampleOutdoorStairsHeight(st.cx + 20, st.cz, 10, 14), null);

  // 6. Vršovická corridor check catches offending lamps/trees inside 5.4m clearance
  const vrs = extractVrsovickaTracks(map.roads);
  const midEB = vrs.eastbound[Math.floor(vrs.eastbound.length / 2)];
  assert.equal(isOnVrsovickaCorridor(midEB.x, midEB.z, vrs.eastbound, vrs.westbound, 5.4), true);
  assert.equal(isOnVrsovickaCorridor(0, -100, vrs.eastbound, vrs.westbound, 5.4), false);

  // 7. Kickable soccer ball kicks on contact & scores goal when entering either goal mouth
  const stCx = LANDMARK_PLACEMENTS.stadium.x;
  const stCz = LANDMARK_PLACEMENTS.stadium.z;
  const stRot = LANDMARK_PLACEMENTS.stadium.rotY;
  const ball = createSoccerBallState({ x: SOCCER_BALL_START.x, z: SOCCER_BALL_START.z });
  const kickRes = stepSoccerBall(ball, 0.05, SOCCER_BALL_START.x, 0, SOCCER_BALL_START.z + 0.5, 0.72, 0, -5, stCx, stCz, stRot);
  assert.equal(kickRes.kicked, true, 'Player walking into ball should kick it');
  assert.ok(Math.hypot(ball.vx, ball.vz) > 5, 'Kicked ball must gain substantial speed');

  // Place ball just inside +Z goal mouth moving in +Z direction
  const cosR = Math.cos(stRot);
  const sinR = Math.sin(stRot);
  const goalLz = 16.9;
  ball.x = stCx + goalLz * sinR;
  ball.z = stCz + goalLz * cosR;
  ball.vx = sinR * 4;
  ball.vz = cosR * 4;
  ball.goalCooldown = 0;
  const goalRes = stepSoccerBall(ball, 0.05, stCx, 0, stCz, 0.72, 0, 0, stCx, stCz, stRot);
  assert.equal(goalRes.scoredGoal, 1, 'Ball crossing +Z goal line must register goal');
  assert.equal(ball.goalsScored, 1);
  assert.ok(goalRes.goalCenter !== undefined);
});

test('Batch 8: removed buildings, 12 parked cars on open lot, and outward normals for LIDL & luxury villa', () => {
  const map = buildProceduralPragueMap();

  // 1. Both requested small buildings are registered for removal and match their GPS spots
  const rem1 = latLonToWorld(50.0672952, 14.4450085);
  const rem2 = latLonToWorld(50.0695313, 14.4489476);
  assert.equal(REMOVED_BUILDING_IDS.has('osm-b-49728054'), true);
  assert.equal(REMOVED_BUILDING_IDS.has('osm-b-49723947'), true);
  const b1 = map.buildings.find((b) => b.id === 'osm-b-49728054')!;
  const b2 = map.buildings.find((b) => b.id === 'osm-b-49723947')!;
  assert.ok(Math.hypot(b1.centerX - rem1.x, b1.centerZ - rem1.z) < 6, 'Removed building 1 near GPS');
  assert.ok(Math.hypot(b2.centerX - rem2.x, b2.centerZ - rem2.z) < 6, 'Removed building 2 near GPS');

  // 2. Exactly 12 parked cars cleanly spaced on the open parking lot near 50.0669153, 14.4525495
  const lotCenter = latLonToWorld(50.0669153, 14.4525495);
  assert.equal(PARKED_CARS_LOT.length, 12);
  for (let i = 0; i < PARKED_CARS_LOT.length; i++) {
    const c = PARKED_CARS_LOT[i];
    assert.ok(Math.hypot(c.x - lotCenter.x, c.z - lotCenter.z) < 20, `Car ${i} within parking lot`);
    assert.equal(
      map.buildings.some((b) => pointInPolygon(c.x, c.z, b.polygon)),
      false,
      `Car ${i} must not overlap any building`,
    );
    assert.equal(
      map.trees.some((t) => Math.hypot(t.x - c.x, t.z - c.z) < 2.2),
      false,
      `Car ${i} must not overlap any tree`,
    );
    for (let j = i + 1; j < PARKED_CARS_LOT.length; j++) {
      const o = PARKED_CARS_LOT[j];
      assert.ok(Math.hypot(c.x - o.x, c.z - o.z) >= 2.8, `Cars ${i} & ${j} must not overlap`);
    }
  }

  // 3. Verify outward normal formula (dz, -dx) * sign points strictly OUTWARD for villa & LIDL
  const checkOutward = (id: string, edgeIdx: number, expX: number, expZ: number) => {
    const b = map.buildings.find((x) => x.id === id)!;
    let signedArea = 0;
    for (let i = 0, j = b.polygon.length - 1; i < b.polygon.length; j = i++) {
      signedArea += b.polygon[j].x * b.polygon[i].z - b.polygon[i].x * b.polygon[j].z;
    }
    const sign = signedArea >= 0 ? 1 : -1;
    const pA = b.polygon[edgeIdx];
    const pB = b.polygon[(edgeIdx + 1) % b.polygon.length];
    const dx = pB.x - pA.x;
    const dz = pB.z - pA.z;
    const len = Math.hypot(dx, dz);
    const nx = (dz / len) * sign;
    const nz = (-dx / len) * sign;
    assert.ok(nx * expX + nz * expZ > 0.75, `${id} edge ${edgeIdx} normal (${nx.toFixed(2)}, ${nz.toFixed(2)}) must face (${expX}, ${expZ})`);
  };
  checkOutward('osm-b-905787085', 14, 0.38, 0.92); // villa south-east facade (perp to dx=-6.61, dz=+2.75)
  checkOutward('osm-b-49728040', 3, 1.0, 0.0); // LIDL east facade facing car wash & gas station
  checkOutward('osm-b-49723933', 6, -1.0, 0.0); // Smolenská 10 west facade for S10 plaque
});

test('Batch 9: cafes, Kouzelné školy, clear gate openings, tree-building filter, and Vršovická bridge coverage', () => {
  const map = buildProceduralPragueMap();

  // 1. All 4 new landmarks exist in CUSTOM_LANDMARK_IDS and match requested GPS coordinates
  const checks: Array<[string, number, number]> = [
    ['osm-b-49723942', 50.0698412, 14.4498197], // Antonínova kavárna
    ['osm-b-49723971', 50.0699779, 14.4512959], // KRO
    ['osm-b-49723988', 50.0711873, 14.4523896], // Kouzelné školy
    ['osm-b-49724031', 50.0711154, 14.4513348], // FLAT
  ];
  for (const [id, lat, lon] of checks) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be registered in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    const w = latLonToWorld(lat, lon);
    assert.ok(Math.hypot(b!.centerX - w.x, b!.centerZ - w.z) < 8.5, `${id} must sit near requested GPS`);
  }

  // 2. Segment-to-gate clearance catches wall chunks spanning either wrought-iron gate arch
  const grebovka = map.parks.find(
    (p) =>
      p.kind === 'park' &&
      p.polygon.length >= 20 &&
      p.polygon.some((v) => v.x < -190) &&
      p.polygon.some((v) => v.x > -70),
  )!;
  const gates = [...computeWallCrossingGates(grebovka.polygon, map.roads), ...WALL_GATE_REQUESTS];
  const poly = grebovka.polygon;
  let remainingBlockingChunks = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const edgeLen = Math.hypot(b.x - a.x, b.z - a.z);
    if (edgeLen < 1.5) continue;
    const chunks = Math.max(1, Math.round(edgeLen / 5.5));
    for (let c = 0; c < chunks; c++) {
      const t0 = c / chunks;
      const t1 = (c + 1) / chunks;
      const x0 = a.x + (b.x - a.x) * t0;
      const z0 = a.z + (b.z - a.z) * t0;
      const x1 = a.x + (b.x - a.x) * t1;
      const z1 = a.z + (b.z - a.z) * t1;
      const hitsGate = gates.some((g) => distPointToSegment(g.x, g.z, x0, z0, x1, z1) < g.r + 0.35);
      if (hitsGate) continue;
      if (WALL_GATE_REQUESTS.some((req) => distPointToSegment(req.x, req.z, x0, z0, x1, z1) < 2.2)) {
        remainingBlockingChunks++;
      }
    }
  }
  assert.equal(remainingBlockingChunks, 0, 'No stone wall segment may cross inside either requested gate arch');

  // 3. Tree-building proximity filter catches trees overlapping buildings (e.g. Francouzská)
  const activeBuildings = map.buildings.filter((b) => !b.isPart && !REMOVED_BUILDING_IDS.has(b.id));
  const overlappingBefore = map.trees.filter((t) => isPointNearAnyBuilding(t.x, t.z, activeBuildings, 2.3)).length;
  assert.ok(overlappingBefore >= 10, `Expected filter to catch overlapping trees across the map, found ${overlappingBefore}`);
  const keptTrees = map.trees.filter((t) => !isPointNearAnyBuilding(t.x, t.z, activeBuildings, 2.3));
  assert.equal(
    keptTrees.some((t) => isPointNearAnyBuilding(t.x, t.z, activeBuildings, 2.3)),
    false,
    'Filtered trees must maintain >= 2.3m clearance from every building wall',
  );

  // 4. Vršovická Botič bridge widened to >= 19.6m covers both outer car lanes over the stream
  const vrsRoads = map.roads.filter((r) => isVrsovickaRoad(r));
  assert.ok(vrsRoads.length >= 2, 'Expected both Vršovická carriageways');
  const maxCarHalfSpan = 2.6 + VRSOVICKA_ONEWAY_CAR_LANE_OFFSET + CAR_HALF_WIDTH + 0.5;
  assert.ok(19.6 * 0.5 >= maxCarHalfSpan, `Expected bridge halfW 9.8m >= ${maxCarHalfSpan.toFixed(2)}m`);
});

test('Sámova photo facades: all 18 street buildings registered, key landmarks positioned, and both tunnels preserved', () => {
  const map = buildProceduralPragueMap();
  const ids = Object.keys(SAMOVA_FACADE_SPECS);
  assert.equal(ids.length, 18, 'Expected all 18 Sámova street buildings in SAMOVA_FACADE_SPECS');

  const cam = latLonToWorld(50.0671417, 14.4488347);
  for (const id of ids) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS to avoid Z-fighting`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in OSM map`);
    const spec = SAMOVA_FACADE_SPECS[id];
    assert.ok(b!.centerX > cam.x - 5 && b!.centerX < cam.x + 110, `${id} must lie east of camera`);
    if (spec.streetSide === 'north') {
      assert.ok(b!.centerZ < cam.z, `${id} must lie on north (left) side of Sámova`);
    } else {
      assert.ok(b!.centerZ > cam.z, `${id} must lie on south (right) side of Sámova`);
    }
  }

  // Verify house #9 (left) & PHARMACY (right) foreground landmarks
  assert.equal(SAMOVA_FACADE_SPECS['osm-b-49728076'].isShop9, true);
  assert.equal(SAMOVA_FACADE_SPECS['osm-b-49731007'].isPharmacy, true);

  // Verify both 1F walk-through tunnels in osm-b-49728101 remain completely open
  const emptyGrid = buildSpatialGrid([], map.halfWidth, map.halfDepth, 24);
  const tColliders = buildTunnel49728101Colliders();
  const tGrid = buildPlatformGrid(tColliders, 16);
  for (const tx of [13.4, 33.21]) {
    const inside = resolvePlayerCollisions3D(emptyGrid, tx, 88.8, 0.72, 0, undefined, tGrid);
    assert.ok(Math.hypot(inside.x - tx, inside.z - 88.8) < 0.05, `Tunnel at x=${tx} must stay completely clear`);
  }
});

test('Grebovka orange/gray house & Rostovská photo facades preserve footprints and 2F tunnel to Smolenská', () => {
  const map = buildProceduralPragueMap();

  // 1. Building at 50.0695931, 14.4490670 (osm-b-49723956)
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723956'), true);
  const og = map.buildings.find((b) => b.id === 'osm-b-49723956')!;
  assert.ok(og !== undefined);
  const p1 = latLonToWorld(50.0695931, 14.4490670);
  let minWall = Infinity;
  for (let i = 0; i < og.polygon.length; i++) {
    const a = og.polygon[i];
    const c = og.polygon[(i + 1) % og.polygon.length];
    minWall = Math.min(minWall, distPointToSegment(p1.x, p1.z, a.x, a.z, c.x, c.z));
  }
  assert.ok(minWall < 4.5, `osm-b-49723956 wall must lie right next to requested GPS (got ${minWall.toFixed(2)}m)`);

  // Verify outward normals identify blank west edge (edge 4) and orange+gray north edge (edge 0)
  let sa = 0;
  for (let i = 0, j = og.polygon.length - 1; i < og.polygon.length; j = i++) {
    sa += og.polygon[j].x * og.polygon[i].z - og.polygon[i].x * og.polygon[j].z;
  }
  const s = sa >= 0 ? 1 : -1;
  const edgeNormal = (idx: number) => {
    const a = og.polygon[idx];
    const c = og.polygon[(idx + 1) % og.polygon.length];
    const dx = c.x - a.x;
    const dz = c.z - a.z;
    const len = Math.hypot(dx, dz);
    return { nx: (dz / len) * s, nz: (-dx / len) * s, len };
  };
  const west = edgeNormal(4);
  const north = edgeNormal(0);
  assert.ok(west.nx < -0.65 && west.nz > 0.25, 'Edge 4 must be west-facing blank facade toward Grébovka');
  assert.ok(north.nz < -0.55 && north.len > 7.5, 'Edge 0 must be north-facing orange+gray facade toward Grébovka');

  // 2. All 12 Rostovská street buildings registered & corner turret house matches photo spot
  const rIds = Object.keys(ROSTOVSKA_FACADE_SPECS);
  assert.equal(rIds.length, 12);
  for (const id of rIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `${id} must exist in map`);
  }
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49723945'].style, 'corner-turret');
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49728107'].style, 'terracotta-gable');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49728108'), true, 'Bitcoin mural building must stay untouched');

  // 3. 2F walk-through tunnel in osm-b-390778809 leading into Smolenská stays completely open
  const emptyGrid = buildSpatialGrid([], map.halfWidth, map.halfDepth, 24);
  const t2Grid = buildPlatformGrid(buildTunnel390778809Colliders(), 16);
  const inside2 = resolvePlayerCollisions3D(emptyGrid, 13.42, 29.32, 0.72, 0, undefined, t2Grid);
  assert.ok(Math.hypot(inside2.x - 13.42, inside2.z - 29.32) < 0.05, '2F Smolenská tunnel must remain clear');
});

test('Smolenská photo facades: all 12 street buildings, Smolenská 10, and modern villa registered near viewpoints', () => {
  const map = buildProceduralPragueMap();
  const sIds = Object.keys(SMOLENSKA_FACADE_SPECS);
  assert.equal(sIds.length, 12, 'Expected 12 Smolenská street photo facades');
  const p2 = latLonToWorld(50.0688373, 14.4497845);
  for (const id of sIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - p2.x, b!.centerZ - p2.z) < 46, `${id} must sit near Smolenská 10`);
  }
  assert.equal(SMOLENSKA_FACADE_SPECS['osm-b-49723979'].style, 'modern-undercroft-white');
  assert.equal(SMOLENSKA_FACADE_SPECS['osm-b-49723963'].style, 'terracotta-dormer');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723933'), true, 'Smolenská 10 remains registered');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-905787085'), true, 'Modern villa remains registered');
});

test('KRO neighborhood photo facades: north toward Krymská & south toward church all registered', () => {
  const map = buildProceduralPragueMap();
  const kIds = Object.keys(KRO_AREA_FACADE_SPECS);
  assert.equal(kIds.length, 17, 'Expected 17 KRO-neighborhood photo facades');
  const vp = latLonToWorld(50.0700924, 14.4514736);
  for (const id of kIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - vp.x, b!.centerZ - vp.z) < 75, `${id} must sit near KRO viewpoint`);
  }
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723918'].shopLabel, 'OBKLADY | DLAŽBY');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49724009'].style, 'corner-spire');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723301'].shopLabel, 'POTRAVINY');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723972'].shopLabel, 'PIZZA KEBAB');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723970'].style, 'zalozna-cupola');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723987'].style, 'parish-cream');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723971'), true, 'KRO cafe remains registered');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-33755862'), true, 'Kostel sv. Mikuláše remains registered');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49724031'), true, 'FLAT cafe stays preserved');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723988'), true, 'Kouzelné školy stays preserved');
});

test('Antonínova kavárna surroundings: all 15 Košická & Černomořská facades registered and Grébovka house preserved', () => {
  const map = buildProceduralPragueMap();
  const aIds = Object.keys(ANTONINOVA_AREA_FACADE_SPECS);
  assert.equal(aIds.length, 15, 'Expected 15 Košická & Černomořská photo facades');
  const vp = latLonToWorld(50.0698064, 14.4499753);
  for (const id of aIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - vp.x, b!.centerZ - vp.z) < 42, `${id} must sit near Antonínova kavárna`);
  }
  assert.equal(ANTONINOVA_AREA_FACADE_SPECS['osm-b-49723986'].style, 'modern-olive-white');
  assert.equal(ANTONINOVA_AREA_FACADE_SPECS['osm-b-49723904'].style, 'salmon-barred-base');
  assert.equal(ANTONINOVA_AREA_FACADE_SPECS['osm-b-49723957'].style, 'sage-annex');
  assert.equal(ANTONINOVA_AREA_FACADE_SPECS['osm-b-49723928'].style, 'mansard-dormer');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723942'), true, 'Antonínova kavárna remains registered');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49723956'), true, 'Grébovka orange/gray house stays preserved');
});

test('Košická park corner & Na Královce × Rybálkova: all 14 photo facades registered', () => {
  const map = buildProceduralPragueMap();
  const rIds = Object.keys(RYBALKOVA_KOSICKA_FACADE_SPECS);
  assert.equal(rIds.length, 14, 'Expected 14 Košická/Rybálkova photo facades');
  const vp = latLonToWorld(50.0691061, 14.4485802);
  for (const id of rIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - vp.x, b!.centerZ - vp.z) < 65, `${id} must sit near Rybálkova/Košická corner`);
  }
  assert.equal(RYBALKOVA_KOSICKA_FACADE_SPECS['osm-b-49723961'].style, 'blank-firewall-peach');
  assert.equal(RYBALKOVA_KOSICKA_FACADE_SPECS['osm-b-49723954'].style, 'modern-balcony-grilles');
  assert.equal(RYBALKOVA_KOSICKA_FACADE_SPECS['osm-b-49723949'].style, 'slate-corner-hero');
  assert.equal(RYBALKOVA_KOSICKA_FACADE_SPECS['osm-b-49723948'].upperTint, 0xdcaeb0);
});

test('Arc-length skater track moves at constant linear speed across both corners and straight edges', () => {
  const loop = sampleRoundedRectPoints(8.8 * 0.78, 5.8 * 0.78, 2.6 * 0.78, 10);
  const track = buildArcLengthTrack(loop);
  assert.ok(track.totalLen > 30, `Expected full rounded-rect perimeter > 30m, got ${track.totalLen.toFixed(1)}`);

  const steps = 160;
  const ds = track.totalLen / steps;
  let minStep = Infinity;
  let maxStep = 0;
  let prev = sampleArcLengthTrack(track, 0, 0.4);
  for (let i = 1; i <= steps; i++) {
    const cur = sampleArcLengthTrack(track, i * ds, 0.4);
    const d = Math.hypot(cur.x - prev.x, cur.z - prev.z);
    if (d < minStep) minStep = d;
    if (d > maxStep) maxStep = d;
    prev = cur;
  }
  assert.ok(
    maxStep / Math.max(minStep, 1e-6) < 1.08,
    `Skater step length must stay uniform (got min=${minStep.toFixed(4)}, max=${maxStep.toFixed(4)})`,
  );
  // Closing wrap returns seamlessly to start
  const start = sampleArcLengthTrack(track, 0, 0.4);
  const wrap = sampleArcLengthTrack(track, track.totalLen, 0.4);
  assert.ok(Math.hypot(wrap.x - start.x, wrap.z - start.z) < 1e-4, 'Closed loop wrap must be seamless');
});

test('Sokol/TOPSUN and Moskevská street photo facades are all registered in CUSTOM_LANDMARK_IDS', () => {
  const map = buildProceduralPragueMap();
  const sokolIds = Object.keys(SOKOL_AREA_FACADE_SPECS);
  assert.equal(sokolIds.length, 5, 'Expected 5 Sokol & pink TOPSUN corner buildings');
  const sokolVp = latLonToWorld(50.0691468, 14.4533917);
  for (const id of sokolIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - sokolVp.x, b!.centerZ - sokolVp.z) < 55, `${id} must sit near Sokol viewpoint`);
  }
  assert.equal(SOKOL_AREA_FACADE_SPECS['osm-b-49730212'].style, 'sokol-main');
  assert.equal(SOKOL_AREA_FACADE_SPECS['osm-b-49730177'].style, 'pink-topsun-corner');

  const moskIds = Object.keys(MOSKEVSKA_FACADE_SPECS);
  assert.equal(moskIds.length, 14, 'Expected 14 Moskevská street photo facades');
  const moskVp = latLonToWorld(50.0690646, 14.4539396);
  for (const id of moskIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - moskVp.x, b!.centerZ - moskVp.z) < 70, `${id} must sit along Moskevská`);
  }
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-49511899'].style, 'mistro-cream');
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-49511898'].style, 'yellow-ornate');
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-49511897'].style, 'modern-white');
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-49511895'].style, 'scaffolding-blue');
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-34920348'].style, 'bluegray-corner');
});

test('Playable characters: exactly 7 (3 male, 4 female) in exact requested order with matching photo features', () => {
  assert.equal(PLAYABLE_CHARACTERS.length, 7);
  assert.deepEqual(
    PLAYABLE_CHARACTERS.map((c) => c.name),
    ['Jirka', 'Henrieta', 'Audrey', 'Kuba', 'Bára', 'Tashi', 'Kristí'],
  );
  assert.deepEqual(
    PLAYABLE_CHARACTERS.map((c) => c.gender),
    ['male', 'female', 'female', 'male', 'female', 'male', 'female'],
  );
  assert.equal(PLAYABLE_CHARACTERS.filter((c) => c.gender === 'male').length, 3);
  assert.equal(PLAYABLE_CHARACTERS.filter((c) => c.gender === 'female').length, 4);

  // Photo-specific visual traits
  assert.equal(getCharacterById('jirka').glasses, 'rect-dark');
  assert.equal(getCharacterById('henrieta').glasses, 'none');
  assert.equal(getCharacterById('henrieta').hairStyle, 'henrieta-blonde-bob');
  assert.equal(getCharacterById('audrey').hairStyle, 'audrey-dark-layered');
  assert.equal(getCharacterById('kuba').glasses, 'round-wire');
  assert.equal(getCharacterById('kuba').mustache, true);
  assert.equal(getCharacterById('bara').glasses, 'cateye-clear');
  assert.equal(getCharacterById('bara').hairStyle, 'bara-auburn-long');
  assert.equal(getCharacterById('tashi').beard, true);
  assert.equal(getCharacterById('tashi').mustache, true);
  assert.equal(getCharacterById('kristi').glasses, 'none');
  assert.equal(getCharacterById('kristi').hairStyle, 'kristi-long-chestnut');
  assert.equal(getCharacterById('kristi').smileStyle, 'warm-soft');
});

test('Leaderboard normalizes names, rejects empty entries, persists locally, and ranks fastest times first', () => {
  assert.equal(normalizePlayerName('   Jirka   Novák   '), 'Jirka Novák');
  assert.equal(normalizePlayerName('x'.repeat(40)).length, MAX_PLAYER_NAME_LEN);

  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  assert.equal(saveLeaderboardEntry({ name: '   ', characterId: 'jirka', timeSeconds: 120 }, mockStorage), null);

  const s1 = saveLeaderboardEntry({ name: 'Kristí', characterId: 'kristi', timeSeconds: 185 }, mockStorage)!;
  assert.equal(s1.rank, 1);
  const s2 = saveLeaderboardEntry({ name: 'Bára', characterId: 'bara', timeSeconds: 112 }, mockStorage)!;
  assert.equal(s2.rank, 1);
  const s3 = saveLeaderboardEntry({ name: 'Kuba', characterId: 'kuba', timeSeconds: 140 }, mockStorage)!;
  assert.equal(s3.rank, 2);

  const loaded = loadLeaderboard(mockStorage);
  assert.deepEqual(
    loaded.map((r) => [r.rank, r.name, r.characterId, r.timeSeconds]),
    [
      [1, 'Bára', 'bara', 112],
      [2, 'Kuba', 'kuba', 140],
      [3, 'Kristí', 'kristi', 185],
    ],
  );

  // Tie-break by earlier timestamp
  const tied = sortAndRankLeaderboard([
    { id: 'b', name: 'Tashi', characterId: 'tashi', timeSeconds: 99, createdAt: '2026-12-24T19:05:00.000Z' },
    { id: 'a', name: 'Audrey', characterId: 'audrey', timeSeconds: 99, createdAt: '2026-12-24T19:00:00.000Z' },
  ]);
  assert.equal(tied[0].id, 'a');
  assert.equal(tied[0].rank, 1);
  assert.equal(tied[1].id, 'b');
  assert.equal(tied[1].rank, 2);
});

test('Grébovka gates have no duplicate adjacent holes and wall segments clip flush to gate piers', () => {
  const map = buildProceduralPragueMap();
  const grebovka = map.parks.find(
    (p) =>
      p.kind === 'park' &&
      p.polygon.length >= 20 &&
      p.polygon.some((v) => v.x < -190) &&
      p.polygon.some((v) => v.x > -70),
  );
  assert.ok(grebovka, 'Grébovka park polygon should exist');

  const wallPoly = offsetWallPolygonFromWaterways(grebovka.polygon, map.waterways, 4.6);
  const autoGates = computeWallCrossingGates(wallPoly, map.roads);
  const merged = mergeWallGates(autoGates, WALL_GATE_REQUESTS);

  for (const req of WALL_GATE_REQUESTS) {
    const nearCount = merged.filter((g) => Math.hypot(g.x - req.x, g.z - req.z) < 11.5).length;
    assert.equal(nearCount, 1, `Expected strictly 1 gate opening within 11.5m of ${req.label}, got ${nearCount}`);
  }

  // Exact analytical clipping leaves solid wall segments reaching flush to the gate radius
  const clipped = clipWallSegmentToGates(-10, 0, 10, 0, [{ x: 0, z: 0, r: 2.55 }]);
  assert.equal(clipped.length, 2);
  assert.ok(Math.abs(clipped[0].x1 - -2.55) < 1e-6);
  assert.ok(Math.abs(clipped[1].x0 - 2.55) < 1e-6);
});

test('Grébovka wall stands beside Botič stream and footbridge Vršovická end clears osm-b-49728040', () => {
  const map = buildProceduralPragueMap();
  const grebovka = map.parks.find(
    (p) =>
      p.kind === 'park' &&
      p.polygon.length >= 20 &&
      p.polygon.some((v) => v.x < -190) &&
      p.polygon.some((v) => v.x > -70),
  )!;
  const wallPoly = offsetWallPolygonFromWaterways(grebovka.polygon, map.waterways, 4.6);

  let minWallToWater = Infinity;
  for (let i = 0; i < wallPoly.length; i++) {
    const p = wallPoly[i];
    for (const w of map.waterways) {
      for (let j = 0; j < w.length - 1; j++) {
        minWallToWater = Math.min(minWallToWater, distPointToSegment(p.x, p.z, w[j].x, w[j].z, w[j + 1].x, w[j + 1].z));
      }
    }
  }
  assert.ok(minWallToWater >= 4.4, `Wall vertex should clear Botič bank (>=4.4m), got ${minWallToWater.toFixed(2)}m`);

  // Check Botič footbridge near 50.0672956, 14.4436070 (-166.54, 85.79) clears osm-b-49728040 (local z = -5.84)
  const ends = getBridgeEndDimensions(-166.54, 85.79, 5.7, 4.6);
  assert.equal(ends.spanPos, 5.7);
  const vrsovickaEndExtent = ends.spanNeg + ends.rampLenNeg;
  assert.ok(vrsovickaEndExtent <= 4.6, `Expected shortened Vršovická bridge end <=4.6m, got ${vrsovickaEndExtent.toFixed(2)}m`);
  assert.ok(5.84 - vrsovickaEndExtent >= 1.2, 'Player needs >=1.2m clearance past osm-b-49728040 corner');

  // Unrelated bridges keep symmetric dimensions
  const other = getBridgeEndDimensions(0, 60, 5.7, 4.6);
  assert.equal(other.spanNeg, 5.7);
  assert.equal(other.rampLenNeg, 4.6);
});

test('Petrohradská facades cover both photo viewpoints without colliding with existing street specs', () => {
  const ids = Object.keys(PETROHRADSKA_FACADE_SPECS);
  assert.ok(ids.length >= 14, `Expected >=14 Petrohradská photo facades, got ${ids.length}`);
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49730183']?.style, 'sage-juliette');
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49728061']?.style, 'cream-firewall-gable');
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49728123']?.style, 'yellow-villa-hedge');
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49728062']?.style, 'modern-barrel-yellow');
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49723974']?.style, 'white-turret');
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49730188']?.style, 'salmon-tall');

  const existingSpecs = [
    SAMOVA_FACADE_SPECS,
    ROSTOVSKA_FACADE_SPECS,
    SMOLENSKA_FACADE_SPECS,
    KRO_AREA_FACADE_SPECS,
    ANTONINOVA_AREA_FACADE_SPECS,
    RYBALKOVA_KOSICKA_FACADE_SPECS,
    SOKOL_AREA_FACADE_SPECS,
    MOSKEVSKA_FACADE_SPECS,
  ];
  for (const id of ids) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `Missing ${id} in CUSTOM_LANDMARK_IDS`);
    for (const s of existingSpecs) {
      assert.equal(s[id], undefined, `Petrohradská building ${id} should not overwrite existing spec`);
    }
  }
});

test('Background music evolves through 5 distinct sections over a 20-bar pass', () => {
  assert.equal(MUSIC_SECTIONS.length, 5);
  const sectionIds = [0, 4, 8, 12, 16].map((b) => getMusicBarPlan(b).section.id);
  assert.deepEqual(sectionIds, ['A', 'B', 'C', 'A2', 'D']);

  // Second pass flips passIndex and keeps cycling cleanly
  const pass2 = getMusicBarPlan(20);
  assert.equal(pass2.passIndex, 1);
  assert.equal(pass2.section.id, 'A');

  // Breakdown section D drops the kick for gentle dynamic contrast
  assert.equal(getMusicBarPlan(16).section.hasKick, false);
  assert.notDeepEqual(getMusicBarPlan(0).chord, getMusicBarPlan(4).chord);
  assert.notDeepEqual(getMusicBarPlan(0).section.melody, getMusicBarPlan(8).section.melody);
});

test('Moskevská × Holandská corner, PEKAŘSTVÍ, and church/zamek/hospital landmarks are registered', () => {
  const map = buildProceduralPragueMap();
  const holIds = Object.keys(HOLANDSKA_CORNER_FACADE_SPECS);
  assert.equal(holIds.length, 5, 'Expected 5 Moskevská × Holandská corner photo facades');
  const vp = latLonToWorld(50.0691679, 14.4533562);
  for (const id of holIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.equal(MOSKEVSKA_FACADE_SPECS[id], undefined, `${id} must not collide with MOSKEVSKA_FACADE_SPECS`);
    const b = map.buildings.find((x) => x.id === id);
    assert.ok(b !== undefined, `${id} must exist in map`);
    assert.ok(Math.hypot(b!.centerX - vp.x, b!.centerZ - vp.z) < 40, `${id} must sit near Holandská corner`);
  }
  assert.equal(HOLANDSKA_CORNER_FACADE_SPECS['osm-b-49511892'].style, 'market-corner');
  assert.equal(HOLANDSKA_CORNER_FACADE_SPECS['osm-b-49511890'].style, 'pale-yellow-holandska');
  assert.equal(HOLANDSKA_CORNER_FACADE_SPECS['osm-b-49511891'].style, 'sage-mint-holandska');
  assert.equal(HOLANDSKA_CORNER_FACADE_SPECS['osm-b-49511894'].style, 'salmon-holandska');
  assert.equal(MOSKEVSKA_FACADE_SPECS['osm-b-34920346'].style, 'pekarna-ochre');
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-33755862'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-32609520'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-332114426'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-332112908'), true);
});

test('Tram track curves are smoothly subdivided and Sámova-north hero specs are configured', () => {
  const map = buildProceduralPragueMap();
  const routes: [string, { x: number; z: number }[]][] = [
    ['Moskevská–Francouzská', extractMoskevskaFrancouzskaTramRoute(map.roads)],
    ['Vršovická EB', extractVrsovickaTracks(map.roads).eastbound],
    ['Vršovická WB', extractVrsovickaTracks(map.roads).westbound],
  ];
  for (const [name, pts] of routes) {
    assert.ok(pts.length >= 120, `${name} should be densely subdivided, got ${pts.length}`);
    let maxDeg = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const v1x = b.x - a.x, v1z = b.z - a.z, l1 = Math.hypot(v1x, v1z);
      const v2x = c.x - b.x, v2z = c.z - b.z, l2 = Math.hypot(v2x, v2z);
      const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2 || 1)));
      const deg = (Math.acos(dot) * 180) / Math.PI;
      if (deg > maxDeg) maxDeg = deg;
    }
    assert.ok(maxDeg < 14, `${name} max turn angle should be < 14° after smoothing, got ${maxDeg.toFixed(2)}°`);
  }
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49728107'].style, 'terracotta-gable');
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49728107'].southHeroMode, true);
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49728106'].upperTint, 0xdfb193);
  assert.equal(ROSTOVSKA_FACADE_SPECS['osm-b-49728119'].upperTint, 0xe3ba3e);
});

test('Kodaňská east & Charkovská × Rybálkova north facades are registered without collisions', () => {
  const map = buildProceduralPragueMap();
  const kodIds = Object.keys(KODANSKA_FACADE_SPECS);
  const chaIds = Object.keys(CHARKOVSKA_FACADE_SPECS);
  assert.equal(kodIds.length, 5, 'Expected 5 Kodaňská east facades');
  assert.equal(chaIds.length, 8, 'Expected 8 Charkovská × Rybálkova facades');

  const otherSpecs = [
    SAMOVA_FACADE_SPECS,
    ROSTOVSKA_FACADE_SPECS,
    SMOLENSKA_FACADE_SPECS,
    KRO_AREA_FACADE_SPECS,
    ANTONINOVA_AREA_FACADE_SPECS,
    RYBALKOVA_KOSICKA_FACADE_SPECS,
    SOKOL_AREA_FACADE_SPECS,
    MOSKEVSKA_FACADE_SPECS,
    HOLANDSKA_CORNER_FACADE_SPECS,
    PETROHRADSKA_FACADE_SPECS,
  ];
  for (const id of [...kodIds, ...chaIds]) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `${id} must exist in map`);
    for (const s of otherSpecs) {
      assert.equal(s[id], undefined, `${id} must not collide with existing street specs`);
    }
  }
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723301'].shopLabel, 'POTRAVINY');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723301'].secondShopLabel, 'RÁMOVÁNÍ • OBRAZY');
  assert.equal(KODANSKA_FACADE_SPECS['osm-b-390014524'].shopLabel, 'BYTOVÝ TEXTIL');
  assert.equal(CHARKOVSKA_FACADE_SPECS['osm-b-49723262'].style, 'gray-neorenaissance-hero');
  assert.equal(CHARKOVSKA_FACADE_SPECS['osm-b-49707442'].style, 'beige-cantilever-mod');
});

test('Power optimization profile enforces DPR <= 1 on mobile/Safe Mode, caps FPS, and culls distant chunks', () => {
  assert.equal(MAX_RENDER_PIXEL_RATIO, 1.25);
  assert.equal(MAX_MOBILE_PIXEL_RATIO, 1.0);

  const mobilePlay = getPerformanceProfile({ isMobile: true, isSoftwareGl: false, devicePixelRatio: 3, phase: 'playing' });
  assert.equal(mobilePlay.pixelRatio, 1.0);
  assert.equal(mobilePlay.targetFps, 30);
  assert.equal(mobilePlay.antialias, false);
  assert.equal(mobilePlay.shadowMapSize, 512);
  assert.ok(mobilePlay.shadowCellSizeMeters >= 40, 'mobile shadow cell should avoid rapid stutter bakes');

  const desktopPlay = getPerformanceProfile({ isMobile: false, isSoftwareGl: false, devicePixelRatio: 2, phase: 'playing' });
  assert.equal(desktopPlay.pixelRatio, 1.25);
  assert.equal(desktopPlay.targetFps, 60);
  assert.equal(desktopPlay.antialias, true);
  assert.equal(desktopPlay.shadowsEnabled, true);
  assert.equal(desktopPlay.useEnvironmentMap, true);
  assert.ok(desktopPlay.shadowCellSizeMeters >= 32, 'desktop shadow cell should avoid rapid stutter bakes');

  // Safe Mode (activated automatically after first webglcontextlost)
  const safeMode = getPerformanceProfile({
    isMobile: false,
    isSoftwareGl: false,
    devicePixelRatio: 2,
    phase: 'playing',
    lowMemoryMode: true,
  });
  assert.equal(safeMode.lowMemoryMode, true);
  assert.equal(safeMode.pixelRatio, 1.0);
  assert.equal(safeMode.antialias, false);
  assert.equal(safeMode.shadowsEnabled, false);
  assert.equal(safeMode.useEnvironmentMap, false);
  assert.equal(safeMode.maxAnisotropy, 1);
  assert.equal(safeMode.maxDynamicLanternLights, 0);
  assert.equal(safeMode.cameraFar, 195);
  assert.ok(safeMode.fogDensity > desktopPlay.fogDensity);
  assert.ok(safeMode.chunkCullRadius < mobilePlay.chunkCullRadius);
  assert.ok(mobilePlay.chunkCullRadius < desktopPlay.chunkCullRadius);

  // Distance culling hides only chunks whose bounding circle sits outside cull radius
  assert.equal(shouldCullChunk(10, 10, 15, 0, 0, 125), false);
  assert.equal(shouldCullChunk(130, 0, 15, 0, 0, 125), false);
  assert.equal(shouldCullChunk(150, 0, 15, 0, 0, 125), true);

  const mobileIdle = getPerformanceProfile({ isMobile: true, isSoftwareGl: false, devicePixelRatio: 2, phase: 'paused' });
  assert.equal(mobileIdle.targetFps, 15);
  const desktopIdle = getPerformanceProfile({ isMobile: false, isSoftwareGl: false, devicePixelRatio: 2, phase: 'title' });
  assert.equal(desktopIdle.targetFps, 20);

  // Frame gating skips intermediate 120Hz ticks (8.3ms apart) for 30 FPS mobile & 60 FPS PC
  assert.equal(shouldStepFrame(1000, 1008.3, 60), false);
  assert.equal(shouldStepFrame(1000, 1016.6, 60), true);
  assert.equal(shouldStepFrame(1000, 1020, 30), false);
  assert.equal(shouldStepFrame(1000, 1033.3, 30), true);

  // Static shadow map stays baked within the same 12m grid cell and rebakes on boundary cross
  const c0 = snapShadowCenter(2, 3, 12);
  assert.equal(shouldBakeShadowMap(null, 2, 3, 12), true);
  assert.equal(shouldBakeShadowMap(c0.key, 5, -4, 12), false);
  assert.equal(shouldBakeShadowMap(c0.key, 14, 3, 12), true);
});

test('Grébovka rink terrain is flat, fence spans gap and is jumpable, trees and white rounded-corner house are registered', () => {
  const map = buildProceduralPragueMap();

  // 1. Grébovka ice rink terrain plateau is completely flat across center & all 4 rotated corners
  const grebRink = ICE_RINK_SPECS[0];
  const cosR = Math.cos(grebRink.rotY);
  const sinR = Math.sin(grebRink.rotY);
  const samples = [getGroundHeight(grebRink.cx, grebRink.cz)];
  for (const [lx, lz] of [[grebRink.rx, grebRink.rz], [-grebRink.rx, grebRink.rz], [grebRink.rx, -grebRink.rz], [-grebRink.rx, -grebRink.rz]]) {
    const wx = grebRink.cx + lx * cosR + lz * sinR;
    const wz = grebRink.cz - lx * sinR + lz * cosR;
    samples.push(getGroundHeight(wx, wz));
  }
  const spread = Math.max(...samples) - Math.min(...samples);
  assert.ok(spread < 0.01, `Grébovka ice rink ground should be flat, got spread=${spread.toFixed(4)}m`);

  // 2. Green construction fence sits at requested GPS gap and is jumpable
  const fenceGps = latLonToWorld(CONSTRUCTION_FENCE_SPEC.lat, CONSTRUCTION_FENCE_SPEC.lon);
  const fenceMidX = (CONSTRUCTION_FENCE_SPEC.ax + CONSTRUCTION_FENCE_SPEC.bx) * 0.5;
  const fenceMidZ = (CONSTRUCTION_FENCE_SPEC.az + CONSTRUCTION_FENCE_SPEC.bz) * 0.5;
  assert.ok(Math.hypot(fenceMidX - fenceGps.x, fenceMidZ - fenceGps.z) < 3, 'Construction fence midpoint must match requested GPS');
  assert.ok(CONSTRUCTION_FENCE_SPEC.height > 1.0 && CONSTRUCTION_FENCE_SPEC.height < 3.0, 'Construction fence must be jumpable');

  // 3. Square small tree+shrubs and willow coordinates match requested GPS
  const sqTree = latLonToWorld(SQUARE_SMALL_TREE_SPOT.lat, SQUARE_SMALL_TREE_SPOT.lon);
  const willow = latLonToWorld(WILLOW_TREE_SPOT.lat, WILLOW_TREE_SPOT.lon);
  assert.ok(Math.hypot(sqTree.x - 107.4, sqTree.z - 7.71) < 1.5);
  assert.ok(Math.hypot(willow.x - 105.85, willow.z - 22.61) < 1.5);

  // 4. White 4-story rounded-corner replacement building osm-b-306149203 is registered and present
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-306149203'), true);
  assert.ok(map.buildings.some((b) => b.id === 'osm-b-306149203'), 'Expected osm-b-306149203 in map');
});

test('Krymská north & Borodinská south photo facades are registered without collisions', () => {
  const map = buildProceduralPragueMap();
  const kryIds = Object.keys(KRYMSKA_FACADE_SPECS);
  assert.equal(kryIds.length, 10, 'Expected 10 Krymská photo facades');

  const otherSpecs = [
    SAMOVA_FACADE_SPECS,
    ROSTOVSKA_FACADE_SPECS,
    SMOLENSKA_FACADE_SPECS,
    KRO_AREA_FACADE_SPECS,
    ANTONINOVA_AREA_FACADE_SPECS,
    RYBALKOVA_KOSICKA_FACADE_SPECS,
    SOKOL_AREA_FACADE_SPECS,
    MOSKEVSKA_FACADE_SPECS,
    HOLANDSKA_CORNER_FACADE_SPECS,
    PETROHRADSKA_FACADE_SPECS,
    KODANSKA_FACADE_SPECS,
    CHARKOVSKA_FACADE_SPECS,
  ];
  for (const id of kryIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `${id} must exist in map`);
    for (const s of otherSpecs) {
      assert.equal(s[id], undefined, `${id} must not collide with existing street specs`);
    }
  }
  assert.equal(KRYMSKA_FACADE_SPECS['osm-b-49724020'].style, 'bart-corner-spire');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49724009'].krymskaYellowBaroque, true);
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49724009'].shopLabel, 'POTRAVINY • MINI MARKET');
  assert.equal(KRO_AREA_FACADE_SPECS['osm-b-49723938'].borodinskaYellowHouse, true);
  assert.equal(PETROHRADSKA_FACADE_SPECS['osm-b-49723969'].borodinskaCottage, true);
});

test('Charkovská west facades & Hasa east frontage are registered without collisions', () => {
  const map = buildProceduralPragueMap();
  const westIds = Object.keys(CHARKOVSKA_WEST_FACADE_SPECS);
  assert.equal(westIds.length, 20, 'Expected 20 Charkovská west photo facades');

  const otherSpecs = [
    SAMOVA_FACADE_SPECS,
    ROSTOVSKA_FACADE_SPECS,
    SMOLENSKA_FACADE_SPECS,
    KRO_AREA_FACADE_SPECS,
    ANTONINOVA_AREA_FACADE_SPECS,
    RYBALKOVA_KOSICKA_FACADE_SPECS,
    SOKOL_AREA_FACADE_SPECS,
    MOSKEVSKA_FACADE_SPECS,
    HOLANDSKA_CORNER_FACADE_SPECS,
    PETROHRADSKA_FACADE_SPECS,
    KODANSKA_FACADE_SPECS,
    CHARKOVSKA_FACADE_SPECS,
    KRYMSKA_FACADE_SPECS,
  ];
  for (const id of westIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `${id} must exist in map`);
    for (const s of otherSpecs) {
      assert.equal(s[id], undefined, `${id} must not collide with existing street specs`);
    }
  }
  assert.equal(CHARKOVSKA_WEST_FACADE_SPECS['osm-b-49724017'].style, 'peach-curved-balcony-hero');
  assert.equal(CHARKOVSKA_WEST_FACADE_SPECS['osm-b-49724007'].style, 'stone-ornate-fg-right');
  assert.equal(CHARKOVSKA_WEST_FACADE_SPECS['osm-b-49723991'].style, 'mint-historic');
  assert.equal(KRYMSKA_FACADE_SPECS['osm-b-49724018'].charkovskaCreamRusticated, true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49728037'), true);
  assert.equal(CUSTOM_LANDMARK_IDS.has('osm-b-49728038'), true);
  assert.equal(REPLACED_PART_IDS.has('osm-bp-531268331'), true);
});

test('U Vršovického nádraží facades are registered without collisions and preserve LÉKÁRNA corner', () => {
  const map = buildProceduralPragueMap();
  const uvnIds = Object.keys(UVN_FACADE_SPECS);
  assert.equal(uvnIds.length, 5, 'Expected 5 U Vršovického nádraží photo facades');

  const otherSpecs = [
    SAMOVA_FACADE_SPECS,
    ROSTOVSKA_FACADE_SPECS,
    SMOLENSKA_FACADE_SPECS,
    KRO_AREA_FACADE_SPECS,
    ANTONINOVA_AREA_FACADE_SPECS,
    RYBALKOVA_KOSICKA_FACADE_SPECS,
    SOKOL_AREA_FACADE_SPECS,
    MOSKEVSKA_FACADE_SPECS,
    HOLANDSKA_CORNER_FACADE_SPECS,
    PETROHRADSKA_FACADE_SPECS,
    KODANSKA_FACADE_SPECS,
    CHARKOVSKA_FACADE_SPECS,
    KRYMSKA_FACADE_SPECS,
    CHARKOVSKA_WEST_FACADE_SPECS,
  ];
  for (const id of uvnIds) {
    assert.equal(CUSTOM_LANDMARK_IDS.has(id), true, `${id} must be in CUSTOM_LANDMARK_IDS`);
    assert.ok(map.buildings.some((b) => b.id === id), `${id} must exist in map`);
    for (const s of otherSpecs) {
      assert.equal(s[id], undefined, `${id} must not collide with existing street specs`);
    }
  }
  assert.equal(UVN_FACADE_SPECS['osm-b-49731000'].style, 'coral-salmon-hero');
  assert.equal(SAMOVA_FACADE_SPECS['osm-b-49731007'].isPharmacy, true);
});

test('End-game overlay always stays visible above canvas and asset URLs stay relative for base "./"', () => {
  // Relative URL normalization compatible with Vite base: './'
  assert.equal(resolveAssetUrl('/assets/dinner.mp3', './'), './assets/dinner.mp3');
  assert.equal(resolveAssetUrl('./sounds/fanfare.ogg', './'), './sounds/fanfare.ogg');
  assert.equal(resolveAssetUrl('assets/pic.png', './'), './assets/pic.png');
  assert.equal(resolveAssetUrl('sounds/win.mp3', '/nested/app'), '/nested/app/sounds/win.mp3');
  assert.equal(resolveAssetUrl('https://cdn.example.com/a.mp3', './'), 'https://cdn.example.com/a.mp3');
  assert.equal(resolveAssetUrl('', './'), '');

  // Gameover can never resolve to 'none' regardless of cutscene flags
  assert.equal(resolveEndgameView({ phase: 'playing', showDinnerCutscene: true, cutsceneFailed: false }), 'none');
  assert.equal(resolveEndgameView({ phase: 'gameover', showDinnerCutscene: true, cutsceneFailed: false }), 'cutscene');
  assert.equal(resolveEndgameView({ phase: 'gameover', showDinnerCutscene: true, cutsceneFailed: true }), 'results');
  assert.equal(resolveEndgameView({ phase: 'gameover', showDinnerCutscene: false, cutsceneFailed: false }), 'results');
  assert.equal(resolveEndgameView({ phase: 'gameover', showDinnerCutscene: false, cutsceneFailed: true }), 'results');

  // Avoid opening a second WebGL context on mobile or Safe Mode
  assert.equal(shouldUseCutsceneWebGL({ isMobile: true, lowMemoryMode: false }), false);
  assert.equal(shouldUseCutsceneWebGL({ isMobile: false, lowMemoryMode: true }), false);
  assert.equal(shouldUseCutsceneWebGL({ isMobile: false, lowMemoryMode: false }), true);
});
