async function e(){if(typeof caches>`u`)return null;try{return await caches.open(`phonon-tts-v1`)}catch{return null}}async function t(t,{cache:r=!0,write:i=!0,onProgress:a}={}){let o=r?await e():null;if(o){let e=await o.match(t).catch(()=>void 0);if(e){let t=new Uint8Array(await e.arrayBuffer());return a?.({loaded:t.length,total:t.length,cached:!0}),t}}let s=await fetch(t);if(!s.ok)throw Error(`failed to fetch ${t}: HTTP ${s.status}`);let c=o&&i?o.put(t,s.clone()).catch(e=>{console.warn(`[phonon-tts] could not cache ${t}: ${e}`)}):null,l=Number(s.headers.get(`content-length`)),u=Number.isFinite(l)&&l>0?l:null,d=await n(s,u,e=>a?.({loaded:e,total:u,cached:!1}));return await c,d}async function n(e,t,n){if(!e.body)return new Uint8Array(await e.arrayBuffer());let r=e.body.getReader(),i=new Uint8Array(t??1<<20),a=0;for(;;){let{done:e,value:t}=await r.read();if(e)break;if(a+t.length>i.length){let e=new Uint8Array(Math.max(i.length*2,a+t.length));e.set(i.subarray(0,a)),i=e}i.set(t,a),a+=t.length,n(a)}return a===i.length?i:i.slice(0,a)}function r({requested:e,quant:t,hasWebGpu:n,fallbackAdapter:r=!1}){return e===void 0?{device:`cpu`,reason:`default`}:e===`cpu`?{device:`cpu`,reason:`requested`}:e===`webgpu`?{device:`webgpu`,reason:`requested`}:t===`q8`?n?r?{device:`cpu`,reason:`the browser's WebGPU adapter is a software fallback`}:{device:`webgpu`,reason:`'auto', and the browser has a WebGPU adapter`}:{device:`cpu`,reason:`this browser offers no WebGPU adapter`}:{device:`cpu`,reason:`WebGPU needs q8 weights`}}function i({requested:e,choice:t,unsupported:n}){return t.device!==`webgpu`||n===null?t:e===`webgpu`?{error:n}:{device:`cpu`,reason:n,warning:`${n}; generating on the CPU instead`}}function a(e){return e.length>=4&&e[0]===71&&e[1]===71&&e[2]===85&&e[3]===70}function o({requested:e=`auto`,isolated:t,hardwareConcurrency:n}){return e===1?{threads:1,reason:`requested`}:t?n>1?e===`auto`?{threads:Math.min(3,n),reason:`default`}:{threads:Math.min(e,n),reason:`requested`}:{threads:1,reason:`the browser reports one core or none`}:{threads:1,reason:`the page is not cross-origin isolated`}}const s=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,61,1,59,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,133,2,11]);function c(){try{return WebAssembly.validate(s)}catch{return!1}}const l={F32:0,F16:1,Q8_0:8,BF16:30},u={[l.F32]:4,[l.F16]:2,[l.BF16]:2};function d(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=0,r=()=>{let e=t.getUint32(n,!0);return n+=4,e},i=()=>{let e=Number(t.getBigUint64(n,!0));return n+=8,e},a=()=>{let t=i(),r=new TextDecoder().decode(e.subarray(n,n+t));return n+=t,r};if(e.length<8||r()!==1179993927)throw Error(`the weights are not a GGUF file`);let o=r();if(o<2)throw Error(`GGUF version ${o} is not supported`);let s=i(),c=i(),l={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},u=e=>{if(e===8)return a();if(e===9){let e=r(),t=i();for(let n=0;n<t;n++)u(e);return}if(!(e in l))throw Error(`GGUF metadata type ${e} is not supported`);let o=e===4?t.getUint32(n,!0):void 0;return n+=l[e],o},d={};for(let e=0;e<c;e++){let e=a();d[e]=u(r())}let f=/* @__PURE__ */ new Map;for(let e=0;e<s;e++){let e=a(),t=r(),n=[];for(let e=0;e<t;e++)n.push(i());let o=r(),s=i();f.set(e,{dims:n,type:o,off:s,n:n.reduce((e,t)=>e*t,1)})}let p=Number(d[`general.alignment`]??32);return{tensors:f,dataStart:Math.ceil(n/p)*p,buf:e}}function f(e,t){let n=e.tensors.get(t);if(!n)throw Error(`the checkpoint has no tensor ${t}`);let r=n.type===l.Q8_0?n.n/32*34:u[n.type]*n.n;if(!r)throw Error(`tensor ${t} has unsupported type ${n.type}`);let i=e.dataStart+n.off;return e.buf.subarray(i,i+r)}function p(e,t,n=[]){let r=[...e.tensors.keys()].filter(e=>t.some(t=>e.startsWith(t))&&!n.some(t=>e.startsWith(t))),i={[l.F32]:`F32`,[l.F16]:`F16`,[l.BF16]:`BF16`},a={},o=[],s=0;for(let t of r){let n=e.tensors.get(t);if(!i[n.type])throw Error(`tensor ${t} has type ${n.type}, expected f32, f16 or bf16`);let r=f(e,t);a[t]={dtype:i[n.type],shape:[...n.dims].reverse(),data_offsets:[s,s+r.length]},o.push(r),s+=r.length}let c=new TextEncoder().encode(JSON.stringify(a)),u=(8-c.length%8)%8;u&&(c=new TextEncoder().encode(JSON.stringify(a)+` `.repeat(u)));let d=new Uint8Array(8+c.length+s);new DataView(d.buffer).setBigUint64(0,BigInt(c.length),!0),d.set(c,8);let p=8+c.length;for(let e of o)d.set(e,p),p+=e.length;return d}const m=/* @__PURE__ */ new Float32Array(1),h=new Uint32Array(m.buffer);function g(e){let t=e>>>16&32768,n=e>>>23&255,r=e&8388607;if(n===255)return t|31744|(r?512:0);let i=n-127+15;return i>=31?t|31744:i<=0?i<-10?t:(r=(r|8388608)>>>1-i,t|r+4095+(r>>>13&1)>>>13):t|(i<<10)+(r+4095+(r>>>13&1)>>>13)}function _(e){return m[0]=e,g(h[0])}function v(e){let t=e&32768?-1:1,n=e>>10&31,r=e&1023;return n===0?t*r*2**-24:n===31?r?NaN:t*(1/0):t*(1+r/1024)*2**(n-15)}function y(e,t){let n=e.tensors.get(t);if(!n)throw Error(`the checkpoint has no tensor ${t}`);let r=f(e,t),i=n.n,a=r.byteOffset%4==0;if(n.type===l.F32)return a?new Float32Array(r.buffer,r.byteOffset,i).slice():new Float32Array(r.slice().buffer);if(n.type===l.BF16){let e=a?new Uint16Array(r.buffer,r.byteOffset,i):new Uint16Array(r.slice().buffer),t=new Uint32Array(i);for(let n=0;n<i;n++)t[n]=e[n]<<16;return new Float32Array(t.buffer)}if(n.type===l.F16){let e=a?new Uint16Array(r.buffer,r.byteOffset,i):new Uint16Array(r.slice().buffer);return Float32Array.from(e,v)}if(n.type===l.Q8_0){let e=new DataView(r.buffer,r.byteOffset,r.byteLength),t=new Float32Array(i);for(let n=0;n<i/32;n++){let r=v(e.getUint16(n*34,!0));for(let i=0;i<32;i++)t[n*32+i]=r*e.getInt8(n*34+2+i)}return t}throw Error(`tensor ${t} has unsupported type ${n.type}`)}var b=class{constructor(){this.parts=[],this.words=0}push(e){this.words%4&&(this.parts.push(new Uint32Array(4-this.words%4)),this.words+=4-this.words%4);let t=this.words;return this.parts.push(e),this.words+=e.length,t}finish(){let e=new Uint32Array(Math.ceil(this.words/4)*4),t=0;for(let n of this.parts)e.set(n,t),t+=n.length;return this.parts=[],e}f32(e){return this.push(new Uint32Array(new Float32Array(e).buffer))}f16(e){let t=e instanceof Float32Array?e:new Float32Array(e),n=new Uint32Array(t.buffer,t.byteOffset,t.length),r=n.length,i=new Uint32Array(r+1>>1),a=r&-2;for(let e=0;e<a;e+=2)i[e>>1]=(g(n[e])|g(n[e+1])<<16)>>>0;return a<r&&(i[a>>1]=g(n[a])>>>0),{wo:this.push(i)/4}}q8(e){let t=e.length/34,n=new Uint8Array(t*32),r=new Uint32Array(Math.ceil(t/2));for(let i=0;i<t;i++)r[i>>1]|=(e[i*34]|e[i*34+1]<<8)<<(i&1)*16,n.set(e.subarray(i*34+2,i*34+34),i*32);return{wo:this.push(new Uint32Array(n.buffer))/4,so:this.push(r)}}};const x=(...e)=>{let t=new Float32Array(e.reduce((e,t)=>e+t.length,0)),n=0;for(let r of e)t.set(r,n),n+=r.length;return t};function S(e,t){let n=(n,r)=>{let i=`flow_lm.flow_net.time_embed.${n}`,a=y(e,`${i}.freqs`),o=y(e,`${i}.mlp.0.weight`),s=y(e,`${i}.mlp.0.bias`),c=y(e,`${i}.mlp.2.weight`),l=y(e,`${i}.mlp.2.bias`),u=y(e,`${i}.mlp.3.alpha`),d=a.length,f=new Float32Array(d*2);for(let e=0;e<d;e++)f[e]=Math.cos(r*a[e]),f[d+e]=Math.sin(r*a[e]);let p=s.length,m=new Float32Array(p);for(let e=0;e<p;e++){let t=s[e];for(let n=0;n<f.length;n++)t+=o[e*f.length+n]*f[n];m[e]=t/(1+Math.exp(-t))}let h=new Float32Array(p);for(let e=0;e<p;e++){let t=l[e];for(let n=0;n<p;n++)t+=c[e*p+n]*m[n];h[e]=t}let g;if(t===`rms`)g=Math.sqrt(h.reduce((e,t)=>e+t*t,0)/p+1e-5);else{let e=h.reduce((e,t)=>e+t,0)/p;g=Math.sqrt(h.reduce((t,n)=>t+(n-e)**2,0)/(p-1)+1e-5)}return h.map((e,t)=>e/g*u[t])},r=n(0,0),i=n(1,1);return r.map((e,t)=>(e+i[t])/2)}function C(e,t){let n=t.flow_lm,r=new b,i=t=>y(e,t),a=[];for(let t=0;t<n.num_layers;t++){let n=`flow_lm.transformer.layers.${t}`;a.push({qkv:r.q8(f(e,`${n}.self_attn.in_proj.weight`)),out:r.q8(f(e,`${n}.self_attn.out_proj.weight`)),fc1:r.q8(f(e,`${n}.linear1.weight`)),fc2:r.q8(f(e,`${n}.linear2.weight`)),n1w:r.f32(i(`${n}.norm1.weight`)),n1b:r.f32(i(`${n}.norm1.bias`)),n2w:r.f32(i(`${n}.norm2.weight`)),n2b:r.f32(i(`${n}.norm2.bias`))})}let o=`flow_lm.flow_net`,s=(n.flow_type??`lsd`)===`lsd`?S(e,n.time_rms_norm??`rms_var`):null,c=i(`${o}.cond_embed.bias`),l={cond:{...r.f16(i(`${o}.cond_embed.weight`)),bo:r.f32(s?c.map((e,t)=>e+s[t]):c)},inproj:{...r.f16(i(`${o}.input_proj.weight`)),bo:r.f32(i(`${o}.input_proj.bias`))},blocks:[]},u=[],d=[];for(let e=0;e<n.flow_depth;e++){let t=`${o}.res_blocks.${e}`;u.push(i(`${t}.adaLN_modulation.1.weight`)),d.push(i(`${t}.adaLN_modulation.1.bias`)),l.blocks.push({lw:r.f32(i(`${t}.in_ln.weight`)),lb:r.f32(i(`${t}.in_ln.bias`)),fc1:{...r.f16(i(`${t}.mlp.0.weight`)),bo:r.f32(i(`${t}.mlp.0.bias`))},fc2:{...r.f16(i(`${t}.mlp.2.weight`)),bo:r.f32(i(`${t}.mlp.2.bias`))}})}return u.push(i(`${o}.final_layer.adaLN_modulation.1.weight`)),d.push(i(`${o}.final_layer.adaLN_modulation.1.bias`)),l.ada={...r.f16(x(...u)),bo:r.f32(x(...d)),rows:d.reduce((e,t)=>e+t.length,0)},l.final={...r.f16(i(`${o}.final_layer.linear.weight`)),bo:r.f32(i(`${o}.final_layer.linear.bias`))},{layers:a,flow:l,top:{outNormW:r.f32(i(`flow_lm.out_norm.weight`)),outNormB:r.f32(i(`flow_lm.out_norm.bias`)),eosW:r.f32(i(`flow_lm.out_eos.weight`)),eosB:r.f32(i(`flow_lm.out_eos.bias`)),inLinear:r.f16(i(`flow_lm.input_linear.weight`)),cond:r.f32(new Float32Array(n.d_model))},codec:T(e,r,t),host:{bos:i(`flow_lm.bos_emb`),inLinear:i(`flow_lm.input_linear.weight`),embed:w(e,n.d_model)},blob:r}}function w(e,t){let n=`flow_lm.condition_provider.conditioners.transcript_in_segment`,r=y(e,`${n}.embed.weight`);if(!e.tensors.has(`${n}.output_proj.weight`))return r;let i=y(e,`${n}.output_proj.weight`),a=i.length/t;if(!Number.isInteger(a)||r.length%a!==0)throw Error(`${n}: an output projection of ${i.length} values does not map rows of ${r.length} to ${t}`);let o=e.tensors.has(`${n}.output_proj.bias`)?y(e,`${n}.output_proj.bias`):new Float32Array(t),s=r.length/a,c=new Float32Array(s*t);for(let e=0;e<s;e++)for(let n=0;n<t;n++){let s=o[n];for(let t=0;t<a;t++)s+=i[n*a+t]*r[e*a+t];c[e*t+n]=s}return c}function T(e,t,n){let r=n.mimi,i=t=>y(e,t),a=t=>{let n=e.tensors.get(t);if(!n)throw Error(`the checkpoint has no tensor ${t}`);return n.dims},o=e=>{let[n,r,o]=a(`${e}.weight`),s=i(`${e}.weight`),c=new Float32Array(s.length);for(let e=0;e<o;e++)for(let t=0;t<r;t++)for(let i=0;i<n;i++)c[(e*n+i)*r+t]=s[(e*r+t)*n+i];return{...t.f16(c),bo:t.f32(i(`${e}.bias`))}},s=(e,n)=>{let[r,o,s]=a(`${e}.weight`);if(r!==2*n)throw Error(`${e}: kernel ${r} is not twice the stride ${n}`);let c=i(`${e}.weight`),l=new Float32Array(n*o*2*s);for(let e=0;e<n;e++)for(let t=0;t<o;t++)for(let i=0;i<s;i++){let a=(e*o+t)*2*s;l[a+i]=c[(i*o+t)*r+e+n],l[a+s+i]=c[(i*o+t)*r+e]}return{...t.f16(l),wph:o*2*s/8,bo:t.f32(i(`${e}.bias`))}},c=[];for(let e=0;e<r.transformer_num_layers;e++){let n=`mimi.decoder_transformer.transformer.layers.${e}`;c.push({qkv:t.f16(i(`${n}.self_attn.in_proj.weight`)),out:t.f16(i(`${n}.self_attn.out_proj.weight`)),fc1:t.f16(i(`${n}.linear1.weight`)),fc2:t.f16(i(`${n}.linear2.weight`)),n1w:t.f32(i(`${n}.norm1.weight`)),n1b:t.f32(i(`${n}.norm1.bias`)),n2w:t.f32(i(`${n}.norm2.weight`)),n2b:t.f32(i(`${n}.norm2.bias`)),ls1:t.f32(i(`${n}.layer_scale_1.scale`)),ls2:t.f32(i(`${n}.layer_scale_2.scale`))})}let l=`mimi.decoder.model`,u=`mimi.decoder_transformer.input_proj`;return{quant:t.f16(i(`mimi.quantizer.output_proj.weight`)),inProj:r.transformer_d_model===r.dimension?null:{...t.f16(i(`${u}.weight`)),bo:e.tensors.has(`${u}.bias`)?t.f32(i(`${u}.bias`)):null},up:t.f32(i(`mimi.upsample.convtr.convtr.weight`)),embStd:t.f32(i(`flow_lm.emb_std`)),embMean:t.f32(i(`flow_lm.emb_mean`)),layers:c,seanet:{init:o(`${l}.0.conv`),up:[s(`${l}.2.convtr`,6),s(`${l}.5.convtr`,5),s(`${l}.8.convtr`,4)],res:[3,6,9].map(e=>[o(`${l}.${e}.block.1.conv`),o(`${l}.${e}.block.3.conv`)]),final:o(`${l}.11.conv`)}}}const E={pos:0,frame:1,end:2,stop:3,seed:4,scale:5,after:6,limit:7,cpos:8,rows:9},D=[`wo`,`so`,`bo`,`lg`,`lb`,`sh`,`sc`,`ga`,`xo`,`yo`,`ko`,`a0`,`M`,`ab`,`arow`,`wph`,`yb`,`rb`,`lso`,`p0`],O=D.length*4,k=`struct Params {\n  ${D.map(e=>`${e}: u32,`).join(` `)}\n}`,A=Object.entries(E).map(([e,t])=>`const ST_${e.toUpperCase()} = ${t}u;`).join(`
`);function j(e,t){let n=e?[`enable subgroups;`]:[];return n.push(k,A,`// "No key yet": finite, so that subtracting it never meets an infinity.`,`const SENT = -3.0e38;`),t.forEach(([e,t,r],i)=>{t&&n.push(`@group(0) @binding(${i}) var<storage, ${e===`ro`?`read`:`read_write`}> ${t}: array<${r}>;`)}),n.push(`@group(0) @binding(${t.length}) var<uniform> p: Params;`),n.join(`
`)}const M=`
fn bw(i: u32) -> u32 { return W[i >> 2u][i & 3u]; }
fn bf(i: u32) -> f32 { return bitcast<f32>(W[i >> 2u][i & 3u]); }
fn bf4(i: u32) -> vec4<f32> { return bitcast<vec4<f32>>(W[i >> 2u]); }
fn bh(i: u32) -> f32 { return unpack2x16float(W[i >> 3u][(i >> 1u) & 3u])[i & 1u]; }`,N=(e=!1)=>`
fn hlo(w: vec4<u32>) -> vec4<f32> { return vec4<f32>(unpack2x16float(w.x), unpack2x16float(w.y)); }
fn hhi(w: vec4<u32>) -> vec4<f32> { return vec4<f32>(unpack2x16float(w.z), unpack2x16float(w.w)); }
${e?`fn i8q(w: u32) -> vec4<f32> { return vec4<f32>(unpack4xI8(w)); }`:`fn i8q(w: u32) -> vec4<f32> {
  let i = bitcast<i32>(w);
  return vec4<f32>(vec4<i32>(i << 24u, i << 16u, i << 8u, i) >> vec4<u32>(24u));
}`}`,P=N(!1),ee=`
fn erfnr(z: f32) -> f32 {
  let a = abs(z);
  let t = 1.0 / (1.0 + 0.5 * a);
  let r = t * exp(-a * a - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806
    + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return select(r - 1.0, 1.0 - r, z >= 0.0);
}
fn gelu(v: f32) -> f32 { return 0.5 * v * (1.0 + erfnr(v * 0.70710678118654752)); }`,te=e=>{let t=Math.fround(e).toPrecision(9);return/[.e]/.test(t)?t:`${t}.0`};function F(e){let t=Number(e);if(!(t>1))throw Error(`RoPE base ${e} is not a number above 1`);return`
var<private> OMEGA: array<f32, 32> = array<f32, 32>(${Array.from({length:32},(e,n)=>te(t**(-n/32))).join(`, `)});
fn rot(x: vec2<f32>, a: f32) -> vec2<f32> {
  let k = round(a * 0.15915494309189535);
  let r = fma(-k, -1.7484556e-7, fma(-k, 6.2831854820251465, a));
  let c = cos(r);
  let s = sin(r);
  return vec2<f32>(x.x * c - x.y * s, x.x * s + x.y * c);
}`}function ne(e,t){return e?`fn gsum(v: f32, lid: u32) -> f32 { return subgroupAdd(v); }`:`
var<workgroup> gred: array<f32, ${t}>;
var<workgroup> gred2: array<f32, ${t/4}>;
fn gsum(v: f32, lid: u32) -> f32 {
  gred[lid] = v;
  workgroupBarrier();
  let lane = lid & 31u;
  let g8 = (lid >> 5u) * 8u;
  if (lane < 8u) {
    gred2[g8 + lane] = (gred[lid] + gred[lid + 8u]) + (gred[lid + 16u] + gred[lid + 24u]);
  }
  workgroupBarrier();
  return ((gred2[g8] + gred2[g8 + 1u]) + (gred2[g8 + 2u] + gred2[g8 + 3u]))
       + ((gred2[g8 + 4u] + gred2[g8 + 5u]) + (gred2[g8 + 6u] + gred2[g8 + 7u]));
}`}function I(e,t,n,r){let i=t===1?`f32`:`vec${t}<f32>`,a=t===1?`${n}0`:`${i}(${Array.from({length:t},(e,t)=>`${n}${t}`).join(`, `)})`,o=(e,n)=>t===1?`rred[${e}]`:`rred[${e}].${V[n]}`,s=[`rred[lid] = ${a};`,`workgroupBarrier();`,`let gb = lid & ~31u;`,`if (lane < 8u) { rred[lid] = (rred[lid] + rred[lid + 8u]) + (rred[lid + 16u] + rred[lid + 24u]); }`,`workgroupBarrier();`,...Array.from({length:t},(e,t)=>`let ${r}${t} = ((${o(`gb`,t)} + ${o(`gb + 1u`,t)}) + (${o(`gb + 2u`,t)} + ${o(`gb + 3u`,t)})) + ((${o(`gb + 4u`,t)} + ${o(`gb + 5u`,t)}) + (${o(`gb + 6u`,t)} + ${o(`gb + 7u`,t)}));`)];return{decl:`var<workgroup> rred: array<${i}, ${e}>;`,lines:s}}function L(e,t,n,r){let i=n===`Add`?(e,t)=>`${e} + ${t}`:(e,t)=>`max(${e}, ${t})`,a=t/32;if(e)return`
var<workgroup> ${r}m: array<f32, ${a}>;
fn ${r}(v: f32, lid: u32) -> f32 {
  let s = subgroup${n}(v);
  if ((lid & 31u) == 0u) { ${r}m[lid >> 5u] = s; }
  workgroupBarrier();
  var r = ${r}m[0];
  for (var i = 1u; i < ${a}u; i++) { r = ${i(`r`,`${r}m[i]`)}; }
  return r;
}`;let o=t<=64?8:16,s=t/o,c=e=>{let t=e;for(;t.length>1;){let e=[];for(let n=0;n<t.length;n+=2)e.push(n+1<t.length?`(${i(t[n],t[n+1])})`:t[n]);t=e}return t[0]};return`
var<workgroup> ${r}m: array<f32, ${t}>;
var<workgroup> ${r}m2: array<f32, ${o}>;
fn ${r}(v: f32, lid: u32) -> f32 {
  ${r}m[lid] = v;
  workgroupBarrier();
  if (lid < ${o}u) { ${r}m2[lid] = ${c(Array.from({length:s},(e,t)=>`${r}m[lid + ${t*o}u]`))}; }
  workgroupBarrier();
  return ${c(Array.from({length:o},(e,t)=>`${r}m2[${t}u]`))};
}`}const R=`@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_index) lid: u32`,z=`if (st[ST_STOP] != 0u) { return; }`,B=`if (st[ST_END] != 0u && st[ST_CPOS] >= st[ST_END]) { return; }`,V=[`x`,`y`,`z`,`w`];function re(e){return e>=4096&&e%8==0?{rw:2,groups:4}:e>=1024&&e%16==0?{rw:4,groups:4}:e>=256&&e%4==0?{rw:1,groups:4}:{rw:1,groups:1}}function ie(e){let{rw:t,groups:n}=re(e);return Math.ceil(e/(t*n))}function ae({sg:e,dp4a:t=!1,K:n,N:r,wmode:i,pro:a=`none`,affine:o=!1,modulate:s=!1,store:c=!1,eps:l=`1e-5`,bias:u=!1,actv:d=`none`,res:f=`none`}){let p=i===`q8`;if(!p&&i!==`f16`)throw Error(`gemv: unknown weight format ${i}`);let m=p?16:8;if(!(n>0)||n%(2*m)!=0)throw Error(`gemv: a row of ${n} ${i} weights is not a whole number of 32-byte pairs of words`);if(![`none`,`ln`,`combine`].includes(a))throw Error(`gemv: unknown prologue ${a}`);let{rw:h,groups:g}=re(r),_=32*g,v=n/m,y=Math.ceil(v/32),b=m/4,x=e=>v%32!=0&&e===y-1,S=e=>x(e)?`min(lane + ${32*e}u, ${v-1}u)`:`lane + ${32*e}u`,C=e=>`lane + ${32*e}u < ${v}u`,w=j(e,[[`ro`,a===`combine`?null:`xin`,`vec4<f32>`],[`ro`,`W`,`vec4<u32>`],[`rw`,`y`,`f32`],[`ro`,s||f===`gate`?`md`:null,`vec4<f32>`],[`ro`,a===`combine`?`part`:null,`vec4<f32>`],[`rw`,c?`aux`:null,`vec4<f32>`],[`ro`,`st`,`u32`]]),T=Array.from({length:h},(e,t)=>t),E=[z,`let lane = lid & 31u;`,`let row = (wg.x * ${g}u + (lid >> 5u)) * ${h}u;`];for(let e of T)E.push(`let n${e} = min(row + ${e}u, ${r-1}u);`);let D=a===`none`&&y>=4;if(!D){for(let e of T)for(let t=0;t<y;t++)E.push(`let w${e}_${t} = W[p.wo + n${e} * ${v}u + ${S(t)}];`);if(p)for(let e of T)for(let t=0;t<y;t++)E.push(`let s${e}_${t} = bh(2u * p.so + n${e} * ${n/32}u + ((${S(t)}) >> 1u));`)}for(let e of T)u&&E.push(`let bv${e} = bf(p.bo + n${e});`),f!==`none`&&E.push(`let yv${e} = y[p.yo + n${e}];`),f===`gate`&&E.push(`let gv${e} = md[(p.ga + n${e}) >> 2u][(p.ga + n${e}) & 3u];`);let O=[];for(let e=0;e<y;e++)for(let t=0;t<b;t++)O.push({v:`x${e}_${t}`,q:`q${e}_${t}`,i:e});let k=(e,t)=>x(e)?`select(vec4<f32>(0.0), ${t}, ok${e})`:t;for(let e=0;e<y;e++)x(e)&&E.push(`let ok${e} = ${C(e)};`);if(!D)for(let{q:e}of O){let[t,n]=e.slice(1).split(`_`).map(Number);E.push(`let ${e} = (lane + ${32*t}u) * ${b}u + ${n}u;`)}let A=!e&&a===`ln`&&g===4&&n===4*_;if(a===`none`){if(!D)for(let{v:e,q:t,i:n}of O)E.push(`let ${e} = ${k(n,`xin[(p.xo >> 2u) + ${t}]`)};`)}else if(A){E.push(`let rxh = xin[(p.xo >> 2u) + lid];`),E.push(`let mean = lnSum(dot(rxh, vec4<f32>(1.0)), lid) / 512.0;`),E.push(`let dxh = rxh - mean;`),E.push(`let inv = inverseSqrt(lnSum(dot(dxh, dxh), lid) / 512.0 + ${l});`);let e=`dxh * inv`;o&&(e=`${e} * bf4(p.lg + 4u * lid) + bf4(p.lb + 4u * lid)`),s&&(e=`(${e}) * (1.0 + md[(p.sc >> 2u) + lid]) + md[(p.sh >> 2u) + lid]`),E.push(`let xhv = ${e};`),E.push(`xs[lid] = xhv;`),c&&E.push(`if (wg.x == 0u) { aux[lid] = xhv; }`),E.push(`workgroupBarrier();`);for(let{v:e,q:t}of O)E.push(`let ${e} = xs[${t}];`)}else if(a===`ln`){for(let{v:e,q:t,i:n}of O)E.push(`let r${e} = ${k(n,`xin[(p.xo >> 2u) + ${t}]`)};`);E.push(`let mean = gsum(${O.map(({v:e})=>`dot(r${e}, vec4<f32>(1.0))`).join(` + `)}, lid) / ${n}.0;`);for(let{v:e,i:t}of O)E.push(`let d${e} = ${k(t,`r${e} - mean`)};`);E.push(`let inv = inverseSqrt(gsum(${O.map(({v:e})=>`dot(d${e}, d${e})`).join(` + `)}, lid) / ${n}.0 + ${l});`);for(let{v:e,q:t,i:n}of O){let r=`d${e} * inv`;o&&(r=`${r} * bf4(p.lg + 4u * ${t}) + bf4(p.lb + 4u * ${t})`),s&&(r=`(${r}) * (1.0 + md[(p.sc >> 2u) + ${t}]) + md[(p.sh >> 2u) + ${t}]`),E.push(`let ${e} = ${k(n,r)};`)}c&&E.push(`if (wg.x == 0u && lid < 32u) {\n    ${O.map(({v:e,q:t,i:n})=>x(n)?`if (ok${n}) { aux[${t}] = ${e}; }`:`aux[${t}] = ${e};`).join(`
    `)}\n  }`)}else{E.push(`for (var e = lid; e < ${n/4}u; e += ${_}u) {
    let h = e >> 4u;
    var mx = SENT;
    for (var s = 0u; s < 4u; s++) { mx = max(mx, part[(h * 4u + s) * 17u + 16u].x); }
    var num = vec4<f32>(0.0);
    var den = 0.0;
    for (var s = 0u; s < 4u; s++) {
      let at = (h * 4u + s) * 17u;
      let ml = part[at + 16u];
      let f = exp(ml.x - mx);
      num += f * part[at + (e & 15u)];
      den += f * ml.y;
    }
    xs[e] = num / den;
  }
  workgroupBarrier();`);for(let{v:e,q:t,i:r}of O)E.push(`let ${e} = ${x(r)?k(r,`xs[min(${t}, ${n/4-1}u)]`):`xs[${t}]`};`)}if(D){for(let e of T)E.push(`var acc${e} = 0.0;`);for(let e=0;e<y;e++){E.push(`{`);for(let t=0;t<b;t++)E.push(`  let xi${t} = ${k(e,`xin[(p.xo >> 2u) + (lane + ${32*e}u) * ${b}u + ${t}u]`)};`);for(let t of T)E.push(`  let wi${t} = W[p.wo + n${t} * ${v}u + ${S(e)}];`),p?(E.push(`  let si${t} = bh(2u * p.so + n${t} * ${n/32}u + ((${S(e)}) >> 1u));`),E.push(`  acc${t} += si${t} * (${V.map((e,n)=>`dot(i8q(wi${t}.${e}), xi${n})`).join(` + `)});`)):E.push(`  acc${t} += dot(hlo(wi${t}), xi0) + dot(hhi(wi${t}), xi1);`);E.push(`}`)}}else for(let e of T){let t=[];for(let n=0;n<y;n++)p?t.push(`s${e}_${n} * (${V.map((t,r)=>`dot(i8q(w${e}_${n}.${t}), x${n}_${r})`).join(` + `)})`):t.push(`dot(hlo(w${e}_${n}), x${n}_0) + dot(hhi(w${e}_${n}), x${n}_1)`);E.push(`let acc${e} = ${t.join(`
    + `)};`)}if(![`none`,`gelu`,`silu`].includes(d))throw Error(`gemv: unknown activation ${d}`);if(![`none`,`add`,`gate`].includes(f))throw Error(`gemv: unknown residual ${f}`);let P=``;if(e)for(let e of T)E.push(`let tot${e} = subgroupAdd(acc${e});`);else{let e=I(_,h,`acc`,`tot`);P=e.decl,E.push(...e.lines)}E.push(...T.map(e=>{let t=[`var v = tot${e};`];return u&&t.push(`v += bv${e};`),d!==`none`&&t.push(`v = ${d}(v);`),f===`add`?t.push(`v = yv${e} + v;`):f===`gate`&&t.push(`v = yv${e} + gv${e} * v;`),t.push(`y[p.yo + n${e}] = v;`),`if (lane == ${e}u && row + ${e}u < ${r}u) {\n    ${t.join(`
    `)}\n  }`}));let te=a===`ln`&&!A,F=a===`combine`||A;return`${w}
${M}
${N(t)}
${d===`gelu`?ee:``}${d===`silu`?`
fn silu(v: f32) -> f32 { return v / (1.0 + exp(min(-v, 80.0))); }`:``}
${te?ne(e,_):``}
${A?L(!1,_,`Add`,`lnSum`):``}
${P}
${F?`var<workgroup> xs: array<vec4<f32>, ${n/4}>;`:``}
@compute @workgroup_size(${_})
fn main(${R}) {
  ${E.join(`
  `)}
}
`}function oe({row:e,q:t,wg:n=64,denOnly0:r=!1}){let i=n/8,a=[];for(let e=0;e<8;e++)a.push(`let k${e} = K[kr + ${e}u];`);a.push(`sc = ${Array.from({length:8},(e,n)=>`dot(hlo(k${n}), ${t(2*n)}) + dot(hhi(k${n}), ${t(2*n+1)})`).join(`
        + `)};`);let o=[];for(let t=0;t<8;t++)o.push(`{
      let jv = jb + g + ${i*t}u;
      if (jv < j1) {
        let pv = ps[g + ${i*t}u];
        let v = V[${e(`jv`)} + c];
        a0 = fma(vec4<f32>(pv), hlo(v), a0);
        a1 = fma(vec4<f32>(pv), hhi(v), a1);
        ls += pv;
      }
    }`);return`
  let g = lid >> 3u;
  let c = lid & 7u;
  var mx = SENT;
  var lt = 0.0;
  var o0 = vec4<f32>(0.0);
  var o1 = vec4<f32>(0.0);
  for (var jb = j0; jb < j1; jb += ${n}u) {
    let jk = jb + lid;
    let live = jk < j1;
    var sc = SENT;
    if (live) {
      let kr = ${e(`jk`)};
      ${a.join(`
      `)}
    }
    let mn = max(mx, bmax(sc, lid));
    let al = exp(mx - mn);
    ps[lid] = select(0.0, exp(sc - mn), live);
    workgroupBarrier();
    var a0 = vec4<f32>(0.0);
    var a1 = vec4<f32>(0.0);
    var ls = 0.0;
    ${o.join(`
    `)}
    o0 = o0 * al + a0;
    o1 = o1 * al + a1;
    lt = lt * al + ls;
    mx = mn;
    workgroupBarrier();
  }
  red[2u * lid] = o0;
  red[2u * lid + 1u] = o1;
  if (c == 0u) { lsum[g] = lt; }
  workgroupBarrier();
  var o = 0.0;
  var den = 0.0;
  if (lid < 64u) {
    let at = 2u * (lid >> 3u) + ((lid >> 2u) & 1u);
    let comp = lid & 3u;
    for (var gg = 0u; gg < ${i}u; gg++) {
      o += red[16u * gg + at][comp];
    }
    ${r?`if (lid == 0u) { for (var gg = 0u; gg < ${i}u; gg++) { den += lsum[gg]; } }`:`for (var gg = 0u; gg < ${i}u; gg++) { den += lsum[gg]; }`}
  }`}function se({sg:e,row:t,ql:n,qh:r}){let i=[0,1,2,3,4,5,6,7];if(e){let e=i.map(e=>`{
    let jk = j0 + g + ${32*e}u;
    var d = 0.0;
    if (jk < j1) {
      let r = ${t(`jk`)};
      d = dot(K[r + 2u * c], ql) + dot(K[r + 2u * c + 1u], qh);
    }
    var s = d + subgroupShuffleXor(d, 1u);
    s += subgroupShuffleXor(s, 2u);
    s += subgroupShuffleXor(s, 4u);
    if (jk < j1) { s${e} = s; }
  }`).join(`
  `),a=i.map(e=>`{
    let jk = j0 + g + ${32*e}u;
    if (jk < j1) {
      let pv = exp(s${e} - mn);
      let r = ${t(`jk`)};
      o0 = fma(vec4<f32>(pv), V[r + 2u * c], o0);
      o1 = fma(vec4<f32>(pv), V[r + 2u * c + 1u], o1);
      lt += pv;
    }
  }`).join(`
  `);return`
  let g = lid >> 3u;
  let c = lid & 7u;
  let ql = ${n};
  let qh = ${r};
  ${i.map(e=>`var s${e} = SENT;`).join(`
  `)}
  ${e}
  let mn = bmax(max(max(max(s0, s1), max(s2, s3)), max(max(s4, s5), max(s6, s7))), lid);
  var o0 = vec4<f32>(0.0);
  var o1 = vec4<f32>(0.0);
  var lt = 0.0;
  ${a}
  red[2u * lid] = o0;
  red[2u * lid + 1u] = o1;
  if (c == 0u) { lsum[g] = lt; }
  workgroupBarrier();
  var o = 0.0;
  var den = 0.0;
  if (lid < 64u) {
    let at = 2u * (lid >> 3u) + ((lid >> 2u) & 1u);
    let comp = lid & 3u;
    for (var gg = 0u; gg < 32u; gg++) {
      o += red[16u * gg + at][comp];
      den += lsum[gg];
    }
  }`}return`
  let g = lid >> 3u;
  let c = lid & 7u;
  let ql = ${n};
  let qh = ${r};
  ${i.map(e=>`{
    let jk = j0 + g + ${32*e}u;
    var d = 0.0;
    if (jk < j1) {
      let r = ${t(`jk`)};
      d = dot(K[r + 2u * c], ql) + dot(K[r + 2u * c + 1u], qh);
    }
    wsc[64u * g + ${8*e}u + c] = d;
  }`).join(`
  `)}
  workgroupBarrier();
  let kb = 64u * g + 8u * c;
  let my_jk = j0 + g + 32u * c;
  let my_live = my_jk < j1;
  let my_s = select(SENT,
    ((wsc[kb] + wsc[kb + 1u]) + (wsc[kb + 2u] + wsc[kb + 3u])) +
    ((wsc[kb + 4u] + wsc[kb + 5u]) + (wsc[kb + 6u] + wsc[kb + 7u])),
    my_live);
  let mn = bmax(my_s, lid);
  ps[8u * g + c] = select(0.0, exp(my_s - mn), my_live);
  workgroupBarrier();
  var o0 = vec4<f32>(0.0);
  var o1 = vec4<f32>(0.0);
  var lt = 0.0;
  ${i.map(e=>`{
    let jk = j0 + g + ${32*e}u;
    if (jk < j1) {
      let pv = ps[8u * g + ${e}u];
      let r = ${t(`jk`)};
      o0 = fma(vec4<f32>(pv), V[r + 2u * c], o0);
      o1 = fma(vec4<f32>(pv), V[r + 2u * c + 1u], o1);
      lt += pv;
    }
  }`).join(`
  `)}
  ${[0,1,2,3].map(e=>`wsc[8u * lid + ${e}u] = o0.${V[e]};\n  wsc[8u * lid + ${e+4}u] = o1.${V[e]};`).join(`
  `)}
  if (c == 0u) { lsum[g] = lt; }
  workgroupBarrier();
  var o = 0.0;
  var den = 0.0;
  if (lid < 64u) {
    for (var gg = 0u; gg < 32u; gg++) {
      o += wsc[64u * gg + lid];
      den += lsum[gg];
    }
  }`}const H=e=>`
var<workgroup> ps: array<f32, ${e}>;
var<workgroup> red: array<vec4<f32>, ${2*e}>;
var<workgroup> lsum: array<f32, ${e/8}>;`;function ce({sg:e,theta:t=`10000.0`,D:n=512}){return`${j(e,[[`ro`,`qkv`,`vec4<f32>`],[`rw`,`K`,`vec4<u32>`],[`rw`,`V`,`vec4<u32>`],[`rw`,`part`,`f32`],[`ro`,`st`,`u32`]])}
${P}
${F(t)}
${L(e,64,`Max`,`bmax`)}
${H(64)}
var<workgroup> qs: array<vec4<f32>, 16>;
fn rot4(x: vec4<f32>, pos: f32, t: u32) -> vec4<f32> {
  return vec4<f32>(rot(x.xy, pos * OMEGA[t]), rot(x.zw, pos * OMEGA[t + 1u]));
}
fn pk(a: vec4<f32>, b: vec4<f32>) -> vec4<u32> {
  return vec4<u32>(pack2x16float(a.xy), pack2x16float(a.zw), pack2x16float(b.xy), pack2x16float(b.zw));
}
@compute @workgroup_size(64)
fn main(${R}) {
  ${z}
  let h = wg.y;
  let P = st[ST_POS];
  let cs = (P + 4u) / 4u;
  let j0 = wg.x * cs;
  let j1 = min(P + 1u, j0 + cs);
  // Invocation t < 8 rotates channels 8t .. 8t + 7: the query (scaled by 1 / 8) into qs, and,
  // in the split holding P, the key into the cache, with the value.
  if (lid < 8u) {
    let pos = f32(P);
    let qa = qkv[16u * h + 2u * lid];
    let qb = qkv[16u * h + 2u * lid + 1u];
    qs[2u * lid] = rot4(qa, pos, 4u * lid) * 0.125;
    qs[2u * lid + 1u] = rot4(qb, pos, 4u * lid + 2u) * 0.125;
    if (j0 <= P && P < j1) {
      let at = (p.ko >> 2u) + ${n/8}u * P + 8u * h + lid;
      K[at] = pk(rot4(qkv[${n/4}u + 16u * h + 2u * lid], pos, 4u * lid), rot4(qkv[${n/4}u + 16u * h + 2u * lid + 1u], pos, 4u * lid + 2u));
      V[at] = pk(qkv[${n/2}u + 16u * h + 2u * lid], qkv[${n/2}u + 16u * h + 2u * lid + 1u]);
    }
  }
  workgroupBarrier();
  storageBarrier();
  ${oe({row:e=>`(p.ko >> 2u) + ${n/8}u * ${e} + 8u * h`,q:e=>`qs[${e}]`,wg:64,denOnly0:!0})}
  let at = (h * 4u + wg.x) * 68u;
  if (lid < 64u) { part[at + lid] = o; }
  if (lid == 0u) {
    part[at + 64u] = mx;
    part[at + 65u] = den;
  }
}
`}function le({sg:e,D:t=512}){return`${j(e,[[`ro`,`pq`,`vec4<f32>`],[`ro`,`K`,`vec4<u32>`],[`ro`,`V`,`vec4<u32>`],[`rw`,`att`,`f32`],[`ro`,`st`,`u32`]])}
${P}
${L(e,64,`Max`,`bmax`)}
${H(64)}
@compute @workgroup_size(64)
fn main(${R}) {
  let m = wg.x;
  if (m >= st[ST_ROWS]) { return; }
  let h = wg.y;
  let j0 = 0u;
  let j1 = st[ST_POS] + m + 1u;
  ${Array.from({length:16},(e,n)=>`let q${n} = pq[${t/4}u * m + 16u * h + ${n}u];`).join(`
  `)}
  ${oe({row:e=>`(p.ko >> 2u) + ${t/8}u * ${e} + 8u * h`,q:e=>`q${e}`,wg:64})}
  if (lid < 64u) { att[${t}u * m + 64u * h + lid] = o / den; }
}
`}function ue({sg:e,D:t=512}){return`${j(e,[[`ro`,`q`,`vec4<f32>`],[`ro`,`K`,`vec4<f32>`],[`ro`,`V`,`vec4<f32>`],[`rw`,`att`,`f32`],[`ro`,`st`,`u32`]])}
${L(e,256,`Max`,`bmax`)}
${e?`
var<workgroup> red: array<vec4<f32>, 512>;
var<workgroup> lsum: array<f32, 32>;`:`
var<workgroup> wsc: array<f32, 2048>;
var<workgroup> ps: array<f32, 256>;
var<workgroup> lsum: array<f32, 32>;`}
@compute @workgroup_size(256)
fn main(${R}) {
  ${B}
  let m = wg.x;
  let h = wg.y;
  let P = 16u * st[ST_CPOS] + m;
  let j0 = max(P, 249u) - 249u;
  let j1 = P + 1u;
  ${se({sg:e,row:e=>`(p.ko >> 2u) + ${t/4}u * (${e} & 511u) + 16u * h`,ql:`q[${t/4}u * m + 16u * h + 2u * (lid & 7u)]`,qh:`q[${t/4}u * m + 16u * h + 2u * (lid & 7u) + 1u]`})}
  if (lid < 64u) { att[${t}u * m + 64u * h + lid] = o / den; }
}
`}function de({F:e=512}={}){let t=e%256!=0;return`${j(!1,[[`rw`,`cur`,`vec4<f32>`],[`ro`,`W`,`vec4<u32>`],[`rw`,`hf`,`f32`],[`ro`,`st`,`u32`]])}
${M}
${P}

fn pcg(v: u32) -> u32 {
  let s = v * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
fn gauss(seed: u32, f: u32, i: u32) -> f32 {
  let a = pcg(seed ^ pcg(32u * f + i));
  let b = pcg(a ^ 0x9E3779B9u);
  let u1 = (f32(a >> 8u) + 0.5) / 16777216.0;
  let u2 = f32(b >> 8u) / 16777216.0;
  let t = 6.283185307179586 * u2;
  // cos(t) for t in [0, 2 pi), taken as -cos(t - pi) to stay in the range GPUs keep accurate.
  let r = fma(-1.0, -8.742278e-8, t - 3.1415927410125732);
  return sqrt(-2.0 * log(u1)) * -cos(r);
}
var<workgroup> zs: array<vec4<f32>, 8>;
@compute @workgroup_size(256)
fn main(${R}) {
  ${z}
  if (lid < 8u) {
    let sd = st[ST_SEED];
    let f = st[ST_FRAME];
    let z = vec4<f32>(gauss(sd, f, 4u * lid), gauss(sd, f, 4u * lid + 1u), gauss(sd, f, 4u * lid + 2u), gauss(sd, f, 4u * lid + 3u))
      * bitcast<f32>(st[ST_SCALE]);
    zs[lid] = z;
    if (wg.x == 0u) { cur[lid] = z; }
  }
  let n = ${t?`min(256u * wg.x + lid, ${e-1}u)`:`256u * wg.x + lid`};
  let w0 = W[p.wo + 4u * n];
  let w1 = W[p.wo + 4u * n + 1u];
  let w2 = W[p.wo + 4u * n + 2u];
  let w3 = W[p.wo + 4u * n + 3u];
  let b = bf(p.bo + n);
  workgroupBarrier();
  ${t?`if (256u * wg.x + lid >= ${e}u) { return; }\n  `:``}hf[n] = b + dot(hlo(w0), zs[0]) + dot(hhi(w0), zs[1]) + dot(hlo(w1), zs[2]) + dot(hhi(w1), zs[3])
    + dot(hlo(w2), zs[4]) + dot(hhi(w2), zs[5]) + dot(hlo(w3), zs[6]) + dot(hhi(w3), zs[7]);
}
`}function fe({sg:e,D:t=512,F:n=512,noise:r=!0}){if(n%32!=0||n>512)throw Error(`finish: a flow net of ${n} is not a multiple of 32 up to 512`);if(t%64!=0||t>512)throw Error(`finish: a model of ${t} is not a multiple of 64 up to 512`);let i=n/4,a=n/8,o=Math.ceil(a/32),s=e=>a%32!=0&&e===o-1,c=e=>s(e)?`min(lane + ${32*e}u, ${a-1}u)`:`lane + ${32*e}u`,l=(e,t)=>s(e)?`select(vec4<f32>(0.0), hfn[min((lane + ${32*e}u) * 2u${t}, ${i-1}u)], lane + ${32*e}u < ${a}u)`:`hfn[(lane + ${32*e}u) * 2u${t}]`,u=j(e,[[`ro`,`cur`,`f32`],[`ro`,`tout`,`vec2<f32>`],[`ro`,`W`,`vec4<u32>`],[`ro`,`hf`,`vec4<f32>`],[`ro`,`md`,`vec4<f32>`],[`rw`,`x`,`f32`],[`rw`,`lats`,`vec4<f32>`],[`rw`,`st`,`u32`]]),d=Array.from({length:o},(e,t)=>t),f=e=>d.map(t=>`dot(hlo(w${e}_${t}), ${l(t,``)}) + dot(hhi(w${e}_${t}), ${l(t,` + 1u`)})`).join(` + `),p=Array.from({length:Math.ceil(t/256)},(e,t)=>t),m=e=>`bf(p.ga + ${e}) + ${[0,1,2,3].map(t=>`dot(hlo(W[p.wo + 4u * ${e} + ${t}u]), c${2*t}) + dot(hhi(W[p.wo + 4u * ${e} + ${t}u]), c${2*t+1})`).join(`
    + `)}`,h=e?null:I(256,4,`fa`,`ft`),g=e?[0,1,2,3].map(e=>`let ft${e} = subgroupAdd(fa${e});`).join(`
  `):h.lines.join(`
  `);return`${u}
${M}
${P}
${L(e,256,`Add`,`wsum`)}
${h?h.decl:``}
var<workgroup> hfn: array<vec4<f32>, ${i}>;
var<workgroup> curs: array<f32, 32>;
var<workgroup> flag: u32;
@compute @workgroup_size(256)
fn main(${R}) {
  // st is read-write here, so the stop flag reaches every invocation through workgroup memory.
  let f = st[ST_FRAME];
  if (lid == 0u) { flag = st[ST_STOP]; }
  if (workgroupUniformLoad(&flag) != 0u) { return; }
  // 1. LayerNorm + adaLN modulation of HF[0..${n-1}] once across invocations 0..${i-1}.
  var hx = vec4<f32>(0.0);
  if (lid < ${i}u) { hx = hf[lid]; }
  let mean = wsum(select(0.0, dot(hx, vec4<f32>(1.0)), lid < ${i}u), lid) / ${n}.0;
  ${e?`workgroupBarrier();`:``}
  let hd = hx - mean;
  let inv = inverseSqrt(wsum(select(0.0, dot(hd, hd), lid < ${i}u), lid) / ${n}.0 + 1e-6);
  if (lid < ${i}u) {
    hfn[lid] = (hd * inv) * (1.0 + md[(p.sc >> 2u) + lid]) + md[(p.sh >> 2u) + lid];
  }
  workgroupBarrier();
  // 2. Final [32][${n}] f16 GEMV across 8 groups of 32 invocations (4 rows per group)${r?`, + noise`:``}.
  let lane = lid & 31u;
  let fr0 = (lid >> 5u) * 4u;
  ${[0,1,2,3].flatMap(e=>d.map(t=>`let w${e}_${t} = W[p.so + (fr0 + ${e}u) * ${a}u + ${c(t)}];`)).join(`
  `)}
  ${[0,1,2,3].map(e=>`let fa${e} = ${f(e)};`).join(`
  `)}
  ${g}
  ${[0,1,2,3].map(e=>`if (lane == ${e}u) { curs[fr0 + ${e}u] = ${r?`cur[fr0 + ${e}u] + `:``}ft${e} + bf(p.bo + fr0 + ${e}u); }`).join(`
  `)}
  workgroupBarrier();
  // 3. Store latent, compute next input row X = input_linear(latent) + cond, EOS logit, state.
  ${Array.from({length:8},(e,t)=>`let c${t} = vec4<f32>(curs[${4*t}u], curs[${4*t+1}u], curs[${4*t+2}u], curs[${4*t+3}u]);`).join(`
  `)}
  if (lid < 8u) { lats[8u * f + lid] = vec4<f32>(curs[4u * lid], curs[4u * lid + 1u], curs[4u * lid + 2u], curs[4u * lid + 3u]); }
  ${p.map(e=>`let n${e} = ${e?`lid + ${256*e}u`:`lid`};`).join(`
  `)}
  ${p.map(e=>256*(e+1)<=t?`x[n${e}] = ${m(`n${e}`)};`:`if (n${e} < ${t}u) { x[n${e}] = ${m(`n${e}`)}; }`).join(`
  `)}
  ${t===512?`let t = tout[lid];
  let logit = wsum(t.x * bf(p.lg + 2u * lid) + t.y * bf(p.lg + 2u * lid + 1u), lid) + bf(p.lb);`:`let t = tout[min(lid, ${t/2-1}u)];
  let le = select(0.0, t.x * bf(p.lg + 2u * lid) + t.y * bf(p.lg + 2u * lid + 1u), lid < ${t/2}u);
  let logit = wsum(le, lid) + bf(p.lb);`}
  if (lid == 0u) {
    let nf = f + 1u;
    var ne = st[ST_END];
    if (ne == 0u && logit > bitcast<f32>(p.a0)) {
      ne = nf + st[ST_AFTER];
      st[ST_END] = ne;
    }
    st[ST_FRAME] = nf;
    st[ST_POS] = st[ST_POS] + 1u;
    if ((ne != 0u && nf >= ne) || nf >= st[ST_LIMIT]) { st[ST_STOP] = 1u; }
  }
}
`}function pe({sg:e,gate:t=!1,D:n=512}){if(n%128!=0)throw Error(`layerNorm: a row of ${n} is not a multiple of 128`);let r=j(e,[[`ro`,`xin`,`vec4<f32>`],[`ro`,`W`,`vec4<u32>`],[`rw`,`dst`,`vec4<f32>`],[`ro`,`st`,`u32`]]),i=Array.from({length:n/128},(e,t)=>t);return`${r}
${M}
${ne(e,32)}
@compute @workgroup_size(32)
fn main(${R}) {
  ${t?B:``}
  let m = wg.x;
  let b = (p.ab >> 2u) + ${n/4}u * m;
  ${i.map(e=>`let x${e} = xin[b + lid + ${32*e}u];`).join(`
  `)}
  let mean = gsum(${i.map(e=>`dot(x${e}, vec4<f32>(1.0))`).join(` + `)}, lid) / ${n}.0;
  ${i.map(e=>`let d${e} = x${e} - mean;`).join(`
  `)}
  let inv = inverseSqrt(gsum(${i.map(e=>`dot(d${e}, d${e})`).join(` + `)}, lid) / ${n}.0 + 1e-5);
  ${i.map(e=>`dst[${n/4}u * m + lid + ${32*e}u] = d${e} * inv * bf4(p.lg + 4u * (lid + ${32*e}u)) + bf4(p.lb + 4u * (lid + ${32*e}u));`).join(`
  `)}
}
`}function me({theta:e=`10000.0`,D:t=512}={}){return`${j(!1,[[`ro`,`qkv`,`vec2<f32>`],[`rw`,`pq`,`vec2<f32>`],[`rw`,`kc`,`u32`],[`rw`,`vc`,`u32`],[`ro`,`st`,`u32`]])}
${F(e)}
@compute @workgroup_size(${t/2})
fn main(${R}) {
  let m = wg.x;
  if (m >= st[ST_ROWS]) { return; }
  let P = st[ST_POS] + m;
  let a = f32(P) * OMEGA[lid & 31u];
  let i = ${3*t/2}u * m + lid;
  pq[${t/2}u * m + lid] = rot(qkv[i], a) * 0.125;
  let at = p.ko + ${t/2}u * P + lid;
  kc[at] = pack2x16float(rot(qkv[i + ${t/2}u], a));
  vc[at] = pack2x16float(qkv[i + ${t}u]);
}
`}function he({D:e=512}={}){return`${j(!1,[[`ro`,`qkv`,`vec2<f32>`],[`rw`,`q`,`vec2<f32>`],[`rw`,`kr`,`vec2<f32>`],[`rw`,`vr`,`vec2<f32>`],[`ro`,`st`,`u32`]])}
${F(`10000.0`)}
@compute @workgroup_size(${e/2})
fn main(${R}) {
  ${B}
  let m = wg.x;
  if (m >= p.M) { return; }
  let P = 16u * st[ST_CPOS] + m;
  let a = f32(P) * OMEGA[lid & 31u];
  let i = ${3*e/2}u * m + lid;
  q[${e/2}u * m + lid] = rot(qkv[i], a) * 0.125;
  let at = (p.ko >> 1u) + ${e/2}u * (P & 511u) + lid;
  kr[at] = rot(qkv[i + ${e/2}u], a);
  vr[at] = qkv[i + ${e}u];
}
`}function ge(){return`${j(!1,[[`rw`,`st`,`u32`]])}
@compute @workgroup_size(1)
fn main() {
  st[ST_POS] = st[ST_POS] + st[ST_ROWS];
}
`}function _e(){return`${j(!1,[[`ro`,`lats`,`vec4<f32>`],[`ro`,`W`,`vec4<u32>`],[`rw`,`tr`,`f32`],[`ro`,`st`,`u32`]])}
${M}
${P}
var<workgroup> lat: array<vec4<f32>, 16>;
@compute @workgroup_size(256)
fn main(${R}) {
  ${B}
  let row = wg.x >> 1u;
  if (row >= p.M) { return; }
  let f = st[ST_CPOS] + (row >> 4u);
  let j = row & 15u;
  // lat[0..8): frame f, lat[8..16): frame f - 1 (zeros at the chunk's first frame).
  if (lid < 16u) {
    let i = lid & 7u;
    var v = vec4<f32>(0.0);
    if (lid < 8u) { v = lats[8u * f + i] * bf4(p.lg + 4u * i) + bf4(p.lb + 4u * i); }
    else if (f > 0u) { v = lats[8u * (f - 1u) + i] * bf4(p.lg + 4u * i) + bf4(p.lb + 4u * i); }
    lat[lid] = v;
  }
  let c = 256u * (wg.x & 1u) + lid;
  ${[0,1,2,3].map(e=>`let w${e} = W[p.wo + 4u * c + ${e}u];`).join(`
  `)}
  let u0 = bf(p.bo + 32u * c + j);
  let u1 = bf(p.bo + 32u * c + j + 16u);
  workgroupBarrier();
  var pf = 0.0;
  var pp = 0.0;
  ${[0,1,2,3].map(e=>`pf += dot(hlo(w${e}), lat[${2*e}]) + dot(hhi(w${e}), lat[${2*e+1}]);\n  pp += dot(hlo(w${e}), lat[${8+2*e}]) + dot(hhi(w${e}), lat[${9+2*e}]);`).join(`
  `)}
  tr[p.yb + 512u * row + c] = select(pf * u0, pf * u0 + pp * u1, f > 0u);
}
`}function ve(e,t){if(e.length>8)throw Error(`shift: ${e.length} stages, more than 8 storage bindings`);let n=j(!1,e.map((e,t)=>[`rw`,`b${t}`,`f32`])),r=e.map((e,n)=>`if (e < ${e.ctx*e.ch}u) { b${n}[e] = b${n}[${e.rate*t*e.ch}u + e]; }`);return`${n}
@compute @workgroup_size(256)
fn main(${R}) {
  let e = 256u * wg.x + lid;
  ${r.join(`
  `)}
}
`}const ye=/* @__PURE__ */ new Map;function be({K:e,N:t,wmode:n=`f16`,dp4a:r=!1,tile:i=`auto`,phases:a=1,eluA:o=!1,eluY:s=!1,bias:c=!1,act:l=`none`,res:u=`none`,rowsFromState:d=!1,gate:f=!1}){if(n!==`q8`&&n!==`f16`)throw Error(`gemm: unknown weight format ${n}`);let p=n===`q8`?32:16;if(!(e>0)||e%p!==0)throw Error(`gemm: K = ${e} is not a multiple of ${p}`);if(![`none`,`gelu`].includes(l))throw Error(`gemm: unknown activation ${l}`);if(![`none`,`add`,`addy`,`ls`].includes(u))throw Error(`gemm: unknown residual ${u}`);let m=i===`auto`?t<=4?`thin`:t<=32?`32x32`:`64x64`:i;if(![`thin`,`64x64`,`32x32`,`32x16`,`16x16`].includes(m))throw Error(`gemm: unknown tile ${m}`);let h=JSON.stringify([e,t,n,r,m,a,o,s,c,l,u,d,f]),g=ye.get(h);return g===void 0&&(g=Se({K:e,N:t,q8:n===`q8`,dp4a:r,tile:m,phases:a,eluA:o,eluY:s,bias:c,act:l,res:u,rowsFromState:d,gate:f}),ye.set(h,g)),g}function xe(e){return e===`16x16`?[16,16]:e===`32x16`?[32,16]:e===`32x32`?[32,32]:[64,64]}function Se(e){let{K:t,N:n,q8:r,dp4a:i,tile:a,phases:o,eluA:s,eluY:c,bias:l,act:u,res:d,rowsFromState:f,gate:p}=e,m=n%4==0,h=j(!1,[[`ro`,`A`,`vec4<f32>`],[`ro`,`W`,`vec4<u32>`],[`rw`,`Y`,m?`vec4<f32>`:`f32`],[`ro`,d===`add`?`rsd`:null,m?`vec4<f32>`:`f32`],[`ro`,`st`,`u32`]]),g=`
const K = ${t}u;
const N = ${n}u;
fn ldA(m: u32, k: u32, M: u32) -> vec4<f32> {
  if (m >= M || k >= K) { return vec4<f32>(0.0); }
  return ${s?`elu4(`:``}A[(p.ab >> 2u) + m * (p.arow >> 2u) + (k >> 2u)]${s?`)`:``};
}
${r?`fn ldW(n: u32, k: u32, ph: u32) -> vec4<u32> {
  if (n >= N || k >= K) { return vec4<u32>(0u); }
  return W[p.wo + n * ${t/16}u + (k >> 4u)];
}
fn ldS(n: u32, k: u32) -> f32 {
  if (n >= N || k >= K) { return 0.0; }
  return bh(2u * p.so + n * ${t/32}u + (k >> 5u));
}`:`fn ldW(n: u32, k: u32, ph: u32) -> vec4<u32> {
  if (n >= N || k >= K) { return vec4<u32>(0u); }
  return W[p.wo + ph * p.wph + n * ${t/8}u + (k >> 3u)];
}`}`,_={"64x64":[64,64,256],"32x32":[32,32,128],"32x16":[32,16,128],"16x16":[16,16,64]},v,y,b,x,S;if(a===`thin`)v=256,y=256,S=64,b=U(e),x=`thin(lid, m0, wg.z, M);`;else{let[t,n,r]=_[a];v=8*(t+n),y=r,S=t,b=we(t,n,r,e),x=`tiled(lid, m0, ${n}u * wg.x, wg.z, M);`}return`${h}
${M}
${N(i)}
${u===`gelu`?ee:``}
${s||c?`
fn elu4(v: vec4<f32>) -> vec4<f32> { return select(exp(min(v, vec4<f32>(0.0))) - 1.0, v, v > vec4<f32>(0.0)); }`:``}
${g}
${Ce(e,m)}
var<workgroup> sm: array<vec4<f32>, ${v}>;
${b}
@compute @workgroup_size(${y})
fn main(${R}) {
  ${p?B:``}
  let M = ${f?`st[ST_ROWS]`:`p.M`};
  let m0 = ${S}u * wg.y;
  if (m0 >= M) { return; }
  ${x}
}
`}function Ce({N:e,bias:t,act:n,eluY:r=!1,res:i,phases:a},o){let s=a;if(o){let e=[`if (n >= N) { return; }`,`let o = (p.yb + ro * N + n) >> 2u;`];return e.push(`var v = acc${t?` + bf4(p.bo + n)`:``};`),n===`gelu`&&e.push(`v = vec4<f32>(gelu(v.x), gelu(v.y), gelu(v.z), gelu(v.w));`),i===`none`?e.push(`Y[o] = ${r?`elu4(v)`:`v`};`):i===`add`?e.push(`Y[o] = ${r?`elu4(`:``}v + rsd[(p.rb + ro * N + n) >> 2u]${r?`)`:``};`):i===`addy`?e.push(`Y[o] = ${r?`elu4(`:``}Y[o] + v${r?`)`:``};`):e.push(`Y[o] = ${r?`elu4(`:``}Y[o] + bf4(p.lso + n) * v${r?`)`:``};`),`fn put(m: u32, ph: u32, n: u32, acc: vec4<f32>) {\n  let ro = m * ${s}u + ph;\n  ${e.join(`
  `)}\n}`}let c=(e,r)=>{let i=`n + ${r}u`,a=[`var ${e} = acc.${V[r]};`];return t&&a.push(`${e} += bf(p.bo + ${i});`),n===`gelu`&&a.push(`${e} = gelu(${e});`),a},l=[];for(let e=0;e<4;e++){let t=[...c(`v`,e),`let o = p.yb + ro * N + n + ${e}u;`];i===`none`?t.push(`Y[o] = v;`):i===`add`?t.push(`Y[o] = v + rsd[p.rb + ro * N + n + ${e}u];`):i===`addy`?t.push(`Y[o] = Y[o] + v;`):t.push(`Y[o] = Y[o] + bf(p.lso + n + ${e}u) * v;`),l.push(`if (n + ${e}u < N) {\n    ${t.join(`
    `)}\n  }`)}return`fn put(m: u32, ph: u32, n: u32, acc: vec4<f32>) {\n  let ro = m * ${s}u + ph;\n  ${l.join(`
  `)}\n}`}function U({N:e,q8:t}){let n=t?16:8,r=Array.from({length:e},(e,t)=>t),i=e=>t?`ldS(${e}u, ${n}u * w) * (${V.map((t,n)=>`dot(i8q(x${e}.${t}), a${n})`).join(` + `)})`:`dot(hlo(x${e}), a0) + dot(hhi(x${e}), a1)`;return`fn thin(lid: u32, m0: u32, ph: u32, M: u32) {
  let m = m0 + (lid >> 2u);
  var acc = vec4<f32>(0.0);
  for (var w = lid & 3u; w < K / ${n}u; w += 4u) {
    ${Array.from({length:n/4},(e,t)=>`let a${t} = ldA(m, ${n}u * w + ${4*t}u, M);`).join(`
    `)}
    ${r.map(e=>`let x${e} = ldW(${e}u, ${n}u * w, ph);`).join(`
    `)}
    acc += vec4<f32>(${[0,1,2,3].map(t=>t<e?i(t):`0.0`).join(`,
      `)});
  }
  sm[lid] = acc;
  workgroupBarrier();
  if (lid < 64u && m0 + lid < M) {
    put(m0 + lid, ph, 0u, sm[4u * lid] + sm[4u * lid + 1u] + sm[4u * lid + 2u] + sm[4u * lid + 3u]);
  }
}`}function we(e,t,n,{K:r,q8:i}){let a=[0,1,2,3],o=[0,1,2,3,4,5,6,7],s=t/4,c=n/s,l=e/c,u=n/8,d=8*e,f=t*(i?2:4),p=f<n,m=Math.min(s,8)-1,h=Math.log2(s),g=Array.from({length:l},(e,t)=>t),_=e=>p?[`if (lid < ${f}u) {`,...e.map(e=>`  ${e}`),`}`]:e,v=e=>_(i?[`rw = ldW(n0 + wc, ${e} + 16u * wh, ph);`,`rs = ldS(n0 + wc, ${e});`]:[`rw = ldW(n0 + wc, ${e} + 8u * wh, ph);`]),y=e=>[`ra0 = ldA(m0 + ar, ${e} + 4u * aq, M);`,`ra1 = ldA(m0 + ar + ${u}u, ${e} + 4u * aq, M);`,...v(e)],b=_(i?a.map(e=>`sm[wt + ((4u * wh + ${e}u) ^ wsw)] = i8q(rw.${V[e]}) * rs;`):[`sm[wt + ((2u * wh) ^ wsw)] = hlo(rw);`,`sm[wt + ((2u * wh + 1u) ^ wsw)] = hhi(rw);`]),x=s>8?`(tx & 7u)`:`tx`,S=e=>[`{`,`  let pw = ${e}u ^ ${x};`,...a.map(e=>`  let w${e} = sm[wb + ${8*e}u + pw];`),...a.map(e=>`  let t${e} = vec4<f32>(w0.${V[e]}, w1.${V[e]}, w2.${V[e]}, w3.${V[e]});`),...g.flatMap(t=>[`  let a${t} = sm[ab + ${8*c*t+e}u];`,`  c${t} = fma(vec4<f32>(a${t}.x), t0, fma(vec4<f32>(a${t}.y), t1, fma(vec4<f32>(a${t}.z), t2, fma(vec4<f32>(a${t}.w), t3, c${t}))));`]),`}`];return`fn tiled(lid: u32, m0: u32, n0: u32, ph: u32, M: u32) {
  let tx = lid & ${s-1}u;
  let ty = lid >> ${h}u;
  let wb = ${d}u + 32u * tx;
  let ab = 8u * ty;
  let ar = lid >> 3u;
  let aq = lid & 7u;
  let wc = ${p?`(lid >> ${i?1:2}u) & ${t-1}u`:`lid >> ${i?1:2}u`};
  let wh = lid & ${i?1:3}u;
  let wt = ${d}u + 8u * wc;
  let wsw = (wc >> 2u) & ${m}u;
  ${g.map(e=>`var c${e} = vec4<f32>(0.0);`).join(`
  `)}
  var ra0 = vec4<f32>(0.0);
  var ra1 = vec4<f32>(0.0);
  var rw = vec4<u32>(0u);
  ${i?`var rs = 0.0;`:``}
  ${y(`0u`).join(`
  `)}
  ${r===32?`sm[8u * ar + aq] = ra0;
  sm[8u * ar + ${8*u}u + aq] = ra1;
  ${b.join(`
  `)}
  workgroupBarrier();
  ${o.flatMap(S).join(`
  `)}`:`for (var k0 = 0u; k0 < K; k0 += 32u) {
    workgroupBarrier();
    sm[8u * ar + aq] = ra0;
    sm[8u * ar + ${8*u}u + aq] = ra1;
    ${b.join(`
    `)}
    workgroupBarrier();
    if (k0 + 32u < K) {
      ${y(`k0 + 32u`).join(`
      `)}
    }
    ${o.flatMap(S).join(`
    `)}
  }`}
  ${g.map(e=>`if (ty + ${c*e}u < M - m0) { put(m0 + ty + ${c*e}u, ph, n0 + 4u * tx, c${e}); }`).join(`
  `)}
}`}var Te=class{constructor(e){this.device=e,this.layouts=/* @__PURE__ */ new Map,this.kinds=/* @__PURE__ */ new Map,this.pipes=/* @__PURE__ */ new Map,this.lists=/* @__PURE__ */ new Map}layout(e,t){let n=this.kinds.get(e);if(n!==void 0&&n!==t.join())throw Error(`bind group layout '${e}' asked for as [${t}] after [${n}]`);return this.kinds.set(e,t.join()),this.layouts.has(e)||this.layouts.set(e,this.device.createBindGroupLayout({label:e,entries:[...t.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:e===`ro`?`read-only-storage`:`storage`}})),{binding:t.length,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}}]})),e}pipe(e,t,n){if(!this.pipes.has(e)){let{device:r}=this;this.pipes.set(e,{layout:t,promise:r.createComputePipelineAsync({label:e,layout:r.createPipelineLayout({bindGroupLayouts:[this.layouts.get(t)]}),compute:{module:r.createShaderModule({code:n,label:e}),entryPoint:`main`}})})}return e}add(e,t,n,r,i){for(let e of Object.keys(r))if(!D.includes(e))throw Error(`${t}: no uniform field ${e}`);this.lists.has(e)||this.lists.set(e,[]),this.lists.get(e).push({key:t,groups:n,params:r,bind:i})}async build(){let{device:e}=this,t=/* @__PURE__ */ new Map,n=await Promise.all([...this.pipes].map(async([e,t])=>[e,{pipeline:await t.promise,layout:t.layout}]));for(let[e,r]of n)t.set(e,r);let r=[...this.lists.values()].flat(),i=e.createBuffer({label:`params`,size:Math.max(256,r.length*256),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),a=new Uint32Array(r.length*64);r.forEach((e,t)=>D.forEach((n,r)=>{a[t*64+r]=e.params[n]??0})),e.queue.writeBuffer(i,0,a);let o={},s=0;for(let[n,r]of this.lists)o[n]=r.map(n=>{let{pipeline:r,layout:a}=t.get(n.key),o=e.createBindGroup({label:n.key,layout:this.layouts.get(a),entries:[...n.bind.map((e,t)=>({binding:t,resource:{buffer:e}})),{binding:n.bind.length,resource:{buffer:i,offset:s*256,size:O}}]});s++;let c=typeof n.groups==`function`?null:n.groups;return{pipeline:r,bg:o,fn:c?null:n.groups,x:c?.[0],y:c?.[1]??1,z:c?.[2]??1}});return o}};function Ee(e,t,n=1,r=0){let i=null;for(let a=0;a<n;a++)for(let n=0;n<t.length;n++){let a=t[n];if(a.pipeline!==i&&(e.setPipeline(a.pipeline),i=a.pipeline),e.setBindGroup(0,a.bg),a.fn){let[t,n=1,i=1]=a.fn(r);e.dispatchWorkgroups(t,n,i)}else e.dispatchWorkgroups(a.x,a.y,a.z)}}const W=2048,De=1024,Oe=e=>new Uint32Array(new Float32Array([e]).buffer)[0];var ke=class{constructor(e,t,n,r){this.device=e,this.w=t,this.W=n,this.o=r;let i=r.flowLm;this.layers=i.num_layers;let a=this.D=i.d_model;this.H=i.num_heads;let o=this.FF_DIM=i.dim_feedforward,s=this.F=i.flow_dim;this.noise=(i.flow_type??`lsd`)!==`drifting`;let c=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,l=(t,n)=>e.createBuffer({size:Math.max(16,t*4),usage:c,label:n});this.st=l(16,`state`),this.X=l(a,`x`),this.QKV=l(3*a,`qkv`),this.FF=l(o,`ff`),this.PART=l(this.H*4*68,`part`),this.TOUT=l(a,`tout`),this.YA=l(s,`ya`),this.ADA=l(t.flow.ada.rows,`ada`),this.CUR=l(32,`cur`),this.HF=l(s,`hf`),this.TF=l(s,`tf`),this.KC=l(this.layers*W*a/2,`kc`),this.VC=l(this.layers*W*a/2,`vc`),this.LATS=l(De*32,`lats`),this.ROWS=l(512*a,`prompt-rows`),this.PH=l(512*a,`prompt-h`),this.PQKV=l(1536*a,`prompt-qkv`),this.PQ=l(512*a,`prompt-q`),this.PATT=l(512*a,`prompt-att`),this.PFF=l(512*o,`prompt-ff`),this.DR=l(4096,`dummy-ro`),this.DW=l(4096,`dummy-rw`)}layerBytes(){return W*this.D*2}addLists(e){let{w:t,W:n,st:r,X:i,QKV:a,FF:o,PART:s,TOUT:c,YA:l,ADA:u,CUR:d,HF:f,TF:p,KC:m,VC:h,DR:g,DW:_}=this,{D:v,H:y,F:b}=this,x=this.FF_DIM,S=this.o.subgroups,C=!!this.o.dp4a,w={gemv:e.layout(`gemv`,[`ro`,`ro`,`rw`,`ro`,`ro`,`rw`,`ro`]),attn:e.layout(`attn`,[`ro`,`rw`,`rw`,`rw`,`ro`]),inproj:e.layout(`inproj`,[`rw`,`ro`,`rw`,`ro`]),finish:e.layout(`finish`,[`ro`,`ro`,`ro`,`ro`,`ro`,`rw`,`rw`,`rw`]),ln:e.layout(`ln`,[`ro`,`ro`,`rw`,`ro`]),gemm:e.layout(`gemm`,[`ro`,`ro`,`rw`,`ro`,`ro`]),rope:e.layout(`rope`,[`ro`,`rw`,`rw`,`rw`,`ro`]),pattn:e.layout(`pattn`,[`ro`,`ro`,`ro`,`rw`,`ro`]),padv:e.layout(`padv`,[`rw`])},T=e=>[ie(e)],E=W*this.D/2,D=(t,n)=>e.pipe(`lm-${t}`,w.gemv,ae({sg:S,dp4a:C,...n})),O=D(`qkv`,{K:v,N:3*v,wmode:`q8`,pro:`ln`,affine:!0}),k=D(`out`,{K:v,N:v,wmode:`q8`,pro:`combine`,res:`add`}),A=D(`fc1`,{K:v,N:x,wmode:`q8`,pro:`ln`,affine:!0,actv:`gelu`}),j=D(`fc2`,{K:x,N:v,wmode:`q8`,res:`add`}),M=D(`cond`,{K:v,N:b,wmode:`f16`,pro:`ln`,affine:!0,store:!0,bias:!0,actv:`silu`}),N=D(`ada`,{K:b,N:t.flow.ada.rows,wmode:`f16`,bias:!0}),P=D(`b1`,{K:b,N:b,wmode:`f16`,pro:`ln`,affine:!0,modulate:!0,eps:`1e-6`,bias:!0,actv:`silu`}),ee=D(`b2`,{K:b,N:b,wmode:`f16`,bias:!0,res:`gate`}),te=e.pipe(`lm-attn`,w.attn,ce({sg:S,D:v})),F=e.pipe(`lm-in`,w.inproj,de({F:b})),ne=e.pipe(`lm-finish`,w.finish,fe({sg:S,D:v,F:b,noise:this.noise})),I=(e,t,{md:i=g,part:a=g,aux:o=_}={})=>[e,n,t,i,a,o,r];t.layers.forEach((t,n)=>{e.add(`step`,O,T(3*v),{wo:t.qkv.wo,so:t.qkv.so,lg:t.n1w,lb:t.n1b},I(i,a)),e.add(`step`,te,[4,y],{ko:n*E},[a,m,h,s,r]),e.add(`step`,k,T(v),{wo:t.out.wo,so:t.out.so},I(g,i,{part:s})),e.add(`step`,A,T(x),{wo:t.fc1.wo,so:t.fc1.so,lg:t.n2w,lb:t.n2b},I(i,o)),e.add(`step`,j,T(v),{wo:t.fc2.wo,so:t.fc2.so},I(o,i))}),e.add(`step`,M,T(b),{wo:t.flow.cond.wo,bo:t.flow.cond.bo,lg:t.top.outNormW,lb:t.top.outNormB},I(i,l,{aux:c})),e.add(`step`,N,T(t.flow.ada.rows),{wo:t.flow.ada.wo,bo:t.flow.ada.bo},I(l,u)),e.add(`step`,F,[Math.ceil(b/256)],{wo:t.flow.inproj.wo,bo:t.flow.inproj.bo},[d,n,f,r]),t.flow.blocks.forEach((t,n)=>{e.add(`step`,P,T(b),{wo:t.fc1.wo,bo:t.fc1.bo,lg:t.lw,lb:t.lb,sh:n*3*b,sc:n*3*b+b},I(f,p,{md:u})),e.add(`step`,ee,T(b),{wo:t.fc2.wo,bo:t.fc2.bo,ga:n*3*b+2*b},I(p,f,{md:u}))});let L=t.flow.blocks.length*3*b;e.add(`step`,ne,[1],{wo:t.top.inLinear.wo,so:t.flow.final.wo,bo:t.flow.final.bo,lg:t.top.eosW,lb:t.top.eosB,sh:L,sc:L+b,ga:t.top.cond,a0:Oe(this.o.eosThreshold)},[d,c,n,f,u,i,this.LATS,r]);let{ROWS:R,PH:z,PQKV:B,PQ:V,PATT:re,PFF:oe}=this,se=e.pipe(`lm-pln`,w.ln,pe({sg:S,D:v})),H=(t,n)=>e.pipe(`lm-p${t}`,w.gemm,be({wmode:`q8`,dp4a:C,rowsFromState:!0,...n})),ue=H(`qkv`,{K:v,N:3*v,tile:`32x32`}),he=H(`out`,{K:v,N:v,tile:`32x16`,res:`addy`}),_e=H(`fc1`,{K:v,N:x,tile:`32x32`,act:`gelu`}),ve=H(`fc2`,{K:x,N:v,tile:`32x16`,res:`addy`}),ye=e.pipe(`lm-prope`,w.rope,me({D:v})),Se=e.pipe(`lm-pattn`,w.pattn,le({sg:S,D:v})),Ce=e.pipe(`lm-padv`,w.padv,ge()),U=(e,t)=>{let[n,r]=xe(t);return t=>[Math.ceil(e/r),Math.ceil(t/n)]},we=e=>[e];t.layers.forEach((t,i)=>{e.add(`prompt`,se,we,{lg:t.n1w,lb:t.n1b},[R,n,z,r]),e.add(`prompt`,ue,U(3*v,`32x32`),{arow:v,wo:t.qkv.wo,so:t.qkv.so},[z,n,B,g,r]),e.add(`prompt`,ye,we,{ko:i*E},[B,V,m,h,r]),e.add(`prompt`,Se,e=>[e,y],{ko:i*E},[V,m,h,re,r]),e.add(`prompt`,he,U(v,`32x16`),{arow:v,wo:t.out.wo,so:t.out.so},[re,n,R,g,r]),e.add(`prompt`,se,we,{lg:t.n2w,lb:t.n2b},[R,n,z,r]),e.add(`prompt`,_e,U(x,`32x32`),{arow:v,wo:t.fc1.wo,so:t.fc1.so},[z,n,oe,g,r]),e.add(`prompt`,ve,U(v,`32x16`),{arow:x,wo:t.fc2.wo,so:t.fc2.so},[oe,n,R,g,r])}),e.add(`prompt`,Ce,[1],{},[r])}setLists(e){this.stepList=e.step,this.promptList=e.prompt}encodeSteps(e,t){Ee(e,this.stepList,t)}encodePrompt(e,t){Ee(e,this.promptList,1,t)}stateWords({pos:e,rows:t=0,seed:n=0,temperature:r=.3,after:i=1,limit:a=De}){let o=/* @__PURE__ */ new Uint32Array(16);return o[E.pos]=e,o[E.rows]=t,o[E.seed]=n>>>0,o[E.scale]=Oe(Math.sqrt(r)),o[E.after]=i,o[E.limit]=a,o}inputRow(e,t){let n=this.w.host.inLinear,r=this.D,i=new Float32Array(r);for(let a=0;a<r;a++){let r=t[a];for(let t=0;t<32;t++)r+=n[a*32+t]*e[t];i[a]=r}return i}};const G=[1,2,4,8],K=1920;var Ae=class{constructor(e,t,{subgroups:n,mimi:r}){this.lm=e,this.cw=t,this.subgroups=n;let{device:i}=e,a=this.D=r.transformer_d_model;this.heads=r.transformer_num_heads,this.FF_DIM=r.transformer_dim_feedforward;let o=this.nf=r.n_filters;this.k0=r.kernel_size,this.kRes=r.residual_kernel_size,this.kLast=r.last_kernel_size;let s=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,c=(e,t,n,r)=>({name:e,ctx:t,rate:n,ch:r,buf:i.createBuffer({size:(t+n*128)*r*4,usage:s,label:e})});this.tr=c(`tr`,this.k0-1,1,a),this.s0=c(`s0`,1,1,8*o),this.s1=c(`s1`,this.kRes-1,6,4*o),this.s1r=c(`s1r`,1,6,4*o),this.s2=c(`s2`,this.kRes-1,30,2*o),this.s2r=c(`s2r`,1,30,2*o),this.s3=c(`s3`,this.kRes-1,120,o),this.s3r=c(`s3r`,this.kLast-1,120,o),this.ctxStages=[this.tr,this.s0,this.s1,this.s1r,this.s2,this.s2r,this.s3,this.s3r],this.s1h=c(`s1h`,0,6,2*o),this.s2h=c(`s2h`,0,30,o),this.s3h=c(`s3h`,0,120,o/2);let l=(e,t)=>i.createBuffer({size:e*4,usage:s,label:t});this.UP=t.inProj?l(65536,`codec-up`):null,this.H=l(128*a,`codec-h`),this.QKV=l(384*a,`codec-qkv`),this.Q=l(128*a,`codec-q`),this.ATT=l(128*a,`codec-att`),this.FF=l(128*this.FF_DIM,`codec-ff`),this.KR=l(t.layers.length*512*a,`codec-kring`),this.VR=l(t.layers.length*512*a,`codec-vring`),this.audio=l(8*K,`audio`)}addLists(e){let{lm:t,cw:n}=this,r=this.subgroups,i={gemm:e.layout(`gemm`,[`ro`,`ro`,`rw`,`ro`,`ro`]),ln:e.layout(`ln`,[`ro`,`ro`,`rw`,`ro`]),cin:e.layout(`cin`,[`ro`,`ro`,`rw`,`ro`]),rope:e.layout(`rope`,[`ro`,`rw`,`rw`,`rw`,`ro`]),attn:e.layout(`cattn`,[`ro`,`ro`,`ro`,`rw`,`ro`]),shift:e.layout(`shift`,this.ctxStages.map(()=>`rw`))},{W:a,st:o}=t,s=t.DR,c=(e,t,n,r=1)=>t<=4?`thin`:t<=32||n===32?`32x32`:e<=16?`16x16`:e>=256&&t>=64&&r>1?`64x64`:`32x32`,l=t=>e.pipe(`codec-gemm-${JSON.stringify(t)}`,i.gemm,be({gate:!0,...t})),{D:u,FF_DIM:d,nf:f}=this,p=e.pipe(`codec-ln`,i.ln,pe({sg:r,gate:!0,D:u})),m=e.pipe(`codec-in`,i.cin,_e()),h=e.pipe(`codec-rope`,i.rope,he({D:u})),g=e.pipe(`codec-attn`,i.attn,ue({sg:r,D:u})),_=(e,t,n)=>{let[r,i]=xe(n);return[Math.ceil(t/i),Math.ceil(e/r)]},v=(t,n,r,i,a)=>{let o=c(n,r.N,r.K,r.phases??1),s=_(n,r.N,o);r.phases>1&&s.push(r.phases),e.add(t,l({...r,tile:o}),s,i,a)};for(let r of G){let c=16*r,l=`codec${r}`,_=this.tr.ctx*u,y=n.inProj;if(e.add(l,m,[Math.ceil(c*512/256)],{M:c,wo:n.quant.wo,lg:n.embStd,lb:n.embMean,bo:n.up,yb:y?0:_},[t.LATS,a,y?this.UP:this.tr.buf,o]),y){let e=y.bo!==null;v(l,c,{K:512,N:u,bias:e},{M:c,arow:512,wo:y.wo,...e?{bo:y.bo}:{},yb:_},[this.UP,a,this.tr.buf,s,o])}n.layers.forEach((t,n)=>{let r=n*512*u;e.add(l,p,[c],{ab:_,lg:t.n1w,lb:t.n1b},[this.tr.buf,a,this.H,o]),v(l,c,{K:u,N:3*u},{M:c,arow:u,wo:t.qkv.wo},[this.H,a,this.QKV,s,o]),e.add(l,h,[c],{M:c,ko:r},[this.QKV,this.Q,this.KR,this.VR,o]),e.add(l,g,[c,this.heads],{ko:r},[this.Q,this.KR,this.VR,this.ATT,o]),v(l,c,{K:u,N:u,res:`ls`},{M:c,arow:u,wo:t.out.wo,yb:_,lso:t.ls1},[this.ATT,a,this.tr.buf,s,o]),e.add(l,p,[c],{ab:_,lg:t.n2w,lb:t.n2b},[this.tr.buf,a,this.H,o]),v(l,c,{K:u,N:d,act:`gelu`},{M:c,arow:u,wo:t.fc1.wo},[this.H,a,this.FF,s,o]),v(l,c,{K:d,N:u,res:`ls`},{M:c,arow:d,wo:t.fc2.wo,yb:_,lso:t.ls2},[this.FF,a,this.tr.buf,s,o])});let b={buf:this.audio,ctx:0},x=(e,t,n,{cin:r,cout:i,k:u,elu:d,eluY:f=!1,res:p})=>{let m=(t===b?e.rate:t.rate)*c;v(l,m,{K:u*r,N:i,eluA:d,eluY:f,bias:!0,res:p?`add`:`none`},{M:m,ab:(e.ctx-(u-1))*r,arow:r,wo:n.wo,bo:n.bo,yb:t.ctx*i,rb:p?p.ctx*i:0},[e.buf,a,t.buf,p?p.buf:s,o])},S=(e,t,n,{cin:r,cout:i,s:u,elu:d=!1})=>{let f=e.rate*c;v(l,f,{K:2*r,N:i,phases:u,eluA:d,bias:!0},{M:f,ab:(e.ctx-1)*r,arow:r,wo:n.wo,wph:n.wph,bo:n.bo,yb:t.ctx*i},[e.buf,a,t.buf,s,o])},C=n.seanet,w=this.kRes;x(this.tr,this.s0,C.init,{cin:u,cout:8*f,k:this.k0,elu:!1,eluY:!0}),S(this.s0,this.s1,C.up[0],{cin:8*f,cout:4*f,s:6,elu:!1}),x(this.s1,this.s1h,C.res[0][0],{cin:4*f,cout:2*f,k:w,elu:!0,eluY:!0}),x(this.s1h,this.s1r,C.res[0][1],{cin:2*f,cout:4*f,k:1,elu:!1,eluY:!0,res:this.s1}),S(this.s1r,this.s2,C.up[1],{cin:4*f,cout:2*f,s:5,elu:!1}),x(this.s2,this.s2h,C.res[1][0],{cin:2*f,cout:f,k:w,elu:!0,eluY:!0}),x(this.s2h,this.s2r,C.res[1][1],{cin:f,cout:2*f,k:1,elu:!1,eluY:!0,res:this.s2}),S(this.s2r,this.s3,C.up[2],{cin:2*f,cout:f,s:4,elu:!1}),x(this.s3,this.s3h,C.res[2][0],{cin:f,cout:f/2,k:w,elu:!0,eluY:!0}),x(this.s3h,this.s3r,C.res[2][1],{cin:f/2,cout:f,k:1,elu:!1,eluY:!0,res:this.s3}),x(this.s3r,b,C.final,{cin:f,cout:1,k:this.kLast,elu:!1});let T=e.pipe(`codec-shift${r}`,i.shift,ve(this.ctxStages,c));e.add(l,T,[Math.ceil(Math.max(...this.ctxStages.map(e=>e.ctx*e.ch))/256)],{},this.ctxStages.map(e=>e.buf))}}setLists(e){this.lists=Object.fromEntries(G.map(t=>[t,e[`codec${t}`]]))}reset(e){for(let t of this.ctxStages)e.clearBuffer(t.buf,0,t.ctx*t.ch*4)}encode(e,t){Ee(e,this.lists[t])}dispatchesPerChunk(e){return this.lists[e].length}};function je(e,t){for(let n=0;n<e.length&&t+n<480;n++)e[n]*=.5-.5*Math.cos(Math.PI*(t+n)/480)}const Me={sample_rate:24e3,frame_rate:12.5,dimension:512,quantizer_dimension:32,quantizer_output_dimension:512,n_residual_layers:1,last_kernel_size:3,residual_kernel_size:3,dilation_base:2,compress:2,transformer_context:250,transformer_max_period:1e4};function Ne(e){let t=e?.flow_lm,n=e?.mimi;if(!t||!n)return`the config has no flow_lm or mimi section`;let r=e.model_id?`erf`:`tanh`,i=t.flow_type??`lsd`,a=[[(t.gelu??r)!==`erf`,`the flow LM's ${t.gelu??r} GELU (only the exact, erf, GELU is written)`],[(n.gelu??r)!==`erf`,`the Mimi decoder's ${n.gelu??r} GELU (only the exact, erf, GELU is written)`],[i!==`lsd`&&i!==`drifting`,`the ${t.flow_type} flow head (only LSD and drifting are written)`],[i===`lsd`&&(e.lsd_decode_steps??1)!==1,`lsd_decode_steps ${e.lsd_decode_steps} (only one solver step is written)`],[![256,384,512].includes(t.d_model),`a flow LM of width ${t.d_model} (256, 384 and 512 are written)`],[t.num_heads*64!==t.d_model,`${t.num_heads} attention heads of a ${t.d_model}-wide flow LM (heads of 64 channels are written)`],[t.num_kv_heads!==void 0&&t.num_kv_heads!==t.num_heads,`grouped-query attention (num_kv_heads ${t.num_kv_heads})`],[t.attn_dim!==void 0&&t.attn_dim!==t.d_model,`attn_dim ${t.attn_dim}`],[t.z_dim!==void 0,`a z_proj (z_dim ${t.z_dim})`],[!(t.dim_feedforward>0&&t.dim_feedforward%32==0),`a feed-forward width of ${t.dim_feedforward} (multiples of 32 are written)`],[!(t.flow_dim>0&&t.flow_dim%32==0&&t.flow_dim<=512),`a flow net of width ${t.flow_dim} (multiples of 32 up to 512 are written)`],[t.ldim!==32,`${t.ldim}-wide latents (32 are written)`],[!(t.lut_dim>0),`a text table of width ${t.lut_dim}`],[t.max_period!==1e4,`a RoPE period of ${t.max_period} (10000 is written)`],[!(t.num_layers>=1),`${t.num_layers} flow-LM layers`],[!(t.flow_depth>=1),`a flow net of depth ${t.flow_depth}`],[(e.prefix_sinks?.length??0)>0,`prefix sinks`],[(e.audio_delay??0)!==0,`an audio delay of ${e.audio_delay} frames`],[(e.voices?.length??0)>0,`baked-in voices`],[JSON.stringify(n.ratios)!==`[6,5,4]`,`Mimi ratios ${JSON.stringify(n.ratios)} ([6, 5, 4] are written)`],[!(n.transformer_layer_scale>0),`a Mimi transformer without layer scale`],[![128,256,384,512].includes(n.transformer_d_model),`a Mimi transformer of width ${n.transformer_d_model} (128, 256, 384 and 512 are written)`],[n.transformer_num_heads*64!==n.transformer_d_model,`${n.transformer_num_heads} attention heads of a ${n.transformer_d_model}-wide Mimi transformer (heads of 64 channels are written)`],[(n.decoder_dimension??n.dimension)!==n.transformer_d_model,`a Mimi decoder of width ${n.decoder_dimension??n.dimension} behind a ${n.transformer_d_model}-wide transformer`],[!(n.transformer_num_layers>=1),`${n.transformer_num_layers} Mimi transformer layers`],[!(n.transformer_dim_feedforward>0&&n.transformer_dim_feedforward%32==0),`a Mimi feed-forward width of ${n.transformer_dim_feedforward} (multiples of 32 are written)`],[!(n.n_filters>0&&n.n_filters%32==0&&n.n_filters<=64),`a SEANet of ${n.n_filters} filters (32 and 64 are written)`],[n.kernel_size!==3&&n.kernel_size!==7,`a SEANet first kernel of ${n.kernel_size} (3 and 7 are written)`]];for(let[e,t]of a)if(e)return`the WebGPU engine does not run ${t}`;for(let[e,t]of Object.entries(Me))if(n[e]!==t)return`the WebGPU engine does not run this Mimi decoder (${e} ${n[e]}, ${t} is written)`;return null}function Pe(e,t){for(let n=0;n<t.flow_lm.num_layers;n++)for(let t of[`self_attn.in_proj`,`self_attn.out_proj`,`linear1`,`linear2`]){let r=`flow_lm.transformer.layers.${n}.${t}.weight`,i=e.tensors.get(r);if(!i)return`the weights have no tensor ${r}`;if(i.type!==8)return`the WebGPU engine reads q8_0 weights, and ${r} has ggml type ${i.type}`}return null}function Fe(e){if(!e.features.has(`subgroups`))return{subgroups:!1,reason:`the adapter has no subgroups`};let{subgroupMinSize:t,subgroupMaxSize:n}=e.info??{};return t!==32||n!==32?{subgroups:!1,reason:`the adapter's subgroups are ${t??`?`} to ${n??`?`} wide, not 32`}:{subgroups:!0,reason:`32-wide subgroups`}}function Ie(e){let t=BigInt.asUintN(64,BigInt(e));return Number(BigInt.asUintN(32,t^t>>32n))}const Le=64+G[G.length-1]*K*4;var Re=class e{static async create(t,{gguf:n,config:r,conditions:i,subgroups:a}){let o=Ne(r);if(o)throw Error(o);let s=d(n),c=Pe(s,r);if(c)throw Error(c);let l=C(s,r),u=l.blob.finish(),f=t.limits.maxStorageBufferBindingSize;if(u.byteLength>f)throw Error(`the weights take ${u.byteLength} bytes on the GPU, more than the ${f} one storage binding allows here`);let p=t.createBuffer({label:`weights`,size:u.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});t.queue.writeBuffer(p,0,u),t.queue.writeBuffer(p,l.top.cond*4,i);let m=new ke(t,l,p,{subgroups:a,dp4a:globalThis.navigator?.gpu?.wgslLanguageFeatures?.has(`packed_4x8_integer_dot_product`)??!1,eosThreshold:r.eos_threshold??4,flowLm:r.flow_lm}),h=new Ae(m,l.codec,{subgroups:a,mimi:r.mimi}),g=new Te(t);m.addLists(g),h.addLists(g);let _=await g.build();return m.setLists(_),h.setLists(_),new e(t,l,m,h,i)}constructor(e,t,n,r,i){this.device=e,this.w=t,this.lm=n,this.codec=r,this.x0=n.inputRow(t.host.bos,i),this.voices=[],this.cachedVoice=-1,this.cposWord=/* @__PURE__ */ new Uint32Array(1),this.readbacks=Array.from({length:2},()=>e.createBuffer({label:`readback`,size:Le,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}))}#e=Promise.resolve();#t(e){let t=this.#e.then(e);return this.#e=t.catch(()=>{}),t}get dispatches(){return{step:this.lm.stepList.length,prompt:this.lm.promptList.length,codecChunk:this.codec.dispatchesPerChunk(8)}}addVoice(e){return this.#t(()=>this.#n(e))}async#n(e){let{lm:t,device:n}=this,r=t.D,i=e.frames;if(i>512)throw Error(`the voice prompt has ${i} frames, more than the 512 the WebGPU engine takes`);if(e.kind===`kv`){if(e.k.length!==t.layers||e.v.length!==t.layers)throw Error(`the voice's KV cache has ${e.k.length} key and ${e.v.length} value layers, the model ${t.layers}`);for(let t of[...e.k,...e.v])if(t.length!==i*r)throw Error(`the voice's KV cache has ${t.length} values in a layer, not ${i} frames of ${r}`)}let a=i*r*2,o=n.createBuffer({label:`voice`,size:Math.max(16,2*t.layers*a),usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});if(e.kind===`kv`)for(let s=0;s<t.layers;s++)n.queue.writeBuffer(o,2*s*a,Ve(e.k[s],i*r)),n.queue.writeBuffer(o,(2*s+1)*a,Ve(e.v[s],i*r));else{this.cachedVoice=-1,n.queue.writeBuffer(t.ROWS,0,e.rows),n.queue.writeBuffer(t.st,0,t.stateWords({pos:0,rows:i}));let r=n.createCommandEncoder(),s=r.beginComputePass();t.encodePrompt(s,i),s.end();let c=t.layerBytes();for(let e=0;e<t.layers;e++)r.copyBufferToBuffer(t.KC,e*c,o,2*e*a,a),r.copyBufferToBuffer(t.VC,e*c,o,(2*e+1)*a,a);n.queue.submit([r.finish()])}await n.queue.onSubmittedWorkDone(),this.voices.push({kv:o,frames:i});let s=this.voices.length-1;return this.cachedVoice=e.kind===`kv`?this.cachedVoice:s,s}speakChunk(e,{voice:t,seed:n,temperature:r,onAudio:i,cancelled:a=()=>!1}){return this.#t(()=>this.#r(e,{voice:t,seed:n,temperature:r,onAudio:i,cancelled:a}))}async#r(e,{voice:t,seed:n,temperature:r,onAudio:i,cancelled:a}){let{device:o,lm:s}=this,c=t===null?Be:this.voices[t];if(!c)throw Error(`unknown voice index ${t}`);let l=e.tokens.length;if(l>512)throw Error(`a chunk of ${l} tokens is more than the 512 the WebGPU engine prompts at once`);let u=Math.min(e.frameBudget,De,W-c.frames-l-1),d=this.w.host.embed,f=s.D,p=new Float32Array(Math.max(1,l)*f);return e.tokens.forEach((e,t)=>p.set(d.subarray(e*f,e*f+f),t*f)),o.queue.writeBuffer(s.ROWS,0,p),o.queue.writeBuffer(s.X,0,this.x0),o.queue.writeBuffer(s.st,0,s.stateWords({pos:c.frames,rows:l,seed:n,temperature:r,after:e.framesAfterEos,limit:u})),new ze(this,{voiceIndex:t,voice:c,tokens:l,maxFrames:u,onAudio:i,cancelled:a}).run()}},ze=class{issued=0;decodes=0;keep=null;delivered=0;flight=[];constructor(e,{voiceIndex:t,voice:n,tokens:r,maxFrames:i,onAudio:a,cancelled:o}){this.engine=e,this.voiceIndex=t,this.voice=n,this.tokens=r,this.maxFrames=i,this.onAudio=a,this.cancelled=o,this.free=[...e.readbacks]}async run(){let e=this.cancelled();try{for(;;){let t=this.keep??this.maxFrames;for(;!e&&this.flight.length<2&&this.issued<t;)this.#e();let n=this.flight[0];if(!n)break;await n.mapped,!e&&this.cancelled()&&(e=!0);let r=this.#r(n,!e);r&&(je(r,this.delivered*K),this.delivered+=r.length/K,this.onAudio(r))}}finally{for(let e of this.flight)e.buffer.mapState!==`unmapped`&&e.buffer.unmap()}return{frames:this.delivered,cancelled:e}}#e(){let{device:e,lm:t,codec:n}=this.engine,r=this.issued,i=this.#n(),a=64+i*K*4,o=this.free.pop(),s=e.createCommandEncoder();this.decodes===0&&this.#t(s);let c=s.beginComputePass();this.decodes===0&&this.tokens>0&&t.encodePrompt(c,this.tokens),t.encodeSteps(c,i),n.encode(c,i),c.end(),s.copyBufferToBuffer(t.st,0,o,0,64),s.copyBufferToBuffer(n.audio,0,o,64,i*K*4),r>0&&(this.engine.cposWord[0]=r,e.queue.writeBuffer(t.st,E.cpos*4,this.engine.cposWord)),e.queue.submit([s.finish()]);let l=o.mapAsync(GPUMapMode.READ,0,a);l.catch(()=>{}),this.flight.push({buffer:o,mapped:l,first:r,frames:i,bytes:a}),this.issued+=i,this.decodes++}#t(e){let{lm:t,codec:n}=this.engine,{kv:r,frames:i}=this.voice,a=i*t.D*2,o=t.layerBytes();if(this.voiceIndex===null)this.engine.cachedVoice=-1;else if(a>0&&this.engine.cachedVoice!==this.voiceIndex){for(let n=0;n<t.layers;n++)e.copyBufferToBuffer(r,2*n*a,t.KC,n*o,a),e.copyBufferToBuffer(r,(2*n+1)*a,t.VC,n*o,a);this.engine.cachedVoice=this.voiceIndex}n.reset(e)}#n(){let e=G.filter(e=>this.issued+e<=this.maxFrames);if(this.keep!==null){let t=e.find(e=>this.issued+e>=this.keep);if(t!==void 0)return t}let t=G[Math.min(this.decodes,G.length-1)];return e.filter(e=>e<=t).at(-1)}#r(e,t){let n=null;try{if(t){let t=e.buffer.getMappedRange(0,e.bytes);this.#i(new Uint32Array(t,0,16));let r=Math.min(e.frames,(this.keep??1/0)-e.first);r>0&&(n=new Float32Array(t,64,r*K).slice())}}finally{e.buffer.unmap(),this.flight.shift(),this.free.push(e.buffer)}return n}#i(e){this.keep===null&&(e[E.end]===0?e[E.stop]!==0&&(this.keep=Math.min(e[E.frame],this.maxFrames)):this.keep=Math.min(e[E.end],this.maxFrames))}};const Be={kv:null,frames:0};function Ve(e,t){let n=new Uint16Array(t+(t&1));for(let r=0;r<t;r++)n[r]=_(e[r]);return new Uint32Array(n.buffer)}let q=null,He=0,J=null;const Y=/* @__PURE__ */ new Map,X=/* @__PURE__ */ new Set,Z=(e,t=[])=>self.postMessage(e,t),Ue=new MessageChannel,We=[];Ue.port1.onmessage=()=>We.shift()?.();const Ge=()=>new Promise(e=>{We.push(e),Ue.port2.postMessage(null)}),Ke=c();function qe(e,t,n){return Ke?e?{module_or_path:e}:void 0:{module_or_path:t??n}}async function Je(e){let t=o({requested:e.threads,isolated:self.crossOriginIsolated===!0,hardwareConcurrency:navigator.hardwareConcurrency}),n=t.reason;if(t.threads>1)try{let r=await import(`./phonon_tts-BXU9ER1m.js`);await r.default(qe(e.threadsWasmUrl,e.threadsSimdWasmUrl,new URL(`/any-character-ai/assets/phonon_tts_simd_bg-BPxEwzQR.wasm`,``+import.meta.url)));let i=t.threads-1;return await r.initThreadPool(i),{wasm:r,threads:r.start_cpu_pool(i),reason:n}}catch(e){n=`threads failed to start: ${e instanceof Error?e.message:e}`}return{wasm:await Ye(e),threads:1,reason:n}}async function Ye(e){let t=await import(`./phonon_tts-Cjr9f4EG.js`);try{await t.default(qe(e.wasmUrl,e.simdWasmUrl,new URL(`/any-character-ai/assets/phonon_tts_simd_bg-CXxeLzWF.wasm`,``+import.meta.url)))}catch(e){throw e instanceof WebAssembly.CompileError?Error(`this browser cannot run phonon-tts: it needs WebAssembly SIMD (${e.message})`):e}return t}async function Xe(){try{let e=await navigator.gpu?.requestAdapter({powerPreference:`high-performance`});return e?{hasWebGpu:!0,adapter:e,fallbackAdapter:!!(e.info?.isFallbackAdapter??e.isFallbackAdapter)}:{hasWebGpu:!1}}catch{return{hasWebGpu:!1}}}async function Ze(e,t){J=t;let{model:n,quant:a}=t,o=t.device===`webgpu`||t.device===`auto`?await Xe():{hasWebGpu:!1},s=r({requested:t.device,quant:a,hasWebGpu:o.hasWebGpu,fallbackAdapter:o.fallbackAdapter});if(s.device===`webgpu`&&!o.hasWebGpu)throw Error(`this browser offers no WebGPU adapter`);let c=n.weights[a];if(!c)throw Error(`this model has no '${a}' weights`);let l=t=>n=>Z({type:`progress`,id:e,file:t,...n}),u={},d=(e,t)=>u[e]??=Q(t,l(e)),f=()=>d(`weights`,c),p=()=>d(`tokenizer`,n.tokenizer),m=()=>d(`config`,n.config);if(s.device===`webgpu`){let e=$e((await m()).bytes),n=i({requested:t.device,choice:s,unsupported:Ne(e)});if(`error`in n)throw Error(n.error);n.warning&&console.warn(`[phonon-tts] ${n.warning}`),s=n}if(s.device===`webgpu`){let e=null;try{e=await et(t,o.adapter,{weights:f,tokenizer:p,config:m},s.reason)}catch(e){if(t.device===`webgpu`)throw e;let n=`WebGPU failed to start: ${e instanceof Error?e.message:e}`;console.warn(`[phonon-tts] ${n}; generating on the CPU instead`),s={device:`cpu`,reason:n},q=null}if(e)return await Qe(t,l),e}let{wasm:h,threads:g,reason:_}=await Je(t),v=await Promise.all([f(),p(),m()]),[y,b,x]=v.map(e=>e.bytes);q=await h.Model.load(y,b,x,a,t.lang,t.rewrites,t.conditions,`cpu`),He=q.frame_size();for(let e of v)e.keep();return await Qe(t,l),{sampleRate:q.sample_rate(),features:h.cpu_features(),device:`cpu`,languages:q.languages(),deviceReason:s.reason,threads:g,threadsReason:_}}async function Qe(e,t){for(let n of e.preload)await tt(n,t(`voice:${n}`))}function $e(e){try{return JSON.parse(new TextDecoder().decode(e))}catch(e){throw Error(`cannot parse config.json: ${e instanceof Error?e.message:e}`)}}async function et(e,t,n,r){let i=await Ye(e),o=Fe(t),s=await t.requestDevice({requiredFeatures:o.subgroups?[`subgroups`]:[]});s.lost.then(e=>{e.reason!==`destroyed`&&console.error(`[phonon-tts] the WebGPU device was lost: ${e.message}`)});let c=null;try{let t=await Promise.all([n.weights(),n.tokenizer(),n.config()]),[l,u,f]=t.map(e=>e.bytes);if(!a(l))throw Error(`WebGPU needs q8 weights in a GGUF file`);let m=`flow_lm.condition_provider.conditioners.`,h=p(d(l),[m],[`${m}transcript_in_segment.`]);c=new i.Preparer(u,f,h,e.lang,e.rewrites,e.conditions),s.pushErrorScope(`validation`);let g=await Re.create(s,{gguf:l,config:$e(f),conditions:new Float32Array(c.conditions()),subgroups:o.subgroups}),_=await s.popErrorScope();if(_)throw Error(`WebGPU rejected the engine: ${_.message}`);let v={sampleRate:c.sample_rate(),features:i.cpu_features(),device:`webgpu`,languages:c.languages(),deviceReason:r,threads:1,threadsReason:`generation runs on the GPU`};q={gpu:!0,preparer:c,engine:g,device:s},He=c.frame_size();for(let e of t)e.keep();return v}catch(e){throw c?.free(),s.destroy(),e}}async function Q(e,n){let r=!1,i=await t(e,{cache:J.cache,write:!1,onProgress:e=>{r=e.cached,n?.(e)}});return{bytes:i,keep:()=>{if(!J.cache||r)return;let t=i.byteLength===i.buffer.byteLength?i.buffer:i.slice().buffer;Z({type:`store`,url:e,bytes:t},[t])}}}function tt(e,t){if(e==null)return Promise.resolve(null);let n=Y.get(e);if(n===void 0){let r=J.model.voices[e];if(!r){let t=[.../* @__PURE__ */ new Set([...Object.keys(J.model.voices),...Y.keys()])];return Promise.reject(/* @__PURE__ */ Error(`unknown voice '${e}'; known: ${t.join(`, `)}`))}n=Q(r,t).then(async({bytes:e,keep:t})=>{let n=await rt(e);return t(),n}).catch(t=>{throw Y.delete(e),t}),Y.set(e,n)}return Promise.resolve(n)}async function nt(e,t){let{bytes:n,keep:r}=typeof t==`string`?await Q(t):{bytes:new Uint8Array(t),keep(){}},i=rt(n);Y.set(e,i);try{await i,r()}catch(t){throw Y.delete(e),t}}async function rt(e){if(q.gpu)return q.engine.addVoice(q.preparer.voice(e));let t=q.add_voice(e);return await q.flush(),t}async function it(e,t){return q.gpu?st(e,t):ct(e,t)}function at(e){return{chunks:e,tokens:0,frames:0,samples:0,promptMs:0,stepMs:{avg:0,min:0,max:0},firstAudioMs:null,totalMs:0,cancelled:!1}}function ot(e){let t=0,n=1/0;return{add(r,i){let a=r/i;t+=r,n=Math.min(n,a),e.stepMs.max=Math.max(e.stepMs.max,a)},finish(){e.frames>0&&(e.stepMs.avg=t/e.frames,e.stepMs.min=n)}}}async function st(e,{text:t,voice:n,temperature:r,seed:i}){let a=await tt(n),o=performance.now(),s=q.preparer.plan(t),c=at(s.length),l=ot(c),u=Ie(i);try{for(let t=0;t<s.length;t++){if(X.has(e)){c.cancelled=!0;break}let n=s[t];c.tokens+=n.tokens.length;let i=performance.now();if((await q.engine.speakChunk(n,{voice:a,seed:(u^Math.imul(t+1,2654435769))>>>0,temperature:r,cancelled:()=>X.has(e),onAudio:t=>{let n=performance.now(),r=Math.max(1,Math.round(t.length/He));l.add(n-i,r),i=n,c.frames+=r,c.samples+=t.length,c.firstAudioMs??=n-o,Z({type:`chunk`,id:e,pcm:t},[t.buffer])}})).cancelled){c.cancelled=!0;break}}}finally{X.delete(e)}return l.finish(),c.totalMs=performance.now()-o,c}async function ct(e,{text:t,voice:n,temperature:r,seed:i}){let a=await tt(n),o=performance.now(),s=at(q.start_generation(a,t,r,i)),c=ot(s);try{outer:for(;;){if(X.has(e)){s.cancelled=!0;break}let t=performance.now(),n=q.next_chunk();if(n===void 0)break;for(s.tokens+=n,s.promptMs+=performance.now()-t;;){if(X.has(e)){s.cancelled=!0;break outer}let t=performance.now(),n=await q.generation_step();if(n===void 0)break;let r=Math.max(1,Math.round(n.length/He));c.add(performance.now()-t,r),s.frames+=r,s.samples+=n.length,s.firstAudioMs??=performance.now()-o,Z({type:`chunk`,id:e,pcm:n},[n.buffer]),await Ge()}}}finally{try{q.stop_generation()}catch{}X.delete(e)}return c.finish(),s.totalMs=performance.now()-o,s}let $=null;const lt=/* @__PURE__ */ new Map;let ut=0;async function dt(e,t){J=t;let{model:n,quant:r}=t,i=t=>n=>Z({type:`progress`,id:e,file:t,...n}),{wasm:a,threads:o}=await Je(t),s=await Q(n.config,i(`config`));if(`trunk`in $e(s.bytes)&&!n.encoder?.[r])throw Error(`this is a Graphon export: set model.encoder.${r}, the URL of its encoder's weights (gemimi)`);let c={tokenizer:n.tokenizer,weights:n.weights[r],encoder:n.encoder?.[r]},l=Object.keys(c).filter(e=>c[e]),u=[s,...await Promise.all(l.map(e=>Q(c[e],i(e))))],[d,f,p,m]=u.map(e=>e.bytes);$=a.Transcriber.load(d,f,p,m,r);for(let e of u)e.keep();return{sampleRate:$.sample_rate(),delay:$.delay(),inactivityWindows:[...$.inactivity_windows()],threads:o}}function ft(e){let t=lt.get(e);if(!t)throw Error(`this session is closed`);return t}const pt=(e,t)=>({words:t,inactivity:[...e.inactivity()]});async function mt(e,t){if(t.type===`stt_init`)return dt(e,t.options);if(!$)throw Error(`no speech-to-text model is loaded`);switch(t.type){case`stt_session`:{let e=ut++;return lt.set(e,$.session(t.sampleRate)),e}case`stt_push`:{let e=ft(t.session);return pt(e,e.push(t.pcm))}case`stt_flush`:{let e=ft(t.session);return pt(e,e.flush())}case`stt_close`:lt.get(t.session)?.free(),lt.delete(t.session);return;default:throw Error(`unknown message type '${t.type}'`)}}self.onmessage=async({data:e})=>{let{type:t,id:n}=e;if(t===`cancel`)X.add(n);else try{let r;if(t===`init`)r=await Ze(n,e.options);else if(t===`add_voice`)r=await nt(e.name,e.source);else if(t===`generate`)r=await it(n,e);else if(t.startsWith(`stt_`))r=await mt(n,e);else throw Error(`unknown message type '${t}'`);Z({type:`result`,id:n,value:r})}catch(e){Z({type:`error`,id:n,message:e instanceof Error?e.message:String(e)})}};