'use strict';

const fs = require('node:fs');
const { readJson, writeJson } = require('./store.cjs');

/**
 * The «забег»: seven stages, all of them built from the player's own library
 * and their own comfort line, never from an absolute star number. A 7★ player
 * must not be sent to 3★ maps just because a table says so.
 *
 * Pass criteria also come from the player: accuracy above their own median and
 * a miss budget proportional to their own miss rate. No invented difficulty.
 */

const STAGES = 7;
const MAX_LENGTH = 210; // 3:30 — long enough to matter, short enough for one evening
const MIN_LENGTH = 55;
const MISS_CAP = 15;
const RULES = 4; // bumped when criteria change (stars now account for the player's mods)

// How many failed attempts in a row before the plan lets go, and by how much.
const RELIEF_AFTER = 2;
const RELIEF_STEP = 0.6;
const RELIEF_MAX = 3;

// Star bands relative to the player's comfort line, and how much accuracy is
// added on top of their own accuracy at that star rating. The headroom shrinks
// as the maps get harder: the difficulty itself is the challenge, the accuracy
// line just holds the player at their own level instead of taxing them twice.
const BANDS = [
  { lo: -1.0, hi: -0.3, familiar: true, head: 0.6 },
  { lo: -0.55, hi: 0.05, familiar: true, head: 0.5 },
  { lo: -0.2, hi: 0.3, familiar: true, head: 0.4 },
  { lo: 0.0, hi: 0.5, familiar: false, head: 0.3 },
  { lo: 0.3, hi: 0.75, familiar: false, head: 0.2 },
  { lo: 0.5, hi: 1.0, familiar: false, head: 0.1 },
  { lo: 0.6, hi: 1.2, familiar: false, head: 0, fresh: true },
];

const round1 = (value) => Math.round(value * 10) / 10;
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));

/**
 * The player's own accuracy at every half star, straight from the scan. This is
 * the whole point of the campaign: the bar is what the player actually does at
 * that difficulty, not a table plus a made-up bonus.
 */
function accuracyCurve(scan) {
  const buckets = Array.isArray(scan?.buckets) ? scan.buckets : [];
  return buckets
    .filter((item) => item && item.count >= 10 && item.acc > 0)
    .map((item) => ({ star: Number(item.star), acc: Number(item.acc), n: Number(item.count) }))
    .sort((a, b) => a.star - b.star);
}

/** Accuracy at a star rating plus how many of the player's plays back it up. */
function curveInfo(points, star) {
  if (!points.length) return null;
  const first = points[0];
  const last = points[points.length - 1];
  if (points.length === 1) return { acc: first.acc, n: first.n };
  if (star <= first.star) {
    const next = points[1];
    const slope = (next.acc - first.acc) / Math.max(0.1, next.star - first.star);
    return { acc: clamp(first.acc + slope * (star - first.star), 55, 99), n: first.n };
  }
  if (star >= last.star) {
    const prev = points[points.length - 2];
    const slope = (last.acc - prev.acc) / Math.max(0.1, last.star - prev.star);
    return { acc: clamp(last.acc + slope * (star - last.star), 50, 99), n: last.n };
  }
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (star >= a.star && star <= b.star) {
      const t = (star - a.star) / Math.max(0.1, b.star - a.star);
      return { acc: a.acc + (b.acc - a.acc) * t, n: a.n };
    }
  }
  return { acc: last.acc, n: last.n };
}

function curveAt(points, star) {
  return curveInfo(points, star)?.acc ?? null;
}

/** Every number behind a stage, so the UI can show where the targets came from. */
function stageWhy(index, band, info, notes, missRate, lengthSec, source, modFactor, modLabel) {
  return {
    bandLo: round1(band.lo),
    bandHi: round1(band.hi),
    head: band.head,
    familiar: Boolean(band.familiar),
    fresh: Boolean(band.fresh),
    curveAcc: info ? round1(info.acc) : null,
    curveN: info?.n ?? 0,
    usualMiss: Math.round((notes * missRate) / 100),
    cushion: index >= 4 ? 2 : 1,
    missRate: Math.round(missRate * 100) / 100,
    notes,
    lengthSec: Math.round(lengthSec),
    source,
    modFactor: Math.round(modFactor * 100) / 100,
    modLabel,
  };
}

/** (Re)fill a stage with a map and criteria derived from the current scan. */
function fillStage(stage, entry, index, ctx, source) {
  const band = BANDS[index] || BANDS[BANDS.length - 1];
  const map = mapOf(entry);
  const baseStars = Number(entry.stars) || 0;
  map.baseStars = round1(baseStars);
  map.stars = round1(baseStars * ctx.modFactor);
  map.mod = ctx.modLabel;
  const notes = stageNotes(map);
  const info = curveInfo(ctx.curve, map.stars);
  stage.map = map;
  stage.source = source;
  stage.targetAcc = targetOf(ctx.curve, map.stars, band.head, ctx.baseAcc);
  stage.curveAcc = info ? round1(info.acc) : null;
  stage.maxMiss = missBudget(notes, ctx.missRate, index);
  stage.notes = notes;
  stage.why = stageWhy(index, band, info, notes, ctx.missRate, map.drainTime, source, ctx.modFactor, ctx.modLabel);
  stage.attempts = [];
  stage.best = null;
  stage.passed = false;
  stage.passedAt = null;
  stage.relief = 0;
  delete stage.relievedAt;
  return stage;
}

function targetOf(points, star, head, baseAcc) {
  const own = curveAt(points, star);
  return round1(clamp(own != null ? own + head : baseAcc + head, 80, 97));
}

/** Misses the player usually makes on a map of this length, plus a cushion. */
function missBudget(notes, missRate, index) {
  const usual = Math.round((notes * missRate) / 100);
  return clamp(usual + (index >= 4 ? 2 : 1), 2, MISS_CAP);
}

function playable(map) {
  return Boolean(map && map.stars > 0 && map.drainTime >= MIN_LENGTH && map.drainTime <= MAX_LENGTH);
}

function stageNotes(map) {
  const bpm = map.bpm > 0 ? map.bpm : 160;
  return Math.max(80, Math.round(map.drainTime * (bpm / 60) * (0.5 + map.stars * 0.13)));
}

function mapOf(entry) {
  return {
    id: entry.id,
    setId: entry.setId,
    md5: entry.md5 || '',
    title: entry.title,
    artist: entry.artist,
    diff: entry.diff,
    mapper: entry.mapper || entry.creator || '',
    stars: round1(entry.stars),
    bpm: Math.round(entry.bpm || 0),
    drainTime: Math.round(entry.drainTime || 0),
    ar: entry.ar ?? 0,
    od: entry.od ?? 0,
  };
}

function scoreCandidate(map, center, familiar, last, starOf) {
  let score = Math.abs(starOf(map) - center) * 6 + Math.min(map.plays || 0, 12) * 0.25;
  if (familiar && !map.plays) score += 6;
  if (last) {
    if (map.artist && map.artist === last.artist) score += 5;
    if (map.mapper && map.mapper === last.mapper) score += 2;
  }
  return score;
}

function chooseStage(maps, band, used, last, comfort, modFactor = 1) {
  const center = comfort + (band.lo + band.hi) / 2;
  const starOf = (map) => (Number(map.stars) || 0) * modFactor;
  const pads = [0, 0.2, 0.45, 0.8, 1.4, 2.6];

  for (const pad of pads) {
    const lo = comfort + band.lo - pad;
    const hi = comfort + band.hi + pad;
    let pool = maps.filter(
      (map) =>
        playable(map) &&
        !used.has('m' + map.id) &&
        !used.has('s' + map.setId) &&
        starOf(map) >= lo &&
        starOf(map) <= hi,
    );
    if (band.familiar) {
      const known = pool.filter((map) => map.plays > 0);
      if (known.length) pool = known;
    }
    if (band.fresh) {
      const fresh = pool.filter((map) => !map.plays);
      if (fresh.length) pool = fresh;
    }
    if (pool.length) {
      return [...pool].sort(
        (a, b) =>
          scoreCandidate(a, center, band.familiar, last, starOf) -
          scoreCandidate(b, center, band.familiar, last, starOf),
      )[0];
    }
  }

  const rest = maps.filter((map) => playable(map) && !used.has('m' + map.id) && !used.has('s' + map.setId));
  if (!rest.length) return null;
  return [...rest].sort(
    (a, b) => scoreCandidate(a, center, false, last, starOf) - scoreCandidate(b, center, false, last, starOf),
  )[0];
}

/**
 * Builds a fresh campaign. `newMap` is the one taste-matched map from the osu!
 * API for the final stage; when there is no network or no credentials the
 * campaign simply stays inside the library and says so.
 */
function build(scan, newMap) {
  const maps = Array.isArray(scan?.maps) ? scan.maps : [];
  const comfort = clamp(scan?.comfortStar ?? 3.5, 1.2, 8.5);
  const baseAcc = clamp(scan?.comfortAcc ?? scan?.medianAcc ?? 92, 80, 99);
  const missRate = clamp(scan?.skills?.missRate ?? 2, 0.05, 12);
  const modFactor = clamp(Number(scan?.modFactor) || 1, 1, 1.7);
  const modLabel = String(scan?.modLabel || 'NM');
  const ctx = { curve: accuracyCurve(scan), baseAcc, missRate, modFactor, modLabel };

  const used = new Set();
  const stages = [];
  let last = null;

  for (let i = 0; i < STAGES; i += 1) {
    const band = BANDS[i];
    let entry = null;

    if (i === STAGES - 1 && newMap && playable(newMap) && !used.has('s' + newMap.setId)) {
      entry = newMap;
    }
    if (!entry) entry = chooseStage(maps, band, used, last, comfort, modFactor);
    if (!entry) break;

    used.add('m' + entry.id);
    used.add('s' + entry.setId);
    last = entry;

    const source = i === STAGES - 1 && newMap && entry.id === newMap.id ? 'new' : 'library';
    stages.push(fillStage({ index: stages.length + 1 }, entry, stages.length, ctx, source));
  }

  return {
    createdAt: Date.now(),
    updatedAt: Date.now(),
    rules: RULES,
    comfortStar: round1(comfort),
    baseAcc: round1(baseAcc),
    missRate: Math.round(missRate * 100) / 100,
    modFactor: Math.round(modFactor * 100) / 100,
    modLabel,
    stages,
    records: {},
    recordsSeeded: false,
  };
}

function sameAttempt(stage, play) {
  return stage.attempts.some((item) => Math.abs(item.at - play.at) < 2000 && Math.abs(item.acc - play.acc) < 0.05);
}

function judge(stage, play) {
  return play.acc >= stage.targetAcc && play.miss <= stage.maxMiss;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

/** Re-judges every stored attempt against the current criteria. */
function rejudge(stage) {
  let best = null;
  let passedAt = null;
  for (const attempt of stage.attempts) {
    attempt.passed = judge(stage, attempt);
    if (!best || attempt.acc > best.acc) best = attempt;
    if (attempt.passed && passedAt == null) passedAt = attempt.at;
  }
  stage.best = best ? { ...best } : null;
  // Retargeting can raise the bar above an old pass; a stage must be able to
  // become unpassed instead of keeping a stale tick forever.
  stage.passed = false;
  stage.passedAt = null;
  if (passedAt != null) {
    stage.passed = true;
    stage.passedAt = passedAt;
  }
  return stage.passed;
}

/**
 * The plan lets go after every two failed attempts: a small accuracy cut and
 * one extra miss, up to three times. A stage that just does not suit the player
 * must not become a wall.
 */
function applyRelief(stage) {
  const failed = stage.attempts.filter((attempt) => !attempt.passed).length;
  const relief = Math.min(RELIEF_MAX, Math.floor(failed / RELIEF_AFTER));
  const had = stage.relief || 0;
  if (relief <= had) return false;

  const floor = stage.curveAcc != null ? Math.max(80, stage.curveAcc - 2) : 80;
  const steps = relief - had;
  stage.targetAcc = round1(Math.max(floor, stage.targetAcc - RELIEF_STEP * steps));
  stage.maxMiss = Math.min(MISS_CAP, stage.maxMiss + steps);
  stage.relief = relief;
  stage.relievedAt = Date.now();
  rejudge(stage);
  return true;
}

/**
 * Credits a play the second the results screen appears, without waiting for
 * scores.db. The db scan lands the same play later; sync() drops the live copy
 * so the attempt list stays honest instead of showing one play twice.
 */
function credit(state, play) {
  if (!state?.stages?.length || !play?.id || !(play.acc > 0)) return null;
  const stage = state.stages.find((item) => item.map.id === play.id);
  if (!stage) return null;

  const at = play.at || Date.now();
  const acc = round2(play.acc);
  if (stage.attempts.some((item) => Math.abs(item.at - at) < 60 * 1000 && Math.abs(item.acc - acc) < 0.6)) {
    return null;
  }

  const attempt = { at, acc, miss: play.miss || 0, passed: false, live: true };
  stage.attempts.push(attempt);
  if (stage.attempts.length > 40) stage.attempts = stage.attempts.slice(-40);
  attempt.passed = judge(stage, attempt);
  if (!stage.best || acc > stage.best.acc) stage.best = { ...attempt };
  if (attempt.passed && !stage.passed) {
    stage.passed = true;
    stage.passedAt = at;
  } else if (!stage.passed) {
    applyRelief(stage);
  }
  state.updatedAt = Date.now();
  return { stage: stage.index, passed: stage.passed, acc, miss: attempt.miss, relief: stage.relief || 0 };
}

/**
 * Pulls every new play of every stage map out of a fresh scan. Called after
 * each scores.db rescan, so a stage ticks itself off without a button.
 */
function sync(state, scan) {
  if (!state?.stages?.length || !scan?.recent) return { changed: false, records: [] };
  let changed = false;
  const now = Date.now();

  for (const stage of state.stages) {
    const plays = scan.recent.filter(
      (play) => play.id === stage.map.id && play.at > (state.createdAt || 0) - 1000 && play.acc > 0,
    );
    for (const play of plays) {
      // The live attempt taken from the results screen and the one scores.db
      // gives us are the same play: keep the database copy, it is authoritative.
      const twin = stage.attempts.findIndex(
        (item) => item.live && Math.abs(item.acc - play.acc) < 1.2 && Math.abs(item.at - play.at) < 15 * 60 * 1000,
      );
      if (twin >= 0) {
        stage.attempts.splice(twin, 1);
        changed = true;
      }
      if (sameAttempt(stage, play)) continue;
      const attempt = {
        at: play.at,
        acc: Math.round(play.acc * 100) / 100,
        miss: play.miss,
        passed: false,
      };
      stage.attempts.push(attempt);
      if (stage.attempts.length > 40) stage.attempts = stage.attempts.slice(-40);
      attempt.passed = judge(stage, attempt);
      if (!stage.best || attempt.acc > stage.best.acc) stage.best = { ...attempt };
      if (attempt.passed && !stage.passed) {
        stage.passed = true;
        stage.passedAt = play.at;
      } else if (!stage.passed) {
        applyRelief(stage);
      }
      changed = true;
    }

    // A stage that already collected failed attempts (an older save, a restored
    // backup) still deserves the relief those misses earned.
    if (!stage.passed && applyRelief(stage)) changed = true;
  }

  // Personal records: any map whose best accuracy moved up since the last scan.
  const records = [];
  if (Array.isArray(scan.maps)) {
    if (!state.records || typeof state.records !== 'object') state.records = {};
    for (const map of scan.maps) {
      if (!map.plays || !map.bestAcc) continue;
      const known = state.records[map.id];
      if (known == null) {
        state.records[map.id] = Math.round(map.bestAcc * 100) / 100;
        continue;
      }
      if (map.bestAcc > known + 0.005) {
        records.push({
          mapId: map.id,
          title: map.title,
          diff: map.diff,
          artist: map.artist,
          acc: Math.round(map.bestAcc * 100) / 100,
          prev: known,
          at: now,
        });
        state.records[map.id] = Math.round(map.bestAcc * 100) / 100;
        changed = true;
      }
    }
    state.recordsSeeded = true;
  }

  if (changed) state.updatedAt = now;
  return { changed, records };
}

/**
 * Recalculates the criteria of an already-built campaign with the current
 * rules, keeping maps and progress. Old attempts are re-judged, so a play that
 * was above the player's real level but below the old inflated target passes.
 */
function retarget(state, scan) {
  if (!state?.stages?.length) return false;

  const curve = accuracyCurve(scan);
  const baseAcc = clamp(scan?.comfortAcc ?? scan?.medianAcc ?? state.baseAcc ?? 92, 80, 99);
  const missRate = clamp(scan?.skills?.missRate ?? state.missRate ?? 2, 0.05, 12);
  const modFactor = clamp(Number(scan?.modFactor) || 1, 1, 1.7);
  const modLabel = String(scan?.modLabel || 'NM');
  const factorKey = Math.round(modFactor * 100) / 100;
  if (state.rules === RULES && state.modLabel === modLabel && state.modFactor === factorKey) return false;

  for (const stage of state.stages) {
    const index = stage.index - 1;
    const band = BANDS[index] || BANDS[BANDS.length - 1];
    // Campaigns built before mod calibration stored base stars. Convert them
    // once, then keep the same map and all of its attempts.
    if (!stage.map.baseStars && modFactor !== 1) {
      stage.map.baseStars = round1(stage.map.stars);
      stage.map.stars = round1(stage.map.stars * modFactor);
      stage.notes = stageNotes(stage.map);
    }
    stage.map.mod = modLabel;
    const info = curveInfo(curve, stage.map.stars);
    stage.curveAcc = info ? round1(info.acc) : null;
    stage.targetAcc = targetOf(curve, stage.map.stars, band.head, baseAcc);
    stage.maxMiss = missBudget(stage.notes || 0, missRate, index);
    stage.why = stageWhy(
      index,
      band,
      info,
      stage.notes || 0,
      missRate,
      stage.map.drainTime,
      stage.source || 'library',
      modFactor,
      modLabel,
    );
    stage.relief = 0;
    delete stage.relievedAt;
    rejudge(stage);
  }

  state.rules = RULES;
  state.baseAcc = round1(baseAcc);
  state.missRate = Math.round(missRate * 100) / 100;
  state.modFactor = Math.round(modFactor * 100) / 100;
  state.modLabel = modLabel;
  state.updatedAt = Date.now();
  return true;
}

/**
 * «Заменить карту»: pick the next map from the same star band, with the same
 * rules as the original pick. Attempts belong to the old map, so they are
 * cleared instead of being silently credited to a different one.
 */
function swapStage(state, scan, index) {
  if (!state?.stages?.length || !scan?.ok) return null;
  const stage = state.stages.find((item) => item.index === index);
  if (!stage || stage.passed) return null;

  const maps = Array.isArray(scan.maps) ? scan.maps : [];
  const comfort = clamp(state.comfortStar ?? scan.comfortStar ?? 3.5, 1.2, 8.5);
  const band = BANDS[index - 1] || BANDS[BANDS.length - 1];
  const used = new Set();
  for (const other of state.stages) {
    if (other.index === index) continue;
    used.add('m' + other.map.id);
    used.add('s' + other.map.setId);
  }
  // Exclude the old map too: a replacement must actually replace something.
  used.add('m' + stage.map.id);
  used.add('s' + stage.map.setId);

  const modFactor = clamp(Number(state.modFactor ?? scan.modFactor) || 1, 1, 1.7);
  const modLabel = String(state.modLabel ?? scan.modLabel ?? 'NM');
  const last = state.stages[index - 2]?.map ?? null;
  const entry = chooseStage(maps, band, used, last, comfort, modFactor);
  if (!entry) return null;

  const ctx = {
    curve: accuracyCurve(scan),
    baseAcc: clamp(state.baseAcc ?? scan.comfortAcc ?? 92, 80, 99),
    missRate: clamp(state.missRate ?? scan.skills?.missRate ?? 2, 0.05, 12),
    modFactor,
    modLabel,
  };
  fillStage(stage, entry, index - 1, ctx, 'library');
  state.updatedAt = Date.now();
  return stage;
}

function progress(state) {
  const stages = state?.stages || [];
  const done = stages.filter((stage) => stage.passed).length;
  return { done, total: stages.length };
}

/** The renderer gets a plain copy; no file paths, nothing machine-specific. */
function view(state) {
  if (!state?.stages?.length) return null;
  return {
    ...state,
    progress: progress(state),
  };
}

class CampaignStore {
  constructor(file) {
    this.file = file;
    this.archiveFile = file.replace(/\.json$/i, '-archive.json');
    this.state = null;
  }

  load() {
    if (this.state) return this.state;
    const raw = readJson(this.file, null);
    if (raw?.stages?.length) this.state = raw;
    return this.state;
  }

  save(state) {
    this.state = state;
    // Atomic replace: a crash mid-write must not truncate the current run.
    writeJson(this.file, state);
    return state;
  }

  /** Finished runs survive «собрать заново» as read-only snapshots. */
  listArchive() {
    const list = readJson(this.archiveFile, null);
    return Array.isArray(list) ? list.filter((item) => item?.stages?.length) : [];
  }

  archiveCurrent() {
    const state = this.state || this.load();
    if (!state?.stages?.length) return null;
    const list = this.listArchive().filter((item) => item.createdAt !== state.createdAt);
    list.unshift({ ...state, archivedAt: Date.now() });
    const trimmed = list.slice(0, 12);
    return writeJson(this.archiveFile, trimmed) ? trimmed : null;
  }

  reset() {
    this.state = null;
    try {
      fs.unlinkSync(this.file);
    } catch {
      // already gone
    }
  }
}

module.exports = {
  CampaignStore,
  build,
  sync,
  credit,
  retarget,
  swapStage,
  view,
  progress,
  stageNotes,
  MAX_LENGTH,
  RULES,
};
