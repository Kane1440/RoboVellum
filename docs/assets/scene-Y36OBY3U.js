import{a as $t}from"./chunk-F3AIKK6M.js";import{b as yt,i as Xt,l as le,n as Yt,x as Zt,y as xt}from"./chunk-SGWU6I43.js";import{a as kt,v as Nt}from"./chunk-EOLA42YY.js";import{A as dt,B as U,Da as It,E as Be,F as Bt,I as Lt,J as Le,M as we,O as Ue,P as Qe,Q as ft,S as xe,T as Ut,W as Je,Wa as Rt,X as Ke,Xa as He,_a as Ht,ab as Wt,bb as mt,ca as Dt,cb as Vt,db as et,fa as Ct,fb as We,ga as Pt,gb as Ve,ia as jt,ja as Ft,pa as Ot,sa as ut,ta as pt,va as Gt,xa as ht,y as Re,ya as qt,z as Ze,za as be}from"./chunk-JMTCGUGV.js";import"./chunk-XY76FYRR.js";var Qt=["#ff645c","#5be898","#5eaeff"],pn=[new U(1,0,0),new U(0,1,0),new U(0,0,1)],Jt=(o,e)=>o.toFixed(2)+" "+e.toFixed(2),hn=2*Math.PI;function Kt(o,e,t,i,n){let r=o.querySelector(".armGizmo");r.innerHTML=`<defs><radialGradient id="tcpKnob" cx="30%" cy="25%" r="80%"><stop stop-color="#fff1d4"/><stop offset=".38" stop-color="#ffb249"/><stop offset="1" stop-color="#c2490d"/></radialGradient></defs>
 <g class="tcpGrip">
 ${Qt.map((d,g)=>`<g data-grip="ring" data-axis="${g}" style="color:${d}">
 <title>\u7ED5 ${"XYZ"[g]} \u8F74\u65CB\u8F6C</title><path class="gripHit"/><path class="ringRear"/><path class="ringFront"/></g>`).join("")}
 ${Qt.map((d,g)=>`<g data-grip="axis" data-axis="${g}" style="color:${d}">
 <title>\u6CBF ${"XYZ"[g]} \u8F74\u79FB\u52A8</title><path class="gripHit"/><path class="axisLine"/><path class="axisHead"/></g>`).join("")}
 <g data-grip="center"><title>\u62D6\u52A8\u5E73\u79FB \xB7 Shift \u62D6\u52A8\u81EA\u7531\u65CB\u8F6C</title>
 <circle r="15" fill="transparent"/><circle r="10" fill="url(#tcpKnob)" stroke="#fff2ce" stroke-width="1.4"/></g>
 </g>`;let c=r.querySelector(".tcpGrip"),l=[...r.querySelectorAll('[data-grip="ring"]')],v=[...r.querySelectorAll('[data-grip="axis"]')],p=null,y=null,x=0;function k(d,g,b,A,T){if(!d||b==="off")return r.style.display="none",p=null,null;r.style.display="block";let re=d.clone().project(e),pe=(re.x+1)*A/2,he=(1-re.y)*T/2,E=e.quaternion.clone().invert(),_=pn.map(B=>b==="tool"?B.clone().applyQuaternion(g):B.clone()),me=_.map(B=>B.clone().applyQuaternion(E).multiply(new U(1,-1,1))),Q=Math.min(64,Math.max(38,Math.min(A,T)*.14));p={target:d.clone(),q:g.clone(),camera:e.quaternion.clone(),x:pe,y:he,radius:Q,axes:_,projected:me,scale:(e.top-e.bottom)/T/e.zoom},c.setAttribute("transform","translate("+Jt(pe,he)+")");for(let B=0;B<3;B++){let ye=function(Ee){let Ge=[];for(let _e=0;_e<=48;_e++){let qe=Ee+_e*hn/96,J=Q*Math.cos(qe),ce=Q*Math.sin(qe);Ge.push(Jt(J*D.x+ce*ze.x,J*D.y+ce*ze.y))}return"M"+Ge.join(" L")},se=me[B],D=me[(B+1)%3],ze=me[(B+2)%3],V=l[B],H=v[B],Ae=Math.atan2(-D.z,ze.z),ge=ye(Ae),F=ye(Ae+Math.PI);V.children[1].setAttribute("d",ge+" "+F),V.children[2].setAttribute("d",F),V.children[3].setAttribute("d",ge);let N=Math.hypot(se.x,se.y);if(H.style.display=N<.14?"none":"",N<.14)continue;let O=(Q+26)*N,ae=se.x/N,P=se.y/N;H.setAttribute("transform","rotate("+Math.atan2(P,ae)*180/Math.PI+")");let Te="M11 0 H"+O;H.children[1].setAttribute("d",Te),H.children[2].setAttribute("d",Te),H.children[3].setAttribute("d","M"+(O+5)+" 0 l-15 -6 v12 Z")}return p}function fe(){if(x=0,!y||!y.moved)return;let{f:d,kind:g,i:b,dx:A,dy:T}=y,re=d.target.clone(),pe=d.q.clone(),he=d.axes[b];if(g==="center")re.add(new U(A,-T,0).applyQuaternion(d.camera).multiplyScalar(d.scale));else if(g==="axis"){let E=d.projected[b];re.addScaledVector(he,d.scale*(A*E.x+T*E.y)/(E.x*E.x+E.y*E.y))}else if(g==="free"){let E=new U(T,A,0).normalize().applyQuaternion(d.camera);pe.premultiply(new dt().setFromAxisAngle(E,Math.hypot(A,T)/d.radius))}else{let E=d.projected[(b+1)%3],_=d.projected[(b+2)%3],me=E.x*_.y-E.y*_.x,Q;if(Math.abs(me)>.13){let B=(se,D)=>Math.atan2(E.x*D-E.y*se,se*_.y-D*_.x);Q=B(y.sx+A,y.sy+T)-B(y.sx,y.sy)}else{let B=d.projected[b];Q=(A*B.y-T*B.x)/d.radius}pe.premultiply(new dt().setFromAxisAngle(he,Q))}n.move(re.toArray(),pe.normalize().toArray(),g==="free"||g==="ring")}r.addEventListener("pointerdown",d=>{let g=d.target.closest("[data-grip]");if(!g||!p||y||d.button!==0)return;d.preventDefault(),i();let b=r.getBoundingClientRect(),A=d.shiftKey&&g.dataset.grip==="center"?"free":g.dataset.grip;y={node:g,kind:A,id:d.pointerId,f:p,i:Number(g.dataset.axis),x:d.clientX,y:d.clientY,sx:d.clientX-b.left-p.x,sy:d.clientY-b.top-p.y},r.setPointerCapture(d.pointerId),t.enabled=!1,g.classList.add("active"),o.classList.add("manipulating"),n.start()});function ue(d){!y||d.pointerId!==y.id||(y.dx=d.clientX-y.x,y.dy=d.clientY-y.y,Math.hypot(y.dx,y.dy)>1.5&&(y.moved=!0),x||(x=requestAnimationFrame(fe)))}function Y(d){!y||d.pointerId!==y.id||(d.type==="pointerup"&&ue(d),x&&(cancelAnimationFrame(x),fe()),y.node.classList.remove("active"),o.classList.remove("manipulating"),y=null,t.enabled=!0,n.end())}r.addEventListener("pointermove",ue);for(let d of["pointerup","pointercancel","lostpointercapture"])r.addEventListener(d,Y);return{draw:k,destroy(){cancelAnimationFrame(x)}}}var en=new we,tt=new U,Pe=class extends Rt{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],t=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new Ue(e,3)),this.setAttribute("uv",new Ue(t,2))}applyMatrix4(e){let t=this.attributes.instanceStart,i=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),i.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let i=this.attributes.instanceStart;if(i!==void 0&&i.count===t.length/6)i.data.array=t,i.data.needsUpdate=!0;else{let n=new He(t,6,1);this.setAttribute("instanceStart",new xe(n,3,0)),this.setAttribute("instanceEnd",new xe(n,3,3))}return this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let i=this.attributes.instanceColorStart;if(i!==void 0&&i.count===t.length/6)i.data.array=t,i.data.needsUpdate=!0;else{let n=new He(t,6,1);this.setAttribute("instanceColorStart",new xe(n,3,0)),this.setAttribute("instanceColorEnd",new xe(n,3,3))}return this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Gt(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new we);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),en.setFromBufferAttribute(t),this.boundingBox.union(en))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qe),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let i=this.boundingSphere.center;this.boundingBox.getCenter(i);let n=0;for(let r=0,c=e.count;r<c;r++)tt.fromBufferAttribute(e,r),n=Math.max(n,i.distanceToSquared(tt)),tt.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(tt));this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};We.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Ze},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Ve.line={uniforms:ht.merge([We.common,We.fog,We.line]),vertexShader:`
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
		`};var ve=class extends qt{constructor(e){super({type:"LineMaterial",uniforms:ht.clone(Ve.line.uniforms),vertexShader:Ve.line.vertexShader,fragmentShader:Ve.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var vt=new Be,tn=new U,nn=new U,q=new Be,I=new Be,te=new Be,gt=new U,wt=new Bt,R=new Wt,on=new U,nt=new we,it=new Qe,ne=new Be,ie,Se;function rn(o,e,t){return ne.set(0,0,-e,1).applyMatrix4(o.projectionMatrix),ne.multiplyScalar(1/ne.w),ne.x=Se/t.width,ne.y=Se/t.height,ne.applyMatrix4(o.projectionMatrixInverse),ne.multiplyScalar(1/ne.w),Math.abs(Math.max(ne.x,ne.y))}function mn(o,e){let t=o.matrixWorld,i=o.geometry,n=i.attributes.instanceStart,r=i.attributes.instanceEnd,c=Math.min(i.instanceCount,n.count);for(let l=0,v=c;l<v;l++){R.start.fromBufferAttribute(n,l),R.end.fromBufferAttribute(r,l),R.applyMatrix4(t);let p=new U,y=new U;ie.distanceSqToSegment(R.start,R.end,y,p),y.distanceTo(p)<Se*.5&&e.push({point:y,pointOnLine:p,distance:ie.origin.distanceTo(y),object:o,face:null,faceIndex:l,uv:null,uv1:null})}}function yn(o,e,t){let i=e.projectionMatrix,r=o.material.resolution,c=o.matrixWorld,l=o.geometry,v=l.attributes.instanceStart,p=l.attributes.instanceEnd,y=Math.min(l.instanceCount,v.count),x=-e.near;ie.at(1,te),te.w=1,te.applyMatrix4(e.matrixWorldInverse),te.applyMatrix4(i),te.multiplyScalar(1/te.w),te.x*=r.x/2,te.y*=r.y/2,te.z=0,gt.copy(te),wt.multiplyMatrices(e.matrixWorldInverse,c);for(let k=0,fe=y;k<fe;k++){if(q.fromBufferAttribute(v,k),I.fromBufferAttribute(p,k),q.w=1,I.w=1,q.applyMatrix4(wt),I.applyMatrix4(wt),q.z>x&&I.z>x)continue;if(q.z>x){let A=q.z-I.z,T=(q.z-x)/A;q.lerp(I,T)}else if(I.z>x){let A=I.z-q.z,T=(I.z-x)/A;I.lerp(q,T)}q.applyMatrix4(i),I.applyMatrix4(i),q.multiplyScalar(1/q.w),I.multiplyScalar(1/I.w),q.x*=r.x/2,q.y*=r.y/2,I.x*=r.x/2,I.y*=r.y/2,R.start.copy(q),R.start.z=0,R.end.copy(I),R.end.z=0;let Y=R.closestPointToPointParameter(gt,!0);R.at(Y,on);let d=Re.lerp(q.z,I.z,Y),g=d>=-1&&d<=1,b=gt.distanceTo(on)<Se*.5;if(g&&b){R.start.fromBufferAttribute(v,k),R.end.fromBufferAttribute(p,k),R.start.applyMatrix4(c),R.end.applyMatrix4(c);let A=new U,T=new U;ie.distanceSqToSegment(R.start,R.end,T,A),t.push({point:T,pointOnLine:A,distance:ie.origin.distanceTo(T),object:o,face:null,faceIndex:k,uv:null,uv1:null})}}}var ot=class extends Ke{constructor(e=new Pe,t=new ve({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,i=e.attributes.instanceEnd,n=new Float32Array(2*t.count);for(let c=0,l=0,v=t.count;c<v;c++,l+=2)tn.fromBufferAttribute(t,c),nn.fromBufferAttribute(i,c),n[l]=l===0?0:n[l-1],n[l+1]=n[l]+tn.distanceTo(nn);let r=e.attributes.instanceDistanceStart;if(r!==void 0&&r.count===t.count)r.data.array=n,r.data.needsUpdate=!0;else{let c=new He(n,2,1);e.setAttribute("instanceDistanceStart",new xe(c,1,0)),e.setAttribute("instanceDistanceEnd",new xe(c,1,1))}return this}raycast(e,t){let i=this.material.worldUnits,n=e.camera;if(n===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),i===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let r=e.params.Line2!==void 0&&e.params.Line2.threshold||0;ie=e.ray;let c=this.matrixWorld,l=this.geometry,v=this.material;Se=v.linewidth+r,l.boundingSphere===null&&l.computeBoundingSphere(),it.copy(l.boundingSphere).applyMatrix4(c);let p;if(i)p=Se*.5;else{let x=Math.max(n.near,it.distanceToPoint(ie.origin));p=rn(n,x,v.resolution)}if(it.radius+=p,ie.intersectsSphere(it)===!1)return;l.boundingBox===null&&l.computeBoundingBox(),nt.copy(l.boundingBox).applyMatrix4(c);let y;if(i)y=Se*.5;else{let x=Math.max(n.near,nt.distanceToPoint(ie.origin));y=rn(n,x,v.resolution)}nt.expandByScalar(y),ie.intersectsBox(nt)!==!1&&(i?mn(this,t):yn(this,n,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(vt),this.material.uniforms.resolution.value.set(vt.z,vt.w))}};var je=class extends Pe{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let t=e.length-3,i=new Float32Array(2*t);for(let n=0;n<t;n+=3)i[2*n]=e[n],i[2*n+1]=e[n+1],i[2*n+2]=e[n+2],i[2*n+3]=e[n+3],i[2*n+4]=e[n+4],i[2*n+5]=e[n+5];return super.setPositions(i),this}setColors(e){let t=e.length-3,i=new Float32Array(2*t);for(let n=0;n<t;n+=3)i[2*n]=e[n],i[2*n+1]=e[n+1],i[2*n+2]=e[n+2],i[2*n+3]=e[n+3],i[2*n+4]=e[n+4],i[2*n+5]=e[n+5];return super.setColors(i),this}setFromPoints(e){let t=e.length-1,i=new Float32Array(6*t);for(let n=0;n<t;n++)i[6*n]=e[n].x,i[6*n+1]=e[n].y,i[6*n+2]=e[n].z||0,i[6*n+3]=e[n+1].x,i[6*n+4]=e[n+1].y,i[6*n+5]=e[n+1].z||0;return super.setPositions(i),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}};var rt=class extends ot{constructor(e=new je,t=new ve({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type="Line2"}};var oe=U,at=new oe(0,0,1),ct=Math.PI,Me=new be({color:8491946,metalness:.67,roughness:.3}),Ne=new be({color:14936820,metalness:.21,roughness:.32}),Fe=new be({color:2371648,metalness:.52,roughness:.35}),St=new be({color:857895,roughness:.56}),Oe=new be({color:16737307,roughness:.3}),xn=new Je({color:7991807}),vn=new Je({color:16747068}),C=o=>{let e=new Lt;return o.add(e),e};function de(o,e,t,i=0,n=0,r=0){let c=new Ke(e,t);return c.position.set(i,n,r),o.add(c),c}function z(o,e,t,i,n,r=e,c=40){let l=de(o,new Ft(r,e,t,c),n,0,0,i);return l.rotation.x=ct/2,l}function ke(o,e,t,i,n,r,c=0,l=0){return de(o,new kt(e,t,i,2,Math.min(e,t,i)*.19),r,c,l,n)}function sn(o,e,t,i){for(let n=0;n<i;n++){let r=2*ct*n/i;z(o,.052,.043,t,Me,.052,6).position.set(Math.cos(r)*e,Math.sin(r)*e,t)}}function gn(o,e){if(e==="F"){z(o,.68,.48,0,Me),z(o,.7,.13,0,Fe);return}if(e==="P"){ke(o,1.45,1.5,1.7,0,Ne);for(let t of[-1,1])ke(o,1.51,1.57,.19,.8*t,Fe);for(let t of[-1,1])ke(o,.21,.1,1.32,0,Oe,t*.4,-.75);return}z(o,1,1.42,0,Ne);for(let t of[-1,1])z(o,.96,.14,t*.73,Me),z(o,.91,.16,t*.847,St),z(o,.78,.07,t*.936,Oe),z(o,.67,.09,t*.984,Fe),z(o,.51,.038,t*1.036,Me),z(o,.43,.046,t*1.056,St),z(o,.23,.052,t*1.085,Oe),sn(o,.59,t*1.04,6)}function bt(o){let e=C(o);z(e,.83,.98,.5,Ne,.65),z(e,.86,.1,.11,Fe,.83),z(e,.806,.025,.174,Oe),z(e,.705,.08,.85,Me);for(let i of[1,-1]){let n=ke(e,.74,.12,.57,.51,Fe,0,i*.71);n.rotation.x=i*.15;let r=ke(e,.15,.055,.46,.52,Oe,0,i*.784);r.rotation.x=i*.15}let t=C(o);return z(t,.72,1,.5,Me),z(t,.74,.25,.5,Fe),(i,n,r)=>{let c=n.clone().sub(i),l=c.length();o.visible=l>.001,o.visible&&(o.position.copy(i),o.scale.set(r,r,l),o.quaternion.setFromUnitVectors(at,c.normalize()),t.visible=l<r*3.2,e.visible=!t.visible)}}function st(o){let e=new Set;o.traverse(t=>{t.geometry&&e.add(t.geometry),t.material&&!Array.isArray(t.material)&&e.add(t.material)}),e.forEach(t=>t.dispose()),o.clear()}async function ri(o,e){let t=new Map,i=new Set,n=new Set(e.flat().map(r=>r.file).filter(Boolean));for(let r of n){let c=o.find(l=>l.name===r);if(!c||!/[.](stl|obj)$/i.test(r)){i.add(r);continue}if(c.size>24e6)throw Error("\u5355\u4E2A\u7F51\u683C\u6587\u4EF6\u8BF7\u63A7\u5236\u5728 24 MB \u5185\u3002");if(/\.stl$/i.test(r)){let{STLLoader:l}=await import("./STLLoader-2YKWLNZO.js"),v=await c.arrayBuffer();if(!(v.byteLength>=84&&84+new DataView(v).getUint32(80,!0)*50===v.byteLength)&&!/^solid/i.test(new TextDecoder().decode(v.slice(0,8))))throw Error("STL \u6587\u4EF6\u957F\u5EA6\u6216\u683C\u5F0F\u6709\u8BEF\u3002");let y=new l().parse(v);t.set(r,[y])}else{let{OBJLoader:l}=await import("./OBJLoader-LASVKS2W.js"),v=new l().parse(await c.text()),p=[];v.traverse(y=>{y.isMesh&&p.push(y.geometry)}),t.set(r,p)}}for(let[r,c]of t)if(!c.length||c.some(l=>!l.attributes.position?.count||!l.attributes.position.array.every(Number.isFinite)))throw Error(r+" \u4E2D\u672A\u8BFB\u5230\u6709\u6548\u4E09\u89D2\u9762\u3002");return{map:t,missing:[...i]}}function wn(o,e,t){for(let i of e){let n=C(o);n.applyMatrix4(Xt(i.xyz,i.rpy));let r=i.color?.length===3?new be({color:new Le(...i.color)}):Ne;if(i.shape==="cylinder"&&z(n,i.radius,i.length,0,r),i.shape==="sphere"&&de(n,new ut(i.radius,32,20),r),i.shape==="box"&&de(n,new jt(...i.size),r),i.shape==="mesh")for(let c of t.get(i.file)||[])de(n,c,r).scale.set(...i.scale)}}function si(o,e,t,i,n){let r=o.querySelector(".armCanvas"),c=o.querySelector(".armLabels"),{render:l,scene:v,cam:p,dispose:y}=Nt(r);l.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),p.up.copy(at);let x=new $t(p,r);x.enableDamping=!1,x.minZoom=.1,x.maxZoom=50;let k=C(v),fe=C(v),ue=C(v),Y=C(v);function d(f){if(st(Y),f){let s=new Dt(new ft().setFromPoints(f),new It({color:8716255,transparent:!0,opacity:.62,dashSize:V*.009,gapSize:V*.005,depthWrite:!1}));s.computeLineDistances(),Y.add(s);let m=new rt(new je().setPositions(f.flatMap(a=>a.toArray())),new ve({linewidth:2.4,color:8650730,transparent:!0,opacity:.94,depthWrite:!1}));m.geometry.instanceCount=0,Y.add(m)}$e(),K()}let g=C(v),b=C(v),A=Kt(o,p,x,Ie,n),T="base",re=new Je({color:16755794}),pe=de(b,new Ot(1),re),he=de(b,new pt(1.8,.1,8,40),re),E=C(b);[16735057,5763468,4492799].forEach((f,s)=>{let m=new oe().setComponent(s,1),a=new Vt(m,new oe,9,f,1.7,.86);for(let u of a.children)u.material.depthTest=!1,u.material.depthWrite=!1,u.material.transparent=!0,u.renderOrder=4;E.add(a)}),b.visible=!1;let _=new mt(2,20,16744510,16758390);_.rotation.x=ct/2,_.material.transparent=!0,_.material.opacity=.5,_.visible=!1,v.add(_);function me(f){_.visible=f,o.classList.toggle("picking",f),_.scale.setScalar(V),_.position.z=b.position.z,K()}de(g,new ut(.13,18,10),xn);let Q=new et(1.24);g.add(Q);let B={iso:[.68,-1.55,.75],front:[0,-1,0],side:[1,0,0],top:[0,-1e-5,1]},se=o.querySelector(".armCompass"),D=se.getContext("2d"),ze=["#ff8467","#7de0b4","#77baff"],V=1,H,Ae=[],ye,ge=[],F={},N=1,O=1,ae=1,P,Te=!0,Ee=0,Ge=!1,_e="iso",qe,J,ce,an=()=>{D.clearRect(0,0,156,156),D.font="bold 20px monospace",D.textAlign="center",D.textBaseline="middle";let f=p.quaternion.clone().invert(),s=[[1,0,0],[0,1,0],[0,0,1]].map((m,a)=>({i:a,v:new oe(...m).applyQuaternion(f)})).sort((m,a)=>m.v.z-a.v.z);for(let{v:m,i:a}of s){let u=m.x*51,w=-m.y*51;D.beginPath(),D.moveTo(78,78),D.lineTo(78+u,78+w),D.lineWidth=3,D.strokeStyle=ze[a],D.stroke(),D.fillStyle=ze[a],D.fillText("XYZ"[a],78+u*1.22,78+w*1.22)}};function cn(f){if(Ee=0,!Te)return;Xe&&Tt(f),p.updateMatrixWorld(),he.quaternion.copy(p.quaternion);let s=A.draw(b.visible&&!_.visible?b.position:null,E.quaternion,T,N,O);he.visible=pe.visible=!s,l.render(v,p),an();let m=[];function a(u,w){let S=w.clone().project(p),j=(S.x+1)*N/2,G=(1-S.y)*O/2;if(s&&Math.hypot(j-s.x,G-s.y)<s.radius+24){u.hidden=!0;return}let h=O<420?17:24,L=[[0,-h],[0,h],[36,-h],[-36,-h],[36,h],[-36,h],[0,-2*h],[0,2*h]].find(([X,W])=>j+X>=19&&j+X<=N-19&&G+W>=(O<420?46:58)&&G+W<=O-10&&!m.some(([ee,un])=>Math.abs(ee-j-X)<35&&Math.abs(un-G-W)<h-1));if(u.hidden=!L,!L)return;let $=j+L[0],Z=G+L[1];m.push([$,Z]),u.style.transform=`translate(${Math.round($)}px,${Math.round(Z)}px) translate(-50%,-50%)`}ye&&a(c.lastElementChild,le(ye)),ge.forEach(u=>a(u.el,u.hub.position))}function K(){!Ee&&Te&&(Ee=requestAnimationFrame(cn))}x.addEventListener("change",K);function Mt(){let f=N/O;p.left=-ae*f,p.right=-p.left,p.top=ae,p.bottom=-ae,p.near=V/1e4,p.far=Math.max(V,ae)*100,p.updateProjectionMatrix(),K()}function $e(){if(!P)return;let f=Math.sqrt(16e3/Math.max(16e3,P.geometry.attributes.position.count));P.material.size=Math.max(1,2.15*Math.min(1,O/580)*Math.sqrt(f)),P.material.opacity=F.opacity*f*(O<420?.74:1)*(Y.children.length?.48:1)}function zt(){N=Math.max(1,o.clientWidth),O=Math.max(1,o.clientHeight),l.setSize(N,O,!1),$e(),Mt()}let At=new ResizeObserver(zt);At.observe(o),zt();let Xe=null,lt=!1;function Ie(){Xe=null,o.classList.remove("reframing")}x.addEventListener("start",Ie);function Tt(f){let s=Xe,m=xt()?1:yt((f-s.start)/400,0,1),a=Zt(m),u=s.yaw+s.turn*a,w=Re.lerp(s.pitch,s.endPitch,a),S=Re.lerp(s.radius,s.endRadius,a);x.target.lerpVectors(s.from,s.center,a),p.position.set(Math.sin(u)*Math.cos(w),-Math.cos(u)*Math.cos(w),Math.sin(w)).multiplyScalar(S).add(x.target),p.zoom=1,ae=s.size*(s.endSize/s.size)**a,x.update(),Mt(),m===1&&Ie()}function ln(f=_e,s=Ge,m){_e=f,Ge=s;let a=new we().expandByPoint(new oe);s&&P&&(P.geometry.boundingBox||P.geometry.computeBoundingBox(),P.geometry.boundingBox.isEmpty()||a.union(P.geometry.boundingBox));for(let W of Ae)a.expandByPoint(le(W.pivot)),a.expandByPoint(le(W.end));ye&&a.expandByPoint(le(ye)),F.visual&&a.expandByObject(ce),b.visible&&b.position.length()<V*2&&a.expandByPoint(b.position),m&&a.union(m);let u=a.getCenter(new oe),w=a.getSize(new oe),S=Math.max(w.x,w.y,w.z,H*4),j=(s?.67:.81)*(O<420?1.1:1),G=Math.max(S*j,S*.78*O/N),h=p.position.clone().sub(x.target),M=new oe(...B[f]).normalize(),L=Math.atan2(h.x,-h.y),$=Math.atan2(M.x,-M.y)-L,Z=Math.atan2(Math.sin($),Math.cos($)),X=performance.now();Xe={start:X,from:x.target.clone(),center:u,yaw:L,turn:Z,pitch:Math.atan2(h.z,Math.hypot(h.x,h.y)),endPitch:Math.asin(M.z),radius:h.length(),endRadius:Math.max(V,S)*5,size:ae/p.zoom,endSize:G},!lt||xt()?(Tt(X+400),lt=!0):(o.classList.add("reframing"),K())}function dn(f,s){Ie(),lt=!1,st(k),st(ue),c.replaceChildren(),_t(null),V=Yt(f),H=V*.055;let m=10**Math.floor(Math.log10(V/6)),a=[1,2,5,10].map(h=>h*m).find(h=>h>=V/13)||m*10,u=new mt(a*44,44,7706284,5796751);u.rotation.x=ct/2,u.position.z=-H*.08,u.material.transparent=!0,u.material.opacity=.23,ue.add(u);let w=new et(H*2.9);ue.add(w),o.querySelector(".armScale").textContent="\u7F51\u683C "+ +a.toPrecision(4)+" mm",J=C(k),ce=C(k);let S=C(J);S.scale.setScalar(H),z(S,1.82,.23,.03,St),z(S,1.77,.23,.23,Me),z(S,1.65,.23,.45,Ne,1.34),z(S,1.34,.09,.6,Oe),sn(S,1.54,.44,10);let j=h=>{let M=C(ce);return M.userData.idx=h-1,s&&wn(M,s.shapes[h]||[],s.map),M};j(0),ge=f.rows.map((h,M)=>{let L=C(J);L.userData.idx=M;let $=C(L);gn($,h.kind);let Z=de($,new pt(1.12,.035,8,64),vn),X=new et(H*2.2);k.add(X);let W=document.createElement("button");W.textContent="J"+(M+1),W.dataset.index=M,W.title=h.name,c.append(W);let ee=H*(1.07-.45*M/Math.max(1,f.rows.length-1));return $.scale.setScalar(ee),{hub:$,r:ee,kind:h.kind,halo:Z,el:W,frameAxes:X,obj:j(M+1),in:bt(C(L)),out:bt(C(L))}}),qe=bt(C(J));let G=document.createElement("span");G.textContent="TCP",c.append(G),g.scale.setScalar(H),b.scale.setScalar(H*.21),Et(F)}function fn(f,s,m){if(m!==void 0&&Y.children.length){let w=Y.children[1].geometry;w.instanceCount=Math.floor(m*w.attributes.instanceStart.count)}Ae=f,ye=s;let a=new oe;Ae.forEach(({pivot:w,axis:S,end:j},G)=>{let h=ge[G],M=le(w),L=le(j);h.in(a,M,h.r),h.out(M,L,h.r*.94),h.hub.position.copy(M),h.kind==="P"?h.hub.position.copy(le(w).addScaledVector(S,L.clone().sub(M).dot(S))):M.distanceTo(a)>2.7*h.r&&Math.abs(S.dot(M.clone().sub(a).normalize()))>.99&&h.hub.position.lerp(a,Math.min(.42,1.15*h.r/a.distanceTo(M))),h.hub.quaternion.setFromUnitVectors(at,S),h.frameAxes.position.copy(L),h.frameAxes.quaternion.setFromRotationMatrix(j),h.obj.position.copy(L),h.obj.quaternion.setFromRotationMatrix(j),a=L});let u=le(s);qe(a,u,H*.34),g.position.copy(u),g.quaternion.setFromRotationMatrix(s),K()}function Et(f){F=f,ue.visible=!!F.grid,c.hidden=!F.labels,J&&(J.visible=!F.visual),ce&&(ce.visible=!!F.visual),fe.visible=!!F.cloud,$e(),ge.forEach((s,m)=>{s.frameAxes.visible=!!F.frames,s.halo.visible=m===F.selected,s.el.classList.toggle("on",s.halo.visible)}),K()}function _t(f,s){if(st(fe),P=null,!f)return K(),0;let{xyz:m,min:a,max:u}=f,w=[],S=[],j=[],G=new Le,h=new Le(5596653),M=new Le(3058393),L=new Le(5963717);for(let Z=0;Z<f.count;Z++){let X=Z*3,W=m[X+2];if(s&&Math.abs(W-s.z)>s.width/2)continue;w.push(m[X],m[X+1],W),j.push(Z);let ee=yt((W-a[2])/(u[2]-a[2]||1),0,1);G.copy(ee<.5?h:M).lerp(ee<.5?M:L,ee<.5?ee*2:ee*2-1),S.push(G.r,G.g,G.b)}let $=new ft;return $.setAttribute("position",new Ue(w,3)),$.setAttribute("color",new Ue(S,3)),P=new Pt($,new Ct({size:2.15,vertexColors:!0,transparent:!0,depthWrite:!1,sizeAttenuation:!1,opacity:F.opacity})),P.userData.ids=j,fe.add(P),$e(),K(),j.length}let Ye;return r.addEventListener("pointerdown",f=>{Ye=[f.clientX,f.clientY]}),r.addEventListener("click",f=>{if(!Ye||Math.hypot(f.clientX-Ye[0],f.clientY-Ye[1])>4)return;let s=r.getBoundingClientRect(),m=new Ht;if(m.setFromCamera(new Ze(2*(f.clientX-s.left)/N-1,1-2*(f.clientY-s.top)/O),p),_.visible){let u=m.ray;if(Math.abs(u.direction.z)<.01){i(null);return}let w=u.intersectPlane(new Ut(at,-_.position.z),new oe);i(w?[w.x,w.y]:null);return}let a=m.intersectObject(F.visual?ce:J).find(u=>u.object.visible&&u.object.parent.visible&&u.object.parent.parent?.visible!==!1);if(a){let u=a.object;for(;u&&u.userData.idx===void 0;)u=u.parent;u?.userData.idx>=0&&e(u.userData.idx)}else if(F.cloud&&P){m.params.Points.threshold=ae*12/O/p.zoom;let u=m.intersectObject(P).sort((w,S)=>w.distanceToRay-S.distanceToRay)[0];u&&t(P.userData.ids[u.index])}}),{build:dn,move:fn,trajectory:d,settings:Et,fit:ln,setCloud:_t,picking:me,goal(f,s=null,m="base",a=!1){T=m,E.visible=a&&!!s&&m!=="tool",s&&E.quaternion.fromArray(s),b.visible=!!f,f&&(b.position.set(...f),_.position.z=f[2]),K()},destroy(){Te=!1,A.destroy(),At.disconnect(),x.removeEventListener("start",Ie),x.dispose(),cancelAnimationFrame(Ee),y()}}}export{si as mountScene,ri as readMeshes};
