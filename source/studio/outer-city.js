import * as T from 'three'

// Cross-fade each surface into the rain before its 40 m block is recycled.
// The dither is fixed on the film gate rather than reseeded every frame.
export function rainDistance(m,vehicle=false) {
  const before=m.onBeforeCompile, key=m.customProgramCacheKey()
  m.onBeforeCompile=(s,r)=>{
    before.call(m,s,r)
    s.vertexShader='varying vec3 streetView;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nstreetView=mvPosition.xyz;')
    s.fragmentShader='varying vec3 streetView;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
        float range=length(streetView);
        float lift=smoothstep(48.,116.,range);
        float opaque=exp(-pow(range*.0154,2.));
        vec3 haze=mix(fogColor,vec3(.065,.066,.155),lift*.47);
        gl_FragColor.rgb=mix(haze,gl_FragColor.rgb,opaque);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(grain<smoothstep(${vehicle?'77.,110.':'110.,150.'},range))discard;
      #endif`)
  }
  m.customProgramCacheKey=()=>key+'-distance-'+vehicle
  return m
}

// Beyond the detailed blocks a second ring of buildings extends past the
// railway's vanishing point. Each tower wraps rigidly by its foundation,
// never by the position of an individual vertex.
export function outerCity(city){
  let seed=7317
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const vertices=[],windows=[],info=[],idx=[]
  function tower(x,z,w,d,h,id,crown){
    const base=z,a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
    const shell=(a,b,l,r,m,n,facade)=>{
      const face=(x0,z0,x1,z1,v)=>{
        const k=vertices.length/3
        vertices.push(x0,m,z0,x1,m,z1,x1,n,z1,x0,n,z0)
        const cols=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/2.02))
        const floors=Math.max(1,Math.round((n-m)/2.95))
        windows.push(0,0,cols,0,cols,floors,0,floors)
        for(let j=0;j<4;j++)info.push(base,id,v*facade)
        idx.push(k,k+1,k+2,k,k+2,k+3)
      }
      face(a,r,b,r,.89);face(b,l,a,l,.74);face(b,r,b,l,1);face(a,l,a,r,.64)
    }
    shell(a,b,l,r,-9,h,1)
    if(crown)shell(a+w*.2,b-w*.32,l+d*.23,r-d*.26,h,h+1.6+rand()*2.5,-1)
  }
  for(let i=0;i<36;i++)for(let j=0;j<10;j++)for(const sign of [-1,1]){
    const x=sign*(13+j*18+rand()*6),z=(i-18)*17+rand()*2
    const cluster=.5+.5*Math.sin(z*.037+x*.045)
    const h=3+cluster*5+rand()*9+Math.pow(rand(),3)*(9+cluster*18)
    tower(x,z,8+rand()*8,9+rand()*6,h,rand()*133,rand()>.36)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(windows,2))
  geo.setAttribute('info',new T.Float32BufferAttribute(info,3))
  geo.setIndex(idx)
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec3 info; varying vec2 pane; varying vec4 key;
      void main(){
        vec3 p=position;
        p.z+=612.*floor((cameraPosition.z-info.x)/612.+.5);
        vec4 v=viewMatrix*vec4(p,1.);
        key=vec4(info.y,info.z,length(v.xyz),p.y);pane=uv;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 pane; varying vec4 key;
      float h(vec2 p){vec3 v=fract(p.xyx*vec3(.137,.129,.097));v+=dot(v,v.yzx+31.8);return fract((v.x+v.y)*v.z);}
      void main(){
        float d=key.z;
        float visibility=smoothstep(101.,151.,d)*(1.-smoothstep(203.,273.,d));
        float dice=fract(52.982*fract(dot(gl_FragCoord.yx,vec2(.06711,.005837))));
        if(dice>=min(visibility*2.6,1.))discard;
        vec2 c=floor(pane);
        float bay=h(c+key.x);
        vec2 w=abs(fract(pane)-.5);
        float windowLight=(1.-smoothstep(.12,.37,max(w.x,w.y*1.5)))*step(.71,bay)*step(0.,key.y);
        vec3 tint=mix(vec3(.099,.157,.262),vec3(.35,.175,.105),h(c+key.xx*10.));
        vec3 haze=vec3(.072,.073,.165);
        vec3 color=vec3(.021,.028,.074)*(.81+abs(key.y)*.29);
        color+=tint*windowLight*(.39+.28*bay)*visibility;
        gl_FragColor=vec4(mix(haze,color,visibility*(.46-.32*smoothstep(127.,275.,d))),1.);
      }`
  })
  const ring=new T.Mesh(geo,mat)
  ring.frustumCulled=false
  ring.name='Beyond the viaduct'
  city.add(ring)
}
