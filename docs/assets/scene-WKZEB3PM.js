import{b as Ee,i as oi,l as ut,n as ai,x as ri,y as Te}from"./chunk-BS7GOEDC.js";import{a as si,v as ni}from"./chunk-646J2DZN.js";import{A as ae,D as Ye,F as We,G as qe,I as Ge,J as Ze,O as Ve,Q as we,R as xe,T as Ke,U as Se,V as Xe,W as Pt,Z as Qe,a as Mt,b as Et,ea as $e,f as Tt,fa as Kt,g as G,ga as Je,h as kt,ha as ve,i as g,ia as ti,j as It,ja as Me,k as Ne,ka as ei,la as re,ma as ii,n as Fe,na as Xt,o as Nt,oa as Qt,q as Dt,s as Ft,t as se,u as ge,v as xt,w as ne,y as He,z as oe}from"./chunk-XCDA4TIL.js";import"./chunk-XY76FYRR.js";var li=["#ff645c","#5be898","#5eaeff"],Ti=[new g(1,0,0),new g(0,1,0),new g(0,0,1)],ci=(n,t)=>n.toFixed(2)+" "+t.toFixed(2),Di=2*Math.PI;function hi(n,t,e,i,s){let o=n.querySelector(".armGizmo");o.innerHTML=`<defs><radialGradient id="tcpKnob" cx="30%" cy="25%" r="80%"><stop stop-color="#fff1d4"/><stop offset=".38" stop-color="#ffb249"/><stop offset="1" stop-color="#c2490d"/></radialGradient></defs>
 <g class="tcpGrip">
 ${li.map((d,x)=>`<g data-grip="ring" data-axis="${x}" style="color:${d}">
 <title>\u7ED5 ${"XYZ"[x]} \u8F74\u65CB\u8F6C</title><path class="gripHit"/><path class="ringRear"/><path class="ringFront"/></g>`).join("")}
 ${li.map((d,x)=>`<g data-grip="axis" data-axis="${x}" style="color:${d}">
 <title>\u6CBF ${"XYZ"[x]} \u8F74\u79FB\u52A8</title><path class="gripHit"/><path class="axisLine"/><path class="axisHead"/></g>`).join("")}
 <g data-grip="center"><title>\u62D6\u52A8\u5E73\u79FB \xB7 Shift \u62D6\u52A8\u81EA\u7531\u65CB\u8F6C</title>
 <circle r="15" fill="transparent"/><circle r="10" fill="url(#tcpKnob)" stroke="#fff2ce" stroke-width="1.4"/></g>
 </g>`;let a=o.querySelector(".tcpGrip"),r=[...o.querySelectorAll('[data-grip="ring"]')],_=[...o.querySelectorAll('[data-grip="axis"]')],h=null,y=null,b=0;function V(d,x,v,D,P){if(!d||v==="off")return o.style.display="none",h=null,null;o.style.display="block";let ct=d.clone().project(t),_t=(ct.x+1)*D/2,bt=(1-ct.y)*P/2,A=t.quaternion.clone().invert(),L=Ti.map(z=>v==="tool"?z.clone().applyQuaternion(x):z.clone()),gt=L.map(z=>z.clone().applyQuaternion(A).multiply(new g(1,-1,1))),et=Math.min(64,Math.max(38,Math.min(D,P)*.14));h={target:d.clone(),q:x.clone(),camera:t.quaternion.clone(),x:_t,y:bt,radius:et,axes:L,projected:gt,scale:(t.top-t.bottom)/P/t.zoom},a.setAttribute("transform","translate("+ci(_t,bt)+")");for(let z=0;z<3;z++){let wt=function(Rt){let Gt=[];for(let Bt=0;Bt<=48;Bt++){let Zt=Rt+Bt*Di/96,it=et*Math.cos(Zt),pt=et*Math.sin(Zt);Gt.push(ci(it*C.x+pt*Ct.x,it*C.y+pt*Ct.y))}return"M"+Gt.join(" L")},ht=gt[z],C=gt[(z+1)%3],Ct=gt[(z+2)%3],Z=r[z],W=_[z],jt=Math.atan2(-C.z,Ct.z),vt=wt(jt),k=wt(jt+Math.PI);Z.children[1].setAttribute("d",vt+" "+k),Z.children[2].setAttribute("d",k),Z.children[3].setAttribute("d",vt);let K=Math.hypot(ht.x,ht.y);if(W.style.display=K<.14?"none":"",K<.14)continue;let I=(et+26)*K,dt=ht.x/K,R=ht.y/K;W.setAttribute("transform","rotate("+Math.atan2(R,dt)*180/Math.PI+")");let Ut="M11 0 H"+I;W.children[1].setAttribute("d",Ut),W.children[2].setAttribute("d",Ut),W.children[3].setAttribute("d","M"+(I+5)+" 0 l-15 -6 v12 Z")}return h}function mt(){if(b=0,!y||!y.moved)return;let{f:d,kind:x,i:v,dx:D,dy:P}=y,ct=d.target.clone(),_t=d.q.clone(),bt=d.axes[v];if(x==="center")ct.add(new g(D,-P,0).applyQuaternion(d.camera).multiplyScalar(d.scale));else if(x==="axis"){let A=d.projected[v];ct.addScaledVector(bt,d.scale*(D*A.x+P*A.y)/(A.x*A.x+A.y*A.y))}else if(x==="free"){let A=new g(P,D,0).normalize().applyQuaternion(d.camera);_t.premultiply(new kt().setFromAxisAngle(A,Math.hypot(D,P)/d.radius))}else{let A=d.projected[(v+1)%3],L=d.projected[(v+2)%3],gt=A.x*L.y-A.y*L.x,et;if(Math.abs(gt)>.13){let z=(ht,C)=>Math.atan2(A.x*C-A.y*ht,ht*L.y-C*L.x);et=z(y.sx+D,y.sy+P)-z(y.sx,y.sy)}else{let z=d.projected[v];et=(D*z.y-P*z.x)/d.radius}_t.premultiply(new kt().setFromAxisAngle(bt,et))}s.move(ct.toArray(),_t.normalize().toArray(),x==="free"||x==="ring")}o.addEventListener("pointerdown",d=>{let x=d.target.closest("[data-grip]");if(!x||!h||y||d.button!==0)return;d.preventDefault(),i();let v=o.getBoundingClientRect(),D=d.shiftKey&&x.dataset.grip==="center"?"free":x.dataset.grip;y={node:x,kind:D,id:d.pointerId,f:h,i:Number(x.dataset.axis),x:d.clientX,y:d.clientY,sx:d.clientX-v.left-h.x,sy:d.clientY-v.top-h.y},o.setPointerCapture(d.pointerId),e.enabled=!1,x.classList.add("active"),n.classList.add("manipulating"),s.start()});function yt(d){!y||d.pointerId!==y.id||(y.dx=d.clientX-y.x,y.dy=d.clientY-y.y,Math.hypot(y.dx,y.dy)>1.5&&(y.moved=!0),b||(b=requestAnimationFrame(mt)))}function J(d){!y||d.pointerId!==y.id||(d.type==="pointerup"&&yt(d),b&&(cancelAnimationFrame(b),mt()),y.node.classList.remove("active"),n.classList.remove("manipulating"),y=null,e.enabled=!0,s.end())}o.addEventListener("pointermove",yt);for(let d of["pointerup","pointercancel","lostpointercapture"])o.addEventListener(d,J);return{draw:V,destroy(){cancelAnimationFrame(b)}}}var di=new Dt,le=new g,Ht=class extends $e{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let t=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],e=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new Ft(t,3)),this.setAttribute("uv",new Ft(e,2))}applyMatrix4(t){let e=this.attributes.instanceStart,i=this.attributes.instanceEnd;return e!==void 0&&(e.applyMatrix4(t),i.applyMatrix4(t),e.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));let i=this.attributes.instanceStart;if(i!==void 0&&i.count===e.length/6)i.data.array=e,i.data.needsUpdate=!0;else{let s=new Kt(e,6,1);this.setAttribute("instanceStart",new xt(s,3,0)),this.setAttribute("instanceEnd",new xt(s,3,3))}return this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));let i=this.attributes.instanceColorStart;if(i!==void 0&&i.count===e.length/6)i.data.array=e,i.data.needsUpdate=!0;else{let s=new Kt(e,6,1);this.setAttribute("instanceColorStart",new xt(s,3,0)),this.setAttribute("instanceColorEnd",new xt(s,3,3))}return this}fromWireframeGeometry(t){return this.setPositions(t.attributes.position.array),this}fromEdgesGeometry(t){return this.setPositions(t.attributes.position.array),this}fromMesh(t){return this.fromWireframeGeometry(new Ke(t.geometry)),this}fromLineSegments(t){let e=t.geometry;return this.setPositions(e.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Dt);let t=this.attributes.instanceStart,e=this.attributes.instanceEnd;t!==void 0&&e!==void 0&&(this.boundingBox.setFromBufferAttribute(t),di.setFromBufferAttribute(e),this.boundingBox.union(di))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new se),this.boundingBox===null&&this.computeBoundingBox();let t=this.attributes.instanceStart,e=this.attributes.instanceEnd;if(t!==void 0&&e!==void 0){let i=this.boundingSphere.center;this.boundingBox.getCenter(i);let s=0;for(let o=0,a=t.count;o<a;o++)le.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(le)),le.fromBufferAttribute(e,o),s=Math.max(s,i.distanceToSquared(le));this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};Xt.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new G},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Qt.line={uniforms:Se.merge([Xt.common,Xt.fog,Xt.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var St=class extends Xe{constructor(t){super({type:"LineMaterial",uniforms:Se.clone(Qt.line.uniforms),vertexShader:Qt.line.vertexShader,fragmentShader:Qt.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(t){t===!0!==this.worldUnits&&(this.needsUpdate=!0),t===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(t){this.uniforms.dashScale.value=t}get dashSize(){return this.uniforms.dashSize.value}set dashSize(t){this.uniforms.dashSize.value=t}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(t){this.uniforms.dashOffset.value=t}get gapSize(){return this.uniforms.gapSize.value}set gapSize(t){this.uniforms.gapSize.value=t}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get resolution(){return this.uniforms.resolution.value}set resolution(t){this.uniforms.resolution.value.copy(t)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(t){this.defines&&(t===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),t===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var De=new It,pi=new g,ui=new g,F=new It,H=new It,ot=new It,Pe=new g,Ae=new Ne,Y=new ti,fi=new g,ce=new Dt,he=new se,at=new It,rt,zt;function mi(n,t,e){return at.set(0,0,-t,1).applyMatrix4(n.projectionMatrix),at.multiplyScalar(1/at.w),at.x=zt/e.width,at.y=zt/e.height,at.applyMatrix4(n.projectionMatrixInverse),at.multiplyScalar(1/at.w),Math.abs(Math.max(at.x,at.y))}function Pi(n,t){let e=n.matrixWorld,i=n.geometry,s=i.attributes.instanceStart,o=i.attributes.instanceEnd,a=Math.min(i.instanceCount,s.count);for(let r=0,_=a;r<_;r++){Y.start.fromBufferAttribute(s,r),Y.end.fromBufferAttribute(o,r),Y.applyMatrix4(e);let h=new g,y=new g;rt.distanceSqToSegment(Y.start,Y.end,y,h),y.distanceTo(h)<zt*.5&&t.push({point:y,pointOnLine:h,distance:rt.origin.distanceTo(y),object:n,face:null,faceIndex:r,uv:null,uv1:null})}}function Ai(n,t,e){let i=t.projectionMatrix,o=n.material.resolution,a=n.matrixWorld,r=n.geometry,_=r.attributes.instanceStart,h=r.attributes.instanceEnd,y=Math.min(r.instanceCount,_.count),b=-t.near;rt.at(1,ot),ot.w=1,ot.applyMatrix4(t.matrixWorldInverse),ot.applyMatrix4(i),ot.multiplyScalar(1/ot.w),ot.x*=o.x/2,ot.y*=o.y/2,ot.z=0,Pe.copy(ot),Ae.multiplyMatrices(t.matrixWorldInverse,a);for(let V=0,mt=y;V<mt;V++){if(F.fromBufferAttribute(_,V),H.fromBufferAttribute(h,V),F.w=1,H.w=1,F.applyMatrix4(Ae),H.applyMatrix4(Ae),F.z>b&&H.z>b)continue;if(F.z>b){let D=F.z-H.z,P=(F.z-b)/D;F.lerp(H,P)}else if(H.z>b){let D=H.z-F.z,P=(H.z-b)/D;H.lerp(F,P)}F.applyMatrix4(i),H.applyMatrix4(i),F.multiplyScalar(1/F.w),H.multiplyScalar(1/H.w),F.x*=o.x/2,F.y*=o.y/2,H.x*=o.x/2,H.y*=o.y/2,Y.start.copy(F),Y.start.z=0,Y.end.copy(H),Y.end.z=0;let J=Y.closestPointToPointParameter(Pe,!0);Y.at(J,fi);let d=Tt.lerp(F.z,H.z,J),x=d>=-1&&d<=1,v=Pe.distanceTo(fi)<zt*.5;if(x&&v){Y.start.fromBufferAttribute(_,V),Y.end.fromBufferAttribute(h,V),Y.start.applyMatrix4(a),Y.end.applyMatrix4(a);let D=new g,P=new g;rt.distanceSqToSegment(Y.start,Y.end,P,D),e.push({point:P,pointOnLine:D,distance:rt.origin.distanceTo(P),object:n,face:null,faceIndex:V,uv:null,uv1:null})}}}var de=class extends ae{constructor(t=new Ht,e=new St({color:Math.random()*16777215})){super(t,e),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let t=this.geometry,e=t.attributes.instanceStart,i=t.attributes.instanceEnd,s=new Float32Array(2*e.count);for(let a=0,r=0,_=e.count;a<_;a++,r+=2)pi.fromBufferAttribute(e,a),ui.fromBufferAttribute(i,a),s[r]=r===0?0:s[r-1],s[r+1]=s[r]+pi.distanceTo(ui);let o=t.attributes.instanceDistanceStart;if(o!==void 0&&o.count===e.count)o.data.array=s,o.data.needsUpdate=!0;else{let a=new Kt(s,2,1);t.setAttribute("instanceDistanceStart",new xt(a,1,0)),t.setAttribute("instanceDistanceEnd",new xt(a,1,1))}return this}raycast(t,e){let i=this.material.worldUnits,s=t.camera;if(s===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),i===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let o=t.params.Line2!==void 0&&t.params.Line2.threshold||0;rt=t.ray;let a=this.matrixWorld,r=this.geometry,_=this.material;zt=_.linewidth+o,r.boundingSphere===null&&r.computeBoundingSphere(),he.copy(r.boundingSphere).applyMatrix4(a);let h;if(i)h=zt*.5;else{let b=Math.max(s.near,he.distanceToPoint(rt.origin));h=mi(s,b,_.resolution)}if(he.radius+=h,rt.intersectsSphere(he)===!1)return;r.boundingBox===null&&r.computeBoundingBox(),ce.copy(r.boundingBox).applyMatrix4(a);let y;if(i)y=zt*.5;else{let b=Math.max(s.near,ce.distanceToPoint(rt.origin));y=mi(s,b,_.resolution)}ce.expandByScalar(y),rt.intersectsBox(ce)!==!1&&(i?Pi(this,e):Ai(this,s,e))}onBeforeRender(t){let e=this.material.uniforms;e&&e.resolution&&(t.getViewport(De),this.material.uniforms.resolution.value.set(De.z,De.w))}};var Yt=class extends Ht{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(t){let e=t.length-3,i=new Float32Array(2*e);for(let s=0;s<e;s+=3)i[2*s]=t[s],i[2*s+1]=t[s+1],i[2*s+2]=t[s+2],i[2*s+3]=t[s+3],i[2*s+4]=t[s+4],i[2*s+5]=t[s+5];return super.setPositions(i),this}setColors(t){let e=t.length-3,i=new Float32Array(2*e);for(let s=0;s<e;s+=3)i[2*s]=t[s],i[2*s+1]=t[s+1],i[2*s+2]=t[s+2],i[2*s+3]=t[s+3],i[2*s+4]=t[s+4],i[2*s+5]=t[s+5];return super.setColors(i),this}setFromPoints(t){let e=t.length-1,i=new Float32Array(6*e);for(let s=0;s<e;s++)i[6*s]=t[s].x,i[6*s+1]=t[s].y,i[6*s+2]=t[s].z||0,i[6*s+3]=t[s+1].x,i[6*s+4]=t[s+1].y,i[6*s+5]=t[s+1].z||0;return super.setPositions(i),this}fromLine(t){let e=t.geometry;return this.setPositions(e.attributes.position.array),this}};var pe=class extends de{constructor(t=new Yt,e=new St({color:Math.random()*16777215})){super(t,e),this.isLine2=!0,this.type="Line2"}};var yi={type:"change"},ze={type:"start"},bi={type:"end"},ue=new He,_i=new ne,Li=Math.cos(70*Tt.DEG2RAD),j=new g,Q=2*Math.PI,w={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Le=1e-6,fe=class extends ii{constructor(t,e=null){super(t,e),this.state=w.NONE,this.target=new g,this.cursor=new g,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Mt.ROTATE,MIDDLE:Mt.DOLLY,RIGHT:Mt.PAN},this.touches={ONE:Et.ROTATE,TWO:Et.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new g,this._lastQuaternion=new kt,this._lastTargetPosition=new g,this._quat=new kt().setFromUnitVectors(t.up,new g(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ve,this._sphericalDelta=new ve,this._scale=1,this._panOffset=new g,this._rotateStart=new G,this._rotateEnd=new G,this._rotateDelta=new G,this._panStart=new G,this._panEnd=new G,this._panDelta=new G,this._dollyStart=new G,this._dollyEnd=new G,this._dollyDelta=new G,this._dollyDirection=new g,this._mouse=new G,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Oi.bind(this),this._onPointerDown=zi.bind(this),this._onPointerUp=Ci.bind(this),this._onContextMenu=Ni.bind(this),this._onMouseWheel=Ri.bind(this),this._onKeyDown=Bi.bind(this),this._onTouchStart=ki.bind(this),this._onTouchMove=Ii.bind(this),this._onMouseDown=ji.bind(this),this._onMouseMove=Ui.bind(this),this._interceptControlDown=Fi.bind(this),this._interceptControlUp=Hi.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=w.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(yi),this.update(),this.state=w.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;j.copy(e).sub(this.target),j.applyQuaternion(this._quat),this._spherical.setFromVector3(j),this.autoRotate&&this.state===w.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=Q:i>Math.PI&&(i-=Q),s<-Math.PI?s+=Q:s>Math.PI&&(s-=Q),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=a!=this._spherical.radius}if(j.setFromSpherical(this._spherical),j.applyQuaternion(this._quatInverse),e.copy(this.target).add(j),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let r=j.length();a=this._clampDistance(r*this._scale);let _=r-a;this.object.position.addScaledVector(this._dollyDirection,_),this.object.updateMatrixWorld(),o=!!_}else if(this.object.isOrthographicCamera){let r=new g(this._mouse.x,this._mouse.y,0);r.unproject(this.object);let _=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=_!==this.object.zoom;let h=new g(this._mouse.x,this._mouse.y,0);h.unproject(this.object),this.object.position.sub(h).add(r),this.object.updateMatrixWorld(),a=j.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(ue.origin.copy(this.object.position),ue.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ue.direction))<Li?this.object.lookAt(this.target):(_i.setFromNormalAndCoplanarPoint(this.object.up,this.target),ue.intersectPlane(_i,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>Le||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Le||this._lastTargetPosition.distanceToSquared(this.target)>Le?(this.dispatchEvent(yi),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Q/60*this.autoRotateSpeed*t:Q/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){j.setFromMatrixColumn(e,0),j.multiplyScalar(-t),this._panOffset.add(j)}_panUp(t,e){this.screenSpacePanning===!0?j.setFromMatrixColumn(e,1):(j.setFromMatrixColumn(e,0),j.crossVectors(this.object.up,j)),j.multiplyScalar(t),this._panOffset.add(j)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;j.copy(s).sub(this.target);let o=j.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/i.clientHeight,this.object.matrix),this._panUp(2*e*o/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,o=e-i.top,a=i.width,r=i.height;this._mouse.x=s/a*2-1,this._mouse.y=-(o/r)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Q*this._rotateDelta.x/e.clientHeight),this._rotateUp(Q*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Q*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Q*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Q*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Q*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),o=.5*(t.pageY+i.y);this._rotateEnd.set(s,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Q*this._rotateDelta.x/e.clientHeight),this._rotateUp(Q*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,r=(t.pageY+e.y)*.5;this._updateZoomParameters(a,r)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new G,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function zi(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Oi(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function Ci(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(bi),this.state=w.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function ji(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Mt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=w.DOLLY;break;case Mt.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=w.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=w.ROTATE}break;case Mt.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=w.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=w.PAN}break;default:this.state=w.NONE}this.state!==w.NONE&&this.dispatchEvent(ze)}function Ui(n){switch(this.state){case w.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case w.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case w.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function Ri(n){this.enabled===!1||this.enableZoom===!1||this.state!==w.NONE||(n.preventDefault(),this.dispatchEvent(ze),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(bi))}function Bi(n){this.enabled!==!1&&this._handleKeyDown(n)}function ki(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Et.ROTATE:if(this.enableRotate===!1){this.state=w.NONE;break}this._handleTouchStartRotate(n),this.state=w.TOUCH_ROTATE;break;case Et.PAN:if(this.enablePan===!1){this.state=w.NONE;break}this._handleTouchStartPan(n),this.state=w.TOUCH_PAN;break;default:this.state=w.NONE}break;case 2:switch(this.touches.TWO){case Et.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=w.TOUCH_DOLLY_PAN;break;case Et.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=w.TOUCH_DOLLY_ROTATE;break;default:this.state=w.NONE}break;default:this.state=w.NONE}this.state!==w.NONE&&this.dispatchEvent(ze)}function Ii(n){switch(this._trackPointer(n),this.state){case w.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case w.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case w.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case w.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=w.NONE}}function Ni(n){this.enabled!==!1&&n.preventDefault()}function Fi(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Hi(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var lt=g,ye=new lt(0,0,1),_e=Math.PI,Ot=new Pt({color:8491946,metalness:.67,roughness:.3}),Jt=new Pt({color:14936820,metalness:.21,roughness:.32}),Wt=new Pt({color:2371648,metalness:.52,roughness:.35}),Ce=new Pt({color:857895,roughness:.56}),qt=new Pt({color:16737307,roughness:.3}),Yi=new oe({color:7991807}),Wi=new oe({color:16747068}),U=n=>{let t=new Fe;return n.add(t),t};function ft(n,t,e,i=0,s=0,o=0){let a=new ae(t,e);return a.position.set(i,s,o),n.add(a),a}function T(n,t,e,i,s,o=t,a=40){let r=ft(n,new Ze(o,t,e,a),s,0,0,i);return r.rotation.x=_e/2,r}function $t(n,t,e,i,s,o,a=0,r=0){return ft(n,new si(t,e,i,2,Math.min(t,e,i)*.19),o,a,r,s)}function gi(n,t,e,i){for(let s=0;s<i;s++){let o=2*_e*s/i;T(n,.052,.043,e,Ot,.052,6).position.set(Math.cos(o)*t,Math.sin(o)*t,e)}}function qi(n,t){if(t==="F"){T(n,.68,.48,0,Ot),T(n,.7,.13,0,Wt);return}if(t==="P"){$t(n,1.45,1.5,1.7,0,Jt);for(let e of[-1,1])$t(n,1.51,1.57,.19,.8*e,Wt);for(let e of[-1,1])$t(n,.21,.1,1.32,0,qt,e*.4,-.75);return}T(n,1,1.42,0,Jt);for(let e of[-1,1])T(n,.96,.14,e*.73,Ot),T(n,.91,.16,e*.847,Ce),T(n,.78,.07,e*.936,qt),T(n,.67,.09,e*.984,Wt),T(n,.51,.038,e*1.036,Ot),T(n,.43,.046,e*1.056,Ce),T(n,.23,.052,e*1.085,qt),gi(n,.59,e*1.04,6)}function Oe(n){let t=U(n);T(t,.83,.98,.5,Jt,.65),T(t,.86,.1,.11,Wt,.83),T(t,.806,.025,.174,qt),T(t,.705,.08,.85,Ot);for(let i of[1,-1]){let s=$t(t,.74,.12,.57,.51,Wt,0,i*.71);s.rotation.x=i*.15;let o=$t(t,.15,.055,.46,.52,qt,0,i*.784);o.rotation.x=i*.15}let e=U(n);return T(e,.72,1,.5,Ot),T(e,.74,.25,.5,Wt),(i,s,o)=>{let a=s.clone().sub(i),r=a.length();n.visible=r>.001,n.visible&&(n.position.copy(i),n.scale.set(o,o,r),n.quaternion.setFromUnitVectors(ye,a.normalize()),e.visible=r<o*3.2,t.visible=!e.visible)}}function me(n){let t=new Set;n.traverse(e=>{e.geometry&&t.add(e.geometry),e.material&&!Array.isArray(e.material)&&t.add(e.material)}),t.forEach(e=>e.dispose()),n.clear()}async function Us(n,t){let e=new Map,i=new Set,s=new Set(t.flat().map(o=>o.file).filter(Boolean));for(let o of s){let a=n.find(r=>r.name===o);if(!a||!/[.](stl|obj)$/i.test(o)){i.add(o);continue}if(a.size>24e6)throw Error("\u5355\u4E2A\u7F51\u683C\u6587\u4EF6\u8BF7\u63A7\u5236\u5728 24 MB \u5185\u3002");if(/\.stl$/i.test(o)){let{STLLoader:r}=await import("./STLLoader-NSB67DR5.js"),_=await a.arrayBuffer();if(!(_.byteLength>=84&&84+new DataView(_).getUint32(80,!0)*50===_.byteLength)&&!/^solid/i.test(new TextDecoder().decode(_.slice(0,8))))throw Error("STL \u6587\u4EF6\u957F\u5EA6\u6216\u683C\u5F0F\u6709\u8BEF\u3002");let y=new r().parse(_);e.set(o,[y])}else{let{OBJLoader:r}=await import("./OBJLoader-ARSUWOO7.js"),_=new r().parse(await a.text()),h=[];_.traverse(y=>{y.isMesh&&h.push(y.geometry)}),e.set(o,h)}}for(let[o,a]of e)if(!a.length||a.some(r=>!r.attributes.position?.count||!r.attributes.position.array.every(Number.isFinite)))throw Error(o+" \u4E2D\u672A\u8BFB\u5230\u6709\u6548\u4E09\u89D2\u9762\u3002");return{map:e,missing:[...i]}}function Gi(n,t,e){for(let i of t){let s=U(n);s.applyMatrix4(oi(i.xyz,i.rpy));let o=i.color?.length===3?new Pt({color:new Nt(...i.color)}):Jt;if(i.shape==="cylinder"&&T(s,i.radius,i.length,0,o),i.shape==="sphere"&&ft(s,new we(i.radius,32,20),o),i.shape==="box"&&ft(s,new Ge(...i.size),o),i.shape==="mesh")for(let a of e.get(i.file)||[])ft(s,a,o).scale.set(...i.scale)}}function Rs(n,t,e,i,s){let o=n.querySelector(".armCanvas"),a=n.querySelector(".armLabels"),{render:r,scene:_,cam:h,dispose:y}=ni(o);r.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),h.up.copy(ye);let b=new fe(h,o);b.enableDamping=!1,b.minZoom=.1,b.maxZoom=50;let V=U(_),mt=U(_),yt=U(_),J=U(_);function d(p){if(me(J),p){let l=new Ye(new ge().setFromPoints(p),new Qe({color:8716255,transparent:!0,opacity:.62,dashSize:Z*.009,gapSize:Z*.005,depthWrite:!1}));l.computeLineDistances(),J.add(l);let m=new pe(new Yt().setPositions(p.flatMap(c=>c.toArray())),new St({linewidth:2.4,color:8650730,transparent:!0,opacity:.94,depthWrite:!1}));m.geometry.instanceCount=0,J.add(m)}te(),st()}let x=U(_),v=U(_),D=hi(n,h,b,Vt,s),P="base",ct=new oe({color:16755794}),_t=ft(v,new Ve(1),ct),bt=ft(v,new xe(1.8,.1,8,40),ct),A=U(v);[16735057,5763468,4492799].forEach((p,l)=>{let m=new lt().setComponent(l,1),c=new ei(m,new lt,9,p,1.7,.86);for(let u of c.children)u.material.depthTest=!1,u.material.depthWrite=!1,u.material.transparent=!0,u.renderOrder=4;A.add(c)}),v.visible=!1;let L=new Me(2,20,16744510,16758390);L.rotation.x=_e/2,L.material.transparent=!0,L.material.opacity=.5,L.visible=!1,_.add(L);function gt(p){L.visible=p,n.classList.toggle("picking",p),L.scale.setScalar(Z),L.position.z=v.position.z,st()}ft(x,new we(.13,18,10),Yi);let et=new re(1.24);x.add(et);let z={iso:[.68,-1.55,.75],front:[0,-1,0],side:[1,0,0],top:[0,-1e-5,1]},ht=n.querySelector(".armCompass"),C=ht.getContext("2d"),Ct=["#ff8467","#7de0b4","#77baff"],Z=1,W,jt=[],wt,vt=[],k={},K=1,I=1,dt=1,R,Ut=!0,Rt=0,Gt=!1,Bt="iso",Zt,it,pt,wi=()=>{C.clearRect(0,0,156,156),C.font="bold 20px monospace",C.textAlign="center",C.textBaseline="middle";let p=h.quaternion.clone().invert(),l=[[1,0,0],[0,1,0],[0,0,1]].map((m,c)=>({i:c,v:new lt(...m).applyQuaternion(p)})).sort((m,c)=>m.v.z-c.v.z);for(let{v:m,i:c}of l){let u=m.x*51,S=-m.y*51;C.beginPath(),C.moveTo(78,78),C.lineTo(78+u,78+S),C.lineWidth=3,C.strokeStyle=Ct[c],C.stroke(),C.fillStyle=Ct[c],C.fillText("XYZ"[c],78+u*1.22,78+S*1.22)}};function xi(p){if(Rt=0,!Ut)return;ee&&Be(p),h.updateMatrixWorld(),bt.quaternion.copy(h.quaternion);let l=D.draw(v.visible&&!L.visible?v.position:null,A.quaternion,P,K,I);bt.visible=_t.visible=!l,r.render(_,h),wi();let m=[];function c(u,S){let M=S.clone().project(h),B=(M.x+1)*K/2,N=(1-M.y)*I/2;if(l&&Math.hypot(B-l.x,N-l.y)<l.radius+24){u.hidden=!0;return}let f=I<420?17:24,O=[[0,-f],[0,f],[36,-f],[-36,-f],[36,f],[-36,f],[0,-2*f],[0,2*f]].find(([$,q])=>B+$>=19&&B+$<=K-19&&N+q>=(I<420?46:58)&&N+q<=I-10&&!m.some(([nt,Ei])=>Math.abs(nt-B-$)<35&&Math.abs(Ei-N-q)<f-1));if(u.hidden=!O,!O)return;let X=B+O[0],tt=N+O[1];m.push([X,tt]),u.style.transform=`translate(${Math.round(X)}px,${Math.round(tt)}px) translate(-50%,-50%)`}wt&&c(a.lastElementChild,ut(wt)),vt.forEach(u=>c(u.el,u.hub.position))}function st(){!Rt&&Ut&&(Rt=requestAnimationFrame(xi))}b.addEventListener("change",st);function je(){let p=K/I;h.left=-dt*p,h.right=-h.left,h.top=dt,h.bottom=-dt,h.near=Z/1e4,h.far=Math.max(Z,dt)*100,h.updateProjectionMatrix(),st()}function te(){if(!R)return;let p=Math.sqrt(16e3/Math.max(16e3,R.geometry.attributes.position.count));R.material.size=Math.max(1,2.15*Math.min(1,I/580)*Math.sqrt(p)),R.material.opacity=k.opacity*p*(I<420?.74:1)*(J.children.length?.48:1)}function Ue(){K=Math.max(1,n.clientWidth),I=Math.max(1,n.clientHeight),r.setSize(K,I,!1),te(),je()}let Re=new ResizeObserver(Ue);Re.observe(n),Ue();let ee=null,be=!1;function Vt(){ee=null,n.classList.remove("reframing")}b.addEventListener("start",Vt);function Be(p){let l=ee,m=Te()?1:Ee((p-l.start)/400,0,1),c=ri(m),u=l.yaw+l.turn*c,S=Tt.lerp(l.pitch,l.endPitch,c),M=Tt.lerp(l.radius,l.endRadius,c);b.target.lerpVectors(l.from,l.center,c),h.position.set(Math.sin(u)*Math.cos(S),-Math.cos(u)*Math.cos(S),Math.sin(S)).multiplyScalar(M).add(b.target),h.zoom=1,dt=l.size*(l.endSize/l.size)**c,b.update(),je(),m===1&&Vt()}function Si(p=Bt,l=Gt,m){Bt=p,Gt=l;let c=new Dt().expandByPoint(new lt);l&&R&&(R.geometry.boundingBox||R.geometry.computeBoundingBox(),R.geometry.boundingBox.isEmpty()||c.union(R.geometry.boundingBox));for(let q of jt)c.expandByPoint(ut(q.pivot)),c.expandByPoint(ut(q.end));wt&&c.expandByPoint(ut(wt)),k.visual&&c.expandByObject(pt),v.visible&&v.position.length()<Z*2&&c.expandByPoint(v.position),m&&c.union(m);let u=c.getCenter(new lt),S=c.getSize(new lt),M=Math.max(S.x,S.y,S.z,W*4),B=(l?.67:.81)*(I<420?1.1:1),N=Math.max(M*B,M*.78*I/K),f=h.position.clone().sub(b.target),E=new lt(...z[p]).normalize(),O=Math.atan2(f.x,-f.y),X=Math.atan2(E.x,-E.y)-O,tt=Math.atan2(Math.sin(X),Math.cos(X)),$=performance.now();ee={start:$,from:b.target.clone(),center:u,yaw:O,turn:tt,pitch:Math.atan2(f.z,Math.hypot(f.x,f.y)),endPitch:Math.asin(E.z),radius:f.length(),endRadius:Math.max(Z,M)*5,size:dt/h.zoom,endSize:N},!be||Te()?(Be($+400),be=!0):(n.classList.add("reframing"),st())}function vi(p,l){Vt(),be=!1,me(V),me(yt),a.replaceChildren(),Ie(null),Z=ai(p),W=Z*.055;let m=10**Math.floor(Math.log10(Z/6)),c=[1,2,5,10].map(f=>f*m).find(f=>f>=Z/13)||m*10,u=new Me(c*44,44,7706284,5796751);u.rotation.x=_e/2,u.position.z=-W*.08,u.material.transparent=!0,u.material.opacity=.23,yt.add(u);let S=new re(W*2.9);yt.add(S),n.querySelector(".armScale").textContent="\u7F51\u683C "+ +c.toPrecision(4)+" mm",it=U(V),pt=U(V);let M=U(it);M.scale.setScalar(W),T(M,1.82,.23,.03,Ce),T(M,1.77,.23,.23,Ot),T(M,1.65,.23,.45,Jt,1.34),T(M,1.34,.09,.6,qt),gi(M,1.54,.44,10);let B=f=>{let E=U(pt);return E.userData.idx=f-1,l&&Gi(E,l.shapes[f]||[],l.map),E};B(0),vt=p.rows.map((f,E)=>{let O=U(it);O.userData.idx=E;let X=U(O);qi(X,f.kind);let tt=ft(X,new xe(1.12,.035,8,64),Wi),$=new re(W*2.2);V.add($);let q=document.createElement("button");q.textContent="J"+(E+1),q.dataset.index=E,q.title=f.name,a.append(q);let nt=W*(1.07-.45*E/Math.max(1,p.rows.length-1));return X.scale.setScalar(nt),{hub:X,r:nt,kind:f.kind,halo:tt,el:q,frameAxes:$,obj:B(E+1),in:Oe(U(O)),out:Oe(U(O))}}),Zt=Oe(U(it));let N=document.createElement("span");N.textContent="TCP",a.append(N),x.scale.setScalar(W),v.scale.setScalar(W*.21),ke(k)}function Mi(p,l,m){if(m!==void 0&&J.children.length){let S=J.children[1].geometry;S.instanceCount=Math.floor(m*S.attributes.instanceStart.count)}jt=p,wt=l;let c=new lt;jt.forEach(({pivot:S,axis:M,end:B},N)=>{let f=vt[N],E=ut(S),O=ut(B);f.in(c,E,f.r),f.out(E,O,f.r*.94),f.hub.position.copy(E),f.kind==="P"?f.hub.position.copy(ut(S).addScaledVector(M,O.clone().sub(E).dot(M))):E.distanceTo(c)>2.7*f.r&&Math.abs(M.dot(E.clone().sub(c).normalize()))>.99&&f.hub.position.lerp(c,Math.min(.42,1.15*f.r/c.distanceTo(E))),f.hub.quaternion.setFromUnitVectors(ye,M),f.frameAxes.position.copy(O),f.frameAxes.quaternion.setFromRotationMatrix(B),f.obj.position.copy(O),f.obj.quaternion.setFromRotationMatrix(B),c=O});let u=ut(l);Zt(c,u,W*.34),x.position.copy(u),x.quaternion.setFromRotationMatrix(l),st()}function ke(p){k=p,yt.visible=!!k.grid,a.hidden=!k.labels,it&&(it.visible=!k.visual),pt&&(pt.visible=!!k.visual),mt.visible=!!k.cloud,te(),vt.forEach((l,m)=>{l.frameAxes.visible=!!k.frames,l.halo.visible=m===k.selected,l.el.classList.toggle("on",l.halo.visible)}),st()}function Ie(p,l){if(me(mt),R=null,!p)return st(),0;let{xyz:m,min:c,max:u}=p,S=[],M=[],B=[],N=new Nt,f=new Nt(5596653),E=new Nt(3058393),O=new Nt(5963717);for(let tt=0;tt<p.count;tt++){let $=tt*3,q=m[$+2];if(l&&Math.abs(q-l.z)>l.width/2)continue;S.push(m[$],m[$+1],q),B.push(tt);let nt=Ee((q-c[2])/(u[2]-c[2]||1),0,1);N.copy(nt<.5?f:E).lerp(nt<.5?E:O,nt<.5?nt*2:nt*2-1),M.push(N.r,N.g,N.b)}let X=new ge;return X.setAttribute("position",new Ft(S,3)),X.setAttribute("color",new Ft(M,3)),R=new qe(X,new We({size:2.15,vertexColors:!0,transparent:!0,depthWrite:!1,sizeAttenuation:!1,opacity:k.opacity})),R.userData.ids=B,mt.add(R),te(),st(),B.length}let ie;return o.addEventListener("pointerdown",p=>{ie=[p.clientX,p.clientY]}),o.addEventListener("click",p=>{if(!ie||Math.hypot(p.clientX-ie[0],p.clientY-ie[1])>4)return;let l=o.getBoundingClientRect(),m=new Je;if(m.setFromCamera(new G(2*(p.clientX-l.left)/K-1,1-2*(p.clientY-l.top)/I),h),L.visible){let u=m.ray;if(Math.abs(u.direction.z)<.01){i(null);return}let S=u.intersectPlane(new ne(ye,-L.position.z),new lt);i(S?[S.x,S.y]:null);return}let c=m.intersectObject(k.visual?pt:it).find(u=>u.object.visible&&u.object.parent.visible&&u.object.parent.parent?.visible!==!1);if(c){let u=c.object;for(;u&&u.userData.idx===void 0;)u=u.parent;u?.userData.idx>=0&&t(u.userData.idx)}else if(k.cloud&&R){m.params.Points.threshold=dt*12/I/h.zoom;let u=m.intersectObject(R).sort((S,M)=>S.distanceToRay-M.distanceToRay)[0];u&&e(R.userData.ids[u.index])}}),{build:vi,move:Mi,trajectory:d,settings:ke,fit:Si,setCloud:Ie,picking:gt,goal(p,l=null,m="base",c=!1){P=m,A.visible=c&&!!l&&m!=="tool",l&&A.quaternion.fromArray(l),v.visible=!!p,p&&(v.position.set(...p),L.position.z=p[2]),st()},destroy(){Ut=!1,D.destroy(),Re.disconnect(),b.removeEventListener("start",Vt),b.dispose(),cancelAnimationFrame(Rt),y()}}}export{Rs as mountScene,Us as readMeshes};
