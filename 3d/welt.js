// Reise durchs Weltall: Jedes Level ist ein Ziel. Ein einziger Shader zeichnet Planeten, Sterne, Flug und das Schwarze Loch,
// ganz ohne Bilddateien. Läuft auf einer eigenen kleinen Zeichenfläche und gibt sie frei, sobald das Fenster zugeht.
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R, C; uniform float T, D, W, P, S, A, F; uniform int K; uniform sampler2D L;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
// Krater: Abstand zum nächsten Zellpunkt, innen Mulde, außen heller Rand
float crater(vec3 p){vec3 i=floor(p),f=fract(p);float o=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),c=i+g;float k=h3(c+3.3);if(k<.45)continue;vec3 q=g+vec3(h3(c),h3(c+7.1),h3(c+13.7))-f;float r=.18+.34*h3(c+21.),d=length(q)/r;o+=(smoothstep(.75,1.,d)*smoothstep(1.35,1.,d)*.9-smoothstep(.95,.35,d)*.55)*r*1.7;}return o;}
// Risse: schmale Linien dort, wo das Rauschen durch die Mitte geht
float crack(vec3 p,float w){return smoothstep(w,0.,abs(fbm(p)-.485));}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
vec3 bands(vec3 q,vec3 a,vec3 b,vec3 c,float n,float t){float w=fbm(vec3(q.xz*2.2,q.y*7.))-.48,y=q.y+w*t,k=.5+.5*sin(y*n+1.6*sin(y*n*.43)),m=fbm(vec3(q.x*2.,y*22.,q.z*2.));return mix(mix(a,b,smoothstep(.25,.8,k)),c,smoothstep(.45,.75,m)*.6);}
// Höhe für das Relief der festen Oberflächen
float relief(vec3 q){if(K==2)return crater(q*2.1)*.5+crater(q*5.3)*.2+crater(q*12.)*.07+fbm(q*9.)*.1;if(K==3)return fbm(q*4.)*.9+crater(q*3.7)*.1;if(K==8)return fbm(q*5.)*.7+crater(q*5.)*.14;if(K==9)return fbm(q*5.)*1.1+crater(q*4.)*.1;if(K==10)return fbm(q*5.)*1.1;if(K==11)return fbm(q*4.)*.5-crack(q*2.6,.02)*.12;if(K==12)return fbm(q*6.)*.5;return 0.;}
float land(vec3 q){vec3 w=vec3(fbm(q*6.),fbm(q*6.+5.),fbm(q*6.+9.))-.48;q=normalize(q+w*.13);vec2 u=vec2(atan(q.x,-q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.1415927);return texture2D(L,u).r+(fbm(q*16.)-.48)*.35;}
// Farbe der Oberfläche; e = Eigenleuchten, g = Glanz
vec3 skin(vec3 q,float t,out vec3 e,out float g){e=vec3(0);g=0.;float n=fbm(q*3.),lat=abs(q.y);
 if(K==1){float l=smoothstep(.42,.52,land(q));vec3 sea=mix(vec3(.012,.05,.16),vec3(.02,.13,.3),n),dry=mix(vec3(.05,.15,.04),vec3(.42,.32,.17),smoothstep(.3,.62,n+.35*exp(-pow((lat-.4)*5.,2.))-.12));dry=mix(dry,vec3(.18,.2,.1),smoothstep(.6,.85,lat));vec3 c=mix(sea,dry,l);c=mix(c,vec3(.85,.9,.95),smoothstep(.9,.95,lat+.06*n));g=1.-l;
  float k=fbm(ry(t*.4)*q*vec3(3.,5.,3.)+fbm(q*5.)*1.2);return mix(c,vec3(.95),smoothstep(.5,.72,k)*.88);}
 if(K==2){float m=smoothstep(.42,.6,fbm(q*1.7+4.));return mix(vec3(.52,.51,.5),vec3(.2,.2,.215),m)*(.75+.5*fbm(q*14.));}
 if(K==3){vec3 c=mix(vec3(.6,.17,.055),vec3(.8,.32,.13),n);c=mix(c,vec3(.24,.11,.07),smoothstep(.5,.66,fbm(q*2.1+7.))*.85);return mix(c,vec3(.93,.92,.92),smoothstep(.9,.93,lat+(n-.5)*.09));}
 if(K==4){vec3 c=bands(q,vec3(.86,.77,.64),vec3(.56,.33,.2),vec3(.94,.89,.8),17.,.16);vec2 o=vec2(atan(q.x,-q.z)-.35,q.y+.36);float d=length(o*vec2(3.1,6.4));c=mix(c,mix(vec3(.62,.2,.1),vec3(.78,.4,.26),.5+.5*sin(d*9.+4.*n)),smoothstep(1.05,.8,d));return mix(c,vec3(.95,.88,.78),smoothstep(1.,1.12,d)*smoothstep(1.4,1.15,d)*.6);}
 if(K==5)return bands(q,vec3(.85,.74,.52),vec3(.7,.56,.36),vec3(.93,.85,.67),15.,.03);
 if(K==6)return mix(vec3(.42,.74,.79),vec3(.62,.87,.9),smoothstep(-.6,.9,q.y)+.12*(n-.5));
 if(K==7){vec3 c=bands(q,vec3(.08,.2,.62),vec3(.12,.32,.8),vec3(.18,.42,.9),9.,.14);vec2 o=vec2(atan(q.x,-q.z)+.2,q.y+.3);c=mix(c,vec3(.03,.08,.32),smoothstep(1.,.5,length(o*vec2(3.6,7.5))));return mix(c,vec3(.85,.92,1.),smoothstep(.6,.76,fbm(vec3(q.x*2.5,q.y*17.,q.z*2.5)+2.))*.75);}
 if(K==8){vec3 c=mix(vec3(.55,.42,.31),vec3(.78,.67,.54),n);c=mix(c,vec3(.24,.13,.08),smoothstep(.5,.62,fbm(q*2.+1.))*smoothstep(.35,-.1,q.y));vec2 o=vec2(atan(q.x,-q.z)-.05,asin(q.y)+.02)*2.1;o.y-=.45*sqrt(abs(o.x));float d=length(o)+.18*(n-.5);return mix(c,vec3(.93,.89,.82),smoothstep(.78,.66,d));}
 if(K==9){vec3 c=mix(vec3(.28,.08,.07),vec3(.52,.2,.13),n);float w=smoothstep(.5,.56,fbm(q*1.9+3.));g=w*.7;return mix(c,vec3(.03,.13,.17),w);}
 if(K==10){float k=fbm(q*2.4+vec3(0,t*.03,0)),z=crack(q*2.4+vec3(0,t*.03,0),.045),s=crack(q*6.,.02)*.5;e=(vec3(1.,.28,.03)*z+vec3(1.,.75,.25)*z*z*z+vec3(.9,.2,.02)*s)*(1.1+.3*sin(t*1.3+k*20.))*1.5;return vec3(.075,.06,.06)*(.6+n);}
 if(K==11){vec3 c=mix(vec3(.62,.8,.9),vec3(.92,.97,1.),smoothstep(.35,.6,n));c=mix(c,vec3(.13,.42,.62),crack(q*2.6,.022)*.9);g=.5;return mix(c,vec3(.25,.5,.68),crack(q*7.,.012)*.5);}
 if(K==12){float k=fbm(q*2.2);vec3 c=mix(vec3(.16,.05,.3),vec3(.42,.12,.5),n);float z=crack(q*3.1+2.,.03);e=vec3(.1,1.,.85)*z*(1.+.5*sin(t*1.1+k*30.))*.9;return c;}
 return vec3(.5);}
vec3 stars(vec2 u){vec3 c=vec3(0);for(int i=0;i<3;i++){float s=14.+float(i)*13.;vec2 p=u*s+float(i)*17.3,k=floor(p),f=fract(p)-.5;float h=h2(k);if(h>.8){vec2 o=(vec2(h2(k+3.1),h2(k+7.7))-.5)*.7;float d=length(f-o),b=(h-.8)*5.;c+=mix(vec3(1.,.85,.7),vec3(.7,.82,1.),h2(k+1.))*smoothstep(.09*b+.03,0.,d)*(.35+.65*b)*(.8+.2*sin(T*1.7+h*90.));}}
 float n=fbm(vec3(u*1.6,2.)),m=fbm(vec3(u*3.1,8.));return c+(vec3(.1,.05,.17)*smoothstep(.4,.8,n)+vec3(.02,.07,.13)*smoothstep(.42,.8,m))*.34;}
vec3 warp(vec2 u){float r=length(u),a=atan(u.y,u.x)/6.2831853;vec3 c=vec3(0);for(int i=0;i<4;i++){float n=70.+44.*float(i),x=a*n+float(i)*.31,id=floor(x),h=h1(id+float(i)*91.),z=fract(h1(id*1.7+float(i)*13.)+P*(.55+.6*h)),q=z*z*1.5,l=(.02+W*.55)*z+.004;
  c+=mix(vec3(.6,.78,1.),vec3(1.,.72,.5),h1(id+5.))*smoothstep(q-l,q,r)*smoothstep(q+.025*z+.004,q,r)*smoothstep(.5/(1.+r*4.5),.06/(1.+r*4.5),abs(fract(x)-.5))*(.3+z);}return c*min(1.,W*2.)+vec3(.25,.4,.8)*W*W*.35*exp(-r*r*14.);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*.8)-C;float al=0.;vec3 c=A>.5?vec3(0):stars((u+C)*(1.-.3*W))*(1.-.85*W);
 vec3 o=vec3(0,0,-D),d=normalize(vec3(u,2.)),s=normalize(vec3(-.62,.5,-.62));
 if(K==15){ // Schwarzes Loch: Lichtstrahlen werden gebogen, dadurch wölbt sich die Scheibe über den Schatten
  mat3 m=rx(-.15)*rz(.16);float k=D/1.;vec3 p=m*vec3(0,0,-k*2.7),v=m*d,hh=cross(p,v);float h=dot(hh,hh);vec3 g=vec3(0);float tr=1.,mn=99.;p+=v*max(0.,length(p)-15.);
  for(int i=0;i<150;i++){float r=length(p);if(r<1.||r>16.)break;mn=min(mn,r);float st=max(.045,.085*(r-.6));vec3 a=-1.5*h*p/pow(r,5.),q=p+v*st;v+=a*st;
   if(p.y*q.y<0.){vec3 z=mix(p,q,p.y/(p.y-q.y));float rr=length(z.xz);if(rr>2.5&&rr<7.4){float w=atan(z.z,z.x)-T*2.6/pow(rr,1.5)*3.,x=(rr-2.5)/4.9,b=.35+1.15*fbm(vec3(cos(w)*2.,sin(w)*2.,rr*3.3)),dop=1.+.38*dot(normalize(vec3(-z.z,0,z.x)),normalize(v));b*=smoothstep(0.,.07,x)*pow(1.-x,1.5)*dop*dop;g+=tr*mix(vec3(1.,.86,.66),vec3(1.,.33,.07),smoothstep(0.,.6,x))*b*1.5;tr*=1.-clamp(b*.75,0.,.9);}}p=q;}
  if(length(p)<1.05)c=vec3(0);else c*=tr;c=c*tr+g;al=clamp(max(max(g.r,g.g),1.-smoothstep(1.4,2.6,mn)),0.,1.);}
 else{mat3 tl=rz(K==6?1.35:K==5?.42:.36)*rx(K==5?-.36:K==6?-.3:-.16);float b=dot(o,d),q=b*b-dot(o,o)+1.,md=sqrt(max(0.,dot(o,o)-b*b)),px=2.4*D/(2.*min(R.x,R.y*.8));
  bool sun=K==13||K==14;vec3 at=K==1?vec3(.25,.55,1.):K==3?vec3(.85,.45,.28):K==4?vec3(.8,.62,.45):K==5?vec3(.85,.72,.48):K==6?vec3(.45,.85,.95):K==7?vec3(.2,.45,1.):K==9?vec3(.9,.3,.2):K==10?vec3(1.,.3,.08):K==11?vec3(.5,.8,1.):K==12?vec3(.65,.3,1.):vec3(.0);
  float cov=smoothstep(1.+px,1.-px,md);
  if(sun){vec3 h1c=K==13?vec3(1.,.42,.1):vec3(.35,.6,1.);float ang=atan(u.y,u.x),fl=fbm(vec3(cos(ang)*2.,sin(ang)*2.,T*.15)+3.),x=max(0.,md-1.),gl=exp(-x*(5.5-4.*fl))*.95+.22*exp(-x*1.3);c+=h1c*gl*.8*(1.-cov);al=max(al,gl);}
  else{float lit=dot(normalize(o+d*(-b)),s),x=max(0.,md-1.),gl=exp(-x*17.)*smoothstep(-.55,.6,lit);c+=at*gl*.85;al=max(al,gl*.8);}
  float hit=-1.;
  if(cov>0.){float t=-b-sqrt(max(0.,q));hit=t;vec3 n=normalize(o+d*t),z=ry(S)*(tl*n);
   if(sun){float a=fbm(z*5.+vec3(0,0,T*.12)),bb=fbm(z*13.-vec3(T*.2,0,0)),m=max(0.,-dot(n,d));vec3 hot=K==13?mix(vec3(.9,.16,.02),vec3(1.,.8,.35),smoothstep(.3,.68,a*.65+bb*.4)):mix(vec3(.12,.35,1.),vec3(.85,.95,1.),smoothstep(.3,.66,a*.65+bb*.4));c=mix(c,hot*(.3+.62*pow(m,.6))+.1*pow(1.-m,3.),cov);}
   else{vec3 e;float g;vec3 k=skin(z,T,e,g),nn=n;
    if(K==2||K==3||K>=8){float ep=.012,r0=relief(z);vec3 gr=vec3(relief(z+vec3(ep,0,0)),relief(z+vec3(0,ep,0)),relief(z+vec3(0,0,ep)))-r0;gr=(gr*ry(S))*tl/ep;nn=normalize(n-.17*(gr-n*dot(gr,n)));}
    float l=max(0.,dot(nn,s)),soft=smoothstep(-.12,.25,dot(n,s)),rim=pow(1.-max(0.,-dot(n,d)),3.);
    if(K==5){vec3 sn=tl*s,pn=tl*n;float tt=-pn.y/sn.y;vec3 rp=pn+sn*tt;float rr=length(rp);if(tt>0.&&rr>1.3&&rr<2.25)l*=.42;}
    vec3 col=k*(l*soft*1.02+.012)+e+at*rim*soft*.75;col+=g*vec3(1.,.9,.75)*pow(max(0.,dot(reflect(d,n),s)),26.)*.8;c=mix(c,col,cov);}
   al=max(al,cov);}
  if(K==5||K==6){vec3 ro=tl*o,rd=tl*d;float t=-ro.y/rd.y;vec3 p=ro+rd*t;float r=length(p.xz);if(t>0.&&(cov<.5||t<hit)){float a;vec3 rc;
    if(K==5){float x=(r-1.28)/.98;a=smoothstep(0.,.03,x)*smoothstep(1.,.97,x)*(.45+.55*n3(vec3(r*34.,1.,1.)))*(.55+.45*smoothstep(.12,.35,x));a*=1.-.93*smoothstep(.018,.0,abs(x-.7)-.028);rc=mix(vec3(.62,.52,.38),vec3(.93,.84,.68),n3(vec3(r*19.,4.,2.)));}
    else{a=(smoothstep(.05,.01,abs(r-1.95))+.4*smoothstep(.04,.01,abs(r-1.75)))*.5;rc=vec3(.7,.85,.9);}
    vec3 sn=tl*s;float bs=dot(p,sn);float sh=bs<0.&&length(p-sn*bs)<1.?.1:1.;c=mix(c,rc*sh*1.05,a);al=max(al,a*(K==5?1.:.8));}}
 }
 if(A<.5&&W>.001)c+=warp(u);c+=vec3(.75,.86,1.)*F;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./1.9));c+=(h2(gl_FragCoord.xy)-.5)/200.;
 gl_FragColor=A>.5?vec4(c*al,al):vec4(c,1.);}`;
// Grobe Landkarte der Erde: je fünf Breitengrade die Längen mit Land, von Nord nach Süd. Die Küsten macht der Shader rau
const EARTH = ['', '-95 -62 -60 -20 15 27', '-120 -75 -70 -18 12 25 60 68 95 108', '-125 -75 -57 -22 53 60 75 145', '-167 -62 -53 -25 13 180', '-165 -93 -78 -65 -52 -42 -22 -14 6 18 22 178', '-160 -150 -135 -93 -78 -62 -6 -2 6 15 22 137 156 163', '-130 -82 -79 -56 -10 -6 -4 1 5 140 156 160', '-124 -60 -2 142', '-124 -70 -9 3 8 15 16 28 37 50 54 130 140 145', '-122 -76 -9 0 21 24 27 50 54 120 126 129 136 141', '-118 -81 -9 11 13 48 50 121 130 134', '-114 -111 -110 -97 -82 -80 -13 34 35 50 52 120', '-106 -98 -84 -76 -17 37 39 58 69 113 120 122', '-104 -88 -74 -69 -17 39 42 53 73 84 94 108 120 122', '-92 -84 -17 47 75 80 98 100 103 109 122 125', '-84 -55 -13 49 80 82 99 102 123 126', '-78 -51 9 46 97 102 110 118 120 123', '-80 -42 9 41 101 106 110 116 120 122 132 144', '-80 -35 12 39 106 114 138 148', '-77 -38 13 40 48 50 130 136 141 144', '-73 -39 12 38 44 50 123 146', '-70 -41 14 35 44 47 114 151', '-71 -48 15 32 114 153', '-72 -52 18 29 116 121 134 151', '-73 -57 140 150 174 178', '-74 -63 145 148 170 174', '-75 -66 167 169', '-74 -68', '', '', '-64 -58 45 160', '-180 180', '-180 180', '-180 180', '-180 180'];
// Abstand der Kamera, damit jedes Ziel gut im Bild sitzt; Planeten mit Ringen brauchen mehr Platz
const FAR = { 5: 10.6, 6: 8.4, 13: 7.4, 14: 7.4, 15: 11.6 }, dist = n => FAR[n] || 5.7;
export const LAST = 15;

export function welt(canvas, o = {}) {
  const gl = canvas.getContext('webgl', { alpha: !!o.alpha, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!o.alpha }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (o.log) console.log(gl.getProgramInfoLog(pr), gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1])); return null; } gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  { const m = document.createElement('canvas'); m.width = 512; m.height = 64; const x = m.getContext('2d'); x.fillRect(0, 0, 512, 64); x.fillStyle = '#fff'; EARTH.forEach((r, i) => { const v = r.split(' ').map(Number); for (let k = 0; k + 1 < v.length; k += 2) x.fillRect((v[k] + 180) / 360 * 512, i / 36 * 64, (v[k + 1] - v[k]) / 360 * 512, 64 / 36 + .5); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  const U = {}; for (const k of 'RCTDWPSAFK') U[k] = gl.getUniformLocation(pr, k);
  let sharp = Math.min(devicePixelRatio || 1, 2) * (o.sharp || .85), n = 1, turn = 0, vel = 0, phase = 0, clock = 0, trip = null, slow = 0, frames = 0;
  const draw = (k, d, w, f, cy) => { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform2f(U.C, 0, cy); gl.uniform1i(U.K, Math.min(k, LAST)); for (const [a, v] of [['T', clock], ['D', d], ['W', w], ['P', phase], ['S', turn + clock * .1 + (k == 1 ? 4.5 : 0)], ['A', o.alpha ? 1 : 0], ['F', f]]) gl.uniform1f(U[a], v); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const api = {
    y: 0, show(k) { n = k; trip = null; return api; }, push(d) { vel = d; turn -= d; },
    // Flug: altes Ziel bleibt zurück, Sterne ziehen vorbei, das neue Ziel rast heran
    fly(a, b) { n = b; trip = { a, t: 0 }; return api; },
    // Einzelbild, zum Beispiel für die kleinen Bilder der Übersicht
    still(k, d, time = 3) { clock = time; draw(k, d || dist(k), 0, 0, api.y); },
    step(dt) { const w = Math.round(canvas.clientWidth * sharp), h = Math.round(canvas.clientHeight * sharp); if (!w || !h) return; if (canvas.width != w || canvas.height != h) { canvas.width = w; canvas.height = h; }
      clock += dt; vel *= Math.exp(-dt * 3); turn -= vel; if (!trip) return draw(n, dist(n), 0, 0, api.y);
      const t = trip.t += dt, s = (a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, W = s(.5, 1.5) * (1 - s(2.5, 3.1)); phase += dt * (.15 + 2.1 * W);
      if (t < 2.45) draw(trip.a, dist(trip.a) * (1 + 90 * s(.35, 2.2) ** 2.4), W, .42 * s(2.25, 2.45), api.y); else { const k = Math.min(1, (t - 2.45) / 1.5), e = (1 - k) ** 4; draw(n, dist(n) * (1 + 26 * e), W, .42 * (1 - s(2.45, 2.85)), api.y); if (t > 4.2) trip = null; } },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
  if (!o.alpha) { let last = 0; const go = q => { if (!canvas.isConnected) return api.end(); requestAnimationFrame(go); if (document.hidden) { last = 0; return; } const dt = last ? Math.min(trip ? .2 : .05, (q - last) / 1000) : .016, raw = last ? q - last : 16; last = q; api.step(o.calm && frames ? 0 : dt); frames++; slow = raw > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && sharp > .7) { sharp *= .8; slow = 0; } }; requestAnimationFrame(go); }
  return api;
}
