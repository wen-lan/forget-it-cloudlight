import * as T from 'three'

// A small aperture response placed only at selected point lights. The
// film-facing plane shares the emitter's depth, visibility and parent matrix.
const quad=new T.PlaneGeometry(2,2)
const materials=new Map()
export function starGlare(parent,x,y,z,color,diameter,strength,roll=-.19){
  const key=[color,diameter,strength,roll].join('/')
  let m=materials.get(key)
  if(!m){
    m=new T.ShaderMaterial({
      uniforms:{tint:{value:new T.Color(color).multiplyScalar(strength)},extent:{value:diameter},roll:{value:roll}},
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`
        uniform float extent,roll;
        varying vec2 delta;varying float power;
        void main(){
          vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
          float d=-eye.z;
          power=smoothstep(.37,1.69,d)*(1.-smoothstep(15.,54.,d));
          float r=clamp(extent*.5,d*.027,d*.134);
          power*=min(1.,extent/(r*1.32));
          delta=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*position.xy;
          eye.xy+=position.xy*r;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        uniform vec3 tint;
        varying vec2 delta;varying float power;
        float spike(vec2 dir,float reach){
          vec2 p=abs(vec2(dot(dir,delta),dot(dir,vec2(-delta.y,delta.x))));
          float width=.0045+.007*exp(-p.x*9.)+.29*fwidth(p.y);
          float core=exp(-p.y/width);
          float scatter=.184*exp(-p.y/(width*4.));
          return (core+scatter)*exp(-p.x*reach)*(1.-smoothstep(.58,1.,p.x));
        }
        void main(){
          float ray=spike(vec2(1.,0.),2.78)+.72*spike(vec2(.5,.8660254),4.1)+.72*spike(vec2(-.5,.8660254),4.1);
          gl_FragColor=vec4(tint*power*(ray+.117*exp(-length(delta)*12.)),1.);
        }`
    })
    materials.set(key,m)
  }
  const o=new T.Mesh(quad,m)
  o.name='Aperture glint'
  o.position.set(x,y,z)
  o.renderOrder=28
  parent.add(o)
  return o
}
