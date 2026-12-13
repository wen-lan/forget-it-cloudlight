// Palette entries in linear RGB. Keep each block local, including under
// DRESS where the hill scene inserts its own dissolving-film pass.
const lights=`
    // Diffuse #B8C2D4, shaded indigo #2B3454.
    const vec3 clothAlbedo=vec3(.479320,.539479,.658375);
    const vec3 indigo=vec3(.024158,.034340,.088656);
    // Grazing light from violet signs #8A2BE2 and amber lanterns #FF9900.
    const vec3 violet=vec3(.254152,.024158,.760525);
    const vec3 amber=vec3(1.,.318547,0.);
    const float fabricSheen=.35;
    const float clothRoughness=.37;
    const float specPower=2.55/(clothRoughness*clothRoughness);
    float sunset=clamp(vista-1.,0.,1.);
    float street=clamp(1.-vista,0.,1.);
    vec3 coolRim=violet*(1.42+.49*street+.18*sunset);
    vec3 warmRim=amber*(1.69+.56*sunset);
    vec3 skyFill=mix(vec3(.321,.362,.442),vec3(.293,.293,.385),sunset);
    skyFill+=street*vec3(.014,-.002,.01);
    vec3 dye=clothAlbedo*skyFill;
    vec3 shaded=indigo*(.95-.11*sunset);
    float facingLight=smoothstep(-.94,.91,key);
    float planeTone=.175+.375*facingLight+.372*toonStep+.078*max(0.,nn.y);
    float grazing=pow(edgeView,2.-clothRoughness);
    float rimLine=.43*pow(edgeView,5.)+.57*smoothstep(.527,.921,edgeView);
`

export const nightFabric=`#elif defined(SKIRT) || defined(LINING)
  {
    ${lights}
    // Both cuts carry their physical fold heights, gathers and distance
    // to the bottom edge. The shadow rides each trough through the gusts.
    float a=panelUv.x*6.2831853,v=panelUv.y;
    float side=sin(a),q=clamp((1.044-lp.y)/.91,0.,1.);
    float fan=drapeData.x,gather=drapeData.y,hemM=max(0.,drapeData.z);
    float release=exp(-5.2*q);
    // The translucent white outer weave receives light from the lining.
    // Broad creases get skylight even on a back-facing normal. Occlusion
    // is strongest at the gathered waist and fades down the open panels.
    vec3 pearl=mix(vec3(.321,.356,.428),vec3(.348,.337,.398),sunset);
    vec3 bounce=mix(vec3(.107,.137,.205),vec3(.148,.142,.218),sunset);
    dye=mix(dye,pearl,.78+.22*smoothstep(.01,.16,q));
    shaded=bounce;
    float valley=smoothstep(-.29,.96,-fan);
    float darts=smoothstep(.05,.98,-gather);
    float pocket=.24*valley+.19*release*darts+.25*exp(-30.*q);
    // Follow the broad curve of the cloth, rather than each narrow crease.
    float crossLight=.5+.5*sin(a+.27+.14*q);
    float keyBand=clamp(.043+.57*planeTone+.211*crossLight+
                        .104*fan+.032*release*gather,0.,1.);
    vec3 folds=mix(shaded,dye,.27+.72*keyBand);
    folds=mix(folds,shaded,pocket);
    folds*=mix(vec3(.91,.96,1.04),vec3(1.055,1.,.973),crossLight);
    float lit=smoothstep(.5,.94,key)*smoothstep(-.25,.86,fan);
    folds+=vec3(.074,.065,.054)*lit*(1.-.36*sunset);
    // Soft cast shadow follows the two tails tied to the sash.
    vec2 tail=clamp((1.036-lp.y)/vec2(.38,.29),0.,1.);
    vec2 path=-.006+vec2(-1.,1.)*(.012+.052*sin(tail*2.04))-.1*tail*tail;
    vec2 gap=abs(lp.x+.011-path)/(.029+.042*tail);
    vec2 umbra=(1.-smoothstep(.04,1.,gap))*(1.-smoothstep(.11,.84,tail));
    folds=mix(folds,shaded,.26*max(umbra.x,umbra.y)*smoothstep(.61,.87,cos(a)));
    // Weft fibres catch a narrow sweep of sky. Phase stays fixed to the
    // weave as the displaced skirt moves through the light.
    float threadU=silkThread(a*298.+17.*q);
    float threadV=silkThread(q*1087.12+13.*side);
    float grain=1.+.015*(threadU+threadV)+.007*threadU*threadV;
    float whiteSide=smoothstep(.03,.99,side);
    float blueSide=smoothstep(.17,.99,-side);
    vec3 fill=mix(vec3(.596,.763,1.18),vec3(1.145,.873,.71),whiteSide);
    vec3 edge=mix(coolRim,warmRim,smoothstep(-.085,.35,side));
    vec3 skyHalf=normalize(eyeDir+vec3(-.565,.384,.693));
    float yarn=pow(max(0.,dot(nn,skyHalf)),specPower);
    float relief=min(.9,smoothstep(.466,.926,fan)+.56*release*lift(gather,.588));
    float openFold=1.-.91*pocket;
    float shine=(.094*yarn+.233*grazing+.146*relief+.046*lift(fan,.62))*
                 (.83+.119*threadU+.051*threadV)*openFold;
    folds=folds*grain+fill*fabricSheen*shine;
    float glowSide=pow(whiteSide,17.);
    float through=(.061+.102*v+.113*sunset)*glowSide+.071*pow(blueSide,8.);
    folds+=edge*(through+(.332+.176*sunset)*rimLine*(.21+.79*abs(side)))*openFold;
    // Capillary darkening, broken into tongues along the hanging grain.
    float tide=.094+.004*sin(8.*a-.7)+.002*sin(18.*a+q);
    float wick=1.-smoothstep(.057+.012*fan,tide,hemM);
    float saturated=wick*(.64+.36*(1.-smoothstep(.0,.052,hemM)));
    folds*=vec3(1.)-vec3(.211,.184,.136)*saturated;
    folds+=fill*(.063*yarn*yarn+.11*rimLine)*saturated*openFold;
    float tuck=stitchLine(v-.985,.0025);
    float sew=stitchLine(v-.989,.0011);
    float roll=smoothstep(.969,1.,v);
    #ifdef LINING
      float shadeUnder=smoothstep(.044,.136,hemM);
      float hemAO=exp(-abs(hemM-.088)*43.);
      folds=mix(folds*vec3(.91,.94,.97),shaded,.26*shadeUnder+.16*hemAO);
      folds+=fill*(.051*tuck+.032*sew+.039*roll+.042*stitchLine(v-.964+.009*cos(a*23.),.002));
      folds+=edge*(.046*roll+.084*glowSide*(1.-shadeUnder))*openFold;
      if(drapeData.z<0.){
        // Diffuse sky bounce inside the last fold, with one stitched border.
        float relief=.39+.082*fan+.063*keyBand-.10*smoothstep(.1,.9,1.-v);
        folds=mix(shaded,dye,relief)*vec3(.72,.78,.87);
        folds+=fill*(.020*tuck+.016*stitchLine(v-.924,.004)+.011*roll);
        folds+=edge*(.019*rimLine+.013*max(0.,side));
      }
    #else
      float lace=leafBorder(panelUv);
      float gauze=smoothstep(.707,.994,v);
      float scallop=.008*sin(a*32.);
      float border=stitchLine(v-.924-.375*scallop,.0015);
      folds*=1.-.12*stitchLine(v-.953-scallop,.0045);
      folds+=mix(vec3(.104,.142,.173),vec3(.162,.118,.087),.34+.66*whiteSide)*lace;
      folds+=fill*(.047*tuck+.064*sew+.041*border+.071*roll);
      folds+=mix(vec3(.017,.028,.045),vec3(.076,.044,.028),whiteSide)*gauze*openFold;
      float density=.933-.077*smoothstep(.09,.73,v)-.213*gauze-.057*whiteSide;
      density+=.098*pocket+.127*grazing+.26*lace+.24*tuck+.039*wick;
      diffuseColor.a=clamp(density,.53,.991);
    #endif
    outgoingLight=folds;
  }
  #elif defined(SLEEVE)
  {
    ${lights}
    float a=panelUv.x*6.2831853,v=panelUv.y;
    float ripple=sin(a*5.+2.4*v+1.14*sin(11.2*v))+.37*cos(11.*a-5.26*v);
    float tuck=v-.508-.037*cos(2.*a+.34);
    vec2 crook=pleat(tuck+.011,.016,.87)+pleat(tuck-.055,.011,.64)+pleat(tuck+.08,.014,.32);
    float neck=abs(lp.x);
    float underarm=(1.-smoothstep(.134,.213,neck))*smoothstep(.104,.28,v);
    float ruck=smoothstep(.873,.985,v)+1.-smoothstep(.013,.103,v);
    float gather=smoothstep(.04,1.13,-ripple);
    float ao=clamp(.61*crook.x+.29*gather+.33*ruck+.43*underarm,0.,1.);
    float wrap=clamp(planeTone+.086*ripple-.085*underarm,0.,1.);
    vec3 linen=mix(shaded,dye,.29+.73*wrap);
    linen=mix(linen,shaded,.8*ao);
    linen+=vec3(.082,.064,.057)*lift(key,.816)*smoothstep(-.61,.72,ripple)*(1.-.43*sunset);
    float face=dot(nn,normalize(eyeDir+vec3(-.538,.351,.742)));
    float finish=.183*grazing+.079*pow(max(0.,face),specPower)+.157*crook.y;
    vec3 edge=mix(coolRim,warmRim,smoothstep(-.159,.159,lp.x));
    linen+=vec3(.791,.857,1.04)*fabricSheen*finish*(1.-ao);
    linen+=edge*((.16+.078*sunset)*rimLine+.081*pow(max(0.,nn.x*sign(lp.x)),11.))*(1.-ao);
    outgoingLight=linen;
  }
  #elif defined(RIBBON) || defined(SASH) || defined(CUFF)
  {
    ${lights}
    float u=panelUv.x,v=panelUv.y;
    #ifdef RIBBON
      float selvedge=min(u,1.-u);
      float stripe=stitchLine(selvedge-.074,.033);
      float pile=.52+.48*cos(4.7*v+2.3*u-2.*nn.x);
      float roll=stitchLine(u-.282-.092*sin(4.1*v),.154);
      float border=.12*stripe+.075*smoothstep(.89,1.,v);
      float ao=.17*(1.-smoothstep(.065,.287,v))+.09*(1.-pile);
    #else
      float selvedge=min(v,1.-v);
      float stripe=stitchLine(selvedge-.104,.027);
      float yarn=.5+.5*silkThread(351.858*u+v*9.);
      float border=.137*stripe+.071*stitchLine(selvedge-.212,.026)*yarn;
      #ifdef SASH
        float pile=.5+.5*sin(v*12.+2.8*sin(u*6.283185));
        float ao=.29*(1.-pile)+.22*exp(-abs(lp.x+.006)*27.);
      #else
        float pile=.5+.5*cos(75.39822*u+4.*v);
        float ao=.11*(1.-pile)+.19*(1.-smoothstep(.06,.28,v));
      #endif
      float roll=stitchLine(selvedge-.027,.03);
    #endif
    float flank=smoothstep(-.123,.152,lp.x);
    vec3 edge=mix(coolRim,warmRim,flank);
    #if defined(SASH) || defined(RIBBON)
      dye+=vec3(.098,.089,.072);
      shaded+=vec3(.057,.068,.080);
      ao*=.73;
    #endif
    vec3 trim=mix(shaded,dye,.47+.527*planeTone+.089*pile);
    trim=mix(trim,shaded,ao);
    float glint=pow(max(0.,dot(nn,normalize(eyeDir+vec3(.44,.71,.48)))),specPower*.75);
    trim+=mix(vec3(.66,.803,1.04),vec3(1.1,.796,.548),flank)*
          (.61*border+fabricSheen*(.186*glint+.123*roll+.082*pile));
    outgoingLight=trim+edge*.167*rimLine;
  }
  #else
  {
    ${lights}
    float a=panelUv.x*6.2831853;
    float side=sin(a);
    float right=smoothstep(-.108,.158,lp.x);
    vec3 edge=mix(coolRim,warmRim,right);
    float waist=1.-smoothstep(.015,.121,abs(lp.y-1.117));
    float bias=sin(a*12.+lp.y*9.)+.38*sin(18.*a+lp.y*3.);
    float tuck=sin(69.*lp.y-3.1*side);
    float pocket=.184*smoothstep(.18,1.29,-bias)+.238*smoothstep(.025,.97,-tuck)*waist;
    float stress=pow(max(0.,dot(nn,normalize(vec3(-.468,.214,.903)))),specPower*.59);
    vec3 top=mix(shaded,dye,.26+.746*planeTone);
    top=mix(top,shaded,pocket);
    top+=vec3(.057,.057,.052)*(1.-smoothstep(1.09,1.28,lp.y));
    top+=vec3(.69,.84,1.11)*fabricSheen*(.085*stress+.129*grazing+.078*waist*max(tuck,0.));
    top+=edge*(.247*rimLine+.105*pow(abs(nn.x),11.))*(1.-pocket);
    // Core also carries all exposed skin and shoes. Isolate hands by
    // region in bind space, so even the pose against the rail is stable.
    float limbs=step(.64,lp.y)*step(lp.y,1.312)*max(step(.176,abs(lp.x)),step(lp.z,-.158));
    float ankle=step(.109,lp.y)*step(lp.y,.42);
    float head=step(1.403,lp.y);
    float flesh=max(head,max(ankle,limbs));
    float peach=.28+.272*facingLight+.448*toonStep;
    vec3 skinTone=pigment*mix(vec3(.229,.277,.59),vec3(.585,.53,.646),peach);
    skinTone+=vec3(.016,.018,.048)*(1.-facingLight);
    skinTone+=vec3(.036,.019,.03)*limbs*(.61+.39*planeTone);
    skinTone=mix(skinTone,vec3(.205,.104,.113),.33*limbs);
    // Soft periwinkle bounce inside the hem stops the small gap between
    // slip and shoes reading as a hard rectangular shadow in the puddle.
    vec3 ankleFill=mix(shaded,dye,.35+.17*peach)*vec3(.78,.78,.91);
    skinTone=mix(skinTone,ankleFill,ankle);
    float bleed=pow(max(0.,nn.x),7.)*(.052+.042*sunset);
    skinTone+=vec3(1.,.371,.241)*(bleed+.047*grazing);
    skinTone+=edge*(.11*rimLine+.042*limbs*grazing);
    vec3 leather=pigment*(.53+.32*planeTone)+edge*.063*rimLine;
    outgoingLight=mix(mix(leather,top,step(.11,lp.y)),skinTone,flesh);
    float strapBounce=smoothstep(.067,.121,lp.y)*(1.-smoothstep(.118,.172,lp.y));
    outgoingLight=mix(outgoingLight,ankleFill,.78*strapBounce);
  }
  #endif`
