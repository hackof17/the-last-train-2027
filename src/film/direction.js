import * as T from 'three'
import { studio, group, TAU, PI, sin, cos } from '../workshop.js'
import { village } from '../village.js'
import { actor } from './actors.js'
import { line, ease, lerp } from './set.js'

function clockSquare(scene, tools) {
  const { disc, box, ball, bake, halo } = tools
  const town = group(scene),
    models = village(town, tools, true)
  const clock = group(town, 0.26, 0.404, -0.49, -0.22)
  const hands = []
  for (let k = 0; k < 4; k++) {
    const f = group(clock, 0, 0, 0, (k * PI) / 2)
    for (const [i, length] of [0.146, 0.197, 0.242].entries()) {
      const arm = group(f, 0, 0, 0.514 + 0.007 * i)
      box(
        arm,
        0,
        length * 0.39,
        0,
        i === 0 ? 0.024 : i === 1 ? 0.015 : 0.005,
        length * 1.22,
        0.006,
        i === 2 ? 0xb81b0c : 0x20101a,
      )
      hands.push([bake(arm), i])
    }
    const cap = group(f, 0, 0, 0.539)
    ball(cap, 0, 0, 0, 0.018, 0.018, 0.009, 0xb1200b)
    bake(cap)
  }
  const bulbs = models.children.find(
    (m) => m.isMesh && m.material.vertexColors && m.material.isMeshBasicMaterial,
  )
  const colors = bulbs.geometry.attributes.color,
    original = colors.array.slice()
  const pos = bulbs.geometry.attributes.position
  const lamps = models.children.filter(
    (m) => m.isSprite || (m.isMesh && m.material.transparent && m.material.color.r > 0.6),
  )
  const strengths = lamps.map((m) => m.material.opacity)
  lamps.forEach((l) => (l.material = l.material.clone()))
  const pools = [
    [-0.76, -0.762, 1.062],
    [0.75, -0.863, 1.308],
    [1.24, -0.61, 0.476],
    [-0.44, 0.62, 0.185],
  ]
  const lights = pools.map(([x, y, z]) => {
    const l = new T.PointLight(0xff8f32, 1, 1.85, 1.6)
    l.position.set(x, y, z)
    town.add(l)
    return l
  })
  const reveal = (x, y, z, t) =>
    y > -0.19
      ? 1
      : ease(
          t,
          37.13 + (1.7 + x) * 0.97 + 0.078 * sin(17 * z),
          37.49 + (1.7 + x) * 0.97 + 0.078 * sin(17 * z),
        )
  let previous = -1
  function windows(time) {
    const t = Math.min(41, time)
    if (previous === t) return
    previous = t
    for (let i = 0; i < colors.count; i++) {
      const a = reveal(pos.getX(i), pos.getY(i), pos.getZ(i), t)
      colors.setXYZ(
        i,
        lerp(0.003, original[i * 3], a),
        lerp(0.017, original[i * 3 + 1], a),
        lerp(0.04, original[i * 3 + 2], a),
      )
    }
    colors.needsUpdate = true
    lamps.forEach((l, i) => {
      const { x, y, z } = l.position
      l.material.opacity = strengths[i] * reveal(x, y, z, t)
    })
    lights.forEach((l, i) => {
      l.intensity = (i === 3 ? 0.91 : 1.2) * reveal(...pools[i], t)
    })
  }
  const hill = group(scene)
  ball(hill, 0, -0.904, 4, 4.11, 0.604, 1.341, 0xaccfff, 'snow', 64)
  bake(hill)
  const kid = actor(scene, tools, true),
    dad = actor(scene, tools, false)
  dad.root.scale.setScalar(0.588)
  return (t, shot) => {
    const watching = shot === 7
    windows(t)
    hands.forEach(([arm, i]) => {
      const left = Math.max(0, 46.5 - t)
      const tick = Math.floor(left) + ease(left % 1, 0, 0.135)
      arm.rotation.z = (TAU * (i === 2 ? tick : left)) / (i === 0 ? 43200 : i === 1 ? 3600 : 60)
    })
    kid.root.visible = dad.root.visible = hill.visible = watching
    if (watching) {
      dad.pose(t, { x: -0.157, y: -0.303, z: 4.005, yaw: 3.14, look: -0.105 * sin(t), nod: -0.22 })
      kid.pose(t, {
        x: 0.151,
        y: -0.303,
        z: 4.012,
        yaw: -3.07,
        look: sin(t) * 0.14,
        nod: -0.27,
        wave: ease(t, 47, 48) * (1 - ease(t, 50.2, 50.8)),
      })
    }
  }
}
export function stage() {
  const canvas = document.createElement('canvas')
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(37, 1, 0.021, 65)
  const key = new T.DirectionalLight(0xd4e6ff, 1.56)
  key.position.set(-3, 5, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 21 })
  key.shadow.normalBias = 0.006
  key.shadow.bias = -0.00021
  const rim = new T.DirectionalLight(0x719fed, 2.68)
  rim.position.set(2, 3, -4)
  const fill = new T.HemisphereLight(0xbdd6ff, 0x7c7392, 1.03)
  const amber = new T.DirectionalLight(0xffc897, 0.581)
  amber.position.set(3, 0.75, 3)
  scene.add(key, key.target, fill, rim, amber)
  const railway = group(scene),
    square = group(scene),
    tools = studio()
  const playRail = line(railway, tools),
    playTown = clockSquare(square, tools)
  const fog = new T.FogExp2(0x27477b, 0.083)
  return {
    canvas,
    resize(w, h) {
      renderer.setSize(w, h, false)
      cam.aspect = w / h
    },
    draw(t, shot) {
      const ratio = cam.aspect,
        portrait = Math.max(0, Math.min(1, (1.21 - ratio) * 1.47))
      const railwayShot = shot < 5
      railway.visible = railwayShot
      square.visible = !railwayShot
      if (railwayShot) playRail(t, shot)
      else playTown(t, shot)
      function lens(x, y, z, tx, ty, tz, fov) {
        cam.position.set(x, y, z)
        cam.lookAt(tx, ty, tz)
        cam.fov = fov
        cam.updateProjectionMatrix()
      }
      const engine = -1.58 + t * 0.721
      let a
      switch (shot) {
        case 0:
          a = t / 7.8
          lens(
            1.31 + a * 0.91,
            1.39 - 0.7 * a,
            8.39 - 1.49 * a,
            lerp(0.174 + a * 0.784, engine - 0.26, portrait),
            1.24 - 0.48 * a,
            0.1,
            37 + portrait * 17,
          )
          break
        case 1:
          a = (t - 7.8) / 6.6
          lens(
            engine + 1.74 - a * 1.241,
            0.377 + 0.281 * a,
            1.883 + 0.458 * a,
            engine + lerp(-0.206 - 0.253 * a, 0.076, portrait),
            0.343 + 0.092 * a,
            0,
            31.5 + 23 * portrait,
          )
          break
        case 2:
          a = (t - 14.4) / 6
          lens(
            0.284 + a * 0.207,
            0.488 + 0.047 * a,
            -0.435 + a * 0.571,
            lerp(0.785, 0.665, portrait),
            0.395,
            0.982,
            34.8 + 16 * portrait,
          )
          break
        case 3:
          a = (t - 20.4) / 7.1
          lens(
            0.743 + 0.085 * a,
            0.697 + 0.103 * a,
            1.73,
            lerp(0.314, 0.585, portrait),
            0.322,
            0.547,
            55.6 + portrait * 15.4,
          )
          break
        case 4:
          a = ease(t, 29.3, 35.2)
          lens(
            0.453 - 0.726 * a,
            0.512 + 0.066 * a,
            3.026 - 0.661 * a + portrait * (1.616 - 1.376 * a),
            -0.087 + 0.037 * portrait,
            0.388 + 0.052 * a,
            0.963,
            37.3 + portrait * (25 - 12 * a),
          )
          break
        case 5:
          a = (t - 37) / 4.5
          lens(
            -1.046 + 1.956 * a,
            0.314 + 0.821 * a,
            5.699 - 0.51 * a,
            0,
            -0.235 + 0.336 * a,
            0.296,
            38 + portrait * 22,
          )
          break
        case 6:
          a = (t - 41.5) / 5
          lens(
            -0.656 + 0.557 * a,
            0.459 + 0.121 * a,
            1.828 - 0.544 * a,
            lerp(-0.126, 0.154, portrait),
            0.416 + portrait * 0.19,
            -0.092,
            34.4 + portrait * 24,
          )
          break
        case 7:
          a = (t - 46.5) / 8
          lens(
            0.197 - 0.407 * a,
            0.304 + 0.248 * a,
            5.486 + 0.769 * a,
            0,
            1.127 + 0.095 * a,
            0,
            49 + portrait * 15,
          )
          break
      }
      const target = shot === 1 ? engine : 0
      key.target.position.x = target
      key.position.x = target - 3
      key.intensity = shot <= 1 ? 1.09 : shot === 7 ? 0.82 : 1.476
      rim.intensity = shot === 2 ? 1.31 : 2.32
      amber.intensity = shot === 7 ? 0.09 : shot < 2 ? 0.29 : 0.53
      const burst = shot === 7 ? 1.4 * Math.exp(-6 * ((t - 46.5) % 1.61)) : 0
      fill.intensity = (shot < 2 ? 0.69 : shot === 7 ? 0.56 : 1.067) + burst
      scene.fog = shot < 5 ? fog : null
      fog.density = [0.051, 0.117, 0.194, 0.156, 0.112][shot] || 0
      renderer.render(scene, cam)
      return canvas
    },
  }
}
