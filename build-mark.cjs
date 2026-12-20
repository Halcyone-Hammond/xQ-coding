// Build the portable app and the Codex package from the same files.
const fs=require('node:fs'),path=require('node:path')
const root=__dirname
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const names=['mobilize','metrics','reading','dispatch','host','evidence','register','development','entertainment','mark','grade']
const data=['daily-reference.json','mark-reference.json']
const scripts=path.join(root,'mark-plugin/xqc-mark/scripts')
const libraries=names.map(n=>n+'.js').concat(data)
if(process.argv.includes('--files')){
  const files=libraries.map(n=>'lib/'+n)
  process.stdout.write(JSON.stringify(files.concat('score.cjs').map(n=>'mark-plugin/xqc-mark/scripts/'+n)))
  return
}
fs.mkdirSync(path.join(scripts,'lib'),{recursive:true})
for(const file of libraries){
  fs.copyFileSync(path.join(root,'src',file),path.join(scripts,'lib',file))
}
fs.copyFileSync(path.join(root,'scorer/score.cjs'),path.join(scripts,'score.cjs'))
const lib=[
  'const DAILY_REFERENCE='+JSON.stringify(JSON.parse(read('src/'+data[0])).spoken),
  'const MARK_REFERENCE='+JSON.stringify(JSON.parse(read('src/'+data[1]))),
  ...names.map(n=>read('src/'+n+'.js'))
].join('\n;\n')
const program=lib+'\n;\n'+read('scorer/app.js')
if(/<\/script/i.test(program))throw Error('Unsafe inline script')
const html=read('scorer/template.html').replace('/*STYLE*/',()=>read('scorer/styles.css')).replace('/*PROGRAM*/',()=>program)
fs.writeFileSync(path.join(root,'xQc-Mark.html'),html)
console.log('xQc-Mark.html · '+Buffer.byteLength(html)+' B · '+(names.length+data.length)+' plugin libraries')
