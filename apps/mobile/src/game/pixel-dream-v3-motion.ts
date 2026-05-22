export interface V3TimelineContext {
  activeFlags: Record<string, number>;
  now: number;
}

export interface V3ProgressOptions {
  delayMs?: number;
  durationMs: number;
}

export function v3FlagAge(context: V3TimelineContext, flag: string) {
  const startedAt = context.activeFlags[flag];
  return typeof startedAt === "number" ? Math.max(0, context.now - startedAt) : 0;
}

export function v3Progress(context: V3TimelineContext, flag: string, options: V3ProgressOptions) {
  const age = Math.max(0, v3FlagAge(context, flag) - (options.delayMs ?? 0));
  return v3Clamp01(age / Math.max(options.durationMs, 1));
}

export function v3Phase(context: V3TimelineContext, flag: string, startMs: number, endMs: number) {
  const age = v3FlagAge(context, flag);
  return v3Clamp01((age - startMs) / Math.max(endMs - startMs, 1));
}

export function v3Loop(context: { now: number }, durationMs: number, offsetMs = 0) {
  const duration = Math.max(durationMs, 1);
  return ((context.now + offsetMs) % duration) / duration;
}

export function v3Yoyo(value: number) {
  const t = value % 1;
  return t < 0.5 ? t * 2 : (1 - t) * 2;
}

export function v3EaseInOut(value: number) {
  const t = v3Clamp01(value);
  return t * t * (3 - 2 * t);
}

export function v3EaseOut(value: number) {
  const t = v3Clamp01(value);
  return 1 - (1 - t) * (1 - t);
}

export function v3Oscillate(context: { now: number }, durationMs: number, amplitude = 1, offsetMs = 0) {
  return Math.sin(v3Loop(context, durationMs, offsetMs) * Math.PI * 2) * amplitude;
}

export function v3PendulumAngle(context: { now: number }, durationMs: number, amplitudeDeg: number, offsetMs = 0) {
  return v3Oscillate(context, durationMs, amplitudeDeg, offsetMs);
}

export function v3RotationAngle(context: { now: number }, durationMs: number, degrees = 360, offsetDeg = 0, offsetMs = 0) {
  return offsetDeg + v3Loop(context, durationMs, offsetMs) * degrees;
}

export function v3DegreesToRadians(degrees: number) {
  return (degrees / 180) * Math.PI;
}

export function v3PointOnRotatedSegment(pivotX: number, pivotY: number, length: number, angleDeg: number, baseAngleDeg = 90) {
  const radians = v3DegreesToRadians(baseAngleDeg + angleDeg);
  return {
    x: pivotX + Math.cos(radians) * length,
    y: pivotY + Math.sin(radians) * length,
  };
}

export function v3OrbitPoint(centerX: number, centerY: number, radiusX: number, radiusY: number, angleDeg: number) {
  const radians = v3DegreesToRadians(angleDeg);
  return {
    x: centerX + Math.cos(radians) * radiusX,
    y: centerY + Math.sin(radians) * radiusY,
  };
}

export function v3Clamp01(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}
