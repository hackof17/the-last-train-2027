import * as T from 'three'
import { studio, random, group, cos, sin } from './workshop.js'
import { village } from './village.js'
import { train, pedestal } from './railway.js'

const sphereVert = `
varying vec3 v;
varying vec3 n;
void main(){
  v=position;
  n=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const sphereFrag = `
varying vec3 v;
varying vec3 n;
uniform float drift;
float line(float x,float w){return exp(-x*x/(w*w));}
float brush(float a,float r,float angle,float length,float dist,float width){
  return line(a-angle,length)*line(r-dist,width);
}
void main(){
  if(v.y < -2.066) discard;
  vec3 N=normalize(n);
  float r=length(N.xy);
  float a=atan(N.y,N.x)+.044*drift;
  vec3 c=vec3(0.);
  float alpha=0.;
  #ifdef FRONT
    float fres=pow(1.-abs(N.z),2.2);
    // Reflections of a broad softbox, narrow strip lights, and the gold bezel.
    float cool= .183*fres + .34*line(r-.988,.004) + .36*line(r-.997,.0018)
        + .32*brush(a,r,2.27,.45,.944,.017)
        + .72*brush(a,r,2.07,.142,.977,.005)
        + .21*brush(a,r,1.75,.65,.934,.002)
        + .19*brush(a,r,2.73,.55,.766,.003)
        + .47*brush(a,r,2.56,.38,.881,.037)
        + .82*brush(a,r,2.46,.24,.886,.012)
        + .21*brush(a,r,2.43,.41,.836,.044)
        + .47*brush(a,r,2.693,.25,.821,.009)
        + .68*brush(a,r,1.43,.51,.992,.008)
        + .3*brush(a,r,1.19,.25,.958,.006)
        + .36*brush(a,r,.36,.16,.925,.043)
        + .72*brush(a,r,.09,.264,.955,.01)
        + .33*brush(a,r,-.55,.31,.921,.013)
        + .27*brush(a,r,-2.85,.26,.957,.02)
        + .31*brush(a,r,.79,.32,.983,.009);
    float gold= .41*brush(a,r,-.61,.4,.974,.021)
        +.65*brush(a,r,-2.58,.26,.963,.018)
        +.33*brush(a,r,-.78,.28,.919,.007)
        +.16*brush(a,r,-2.37,.37,.889,.015)
        +.17*line(v.y+2.04,.044)
        +.23*brush(a,r,2.02,.4,.995,.006);
    float sheen=.125*line(N.y-.78,.28)+.06*line(N.x+.74,.25);
    c=vec3(.73,.899,1.)*cool + vec3(.22,.51,.94)*sheen + vec3(1.,.75,.4)*gold;
    c+=vec3(.36,.65,1.)*fres*.41;
    alpha=clamp(.51*fres+cool*.63+gold*.55+.017,.0,.995);
    c/=max(.006,alpha);
    vec2 light=N.xy-vec2(-.694-.043*drift,.555-.054*drift);
    float star=.33*line(length(light),.054)+line(light.x-.14*light.y,.003)*line(light.y,.1)
        +line(light.y+.14*light.x,.003)*line(light.x,.105);
    c=mix(c,vec3(1.),min(1.,star));
    alpha=min(1.,alpha+star);
  #else
    c=mix(vec3(.015,.065,.22),vec3(.185,.365,.638),(1.-smoothstep(-.56,.96,N.y)));
    c+=vec3(.43,.224,.117)*line(N.x,.68)*line(N.y+.11,.49);
    c+=vec3(.167,.218,.293)*pow(r,6.);
    alpha=.69+.29*pow(r,5.);
  #endif
  gl_FragColor=vec4(c,alpha);
}`
function glass(scene) {
  const uniforms = { drift: { value: 0 } }
  const geometry = new T.SphereGeometry(3, 144, 96)
  for (const front of [false, true]) {
    const material = new T.ShaderMaterial({
      uniforms,
      vertexShader: sphereVert,
      fragmentShader: sphereFrag,
      transparent: true,
      depthWrite: false,
      defines: front ? { FRONT: 1 } : {},
      side: front ? T.FrontSide : T.BackSide,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.renderOrder = front ? 7 : -1
    scene.add(mesh)
  }
  return (angle) => {
    uniforms.drift.value = angle
  }
}

function flurry(scene) {
  const rng = random(488)
  const pts = [],
    noise = []
  for (let i = 0; i < 1580; i++) {
    const a = rng() * 6.283,
      r = Math.sqrt(rng()) * 2.85
    pts.push(r * cos(a), rng(), r * sin(a))
    noise.push(rng(), rng(), rng())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setAttribute('noise', new T.Float32BufferAttribute(noise, 3))
  const uniforms = { time: { value: 0 }, unit: { value: 1 }, swirl: { value: 0 } }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
    uniform float time,unit,swirl;
    attribute vec3 noise;
    varying vec3 tone;
    varying float strength;
    void main(){
      vec3 p=position;
      float top=sqrt(8.36-dot(p.xz,p.xz));
      float d=top+min(top,1.68);
      float f=fract(p.y-time*(.137+noise.x*.28)/d);
      p.y=top-d+d*f;
      float a=sin(time*.84+noise.z*13.)*.044+swirl*(noise.x-.4)*.57;
      p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
      p.x+=.051*sin(1.3*time+noise.y*6.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=max(1.,unit*(.008+.035*pow(noise.z,3.))*(1.+.115*p.z));
      strength=(.42+.52*noise.z)*smoothstep(0.,.09,min(f,1.-f));
      tone=mix(vec3(.93,.967,1.),vec3(1.,.79,.31),step(.801,noise.y));
    }`,
    fragmentShader: `
    varying vec3 tone;
    varying float strength;
    void main(){
      gl_FragColor=vec4(tone,strength*(1.-smoothstep(.14,.5,length(gl_PointCoord-.5))));
    }`,
  })
  const snow = new T.Points(geo, material)
  snow.renderOrder = 4
  scene.add(snow)
  return uniforms
}

export function makeGlobe(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const camera = new T.OrthographicCamera(-3.45, 3.45, 3.45, -3.45, 0.1, 35)
  camera.position.set(0, 2.95, 16)
  camera.lookAt(0, 0, 0)
  const scene = new T.Scene(),
    world = group(scene)
  const tools = studio()
  const key = new T.DirectionalLight(0xc9dbff, 1.49)
  key.position.set(-4, 7, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 17 })
  key.shadow.normalBias = 0.012
  key.shadow.bias = -0.0002
  const rim = new T.DirectionalLight(0x7fbbff, 2.4)
  rim.position.set(2, 2, -4)
  const fill = new T.DirectionalLight(0x91b4ff, 0.75)
  fill.position.set(4, 1.7, 3.5)
  scene.add(key, rim, fill, new T.HemisphereLight(0x9bc2ff, 0x5e6f94, 0.85))
  for (const [x, y, z, p] of [
    [-0.82, -0.81, 1.188, 1.965],
    [0.88, -0.95, 1.259, 1.84],
    [-0.524, 0.514, 0.324, 1.57],
  ]) {
    const l = new T.PointLight(0xff8b25, p * 0.81, 1.968, 1.6)
    l.position.set(x, y, z)
    world.add(l)
  }
  village(world, tools)
  pedestal(scene, tools)
  const run = train(world, tools),
    reflect = glass(scene),
    snow = flurry(world)
  let angle = 0,
    velocity = 0,
    swing = 0,
    storm = 0,
    snowTime = 0
  return {
    resize(r, dpr) {
      const pixels = Math.min(1650, Math.round(2.3 * r * Math.max(1.55, dpr)))
      renderer.setSize(pixels, pixels, false)
      snow.unit.value = pixels / 6.9
    },
    turn(dx, momentum = 0) {
      angle += dx
      velocity = momentum
      storm = Math.min(2, storm + Math.abs(dx) * 0.44)
    },
    reset() {
      angle = 0
      velocity = 0
    },
    shake() {
      storm = 1.83
    },
    draw(t, dt, held, px) {
      if (!held) {
        angle += velocity * dt
        velocity *= Math.exp(-dt * 4.5)
      }
      storm *= Math.exp(-dt * 1.26)
      swing += (px - swing) * (1 - Math.exp(-dt * 3.5))
      world.rotation.y = angle + sin(t * 0.284) * 0.09 + swing * 0.095
      snowTime += dt * (1 + storm * 3)
      snow.time.value = snowTime
      snow.swirl.value = storm
      reflect(swing + sin(t * 0.37) * 0.23)
      run(t)
      renderer.render(scene, camera)
      return angle
    },
  }
}
