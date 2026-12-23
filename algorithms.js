(function(root){
'use strict';
const key=(r,c)=>r+','+c;
const parse=k=>k.split(',').map(Number);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function maze(seed,weighted=false){
  const rand=rng(seed), rows=9, cols=11, grid=Array.from({length:rows},()=>Array(cols).fill(1));
  const stack=[[1,1]];grid[1][1]=0;
  while(stack.length){const [r,c]=stack.at(-1),opts=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[r+a,c+b]).filter(([a,b])=>a>0&&a<rows-1&&b>0&&b<cols-1&&grid[a][b]===1);if(!opts.length){stack.pop();continue}let [a,b]=opts[Math.floor(rand()*opts.length)];grid[(r+a)/2][(c+b)/2]=0;grid[a][b]=0;stack.push([a,b]);}
  const possible=[];for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++)if(grid[r][c]&&((!grid[r-1][c]&&!grid[r+1][c])||(!grid[r][c-1]&&!grid[r][c+1])))possible.push([r,c]);
  for(let i=0;i<Math.min(5,possible.length);i++){const [r,c]=possible.splice(Math.floor(rand()*possible.length),1)[0];grid[r][c]=0}
  const start=key(1,1),end=key(rows-2,cols-2),hazards=new Set();
  if(weighted){for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++)if(!grid[r][c]&&key(r,c)!==start&&key(r,c)!==end&&rand()<.19)hazards.add(key(r,c));}
  return{grid,rows,cols,start,end,hazards};
}
function neighbors(m,k){const[r,c]=parse(k);return [[r-1,c],[r,c+1],[r+1,c],[r,c-1]].filter(([a,b])=>m.grid[a]?.[b]===0).map(([a,b])=>key(a,b))}
function reconstruct(prev,start,end){if(start===end)return[start];if(!prev.has(end))return[];let cur=end,out=[cur];while(cur!==start){cur=prev.get(cur);if(cur===undefined)return[];out.push(cur)}return out.reverse()}
function searchMaze(m,method='bfs',start=m.start,end=m.end){
 const open=[start],prev=new Map(),dist=new Map([[start,0]]),seen=new Set([start]),trace=[];
 const heuristic=k=>{const[a,b]=parse(k),[c,d]=parse(end);return Math.abs(a-c)+Math.abs(b-d)};
 while(open.length){
 if(method==='astar')open.sort((a,b)=>(dist.get(a)+heuristic(a))-(dist.get(b)+heuristic(b)));
 const cur=method==='dfs'?open.pop():open.shift();trace.push(cur);if(cur===end)break;
 for(const n of neighbors(m,cur)){
  const d=dist.get(cur)+(method==='astar'&&m.hazards.has(n)?4:1);
  if(method==='astar'){if(d<(dist.get(n)??Infinity)){dist.set(n,d);prev.set(n,cur);if(!open.includes(n))open.push(n)}}
  else if(!seen.has(n)){seen.add(n);prev.set(n,cur);dist.set(n,d);open.push(n)}
 }
 }
 return{path:reconstruct(prev,start,end),cost:dist.get(end),trace};
}
function dijkstra(g){const dist=new Map(g.nodes.map(n=>[n.id,Infinity])),prev=new Map(),remaining=new Set(dist.keys()),trace=[];dist.set(g.start,0);
 while(remaining.size){let u=[...remaining].sort((a,b)=>dist.get(a)-dist.get(b))[0];remaining.delete(u);if(dist.get(u)===Infinity)break;trace.push(u);for(const e of g.edges){let v=e.a===u?e.b:!g.directed&&e.b===u?e.a:null;if(v&&remaining.has(v)&&dist.get(u)+e.w<dist.get(v)){dist.set(v,dist.get(u)+e.w);prev.set(v,u)}}}
 return{cost:dist.get(g.end),path:reconstruct(prev,g.start,g.end),trace,dist};
}
function bellmanFord(g){const dist=new Map(g.nodes.map(n=>[n.id,Infinity])),prev=new Map(),trace=[];dist.set(g.start,0);for(let k=0;k<g.nodes.length-1;k++){let changed=false;for(const e of g.edges){if(dist.get(e.a)+e.w<dist.get(e.b)){dist.set(e.b,dist.get(e.a)+e.w);prev.set(e.b,e.a);trace.push(e.a+'→'+e.b+': '+dist.get(e.b));changed=true}}if(!changed)break}return{cost:dist.get(g.end),path:reconstruct(prev,g.start,g.end),trace,negativeCycle:g.edges.some(e=>dist.get(e.a)+e.w<dist.get(e.b))}}
function mst(g,chosen=g.edges){const parent=new Map(g.nodes.map(n=>[n.id,n.id]));const find=x=>{while(parent.get(x)!==x){parent.set(x,parent.get(parent.get(x)));x=parent.get(x)}return x};let total=0,edges=[],cycle=false;for(const e of [...chosen].sort((a,b)=>a.w-b.w)){const a=find(e.a),b=find(e.b);if(a===b){cycle=true;continue}parent.set(a,b);total+=e.w;edges.push(e.id)}return{edges,cost:total,cycle,connected:edges.length===g.nodes.length-1}}
function huffman(freq){let queue=Object.entries(freq).map(([char,f])=>({char,f}));while(queue.length>1){queue.sort((a,b)=>a.f-b.f||String(a.char||'').localeCompare(String(b.char||'')));const l=queue.shift(),r=queue.shift();queue.push({f:l.f+r.f,l,r})}let codes={};function visit(n,p){if(n.char)codes[n.char]=p||'0';else{visit(n.l,p+'0');visit(n.r,p+'1')}}visit(queue[0],'');return codes}
function decodeHuffman(bits,codes){const inv=new Map(Object.entries(codes).map(([c,v])=>[v,c]));let buf='',out='';for(const b of bits){buf+=b;if(inv.has(buf)){out+=inv.get(buf);buf=''}}return buf?null:out}
function rabinKarp(text,pattern){if(!pattern.length||pattern.length>text.length)return{matches:[],trace:[]};const base=31,prime=101,m=pattern.length;let h=1,ph=0,th=0;for(let i=1;i<m;i++)h=h*base%prime;for(let i=0;i<m;i++){ph=(base*ph+pattern.charCodeAt(i))%prime;th=(base*th+text.charCodeAt(i))%prime}let matches=[],trace=[];for(let i=0;i<=text.length-m;i++){trace.push({i,hash:th,match:ph===th&&text.slice(i,i+m)===pattern});if(ph===th&&text.slice(i,i+m)===pattern)matches.push(i);if(i<text.length-m)th=((base*(th-text.charCodeAt(i)*h)+text.charCodeAt(i+m))%prime+prime)%prime}return{matches,trace,hash:ph}}
function knapsack(items,capacity){let dp=Array.from({length:items.length+1},()=>Array(capacity+1).fill(0));for(let i=1;i<=items.length;i++)for(let w=0;w<=capacity;w++){const it=items[i-1];dp[i][w]=Math.max(dp[i-1][w],w>=it.w?dp[i-1][w-it.w]+it.v:-Infinity)}let chosen=[],w=capacity;for(let i=items.length;i>0;i--)if(dp[i][w]!==dp[i-1][w]){chosen.push(items[i-1].id);w-=items[i-1].w}return{value:dp[items.length][capacity],chosen,dp}}
function greedy(intervals){let end=-Infinity,chosen=[];for(const t of [...intervals].sort((a,b)=>a.end-b.end||a.start-b.start))if(t.start>=end){chosen.push(t.id);end=t.end}return chosen}
function distanceVector(routes){const table=routes.map(r=>({...r,total:r.link+r.advertised}));return{table,best:table.reduce((best,r)=>r.total<best.total?r:best,table[0])}}
root.Algorithms={rng,maze,neighbors,searchMaze,dijkstra,bellmanFord,mst,huffman,decodeHuffman,rabinKarp,knapsack,greedy,distanceVector};
})(typeof window!=='undefined'?window:globalThis)
