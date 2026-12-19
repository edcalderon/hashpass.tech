import {createServer} from "node:http";
import {timingSafeEqual} from "node:crypto";
import {pathToFileURL} from "node:url";
import {EC2Client, DescribeInstancesCommand} from "@aws-sdk/client-ec2";
import {STSClient, GetCallerIdentityCommand} from "@aws-sdk/client-sts";
import type {Evidence} from "./types.js";
import {inferenceSummary} from "./inference.js";

export function authorized(header: string | undefined, token: string | undefined): boolean {
  if (!token || token.length < 32 || !header) return false;
  const a = Buffer.from(header), b = Buffer.from("Bearer " + token);
  return a.length === b.length && timingSafeEqual(a,b);
}
export async function safeRead(source: string, read: () => Promise<Evidence>): Promise<Evidence> {
  try { return await read(); } catch { console.warn("connector_failed", source); return {source,status:"unavailable"}; }
}
async function plane(): Promise<Evidence> {
  const {PLANE_BASE_URL:base, PLANE_TOKEN:token, PLANE_WORKSPACE:workspace, PLANE_PROJECT:project} = process.env;
  if (!base || !token || !workspace || !project) return {source:"plane",status:"not_configured"};
  const url = new URL(base);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw Error("invalid URL");
  url.pathname = url.pathname.replace(/\/$/,"") + "/api/v1/workspaces/" + encodeURIComponent(workspace) + "/projects/" + encodeURIComponent(project) + "/work-items/";
  url.searchParams.set("per_page","20");
  const response = await fetch(url,{headers:{"X-API-Key":token},redirect:"error",signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error("connector error");
  const data = await response.json() as {results: Array<{id: string; name: string; priority: string}>};
  return {source:"plane",status:"ok",coverage:"first page only",items:data.results.slice(0,20).map(x=>({id:x.id,name:String(x.name).slice(0,240),priority:x.priority}))};
}
async function aws(): Promise<Evidence> {
  if (process.env.AWS_READ_ENABLED !== "true") return {source:"aws",status:"not_configured"};
  const region=process.env.AWS_REGION, expected=process.env.AWS_EXPECTED_ACCOUNT;
  if (!region || !expected) throw Error("missing scope");
  const cfg={region,maxAttempts:1};
  const sts=new STSClient(cfg), ec2=new EC2Client(cfg);
  try {
    const identity=await sts.send(new GetCallerIdentityCommand({}),{abortSignal:AbortSignal.timeout(10000)});
    if (identity.Account !== expected) throw Error("account mismatch");
    const data=await ec2.send(new DescribeInstancesCommand({MaxResults:20}),{abortSignal:AbortSignal.timeout(10000)});
    return {source:"aws",status:"ok",coverage:"first page, configured region only",items:(data.Reservations??[]).flatMap(r=>(r.Instances??[]).map(i=>({state:i.State?.Name})))};
  } finally { sts.destroy(); ec2.destroy(); }
}
export async function brief() {
  const evidence=await Promise.all([safeRead("plane",plane),safeRead("aws",aws)]);
  if (evidence.every(x=>x.status==="not_configured")) evidence.push({source:"synthetic_fixture",status:"demo",items:[{name:"Example priority review",priority:"high"}]});
  console.info("brief_generated",evidence.map(x=>({source:x.source,status:x.status})));
  const summary=await inferenceSummary(evidence);
  return {agent:"ceo-companion",mode:"deterministic_read_only",generatedAt:new Date().toISOString(),evidence,summary};
}
export function server() {
  let busy=false;
  return createServer(async (req,res)=>{
    const send=(status:number,data:unknown)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
    if (req.method==="GET" && req.url==="/healthz") return send(200,{status:"ok"});
    if (req.method!=="POST" || req.url!=="/brief") return send(404,{error:"not found"});
    if (!authorized(req.headers.authorization,process.env.AGENT_TOKEN)) return send(401,{error:"unauthorized"});
    if (req.headers["transfer-encoding"] || Number(req.headers["content-length"]??0)>0) return send(400,{error:"body not accepted"});
    if (busy) return send(429,{error:"busy"});
    busy=true;
    try {send(200,await brief());} catch {send(503,{error:"unavailable"});} finally {busy=false;}
  }).on("clientError",(_err,socket)=>socket.destroy());
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const api=server(); api.requestTimeout=15000; api.headersTimeout=10000;
  api.listen(8080,process.env.BIND_HOST??"127.0.0.1");
}
