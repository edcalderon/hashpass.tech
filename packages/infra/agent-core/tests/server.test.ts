import {test} from "node:test";
import assert from "node:assert/strict";
import {authorized,safeRead,brief,server} from "../src/server.js";
test("auth rejects absent or short tokens",()=>{assert.equal(authorized(undefined,"x".repeat(32)),false);assert.equal(authorized("Bearer x","x"),false);assert.equal(authorized("Bearer "+"x".repeat(32),"x".repeat(32)),true);});
test("connector errors fail closed",async()=>{assert.deepEqual(await safeRead("test",async()=>{throw Error("secret")}),{source:"test",status:"unavailable"});});
test("demo is labelled",async()=>{delete process.env.PLANE_TOKEN; delete process.env.AWS_READ_ENABLED; const result=await brief();assert.equal(result.evidence.at(-1)?.source,"synthetic_fixture");});
test("HTTP authorization",async()=>{const api=server(); await new Promise<void>(r=>api.listen(0,"127.0.0.1",r));try {const address=api.address();if(!address||typeof address==="string")throw Error("address");const response=await fetch("http://127.0.0.1:"+address.port+"/brief",{method:"POST"});assert.equal(response.status,401);}finally{api.close();}});
