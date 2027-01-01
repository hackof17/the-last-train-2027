import * as T from 'three'
import { group, random, TAU, PI, sin, cos } from './workshop.js'

const frost = 0xebf7ff,
  snow = 0xfffbf5,
  iron = 0x162b47,
  wood = 0x653028,
  red = 0xb52821,
  gold = 0xe3a047,
  shine = 0xffda7c,
  windowLight = 0xffb73b,
  milk = 0xffedbc,
  navy = 0x22506a
export function village(scene, tools, animateClock = false) {
  const { box, ball, disc, cylinder, hoop, round, star, solid, halo, model, bake } = tools
  const land = group(scene),
    dice = random(12318)
  const floor = -1.39
  function pool(g, x, z, w, d, light = false, y = 0.004) {
    halo(g, x, y, z, w, d, light ? 0xff9023 : 0x193c72, light ? 0.62 : 0.85, true)
  }

  // The clock has four working faces in relief and a two-stage copper spire.
  function tower() {
    const g = group(land, 0.26, floor, -0.49, -0.22)
    const wall = 0xfac07b,
      corner = 0xffe4b3
    box(g, 0, 1.12, 0, 0.77, 2.28, 0.77, wall)
    for (let k = 0; k < 4; k++) {
      const f = group(g, 0, 0, 0, (k * PI) / 2)
      for (const s of [-1, 1]) {
        box(f, 0.354 * s, 1.12, 0.391, 0.068, 2.23, 0.062, corner)
        for (let j = 0; j < 11; j++) box(f, s * 0.345, 0.13 + j * 0.194, 0.421, 0.09, 0.082, 0.018, 0xe4a668)
      }
      for (const x of [-0.124, 0.124]) {
        arch(f, x, 0.77, 0.396, 0.143, 0.59, iron, windowLight)
        box(f, x, 0.76, 0.428, 0.015, 0.57, 0.03, wood)
        box(f, x, 0.8, 0.429, 0.15, 0.026, 0.032, wood)
      }
      halo(f, 0, 0.83, 0.45, 0.92, 1.25, 0xff9429, 0.67)
      for (const x of [-0.21, 0, 0.21]) box(f, x, 1.25, 0.405, 0.1, 0.1, 0.038, 0x914835, 'paint', PI / 4)
      const clock = group(f, 0, 1.794, 0.435)
      disc(clock, 0, 0, 0, 0.324, 0.081, iron, 'paint', 56, 0, PI / 2)
      hoop(clock, 0, 0, 0.037, 0.31, 0.023, gold, 'metal', true, 64)
      disc(clock, 0, 0, 0.046, 0.276, 0.021, milk, 'light', 56, 0, PI / 2)
      hoop(clock, 0, 0, 0.058, 0.249, 0.005, 0xbe5724, 'paint', true, 56)
      for (let i = 0; i < 60; i++) {
        const a = (TAU * i) / 60,
          major = i % 5 === 0,
          d = major ? 0.212 : 0.231
        box(
          clock,
          d * sin(a),
          d * cos(a),
          0.062,
          major ? 0.021 : 0.006,
          major ? 0.063 : 0.017,
          0.012,
          0x3e231d,
          'paint',
          -a,
        )
      }
      if (!animateClock)
        for (const [a, d] of [
          [0.11, 0.206],
          [-0.29, 0.145],
        ])
          box(
            clock,
            sin(a) * d * 0.41,
            cos(a) * d * 0.41,
            0.081,
            0.021,
            d * 1.23,
            0.018,
            0x281525,
            'paint',
            -a,
          )
      ball(clock, 0, 0, 0.09, 0.029, 0.029, 0.017, red)
      halo(clock, 0, 0, 0.105, 1.12, 1.12, 0xffad38, 0.46)
      for (let j = -4; j <= 4; j++) {
        box(f, 0.098 * j, 2.158, 0.429, 0.052, 0.073, 0.076, 0x894729)
        ball(f, j * 0.105, 2.21, 0.475, 0.019, 0.024, 0.018, shine, 'light', 7)
      }
    }
    for (const [y, w, h, c, mat] of [
      [0.16, 0.86, 0.3, 0x86554b],
      [0.33, 0.9, 0.065, frost, 'snow'],
      [1.14, 0.84, 0.066, wood],
      [1.37, 0.86, 0.06, iron],
      [1.4, 0.91, 0.035, gold, 'metal'],
      [2.204, 0.96, 0.083, iron],
      [2.264, 1.04, 0.06, gold, 'metal'],
    ]) {
      box(g, 0, y, 0, w, h, w, c, mat)
    }
    const roof = (y, t, b, h, c, mat) => {
      cylinder(g, 0, y, 0, t, b, h, c, mat, 4).rotation.y = PI / 4
    }
    roof(2.382, 0.509, 0.79, 0.18, navy)
    roof(2.46, 0.47, 0.812, 0.132, frost, 'snow')
    roof(2.89, 0.156, 0.536, 0.861, 0x14385b)
    for (let i = 0; i < 4; i++) {
      const f = group(g, 0, 0, 0, (i * PI) / 2)
      for (const s of [-1, 1])
        box(f, 0.242 * s, 2.9, 0.242, 0.033, 0.909, 0.034, gold, 'metal', s * 0.306, -0.297)
      arch(f, 0, 2.736, 0.327, 0.116, 0.175, gold, windowLight)
      box(f, 0, 2.855, 0.332, 0.215, 0.044, 0.16, snow, 'snow')
    }
    roof(3.153, 0.093, 0.33, 0.448, frost, 'snow')
    roof(3.36, 0.16, 0.16, 0.075, gold, 'metal')
    disc(g, 0, 3.47, 0, 0.041, 0.265, gold, 'metal')
    ball(g, 0, 3.41, 0, 0.088, 0.084, 0.088, shine, 'metal')
    for (let i = 0; i < 2; i++) star(group(g, 0, 3.66, 0, (i * PI) / 2), 0, 0, 0, 0.163, shine, 5, 'light')
    halo(g, 0, 3.68, 0.06, 0.99, 0.99, 0xffb445, 0.84)
  }
  function arch(g, x, y, z, w, h, edge, c) {
    const mid = y + h / 2 - w / 2
    box(g, x, y - w * 0.25, z, w + 0.044, h - w * 0.5 + 0.05, 0.04, edge)
    disc(g, x, mid, z, w * 0.5 + 0.022, 0.04, edge, 'paint', 16, 0, PI / 2)
    box(g, x, y - w * 0.25, z + 0.022, w, h - w * 0.5, 0.02, c, 'light')
    disc(g, x, mid, z + 0.022, w / 2, 0.02, c, 'light', 16, 0, PI / 2)
  }
  function windowPane(g, x, y, z, w, h, shutters = true) {
    box(g, x, y, z, w + 0.047, h + 0.065, 0.036, wood)
    box(g, x, y, z + 0.02, w, h, 0.019, dice() < 0.7 ? windowLight : 0xffd872, 'light')
    box(g, x, y, z + 0.04, w, 0.017, 0.024, wood)
    box(g, x, y, z + 0.04, 0.016, h, 0.024, wood)
    if (shutters)
      for (const s of [-1, 1]) box(g, x + s * (w / 2 + 0.049), y, z + 0.009, 0.047, h + 0.04, 0.03, 0x79372a)
    box(g, x, y - h / 2 - 0.026, z + 0.028, w + 0.08, 0.032, 0.079, frost, 'snow')
    halo(g, x, y, z + 0.064, w * 3.6, h * 3.3, 0xff8923, 0.73)
  }
  function house(x, z, yaw, scale, wall, roof, high = false) {
    const g = group(land, x, floor, z, yaw)
    g.scale.setScalar(scale)
    const height = high ? 0.956 : 0.672,
      peak = height + 0.552
    pool(g, 0, 0, 1.92, 1.65)
    solid(
      g,
      [
        [-0.47, -0.064],
        [0.47, -0.064],
        [0.47, height],
        [0, peak],
        [-0.47, height],
      ],
      -0.371,
      0.742,
      wall,
      'paint',
      0.008,
    )
    box(g, 0, 0.036, 0, 0.994, 0.123, 0.792, wood)
    for (const s of [-1, 1]) {
      const f = group(g, 0, 0, 0, s > 0 ? 0 : PI)
      for (const side of [-1, 1]) {
        box(f, 0.451 * side, height * 0.49, 0.387, 0.055, height, 0.051, wood)
        windowPane(f, 0.29 * side, 0.347, 0.391, 0.126, 0.217)
        if (high) windowPane(f, 0.28 * side, 0.75, 0.395, 0.154, 0.16, false)
      }
      box(f, 0, height - 0.045, 0.395, 0.957, 0.056, 0.04, wood)
      arch(f, 0, 0.27, 0.407, 0.16, 0.404, wood, windowLight)
      box(f, 0, 0.19, 0.441, 0.17, 0.246, 0.018, 0xa53720)
      ball(f, 0.055, 0.189, 0.466, 0.021, 0.021, 0.029, shine, 'metal', 7)
      windowPane(f, 0, height + 0.158, 0.394, 0.164, 0.177, false)
      pool(f, 0, 0.54, 0.87, 0.69, true)
      const side = group(g, 0, 0, 0, (s * PI) / 2)
      for (const j of [-1, 1]) windowPane(side, 0.175 * j, 0.342, 0.482, 0.157, 0.215)
      box(g, s * 0.275, height + 0.256, 0, 0.874, 0.135, 0.969, roof, 'paint', -s * 0.86)
      round(g, s * 0.277, height + 0.331, 0, 0.882, 0.116, 0.992, 0.05, snow, 'snow', -s * 0.86)
      for (let j = -4; j <= 4; j++) {
        const r = 0.06 + dice() * 0.035
        ball(g, 0.531 * s, height + 0.039, j * 0.102, r, r * (0.45 + dice() * 0.7), 0.079, snow, 'snow', 8)
        ball(g, 0.521 * s, height - 0.048, j * 0.111, 0.019, 0.022, 0.019, shine, 'light', 7)
      }
      for (const fz of [-0.48, 0.48]) {
        box(g, 0.266 * s, height + 0.238, fz, 0.853, 0.065, 0.055, wood, 'paint', -s * 0.86)
        for (let j = 1; j <= 7; j++)
          ball(
            g,
            j * 0.073 * s,
            peak - 0.048 - j * 0.082,
            fz * 1.05,
            0.017,
            0.022,
            0.018,
            j % 2 === 1 ? shine : milk,
            'light',
            6,
          )
      }
    }
    box(g, 0, height + 0.633, 0, 0.107, 0.074, 1.001, snow, 'snow')
    box(g, -0.303, height + 0.512, -0.167, 0.152, 0.523, 0.169, 0xa04f36)
    box(g, -0.303, height + 0.78, -0.167, 0.195, 0.078, 0.207, wood)
    round(g, -0.303, height + 0.823, -0.167, 0.211, 0.063, 0.226, 0.03, snow, 'snow')
  }

  // Each skirt has irregular scallops and drooping snow over the boughs.
  function fir(x, z, h, festive = false, y = floor) {
    const g = group(land, x, y, z, dice() * TAU)
    g.scale.setScalar(h)
    pool(g, 0, 0, 0.9, 0.85)
    disc(g, 0, 0.13, 0, 0.043, 0.29, wood, 'paint', 8)
    const count = festive ? 7 : 5
    for (let j = 0; j < count; j++) {
      const t = j / count,
        base = 0.085 + t * 0.883,
        radius = (0.26 - 0.202 * t) * (festive ? 1.06 : 0.98)
      const size = j === count - 1 ? 1 - base : 0.355 - 0.15 * t
      const phase = dice() * TAU
      const n = 36,
        amplitudes = []
      for (let i = 0; i < n; i++) amplitudes.push(0.89 + 0.065 * cos((i * PI) / 2) + dice() * 0.095)
      for (let cap = 0; cap <= 1; cap++) {
        const pos = [],
          idx = []
        const rings = cap
          ? [
              [0.4, 0.05],
              [0.9, 0.044],
              [1.025, 0.135],
              [0.845, 0.288],
              [0.414, 0.657],
              [0.045, 1.006],
              [0, 1.014],
            ]
          : [
              [0, 0.008],
              [0.68, 0.007],
              [1.037, -0.04],
              [0.913, 0.088],
              [0.09, 0.93],
              [0, 1],
            ]
        rings.forEach(([r, v], k) => {
          for (let i = 0; i < n; i++) {
            const a = (i * TAU) / n + phase,
              b = amplitudes[i]
            const R = radius * r * b
            const dy = (0.951 - b) * r * size * 1.022
            pos.push(sin(a) * R, base + v * size + dy, cos(a) * R)
            if (k) {
              const u = k * n + i,
                w = k * n + ((i + 1) % n)
              idx.push(u - n, w - n, u, u, w - n, w)
            }
          }
        })
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        geo.setIndex(idx)
        geo.computeVertexNormals()
        model(
          g,
          geo,
          0,
          0,
          0,
          1,
          1,
          1,
          cap ? (festive ? 0xc0e0ee : frost) : festive ? 0x075045 : 0x0b4052,
          cap ? 'snow' : 'paint',
        )
      }
      if (festive) {
        const n = 20 - j * 2
        for (let k = 0; k < n; k++) {
          const a = (k * TAU) / n + phase
          const p = group(g, sin(a) * radius, base + size * (0.07 + 0.079 * sin(a * 3)), cos(a) * radius)
          if (k % 3 === 0)
            ball(p, 0, 0, 0, 0.02, 0.023, 0.02, k % 2 ? red : gold, k % 2 ? 'paint' : 'metal', 8)
          else {
            ball(p, 0, 0, 0, 0.012, 0.012, 0.012, 0xffdf75, 'light', 7)
            halo(p, 0, 0, 0, 0.109, 0.109, 0xff9827, 0.9)
          }
        }
      }
    }
    if (festive) {
      for (let j = 0; j < 3; j++) star(group(g, 0, 1.033, 0, (j * PI) / 3), 0, 0, 0, 0.065, shine, 5, 'light')
      halo(g, 0, 1.04, 0.024, 0.49, 0.49, 0xffb329, 0.95)
    }
  }
  function lamp(x, z) {
    const g = group(land, x, floor, z)
    disc(g, 0, 0.045, 0, 0.057, 0.1, iron, 'paint', 10)
    disc(g, 0, 0.253, 0, 0.021, 0.43, iron, 'paint', 8)
    cylinder(g, 0, 0.45, 0, 0.082, 0.033, 0.069, gold, 'metal', 8)
    cylinder(g, 0, 0.543, 0, 0.067, 0.051, 0.146, milk, 'light', 6)
    cylinder(g, 0, 0.637, 0, 0.028, 0.1, 0.074, iron, 'paint', 6)
    cylinder(g, 0, 0.658, 0, 0.011, 0.087, 0.061, frost, 'snow', 6)
    for (let i = 0; i < 3; i++)
      box(g, sin((i * TAU) / 3) * 0.058, 0.54, cos((i * TAU) / 3) * 0.058, 0.009, 0.157, 0.009, iron)
    halo(g, 0, 0.55, 0.049, 0.66, 0.66, 0xff9922, 0.89)
    pool(g, 0, 0, 0.95, 0.89, true)
  }

  disc(land, 0, -1.928, 0, 2.112, 0.5, 0x88a7d0, 'snow', 96)
  cylinder(land, 0, -1.777, 0, 2.356, 2.113, 0.268, frost, 'snow', 128)
  cylinder(land, 0, -1.521, 0, 1.824, 2.03, 0.262, frost, 'snow', 108)
  for (let j = 0; j < 80; j++) {
    const a = (j * TAU) / 80
    ball(land, 1.813 * sin(a), -1.513, 1.813 * cos(a), 0.153, 0.096 + dice() * 0.056, 0.154, frost, 'snow', 8)
    ball(land, 2.248 * sin(a), -1.741, 2.248 * cos(a), 0.153, 0.081 + dice() * 0.053, 0.156, frost, 'snow', 8)
  }
  tower()
  house(-0.85, 0.34, 0.39, 0.986, 0xf28b42, 0x9e201b, true)
  house(0.431, 0.616, -0.255, 0.806, 0xc94b2d, 0x185279)
  house(1.288, 0.147, -0.72, 0.706, 0xffd189, red)
  house(-0.81, -0.998, -2.44, 0.885, 0xaf3c21, red, true)
  house(0.06, -1.409, PI, 0.689, 0xf4ad59, navy)
  house(1.023, -1.017, 2.26, 0.917, 0xcc472c, navy, true)
  fir(-0.43, -0.44, 2.77, true)
  for (const [x, z, h] of [
    [-1.31, -0.59, 2.013],
    [-1.71, -0.104, 1.504],
    [-1.62, 0.495, 1.134],
    [1.27, -0.467, 2.24],
    [1.68, -0.369, 1.51],
    [1.664, 0.543, 1.1],
    [-1.134, 1.095, 0.827],
    [-0.82, 1.24, 0.531],
    [1.11, 1.13, 0.884],
    [1.446, 0.886, 0.601],
    [0.486, 1.523, 0.457],
    [-1.494, -0.988, 1.036],
    [0.497, -1.64, 1.01],
    [-0.421, -1.5, 1.35],
    [1.485, -0.945, 0.899],
  ])
    fir(x, z, h)
  for (const [x, z] of [
    [-0.561, 1.268],
    [0.776, 1.185],
    [-1.38, 0.887],
    [1.54, 0.761],
    [0.64, -1.44],
    [-1.243, -1.122],
  ])
    lamp(x, z)
  // Tiny snowman on the village green.
  const man = group(land, -0.025, floor, 1.422, -0.28)
  pool(man, 0, 0, 0.58, 0.431)
  ball(man, 0, 0.134, 0, 0.157, 0.159, 0.157, snow, 'snow', 18)
  ball(man, 0, 0.337, 0, 0.115, 0.109, 0.115, snow, 'snow', 16)
  disc(man, 0, 0.433, 0, 0.138, 0.029, iron)
  disc(man, 0, 0.502, 0, 0.091, 0.132, iron)
  disc(man, 0, 0.468, 0, 0.094, 0.035, red)
  hoop(man, 0, 0.254, 0, 0.103, 0.029, red, 'paint', false, 24)
  box(man, 0.08, 0.193, 0.126, 0.054, 0.151, 0.017, red, 'paint', 0.224)
  cylinder(man, 0, 0.333, 0.144, 0, 0.021, 0.087, 0xf26b14, 'paint', 8, 0, PI / 2)
  for (const s of [-1, 1]) {
    ball(man, s * 0.045, 0.36, 0.104, 0.012, 0.013, 0.01, iron)
    box(man, s * 0.173, 0.22, 0, 0.016, 0.177, 0.016, wood, 'paint', -s * 0.811)
  }
  for (const y of [0.119, 0.178]) ball(man, 0, y, 0.155, 0.014, 0.014, 0.014, iron)
  for (let i = 0; i < 114; i++) {
    const g = group(land, 0, -1.634, 0, (TAU * i) / 114)
    box(g, 0, 0, 2.129, 0.061, 0.033, 0.274, wood)
  }
  for (const r of [2.046, 2.224]) hoop(land, 0, -1.596, 0, r, 0.018, 0xac792d, 'metal', false, 144)
  return bake(land)
}
