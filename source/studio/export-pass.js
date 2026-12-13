import * as T from 'three'

// Four samples per texel, top row first. Downsample chroma over 2x2 source pixels.
export function createCapture(renderer, texture){
 const width=1920,height=1080
 // The offline renderer can supersample the scene at 3840 × 2160. Resolve
 // in RGB before packing chroma so sign lettering keeps a clean outline.
 let resolved=null,downsample=null
 if(texture.image.width===width*2){
   resolved=new T.WebGLRenderTarget(width,height,{depthBuffer:false})
   downsample=new T.ShaderMaterial({
     uniforms:{screen:{value:texture}},depthTest:false,depthWrite:false,toneMapped:false,
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:`
       varying vec2 st;uniform sampler2D screen;
       void main(){
         vec2 d=1./vec2(textureSize(screen,0));
         vec2 x=vec2(d.x,0.),y=vec2(0.,d.y);
         vec3 c=texture2D(screen,st).rgb;
         vec3 l=texture2D(screen,st-x*2.).rgb+texture2D(screen,st+x*2.).rgb;
         l+=texture2D(screen,st-y*2.).rgb+texture2D(screen,st+y*2.).rgb;
         gl_FragColor=vec4(c+clamp((c-l*.25)*.037,vec3(-.009),vec3(.009)),1.);
       }`
   })
 }
 const target=new T.WebGLRenderTarget(width/4,height*1.5,{depthBuffer:false})
 const mat=new T.ShaderMaterial({
  uniforms:{frame:{value:resolved?.texture??texture},size:{value:new T.Vector2(width,height)}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
    uniform sampler2D frame;
    uniform vec2 size;
    void main(){
      int width=int(size.x);
      int height=int(size.y);
      int start=(int(gl_FragCoord.y)*width)+4*int(gl_FragCoord.x);
      int ySize=width*height;
      vec4 result;
      if(start<ySize){
        ivec2 loc=ivec2(start%width,height-1-start/width);
        for(int k=0;k<4;k++){
          vec3 rgb=texelFetch(frame,loc+ivec2(k,0),0).rgb;
          result[k]=(16.+219.*dot(rgb,vec3(.2126,.7152,.0722)))/255.;
        }
      }else{
        int index=(start-ySize)%(ySize/4);
        vec3 c=start<ySize+ySize/4?vec3(-.114572,-.385428,.5):vec3(.5,-.454153,-.045847);
        vec2 loc=vec2(2*(index%(width/2))+1,height-1-2*(index/(width/2)));
        for(int k=0;k<4;k++){
          vec3 rgb=texture2D(frame,(loc+vec2(2*k,0))/size).rgb;
          result[k]=(128.+224.*dot(rgb,c))/255.;
        }
      }
      gl_FragColor=result;
    }`,
  depthTest:false,depthWrite:false
 })
 const flat=new T.Scene(),scr=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 quad.frustumCulled=false;flat.add(quad)
 return function grab(buffer){
   if(resolved){
     quad.material=downsample
     renderer.setRenderTarget(resolved);renderer.render(flat,scr)
     quad.material=mat
   }
   renderer.setRenderTarget(target);renderer.render(flat,scr)
   const reading=renderer.readRenderTargetPixelsAsync(target,0,0,width/4,height*1.5,buffer)
   renderer.setRenderTarget(null)
   return reading
 }
}
