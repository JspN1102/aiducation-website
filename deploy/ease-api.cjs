'use strict';
const path=require('node:path');
const fs=require('node:fs');
const esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
const project='prj_3UQd6zo8ixDcomXN7y0VLgaGelx6';
async function build(){
  const dest=path.resolve(process.argv[2]);
  if(dest===root||dest.startsWith(root+path.sep))throw Error('Choose a separate EASE release directory');
  const read=name=>fs.readFileSync(path.join(dest,name),'utf8');
  const link=JSON.parse(read('.vercel/project.json'));
  if(link.projectId!==project||link.projectName!=='aiducation-easefund')throw Error('Link the EASE project only');
  if(!read('public/index.html').includes('ease-brand/')||!read('public/teacher-demo.html').includes('教師後台'))throw Error('Missing EASE static release');
  for(const name of ['teacher.html','admin.html','site-admin.html','school-badge.webp']){
    if(fs.existsSync(path.join(dest,'public',name)))throw Error('Unexpected content: '+name);
  }
  const output=path.join(dest,'api','ease.js');
  const result=await esbuild.build({
    absWorkingDir:root,entryPoints:['api/_lib/ease-gateway.cjs'],bundle:true,write:false,metafile:true,
    platform:'node',format:'cjs',target:'node22',outfile:output,legalComments:'none',
    plugins:[{name:'standalone-demo',setup(b){
      b.onResolve({filter:/^(?:pg|@vercel\/blob|\.\/school-auth\.cjs|\.\/student-learning-reset\.cjs)$/},
        ({path})=>({path,namespace:'unavailable'}));
      b.onLoad({filter:/.*/,namespace:'unavailable'},()=>({contents:'module.exports = Object.freeze({});',loader:'js'}));
    }}]
  });
  const sources=Object.keys(result.metafile.inputs);
  if(sources.some(f=>/^(?:api\/_lib\/(?:school-auth|student-learning-reset|teacher-demo-handler|pet)\.cjs|node_modules\/(?:pg|@vercel\/blob)\/)/.test(f)))
    throw Error('Unexpected live data dependency');
  const routes=['school-auth','teacher-tools','soe','tts','speech-to-text','handwriting','maanshan-chat','maanshan-report'];
  const config={
    trailingSlash:true,regions:['hkg1'],
    functions:{'api/ease.js':{maxDuration:60}},
    rewrites:routes.map(name=>({source:'/api/'+name+'/',destination:'/api/ease/?__ease_route='+name})),
    headers:[
      {source:'/(.*)',headers:[
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'X-Frame-Options',value:'SAMEORIGIN'},
        {key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'},
        {key:'Referrer-Policy',value:'same-origin'},
        {key:'Permissions-Policy',value:'microphone=(self), camera=(self), geolocation=()'}]},
      {source:'/api/:path*',headers:[{key:'Cache-Control',value:'private, no-store'}]},
      ...['media','vendor'].map(base=>({source:'/'+base+'/:path*',headers:[{key:'Cache-Control',value:'public, max-age=2592000'}]}))
    ]
  };
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,result.outputFiles[0].contents);
  fs.writeFileSync(path.join(dest,'vercel.json'),JSON.stringify(config,null,2));
  fs.writeFileSync(path.join(dest,'.vercelignore'),'.env*\n.git/\nnode_modules/\n');
  if(typeof require(output)!=='function')throw Error('EASE entry point invalid');
  console.log('Standalone gateway',result.outputFiles[0].contents.length,'bytes. Routes',routes.length,'Sources',sources.filter(f=>f.startsWith('api/')));
}
build().catch(e=>{console.error(e.message);process.exitCode=1;});
