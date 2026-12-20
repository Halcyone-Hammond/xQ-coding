// Hand-paired whole utterances. Match the complete brief first so a
// word with multiple meanings is read in the intended scene.
const LocalSpeech=(()=>{
  const pairs=[
    ['Exactly three shadows in the hallway. When the player stops, the third shadow takes one more step. No monsters.','走廊里只有三道影子。玩家一停，第三道多走一步。不要出现怪物。'],
    ['Keep the first image. Redo the second… wait, just change the lighting in the second one. Leave the chair alone.','第一张留着，第二张重做……等等，第二张只换灯，椅子别动。'],
    ['Fix the login bug. Keep the existing API. Add one regression test.','修复登录错误。保留现有 API。加一个回归测试。'],
    ['I need a xQc word generator.','给我做个 xQc 词汇生成器。'],
    ['Someone suggested Meshy. How do I get the mesh into the game? Hold off on installing any plugins.','有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。'],
    ['Make a bakery homepage. I want the croissant in the hero image to feel close enough to touch.','做一个面包店主页，主图要让人觉得可颂触手可及。'],
    ['Design the opening shot for a rare chest. No captions. Other players should recognize it from far away.','设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。'],
    ['Fix the media player restarting from the beginning on resume.','修复播放器暂停后继续会从头播放的问题。'],
    ['Make my dash feel snappier.','让冲刺的手感再利落一点。'],
    ['I wanna make a movie of my China trip, Macau only.','我想把这趟中国之行剪成一部电影，只剪澳门这一段。'],
    ['Make a racing game where the only button is the brake.','做一款赛车游戏，唯一的按键就是刹车。'],
    ['I want a horror short set in a laundromat. No monsters.','我想拍一部发生在自助洗衣店的恐怖短片。别出现怪物。'],
    ['Design a mug that makes my cheap tea feel expensive.','设计个马克杯，让我这便宜茶也能喝出点身价。'],
    ['Make a weather app for someone who never looks out the window.','给一个从来不往窗外看的人做个天气应用。'],
    ['Make a voice recorder for people who forget why they walked into a room.','给那种一进屋就忘了自己来干吗的人做个录音机。'],
    ['Build a focus timer that works offline.','做个离线也能用的专注计时器。'],
    ['Use 25 minutes for work and 5 minutes for a break.','专注 25 分钟，休息 5 分钟。'],
    ['Put Start, Pause and Reset under the countdown.','把「开始」「暂停」「重置」放在倒计时下方。'],
    ['Keep the current session after a refresh.','刷新页面后，当前这轮计时要接得上。'],
    ['No accounts, analytics or notifications.','不要账号、数据分析或通知。'],
    ['Cut a 45-second trailer from my rainy-day street footage.','用我下雨天拍的街景剪一支 45 秒的预告片。'],
    ['Open on the empty bus stop and hold it for 3 seconds.','开场给空荡荡的公交站一个 3 秒的镜头。'],
    ['Match the doors closing to the snare hit.','车门合上的那一下，正好卡在军鼓的鼓点上。'],
    ['End on the same empty bench with only the sound of rain.','结尾回到原来那张空长椅，声音只留雨声。'],
    ['No voice-over or extra footage.','不要旁白，也别添新素材。'],
    ['Arrange a pop ballad in A minor at 88 BPM.','用 A 小调给一首流行抒情歌编曲，速度定在 88 BPM。'],
    ['Leave the first verse to piano and voice.','第一段主歌只留钢琴和人声。'],
    ['Let the singer hold the last note of the bridge for two bars.','让歌手把桥段最后一个音唱足两个小节。'],
    ['Drop every instrument on the first beat of the final chorus.','最后一遍副歌的第一拍，所有乐器一起收声。'],
    ['Keep the existing lyrics exactly as written.','原有歌词一个字都别改。'],
    ['Design a double-sided A4 menu for a café.','设计一份 A4 双面的咖啡店菜单。'],
    ['Put just six coffees on the front, with three desserts and allergen information on the back.','正面只放六款咖啡，背面放三款甜品和过敏原说明。'],
    ['Keep the brand name 「桥下」 and all the original prices.','保留品牌名「桥下」和全部原价。'],
    ['Use ivory paper and dark brown type, leaving 12 mm of white space at the bottom.','用米白纸、深棕字，页脚留 12 毫米空白。'],
    ['No photos or QR codes.','不要照片，也不要二维码。'],
    ['Fix the cart submitting duplicate orders on a weak connection.','修复购物车在弱网下重复提交订单的问题。'],
    ['Two quick taps on 「结算」 must still place just one order.','连续点击两次「结算」时只能生成一笔订单。'],
    ['Let people retry a failed payment.','付款失败后允许重试。'],
    ['Keep the current API and database schema.','保留现有 API 和数据库结构。'],
    ['Add a regression test that reliably reproduces the issue and leave the login flow alone.','补一个能稳定复现问题的回归测试，不要改登录流程。'],
    ['Make a racing game where the only button is the brake.','做一款赛车游戏，只能踩刹车。'],
    ['Make me an epic gambling cartoon.','给我做一部史诗级的赌博题材动画片。'],
    ['Make the elevator faster.','让电梯再快点。'],['Make the button bigger.','把按钮放大一点。'],
    ['I want a movie about my trip to Macau.','我想把澳门之旅拍成一部电影。'],
    ['Make a short film with an explosion.','拍一部有爆炸场面的短片。'],
    ['Make a film with a symmetrical corridor.','拍一部有对称长廊的电影。'],
    ['Make a trailer with a countdown.','剪一支带倒计时的预告片。'],
    ['Make a video of a martial arts punch.','拍一段武术出拳的视频。'],
    ['Make a film with a rooftop chase.','拍一部有屋顶追逐戏的电影。'],
    ['Write a song with a pop chorus.','写一首带流行副歌的歌。'],
    ['Make a song with a high note.','做一首带高音的歌。'],
    ['Make the transition smoother.','让转场更丝滑一点。'],
    ['Make the camera follow the player.','让镜头跟着玩家走。'],
    ['Fix the frame drops.','修复掉帧问题。'],
    ['Fix the save button that disappears on hover.','修复鼠标一放上去就消失的保存按钮。'],
    ['Fix the login bug.','修复登录错误。'],['Keep the existing API.','保留现有 API。'],
    ['Add one regression test.','加一个回归测试。'],['No monsters.','别出现怪物。'],
    ['Keep the first image.','保留第一张。'],['Use the same colors.','沿用原来的配色。'],
    ['Fix the search box.','修复搜索框。'],['Return only one result.','只返回一个结果。'],
    ['Make a game.','做一个游戏。'],['Make an app.','做一个应用。'],
    ['Make a website.','做一个网站。'],['Make a movie.','拍一部电影。'],
    ['Make GTA 7.','做个 GTA 7。'],['Make a horror game.','做一款恐怖游戏。'],
    ['Write a short story.','写一篇短篇小说。'],['Make a garden.','做一个花园。']
  ]
  const key=s=>s.trim().replace(/[。.!！]$/,'').replace(/[ \t]+/g,' ')
  const maps=[new Map(),new Map()]
  for(const pair of pairs)for(const i of [0,1])if(!maps[i].has(key(pair[i])))maps[i].set(key(pair[i]),pair[1-i])
  function convert(text,language,translate){
    const en=language==='EN',lookup=maps[en?1:0]
    if(lookup.has(key(text)))return {text:lookup.get(key(text)),partial:false}
    const han=/\p{Script=Han}/u
    const outside=text.replace(/“[^”]*”|"[^"\n]*"|「[^」]*」|\x60[^\x60]*\x60/g,'')
    if(en?!han.test(outside):han.test(outside)||!/[a-z]{2}/i.test(outside))return {text,partial:false}
    // Split outside literal strings and decimals. Unrecognized clauses
    // remain verbatim, including punctuation and code identifiers.
    const mask=text.replace(/“[^”]*”|"[^"\n]*"|「[^」]*」|\x60[^\x60]*\x60/g,x=>' '.repeat(x.length))
    let from=0,partial=false,changed=false
    const out=[]
    for(const m of mask.matchAll(/[。？！!?]+|[.]+(?=\s|$)|\n+|$/gu)){
      const end=m.index+m[0].length
      const piece=text.slice(from,end),value=piece.trim()
      from=end
      if(value){
        const fixed=lookup.get(key(value)) || translate?.(value,language)
        if(fixed){changed=true;out.push(fixed)}
        else {partial=true;out.push(value)}
      }
      if(m[0].includes('\n'))out.push(m[0])
    }
    return {text:changed?out.join(en?' ':'').replace(/ *\n */g,'\n'):text,partial}
  }
  return {convert,pairs}
})()
if(typeof module!=='undefined')module.exports=LocalSpeech
