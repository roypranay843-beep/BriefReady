const http=require('node:http'),fs=require('node:fs')
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/classifier.js':'classifier.js','/review.js':'review.js'}
http.createServer((req,res)=>{
 const file=files[req.url]
 if(typeof file!=='string'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html'})[file.split('.').pop()]+'; charset=utf-8')
 res.end(fs.readFileSync(__dirname+'/dist/'+file))
}).listen(8715,'127.0.0.1',()=>console.log('http://127.0.0.1:8715/'))
