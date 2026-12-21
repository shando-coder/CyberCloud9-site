const fs=require('node:fs'),path=require('node:path');
module.exports=function loadPage(kind){
 const dir=path.resolve(__dirname,'..',kind==='ready'?'ready':'demo');
 return fs.readFileSync(path.join(dir,'index.html'),'utf8').replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,(_,src)=>'<script>'+fs.readFileSync(path.resolve(dir,src),'utf8')+'</script>');
};
