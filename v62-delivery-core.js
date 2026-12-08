"use strict";
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.NexumV62DeliveryCore=api;})(typeof window!=="undefined"?window:globalThis,function(){
 const FORMATS=[
  {id:"instagram-feed",platform:"Instagram",label:"Feed portrait",ratio:"4:5",width:1080,height:1350},
  {id:"instagram-story",platform:"Instagram",label:"Story / Reel",ratio:"9:16",width:1080,height:1920},
  {id:"instagram-square",platform:"Instagram",label:"Square post",ratio:"1:1",width:1080,height:1080},
  {id:"facebook-feed",platform:"Facebook",label:"Feed landscape",ratio:"1.91:1",width:1200,height:630},
  {id:"tiktok-video",platform:"TikTok",label:"Vertical video cover",ratio:"9:16",width:1080,height:1920},
  {id:"pinterest-pin",platform:"Pinterest",label:"Standard Pin",ratio:"2:3",width:1000,height:1500}
 ];
 const clean=v=>typeof v==="string"?v.trim():"";
 function scopeKey(c={}){return [clean(c.brand),clean(c.product),clean(c.campaign)].join("¦")}
 function validateAsset({version,versions=[],events=[],context={},formatId="",title=""}={}){
  if(!version||!versions.some(v=>v.id===version.id&&v.scope===version.scope))throw Error("Choose a saved creative version in this workspace.");
  if(version.scope!==scopeKey(context))throw Error("This version belongs to a different brand / product / campaign.");
  const status=events.filter(e=>e.versionId===version.id&&e.scope===version.scope).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)).at(-1)?.status||"draft";
  if(status!=="approved")throw Error("Only an internally Approved V61 version can enter the campaign asset library.");
  const format=FORMATS.find(f=>f.id===formatId);if(!format)throw Error("Choose a supported platform format.");
  if(!clean(title))throw Error("Add an asset title.");
  if(!clean(version.assetUrl))throw Error("The approved version has no asset URL.");
  return {status,format};
 }
 function createAsset({version,versions=[],events=[],context={},formatId="",title="",caption="",notes=""}={}){
  const {status,format}=validateAsset({version,versions,events,context,formatId,title});
  return {id:"v62_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8),kind:"campaign-delivery-asset",scope:scopeKey(context),brand:clean(context.brand),product:clean(context.product),campaign:clean(context.campaign),versionId:version.id,versionNumber:version.versionNumber,sourceTitle:version.title,assetUrl:version.assetUrl,platform:format.platform,formatId:format.id,formatLabel:format.label,aspectRatio:format.ratio,width:format.width,height:format.height,title:clean(title),caption:clean(caption),notes:clean(notes),createdAt:new Date().toISOString(),publicationAuthorized:false};
 }
 function buildManifest({context={},assets=[]}={}){
  const scope=scopeKey(context),rows=assets.filter(a=>a.scope===scope);
  return {schema:"nexum-campaign-delivery-manifest-v1",createdAt:new Date().toISOString(),context:{brand:clean(context.brand),product:clean(context.product),campaign:clean(context.campaign)},assetCount:rows.length,assets:rows.map(a=>({id:a.id,title:a.title,platform:a.platform,format:a.formatLabel,aspectRatio:a.aspectRatio,dimensions:`${a.width}x${a.height}`,sourceVersion:`V${a.versionNumber} · ${a.sourceTitle}`,sourceVersionId:a.versionId,assetUrl:a.assetUrl,caption:a.caption,notes:a.notes,publicationAuthorized:false})) ,publishingEnabled:false,disclaimer:"Manifest only. Source media is not copied or transformed. No publishing, scheduling, ad spend or external transmission is authorized."};
 }
 return {FORMATS,scopeKey,validateAsset,createAsset,buildManifest};
});
