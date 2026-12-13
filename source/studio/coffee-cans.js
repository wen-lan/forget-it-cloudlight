import {contactShadows} from './cinema'

const {sin,cos,PI,pow}=Math
const TAU=PI*2

// The varnished top of the second slat is at 486 mm. Its usable
// front-to-back interval is [486,592] mm. Both feet fit on this one slat.
export function coffeePair(shop,geom){
  const table=.486,feet=[]
  const cans=geom(shop,({quad,ball})=>{
    for(let j=0;j<2;j++){
      const x=1.587+j*.213,z=.552-j*.021
      const sideTint=j?0xe1d5c8:0xfefaf3
      const at=(a,r,h)=>[x+cos(a)*r,table+h,z+sin(a)*r]
      const around=96
      // A single continuous outline. Every edge joins the next one at
      // precisely the same radius and height, even at the label boundary.
      const profile=[
        [0,.003],[.029,.003,0x503f4a],[.0325,0,0x3c3441],
        [.0346,0,0x544450],[.036,.0008,0x90878d],
        [.0367,.0021,0xefe4d7],[.0373,.0037,0xb2a4a2],
        [.0403,.007,0x948994],[.0411,.009,0xb9afb6],
        [.0413,.0107,0xdac7b7],[.0413,.1328,sideTint,'can'+j],
        [.0411,.1346,sideTint,'can'+j],[.0397,.1373,sideTint,'can'+j],
        [.0373,.1405,sideTint,'can'+j],[.0366,.1423,0x93838a],
        [.0367,.1436,0x746674],[.0378,.1444,0x897a82],
        [.0382,.1458,0xd4c9c1],[.0382,.1474,0xb6acb3],
        [.0376,.1485,0xf7e8ca],[.0366,.1488,0xfff5de],
        [.0356,.1483,0xe0d9d2],[.035,.1471,0x95838d],
        [.0347,.1442,0x716977],[.0335,.1438,0xa3989b],
        [.0322,.1441,0xe5d4c0],[.0316,.1449,0xece0d6],
        [.0304,.1454,0xc5b9b1],[.0282,.1454,0xa59da3],
        [.0271,.1451,0x837984],[.0263,.1453,0xdcd1c3]
      ]
      // The off-centre punched opening and hinged oval tab have independent
      // orientations on the two lids. Keep the hole in the tab open.
      const theta=j?.34:-.41,c=cos(theta),s=sin(theta)
      const lid=(a,w,d,shift,h,tilt=0)=>{
        const u=w*cos(a),v=d*sin(a)+shift
        return [x+c*u+s*v,table+h+tilt*v,z-s*u+c*v]
      }
      const contour=(a,[w,d,shift,h])=>lid(a,w,d,shift,h)
      const deck=[
        [.0263,.0263,0,.1453],
        [.0113,.0128,-.0126,.1453,0xbbb0ac],
        [.0104,.0121,-.0126,.1456,0xded2bf],
        [.0097,.0114,-.0126,.1448,0x887782],
        [.0095,.0112,-.0126,.1412,0x343246],
        [0,0,-.0126,.1402,0x161522]
      ]
      const tab=[
        [.0086,.0156,.0072,.1462],
        [.0089,.0159,.0072,.1474,0x857583],
        [.0082,.0152,.0072,.148,0xffefd8],
        [.0061,.0073,.0117,.148,0xd0c1b2],
        [.0055,.0065,.0117,.1474,0x9b8890],
        [.0055,.0065,.0117,.1462,0x64586b],
        [.0086,.0156,.0072,.1462,0x584a57]
      ]
      const rivet=[
        [.0037,.0037,-.0012,.1478],
        [.0036,.0036,-.0012,.1486,0x91828c],
        [.003,.003,-.0012,.1492,0xf7e6cd],
        [0,0,-.0012,.1494,0xb2a6a3]
      ]
      const satinAt=t=>.68+.21*sin(t)+.10*cos(t)+.38*pow(Math.max(0,sin(t+.53)),15)
      const metalAt=t=>.57+.22*sin(t)+.26*pow(Math.max(0,sin(t-.76)),7)
                    +.51*pow(Math.max(0,cos(3*t+.45)),8)
      const baseAO=h=>.40+.60*Math.min(1,h/.008)
      for(let i=0;i<around;i++){
        const a=PI+.17-i*TAU/around,b=a-TAU/around,t=(a+b)*.5
        const satin=satinAt(a),chrome=metalAt(a)
        const nextSatin=satinAt(b)/satin,nextMetal=metalAt(b)/chrome
        const u=(i%(around/2))*2/around
        for(let k=1;k<profile.length;k++){
          const [r,y]=profile[k-1],[R,Y,tint,map]=profile[k]
          const shoulder=!!map&&y>.13
          const low=map?satin*(shoulder?1:.84):chrome*baseAO(y)
          const high=map?satin*(shoulder?1.14:1):chrome*baseAO(Y)
          quad(at(a,r,y),at(b,r,y),at(b,R,Y),at(a,R,Y),tint,map||'flat',
            low,high,map?[u,shoulder?.986:0,u+2/around,1]:null,map?nextSatin:nextMetal)
        }
        const top=.76+.11*cos(2*t+.9)+.13*sin(3*t)
        for(let k=1;k<deck.length;k++){
          const from=deck[k-1],to=deck[k]
          const A=k===1?at(a,from[0],from[3]):contour(a,from)
          const B=k===1?at(b,from[0],from[3]):contour(b,from)
          quad(A,B,contour(b,to),contour(a,to),to[4],'flat',top,top*.92)
        }
      }
      for(const shape of [tab,rivet]){
        const ring=(a,row)=>lid(a,row[0],row[1],row[2],row[3],.087)
        for(let i=0;i<32;i++){
          const a=i*TAU/32,b=a+TAU/32
          const lv=.84+.18*sin(a+.75)
          for(let k=1;k<shape.length;k++){
            const p=shape[k-1],q=shape[k]
            quad(ring(a,p),ring(b,p),ring(b,q),ring(a,q),q[4],'flat',lv*.9,lv)
          }
        }
      }
      // Small rounded beads inherit some of the colour of the enamel.
      for(let i=0;i<29;i++){
        const a=i*2.39+.66*j,h=.019+.106*((i*19)%29)/29
        const r=.00039+.00031*(1+sin(43*i+.73*j))
        const [X,Y,Z]=at(a,.04122,h)
        ball(X,Y,Z,r,1.42*r,r,j?0xe6cca4:0x838ca2,6,4)
        const bead=at(a,.0413+r*.79,h+r*.54)
        ball(...bead,.32*r,.33*r,.32*r,0xffefd4,5,3)
      }
      feet.push([x,table+.00016,z,.112,.096,.97],
        [x+.006,table+.00015,z-.005,.169,.11,.79])
    }
  })
  cans.name='Bench coffee pair'
  contactShadows(shop,feet)
}
