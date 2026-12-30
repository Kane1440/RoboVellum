import{a as Ve,v as qe}from"./chunk-YGZUGXXN.js";import{b as ue,i as Ke,l as $,n as Xe,q as Qe,r as pe}from"./chunk-B7HQPAIE.js";import{A as Wt,D as Ue,F as je,G as Re,I as Be,J as ke,O as Ne,Q as re,R as le,T as Ie,U as ce,V as He,W as pt,Z as Fe,a as ct,b as ht,ea as Ye,f as dt,fa as Pt,g as U,ga as We,h as oe,ha as he,i as w,ia as Ze,j as bt,ja as de,k as ze,ka as Zt,la as Ge,ma as At,n as Oe,na as Lt,o as gt,q as ut,s as wt,t as Ht,u as ae,v as it,w as Ft,y as Ce,z as Yt}from"./chunk-6UVWM5FM.js";import"./chunk-XY76FYRR.js";var $e=new ut,Gt=new w,xt=class extends Ye{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let t=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],e=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new wt(t,3)),this.setAttribute("uv",new wt(e,2))}applyMatrix4(t){let e=this.attributes.instanceStart,i=this.attributes.instanceEnd;return e!==void 0&&(e.applyMatrix4(t),i.applyMatrix4(t),e.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));let i=this.attributes.instanceStart;if(i!==void 0&&i.count===e.length/6)i.data.array=e,i.data.needsUpdate=!0;else{let s=new Pt(e,6,1);this.setAttribute("instanceStart",new it(s,3,0)),this.setAttribute("instanceEnd",new it(s,3,3))}return this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));let i=this.attributes.instanceColorStart;if(i!==void 0&&i.count===e.length/6)i.data.array=e,i.data.needsUpdate=!0;else{let s=new Pt(e,6,1);this.setAttribute("instanceColorStart",new it(s,3,0)),this.setAttribute("instanceColorEnd",new it(s,3,3))}return this}fromWireframeGeometry(t){return this.setPositions(t.attributes.position.array),this}fromEdgesGeometry(t){return this.setPositions(t.attributes.position.array),this}fromMesh(t){return this.fromWireframeGeometry(new Ie(t.geometry)),this}fromLineSegments(t){let e=t.geometry;return this.setPositions(e.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ut);let t=this.attributes.instanceStart,e=this.attributes.instanceEnd;t!==void 0&&e!==void 0&&(this.boundingBox.setFromBufferAttribute(t),$e.setFromBufferAttribute(e),this.boundingBox.union($e))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ht),this.boundingBox===null&&this.computeBoundingBox();let t=this.attributes.instanceStart,e=this.attributes.instanceEnd;if(t!==void 0&&e!==void 0){let i=this.boundingSphere.center;this.boundingBox.getCenter(i);let s=0;for(let o=0,r=t.count;o<r;o++)Gt.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(Gt)),Gt.fromBufferAttribute(e,o),s=Math.max(s,i.distanceToSquared(Gt));this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};At.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new U},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Lt.line={uniforms:ce.merge([At.common,At.fog,At.line]),vertexShader:`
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
		`};var st=class extends He{constructor(t){super({type:"LineMaterial",uniforms:ce.clone(Lt.line.uniforms),vertexShader:Lt.line.vertexShader,fragmentShader:Lt.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(t){t===!0!==this.worldUnits&&(this.needsUpdate=!0),t===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(t){this.uniforms.dashScale.value=t}get dashSize(){return this.uniforms.dashSize.value}set dashSize(t){this.uniforms.dashSize.value=t}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(t){this.uniforms.dashOffset.value=t}get gapSize(){return this.uniforms.gapSize.value}set gapSize(t){this.uniforms.gapSize.value=t}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get resolution(){return this.uniforms.resolution.value}set resolution(t){this.uniforms.resolution.value.copy(t)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(t){this.defines&&(t===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),t===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var fe=new bt,Je=new w,ti=new w,A=new bt,L=new bt,K=new bt,me=new w,_e=new ze,z=new Ze,ei=new w,Vt=new ut,qt=new Ht,X=new bt,Q,ft;function ii(n,t,e){return X.set(0,0,-t,1).applyMatrix4(n.projectionMatrix),X.multiplyScalar(1/X.w),X.x=ft/e.width,X.y=ft/e.height,X.applyMatrix4(n.projectionMatrixInverse),X.multiplyScalar(1/X.w),Math.abs(Math.max(X.x,X.y))}function _i(n,t){let e=n.matrixWorld,i=n.geometry,s=i.attributes.instanceStart,o=i.attributes.instanceEnd,r=Math.min(i.instanceCount,s.count);for(let a=0,c=r;a<c;a++){z.start.fromBufferAttribute(s,a),z.end.fromBufferAttribute(o,a),z.applyMatrix4(e);let v=new w,b=new w;Q.distanceSqToSegment(z.start,z.end,b,v),b.distanceTo(v)<ft*.5&&t.push({point:b,pointOnLine:v,distance:Q.origin.distanceTo(b),object:n,face:null,faceIndex:a,uv:null,uv1:null})}}function yi(n,t,e){let i=t.projectionMatrix,o=n.material.resolution,r=n.matrixWorld,a=n.geometry,c=a.attributes.instanceStart,v=a.attributes.instanceEnd,b=Math.min(a.instanceCount,c.count),O=-t.near;Q.at(1,K),K.w=1,K.applyMatrix4(t.matrixWorldInverse),K.applyMatrix4(i),K.multiplyScalar(1/K.w),K.x*=o.x/2,K.y*=o.y/2,K.z=0,me.copy(K),_e.multiplyMatrices(t.matrixWorldInverse,r);for(let W=0,_t=b;W<_t;W++){if(A.fromBufferAttribute(c,W),L.fromBufferAttribute(v,W),A.w=1,L.w=1,A.applyMatrix4(_e),L.applyMatrix4(_e),A.z>O&&L.z>O)continue;if(A.z>O){let et=A.z-L.z,E=(A.z-O)/et;A.lerp(L,E)}else if(L.z>O){let et=L.z-A.z,E=(L.z-O)/et;L.lerp(A,E)}A.applyMatrix4(i),L.applyMatrix4(i),A.multiplyScalar(1/A.w),L.multiplyScalar(1/L.w),A.x*=o.x/2,A.y*=o.y/2,L.x*=o.x/2,L.y*=o.y/2,z.start.copy(A),z.start.z=0,z.end.copy(L),z.end.z=0;let Ct=z.closestPointToPointParameter(me,!0);z.at(Ct,ei);let tt=dt.lerp(A.z,L.z,Ct),H=tt>=-1&&tt<=1,Ut=me.distanceTo(ei)<ft*.5;if(H&&Ut){z.start.fromBufferAttribute(c,W),z.end.fromBufferAttribute(v,W),z.start.applyMatrix4(r),z.end.applyMatrix4(r);let et=new w,E=new w;Q.distanceSqToSegment(z.start,z.end,E,et),e.push({point:E,pointOnLine:et,distance:Q.origin.distanceTo(E),object:n,face:null,faceIndex:W,uv:null,uv1:null})}}}var Kt=class extends Wt{constructor(t=new xt,e=new st({color:Math.random()*16777215})){super(t,e),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let t=this.geometry,e=t.attributes.instanceStart,i=t.attributes.instanceEnd,s=new Float32Array(2*e.count);for(let r=0,a=0,c=e.count;r<c;r++,a+=2)Je.fromBufferAttribute(e,r),ti.fromBufferAttribute(i,r),s[a]=a===0?0:s[a-1],s[a+1]=s[a]+Je.distanceTo(ti);let o=t.attributes.instanceDistanceStart;if(o!==void 0&&o.count===e.count)o.data.array=s,o.data.needsUpdate=!0;else{let r=new Pt(s,2,1);t.setAttribute("instanceDistanceStart",new it(r,1,0)),t.setAttribute("instanceDistanceEnd",new it(r,1,1))}return this}raycast(t,e){let i=this.material.worldUnits,s=t.camera;if(s===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),i===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let o=t.params.Line2!==void 0&&t.params.Line2.threshold||0;Q=t.ray;let r=this.matrixWorld,a=this.geometry,c=this.material;ft=c.linewidth+o,a.boundingSphere===null&&a.computeBoundingSphere(),qt.copy(a.boundingSphere).applyMatrix4(r);let v;if(i)v=ft*.5;else{let O=Math.max(s.near,qt.distanceToPoint(Q.origin));v=ii(s,O,c.resolution)}if(qt.radius+=v,Q.intersectsSphere(qt)===!1)return;a.boundingBox===null&&a.computeBoundingBox(),Vt.copy(a.boundingBox).applyMatrix4(r);let b;if(i)b=ft*.5;else{let O=Math.max(s.near,Vt.distanceToPoint(Q.origin));b=ii(s,O,c.resolution)}Vt.expandByScalar(b),Q.intersectsBox(Vt)!==!1&&(i?_i(this,e):yi(this,s,e))}onBeforeRender(t){let e=this.material.uniforms;e&&e.resolution&&(t.getViewport(fe),this.material.uniforms.resolution.value.set(fe.z,fe.w))}};var Et=class extends xt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(t){let e=t.length-3,i=new Float32Array(2*e);for(let s=0;s<e;s+=3)i[2*s]=t[s],i[2*s+1]=t[s+1],i[2*s+2]=t[s+2],i[2*s+3]=t[s+3],i[2*s+4]=t[s+4],i[2*s+5]=t[s+5];return super.setPositions(i),this}setColors(t){let e=t.length-3,i=new Float32Array(2*e);for(let s=0;s<e;s+=3)i[2*s]=t[s],i[2*s+1]=t[s+1],i[2*s+2]=t[s+2],i[2*s+3]=t[s+3],i[2*s+4]=t[s+4],i[2*s+5]=t[s+5];return super.setColors(i),this}setFromPoints(t){let e=t.length-1,i=new Float32Array(6*e);for(let s=0;s<e;s++)i[6*s]=t[s].x,i[6*s+1]=t[s].y,i[6*s+2]=t[s].z||0,i[6*s+3]=t[s+1].x,i[6*s+4]=t[s+1].y,i[6*s+5]=t[s+1].z||0;return super.setPositions(i),this}fromLine(t){let e=t.geometry;return this.setPositions(e.attributes.position.array),this}};var Xt=class extends Kt{constructor(t=new Et,e=new st({color:Math.random()*16777215})){super(t,e),this.isLine2=!0,this.type="Line2"}};var si={type:"change"},be={type:"start"},oi={type:"end"},Qt=new Ce,ni=new Ft,bi=Math.cos(70*dt.DEG2RAD),M=new w,k=2*Math.PI,m={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ye=1e-6,$t=class extends Ge{constructor(t,e=null){super(t,e),this.state=m.NONE,this.target=new w,this.cursor=new w,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ct.ROTATE,MIDDLE:ct.DOLLY,RIGHT:ct.PAN},this.touches={ONE:ht.ROTATE,TWO:ht.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new w,this._lastQuaternion=new oe,this._lastTargetPosition=new w,this._quat=new oe().setFromUnitVectors(t.up,new w(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new he,this._sphericalDelta=new he,this._scale=1,this._panOffset=new w,this._rotateStart=new U,this._rotateEnd=new U,this._rotateDelta=new U,this._panStart=new U,this._panEnd=new U,this._panDelta=new U,this._dollyStart=new U,this._dollyEnd=new U,this._dollyDelta=new U,this._dollyDirection=new w,this._mouse=new U,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=wi.bind(this),this._onPointerDown=gi.bind(this),this._onPointerUp=xi.bind(this),this._onContextMenu=Pi.bind(this),this._onMouseWheel=Ei.bind(this),this._onKeyDown=Mi.bind(this),this._onTouchStart=Ti.bind(this),this._onTouchMove=Di.bind(this),this._onMouseDown=Si.bind(this),this._onMouseMove=vi.bind(this),this._interceptControlDown=Ai.bind(this),this._interceptControlUp=Li.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=m.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(si),this.update(),this.state=m.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;M.copy(e).sub(this.target),M.applyQuaternion(this._quat),this._spherical.setFromVector3(M),this.autoRotate&&this.state===m.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=k:i>Math.PI&&(i-=k),s<-Math.PI?s+=k:s>Math.PI&&(s-=k),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=r!=this._spherical.radius}if(M.setFromSpherical(this._spherical),M.applyQuaternion(this._quatInverse),e.copy(this.target).add(M),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){let a=M.length();r=this._clampDistance(a*this._scale);let c=a-r;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),o=!!c}else if(this.object.isOrthographicCamera){let a=new w(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=c!==this.object.zoom;let v=new w(this._mouse.x,this._mouse.y,0);v.unproject(this.object),this.object.position.sub(v).add(a),this.object.updateMatrixWorld(),r=M.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(Qt.origin.copy(this.object.position),Qt.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Qt.direction))<bi?this.object.lookAt(this.target):(ni.setFromNormalAndCoplanarPoint(this.object.up,this.target),Qt.intersectPlane(ni,this.target))))}else if(this.object.isOrthographicCamera){let r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>ye||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ye||this._lastTargetPosition.distanceToSquared(this.target)>ye?(this.dispatchEvent(si),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?k/60*this.autoRotateSpeed*t:k/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){M.setFromMatrixColumn(e,0),M.multiplyScalar(-t),this._panOffset.add(M)}_panUp(t,e){this.screenSpacePanning===!0?M.setFromMatrixColumn(e,1):(M.setFromMatrixColumn(e,0),M.crossVectors(this.object.up,M)),M.multiplyScalar(t),this._panOffset.add(M)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;M.copy(s).sub(this.target);let o=M.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/i.clientHeight,this.object.matrix),this._panUp(2*e*o/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,o=e-i.top,r=i.width,a=i.height;this._mouse.x=s/r*2-1,this._mouse.y=-(o/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(k*this._rotateDelta.x/e.clientHeight),this._rotateUp(k*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(k*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-k*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(k*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-k*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),o=.5*(t.pageY+i.y);this._rotateEnd.set(s,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(k*this._rotateDelta.x/e.clientHeight),this._rotateUp(k*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let r=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new U,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function gi(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function wi(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function xi(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(oi),this.state=m.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Si(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ct.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=m.DOLLY;break;case ct.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=m.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=m.ROTATE}break;case ct.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=m.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=m.PAN}break;default:this.state=m.NONE}this.state!==m.NONE&&this.dispatchEvent(be)}function vi(n){switch(this.state){case m.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case m.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case m.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function Ei(n){this.enabled===!1||this.enableZoom===!1||this.state!==m.NONE||(n.preventDefault(),this.dispatchEvent(be),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(oi))}function Mi(n){this.enabled!==!1&&this._handleKeyDown(n)}function Ti(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case ht.ROTATE:if(this.enableRotate===!1){this.state=m.NONE;break}this._handleTouchStartRotate(n),this.state=m.TOUCH_ROTATE;break;case ht.PAN:if(this.enablePan===!1){this.state=m.NONE;break}this._handleTouchStartPan(n),this.state=m.TOUCH_PAN;break;default:this.state=m.NONE}break;case 2:switch(this.touches.TWO){case ht.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=m.TOUCH_DOLLY_PAN;break;case ht.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=m.TOUCH_DOLLY_ROTATE;break;default:this.state=m.NONE}break;default:this.state=m.NONE}this.state!==m.NONE&&this.dispatchEvent(be)}function Di(n){switch(this._trackPointer(n),this.state){case m.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case m.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case m.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case m.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=m.NONE}}function Pi(n){this.enabled!==!1&&n.preventDefault()}function Ai(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Li(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var nt=w,te=new nt(0,0,1),ee=Math.PI,mt=new pt({color:8491946,metalness:.67,roughness:.3}),Ot=new pt({color:14936820,metalness:.21,roughness:.32}),Mt=new pt({color:2371648,metalness:.52,roughness:.35}),we=new pt({color:857895,roughness:.56}),Tt=new pt({color:16737307,roughness:.3}),zi=new Yt({color:7991807}),Oi=new Yt({color:16747068}),D=n=>{let t=new Oe;return n.add(t),t};function J(n,t,e,i=0,s=0,o=0){let r=new Wt(t,e);return r.position.set(i,s,o),n.add(r),r}function x(n,t,e,i,s,o=t,r=40){let a=J(n,new ke(o,t,e,r),s,0,0,i);return a.rotation.x=ee/2,a}function zt(n,t,e,i,s,o,r=0,a=0){return J(n,new Ve(t,e,i,2,Math.min(t,e,i)*.19),o,r,a,s)}function ai(n,t,e,i){for(let s=0;s<i;s++){let o=2*ee*s/i;x(n,.052,.043,e,mt,.052,6).position.set(Math.cos(o)*t,Math.sin(o)*t,e)}}function Ci(n,t){if(t==="F"){x(n,.68,.48,0,mt),x(n,.7,.13,0,Mt);return}if(t==="P"){zt(n,1.45,1.5,1.7,0,Ot);for(let e of[-1,1])zt(n,1.51,1.57,.19,.8*e,Mt);for(let e of[-1,1])zt(n,.21,.1,1.32,0,Tt,e*.4,-.75);return}x(n,1,1.42,0,Ot);for(let e of[-1,1])x(n,.96,.14,e*.73,mt),x(n,.91,.16,e*.847,we),x(n,.78,.07,e*.936,Tt),x(n,.67,.09,e*.984,Mt),x(n,.51,.038,e*1.036,mt),x(n,.43,.046,e*1.056,we),x(n,.23,.052,e*1.085,Tt),ai(n,.59,e*1.04,6)}function ge(n){let t=D(n);x(t,.83,.98,.5,Ot,.65),x(t,.86,.1,.11,Mt,.83),x(t,.806,.025,.174,Tt),x(t,.705,.08,.85,mt);for(let i of[1,-1]){let s=zt(t,.74,.12,.57,.51,Mt,0,i*.71);s.rotation.x=i*.15;let o=zt(t,.15,.055,.46,.52,Tt,0,i*.784);o.rotation.x=i*.15}let e=D(n);return x(e,.72,1,.5,mt),x(e,.74,.25,.5,Mt),(i,s,o)=>{let r=s.clone().sub(i),a=r.length();n.visible=a>.001,n.visible&&(n.position.copy(i),n.scale.set(o,o,a),n.quaternion.setFromUnitVectors(te,r.normalize()),e.visible=a<o*3.2,t.visible=!e.visible)}}function Jt(n){let t=new Set;n.traverse(e=>{e.geometry&&t.add(e.geometry),e.material&&!Array.isArray(e.material)&&t.add(e.material)}),t.forEach(e=>e.dispose()),n.clear()}async function bs(n,t){let e=new Map,i=new Set,s=new Set(t.flat().map(o=>o.file).filter(Boolean));for(let o of s){let r=n.find(a=>a.name===o);if(!r||!/[.](stl|obj)$/i.test(o)){i.add(o);continue}if(r.size>24e6)throw Error("\u5355\u4E2A\u7F51\u683C\u6587\u4EF6\u8BF7\u63A7\u5236\u5728 24 MB \u5185\u3002");if(/\.stl$/i.test(o)){let{STLLoader:a}=await import("./STLLoader-EZCKT3JA.js"),c=await r.arrayBuffer();if(!(c.byteLength>=84&&84+new DataView(c).getUint32(80,!0)*50===c.byteLength)&&!/^solid/i.test(new TextDecoder().decode(c.slice(0,8))))throw Error("STL \u6587\u4EF6\u957F\u5EA6\u6216\u683C\u5F0F\u6709\u8BEF\u3002");let b=new a().parse(c);e.set(o,[b])}else{let{OBJLoader:a}=await import("./OBJLoader-72BISRBR.js"),c=new a().parse(await r.text()),v=[];c.traverse(b=>{b.isMesh&&v.push(b.geometry)}),e.set(o,v)}}for(let[o,r]of e)if(!r.length||r.some(a=>!a.attributes.position?.count||!a.attributes.position.array.every(Number.isFinite)))throw Error(o+" \u4E2D\u672A\u8BFB\u5230\u6709\u6548\u4E09\u89D2\u9762\u3002");return{map:e,missing:[...i]}}function Ui(n,t,e){for(let i of t){let s=D(n);s.applyMatrix4(Ke(i.xyz,i.rpy));let o=i.color?.length===3?new pt({color:new gt(...i.color)}):Ot;if(i.shape==="cylinder"&&x(s,i.radius,i.length,0,o),i.shape==="sphere"&&J(s,new re(i.radius,32,20),o),i.shape==="box"&&J(s,new Be(...i.size),o),i.shape==="mesh")for(let r of e.get(i.file)||[])J(s,r,o).scale.set(...i.scale)}}function gs(n,t,e,i){let s=n.querySelector(".armCanvas"),o=n.querySelector(".armLabels"),{render:r,scene:a,cam:c,dispose:v}=qe(s);r.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),c.up.copy(te);let b=new $t(c,s);b.enableDamping=!1,b.minZoom=.1,b.maxZoom=50;let O=D(a),W=D(a),_t=D(a),ot=D(a);function Ct(h){if(Jt(ot),h){let d=new Ue(new ae().setFromPoints(h),new Fe({color:8716255,transparent:!0,opacity:.62,dashSize:Z*.009,gapSize:Z*.005,depthWrite:!1}));d.computeLineDistances(),ot.add(d);let p=new Xt(new Et().setPositions(h.flatMap(l=>l.toArray())),new st({linewidth:2.4,color:8650730,transparent:!0,opacity:.94,depthWrite:!1}));p.geometry.instanceCount=0,ot.add(p)}Bt(),V()}let tt=D(a),H=D(a),Ut=new Yt({color:16755794});J(H,new Ne(1),Ut);let et=J(H,new le(1.8,.1,8,40),Ut);H.visible=!1;let E=new de(2,20,16744510,16758390);E.rotation.x=ee/2,E.material.transparent=!0,E.material.opacity=.5,E.visible=!1,a.add(E);function ri(h){E.visible=h,n.classList.toggle("picking",h),E.scale.setScalar(Z),E.position.z=H.position.z,V()}J(tt,new re(.13,18,10),zi);let li=new Zt(1.24);tt.add(li);let ci={iso:[.68,-1.55,.75],front:[0,-1,0],side:[1,0,0],top:[0,-1e-5,1]},hi=n.querySelector(".armCompass"),F=hi.getContext("2d"),xe=["#ff8467","#7de0b4","#77baff"],Z=1,G,ie=[],Dt,jt=[],j={},at=1,N=1,rt=1,C,se=!0,Rt=0,Se=!1,ve="iso",Ee,lt,yt,di=()=>{F.clearRect(0,0,156,156),F.font="bold 20px monospace",F.textAlign="center",F.textBaseline="middle";let h=c.quaternion.clone().invert(),d=[[1,0,0],[0,1,0],[0,0,1]].map((p,l)=>({i:l,v:new nt(...p).applyQuaternion(h)})).sort((p,l)=>p.v.z-l.v.z);for(let{v:p,i:l}of d){let u=p.x*51,_=-p.y*51;F.beginPath(),F.moveTo(78,78),F.lineTo(78+u,78+_),F.lineWidth=3,F.strokeStyle=xe[l],F.stroke(),F.fillStyle=xe[l],F.fillText("XYZ"[l],78+u*1.22,78+_*1.22)}};function ui(h){if(Rt=0,!se)return;kt&&Pe(h),et.quaternion.copy(c.quaternion),r.render(a,c),di();let d=[];function p(l,u){let _=u.clone().project(c),g=(_.x+1)*at/2,P=(1-_.y)*N/2,S=N<420?17:24,y=[[0,-S],[0,S],[36,-S],[-36,-S],[36,S],[-36,S],[0,-2*S],[0,2*S]].find(([Y,I])=>g+Y>=19&&g+Y<=at-19&&P+I>=(N<420?46:58)&&P+I<=N-10&&!d.some(([B,q])=>Math.abs(B-g-Y)<35&&Math.abs(q-P-I)<S-1));if(l.hidden=!y,!y)return;let T=g+y[0],R=P+y[1];d.push([T,R]),l.style.transform=`translate(${Math.round(T)}px,${Math.round(R)}px) translate(-50%,-50%)`}Dt&&p(o.lastElementChild,$(Dt)),jt.forEach(l=>p(l.el,l.hub.position))}function V(){!Rt&&se&&(Rt=requestAnimationFrame(ui))}b.addEventListener("change",V);function Me(){let h=at/N;c.left=-rt*h,c.right=-c.left,c.top=rt,c.bottom=-rt,c.near=Z/1e4,c.far=Math.max(Z,rt)*100,c.updateProjectionMatrix(),V()}function Bt(){if(!C)return;let h=Math.sqrt(16e3/Math.max(16e3,C.geometry.attributes.position.count));C.material.size=Math.max(1,2.15*Math.min(1,N/580)*Math.sqrt(h)),C.material.opacity=j.opacity*h*(N<420?.74:1)*(ot.children.length?.48:1)}function Te(){at=Math.max(1,n.clientWidth),N=Math.max(1,n.clientHeight),r.setSize(at,N,!1),Bt(),Me()}let De=new ResizeObserver(Te);De.observe(n),Te();let kt=null,ne=!1;function Nt(){kt=null,n.classList.remove("reframing")}b.addEventListener("start",Nt);function Pe(h){let d=kt,p=pe()?1:ue((h-d.start)/400,0,1),l=Qe(p),u=d.yaw+d.turn*l,_=dt.lerp(d.pitch,d.endPitch,l),g=dt.lerp(d.radius,d.endRadius,l);b.target.lerpVectors(d.from,d.center,l),c.position.set(Math.sin(u)*Math.cos(_),-Math.cos(u)*Math.cos(_),Math.sin(_)).multiplyScalar(g).add(b.target),c.zoom=1,rt=d.size*(d.endSize/d.size)**l,b.update(),Me(),p===1&&Nt()}function pi(h=ve,d=Se,p){ve=h,Se=d;let l=new ut().expandByPoint(new nt);d&&C&&(C.geometry.boundingBox||C.geometry.computeBoundingBox(),C.geometry.boundingBox.isEmpty()||l.union(C.geometry.boundingBox));for(let B of ie)l.expandByPoint($(B.pivot)),l.expandByPoint($(B.end));Dt&&l.expandByPoint($(Dt)),j.visual&&l.expandByObject(yt),H.visible&&H.position.length()<Z*2&&l.expandByPoint(H.position),p&&l.union(p);let u=l.getCenter(new nt),_=l.getSize(new nt),g=Math.max(_.x,_.y,_.z,G*4),P=(d?.67:.81)*(N<420?1.1:1),S=Math.max(g*P,g*.78*N/at),f=c.position.clone().sub(b.target),y=new nt(...ci[h]).normalize(),T=Math.atan2(f.x,-f.y),R=Math.atan2(y.x,-y.y)-T,Y=Math.atan2(Math.sin(R),Math.cos(R)),I=performance.now();kt={start:I,from:b.target.clone(),center:u,yaw:T,turn:Y,pitch:Math.atan2(f.z,Math.hypot(f.x,f.y)),endPitch:Math.asin(y.z),radius:f.length(),endRadius:Math.max(Z,g)*5,size:rt/c.zoom,endSize:S},!ne||pe()?(Pe(I+400),ne=!0):(n.classList.add("reframing"),V())}function fi(h,d){Nt(),ne=!1,Jt(O),Jt(_t),o.replaceChildren(),Le(null),Z=Xe(h),G=Z*.055;let p=10**Math.floor(Math.log10(Z/6)),l=[1,2,5,10].map(f=>f*p).find(f=>f>=Z/13)||p*10,u=new de(l*44,44,7706284,5796751);u.rotation.x=ee/2,u.position.z=-G*.08,u.material.transparent=!0,u.material.opacity=.23,_t.add(u);let _=new Zt(G*2.9);_t.add(_),n.querySelector(".armScale").textContent="\u7F51\u683C "+ +l.toPrecision(4)+" mm",lt=D(O),yt=D(O);let g=D(lt);g.scale.setScalar(G),x(g,1.82,.23,.03,we),x(g,1.77,.23,.23,mt),x(g,1.65,.23,.45,Ot,1.34),x(g,1.34,.09,.6,Tt),ai(g,1.54,.44,10);let P=f=>{let y=D(yt);return y.userData.idx=f-1,d&&Ui(y,d.shapes[f]||[],d.map),y};P(0),jt=h.rows.map((f,y)=>{let T=D(lt);T.userData.idx=y;let R=D(T);Ci(R,f.kind);let Y=J(R,new le(1.12,.035,8,64),Oi),I=new Zt(G*2.2);O.add(I);let B=document.createElement("button");B.textContent="J"+(y+1),B.dataset.index=y,B.title=f.name,o.append(B);let q=G*(1.07-.45*y/Math.max(1,h.rows.length-1));return R.scale.setScalar(q),{hub:R,r:q,kind:f.kind,halo:Y,el:B,frameAxes:I,obj:P(y+1),in:ge(D(T)),out:ge(D(T))}}),Ee=ge(D(lt));let S=document.createElement("span");S.textContent="TCP",o.append(S),tt.scale.setScalar(G),H.scale.setScalar(G*.21),Ae(j)}function mi(h,d,p){if(p!==void 0&&ot.children.length){let _=ot.children[1].geometry;_.instanceCount=Math.floor(p*_.attributes.instanceStart.count)}ie=h,Dt=d;let l=new nt;ie.forEach(({pivot:_,axis:g,end:P},S)=>{let f=jt[S],y=$(_),T=$(P);f.in(l,y,f.r),f.out(y,T,f.r*.94),f.hub.position.copy(y),f.kind==="P"?f.hub.position.copy($(_).addScaledVector(g,T.clone().sub(y).dot(g))):y.distanceTo(l)>2.7*f.r&&Math.abs(g.dot(y.clone().sub(l).normalize()))>.99&&f.hub.position.lerp(l,Math.min(.42,1.15*f.r/l.distanceTo(y))),f.hub.quaternion.setFromUnitVectors(te,g),f.frameAxes.position.copy(T),f.frameAxes.quaternion.setFromRotationMatrix(P),f.obj.position.copy(T),f.obj.quaternion.setFromRotationMatrix(P),l=T});let u=$(d);Ee(l,u,G*.34),tt.position.copy(u),tt.quaternion.setFromRotationMatrix(d),V()}function Ae(h){j=h,_t.visible=!!j.grid,o.hidden=!j.labels,lt&&(lt.visible=!j.visual),yt&&(yt.visible=!!j.visual),W.visible=!!j.cloud,Bt(),jt.forEach((d,p)=>{d.frameAxes.visible=!!j.frames,d.halo.visible=p===j.selected,d.el.classList.toggle("on",d.halo.visible)}),V()}function Le(h,d){if(Jt(W),C=null,!h)return V(),0;let{xyz:p,min:l,max:u}=h,_=[],g=[],P=[],S=new gt,f=new gt(5596653),y=new gt(3058393),T=new gt(5963717);for(let Y=0;Y<h.count;Y++){let I=Y*3,B=p[I+2];if(d&&Math.abs(B-d.z)>d.width/2)continue;_.push(p[I],p[I+1],B),P.push(Y);let q=ue((B-l[2])/(u[2]-l[2]||1),0,1);S.copy(q<.5?f:y).lerp(q<.5?y:T,q<.5?q*2:q*2-1),g.push(S.r,S.g,S.b)}let R=new ae;return R.setAttribute("position",new wt(_,3)),R.setAttribute("color",new wt(g,3)),C=new Re(R,new je({size:2.15,vertexColors:!0,transparent:!0,depthWrite:!1,sizeAttenuation:!1,opacity:j.opacity})),C.userData.ids=P,W.add(C),Bt(),V(),P.length}let It;return s.addEventListener("pointerdown",h=>{It=[h.clientX,h.clientY]}),s.addEventListener("click",h=>{if(!It||Math.hypot(h.clientX-It[0],h.clientY-It[1])>4)return;let d=s.getBoundingClientRect(),p=new We;if(p.setFromCamera(new U(2*(h.clientX-d.left)/at-1,1-2*(h.clientY-d.top)/N),c),E.visible){let u=p.ray;if(Math.abs(u.direction.z)<.01){i(null);return}let _=u.intersectPlane(new Ft(te,-E.position.z),new nt);i(_?[_.x,_.y]:null);return}let l=p.intersectObject(j.visual?yt:lt).find(u=>u.object.visible&&u.object.parent.visible&&u.object.parent.parent?.visible!==!1);if(l){let u=l.object;for(;u&&u.userData.idx===void 0;)u=u.parent;u?.userData.idx>=0&&t(u.userData.idx)}else if(j.cloud&&C){p.params.Points.threshold=rt*12/N/c.zoom;let u=p.intersectObject(C).sort((_,g)=>_.distanceToRay-g.distanceToRay)[0];u&&e(C.userData.ids[u.index])}}),{build:fi,move:mi,trajectory:Ct,settings:Ae,fit:pi,setCloud:Le,picking:ri,goal(h){H.visible=!!h,h&&(H.position.set(...h),E.position.z=h[2]),V()},destroy(){se=!1,De.disconnect(),b.removeEventListener("start",Nt),b.dispose(),cancelAnimationFrame(Rt),v()}}}export{gs as mountScene,bs as readMeshes};
