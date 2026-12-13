import * as T from 'three'
import {advance} from './footfalls'

const vec=(...a)=>new T.Vector3(...a),rotation=()=>new T.Quaternion()
const {sin,cos,sqrt}=Math
const blend=T.MathUtils.smoothstep
const up=vec(0,1,0)

// Metres in dress space, looking along -Z. Keep the free arm hanging
// beside the skirt in all three shots. Only the hill uses a rail grip.
export function armPatterns(role){
  const lake=role==='lake',held=lake||role==='streets'
  const left={name:'Left',s:-1,cap:vec(-.101,1.337,.004),
    elbow:vec(-.172,1.08,.078),wrist:vec(-.232,.845,.043),
    pole:vec(-.16,-.04,1)}
  const right={name:'Right',s:1,cap:vec(.101,1.337,.004),held,rest:!held,
    elbow:held?vec(.187,1.078,-.038):vec(.196,1.096,-.132),
    wrist:held?vec(.209,lake?1.215:1.208,lake?-.261:-.226):vec(.337,1.0735,-.408),
    pole:held?vec(.22,-.92,.64):vec(-.19,-1,.42)}
  if(held)right.handle=right.wrist.clone().add(vec(-.020,-.043,-.023))
  else {
    right.yaw=-.25
    right.target=vec(-.596,1.0445+.029,-.554)
  }
  return [left,right]
}

// Real attached skinning. All the sculpted parts share a single rest space,
// including the hair, both moving sleeves, the sash and the skirt lining.
export function bindPortrait(girl,umbrella,arms,role,gait){
  const bones=[],rest=[],id=new Map()
  function joint(name,parent,p){
    const node=new T.Bone()
    node.name=name
    node.position.copy(p)
    if(parent)node.position.sub(rest[id.get(parent)])
    id.set(node,bones.length);bones.push(node);rest.push(p)
    ;(parent||girl).add(node)
    return node
  }
  const root=joint('Root',null,vec())
  const hips=joint('Hips',root,vec(-.011,.946,.012))
  const spine=joint('Spine',hips,vec(-.011,1.055,.012))
  const chest=joint('Chest',spine,vec(0,1.236,0))
  const neck=joint('Neck',chest,vec(0,1.402,0))
  const head=joint('Head',neck,vec(.003,1.471,-.006))
  const nape=joint('Hair',chest,vec(0,1.373,.072))
  const ends=joint('HairEnds',nape,vec(-.008,1.246,.133))
  const ribbon=joint('BowTails',hips,vec(.015,1.043,.128))
  const byGroup=new Map()
  for(const a of arms){
    const {name,cap,elbow,wrist}=a
    a.upper=joint(name+'UpperArm',chest,cap)
    a.lower=joint(name+'LowerArm',a.upper,elbow)
    a.hand=joint(name+'Hand',a.lower,wrist)
    a.u=elbow.clone().sub(cap);a.v=wrist.clone().sub(elbow)
    a.lenU=a.u.length();a.lenV=a.v.length()
    a.u.normalize();a.v.normalize()
    byGroup.set(a.group,a)
  }
  const legs=[-1,1].map((s,i)=>{
    const side=i?'Right':'Left',x=.064*s-.027,z=.027*s
    // Let the thigh descend from a slightly broader pelvis into the
    // original planted foot positions.
    const cap=vec(x+.005*s,.926,.005),knee=vec(x+.002*s,.503,z-.106),ankle=vec(x,.087,z)
    const upper=joint(side+'UpperLeg',hips,cap)
    const lower=joint(side+'LowerLeg',upper,knee)
    const hand=joint(side+'Foot',lower,ankle)
    const u=knee.clone().sub(cap),v=ankle.clone().sub(knee)
    const lenU=u.length(),lenV=v.length()
    return {upper,lower,hand,u:u.normalize(),v:v.normalize(),cap,wrist:ankle,
      lenU,lenV,pole:vec(.079*s,0,-1),leg:true,lift:0,travel:0,roll:0}
  })
  girl.updateMatrixWorld(true)
  const skeleton=new T.Skeleton(bones),identity=new T.Matrix4()
  girl.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const g=o.geometry,{position,uv}=g.attributes,arm=byGroup.get(o.parent)
    const indices=new Uint16Array(position.count*4),weights=new Float32Array(indices.length)
    for(let i=0;i<position.count;i++){
      let a=hips,b=hips,k=0
      const y=position.getY(i),v=uv.getY(i)
      if(arm){
        if(o.name!=='SLEEVE'){a=arm.hand}
        else if(v<.21){a=chest;b=arm.upper;k=blend(v,.04,.21)}
        else if(v<.75){a=arm.upper;b=arm.lower;k=blend(v,.355,.636)}
        else{a=arm.lower;b=arm.hand;k=blend(v,.91,1)}
      }else if(o.name==='HAIR'){
        if(y>1.27){a=nape;b=head;k=blend(y,1.27,1.442)}
        else{a=nape;b=ends;k=blend(1.27-y,.0,.176)}
      }else if(o.name==='RIBBON'){
        b=ribbon;k=blend(1.023-y,0,.26)
      }else if(o.name==='DRESS'&&y<.48){
        const leg=legs[+(position.getX(i)>-.027)]
        a=leg.hand;b=leg.lower;k=blend(y,.117,.183)
      }else if(y<.94){
        a=root;b=hips;k=blend(y,.41,.94)
      }else if(y<1.18){
        b=spine;k=blend(y,1.037,1.18)
      }else if(y<1.378){
        a=spine;b=chest;k=blend(y,1.18,1.31)
      }else{
        a=chest;b=head;k=blend(y,1.378,1.457)
      }
      indices[i*4]=id.get(a);indices[i*4+1]=id.get(b)
      weights[i*4]=1-k;weights[i*4+1]=k
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    o.bind(skeleton,identity)
    o.frustumCulled=false
  })
  const carrying=arms.find(a=>a.held)
  if(carrying){
    // The hook origin is 89 mm below the knuckles. The canopy has its own
    // backwards rake and is a child of the wrist even in reflected views.
    carrying.hand.add(umbrella)
    umbrella.position.copy(carrying.handle).sub(carrying.wrist)
  }
  const base=vec(),goal=vec(),el=vec(),axis=vec(),pole=vec()
  const qBody=rotation(),qUpper=rotation(),qLower=rotation(),qWrist=rotation()
  const localFromWorld=new T.Matrix4()
  const rollPose=new T.Euler()
  function reach(a,t,breath,sway){
    // Solve in local coordinates. In particular do not depend on a previous
    // frame: seeking to a beat and its mirrored water pass give the same pose.
    const start=a.leg?hips:chest
    base.copy(a.cap).sub(rest[id.get(start)]).applyMatrix4(start.matrixWorld).applyMatrix4(localFromWorld)
    goal.copy(a.wrist)
    qWrist.identity()
    if(a.leg){
      goal.y+=a.lift
      goal.z+=a.travel
      qWrist.setFromEuler(rollPose.set(a.roll,0,0))
    }else if(a.rest){
      goal.copy(a.target).applyMatrix4(localFromWorld)
      qWrist.setFromAxisAngle(up,a.yaw-girl.rotation.y)
    }else if(a.held){
      goal.x+=.005*sin(t*1.147);goal.y+=.004*breath;goal.z+=.004*sway
      qWrist.setFromEuler(rollPose.set(.023+.012*sway,.027*sway*a.s,.012*breath*a.s))
    }else{
      // Follow the pelvis sideways, with no forward swing or wrist lift.
      // A small bend behind the shoulder keeps the elbow relaxed.
      goal.x+=hips.position.x+.011
      goal.y+=base.y-a.cap.y
      goal.z+=.003*sway
      qWrist.setFromEuler(rollPose.set(-.047,-.09,.017))
    }
    axis.subVectors(goal,base)
    const d=T.MathUtils.clamp(axis.length(),Math.abs(a.lenU-a.lenV)+.0001,a.lenU+a.lenV-.0001)
    axis.normalize()
    const along=(d*d+a.lenU*a.lenU-a.lenV*a.lenV)/(2*d)
    pole.copy(a.pole).addScaledVector(axis,-a.pole.dot(axis)).normalize()
    el.copy(base).addScaledVector(axis,along).addScaledVector(pole,sqrt(Math.max(0,a.lenU*a.lenU-along*along)))
    goal.copy(base).addScaledVector(axis,d)
    qUpper.setFromUnitVectors(a.u,axis.subVectors(el,base).normalize())
    qLower.setFromUnitVectors(a.v,axis.subVectors(goal,el).normalize())
    a.upper.quaternion.copy(a.leg?hips.quaternion:qBody).invert().multiply(qUpper)
    a.lower.quaternion.copy(qUpper).invert().multiply(qLower)
    a.hand.quaternion.copy(qLower).invert().multiply(qWrist)
  }
  return (t,wind,cue)=>{
    if(role==='streets'&&cue<56.08){
      const offset=advance(cue,gait,legs)
      girl.position.x+=sin(girl.rotation.y)*offset
      girl.position.z+=cos(girl.rotation.y)*offset
    }else{
      gait.set(0,0,0,0)
      for(const leg of legs)leg.lift=leg.travel=leg.roll=0
    }
    const breath=sin(1.51*t-.38)+.12*sin(3.02*t),sway=sin(.867*t+.82)
    const rest=role!=='streets'
    // The spine follows the centre of the planted feet. Let weight shift
    // with each step, then spend that roll at the rib cage, keeping the head
    // balanced above it. The arm solve below supplies the reach to the rail.
    const load=gait.x,step=gait.y,travel=gait.z
    // Settle onto the left foot as the final step comes to rest. Open the
    // right shoulder in response instead of letting it fall with the hip.
    const settle=1.-travel
    hips.position.set(-.027+.0026*sway+.014*load-.014*settle,.946-.011*step*step,.006)
    hips.rotation.set(.006,.014-.063*step,.008+.003*sway+.021*load-.027*settle)
    spine.rotation.set(.019-.006*breath-.018*travel,.052+.007*sway+.098*step,.005-.004*breath-.024*load+.021*settle)
    chest.position.set(.005,.195+.0026*breath,-.009)
    chest.rotation.set((rest?-.024:-.015)-.008*breath,.062+.015*sway,(rest?-.015:-.007)+.013*settle)
    neck.position.set(-.002,.180,.008)
    neck.rotation.set(.011,-.084+.021*sway,.012)
    head.rotation.set((rest?.041:.021)+.012*sin(1.52*t-.74),-.109+.021*cos(.93*t),-.014+.009*sway)
    nape.rotation.set(.006,-.021+.004*wind*sway,-.003)
    ends.rotation.set(-.018+.008*wind*cos(t*1.18-.85),.009*sway,.011*wind*sin(t*1.18-1.27))
    ribbon.rotation.set(.019*sin(1.46*t),.034*sway,.048*wind*sin(t*1.34-1.61))
    chest.updateWorldMatrix(true,false)
    localFromWorld.copy(girl.matrixWorld).invert()
    qBody.copy(hips.quaternion).multiply(spine.quaternion).multiply(chest.quaternion)
    for(const arm of arms)reach(arm,t,breath,sway)
    for(const leg of legs)reach(leg,t,breath,sway)
  }
}
