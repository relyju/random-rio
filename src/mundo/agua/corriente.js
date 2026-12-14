"use strict";

// Bake the flow field once. The shader advects highlights through that field;
// gameplay and the height of the collision surface stay independent of it.
function createRiverCurrent(T, group, stage, limits, pads, streaks) {
  const uniforms = THREE.UniformsUtils.merge([
    T.UniformsLib.fog,
    { time: { value: 0 }, deep: { value: new T.Color(0x267f8b) },
      shallow: { value: new T.Color(0x69b5a4) }, glint: { value: new T.Color(0xb2ded0) } }
  ]);
  const material = new T.ShaderMaterial({
    uniforms, fog: true, extensions: { derivatives: true },
    vertexShader: `
      #include <fog_pars_vertex>
      attribute vec4 flow;
      varying vec4 river;
      void main(){
        river = flow;
        vec4 mvPosition = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      uniform float time;
      uniform vec3 deep, shallow, glint;
      varying vec4 river;
      void main(){
        float lane=river.x, travel=river.y, wake=river.z, shore=river.w;
        float drift=travel-time*1.48;
        float bend=sin(drift*0.65+lane*0.77)*0.31+sin(drift*1.36-lane)*0.10;
        float phase=(lane+bend)*5.1;
        float ripple=0.5+0.5*sin(phase);
        float crestMask=smoothstep(0.20,0.92,0.5+0.5*sin(drift*1.7+lane*2.8+sin(lane*1.3)));
        float detail=1.-smoothstep(0.35,2.6,fwidth(phase));
        float fine=pow(ripple,9.)*crestMask*detail;
        float bands=sin(lane*1.35+drift*0.38+sin(drift*0.64))*0.045;
        vec3 base=mix(deep,shallow,clamp(0.12+0.52*shore+bands+wake*0.13,0.,1.));
        gl_FragColor=vec4(mix(base,glint,fine*(0.21+0.34*wake)),1.);
        #include <fog_fragment>
        #include <colorspace_fragment>
      }`
  });

  // Stream function and velocity potential for flow past round obstacles.
  // Both are evaluated in coordinates aligned with the local river tangent.
  function field(x,z){
    const mid=channel(stage,z), lateral=x-mid;
    let lane=lateral, travel=z, wake=0;
    for(const pad of pads){
      const dz=z-pad.z;
      if(Math.abs(dz)>7.5) continue;
      const slope=(channel(stage,pad.z+.12)-channel(stage,pad.z-.12))/.24;
      const norm=Math.hypot(1,slope), dx=x-pad.x;
      const side=(dx-slope*dz)/norm, along=(dz+slope*dx)/norm;
      const r=pad.r/.81, dist2=side*side+along*along;
      const fade=Math.max(0,1-dist2/52);
      const k=r*r/Math.max(r*r,dist2)*fade*fade;
      lane-=side*k*norm;
      travel+=along*k/norm;
      if(along>0) wake=Math.max(wake,Math.exp(-along*.49-side*side/(.45+.21*along)));
    }
    const shore=Math.min(1,Math.abs(lateral)/8);
    // Stretch travel coordinates in the plunge pool: ripples cover less
    // distance there during the same amount of time.
    travel+=2.1*Math.tanh((z-stage.launchZ)/3.1);
    return [lane,travel,wake,shore*shore];
  }
  for(let reach=1;reach<limits.length;reach++){
    const near=limits[reach-1],far=limits[reach];
    const rows=Math.ceil((near-far)/.46),cols=38;
    const pos=[],flow=[],idx=[];
    for(let row=0;row<=rows;row++){
      const z=near+(far-near)*row/rows;
      const y=waterY(stage,Math.max(far+.0001,Math.min(near-.0001,z)));
      for(let col=0;col<=cols;col++){
        const x=channel(stage,z)-8+16*col/cols;
        pos.push(x,y,z);flow.push(...field(x,z));
        if(col<cols && row<rows){
          const i=row*(cols+1)+col;
          idx.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("flow",new T.Float32BufferAttribute(flow,4));
    geo.setIndex(idx);
    const surface=new T.Mesh(geo,material);
    // The low-resolution water ribbon handles camera occlusion.
    surface.raycast=()=>{};
    group.add(surface);
  }

  // Tapered foam flecks. Sample each curved path in advance, so animating
  // them only needs interpolation and a single draw call.
  const start=stage.finishZ-4,end=12,length=end-start, samples=Math.ceil(length/.28);
  const sections=4, verticesPerStreak=(sections+1)*2;
  const positions=new Float32Array(streaks.length*verticesPerStreak*3), indices=[];
  for(const [i,s] of streaks.entries()){
    s.path=new Float32Array(samples+1);
    for(let j=0;j<=samples;j++){
      const z=start+j*length/samples;
      const center=channel(stage,z),base=center+s.off+.15*Math.sin(z*.87+i);
      let x=base;
      for(const p of pads){
        const dz=z-p.z,r=p.r/.81+.17;
        if(Math.abs(dz)>2.3*r) continue;
        const side=s.off-(p.x-channel(stage,p.z))+.15*Math.sin(p.z*.87+i);
        const sideSign=side>=0?1:-1;
        const influence=Math.exp(-1.25*(dz/r)**2);
        x+=sideSign*influence*(Math.hypot(side,r)-Math.abs(side));
      }
      s.path[j]=x;
    }
    for(let j=0;j<sections;j++){
      const a=i*verticesPerStreak+2*j;
      indices.push(a,a+2,a+1,a+1,a+2,a+3);
    }
  }
  const geometry=new T.BufferGeometry();
  const attribute=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position",attribute);geometry.setIndex(indices);
  const flecks=new T.Mesh(geometry,new T.MeshBasicMaterial({
    color:0xb0ded1,transparent:true,opacity:.64,depthWrite:false,side:T.DoubleSide
  }));
  flecks.frustumCulled=false;
  flecks.raycast=()=>{};group.add(flecks);
  function update(t,dt){
    uniforms.time.value=t;
    let at=0;
    for(const s of streaks){
      const pool=Math.exp(-((s.z-stage.launchZ)**2)/12);
      s.z+=dt*(2.02-.58*Math.abs(s.off)/7-.77*pool);
      if(s.z>end)s.z-=length;
      const nearLip=stage.steps.some(z=>Math.abs(z-s.z)<s.length+.18);
      for(let j=0;j<=sections;j++){
        const u=j/sections,z=Math.max(start,Math.min(end,s.z-u*s.length));
        const sample=(z-start)/length*samples,k=Math.min(samples-1,Math.floor(sample));
        const x=s.path[k]+(s.path[k+1]-s.path[k])*(sample-k);
        const width=nearLip?0:s.width*Math.sin(Math.PI*u)**.65*(1-.60*pool);
        const y=waterY(stage,z)+.033;
        positions[at++]=x-width;positions[at++]=y;positions[at++]=z;
        positions[at++]=x+width;positions[at++]=y;positions[at++]=z;
      }
    }
    attribute.needsUpdate=true;
  }
  update(0,0);
  return {update};
}
