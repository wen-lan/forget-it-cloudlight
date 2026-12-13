import * as T from 'three'

// Seated profile, drawn on a 1037 x 1516 cel. Project from the hip rather than
// the centre of the image so that the coat rests on the cushion during sway.
export function windowPassenger(art){
  const texture=new T.Texture(art)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  texture.needsUpdate=true
  const group=new T.Group(),pose=new T.Group()
  group.name='Carriage / last train'
  group.position.set(.953,.49,-.735)
  group.rotation.y=-Math.PI/2
  group.add(pose)
  const geo=new T.PlaneGeometry(1,1,32,48)
  const xyz=geo.attributes.position
  for(let i=0;i<xyz.count;i++){
    const u=xyz.getX(i)+.5,v=.5-xyz.getY(i)
    const x=(u*art.naturalWidth-352)*.00071
    const y=(1446-v*art.naturalHeight)*.00071
    // Under the knee the skirt falls in front of the bench, into the aisle.
    const z=.115*T.MathUtils.smoothstep(x,-.04,.34)*(1-T.MathUtils.smoothstep(y,-.15,.36))
          +.114*(1-T.MathUtils.smoothstep(y,-.032,.117))
    xyz.setXYZ(i,x,y,z)
  }
  geo.computeBoundingSphere()
  const light=new T.Vector2()
  const coat=new T.MeshBasicMaterial({map:texture,alphaTest:.39,side:T.DoubleSide,alphaToCoverage:true})
  coat.onBeforeCompile=s=>{
    s.uniforms.passingLight={value:light}
    s.fragmentShader='uniform vec2 passingLight;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      float t=passingLight.x;
      float line=vMapUv.x-.28*vMapUv.y;
      float cool=pow(.5+.5*cos(3.77*t+5.6*line),6.)*(.49+.49*sin(t*.75));
      float warm=pow(.5+.5*cos(2.61*t-3.9*line-.8),4.);
      vec3 tint=vec3(.70,.684,.803)+vec3(.039,.127,.32)*cool+vec3(.32,.161,.036)*warm;
      float back=1.-smoothstep(.04,.36,vMapUv.x);
      float rim=1.-texture2D(map,vMapUv+vec2(-.0027,.0017)).a;
      vec3 blue=vec3(.05,.16,.38)*(.42+cool+passingLight.y*.21);
      diffuseColor.rgb=diffuseColor.rgb*tint+blue*(.055*back+rim*.44);
      float porcelain=smoothstep(.29,.55,diffuseColor.g);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.19,1.01,.944),porcelain);
      // A glancing light catches the teardrop earring once per passing row.
      vec2 jewel=(vMapUv-vec2(.343,.73))*vec2(1.,1.46);
      float silver=pow(.5+.5*cos(t*3.8+1.25),18.);
      diffuseColor.rgb+=vec3(.45,.68,1.)*exp(-dot(jewel,jewel)*18600.)*silver;
      diffuseColor.rgb+=vec3(.009,.004,.003)*warm;
    `)
  }
  coat.customProgramCacheKey=()=>'carriage-cel-1'
  pose.add(new T.Mesh(geo,coat))
  return {group,update(t,energy){
    light.set(t,energy)
    pose.rotation.z=.0037*Math.sin(t*1.53)+.0024*Math.sin(t*2.54)
    pose.rotation.x=.005*Math.sin(t*2.54+.7)
  }}
}
