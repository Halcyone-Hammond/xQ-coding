const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const data = JSON.parse(read('JUICERS.json'))
const {alias,port,webPort}=JSON.parse(read('local-model.json'))
const image = fs.readFileSync(path.join(__dirname, 'assets/console.png')).toString('base64')
const portraits=Array.from({length:32},(_,i)=>{
  const id=String(i+1).padStart(2,'0')
  return 'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'assets/personas/crt',id+'.webp')).toString('base64')
})
if(new Set(portraits).size!==32)throw Error('Persona portraits must be distinct.')
const css = read('src/console.css').replace('console.png', () => 'data:image/png;base64,' + image)+'\n'+
  read('src/stage.css').replace('cherubs.png',()=> 'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets/cherubs.png')).toString('base64'))
const js = [
  'const JUICERS = ' + JSON.stringify(data),
  'const RICH_BRIEFS = '+JSON.stringify(JSON.parse(read('src/briefs.json'))),
  'const LOCAL_MODEL = '+JSON.stringify({alias,port,webPort}),
  'const DAILY_REFERENCE = '+JSON.stringify(JSON.parse(read('src/daily-reference.json')).spoken),
  'const MARK_REFERENCE = '+JSON.stringify(JSON.parse(read('src/mark-reference.json'))),
  'const personaArt = index => personaImages[index], personaImages = '+JSON.stringify(portraits),
  ...['lines','juice-lines','everyday','macau','chat','scenes','asides','juice','cadence','mobilize','metrics','reading','dispatch','host','evidence','register','development','entertainment','mark','mark-ui','live-take','diction','local-speech','quiet-lines','delivery','show','names','pitch','style','voice','engine','take','opencode','project','key-store','ai-ui','cooking','personas','persona-ui','app'].map(name => read('src/' + name + '.js'))
].join('\n;\n')
new vm.Script(js)
const file = read('src/console.html')
  .replace('/* console.css */', () => css)
  .replace('/* local scripts */', () => js.replace(/<\/script/gi, '<\\/script'))
fs.writeFileSync(path.join(__dirname, 'index.html'), file)
console.log('Built portable index.html (' + (Buffer.byteLength(file) / 1048576).toFixed(2) + ' MiB)')
