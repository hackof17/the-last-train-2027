import * as T from 'three'
import { group, random, sin, cos, PI, TAU } from '../workshop.js'
import { train } from '../railway.js'
import { actor, luggage } from './actors.js'

const blue = 0x18273f,
  trim = 0xe5a84c,
  wood = 0x572625,
  snow = 0xd8edff,
  ember = 0xffd278
const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
export const ease = (t, a, b) => {
  const u = ramp(t, a, b)
  return u * u * (3 - 2 * u)
}
export const lerp = (a, b, f) => a + (b - a) * f

export function line(scene, tools) {
  const { box, ball, round, disc, hoop, cylinder, bake, solid, halo, star, model } = tools
  const rng = random(45771)
  const bridge = group(scene),
    street = group(scene),
    platform = group(scene)
  const town = group(street),
    nearSide = group(street)
  const arch = group(bridge),
    rails = group(scene),
    railset = group(rails)
  // Arched viaduct with individual sandstone voussoirs and cast iron railings.
  for (let i = -6; i <= 7; i++) {
    const x = i * 1.84
    const top = [
      [-0.922, -0.08],
      [0.922, -0.08],
      [0.922, -2.36],
      [0.726, -2.36],
    ]
    for (let j = 0; j <= 24; j++) {
      const a = (j * PI) / 24
      top.push([0.726 * cos(a), -1.023 + 0.726 * sin(a)])
    }
    top.push([-0.726, -2.36], [-0.922, -2.36])
    const a = group(arch, x, 0, 0)
    solid(a, top, -0.33, 0.66, 0x31425e, 'paint')
    for (let j = 0; j < 19; j++) {
      const angle = ((j + 0.5) * PI) / 19
      box(
        a,
        0.78 * cos(angle),
        -1.023 + 0.78 * sin(angle),
        0.338,
        0.119,
        0.122,
        0.048,
        j % 2 ? 0x50617c : 0x465578,
        'paint',
        angle,
      )
    }
    box(a, 0.92, -1.44, 0, 0.294, 1.822, 0.773, 0x344668)
    for (let j = 0; j < 3; j++) box(a, 0.92, -0.487 - j * 0.325, 0, 0.336, 0.046, 0.803, 0x627a92)
    box(a, 0.92, -0.364, 0.41, 0.1, 0.1, 0.026, trim, 'metal', PI / 4)
    for (let j = 0; j < 8; j++) {
      const p = j * 0.23 - 0.92
      box(a, p, 0.013, 0.341, 0.021, 0.203, 0.021, blue)
      ball(a, p, 0.091, 0.342, 0.023, 0.023, 0.023, ember, 'light', 8)
    }
  }
  box(arch, 0, -0.11, 0, 24, 0.073, 0.81, snow, 'snow')
  box(arch, 0, -0.067, 0, 24, 0.075, 0.757, blue)
  box(arch, 0, -0.026, 0, 24, 0.045, 0.739, snow, 'snow')
  for (const s of [-1, 1]) box(arch, 0, 0.086, 0.34 * s, 24, 0.017, 0.02, trim, 'metal')
  for (const s of [-1, 1]) box(railset, 0, -0.011, s * 0.142, 30, 0.026, 0.032, 0x83634d, 'metal')
  for (let i = -115; i <= 115; i++) box(railset, i * 0.124, -0.035, 0, 0.06, 0.041, 0.437, wood)
  bake(railset)
  // Layered branches have irregular tips so the forest reads in silhouette.
  const shapes = []
  for (let c = 0; c < 5; c++) {
    const p = [],
      idx = [],
      n = 18
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n,
          r = [0, 0.905, 1, 0.68, 0.017][j] * (i % 2 ? 0.84 : 1 + rng() * 0.15)
        const h = [0.04, 0, 0.08, 0.33, 1][j] + 0.1 * r * (i % 2 ? 1 : -0.52)
        p.push(r * sin(a), h, r * cos(a))
        const k = j * n + i,
          b = j * n + ((i + 1) % n)
        if (j) idx.push(k - n, b - n, k, k, b - n, b)
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    shapes.push(geo)
  }
  function pine(root, x, y, z, h, dark = false) {
    const tree = group(root, x, y, z, rng() * TAU)
    tree.scale.setScalar(h)
    disc(tree, 0, 0.104, 0, 0.03, 0.204, wood, 'paint', 7)
    const layers = dark ? 4 : 6
    for (let j = 0; j < layers; j++) {
      const v = j / layers,
        base = 0.077 + 0.906 * v,
        r = 0.215 - 0.165 * v,
        ht = 0.37 - 0.135 * v
      const geo = shapes[j % 5]
      model(tree, geo, 0, base, 0, r, ht, r, dark ? 0x08182e : 0x103445)
      if (!dark) model(tree, geo, 0, base + 0.042, 0, r * 0.94, ht * 0.94, r * 0.94, snow, 'snow')
    }
  }
  const woods = group(bridge)
  for (let j = 0; j < 53; j++) {
    const x = -12 + j * 0.452,
      z = -1.71 - rng() * 4.78
    pine(woods, x, -0.954, z, 0.62 + rng() * 1.95, j % 3 === 0)
    pine(woods, x, -2.44, 1.03 + rng() * 1.74, 0.51 + rng() * 1.596)
  }
  for (let j = 0; j < 17; j++)
    pine(woods, -10 + j * 1.2, -2.4, 3.65 + rng() * 1.47, 1.485 + rng() * 1.395, true)
  bake(woods)
  function lamp(g, x, z, high = 1) {
    const f = group(g, x, 0, z)
    f.scale.setScalar(high)
    disc(f, 0, 0.148, 0, 0.07, 0.295, blue, 'paint', 12)
    disc(f, 0, 0.559, 0, 0.024, 0.835, blue, 'paint', 12)
    for (const y of [0.262, 0.31, 0.857, 0.892]) disc(f, 0, y, 0, 0.041, 0.021, trim, 'metal', 12)
    cylinder(f, 0, 0.939, 0, 0.105, 0.037, 0.055, blue, 'paint', 6)
    cylinder(f, 0, 1.045, 0, 0.089, 0.07, 0.17, 0xffd676, 'light', 6)
    for (let i = 0; i < 6; i++)
      box(f, 0.083 * sin((i * PI) / 3), 1.044, 0.083 * cos((i * PI) / 3), 0.008, 0.178, 0.008, blue)
    cylinder(f, 0, 1.167, 0, 0.027, 0.135, 0.08, blue, 'paint', 6)
    cylinder(f, 0, 1.192, 0, 0.009, 0.12, 0.076, snow, 'snow', 6)
    ball(f, 0, 1.226, 0, 0.02, 0.036, 0.02, trim, 'metal')
    for (const z of [-0.051, 0.051]) halo(f, 0, 1.045, z, 0.776, 0.776, 0xff8f22, 0.85)
  }
  for (let i = -5; i <= 5; i++) lamp(arch, i * 3.68 + 0.92, -0.34, 0.787)
  bake(arch)
  // Station plaza, tiled boarding edge, lit cottages and garlands.
  const deck = group(platform)
  box(deck, 0, -0.138, 0, 27, 0.16, 8.4, 0xbbd6ed, 'snow')
  box(deck, 0, -0.138, 2.354, 27, 0.436, 4.03, 0x5a5364)
  box(deck, 0, 0.072, 2.354, 27, 0.034, 4.03, snow, 'snow')
  for (let i = -42; i <= 42; i++) {
    box(deck, i * 0.313, 0.07, 0.391, 0.303, 0.042, 0.124, 0x9b7761)
    box(deck, i * 0.313, 0.092, 0.475, 0.314, 0.004, 0.025, 0xc18848)
  }
  for (const x of [-3.7, -1.53, 1.589, 3.7]) {
    const g = group(deck, x, 0.089, 0.636)
    lamp(g, 0, 0, 0.84)
    halo(g, 0, 0.003, 0, 1.69, 0.795, 0xff9d49, 0.55, true)
  }
  for (let i = 0; i < 27; i++) {
    const x = -7.3 + i * 0.583
    pine(town, x, -0.15, -(i % 3 === 0 ? 1.29 : 3.48) - rng() * 0.311, 0.56 + rng() * 1.48)
    pine(nearSide, x, 0.059, 2.87 + rng() * 0.712, 0.78 + rng() * 1.675)
  }
  for (const z of [-2.44, 2.81]) {
    for (let j = -4; j < 5; j++) {
      const f = group(z > 0 ? nearSide : town, j * 1.42, 0, z, z > 0 ? PI : 0)
      const h = 0.53 + rng() * 0.388
      solid(
        f,
        [
          [-0.569, 0],
          [0.569, 0],
          [0.569, h],
          [0, h + 0.518],
          [-0.569, h],
        ],
        -0.32,
        0.643,
        [0xbb7139, 0x835143, 0x1c5062, 0xae4433][(j + 5) % 4],
      )
      for (const s of [-1, 1]) {
        box(f, s * 0.303, h + 0.288, 0, 0.864, 0.115, 0.856, snow, 'snow', -s * 0.724)
        for (let j = 0; j < 2; j++) {
          const y = 0.304 + j * 0.319
          if (y > h - 0.07) continue
          box(f, 0.304 * s, y, 0.345, 0.221, 0.267, 0.05, 0xffb732, 'light')
          box(f, 0.304 * s, y, 0.375, 0.018, 0.267, 0.016, wood)
          box(f, 0.304 * s, y, 0.375, 0.221, 0.019, 0.016, wood)
          halo(f, 0.304 * s, y, 0.398, 0.878, 0.917, 0xff7b20, 0.65)
        }
      }
      box(f, 0, 0.246, 0.364, 0.179, 0.5, 0.077, wood)
      disc(f, 0, h + 0.095, 0.351, 0.115, 0.041, ember, 'light', 24, 0, PI / 2)
    }
  }
  for (const z of [2.18, -1.03]) {
    const garland = z > 0 ? nearSide : town
    for (let i = -50; i <= 50; i++) {
      const x = i * 0.137,
        y = 0.97 + 0.095 * sin(x * 3.7) + (z < 0 ? 0.25 : 0)
      box(garland, x, y, z, 0.141, 0.008, 0.008, blue, 'paint', 0.345 * cos(x * 3.7))
      ball(garland, x, y - 0.021, z, 0.016, 0.023, 0.016, i % 3 ? ember : 0xff873c, 'light', 9)
      halo(garland, x, y - 0.022, z, 0.176, 0.176, 0xff9423, 0.87)
    }
  }
  // Enamel platform sign, oriented towards the track.
  const sign = group(nearSide, 1.216, 0.09, 1.835, PI - 0.08)
  for (const s of [-1, 1]) box(sign, s * 0.381, 0.419, 0, 0.043, 0.849, 0.05, wood)
  round(sign, 0, 0.734, 0, 1.029, 0.361, 0.067, 0.032, trim, 'metal')
  round(sign, 0, 0.927, 0, 1.091, 0.061, 0.125, 0.026, snow, 'snow')
  const plate = document.createElement('canvas')
  plate.width = 768
  plate.height = 242
  const pen = plate.getContext('2d')
  pen.fillStyle = '#0c3641'
  pen.fillRect(0, 0, 768, 242)
  pen.strokeStyle = '#ffde99'
  pen.lineWidth = 4
  pen.strokeRect(12, 12, 744, 218)
  pen.textAlign = 'center'
  pen.fillStyle = '#ffefcc'
  pen.font = '94px Film,serif'
  pen.fillText('冬  雪  站', 384, 131)
  pen.font = '34px Georgia'
  pen.fillText('D O N G X U E', 384, 195)
  const tex = new T.CanvasTexture(plate)
  tex.colorSpace = T.SRGBColorSpace
  const board = new T.Mesh(new T.PlaneGeometry(0.988, 0.318), new T.MeshBasicMaterial({ map: tex }))
  board.position.set(0, 0.735, 0.035)
  sign.add(board)
  bake(town)
  bake(nearSide)
  bake(deck)

  const convoy = train(rails, tools, true)
  const headlamp = new T.PointLight(0xffc473, 0.342, 1.55, 1.6)
  convoy.add(headlamp)
  headlamp.position.set(0.58, 0.31, 0.047)
  const glow = halo(convoy, 0.463, 0.321, 0.074, 1.02, 0.883, 0xffb13d, 0.62)
  const wheels = group(convoy)
  const couplings = group(wheels)
  for (let j = 0; j < 6; j++) box(couplings, -0.423 - 0.846 * j, 0.131, 0, 0.133, 0.057, 0.129, blue)
  bake(couplings)
  const rod = group(wheels)
  for (const side of [-1, 1]) {
    box(rod, -0.052, 0.084, 0.216 * side, 0.479, 0.019, 0.015, trim, 'metal')
    for (const x of [-0.244, -0.082, 0.162])
      disc(rod, x, 0.081, side * 0.226, 0.016, 0.018, trim, 'metal', 12, 0, PI / 2)
  }
  bake(rod)
  const steam = Array.from({ length: 26 }, (_, i) => {
    const p = halo(rails, 0, 0, 0, 1, 1, 0xb1c7e9, 0.5)
    p.material = p.material.clone()
    return p
  })
  const girl = actor(platform, tools, true),
    father = actor(platform, tools, false),
    bag = luggage(platform, tools)
  const lampGlow = new T.PointLight(0xffbb6b, 1.1, 2.78, 1.8)
  platform.add(lampGlow)
  const secondLight = new T.PointLight(0xff9852, 0.37, 2.15, 1.8)
  secondLight.position.set(-1.33, 0.967, 0.742)
  platform.add(secondLight)
  return (t, shot) => {
    const home = shot >= 2
    nearSide.visible = shot === 2
    platform.visible = home
    bridge.visible = !home
    street.visible = home
    const stop = ramp(t, 20.4, 27.6)
    const x = home ? 1.27 - 5.08 * (1 - stop) ** 2 : -1.58 + t * 0.721
    convoy.position.x = x
    rod.position.set(0.047 * sin(11 * x), 0.049 * cos(11 * x), 0)
    glow.material.opacity = 0.56 + 0.073 * sin(17 * t)
    for (let i = 0; i < steam.length; i++) {
      const f = (t * 0.489 + i / steam.length) % 1,
        p = steam[i]
      p.position.set(
        x + 0.228 - f * (home ? lerp(1.85, 0.388, stop) : 1.99) + 0.051 * sin(i * 75),
        0.61 + 0.793 * f + 0.048 * f * sin(i * 27),
        0.033 * cos(i * 14),
      )
      p.scale.setScalar(0.091 + f * 0.849)
      p.material.opacity = 0.356 * (1 - f) ** 1.24
    }
    if (!home) return
    const greet = ease(t, 27.5, 28.9) * (1 - ease(t, 30.2, 31.28))
    const rush = ease(t, 29.6, 33.49),
      reach = ease(t, 32.42, 33.6)
    const crouch = ease(t, 31.65, 33.26)
    const lift = ease(t, 33.63, 34.81)
    const run = ease(t, 29.6, 30.12) * (1 - ease(t, 32.74, 33.46))
    const dx = lerp(-0.893, -0.182, ease(t, 27.4, 31.91))
    const gx = lerp(0.674, 0.046, rush)
    father.root.visible = t >= 27.5
    bag.visible = father.root.visible
    bag.position.set(-0.627, 0.091, 1.019)
    const gy = 0.09 + 0.129 * lift
    father.pose(t, {
      x: dx,
      z: 0.95 - 0.082 * reach,
      y: 0.09,
      yaw: lerp(0.94, 1.44, reach),
      step: 6.17 * t,
      stride: ease(t, 27.4, 27.99) * (1 - ease(t, 31.3, 31.96)) * 0.55,
      wave: greet,
      nod: 0.079 + 0.024 * crouch,
      look: 0.15 + 0.395 * reach,
      crouch: crouch - lift * 0.88,
      hug: reach,
    })
    if (t < 27.5 && girl.lantern.parent !== girl.root) {
      girl.root.add(girl.lantern)
      girl.lantern.scale.setScalar(1)
      girl.lantern.rotation.set(0, 0, 0)
    }
    girl.pose(t, {
      x: gx,
      z: 1.014 + 0.076 * reach,
      y: gy,
      yaw: t < 27.5 ? lerp(-2.74, -1.87, ease(t, 18.8, 26.98)) : -1.17 - 0.688 * reach,
      step: 9.7 * t,
      stride: run,
      nod: -0.104 - 0.022 * reach,
      look: -0.225 * cos(t * 0.946) + 0.089 * reach,
      carry: t < 27.5,
      wave: ease(t, 24.98, 26.169) * (1 - ease(t, 28.808, 29.426)),
      hug: ease(t, 29, 30),
    })
    if (t >= 27.5) {
      const prop = girl.lantern
      if (prop.parent !== platform) platform.add(prop)
      prop.visible = true
      prop.scale.setScalar(0.43)
      prop.position.set(0.796, 0.29, 1.004)
      prop.rotation.set(0, 0.15, 0)
    }
    lampGlow.position.set(gx - 0.416, 0.838, t < 20.4 ? 0.583 : 1.764)
    lampGlow.intensity = t < 20.4 ? 0.384 : 0.775
  }
}
