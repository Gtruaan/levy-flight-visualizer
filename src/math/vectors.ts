export type Point = { x: number; y: number };
export const unit = (angle: number) => ({
  x: Math.cos(angle),
  y: Math.sin(angle),
});
export const magnitude = ({ x, y }: Point) => Math.hypot(x, y);
export const perpendicular = ({ x, y }: Point) => ({ x: -y, y: x });
