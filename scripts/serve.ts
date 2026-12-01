import { resolve, extname, sep } from "node:path";
const root=resolve("out");
const server=Bun.serve({port:Number(process.env.PORT||8000),hostname:"127.0.0.1",async fetch(req){
  let pathname:string;
  try{pathname=decodeURIComponent(new URL(req.url).pathname)}catch{return new Response("Invalid path",{status:400})}
  const path=resolve(root,"."+pathname);
  if(path!==root&&!path.startsWith(root+sep))return new Response("Forbidden",{status:403});
  const candidates=pathname.endsWith("/")?[resolve(path,"index.html")]:[path,resolve(path,"index.html"),path+".html"];
  for(const candidate of candidates){
    const file=Bun.file(candidate);
    if(await file.exists()){
      if(!extname(pathname)&&!pathname.endsWith("/")&&candidate.endsWith("/index.html"))return Response.redirect(new URL(pathname+"/",req.url),308);
      return new Response(file,{headers:{"Cache-Control":pathname.startsWith("/_next/static/")?"public, max-age=31536000, immutable":"no-cache"}});
    }
  }
  return new Response(Bun.file(resolve(root,"404.html")),{status:404,headers:{"Content-Type":"text/html; charset=utf-8"}});
}});
console.log("Inferno: "+server.url);
