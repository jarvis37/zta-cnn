import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
for (const page of ['demo','hardware','design','results','checker','quantization','present']) {
  mkdirSync('dist/'+page,{recursive:true})
  copyFileSync('dist/index.html','dist/'+page+'/index.html')
}
copyFileSync('dist/index.html','dist/404.html')
writeFileSync('dist/.nojekyll','')
