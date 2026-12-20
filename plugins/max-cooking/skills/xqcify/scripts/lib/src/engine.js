// Pure, deterministic rules. Both the browser build and Node tests use JUICERS.json.
function createTranslator(lexicon) {
  const delivery=typeof VoiceMix==='undefined'?require('./delivery'):VoiceMix
  const speech=typeof LocalSpeech==='undefined'?require('./local-speech'):LocalSpeech
  const contexts=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  const perform = typeof stageVoice === 'function' ? stageVoice : require('./voice')
  const show = typeof LiveShow === 'undefined' ? require('./show') : LiveShow
  const { order, defaults, modes, levelRange, proposedTuning: tuning } = lexicon
  const [min, max] = levelRange
  const titles = {
    'swarm-king': 'The Swarm King', 'signal-pirate': 'Signal Pirate',
    auteur: 'The Auteur', inspector: 'The Inspector', host: 'The Host'
  }
  const demo = '走廊里只有三道影子。玩家一停，第三道多走一步。不要出现怪物。'
  const makeRecipe = () => ({
    schemaVersion: 3, lexiconVersion: lexicon.schemaVersion,
    levels: { ...defaults.levels }, mode: defaults.mode, primalRage: defaults.primalRage,
    language: 'EN', seed: 508
  })
  const emptyBrief = () => ({ text: '', fixed: '' })
  const total = levels => order.reduce((n, k) => n + levels[k], 0)
  const over = ({ levels, mode }) => Math.max(0, total(levels) - (modes[mode].pointCap ?? Infinity))
  const matches = (levels, rule) =>
    Object.entries(rule.min || {}).every(([k, n]) => levels[k] >= n) &&
    Object.entries(rule.max || {}).every(([k, n]) => levels[k] <= n)
  const form = levels => tuning.forms.find(rule => matches(levels, rule)).id
  const affixes = levels => order.filter(k => levels[k] === max).map(k => lexicon.attributes[k].levels[max])
  const condition = rule => [
    ...Object.entries(rule.min || {}).map(([k, n]) => k + ' ≥ ' + n),
    ...Object.entries(rule.max || {}).map(([k, n]) => k + ' ≤ ' + n)
  ].join('  ·  ') || '基础形态'
  // Satisfy the target first, then clear only the conflicting, higher-priority triggers.
  function tune(levels, id) {
    const goal = tuning.forms.find(rule => rule.id === id)
    const next = { ...levels }
    for (const [k, n] of Object.entries(goal.min || {})) next[k] = Math.max(n, next[k])
    for (const [k, n] of Object.entries(goal.max || {})) next[k] = Math.min(n, next[k])
    for (const rule of tuning.forms) {
      if (rule === goal) break
      if (!matches(next, rule)) continue
      const key = Object.keys(rule.min).find(k => !(k in (goal.min || {})))
      next[key] = rule.min[key] - 1
    }
    return next
  }

  const sceneLines = [
    [/^走廊里(只有|只要|仅有)(三道|三个|3道|3个)(影子|人影)$/, 'Exactly three shadows in the hallway.'],
    [/^玩家一停[，, ]*(第三道|第三个)(影子|人影)?(多走|再走|晚停)一步$/, 'When the player stops, the third shadow takes one more step.'],
    [/^(不要出现|别出现|没有|不要)怪物$/, 'No monsters.'],
    [/^保留第一张[，, ]*第二张只换灯(光)?[，, ]*别动构图$/, 'Keep the first image. Change only the lighting in the second. Leave the composition alone.']
  ]
  // Translate only whole, recognized requests. Unknown clauses and literal strings stay verbatim.
  const objects = {
    游戏:'game', 小游戏:'mini-game', 平台跳跃游戏:'platformer', 关卡:'level', 恐怖游戏:'horror game', 场景:'scene',
    网站:'website', 网页:'web page', 游戏主页:'game home screen', 冲刺:'dash', 仓库:'repository', 播放器:'media player', 注册页面:'sign-up page', 游戏界面:'game interface', 首页:'home page',
    个人主页:'personal home page', 个人网站:'personal website', 登录页:'login page', 登录页面:'login page',
    落地页:'landing page', 作品集网站:'portfolio website', 控制台:'console', 仪表盘:'dashboard', 界面:'interface',
    按钮:'button', 动画:'animation', 动效:'motion effect', 海报:'poster', 插画:'illustration', 壁纸:'wallpaper',
    图标:'icon', 图片:'image', 标志:'logo', 角色:'character', 猫:'cat', 黑猫:'black cat', 橘猫:'orange cat',
    白猫:'white cat', 小猫:'kitten', 狗:'dog', 小狗:'puppy', 机器人:'robot', 宇航员:'astronaut',
    咖啡馆:'café', 房间:'room', 建筑:'building', 户型图:'floor plan', 平面图:'floor plan',
    故事:'story', 小说:'novel', 短篇小说:'short story', 文章:'article', 剧本:'script', 剧情:'plot', 诗:'poem',
    歌:'song', 歌曲:'song', 旋律:'melody', 配乐:'score', 音效:'sound effect', 节拍:'beat', 视频:'video',
    分镜:'storyboard', 镜头:'shot', 短片:'short film', 开场:'opening', 预告片:'trailer', 标题:'title', 缩略图:'thumbnail',
    软件:'application', 应用:'app', 脚本:'script', 接口:'API', 程序:'program', 函数:'function', 插件:'plugin',
    测试:'test', 单元测试:'unit test', 回归测试:'regression test', 提示词:'prompt', 翻译器:'translator'
  }
  const parts = {
    ...objects, 布局:'layout', 排版:'typography', 灯:'lighting', 灯光:'lighting', 构图:'composition', 背景:'background',
    颜色:'color', 配色:'color palette', 字体:'font', 文字:'text', 比例:'proportions', 风格:'style', 主体:'subject',
    画面:'frame', 音乐:'music', 音量:'volume', 人声:'vocals', 节奏:'rhythm', 对白:'dialogue', 字幕:'subtitles',
    动线:'circulation', 代码:'code', 这段代码:'code here', 功能:'functionality', 逻辑:'logic', 登录问题:'login issue',
    登录错误:'login error', 登录功能:'login functionality', 性能:'performance', 细节:'details', 特效:'effects',
    第一张:'first image', 第二张:'second image', 第三张:'third image', 其他部分:'rest', 其他内容:'rest'
  }
  const adjectives = {
    复古:'retro', 科幻:'sci-fi', 赛博朋克:'cyberpunk', 蒸汽朋克:'steampunk', 像素:'pixel art', 电影:'cinematic',
    极简:'minimalist', 简单:'simple', 简洁:'clean', 可爱:'cute', 恐怖:'scary', 写实:'realistic', 卡通:'cartoon',
    黑白:'black-and-white', 深色:'dark', 暗黑:'dark', 响应式:'responsive', 离线:'offline', 纯前端:'front-end-only',
    红色:'red', 黄色:'yellow', 白色:'white', 蓝色:'blue', 黑色:'black', 绿色:'green', 橙色:'orange', 紫色:'purple'
  }
  const numbers = { 一:1, 两:2, 二:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10 }
  function localClause(input) {
    const s = input.replace(/^(?:请)?(?:帮我|给我)?\s*/, '').trim()
    const action = s.match(/^(制作|做|设计|生成|画|写|创建|开发|添加|加)([一两二三四五六七八九十]|\d+)(?:个|只|张|段|幅|份|首|篇|款|条|间|座|部)\s*(.+)$/u)
    if (action) {
      const [, verb, number, object] = action
      const command = ({ 画:'Draw', 写:'Write', 设计:'Design', 生成:'Generate', 添加:'Add', 加:'Add', 开发:'Build' })[verb] || 'Make'
      const count = numbers[number] ?? Number(number)
      const adj = object.match(/^(.+?)(?:风格|风)?的(.+)$/) || object.match(/^(.+?)(?:风格|风)(.+)$/)
      const code = object.match(/^(JavaScript|Python|JS|Java|Rust|Go|C\+\+|TypeScript|React|Vue|HTML|CSS|SQL|3D|2D)\s*(.+)$/i)
      const known = adj && Object.hasOwn(adjectives,adj[1])
      const item = known ? adj[2] : code ? code[2] : object
      if (!Object.hasOwn(objects,item) || count < 1 || count > 9999) return
      const prefix = known ? adjectives[adj[1]] + ' ' : code ? code[1] + ' ' : ''
      const noun = prefix + objects[item]
      if (count === 1) return command + (/^[aeiou]/i.test(noun) ? ' an ' : ' a ') + noun + '.'
      const plural = /[^aeiou]y$/.test(noun) ? noun.slice(0,-1) + 'ies' : noun + (/(ss|ch|sh|x)$/.test(noun) ? 'es' : 's')
      return command + ' ' + count + ' ' + plural + '.'
    }
    const edit = s.match(/^(保留|保持|别动|不要动|不要改变|不要改|只改|只换|只调整|微调|修复|检查|解释|优化|重构|移除|去掉|删除|不要加|不要添加|不要|不加|禁止添加)(原有的?|原来的?|原本的?)?(.+)$/)
    if (edit && Object.hasOwn(parts,edit[3])) {
      const item = (edit[2] ? 'original ' : '') + parts[edit[3]]
      const verb = edit[1]
      if (/^别动|^不要(动|改)/.test(verb)) return 'Leave the ' + item + ' alone.'
      if (verb.startsWith('只')) return 'Change only the ' + item + '.'
      if (/^(不要加|不要添加|禁止添加|不加)/.test(verb)) return 'Don’t add ' + item + '.'
      if (verb === '不要') return 'No ' + item + '.'
      const op = ({保留:'Keep',保持:'Keep',微调:'Tweak',修复:'Fix',检查:'Check',解释:'Explain',优化:'Optimize',重构:'Refactor'})[verb]
      return (op || 'Remove') + ' the ' + item + '.'
    }
    const color = s.match(/^(?:把|将)?(.+?)(?:改成|换成|改为|设为)(.+色)$/)
    if (color && Object.hasOwn(parts,color[1]) && Object.hasOwn(adjectives,color[2])) {
      return 'Make the ' + parts[color[1]] + ' ' + adjectives[color[2]] + '.'
    }
  }
  function interpret(line) {
    if (!/\p{Script=Han}/u.test(line)) return { text:line, partial:false }
    const value = normalize(line)
    const match = sceneLines.find(([rule]) => rule.test(value))
    if (match) return { text:match[1], partial:false }
    if (/[“”"「」？?`]/.test(line)) return { text:line, partial:true }
    const clauses = value.split(/[，,]\s*/u).map(localClause)
    return clauses.every(Boolean) ? { text:clauses.join(' '), partial:false } : { text:line, partial:true }
  }
  const invert=dict=>new Map(Object.entries(dict).reverse().map(([zh,en])=>[en.toLowerCase(),zh]))
  const nouns=invert(parts),adjZh=invert(adjectives)
  function localize(line,language){
    if(delivery.structured.test(line)||delivery.fixed.test(line))return {text:line,partial:false}
    return speech.convert(line,language,value=>{
      if(language==='EN'){
        const tr=interpret(value)
        if(!tr.partial)return tr.text
        return
      }
      const clean=value.trim().replace(/[.!]$/,'').toLowerCase().replace(/^please /,'')
      const m=clean.match(/^(make|design|draw|build|create|write|add|fix|check|keep|leave|change only|remove|optimize|explain|refactor) (?:me )?(?:(a|an|the) )?(.+)$/)
      if(!m)return
      const verb={make:'做',design:'设计',draw:'画',build:'搭建',create:'做',write:'写',add:'加',fix:'修复',check:'检查',keep:'保留','change only':'只改',remove:'去掉',optimize:'优化',explain:'解释',refactor:'重构'}
      let noun=m[3],prefix=''
      if(m[1]==='leave'&&noun.endsWith(' alone')&&nouns.has(noun.slice(0,-6)))return '别动'+nouns.get(noun.slice(0,-6))+'。'
      if(!verb[m[1]])return
      if(!nouns.has(noun)){
        const modifier=[...adjZh.keys()].find(a=>noun.startsWith(a+' ')&&nouns.has(noun.slice(a.length+1)))
        if(!modifier)return
        noun=noun.slice(modifier.length+1)
        prefix=adjZh.get(modifier)+'的'
      }
      const target=nouns.get(noun)
      const measure=/游戏|应用|软件|程序/.test(target)?'款':/图|海报|壁纸/.test(target)?'张':
        /小说|文章/.test(target)?'篇':/视频|代码|配乐|动画|旋律/.test(target)?'段':
        /短片|电影|剧本/.test(target)?'部':/歌|诗/.test(target)?'首':/猫|狗/.test(target)?'只':'个'
      const action=m[1]==='build'&&!/网站|网页|界面|平台|系统/.test(target)?'做':verb[m[1]]
      return action+(m[2]&&m[2]!=='the'?'一'+measure:'')+prefix+target+'。'
    })
  }
  const normalize = s => s.replace(/[。.!！\s]+$/u, '')
  const quotes = /“[^”]*”|「[^」]*」|"[^"\n]*"|`[^`]*`|‘[^’]*’/gu
  const reporting = /有人(?:跟我说|对我说|说|建议|提议|让我)|听说|(?:朋友|弹幕|观众|指挥哥|chat)\s*(?:说|让|建议|要求|提议|喊|[:：])|\b(?:someone|a viewer|a backseater|they|chat)\s+(?:told|said|says|wants|suggests?|recommended|asked)/i
  const protection = /不[要许能准动改装加碰行做]|别|勿|禁止|保留|留着|原样|只[改调换动能要]|仅|必须|保持|固定|不变|不能|维持|不动|不许|不要|毫秒|至少|至多|\b(?:keep|only|don['’]?t|must|never|leave|without|no|exactly|unchanged)\b/i
  const paused = /先别|先不|只(?:要)?(?:解释|分析|讨论|问|想|看原因)|暂不|先停|暂停(?:执行|项目|开发)|别动手|不许执行|不要(?:动手|实施|执行)|^(?:暂停|停下|停工|stop|pause|hold off)$|don['’]?t (?:start|implement|execute|build|install|touch)|no implementation|(?:just|only) (?:explain|analy[sz]e|discuss|diagnose)|hold off/i
  const asking = /[?？]|能不能|怎么|如何|为什么|告诉我|请教|想知道|解释|分析|能否|是否|哪[个种里]|讲讲|^请问|\b(?:explain|analy[sz]e|how|why|what if|walk me through|tell me)\b/i
  // A user's audience can have a question of its own. Only mask the
  // subordinate question word for classification, never alter the brief.
  function mainClause(line){
    if(!/^(?:please )?(?:(?:make|design|build|write|create|draw|give me)\b|(?:请|帮我|我想|我要)?(?:做|写|设计|创建|开发|制作|画))/i.test(line.trim()))return line
    return line.replace(/(\b(?:who|that|which)\s+(?:(?:always|sometimes|often|never|can['’]t|cannot|can|don['’]t|doesn['’]t)\s+){0,2}(?:forget|remember|wonder|know|show|tell|explain|understand|learn|track)s?\s+)(?:why|how)\b/gi,'$1')
      .replace(/((?:忘记|忘了|想不起|不知道|记不住|想不起来|不明白)(?:自己)?)(?:为什么|怎么|如何)/g,'$1')
  }
  const objectId = /第[\d一二三四五六七八九十百]+(?:张|个|版|幅|段|句|镜|条|项|道|首|种|组)|\b(?:first|second|third|fourth|last)\s+(?:one|image|picture|version|shot|scene|line|paragraph)\b|\b(?:image|shot|version|scene|item|picture)\s+(?:\d+|one|two|three|[A-Z])\b/i
  const detail = /构图|灯光?|颜色|背景|文字|标题|人物|姿势|表情|布局|字体|音效|配色|比例|轮廓|镜头|光线|节奏|亮度|椅子|\b(?:lighting|light|background|text|composition|color|size|font|title|layout|timing|chair)\b/i
  const correction = /^(?:等一下|等等|慢着|不对|改口|更正|其实|算了|还是|wait\b|actually\b|hold on\b|no wait\b|instead\b|on second thought\b|correction\b)/i
  const adoption = /(?:就按|我(?:决定|同意|采纳|打算用|要用)|确认用|那就用|^请用|^用\s*\w+|let['’]s use|^use |i agree|i decided|go ahead with)/i
  const actionRules = [
    ['explore',/想想看|随便提|头脑风暴|探索|先聊|想点子|brainstorm|brainstorming|just ideas|explore/i],
    ['reassign',/换(?:个|掉)?(?:人|负责人|团队)|另找人|交给别人|\b(?:reassign|replace the lead|someone else takes? over)\b/i],
    ['progress',/进展|进度|做到哪|催一催|progress|status update|where are we/i],
    ['compare',/对比|比较|哪个好|选哪|\bcompare\b|\bvs\.?\s|which (?:one|is)/i],
    ['quote',/报价|报个价|报一下价|多少钱|price quote|give me (?:a |an )?(?:quote|estimate)/i],
    ['ask',asking],
    ['review',/点评|评审|评价|评一评|打分|给.*反馈|\b(?:review|critique)\b|(?:^|，)\s*(?:please )?rate\b/i],
    ['edit',/修复|修好|改成|修改|改善|改进|调一下|提速|重做|只[换调改]|调灯|换灯|调整|别动|保留|优化|删除|换成|微调|重构|添加|\b(?:keep|fix|change|edit|adjust|redo|refactor|remove|add|improve|optimi[sz]e|repair|speed up|reduce|update)\b/i],
    ['create',/(?:剪|拍|剪辑|拍摄)(?:出|一|个|部|成)|\b(?:cut|turn)\b[^.!?]{0,100}\binto (?:a )?(?:movie|film|vlog)\b|想做|我要|帮我做|给我做|写个|做个|编写|画个|要做|(?:做|建|写|画)(?:一|个|出|张|份)|设计|创建|开发|制作|生成|\b(?:make|create|build|write|design|draw|i need|i want|give me)\b/i]
  ]
  const fields = [
    ['software',/播放器|翻译器|生成器|程序|代码|脚本|软件|插件|调试|修复|bug|web player|media player|generator|translator|debug|\b(?:app|api|code|plugin)\b/i],
    ['web',/主页|网站|网页|页面|界面|首页|web ?page|website|home ?page|landing page|\bui\b/i],
    ['game',/游戏|走廊.*影|宝箱|玩家|关卡|冲刺|侠盗猎车|俠盜獵車|game|player|chest|shadow|level design|\b(?:gta\d*|grand theft auto)\b/i],
    ['image',/第.+张|构图|图像|插画|图片|海报|画面|灯光|\b(?:image|poster|picture|lighting|illustration)s?\b/i],
    ['music',/音乐|配乐|音效|节拍|歌曲|music|audio|sound|beat/i],
    ['architecture',/动线|建筑|户型|客厅|楼梯|house|floor plan|architect/i],
    ['film',/镜头|分镜|短片|电影|電影|动画片|动画短片|卡通片|\b(?:movies?|films?|cinema|shots?|storyboard|travelogue|vlog|cartoons?|animations?|animated shorts?)\b/i],
    ['video',/视频|剪辑|缩略图|video|thumbnail|youtube/i],
    ['writing',/小说|写作|故事|文章|剧本|story|novel|essay/i]
  ]
  const languageOf = (p, brief=p.brief) => {
    const s = brief.text.replace(quotes,'')
    const directive = [...s.matchAll(/(?:用|只要|输出|写成|译成|请以|改成)\s*(中英混合|中文|英文|英语)|(?:write|respond|answer|output|reply|translate)(?: it)? (?:in|to) (english|chinese|mixed)|\b(english|chinese) only/ig)].at(-1)
    const name = directive?.slice(1).find(Boolean)
    return !name || /混合|mixed/i.test(name) ? (p.language==='EN'?'EN':'ZH') : /中文|chinese/i.test(name) ? 'ZH' : 'EN'
  }

  // Keep offsets and literal evidence. An ellipsis inside a quoted example is not a revision.
  function segments(text) {
    // A quoted sentence can end a reported remark with the period inside
    // the closing quote. Split *after* that quote and keep the literal intact.
    const mask = contexts.mask(text).split('')
    for (const m of text.matchAll(/[.!?。！？]["”」'](?=\s+(?:please |[A-Z])|(?:请|改|帮我|我想|优化|修复))/g)) {
      if (mask[m.index+1]===' ' && mask[m.index]===' ') mask[m.index+1]='!'
    }
    const rows = []
    let start = 0
    const take = (end, next) => {
      const value = text.slice(start,end).trim()
      if (value) rows.push({text:value,start:start+text.slice(start,end).indexOf(value)})
      start = next
    }
    for (const m of mask.join('').matchAll(/[，,。！？?!；;\n]+|…+|\.{2,}|(?<!\d)\.(?=\s|$)|\.(?=\s|$)/g)) {
      take(m.index + (/[!?？]/.test(m[0]) ? m[0].trim().length : 0), m.index+m[0].length)
    }
    take(text.length,text.length)
    return rows
  }

  // Capture the moment that can actually be tried, rather than guessing from a genre alone.
  function moment(mine) {
    for (const row of mine) {
      const s=contexts.mask(row.text)
      if(contexts.constrained(row.text)) continue
      const input=s.match(/(?:按下|按住|点击|点一下|松开|按|点|拖动|滑动|轻触)\s*([A-Za-z0-9_.+-]+|[\p{Script=Han}]{1,8}?(?:按钮|键|开关))|(?:press|click|hold|release|tap) (?:the )?([A-Za-z0-9_.+-]+(?: (?:key|button))?)/iu)
      if (input) return {type:'input',action:input[0],subject:input[1]||input[2]}
    }
    return null
  }

  function analyze(brief) {
    const text = brief.text.trim()
    const rows = segments(text)
    let revise = false, previous = '', speech = false
    for (const row of rows) {
      const s = contexts.mask(row.text).trim()
      row.source = !s && row.text.trim() ? 'quoted' : reporting.test(s) || (speech && /^(?:删除|安装|换模型|delete|install|switch model)/i.test(s)) ? 'reported'
        : /^(?:比如|例如|举个例|for example|say I)/i.test(s) ? 'example'
        : /^(?:假设|如果|假如|what if|suppose|imagine)/i.test(s) ? 'hypothesis'
        : /^(?:旧稿|原来写的|old draft)/i.test(s) ? 'quoted'
        : adoption.test(s) ? 'adopted' : 'self'
      speech = row.source === 'reported' && /[，,]/.test(text[row.start + row.text.length] || '')
      if (!['self','adopted'].includes(row.source)) continue
      if (correction.test(s)) revise = true
      if (/^(?:等一下|等等|慢着|不对|改口|更正|其实|算了|wait|actually|hold on|instead|no wait)$/i.test(s)) {
        row.cue = true
        continue
      }
      const id = s.match(objectId)?.[0]?.toLowerCase()
      const part = s.match(detail)?.[0]?.toLowerCase()
      row.object = id || (revise || (part && /^(?:只|仅|only)/i.test(s)) ? previous : '')
      row.part = part || ''
      if (id) previous = id
      if (row.object && (revise || /(?:改成|改为|换成|instead)/i.test(s))) {
        for (const earlier of rows) {
          if (earlier === row) break
          if (earlier.object !== row.object || earlier.dismissed) continue
          if (earlier.part === row.part || !earlier.part || /重做|全部|redo|start over/i.test(s)) {
            earlier.dismissed = true
          }
        }
      }
      revise = false
    }
    const active = rows.filter(r=>!r.dismissed && !r.cue)
    const mine = active.filter(r=>r.source === 'self' || r.source === 'adopted')
    const direct = mine.map(r=>contexts.mask(r.text)).join('，')
    const requests=mine.filter(r=>!contexts.constrained(r.text))
    const intent=(requests.length?requests:mine).map(r=>contexts.mask(r.text)).join('，')
    const reported = active.filter(r=>r.source==='reported').map(r=>({speaker:/chat|弹幕|观众/i.test(r.text)?'chat':'other',text:r.text}))
    const locked = mine.filter(r=>protection.test(r.text) || paused.test(r.text)).map(r=>r.text)
    if (brief.fixed?.trim()) locked.push(brief.fixed.trim())
    const toolsIn=s=>s.match(/\b(?:Meshy|Blender|Unity|Unreal|Claude|Opus|Godot|GitHub|OpenCode)\b/ig) || []
    const adoptedTools = mine.filter(r=>r.source==='adopted').flatMap(r=>{
      const named=toolsIn(r.text)
      if (named.length || !/采纳|就按|i agree|go ahead with/i.test(r.text)) return named
      const preceding=active.slice(0,active.indexOf(r)).findLast(v=>v.source==='reported')
      return preceding ? toolsIn(preceding.text) : []
    })
    const target = mine.find(r=>asking.test(mainClause(contexts.mask(r.text))))?.text.replace(/^(?:那么|那|所以|请问)/,'').replace(/[?？]$/,'')
    const hold = mine.some(r=>paused.test(r.text)) || paused.test(brief.fixed || '')
    const principal=(requests.length?requests:mine).map(r=>mainClause(contexts.mask(r.text))).join('，')
    const acts = actionRules.filter(([key,re])=>re.test(key==='ask'?principal:intent)).map(([key])=>key)
    if (hold) acts.push('pause')
    let act = acts[0] || 'open'
    if (hold && ['edit','create','open'].includes(act)) act='pause'
    const mesh = /网格.*游戏|mesh.*(?:game|engine)/i.test(intent)
    const domain = mesh ? 'game' : fields.find(([,re])=>re.test(intent))?.[0] || 'general'
    const unknown = mesh && act==='ask' ? [...(!/Unity|Unreal|Godot|UE[45]/i.test(direct)?['引擎']:[]),'导入方式'] : []
    // Specific performances are opt-in by meaning. Keep unmatched material outside them intact.
    const scene = /(?:xqc|xq).{0,20}(?:(?:word|prompt) generator|(?:词汇|提示词|文字)生成器)/i.test(intent) ? 'generator'
      : /(?:第三道|第三个|third).*?(?:一步|step)/i.test(direct) && /影|shadow/i.test(direct) ? 'hall'
      : /第二张|second (?:image|picture)|picture (?:2|two)/i.test(direct) && /灯|light/i.test(direct) ? 'light'
      : act==='ask' && /meshy/i.test(text) && mesh ? 'mesh'
      : /(?:网页)?播放器|(?:web|media|video) player/i.test(intent) && /暂停|继续|pause|resume/i.test(intent) ? 'resume'
      : /面包店|bakery/i.test(intent) && /可颂|croissant/i.test(intent) ? 'bakery'
      : /宝箱|chest/i.test(intent) && /稀有|rare/i.test(intent) ? 'chest'
      : /冲刺|\bdash\b/i.test(intent) && /手感|更快|迅速|跟手|延迟|利落|snapp|responsive|fast|lag/i.test(intent) ? 'dash'
      : act==='ask' && /插件|plugin/i.test(intent) ? 'plugin'
      : /login bug|登录问题|登录错误/i.test(intent) && act==='edit' ? 'login'
      : 'open'
    if (act==='open' && scene==='hall' && !hold) { act='create'; acts.push(act) }
    const revised = rows.some(r=>r.dismissed)
    const effective = revised ? active.map(r=> (r.object && !objectId.test(r.text) ? r.object+' ' : '')+r.text).join('，') : text
    const limitsOnly=mine.length>0 && requests.length===0
    const rally = !hold && !limitsOnly && ['create','edit'].includes(act) && !/(?:不要|别|禁止|不用|不许).{0,8}(?:动员|swarm|分工|叫人|组队)|(?:no|without|don['’]?t|do not) (?:any )?(?:swarm|team|delegat|rally|subagent)|只解释|只提问|只讨论/i.test(direct+' '+(brief.fixed||''))
    const situation=contexts.detect(active)
    return {act,acts,domain,situation,limitsOnly,target:target || mine[0]?.text || '',reported,locked,unknown,adoptedTools,
      evidence:rows,effective,scene,observation:moment(mine),rally,hold,literal:text.match(quotes)||[]}
  }
  function chooser(seed) {
    // Mix the full channel key into the seed, then avalanche before mapping to a phrase.
    return (channel, ...items) => {
      let h = seed ^ 0x811c9dc5
      for (const ch of channel) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193)
      h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
      h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
      return items[Math.floor(((h ^ (h >>> 16)) >>> 0) / 4294967296 * items.length)]
    }
  }

  const profanity = /\b(?:motherfucker\w*|fuck\w*|shit\w*|bullshit|bitch\w*|cunt\w*)\b|操你|他妈的|傻逼/gi
  const unsafe = value=>Boolean(value.match(profanity))
  function emphasis(piece,on,brief) {
    // Only isolated, unquoted interjections in a generated paragraph are reversible.
    if (/["“‘「»«`]|Audio Ducking/i.test(piece) || brief.text.includes(piece) || brief.fixed?.includes(piece)) return piece
    return piece.replace(/\b(?:THE (?:DUCKING )?POINT|WHAT THE (?:DUCKING )?HECK|ONE MORE (?:DUCKING )?STEP)\b/g,
      x=>brief.text.includes(x) || brief.fixed?.includes(x) ? x :
        on ? x.replace(/(?<!DUCKING )(?=POINT|HECK|STEP)/,'DUCKING ') : x.replace('DUCKING ',''))
  }
  function plan(p,brief=p.brief,info=analyze(brief)) {
    const script=show.plan({...p,brief},info,languageOf(p,brief))
    if(script){
      const subject=brief.text+' '+(brief.fixed||'')
      // Opt-in replay of the published v0.20 listening samples. New
      // drafts and ordinary MC3 recipes always use the current delivery.
      script.mix={...p.levels,archived:p.replayVersion==='0.20',
        guard:info.hold || info.limitsOnly || !!info.reported.length || !!brief.fixed?.trim() ||
          delivery.fixed.test(subject) || delivery.structured.test(subject) || info.evidence.some(x=>x.dismissed) ||
          !['create','edit','open'].includes(info.act),
        color:/\b(?:great|good|awesome|spectacular|epic|cinematic|amazing|cool)\b|精彩|厉害|震撼|史诗|电影感|酷炫/i.test(info.effective)}
      if(p.levels.J<=(script.mix.archived?4:5))script.mic=''
    }
    if(script && info.domain==='film' && p.levels.C>=7 && p.levels.I>=5 && p.levels.E>=5 &&
      !script.one && !script.protected && info.scene==='open' && !info.situation && info.act==='create' &&
      !info.locked.length && !brief.fixed?.trim() && !Object.keys(p.locks||{}).length &&
      !/\b(?:no|without|only|avoid|verbatim|exactly|do not|don't)\b|不要|禁止|不许|只要/i.test(info.effective)){
      const frames={
        7:[['Start in so close I can barely see what moved.','开头贴近点，我差点看不清是什么动了。'],['Now pull back. I want to see how far that one little move travels.','现在拉远，让我看看就这么一下能传多远。']],
        8:[['Line two things up so I swear I’m looking at one shape.','把两样东西对齐，让我以为眼前只有一个轮廓。'],['Move just the front one. Wait, that was TWO things?','只动前面那个。等会儿，刚才那是俩？']],
        9:[['Take the smallest thing that moves and cut to the biggest thing moving exactly like it.','找个最小的动作，一切，最大的东西居然也在这么动。'],['Bring me right back to the tiny one on the same beat.','踩着同一拍给我切回最小的那个。']],
        10:[['Show me what happens first. Let me hear it before I find out why.','先让我看见结果，听清那一声，先别告诉我为什么。'],['Go back to just before it happened. On that same sound, show me what set it off.','切回事情发生之前，同一声再响起来，我才看清是谁干的。']]
      }
      script.frames=frames[p.levels.C]
    }
    if (script && info.situation && ['open','login'].includes(info.scene) && !info.hold && !info.reported.length && p.levels.I>1 && script.count) {
      script.context={...info.situation,beats:contexts.words(info.situation,script.english)}
      if ((script.english && !/\p{Script=Han}/u.test(info.situation.focus)) || !script.english) script.topic=info.situation.focus
    }
    if (script?.english && /\p{Script=Han}/u.test(script.topic)) {
      const translated=interpret(script.topic)
      const names={hall:'the third shadow',light:'the light in the second image',generator:'the generator',
        mesh:'the mesh',resume:'resume',bakery:'the croissant',chest:'the rare chest',login:'the login bug',dash:'the dash'}
      script.topic=translated.partial?(names[info.scene]||'that last part'):translated.text.replace(/\.$/,'')
    }
    return script
  }
  function compile(p,brief=p.brief,variation=0,selected=[]) {
    if (p.levels.S===0) return null
    const language = languageOf(p,brief)
    let render
    if(delivery.preserve(p.levels)){
      const info=analyze(brief)
      const protectedSource=delivery.fixed.test(brief.text+' '+(brief.fixed||'')) || Object.keys(p.locks||{}).length
      const tr=protectedSource?{text:brief.text}:localize(brief.text,language)
      render=delivery.deliver(p,{...brief,text:tr.text},language,show.random,variation,selected,info)
      if(tr.partial)render.notice='词库未收录部分表达，已保留原句。'
      else if(tr.text!==brief.text)render.notice='已使用双语词库翻译。'
    }else{
      const info=analyze(brief)
      const script=plan(p,brief,info)
      script.variation=variation
      render=perform({p,brief,info,language,pick:chooser(p.seed),localize,script,show})
    }
    render.body = render.body.replace(profanity,language==='EN'?'freaking':'真是')
    const clean = render.body.replaceAll('\uE020','')
    const duck = render.body.replaceAll('\uE020','DUCKING ')
    const text = p.primalRage ? duck : clean
    return { text,clean,duck,language,line:text.split(/[。\n]|(?<=[!?.])\s/)[0].slice(0,85),notice:render.notice || '' }
  }
  return { order, titles, demo, makeRecipe, emptyBrief, total, over, form, affixes, condition, tune,
    analyze, compile, plan, languageOf, unsafe, emphasis,delivery,localize }
}
if (typeof module !== 'undefined') module.exports = createTranslator
