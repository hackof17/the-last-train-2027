// A miniature workshop. Bake transforms and material colours once, so thousands
// of trims, rivets and windows can share a handful of draw calls.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const TAU = Math.PI * 2
export const { sin, cos, PI, sqrt } = Math
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  parent.add(g)
  return g
}
const cache = new Map()
function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}
const metalVert = `
varying vec3 vNormal;
varying vec3 vColor;
varying vec3 vPos;
void main() {
  vColor=color;
  vNormal=normalize(normalMatrix*normal);
  vec4 p=modelViewMatrix*vec4(position,1.);
  vPos=p.xyz;
  gl_Position=projectionMatrix*p;
}`
const metalFrag = `
varying vec3 vNormal;
varying vec3 vColor;
varying vec3 vPos;
float band(float x,float w) {return exp(-x*x/w/w);}
void main(){
  vec3 n=normalize(vNormal);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float a=atan(r.x,r.z);
  float el=r.y+.055*sin(4.*a)+0.02*vPos.x;
  float gold=.32+.2*cos(a*3.)+.08*sin(a*7.)+.14*sin(a*12.);
  gold+=.68*band(el-.28,.4)+1.15*band(el-.65,.095)+.52*band(el+.54,.28);
  gold+=.90*band(a+.76,.27)+.8*band(a-1.35,.17)+.47*band(a-2.43,.55);
  gold*=1.-.71*band(el+.07,.1);
  gold*=.94+.055*cos(39.*a)+.018*cos(83.*a);
  float white=band(a+.85,.092)+band(a-1.47,.065)+.68*band(el-.65,.08);
  vec3 c=vColor*pow(max(.04,gold),1.85)+vec3(1.,.85,.57)*white*.56;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`

export function studio() {
  const m = {
    paint: new T.MeshPhongMaterial({ vertexColors: true, shininess: 20, specular: 0x25253b }),
    light: new T.MeshBasicMaterial({ vertexColors: true }),
    metal: new T.ShaderMaterial({ vertexColors: true, vertexShader: metalVert, fragmentShader: metalFrag }),
    snow: new T.MeshPhongMaterial({ vertexColors: true, shininess: 8, specular: 0x141e33 }),
  }
  const shade = stamp(false),
    light = stamp(true)
  function stamp(bright) {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d'),
      grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    const stops = bright
      ? [1, 0.64, 0.36, 0.19, 0.108, 0.057, 0.025, 0.009, 0]
      : [0.85, 0.8, 0.65, 0.46, 0.26, 0.11, 0.04, 0.01, 0]
    stops.forEach((a, i) => grad.addColorStop(i / 8, 'rgba(255,255,255,' + a + ')'))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
    return new T.CanvasTexture(c)
  }
  const sprites = new Map()
  function halo(g, x, y, z, w, h, c = 0xff932e, alpha = 0.6, shadow = false) {
    const key = [c, alpha, shadow].join()
    if (!sprites.has(key)) {
      const opt = {
        map: shadow ? shade : light,
        color: c,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
      }
      sprites.set(
        key,
        shadow
          ? new T.MeshBasicMaterial(opt)
          : new T.SpriteMaterial({ ...opt, blending: T.AdditiveBlending }),
      )
    }
    const obj = shadow
      ? new T.Mesh(
          cached('plane', () => new T.PlaneGeometry()),
          sprites.get(key),
        )
      : new T.Sprite(sprites.get(key))
    if (shadow) obj.rotation.x = -PI / 2
    obj.position.set(x, y, z)
    obj.scale.set(w, h, 1)
    obj.renderOrder = shadow ? 1 : 3
    g.add(obj)
    return obj
  }
  function model(g, geo, x, y, z, w, h, d, color, mat = 'paint', rz = 0, rx = 0, ry = 0) {
    const obj = new T.Mesh(geo, m[mat])
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.userData.tint = color
    obj.userData.finish = mat
    g.add(obj)
    return obj
  }
  const box = (g, x, y, z, w, h, d, c, mat, rz, rx, ry) =>
    model(
      g,
      cached('box', () => new T.BoxGeometry()),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      mat,
      rz,
      rx,
      ry,
    )
  const round = (g, x, y, z, w, h, d, r, c, mat, rz = 0) =>
    model(
      g,
      cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
      x,
      y,
      z,
      1,
      1,
      1,
      c,
      mat,
      rz,
    )
  const ball = (g, x, y, z, w, h, d, c, mat, n = 12) =>
    model(
      g,
      cached('s' + n, () => new T.SphereGeometry(1, n, Math.max(5, (n * 0.6) | 0))),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      mat,
    )
  function cylinder(g, x, y, z, t, b, h, c, mat = 'paint', n = 24, rz = 0, rx = 0) {
    const r = Math.max(t, b)
    return model(
      g,
      cached('cy' + [t / r, b / r, n].join(), () => new T.CylinderGeometry(t / r, b / r, 1, n)),
      x,
      y,
      z,
      r,
      h,
      r,
      c,
      mat,
      rz,
      rx,
    )
  }
  const disc = (g, x, y, z, r, h, c, mat, n = 32, rz = 0, rx = 0) =>
    cylinder(g, x, y, z, r, r, h, c, mat, n, rz, rx)
  const hoop = (g, x, y, z, r, t, c, mat = 'metal', upright = false, n = 96) =>
    model(
      g,
      cached('ring' + [t / r, n].join(), () => new T.TorusGeometry(1, t / r, 8, n)),
      x,
      y,
      z,
      r,
      r,
      r,
      c,
      mat,
      0,
      upright ? 0 : PI / 2,
    )
  function solid(g, pts, z, depth, color, mat, bevel = 0) {
    const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))
    const geo = new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
    })
    return model(g, geo, 0, 0, z, 1, 1, 1, color, mat)
  }
  function star(g, x, y, z, r, c, points = 5, mat = 'metal', thin = 0.46) {
    const pts = Array.from({ length: points * 2 }, (_, i) => {
      const t = (i * PI) / points,
        f = (i % 2 ? thin : 1) * r
      return [x + f * sin(t), y + f * cos(t)]
    })
    return solid(g, pts, z, r * 0.13, c, mat, r * 0.026)
  }
  function bake(root) {
    const batches = {},
      effects = []
    root.updateWorldMatrix(true, true)
    const inv = root.matrixWorld.clone().invert()
    root.traverse((obj) => {
      const key = obj.userData.finish
      if (!key) {
        if (obj.isSprite || obj.isMesh) effects.push(obj)
        return
      }
      const batch = (batches[key] ??= { p: [], n: [], i: [], c: [] })
      const { geometry: geo } = obj
      const trans = new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld)
      const nt = new T.Matrix3().getNormalMatrix(trans)
      const color = new T.Color(obj.userData.tint)
      const v = new T.Vector3(),
        offset = batch.p.length / 3
      const { position, normal } = geo.attributes
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(trans)
        batch.p.push(v.x, v.y, v.z)
        v.fromBufferAttribute(normal, i).applyNormalMatrix(nt)
        batch.n.push(v.x, v.y, v.z)
        batch.c.push(color.r, color.g, color.b)
      }
      if (geo.index) for (const i of geo.index.array) batch.i.push(offset + i)
      else for (let i = 0; i < position.count; i++) batch.i.push(offset + i)
    })
    for (const node of effects) root.attach(node)
    for (const node of [...root.children])
      if ((!node.isMesh && !node.isSprite) || node.userData.finish) root.remove(node)
    for (const [key, b] of Object.entries(batches)) {
      const geo = new T.BufferGeometry()
      for (const [name, array] of [
        ['position', b.p],
        ['color', b.c],
        ['normal', b.n],
      ])
        geo.setAttribute(name, new T.Float32BufferAttribute(array, 3))
      geo.setIndex(b.i)
      const mesh = new T.Mesh(geo, m[key])
      mesh.castShadow = key === 'paint' || key === 'snow'
      mesh.receiveShadow = mesh.castShadow
      root.add(mesh)
    }
    return root
  }
  return { box, round, ball, cylinder, disc, hoop, star, halo, model, bake, solid }
}
