/* WebGL 1 viewer. A 36 mm gate matches the film camera. The CPU renderer supplies the turntable fallback. */
function HabiOptics(canvas,atlas) {
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,premultipliedAlpha:true,powerPreference:'low-power'});
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)return null;
 const program=gl.createProgram();
 function link(type,source){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 link(gl.VERTEX_SHADER,[
 'attribute vec3 pos,norm; attribute vec2 data;',
 'uniform vec3 right,up,eye,axis,centre; uniform float focal;',
 'varying highp vec3 n,p; varying highp vec2 id;',
 'void main(){',
 ' vec3 shift=data.y<2.5?vec3(-8.,14.,21.):vec3(8.,-14.,0.);',
 ' p=pos+shift; n=norm; id=data;',
 ' vec3 v=p-centre; float d=dot(eye-p,axis);',
 ' gl_Position=vec4(vec2(dot(v,right),dot(v,up)/.58)*focal/18., 1.04*d-42.,d);',
 '}'].join('\n'));
 link(gl.FRAGMENT_SHADER,[
 'precision highp float; varying vec3 n,p; varying vec2 id;',
 'uniform vec3 eye; uniform float gain; uniform sampler2D atlas;',
 'float g(float x){return exp(-x*x);}float sat(float x){return clamp(x,0.,1.);}',
 'void main(){',
 ' float m=floor(id.x+.5),metal=.2,gloss=.47;vec3 c=vec3(24.,28.,35.);',
 ' if(m==1.)c=vec3(26.,34.,40.);',
 ' if(m==2.){c=vec3(185.,138.,70.);metal=.75;gloss=.36;}',
 ' if(m==3.){c=vec3(40.,42.,47.);metal=.12;gloss=.35;}',
 ' if(m==4.){c=vec3(214.,148.,57.);metal=.97;gloss=.89;}',
 ' if(m==5.){c=vec3(179.,187.,195.);metal=.93;gloss=.93;}',
 ' if(m==6.){c=vec3(88.,96.,105.);metal=.75;gloss=.59;}',
 ' if(m==7.)c=vec3(15.,19.,24.);',
 ' if(m==8.)c=vec3(28.,31.,36.);',

 ' if(m==9.){c=vec3(56.,62.,68.);metal=.71;gloss=.7;}',
 ' if(m==10.){c=vec3(209.,212.,213.);metal=.72;gloss=.69;}',
 ' if(m==14.){c=vec3(239.,78.,12.);metal=.61;gloss=.66;}',
 ' vec3 N=normalize(n);float layer=floor(id.y+.5);vec3 P=p-(layer==2.?vec3(-8.,14.,21.):vec3(8.,-14.,0.));',
 ' vec3 silk=texture2D(atlas,vec2(P.x/136.+.5,((36.-P.z)/34.+layer)*.25)).rgb;',
 ' if(m==10.&&N.y<-.95)c=silk*255.;',
 ' if(m==10.&&c.g<86.){metal=.09;gloss=.28;}',
 ' vec3 D=normalize(p-eye),R=reflect(D,N);',
 ' float edge=pow(1.-sat(-dot(D,N)),4.);',
 ' float x=R.x+.0014*p.x,y=R.y,z=R.z,s=1.1-gloss,q=x+.32*y-.09;',
 ' vec3 ice=vec3(.78,.9,1.08),warm=vec3(1.15,.67,.31);',
 ' q=x+.38*z-.16;',
 ' vec3 spec=ice*(.48*g(q/(.14+.55*s))+1.25*g((x+.796+.25*y)/(.07+.18*s))+.76*g((z-.86-.27*y)/(.022+.23*s)))+(.06+.62*g((q+.23)/(.022+.055*s))+.3*g((y-.87-.3*z)/(.12+.23*s)))+warm*(1.43*g((x-.77-.21*y)/(.04+.16*s))+.55*g((z-.03-.1*y)/(.028+.12*s)));',
 ' vec3 amb=ice*(.32+.25*sat(dot(N,vec3(-.41,-.84,.36)))+.21*sat(N.z))+.23+warm*.13*sat(dot(N,vec3(.67,-.34,.64)));',
 ' vec3 color=(c*amb*(1.-.38*metal)+(c*metal*.76+9.+23.*edge)*spec)*.87+c*.23+ice*4.;',
 ' if(m==4.)color=color*vec3(1.24,1.02,.65)+vec3(12,6,0);',
 ' if(m==10.)color+=c*.16;',
 ' if(m==14.)color+=vec3(55,14,2);',
 ' if(m==3.)color*=vec3(.58,.59,.65);',
 ' color+=ice*12.*edge;',
 ' color=min(color,vec3(213.))+42.*max(color-213.,vec3(0.))/max(color-171.,vec3(42.));',
 ' gl_FragColor=vec4(color*gain/255.,1.);',
 '}'].join('\n'));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const chunks=HabiModel(0).slice(2,4),len=chunks.reduce((n,v)=>n+v.byteLength,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,len,gl.STATIC_DRAW);
 let offset=0;
 for(const arr of chunks){if(arr.length)gl.bufferSubData(gl.ARRAY_BUFFER,offset,arr);offset+=arr.byteLength}
 for(const [name,size,start] of [['pos',3,0],['norm',3,12],['data',2,24]]){
  const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,start);
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 if(gl.getError()!==gl.NO_ERROR)return null;
 const u={};
 for(const k of ['right','up','eye','centre','axis','focal','gain'])u[k]=gl.getUniformLocation(program,k);
 return degrees=>{
  if(gl.isContextLost())return false;
  const w=Math.ceil(Math.min(1900,canvas.clientWidth*Math.min(2.5,window.devicePixelRatio||1)));
  if(!w)return false;
  if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*.58)}
  gl.viewport(0,0,canvas.width,canvas.height);
  const a=(degrees-24)*Math.PI/180,b=21*Math.PI/180;
  const x=Math.sin(a),y=Math.cos(a),s=Math.sin(b),c=Math.cos(b),f=76;
  const centre=[0,0,25],axis=[x*c,-y*c,s];
  const span=186+50*Math.max(0,(Math.abs(x)-.42)/.58);
  gl.uniform3f(u.right,y,x,0);gl.uniform3f(u.up,-x*s,y*s,c);
  gl.uniform3fv(u.centre,centre);gl.uniform3fv(u.axis,axis);
  gl.uniform3fv(u.eye,axis.map((v,i)=>centre[i]+v*span*f/36));
  gl.uniform1f(u.focal,f);gl.uniform1f(u.gain,1.04);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,len/32);
  return gl.getError()===gl.NO_ERROR;
 };
}
