const fs=require("node:fs");
const path=require("node:path");
const { execFileSync }=require("node:child_process");
const { createHash }=require("node:crypto");
const updateStage2=require("./adapter-patch.cjs");
const root=path.resolve(__dirname,"../../..");
const BASE_REF="f1e4a91e624bd8e1d02ba288e8d21b5bb896fdb2";
const BASE_PATH="test-builds/KAG_v4.36_geometry_stage1_audit_fix_offline.html";
const BUILD_PATH="test-builds/KAG_v4.36_geometry_stage2_bifurcation_offline.html";
const BASE_BLOB="5b055e97d0c77f365d1fdf7d257c495ab483f88e";
function readBase(file){
 const bytes=file?fs.readFileSync(file):execFileSync("git",["show",BASE_REF+":"+BASE_PATH],{cwd:root,maxBuffer:8*1024*1024});
 const blob=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 if(blob!==BASE_BLOB)throw new Error("Stage 1 baseline is not the audited Git blob");
 return bytes.toString("utf8");
}
function build(html){
 const read=name=>fs.readFileSync(path.join(__dirname,name),"utf8");
 return updateStage2(html,read("bifurcation.js"),read("bifurcation.css"));
}
if(require.main===module){
 const args=process.argv.slice(2),check=args[0]==="--check";
 if(check)args.shift();
 const [base,dest=path.join(root,BUILD_PATH)]=args,bytes=Buffer.from(build(readBase(base)));
 if(check){
  if(!bytes.equals(fs.readFileSync(dest)))throw new Error("Stage 2 HTML differs from the pinned build");
  console.log("Stage 2 HTML matches its sources byte for byte");
 }else fs.writeFileSync(dest,bytes,{flag:"wx"});
}
module.exports={root,readBase,build,BUILD_PATH};
