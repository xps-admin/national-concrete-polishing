import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
// Safe check only. This file never publishes, submits a form, places a call, or sends an email.
export function check(r) {
 const url=new URL(r.publishedUrl);
 const expected=new URL(r.approvedOrigin);
 assert.equal(url.protocol,'https:','HTTPS only');
 assert.equal(url.origin,expected.origin,'Exact production origin must match');
 assert.ok(!url.username&&!url.password&&!url.search&&!url.hash,'No credential or token in the delivery URL');
 assert.ok(r.planApproved&&r.correctApp&&r.reviewedBuild,'Plan, target and build must agree');
 assert.equal(r.reviewedBuild,r.publishedBuild,'Published build differs from reviewed build');
 assert.equal(r.outside?.url,url.href,'Outside check must use exact delivery URL');
 assert.equal(r.outside?.status,200,'URL not confirmed from outside');
 assert.equal(r.outside?.brand,'National Concrete Polishing','Outside app identity did not match');
 assert.ok(r.outside?.quoteFlowVerified,'Working quote flow still unverified');
 assert.ok(r.outside?.quoteWasSafeTest,'Quote check must not create an unapproved lead');
 assert.ok(r.voice?.model&&r.voice?.voice==='gleam'&&r.voice?.twoWay&&r.voice?.closed,'Gleam voice still unverified');
 assert.ok(r.outside?.testedAt&&Number.isFinite(Date.parse(r.outside.testedAt)),'Outside test timestamp required');
 assert.ok(Date.now()-Date.parse(r.outside.testedAt)>=0&&Date.now()-Date.parse(r.outside.testedAt)<=60*60*1000,'Outside test is stale');
 assert.equal(new URL(r.email?.url).href,url.href,'Email URL differs from checked URL');
 assert.ok(r.email?.to&&r.email?.draftApproved,'Exact recipient and draft still require approval');
 return {readyForApprovedEmail:true,exactUrl:url.href,revision:r.publishedBuild,voice:r.voice.voice};
}
if(process.argv[2]){
 const candidate=JSON.parse(await readFile(process.argv[2],'utf8'));
 try{console.log(JSON.stringify(check(candidate)));}catch(e){console.error('NOT READY:',e.message);process.exitCode=1;}
}
