import { expect, test } from "bun:test"
import {
  inverseDdrRotation,
  rotateDdrRouting,
} from "../src/ddr/rotate-ddr-routing"

test("rotateDdrRouting transforms board outline, obstacle rotation, and avoids negative zero coordinates", () => {
  const srj: Parameters<typeof rotateDdrRouting>[0] = {
    layerCount: 8,
    minTraceWidth: 0.1,
    bounds: { minX: -16, maxX: 16, minY: -27, maxY: 27 },
    outline: [
      { x: -16, y: -27 },
      { x: 16, y: -27 },
      { x: 16, y: 27 },
      { x: -16, y: 27 },
    ],
    obstacles: [
      {
        type: "rect",
        layers: ["top"],
        center: { x: 0, y: -5 },
        width: 2,
        height: 4,
        connectedTo: [],
        ccwRotationDegrees: 45,
      },
    ],
    connections: [
      {
        name: "DQ0",
        pointsToConnect: [
          { x: 0, y: -5, layer: "top" },
          { x: 0, y: 5, layer: "top" },
        ],
      },
    ],
  }

  const normalized = rotateDdrRouting(srj, inverseDdrRotation(90), 12)
  expect(normalized.bounds).toEqual({
    minX: -27,
    maxX: 27,
    minY: -16,
    maxY: 16,
  })
  expect(normalized.outline).toEqual([
    { x: -27, y: 16 },
    { x: -27, y: -16 },
    { x: 27, y: -16 },
    { x: 27, y: 16 },
  ])
  expect(Object.is(normalized.connections[0]?.pointsToConnect[0]?.y, -0)).toBe(
    false,
  )
  expect(normalized.obstacles[0]?.ccwRotationDegrees).toBe(315)

  const restored = rotateDdrRouting(normalized, 90, 12)
  expect(restored).toEqual(srj)
})
