import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

type Prediction={userId:string;innings:number;over:number;bucket:string;createdAt:string};
type Chat={id:string;userId:string;text:string;createdAt:string};
type Store={predictions:Prediction[];chat:Chat[];chatWindows:Record<string,{timestamps:number[]}>;leaderboard:Record<string,number>;moderation:Record<string,number>};
type ResolvedPrediction=Prediction&{points:number};

const dir=join(process.cwd(),'.data');
const file=join(dir,'krickbuzz.json');
let store:Store={predictions:[],chat:[],chatWindows:{},leaderboard:{},moderation:{}};

try{
 if(!existsSync(dir))mkdirSync(dir,{recursive:true});
 if(existsSync(file))store=JSON.parse(readFileSync(file,'utf8'));
}catch{
 // Start clean if a malformed local store is encountered.
}

function save(){try{writeFileSync(file,JSON.stringify(store,null,2),'utf8');}catch{/* The API remains usable in memory when storage is read-only. */}}

export const apiStore={
 addPrediction(prediction:Prediction){
  const existing=store.predictions.find(p=>p.userId===prediction.userId&&p.innings===prediction.innings&&p.over===prediction.over);
  if(existing)return {created:false,prediction:existing};
  store.predictions.push(prediction);save();return {created:true,prediction};
 },
 predictions(){return store.predictions},
 addChat(chat:Chat){
  const blocked=store.chatWindows[chat.userId]??{timestamps:[]};
  const now=Date.now();blocked.timestamps=blocked.timestamps.filter(t=>now-t<10000);
  if(blocked.timestamps.length>=5)return {ok:false,error:'Rate limit exceeded',status:429};
  blocked.timestamps.push(now);store.chatWindows[chat.userId]=blocked;
  const abusive=/\b(hate|idiot|abuse|kill|stupid)\b/i.test(chat.text);
  if(abusive)return {ok:false,error:'Message blocked by moderation',status:422};
  store.chat.push(chat);save();return {ok:true,chat};
 },
 chat(){return [...store.chat].reverse().slice(0,100)},
 score(userId:string,points:number){store.leaderboard[userId]=(store.leaderboard[userId]??0)+points;save()},
 leaderboard(){return Object.entries(store.leaderboard).map(([userId,points])=>({userId,points})).sort((a,b)=>b.points-a.points)},
 resolveOver(innings:number,over:number,runs:number):ResolvedPrediction[]{
  const bucketIndex=runs<=5?0:runs<=10?1:2;
  const predictionLabels=['0-5','6-10','11+'];
  const resolved:ResolvedPrediction[]=[];
  for(const prediction of store.predictions.filter(p=>p.innings===innings&&p.over===over)){
   const predictedIndex=predictionLabels.indexOf(prediction.bucket);
   const distance=Math.abs(predictedIndex-bucketIndex);
   const points=distance===0?10:distance===1?3:0;
   store.leaderboard[prediction.userId]=(store.leaderboard[prediction.userId]??0)+points;
   resolved.push({...prediction,points});
  }
  save();return resolved;
 },
};
