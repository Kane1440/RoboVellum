import { open } from "./browser.mjs";
import { writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { parameters } from "../src/kinematics.js";
const { page, browser } = await open();
try {
  const code = (
    await build({
      stdin: {
        contents: `
import {studio,group} from "./src/machine.js"
import {buildRobot,views} from "./src/robots.js"
import {defaults} from "./src/kinematics.js"
const cvs=document.createElement("canvas"),{scene,cam,render}=studio(cvs,true)
scene.environmentIntensity=.6;render.toneMappingExposure=.99;render.setSize(960,800,false)
export function still(id){
 const obj=group(scene),model=buildRobot(obj,id),[x,y,h,yaw,elev]=views[id]
 const H=h*(id==="drone"?1.19:id==="tread"?1.14:1)
 cam.position.set(x+12*Math.sin(yaw)*Math.cos(elev),y+12*Math.sin(elev),12*Math.cos(yaw)*Math.cos(elev))
 cam.lookAt(x,y,0);Object.assign(cam,{top:H/2,bottom:-H/2,left:-H*.6,right:H*.6});cam.updateProjectionMatrix()
 model.pose(defaults(id),0)
 render.render(scene,cam)
 scene.remove(obj)
 return cvs.toDataURL("image/webp",.945)
}`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      format: "iife",
      globalName: "models",
      write: false,
    })
  ).outputFiles[0].text;
  await page.addScriptTag({ content: code });
  for (const id of process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(parameters)) {
    const img = await page.evaluate((k) => models.still(k), id);
    await writeFile(
      "docs/assets/bot-" + id + ".webp",
      Buffer.from(img.split(",")[1], "base64"),
    );
    console.log(id);
  }
} finally {
  await browser.close();
}
