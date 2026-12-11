/* GradeHub · escena 3D del Wrapped de la landing (generado; fuente en la PR #1686). Incluye three.js r187 (MIT, Copyright 2010-2026 three.js authors) y el modelo generic-hand de WebXR Input Profiles (MIT, Copyright 2019 Amazon.com, Inc. or its affiliates). */
var Ch=0,fl=1,Ih=2;var fr=1,Ph=2,Ms=3,Cn=0,Ot=1,Ft=2,Oi=0,Ss=1,pl=2,ml=3,gl=4,Lh=5;var Fi=100,Nh=101,Dh=102,Uh=103,Oh=104,Fh=200,Bh=201,zh=202,kh=203,_l=204,xl=205,Gh=206,Hh=207,Vh=208,Wh=209,Xh=210,qh=211,Yh=212,Zh=213,Kh=214,aa=0,oa=1,la=2,ss=3,ca=4,ha=5,ua=6,da=7,Ia=0,Jh=1,$h=2,In=0,yl=1,vl=2,Ml=3,Sl=4,bl=5,Tl=6,Al=7,tl="attached",jh="detached",wl=300,Bi=301,bs=302,Pa=303,La=304,Tn=1e3,ln=1001,rs=1002,xt=1003,Na=1004;var zi=1005;var St=1006,Ts=1007;var dn=1008;var en=1009,El=1010,Rl=1011,As=1012,Da=1013,vn=1014,an=1015,Mn=1016,Ua=1017,Oa=1018,ki=1020,Cl=35902,Il=35899,Pl=1021,Ll=1022,fn=1023,Wn=1026,jn=1027,Fa=1028,Ba=1029,fi=1030,za=1031;var ka=1033,pr=33776,mr=33777,gr=33778,_r=33779,Ga=35840,Ha=35841,Va=35842,Wa=35843,Xa=36196,qa=37492,Ya=37496,Za=37488,Ka=37489,xr=37490,Ja=37491,$a=37808,ja=37809,Qa=37810,eo=37811,to=37812,no=37813,io=37814,so=37815,ro=37816,ao=37817,oo=37818,lo=37819,co=37820,ho=37821,uo=36492,fo=36494,po=36495,mo=36283,go=36284,yr=36285,_o=36286;var bi=2300,Ti=2301,sa=2302,nl=2303,il=2400,sl=2401,rl=2402,Qh=2500;var Nl=0,vr=1,ws=2,eu=3200;var Mr=0,tu=1,Qn="",_t="srgb",Zt="srgb-linear",Ws="linear",it="srgb";var ra=7680;var nu=519,iu=512,su=513,ru=514,Dl=515,au=516,ou=517,Ul=518,Ol=519,Fl=35044;var Sr="300 es",cn=2e3,as=2001;function cd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function hd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function os(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function lu(){let i=os("canvas");return i.style.display="block",i}var Vc={},ls=null;function Xs(...i){let e="THREE."+i.shift();ls?ls("log",e,...i):console.log(e,...i)}function cu(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ce(...i){i=cu(i);let e="THREE."+i.shift();if(ls)ls("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Be(...i){i=cu(i);let e="THREE."+i.shift();if(ls)ls("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Si(...i){let e=i.join(" ");e in Vc||(Vc[e]=!0,Ce(...i))}function hu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var uu={[aa]:aa,[la]:ua,[ca]:ca,[ss]:ha,[oa]:oa,[ua]:la,[da]:da,[ha]:ss},An=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wc=1234567,Hs=Math.PI/180,Ai=180/Math.PI;function Pn(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]).toLowerCase()}function Ke(i,e,t){return Math.max(e,Math.min(t,i))}function Bl(i,e){return(i%e+e)%e}function ud(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function dd(i,e,t){return i!==e?(t-i)/(e-i):0}function Vs(i,e,t){return(1-t)*i+t*e}function fd(i,e,t,n){return Vs(i,e,1-Math.exp(-t*n))}function pd(i,e=1){return e-Math.abs(Bl(i,e*2)-e)}function md(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function gd(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function _d(i,e){return i+Math.floor(Math.random()*(e-i+1))}function xd(i,e){return i+Math.random()*(e-i)}function yd(i){return i*(.5-Math.random())}function vd(i){i!==void 0&&(Wc=i);let e=Wc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Md(i){return i*Hs}function Sd(i){return i*Ai}function bd(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Td(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function zl(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ad(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*f,o*h,o*c);break;default:Ce("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function xo(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function kl(i,e){if(e.constructor===Float32Array)return i;let t=xo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Gl(i,e){if(e.constructor===Float32Array)return i;let t=xo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var yo={DEG2RAD:Hs,RAD2DEG:Ai,generateUUID:Pn,clamp:Ke,euclideanModulo:Bl,mapLinear:ud,inverseLerp:dd,lerp:Vs,damp:fd,pingpong:pd,smoothstep:md,smootherstep:gd,randInt:_d,randFloat:xd,randFloatSpread:yd,seededRandom:vd,degToRad:Md,radToDeg:Sd,isPowerOfTwo:bd,ceilPowerOfTwo:Td,floorPowerOfTwo:zl,setQuaternionFromProperEuler:Ad,normalize:Gl,denormalize:kl},He=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},bt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],y=r[a+3];if(u!==y||l!==d||c!==f||h!==g){let m=l*d+c*f+h*g+u*y;m<0&&(d=-d,f=-f,g=-g,y=-y,m=-m);let p=1-o;if(m<.9995){let b=Math.acos(m),T=Math.sin(b);p=Math.sin(p*b)/T,o=Math.sin(o*b)/T,l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+y*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+y*o;let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*f-c*d,e[t+1]=l*g+h*d+c*u-o*f,e[t+2]=c*g+h*f+o*d-l*u,e[t+3]=h*g-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:Ce("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Po.copy(this).projectOnVector(e),this.sub(Po)}reflect(e){return this.sub(Po.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Po=new D,Xc=new bt,ke=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],y=s[0],m=s[3],p=s[6],b=s[1],T=s[4],M=s[7],E=s[2],w=s[5],_=s[8];return r[0]=a*y+o*b+l*E,r[3]=a*m+o*T+l*w,r[6]=a*p+o*M+l*_,r[1]=c*y+h*b+u*E,r[4]=c*m+h*T+u*w,r[7]=c*p+h*M+u*_,r[2]=d*y+f*b+g*E,r[5]=d*m+f*T+g*w,r[8]=d*p+f*M+g*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=t*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return e[0]=u*y,e[1]=(s*c-h*n)*y,e[2]=(o*n-s*a)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Si("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Lo.makeScale(e,t)),this}rotate(e){return Si("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Lo.makeRotation(-e)),this}translate(e,t){return Si("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Lo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Lo=new ke,qc=new ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Yc=new ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function wd(){let i={enabled:!0,workingColorSpace:Zt,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===it&&(s.r=Vn(s.r),s.g=Vn(s.g),s.b=Vn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===it&&(s.r=is(s.r),s.g=is(s.g),s.b=is(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qn?Ws:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Zt]:{primaries:e,whitePoint:n,transfer:Ws,toXYZ:qc,fromXYZ:Yc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_t},outputColorSpaceConfig:{drawingBufferColorSpace:_t}},[_t]:{primaries:e,whitePoint:n,transfer:it,toXYZ:qc,fromXYZ:Yc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_t}}}),i}var Ye=wd();function Vn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function is(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Vi,fa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Vi===void 0&&(Vi=os("canvas")),Vi.width=e.width,Vi.height=e.height;let s=Vi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Vi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=os("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Vn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Vn(t[n]/255)*255):t[n]=Vn(t[n]);return{data:t,width:e.width,height:e.height}}else return Ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ed=0,cs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ed++}),this.uuid=Pn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(No(s[a].image)):r.push(No(s[a]))}else r=No(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function No(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?fa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ce("Texture: Unable to serialize Texture."),{})}var Rd=0,Do=new D,Tt=class i extends An{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ln,s=ln,r=St,a=dn,o=fn,l=en,c=i.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Rd++}),this.uuid=Pn(),this.name="",this.source=new cs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new He(0,0),this.repeat=new He(1,1),this.center=new He(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Do).x}get height(){return this.source.getSize(Do).y}get depth(){return this.source.getSize(Do).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ce(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ce(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==wl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Tn:e.x=e.x-Math.floor(e.x);break;case ln:e.x=e.x<0?0:1;break;case rs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Tn:e.y=e.y-Math.floor(e.y);break;case ln:e.y=e.y<0?0:1;break;case rs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=wl;Tt.DEFAULT_ANISOTROPY=1;var Qe=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let T=(c+1)/2,M=(f+1)/2,E=(p+1)/2,w=(h+d)/4,_=(u+y)/4,S=(g+m)/4;return T>M&&T>E?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=w/n,r=_/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=w/s,r=S/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=_/r,s=S/r),this.set(n,s,r,t),this}let b=Math.sqrt((m-g)*(m-g)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(u-y)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},pa=class extends An{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:St,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Qe(0,0,e,t),this.scissorTest=!1,this.viewport=new Qe(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Tt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:St,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new cs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},sn=class extends pa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},qs=class extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ma=class extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=xt,this.minFilter=xt,this.wrapR=ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ze=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,l,c,h,u,d,f,g,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,d,f,g,y,m)}set(e,t,n,s,r,a,o,l,c,h,u,d,f,g,y,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Wi.setFromMatrixColumn(e,0).length(),r=1/Wi.setFromMatrixColumn(e,1).length(),a=1/Wi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,g=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,g=c*h,y=c*u;t[0]=d+y*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=y+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,g=c*h,y=c*u;t[0]=d-y*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=y-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,g=o*h,y=o*u;t[0]=l*h,t[4]=g*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,g=o*l,y=o*c;t[0]=l*h,t[4]=y-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+g,t[10]=d-y*u}else if(e.order==="XZY"){let d=a*l,f=a*c,g=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Cd,e,Id)}lookAt(e,t,n){let s=this.elements;return tn.subVectors(e,t),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),ni.crossVectors(n,tn),ni.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),ni.crossVectors(n,tn)),ni.normalize(),Nr.crossVectors(tn,ni),s[0]=ni.x,s[4]=Nr.x,s[8]=tn.x,s[1]=ni.y,s[5]=Nr.y,s[9]=tn.y,s[2]=ni.z,s[6]=Nr.z,s[10]=tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],y=n[6],m=n[10],p=n[14],b=n[3],T=n[7],M=n[11],E=n[15],w=s[0],_=s[4],S=s[8],U=s[12],R=s[1],P=s[5],O=s[9],k=s[13],I=s[2],V=s[6],q=s[10],H=s[14],te=s[3],X=s[7],j=s[11],Q=s[15];return r[0]=a*w+o*R+l*I+c*te,r[4]=a*_+o*P+l*V+c*X,r[8]=a*S+o*O+l*q+c*j,r[12]=a*U+o*k+l*H+c*Q,r[1]=h*w+u*R+d*I+f*te,r[5]=h*_+u*P+d*V+f*X,r[9]=h*S+u*O+d*q+f*j,r[13]=h*U+u*k+d*H+f*Q,r[2]=g*w+y*R+m*I+p*te,r[6]=g*_+y*P+m*V+p*X,r[10]=g*S+y*O+m*q+p*j,r[14]=g*U+y*k+m*H+p*Q,r[3]=b*w+T*R+M*I+E*te,r[7]=b*_+T*P+M*V+E*X,r[11]=b*S+T*O+M*q+E*j,r[15]=b*U+T*k+M*H+E*Q,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],y=e[7],m=e[11],p=e[15],b=l*f-c*d,T=o*f-c*u,M=o*d-l*u,E=a*f-c*h,w=a*d-l*h,_=a*u-o*h;return t*(y*b-m*T+p*M)-n*(g*b-m*E+p*w)+s*(g*T-y*E+p*_)-r*(g*M-y*w+m*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],y=e[13],m=e[14],p=e[15],b=t*o-n*a,T=t*l-s*a,M=t*c-r*a,E=n*l-s*o,w=n*c-r*o,_=s*c-r*l,S=h*y-u*g,U=h*m-d*g,R=h*p-f*g,P=u*m-d*y,O=u*p-f*y,k=d*p-f*m,I=b*k-T*O+M*P+E*R-w*U+_*S;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/I;return e[0]=(o*k-l*O+c*P)*V,e[1]=(s*O-n*k-r*P)*V,e[2]=(y*_-m*w+p*E)*V,e[3]=(d*w-u*_-f*E)*V,e[4]=(l*R-a*k-c*U)*V,e[5]=(t*k-s*R+r*U)*V,e[6]=(m*M-g*_-p*T)*V,e[7]=(h*_-d*M+f*T)*V,e[8]=(a*O-o*R+c*S)*V,e[9]=(n*R-t*O-r*S)*V,e[10]=(g*w-y*M+p*b)*V,e[11]=(u*M-h*w-f*b)*V,e[12]=(o*U-a*P-l*S)*V,e[13]=(t*P-n*U+s*S)*V,e[14]=(y*T-g*E-m*b)*V,e[15]=(h*E-u*T+d*b)*V,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,y=a*h,m=a*u,p=o*u,b=l*c,T=l*h,M=l*u,E=n.x,w=n.y,_=n.z;return s[0]=(1-(y+p))*E,s[1]=(f+M)*E,s[2]=(g-T)*E,s[3]=0,s[4]=(f-M)*w,s[5]=(1-(d+p))*w,s[6]=(m+b)*w,s[7]=0,s[8]=(g+T)*_,s[9]=(m-b)*_,s[10]=(1-(d+y))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Wi.set(s[0],s[1],s[2]).length(),o=Wi.set(s[4],s[5],s[6]).length(),l=Wi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),gn.copy(this);let c=1/a,h=1/o,u=1/l;return gn.elements[0]*=c,gn.elements[1]*=c,gn.elements[2]*=c,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=u,gn.elements[9]*=u,gn.elements[10]*=u,t.setFromRotationMatrix(gn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=cn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),g,y;if(l)g=r/(a-r),y=a*r/(a-r);else if(o===cn)g=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===as)g=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=cn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),g,y;if(l)g=1/(a-r),y=a/(a-r);else if(o===cn)g=-2/(a-r),y=-(a+r)/(a-r);else if(o===as)g=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Wi=new D,gn=new ze,Cd=new D(0,0,0),Id=new D(1,1,1),ni=new D,Nr=new D,tn=new D,Zc=new ze,Kc=new bt,wn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ke(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Zc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Zc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Kc.setFromEuler(this),this.setFromQuaternion(Kc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wn.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Pd=0,Jc=new D,Xi=new bt,Fn=new ze,Dr=new D,Ns=new D,Ld=new D,Nd=new bt,$c=new D(1,0,0),jc=new D(0,1,0),Qc=new D(0,0,1),eh={type:"added"},Dd={type:"removed"},qi={type:"childadded",child:null},Uo={type:"childremoved",child:null},dt=class i extends An{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pd++}),this.uuid=Pn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new wn,n=new bt,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ze},normalMatrix:{value:new ke}}),this.matrix=new ze,this.matrixWorld=new ze,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Xi.setFromAxisAngle(e,t),this.quaternion.multiply(Xi),this}rotateOnWorldAxis(e,t){return Xi.setFromAxisAngle(e,t),this.quaternion.premultiply(Xi),this}rotateX(e){return this.rotateOnAxis($c,e)}rotateY(e){return this.rotateOnAxis(jc,e)}rotateZ(e){return this.rotateOnAxis(Qc,e)}translateOnAxis(e,t){return Jc.copy(e).applyQuaternion(this.quaternion),this.position.add(Jc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis($c,e)}translateY(e){return this.translateOnAxis(jc,e)}translateZ(e){return this.translateOnAxis(Qc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Dr.copy(e):Dr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(Ns,Dr,this.up):Fn.lookAt(Dr,Ns,this.up),this.quaternion.setFromRotationMatrix(Fn),s&&(Fn.extractRotation(s.matrixWorld),Xi.setFromRotationMatrix(Fn),this.quaternion.premultiply(Xi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Be("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(eh),qi.child=e,this.dispatchEvent(qi),qi.child=null):Be("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Dd),Uo.child=e,this.dispatchEvent(Uo),Uo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(eh),qi.child=e,this.dispatchEvent(qi),qi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,e,Ld),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,Nd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};dt.DEFAULT_UP=new D(0,1,0);dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ht=class extends dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ud={type:"move"},hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ht,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ht,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ht,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let m=t.getJointPose(y,n),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ud)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ht;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},du={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},Ur={h:0,s:0,l:0};function Oo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ne=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ye.workingColorSpace){if(e=Bl(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Oo(a,r,e+1/3),this.g=Oo(a,r,e),this.b=Oo(a,r,e-1/3)}return Ye.colorSpaceToWorking(this,s),this}setStyle(e,t=_t){function n(r){r!==void 0&&parseFloat(r)<1&&Ce("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ce("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ce("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_t){let n=du[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ce("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vn(e.r),this.g=Vn(e.g),this.b=Vn(e.b),this}copyLinearToSRGB(e){return this.r=is(e.r),this.g=is(e.g),this.b=is(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_t){return Ye.workingToColorSpace(Gt.copy(this),e),Math.round(Ke(Gt.r*255,0,255))*65536+Math.round(Ke(Gt.g*255,0,255))*256+Math.round(Ke(Gt.b*255,0,255))}getHexString(e=_t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.workingToColorSpace(Gt.copy(this),t);let n=Gt.r,s=Gt.g,r=Gt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ye.workingColorSpace){return Ye.workingToColorSpace(Gt.copy(this),t),e.r=Gt.r,e.g=Gt.g,e.b=Gt.b,e}getStyle(e=_t){Ye.workingToColorSpace(Gt.copy(this),e);let t=Gt.r,n=Gt.g,s=Gt.b;return e!==_t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ii),this.setHSL(ii.h+e,ii.s+t,ii.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ii),e.getHSL(Ur);let n=Vs(ii.h,Ur.h,t),s=Vs(ii.s,Ur.s,t),r=Vs(ii.l,Ur.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Gt=new Ne;Ne.NAMES=du;var wi=class extends dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_n=new D,Bn=new D,Fo=new D,zn=new D,Yi=new D,Zi=new D,th=new D,Bo=new D,zo=new D,ko=new D,Go=new Qe,Ho=new Qe,Vo=new Qe,li=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),_n.subVectors(e,t),s.cross(_n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){_n.subVectors(s,t),Bn.subVectors(n,t),Fo.subVectors(e,t);let a=_n.dot(_n),o=_n.dot(Bn),l=_n.dot(Fo),c=Bn.dot(Bn),h=Bn.dot(Fo),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,zn)===null?!1:zn.x>=0&&zn.y>=0&&zn.x+zn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,zn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,zn.x),l.addScaledVector(a,zn.y),l.addScaledVector(o,zn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Go.setScalar(0),Ho.setScalar(0),Vo.setScalar(0),Go.fromBufferAttribute(e,t),Ho.fromBufferAttribute(e,n),Vo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Go,r.x),a.addScaledVector(Ho,r.y),a.addScaledVector(Vo,r.z),a}static isFrontFacing(e,t,n,s){return _n.subVectors(n,t),Bn.subVectors(e,t),_n.cross(Bn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),_n.cross(Bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Yi.subVectors(s,n),Zi.subVectors(r,n),Bo.subVectors(e,n);let l=Yi.dot(Bo),c=Zi.dot(Bo);if(l<=0&&c<=0)return t.copy(n);zo.subVectors(e,s);let h=Yi.dot(zo),u=Zi.dot(zo);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(Yi,a);ko.subVectors(e,r);let f=Yi.dot(ko),g=Zi.dot(ko);if(g>=0&&f<=g)return t.copy(r);let y=f*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Zi,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return th.subVectors(r,s),o=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(th,o);let p=1/(m+y+d);return a=y*p,o=d*p,t.copy(n).addScaledVector(Yi,a).addScaledVector(Zi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rn=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,xn):xn.fromBufferAttribute(r,a),xn.applyMatrix4(e.matrixWorld),this.expandByPoint(xn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Or.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Or.copy(n.boundingBox)),Or.applyMatrix4(e.matrixWorld),this.union(Or)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xn),xn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ds),Fr.subVectors(this.max,Ds),Ki.subVectors(e.a,Ds),Ji.subVectors(e.b,Ds),$i.subVectors(e.c,Ds),si.subVectors(Ji,Ki),ri.subVectors($i,Ji),xi.subVectors(Ki,$i);let t=[0,-si.z,si.y,0,-ri.z,ri.y,0,-xi.z,xi.y,si.z,0,-si.x,ri.z,0,-ri.x,xi.z,0,-xi.x,-si.y,si.x,0,-ri.y,ri.x,0,-xi.y,xi.x,0];return!Wo(t,Ki,Ji,$i,Fr)||(t=[1,0,0,0,1,0,0,0,1],!Wo(t,Ki,Ji,$i,Fr))?!1:(Br.crossVectors(si,ri),t=[Br.x,Br.y,Br.z],Wo(t,Ki,Ji,$i,Fr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(kn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},kn=[new D,new D,new D,new D,new D,new D,new D,new D],xn=new D,Or=new rn,Ki=new D,Ji=new D,$i=new D,si=new D,ri=new D,xi=new D,Ds=new D,Fr=new D,Br=new D,yi=new D;function Wo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){yi.fromArray(i,r);let o=s.x*Math.abs(yi.x)+s.y*Math.abs(yi.y)+s.z*Math.abs(yi.z),l=e.dot(yi),c=t.dot(yi),h=n.dot(yi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var vt=new D,zr=new He,Od=0,Dt=class extends An{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Od++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Fl,this.updateRanges=[],this.gpuType=an,this.version=0,this._normalizationScale=e!==void 0?xo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)zr.fromBufferAttribute(this,t),zr.applyMatrix3(e),this.setXY(t,zr.x,zr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix3(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyMatrix4(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.applyNormalMatrix(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)vt.fromBufferAttribute(this,t),vt.transformDirection(e),this.setXYZ(t,vt.x,vt.y,vt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):kl(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Gl(e,this.array)}};var Zs=class extends Dt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ks=class extends Dt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var pt=class extends Dt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Fd=new rn,Us=new D,Xo=new D,$t=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Fd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Us.subVectors(e,this.center);let t=Us.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Us,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Xo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Us.copy(e.center).add(Xo)),this.expandByPoint(Us.copy(e.center).sub(Xo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Bd=0,on=new ze,qo=new dt,ji=new D,nn=new rn,Os=new rn,Lt=new D,Ut=class i extends An{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Bd++}),this.uuid=Pn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cd(e)?Ks:Zs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return on.makeRotationFromQuaternion(e),this.applyMatrix4(on),this}rotateX(e){return on.makeRotationX(e),this.applyMatrix4(on),this}rotateY(e){return on.makeRotationY(e),this.applyMatrix4(on),this}rotateZ(e){return on.makeRotationZ(e),this.applyMatrix4(on),this}translate(e,t,n){return on.makeTranslation(e,t,n),this.applyMatrix4(on),this}scale(e,t,n){return on.makeScale(e,t,n),this.applyMatrix4(on),this}lookAt(e){return qo.lookAt(e),qo.updateMatrix(),this.applyMatrix4(qo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ji).negate(),this.translate(ji.x,ji.y,ji.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];nn.setFromBufferAttribute(r),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,nn.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,nn.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(nn.min),this.boundingBox.expandByPoint(nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Be('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $t);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(nn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Os.setFromBufferAttribute(o),this.morphTargetsRelative?(Lt.addVectors(nn.min,Os.min),nn.expandByPoint(Lt),Lt.addVectors(nn.max,Os.max),nn.expandByPoint(Lt)):(nn.expandByPoint(Os.min),nn.expandByPoint(Os.max))}nn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Lt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Lt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Lt.fromBufferAttribute(o,c),l&&(ji.fromBufferAttribute(e,c),Lt.add(ji)),s=Math.max(s,n.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Be('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Be("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Dt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let U=0;U<n.count;U++)o[U]=new D,l[U]=new D;let h=new D,u=new D,d=new D,f=new He,g=new He,y=new He,m=new D,p=new D;function b(U,R,P){c[U]=c[R]=c[P]=1,h.fromBufferAttribute(n,U),u.fromBufferAttribute(n,R),d.fromBufferAttribute(n,P),f.fromBufferAttribute(r,U),g.fromBufferAttribute(r,R),y.fromBufferAttribute(r,P),u.sub(h),d.sub(h),g.sub(f),y.sub(f);let O=1/(g.x*y.y-y.x*g.y);isFinite(O)&&(m.copy(u).multiplyScalar(y.y).addScaledVector(d,-g.y).multiplyScalar(O),p.copy(d).multiplyScalar(g.x).addScaledVector(u,-y.x).multiplyScalar(O),o[U].add(m),o[R].add(m),o[P].add(m),l[U].add(p),l[R].add(p),l[P].add(p))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let U=0,R=T.length;U<R;++U){let P=T[U],O=P.start,k=P.count;for(let I=O,V=O+k;I<V;I+=3)b(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let M=new D,E=new D,w=new D,_=new D;function S(U){w.fromBufferAttribute(s,U),_.copy(w);let R=o[U];M.copy(R),M.sub(w.multiplyScalar(w.dot(R))).normalize(),E.crossVectors(_,R);let O=E.dot(l[U])<0?-1:1;a.setXYZW(U,M.x,M.y,M.z,O)}for(let U=0,R=n.count;U<R;++U)c[U]&&S(U);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Dt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){let g=e.getX(d+0),y=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Dt(d,h,u)}if(this.index===null)return Ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},us=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Fl,this.updateRanges=[],this.version=0,this.uuid=Pn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=nh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=nh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function nh(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Pn()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Yt=new D,ds=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?xo(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Xs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Dt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Xs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):kl(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Gl(e,this.data.array)}},Yo=new D,zd=new D,kd=new ke,yn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Yo.subVectors(n,t).cross(zd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Yo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||kd.getNormalMatrix(e),s=this.coplanarPoint(Yo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Gd=0,Kt=class extends An{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gd++}),this.uuid=Pn(),this.name="",this.type="Material",this.blending=Ss,this.side=Cn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_l,this.blendDst=xl,this.blendEquation=Fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ne(0,0,0),this.blendAlpha=0,this.depthFunc=ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ra,this.stencilZFail=ra,this.stencilZPass=ra,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ce(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ce(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ne().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new yn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new He().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new He().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Gn=new D,Zo=new D,kr=new D,Gr=new D,Ei=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Gn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gn.copy(this.origin).addScaledVector(this.direction,t),Gn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Zo.copy(e).add(t).multiplyScalar(.5),kr.copy(t).sub(e).normalize(),Gr.copy(this.origin).sub(Zo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(kr),o=Gr.dot(this.direction),l=-Gr.dot(kr),c=Gr.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Zo).addScaledVector(kr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Gn.subVectors(e.center,this.origin);let n=Gn.dot(this.direction),s=Gn.dot(Gn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Gn)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,g=t.x-a.x,y=t.y-a.y,m=t.z-a.z,p=n.x-a.x,b=n.y-a.y,T=n.z-a.z,M=Math.abs(l),E=Math.abs(c),w=Math.abs(h),_,S,U,R,P,O,k,I,V,q,H,te;if(M>=E&&M>=w?(U=l,O=u,V=g,te=p,l>=0?(_=c,S=h,R=d,P=f,k=y,I=m,q=b,H=T):(_=h,S=c,R=f,P=d,k=m,I=y,q=T,H=b)):E>=w?(U=c,O=d,V=y,te=b,c>=0?(_=h,S=l,R=f,P=u,k=m,I=g,q=T,H=p):(_=l,S=h,R=u,P=f,k=g,I=m,q=p,H=T)):(U=h,O=f,V=m,te=T,h>=0?(_=l,S=c,R=u,P=d,k=g,I=y,q=p,H=b):(_=c,S=l,R=d,P=u,k=y,I=g,q=b,H=p)),U===0)return null;let X=_/U,j=S/U,Q=1/U,Ae=R-X*O,ae=P-j*O,F=k-X*V,ee=I-j*V,se=q-X*te,_e=H-j*te,ie=se*ee-_e*F,Me=Ae*_e-ae*se,Ee=F*ae-ee*Ae;if(s){if(ie<0||Me<0||Ee<0)return null}else if((ie<0||Me<0||Ee<0)&&(ie>0||Me>0||Ee>0))return null;let re=ie+Me+Ee;if(re===0)return null;let Re=Q*(ie*O+Me*V+Ee*te);return(re>0?Re<0:Re>0)?null:this.at(Re/re,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},hn=class extends Kt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Ia,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ih=new ze,vi=new Ei,Hr=new $t,sh=new D,Vr=new D,Wr=new D,Xr=new D,Ko=new D,qr=new D,rh=new D,Yr=new D,tt=class extends dt{constructor(e=new Ut,t=new hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){qr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Ko.fromBufferAttribute(u,e),a?qr.addScaledVector(Ko,h):qr.addScaledVector(Ko.sub(t),h))}t.add(qr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Hr.copy(n.boundingSphere),Hr.applyMatrix4(r),vi.copy(e.ray).recast(e.near),!(Hr.containsPoint(vi.origin)===!1&&(vi.intersectSphere(Hr,sh)===null||vi.origin.distanceToSquared(sh)>(e.far-e.near)**2))&&(ih.copy(r).invert(),vi.copy(e.ray).applyMatrix4(ih),!(n.boundingBox!==null&&vi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,vi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],b=Math.max(m.start,f.start),T=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=b,E=T;M<E;M+=3){let w=o.getX(M),_=o.getX(M+1),S=o.getX(M+2);s=Zr(this,p,e,n,c,h,u,w,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let b=o.getX(m),T=o.getX(m+1),M=o.getX(m+2);s=Zr(this,a,e,n,c,h,u,b,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],b=Math.max(m.start,f.start),T=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=b,E=T;M<E;M+=3){let w=M,_=M+1,S=M+2;s=Zr(this,p,e,n,c,h,u,w,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let b=m,T=m+1,M=m+2;s=Zr(this,a,e,n,c,h,u,b,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Hd(i,e,t,n,s,r,a,o){let l;if(e.side===Ot?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Cn,o),l===null)return null;Yr.copy(o),Yr.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Yr);return c<t.near||c>t.far?null:{distance:c,point:Yr.clone(),object:i}}function Zr(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Vr),i.getVertexPosition(l,Wr),i.getVertexPosition(c,Xr);let h=Hd(i,e,t,n,Vr,Wr,Xr,rh);if(h){let u=new D;li.getBarycoord(rh,Vr,Wr,Xr,u),s&&(h.uv=li.getInterpolatedAttribute(s,o,l,c,u,new He)),r&&(h.uv1=li.getInterpolatedAttribute(r,o,l,c,u,new He)),a&&(h.normal=li.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new D,materialIndex:0};li.getNormal(Vr,Wr,Xr,d.normal),h.face=d,h.barycoord=u}return h}var Fs=new Qe,ah=new Qe,oh=new Qe,Vd=new Qe,lh=new ze,Kr=new D,Jo=new $t,ch=new ze,$o=new Ei,Js=class extends tt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=tl,this.bindMatrix=new ze,this.bindMatrixInverse=new ze,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new rn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Kr),this.boundingBox.expandByPoint(Kr)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new $t),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Kr),this.boundingSphere.expandByPoint(Kr)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Jo.copy(this.boundingSphere),Jo.applyMatrix4(s),e.ray.intersectsSphere(Jo)!==!1&&(ch.copy(s).invert(),$o.copy(e.ray).applyMatrix4(ch),!(this.boundingBox!==null&&$o.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,$o)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Qe,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===tl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===jh?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ce("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;ah.fromBufferAttribute(s.attributes.skinIndex,e),oh.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Fs.copy(t),t.set(0,0,0,0)):(Fs.set(t.x,t.y,t.z,1),t.set(0,0,0)),Fs.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=oh.getComponent(r);if(a!==0){let o=ah.getComponent(r);lh.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Vd.copy(Fs).applyMatrix4(lh),a)}}return t.isVector4&&(t.w=Fs.w),t.applyMatrix4(this.bindMatrixInverse)}},fs=class extends dt{constructor(){super(),this.isBone=!0,this.type="Bone"}},ps=class extends Tt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=xt,h=xt,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},hh=new ze,Wd=new ze,$s=class i{constructor(e=[],t=[]){this.uuid=Pn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ce("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new ze)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new ze;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Wd;hh.multiplyMatrices(o,t[r]),hh.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ps(t,e,e,fn,an);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(Ce("Skeleton: No bone found with UUID:",r),a=new fs),this.bones.push(a),this.boneInverses.push(new ze().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Xn=class extends Dt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Qi=new ze,uh=new ze,Jr=[],dh=new rn,Xd=new ze,Bs=new tt,zs=new $t,Ri=class extends tt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Xn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Xd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new rn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),dh.copy(e.boundingBox).applyMatrix4(Qi),this.boundingBox.union(dh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new $t),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qi),zs.copy(e.boundingSphere).applyMatrix4(Qi),this.boundingSphere.union(zs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Bs.geometry=this.geometry,Bs.material=this.material,Bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),e.ray.intersectsSphere(zs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Qi),uh.multiplyMatrices(n,Qi),Bs.matrixWorld=uh,Bs.raycast(e,Jr);for(let a=0,o=Jr.length;a<o;a++){let l=Jr[a];l.instanceId=r,l.object=this,t.push(l)}Jr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Xn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ps(new Float32Array(s*this.count),s,this.count,Fa,an));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Mi=new $t,qd=new He(.5,.5),$r=new D,ci=class{constructor(e=new yn,t=new yn,n=new yn,s=new yn,r=new yn,a=new yn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=cn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],g=r[8],y=r[9],m=r[10],p=r[11],b=r[12],T=r[13],M=r[14],E=r[15];if(s[0].setComponents(c-a,f-h,p-g,E-b).normalize(),s[1].setComponents(c+a,f+h,p+g,E+b).normalize(),s[2].setComponents(c+o,f+u,p+y,E+T).normalize(),s[3].setComponents(c-o,f-u,p-y,E-T).normalize(),n)s[4].setComponents(l,d,m,M).normalize(),s[5].setComponents(c-l,f-d,p-m,E-M).normalize();else if(s[4].setComponents(c-l,f-d,p-m,E-M).normalize(),t===cn)s[5].setComponents(c+l,f+d,p+m,E+M).normalize();else if(t===as)s[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(e){Mi.center.set(0,0,0);let t=qd.distanceTo(e.center);return Mi.radius=.7071067811865476+t,Mi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if($r.x=s.normal.x>0?e.max.x:e.min.x,$r.y=s.normal.y>0?e.max.y:e.min.y,$r.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint($r)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},fh=new ze,ga=class i{constructor(){this.coordinateSystem=cn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];fh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ci),n[s].setFromProjectionMatrix(fh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ci),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var ms=class extends Kt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},_a=new D,xa=new D,ph=new ze,ks=new Ei,jr=new $t,jo=new D,mh=new D,Ci=class extends dt{constructor(e=new Ut,t=new ms){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)_a.fromBufferAttribute(t,s-1),xa.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=_a.distanceTo(xa);e.setAttribute("lineDistance",new pt(n,1))}else Ce("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(s),jr.radius+=r,e.ray.intersectsSphere(jr)===!1)return;ph.copy(s).invert(),ks.copy(e.ray).applyMatrix4(ph);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let y=f,m=g-1;y<m;y+=c){let p=h.getX(y),b=h.getX(y+1),T=Qr(this,e,ks,l,p,b,y);T&&t.push(T)}if(this.isLineLoop){let y=h.getX(g-1),m=h.getX(f),p=Qr(this,e,ks,l,y,m,g-1);p&&t.push(p)}}else{let f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let y=f,m=g-1;y<m;y+=c){let p=Qr(this,e,ks,l,y,y+1,y);p&&t.push(p)}if(this.isLineLoop){let y=Qr(this,e,ks,l,g-1,f,g-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Qr(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(_a.fromBufferAttribute(o,s),xa.fromBufferAttribute(o,r),t.distanceSqToSegment(_a,xa,jo,mh)>n)return;jo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(jo);if(!(c<e.near||c>e.far))return{distance:c,point:mh.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var gh=new D,_h=new D,js=class extends Ci{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)gh.fromBufferAttribute(t,s),_h.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+gh.distanceTo(_h);e.setAttribute("lineDistance",new pt(n,1))}else Ce("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Qs=class extends Ci{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},gs=class extends Kt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},xh=new ze,al=new Ei,ea=new $t,ta=new D,er=class extends dt{constructor(e=new Ut,t=new gs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(s),ea.radius+=r,e.ray.intersectsSphere(ea)===!1)return;xh.copy(s).invert(),al.copy(e.ray).applyMatrix4(xh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let g=d,y=f;g<y;g++){let m=c.getX(g);ta.fromBufferAttribute(u,m),yh(ta,m,l,s,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=d,y=f;g<y;g++)ta.fromBufferAttribute(u,g),yh(ta,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function yh(i,e,t,n,s,r,a){let o=al.distanceSqToPoint(i);if(o<t){let l=new D;al.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var tr=class extends Tt{constructor(e=[],t=Bi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ii=class extends Tt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var qn=class extends Tt{constructor(e,t,n=vn,s,r,a,o=xt,l=xt,c,h=Wn,u=1){if(h!==Wn&&h!==jn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new cs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},nr=class extends qn{constructor(e,t=vn,n=Bi,s,r,a=xt,o=xt,l,c=Wn){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ir=class extends Tt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},hi=class i extends Ut{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(h,3)),this.setAttribute("uv",new pt(u,2));function g(y,m,p,b,T,M,E,w,_,S,U){let R=M/_,P=E/S,O=M/2,k=E/2,I=w/2,V=_+1,q=S+1,H=0,te=0,X=new D;for(let j=0;j<q;j++){let Q=j*P-k;for(let Ae=0;Ae<V;Ae++){let ae=Ae*R-O;X[y]=ae*b,X[m]=Q*T,X[p]=I,c.push(X.x,X.y,X.z),X[y]=0,X[m]=0,X[p]=w>0?1:-1,h.push(X.x,X.y,X.z),u.push(Ae/_),u.push(1-j/S),H+=1}}for(let j=0;j<S;j++)for(let Q=0;Q<_;Q++){let Ae=d+Q+V*j,ae=d+Q+V*(j+1),F=d+(Q+1)+V*(j+1),ee=d+(Q+1)+V*j;l.push(Ae,ae,ee),l.push(ae,F,ee),te+=6}o.addGroup(f,te,U),f+=te,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var sr=class i extends Ut{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new D,h=new He;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new pt(a,3)),this.setAttribute("normal",new pt(o,3)),this.setAttribute("uv",new pt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},_s=class i extends Ut{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,y=[],m=n/2,p=0;b(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new pt(u,3)),this.setAttribute("normal",new pt(d,3)),this.setAttribute("uv",new pt(f,2));function b(){let M=new D,E=new D,w=0,_=(t-e)/n;for(let S=0;S<=r;S++){let U=[],R=S/r,P=R*(t-e)+e;for(let O=0;O<=s;O++){let k=O/s,I=k*l+o,V=Math.sin(I),q=Math.cos(I);E.x=P*V,E.y=-R*n+m,E.z=P*q,u.push(E.x,E.y,E.z),M.set(V,_,q).normalize(),d.push(M.x,M.y,M.z),f.push(k,1-R),U.push(g++)}y.push(U)}for(let S=0;S<s;S++)for(let U=0;U<r;U++){let R=y[U][S],P=y[U+1][S],O=y[U+1][S+1],k=y[U][S+1];(e>0||U!==0)&&(h.push(R,P,k),w+=3),(t>0||U!==r-1)&&(h.push(P,O,k),w+=3)}c.addGroup(p,w,0),p+=w}function T(M){let E=g,w=new He,_=new D,S=0,U=M===!0?e:t,R=M===!0?1:-1;for(let O=1;O<=s;O++)u.push(0,m*R,0),d.push(0,R,0),f.push(.5,.5),g++;let P=g;for(let O=0;O<=s;O++){let I=O/s*l+o,V=Math.cos(I),q=Math.sin(I);_.x=U*q,_.y=m*R,_.z=U*V,u.push(_.x,_.y,_.z),d.push(0,R,0),w.x=V*.5+.5,w.y=q*.5*R+.5,f.push(w.x,w.y),g++}for(let O=0;O<s;O++){let k=E+O,I=P+O;M===!0?h.push(I,I+1,k):h.push(I+1,I,k),S+=3}c.addGroup(p,S,M===!0?1:2),p+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ui=class i extends Ut{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,f=[],g=[],y=[],m=[];for(let p=0;p<h;p++){let b=p*d-a;for(let T=0;T<c;T++){let M=T*u-r;g.push(M,-b,0),y.push(0,0,1),m.push(T/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){let T=b+c*p,M=b+c*(p+1),E=b+1+c*(p+1),w=b+1+c*p;f.push(T,M,w),f.push(M,E,w)}this.setIndex(f),this.setAttribute("position",new pt(g,3)),this.setAttribute("normal",new pt(y,3)),this.setAttribute("uv",new pt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Pi=class i extends Ut{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new D,f=new D,g=new D;for(let y=0;y<=n;y++){let m=a+y/n*o;for(let p=0;p<=s;p++){let b=p/s*r;f.x=(e+t*Math.cos(m))*Math.cos(b),f.y=(e+t*Math.cos(m))*Math.sin(b),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(b),d.y=e*Math.sin(b),g.subVectors(f,d).normalize(),h.push(g.x,g.y,g.z),u.push(p/s),u.push(y/n)}}for(let y=1;y<=n;y++)for(let m=1;m<=s;m++){let p=(s+1)*y+m-1,b=(s+1)*(y-1)+m-1,T=(s+1)*(y-1)+m,M=(s+1)*y+m;l.push(p,b,M),l.push(b,T,M)}this.setIndex(l),this.setAttribute("position",new pt(c,3)),this.setAttribute("normal",new pt(h,3)),this.setAttribute("uv",new pt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Gi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(vh(s))s.isRenderTargetTexture?(Ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(vh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Vt(i){let e={};for(let t=0;t<i.length;t++){let n=Gi(i[t]);for(let s in n)e[s]=n[s]}return e}function vh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Yd(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Hl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ye.workingColorSpace}var fu={clone:Gi,merge:Vt},Zd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,un=class extends Kt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Zd,this.fragmentShader=Kd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=Yd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ne().setHex(s.value);break;case"v2":this.uniforms[n].value=new He().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Qe().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ke().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ze().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ya=class extends un{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},jt=class extends Kt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Mr,this.normalScale=new He(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},At=class extends jt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new He(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ke(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ne(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ne(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ne(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Si('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Si('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var rr=class extends Kt{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Mr,this.normalScale=new He(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Ia,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},va=class extends Kt{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=eu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ma=class extends Kt{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function oi(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Gs(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function Jd(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Mh(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function $d(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var En=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Sa=class extends En{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:il,endingEnd:il}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case sl:r=e,o=2*t-n;break;case rl:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case sl:a=e,l=2*n-t;break;case rl:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),y=g*g,m=y*g,p=-d*m+2*d*y-d*g,b=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*g+1,T=(-1-f)*m+(1.5+f)*y+.5*g,M=f*m-f*y;for(let E=0;E!==o;++E)r[E]=p*a[h+E]+b*a[c+E]+T*a[l+E]+M*a[u+E];return r}},ba=class extends En{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Ta=class extends En{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Aa=class extends En{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(n-t)/(s-t),y=1-g;for(let m=0;m!==o;++m)r[m]=a[c+m]*y+a[l+m]*g;return r}let d=o*2,f=e-1;for(let g=0;g!==o;++g){let y=a[c+g],m=a[l+g],p=f*d+g*2,b=u[p],T=u[p+1],M=e*d+g*2,E=h[M],w=h[M+1],_=Qd(n,t,b,E,s);r[g]=pu(_,y,T,w,m)}return r}};function pu(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function jd(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Qd(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=pu(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=jd(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Qt=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=oi(t,this.TimeBufferType),this.values=oi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:oi(e.times,Array),values:oi(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Gs(e.settings)&&(n.settings={inTangents:oi(e.settings.inTangents,Array),outTangents:oi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ba(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Aa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case bi:t=this.InterpolantFactoryMethodDiscrete;break;case Ti:t=this.InterpolantFactoryMethodLinear;break;case sa:t=this.InterpolantFactoryMethodSmooth;break;case nl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ce("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return bi;case this.InterpolantFactoryMethodLinear:return Ti;case this.InterpolantFactoryMethodSmooth:return sa;case this.InterpolantFactoryMethodBezier:return nl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Gs(this.settings)&&(Sh(this.settings.inTangents,e),Sh(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Gs(this.settings)&&(bh(this.settings.inTangents,e),bh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Be("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Be("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Be("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Be("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&hd(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Be("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sa,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let y=t[u+g];if(y!==t[d+g]||y!==t[f+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Gs(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Sh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function bh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Qt.prototype.ValueTypeName="";Qt.prototype.TimeBufferType=Float32Array;Qt.prototype.ValueBufferType=Float32Array;Qt.prototype.DefaultInterpolation=Ti;var Yn=class extends Qt{constructor(e,t,n){super(e,t,n)}};Yn.prototype.ValueTypeName="bool";Yn.prototype.ValueBufferType=Array;Yn.prototype.DefaultInterpolation=bi;Yn.prototype.InterpolantFactoryMethodLinear=void 0;Yn.prototype.InterpolantFactoryMethodSmooth=void 0;var ar=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};ar.prototype.ValueTypeName="color";var Zn=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};Zn.prototype.ValueTypeName="number";var wa=class extends En{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)bt.slerpFlat(r,0,a,c-o,a,c,l);return r}},Kn=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new wa(this.times,this.values,this.getValueSize(),e)}};Kn.prototype.ValueTypeName="quaternion";Kn.prototype.InterpolantFactoryMethodSmooth=void 0;var Jn=class extends Qt{constructor(e,t,n){super(e,t,n)}};Jn.prototype.ValueTypeName="string";Jn.prototype.ValueBufferType=Array;Jn.prototype.DefaultInterpolation=bi;Jn.prototype.InterpolantFactoryMethodLinear=void 0;Jn.prototype.InterpolantFactoryMethodSmooth=void 0;var di=class extends Qt{constructor(e,t,n,s){super(e,t,n,s)}};di.prototype.ValueTypeName="vector";var or=class{constructor(e="",t=-1,n=[],s=Qh){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Pn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(tf(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(Qt.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Jd(l);l=Mh(l,1,h),c=Mh(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Zn(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function ef(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Zn;case"vector":case"vector2":case"vector3":case"vector4":return di;case"color":return ar;case"quaternion":return Kn;case"bool":case"boolean":return Yn;case"string":return Jn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function tf(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=ef(i.type);if(i.times===void 0){let n=[],s=[];$d(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),Gs(i.settings)&&(t.settings={inTangents:oi(i.settings.inTangents,Float32Array),outTangents:oi(i.settings.outTangents,Float32Array)}),t}var bn={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Th(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Th(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Th(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ea=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},mu=new Ea,Rn=class{constructor(e){this.manager=e!==void 0?e:mu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Rn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Hn={},ol=class extends Error{constructor(e,t){super(e),this.response=t}},xs=class extends Rn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=bn.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Hn[e]!==void 0){Hn[e].push({onLoad:t,onProgress:n,onError:s});return}Hn[e]=[],Hn[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ce("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Hn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,g=f!==0,y=0,m=new ReadableStream({start(p){b();function b(){u.read().then(({done:T,value:M})=>{if(T)p.close();else{y+=M.byteLength;let E=new ProgressEvent("progress",{lengthComputable:g,loaded:y,total:f});for(let w=0,_=h.length;w<_;w++){let S=h[w];S.onProgress&&S.onProgress(E)}p.enqueue(M),b()}},T=>{p.error(T)})}}});return new Response(m)}else throw new ol(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{bn.add(`file:${e}`,c);let h=Hn[e];delete Hn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Hn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Hn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var es=new WeakMap,Ra=class extends Rn{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=bn.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=es.get(a);u===void 0&&(u=[],es.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=os("img");function l(){h(),t&&t(this);let u=es.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}es.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),bn.remove(`image:${e}`);let d=es.get(this)||[];for(let f=0;f<d.length;f++){let g=d[f];g.onError&&g.onError(u)}es.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),bn.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var lr=class extends Rn{constructor(e){super(e)}load(e,t,n,s){let r=new Tt,a=new Ra(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Li=class extends dt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ne(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},cr=class extends Li{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ne(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Qo=new ze,Ah=new D,wh=new D,ys=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new He(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ci,this._frameExtents=new He(1,1),this._viewportCount=1,this._viewports=[new Qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ah.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ah),wh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(wh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Qo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Qo,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===as||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Qo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},na=new D,ia=new bt,Sn=new D,hr=class extends dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ze,this.projectionMatrix=new ze,this.projectionMatrixInverse=new ze,this.coordinateSystem=cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(na,ia,Sn),Sn.x===1&&Sn.y===1&&Sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,Sn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(na,ia,Sn),Sn.x===1&&Sn.y===1&&Sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,Sn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ai=new D,Eh=new He,Rh=new He,Mt=class extends hr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ai*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Hs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ai*2*Math.atan(Math.tan(Hs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ai.x,ai.y).multiplyScalar(-e/ai.z),ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ai.x,ai.y).multiplyScalar(-e/ai.z)}getViewSize(e,t){return this.getViewBounds(e,Eh,Rh),t.subVectors(Rh,Eh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Hs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ll=class extends ys{constructor(){super(new Mt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Ai*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},ur=class extends Li{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new ll}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},cl=class extends ys{constructor(){super(new Mt(90,1,.5,500)),this.isPointLightShadow=!0}},Ni=class extends Li{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new cl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Di=class extends hr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},hl=class extends ys{constructor(){super(new Di(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ui=class extends Li{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.shadow=new hl}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var $n=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var el=new WeakMap,dr=class extends Rn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ce("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ce("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=bn.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{el.has(a)===!0?(s&&s(el.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return bn.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),el.set(l,c),bn.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});bn.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ts=-90,ns=1,vs=class extends dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Mt(ts,ns,e,t);s.layers=this.layers,this.add(s);let r=new Mt(ts,ns,e,t);r.layers=this.layers,this.add(r);let a=new Mt(ts,ns,e,t);a.layers=this.layers,this.add(a);let o=new Mt(ts,ns,e,t);o.layers=this.layers,this.add(o);let l=new Mt(ts,ns,e,t);l.layers=this.layers,this.add(l);let c=new Mt(ts,ns,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===as)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Ca=class extends Mt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Vl="\\[\\]\\.:\\/",nf=new RegExp("["+Vl+"]","g"),Wl="[^"+Vl+"]",sf="[^"+Vl.replace("\\.","")+"]",rf=/((?:WC+[\/:])*)/.source.replace("WC",Wl),af=/(WCOD+)?/.source.replace("WCOD",sf),of=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wl),lf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wl),cf=new RegExp("^"+rf+af+of+lf+"$"),hf=["material","materials","bones","map"],ul=class{constructor(e,t,n){let s=n||ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ht=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(nf,"")}static parseTrackName(e){let t=cf.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);hf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ce("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Be("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Be("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Be("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Be("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Be("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;Be("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=ul;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var m_=new Float32Array(1);var dl=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};function Xl(i,e,t,n){let s=uf(n);switch(t){case Pl:return i*e;case Fa:return i*e/s.components*s.byteLength;case Ba:return i*e/s.components*s.byteLength;case fi:return i*e*2/s.components*s.byteLength;case za:return i*e*2/s.components*s.byteLength;case Ll:return i*e*3/s.components*s.byteLength;case fn:return i*e*4/s.components*s.byteLength;case ka:return i*e*4/s.components*s.byteLength;case pr:case mr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case gr:case _r:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ha:case Wa:return Math.max(i,16)*Math.max(e,8)/4;case Ga:case Va:return Math.max(i,8)*Math.max(e,8)/2;case Xa:case qa:case Za:case Ka:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ya:case xr:case Ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ja:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Qa:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case eo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case to:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case no:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case io:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case so:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ro:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case oo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case lo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case co:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ho:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case uo:case fo:case po:return Math.ceil(i/4)*Math.ceil(e/4)*16;case mo:case go:return Math.ceil(i/4)*Math.ceil(e/4)*8;case yr:case _o:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function uf(i){switch(i){case en:case El:return{byteLength:1,components:1};case As:case Rl:case Mn:return{byteLength:2,components:1};case Ua:case Oa:return{byteLength:2,components:4};case vn:case Da:case an:return{byteLength:4,components:1};case Cl:case Il:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Fu(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ff(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],y=u[f];y.start<=g.start+g.count+1?g.count=Math.max(g.count,y.start+y.count-g.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let y=u[f];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var pf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,gf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_f=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Mf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Sf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,bf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Tf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Af=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ef=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Rf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Cf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,If=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Lf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Nf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Df=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Uf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Of=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ff=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,zf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Gf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,qf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Yf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Zf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Jf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$f=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ep=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,tp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,np=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ip=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,sp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,rp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ap=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,op=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,hp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,up=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,dp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,fp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,pp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,gp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_p=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,vp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Sp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,bp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ap=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ep=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Rp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ip=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Lp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Np=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Up=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Op=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Fp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,kp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Gp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Vp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Yp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Zp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Kp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Jp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$p=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,jp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Qp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,em=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,nm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,im=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,am=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,om=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,lm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,cm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,um=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,fm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_m=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ym=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,vm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Mm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Sm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Am=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Em=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Rm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Im=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Lm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Dm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Um=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Om=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Bm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,km=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Hm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Xm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:pf,alphahash_pars_fragment:mf,alphamap_fragment:gf,alphamap_pars_fragment:_f,alphatest_fragment:xf,alphatest_pars_fragment:yf,aomap_fragment:vf,aomap_pars_fragment:Mf,batching_pars_vertex:Sf,batching_vertex:bf,begin_vertex:Tf,beginnormal_vertex:Af,bsdfs:wf,iridescence_fragment:Ef,bumpmap_pars_fragment:Rf,clipping_planes_fragment:Cf,clipping_planes_pars_fragment:If,clipping_planes_pars_vertex:Pf,clipping_planes_vertex:Lf,color_fragment:Nf,color_pars_fragment:Df,color_pars_vertex:Uf,color_vertex:Of,common:Ff,defaultnormal_vertex:Bf,displacementmap_pars_vertex:zf,displacementmap_vertex:kf,emissivemap_fragment:Gf,emissivemap_pars_fragment:Hf,colorspace_fragment:Vf,colorspace_pars_fragment:Wf,envmap_fragment:Xf,envmap_common_pars_fragment:qf,envmap_pars_fragment:Yf,envmap_pars_vertex:Zf,envmap_physical_pars_fragment:rp,envmap_vertex:Kf,fog_vertex:Jf,fog_pars_vertex:$f,fog_fragment:jf,fog_pars_fragment:Qf,gradientmap_pars_fragment:ep,lightmap_pars_fragment:tp,lights_lambert_fragment:np,lights_lambert_pars_fragment:ip,lights_pars_begin:sp,lights_toon_fragment:ap,lights_toon_pars_fragment:op,lights_phong_fragment:lp,lights_phong_pars_fragment:cp,lights_physical_fragment:hp,lights_physical_pars_fragment:up,lights_fragment_begin:dp,lights_fragment_maps:fp,lights_fragment_end:pp,lightprobes_pars_fragment:mp,logdepthbuf_fragment:gp,logdepthbuf_pars_fragment:_p,logdepthbuf_pars_vertex:xp,logdepthbuf_vertex:yp,map_fragment:vp,map_pars_fragment:Mp,map_particle_fragment:Sp,map_particle_pars_fragment:bp,metalnessmap_fragment:Tp,metalnessmap_pars_fragment:Ap,morphinstance_vertex:wp,morphcolor_vertex:Ep,morphnormal_vertex:Rp,morphtarget_pars_vertex:Cp,morphtarget_vertex:Ip,normal_fragment_begin:Pp,normal_fragment_maps:Lp,normal_pars_fragment:Np,normal_pars_vertex:Dp,normal_vertex:Up,normalmap_pars_fragment:Op,clearcoat_normal_fragment_begin:Fp,clearcoat_normal_fragment_maps:Bp,clearcoat_pars_fragment:zp,iridescence_pars_fragment:kp,opaque_fragment:Gp,packing:Hp,premultiplied_alpha_fragment:Vp,project_vertex:Wp,dithering_fragment:Xp,dithering_pars_fragment:qp,roughnessmap_fragment:Yp,roughnessmap_pars_fragment:Zp,shadowmap_pars_fragment:Kp,shadowmap_pars_vertex:Jp,shadowmap_vertex:$p,shadowmask_pars_fragment:jp,skinbase_vertex:Qp,skinning_pars_vertex:em,skinning_vertex:tm,skinnormal_vertex:nm,specularmap_fragment:im,specularmap_pars_fragment:sm,tonemapping_fragment:rm,tonemapping_pars_fragment:am,transmission_fragment:om,transmission_pars_fragment:lm,uv_pars_fragment:cm,uv_pars_vertex:hm,uv_vertex:um,worldpos_vertex:dm,background_vert:fm,background_frag:pm,backgroundCube_vert:mm,backgroundCube_frag:gm,cube_vert:_m,cube_frag:xm,depth_vert:ym,depth_frag:vm,distance_vert:Mm,distance_frag:Sm,equirect_vert:bm,equirect_frag:Tm,linedashed_vert:Am,linedashed_frag:wm,meshbasic_vert:Em,meshbasic_frag:Rm,meshlambert_vert:Cm,meshlambert_frag:Im,meshmatcap_vert:Pm,meshmatcap_frag:Lm,meshnormal_vert:Nm,meshnormal_frag:Dm,meshphong_vert:Um,meshphong_frag:Om,meshphysical_vert:Fm,meshphysical_frag:Bm,meshtoon_vert:zm,meshtoon_frag:km,points_vert:Gm,points_frag:Hm,shadow_vert:Vm,shadow_frag:Wm,sprite_vert:Xm,sprite_frag:qm},ye={common:{diffuse:{value:new Ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ke}},envmap:{envMap:{value:null},envMapRotation:{value:new ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ke},normalScale:{value:new He(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0},uvTransform:{value:new ke}},sprite:{diffuse:{value:new Ne(16777215)},opacity:{value:1},center:{value:new He(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}}},Nn={basic:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:Vt([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)},specular:{value:new Ne(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:Vt([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:Vt([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Ne(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:Vt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:Vt([ye.points,ye.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:Vt([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:Vt([ye.common,ye.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:Vt([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:Vt([ye.sprite,ye.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ke}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:Vt([ye.common,ye.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:Vt([ye.lights,ye.fog,{color:{value:new Ne(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Nn.physical={uniforms:Vt([Nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ke},clearcoatNormalScale:{value:new He(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ke},sheen:{value:0},sheenColor:{value:new Ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ke},transmissionSamplerSize:{value:new He},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ke},attenuationDistance:{value:0},attenuationColor:{value:new Ne(0)},specularColor:{value:new Ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ke},anisotropyVector:{value:new He},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ke}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var vo={r:0,b:0,g:0},Ym=new ze,Bu=new ke;Bu.set(-1,0,0,0,1,0,0,0,1);function Zm(i,e,t,n,s,r){let a=new Ne(0),o=s===!0?0:1,l,c,h=null,u=0,d=null;function f(b){let T=b.isScene===!0?b.background:null;if(T&&T.isTexture){let M=b.backgroundBlurriness>0;T=e.get(T,M)}return T}function g(b){let T=!1,M=f(b);M===null?m(a,o):M&&M.isColor&&(m(M,1),T=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(b,T){let M=f(T);M&&M.isCubeTexture?(c===void 0&&(c=new tt(new hi(1,1,1),new un({name:"BackgroundCubeMaterial",uniforms:Gi(Nn.backgroundCube.uniforms),vertexShader:Nn.backgroundCube.vertexShader,fragmentShader:Nn.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ym.makeRotationFromEuler(T.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Bu),c.material.toneMapped=Ye.getTransfer(M.colorSpace)!==it,(h!==M||u!==M.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new tt(new ui(2,2),new un({name:"BackgroundMaterial",uniforms:Gi(Nn.background.uniforms),vertexShader:Nn.background.vertexShader,fragmentShader:Nn.background.fragmentShader,side:Cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=Ye.getTransfer(M.colorSpace)!==it,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,T){b.getRGB(vo,Hl(i)),t.buffers.color.setClear(vo.r,vo.g,vo.b,T,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,T=1){a.set(b),o=T,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,m(a,o)},render:g,addToRenderList:y,dispose:p}}function Km(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(P,O,k,I,V){let q=!1,H=u(P,I,k,O);r!==H&&(r=H,c(r.object)),q=f(P,I,k,V),q&&g(P,I,k,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,M(P,O,k,I),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function h(P){return i.deleteVertexArray(P)}function u(P,O,k,I){let V=I.wireframe===!0,q=n[O.id];q===void 0&&(q={},n[O.id]=q);let H=P.isInstancedMesh===!0?P.id:0,te=q[H];te===void 0&&(te={},q[H]=te);let X=te[k.id];X===void 0&&(X={},te[k.id]=X);let j=X[V];return j===void 0&&(j=d(l()),X[V]=j),j}function d(P){let O=[],k=[],I=[];for(let V=0;V<t;V++)O[V]=0,k[V]=0,I[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:k,attributeDivisors:I,object:P,attributes:{},index:null}}function f(P,O,k,I){let V=r.attributes,q=O.attributes,H=0,te=k.getAttributes();for(let X in te)if(te[X].location>=0){let Q=V[X],Ae=q[X];if(Ae===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(Ae=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(Ae=P.instanceColor)),Q===void 0||Q.attribute!==Ae||Ae&&Q.data!==Ae.data)return!0;H++}return r.attributesNum!==H||r.index!==I}function g(P,O,k,I){let V={},q=O.attributes,H=0,te=k.getAttributes();for(let X in te)if(te[X].location>=0){let Q=q[X];Q===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor));let Ae={};Ae.attribute=Q,Q&&Q.data&&(Ae.data=Q.data),V[X]=Ae,H++}r.attributes=V,r.attributesNum=H,r.index=I}function y(){let P=r.newAttributes;for(let O=0,k=P.length;O<k;O++)P[O]=0}function m(P){p(P,0)}function p(P,O){let k=r.newAttributes,I=r.enabledAttributes,V=r.attributeDivisors;k[P]=1,I[P]===0&&(i.enableVertexAttribArray(P),I[P]=1),V[P]!==O&&(i.vertexAttribDivisor(P,O),V[P]=O)}function b(){let P=r.newAttributes,O=r.enabledAttributes;for(let k=0,I=O.length;k<I;k++)O[k]!==P[k]&&(i.disableVertexAttribArray(k),O[k]=0)}function T(P,O,k,I,V,q,H){H===!0?i.vertexAttribIPointer(P,O,k,V,q):i.vertexAttribPointer(P,O,k,I,V,q)}function M(P,O,k,I){y();let V=I.attributes,q=k.getAttributes(),H=O.defaultAttributeValues;for(let te in q){let X=q[te];if(X.location>=0){let j=V[te];if(j===void 0&&(te==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),te==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){let Q=j.normalized,Ae=j.itemSize,ae=e.get(j);if(ae===void 0)continue;let F=ae.buffer,ee=ae.type,se=ae.bytesPerElement,_e=ee===i.INT||ee===i.UNSIGNED_INT||j.gpuType===Da;if(j.isInterleavedBufferAttribute){let ie=j.data,Me=ie.isInterleavedBuffer===!0?ie.stride:ie.itemSize,Ee=j.offset;if(ie.isInstancedInterleavedBuffer||ie.isInstancedBufferAttribute){for(let re=0;re<X.locationSize;re++)p(X.location+re,ie.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let re=0;re<X.locationSize;re++)m(X.location+re);i.bindBuffer(i.ARRAY_BUFFER,F);for(let re=0;re<X.locationSize;re++)T(X.location+re,Ae/X.locationSize,ee,Q,Me*se,(Ee+Ae/X.locationSize*re)*se,_e)}else{if(j.isInstancedBufferAttribute){for(let ie=0;ie<X.locationSize;ie++)p(X.location+ie,j.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let ie=0;ie<X.locationSize;ie++)m(X.location+ie);i.bindBuffer(i.ARRAY_BUFFER,F);for(let ie=0;ie<X.locationSize;ie++)T(X.location+ie,Ae/X.locationSize,ee,Q,Ae*se,Ae/X.locationSize*ie*se,_e)}}else if(H!==void 0){let Q=H[te];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(X.location,Q);break;case 3:i.vertexAttrib3fv(X.location,Q);break;case 4:i.vertexAttrib4fv(X.location,Q);break;default:i.vertexAttrib1fv(X.location,Q)}}}}b()}function E(){U();for(let P in n){let O=n[P];for(let k in O){let I=O[k];for(let V in I){let q=I[V];for(let H in q)h(q[H].object),delete q[H];delete I[V]}}delete n[P]}}function w(P){if(n[P.id]===void 0)return;let O=n[P.id];for(let k in O){let I=O[k];for(let V in I){let q=I[V];for(let H in q)h(q[H].object),delete q[H];delete I[V]}}delete n[P.id]}function _(P){for(let O in n){let k=n[O];for(let I in k){let V=k[I];if(V[P.id]===void 0)continue;let q=V[P.id];for(let H in q)h(q[H].object),delete q[H];delete V[P.id]}}}function S(P){for(let O in n){let k=n[O],I=P.isInstancedMesh===!0?P.id:0,V=k[I];if(V!==void 0){for(let q in V){let H=V[q];for(let te in H)h(H[te].object),delete H[te];delete V[q]}delete k[I],Object.keys(k).length===0&&delete n[O]}}}function U(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:U,resetDefaultState:R,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:m,disableUnusedAttributes:b}}function Jm(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function $m(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==fn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let S=_===Mn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==en&&_!==an&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ce("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:y,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:T,maxFragmentUniforms:M,maxSamples:E,samples:w}}function jm(i){let e=this,t=null,n=0,s=!1,r=!1,a=new yn,o=new ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let b=r?0:n,T=b*4,M=p.clippingState||null;l.value=M,M=h(g,d,T,f);for(let E=0;E!==T;++E)M[E]=t[E];p.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let p=f+y*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let T=0,M=f;T!==y;++T,M+=4)a.copy(u[T]).applyMatrix4(b,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,m}}var Ar=class extends sn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new tr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new hi(5,5,5),r=new un({name:"CubemapFromEquirect",uniforms:Gi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ot,blending:Oi});r.uniforms.tEquirect.value=t;let a=new tt(s,r),o=t.minFilter;return t.minFilter===dn&&(t.minFilter=St),new vs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},gu=256,Qm=3,eg=20,zu=256,ku=16,tg=3,ng=new D,ig=new Ne,Rs=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new vs(1,10,null),this._boxMesh=new tt(new hi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=ng}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(ig));let m=new vs(n,s,h);return m.position.copy(o),m.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=g,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(gu,zl(e))}_fromTexture(e,t){e.mapping===Bi||e.mapping===bs?this._setSize(e.image.length===0?gu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=_u(e,!1,!1),n=Math.log2(e)-Qm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=_u(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Bi||e.mapping===bs?(this._cubemapMaterial===null&&(this._cubemapMaterial=yu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=xu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=sg(),this._integrationMaterial=rg());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/ku);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-tg)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(zu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=ag());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function _u(i,e,t){return new Ar(i,{minFilter:dn,generateMipmaps:e,type:Mn,colorSpace:Zt,depthBuffer:t})}function wr(i,e,t){return new un({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Ot,blending:Oi,depthTest:!1,depthWrite:!1})}function sg(){return wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${zu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function rg(){return wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ku}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ag(){return wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${eg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function xu(){return wr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function yu(){return wr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function og(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Pa||f===La)if(e.has(d)){let g=e.get(d).texture;return o(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let y=new Ar(g.height);return y.fromEquirectangularTexture(i,d),e.set(d,y),d.addEventListener("dispose",c),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,g=f===Pa||f===La,y=f===Bi||f===bs;if(g||y){let m=t.get(d),p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new Rs(i)),m=g?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let b=d.image;return g&&b&&b.height>0||y&&b&&l(b)?(n===null&&(n=new Rs(i)),m=g?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,f){return f===Pa?d.mapping=Bi:f===La&&(d.mapping=bs),d}function l(d){let f=0,g=6;for(let y=0;y<g;y++)d[y]!==void 0&&f++;return f===g}function c(d){let f=d.target;f.removeEventListener("dispose",c);let g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function lg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Si("WebGLRenderer: "+n+" extension not supported."),s}}}function cg(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(let m in g.attributes)e.remove(g.attributes[m]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);let y=r.get(g);y&&(e.remove(y),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),t.memory.geometries++),y}function h(g){let y=g.attributes;for(let m in y)e.update(y[m],i.ARRAY_BUFFER)}function u(g){let y=g.index,m=g.attributes.position,p=0;if(m===void 0)return;let b=y!==null?y.array.length:m.array.length/3-1,T=m.count>=65535?Ks:Zs,M=new T(Math.ceil(b/3)*6,1),E=M.array;if(y!==null){let _=y.array;p=y.version;for(let S=0,U=0;S<b;S+=3){let R=_[S+0],P=_[S+1],O=_[S+2];E[U++]=R,E[U++]=P,E[U++]=P,E[U++]=O,E[U++]=O,E[U++]=R}}else{p=m.version;for(let _=0,S=0;_<b;_+=3){let U=_+0,R=_+1,P=_+2;E[S++]=U,E[S++]=R,E[S++]=R,E[S++]=P,E[S++]=P,E[S++]=U}}M.version=p;let w=r.get(g);w&&e.remove(w),r.set(g,M)}function d(g){let y=r.get(g);if(y){let m=g.index;m!==null&&y.version<m.version&&u(g)}else u(g);return r.get(g)}function f(){for(let g in s){let y=s[g].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function hg(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),t.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*a,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let y=0;for(let m=0;m<f;m++)y+=d[m];t.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ug(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Be("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function dg(i,e,t){let n=new WeakMap,s=new Qe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let U=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",U)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],T=0;f===!0&&(T=1),g===!0&&(T=2),y===!0&&(T=3);let M=o.attributes.position.count*T,E=1;M>e.maxTextureSize&&(E=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let w=new Float32Array(M*E*4*u),_=new qs(w,M,E,u);_.type=an,_.needsUpdate=!0;let S=T*4;for(let R=0;R<u;R++){let P=m[R],O=p[R],k=b[R],I=M*E*4*R;for(let V=0;V<P.count;V++){let q=V*S;f===!0&&(s.fromBufferAttribute(P,V),w[I+q+0]=s.x,w[I+q+1]=s.y,w[I+q+2]=s.z,w[I+q+3]=0),g===!0&&(s.fromBufferAttribute(O,V),w[I+q+4]=s.x,w[I+q+5]=s.y,w[I+q+6]=s.z,w[I+q+7]=0),y===!0&&(s.fromBufferAttribute(k,V),w[I+q+8]=s.x,w[I+q+9]=s.y,w[I+q+10]=s.z,w[I+q+11]=k.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new He(M,E)},n.set(o,d),o.addEventListener("dispose",U)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function fg(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var pg={[yl]:"LINEAR_TONE_MAPPING",[vl]:"REINHARD_TONE_MAPPING",[Ml]:"CINEON_TONE_MAPPING",[Sl]:"ACES_FILMIC_TONE_MAPPING",[Tl]:"AGX_TONE_MAPPING",[Al]:"NEUTRAL_TONE_MAPPING",[bl]:"CUSTOM_TONE_MAPPING"};function mg(i,e,t,n,s,r){let a=new sn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ut;h.setAttribute("position",new pt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new pt([0,2,0,0,2,0],2));let u=new ya({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new tt(h,u),f=new Di(-1,1,1,-1,0,1),g=null,y=null,m=!1,p,b=null,T=[],M=!1;this.setSize=function(E,w){a.setSize(E,w),o!==null&&o.setSize(E,w),l!==null&&l.setSize(E,w);for(let _=0;_<T.length;_++){let S=T[_];S.setSize&&S.setSize(E,w)}},this.setEffects=function(E){T=E,M=T.length>0&&T[0].isRenderPass===!0;let w=a.width,_=a.height;T.length>0&&o===null&&(o=new sn(w,_,{type:Mn,depthBuffer:!1,stencilBuffer:!1}),l=new sn(w,_,{type:Mn,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&T.some(U=>U.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&c===null&&(c=new qn(w,_),r===!0&&(c.format=jn,c.type=ki)),a.dispose(),a.depthTexture=S?c:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let U=0;U<T.length;U++){let R=T[U];R.setSize&&R.setSize(w,_),S&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(E,w){if(m||E.toneMapping===In&&T.length===0)return!1;if(b=w,w!==null){let _=w.width,S=w.height;(a.width!==_||a.height!==S)&&this.setSize(_,S)}return M===!1&&E.setRenderTarget(a),p=E.toneMapping,E.toneMapping=In,!0},this.hasRenderPass=function(){return M},this.end=function(E,w){E.toneMapping=p,m=!0;let _=a,S=o;for(let U=0;U<T.length;U++){let R=T[U];R.enabled!==!1&&(R.render(E,S,_,w),R.needsSwap!==!1&&(_=S,S=S===o?l:o))}if(g!==E.outputColorSpace||y!==E.toneMapping){g=E.outputColorSpace,y=E.toneMapping,u.defines={},Ye.getTransfer(g)===it&&(u.defines.SRGB_TRANSFER="");let U=pg[y];U&&(u.defines[U]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,E.setRenderTarget(b),E.render(d,f),b=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Gu=new Tt,Hu=new qn(1,1),Vu=new nr(1),Wu=new qs,Xu=new ma,qu=new tr,vu=[],Mu=[],Su=new Float32Array(16),bu=new Float32Array(9),Tu=new Float32Array(4);function Cs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=vu[s];if(r===void 0&&(r=new Float32Array(s),vu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Et(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function bo(i,e){let t=Mu[e];t===void 0&&(t=new Int32Array(e),Mu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function gg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function _g(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2fv(this.addr,e),Et(t,e)}}function xg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(wt(t,e))return;i.uniform3fv(this.addr,e),Et(t,e)}}function yg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4fv(this.addr,e),Et(t,e)}}function vg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;Tu.set(n),i.uniformMatrix2fv(this.addr,!1,Tu),Et(t,n)}}function Mg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;bu.set(n),i.uniformMatrix3fv(this.addr,!1,bu),Et(t,n)}}function Sg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;Su.set(n),i.uniformMatrix4fv(this.addr,!1,Su),Et(t,n)}}function bg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Tg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2iv(this.addr,e),Et(t,e)}}function Ag(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3iv(this.addr,e),Et(t,e)}}function wg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4iv(this.addr,e),Et(t,e)}}function Eg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Rg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2uiv(this.addr,e),Et(t,e)}}function Cg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3uiv(this.addr,e),Et(t,e)}}function Ig(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4uiv(this.addr,e),Et(t,e)}}function To(i){return i.version===0&&(i.compareFunction=Ol,i.needsUpdate=!0),i}function Pg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=To(Hu):r=Gu,t.setTexture2D(e||r,s)}function Lg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Xu,s)}function Ng(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=To(Vu):r=qu,t.setTextureCube(e||r,s)}function Dg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Wu,s)}function Ug(i){switch(i){case 5126:return gg;case 35664:return _g;case 35665:return xg;case 35666:return yg;case 35674:return vg;case 35675:return Mg;case 35676:return Sg;case 5124:case 35670:return bg;case 35667:case 35671:return Tg;case 35668:case 35672:return Ag;case 35669:case 35673:return wg;case 5125:return Eg;case 36294:return Rg;case 36295:return Cg;case 36296:return Ig;case 35678:case 36198:case 36298:case 36306:case 35682:return Pg;case 35679:case 36299:case 36307:return Lg;case 35680:case 36300:case 36308:case 36293:return Ng;case 36289:case 36303:case 36311:case 36292:return Dg}}function Og(i,e){i.uniform1fv(this.addr,e)}function Fg(i,e){let t=Cs(e,this.size,2);i.uniform2fv(this.addr,t)}function Bg(i,e){let t=Cs(e,this.size,3);i.uniform3fv(this.addr,t)}function zg(i,e){let t=Cs(e,this.size,4);i.uniform4fv(this.addr,t)}function kg(i,e){let t=Cs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Gg(i,e){let t=Cs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Hg(i,e){let t=Cs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Vg(i,e){i.uniform1iv(this.addr,e)}function Wg(i,e){i.uniform2iv(this.addr,e)}function Xg(i,e){i.uniform3iv(this.addr,e)}function qg(i,e){i.uniform4iv(this.addr,e)}function Yg(i,e){i.uniform1uiv(this.addr,e)}function Zg(i,e){i.uniform2uiv(this.addr,e)}function Kg(i,e){i.uniform3uiv(this.addr,e)}function Jg(i,e){i.uniform4uiv(this.addr,e)}function $g(i,e,t){let n=this.cache,s=e.length,r=bo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=To(Hu):a=Gu;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function jg(i,e,t){let n=this.cache,s=e.length,r=bo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Xu,r[a])}function Qg(i,e,t){let n=this.cache,s=e.length,r=bo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=To(Vu):a=qu;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function e0(i,e,t){let n=this.cache,s=e.length,r=bo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Wu,r[a])}function t0(i){switch(i){case 5126:return Og;case 35664:return Fg;case 35665:return Bg;case 35666:return zg;case 35674:return kg;case 35675:return Gg;case 35676:return Hg;case 5124:case 35670:return Vg;case 35667:case 35671:return Wg;case 35668:case 35672:return Xg;case 35669:case 35673:return qg;case 5125:return Yg;case 36294:return Zg;case 36295:return Kg;case 36296:return Jg;case 35678:case 36198:case 36298:case 36306:case 35682:return $g;case 35679:case 36299:case 36307:return jg;case 35680:case 36300:case 36308:case 36293:return Qg;case 36289:case 36303:case 36311:case 36292:return e0}}var Zl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ug(t.type)}},Kl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=t0(t.type)}},Jl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},ql=/(\w+)(\])?(\[|\.)?/g;function Au(i,e){i.seq.push(e),i.map[e.id]=e}function n0(i,e,t){let n=i.name,s=n.length;for(ql.lastIndex=0;;){let r=ql.exec(n),a=ql.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Au(t,c===void 0?new Zl(o,i,e):new Kl(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new Jl(o),Au(t,u)),t=u}}}var Es=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);n0(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function wu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var i0=37297,s0=0;function r0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Eu=new ke;function a0(i){Ye._getMatrix(Eu,Ye.workingColorSpace,i);let e=`mat3( ${Eu.elements.map(t=>t.toFixed(4))} )`;switch(Ye.getTransfer(i)){case Ws:return[e,"LinearTransferOETF"];case it:return[e,"sRGBTransferOETF"];default:return Ce("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Ru(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+r0(i.getShaderSource(e),o)}else return r}function o0(i,e){let t=a0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var l0={[yl]:"Linear",[vl]:"Reinhard",[Ml]:"Cineon",[Sl]:"ACESFilmic",[Tl]:"AgX",[Al]:"Neutral",[bl]:"Custom"};function c0(i,e){let t=l0[e];return t===void 0?(Ce("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Mo=new D;function h0(){Ye.getLuminanceCoefficients(Mo);let i=Mo.x.toFixed(4),e=Mo.y.toFixed(4),t=Mo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function u0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Tr).join(`
`)}function d0(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function f0(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Tr(i){return i!==""}function Cu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Iu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var p0=/^[ \t]*#include +<([\w\d./]+)>/gm;function $l(i){return i.replace(p0,m0)}function m0(i,e){let t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return $l(t)}var g0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pu(i){return i.replace(g0,_0)}function _0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Lu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var x0={[fr]:"SHADOWMAP_TYPE_PCF",[Ms]:"SHADOWMAP_TYPE_VSM"};function y0(i){return x0[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var v0={[bs]:"ENVMAP_MODE_REFRACTION"};function M0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":v0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var S0={[Ia]:"ENVMAP_BLENDING_MULTIPLY",[Jh]:"ENVMAP_BLENDING_MIX",[$h]:"ENVMAP_BLENDING_ADD"};function b0(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":S0[i.combine]||"ENVMAP_BLENDING_NONE"}function T0(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=y0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=M0(t),u=b0(t),d=u0(t),f=d0(r),g=s.createProgram(),y,m,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Tr).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Tr).join(`
`),m.length>0&&(m+=`
`)):(y=[Lu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Tr).join(`
`),m=[Lu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==In?"#define TONE_MAPPING":"",t.toneMapping!==In?Xe.tonemapping_pars_fragment:"",t.toneMapping!==In?c0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,o0("linearToOutputTexel",t.outputColorSpace),h0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Tr).join(`
`)),a=$l(a),a=Cu(a,t),a=Iu(a,t),o=$l(o),o=Cu(o,t),o=Iu(o,t),a=Pu(a),o=Pu(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",t.glslVersion===Sr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Sr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let b=p+y+a,T=p+m+o,M=wu(s,s.VERTEX_SHADER,b),E=wu(s,s.FRAGMENT_SHADER,T);s.attachShader(g,M),s.attachShader(g,E),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function w(R){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(g)||"",O=s.getShaderInfoLog(M)||"",k=s.getShaderInfoLog(E)||"",I=P.trim(),V=O.trim(),q=k.trim(),H=!0,te=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,M,E);else{let X=Ru(s,M,"vertex"),j=Ru(s,E,"fragment");Be("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+I+`
`+X+`
`+j)}else I!==""?Ce("WebGLProgram: Program Info Log:",I):(V===""||q==="")&&(te=!1);te&&(R.diagnostics={runnable:H,programLog:I,vertexShader:{log:V,prefix:y},fragmentShader:{log:q,prefix:m}})}s.deleteShader(M),s.deleteShader(E),_=new Es(s,g),S=f0(s,g)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let U=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(g,i0)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=s0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=M,this.fragmentShader=E,this}var A0=0,jl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ql(e),t.set(e,n)),n}},Ql=class{constructor(e){this.id=A0++,this.code=e,this.usedTimes=0}};function w0(i){return i===fi||i===xr||i===yr}function E0(i,e,t,n,s,r){let a=new Ys,o=new jl,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,S,U,R,P,O){let k=R.fog,I=P.geometry,V=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,q=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,H=e.get(_.envMap||V,q),te=d[_.type],X=n.precision;_.precision!==null&&(X=n.getMaxPrecision(_.precision),X!==_.precision&&Ce("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));let j=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,Q=j!==void 0?j.length:0,Ae=0;I.morphAttributes.position!==void 0&&(Ae=1),I.morphAttributes.normal!==void 0&&(Ae=2),I.morphAttributes.color!==void 0&&(Ae=3);let ae,F,ee,se;if(te){let xe=Nn[te];ae=xe.vertexShader,F=xe.fragmentShader}else{ae=_.vertexShader,F=_.fragmentShader;let xe=o.getVertexShaderStage(_),st=o.getFragmentShaderStage(_);o.update(_,xe,st),ee=xe.id,se=st.id}let _e=i.getRenderTarget(),ie=i.state.buffers.depth.getReversed(),Me=P.isInstancedMesh===!0,Ee=P.isBatchedMesh===!0,re=!!_.map,Re=!!_.matcap,Fe=!!H,Ue=Fe&&H.isPMREMTexture===!0,rt=!!_.aoMap,et=!!_.lightMap,ft=!!_.bumpMap&&_.wireframe===!1,Oe=!!_.normalMap,Wt=!!_.displacementMap,at=!!_.emissiveMap,Rt=!!_.metalnessMap,Ct=!!_.roughnessMap,Xt=_.anisotropy>0,N=_.clearcoat>0,Jt=_.diffuseRoughness>0,ot=_.dispersion>0,qe=_.retroreflectivity>0,ce=_.iridescence>0,lt=_.sheen>0,Ie=_.transmission>0,De=Xt&&!!_.anisotropyMap,A=N&&!!_.clearcoatMap,x=N&&!!_.clearcoatNormalMap,B=N&&!!_.clearcoatRoughnessMap,ne=Jt&&!!_.diffuseRoughnessMap,$=ce&&!!_.iridescenceMap,he=ce&&!!_.iridescenceThicknessMap,me=lt&&!!_.sheenColorMap,Z=lt&&!!_.sheenRoughnessMap,K=!!_.specularMap,de=!!_.specularColorMap,C=!!_.specularIntensityMap,J=Ie&&!!_.transmissionMap,Y=Ie&&!!_.thicknessMap,fe=!!_.gradientMap,le=!!_.alphaMap,ue=_.alphaTest>0,Pe=!!_.alphaHash,We=!!_.extensions,oe=In;_.toneMapped&&(_e===null||_e.isXRRenderTarget===!0)&&(oe=i.toneMapping);let Le=Ue?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ve={shaderID:te,shaderType:_.type,shaderName:_.name,vertexShader:ae,fragmentShader:F,defines:_.defines,customVertexShaderID:ee,customFragmentShaderID:se,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:Ee,batchingColor:Ee&&P._colorsTexture!==null,instancing:Me,instancingColor:Me&&P.instanceColor!==null,instancingMorph:Me&&P.morphTexture!==null,outputColorSpace:_e===null?i.outputColorSpace:_e.isXRRenderTarget===!0?_e.texture.colorSpace:Ye.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:re,matcap:Re,envMap:Fe,envMapMode:Fe&&H.mapping,envMapPMREM:Ue,envMapMaxLod:Ue?Le.length-1:null,envMapSize:Ue?Le[0].width:null,aoMap:rt,lightMap:et,bumpMap:ft,normalMap:Oe,displacementMap:Wt,emissiveMap:at,normalMapObjectSpace:Oe&&_.normalMapType===tu,normalMapTangentSpace:Oe&&_.normalMapType===Mr,packedNormalMap:Oe&&_.normalMapType===Mr&&w0(_.normalMap.format),metalnessMap:Rt,roughnessMap:Ct,anisotropy:Xt,anisotropyMap:De,clearcoat:N,clearcoatMap:A,clearcoatNormalMap:x,clearcoatRoughnessMap:B,diffuseRoughness:Jt,diffuseRoughnessMap:ne,dispersion:ot,retroreflection:qe,iridescence:ce,iridescenceMap:$,iridescenceThicknessMap:he,sheen:lt,sheenColorMap:me,sheenRoughnessMap:Z,specularMap:K,specularColorMap:de,specularIntensityMap:C,transmission:Ie,transmissionMap:J,thicknessMap:Y,gradientMap:fe,opaque:_.transparent===!1&&_.blending===Ss&&_.alphaToCoverage===!1,alphaMap:le,alphaTest:ue,alphaHash:Pe,combine:_.combine,mapUv:re&&f(_.map.channel),aoMapUv:rt&&f(_.aoMap.channel),lightMapUv:et&&f(_.lightMap.channel),bumpMapUv:ft&&f(_.bumpMap.channel),normalMapUv:Oe&&f(_.normalMap.channel),displacementMapUv:Wt&&f(_.displacementMap.channel),emissiveMapUv:at&&f(_.emissiveMap.channel),metalnessMapUv:Rt&&f(_.metalnessMap.channel),roughnessMapUv:Ct&&f(_.roughnessMap.channel),anisotropyMapUv:De&&f(_.anisotropyMap.channel),clearcoatMapUv:A&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:$&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:he&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:me&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(_.sheenRoughnessMap.channel),specularMapUv:K&&f(_.specularMap.channel),specularColorMapUv:de&&f(_.specularColorMap.channel),specularIntensityMapUv:C&&f(_.specularIntensityMap.channel),transmissionMapUv:J&&f(_.transmissionMap.channel),thicknessMapUv:Y&&f(_.thicknessMap.channel),alphaMapUv:le&&f(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Oe||Xt),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!I.attributes.uv&&(re||le),fog:!!k,useFog:_.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&Oe===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ie,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:Ae,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:O.filter(xe=>xe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:oe,decodeVideoTexture:re&&_.map.isVideoTexture===!0&&Ye.getTransfer(_.map.colorSpace)===it,decodeVideoTextureEmissive:at&&_.emissiveMap.isVideoTexture===!0&&Ye.getTransfer(_.emissiveMap.colorSpace)===it,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ft,flipSided:_.side===Ot,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:We&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(We&&_.extensions.multiDraw===!0||Ee)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Ve.vertexUv1s=l.has(1),Ve.vertexUv2s=l.has(2),Ve.vertexUv3s=l.has(3),l.clear(),Ve}function y(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let U in _.defines)S.push(U),S.push(_.defines[U]);return _.isRawShaderMaterial===!1&&(m(S,_),p(S,_),S.push(i.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function m(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function p(_,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function b(_){let S=d[_.type],U;if(S){let R=Nn[S];U=fu.clone(R.uniforms)}else U=_.uniforms;return U}function T(_,S){let U=h.get(S);return U!==void 0?++U.usedTimes:(U=new T0(i,S,_,s),c.push(U),h.set(S,U)),U}function M(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function w(){o.dispose()}return{getParameters:g,getProgramCacheKey:y,getUniforms:b,acquireProgram:T,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:w}}function R0(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function C0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Nu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Du(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,y,m,p){let b=i[e];return b===void 0?(b={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:m,group:p},i[e]=b):(b.id=d.id,b.object=d,b.geometry=f,b.material=g,b.materialVariant=a(d),b.groupOrder=y,b.renderOrder=d.renderOrder,b.z=m,b.group=p),e++,b}function l(d,f,g,y,m,p,b){b.reversedDepth===!0&&(m=-m);let T=o(d,f,g,y,m,p);g.transmission>0?n.push(T):g.transparent===!0?s.push(T):t.push(T)}function c(d,f,g,y,m,p){let b=o(d,f,g,y,m,p);g.transmission>0?n.unshift(b):g.transparent===!0?s.unshift(b):t.unshift(b)}function h(d,f){t.length>1&&t.sort(d||C0),n.length>1&&n.sort(f||Nu),s.length>1&&s.sort(f||Nu)}function u(){for(let d=e,f=i.length;d<f;d++){let g=i[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function I0(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Du,i.set(n,[a])):s>=r.length?(a=new Du,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function P0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Ne};break;case"SpotLight":t={position:new D,direction:new D,color:new Ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ne,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ne,groundColor:new Ne};break;case"RectAreaLight":t={color:new Ne,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function L0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new He,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var N0=0;function D0(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function U0(i){let e=new P0,t=L0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);let s=new D,r=new ze,a=new ze;function o(c){let h=0,u=0,d=0;for(let O=0;O<9;O++)n.probe[O].set(0,0,0);let f=0,g=0,y=0,m=0,p=0,b=0,T=0,M=0,E=0,w=0,_=0,S=0,U=0,R=0;c.sort(D0);for(let O=0,k=c.length;O<k;O++){let I=c[O],V=I.color,q=I.intensity,H=I.distance,te=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===fi?te=I.shadow.map.texture:te=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=V.r*q,u+=V.g*q,d+=V.b*q;else if(I.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(I.sh.coefficients[X],q);R++}else if(I.isSunLight){let X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,Q=t.get(I);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[g]=Q,n.sunShadowMap[g]=te;let Ae=j.getViewportCount();for(let ae=0;ae<Ae;ae++)n.sunShadowMatrix[y+ae]=j.getMatrix(ae),n.sunShadowCascade[y+ae]=j._cascadeData[ae];y+=Ae,g++}n.sun[f]=X,f++}else if(I.isDirectionalLight){let X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,Q=t.get(I);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,n.directionalShadow[m]=Q,n.directionalShadowMap[m]=te,n.directionalShadowMatrix[m]=I.shadow.matrix,E++}n.directional[m]=X,m++}else if(I.isSpotLight){let X=e.get(I);X.position.setFromMatrixPosition(I.matrixWorld),X.color.copy(V).multiplyScalar(q),X.distance=H,X.coneCos=Math.cos(I.angle),X.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),X.decay=I.decay,n.spot[b]=X;let j=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,j.updateMatrices(I),I.castShadow&&U++),n.spotLightMatrix[b]=j.matrix,I.castShadow){let Q=t.get(I);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,n.spotShadow[b]=Q,n.spotShadowMap[b]=te,_++}b++}else if(I.isRectAreaLight){let X=e.get(I);X.color.copy(V).multiplyScalar(q),X.halfWidth.set(I.width*.5,0,0),X.halfHeight.set(0,I.height*.5,0),n.rectArea[T]=X,T++}else if(I.isPointLight){let X=e.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),X.distance=I.distance,X.decay=I.decay,I.castShadow){let j=I.shadow,Q=t.get(I);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,Q.shadowCameraNear=j.camera.near,Q.shadowCameraFar=j.camera.far,n.pointShadow[p]=Q,n.pointShadowMap[p]=te,n.pointShadowMatrix[p]=I.shadow.matrix,w++}n.point[p]=X,p++}else if(I.isHemisphereLight){let X=e.get(I);X.skyColor.copy(I.color).multiplyScalar(q),X.groundColor.copy(I.groundColor).multiplyScalar(q),n.hemi[M]=X,M++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ye.LTC_FLOAT_1,n.rectAreaLTC2=ye.LTC_FLOAT_2):(n.rectAreaLTC1=ye.LTC_HALF_1,n.rectAreaLTC2=ye.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let P=n.hash;(P.sunLength!==f||P.directionalLength!==m||P.pointLength!==p||P.spotLength!==b||P.rectAreaLength!==T||P.hemiLength!==M||P.numSunShadows!==g||P.numDirectionalShadows!==E||P.numPointShadows!==w||P.numSpotShadows!==_||P.numSpotMaps!==S||P.numLightProbes!==R)&&(n.sun.length=f,n.directional.length=m,n.spot.length=b,n.rectArea.length=T,n.point.length=p,n.hemi.length=M,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-U,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=U,n.numLightProbes=R,P.sunLength=f,P.directionalLength=m,P.pointLength=p,P.spotLength=b,P.rectAreaLength=T,P.hemiLength=M,P.numSunShadows=g,P.numDirectionalShadows=E,P.numPointShadows=w,P.numSpotShadows=_,P.numSpotMaps=S,P.numLightProbes=R,n.version=N0++)}function l(c,h){let u=0,d=0,f=0,g=0,y=0,m=0,p=h.matrixWorldInverse;for(let b=0,T=c.length;b<T;b++){let M=c[b];if(M.isSunLight){let E=n.sun[u];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),u++}else if(M.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(p),d++}else if(M.isSpotLight){let E=n.spot[g];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(p),g++}else if(M.isRectAreaLight){let E=n.rectArea[y];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),a.identity(),r.copy(M.matrixWorld),r.premultiply(p),a.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),y++}else if(M.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),m++}}}return{setup:o,setupView:l,state:n}}function Uu(i){let e=new U0(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){n.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function O0(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Uu(i),e.set(s,[o])):r>=a.length?(o=new Uu(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var F0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,B0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,z0=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],k0=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Ou=new ze,br=new D,Yl=new D;function G0(i,e,t){let n=new ci,s=new He,r=new He,a=new Qe,o=new va,l=new Ma,c={},h=t.maxTextureSize,u={[Cn]:Ot,[Ot]:Cn,[Ft]:Ft},d=new un({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new He},radius:{value:4}},vertexShader:F0,fragmentShader:B0}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new Ut;g.setAttribute("position",new Dt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new tt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fr;let p=this.type;this.render=function(w,_,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===Ph&&(Ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fr);let U=i.getRenderTarget(),R=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Oi),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let k=p!==this.type;k&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(V=>V.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,V=w.length;I<V;I++){let q=w[I],H=q.shadow;if(H===void 0){Ce("WebGLShadowMap:",q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let te=H.getFrameExtents();s.multiply(te),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/te.x),s.x=r.x*te.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/te.y),s.y=r.y*te.y,H.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=X,H.map===null||k===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Ms){if(q.isPointLight){Ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new sn(s.x,s.y,{format:fi,type:Mn,minFilter:St,magFilter:St,generateMipmaps:!1}),H.map.texture.name=q.name+".shadowMap",H.map.depthTexture=new qn(s.x,s.y,an),H.map.depthTexture.name=q.name+".shadowMapDepth",H.map.depthTexture.format=Wn,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=xt,H.map.depthTexture.magFilter=xt}else q.isPointLight?(H.map=new Ar(s.x),H.map.depthTexture=new nr(s.x,vn)):(H.map=new sn(s.x,s.y),H.map.depthTexture=new qn(s.x,s.y,vn)),H.map.depthTexture.name=q.name+".shadowMap",H.map.depthTexture.format=Wn,this.type===fr?(H.map.depthTexture.compareFunction=X?Ul:Dl,H.map.depthTexture.minFilter=St,H.map.depthTexture.magFilter=St):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=xt,H.map.depthTexture.magFilter=xt);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let j=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();q.isPointLight!==!0&&H.updateMatrices(q,S);let Q=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:S.layers;for(let Ae=0;Ae<j;Ae++){let ae=H.getCamera(Ae);if(q.isPointLight){let F=H.camera,ee=H.matrix,se=q.distance||F.far;se!==F.far&&(F.far=se,F.updateProjectionMatrix()),br.setFromMatrixPosition(q.matrixWorld),F.position.copy(br),Yl.copy(F.position),Yl.add(z0[Ae]),F.up.copy(k0[Ae]),F.lookAt(Yl),F.updateMatrixWorld(),ee.makeTranslation(-br.x,-br.y,-br.z),Ou.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Ou,F.coordinateSystem,F.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,Ae),i.clear();else{Ae===0&&(i.setRenderTarget(H.map),i.clear());let F=H.getViewport(Ae);a.set(r.x*F.x,r.y*F.y,r.x*F.z,r.y*F.w),O.viewport(a)}n=H.getFrustum(Ae),M(_,S,ae,q,Q,this.type)}H.isPointLightShadow!==!0&&this.type===Ms&&b(H,S),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(U,R,P)};function b(w,_){let S=e.update(y);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new sn(s.x,s.y,{format:fi,type:Mn}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(_,null,S,d,y,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(_,null,S,f,y,null)}function T(w,_,S,U){let R=null,P=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)R=P;else if(R=S.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let O=R.uuid,k=_.uuid,I=c[O];I===void 0&&(I={},c[O]=I);let V=I[k];V===void 0&&(V=R.clone(),I[k]=V,_.addEventListener("dispose",E)),R=V}if(R.visible=_.visible,R.wireframe=_.wireframe,U===Ms?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:u[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,S.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let O=i.properties.get(R);O.light=S}return R}function M(w,_,S,U,R,P){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&P===Ms)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let I=e.update(w),V=w.material;if(Array.isArray(V)){let q=I.groups;for(let H=0,te=q.length;H<te;H++){let X=q[H],j=V[X.materialIndex];if(j&&j.visible){let Q=T(w,j,U,P);w.onBeforeShadow(i,w,_,S,I,Q,X),i.renderBufferDirect(S,null,I,Q,w,X),w.onAfterShadow(i,w,_,S,I,Q,X)}}}else if(V.visible){let q=T(w,V,U,P);w.onBeforeShadow(i,w,_,S,I,q,null),i.renderBufferDirect(S,null,I,q,w,null),w.onAfterShadow(i,w,_,S,I,q,null)}}let k=w.children;for(let I=0,V=k.length;I<V;I++)M(k[I],_,S,U,R,P)}function E(w){w.target.removeEventListener("dispose",E);for(let S in c){let U=c[S],R=w.target.uuid;R in U&&(U[R].dispose(),delete U[R])}}}function H0(i,e){function t(){let C=!1,J=new Qe,Y=null,fe=new Qe(0,0,0,0);return{setMask:function(le){Y!==le&&!C&&(i.colorMask(le,le,le,le),Y=le)},setLocked:function(le){C=le},setClear:function(le,ue,Pe,We,oe){oe===!0&&(le*=We,ue*=We,Pe*=We),J.set(le,ue,Pe,We),fe.equals(J)===!1&&(i.clearColor(le,ue,Pe,We),fe.copy(J))},reset:function(){C=!1,Y=null,fe.set(-1,0,0,0)}}}function n(){let C=!1,J=!1,Y=null,fe=null,le=null;return{setReversed:function(ue){if(J!==ue){let Pe=e.get("EXT_clip_control");ue?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),J=ue;let We=le;le=null,this.setClear(We)}},getReversed:function(){return J},setTest:function(ue){ue?ie(i.DEPTH_TEST):Me(i.DEPTH_TEST)},setMask:function(ue){Y!==ue&&!C&&(i.depthMask(ue),Y=ue)},setFunc:function(ue){if(J&&(ue=uu[ue]),fe!==ue){switch(ue){case aa:i.depthFunc(i.NEVER);break;case oa:i.depthFunc(i.ALWAYS);break;case la:i.depthFunc(i.LESS);break;case ss:i.depthFunc(i.LEQUAL);break;case ca:i.depthFunc(i.EQUAL);break;case ha:i.depthFunc(i.GEQUAL);break;case ua:i.depthFunc(i.GREATER);break;case da:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}fe=ue}},setLocked:function(ue){C=ue},setClear:function(ue){le!==ue&&(le=ue,J&&(ue=1-ue),i.clearDepth(ue))},reset:function(){C=!1,Y=null,fe=null,le=null,J=!1}}}function s(){let C=!1,J=null,Y=null,fe=null,le=null,ue=null,Pe=null,We=null,oe=null;return{setTest:function(Le){C||(Le?ie(i.STENCIL_TEST):Me(i.STENCIL_TEST))},setMask:function(Le){J!==Le&&!C&&(i.stencilMask(Le),J=Le)},setFunc:function(Le,Ve,xe){(Y!==Le||fe!==Ve||le!==xe)&&(i.stencilFunc(Le,Ve,xe),Y=Le,fe=Ve,le=xe)},setOp:function(Le,Ve,xe){(ue!==Le||Pe!==Ve||We!==xe)&&(i.stencilOp(Le,Ve,xe),ue=Le,Pe=Ve,We=xe)},setLocked:function(Le){C=Le},setClear:function(Le){oe!==Le&&(i.clearStencil(Le),oe=Le)},reset:function(){C=!1,J=null,Y=null,fe=null,le=null,ue=null,Pe=null,We=null,oe=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,g=[],y=null,m=!1,p=null,b=null,T=null,M=null,E=null,w=null,_=null,S=new Ne(0,0,0),U=0,R=!1,P=null,O=null,k=null,I=null,V=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,te=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(X)[1]),H=te>=1):X.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),H=te>=2);let j=null,Q={},Ae=i.getParameter(i.SCISSOR_BOX),ae=i.getParameter(i.VIEWPORT),F=new Qe().fromArray(Ae),ee=new Qe().fromArray(ae);function se(C,J,Y,fe){let le=new Uint8Array(4),ue=i.createTexture();i.bindTexture(C,ue),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Pe=0;Pe<Y;Pe++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,fe,0,i.RGBA,i.UNSIGNED_BYTE,le):i.texImage2D(J+Pe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,le);return ue}let _e={};_e[i.TEXTURE_2D]=se(i.TEXTURE_2D,i.TEXTURE_2D,1),_e[i.TEXTURE_CUBE_MAP]=se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_e[i.TEXTURE_2D_ARRAY]=se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_e[i.TEXTURE_3D]=se(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(i.DEPTH_TEST),a.setFunc(ss),ft(!1),Oe(fl),ie(i.CULL_FACE),rt(Oi);function ie(C){h[C]!==!0&&(i.enable(C),h[C]=!0)}function Me(C){h[C]!==!1&&(i.disable(C),h[C]=!1)}function Ee(C,J){return d[C]!==J?(i.bindFramebuffer(C,J),d[C]=J,C===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=J),C===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=J),!0):!1}function re(C,J){let Y=g,fe=!1;if(C){Y=f.get(J),Y===void 0&&(Y=[],f.set(J,Y));let le=C.textures;if(Y.length!==le.length||Y[0]!==i.COLOR_ATTACHMENT0){for(let ue=0,Pe=le.length;ue<Pe;ue++)Y[ue]=i.COLOR_ATTACHMENT0+ue;Y.length=le.length,fe=!0}}else Y[0]!==i.BACK&&(Y[0]=i.BACK,fe=!0);fe&&i.drawBuffers(Y)}function Re(C){return y!==C?(i.useProgram(C),y=C,!0):!1}let Fe={[Fi]:i.FUNC_ADD,[Nh]:i.FUNC_SUBTRACT,[Dh]:i.FUNC_REVERSE_SUBTRACT};Fe[Uh]=i.MIN,Fe[Oh]=i.MAX;let Ue={[Fh]:i.ZERO,[Bh]:i.ONE,[zh]:i.SRC_COLOR,[_l]:i.SRC_ALPHA,[Xh]:i.SRC_ALPHA_SATURATE,[Vh]:i.DST_COLOR,[Gh]:i.DST_ALPHA,[kh]:i.ONE_MINUS_SRC_COLOR,[xl]:i.ONE_MINUS_SRC_ALPHA,[Wh]:i.ONE_MINUS_DST_COLOR,[Hh]:i.ONE_MINUS_DST_ALPHA,[qh]:i.CONSTANT_COLOR,[Yh]:i.ONE_MINUS_CONSTANT_COLOR,[Zh]:i.CONSTANT_ALPHA,[Kh]:i.ONE_MINUS_CONSTANT_ALPHA};function rt(C,J,Y,fe,le,ue,Pe,We,oe,Le){if(C===Oi){m===!0&&(Me(i.BLEND),m=!1);return}if(m===!1&&(ie(i.BLEND),m=!0),C!==Lh){if(C!==p||Le!==R){if((b!==Fi||E!==Fi)&&(i.blendEquation(i.FUNC_ADD),b=Fi,E=Fi),Le)switch(C){case Ss:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFunc(i.ONE,i.ONE);break;case ml:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case gl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Be("WebGLState: Invalid blending: ",C);break}else switch(C){case Ss:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ml:Be("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gl:Be("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Be("WebGLState: Invalid blending: ",C);break}T=null,M=null,w=null,_=null,S.set(0,0,0),U=0,p=C,R=Le}return}le=le||J,ue=ue||Y,Pe=Pe||fe,(J!==b||le!==E)&&(i.blendEquationSeparate(Fe[J],Fe[le]),b=J,E=le),(Y!==T||fe!==M||ue!==w||Pe!==_)&&(i.blendFuncSeparate(Ue[Y],Ue[fe],Ue[ue],Ue[Pe]),T=Y,M=fe,w=ue,_=Pe),(We.equals(S)===!1||oe!==U)&&(i.blendColor(We.r,We.g,We.b,oe),S.copy(We),U=oe),p=C,R=!1}function et(C,J){C.side===Ft?Me(i.CULL_FACE):ie(i.CULL_FACE);let Y=C.side===Ot;J&&(Y=!Y),ft(Y),C.blending===Ss&&C.transparent===!1?rt(Oi):rt(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let fe=C.stencilWrite;o.setTest(fe),fe&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),at(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?ie(i.SAMPLE_ALPHA_TO_COVERAGE):Me(i.SAMPLE_ALPHA_TO_COVERAGE)}function ft(C){P!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),P=C)}function Oe(C){C!==Ch?(ie(i.CULL_FACE),C!==O&&(C===fl?i.cullFace(i.BACK):C===Ih?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Me(i.CULL_FACE),O=C}function Wt(C){C!==k&&(H&&i.lineWidth(C),k=C)}function at(C,J,Y){C?(ie(i.POLYGON_OFFSET_FILL),(I!==J||V!==Y)&&(I=J,V=Y,a.getReversed()&&(J=-J,Y=-Y),i.polygonOffset(J,Y))):Me(i.POLYGON_OFFSET_FILL)}function Rt(C){C?ie(i.SCISSOR_TEST):Me(i.SCISSOR_TEST)}function Ct(C){C===void 0&&(C=i.TEXTURE0+q-1),j!==C&&(i.activeTexture(C),j=C)}function Xt(C,J,Y){Y===void 0&&(j===null?Y=i.TEXTURE0+q-1:Y=j);let fe=Q[Y];fe===void 0&&(fe={type:void 0,texture:void 0},Q[Y]=fe),(fe.type!==C||fe.texture!==J)&&(j!==Y&&(i.activeTexture(Y),j=Y),i.bindTexture(C,J||_e[C]),fe.type=C,fe.texture=J)}function N(){let C=Q[j];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function Jt(){try{i.compressedTexImage2D(...arguments)}catch(C){Be("WebGLState:",C)}}function ot(){try{i.compressedTexImage3D(...arguments)}catch(C){Be("WebGLState:",C)}}function qe(){try{i.texSubImage2D(...arguments)}catch(C){Be("WebGLState:",C)}}function ce(){try{i.texSubImage3D(...arguments)}catch(C){Be("WebGLState:",C)}}function lt(){try{i.compressedTexSubImage2D(...arguments)}catch(C){Be("WebGLState:",C)}}function Ie(){try{i.compressedTexSubImage3D(...arguments)}catch(C){Be("WebGLState:",C)}}function De(){try{i.texStorage2D(...arguments)}catch(C){Be("WebGLState:",C)}}function A(){try{i.texStorage3D(...arguments)}catch(C){Be("WebGLState:",C)}}function x(){try{i.texImage2D(...arguments)}catch(C){Be("WebGLState:",C)}}function B(){try{i.texImage3D(...arguments)}catch(C){Be("WebGLState:",C)}}function ne(C){return u[C]!==void 0?u[C]:i.getParameter(C)}function $(C,J){u[C]!==J&&(i.pixelStorei(C,J),u[C]=J)}function he(C){F.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),F.copy(C))}function me(C){ee.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),ee.copy(C))}function Z(C,J){let Y=c.get(J);Y===void 0&&(Y=new WeakMap,c.set(J,Y));let fe=Y.get(C);fe===void 0&&(fe=i.getUniformBlockIndex(J,C.name),i.uniformBlockBinding(J,fe,fe),Y.set(C,fe))}function K(C,J,Y){let le=c.get(J).get(C);l[le]!==Y&&(i.bindBufferBase(i.UNIFORM_BUFFER,le,Y),l[le]=Y)}function de(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,Q={},d={},l={},f=new WeakMap,g=[],y=null,m=!1,p=null,b=null,T=null,M=null,E=null,w=null,_=null,S=new Ne(0,0,0),U=0,R=!1,P=null,O=null,k=null,I=null,V=null,F.set(0,0,i.canvas.width,i.canvas.height),ee.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:Me,bindFramebuffer:Ee,drawBuffers:re,useProgram:Re,setBlending:rt,setMaterial:et,setFlipSided:ft,setCullFace:Oe,setLineWidth:Wt,setPolygonOffset:at,setScissorTest:Rt,activeTexture:Ct,bindTexture:Xt,unbindTexture:N,compressedTexImage2D:Jt,compressedTexImage3D:ot,texImage2D:x,texImage3D:B,pixelStorei:$,getParameter:ne,updateUBOMapping:Z,uniformBlockBinding:K,texStorage2D:De,texStorage3D:A,texSubImage2D:qe,texSubImage3D:ce,compressedTexSubImage2D:lt,compressedTexSubImage3D:Ie,scissor:he,viewport:me,reset:de}}function V0(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new He,h=new WeakMap,u=new Set,d,f=new WeakMap,g=new Set,y=new FinalizationRegistry(A=>g.delete(A)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(A,x){return m?new OffscreenCanvas(A,x):os("canvas")}function b(A,x,B){let ne=1,$=De(A);if(($.width>B||$.height>B)&&(ne=B/Math.max($.width,$.height)),ne<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let he=Math.floor(ne*$.width),me=Math.floor(ne*$.height);d===void 0&&(d=p(he,me));let Z=x?p(he,me):d;return Z.width=he,Z.height=me,Z.getContext("2d").drawImage(A,0,0,he,me),Ce("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+he+"x"+me+")."),Z}else return"data"in A&&Ce("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),A;return A}function T(A){return A.generateMipmaps}function M(A){i.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(A,x,B,ne,$,he=!1){if(A!==null){if(i[A]!==void 0)return i[A];Ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let me;ne&&(me=e.get("EXT_texture_norm16"),me||Ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=x;if(x===i.RED&&(B===i.FLOAT&&(Z=i.R32F),B===i.HALF_FLOAT&&(Z=i.R16F),B===i.UNSIGNED_BYTE&&(Z=i.R8),B===i.UNSIGNED_SHORT&&me&&(Z=me.R16_EXT),B===i.SHORT&&me&&(Z=me.R16_SNORM_EXT)),x===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.R8UI),B===i.UNSIGNED_SHORT&&(Z=i.R16UI),B===i.UNSIGNED_INT&&(Z=i.R32UI),B===i.BYTE&&(Z=i.R8I),B===i.SHORT&&(Z=i.R16I),B===i.INT&&(Z=i.R32I)),x===i.RG&&(B===i.FLOAT&&(Z=i.RG32F),B===i.HALF_FLOAT&&(Z=i.RG16F),B===i.UNSIGNED_BYTE&&(Z=i.RG8),B===i.UNSIGNED_SHORT&&me&&(Z=me.RG16_EXT),B===i.SHORT&&me&&(Z=me.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RG8UI),B===i.UNSIGNED_SHORT&&(Z=i.RG16UI),B===i.UNSIGNED_INT&&(Z=i.RG32UI),B===i.BYTE&&(Z=i.RG8I),B===i.SHORT&&(Z=i.RG16I),B===i.INT&&(Z=i.RG32I)),x===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),B===i.UNSIGNED_INT&&(Z=i.RGB32UI),B===i.BYTE&&(Z=i.RGB8I),B===i.SHORT&&(Z=i.RGB16I),B===i.INT&&(Z=i.RGB32I)),x===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),B===i.UNSIGNED_INT&&(Z=i.RGBA32UI),B===i.BYTE&&(Z=i.RGBA8I),B===i.SHORT&&(Z=i.RGBA16I),B===i.INT&&(Z=i.RGBA32I)),x===i.RGB&&(B===i.UNSIGNED_SHORT&&me&&(Z=me.RGB16_EXT),B===i.SHORT&&me&&(Z=me.RGB16_SNORM_EXT),B===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),x===i.RGBA){let K=he?Ws:Ye.getTransfer($);B===i.FLOAT&&(Z=i.RGBA32F),B===i.HALF_FLOAT&&(Z=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Z=K===it?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT&&me&&(Z=me.RGBA16_EXT),B===i.SHORT&&me&&(Z=me.RGBA16_SNORM_EXT),B===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function _(A,x){let B;return A?x===null||x===vn||x===ki?B=i.DEPTH24_STENCIL8:x===an?B=i.DEPTH32F_STENCIL8:x===As&&(B=i.DEPTH24_STENCIL8,Ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===vn||x===ki?B=i.DEPTH_COMPONENT24:x===an?B=i.DEPTH_COMPONENT32F:x===As&&(B=i.DEPTH_COMPONENT16),B}function S(A,x){return T(A)===!0||A.isFramebufferTexture&&A.minFilter!==xt&&A.minFilter!==St?Math.log2(Math.max(x.width,x.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?x.mipmaps.length:1}function U(A){let x=new WeakRef(A);n.get(A).__ref=x,g.add(x),y.register(A,x,x)}function R(A){let x=n.get(A).__ref;x!==void 0&&(g.delete(x),y.unregister(x))}function P(A){k(A.target)}function O(A){I(A.target)}function k(A){A.removeEventListener("dispose",P),R(A),q(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&u.delete(A)}function I(A){A.removeEventListener("dispose",O),R(A),te(A)}function V(){for(let A of g){let x=A.deref();x!==void 0&&(x.isRenderTarget===!0?I(x):k(x))}g.clear(),u.clear()}function q(A){let x=n.get(A);if(x.__webglInit===void 0)return;let B=A.source,ne=f.get(B);if(ne){let $=ne[x.__cacheKey];$.usedTimes--,$.usedTimes===0&&H(A),Object.keys(ne).length===0&&f.delete(B)}n.remove(A)}function H(A){let x=n.get(A);i.deleteTexture(x.__webglTexture);let B=A.source,ne=f.get(B);delete ne[x.__cacheKey],a.memory.textures--}function te(A){let x=n.get(A);x.__depthDisposeCallback&&x.__depthDisposeCallback();let B=A.depthTexture;if(B&&B.renderTarget===A&&k(B),A.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(x.__webglFramebuffer[$]))for(let he=0;he<x.__webglFramebuffer[$].length;he++)i.deleteFramebuffer(x.__webglFramebuffer[$][he]);else i.deleteFramebuffer(x.__webglFramebuffer[$]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[$])}else{if(Array.isArray(x.__webglFramebuffer))for(let $=0;$<x.__webglFramebuffer.length;$++)i.deleteFramebuffer(x.__webglFramebuffer[$]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let $=0;$<x.__webglColorRenderbuffer.length;$++)x.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[$]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ne=A.textures;for(let $=0,he=ne.length;$<he;$++){let me=n.get(ne[$]);me.__webglTexture&&(i.deleteTexture(me.__webglTexture),a.memory.textures--),n.remove(ne[$])}n.remove(A)}let X=0;function j(){X=0}function Q(){return X}function Ae(A){X=A}function ae(){let A=X;return A>=s.maxTextures&&Ce("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,A}function F(A){let x=[];return x.push(A.wrapS),x.push(A.wrapT),x.push(A.wrapR||0),x.push(A.magFilter),x.push(A.minFilter),x.push(A.anisotropy),x.push(A.internalFormat),x.push(A.format),x.push(A.type),x.push(A.generateMipmaps),x.push(A.mipmapsAutoUpdate),x.push(A.premultiplyAlpha),x.push(A.flipY),x.push(A.unpackAlignment),x.push(A.colorSpace),x.join()}function ee(A,x){let B=n.get(A);if(A.isVideoTexture&&lt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){let ne=A.image;if(ne===null)Ce("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)Ce("WebGLRenderer: Texture marked for update but image is incomplete");else{et(B,A,x);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+x)}function se(A,x){let B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){et(B,A,x);return}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+x)}function _e(A,x){let B=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){et(B,A,x);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+x)}function ie(A,x){let B=n.get(A);if(A.version>0&&B.__version!==A.version){ft(B,A,x);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+x)}let Me={[Tn]:i.REPEAT,[ln]:i.CLAMP_TO_EDGE,[rs]:i.MIRRORED_REPEAT},Ee={[xt]:i.NEAREST,[Na]:i.NEAREST_MIPMAP_NEAREST,[zi]:i.NEAREST_MIPMAP_LINEAR,[St]:i.LINEAR,[Ts]:i.LINEAR_MIPMAP_NEAREST,[dn]:i.LINEAR_MIPMAP_LINEAR},re={[iu]:i.NEVER,[Ol]:i.ALWAYS,[su]:i.LESS,[Dl]:i.LEQUAL,[ru]:i.EQUAL,[Ul]:i.GEQUAL,[au]:i.GREATER,[ou]:i.NOTEQUAL};function Re(A,x){if(x.type===an&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===St||x.magFilter===Ts||x.magFilter===zi||x.magFilter===dn||x.minFilter===St||x.minFilter===Ts||x.minFilter===zi||x.minFilter===dn)&&Ce("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Me[x.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Me[x.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Me[x.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,Ee[x.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,Ee[x.minFilter]),x.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,re[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===xt||x.minFilter!==zi&&x.minFilter!==dn||x.type===an&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function Fe(A,x){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,x.addEventListener("dispose",P),U(x));let ne=x.source,$=f.get(ne);$===void 0&&($={},f.set(ne,$));let he=F(x);if(he!==A.__cacheKey){$[he]===void 0&&($[he]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),$[he].usedTimes++;let me=$[A.__cacheKey];me!==void 0&&($[A.__cacheKey].usedTimes--,me.usedTimes===0&&H(x)),A.__cacheKey=he,A.__webglTexture=$[he].texture}return B}function Ue(A,x,B){return Math.floor(Math.floor(A/B)/x)}function rt(A,x,B,ne){let he=A.updateRanges;if(he.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,B,ne,x.data);else{he.sort((C,J)=>C.start-J.start);let me=0;for(let C=1;C<he.length;C++){let J=he[me],Y=he[C],fe=J.start+J.count,le=Ue(Y.start,x.width,4),ue=Ue(J.start,x.width,4);Y.start<=fe+1&&le===ue&&Ue(Y.start+Y.count-1,x.width,4)===le?J.count=Math.max(J.count,Y.start+Y.count-J.start):(++me,he[me]=Y)}he.length=me+1;let Z=t.getParameter(i.UNPACK_ROW_LENGTH),K=t.getParameter(i.UNPACK_SKIP_PIXELS),de=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let C=0,J=he.length;C<J;C++){let Y=he[C],fe=Math.floor(Y.start/4),le=Math.ceil(Y.count/4),ue=fe%x.width,Pe=Math.floor(fe/x.width),We=le,oe=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(i.UNPACK_SKIP_ROWS,Pe),t.texSubImage2D(i.TEXTURE_2D,0,ue,Pe,We,oe,B,ne,x.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Z),t.pixelStorei(i.UNPACK_SKIP_PIXELS,K),t.pixelStorei(i.UNPACK_SKIP_ROWS,de)}}function et(A,x,B){let ne=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ne=i.TEXTURE_3D);let $=Fe(A,x),he=x.source;t.bindTexture(ne,A.__webglTexture,i.TEXTURE0+B);let me=n.get(he);if(he.version!==me.__version||$===!0){if(t.activeTexture(i.TEXTURE0+B),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let oe=Ye.getPrimaries(Ye.workingColorSpace),Le=x.colorSpace===Qn?null:Ye.getPrimaries(x.colorSpace),Ve=x.colorSpace===Qn||oe===Le?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve)}t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let K=b(x.image,!1,s.maxTextureSize);K=Ie(x,K);let de=r.convert(x.format,x.colorSpace),C=r.convert(x.type),J=w(x.internalFormat,de,C,x.normalized,x.colorSpace,x.isVideoTexture);Re(ne,x);let Y,fe=x.mipmaps,le=x.isVideoTexture!==!0,ue=me.__version===void 0||$===!0,Pe=he.dataReady,We=S(x,K);if(x.isDepthTexture)J=_(x.format===jn,x.type),ue&&(le?t.texStorage2D(i.TEXTURE_2D,1,J,K.width,K.height):t.texImage2D(i.TEXTURE_2D,0,J,K.width,K.height,0,de,C,null));else if(x.isDataTexture)if(fe.length>0){le&&ue&&t.texStorage2D(i.TEXTURE_2D,We,J,fe[0].width,fe[0].height);for(let oe=0,Le=fe.length;oe<Le;oe++)Y=fe[oe],le?Pe&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,Y.width,Y.height,de,C,Y.data):t.texImage2D(i.TEXTURE_2D,oe,J,Y.width,Y.height,0,de,C,Y.data);x.generateMipmaps=!1}else le?(ue&&t.texStorage2D(i.TEXTURE_2D,We,J,K.width,K.height),Pe&&rt(x,K,de,C)):t.texImage2D(i.TEXTURE_2D,0,J,K.width,K.height,0,de,C,K.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){le&&ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,We,J,fe[0].width,fe[0].height,K.depth);for(let oe=0,Le=fe.length;oe<Le;oe++)if(Y=fe[oe],x.format!==fn)if(de!==null)if(le){if(Pe)if(x.layerUpdates.size>0){let Ve=Xl(Y.width,Y.height,x.format,x.type);for(let xe of x.layerUpdates){let st=Y.data.subarray(xe*Ve/Y.data.BYTES_PER_ELEMENT,(xe+1)*Ve/Y.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,xe,Y.width,Y.height,1,de,st)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,Y.width,Y.height,K.depth,de,Y.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,oe,J,Y.width,Y.height,K.depth,0,Y.data,0,0);else Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else le?Pe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,Y.width,Y.height,K.depth,de,C,Y.data):t.texImage3D(i.TEXTURE_2D_ARRAY,oe,J,Y.width,Y.height,K.depth,0,de,C,Y.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{le&&ue&&t.texStorage2D(i.TEXTURE_2D,We,J,fe[0].width,fe[0].height);for(let oe=0,Le=fe.length;oe<Le;oe++)Y=fe[oe],x.format!==fn?de!==null?le?Pe&&t.compressedTexSubImage2D(i.TEXTURE_2D,oe,0,0,Y.width,Y.height,de,Y.data):t.compressedTexImage2D(i.TEXTURE_2D,oe,J,Y.width,Y.height,0,Y.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?Pe&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,Y.width,Y.height,de,C,Y.data):t.texImage2D(i.TEXTURE_2D,oe,J,Y.width,Y.height,0,de,C,Y.data)}else if(x.isDataArrayTexture)if(le){if(ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,We,J,K.width,K.height,K.depth),Pe)if(x.layerUpdates.size>0){let oe=Xl(K.width,K.height,x.format,x.type);for(let Le of x.layerUpdates){let Ve=K.data.subarray(Le*oe/K.data.BYTES_PER_ELEMENT,(Le+1)*oe/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Le,K.width,K.height,1,de,C,Ve)}x.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,de,C,K.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,J,K.width,K.height,K.depth,0,de,C,K.data);else if(x.isData3DTexture)le?(ue&&t.texStorage3D(i.TEXTURE_3D,We,J,K.width,K.height,K.depth),Pe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,de,C,K.data)):t.texImage3D(i.TEXTURE_3D,0,J,K.width,K.height,K.depth,0,de,C,K.data);else if(x.isFramebufferTexture){if(ue)if(le)t.texStorage2D(i.TEXTURE_2D,We,J,K.width,K.height);else{let oe=K.width,Le=K.height;for(let Ve=0;Ve<We;Ve++)t.texImage2D(i.TEXTURE_2D,Ve,J,oe,Le,0,de,C,null),oe>>=1,Le>>=1}}else if(x.isHTMLTexture){if("texElementImage2D"in i){let oe=i.canvas;if(oe.hasAttribute("layoutsubtree")||oe.setAttribute("layoutsubtree","true"),K.parentNode!==oe){oe.appendChild(K),u.add(x),oe.onpaint=Le=>{let Ve=Le.changedElements;for(let xe of u)Ve.includes(xe.image)&&(xe.needsUpdate=!0)},oe.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,K);else{let Ve=i.RGBA,xe=i.RGBA,st=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ve,xe,st,K)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(fe.length>0){if(le&&ue){let oe=De(fe[0]);t.texStorage2D(i.TEXTURE_2D,We,J,oe.width,oe.height)}for(let oe=0,Le=fe.length;oe<Le;oe++)Y=fe[oe],le?Pe&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,de,C,Y):t.texImage2D(i.TEXTURE_2D,oe,J,de,C,Y);x.generateMipmaps=!1}else if(le){if(ue){let oe=De(K);t.texStorage2D(i.TEXTURE_2D,We,J,oe.width,oe.height)}Pe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,de,C,K)}else t.texImage2D(i.TEXTURE_2D,0,J,de,C,K);T(x)&&x.mipmapsAutoUpdate===!0&&M(ne),me.__version=he.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function ft(A,x,B){if(x.image.length!==6)return;let ne=Fe(A,x),$=x.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+B);let he=n.get($);if($.version!==he.__version||ne===!0){t.activeTexture(i.TEXTURE0+B);let me=Ye.getPrimaries(Ye.workingColorSpace),Z=x.colorSpace===Qn?null:Ye.getPrimaries(x.colorSpace),K=x.colorSpace===Qn||me===Z?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let de=x.isCompressedTexture||x.image[0].isCompressedTexture,C=x.image[0]&&x.image[0].isDataTexture,J=[];for(let xe=0;xe<6;xe++)!de&&!C?J[xe]=b(x.image[xe],!0,s.maxCubemapSize):J[xe]=C?x.image[xe].image:x.image[xe],J[xe]=Ie(x,J[xe]);let Y=J[0],fe=r.convert(x.format,x.colorSpace),le=r.convert(x.type),ue=w(x.internalFormat,fe,le,x.normalized,x.colorSpace),Pe=x.isVideoTexture!==!0,We=he.__version===void 0||ne===!0,oe=$.dataReady,Le=S(x,Y);Re(i.TEXTURE_CUBE_MAP,x);let Ve;if(x.isDepthTexture){if(ue=_(x.format===jn,x.type),We)if(Pe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ue,Y.width,Y.height);else for(let xe=0;xe<6;xe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,ue,Y.width,Y.height,0,fe,le,null)}else if(de){Pe&&We&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,ue,Y.width,Y.height);for(let xe=0;xe<6;xe++){Ve=J[xe].mipmaps;for(let st=0;st<Ve.length;st++){let It=Ve[st];x.format!==fn?fe!==null?Pe?oe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st,0,0,It.width,It.height,fe,It.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st,ue,It.width,It.height,0,It.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Pe?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st,0,0,It.width,It.height,fe,le,It.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st,ue,It.width,It.height,0,fe,le,It.data)}}}else{if(Ve=x.mipmaps,Pe&&We){Ve.length>0&&Le++;let xe=De(J[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,ue,xe.width,xe.height)}for(let xe=0;xe<6;xe++)if(C){Pe?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,J[xe].width,J[xe].height,fe,le,J[xe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,ue,J[xe].width,J[xe].height,0,fe,le,J[xe].data);for(let st=0;st<Ve.length;st++){let ei=Ve[st].image[xe].image;Pe?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st+1,0,0,ei.width,ei.height,fe,le,ei.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st+1,ue,ei.width,ei.height,0,fe,le,ei.data)}}else{Pe?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,fe,le,J[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,ue,fe,le,J[xe]);for(let st=0;st<Ve.length;st++){let It=Ve[st];Pe?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st+1,0,0,fe,le,It.image[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,st+1,ue,fe,le,It.image[xe])}}}T(x)&&x.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),he.__version=$.version,x.onUpdate&&x.onUpdate(x)}A.__version=x.version}function Oe(A,x,B,ne,$,he){let me=r.convert(B.format,B.colorSpace),Z=r.convert(B.type),K=w(B.internalFormat,me,Z,B.normalized,B.colorSpace),de=n.get(x),C=n.get(B);if(C.__renderTarget=x,!de.__hasExternalTextures){let J=Math.max(1,x.width>>he),Y=Math.max(1,x.height>>he);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?t.texImage3D($,he,K,J,Y,x.depth,0,me,Z,null):t.texImage2D($,he,K,J,Y,0,me,Z,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),ce(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,$,C.__webglTexture,0,qe(x)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,$,C.__webglTexture,he),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Wt(A,x,B){if(i.bindRenderbuffer(i.RENDERBUFFER,A),x.depthBuffer){let ne=x.depthTexture,$=ne&&ne.isDepthTexture?ne.type:null,he=_(x.stencilBuffer,$),me=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ce(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qe(x),he,x.width,x.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,qe(x),he,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,he,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,me,i.RENDERBUFFER,A)}else{let ne=x.textures;for(let $=0;$<ne.length;$++){let he=ne[$],me=r.convert(he.format,he.colorSpace),Z=r.convert(he.type),K=w(he.internalFormat,me,Z,he.normalized,he.colorSpace);ce(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qe(x),K,x.width,x.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,qe(x),K,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,K,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function at(A,x,B){let ne=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=n.get(x.depthTexture);$.__renderTarget=x;let he=ne?x.depthTexture.image[0]:x.depthTexture.image;(!$.__webglTexture||he.width!==x.width||he.height!==x.height)&&(he.width=x.width,he.height=x.height,x.depthTexture.needsUpdate=!0),ne?ie(x.depthTexture,0):ee(x.depthTexture,0);let me=$.__webglTexture,Z=qe(x),K=ne?i.TEXTURE_CUBE_MAP_POSITIVE_X+B:i.TEXTURE_2D,de=x.depthTexture.format===jn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===Wn)ce(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,K,me,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,de,K,me,0);else if(x.depthTexture.format===jn)ce(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,K,me,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,de,K,me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Rt(A){let x=n.get(A),B=A.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==A.depthTexture){let ne=A.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ne){let $=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ne.removeEventListener("dispose",$)};ne.addEventListener("dispose",$),x.__depthDisposeCallback=$}x.__boundDepthTexture=ne}if(A.depthTexture&&!x.__autoAllocateDepthBuffer)if(B)for(let ne=0;ne<6;ne++)at(x.__webglFramebuffer[ne],A,ne);else A.texture.mipmaps.length>0?at(x.__webglFramebuffer[0],A,0):at(x.__webglFramebuffer,A,0);else if(B){x.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[ne]),x.__webglDepthbuffer[ne]===void 0)x.__webglDepthbuffer[ne]=i.createRenderbuffer(),Wt(x.__webglDepthbuffer[ne],A,!1);else{let $=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=x.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,he),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,he)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),Wt(x.__webglDepthbuffer,A,!1);else{let $=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,he),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,he)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ct(A,x,B){let ne=n.get(A);x!==void 0&&Oe(ne.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Rt(A)}function Xt(A){let x=A.texture,B=n.get(A),ne=n.get(x);A.addEventListener("dispose",O),U(A);let $=A.textures,he=A.isWebGLCubeRenderTarget===!0,me=$.length>1;if(me||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=x.version,a.memory.textures++),he){B.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0){B.__webglFramebuffer[Z]=[];for(let K=0;K<x.mipmaps.length;K++)B.__webglFramebuffer[Z][K]=i.createFramebuffer()}else B.__webglFramebuffer[Z]=i.createFramebuffer()}else{if(x.mipmaps.length>0){B.__webglFramebuffer=[];for(let Z=0;Z<x.mipmaps.length;Z++)B.__webglFramebuffer[Z]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(me)for(let Z=0,K=$.length;Z<K;Z++){let de=n.get($[Z]);de.__webglTexture===void 0&&(de.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&ce(A)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Z=0;Z<$.length;Z++){let K=$[Z];B.__webglColorRenderbuffer[Z]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[Z]);let de=r.convert(K.format,K.colorSpace),C=r.convert(K.type),J=w(K.internalFormat,de,C,K.normalized,K.colorSpace,A.isXRRenderTarget===!0),Y=qe(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Y,J,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,B.__webglColorRenderbuffer[Z])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Wt(B.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(he){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),Re(i.TEXTURE_CUBE_MAP,x);for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)Oe(B.__webglFramebuffer[Z][K],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,K);else Oe(B.__webglFramebuffer[Z],A,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);T(x)?M(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(me){for(let Z=0,K=$.length;Z<K;Z++){let de=$[Z],C=n.get(de),J=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(J=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,C.__webglTexture),Re(J,de),Oe(B.__webglFramebuffer,A,de,i.COLOR_ATTACHMENT0+Z,J,0),T(de)&&M(J)}t.unbindTexture()}else{let Z=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Z=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,ne.__webglTexture),Re(Z,x),x.mipmaps.length>0)for(let K=0;K<x.mipmaps.length;K++)Oe(B.__webglFramebuffer[K],A,x,i.COLOR_ATTACHMENT0,Z,K);else Oe(B.__webglFramebuffer,A,x,i.COLOR_ATTACHMENT0,Z,0);T(x)?M(Z):x.mipmaps.length>0&&i.texParameteri(Z,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&Rt(A)}function N(A){let x=A.textures;for(let B=0,ne=x.length;B<ne;B++){let $=x[B];if(T($)&&$.mipmapsAutoUpdate===!0){let he=E(A),me=n.get($).__webglTexture;t.bindTexture(he,me),M(he),t.unbindTexture()}}}let Jt=[];function ot(A){if(A.samples>0){if(ce(A)===!1){let x=A.textures,B=A.width,ne=A.height,$=i.COLOR_BUFFER_BIT,he=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,me=n.get(A),Z=x.length>1;if(Z)for(let de=0;de<x.length;de++)t.bindFramebuffer(i.FRAMEBUFFER,me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,me.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let de=0;de<x.length;de++){if(A.resolveDepthBuffer&&(A.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),Z){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,me.__webglColorRenderbuffer[de]);let C=n.get(x[de]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,C,0)}i.blitFramebuffer(0,0,B,ne,0,0,B,ne,$,i.NEAREST),l===!0&&(Jt.length=0,Jt.push(i.COLOR_ATTACHMENT0+de),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Jt.push(he),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Jt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Z)for(let de=0;de<x.length;de++){t.bindFramebuffer(i.FRAMEBUFFER,me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,me.__webglColorRenderbuffer[de]);let C=n.get(x[de]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,C,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let x=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function qe(A){return Math.min(s.maxSamples,A.samples)}function ce(A){let x=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function lt(A){let x=a.render.frame;h.get(A)!==x&&(h.set(A,x),A.update())}function Ie(A,x){let B=A.colorSpace,ne=A.format,$=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==Zt&&B!==Qn&&(Ye.getTransfer(B)===it?(ne!==fn||$!==en)&&Ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Be("WebGLTextures: Unsupported texture color space:",B)),x}function De(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=ae,this.resetTextureUnits=j,this.getTextureUnits=Q,this.setTextureUnits=Ae,this.setTexture2D=ee,this.setTexture2DArray=se,this.setTexture3D=_e,this.setTextureCube=ie,this.rebindTextures=Ct,this.setupRenderTarget=Xt,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=Rt,this.setupFrameBufferTexture=Oe,this.useMultisampledRTT=ce,this.dispose=V}function W0(i,e){function t(n,s=Qn){let r,a=Ye.getTransfer(s);if(n===en)return i.UNSIGNED_BYTE;if(n===Ua)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Oa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Cl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Il)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===El)return i.BYTE;if(n===Rl)return i.SHORT;if(n===As)return i.UNSIGNED_SHORT;if(n===Da)return i.INT;if(n===vn)return i.UNSIGNED_INT;if(n===an)return i.FLOAT;if(n===Mn)return i.HALF_FLOAT;if(n===Pl)return i.ALPHA;if(n===Ll)return i.RGB;if(n===fn)return i.RGBA;if(n===Wn)return i.DEPTH_COMPONENT;if(n===jn)return i.DEPTH_STENCIL;if(n===Fa)return i.RED;if(n===Ba)return i.RED_INTEGER;if(n===fi)return i.RG;if(n===za)return i.RG_INTEGER;if(n===ka)return i.RGBA_INTEGER;if(n===pr||n===mr||n===gr||n===_r)if(a===it)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===pr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===pr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ga||n===Ha||n===Va||n===Wa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ga)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ha)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Va)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Wa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Xa||n===qa||n===Ya||n===Za||n===Ka||n===xr||n===Ja)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Xa||n===qa)return a===it?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ya)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Za)return r.COMPRESSED_R11_EAC;if(n===Ka)return r.COMPRESSED_SIGNED_R11_EAC;if(n===xr)return r.COMPRESSED_RG11_EAC;if(n===Ja)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===$a||n===ja||n===Qa||n===eo||n===to||n===no||n===io||n===so||n===ro||n===ao||n===oo||n===lo||n===co||n===ho)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===$a)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ja)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Qa)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===eo)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===to)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===no)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===io)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===so)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ro)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ao)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===oo)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===lo)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===co)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ho)return a===it?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===uo||n===fo||n===po)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===uo)return a===it?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===po)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===mo||n===go||n===yr||n===_o)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===mo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===go)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===_o)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ki?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var X0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,q0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ec=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ir(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new un({vertexShader:X0,fragmentShader:q0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new tt(new ui(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tc=class extends An{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,y=typeof XRWebGLBinding<"u",m=new ec,p={},b=t.getContextAttributes(),T=null,M=null,E=[],w=[],_=new He,S=null,U=null,R=new Mt;R.viewport=new Qe;let P=new Mt;P.viewport=new Qe;let O=[R,P],k=new Ca,I=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(F){let ee=E[F];return ee===void 0&&(ee=new hs,E[F]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(F){let ee=E[F];return ee===void 0&&(ee=new hs,E[F]=ee),ee.getGripSpace()},this.getHand=function(F){let ee=E[F];return ee===void 0&&(ee=new hs,E[F]=ee),ee.getHandSpace()};function q(F){let ee=w.indexOf(F.inputSource);if(ee===-1)return;let se=E[ee];se!==void 0&&(se.update(F.inputSource,F.frame,c||a),se.dispatchEvent({type:F.type,data:F.inputSource}))}function H(){s.removeEventListener("select",q),s.removeEventListener("selectstart",q),s.removeEventListener("selectend",q),s.removeEventListener("squeeze",q),s.removeEventListener("squeezestart",q),s.removeEventListener("squeezeend",q),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",te);for(let F=0;F<E.length;F++){let ee=w[F];ee!==null&&(w[F]=null,E[F].disconnect(ee))}I=null,V=null,m.reset();for(let F in p)delete p[F];if(e.setRenderTarget(T),f=null,d=null,u=null,s=null,M=null,ae.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(_.width,_.height,!1),U!==null){let F=U.camera;F.fov=U.fov,F.zoom=U.zoom,F.updateProjectionMatrix(),U=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(F){r=F,n.isPresenting===!0&&Ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(F){o=F,n.isPresenting===!0&&Ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(F){c=F},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(F){if(s=F,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",q),s.addEventListener("selectstart",q),s.addEventListener("selectend",q),s.addEventListener("squeeze",q),s.addEventListener("squeezestart",q),s.addEventListener("squeezeend",q),s.addEventListener("end",H),s.addEventListener("inputsourceschange",te),b.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,_e=null,ie=null;b.depth&&(ie=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=b.stencil?jn:Wn,_e=b.stencil?ki:vn);let Me={colorFormat:t.RGBA8,depthFormat:ie,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Me),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new sn(d.textureWidth,d.textureHeight,{format:fn,type:en,depthTexture:new qn(d.textureWidth,d.textureHeight,_e,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let se={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,se),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new sn(f.framebufferWidth,f.framebufferHeight,{format:fn,type:en,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ae.setContext(s),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function te(F){for(let ee=0;ee<F.removed.length;ee++){let se=F.removed[ee],_e=w.indexOf(se);_e>=0&&(w[_e]=null,E[_e].disconnect(se))}for(let ee=0;ee<F.added.length;ee++){let se=F.added[ee],_e=w.indexOf(se);if(_e===-1){for(let Me=0;Me<E.length;Me++)if(Me>=w.length){w.push(se),_e=Me;break}else if(w[Me]===null){w[Me]=se,_e=Me;break}if(_e===-1)break}let ie=E[_e];ie&&ie.connect(se)}}function X(F,ee){ee===null?F.matrixWorld.copy(F.matrix):F.matrixWorld.multiplyMatrices(ee.matrixWorld,F.matrix),F.matrixWorldInverse.copy(F.matrixWorld).invert()}this.updateCamera=function(F){if(s===null)return;let ee=F.near,se=F.far;m.texture!==null&&(m.depthNear>0&&(ee=m.depthNear),m.depthFar>0&&(se=m.depthFar)),k.near=P.near=R.near=ee,k.far=P.far=R.far=se,(I!==k.near||V!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),I=k.near,V=k.far),k.layers.mask=F.layers.mask|6,R.layers.mask=k.layers.mask&-5,P.layers.mask=k.layers.mask&-3;let _e=F.parent,ie=k.cameras;X(k,_e);for(let Me=0;Me<ie.length;Me++)X(ie[Me],_e);k.projectionMatrix.copy(R.projectionMatrix),k.projectionMatrixInverse.copy(R.projectionMatrixInverse),U===null&&F.isPerspectiveCamera&&(U={camera:F,fov:F.fov,zoom:F.zoom}),j(F,k,_e)};function j(F,ee,se){se===null?F.matrix.copy(ee.matrixWorld):(F.matrix.copy(se.matrixWorld),F.matrix.invert(),F.matrix.multiply(ee.matrixWorld)),F.matrix.decompose(F.position,F.quaternion,F.scale),F.updateMatrixWorld(!0),F.projectionMatrix.copy(ee.projectionMatrix),F.projectionMatrixInverse.copy(ee.projectionMatrixInverse),F.isPerspectiveCamera&&(F.fov=Ai*2*Math.atan(1/F.projectionMatrix.elements[5]),F.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(F){l=F,d!==null&&(d.fixedFoveation=F),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=F)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(k)},this.getCameraTexture=function(F){return p[F]};let Q=null;function Ae(F,ee){if(h=ee.getViewerPose(c||a),g=ee,h!==null){let se=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let _e=!1;se.length!==k.cameras.length&&(k.cameras.length=0,_e=!0);for(let re=0;re<se.length;re++){let Re=se[re],Fe=null;if(f!==null)Fe=f.getViewport(Re);else{let rt=u.getViewSubImage(d,Re);Fe=rt.viewport,re===0&&(e.setRenderTargetTextures(M,rt.colorTexture,rt.depthStencilTexture),e.setRenderTarget(M))}let Ue=O[re];Ue===void 0&&(Ue=new Mt,Ue.layers.enable(re),Ue.viewport=new Qe,O[re]=Ue),Ue.matrix.fromArray(Re.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(Re.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(Fe.x,Fe.y,Fe.width,Fe.height),re===0&&(k.matrix.copy(Ue.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),_e===!0&&k.cameras.push(Ue)}let ie=s.enabledFeatures;if(ie&&ie.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let re=u.getDepthInformation(se[0]);re&&re.isValid&&re.texture&&m.init(re,s.renderState)}if(ie&&ie.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let re=0;re<se.length;re++){let Re=se[re].camera;if(Re){let Fe=p[Re];Fe||(Fe=new ir,p[Re]=Fe);let Ue=u.getCameraImage(Re);Fe.sourceTexture=Ue}}}}for(let se=0;se<E.length;se++){let _e=w[se],ie=E[se];_e!==null&&ie!==void 0&&ie.update(_e,ee,c||a)}Q&&Q(F,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),g=null}let ae=new Fu;ae.setAnimationLoop(Ae),this.setAnimationLoop=function(F){Q=F},this.dispose=function(){}}},Y0=new ze,Yu=new ke;Yu.set(-1,0,0,0,1,0,0,0,1);function Z0(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Hl(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,b,T,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,M)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,b,T):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ot&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ot&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let b=e.get(p),T=b.envMap,M=b.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(Y0.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Yu),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,b,T){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=T*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,b){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ot&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let b=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function K0(i,e,t,n){let s={},r={};function a(b,T){let M=T.program;n.uniformBlockBinding(b,M,s[b.id])}function o(b,T){let M=s[b.id];M===void 0&&(g(b),M=l(b),s[b.id]=M,b.addEventListener("dispose",m));let E=T.program;n.updateUBOMapping(b,E);let w=e.render.frame;r[b.id]!==w&&(c(b),r[b.id]=w)}function l(b){let T=i.createBuffer(),M=b.__size,E=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(b){let T=s[b.id],M=b.uniforms,E=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let w=0,_=M.length;w<_;w++){let S=M[w];if(Array.isArray(S))for(let U=0,R=S.length;U<R;U++)h(S[U],w,U,E);else h(S,w,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(b,T,M,E){if(d(b,T,M,E)===!0){let w=b.__offset,_=b.value;if(Array.isArray(_)){let S=0;for(let U=0;U<_.length;U++){let R=_[U],P=y(R,!0);u(R,b.__data,S),S+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,b.__data)}}function u(b,T,M){typeof b=="number"||typeof b=="boolean"?T[M]=b:b.isMatrix3?(T[M]=b.elements[0],T[M+1]=b.elements[1],T[M+2]=b.elements[2],T[M+3]=0,T[M+4]=b.elements[3],T[M+5]=b.elements[4],T[M+6]=b.elements[5],T[M+7]=0,T[M+8]=b.elements[6],T[M+9]=b.elements[7],T[M+10]=b.elements[8],T[M+11]=0):ArrayBuffer.isView(b)?T.set(b.subarray(0,T.length-M),M):b.toArray(T,M)}function d(b,T,M,E){let w=b.value,_=T+"_"+M;if(Array.isArray(w)){E[_]===void 0&&(E[_]=[]);let S=E[_],U=!1;for(let R=0;R<w.length;R++)f(w[R],S,R)===!0&&(U=!0);return U}return f(w,E,_)}function f(b,T,M){if(T[M]===void 0)return typeof b=="number"||typeof b=="boolean"?T[M]=b:ArrayBuffer.isView(b)?T[M]=b.slice():T[M]=b.clone(),!0;{let E=T[M];if(typeof b=="number"||typeof b=="boolean"){if(E!==b)return T[M]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(E.equals(b)===!1)return E.copy(b),!0}}return!1}function g(b){let T=b.uniforms,M=0,E=16;for(let _=0,S=T.length;_<S;_++){let U=Array.isArray(T[_])?T[_]:[T[_]];for(let R=0,P=U.length;R<P;R++){let O=U[R],k=Array.isArray(O.value)?O.value:[O.value],I=Array.isArray(T[_])||Array.isArray(O.value),V=M;for(let H=0,te=k.length;H<te;H++){let X=k[H],j=y(X,I),Q=M%E,Ae=Q%j.boundary,ae=Q+Ae;M+=Ae,ae!==0&&E-ae<j.storage&&(M+=E-ae),H===0&&(V=M),M+=j.storage}let q=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new q((M-V)/Float32Array.BYTES_PER_ELEMENT),O.__offset=V}}let w=M%E;return w>0&&(M+=E-w),b.__size=M,b.__cache={},this}function y(b,T){let M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=16,M.storage=48):b.isMatrix4?(M.boundary=16,M.storage=64):b.isTexture?Ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(M.boundary=16,M.storage=b.byteLength):Ce("WebGLRenderer: Unsupported uniform value type.",b),T===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(b){let T=b.target;T.removeEventListener("dispose",m),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function p(){for(let b in s)i.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:p}}var J0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ln=null;function $0(){return Ln===null&&(Ln=new ps(J0,16,16,fi,Mn),Ln.name="DFG_LUT",Ln.minFilter=St,Ln.magFilter=St,Ln.wrapS=ln,Ln.wrapT=ln,Ln.generateMipmaps=!1,Ln.needsUpdate=!0),Ln}var So=class{constructor(e={}){let{canvas:t=lu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=en}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;let y=f,m=new Set([ka,za,Ba]),p=new Set([en,vn,As,ki,Ua,Oa]),b=new Uint32Array(4),T=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},E=null,w=null,_=[],S=[],U=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=In,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,P=!1,O=null,k=null,I=null,V=null;this._outputColorSpace=_t;let q=0,H=0,te=null,X=-1,j=null,Q=new Qe,Ae=new Qe,ae=null,F=new Ne(0),ee=0,se=t.width,_e=t.height,ie=1,Me=null,Ee=null,re=new Qe(0,0,se,_e),Re=new Qe(0,0,se,_e),Fe=!1,Ue=new ci,rt=new ga,et=!1,ft=!1,Oe=new ze,Wt=new D,at=new Qe,Rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ct=!1;function Xt(){return te===null?ie:1}let N=n;function Jt(v,L){return t.getContext(v,L)}let ot,qe,ce,lt,Ie,De,A,x,B,ne,$,he,me,Z,K,de,C,J,Y,fe,le,ue,Pe;try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Le,!1),t.addEventListener("webglcontextrestored",Ve,!1),t.addEventListener("webglcontextcreationerror",xe,!1),N===null){let L="webgl2";if(N=Jt(L,v),N===null)throw Jt(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}We()}catch(v){throw t.removeEventListener("webglcontextlost",Le,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),Be("WebGLRenderer: "+v.message),v}function We(){ot=new lg(N),ot.init(),le=new W0(N,ot),qe=new $m(N,ot,e,le),ce=new H0(N,ot),qe.reversedDepthBuffer&&d&&ce.buffers.depth.setReversed(!0),k=N.createFramebuffer(),I=N.createFramebuffer(),V=N.createFramebuffer(),lt=new ug(N),Ie=new R0,De=new V0(N,ot,ce,Ie,qe,le,lt),A=new og(R),x=new ff(N),ue=new Km(N,x),B=new cg(N,x,lt,ue),ne=new fg(N,B,x,ue,lt),J=new dg(N,qe,De),K=new jm(Ie),$=new E0(R,A,ot,qe,ue,K),he=new Z0(R,Ie),me=new I0,Z=new O0(ot),C=new Zm(R,A,ce,ne,g,l),de=new G0(R,ne,qe),Pe=new K0(N,lt,qe,ce),Y=new Jm(N,ot,lt),fe=new hg(N,ot,lt),lt.programs=$.programs,R.capabilities=qe,R.extensions=ot,R.properties=Ie,R.renderLists=me,R.shadowMap=de,R.state=ce,R.info=lt}y!==en&&(U=new mg(y,t.width,t.height,o,s,r));let oe=new tc(R,N);this.xr=oe,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let v=ot.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=ot.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(v){v!==void 0&&(ie=v,this.setSize(se,_e,!1))},this.getSize=function(v){return v.set(se,_e)},this.setSize=function(v,L,W=!0){if(oe.isPresenting){Ce("WebGLRenderer: Can't change size while VR device is presenting.");return}se=v,_e=L,t.width=Math.floor(v*ie),t.height=Math.floor(L*ie),W===!0&&(t.style.width=v+"px",t.style.height=L+"px"),U!==null&&U.setSize(t.width,t.height),this.setViewport(0,0,v,L)},this.getDrawingBufferSize=function(v){return v.set(se*ie,_e*ie).floor()},this.setDrawingBufferSize=function(v,L,W){se=v,_e=L,ie=W,t.width=Math.floor(v*W),t.height=Math.floor(L*W),this.setViewport(0,0,v,L)},this.setEffects=function(v){if(y===en){Be("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let L=0;L<v.length;L++)if(v[L].isOutputPass===!0){Ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(Q)},this.getViewport=function(v){return v.copy(re)},this.setViewport=function(v,L,W,z){v.isVector4?re.set(v.x,v.y,v.z,v.w):re.set(v,L,W,z),ce.viewport(Q.copy(re).multiplyScalar(Xt()).round())},this.getScissor=function(v){return v.copy(Re)},this.setScissor=function(v,L,W,z){v.isVector4?Re.set(v.x,v.y,v.z,v.w):Re.set(v,L,W,z),ce.scissor(Ae.copy(Re).multiplyScalar(Xt()).round())},this.getScissorTest=function(){return Fe},this.setScissorTest=function(v){ce.setScissorTest(Fe=v)},this.setOpaqueSort=function(v){Me=v},this.setTransparentSort=function(v){Ee=v},this.getClearColor=function(v){return v.copy(C.getClearColor())},this.setClearColor=function(){C.setClearColor(...arguments)},this.getClearAlpha=function(){return C.getClearAlpha()},this.setClearAlpha=function(){C.setClearAlpha(...arguments)},this.clear=function(v=!0,L=!0,W=!0){let z=0;if(v){let G=!1;if(te!==null){let ge=te.texture.format;G=m.has(ge)}if(G){let ge=te.texture.type,Se=p.has(ge),pe=C.getClearColor(),ve=C.getClearAlpha(),we=pe.r,Ge=pe.g,Je=pe.b;Se?(b[0]=we,b[1]=Ge,b[2]=Je,b[3]=ve,N.clearBufferuiv(N.COLOR,0,b)):(T[0]=we,T[1]=Ge,T[2]=Je,T[3]=ve,N.clearBufferiv(N.COLOR,0,T))}else z|=N.COLOR_BUFFER_BIT}L&&(z|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(z|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&N.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),O=v},this.dispose=function(){t.removeEventListener("webglcontextlost",Le,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),C.dispose(),me.dispose(),Z.dispose(),De.dispose(),Ie.dispose(),A.dispose(),ne.dispose(),B.dispose(),ue.dispose(),Pe.dispose(),$.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",Nc),oe.removeEventListener("sessionend",Dc),mi.stop()};function Le(v){v.preventDefault(),Xs("WebGLRenderer: Context Lost."),P=!0}function Ve(){Xs("WebGLRenderer: Context Restored."),P=!1;let v=lt.autoReset,L=de.enabled,W=de.autoUpdate,z=de.needsUpdate,G=de.type;We(),lt.autoReset=v,de.enabled=L,de.autoUpdate=W,de.needsUpdate=z,de.type=G}function xe(v){Be("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function st(v){let L=v.target;L.removeEventListener("dispose",st),It(L)}function It(v){ei(v),Ie.remove(v)}function ei(v){let L=Ie.get(v).programs;L!==void 0&&(L.forEach(function(W){$.releaseProgram(W)}),v.isShaderMaterial&&$.releaseShaderCache(v))}this.renderBufferDirect=function(v,L,W,z,G,ge){L===null&&(L=Rt);let Se=G.isMesh&&G.matrixWorld.determinantAffine()<0,pe=ad(v,L,W,z,G);ce.setMaterial(z,Se);let ve=W.index,we=1;if(z.wireframe===!0){if(ve=B.getWireframeAttribute(W),ve===void 0)return;we=2}let Ge=W.drawRange,Je=W.attributes.position,be=Ge.start*we,$e=(Ge.start+Ge.count)*we;ge!==null&&(be=Math.max(be,ge.start*we),$e=Math.min($e,(ge.start+ge.count)*we)),ve!==null?(be=Math.max(be,0),$e=Math.min($e,ve.count)):Je!=null&&(be=Math.max(be,0),$e=Math.min($e,Je.count));let yt=$e-be;if(yt<0||yt===1/0)return;ue.setup(G,z,pe,W,ve);let ut,ct=Y;if(ve!==null&&(ut=x.get(ve),ct=fe,ct.setIndex(ut)),G.isMesh)z.wireframe===!0?(ce.setLineWidth(z.wireframeLinewidth*Xt()),ct.setMode(N.LINES)):ct.setMode(N.TRIANGLES);else if(G.isLine){let Bt=z.linewidth;Bt===void 0&&(Bt=1),ce.setLineWidth(Bt*Xt()),G.isLineSegments?ct.setMode(N.LINES):G.isLineLoop?ct.setMode(N.LINE_LOOP):ct.setMode(N.LINE_STRIP)}else G.isPoints?ct.setMode(N.POINTS):G.isSprite&&ct.setMode(N.TRIANGLES);if(G.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))ct.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let Bt=G._multiDrawStarts,Te=G._multiDrawCounts,qt=G._multiDrawCount,nt=ve?x.get(ve).bytesPerElement:1,gi=Ie.get(z).currentProgram.getUniforms();for(let zt=0;zt<qt;zt++)gi.setValue(N,"_gl_DrawID",zt),ct.render(Bt[zt]/nt,Te[zt])}else if(G.isInstancedMesh)ct.renderInstances(be,yt,G.count);else if(W.isInstancedBufferGeometry){let Bt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Te=Math.min(W.instanceCount,Bt);ct.renderInstances(be,yt,Te)}else ct.render(be,yt)};function Lc(v,L,W,z){O!==null&&v.isNodeMaterial&&O.setObject(z,v),et===!0&&K.setState(v,W,!1),v.transparent===!0&&v.side===Ft&&v.forceSinglePass===!1?(v.side=Ot,v.needsUpdate=!0,Ls(v,L,z),v.side=Cn,v.needsUpdate=!0,Ls(v,L,z),v.side=Ft):Ls(v,L,z)}this.compile=function(v,L,W=null){W===null&&(W=v),O!==null&&O.renderStart(v,L,W),w=Z.get(W),w.init(L),S.push(w),W.traverseVisible(function(G){G.isLight&&G.layers.test(L.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),v!==W&&v.traverseVisible(function(G){G.isLight&&G.layers.test(L.layers)&&(w.pushLight(G),G.castShadow&&w.pushShadow(G))}),w.setupLights(),O!==null&&O.updateLights(w.state.lightsArray),ft=this.localClippingEnabled,et=K.init(this.clippingPlanes,ft),et===!0&&K.setGlobalState(this.clippingPlanes,L),O!==null&&de.render(w.state.shadowsArray,W,L);let z=new Set;return v.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let ge=G.material;if(ge)if(Array.isArray(ge))for(let Se=0;Se<ge.length;Se++){let pe=ge[Se];Lc(pe,W,L,G),z.add(pe)}else Lc(ge,W,L,G),z.add(ge)}),w=S.pop(),O!==null&&O.renderEnd(),z},this.compileAsync=function(v,L,W=null){let z=this.compile(v,L,W);return new Promise(G=>{function ge(){if(z.forEach(function(Se){let ve=Ie.get(Se).currentProgram;(ve===void 0||ve.isReady())&&z.delete(Se)}),z.size===0){G(v);return}setTimeout(ge,10)}ot.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let Co=null;function sd(v){Co&&Co(v)}function Nc(){mi.stop()}function Dc(){mi.start()}let mi=new Fu;mi.setAnimationLoop(sd),typeof self<"u"&&mi.setContext(self),this.setAnimationLoop=function(v){Co=v,oe.setAnimationLoop(v),v===null?mi.stop():mi.start()},oe.addEventListener("sessionstart",Nc),oe.addEventListener("sessionend",Dc),this.render=function(v,L){if(L!==void 0&&L.isCamera!==!0){Be("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;O!==null&&O.renderStart(v,L);let W=oe.enabled===!0&&oe.isPresenting===!0,z=U!==null&&(te===null||W)&&U.begin(R,te);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(L),L=oe.getCamera()),v.isScene===!0&&v.onBeforeRender(R,v,L,te),w=Z.get(v,S.length),w.init(L),w.state.textureUnits=De.getTextureUnits(),S.push(w),Oe.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),L.isArrayCamera?rt.setFromArrayCamera(L):Ue.setFromProjectionMatrix(Oe,cn,L.reversedDepth),ft=this.localClippingEnabled,et=K.init(this.clippingPlanes,ft),E=me.get(v,_.length),E.init(),_.push(E),this.info.render.frame++,oe.enabled===!0&&oe.isPresenting===!0){let Se=R.xr.getDepthSensingMesh();Se!==null&&Io(Se,L,-1/0,R.sortObjects)}Io(v,L,0,R.sortObjects),E.finish(),O!==null&&O.updateLights(w.state.lightsArray),R.sortObjects===!0&&E.sort(Me,Ee),Ct=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,Ct&&C.addToRenderList(E,v),this.info.autoReset===!0&&this.info.reset(),et===!0&&K.beginShadows();let G=w.state.shadowsArray;if(de.render(G,v,L),et===!0&&K.endShadows(),(z&&U.hasRenderPass())===!1){let Se=E.opaque,pe=E.transmissive;if(w.setupLights(),L.isArrayCamera){let ve=L.cameras;if(pe.length>0)for(let we=0,Ge=ve.length;we<Ge;we++){let Je=ve[we];Oc(Se,pe,v,Je)}Ct&&C.render(v);for(let we=0,Ge=ve.length;we<Ge;we++){let Je=ve[we];Uc(E,v,Je,Je.viewport)}}else pe.length>0&&Oc(Se,pe,v,L),Ct&&C.render(v),Uc(E,v,L)}te!==null&&H===0&&(De.updateMultisampleRenderTarget(te),De.updateRenderTargetMipmap(te)),z&&U.end(R),v.isScene===!0&&v.onAfterRender(R,v,L),ue.resetDefaultState(),X=-1,j=null,S.pop(),S.length>0?(w=S[S.length-1],De.setTextureUnits(w.state.textureUnits),et===!0&&K.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,O!==null&&O.renderEnd()};function Io(v,L,W,z){if(v.visible===!1)return;if(v.layers.test(L.layers)){if(v.isGroup)W=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(L);else if(v.isLight)w.pushLight(v),v.castShadow&&w.pushShadow(v);else if(v.isSprite){let Se=L.isArrayCamera?rt:Ue;if(!v.frustumCulled||v.intersectsFrustum(Se)){z&&at.setFromMatrixPosition(v.matrixWorld).applyMatrix4(Oe);let pe=ne.update(v),ve=v.material;ve.visible&&E.push(v,pe,ve,W,at.z,null,L)}}else if(v.isMesh||v.isLine||v.isPoints){let Se=L.isArrayCamera?rt:Ue;if(!v.frustumCulled||v.intersectsFrustum(Se)){let pe=ne.update(v),ve=v.material;if(z&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),at.copy(v.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),at.copy(pe.boundingSphere.center)),at.applyMatrix4(v.matrixWorld).applyMatrix4(Oe)),Array.isArray(ve)){let we=pe.groups;for(let Ge=0,Je=we.length;Ge<Je;Ge++){let be=we[Ge],$e=ve[be.materialIndex];$e&&$e.visible&&E.push(v,pe,$e,W,at.z,be,L)}}else ve.visible&&E.push(v,pe,ve,W,at.z,null,L)}}}let ge=v.children;for(let Se=0,pe=ge.length;Se<pe;Se++)Io(ge[Se],L,W,z)}function Uc(v,L,W,z){let{opaque:G,transmissive:ge,transparent:Se}=v;w.setupLightsView(W),et===!0&&K.setGlobalState(R.clippingPlanes,W),z&&ce.viewport(Q.copy(z)),G.length>0&&Pr(G,L,W),ge.length>0&&Pr(ge,L,W),Se.length>0&&Pr(Se,L,W),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Oc(v,L,W,z){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[z.id]===void 0){let be=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[z.id]=new sn(1,1,{generateMipmaps:!0,type:be?Mn:en,minFilter:dn,samples:Math.max(4,qe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ye.workingColorSpace})}let ge=w.state.transmissionRenderTarget[z.id],Se=z.viewport||Q;ge.setSize(Se.z*R.transmissionResolutionScale,Se.w*R.transmissionResolutionScale);let pe=R.getRenderTarget(),ve=R.getActiveCubeFace(),we=R.getActiveMipmapLevel();R.setRenderTarget(ge),R.getClearColor(F),ee=R.getClearAlpha(),ee<1&&R.setClearColor(16777215,.5),R.clear(),Ct&&C.render(W);let Ge=R.toneMapping;R.toneMapping=In;let Je=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),w.setupLightsView(z),et===!0&&K.setGlobalState(R.clippingPlanes,z),Pr(v,W,z),De.updateMultisampleRenderTarget(ge),De.updateRenderTargetMipmap(ge),ot.has("WEBGL_multisampled_render_to_texture")===!1){let be=!1;for(let $e=0,yt=L.length;$e<yt;$e++){let ut=L[$e],{object:ct,geometry:Bt,material:Te,group:qt}=ut;if(Te.side===Ft&&ct.layers.test(z.layers)){let nt=Te.side;Te.side=Ot,Te.needsUpdate=!0,Fc(ct,W,z,Bt,Te,qt),Te.side=nt,Te.needsUpdate=!0,be=!0}}be===!0&&(De.updateMultisampleRenderTarget(ge),De.updateRenderTargetMipmap(ge))}R.setRenderTarget(pe,ve,we),R.setClearColor(F,ee),Je!==void 0&&(z.viewport=Je),R.toneMapping=Ge}function Pr(v,L,W){let z=L.isScene===!0?L.overrideMaterial:null;for(let G=0,ge=v.length;G<ge;G++){let Se=v[G],{object:pe,geometry:ve,group:we}=Se,Ge=Se.material;Ge.allowOverride===!0&&z!==null&&(Ge=z),pe.layers.test(W.layers)&&Fc(pe,L,W,ve,Ge,we)}}function Fc(v,L,W,z,G,ge){O!==null&&G.isNodeMaterial&&O.setObject(v,G),v.onBeforeRender(R,L,W,z,G,ge),v.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),G.onBeforeRender(R,L,W,z,v,ge),G.transparent===!0&&G.side===Ft&&G.forceSinglePass===!1?(G.side=Ot,G.needsUpdate=!0,R.renderBufferDirect(W,L,z,G,v,ge),G.side=Cn,G.needsUpdate=!0,R.renderBufferDirect(W,L,z,G,v,ge),G.side=Ft):R.renderBufferDirect(W,L,z,G,v,ge),v.onAfterRender(R,L,W,z,G,ge)}function Bc(v){let L=0;for(let W of v)W.texture!==null&&L++;return L}function Ls(v,L,W){L.isScene!==!0&&(L=Rt);let z=Ie.get(v),G=w.state.lights,ge=w.state.shadowsArray,Se=G.state.version,pe=$.getParameters(v,G.state,ge,L,W,w.state.lightProbeGridArray),ve=$.getProgramCacheKey(pe),we=z.programs;z.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?L.environment:null,z.fog=L.fog;let Ge=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;z.envMap=A.get(v.envMap||z.environment,Ge),z.envMapRotation=z.environment!==null&&v.envMap===null?L.environmentRotation:v.envMapRotation,we===void 0&&(v.addEventListener("dispose",st),we=new Map,z.programs=we,z.programVariants=new Map);let Je=we.get(ve);if(Je!==void 0){if(z.currentProgram===Je&&z.lightsStateVersion===Se)return kc(v,pe),Je}else pe.uniforms=$.getUniforms(v),O!==null&&v.isNodeMaterial&&O.build(v,W,pe),v.onBeforeCompile(pe,R),Je=$.acquireProgram(pe,ve),we.set(ve,Je),z.uniforms=pe.uniforms;let be=z.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(be.clippingPlanes=K.uniform),kc(v,pe),z.needsLights=ld(v),z.lightsStateVersion=Se,z.needsLights&&(be.ambientLightColor.value=G.state.ambient,be.lightProbe.value=G.state.probe,be.sunLights.value=G.state.sun,be.sunLightShadows.value=G.state.sunShadow,be.directionalLights.value=G.state.directional,be.directionalLightShadows.value=G.state.directionalShadow,be.spotLights.value=G.state.spot,be.spotLightShadows.value=G.state.spotShadow,be.rectAreaLights.value=G.state.rectArea,be.ltc_1.value=G.state.rectAreaLTC1,be.ltc_2.value=G.state.rectAreaLTC2,be.pointLights.value=G.state.point,be.pointLightShadows.value=G.state.pointShadow,be.hemisphereLights.value=G.state.hemi,be.sunShadowMatrix.value=G.state.sunShadowMatrix,be.sunShadowCascade.value=G.state.sunShadowCascade,be.directionalShadowMatrix.value=G.state.directionalShadowMatrix,be.spotLightMatrix.value=G.state.spotLightMatrix,be.spotLightMap.value=G.state.spotLightMap,be.pointShadowMatrix.value=G.state.pointShadowMatrix),z.numLightProbeGrids=Bc(w.state.lightProbeGridArray),z.currentProgram=Je,z.uniformsList=null,Je}function rd(v,L,W,z,G){let ge=Ie.get(v),Se=ge.currentProgram.id+","+z+","+G,pe=ge.programVariants.get(Se);return pe===void 0?(pe=Ls(v,L,W),ge.programVariants.set(Se,pe)):(ge.currentProgram=pe,ge.uniformsList=null,ge.outputColorSpace=z,ge.toneMapping=G),pe}function zc(v){if(v.uniformsList===null){let L=v.currentProgram.getUniforms();v.uniformsList=Es.seqWithValue(L.seq,v.uniforms)}return v.uniformsList}function kc(v,L){let W=Ie.get(v);W.outputColorSpace=L.outputColorSpace,W.batching=L.batching,W.batchingColor=L.batchingColor,W.instancing=L.instancing,W.instancingColor=L.instancingColor,W.instancingMorph=L.instancingMorph,W.skinning=L.skinning,W.morphTargets=L.morphTargets,W.morphNormals=L.morphNormals,W.morphColors=L.morphColors,W.morphTargetsCount=L.morphTargetsCount,W.numClippingPlanes=L.numClippingPlanes,W.numIntersection=L.numClipIntersection,W.vertexAlphas=L.vertexAlphas,W.vertexTangents=L.vertexTangents,W.toneMapping=L.toneMapping}function ad(v,L,W,z,G){L.isScene!==!0&&(L=Rt),De.resetTextureUnits();let ge=L.fog,Se=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?L.environment:null,pe=te===null?R.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Ye.workingColorSpace,ve=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,we=A.get(z.envMap||Se,ve),Ge=z.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Je=!!W.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),be=!!W.morphAttributes.position,$e=!!W.morphAttributes.normal,yt=!!W.morphAttributes.color,ut=In;z.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(ut=R.toneMapping);let ct=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Bt=ct!==void 0?ct.length:0,Te=Ie.get(z),qt=w.state.lights;if(et===!0&&(ft===!0||v!==j)){let mt=v===j&&z.id===X;K.setState(z,v,mt)}let nt=!1,gi=!1;z.version===Te.__version?Te.needsLights&&Te.lightsStateVersion!==qt.state.version||G.isBatchedMesh&&Te.batching===!1||!G.isBatchedMesh&&Te.batching===!0||G.isBatchedMesh&&Te.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Te.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Te.instancing===!1||!G.isInstancedMesh&&Te.instancing===!0||G.isSkinnedMesh&&Te.skinning===!1||!G.isSkinnedMesh&&Te.skinning===!0||G.isInstancedMesh&&Te.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Te.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Te.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Te.instancingMorph===!1&&G.morphTexture!==null||Te.envMap!==we||z.fog===!0&&Te.fog!==ge||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==K.numPlanes||Te.numIntersection!==K.numIntersection)||Te.vertexAlphas!==Ge||Te.vertexTangents!==Je||Te.morphTargets!==be||Te.morphNormals!==$e||Te.morphColors!==yt||Te.morphTargetsCount!==Bt||Te.numLightProbeGrids!==Bc(w.state.lightProbeGridArray)?nt=!0:(Te.outputColorSpace!==pe||Te.toneMapping!==ut)&&(gi=!0):(nt=!0,Te.__version=z.version);let zt=Te.currentProgram;(nt===!0||gi===!0)&&(zt=gi===!0?rd(z,L,G,pe,ut):Ls(z,L,G),O&&z.isNodeMaterial&&O.onUpdateProgram(z,zt,Te));let Lr=!1,ti=!1,_i=!1,je=zt.getUniforms(),Nt=Te.uniforms;if(ce.useProgram(zt.program)&&(Lr=!0,ti=!0,_i=!0),z.id!==X&&(X=z.id,ti=!0),Lr||j!==v){ce.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),je.setValue(N,"projectionMatrix",v.projectionMatrix),je.setValue(N,"viewMatrix",v.matrixWorldInverse);let Pt=je.map.cameraPosition;Pt!==void 0&&Pt.setValue(N,Wt.setFromMatrixPosition(v.matrixWorld)),qe.logarithmicDepthBuffer&&je.setValue(N,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&je.setValue(N,"isOrthographic",v.isOrthographicCamera===!0),j!==v&&(j=v,ti=!0,_i=!0)}if(Te.needsLights&&(qt.state.sunShadowMap.length>0&&je.setValue(N,"sunShadowMap",qt.state.sunShadowMap,De),qt.state.directionalShadowMap.length>0&&je.setValue(N,"directionalShadowMap",qt.state.directionalShadowMap,De),qt.state.spotShadowMap.length>0&&je.setValue(N,"spotShadowMap",qt.state.spotShadowMap,De),qt.state.pointShadowMap.length>0&&je.setValue(N,"pointShadowMap",qt.state.pointShadowMap,De)),G.isSkinnedMesh){je.setOptional(N,G,"bindMatrix"),je.setOptional(N,G,"bindMatrixInverse");let mt=G.skeleton;mt&&(mt.boneTexture===null&&mt.computeBoneTexture(),je.setValue(N,"boneTexture",mt.boneTexture,De))}G.isBatchedMesh&&(je.setOptional(N,G,"batchingTexture"),je.setValue(N,"batchingTexture",G._matricesTexture,De),je.setOptional(N,G,"batchingIdTexture"),je.setValue(N,"batchingIdTexture",G._indirectTexture,De),je.setOptional(N,G,"batchingColorTexture"),G._colorsTexture!==null&&je.setValue(N,"batchingColorTexture",G._colorsTexture,De));let mn=W.morphAttributes;if((mn.position!==void 0||mn.normal!==void 0||mn.color!==void 0)&&J.update(G,W,zt),(ti||Te.receiveShadow!==G.receiveShadow)&&(Te.receiveShadow=G.receiveShadow,je.setValue(N,"receiveShadow",G.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&L.environment!==null&&(Nt.envMapIntensity.value=L.environmentIntensity),Nt.dfgLUT!==void 0&&(Nt.dfgLUT.value=$0()),ti){if(je.setValue(N,"toneMappingExposure",R.toneMappingExposure),Te.needsLights&&od(Nt,_i),ge&&z.fog===!0&&he.refreshFogUniforms(Nt,ge),he.refreshMaterialUniforms(Nt,z,ie,_e,w.state.transmissionRenderTarget[v.id]),Te.needsLights&&Te.numLightProbeGrids>0){let mt=M,Pt=0;for(let On of w.state.lightProbeGridArray)On.texture!==null&&(mt.textures[Pt]=On.texture,mt.min[Pt]=On.boundingBox.min,mt.max[Pt]=On.boundingBox.max,mt.resolution[Pt]=On.resolution,Pt++);for(let On in mt)mt[On].length=Pt;Nt.probesSH.value=mt.textures,Nt.probesMin.value=mt.min,Nt.probesMax.value=mt.max,Nt.probesResolution.value=mt.resolution}Es.upload(N,zc(Te),Nt,De)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Es.upload(N,zc(Te),Nt,De),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&je.setValue(N,"center",G.center),je.setValue(N,"modelViewMatrix",G.modelViewMatrix),je.setValue(N,"normalMatrix",G.normalMatrix),je.setValue(N,"modelMatrix",G.matrixWorld),z.uniformsGroups!==void 0){let mt=z.uniformsGroups;for(let Pt=0,On=mt.length;Pt<On;Pt++){let Hc=mt[Pt];Pe.update(Hc,zt),Pe.bind(Hc,zt)}}return zt}function od(v,L){v.ambientLightColor.needsUpdate=L,v.lightProbe.needsUpdate=L,v.sunLights.needsUpdate=L,v.sunLightShadows.needsUpdate=L,v.directionalLights.needsUpdate=L,v.directionalLightShadows.needsUpdate=L,v.pointLights.needsUpdate=L,v.pointLightShadows.needsUpdate=L,v.spotLights.needsUpdate=L,v.spotLightShadows.needsUpdate=L,v.rectAreaLights.needsUpdate=L,v.hemisphereLights.needsUpdate=L}function ld(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(v,L,W){let z=Ie.get(v);z.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Ie.get(v.texture).__webglTexture=L,Ie.get(v.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:W,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,L){let W=Ie.get(v);W.__webglFramebuffer=L,W.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(v,L=0,W=0){te=v,q=L,H=W;let z=null,G=!1,ge=!1;if(v){let pe=Ie.get(v);if(pe.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(N.FRAMEBUFFER,pe.__webglFramebuffer),Q.copy(v.viewport),Ae.copy(v.scissor),ae=v.scissorTest,ce.viewport(Q),ce.scissor(Ae),ce.setScissorTest(ae),X=-1;return}else if(pe.__webglFramebuffer===void 0)De.setupRenderTarget(v);else if(pe.__hasExternalTextures)De.rebindTextures(v,Ie.get(v.texture).__webglTexture,Ie.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Ge=v.depthTexture;if(pe.__boundDepthTexture!==Ge){if(Ge!==null&&Ie.has(Ge)&&(v.width!==Ge.image.width||v.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(v)}}let ve=v.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ge=!0);let we=Ie.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(we[L])?z=we[L][W]:z=we[L],G=!0):v.samples>0&&De.useMultisampledRTT(v)===!1?z=Ie.get(v).__webglMultisampledFramebuffer:Array.isArray(we)?z=we[W]:z=we,Q.copy(v.viewport),Ae.copy(v.scissor),ae=v.scissorTest}else Q.copy(re).multiplyScalar(ie).floor(),Ae.copy(Re).multiplyScalar(ie).floor(),ae=Fe;if(W!==0&&(z=k),ce.bindFramebuffer(N.FRAMEBUFFER,z)&&ce.drawBuffers(v,z),ce.viewport(Q),ce.scissor(Ae),ce.setScissorTest(ae),G){let pe=Ie.get(v.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+L,pe.__webglTexture,W)}else if(ge){let pe=L;for(let ve=0;ve<v.textures.length;ve++){let we=Ie.get(v.textures[ve]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+ve,we.__webglTexture,W,pe)}}else if(v!==null&&W!==0){let pe=Ie.get(v.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,pe.__webglTexture,W)}X=-1};function Gc(v){let L=Ie.get(v);return(L.__readFormat!==v.format||L.__readType!==v.type)&&(L.__readFormat=v.format,L.__readType=v.type,L.__formatReadable=qe.textureFormatReadable(v.format),L.__typeReadable=qe.textureTypeReadable(v.type)),L}this.readRenderTargetPixels=function(v,L,W,z,G,ge,Se,pe=0){if(!(v&&v.isWebGLRenderTarget)){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Ie.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Se!==void 0&&(ve=ve[Se],Array.isArray(ve)&&(ve=ve[0])),ve){ce.bindFramebuffer(N.FRAMEBUFFER,ve);try{let we=v.textures[pe],Ge=we.format,Je=we.type;v.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+pe);let be=Gc(we);if(be.__formatReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(be.__typeReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=v.width-z&&W>=0&&W<=v.height-G&&N.readPixels(L,W,z,G,le.convert(Ge),le.convert(Je),ge)}finally{let we=te!==null?Ie.get(te).__webglFramebuffer:null;ce.bindFramebuffer(N.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(v,L,W,z,G,ge,Se,pe=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Ie.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Se!==void 0&&(ve=ve[Se],Array.isArray(ve)&&(ve=ve[0])),ve)if(L>=0&&L<=v.width-z&&W>=0&&W<=v.height-G){ce.bindFramebuffer(N.FRAMEBUFFER,ve);let we=v.textures[pe],Ge=we.format,Je=we.type;v.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+pe);let be=Gc(we);if(be.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(be.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $e=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,$e),N.bufferData(N.PIXEL_PACK_BUFFER,ge.byteLength,N.STREAM_READ),N.readPixels(L,W,z,G,le.convert(Ge),le.convert(Je),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null);let yt=te!==null?Ie.get(te).__webglFramebuffer:null;ce.bindFramebuffer(N.FRAMEBUFFER,yt);let ut=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await hu(N,ut,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,$e),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ge),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer($e),N.deleteSync(ut),ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,L=null,W=0){let z=Math.pow(2,-W),G=Math.floor(v.image.width*z),ge=Math.floor(v.image.height*z),Se=L!==null?L.x:0,pe=L!==null?L.y:0;De.setTexture2D(v,0),N.copyTexSubImage2D(N.TEXTURE_2D,W,0,0,Se,pe,G,ge),ce.unbindTexture()},this.copyTextureToTexture=function(v,L,W=null,z=null,G=0,ge=0){let Se,pe,ve,we,Ge,Je,be,$e,yt,ut=v.isCompressedTexture?v.mipmaps[ge]:v.image;if(W!==null)Se=W.max.x-W.min.x,pe=W.max.y-W.min.y,ve=W.isBox3?W.max.z-W.min.z:1,we=W.min.x,Ge=W.min.y,Je=W.isBox3?W.min.z:0;else{let je=Math.pow(2,-G);Se=Math.floor(ut.width*je),pe=Math.floor(ut.height*je),v.isDataArrayTexture?ve=ut.depth:v.isData3DTexture?ve=Math.floor(ut.depth*je):ve=1,we=0,Ge=0,Je=0}z!==null?(be=z.x,$e=z.y,yt=z.z):(be=0,$e=0,yt=0);let ct=le.convert(L.format),Bt=le.convert(L.type),Te;L.isData3DTexture?(De.setTexture3D(L,0),Te=N.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(De.setTexture2DArray(L,0),Te=N.TEXTURE_2D_ARRAY):(De.setTexture2D(L,0),Te=N.TEXTURE_2D),ce.activeTexture(N.TEXTURE0),ce.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,L.flipY),ce.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),ce.pixelStorei(N.UNPACK_ALIGNMENT,L.unpackAlignment);let qt=ce.getParameter(N.UNPACK_ROW_LENGTH),nt=ce.getParameter(N.UNPACK_IMAGE_HEIGHT),gi=ce.getParameter(N.UNPACK_SKIP_PIXELS),zt=ce.getParameter(N.UNPACK_SKIP_ROWS),Lr=ce.getParameter(N.UNPACK_SKIP_IMAGES);ce.pixelStorei(N.UNPACK_ROW_LENGTH,ut.width),ce.pixelStorei(N.UNPACK_IMAGE_HEIGHT,ut.height),ce.pixelStorei(N.UNPACK_SKIP_PIXELS,we),ce.pixelStorei(N.UNPACK_SKIP_ROWS,Ge),ce.pixelStorei(N.UNPACK_SKIP_IMAGES,Je);let ti=v.isDataArrayTexture||v.isData3DTexture,_i=L.isDataArrayTexture||L.isData3DTexture;if(v.isDepthTexture){let je=Ie.get(v),Nt=Ie.get(L),mn=Ie.get(je.__renderTarget),mt=Ie.get(Nt.__renderTarget);ce.bindFramebuffer(N.READ_FRAMEBUFFER,mn.__webglFramebuffer),ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let Pt=0;Pt<ve;Pt++)ti&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ie.get(v).__webglTexture,G,Je+Pt),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ie.get(L).__webglTexture,ge,yt+Pt)),N.blitFramebuffer(we,Ge,we+Se,Ge+pe,be,$e,be+Se,$e+pe,N.DEPTH_BUFFER_BIT,N.NEAREST);ce.bindFramebuffer(N.READ_FRAMEBUFFER,null),ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(G!==0||v.isRenderTargetTexture||Ie.has(v)){let je=Ie.get(v),Nt=Ie.get(L);ce.bindFramebuffer(N.READ_FRAMEBUFFER,I),ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,V);for(let mn=0;mn<ve;mn++)ti?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,je.__webglTexture,G,Je+mn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,je.__webglTexture,G),_i?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Nt.__webglTexture,ge,yt+mn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Nt.__webglTexture,ge),G!==0?N.blitFramebuffer(we,Ge,we+Se,Ge+pe,be,$e,be+Se,$e+pe,N.COLOR_BUFFER_BIT,N.NEAREST):_i?N.copyTexSubImage3D(Te,ge,be,$e,yt+mn,we,Ge,Se,pe):N.copyTexSubImage2D(Te,ge,be,$e,we,Ge,Se,pe);ce.bindFramebuffer(N.READ_FRAMEBUFFER,null),ce.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else _i?v.isDataTexture||v.isData3DTexture?N.texSubImage3D(Te,ge,be,$e,yt,Se,pe,ve,ct,Bt,ut.data):L.isCompressedArrayTexture?N.compressedTexSubImage3D(Te,ge,be,$e,yt,Se,pe,ve,ct,ut.data):N.texSubImage3D(Te,ge,be,$e,yt,Se,pe,ve,ct,Bt,ut):v.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,ge,be,$e,Se,pe,ct,Bt,ut.data):v.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,ge,be,$e,ut.width,ut.height,ct,ut.data):N.texSubImage2D(N.TEXTURE_2D,ge,be,$e,Se,pe,ct,Bt,ut);ce.pixelStorei(N.UNPACK_ROW_LENGTH,qt),ce.pixelStorei(N.UNPACK_IMAGE_HEIGHT,nt),ce.pixelStorei(N.UNPACK_SKIP_PIXELS,gi),ce.pixelStorei(N.UNPACK_SKIP_ROWS,zt),ce.pixelStorei(N.UNPACK_SKIP_IMAGES,Lr),ge===0&&L.generateMipmaps===!0&&L.mipmapsAutoUpdate===!0&&N.generateMipmap(Te),ce.unbindTexture()},this.initRenderTarget=function(v){Ie.get(v).__webglFramebuffer===void 0&&De.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?De.setTextureCube(v,0):v.isData3DTexture?De.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?De.setTexture2DArray(v,0):De.setTexture2D(v,0),ce.unbindTexture()},this.resetState=function(){q=0,H=0,te=null,ce.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ye._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ye._getUnpackColorSpace()}};function nc(i,e){if(e===Nl)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===ws||e===vr){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===ws)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Zu(i){let e=new Map,t=new Map,n=i.clone();return Ku(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Ku(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Ku(i.children[n],e.children[n],t)}var Ao=class extends Rn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new cc(t)}),this.register(function(t){return new hc(t)}),this.register(function(t){return new uc(t)}),this.register(function(t){return new vc(t)}),this.register(function(t){return new Mc(t)}),this.register(function(t){return new Sc(t)}),this.register(function(t){return new fc(t)}),this.register(function(t){return new pc(t)}),this.register(function(t){return new mc(t)}),this.register(function(t){return new gc(t)}),this.register(function(t){return new lc(t)}),this.register(function(t){return new _c(t)}),this.register(function(t){return new dc(t)}),this.register(function(t){return new yc(t)}),this.register(function(t){return new xc(t)}),this.register(function(t){return new ac(t)}),this.register(function(t){return new wo(t,Ze.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new wo(t,Ze.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new bc(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=$n.extractUrlBase(e);a=$n.resolveURL(c,this.path)}else a=$n.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new xs(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===ed){try{a[Ze.KHR_BINARY_GLTF]=new Tc(e)}catch(u){s&&s(u);return}r=JSON.parse(a[Ze.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Pc(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case Ze.KHR_MATERIALS_UNLIT:a[u]=new oc;break;case Ze.KHR_DRACO_MESH_COMPRESSION:a[u]=new Ac(r,this.dracoLoader);break;case Ze.KHR_TEXTURE_TRANSFORM:a[u]=new wc;break;case Ze.KHR_MESH_QUANTIZATION:a[u]=new Ec;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function j0(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function gt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var Ze={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},ac=class{constructor(e){this.parser=e,this.name=Ze.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new Ne(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Zt);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Ui(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Ni(h),c.distance=u;break;case"spot":c=new ur(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Dn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},oc=class{constructor(){this.name=Ze.KHR_MATERIALS_UNLIT}getMaterialType(){return hn}extendParams(e,t,n){let s=[];e.color=new Ne(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Zt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,_t))}return Promise.all(s)}},lc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},cc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new He(r,r)}return Promise.all(s)}},hc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},uc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_DISPERSION}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},dc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},fc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_SHEEN}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Ne(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Zt)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,_t)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},pc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},mc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_VOLUME}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Ne().setRGB(r[0],r[1],r[2],Zt),Promise.all(s)}},gc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_IOR}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},_c=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_SPECULAR}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Ne().setRGB(r[0],r[1],r[2],Zt),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,_t)),Promise.all(s)}},xc=class{constructor(e){this.parser=e,this.name=Ze.EXT_MATERIALS_BUMP}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},yc=class{constructor(e){this.parser=e,this.name=Ze.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return gt(this.parser,e,this.name)!==null?At:null}extendMaterialParams(e,t){let n=gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},vc=class{constructor(e){this.parser=e,this.name=Ze.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},Mc=class{constructor(e){this.parser=e,this.name=Ze.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},Sc=class{constructor(e){this.parser=e,this.name=Ze.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},wo=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},bc=class{constructor(e){this.name=Ze.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==pn.TRIANGLES&&c.mode!==pn.TRIANGLE_STRIP&&c.mode!==pn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let g of u){let y=new ze,m=new D,p=new bt,b=new D(1,1,1),T=new Ri(g.geometry,g.material,d);for(let E=0;E<d;E++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,E),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,E),l.SCALE&&b.fromBufferAttribute(l.SCALE,E),T.setMatrixAt(E,y.compose(m,p,b));let M=null;for(let E in l)if(E==="_COLOR_0"){let w=l[E];T.instanceColor=new Xn(w.array,w.itemSize,w.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(M===null){let _=T.geometry;M=new Ut,M.name=_.name;for(let S in _.attributes)M.setAttribute(S,_.attributes[S]);for(let S in _.morphAttributes)M.morphAttributes[S]=_.morphAttributes[S];_.index!==null&&M.setIndex(_.index),M.morphTargetsRelative=_.morphTargetsRelative;for(let S of _.groups)M.addGroup(S.start,S.count,S.materialIndex);_.boundingBox!==null&&(M.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(M.boundingSphere=_.boundingSphere.clone()),M.drawRange.start=_.drawRange.start,M.drawRange.count=_.drawRange.count,M.userData=Object.assign({},_.userData),T.geometry=M}let w=l[E];M.setAttribute(E,new Xn(w.array,w.itemSize,w.normalized))}dt.prototype.copy.call(T,g),this.parser.assignFinalMaterial(T),f.push(T)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},ed="glTF",Er=12,Ju={JSON:1313821514,BIN:5130562},Tc=class{constructor(e){this.name=Ze.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Er),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==ed)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Er,r=new DataView(e,Er),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Ju.JSON){let c=new Uint8Array(e,Er+a,o);this.content=n.decode(c)}else if(l===Ju.BIN){let c=Er+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Ac=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ze.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Cc[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=Cc[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[e.attributes[h]],f=Is[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let g in f.attributes){let y=f.attributes[g],m=l[g];m!==void 0&&(y.normalized=m)}u(f)},o,c,Zt,d)})})}},wc=class{constructor(){this.name=Ze.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Ec=class{constructor(){this.name=Ze.KHR_MESH_QUANTIZATION}},Eo=class extends En{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,g=e*c,y=g-c,m=-2*f+3*d,p=f-d,b=1-m,T=p-d+u;for(let M=0;M!==o;M++){let E=a[y+M+o],w=a[y+M+l]*h,_=a[g+M+o],S=a[g+M]*h;r[M]=b*E+T*w+m*_+p*S}return r}},Q0=new bt,Rc=class extends Eo{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Q0.fromArray(r).normalize().toArray(r),r}},pn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Is={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},$u={9728:xt,9729:St,9984:Na,9985:Ts,9986:zi,9987:dn},ju={33071:ln,33648:rs,10497:Tn},ic={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Cc={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},pi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},e_={CUBICSPLINE:void 0,LINEAR:Ti,STEP:bi},sc={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function t_(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new jt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Cn})),i.DefaultMaterial}function Hi(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Dn(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function n_(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;a.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function i_(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function s_(i){let e,t=i.extensions&&i.extensions[Ze.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+rc(t.attributes):e=i.indices+":"+rc(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+rc(i.targets[n]);return e}function rc(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Ic(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function r_(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var a_=new ze,Pc=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new j0,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?(this.textureLoader=new lr(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new dr(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new xs(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Hi(r,o,s),Dn(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Ze.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load($n.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=ic[s.type],o=Is[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new Dt(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=ic[s.type],c=Is[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,y,m;if(f&&f!==u){let p=Math.floor(d/f),b="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,T=t.cache.get(b);T||(y=new c(o,p*f,s.count*f/h),T=new us(y,f/h),t.cache.add(b,T)),m=new ds(T,l,d%f/h,g)}else o===null?y=new c(s.count*l):y=new c(o,d,s.count*l),m=new Dt(y,l,g);if(s.sparse!==void 0){let p=ic.SCALAR,b=Is[s.sparse.indices.componentType],T=s.sparse.indices.byteOffset||0,M=s.sparse.values.byteOffset||0,E=new b(a[1],T,s.sparse.count*p),w=new c(a[2],M,s.sparse.count*l);o!==null&&(m=new Dt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let _=0,S=E.length;_<S;_++){let U=E[_];if(m.setX(U,w[_*l]),l>=2&&m.setY(U,w[_*l+1]),l>=3&&m.setZ(U,w[_*l+2]),l>=4&&m.setW(U,w[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return h.magFilter=$u[d.magFilter]||St,h.minFilter=$u[d.minFilter]||dn,h.wrapS=ju[d.wrapS]||Tn,h.wrapT=ju[d.wrapT]||Tn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==xt&&h.minFilter!==St,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,g){t.parse(d,f,g)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,g){let y=f;t.isImageBitmapLoader===!0&&(y=function(m){let p=new Tt(m);p.needsUpdate=!0,f(p)}),t.load($n.resolveURL(d,r.path),y,void 0,g)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),Dn(d,a),d.userData.mimeType=a.mimeType||r_(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Ze.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[Ze.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[Ze.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new gs,Kt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new ms,Kt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return jt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[Ze.KHR_MATERIALS_UNLIT]){let u=s[Ze.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new Ne(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Zt),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,_t)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Ft);let h=r.alphaMode||sc.OPAQUE;if(h===sc.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===sc.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==hn&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new He(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==hn&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==hn){let u=r.emissiveFactor;o.emissive=new Ne().setRGB(u[0],u[1],u[2],Zt)}return r.emissiveTexture!==void 0&&a!==hn&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,_t)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Dn(u,r),t.associations.set(u,{materials:e}),r.extensions&&Hi(s,u,r),u})}createUniqueName(e){let t=ht.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[Ze.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Qu(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=s_(c),u=s[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[Ze.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Qu(new Ut,c,t),c.mode===pn.TRIANGLE_STRIP?d=d.then(f=>nc(f,vr)):c.mode===pn.TRIANGLE_FAN&&(d=d.then(f=>nc(f,ws))),s[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?t_(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,g=h.length;f<g;f++){let y=h[f],m=a[f],p,b=c[f];if(m.mode===pn.TRIANGLES||m.mode===pn.TRIANGLE_STRIP||m.mode===pn.TRIANGLE_FAN||m.mode===void 0){let T=r.isSkinnedMesh===!0,M=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");T&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),p=T&&M?new Js(y,b):new tt(y,b),p.isSkinnedMesh===!0&&p.normalizeSkinWeights()}else if(m.mode===pn.LINES)p=new js(y,b);else if(m.mode===pn.LINE_STRIP)p=new Ci(y,b);else if(m.mode===pn.LINE_LOOP)p=new Qs(y,b);else if(m.mode===pn.POINTS)p=new er(y,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&i_(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Dn(p,r),m.extensions&&Hi(s,p,m),t.assignFinalMaterial(p),u.push(p)}for(let f=0,g=u.length;f<g;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Hi(s,u[0],r),u[0];let d=new Ht;r.extensions&&Hi(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,g=u.length;f<g;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Mt(yo.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Di(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Dn(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new ze;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new $s(o,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],g=s.samplers[f.sampler],y=f.target,m=y.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,b=s.parameters!==void 0?s.parameters[g.output]:g.output;y.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",b)),c.push(g),h.push(y))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],g=u[2],y=u[3],m=u[4],p=[];for(let T=0,M=d.length;T<M;T++){let E=d[T],w=f[T],_=g[T],S=y[T],U=m[T];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let R=n._createAnimationTracks(E,w,_,S,U);if(R)for(let P=0;P<R.length;P++)p.push(R[P])}let b=new or(r,void 0,p);return Dn(b,s),b})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,a_)});for(let f=0,g=u.length;f<g;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,g=u[0];h.pivot=new D().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],g.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new fs:c.length>1?h=new Ht:c.length===1?h=c[0]:h=new dt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Dn(h,r),r.extensions&&Hi(n,h,r),r.matrix!==void 0){let u=new ze;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Ht;n.name&&(r.name=s.createUniqueName(n.name)),Dn(r,n),n.extensions&&Hi(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add(Zu(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof Kt||d instanceof Tt)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}pi[r.path]===pi.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(pi[r.path]){case pi.weights:h=Zn;break;case pi.rotation:h=Kn;break;case pi.translation:case pi.scale:h=di;break;default:n.itemSize===1?h=Zn:h=di;break}let u=s.interpolation!==void 0?e_[s.interpolation]:Ti,d=this._getArrayFromAccessor(n);for(let f=0,g=l.length;f<g;f++){let y=new h(l[f]+"."+pi[r.path],t.array,d,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),a.push(y)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Ic(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Kn?Rc:Eo;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function o_(i,e,t){let n=e.attributes,s=new rn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new D(l[0],l[1],l[2]),new D(c[0],c[1],c[2])),o.normalized){let h=Ic(Is[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new D,l=new D;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,g=d.max;if(f!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),d.normalized){let y=Ic(Is[d.componentType]);l.multiplyScalar(y)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new $t;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function Qu(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(let a in n){let o=Cc[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return Ye.workingColorSpace!==Zt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ye.workingColorSpace}" not supported.`),Dn(i,e),o_(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?n_(i,e.targets,t):i})}var Ro=class extends wi{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new hi;e.deleteAttribute("uv");let t=new jt({side:Ot}),n=new jt,s=new Ni(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new tt(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new Ri(e,n,6),o=new dt;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new tt(e,Ps(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new tt(e,Ps(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new tt(e,Ps(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new tt(e,Ps(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new tt(e,Ps(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new tt(e,Ps(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Ps(i){return new rr({color:0,emissive:16777215,emissiveIntensity:i})}var Rr=Uint8Array.fromBase64("Z2xURgIAAAA0bwEAXB4AAEpTT057ImFzc2V0Ijp7ImdlbmVyYXRvciI6Iktocm9ub3MgZ2xURiBCbGVuZGVyIEkvTyB2My4zLjMyIiwidmVyc2lvbiI6IjIuMCJ9LCJzY2VuZSI6MCwic2NlbmVzIjpbeyJuYW1lIjoiU2NlbmUiLCJub2RlcyI6WzI2XX1dLCJub2RlcyI6W3sibmFtZSI6IndyaXN0Iiwicm90YXRpb24iOlstMC41MDAwMDAwNTk2MDQ2NDQ4LC0wLjQ5OTk5OTk3MDE5NzY3NzYsLTAuNSwwLjVdLCJ0cmFuc2xhdGlvbiI6WzAuMDM5MTI2MDgzMjU0ODE0MTUsMC4wNTU3NzU0NzEwMzE2NjU4LDAuMDA5MTU3MTY2ODE2Mjk0MTkzXX0seyJuYW1lIjoidGh1bWItbWV0YWNhcnBhbCIsInJvdGF0aW9uIjpbLTAuNDY0MzMwMDc3MTcxMzI1NywwLjE1ODI1NzI5MDcyMDkzOTY0LC0wLjIwOTM2NTIxODg3Nzc5MjM2LDAuODQ1ODgzMjUwMjM2NTExMl0sInNjYWxlIjpbMSwwLjk5OTk5OTk0MDM5NTM1NTIsMV0sInRyYW5zbGF0aW9uIjpbMC4wMTk5NjgzNjQzODc3NTA2MjYsMC4wMTk4MTcwNDQ5NTg0NzIyNTIsLTAuMDE4ODcxMzMzNDUwMDc4OTY0XX0seyJuYW1lIjoidGh1bWItcGhhbGFueC1wcm94aW1hbCIsInJvdGF0aW9uIjpbLTAuNDE4MjY3MTMwODUxNzQ1NiwwLjAzNTE5NDQ2MDMwMjU5MTMyNCwtMC4yNTU5NDQ5NjcyNjk4OTc0NiwwLjg3MDgwNzg4NjEyMzY1NzJdLCJ0cmFuc2xhdGlvbiI6WzAuMDA0ODE4NDMzODk1NzA3MTMsLTAuMDAzNDQzMTc5NjUyMDk0ODQxLC0wLjAzNTc5ODU1NzEwMjY4MDIwNl19LHsibmFtZSI6InRodW1iLXBoYWxhbngtZGlzdGFsIiwicm90YXRpb24iOlstMC4zNDQ5NzE4MzU2MTMyNTA3MywwLjEwODc0ODA0MTA5MzM0OTQ2LC0wLjIwODU4MjE5MjY1OTM3ODA1LDAuOTA4NjU5MzM4OTUxMTEwOF0sInNjYWxlIjpbMSwxLjAwMDAwMDExOTIwOTI4OTYsMV0sInRyYW5zbGF0aW9uIjpbLTAuMDA0NTg1NzU1OTg4OTU1NDk4LC0wLjAyNzM0NzgwODcwMzc4MDE3NCwtMC4wNTc3NTUzNjU5Njc3NTA1NV19LHsibmFtZSI6InRodW1iLXRpcCIsInJvdGF0aW9uIjpbLTAuMzQzNDg1ODkxODE5MDAwMjQsMC4xMTQxNjYzMTkzNzAyNjk3OCwtMC4yMTQ4MzE5NDgyODAzMzQ0NywwLjkwNzEwMDIwMDY1MzA3NjJdLCJ0cmFuc2xhdGlvbiI6Wy0wLjAwOTc4NjAwMDQ3NTI4NzQzNywtMC4wMzU5MDI1NTk3NTcyMzI2NjYsLTAuMDY4NzQxNDU1Njc0MTcxNDVdfSx7Im5hbWUiOiJpbmRleC1maW5nZXItbWV0YWNhcnBhbCIsInJvdGF0aW9uIjpbLTAuNDgwMjExNzA0OTY5NDA2MTMsLTAuNDU0ODU5MDc3OTMwNDUwNDQsLTAuNTIxOTQ1NzE0OTUwNTYxNSwwLjUzODU4Mzg3NDcwMjQ1MzZdLCJzY2FsZSI6WzAuOTk5OTk5OTQwMzk1MzU1MiwwLjk5OTk5OTk0MDM5NTM1NTIsMC45OTk5OTk5NDAzOTUzNTUyXSwidHJhbnNsYXRpb24iOlswLjAzMjA2MjI1NDg0NjA5NjA0LDAuMDI2NTYyNzI5ODUwNDExNDE1LC0wLjAwMTAwNTU4MjUxMTQyNTAxODNdfSx7Im5hbWUiOiJpbmRleC1maW5nZXItcGhhbGFueC1wcm94aW1hbCIsInJvdGF0aW9uIjpbLTAuNTQyNTc5NTkxMjc0MjYxNSwtMC40NjM2OTUwNzkwODgyMTEwNiwtMC41MDI5MzA1ODE1Njk2NzE2LDAuNDg3NDk4ODc5NDMyNjc4Ml0sInRyYW5zbGF0aW9uIjpbMC4wMzE4MDk2MjQyODQ1MDU4NDQsLTAuMDMyNzczMjYzNzUyNDYwNDgsLTAuMDE0MzkzNTA5MzY1NjE4MjI5XX0seyJuYW1lIjoiaW5kZXgtZmluZ2VyLXBoYWxhbngtaW50ZXJtZWRpYXRlIiwicm90YXRpb24iOlstMC41MzcyNzIwMzYwNzU1OTIsLTAuNDg2OTU1NTgzMDk1NTUwNTQsLTAuNTA3NjIwMTU1ODExMzA5OCwwLjQ2NTMzMzE5MzU0MDU3MzFdLCJ0cmFuc2xhdGlvbiI6WzAuMDI4NTc1NjEwMzY5NDQzODkzLC0wLjA3Nzk3OTA1MDU3NjY4Njg2LC0wLjAxMjg2NDc1ODI2MDU0ODExNV19LHsibmFtZSI6ImluZGV4LWZpbmdlci1waGFsYW54LWRpc3RhbCIsInJvdGF0aW9uIjpbLTAuNTA3NTk2NTUyMzcxOTc4OCwtMC41NDIyODYwMzgzOTg3NDI3LC0wLjQ2MzEzMDU2MzQ5NzU0MzMzLDAuNDgzNTA5Nzc4OTc2NDQwNDNdLCJzY2FsZSI6WzAuOTk5OTk5OTQwMzk1MzU1MiwxLDAuOTk5OTk5OTQwMzk1MzU1Ml0sInRyYW5zbGF0aW9uIjpbMC4wMjYzNTcwNDUzOTcxNjI0MzcsLTAuMTAyMTQ0NTg0MDU5NzE1MjcsLTAuMDExNTM0NDU3MDk0OTY3MzY1XX0seyJuYW1lIjoiaW5kZXgtZmluZ2VyLXRpcCIsInJvdGF0aW9uIjpbLTAuNTEyNTEyMzg1ODQ1MTg0MywtMC41NDc3MDUzNTIzMDYzNjYsLTAuNDU4MDM1MTQxMjI5NjI5NSwwLjQ3NzAyNTk1NTkxNTQ1MTA1XSwic2NhbGUiOlsxLjAwMDAwMDExOTIwOTI4OTYsMSwxXSwidHJhbnNsYXRpb24iOlswLjAyNjk2NjkyOTQzNTcyOTk4LC0wLjExMzY0MTk5MjIxMTM0MTg2LC0wLjAxMDI2Nzg2MjExODc4MDYxM119LHsibmFtZSI6Im1pZGRsZS1maW5nZXItbWV0YWNhcnBhbCIsInJvdGF0aW9uIjpbLTAuNDYyMjYwMjE2NDc0NTMzMSwtMC41MTM2MzUwMzkzMjk1Mjg4LC0wLjU0MTc3NTU4NDIyMDg4NjIsMC40Nzg1MTIxMDgzMjU5NTgyNV0sInNjYWxlIjpbMSwxLjAwMDAwMDExOTIwOTI4OTYsMC45OTk5OTk5NDAzOTUzNTUyXSwidHJhbnNsYXRpb24iOlswLjAzMzA3MTk3MjQyOTc1MjM1LDAuMDI2NjY5MTIwNDE2MDQ1MTksMC4wMDU3Mjk3MzY3NjAyNTg2NzVdfSx7Im5hbWUiOiJtaWRkbGUtZmluZ2VyLXBoYWxhbngtcHJveGltYWwiLCJyb3RhdGlvbiI6Wy0wLjU0NTIxMjA5MDAxNTQxMTQsLTAuNTAxNDk1OTU3Mzc0NTcyOCwtMC41MDUxNjQ5ODA4ODgzNjY3LDAuNDQyNzc5ODk4NjQzNDkzNjVdLCJzY2FsZSI6WzAuOTk5OTk5OTQwMzk1MzU1MiwxLDAuOTk5OTk5OTQwMzk1MzU1Ml0sInRyYW5zbGF0aW9uIjpbMC4wMzY1ODI5MjQ0MjU2MDE5NiwtMC4wMzU4NzExNDgxMDk0MzYwMzUsMC4wMDc0MzEyNjQwMzU0MDM3Mjg1XX0seyJuYW1lIjoibWlkZGxlLWZpbmdlci1waGFsYW54LWludGVybWVkaWF0ZSIsInJvdGF0aW9uIjpbLTAuNTQ3NzM3NTk4NDE5MTg5NSwtMC41MTg2MTQ4ODgxOTEyMjMxLC0wLjQ5NjAxMzc5MDM2OTAzMzgsMC40MzAxMDc1MDQxMjk0MDk4XSwic2NhbGUiOlsxLDEsMC45OTk5OTk5NDAzOTUzNTUyXSwidHJhbnNsYXRpb24iOlswLjAzMjEwNDY0ODY0OTY5MjUzNSwtMC4wODIzMzk5OTQ2MDkzNTU5MywwLjAxMTc5NzQ2NDQ1MjY4MzkyNl19LHsibmFtZSI6Im1pZGRsZS1maW5nZXItcGhhbGFueC1kaXN0YWwiLCJyb3RhdGlvbiI6Wy0wLjQ4NDE0NTYxMTUyNDU4MTksLTAuNTc4NjUzNDU0NzgwNTc4NiwtMC40NjQwNzM2ODc3OTE4MjQzNCwwLjQ2NDExMDg4MTA5MDE2NDJdLCJzY2FsZSI6WzEuMDAwMDAwMTE5MjA5Mjg5NiwxLDFdLCJ0cmFuc2xhdGlvbiI6WzAuMDI5MzMzMzA4MzM5MTE4OTU4LC0wLjEwOTU4MDE0NDI4NjE1NTcsMC4wMTQ4NDMwOTk3NTA1Nzg0MDNdfSx7Im5hbWUiOiJtaWRkbGUtZmluZ2VyLXRpcCIsInJvdGF0aW9uIjpbLTAuNDgwNDEwODczODg5OTIzMSwtMC41NzY0MzM1OTg5OTUyMDg3LC0wLjQ2ODk3MTc4ODg4MzIwOTIzLDAuNDY1ODI3NDY1MDU3MzczMDVdLCJzY2FsZSI6WzEsMC45OTk5OTk5NDAzOTUzNTUyLDFdLCJ0cmFuc2xhdGlvbiI6WzAuMDMwMzYyNjc0OTY2NDU0NTA2LC0wLjEyMTYzMjIxODM2MDkwMDg4LDAuMDE2NDU5NTQ2OTgzMjQyMDM1XX0seyJuYW1lIjoicmluZy1maW5nZXItbWV0YWNhcnBhbCIsInJvdGF0aW9uIjpbLTAuNDcwNzE2OTUzMjc3NTg3OSwtMC41ODU0NDA2MzU2ODExNTIzLC0wLjUzMDY4Mzk5NDI5MzIxMjksMC4zOTI1MDQwMDY2MjQyMjE4XSwic2NhbGUiOlswLjk5OTk5OTc2MTU4MTQyMDksMC45OTk5OTk4MjExODYwNjU3LDFdLCJ0cmFuc2xhdGlvbiI6WzAuMDMzMDcxOTcyNDI5NzUyMzUsMC4wMjg3ODQ5NDM3NDQ1NDAyMTUsMC4wMTcyNTQ2OTE1NzA5OTcyMzhdfSx7Im5hbWUiOiJyaW5nLWZpbmdlci1waGFsYW54LXByb3hpbWFsIiwicm90YXRpb24iOlstMC41NTQ1MDA2OTkwNDMyNzM5LC0wLjU1Mzc5NDM4NDAwMjY4NTUsLTAuNDg4MDY2MjU2MDQ2Mjk1MTcsMC4zODQyMjk0MjE2MTU2MDA2XSwidHJhbnNsYXRpb24iOlswLjAzMjU5Njc3ODEyNDU3MDg1LC0wLjAyODkxODMxNjU4NzgwNTc0OCwwLjAyNjYyMjQxMDg2MzYzNzkyNF19LHsibmFtZSI6InJpbmctZmluZ2VyLXBoYWxhbngtaW50ZXJtZWRpYXRlIiwicm90YXRpb24iOlstMC41NDU5OTMyNjg0ODk4Mzc2LC0wLjU3ODYzMTIyMjI0ODA3NzQsLTAuNDkxMjgyMjg0MjU5Nzk2MTQsMC4zNTQ1Njg2OTAwNjE1NjkyXSwic2NhbGUiOlswLjk5OTk5OTk0MDM5NTM1NTIsMSwwLjk5OTk5OTg4MDc5MDcxMDRdLCJ0cmFuc2xhdGlvbiI6WzAuMDI4MjQxMjczMDE1NzM3NTM0LC0wLjA3MDUzODk3NTI5ODQwNDcsMC4wMzU5MTgyNjkzMDY0MjEyOF19LHsibmFtZSI6InJpbmctZmluZ2VyLXBoYWxhbngtZGlzdGFsIiwicm90YXRpb24iOlstMC41MTIyMzk0NTYxNzY3NTc4LC0wLjU3NjU3NDIwNjM1MjIzMzksLTAuNTAzMTE4ODcyNjQyNTE3MSwwLjM4OTkyODY2ODczNzQxMTVdLCJzY2FsZSI6WzEsMS4wMDAwMDAxMTkyMDkyODk2LDFdLCJ0cmFuc2xhdGlvbiI6WzAuMDI0OTU3NDcwNTk1ODM2NjQsLTAuMDk2MTEyNDA3NzQzOTMwODIsMC4wNDIzNDkzNjA4ODMyMzU5M119LHsibmFtZSI6InJpbmctZmluZ2VyLXRpcCIsInJvdGF0aW9uIjpbLTAuNTEwNjY5MjMxNDE0Nzk0OSwtMC41NzcyNzA3NDYyMzEwNzkxLC0wLjUwNTc3MTEwMDUyMTA4NzYsMC4zODc1MTg5NDIzNTYxMDk2XSwic2NhbGUiOlswLjk5OTk5OTgyMTE4NjA2NTcsMC45OTk5OTk4ODA3OTA3MTA0LDFdLCJ0cmFuc2xhdGlvbiI6WzAuMDI0MTgzODU0NDYwNzE2MjQ4LC0wLjEwNzc5NjY1NDEwNTE4NjQ2LDAuMDQ0Njc5ODM1NDM4NzI4MzNdfSx7Im5hbWUiOiJwaW5reS1maW5nZXItbWV0YWNhcnBhbCIsInJvdGF0aW9uIjpbLTAuNDU5Mzc0OTM0NDM0ODkwNzUsLTAuNjQyOTY3NzYwNTYyODk2NywtMC41MzQ3NjY2NzQwNDE3NDgsMC4yOTkzMTg4MjAyMzgxMTM0XSwic2NhbGUiOlswLjk5OTk5OTc2MTU4MTQyMDksMC45OTk5OTk4MjExODYwNjU3LDAuOTk5OTk5OTQwMzk1MzU1Ml0sInRyYW5zbGF0aW9uIjpbMC4wMjk3MDYyNTA4NzYxODgyNzgsMC4wMjE3MDE5MTE0NjQzMzM1MzQsMC4wMzIxNTU3NDEwMDYxMzU5NF19LHsibmFtZSI6InBpbmt5LWZpbmdlci1waGFsYW54LXByb3hpbWFsIiwicm90YXRpb24iOlstMC41MTgwMjgxOTk2NzI2OTksLTAuNTgwNzMyNTgzOTk5NjMzOCwtMC41MjQ1MTgwNzI2MDUxMzMxLDAuMzQ1MzY1NDk0NDg5NjY5OF0sInNjYWxlIjpbMC45OTk5OTk4ODA3OTA3MTA0LDAuOTk5OTk5OTQwMzk1MzU1MiwwLjk5OTk5OTk0MDM5NTM1NTJdLCJ0cmFuc2xhdGlvbiI6WzAuMDI1NDM0OTAwMDc1MTk3MjIsLTAuMDE4MTIwMzY3MDc5OTczMjIsMC4wNDQyMTEyNjA5NzQ0MDcxOTZdfSx7Im5hbWUiOiJwaW5reS1maW5nZXItcGhhbGFueC1pbnRlcm1lZGlhdGUiLCJyb3RhdGlvbiI6Wy0wLjUxNTk2MjcxOTkxNzI5NzQsLTAuNjI2NDE4NTMwOTQxMDA5NSwtMC40OTk2MzgwNTA3OTQ2MDE0NCwwLjMwMjg5Mjk4Mjk1OTc0NzNdLCJzY2FsZSI6WzEuMDAwMDAwMTE5MjA5Mjg5NiwxLDAuOTk5OTk5OTQwMzk1MzU1Ml0sInRyYW5zbGF0aW9uIjpbMC4wMjEwMDg4Mzc5NjgxMTEwMzgsLTAuMDUxNjI3NDQyMjQwNzE1MDMsMC4wNTE1MjQ2MzkxMjk2Mzg2N119LHsibmFtZSI6InBpbmt5LWZpbmdlci1waGFsYW54LWRpc3RhbCIsInJvdGF0aW9uIjpbLTAuNDg0MzgxMjI4Njg1Mzc5MDMsLTAuNjIxMjEyOTU5Mjg5NTUwOCwtMC41MDk1OTYzNDc4MDg4Mzc5LDAuMzQ2MDkzNzczODQxODU3OV0sInRyYW5zbGF0aW9uIjpbMC4wMTgxNTQyMDk0Nzk2ODk1OTgsLTAuMDcwNjI3NzQxNTE1NjM2NDQsMC4wNTgxMTIwNjI1MTM4MjgyOF19LHsibmFtZSI6InBpbmt5LWZpbmdlci10aXAiLCJyb3RhdGlvbiI6Wy0wLjQ5ODEwNTI1Nzc0OTU1NzUsLTAuNjMxNTkzMDQ4NTcyNTQwMywtMC40OTYzMjM4ODM1MzM0Nzc4LDAuMzI2NTY0MDEzOTU3OTc3M10sInNjYWxlIjpbMSwwLjk5OTk5OTk0MDM5NTM1NTIsMV0sInRyYW5zbGF0aW9uIjpbMC4wMTczNjQ0MjkzMDk5NjQxOCwtMC4wODIxMzE0ODI2NjA3NzA0MiwwLjA2MTA4ODIxOTI4NTAxMTI5XX0seyJtZXNoIjowLCJuYW1lIjoicl9oYW5kTWVzaE5vZGUiLCJza2luIjowfSx7ImNoaWxkcmVuIjpbMjUsMCwxLDIsMyw0LDUsNiw3LDgsOSwxMCwxMSwxMiwxMywxNCwxNSwxNiwxNywxOCwxOSwyMCwyMSwyMiwyMywyNF0sIm5hbWUiOiJBcm1hdHVyZSJ9XSwibWF0ZXJpYWxzIjpbeyJuYW1lIjoibGFtYmVydDIiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjUsMC41LDAuNSwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC41NTI3ODY0MDk4NTQ4ODg5fX1dLCJtZXNoZXMiOlt7Im5hbWUiOiJNZXNoLjAwMSIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk1BTCI6MSwiVEVYQ09PUkRfMCI6MiwiSk9JTlRTXzAiOjMsIldFSUdIVFNfMCI6NH0sImluZGljZXMiOjUsIm1hdGVyaWFsIjowfV19XSwic2tpbnMiOlt7ImludmVyc2VCaW5kTWF0cmljZXMiOjYsImpvaW50cyI6WzAsMSwyLDMsNCw1LDYsNyw4LDksMTAsMTEsMTIsMTMsMTQsMTUsMTYsMTcsMTgsMTksMjAsMjEsMjIsMjMsMjRdLCJuYW1lIjoiQXJtYXR1cmUifV0sImFjY2Vzc29ycyI6W3siYnVmZmVyVmlldyI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEzNjAsIm1heCI6WzAuMDU4MzgxNDM4MjU1MzEwMDYsMC4wNzgxMzMwNjE1MjgyMDU4NywwLjA2NzQzODY0NzE1MDk5MzM1XSwibWluIjpbLTAuMDE4NjQwNDMyNTA2Nzk5Njk4LC0wLjEzMzkwNzgyNDc1NDcxNDk3LC0wLjA3ODQ2NzMyNDM3NjEwNjI2XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMzYwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEzNjAsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3IjozLCJjb21wb25lbnRUeXBlIjo1MTIxLCJjb3VudCI6MTM2MCwidHlwZSI6IlZFQzQifSx7ImJ1ZmZlclZpZXciOjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMzYwLCJ0eXBlIjoiVkVDNCJ9LHsiYnVmZmVyVmlldyI6NSwiY29tcG9uZW50VHlwZSI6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sJsvPjecQj4QPEg+R2Y3PgAWOz4DAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAgAAAwAAAAMCAAADAAAAAwIAAAMCAAADAgAAAwIAAAIDAAACAwAAAwAAAAMCAAADAAAAAwAAAAMCAAADAAAAAwIAAAMAAAADAAAAAwIAAAMCAAADAAAAAwAAAAMCAAADAAAAAwAAAAMCAAADAAAAAwIAAAMCAAADAAAAAgMBAAIDAAACAwAAAgMBAAIBAwACAwAAAgMAAAIDAQACAQMAAgMAAAIDAAACAQMAAgMAAAIBAwACAQMAAgMAAAIBAwACAwAAAgMBAAIDAAACAwEAAgMAAAMCAAADAgAAAgMAAAIDAAADAgAAAgMAAAIDAAADAgAAAgMAAAIDAAADAgAAAwIAAAIDAAADAgAAAgMAAAECBQABBQIAAQUCAAEFAgABBQIKAQUKAgEFCgABCgUAAAEAAAABCgAAAQAAAAEKDwABCgAAAQAAAAEAAAABAAAAAQAAAQUAAgEABQIBBQACAQAAABEAAAARAAAAEQAAABEAAAARAAAAEQAAABEQAAAREAAAERIAABESAAAREhAAERAAABESEAAREBIAEgAAABIAAAASAAAAEgAAABIAAAASAAAAERIAABESAAASEQAAERIAABIRAAAREgAAERIQABEQAAASAAAAEgAAABIAAAASAAAAEgAAABIAAAAREAAAERAAABEQAAAREAAAERAAABEQAAAREAAAERAAABIAAAASEQAAEgAAABIRAAASAAAAEgAAABIAAAASEQAAEgAAABIRAAASAAAAEhEAABIRAAASAAAAEhEAABIAAAAREAAAERAAABARCwAQEQAAERAAABARAAAREAAAERAAABARAAAQEQAAERAAABARAAAREAAAEBEAABEQAAAQEQsAERAAABARCwAREgAAEhEAABESAAAREgAAERIAABIRAAASEQAAERIAABESAAAREgAAERIAABESAAAREgAAERIAABIRAAASEQAAEhEAABESAAAREgAAERIAABESAAAREgAAFhcVABYXFQAWFRcAFhUXABYXFQAWFRcAFhcVABYXFQAWFwAAFhcAABYXAAAWFxUAFhcAABYXAAAWFxUAFwAAABcAAAAXAAAAFwAAABcAAAAXAAAAFxYAABcWAAAXFgAAFxYAABYXFQAWFRcAFhUXABcWAAAXAAAAFxYAABcAAAAXAAAAFwAAABcAAAAXAAAAFwAAABcAAAAXAAAAFwAAABYXFQAWFRcAFhUXABYVFwAXFgAAFxYAABcWAAAXAAAAFxYAABcAAAAXFgAAFxYAABcAAAAXFgAAFwAAABYVFwAWFRcAFhUXABYVFwAWFRcAFhUXABYVAAAWFRcAFhUXABYVAAAWFQAAFhUAABYVFwAWFRcAFhUAABYVAAAWFQAAFhUAABYVAAAWFxUAFhcAABcWAAAXFgAAFhcVABYXAAAXFgAAFhcAABcWAAAXFgAAFhcAABcWAAAXFgAAFxYAABYXAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIBwAACAcAAAgHAAAIBwAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAcAAAgHAAAIAAAACAAAAAgHAAAIBwAACAAAAAgAAAAIAAAACAcAAAgHAAAIAAAACAAAAAgHAAAIAAAABwYAAAcGAAAHBggABwYIAAcGCAAHBggABwYIAAcGCAAHBgAABwYIAAYLBQAGBQsABgsFBwYLBwUGCwUABgsFBwYLBQoGCwUABgsAAAYLBQcGBQcABgUHAAYFBwAGAAAABgUAAAYFBwAGBwALBgULAAYHAAAGBwAABwYAAAYHAAAHBgAABgcAAAcGAAAGBwAABwYAAAYHAAAGBwAABgcAAAcGAAAHCAYACAcAAAcIBgAIBwAACAcAAAgHAAAIBwAABwgGAAcIBgAIBwAABwgGAAgHAAAIBwAACAcAAAgHAAAIBwAACAcAAAgHAAAHCAAABwgAAAcIBgAGBwsABgcAAAYHCwAGBwAABgcLAAYHAAAGBwAABgcAAAYHAAAMCw0ADA0LAAwLDQAMCw0ADAsNAAwLDQANAAAADQAAAA0AAAANAAAADQAAAA0AAAAMDQsADAsNAAwNCwAMCw0ADQAAAA0AAAANAAAADQAAAA0AAAANAAAADQwAAA0MAAANDAAADQwAAAwNAAAMDQAADA0AAAwNAAANAAAADQAAAA0MAAANAAAADQwAAA0AAAANAAAADQAAAA0AAAANAAAADQwAAA0MAAANAAAADQwAAAwLDQALDAAADAsAAAsMAAALDBAACwwQAAsMEAALDAAADQwAAA0MAAANDAAADA0AAAwNAAAMDQsADA0LAA0MAAANDAAADQwAAAoLAAAKCxAACgsQAAoLEAAKDwsQCg8LEAoLAAAKCwAACgAAAAoFAAAKAAAACgUAAA8QAAAPEAAADwoQCw8KEAsPFBAVDxQQFQ8QCwAPChALFA8QFRQPFRAUDxAVFA8QFRALDwoQCw8AEAsKDxALDwoGCwUKBgsFCgYLCgUGCwUKFRAUDxUQDxQQFQ8UEBUPFBALDxUQFRQPEAsPFQYFCwoGBQsKBgUAAAYFAAAGBQAABgULAAYFAAAGBQsABgULCgYLBQoGCwoFBgsKBQsGCgULBgoFCgsFBgUGCgsQCw8AEAsPABAPCwAQAAAAEAsRDxAPCgsKEAsPEBUPABAVDwAQABEAEBQRABUPFBAVEA8UFRAPFBUQFA8VDxQQDxUQFAEAAAABAAIAAQAAAAEAAAABAAAAAQAAAAEFAAABAAAAAQAKBQEACgUBAAoAAQAAAAEAAAABAAAAAAEKAAEAAAABAAAAAQAAAAEAAAACAwAAAAEAAAABAAAAAQAAAAEAAAsKEAYLChAGCwoGBQoLBQYKAQUQCgUBCwoFARAKBQELCg8BBQoPFAEKAQ8FCg8BFAoBDwUBCgUAAQoPBRQVEAAUFRAAFBUQABQVEAAUDxUQFBUPEA8UEBUUDxUQDxQQChQPFRAPChAUDwoQFAoPEAsKDxALCgsQDwoLBQYKCwUPDwoUEAoPEAEPChQQCg8QFQ8UChUPFAoVFA8VEBQPFRAUFQAAFA8VEBQVEAAUDxUQFAAAABQVAAAKDwEFCg8LEAoLDxADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAgAAAgEDAAIBAwACAwAAAgMAAAMCAAADAgAAAgMAAAMCAAACAwAAAwIAAAMCAAADAgAAAQAKBQEACg8BAAoPAQUCCgEFAgABBQIAAQUCAAIDAAACAwAABgULCgYLBQoLEAoPCxAKDwsKBhALCgYQEBUPFBAPCxUVEBQPFRQQABUUFgAVFBAAFRQAAAUGAQAFBgEABQYKCwUGCwABBQIAAQUAAgUBAgYFAQYCBQECBgUBAgYFAQIGBQECAAUBAgABBQIABQECAAUBAAAFAQIABQECBgUBBgAFBgEABQEGAAUBAgAFAQIABQECAAUBBgAFBgELBQEAAAUBAAADAgAAAwAAAAIDAQADAgAAAwIAAAIDAAADAgAAAQUKAgEKBQABCgAFAQAFCgMAAAADAAAAAwAAAAEKBQAFAQAAAAEAAAABAAABAAAAAAEAAAABAAAFAQAKAAUBCgABAAAFCgABBQAKAQAKAAAVFA8QFRQPEBQAAAAUAAAAFAAAABQAAAAUAAAAFBAVABQAAAAUEAAAFBUAABQVEAAVFBAAFRQQABUUDwAVFBYAFBUQABQVEAAUAAAAFAAAABQVAAAUFQAAFBUAABQVAAAUFQAAFAAAABQAAAAUAAAAAQoPAAEKDwAUAAAAFAAAABQAAAAUAAAAFAAAABQAAAAUAAAAABQAABQAAAAUAA8BDxQKABQPAAEUAA8BABQBDwAKDwEUAAAAFAAAABQAAAAADwAAAAAAAAAPFAEADwEAAA8AAAAUDwAADwAAABQPAAAUAAAAFAAAFAAAAAAUAAAUAAAAABQAAAABAAAAAQAAAAEAAAAUDwEAFA8BFAAAABQAAAAUAA8AABQPABQAAAAUAA8BFAAAAA8UEBUPFBAVDwoQCw8KEAsKBQsGCgULAA8KEAsPChALDxQQFRQPEBUPCgAQDwoAAA8KABAPCgAAFA8AEBQPAAAUDxAAFA8AABAPCxUPEAsAEA8VAA8QFRQKCwYQCgULBgoAAAAKAAsACgAAAAoAAAAPCgAADwAKAA8AFAAPAAAACg8AAAoPAAsPCgAADxQAAA8AEAAPFAAADxQAEBQPAAAUDwAAFA8AABQADwAUDwAACgsQBgoLEA8LChAGCxAKDwoLEAYKDwsQBQoGCwUKAQYFCgEABQoBAAUBCgAFCgABBQoAAAUKCwAPEBUADxAUFRUUFgAVFBAWFRQWABUUAAAVFAAAFRQAABUUDwAVFBAAFRAUDxUQDxQVFBAPEAsPABALDwAQCxEPEAsRDxAVDwAQERUUEBELFRALDwAQCxEPEBUPFBUWEAAVFgAAFRYUABUWFAAVFhAAFRYQABUWEAAVFhAAFRAWDwYHCwAGBwsABgcLAAYHCwAGBwAABgcAAAYHAAAGBwAACwwQBgsGEAoLEA8ACxAAAAsMEAALDBAACxAAAAsQCgwLCgwACwwAAAsMCgYLDAAACwYFDAsMBgALDAYACwYKABAUEQACAQAAAgEUAAIBAAACAQAAAgEAAAIBAAACAQAAAgEAAAIBAAACAQUAAgEAAAIBAAACAQUAAgEAAAsQAAALEAAACxAPBgsGChALBgoACwYFDAsKBhALBgoQCwYKDAsGCgALEAAACxAPDAsQAAALChAGDAsAAAwLAAAMCwAACwwAAAsMAAALDAAADA0LAAwNAAAMDQsADA0AAAwNCwAMDQAADAsAAAwLAAAMCwAADAsAAAsMAAALDAAADAsAAAwLDQALDAAADAsAAAsMAAAMDQAADA0AAAwNAAAMDQsACwwAAAsMAAALDAAACwwAAAsMAAALDAAACwwAAAYHCwAHCAYABwgGAAcIBgAHCAYABwgGAAcIBgAHBggABwgGAAcGCAAHBggABwYIABARFQAQEQsAEBEVABARAAAQERUAEBEAABARCwAQEQsAEBELAAwNCwAMDQsADA0LABEQAAAVFgAAFRYAABUWAAAVFgAAFRYAABUWAAAVFhAAFRYQABUWEAAUDxAAFAAPAAAPFAAUDxUQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAA8AAAAUAAAAFAAAAAAAAAAPAAAAAAAAAQIFAAECAAABAgUAAgEAAAIBBQACAQUAAgEFAAIBBQACAQAAAQIUAAECAAACAQAAAQIAAAIBAAABAgAAAgEAAAECAAACAQAAAgEAAAECAAABAgAAAQIFAAECABQBAAIAAQACAAEAAgABAAIAAQACAAEFAgABAgUAAgEFAAIBBQACAQUAAgEFAAECBQABBQIAAQIFAAIBBQAUFRAAFBUQABQVEAAUFRAAFBUQABQVDxAUFRAPFA8VEA8QFBUUFRAPDxAVFA8QChUQDwsVCg8QCxAPCgsKCxAPCgsQDwsKEA8LChAPFBUQABQPAAEUDwAAFA8BAA8UCgEKDwUBCgUPAQoFCwEKBQsPCgULBgoPCxAFBgEABQYBAAUGAQAREBIAERIQABIRAAAREhAAEhEAABIAAAAREAAAERAAABIAAAASEQAAERAAABARCwASEQAAFhcVABcWAAAXAAAAFhcVABYXFQAWFxUAFhUXABcAAAAXFgAAFhUXABYVAAAXFgAAFxYAAAgHAAAIBwAACAcAAAgAAAAHCAYABwgGAAcGCAAIAAAABgUHAAcGCAAGBwAABwgAAAgHAAAIBwAACAcAAAwNCwAMCw0ADQwAAA0MAAAMDQsADQAAAA0MAAAMCw0ADAsNAAsMBgALDAAADA0AAAwNAAANDAAADQwAAA8UEBUKDwsQCgULABQPEBUQCw8KEAsKDxALDwABAgUAFAAAABQVAAABAgAAAQACABUUEAAGBQoABgUKAQUBBgIFAQIGBQEGAAUBAgAFAQIABQECBgECBQABAAIFABQAAAAUAAAAAAAAABQAAAAAAAAUAAAAFAAAABQPEBUPChALFRAPFBUQFA8VFhQAFRYQAAYHAAALBgoFCwwAAAYHAAAHBggABwgGAAAAAAAAAAAAAAAAAAAAAAABAAAAFBUAABQVEAAFAQIABQECABUUEA8VFBAAEA8LFRAPFRQVEBQPEAsKDwsKBgULChAGCwoQDwsKBgUQCw8KCxAKDxALCg8FBgEABQYLABQVEAAUFQAADwoQCw8KEAsPFBUQFA8VEAoFCwYFCgYLCg8LEAoLEAYPEAsVDxAVFBQVDxAFBgoLBgULCgYFCwoGBQsKBgUKCwYFCgsGCwUKBQEGAgUBCgIFAQIKBQEKAgUGCwoFBgoLBgULCgUGCgsFBgoLBQYKCwYFCwoGBQsKBQEKBgUBCgYFBgECBQYBAAUBBgoFCgEGBQoGAQUGCgEFBgEKBQYBAgUBBgIBBQIKAgMAAAIDAAACAQUAAgEFAAEACgABAgAAAAAAAAAAAAAAFAAAFAAPARQAAAAAAAAAAAAAAAECAAABAgUAEBELABUWEAAFBgoABQYKCwoFAAAPFAAABQYKCwUKBgsFCgYLBQoLBgsGCgULBgoFCwYKBQsFCgYFCgsGBQoGCwUKBgsFCgEGBQoBBgUBCgIBBQoCAQUCCgECBQAFAQIABQYBAAAAAAAPCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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awCLAHUAcwCMAIwAcwCNAHMAbwCNAI0AbwCOAG8AbgCOAI4AbgCPAIMAkABuAG4AkACPAGoAigBtAG0AigCRAJIAkwCUAJQAkwCVAJMAkgCWAJYAkgCXAJgAmQCaAJoAmQCbAJoAmwCcAJwAmwCdAJ4AnwCgAKAAnwChAJ4AmQCfAJ8AmQCYAKIAowCkAKQAowClAKYApwCjAKMApwClAKgAqQCqAKoAqQCrAKwArQCpAKkArQCrAK4ArwCsAKwArwCtALAAsQCuAK4AsQCvALIAogCzALMAogCkAIcAoQCGAIYAoQCfAJwAiQCaAJoAiQCIAJ8AmACGAIYAmACEAJoAiACYAJgAiACEAHYAkgB3AHcAkgCUAJIAdgCXAJcAdgB6AIEAtACAAIAAtAC1AHEAcgC2ALYAcgB9ALcAuAC5ALkAuAC6AHAAuwCCAIIAuwC8AGkAaAC9AL0AaAC+AGwAvwBoAGgAvwC+AHEAtgBwAHAAtgC7ALQAtwC1ALUAtwC5AMAAwQDCAMIAwQDDAMMAwQDEAMQAwQDFAL4AwQC9AL0AwQDAAMUAwQC/AL8AwQC+ALQAgQC2ALYAgQC7ALYAfQC0ALQAfQC3AH0AfAC3ALcAfAC4ALwAuwB/AH8AuwCBAMYAxQDHAMcAxQC/AMgAyQDAAMAAyQC9AMoAywDMAMwAywDNAM4AygDPAM8AygDMANAA0QDSANIA0QDTAMoA1ADLAMsA1ADVAMoAzgDUANQAzgDWANIA1wDQANAA1wDYANkA2gDbANsA2gDcAN0A2QDeAN4A2QDbAN8A4ADhAOEA4ADiAOMA5ADYANgA5ADlAOYA5wDoAOgA5wDpAOoA6wDsAOwA6wDtAOoA7gDrAOsA7gDvAOcA5gDwAPAA5gDgAOAA3wDwAPAA3wDxAPIA0QDzAPMA0QD0ANEA0AD0APQA0AD1ANgA5QDQANAA5QD1APYA9wDiAOIA9wD4APkA+gD7APsA+gD8APoA+QD9AP0A+QD+AOgA6QD/AP8A6QAAAc0AAQHMAMwAAQECAQMBAQEEAQQBAQHNAPMA9AAFAQUB9AAGAfQA9QAGAQYB9QAHAfUA5QAHAQcB5QAIAeUA5AAIAQgB5AAJAcwAAgHPAM8AAgEKAe0AAAHsAOwAAAHpAO8A7gDxAPEA7gDwAOkA5wDsAOwA5wDqAPAA7gDnAOcA7gDqANkA+QDaANoA+QD7AP4A+QDdAN0A+QDZAAIBAQELAQsBAQEMAQEBAwEMAQwBAwENAQUBBgEOAQ4BBgEPAQ8BBgEQARABBgEHARABBwERAREBBwEIAREBCAESARIBCAEJAQoBAgETARMBAgELAeMA2AAUARQB2ADXANcA0gAVARUB0gD3ABYBFwH6APoAFwH8ABgB0wDyAPIA0wDRANQAGQHVANUAGQEaARsBGQHWANYAGQHUABYBHAEZARkBHAEaARcBFgEbARsBFgEZAR0BHgEfAR8BHgEVAeEA4gAgASAB4gD4APcA9gAVARUB9gAfAdMA+ADSANIA+AD3ABgBIAHTANMAIAH4ABUBHgHXANcAHgEUASEBFwEiASIBFwEbAeAA5gDiAOIA5gD2APoA/QAWARYB/QAcAf8AHQHoAOgAHQEfAeYA6AD2APYA6AAfASMBJAElASUBJAEmASMBJQEnAScBJQEoASkBKgErASsBKgEsAS0BLgEvAS8BLgEwAS0BMQEuAS4BMQEyASsBMwEpASkBMwE0ATUBNgEzATMBNgE3ATgBOQE6AToBOQE7ATkBOAE8ATwBOAE9AT4BNQErASsBNQEzAT4BKwE/AT8BKwEsATcBNgFAAUABNgFBAUIBQwFEAUQBQwFFAUYBRwFIAUgBRwFJAUMBSgFFAUUBSgFLATABQQEvAS8BQQE2ATIBMQE/AT8BMQE+ATYBNQEvAS8BNQEtAT4BMQE1ATUBMQEtASMBOAEkASQBOAE6AT0BOAEnAScBOAEjAUwBTQFOAU4BTQFPAVABTAFRAVEBTAFOAVIBUwFUAVQBUwFVAVYBVwFYAVgBVwFZAVoBVgFbAVsBVgFYAU8BTQFcAVwBTQFdAUIBXgFDAUMBXgFfAWABYQFCAUIBYQFeAWIBYwFkAWQBYwFlAWIBZgFjAWMBZgFnAWYBRwFnAWcBRwFoAUcBRgFoAWgBRgFpAUoBQwFqAWoBQwFfAWsBbAFtAW0BbAFuATQBbAEpASkBbAFvAXABcQFyAXIBcQFzAXQBcAF1AXUBcAFyAXEBcAF2AXYBcAF3AXABdAF3AXcBdAF4AXkBegF7AXsBegFuAW8BfAEpASkBfAEqAXsBbgE0ATQBbgFsAW8BbAF9AX0BbAFrAXwBbwF+AX4BbwF9AW0BbgF/AX8BbgF6AYABgQFeAV4BgQFfAWEBggFeAV4BggGAAYMBhAFjAWMBhAFlAYUBgwFnAWcBgwFjAYYBhQFoAWgBhQFnAYcBhgFpAWkBhgFoAYEBiAFfAV8BiAFqAXYBdwE8ATwBdwE5ATsBOQF4AXgBOQF3AXsBNwF5AXkBNwFAAXsBNAE3ATcBNAEzAYkBigGLAYsBigGMAY0BiQGOAY4BiQGLAY8BkAGRAZEBkAGSAY8BkQGTAZMBkQGUAZUBlgGXAZcBlgGYAZkBmgGbAZsBmgGcAZkBnQGaAZoBnQGeAZ8BoAGhAaEBoAGiAaMBpAGlAaUBpAGmAacBqAGgAaABqAGpAaoBqwGsAawBqwGtAa0BqwGuAa4BqwGvAbABpwGfAZ8BpwGgAbABnwGxAbEBnwGyAagBswGpAakBswG0AbUBtgG3AbcBtgG4AZsBnAGoAagBnAGzAZ4BnQGxAbEBnQGwAagBpwGbAZsBpwGZAbABnQGnAacBnQGZAasBqgGPAY8BqgGQAasBjwGvAa8BjwGTAbkBugG7AbsBugG8Ab0BsgGhAaEBsgGfAb4BvwGtAa0BvwGsAcABwQHCAcIBwQHDAa4BxAGtAa0BxAG+AakBtAHFAcUBtAHGAaABqQGiAaIBqQHFAccByAHJAckByAHKAcgBywHKAcoBywHMAcgBxwHNAc0BxwHOAc8B0AHRAdEB0AHSAdMB1AHVAdUB1AHWAdQB0wHXAdcB0wHYAdkB0wHaAdoB0wHVAdsB3AHdAd0B3AHeAd8B4AHhAeEB4AHiAVAB4wFMAUwB4wHkAeUB5gHjAeMB5gHkAecB6AHpAekB6AHqAeoB6wHsAewB6wHtAe4BTQHkAeQBTQFMAV0BTQHvAe8BTQHuAV0B8AHxAfEB8AHyAfMBVgH0AfQBVgFaAVcBVgH1AfUBVgHzAVIBVwH2AfYBVwH1AVMBUgH3AfcBUgH2AfgB+QH6AfoB+QH7AfsB+QH8AfwB+QH9Ad8B/gHgAeAB/gH/AQACAQL+Af4BAQICAgMC3wEEAgQC3wHhAQUCBgIHAgcCBgIIAgkCCgILAgsCCgIMAg0CCQIOAg4CCQILAg8CZwAQAhACZwBlABECYAASAhICYABiABMCDwIUAhQCDwIQAmYAZwAVAhUCZwAWAmcADwIWAhYCDwIRAg8CEwIRAhECEwJgAFkAWgAXAhcCWgAYAhkCGgIbAhsCGgIcAhoCGQJcAFwAGQIdAh4CHAIfAh8CHAIaAhQCIAITAhMCIAIhAmEAYAAhAiECYAATAlwAWwAaAhoCWwAfAjcAIgI4ADgAIgJGABgANAAzADQAGAAXAD0AUgA/AD8AUgBQADQAFwA3ADcAFwAiAk0AMAAvADAATQBMABUAIgIUABQAIgIXAEUARwBEAEQARwBGACICFQBGAEYAFQBEACMCJAIlAiUCJAImAiUCJgJjAGMAJgJiACcCKAIpAikCKAIqAisCLAItAi0CLAIuAi8CMAIxAjECMAIyAisCMwI0AjQCMwI1AjYCNwI4AjgCNwI5AjgCOgI2AjYCOgI7AjwCPQI+Aj4CPQI/Aj4CQAI8AjwCQAJBAkACQgJBAkECQgJDAioCRAJFAkUCRAJGAkcCSAJJAkkCSAJKAksCRwJMAkwCRwJJAkwCTQJLAksCTQJOAk8CUAJRAlECUAJSAlMCTwJUAlQCTwJRAi0CVQIrAisCVQIzAlYCRgJXAlcCRgJEAlgCWQIEAAQAWQICAFoCAABZAlkCAAACAFsCXAJdAl0CXAJeAl8CYAJhAmECYAJiAgAAWgJbAlsCWgJcAmMCJABkAmQCJAAmAGUCZgJnAmcCZgJoAl0CXgJpAmkCXgJqAh0CawJsAmwCawJtAm4CbwJwAnACbwJxAnICYQJzAnMCYQJiAnQC7gF1AnUC7gHkAXYCdwJ4AngCdwJ5AnoCewLqAeoBewLrAXwCegLoAegBegLqAX0CfgJ/An8CfgKAAoEC8gGCAoIC8gHwAfUB8wGDAoMC8wGEAoUCZACGAoYCZABmAIcCiAKJAokCiAKKAosChwKMAowChwKJAo0CiwKOAo4CiwKMAo8CkAKRApECkAKSApMCkAKUApQCkAKVApACjwKVApUCjwKWApcClgKYApgClgKPApkCmgKVApUCmgKUApsCmQKWApYCmQKVApwCmwKXApcCmwKWAiMAIQCdAp0CIQCeAkIAQwCfAp8CQwBJAKACIgChAqECIgAjAEEAogJDAEMAogJKAGoCcgJpAmkCcgJzAqMCSAChAqECSABKAKECIwCjAqMCIwCdAlgApAKlAqUCWgBYAKUCpgJaAFoApgIYAhcCpwJZAFkApwJWAKECSgCgAqACSgCiAqgCqQIhACEAqQKeAiAAqgIhACEAqgKoAqsCNAKkAqQCNAKlAjQCNQKlAqUCNQKmAhUCrAJmAGYArAKGAhICYgCtAq0CYgAmAq0CJgKuAq4CJgIkAhICrwIRAhECrwIWAq0CsAISAhICsAKvArACrQKxArECrQKuAhUCFgKyArICFgKvArACswKvAq8CswKyArMCsAK0ArQCsAKxArUCsgK2ArYCsgKzArYCswK3ArcCswK0ArgCuQINAg0CuQIJAroCuwK8ArwCuwK9Ar4CvwLAAsACvwLBAsICwwK+Ar4CwwK/AsQCxQLGAsYCxQLHAsgCyQLCAsICyQLDArsCygK9Ar0CygLLAswCvgLNAs0CvgLAAr4CzALCAsICzALOAs8COQLQAtACOQI3ArsCugLRAtECugLSAsoCuwLTAtMCuwLRAjECMgLUAtQCMgLVAtYC1wLYAtgC1wLZAtcC2gLZAtkC2gLbAtEC0gLcAtwC0gLdAtMC0QLeAt4C0QLcAt8C1QLgAuAC1QIyAuAC4QLfAt8C4QLiAuMC5AJeAF4AbALjAtgC2QLlAuUC2QLmAucC5gLbAtsC5gLZAugC6QLqAuoC6QLrAuwC7QLuAu4C7QLvAvAC8QLvAu8C8QLuAvIC8wL0AvQC8wL1Al8A9gL3AvcC9gL4AvkC5AL6AvoC5ALjAuoC6wL5AvkC6wLkAvIC+wLcAtwC+wLeAvAC7wL8AvwC7wL9Av4C/QLtAu0C/QLvAv0C/gL/Av8C/gIAA/wC/QIBAwED/QL/AgIDAwPeAd4BAwPdAQQDBQPWAdYBBQPVAckBBgPHAccBBgMHA9YBCAMEAwQDCAMJAwoDAgMLAwsDAgPeAQwDDQMOAw4DDQMPAxADEQMSAxIDEQMTAxQDFQMWAxYDFQMXAxUDFAMDAgMCFAPfARgDGQPJAckBGQMGA9EBGgPPAc8BGgMbAxwDHQPRAdEBHQMaAx4DHwMgAyADHwMhAxoDIgMbAxsDIgMjAx0DJAMaAxoDJAMiAw8DHgMlAyUDHgMgAw4DDwMmAyYDDwMlAycDKAMlAyUDKAMmAxEDKQMTAxMDKQMqAxMDKgMrAysDKgMsAxIDEwMtAy0DEwMrAy4DLwMwAzADLwMxA/sB/AEwAzAD/AEuAzIDGAPKAcoBGAPJAcoBzAEyAzIDzAEzAzQDmgI1AzUDmgKZAjYDNQObApsCNQOZAjcDNgOcApwCNgObArICOAMVAhUCOAOsArICtQI4AzgDtQI5AzcDOgM2AzYDOgM7AzwD1AE9Az0D1AHXAdQBPAPWAdYBPAMIA34CfQI+Az4DfQI/A0ADfgJBA0EDfgI+A8YCxwJCA0IDxwJDA0QDuQJCA0IDuQLGAkUDCQJEA0QDCQK5AgkCRQMKAgoCRQNGA0cDfQJIA0gDfQJ/AkkDSgNLA0sDSgNMA00D6QHsAewB6QHqAewB7QFOA04D7QFPA+0BSQNPA08DSQNLA+sBUAPtAe0BUANJAwACFAMFAgUCFAMWA/4BAgL/Af8BAgJRA/4B3wEAAgAC3wEUAwUCBwIAAgACBwIBAgYCBQJSA1IDBQIWA1MDVAM/Az8DVAM+A1UDVgNDA0MDVgNCA0IDVgNEA0QDVgNXA0QDVwNFA0UDVwNYA0UDWANGA0YDWANZA1oDUwNbA1sDUwM/A08BXANOAU4BXANdA14DXwNVAVUBXwNUAV8DYANUAVQBYANZAWADYQNZAVkBYQNYAWEDYgNYAVgBYgNbAVwDTwFjA2MDTwFcAWQDuQFlA2UDuQFmA7kBuwFmA2YDuwFnA2gDaQNqA2oDaQNrA2sDaQNsA2wDaQNtA2wDbQNuA24DbQNvA24DbwNwA3ADbwNxA3IDZANzA3MDZANlA+wBTgNNA00DTgN0AzEAdQN2A3UDMQAuADUAdwN4A3cDNQAyADIAeQN3A3kDMgA2ADYAegN5A3oDNgA5AHoDOQB7A3sDOQA7AHwDPAB9A30DPAA+AEIAfgNAAEAAfgN/A30DPgCAA4ADPgBgAn4DQgCBA4EDQgCfAoADYAKCA4IDYAJfAoMDhAOFA4UDhAN2AoYDhwNzA3MDhwOIA4kDZQOFA4UDZQNmA3gCiQN2AnYCiQOFA3gCigOJA4kDigOGA4kDhgNlA2UDhgNzA4sDbgOMA4wDbgNwA/sBiwP6AfoBiwOMA40DjgOPA48DjgMxA2oDawONA40DawOOA2wDkANrA2sDkAOOA5ADMAOOA44DMAMxA5ADbAOLA4sDbANuAzADkAP7AfsBkAOLA5EDkgOMAYwBkgOLAZIDkwOLAYsBkwOOAZIDkQOUA5QDkQOVA5MDkgOWA5YDkgOUA5cDmAOZA5kDmAOaA5cDmwOYA5gDmwOcA50DngOfA58DngOgA50DnwO3AbcBnwOYAZ4DnQOhA6EDnQOiA7cBuAGdA50DuAGiA7cBmAG1AbUBmAGWAZ4DowOgA6ADowOkA6UDlQOmA6YDlQORA6MDngOnA6cDngOhA8ABwgGkAaQBwgGmAaMBpQGoA6gDpQGpA6oDnAOrA6sDnAObA6wDugFkA2QDugG5AWgDrQNpA2kDrQOuA64DrwNpA2kDrwNtA20DrwNvA28DrwOwA28DsANxA3EDsAOxA7IDrANyA3IDrANkA10DgAGzA7MDgAGCAbQDtQNrAWsBtQN9AbUDtgN9AX0BtgN+AXIBcwG3A7cDcwG4A3UBcgG5A7kDcgG3A7oDtANtAW0BtANrAX8BuwNtAW0BuwO6A7UDtAO8A7wDtAO9A7wDvgO1A7UDvgO2A0QBRQG4A7gDRQG3A0UBSwG3A7cDSwG5A70DtANJAUkBtAO6A7oDuwNJAUkBuwNIAb0DSQFmAWYBSQFHAb4DvANkAWQBvANiAbwDvQNiAWIBvQNmAb8DwAOlAKUAwAOkAKcAwQOlAKUAwQO/A8IDwwOrAKsAwwOqAK0AxAOrAKsAxAPCA68AxQOtAK0AxQPEA8UDrwDGA8YDrwCxAMADxwOkAKQAxwOzAKUBpgHIA8gDpgHJA8gDygOlAaUBygOpA4kBlwOKAYoBlwOZA4kBjQGXA5cDjQGbA8kDpgGXAZcBpgHCAckDlwGfA58DlwGYAaADpAPIA8gDpAPKA8gDyQOgA6ADyQOfA8IBwwGXAZcBwwGVAYoAiwCiAKIAiwCjAIsAywOjAKMAywOmAIwAjQCoAKgAjQCpAI0AjgCpAKkAjgCsAKwAjgCuAK4AjgCPAK4AjwCwALAAjwCQAJEAigCyALIAigCiAJkAtQCbAJsAtQC5AMIAwwCWAJYAwwCTAJMAwwCVAJUAwwDEAJsAuQCdAJ0AuQC6AKAAfgCeAJ4AfgCAAJ4AgACZAJkAgAC1AMwDzQMMAQwBzQMLAc4DzAMNAQ0BzAMMAc8D0AMPAQ8B0AMOAdEDzwMQARABzwMPAdID0QMRAREB0QMQAdMD0gMSARIB0gMRAc0D1AMLAQsB1AMTAdsBvwLcAdwBvwLDAr8C2wHBAsEC2wHVAysDugItAy0DugK8AiwD0gIrAysD0gK6At0C0gLWA9YD0gIsAyoD1wMsAywD1wPWA9wB2APeAd4B2AMLA9kD2gPbA9sD2gPcA9oD3QPcA9wD3QPeA90D3wPeA94D3wPgA98D4QPgA+AD4QPiA+MD5APlA+UD5APmA+cD6APjA+MD6APkA+kD6APqA+oD6APnA+sD7APtA+0D7APuA+8D8APxA/ED8APyA/MD9AP1A/UD9AP2A/cD+APcA9wD+APbA/kD9wPeA94D9wPcA/oD+QPgA+AD+QPeA/sD+gPiA+ID+gPgA+UD/APjA+MD/AP9A/0D/gPjA+MD/gPnA/4D/wPnA+cD/wPqA+ID6gP7A/sD6gP/A+0D7gMABAAE7gMBBPEDAgTvA+8DAgQDBPUDBATzA/MDBAQFBPMDBQQGBAYEBQQHBAgECQQKBAoECQQLBAwEDQQjAiMCDQQkAvgD9wMMBAwE9wMNBA0EDgQkAiQCDgSuAvcD+QMNBA0E+QMOBPkD+gMOBA4E+gMPBA4EDwSuAq4CDwSxAvoD+wMPBA8E+wMQBA8EEASxArECEAS0Ah8DEQQhAyEDEQQSBBEE/QMSBBIE/QP8AxMEEQQUBBQEEQQfA/4D/QMTBBME/QMRBBUEEwS3ArcCEwQUBP8D/gMVBBUE/gMTBLcCtAIVBBUEtAIQBPsD/wMQBBAE/wMVBPgC9gIWBBYE9gIXBAAEAQQXBBcEAQQWBOgCGATpAukCGAQZBBgEAwQZBBkEAwQCBO4CGgTsAuwCGgQbBBoEBQQbBBsEBQQEBPECHATuAu4CHAQaBAUEGgQHBAcEGgQcBPMCHQT1AvUCHQQeBAoEHwQIBAgEHwQgBB8E1gMgBCAE1gPXAyEEIgQjBCMEIgQkBCUEdgN1A3YDJQQmBH4DJAR/A38DJAQiBCQEfgMnBCcEfgOBAygEKQQqBCoEKQQrBCkELAQrBCsELAQtBCwELgQtBC0ELgQvBC4EMAQvBC8EMAQxBDIEMwQ0BDQEMwQ1BCwEdwN5A3cDLAQpBC4EeQN6A3kDLgQsBDAEegN7A3oDMAQuBDMEfAN9A3wDMwQyBCkEeAN3A3gDKQQoBCoEKwQ2BDYEKwQ3BCsELQQ3BDcELQQ4BC0ELwQ4BDgELwQ5BC8EMQQ5BDkEMQQ6BDQENQQ7BDsENQQ8BD0EIQRVAFUAIQQjBCMEJAQ+BD4EJAQnBD8EQARBBEEEQARCBEMEKgREBEQEKgQ2BCUERQQmBCYERQRGBMICzgLIAsgCzgJHBEgESQRKBEoESQRLBEkETARLBEsETARNBE4ETwRQBFAETwRRBE8EUgRRBFEEUgRTBFIEVARTBFMEVARVBFYEVwRYBFgEVwRZBDcCNgJIBEgENgJJBEwESQQ7AjsCSQQ2Aj0CPAJOBE4EPAJPBFIETwRBAkECTwQ8AlQEUgRDAkMCUgRBAlcEKAJZBFkEKAInAlcCRAJWBFYERAJXBEgEWgQ3AjcCWgTQAtgCWwTWAtYCWwRcBCoCKAJEAkQCKAJXBOEC4AJdBF0E4AJeBEgCRwIvAi8CRwIwAlACTwJcBFwETwLWAk8CUwLWAtYCUwLXAlUCLQJfBF8ELQJgBC0CLgJgBGAELgJhBDACXgQyAjICXgTgAl0EXgROAk4CXgRLAmAEYQRiBGIEYQRjBGQEYgRWAlYCYgRGAl8EYARkBGQEYARiBEkCSgJAAkACSgJCAkwCSQI+Aj4CSQJAAk0CTAI/Aj8CTAI+AlECUgI4AjgCUgI6AjgCOQJRAlECOQJUAkUCRgJjBGMERgJiBIECggJlBGUEggJmBM0CwALLAssCwAK9AvQBZwTzAfMBZwSEAj4EUwAjBCMEUwBVAGgEawBpBGkEawBpAMgAwABqBGoEwADCAL8AbADHAMcAbABrBJYAlwBsBGwElwBtBGwAbQBrBGsEbQBuBMsDiwBoBGgEiwBrAG0AkQBuBG4EkQBvBHAElABxBHEElACVAJcAegBtBG0EegB7AHIEsgBzBHMEsgCzAHkAdwBwBHAEdwCUAGkEaQDJAMkAaQC9AMQAxQB0BHQExQDGAAQBzQB1BHUEzQDLAP0A/gB2BHYE/gB3BMsA1QB1BHUE1QB4BHkE1gB6BHoE1gDOAHoEzgB7BHsEzgDPAHwE+wB9BH0E+wD8AP4A3QB3BHcE3QDeAM8ACgF7BHsECgF+BNwA2gB8BHwE2gD7AH4ECgF/BH8ECgETAdUAGgF4BHgEGgGABPwAFwF9BH0EFwEhAYAEGgGBBIEEGgEcASIBGwF5BHkEGwHWABwB/QCBBIEE/QB2BIIEOwGDBIMEOwF4ATwBPQGEBIQEPQGFBHUBuQOGBIYEuQOHBEQBiARCAUIBiARgAYkEOgGCBIIEOgE7AT0BJwGFBIUEJwEoASYBJAGJBIkEJAE6AVwBXQGKBIoEXQHxAYsESgGMBIwESgFqAY0EcwGOBI4EcwFxAYMEeAGPBI8EeAF0AY4EcQGQBJAEcQF2AY8EdAGGBIYEdAF1AXYBPAGQBJAEPAGEBIoBkQSMAYwBkQSSBK4BrwGTBJMErwGUBKsDmwOVBJUEmwONAZYEqgGXBJcEqgGsAa8BkwGUBJQEkwGUAZgEjgGZBJkEjgGTA5IBkAGWBJYEkAGqAXIDmgSyA7IDmgSbBJwEmQOdBJ0EmQOaA78BngSsAawBngSXBMQBrgGfBJ8ErgGTBCgDoAQmAyYDoATZARsDIwPNAc0BIwOhBM8BGwPOAc4BGwPNAcsByAGhBKEEyAHNAdABzwGiBKIEzwHOAccBBwPOAc4BBwOiBCYD2QEOAw4D2QHaAdMB2QHYAdgB2QGgBKMEEgPVA9UDEgMtA9UD2wGjBKME2wHdAYQDpAR2AnYCpASlBEoDSQOmBKYESQNQA0YEjgJBBEEEjgKnBFMCqATXAtcCqATaAqgEUwKpBKkEUwJUAjUEqgQ8BDwEqgSrBKwEgAJAA0ADgAJ+AvABrQSCAoICrQSuBK8EsASxBJMCkgKQAkUEjQJGBEYEjQKOApECkgKyBLMEsAS0BJgChQKXApcChQKGAqwCnAKGAoYCnAKXArUEtgSqBKoEtgSrBPQC9QK3BLcE9QK4BLkEugS7BLsEugQeBPQCtwS8BL0E8AL8Ar4EEAOjBKMEEAMSAwMDvgTdAd0BvgSjBL8EDAPaAdoBDAMOAwUDvwTVAdUBvwTaAZwCrAI3AzcDrAI4AzgDOQM3AzcDOQM6A0cDwARbA1sDwATBBFQDwgQ+Az4DwgRBA8EEwwRbA1sDwwRaA10DswNOAU4BswNRAYoExARcAVwBxARjA5oEcgOIA4gDcgNzA4UDZgODA4MDZgNnA4oDxQSGA4YDxQSHA6YDkQOSBJIEkQOMAZkEkwPGBMYEkwOWA2MDxASIAYgBxATHBIcEuQPIBMgEuQNLAckEuAONBI0EuANzAYgERAHJBMkERAG4A8gESwGLBIsESwFKAZEEigGcBJwEigGZA5UEjQGYBJgEjQGOAW8EkQByBHIEkQCyAMQAdASVAJUAdARxBMIAlgBqBGoElgBsBMEC1QO8ArwC1QMtA8oEywTMBMwEywTNBMwEuQTKBMoEuQS7BPUCHgS4BLgEHgS6BDYENwRkAGQANwRlADcEOARlAGUAOAQQAjgEOQQQAhACOQQUAjkEOgQUAhQCOgQgAjsEPAQeAh4CPAQcArYEzgSrBKsEzgQbAqcCPQRWAFYAPQRVAHECpwSMAowCpwSOAkQENgSFAoUCNgRkAM8EWgRKBM8ESgTQBKkEVALPAs8CVAI5AsACwQK9Ar0CwQK8AtEEkQLSBNIEkQKyBEQE0QRDBEME0QTSBNEERASYApgCRASFApEC0QSPAo8C0QSYAtME1ARNBE0E1ARLBEoESwTQBNAESwTUBNUE1gRTBFME1gRRBFAEUQTXBNcEUQTWBNgE1QRVBFUE1QRTBNkE2gQpAikC2gQnAtoE2wQnAicC2wRZBNoE2QR5AnkC2QTcBNUE2AR7AnsC2ATdBNYE1QR6AnoC1QR7AtcE1gR8AnwC1gR6AlgEWQTeBN4EWQTbBNsE2gR3AncC2gR5AtAE1ASAAoAC1AR/AtQE0wR/An8C0wRIA94E2wTfBN8E2wR3AmcE4ASEAoQC4AThBOIE4wTEAsQC4wTFAs8E0ASsBKwE0ASAAskCyALiBOIEyALjBAQC5AQDAgMC5ATlBOQECQPlBOUECQMIAw4C5gQNAg0C5gTnBOYECgPnBOcECgMLA/wB/QHoBOgE/QHpBDMD6gQyAzID6gTrBOsE6gQuAy4D6gQvA+gE6wT8AfwB6wQuAxgDMgPoBOgEMgPrBOwEPAPtBO0EPAM9AzwD7AQIAwgD7ATlBAMC5QQVAxUD5QTsBO4EuALnBOcEuAINAuEE7wSEAoQC7wSDAugE6QQYAxgD6QQZAxUD7AQXAxcD7ATtBJoCNAPhBOEENAPvBNgD7gQLAwsD7gTnBOAElALhBOEElAKaAkcE4wTIAkoEWgRIBJQC4ASTArEEZQRmBO8B7gHwBPAE7gF0AvAEdALxBPEEdALyBPEE8wTwBPAE8wT0BPIEdAL1BPUEdAJ1AvYE9wT4BPgE9wT5BPoE+wT8BPwE+wT9BPsE/gT9BP0E/gT/BPIE9QQABQAF9QQBBQIFAwX2BPYEAwX3BK8EZgQEBWYErwSxBGYEggIFBQUFggKuBCwCKwKrAqsCKwI0AgYFBwUCBQIFBwUDBQEF+gQABQAF+gT8BAgFCQX+BP4ECQX/BIgC9gSKAooC9gT4BAoFBgULBQYFCgUJBfwE/QTxBPEE/QTzBPEE8gT8BPwE8gQABQYFiAILBQsFiAIMBfkEDQX4BPgEDQWKAg4FZQIPBQ8FZQJnAiUAWAInACcAWAIEAGYCYwJoAmgCYwJkAkAEEAVCBEIEEAURBc4EEgUbAhsCEgUZAhIFawIZAhkCawIdAg8FZwIxADEAZwIvACYAJwArACsAJwAqABwAWwIdAB0AWwJdAicABAAqACoABAAFAGICYAI/AD8AYAI+AAEAAAAcABwAAABbAjwEqwQcAhwCqwQbAmcCaAIvAC8AaAJNAFAATwBzAnMCTwBpAoADEwV9A30DEwUzBE8AHQBpAmkCHQBdAiYAKwBkAmQCKwBLAFwAHQJeAF4AHQJsAiYERgRCBEIERgRBBHACcQKJAokCcQKMAj8AUABiAmICUABzAk0AaAJLAEsAaAJkAtQC1QJtAm0C1QJsAtUC3wJsAmwC3wLjAvMC8gLdAt0C8gLcAhQFHQQVBRUFHQQWBfoC4wLiAuIC4wLfAvsC8gK8BLwE8gL0Av8CAAPlAuUCAAMXBeUC5gL/Av8C5gIBA+YC5wIBAwED5wIYBQ8FEQUOBQ4FEQUQBQ8FdgMRBXYDDwUxABUFGQUUBRQFGQUaBcoEuwQaBRoFuwQUBd0CFgXzAvMCFgUdBLsEHgQUBRQFHgQdBCYEEQV2AxEFJgRCBDMEEwU1BDUEEwWqBIIDGwWAA4ADGwUTBRsFtQQTBRMFtQSqBBwFPwSnBKcEPwRBBPwCAQO9BL0EAQMYBW8CHAVxAnECHAWnBA0FcAKKAooCcAKJAlsE2AIXBRcF2ALlAlwDgQFdA10DgQGAAYQBgwFeA14DgwFfA4MBhQFfA18DhQFgA4UBhgFgA2ADhgFhA4YBhwFhA2EDhwFiA2MDiAFcA1wDiAGBAboBrAOVA5UDrAOUA6UDvAGVA5UDvAG6Aa4DrQOhA6EDrQOnA68DrgOiA6IDrgOhA7gBsAOiA6IDsAOvA7EDsAO2AbYBsAO4AbIDmwSWA5YDmwTGBJQDrAOWA5YDrAOyA8ADvwNPA08DvwNOA04DvwN0A3QDvwPBAwgCwwMHAgcCwwPCAwcCwgMBAgECwgPEAwECxAMCAgICxAPFAwICxQNRA1EDxQPGAx0FxwNMA0wDxwNLA8cDwANLA0sDwANPA80DzANTA1MDzANUA8wDzgNUA1QDzgPCBNADzwNVA1UDzwNWA1YDzwNXA1cDzwPRA1cD0QNYA1gD0QPSA1gD0gNZA1kD0gPTA8MEHgVaA1oDHgXUA9QDzQNaA1oDzQNTA4gBxwRqAWoBxwSMBMcDHQWzALMAHQVzBNQDHgUTARMBHgV/BB0DHAMUBBQEHAO3Au8BrQRdAV0BrQTwAfQE8wQfBR8F8wQgBf0E/wTzBPME/wQgBQoFIAUJBQkFIAX/BAgFBwUJBQkFBwUGBUcCSwIwAjACSwJeBF8AXQBcAF0AXwD3AsQBnwSaA5oDnwSdBMQBmgO+Ab4BmgOYA78BvgGcA5wDvgGYA54EvwGqA6oDvwGcA8UBxgHAAcABxgHBAaQBogHAAcABogHFAaEBogGjAaMBogGkAaMBqAOhAaEBqAO9AbcCHAO2ArYCHAMhBR8DJAMUBBQEJAMdA9cDKgMiBSIFKgMpA9wBwwLYA9gDwwLJAuIE7gTJAskC7gTYA7gC7gTEAsQC7gTiBMQCxgK4ArgCxgK5Al4A5AJfAF8A5ALrAl8A6wL2AvYC6wLpAvYC6QIXBBcE6QIZBAIEAAQZBBkEAAQXBAIE8QMABAAE8QPtA/ED8gPtA+0D8gPrA1cBUgFZAVkBUgFUAYMCIwX1AfUBIwX2Ae8EJAWDAoMCJAUjBSQF7wQlBSUF7wQ0AzUDJgU0AzQDJgUlBSYFNQM7AzsDNQM2A9IBIQXRAdEBIQUcA3UC5AEnBScF5AHmAX0CRwM/Az8DRwNbA98EdwKlBKUEdwJ2AooDeALcBNwEeAJ5AnUCJwX1BPUEJwUoBfUEKAUBBQEFKAUpBSoF+gQpBSkF+gQBBVAD6wHdBN0E6wF7AisF+wQqBSoF+wT6BCwF/gQrBSsF/gT7BC0FCAUsBSwFCAX+BC4FBwUtBS0FBwUIBQcFLgUDBQMFLgUvBQMFLwX3BPcELwUwBfcEMAX5BPkEMAUxBTEFMgX5BPkEMgUNBXACDQVuAm4CDQUyBSoEQwQoBCgEQwQzBTQFMwXSBNIEMwVDBNIEsgQ0BY0CswSLAocCiwK0BLQEiwKzBK8EBAUMBQwFBAULBQoFHwUgBR8FCgU1Ba0E7wH0BPQE7wHwBK0E9ASuBK4E9AQfBTUFBQUfBR8FBQWuBDUFCwUEBQsFNQUKBWYEBQUEBQQFBQU1BbQEDAWHAocCDAWIAgwFtASvBK8EtASwBIgCBgX2BPYEBgUCBSUDIAMnAycDIAMiBdcDIgUhAyEDIgUgAyEDEgTXA9cDEgQgBBIE/AMgBCAE/AMIBAkECATlA+UDCAT8A+UD5gMJBAkE5gM2BQ0DNwUPAw8DNwUeAx8DHgMkAyQDHgM3BRYF3QIfBB8E3QLWAxUFFgUKBAoEFgUfBAoECwQVBRUFCwQZBeED6QPiA+ID6QPqA/QD8wM4BTgF8wMGBDkFCwQ2BTYFCwQJBDoFGgU7BTsFGgUZBcsEygQ6BToFygQaBTsFGQU5BTkFGQULBDwFPQU+BT4FPQU/BT0FQAU/BT8FQAVBBUAFQgVBBUIFQwVBBUMFRAVBBUEFRAVFBUQFRgVFBUUFRgVHBUYFSAVHBUgFSQVHBUcFSQVKBUkFSwVKBUsFTAVKBUwFTQVKBUoFTQVOBU0FTwVOBfYB+QH3AfcB+QH4AfkB9gH9Af0B9gEjBf0BIwXpBOkEIwUkBeIBjwPhAeEBjwMxAwQC4QEvAy8D4QExAy8D6gQEAgQC6gTkBAwCUgMLAgsCUgMWAw4CCwIXAxcDCwIWAxcD7QQOAg4C7QTmBIoD5gHFBMUE5gHlAeYBigMnBScFigPcBCcF3AQoBSgF3ATZBCgF2QQpBSkF2QQpAqQEpgSlBKUEpgRQA90E3wRQA1AD3wSlBNgE3gTdBN0E3gTfBFUEWATYBNgEWATeBEcD6AHABMAE6AHnAUgDfAJHA0cDfALoAdME1wRIA0gD1wR8Ak0EUATTBNMEUATXBAkD5AQzAzMD5ATqBAQDCQPMAcwBCQMzAwoD5gQ9Az0D5gTtBAIDCgPXAdcBCgM9A+kEJAUZAxkDJAUlBRkDJQUGAwYDJQUmBQYDJgUHAwcDJgU7AwcDOwOiBKIEOwM6AzkD0AE6AzoD0AGiBNABOQPSAdIBOQO1ArYCIQW1ArUCIQXSAQUDBAPLAcsBBAPMAaEEvwTLAcsBvwQFAyMDDAOhBKEEDAO/BCIDDQMjAyMDDQMMAyQDNwUiAyIDNwUNAwMDAgPYAdgBAgPXAb4EAwOgBKAEAwPYAaAEKAO+BL4EKAMQAxEDEAMnAycDEAMoAyIFKQMnAycDKQMRA0wETgRNBE0ETgRQBDsCPQJMBEwEPQJOBD0COwI/Aj8COwI6AlICTQI6AjoCTQI/Ak0CUgJOAk4CUgJQAlwEXQRQAlACXQROAlsE4QJcBFwE4QJdBOECWwTiAuICWwQXBQAD+gIXBRcF+gLiAv4C+QIAAwAD+QL6Au0C6gL+Av4C6gL5Au0C7ALqAuoC7ALoAhgE6AIbBBsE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");var c_=`
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return m289(((x*34.)+10.)*x);}vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=m289(i);
vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 105.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float pliegue(vec3 q){return (1.-abs(snoise(q)))*.62+(1.-abs(snoise(q*2.3+7.1)))*.28+(1.-abs(snoise(q*5.1+3.7)))*.1;}`,Ir=6,h_=c_+`
uniform float t;uniform float seed;uniform float asp;uniform vec4 F[${Ir}];uniform vec4 G[${Ir}];uniform vec4 Z;
out vec2 vUv;out vec3 vV;
vec3 rota(vec3 v,vec3 a,float g){float c=cos(g),s=sin(g);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
void main(){
  vUv=uv;vec2 p=(uv-.5)*vec2(1.,asp);
  vec3 pos=vec3(p,snoise(vec3(p*6.,seed))*.012*smoothstep(0.,.3,t));
  for(int i=0;i<${Ir};i++){
    float w=smoothstep(G[i].w,G[i].w+.3,t);if(w<=0.)continue;
    vec3 a=G[i].xyz,c=F[i].xyz,n=normalize(cross(a,vec3(0.,0.,1.)));
    float k=smoothstep(-.05,.05,dot(pos-c,n));
    pos=c+rota(pos-c,a,F[i].w*w*k);}
  /* al final se aprieta: se centra y se redondea un poco */
  float e=smoothstep(.45,1.,t);pos-=Z.xyz*e;
  float L=length(pos);pos=mix(pos,pos/max(L,1e-4)*(Z.w+(L-Z.w)*.25),e*.88);
  pos+=normalize(pos+1e-4)*snoise(vec3(p*2.2,seed+9.))*.045*e;
  vec4 mv=modelViewMatrix*vec4(pos,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`;function u_(i,e,t){let n=Math.cos(t),s=Math.sin(t),r=[e[1]*i[2]-e[2]*i[1],e[2]*i[0]-e[0]*i[2],e[0]*i[1]-e[1]*i[0]],a=e[0]*i[0]+e[1]*i[1]+e[2]*i[2];return[0,1,2].map(o=>i[o]*n+r[o]*s+e[o]*a*(1-n))}function d_(i,e,t){let n=[];for(let o=0;o<=8;o++)for(let l=0;l<=10;l++)n.push([o/8-.5,(l/10-.5)*t,0]);let s=n.map(o=>{let l=o.slice();for(let c=0;c<Ir;c++){let h=e[c],u=i[c],d=[h[1],-h[0],0],f=Math.hypot(d[0],d[1])||1,g=((l[0]-u[0])*d[0]+(l[1]-u[1])*d[1]+(l[2]-u[2])*d[2])/f,y=Math.min(1,Math.max(0,(g+.05)/.1)),m=y*y*(3-2*y),p=u_([l[0]-u[0],l[1]-u[1],l[2]-u[2]],h,i[c][3]*m);l=[u[0]+p[0],u[1]+p[1],u[2]+p[2]]}return l}),r=[0,1,2].map(o=>s.reduce((l,c)=>l+c[o],0)/s.length),a=s.map(o=>Math.hypot(o[0]-r[0],o[1]-r[1],o[2]-r[2])).sort((o,l)=>o-l);return{z:r,r:a[Math.floor(a.length*.6)],max:a[a.length-1]}}function nd(i,e){let t=td(i,e?"rev":"frente"),n=td(i,e?"frente":"rev"),s=1.44,r=[],a=[],o=Math.random()<.5?1:-1;for(let u=0;u<Ir;u++){let d=Math.pow(.8,u),f=Math.random()*Math.PI,g=(Math.random()-.5)*(u<2?.2:.7),y=Math.hypot(Math.cos(f),Math.sin(f),g);a.push([Math.cos(f)/y,Math.sin(f)/y,g/y,u*.085]),r.push([(Math.random()-.5)*.22*d,(Math.random()-.5)*.3*d,0,o*(2.1+Math.random()*.75)]),o=Math.random()<.7?-o:o}let l=d_(r,a,s),c=l.r*.95,h=new un({glslVersion:Sr,vertexShader:h_,fragmentShader:f_,side:Ft,transparent:!0,uniforms:{t:{value:0},seed:{value:Math.random()*50},asp:{value:s},F:{value:r.map(u=>new Qe(...u))},G:{value:a.map(u=>new Qe(...u))},Z:{value:new Qe(l.z[0],l.z[1],l.z[2],c)},tA:{value:t},tB:{value:n},alfa:{value:1}}});return h.userData={radio:Math.min(l.max,c*1.4),liberar:()=>{t.dispose(),n.dispose(),h.dispose()}},h}var f_=`
precision highp float;uniform float t;uniform sampler2D tA;uniform sampler2D tB;uniform float alfa;
in vec2 vUv;in vec3 vV;out vec4 col;
void main(){
  vec4 c=gl_FrontFacing?texture(tA,vUv):texture(tB,vec2(1.-vUv.x,vUv.y));
  if(c.a<.5)discard;
  vec3 N=normalize(cross(dFdx(vV),dFdy(vV)));if(N.z<0.)N=-N;
  vec3 L=normalize(vec3(-.35,.55,.75));vec3 E=normalize(-vV);
  float d=max(dot(N,L),0.);float s=pow(max(dot(reflect(-L,N),E),0.),28.)*.35;
  float rim=pow(1.-max(dot(N,E),0.),3.)*.18;
  /* plana (t=0) se ve id\xE9ntica a la l\xE1mina HTML; la luz entra al doblarse */
  float luz=smoothstep(0.,.25,t);
  vec3 rgb=mix(c.rgb,c.rgb*(.42+.72*d)+s+rim,luz);
  col=vec4(rgb,alfa);}`;function Cr(i,e,t,n,s,r){i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function td(i,e){let n=Math.round(518.4),s=document.createElement("canvas");s.width=360,s.height=n;let r=s.getContext("2d"),a=i.offsetWidth||140,o=360/a,l=getComputedStyle(i).getPropertyValue("--c").trim()||"#2dd4bf",c=i.classList,h=c.contains("lp-legend"),u=c.contains("lp-oro"),d=c.contains("lp-holo-c"),f=c.contains("lp-prisma"),g=i.querySelector(e==="rev"?".lp-rev":".lp-frente"),y=R=>{let P=g&&g.querySelector(R);return P?P.textContent:""},m='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';Cr(r,0,0,360,n,14*o),r.save(),r.clip();let p;if(d?(p=r.createConicGradient?r.createConicGradient(0,360*.3,n*.7):null,p?["#ff9ad5","#9ad7ff","#b6ffd9","#fff3a0","#d9b0ff","#ff9ad5"].forEach((R,P)=>p.addColorStop(P/5,R)):p="#c7b8ff"):u?(p=r.createLinearGradient(0,0,360,n),[["#7d5c14",0],["#f6dc85",.28],["#b88a2c",.48],["#fff0b0",.66],["#8a6716",1]].forEach(([R,P])=>p.addColorStop(P,R))):f||h?(p=r.createRadialGradient(360/2,0,0,360/2,0,n*.9),p.addColorStop(0,h?"#2a2140":"#1a1a24"),p.addColorStop(.7,h?"#07060b":"#0b0b10"),p.addColorStop(1,"#07060b")):(p=r.createLinearGradient(0,0,360*.35,n),[["#4a515e",0],["#1a1d24",.45],["#3a404c",.7],["#12141a",1]].forEach(([R,P])=>p.addColorStop(P,R))),r.fillStyle=p,r.fillRect(0,0,360,n),!d&&!u){r.fillStyle="rgba(255,255,255,.035)";for(let R=0;R<360;R+=3*o)r.fillRect(R,0,o,n)}if(d){r.fillStyle="rgba(255,255,255,.5)";for(let R=0;R<n;R+=6*o)for(let P=0;P<360;P+=6*o)r.beginPath(),r.arc(P,R,o,0,7),r.fill()}if(u){r.strokeStyle="rgba(255,255,255,.18)",r.lineWidth=o;for(let R=6*o;R<n*1.6;R+=7*o)r.beginPath(),r.arc(360/2,n*1.2,R,0,7),r.stroke()}if(!h){r.save(),r.translate(360/2,n*.45),r.rotate(-16*Math.PI/180);let R=n*.3;r.fillStyle=l,r.fillRect(-360,-R/2-8*o,360*2,R+16*o),r.fillStyle="rgba(0,0,0,.35)",r.fillRect(-360,-R/2-3*o,360*2,R+6*o),r.fillStyle=l,r.fillRect(-360,-R/2,360*2,R),r.restore()}r.fillStyle="rgba(255,255,255,.12)";for(let R=n*.5;R<n;R+=7*o)for(let P=360*.4;P<360;P+=7*o)r.beginPath(),r.arc(P,R,o*.9,0,7),r.fill();let b=y(".lp-cfondo");b&&(r.save(),r.translate(360*1.08,n*1.1),r.rotate(-10*Math.PI/180),r.font="900 "+a*.62*o+"px "+m,r.textAlign="right",r.textBaseline="bottom",r.lineWidth=1.5*o,r.strokeStyle=d||u?"rgba(0,0,0,.18)":h?"rgba(255,231,161,.25)":"rgba(255,255,255,.22)",r.strokeText(b,0,0),r.restore());let T=10*o,M=g?g.querySelectorAll(".lp-cfila>span"):[];if(r.font="900 "+10*o+"px "+m,r.textBaseline="middle",r.fillStyle=d?"#1b1206":"#fff",M[0]&&r.fillText(M[0].textContent.toUpperCase(),T,T+9*o),M[1]){let R=M[1].textContent.toUpperCase(),P=r.measureText(R).width+14*o;Cr(r,360-T-P,T+1*o,P,16*o,8*o),r.fillStyle=h?"#ffe7a1":"rgba(0,0,0,.45)",r.fill(),r.strokeStyle="rgba(255,255,255,.5)",r.lineWidth=o,r.stroke(),r.fillStyle=h?"#1b1206":"#fff",r.fillText(R,360-T-P+7*o,T+9*o)}let E=n-T-6*o;r.font="900 "+9*o+"px "+m,r.globalAlpha=.75,r.fillStyle=d?"#1b1206":"#fff";let w=g?g.querySelectorAll(".lp-cmarca>span"):[];w[0]&&r.fillText(w[0].textContent.toUpperCase(),T,E),w[1]&&(r.textAlign="right",r.fillText(w[1].textContent.toUpperCase(),360-T,E),r.textAlign="left"),r.globalAlpha=1;let _=E-14*o;if(e==="rev"){let R=y(".lp-rtxt");r.font="700 "+a*.075*o+"px "+m,r.fillStyle="#fff";let P=R.split(" "),O=[],k="";P.forEach(V=>{let q=k?k+" "+V:V;r.measureText(q).width>360-2*T?(O.push(k),k=V):k=q}),k&&O.push(k);let I=a*.095*o;_-=O.length*I,O.forEach((V,q)=>r.fillText(V,T,_+q*I+I/2)),_-=10*o}else{let R=y(".lp-cdato");if(R){r.font="800 "+(a*.06+3)*o+"px "+m;let O=Math.min(360-2*T,r.measureText(R).width+16*o),k=(a*.06+3)*o*1.5;Cr(r,T,_-k,O,k,7*o),r.fillStyle="#0b0c10",r.fill(),r.strokeStyle=h?"#ffe7a1":l,r.lineWidth=1.5*o,r.stroke(),r.fillStyle="#fff",r.fillText(R,T+8*o,_-k/2,O-16*o),_-=k+4*o}let P=g&&g.querySelector("b");if(P){let O=a*.3*o;r.font="900 "+O+"px "+m,r.textBaseline="alphabetic";let k=_-O*.08;!f&&!h?(r.fillStyle=l,r.fillText(P.textContent,T+5*o,k+5*o),r.fillStyle="#0b0c10",r.fillText(P.textContent,T+3*o,k+3*o)):(r.fillStyle="#000",r.fillText(P.textContent,T+3*o,k+3*o)),r.fillStyle=h?"#ffe7a1":u?"#fff6d6":f?(()=>{let I=r.createLinearGradient(T,0,360-T,0);return["#ff5fa2","#ffd25f","#5fffb0","#5fc8ff","#b45fff"].forEach((V,q)=>I.addColorStop(q/4,V)),I})():"#fff",r.fillText(P.textContent,T,k),r.textBaseline="middle",_-=O*.95+6*o}}let S=y(".lp-cetq");if(S){let R=(a*.065+2)*o;r.font="900 "+R+"px "+m;let P=r.measureText(S.toUpperCase()).width+12*o;r.save(),r.translate(T,_),r.rotate(-3*Math.PI/180),r.fillStyle=h?"#ffe7a1":"#0b0c10",r.fillRect(0,-R*1.15,P,R*1.3),r.fillStyle=h?"#1b1206":"#fff",r.fillText(S.toUpperCase(),6*o,-R*.5),r.restore()}r.restore(),Cr(r,.5*o,.5*o,360-o,n-o,14*o),r.strokeStyle="rgba(255,255,255,.5)",r.lineWidth=o,r.stroke(),Cr(r,3.5*o,3.5*o,360-7*o,n-7*o,11*o),r.strokeStyle=f?"rgba(255,120,200,.8)":h?"rgba(246,220,133,.7)":"rgba(0,0,0,.25)",r.lineWidth=(f?3:4)*o,r.stroke();let U=new Ii(s);return U.anisotropy=4,U}var Un={io:i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,out:i=>1-Math.pow(1-i,3),in:i=>i*i*i,back:i=>1+(1.6+1)*Math.pow(i-1,3)+1.6*Math.pow(i-1,2)},p_=i=>i<0?0:i>1?1:i,id=()=>performance.now();function Hv({album:i,sobre:e}){let t=document.createElement("canvas");t.className="lp-3d",t.setAttribute("aria-hidden","true"),Object.assign(t.style,{position:"fixed",inset:"0",width:"100vw",height:"100vh",pointerEvents:"none",zIndex:"2",display:"none"}),(i.closest("#landing")||document.body).appendChild(t);let n=new So({canvas:t,antialias:!0,alpha:!0,powerPreference:"high-performance"});n.setPixelRatio(Math.min(devicePixelRatio||1,2)),n.outputColorSpace=_t;let s=new wi,r=new Mt(30,1,1,5e3),a=new Ht;s.add(a);let o=new Rs(n);s.environment=o.fromScene(new Ro,.04).texture,s.add(new cr(16774894,4870752,.75));let l=new Ui(16777215,1.5);l.position.set(-300,500,700),s.add(l);let c=0,h=0;function u(){c=innerWidth,h=innerHeight,n.setSize(c,h,!1),r.aspect=c/h,r.fov=30,r.position.set(0,0,h/2/Math.tan(15*Math.PI/180)),r.near=10,r.far=r.position.z*3,r.updateProjectionMatrix()}let d=(ae,F)=>new D(ae-c/2,h/2-F,0),f=null,g=()=>{let ae=i.getBoundingClientRect();f||(f=ae),a.position.set(ae.left-f.left,-(ae.top-f.top),0)},y=new Set,m=!1;function p(){if(!y.size){m=!1,t.style.display="none";return}g();let ae=id();for(let F of[...y])F(ae)===!1&&y.delete(F);n.render(s,r),requestAnimationFrame(p)}function b(ae){y.add(ae),m||(m=!0,u(),f=null,g(),t.style.display="block",requestAnimationFrame(p))}addEventListener("resize",()=>{m&&u()});let T=(ae,F,ee=0)=>new Promise(se=>{let _e=id()+ee;b(ie=>{let Me=(ie-_e)/ae;if(!(Me<0)&&(F(p_(Me)),Me>=1))return se(),!1})}),M=new Ht;a.add(M),M.visible=!1;let E=(()=>{let ae=document.createElement("canvas");ae.width=ae.height=64;let F=ae.getContext("2d");F.fillStyle="#fff",F.fillRect(0,0,64,64),F.fillStyle="#000";for(let se=0;se<2;se++)for(let _e=0;_e<2;_e++)F.beginPath(),F.arc(16+_e*32,16+se*32,11,0,7),F.fill();let ee=new Ii(ae);return ee.wrapS=ee.wrapT=Tn,ee.repeat.set(22,9),ee})(),w=new jt({color:14146529,metalness:1,roughness:.32,alphaMap:E,alphaTest:.5,side:Ft,envMapIntensity:1.2}),_=new jt({color:15133166,metalness:1,roughness:.22,envMapIntensity:1.3}),S=88;function U(ae){S=ae,M.clear();let F=ae*1.18,ee=ae/2,se=ae*.4,_e=new tt(new _s(ee,se,F,64,1,!0),w);M.add(_e);let ie=new tt(new Pi(ee,ae*.035,12,64),_);ie.rotation.x=Math.PI/2,ie.position.y=F/2,M.add(ie);let Me=new tt(new Pi(se,ae*.03,12,64),_);Me.rotation.x=Math.PI/2,Me.position.y=-F/2,M.add(Me);let Ee=new tt(new sr(se,48),new jt({color:9080985,metalness:1,roughness:.5}));Ee.rotation.x=-Math.PI/2,Ee.position.y=-F/2+1,M.add(Ee),M.userData={h:F,rt:ee,rb:se,pila:0},M.rotation.x=.32}let R=new ui(1,1.44,56,80);function P(ae){let F=nd(ae,ae.getAttribute("aria-pressed")==="true"),ee=new tt(R,F);return ee.frustumCulled=!1,ee.userData.liberar=F.userData.liberar,ee.userData.radio=F.userData.radio,ee}async function O(ae){u(),f=null;let F=i.getBoundingClientRect(),ee=Math.max(72,Math.min(92,innerWidth*.09));U(ee);let se=d(F.right-F.width*.04-ee/2,F.bottom-34-ee*.62);M.position.copy(se),M.visible=!0,M.scale.setScalar(.001);let _e=[];await T(380,re=>{let Re=Un.back(re);M.scale.setScalar(Math.max(.001,Re)),M.position.y=se.y-30*(1-re)});let Me=()=>{let{h:re}=M.userData,Re=new D(0,re/2,0);return M.localToWorld(Re),a.worldToLocal(Re),Re},Ee=ae.map((re,Re)=>{let Fe=re.getBoundingClientRect(),Ue=re.offsetWidth,rt=getComputedStyle(re).transform,et=0,ft=1;if(rt&&rt!=="none"){let qe=rt.match(/matrix\(([^)]+)\)/);if(qe){let[ce,lt]=qe[1].split(",").map(Number);et=Math.atan2(lt,ce),ft=Math.hypot(ce,lt)}}let Oe=P(re),Wt=d(Fe.left+Fe.width/2,Fe.top+Fe.height/2),at=Ue*ft;Oe.position.copy(Wt),Oe.rotation.z=-et,Oe.scale.setScalar(at),Oe.renderOrder=10+Re,a.add(Oe),_e.push(Oe);let Rt=re.querySelector(".lp-giro2"),Ct=Re*170;setTimeout(()=>{Rt&&(Rt.style.opacity="0")},Ct);let Xt=Math.random()<.5?-1:1,N=new D(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),Jt=(2.4+Math.random()*1.6)*Xt,ot=.42*S/(2*Oe.userData.radio);return T(640,qe=>{Oe.material.uniforms.t.value=Un.io(qe),Oe.rotation.z=-et+Xt*.25*Un.io(qe),Oe.position.z=40*Math.sin(qe*Math.PI)},Ct).then(()=>{let qe=Oe.position.clone(),ce=Oe.quaternion.clone(),lt=Oe.scale.x;return T(780,Ie=>{let De=Me();De.y+=S*.25;let A=Un.io(Ie),x=qe.x+(De.x-qe.x)*A,B=Math.max(160,(qe.y-De.y)*.3+160);Oe.position.set(x,qe.y+(De.y-qe.y)*A+B*Math.sin(Math.PI*A),40*(1-A)+20),Oe.quaternion.copy(ce).premultiply(new bt().setFromAxisAngle(N,Jt*A*Math.PI)),Oe.scale.setScalar(lt+(ot-lt)*Un.out(Math.min(1,Ie*1.7)))})}).then(()=>{M.attach(Oe);let{h:qe}=M.userData,ce=Oe.position.y,lt=Oe.position.x,Ie=Oe.position.z,De=M.userData.pila++,A=(Math.random()-.5)*S*.25,x=-qe/2+ot*.26+De*ot*.16,B=(Math.random()-.5)*S*.2;return T(260,ne=>{let $=Un.in(ne);Oe.position.set(lt+(A-lt)*ne,ce+(x-ce)*$,Ie+(B-Ie)*ne)}).then(()=>T(220,ne=>{let $=1+.06*Math.sin(ne*Math.PI);M.scale.set(1+.04*Math.sin(ne*Math.PI),1/$,1+.04*Math.sin(ne*Math.PI))}))})});await Promise.all(Ee),await new Promise(re=>setTimeout(re,120)),T(360,re=>{let Re=Un.in(re);M.scale.setScalar(Math.max(.001,1-Re*.9)),M.position.y=se.y-60*Re}).then(()=>{M.visible=!1,_e.forEach(re=>{re.removeFromParent(),re.userData.liberar()}),M.clear()})}let k=null,I=new Promise((ae,F)=>{let ee=Rr.buffer.slice(Rr.byteOffset,Rr.byteOffset+Rr.byteLength);new Ao().parse(ee,"",se=>{let _e=se.scene,ie={};_e.traverse(Ee=>{Ee.name&&(ie[Ee.name]=Ee),Ee.isMesh&&(Ee.material=new At({color:9427404,roughness:.32,metalness:0,clearcoat:1,clearcoatRoughness:.15,iridescence:.35,iridescenceIOR:1.3,sheen:.6,sheenColor:new Ne(13220095),envMapIntensity:.55}),Ee.frustumCulled=!1)});let Me={};for(let Ee in ie)Me[Ee]=[ie[Ee].position.clone(),ie[Ee].quaternion.clone()];k={m:_e,B:ie,reposo:Me},ae()},F)}),V=ae=>ae==="thumb"?["thumb-metacarpal","thumb-phalanx-proximal","thumb-phalanx-distal","thumb-tip"]:[ae+"-finger-metacarpal",ae+"-finger-phalanx-proximal",ae+"-finger-phalanx-intermediate",ae+"-finger-phalanx-distal",ae+"-finger-tip"];function q(ae){let{B:F,reposo:ee}=k;for(let Ee in ee)F[Ee].position.copy(ee[Ee][0]),F[Ee].quaternion.copy(ee[Ee][1]);let se=Ee=>F[Ee].position,_e=new D().subVectors(se("pinky-finger-metacarpal"),se("index-finger-metacarpal")).cross(new D().subVectors(se("middle-finger-phalanx-proximal"),se("wrist"))).normalize(),ie=(Ee,re,Re,Fe)=>{let Ue=new bt().setFromAxisAngle(Re,Fe),rt=F[Ee[re]].position.clone();for(let et=re;et<Ee.length;et++){let ft=F[Ee[et]];et>re&&ft.position.sub(rt).applyQuaternion(Ue).add(rt),ft.quaternion.premultiply(Ue)}},Me=(Ee,re)=>{let Re=V(Ee),Fe=Ee==="thumb"?0:1;for(let Ue=0;Ue<re.length;Ue++){let rt=new D().subVectors(F[Re[Fe+Ue+1]].position,F[Re[Fe+Ue]].position).normalize();ie(Re,Fe+Ue,new D().crossVectors(rt,_e).normalize(),re[Ue])}};for(let Ee of["middle","ring","pinky"])Me(Ee,[1.25,1.35,.85].map(re=>re*(.75+.25*ae)));Me("index",[.55+.2*ae,.55+.15*ae,.25]),Me("thumb",[.15+.2*ae,.25+.15*ae,.25+.1*ae]),k.m.updateMatrixWorld(!0)}let H=null,te=1,X=null;function j(ae){if(!H){H=new Ht;let at=new Ht;at.add(k.m),H.add(at),H.userData.piv=at;let Rt=new tt(new _s(.034,.036,.9,32,1,!0),new At({color:10980346,roughness:.3,clearcoat:1,iridescence:.4,envMapIntensity:1,side:Ft})),Ct=new tt(new Pi(.034,.007,10,32),new At({color:3003583,roughness:.25,clearcoat:1,envMapIntensity:1}));H.userData.manga=Rt,H.userData.puno=Ct,at.add(Rt),at.add(Ct),a.add(H)}q(1);let{B:F}=k,ee=H.userData.piv,se=at=>F[at].getWorldPosition(new D).applyMatrix4(new ze().copy(ee.matrixWorld).invert());ee.updateMatrixWorld(!0);let _e=se("thumb-tip"),ie=se("index-finger-tip"),Me=se("wrist"),Ee=se("middle-finger-metacarpal"),re=_e.clone().add(ie).multiplyScalar(.5),Re=_e.clone().sub(ie).normalize(),Fe=Me.clone().sub(re);Fe.sub(Re.clone().multiplyScalar(Fe.dot(Re))).normalize();let Ue=new D().crossVectors(Fe,Re),rt=new ze().makeBasis(Ue,Fe,Re),et=new bt().setFromRotationMatrix(rt).invert();et.premultiply(new bt().setFromAxisAngle(new D(0,1,0),-.35)).premultiply(new bt().setFromAxisAngle(new D(0,0,1),.12)),ee.quaternion.copy(et);let ft=Me.clone().sub(Ee).normalize(),Oe=H.userData.manga,Wt=H.userData.puno;Oe.position.copy(Me).add(ft.clone().multiplyScalar(.45+.012)),Oe.quaternion.setFromUnitVectors(new D(0,1,0),ft),Wt.position.copy(Me).add(ft.clone().multiplyScalar(.012)),Wt.quaternion.setFromUnitVectors(new D(0,0,1),ft),te=ae*.68/.085,H.scale.setScalar(te),X=re.clone().applyQuaternion(et)}let Q=new tt(new ui(1,1),new hn({colorWrite:!1}));Q.renderOrder=-1,Q.visible=!1,a.add(Q);async function Ae(){await I,u(),f=null;let ae=e.style.animation;i.classList.add("lp-3d-trae"),e.style.animation="none",e.style.transform="none";let F=e.getBoundingClientRect(),ee=F.width,se=F.height;j(ee);let _e=d(F.left+F.width/2,F.top+se*.07),ie=d(F.left+F.width/2,F.top+se/2);Q.visible=!0,Q.scale.set(ee-6,se-6,1),Q.position.set(ie.x,ie.y,0);let Me=F.bottom+te*.3,Ee=re=>{H.position.set(_e.x-X.x*te,_e.y-X.y*te+re,-X.z*te),Q.position.y=ie.y+re,e.style.transform="translateY("+-re+"px) rotate("+re/Me*-6+"deg)"};e.style.opacity="",Ee(Me),H.visible=!0,await T(950,re=>{let Re=re<.82?Un.out(re/.82):1,Fe=re<.82?0:Math.sin((re-.82)/.18*Math.PI)*-10;Ee(Me*(1-Re)+Fe)}),await T(180,re=>{q(1-.9*Un.io(re))}),e.style.transform="",e.style.animation=ae,Q.visible=!1,i.classList.remove("lp-3d-trae"),await T(620,re=>{let Re=Un.in(re);H.position.y+=0;let Fe=Me*Re+12*Math.sin(Math.min(re*4,1)*Math.PI/2);H.position.set(_e.x-X.x*te-20*Re,_e.y-X.y*te+Fe+20,-X.z*te+30*Re)}),H.visible=!1}return{botar:O,traer:Ae,manoLista:I}}export{Hv as crear};
