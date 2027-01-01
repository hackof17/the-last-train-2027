import { group, sin, cos, TAU, PI } from '../workshop.js'
import * as T from 'three'

export function actor(parent, tools, kid) {
  const { box, round, disc, cylinder, ball, hoop, bake, halo, star } = tools
  const coat = kid ? 0xd61d22 : 0x164563,
    knit = kid ? 0xef3324 : 0x0e3145,
    trim = kid ? 0xffe6b4 : 0xe49231
  const shade = kid ? 0x951920 : 0x092640,
    scarf = kid ? 0xffbe38 : 0xb63023
  const hair = 0x381917,
    skin = 0xffbb82,
    gold = 0xe5a347,
    ink = 0x211321
  const root = group(parent),
    body = group(root),
    torso = group(body)
  const size = kid ? 0.43 : 0.58
  root.scale.setScalar(size)
  const shadow = halo(root, 0, 0.005, 0, 1.29, 0.83, 0x132447, 0.92, true)
  const legs = [],
    arms = [],
    eyes = [],
    gloves = []
  for (const s of [-1, 1]) {
    const leg = group(body, s * 0.107, 0.32, 0)
    cylinder(leg, 0, -0.123, 0, 0.082, 0.071, 0.254, 0x263155, 'paint', 16)
    disc(leg, 0, -0.196, 0, 0.085, 0.083, 0x663030)
    disc(leg, 0, -0.163, 0, 0.09, 0.041, trim)
    round(leg, 0, -0.254, 0.024, 0.174, 0.12, 0.267, 0.053, 0x522423)
    round(leg, 0, -0.295, 0.022, 0.178, 0.052, 0.268, 0.022, 0x211525)
    legs.push(bake(leg))
    const arm = group(body, s * 0.176, 0.633, 0.006)
    ball(arm, 0, -0.122, 0, 0.09, 0.185, 0.099, coat, 'paint', 20)
    disc(arm, 0, -0.249, 0, 0.087, 0.061, trim)
    ball(arm, 0, -0.322, 0, 0.077, 0.094, 0.084, shade)
    ball(arm, -s * 0.048, -0.308, 0.05, 0.046, 0.055, 0.042, shade)
    arms.push(bake(arm))
    gloves.push(group(arm, 0, -0.33, 0.03))
  }
  cylinder(torso, 0, 0.463, 0, 0.172, 0.253, 0.367, coat, 'paint', 32)
  ball(torso, 0, 0.616, 0, 0.201, 0.113, 0.176, coat, 'paint', 24)
  disc(torso, 0, 0.295, 0, 0.255, 0.046, shade)
  for (let i = 0; i < 3; i++)
    ball(torso, 0, 0.361 + i * 0.101, 0.241 - 0.022 * i, 0.024, 0.024, 0.019, gold, 'metal')
  for (const s of [-1, 1])
    round(torso, 0.147 * s, 0.411, 0.181, 0.112, 0.039, 0.025, 0.01, shade, 'paint', s * -0.61)
  round(torso, 0.096, 0.538, 0.205, 0.119, 0.286, 0.057, 0.022, scarf, 'paint', 0.31)
  for (let j = 0; j < 5; j++)
    box(torso, 0.092 + j * 0.024, 0.391 + j * 0.007, 0.21, 0.012, 0.066, 0.031, scarf)
  ball(torso, 0, 0.685, 0, 0.241, 0.089, 0.24, scarf, 'paint', 32)
  hoop(torso, 0, 0.708, 0, 0.194, 0.048, scarf, 'paint', false, 36)
  bake(torso)
  const head = group(body, 0, 0.904, 0),
    face = group(head)
  if (!kid) head.scale.setScalar(0.94)
  ball(face, 0, 0.009, -0.035, 0.292, 0.299, 0.26, hair, 'paint', 32)
  ball(face, 0, -0.012, 0.037, 0.284, 0.254, 0.255, skin, 'paint', 44)
  for (const s of [-1, 1]) {
    ball(face, s * 0.27, -0.041, 0.026, 0.05, 0.068, 0.048, skin)
    ball(face, s * 0.174, -0.081, 0.216, 0.057, 0.032, 0.018, 0xff7964, 'paint', 16).rotation.y = s * 0.67
    const eye = group(head, s * 0.108, -0.021, 0.276)
    ball(eye, 0, 0, 0, 0.025, 0.042, 0.018, ink, 'paint', 18)
    ball(eye, -0.007, 0.014, 0.016, 0.008, 0.011, 0.008, 0xfff3df, 'light', 8)
    eyes.push(bake(eye))
    ball(face, s * 0.105, 0.057, 0.267, 0.047, 0.011, 0.012, hair, 'paint', 16).rotation.z = s * -0.087
    if (kid) {
      ball(face, s * 0.266, -0.103, -0.039, 0.088, 0.147, 0.087, hair, 'paint', 20)
      ball(face, s * 0.26, -0.215, -0.034, 0.061, 0.077, 0.059, hair, 'paint', 18)
      disc(face, s * 0.26, -0.199, -0.034, 0.062, 0.034, trim)
    } else {
      hoop(face, s * 0.109, -0.017, 0.296, 0.082, 0.009, ink, 'paint', true, 36)
      box(face, s * 0.224, -0.004, 0.187, 0.014, 0.016, 0.215, ink, 'paint', 0, 0, s * -0.31)
    }
  }
  if (!kid) box(face, 0, -0.006, 0.299, 0.06, 0.016, 0.018, ink)
  ball(face, 0, -0.063, 0.289, 0.031, 0.024, 0.026, 0xf38552)
  for (let i = 0; i < 11; i++) {
    const u = (i - 5) / 5
    ball(face, u * 0.043, -0.131 + 0.021 * u * u, 0.265, 0.009, 0.009, 0.008, 0x8b342b, 'paint', 8)
  }
  for (let i = -2; i <= 2; i++)
    ball(
      face,
      0.081 * i,
      0.129,
      0.244 - Math.abs(i) * 0.022,
      0.063,
      0.074 + 0.014 * sin(i * 6),
      0.047,
      hair,
      'paint',
      18,
    ).rotation.z = -0.541
  ball(face, 0, 0.165, -0.009, 0.319, 0.242, 0.309, knit, 'paint', 32)
  disc(face, 0, 0.151, 0, 0.329, 0.107, knit, 'paint', 48)
  for (let i = 0; i < 56; i++) {
    const a = (TAU * i) / 56
    ball(face, 0.324 * sin(a), 0.145, 0.324 * cos(a), 0.015, 0.053, 0.015, knit, 'paint', 8)
  }
  hoop(face, 0, 0.106, 0, 0.315, 0.017, trim, 'paint', false, 48)
  if (kid) {
    ball(face, 0, 0.428, 0, 0.099, 0.095, 0.097, 0xffe7cb, 'snow', 24)
    star(face, 0, 0.16, 0.349, 0.052, trim, 5, 'metal')
  } else {
    round(face, 0, 0.165, 0.335, 0.108, 0.068, 0.019, 0.008, 0x995c32)
    box(face, 0, 0.167, 0.347, 0.047, 0.025, 0.01, gold, 'metal')
  }
  bake(face)
  const lantern = group(root)
  if (kid) {
    const f = group(lantern)
    hoop(f, 0, -0.073, 0, 0.073, 0.008, gold, 'metal', true, 24)
    disc(f, 0, -0.139, 0, 0.087, 0.045, gold, 'metal')
    ball(f, 0, -0.258, 0, 0.148, 0.143, 0.136, 0xff6421, 'light', 24)
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12
      const path = []
      for (let j = 0; j < 13; j++) {
        const b = (j / 12 - 0.5) * 2.21
        path.push(new T.Vector3(0.149 * sin(a) * cos(b), -0.258 + 0.144 * sin(b), 0.137 * cos(a) * cos(b)))
      }
      tools.model(
        f,
        new T.TubeGeometry(new T.CatmullRomCurve3(path), 13, 0.005, 5, false),
        0,
        0,
        0,
        1,
        1,
        1,
        0xcb2712,
      )
    }
    disc(f, 0, -0.381, 0, 0.079, 0.043, gold, 'metal')
    cylinder(f, 0, -0.461, 0, 0.011, 0.029, 0.122, 0xf3380e)
    star(f, 0, -0.26, 0.14, 0.052, 0xffed8a, 5, 'light')
    halo(f, 0, -0.257, 0.1, 1.17, 1.17, 0xff7417, 0.87)
    bake(f)
  }
  const light = new T.PointLight(0xff8c27, 0, 0.75, 1.6)
  if (kid) lantern.add(light)
  light.position.set(0, -0.255, 0.03)
  // Arms pivot at the shoulders. Keep the lantern vertical as the hand rises.
  const v = new T.Vector3()
  function pose(
    t,
    {
      x,
      z,
      y = 0,
      yaw = 0,
      look = 0,
      nod = 0,
      stride = 0,
      step = 0,
      wave = 0,
      hug = 0,
      crouch = 0,
      carry = false,
    },
  ) {
    root.position.set(x, y, z)
    root.rotation.y = yaw
    body.position.y = Math.abs(sin(step)) * 0.049 * stride - 0.204 * crouch + 0.007 * sin(t * 3)
    head.rotation.set(nod, look, 0.031 * sin(t * 3.15) + 0.11 * hug)
    body.rotation.x = 0.146 * crouch + 0.049 * stride
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1,
        run = s * sin(step) * stride
      legs[i].rotation.x = 0.68 * run - crouch * (i ? 1.25 : -1.29)
      arms[i].rotation.order = 'ZXY'
      arms[i].rotation.z = s * (0.236 + 0.048 * cos(2.64 * t) + 0.148 * stride + 0.286 * hug)
      arms[i].rotation.x = -0.076 - 0.61 * run - 1.36 * hug
      if (i === (kid ? 1 : 0) && wave > 0) arms[i].rotation.z += s * (2.15 + 0.264 * sin(8 * t)) * wave
      if (carry && i === 0) {
        arms[i].rotation.x = -1.15 + 0.056 * sin(t * 2.22)
        arms[i].rotation.z = -0.461
      }
      eyes[i].scale.y = 0.071 + 0.929 * Math.min(1, Math.abs(sin((t + (kid ? 0.3 : 1.1)) * 1.016)) * 14)
    }
    shadow.scale.x = 1.29 + crouch * 0.37
    lantern.visible = !!carry
    if (carry) {
      gloves[0].getWorldPosition(v)
      lantern.position.copy(root.worldToLocal(v))
      lantern.rotation.z = 0.089 * cos(t * 3.12)
      light.intensity = 0.091 + 0.007 * sin(9 * t)
    }
  }
  return { root, pose, lantern }
}

export function luggage(parent, tools) {
  const { box, round, ball, bake, halo } = tools
  const g = group(parent)
  round(g, 0, 0.103, 0, 0.264, 0.19, 0.129, 0.018, 0x92401d)
  for (const s of [-1, 1]) {
    round(g, s * 0.079, 0.104, 0, 0.021, 0.198, 0.137, 0.005, 0x55291c)
    box(g, s * 0.08, 0.141, 0.073, 0.02, 0.023, 0.015, 0xe19437, 'metal')
    for (const j of [-1, 1])
      ball(g, s * 0.116, 0.101 + 0.078 * j, 0.053, 0.021, 0.018, 0.021, 0xf0ad4e, 'metal')
    box(g, 0.039 * s, 0.214, 0, 0.013, 0.034, 0.018, 0x5c3125)
  }
  round(g, 0, 0.23, 0, 0.094, 0.019, 0.021, 0.006, 0x5c3125)
  halo(g, 0, 0.004, 0, 0.545, 0.295, 0x0b2246, 0.92, true)
  return bake(g)
}
