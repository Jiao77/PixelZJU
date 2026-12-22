import * as THREE from 'three';

const matte = new THREE.MeshLambertMaterial({vertexColors:true});
const cube = new THREE.BoxGeometry(1,1,1);
const {position:corners,normal:normals}=cube.attributes;

// 每个能单独活动的部位批成一份几何体。局部坐标以一个体素为单位。
function part(parent,x,y,z,draw) {
  const xyz=[], rgb=[], n=[], indices=[];
  const v=new THREE.Vector3(), rot=new THREE.Euler(), c=new THREE.Color();
  function box(color,cx,cy,cz,w,h,d,rx=0,ry=0,rz=0) {
    c.set(color);
    const base=xyz.length/3;
    rot.set(rx,ry,rz);
    for(let i=0;i<corners.count;i++) {
      v.fromBufferAttribute(corners,i);
      v.set(v.x*w,v.y*h,v.z*d).applyEuler(rot);
      xyz.push(v.x+cx,v.y+cy,v.z+cz);
      v.fromBufferAttribute(normals,i).applyEuler(rot);
      n.push(v.x,v.y,v.z);
      rgb.push(c.r,c.g,c.b);
    }
    for(const i of cube.index.array) indices.push(base+i);
  }
  draw(box);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);
  const mesh=new THREE.Mesh(geo,matte);
  mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function joint(parent,x=0,y=0,z=0) {
  const o=new THREE.Group();
  parent.add(o);
  o.position.set(x,y,z);
  return o;
}

const ivory=0xfff9e9, navy=0x233154, ink=0x26213e, red=0xff4937, lemon=0xffc330;
const styles=[
  // 头发暗、亮、高光，肤色，外套底色、暗部，包，裤子
  [0x181d39,0x283153,0x415079,0xffc393,0x2476ed,0x1943ae,lemon,0x27335c],
  [0x462538,0x713c45,0x995550,0xffc6a1,0xfd605d,0xc83853,0x75d6bc,0x273c62],
  [0x653e27,0x9c5a33,0xcf894b,0xe6a474,0x15a997,0x166b71,0xc98758,0x444466],
  [0x201a2d,0x36293c,0x533c51,0xb76c51,0xffa018,0xce5723,0x75c4f8,0x294359],
  [0x3e2948,0x634263,0x956485,0xffd2a7,0xb280fc,0x6c4bb7,0xf0657b,0x40335c],
  [0x452729,0x693c34,0x9f6548,0xe99d71,0x3577b9,0x22437b,0xf48052,0x4d655f],
  [0x635064,0xa48381,0xe4beb0,0xffbf91,0xff85a1,0xca4961,0x40818b,0x42548a],
  [0x1f2434,0x394152,0x525b6c,0xc98b68,0x88bf56,0x37806b,0x41507e,0x293149]
];
const sides=[-1,1];

function face(b,look,gender,coat,trim) {
  const [dark,hair,shine,skin]=styles[look];
  const short=gender==='male',long=gender==='female';
  const buns=look===4||(long&&look===0),tail=look===1||(long&&(look===3||look===7));
  const braids=long&&(look===2||look===5);
  const peach=look===3?0xbc5845:0xff856f;
  b(skin,0,5.25,0,13,10.5,11.8);
  b(skin,0,5.2,5.7,11.5,9.1,1.15);
  for(const s of sides) {
    b(skin,6.82*s,4.6,0.5,1.5,3.0,2.68);
    b(peach,7.5*s,4.45,0.65,0.24,1.36,1.43);
    b(peach,4.8*s,3.15,6.33,1.6,0.78,0.22);
    b(ink,s*3.24,4.8,6.4,1.7,2.7,0.42);
    b(0x724459,s*3.24,3.9,6.62,1.12,0.57,0.12);
    b(ivory,s*3.24-0.31,5.52,6.66,0.73,0.72,0.15);
    b(dark,s*3.36,short?6.82:7,6.37,short?2.59:2.2,short?.62:.42,.26,0,0,short?s*.09:0);
    if(long)b(ink,s*4.22,5.82,6.46,.68,.5,.36);
    if(look===2||look===5) {
      for(const q of sides) {
        b(navy,s*3.32,4.65+q*1.94,6.83,5.25,0.45,0.4);
        b(navy,s*3.32+q*2.46,4.65,6.82,0.42,3.8,0.4);
      }
      b(navy,6.52*s,5.12,4.25,0.52,0.6,5.42);
    }
  }
  if(look===2||look===5) b(navy,0,5.2,6.8,1.6,0.5,0.46);
  b(0x8c433e,0,2.6,6.42,1.46,0.45,0.31);
  b(0xa44847,0.88,2.85,6.41,0.45,0.46,0.32);
  // 前额、鬓角和后脑分层，避免背对镜头时只有平面色块。
  b(dark,0,7.78,-1,14.98,11.35,11);
  b(dark,0,short?8.36:7.03,-5.4,13.2,short?9.34:12,3.36);
  b(hair,0,10.8,-0.05,15.45,6.38,12.87);
  b(hair,0,12.67,-0.49,13.1,4.92,11.94);
  b(hair,-0.45,9.4,-6.3,13.45,7.84,2.4);
  b(hair,-0.28,9.4,5.57,13.2,4.85,2.32);
  for(const s of sides){
    b(hair,7.22*s,8.7,-1.72,1.67,6.48,8.65);
    b(dark,6.55*s,short?8.14:7.58,4.42,1.82,short?4.03:5.15,3.43);
    b(hair,6.94*s,8.9,4.46,1.59,4.7,3.95);
    b(shine,8.06*s,10.43,-3.6,0.18,1.04,3.52);
    b(shine,7.94*s,10.96,2.02,0.18,0.9,1.3);
  }
  if(long||(!short&&(look===1||look===4||look===6))){
    for(const s of sides){
      b(dark,6.43*s,3.66,-3.94,2.6,8.2,5.93);
      b(hair,7.12*s,3.5,-2.06,1.57,7.4,4.46);
      b(hair,6.41*s,4.54,5.19,1.44,6.13,1.88);
      if(buns){
        const dy=long?1.38:0;
        b(dark,7.1*s,13.01+dy,-4.41,4.41,4.75,4.87);
        b(hair,7.2*s,14.2+dy,-4.46,4.54,3.14,4.56);
        b(coat,6.9*s,11.74+dy,-4.51,4.55,0.92,5.14);
        if(long)b(shine,7.2*s,17.2,-4.56,2.41,.34,1.92);
      }
      if(braids){
        b(trim,7.1*s,6.19,-6.48,3.5,1.28,3.3);
        for(let j=0;j<4;j++){
          const w=3.26-.35*j;
          b(j%2?dark:hair,(7.35+.57*(j%2))*s,4.65-j*2.03,-6.91,w,2.42,w);
        }
        b(coat,7.9*s,-2.61,-6.91,2.68,.78,2.7);
        b(hair,7.93*s,-3.74,-6.91,1.89,1.64,1.9);
      }
    }
    if(tail){
      b(trim,0,9.12,-7.47,3.83,3.41,2.6);
      b(hair,0,6.6,-9.29,4.64,8.92,2.74);
      b(dark,0,2.53,-9.24,3.49,4.23,2.28);
      if(long){
        b(coat,0,9.43,-9.46,5.11,1.36,3.17);
        b(shine,-1.22,6.45,-10.72,.79,2.83,.24);
        b(hair,0,1.65,-10.34,3.18,4.5,2.14);
      }
    }
    b(coat,-5.66,8.29,6.94,2.5,0.67,0.54);
    b(lemon,-5.59,9.35,6.9,2.09,0.57,0.54);
    if(long){
      for(const s of sides)b(coat,7.74,8.86,3.65+s*1.61,2.01,2.94,2.46,s*.14);
      b(ivory,8.41,8.89,3.65,1.33,1.72,1.57);
      if(look===6){
        b(coat,0,15.24,1.72,13.68,.54,1.54);
        for(const s of sides)b(coat,s*7.41,13.37,1.72,1.87,2.86,1.53);
      }
    }
  }
  const fringe=short?[8.47,7.82,7.13,7.83,8.56]:look===6?[6.9,7.2,7.1,7.2,7.15]:[6.3,7.8,6.2,7.24,6.9];
  fringe.forEach((bottom,i)=>{
    const top=12.7-(i%2)*0.8, x=(i-2)*2.38;
    b(i===3?dark:hair,x,(bottom+top)*0.5,6.55+i*0.04,2.4,top-bottom,1.26);
  });
  for(const [x,h,w] of [[-5,4.4,2.2],[-2.8,3.63,2.47],[0.6,4.6,3.35],[3.14,3.15,1.85],[5.38,4.64,2.35]]){
    b(hair,x,(11+h)/2,-7.16,w,11-h,1.07+x*0.036);
  }
  for(const [x,y,w] of [[-4.62,10.66,2.48],[-1.01,11.64,3.56],[2.46,11.64,1.12],[4.56,10.55,1.9]]){
    b(shine,x,y,-7.73,w,1.06,0.44);
    b(shine,x,y-0.33,7.2,w,0.78,0.48);
  }
  if(look===3||look===7){
    const c=look===3?red:trim;
    b(c,0,13.12,0,16.5,3.74,15.74);
    b(c,0,15.2,-0.5,13.5,1.82,12.6);
    b(ivory,0,13.15,7.96,3.35,2.73,0.32);
    b(c,0,13.12,8.13,1.22,1.44,0.15);
    b(c,0,11.29,8.4,14.16,0.73,5.57);
    b(ivory,0,12.62,-8,6.43,0.68,0.52);
    if(short)for(const s of sides){
      b(ivory,s*8.24,13.14,3.12,.22,.72,4.98);
      b(ivory,s*7.64,14.98,3.12,1.52,.25,4.98);
    }
  } else if(short){
    // 侧分短发的层次在俯视镜头下也要可见。
    b(hair,-2.34,15.19,3.55,7.64,2.24,4.61,0,0,.12);
    b(hair,2.92,14.98,3.08,4.66,1.3,4.69,0,0,-.12);
    b(shine,-3.11,16.26,4.27,3.87,.3,1.31,0,0,.12);
    b(shine,3.49,15.61,3.24,2.63,.26,1.05,0,0,-.12);
    b(shine,-2.72,15.12,-2.85,4.36,.21,1.3);
  } else {
    b(shine,-2.9,15.13,-2.6,4.5,0.21,1.7);
    b(hair,1.5,15.73,-0.7,2.7,1.37,1.83);
    b(hair,2.53,16.54,-0.41,2.39,0.66,1.33);
  }
}

function jacket(b,look,coat,trim){
  const [,,,skin,,,bag]=styles[look];
  b(trim,0,4,0,9.04,8.02,6.52);
  b(coat,0,4.6,0.02,9.45,7.82,6.7);
  b(ivory,0,4.54,3.4,2.81,8.01,0.35);
  b(skin,0,8.78,0,4.3,2.65,4.29);
  b(ivory,0,8.44,-0.94,10.44,1.89,6.23);
  b(trim,0,7.51,-3.56,10.12,2.56,3.69);
  b(look===0?red:trim,0,8.65,2.67,5.67,1.71,2.49);
  b(look===0?red:trim,1.41,7.57,3.77,1.47,2.27,0.61);
  for(const s of sides){
    b(ivory,3.02*s,5.05,3.4,3.14,1.05,0.27);
    b(navy,3.68*s,5.03,3.77,1.21,7.6,0.63);
    b(bag,3.68*s,6.29,4,1.21,5.2,0.37);
    b(ivory,3.68*s,3.5,4.1,1.41,0.72,0.55);
    b(bag,3.68*s,8.36,0,1.24,1.36,8.12);
    b(trim,2.45*s,2.16,3.57,1.5,0.55,0.21);
  }
  const edge=look===0?0xb95e1f:navy;
  b(edge,0,4.16,-5.2,9.48,8.68,3.59);
  b(bag,0,4.67,-5.51,9.54,8.1,3.69);
  b(bag,0,8.2,-5.32,7.62,2.15,3.18);
  b(edge,0,6.25,-7.37,8.73,0.62,0.19);
  b(ivory,-2.85,6.14,-7.59,0.81,1.25,0.47);
  b(edge,0,2.58,-7.7,7.94,3.93,1.04);
  b(look===0?0xffa522:bag,0,2.92,-7.82,7.82,3.65,1.3);
  b(ivory,0,3.16,-8.54,4.13,1.77,0.28);
  b(red,0,3.17,-8.74,2.52,0.72,0.19);
  b(navy,4.56,2.46,-5.19,1.82,3.24,2.65);
  b(0x51d7ed,4.8,4.93,-5.23,1.41,2.01,1.94);
  b(ivory,4.82,6.28,-5.22,1.2,0.83,1.61);
  b(red,-4.73,3.07,-6.95,1.2,1.92,1.81);
}

function bike(root,accent){
  const frame=joint(root);
  const grey=0x4a5569, black=0x202538, metal=0xccddeb;
  const wheels=[-9.7,9.7].map(z=>part(frame,0,6.33,z,b=>{
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      b(black,0,5.87*Math.cos(a),5.87*Math.sin(a),1.16,0.96,1.9,a);
      b(metal,0,5.29*Math.cos(a),5.29*Math.sin(a),1.21,0.38,1.79,a);
    }
    for(let i=0;i<5;i++) b(grey,0,0,0,0.28,0.24,10.38,i*Math.PI/5);
    b(lemon,0,4.74,0,0.65,0.84,1.58);
    b(metal,0,0,0,2.67,1.17,1.17);
  }));
  part(frame,0,0,0,b=>{
    function rod(c,x,y,z,y2,z2,r){
      b(c,x,(y+y2)/2,(z+z2)/2,r,Math.hypot(y2-y,z2-z)+.18,r,Math.atan2(z2-z,y2-y));
    }
    for(const s of sides){
      rod(accent,s*1.12,6.33,-9.7,11.22,-3.27,.6);
      rod(accent,s*1.12,6.33,-9.7,5.98,1.73,.6);
      rod(accent,s*1.17,6.33,9.7,13.2,7.98,.74);
      b(black,s*5.23,16.93,8,3.66,0.87,1.02);
    }
    rod(accent,0,5.98,1.73,11.22,-3.27,1.04);
    rod(accent,0,5.98,1.73,13.2,7.98,1.11);
    rod(accent,0,11.22,-3.27,12.14,8.12,0.94);
    b(black,0,11.85,-2.92,3.77,1.13,5.73);
    b(grey,0,14.94,8,1.06,4.05,1.09);
    b(metal,0,16.93,8,10.3,0.67,.72);
    b(ivory,0,15.38,8.85,1.4,1.42,0.94);
    b(red,0,11.75,-6.02,2,.79,0.76);
  });
  const crank=part(frame,0,6,1.8,b=>{
    b(grey,0,0,0,5.64,1.52,1.52);
    for(const s of sides){
      b(metal,s*2.6,s*1.32,0,0.56,2.69,0.56);
      b(black,s*3.64,s*2.65,0,2.56,0.62,0.91);
    }
  });
  return {frame,wheels,crank};
}

export function avatar(look=0,gender='',color=''){
  const root=new THREE.Group(), model=joint(root), hip=joint(model);
  model.scale.setScalar(1/15);
  const [,,,skin,baseCoat,baseTrim,,pants]=styles[look];
  const coat=color?new THREE.Color(color):baseCoat;
  const trim=color?coat.clone().multiplyScalar(.38).lerp(new THREE.Color(navy),.18):baseTrim;
  const torso=part(hip,0,0,0,b=>jacket(b,look,coat,trim));
  const head=part(torso,0,9.13,.58,b=>face(b,look,gender,coat,trim));
  const limbs=sides.map(s=>{
    const arm=part(torso,s*5.84,7.03,0,b=>{
      b(coat,0,-2.19,0,3.15,6.27,4.51);
      b(look%2?trim:ivory,s*1.51,-1.57,0,.28,4.78,1.44);
      b(ivory,0,-4.56,0,3.3,.96,4.58);
      b(trim,0,-5.53,0,3.11,1.18,4.37);
      b(skin,0,-7,0,2.73,2.38,3.54);
      b(skin,-.5*s,-6.7,1.72,1.9,1.34,.85);
    });
    const thigh=part(hip,s*2.34,0,0,b=>{
      b(pants,0,-1.89,0,4.14,5.85,4.64);
      b(trim,s*2.04,-1.95,0,.22,3.8,.89);
    });
    const shin=part(thigh,0,-4.3,0,b=>{
      b(pants,0,-1.29,0,3.92,4.46,4.19);
      b(ivory,0,-3.58,0,3.61,1.34,3.95);
    });
    const shoe=part(shin,0,-4.3,0,b=>{
      b(ivory,0,-.06,.65,4.17,2.25,6.31);
      b(navy,0,-1.14,.65,4.22,.53,6.37);
      b(trim,0,.31,-1.22,4.21,1.79,2.99);
      b(look===0?red:coat,0,.32,-2.71,2.28,1.17,.37);
      b(coat,0,.99,1.28,2.63,.35,1.2);
    });
    return {s,arm,thigh,shin,shoe};
  });
  let cycle, phase=0, lastTime=0;
  root.userData.pose=(time,moving,sprint,airborne,ride)=>{
    const breath=Math.sin(2.55*time+look);
    if(moving && !airborne) phase+=Math.min(.1,time-lastTime)*(sprint?13:9.6);
    lastTime=time;
    const stride=moving?Math.sin(phase):0;
    const lift=moving?Math.cos(phase):0;
    if(ride&&!cycle) cycle=bike(model,look===0?0xff5a26:coat);
    if(cycle){
      cycle.frame.visible=ride;
      cycle.crank.rotation.x=phase;
      for(const wheel of cycle.wheels) wheel.rotation.x=phase*2.2;
    }
    hip.position.y=ride?12.55:airborne?9.7:moving?(sprint?8.82:9.12)+(sprint?.94:.53)*Math.abs(lift):9.58+.076*breath;
    hip.position.z=ride?-1.8:0;
    torso.rotation.x=ride?.285:airborne?-.063:moving?(sprint?.18:.073):0;
    torso.rotation.y=ride?0:stride*.088;
    torso.rotation.z=ride?0:stride*.034;
    head.rotation.x=-torso.rotation.x*.83+breath*.022;
    head.rotation.y=-torso.rotation.y+.041*Math.sin(1.1*time+look);
    head.rotation.z=.017*Math.sin(1.7*time+look);
    for(const {arm,s,thigh,shin,shoe} of limbs){
      arm.rotation.x=ride?-1.53:airborne?-1.68+s*.52:s*stride*(sprint?1.17:.66)-.035;
      arm.rotation.z=s*(ride?.018:airborne?.69:.074+breath*.019);
      thigh.position.x=s*(ride?3.32:2.34);
      const fwd=ride?3.6+s*2.65*Math.sin(phase):airborne?s*2.65:s*stride*(sprint?4.04:2.76);
      const heel=ride?7.62+s*2.65*Math.cos(phase):airborne?4.25+s*1.41:1.4+Math.max(0,s*lift)*(sprint?3.18:1.97);
      // 以脚踝为目标解两段等长腿的关节角，脚掌在地上或踏板上保持水平。
      const drop=hip.position.y-heel, theta=Math.atan2(-fwd,drop);
      const flex=Math.acos(Math.min(1,Math.hypot(fwd,drop)/8.6));
      thigh.rotation.x=theta-flex;
      shin.rotation.x=2*flex;
      shoe.rotation.x=-theta-flex+(airborne?.39:0);
    }
  };
  root.userData.pose(0,false,false,false,false);
  return root;
}

export function swan(){
  const root=new THREE.Group(), model=joint(root);
  model.scale.setScalar(1/15);
  const body=part(model,0,0,0,b=>{
    b(0x202339,0,1.68,-.9,9.6,4.11,13.48);
    b(0x191f31,0,2.56,-1.2,8.63,5.11,14.55);
    b(ink,0,3.7,-8.97,5.34,2.57,5.66,.29);
    for(const s of sides) {
      b(0x373c51,s*4.33,3.65,-1.26,2.44,3.12,10.19,.08);
      b(0x494e66,s*4.22,4.55,-3.76,2.03,2.69,7.02,.25);
      b(0x2f3145,s*4.18,5.88,-6.06,1.95,1.99,5.11,.32);
      b(0xbdc8d8,s*4.23,5.22,-8.14,1.47,1.19,2.57,.23);
    }
  });
  const neck=part(body,0,3.3,4.2,b=>{
    b(0x1f2437,0,2.05,1.57,3.88,6.73,3.61,.56);
    b(0x23263d,0,6.88,2.81,3.22,5.5,3.26,-.17);
    b(0x24293b,0,11.07,2.39,3.05,4.22,3.12,.023);
    b(0x23283d,0,13.73,3.48,3.45,3.72,4.55,.62);
    b(0x292f44,0,14.48,5.23,4.01,3.82,4.28);
    for(const s of sides) {
      b(0x090e1d,s*1.96,14.6,6.01,.41,1.21,1.26);
      b(ivory,s*2.2,14.79,6.16,.22,.47,.49);
    }
    b(0xff3529,0,13.55,8.27,2.9,1.87,3.39,.17);
    b(ivory,0,13.23,9.79,2.72,1.62,.97,.17);
    b(red,0,12.98,10.82,2.64,1.44,1.46,.17);
  });
  root.userData.pose=t=>{
    body.position.y=Math.sin(2.9*t)*.31;
    body.rotation.z=Math.sin(1.79*t)*.039;
    neck.rotation.x=.076*Math.sin(2.35*t);
    neck.rotation.y=.25*Math.sin(1.23*t);
  };
  return root;
}

export function cat({id,coat}){
  const root=new THREE.Group(), model=joint(root);
  model.scale.setScalar(1/10);
  const colors={orange:[0xffa740,0xc8642a],gray:[0x626679,0x343747],white:[0xfff8ed,0xf1e3cb],
    tuxedo:[0x333446,0x222439],gingerwhite:[0xffb351,0xe18035],black:[0x292a3a,0x181b2c],
    calico:[0xfff4d5,0xe58337],tabby:[0xead8be,0xb18564]};
  const [fur,stripe]=colors[coat],patch=coat==='calico',sugar=id==='cat-sugar';
  part(model,0,0,0,b=>{
    b(fur,0,4.49,-1.99,5.9,5.4,9.4);
    b(ivory,0,3.6,.26,5.11,3.4,4.99);
    for(const s of sides){
      b(fur,s*1.87,2.45,1.21,2.18,4.6,2.53);
      b(fur,s*1.98,2.73,-5.16,2.15,4.72,2.73);
      b(ivory,s*1.9,.72,1.78,2.25,1.46,2.7);
      b(ivory,s*1.98,.73,-4.86,2.29,1.47,2.86);
    }
    if(patch){
      b(0x38364a,1.31,5.16,-4.6,3.5,4.36,4.36);
      b(stripe,-1.14,5.17,-1.5,3.96,4.34,4.02);
    }else for(const z of [-5.2,-2.7,-.2]) b(stripe,0,6.37,z,6.04,1.83,1.04);
    if(coat==='tuxedo'||coat==='gingerwhite')b(ivory,0,3.42,2.1,3.52,4.56,1.26);
    b(red,0,4.81,2.61,6.29,1.13,2.15);
    b(lemon,0,4,3.9,1.3,1.28,1.41);
  });
  const tail=part(model,0,5.6,-6.24,b=>{
    b(fur,0,1.39,-1.57,1.77,5.12,1.74,-.67);
    b(stripe,0,3.95,-3.23,1.83,2.37,1.81);
    b(fur,0,5.66,-3.34,1.87,2.04,1.89);
    b(ivory,0,6.8,-2.59,1.84,1.44,2.67);
  });
  const head=part(model,0,5.53,3.27,b=>{
    b(fur,0,2.21,0,8.57,5.6,6.2);
    if(coat!=='black')b(ivory,0,.97,2.66,6.32,2.74,1.19);
    if(coat==='tuxedo')b(ivory,0,2.82,2.86,1.55,2.2,.78);
    for(const s of sides){
      const mark=s>0?0x38364a:stripe;
      if(patch)b(mark,s*2.53,3.69,.2,3.63,2.84,6.04);
      b(patch?mark:fur,s*2.97,5.37,0,2.58,2.66,2.16);
      b(fur,s*3.54,6.68,0,1.33,1.01,2.21);
      b(0xff9389,s*3.09,5.73,1.13,1.11,1.63,.25);
      b(sugar?(s>0?0x299ddd:0xf2ac25):coat==='black'||coat==='tuxedo'?0xefe071:ink,s*2.04,2.33,3.28,1.42,1.86,.44);
      b(ink,s*2.04,2.24,3.55,.62,1.25,.13);
      b(ivory,s*2.04,2.78,3.53,.54,.52,.17);
      b(stripe,s*1.36,4.58,2.54,.83,1.3,1.3);
      b(stripe,s*4.04,1.17,1.8,.79,.69,2.79);
      b(ivory,s*3.98,.81,3.33,2.84,.27,.24);
    }
    if(!patch)b(stripe,0,4.32,2.56,.92,1.71,1.35);
    b(0xce5c56,0,1.45,3.54,.97,.75,.46);
  });
  root.userData.pose=t=>{
    tail.rotation.z=.66*Math.sin(3.06*t);
    tail.rotation.x=-.12+.15*Math.sin(1.8*t);
    head.rotation.y=.33*Math.sin(t*1.6);
    head.rotation.z=.1*Math.sin(t*2.66);
    head.position.y=5.53+.14*Math.cos(t*3.6);
  };
  return root;
}
