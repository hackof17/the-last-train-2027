import { group, PI, sin, cos } from './workshop.js'
const scarlet = 0xb8151d,
  lacquer = 0x791426,
  iron = 0x102039,
  brass = 0xf1a641,
  white = 0xffedba

export function train(world, tools, straight = false) {
  const { disc, box, round, cylinder, ball, hoop, bake, halo } = tools
  const train = group(world)
  // Each car follows the rail tangent. The powered axle is at local +X.
  function car(i) {
    const car = straight ? group(train, -i * 0.846, 1.582, -2.121) : group(train, 0, 0, 0, -i * 0.394)
    const g = group(car, 0, -1.582, 2.121)
    round(g, 0, 0.116, 0, 0.8, 0.064, 0.298, 0.012, scarlet)
    box(g, 0, 0.161, 0, 0.79, 0.035, 0.319, iron)
    for (const s of [-1, 1]) {
      box(g, 0, 0.138, s * 0.151, 0.771, 0.02, 0.025, brass, 'metal')
      for (const x of [-0.244, -0.082, 0.162, 0.294]) {
        const r = i === 0 && x < 0 ? 0.101 : 0.074
        disc(g, x, 0.076, 0.149 * s, r, 0.051, iron, 'paint', 18, 0, PI / 2)
        disc(g, x, 0.076, 0.181 * s, r * 0.723, 0.014, scarlet, 'paint', 18, 0, PI / 2)
        disc(g, x, 0.076, 0.19 * s, r * 0.332, 0.013, brass, 'metal', 12, 0, PI / 2)
        hoop(
          g,
          x,
          0.076,
          (straight ? 0.194 : 0.188) * s,
          r * 0.89,
          straight ? 0.0075 : 0.006,
          brass,
          'metal',
          true,
          straight ? 28 : 16,
        )
      }
      if (!i && !straight) box(g, -0.039, 0.058, 0.202 * s, 0.463, 0.022, 0.017, brass, 'metal', 0.079)
    }
    if (!i) {
      disc(g, 0.109, 0.314, 0, 0.139, 0.499, scarlet, 'paint', 32, PI / 2)
      disc(g, 0.349, 0.314, 0, 0.147, 0.093, iron, 'paint', 32, PI / 2)
      for (const x of [-0.079, 0.054, 0.282, 0.389])
        disc(g, x, 0.314, 0, 0.146, 0.023, brass, 'metal', 32, PI / 2)
      disc(g, 0.41, 0.31, 0, 0.096, 0.034, iron, 'paint', 20, PI / 2)
      disc(g, 0.436, 0.324, 0, 0.058, 0.026, white, 'light', 20, PI / 2)
      halo(g, 0.471, 0.339, 0, 0.625, 0.495, 0xffb33f, 1)
      cylinder(g, 0.233, 0.508, 0, 0.083, 0.049, 0.162, iron, 'paint', 12)
      disc(g, 0.233, 0.597, 0, 0.099, 0.041, brass, 'metal', 16)
      disc(g, 0.233, 0.625, 0, 0.092, 0.025, iron, 'paint', 16)
      ball(g, 0.018, 0.46, 0, 0.068, 0.093, 0.068, brass, 'metal')
      box(g, -0.25, 0.339, 0, 0.271, 0.362, 0.28, scarlet)
      round(g, -0.25, 0.55, 0, 0.367, 0.06, 0.362, 0.023, iron)
      box(g, -0.25, 0.514, 0, 0.35, 0.023, 0.347, brass, 'metal')
      for (const s of [-1, 1]) {
        box(g, -0.248, 0.389, s * 0.148, 0.188, 0.167, 0.01, brass, 'metal')
        box(g, -0.248, 0.389, s * 0.155, 0.149, 0.129, 0.011, white, 'light')
        box(g, -0.248, 0.389, s * 0.163, 0.018, 0.121, 0.01, scarlet)
      }
    } else {
      round(g, 0, 0.312, 0, 0.713, 0.301, 0.291, 0.026, i === 2 ? 0x115349 : scarlet)
      round(g, 0, 0.475, 0, 0.786, 0.067, 0.353, 0.029, iron)
      round(g, 0, 0.509, 0, 0.742, 0.04, 0.318, 0.017, 0xddeaff, 'snow')
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          const x = j * 0.133
          box(g, x, 0.345, 0.146 * s, 0.111, 0.151, 0.011, lacquer)
          box(g, x, 0.345, 0.157 * s, 0.089, 0.12, 0.012, 0xffcf69, 'light')
          box(g, x, 0.375, 0.165 * s, 0.09, 0.011, 0.012, wood)
        }
        for (const y of [0.222, 0.437]) box(g, 0, y, 0.151 * s, 0.708, 0.017, 0.017, brass, 'metal')
        halo(g, 0, 0.348, 0.186 * s, 1.07, 0.456, 0xff8418, 0.38)
      }
    }
  }
  const wood = 0x8e4626
  for (let i = 0; i < (straight ? 7 : 4); i++) car(i)
  bake(train)
  if (straight) return train
  const steam = group(world),
    puffs = []
  for (let i = 0; i < 12; i++) puffs.push(halo(steam, 0, 0, 0, 0.16, 0.16, 0xe8efff, 0.42))
  return (time) => {
    const angle = 0.26 + time * 0.265
    train.rotation.y = angle
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i],
        t = (time * 0.73 + i / puffs.length) % 1
      const a = angle + 0.109 - t * 0.231
      p.position.set(sin(a) * 2.13, -0.932 + 0.69 * t, cos(a) * 2.13 + 0.015 * sin(i * 123))
      p.scale.setScalar((0.134 + t * 0.439) * (1 - t ** 4))
    }
  }
}

export function pedestal(scene, tools) {
  const { box, disc, hoop, ball, cylinder, star, bake, halo } = tools
  const base = group(scene)
  const blue = 0x11294e,
    black = 0x0a1730,
    gold = 0xecad51
  // Turned enamel and brass profiles.
  const ring = (r, y, h, c = gold, mat = 'metal') => disc(base, 0, y, 0, r, h, c, mat, 160)
  ring(2.46, -2.985, 0.13, black, 'paint')
  ring(2.503, -2.925, 0.081)
  hoop(base, 0, -2.976, 0, 2.445, 0.036, gold, 'metal', false, 160)
  cylinder(base, 0, -2.824, 0, 2.324, 2.518, 0.147, blue, 'paint', 160)
  for (const [r, y, t] of [
    [2.477, -2.858, 0.041],
    [2.371, -2.769, 0.025],
    [2.334, -2.701, 0.032],
    [2.304, -2.291, 0.039],
    [2.418, -2.218, 0.034],
    [2.366, -2.097, 0.052],
  ])
    hoop(base, 0, y, 0, r, t, gold, 'metal', false, 160)
  ring(2.315, -2.485, 0.496, blue, 'paint')
  for (const y of [-2.658, -2.341]) ring(2.324, y, 0.016)
  cylinder(base, 0, -2.258, 0, 2.437, 2.312, 0.075, gold, 'metal', 160)
  ring(2.423, -2.166, 0.095, black, 'paint')
  ring(2.393, -2.111, 0.048)
  cylinder(base, 0, -2.077, 0, 2.207, 2.37, 0.078, gold, 'metal', 160)
  for (let j = 0; j < 144; j++) {
    const f = group(base, 0, 0, 0, (2 * PI * j) / 144)
    ball(f, 0, -2.166, 2.424, 0.025, 0.025, 0.023, gold, 'metal', 6)
  }
  for (let j = -16; j < 16; j++) {
    const a = (j * PI) / 16,
      f = group(base, 0, -2.497, 0, a)
    if (j !== 0) {
      star(f, 0, 0, 2.324, j % 2 ? 0.074 : 0.116, gold, 4, 'metal', 0.333)
      for (const x of [-0.115, 0.115]) ball(f, x, 0, 2.327, 0.016, 0.016, 0.013, 0xffd790, 'metal', 6)
    }
    if (j !== 0 && j !== -1) box(f, 0.219, 0, 2.318, 0.046, 0.046, 0.018, gold, 'metal', PI / 4)
  }
  const emblem = group(base, 0, -2.49, 2.339)
  disc(emblem, 0, 0, 0, 0.297, 0.084, gold, 'metal', 64, 0, PI / 2)
  disc(emblem, 0, 0, 0.045, 0.27, 0.021, black, 'paint', 64, 0, PI / 2)
  hoop(emblem, 0, 0, 0.066, 0.253, 0.009, gold, 'metal', true, 56)
  for (let i = 0; i < 6; i++) {
    const f = group(emblem)
    f.rotation.z = (i * PI) / 3
    box(f, 0, 0.102, 0.076, 0.017, 0.204, 0.014, gold, 'metal')
    for (const s of [-1, 1]) {
      box(f, s * 0.032, 0.13, 0.076, 0.014, 0.092, 0.015, gold, 'metal', -s * 0.78)
      box(f, s * 0.038, 0.065, 0.076, 0.013, 0.083, 0.015, gold, 'metal', -s * 1.015)
    }
    ball(f, 0, 0.207, 0.076, 0.017, 0.017, 0.01, gold, 'metal', 8)
  }
  ball(emblem, 0, 0, 0.076, 0.04, 0.04, 0.018, white, 'metal')
  for (const s of [-1, 1]) halo(base, 1.081 * s, -2.122, 2.2, 0.61, 0.29, 0xff9728, 0.54)
  bake(base)
}
