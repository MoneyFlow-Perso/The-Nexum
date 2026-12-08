"use strict";
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.NexumV63ReadinessCore=api;})(typeof window!=="undefined"?window:globalThis,function(){
 const FORMATS=[
  {id:"instagram-feed",platform:"Instagram",label:"Feed portrait",ratio:"4:5",width:1080,height:1350},
  {id:"instagram-story",platform:"Instagram",label:"Story / Reel",ratio:"9:16",width:1080,height:1920},
  {id:"instagram-square",platform:"Instagram",label:"Square post",ratio:"1:1",width:1080,height:1080},
  {id:"facebook-feed",platform:"Facebook",label:"Feed landscape",ratio:"1.91:1",width:1200,height:630},
  {id:"tiktok-video",platform:"TikTok",label:"Vertical video cover",ratio:"9:16",width:1080,height:1920},
  {id:"pinterest-pin",platform:"Pinterest",label:"Standard Pin",ratio:"2:3",width:1000,height:1500}
 ];
 const PLATFORMS=["Instagram","Facebook","TikTok","Pinterest"];
 const clean=v=>typeof v==="string"?v.trim():"";
 function scopeKey(c={}){return [clean(c.brand),clean(c.product),clean(c.campaign)].join("¦")}
 function latestStatus(version,events=[]){return events.filter(e=>e.versionId===version.id&&e.scope===version.scope).sort((a,b)=>String(a.createdAt).localeCompare(String(b.createdAt))).at(-1)?.status||"draft"}
 function auditCampaign({context={},assets=[],versions=[],events=[],platforms=[]}={}){
  const scope=scopeKey(context),rows=assets.filter(a=>a.scope===scope),selected=[...new Set(platforms.filter(p=>PLATFORMS.includes(p)))];
  const checks=[],issues=[],covered=new Set();
  if(!clean(context.brand)||!clean(context.product)||!clean(context.campaign))issues.push({level:"blocked",code:"context-incomplete",message:"Add the brand, product and campaign context before assessing delivery."});
  if(!selected.length)issues.push({level:"blocked",code:"platforms-empty",message:"Select at least one target platform."});
  rows.forEach(a=>{
   const v=versions.find(x=>x.id===a.versionId&&x.scope===a.scope),format=FORMATS.find(f=>f.id===a.formatId);
   const status=v?latestStatus(v,events):"missing";
   const assetChecks=[
    {code:"source-version",label:"Source version exists in this workspace",passed:!!v,level:"blocked"},
    {code:"source-approved",label:"Source version is currently Approved",passed:!!v&&status==="approved",level:"blocked"},
    {code:"format-supported",label:"Platform format is supported",passed:!!format,level:"blocked"},
    {code:"dimensions-match",label:"Recorded target dimensions match the format preset",passed:!!format&&a.width===format.width&&a.height===format.height&&a.aspectRatio===format.ratio,level:"blocked"},
    {code:"asset-url",label:"Source asset link is present",passed:!!clean(a.assetUrl),level:"blocked"},
    {code:"asset-title",label:"Asset has a descriptive title",passed:!!clean(a.title),level:"blocked"},
    {code:"caption",label:"Campaign caption / copy is attached",passed:!!clean(a.caption),level:"attention"}
   ];
   assetChecks.forEach(c=>{if(!c.passed)issues.push({level:c.level,code:c.code,assetId:a.id,assetTitle:a.title,message:`${a.title||"Untitled asset"}: ${c.label.toLowerCase()}.`})});
   if(format)covered.add(format.platform);
   checks.push({assetId:a.id,title:a.title,platform:a.platform,formatId:a.formatId,sourceVersionId:a.versionId,sourceStatus:status,checks:assetChecks,passed:assetChecks.filter(c=>c.level==="blocked").every(c=>c.passed)});
  });
  const missing=selected.filter(p=>!covered.has(p));
  missing.forEach(p=>issues.push({level:"attention",code:"platform-missing",platform:p,message:`No campaign asset is prepared for ${p}.`}));
  selected.filter(p=>covered.has(p)).forEach(p=>{if(!rows.some(a=>a.platform===p&&checks.find(c=>c.assetId===a.id)?.passed))issues.push({level:"blocked",code:"platform-no-valid-asset",platform:p,message:`${p} has no asset that passes the required delivery checks.`})});
  const blocked=issues.some(i=>i.level==="blocked"),attention=issues.some(i=>i.level==="attention");
  const status=blocked?"Blocked":attention?"Needs Attention":"Ready";
  return {schema:"nexum-campaign-readiness-v1",createdAt:new Date().toISOString(),scope,context:{brand:clean(context.brand),product:clean(context.product),campaign:clean(context.campaign)},selectedPlatforms:selected,assetCount:rows.length,platformsCovered:selected.filter(p=>covered.has(p)),missingPlatforms:missing,checks,issues,status,ready:status==="Ready",publishingEnabled:false,disclaimer:"Readiness is a local rules-based checklist, not automated visual inspection, platform validation or publishing authorization."};
 }
 return {FORMATS,PLATFORMS,scopeKey,latestStatus,auditCampaign};
});
