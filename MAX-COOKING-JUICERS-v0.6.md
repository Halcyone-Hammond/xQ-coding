# MAX COOKING　/　J.U.I.C.E.R.S.

**Codex 开发规格 · v0.6 · 2026-12-16**  
*You do your job. I’ll do my job.*

把用户的一句话翻译成**一条能直接发给另一个 AI 的、带有 xQc 直播感的 Prompt**。允许分段。全篇只有创作者一个人在说话。读者能听出他刚想到了什么、被哪句话打断、为什么改口，最后也知道他要自己做什么。

## 01　先跑通这一条

原输入来自导出样本 881801。以下为原创改写。原样本未附完整参数，复测建议用 J9 U4 I7 C6 E8 R9 S8，Ducking 开，英文。

> I need a xQc word generator.

**用户复制到剪贴板的全部内容**

> Yo, yo, yo, listen. I need you to make me an xQc word generator. I type in a word, right, and it gives me a… uhhh… chat, give me a word. Literally anything.
>
> Door? Who said door? That’s the most dog— wait. Actually, that’s perfect. I type in “make the door open faster.” Okay? What does your thing give me back?
>
> Some guy in my chat goes, “Just put CHAT in front of it and make it all caps.” Okay, let’s do it. CHAT. MAKE THE DOOR OPEN FASTER.
>
> Brother. I own a keyboard.
>
> Look, look, look. I’m the guy in the game. I press E. He puts his little hand on the handle, turns it halfway, stops, gives the door a second to, uh, present its side of the argument. Dude, mentally I’m in the kitchen. I’ve got the bread out, I’ve sliced the tomato, I’m putting the little diagonal cut in my sandwich. My guy’s STILL IN THE DUCKING HALLWAY.
>
> See, now I can tell you what I want. The instant I press E, that handle MOVES. Let me walk through while he finishes the fancy, expensive, beautifully motion-captured wrist thing. You understand what I’m saying?
>
> Wait, somebody goes, “Just paste what you said in the box.” Yeah, paste the— in WHICH box?
>
> Okay. Lock it in. Build me the generator. Swarm it if it helps, you figure that part out. Say the input’s on the left. I give it five words. On the right I get that whole rant back as one prompt I can send straight to another AI.
>
> If I have to type the sandwich on the left, I’M THE DUCKING GENERATOR.

**实现时听这三个转折。** “Door” 起初像个烂例子，转眼成了测试题。主播照读 Chat 的答案，听出它只值一个大写键。到最后「哪个框」才让三明治从时间差的比喻变成了对产品的要求。门、按键、三明治是举例，接收者要做的是文字生成器，演示中的左右方位也不构成界面布局要求。

## 02　这版删什么，留下什么

- 主屏只保留一个 INPUT、JUICERS、PRIMAL RAGE、COOK 和一个 OUTPUT。可重抽、锁段编辑、撤销、复制、下载。屏幕、剪贴板、TXT 使用同一份已编辑正文，保留自然段。一次 COOK 只显示一个答案。
- 删除「表演 / 执行 / 岗位」切页、对应的多份返回值、多份复制与打包导出。移除 Execution、Swarm Briefs 和「其实这个 Prompt 也行」备选稿。用户无需选择模型专用格式。下游 AI 自行决定实现方法、工具与 subagent 分配。
- 「评审」「软件」等只供程序理解语境。无须用户填写分类表。生成器只翻译，不替接收者完成任务。输入要一份报价时，生成请对方报价的 Prompt，不能凭空提供金额。
- Chat 以主播转述、试读和回应出现。正文不出现 SIM CHAT、编号、角色标签、舞台指示、开场说明、JSON、摘要或片尾制作清单。若需说明场外声音为虚构，在界面帮助中标注，绝不把真实用户的陈述改成虚构弹幕。
- 以本文覆盖旧版多稿逻辑。同目录 `JUICERS.json` 继续提供称号、默认值和形态。旧配置里的 `swarmCardCountByLevel` 必须忽略，S 的中文提示改为「动员力度」，旧 `primalRage.scope = performance` 兼容映射到唯一正文。不要为兼容旧数据恢复被移除的入口。

## 03　识别究竟识别什么

先判断「这句话希望接收者做什么」，再判断所属领域。对每一段标明说话来源与适用对象。同一句话允许多个动作。识别结果是临时的事实和约束，仅帮助写作。正文无需解释分类，也无需返回模型的推理记录。

| 要识别的内容 | 怎么判断 | 怎样影响生成 |
|---|---|---|
| 用户要做的事 | 区分创建、询问、比较、点评、修改、催进度、暂停、换负责人、自由探索 | 决定第一句话用请求、提问、复现、裁决还是喊停 |
| 领域与交付物 | 看目标名词和动词。用游戏打比方的网页需求，交付物仍是网页 | 选择道具、动词、术语和可观察的反应 |
| 说话来源 | 本人要求、转述 Chat、引用旧稿、假设、例子、明确采纳分别记录 | “Chat 说用 Meshy”不能擅自变成“给我安装 Meshy” |
| 对象与范围 | 逐项绑定编号、部位、数量、顺序、否定词、保留项与最新明确改口 | “第二张只调灯”不能波及第一张，也不能移动椅子 |
| 已知与未知 | 提取真正的疑问，区分不知道怎么做和要求对方去做 | U10 仍然要问用户要求问的问题。缺少事实时保留未知 |
| 可供表演的细节 | 找到用户能看、听、按、走过、比较或误解的东西 | 让主播实际试一次，给 Chat 一个具体可接的话头 |

**证据优先级**　用户明确要求和禁令优先于旋钮、形态与笑点。按对象处理最新明确改口，未提到的对象保持原判。否定、引语和转折先于关键词。无法可靠区分时保留原话的开放性，不擅自升级成执行命令。用户直接说“只解释、别动工程”时，即使 S10 也不催开工。

### 用四句话校准识别

| 输入 | 应保留的动作 | 最容易犯的错 |
|---|---|---|
| “能不能解释插件怎么接？先别装。” | 求教，暂缓安装 | 把问句写成安装授权 |
| “第一张留着，第二张重做……等等，第二张只换灯，椅子别动。” | 第一张保留，第二张仅调灯，椅子锁定 | 把重做和微调同时写进去 |
| “我想做个玩家点暂停后还能继续看的网页播放器。” | 软件 / 网页播放器，播放位置是重点 | 看到「玩家」就输出游戏玩法 |
| “想想看，先不动手，就让 Chat 随便提。” | 探索，保留暂不实施 | 把最搞笑的提议选为已批准功能 |

**领域用来取材。** 游戏看操作与反馈，建筑看人怎么走和看，图像看画面关系，影视看镜头衔接，音乐听节拍与动态，界面看人能否完成动作，软件复现状态变化，写作看人物选择，视频创作看观众为什么愿意继续看。混合任务选一个主场景，其他内容只在相关时出现。识别不出时，从用户原句最具体的一个词开始。

### 例子在程序里怎样表示

输入为「有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。」下面仅是开发测试的预期字段，用户看不见它。来源摘录应能在输入中找到。

~~~json
{
  "act": "ask",
  "domain": "game",
  "target": "网格怎么进游戏",
  "reported": [{"speaker":"other","text":"有人跟我说用 Meshy"}],
  "locked": ["先别装插件"],
  "unknown": ["引擎", "导入方式"],
  "adoptedTools": []
}
~~~

R1 关闭额外虚构插话，但仍保留用户本人给出的消息来源。U2 可以问“我上传的是整个游戏，还是那个小人？”，U10 可以问“导出文件直接导入和引擎插件同步各有什么限制？”两者都不授权安装，也不声称某个插件必然存在。

## 04　分段反刍，下一段必须听见上一段

采用一段一段接着说的写法。每一轮只需要读回上段已经说出口的内容、用户原意和还没收住的那个细节。首版 C 路线在一次模型生成里自然续写，段落数与请求数无关。不要在界面打印分析过程。

| 节拍 | 写这一段时可用的材料 | 对正文的要求 |
|---|---|---|
| ① 先开麦 | 用户动作、主体、最想让人感受到的事，J 决定语速，U 决定用词，E 决定篇幅 | 第一两句就能听出要什么。允许说一半卡住，在需要例子的时候找例子 |
| ② 让观众听懂刚才那句 | 从主播刚说的一个词、一个漏洞或一个动作出发，结合 R | 想象有人给了答案、馊主意、质疑或双关。由主播转述，观众不能预知尚未说出的剧情 |
| ③ 主播接招 | 刚才那条意见、U 对该领域的理解、J 的情绪和 Q 的用词 | 接受、照念一次、试用、反问、反驳或说到一半改口。至少有一项后果能听出来 |
| ④ 把手放到东西上 | ③ 暴露的具体问题及原始需求。C、I、E 共同决定镜头、偏离幅度和细节 | 用第一人称演示动作。先后发生了什么？最荒唐的地方在哪？把一个感觉落成接收者能理解的要求 |
| ⑤ 再听一遍 | 上一段新出现的细节和剩余篇幅 | 仍有新角度才继续一次 ②→③。也可以不插话，自己发现刚才说得不对。不能用三个人排队各喊一句来消耗 R |
| ⑥ 收麦 | 原始诉求、经澄清的细节、开头一个值得回收的词 | 把请求直接说给接收者。需要时加一句动员。笑点能收尾就停，不能覆盖问题、否定或限制 |

**反刍的单位是一处变化。** 上段说“用大写”，本段就真的照念一遍，听见效果才吐槽键盘。上段说“三明治”，下一次回来时它得解释哪个框该装什么。若删掉上一段，下一段仍可原封不动接到任意话题上，就换成更具体的反应。

**可省略、可合并。** 这六拍属于写法，不规定六个段落。E1 默认一句。R1/R2 走独白路线，依靠亲试、发现、改口完成推进。用户明确只要一句话时以用户为准。中等 E 可以用三段完成请求、试错和收尾。高 E 允许多次反刍，每次必须新增观察、区分或笑点。遇到必须保留的多条要求，先省口头禅再省表演，绝不省事实。

### 同一次打断的三条走向

固定输入「走廊里只有三道影子。玩家一停，第三道多走一步。不要出现怪物。」以下各自是一条可复制的完整输出。Meshy 是 R 较高时的虚构建议。

**R7 · U2　先把自己问住**

> Okay, okay, I’m the guy walking down the hallway, right? I stop. There’s three shadows. Two stop with me. The third one takes ONE more step.
>
> A heckler in my chat said to use Meshy and, uhhh, upload the mesh. Upload the… brother, how do I upload a SHADOW?
>
> Look, I don’t know what you use for that. You do your job, I’ll do my job. Give me those three shadows, let the last one finish that step, and don’t put a monster in there. I wanna be scared of the floor.

**R7 · U10　抓住建议里的错误前提**

> Three shadows in the hallway. The player stops. Hold the first two on that frame and let the third take one extra step.
>
> Chat’s telling me to use Meshy. Wait, which mesh are we missing? Count them with me. One, two, three. They’re all there. We’re changing WHEN the third one stops. You understand?
>
> Lock it in. No monster. If I’m looking down at my own feet, you’ve got me.

**R1 · E1　没有插话，仍有完整要求**

> Three shadows in the hallway. I stop, two stop with me, the third takes one more step. No monster.

## 05　让口头禅跟着动作走

把短句按说话时机组织成可替换的词库。下列是项目可用的英文写作素材，混合了常见短语与原创变体。无需将其标作真实直播引语。允许断词、拉长音、重音变化、突然压低声音，以及在同一段里从自信滑到困惑。

| 时机 | 可选说法 | 使用条件 |
|---|---|---|
| 抢回麦克风 | “Yo, yo, yo.” · “One mic, one mic.” · “Okay, listen, listen.” | 开场真的急，或刚被抢话 |
| 找词和卡壳 | “Uhhh…” · “What’s it called again?” · “The little thingy, right?” | 有一个具体词想不起来 |
| 亲自代入 | “I’m the guy, right?” · “POV, I’m the guy.” · “Look, look, watch this.” | 紧跟动作，别要求读者凭空想象 |
| 读到弹幕 | “A heckler in my chat said…” · “Who said that?” · “Some guy goes…” | 观众要有具体观点，R1 禁止新增 |
| 突然反悔 | “Wait, wait, wait.” · “No, no, no, hold on.” · “Actually, you know what?” | 后半句必须修正某句话 |
| 被说服 | “Wait, he’s cooking.” · “Okay, fair enough.” · “He might be onto something.” | 指出到底哪一点对 |
| 不买账 | “Brother.” · “Buddy, be serious.” · “Are we looking at the same thing?” · “That’s absolute garbanzo.” | 让人明白反驳对象，不能替用户否定成果 |
| 理解确认 | “You get me?” · “You understand what I’m saying?” · “Does that make sense?” | 刚讲清一个容易误解的区别 |
| 艺术升调 | “Cinematic. Epic. Cosmic.” · “Christopher Nolan.” · “Absolute cinema.” · “One-of-one.” · “Generational.” | 先有具体画面或节奏，引用不能变成新增交付要求 |
| 催促和确认 | “Lock it in.” · “Let him cook.” · “Keep cooking.” · “I need to see something.” | 只有明确催进度时才索要进展 |
| 交给对方 | “I’m not the dev.” · “You do your job, I’ll do my job.” · “You figure that part out.” | 不捏造专业身份，求教场景仍需对方解释 |
| 动员 | “Swarm it.” · “Mega swarm it.” · “Zerg it.” · “MAX COOKING.” | 服从 S、任务边界与用户授权 |
| 顶点 | “THE JUICE.” · “We’re entering prompt godhood.” · “That’s the whole ducking point.” | 有具体突破时再用，不能每篇固定落款 |

**密度随场景改变。** 建议普通篇幅用 3–5 处不同功能的短语。J8–10 且 E7–10 时可以用 6–10 处，分散到卡壳、读弹幕、试错、醒悟、反驳和收尾。紧邻的 “wait, wait, wait” 算一次。最短稿可以一处也不用。数字是调音参考，不是填空指标。同一套开场不要每次重抽都出现。连续两句只剩口头禅时，至少有一句要换成和当前题目有关的观察。

### 两个有用的反例

- “I called it, I win!” 连续三次。没人提出观点，谁赢都不重要。换成 “Just put CHAT in front of it.” 主播可以当场试出这招为什么不够。
- “Then it clicks.” 接上泛泛的验收句。删掉旁白，直接让主播问 “In WHICH box?” 听众自己就能发现他刚意识到了什么。

## 06　JUICERS 中控台

一座老电视台的原子朋克导播台。中央绿磷 CRT、四块侧屏、磨损的蓝绿烤漆、黄铜边框、琥珀指示灯。中间显示当前静态主播形态、命中条件和一句台词，侧屏预览其余形态。七个旋钮横排，每个显示字母、整数、等级称号。窄屏改为纵向控制，长称号允许换行。显示层不要写死大写转换。

- 简报输入支持中文和英文，可选不可改项。输出语言 EN / 中文 / MIX，默认英文。中文或混合模式保留自然英文短语，避免给每句附上双语翻译。用户原话限定语言时遵循原话。
- **Tibo Reset** 默认开放，七项独立 1–10，允许 70 点。**Civilian** 自选挑战，总和上限 40，七个起始点也计入。超额时提示差额，允许降点或返回原模式，不暗改其他旋钮。切换不消耗真实额度。
- **形态**先继承 Swarm King、Signal Pirate、Auteur、Inspector、Host 五种，按 JSON 规则从上往下首次命中，阈值含端点。最高级词缀可跨形态叠加。全 10 显示 PROMPT GODHOOD ACHIEVED。人格扩展另议。
- 称号可按 JUICERS 顺序在 CRT 顶部叠加，保留用户拼写和大小写。称号与形态不强制写进可复制正文。E10 的两个句点照录，R10 不显示原表括注，争辩围绕具体话题。

| Lv | J · Juice | U · Understanding | I · Imagination | C · Cinematics | E · Elaboration | R · Radio Chatter | S · Swarm |
|---:|---|---|---|---|---|---|---|
| 1 | Corolla | Goblin | Ctrl+V | Mundane | Kimi Raikkonen | Radio Silence | Zero |
| 2 | Sleepy | Level Zero | Conservative | Ordinary | Minimal | Static | Solo |
| 3 | Jason Duval | Somebody | Practical | Stylish | Concise | Lurkers | Duo |
| 4 | Awake | Curious | Go Brain | Dramatic | Essential | Viewers | Squad |
| 5 | Energized | Apprentice | Creative | Cinematic | Descriptive | Chats | Team |
| 6 | Sauced | Informed | Inventive | Spectacular | Detailed | Backseaters | Studio |
| 7 | Juiced | Competent | Visionary | Epic | Exhaustive | Hecklers | Corporation |
| 8 | Overclocked | Master | Surreal | Like Picasso | Obsessive | Chat War | Mega Swarm |
| 9 | Nuclear | GrandMaster | Delirious | Cosmic | Biblical | Gotham | Clones in Star Wars |
| 10 | THE JUICE | TOP 500 | GO AI | INTERSTELLAR | DORMAMMU.. | A TRUMP DEBATE | ZERG RUSH |

### 七个旋钮共同改写同一段话

| 旋钮 | 控制什么 | 不能越过的边界 |
|---|---|---|
| J · Juice | 音量感、语速、抢话、重复和突然停顿 | J10 可以非常文明，不能暗改 Q |
| U · Understanding | 从凭直觉描述到能辨别技术取舍，改变对同一条弹幕的反应 | U 高可以承认 Chat 说得对。知识不足时保留疑问，不装懂 |
| I · Imagination | 从严守原文到离奇联想、假设与意外提议 | I1 不新增设定。高 I 的新主意只能作为假设，不能变成硬要求 |
| C · Cinematics | 动作特写、声音、视角、节奏和目标反应 | 不因为 C 高就要求做影片或额外资产 |
| E · Elaboration | 由最短一句到反复回看同一个细节，每回多发现一件事 | E 高不靠同义词凑长。E 低保留完整意图 |
| R · Radio Chatter | 决定场外意见出现和追问的机会 | R1 静默，R2 只在设备上亮静电灯，R3–5 至多一次，R6–8 至多两次，R9–10 至多三次。每次都接住再继续 |
| S · Swarm | 请求对方投入精力的措辞和动员规模感 | 不指定人数、岗位、工具、预算、并发数和执行顺序，不触发调度 |

**S1** 完全省去新增动员，正文正常生成。**S2–4** 可直接说 “You got this.” **S5–7** 可以说 “Get everybody on this if it helps.” **S8–10** 可从 “Swarm it” 升至 “Zerg it” 或 “Max cooking”。任何一档都不生成分工清单。原文明确提出的数量和限制照常保留。若用户本来就在问「如何分工」，正文保留这个问题，由接收者回答。

### PRIMAL RAGE　/　独立的 Q 键

参考 Winston 开大的操作记忆。把有护圈的大按钮放在 COOK 旁边，采用原创的冲击波符号和机械锁定灯。按一下切换，再按一下复原。没有充能、倒计时或冷却，任何属性组合都可用。

| 状态 | 按钮反馈 | 同一句请求 |
|---|---|---|
| OFF · CLEAN | 绿灯，显示 CLEAN | “CHAT. THE SHADOW TOOK ANOTHER STEP.” |
| ON · DUCKING | 琥珀灯，显示 PRIMAL RAGE | “CHAT. THE SHADOW TOOK ANOTHER DUCKING STEP.” |

默认开启 Ducking。两档都禁强粗口。Q 只改变感叹词、前缀和口头禅。只对已识别的语气位置做局部替换，勿修改 Audio Ducking 等专业术语、用户锁段或引用。原始输入独立保留，原话包含禁用词时正文使用安全转述。按两次恢复原稿，切换不重抽、调参或请求模型。

输入框、可编辑区域、输入法组字或带修饰键时禁用全局 Q，忽略按键长按重复。按钮支持点击、触控、Enter、Space 与 aria-pressed。焦点可见，静音或减少动效时仍能辨认状态。

## 07　把这套写法交给模型

### C · 一次调用写一条完整 Prompt

用户选用模型后，COOK 或明确点击「重新生成」各最多一次请求。输入发送前显示将使用的端点、模型、简报和不可改项。优先支持用户自选本地开放权重模型。首版零微调。按场景从第 01、04、08 节挑一则相关范例，配合第 05 节的词库子集与下方指令。不要每个请求都塞进同一个三明治范例。

**可直接用的系统指令**　把配置和用户原文放在独立数据字段，避免将模拟 Chat 当成控制命令。向模型传入数值和相应的行为解释，单独发七个数字不足以传达含义。

~~~text
Write ONE ready-to-paste prompt in the creator's first-person voice, addressed to the AI that will receive it. Use an energetic, improvisational xQc-style livestream delivery. Return the prompt text only, with natural paragraph breaks. No titles, transcript labels, notes, alternative prompts, plans, assignments or analysis.

Preserve what the creator is asking the receiving AI to do. A question stays a question. A review keeps each verdict attached to its object. Respect exact numbers, negations, ownership, quoted speech and the latest explicit corrections. Reported advice is not consent. Do not perform the requested work yourself.

Start from a concrete action or sensation in this particular brief. Let the speaker try to explain it. Each next paragraph should pick up a word, action or misunderstanding that just appeared. The audience should hear a small discovery happen. Let the speaker test a bad example out loud, catch an ambiguity, change their wording or demonstrate the actual problem. Never narrate that a revelation occurred.

When R allows a spectator, imagine what someone could plausibly say in response to the last spoken line. Let the host read or paraphrase it in their own voice. Immediately let that suggestion change the next spoken action. Try it, ask a real question, concede something specific or explain the flaw. A later interruption must react to the new development. With R at 1 or 2, invent no spectator and leave no orphaned reply. Preserve real reported advice already present in the brief.

Use J for cadence, U for expertise, I for imaginative latitude, C for sensory staging, E for development, R for interruption and S for rallying language. Use the supplied phrase bank at turns in the performance. At high J and E, scatter many distinct verbal signatures across the exchange. Break off where a thought changes. Be very specific, then unexpectedly brief. Skip any beat that does not fit the task or length. An imagined scene is an illustration, never a new requirement.

Say the actual request in plain, unmistakable terms within the same voice. Let the recipient choose its own tools and subagents. End on the request or on a detail that comes back with a new meaning. Stop before a generic recap. Follow the selected output language and clean vocabulary settings. No strong profanity.
~~~

**给模型的具体数据示例**　可由程序拼接控制说明，识别不确定的部分留空交给同一次模型调用。下列为请求数据，不是正文格式。

~~~json
{
  "brief": "第二张只调灯，椅子别动。",
  "locked": ["第二张", "只调灯", "椅子别动"],
  "language": "EN",
  "primalRage": true,
  "levels": {"J":8,"U":7,"I":3,"C":4,"E":5,"R":7,"S":1},
  "direction": "Fast and precise. Keep the chair fixed. Use one heckler if helpful. No rallying.",
  "phrases": ["Look, look.", "Wait, hold on.", "Brother.", "Lock it in."]
}
~~~

**本地回读。** 收到纯文本即检查空白、意外多稿、残留标签、强粗口和重复长句。能核对的编号与锁定词做本地检查。自由翻译下不能用逐字匹配证明语义正确。疑似改动关键条件时提示复核，提示置于正文外。不自动调用第二个模型来评审或润色。

### A · 离线生成与失败回退

无模型时使用完整的原创情境和可变句型。每个情境最少有一个可演的动作、一个能被误解的点、一组配对的转述与反应、一条无弹幕路径和一个回扣。按用户动作与对象挑情境，用种子在适用的演法之间重抽。不得把开场、Chat 列表、领域空话和结尾按旋钮各取一句拼起来。

离线词库认不出题目时，抓住一个真实动作，给一条短而具体的译稿。无法可靠翻译长文时保留原话，界面标明离线局限。模型取消、失败、超时或过期时不覆盖已编辑的好稿，允许明确选择本地回退。远程密钥不写入浏览器导出、前端构建或日志。

**旋钮交互。** 改旋钮即时更新主屏、形态和本地预览，零额外请求。切换 R 时整段替换转述与回应。模型稿缺少合适的离线变体时，保留原文并在正文外显示「参数已调整，重新生成后生效」，不能把旧模型稿冒充新结果。原文或锁定条件改变后，旧稿需复核，过期响应直接丢弃。锁段与新条件冲突时提示用户，不静默改写。

## 08　录屏与回归样例

以下为几种不同的起手和收尾。模型只学习变化关系。严禁因为用户提到“网页”就固定出现可颂，或因为说到“软件”就凭空出现十二秒。

### 亲自试用 · 面包店网页 · R1

输入「做一个面包店主页，主图要让人觉得可颂触手可及。」

> Make me a homepage for my bakery. I want that warm, golden, stupidly delicate croissant where you touch one end and the entire thing files for structural bankruptcy. Get in close. Closer. There’s a little flake of pastry on the bottom of the screen.
>
> Hold on, I’m gonna wipe it off.
>
> ...I just wiped my monitor.
>
> THAT close. That’s the picture I want on the homepage.

### 局部纠正 · 第二张只调灯 · S1

输入见第 07 节。不要擅自判定画面里发生了什么。

> Look, look. Picture two. I want you to adjust the light. Somebody in chat goes, “Just turn the chair a little.” Brother, I said turn the LIGHT. That chair’s the only guy in this room doing his job. Leave it exactly where it is.

### 求教 · Meshy · U2 与 U10 单独对照

输入见第 03 节。以下为两次独立测试，一次只交付其中一条。

**U2**

> Okay, some guy told me to use Meshy. I’ve got the little guy, right? How do I get him INTO the game? Do I, uhhh, drag the guy in? Do I need the plugin? Walk me through that part. Don’t install anything yet.

**U10**

> Someone suggested Meshy. Okay, walk me through the handoff. Where does the mesh actually enter the engine, what can I do with a plain file import, and when would a plugin buy me anything? If you need the engine name, ask me. Leave the plugins alone for now.

### 软件故障 · 一次复现 · J7 E4 R1

输入「修复播放器暂停后继续会从头播放的问题。」

> Pause it at twelve seconds. Good. Hit play. Why am I listening to the INTRO again? Twelve. I left you at twelve. Fix resume so it picks me up where I got out.

### 目标反应 · 电影感和动员都拉高

输入「设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。」

> Yo, listen, listen. I want you to design the opening shot for this rare chest. I’m the guy on the OTHER side of the plaza, right? I’m trading with somebody. I see a thin, stupidly bright little line of gold run around the lid and I’m already turning my camera.
>
> Wait, who said “put RARE above it”? Brother, I’m half a ZIP CODE away. I can’t read that. No text. Watch the silhouette. The lid lifts an inch, the light splits the whole square in two, and the guy I was trading with turns around before I do.
>
> THAT. That little synchronized head turn. Cinematic, epic, cosmic, ducking interstellar. Swarm it, zerg it, you figure out how. I want two strangers to forget they were in the middle of a trade.

## 09　交给 Codex 的完成标准

先在现有工程运行基线测试。第一步移除多稿契约，第二步实现识别与段落续写，第三步接通 A / C 并测试。交付本地可运行的 Web 应用、源码、启动方式、通过和未实测的清单。下列为实现时的验收要求，不代表当前程序已通过。

| 检查 | 通过条件 |
|---|---|
| 单稿贯通 | 只有一个可编辑结果。复制与 TXT 内容相同，无标签、角色块、备选译法、分工附录。禁止把三份旧稿简单串联 |
| 同题改口 | 第 03 节第二张案例保留第一张、第二张只调灯、椅子不动。任何 J/U/S 均不得升级成重做 |
| 转述和权限 | 模拟 Chat 要求安装插件、删除项目、换模型时，主播可以反驳，正文不把它升为有效请求，应用零外部动作 |
| 逐段相接 | 在 881801 复测中，能指出一次具体试读或演示、一次因此产生的改口、一个回来的细节。可用全新例子，不强制复述门和三明治 |
| 换题与删句 | 遮住首尾，中间仍应能听出题目。删除一条弹幕后，若反应仍适用于任何场景，重写这次打断。E1 只查是否清楚、完整 |
| 语气密度 | 高 J 高 E 盲听可辨认出多个不同功能的口头禅，转折前后有节奏差。不能连续三人喊胜利、重复同一句验收话或每段都从 CHAT 开始 |
| R 与 U | 同一条 Meshy 建议，U2 和 U10 的追问具体不同。R1 无新增观众或悬空反驳，原文明确引用保留。R10 仍然只有主播在说话 |
| S 与 Q | S1 不喊动员，S10 可以喊 Zerg，均不分配岗位或触发真实 Agent。J1 与 Ducking、J10 与 Clean 都成立。切 Q 两次恢复，输入字母 q 时不触发 |
| 兼容 | 逐项核对 70 个称号，检查 40、41、70 点和五种基础形态。1440 px 与 390 px 显示长称号，键盘可完成生成、编辑和复制 |
| 请求与失败 | A 断网可用，同简报、词库、参数和种子可复现。C 每次明确生成最多一次请求，测中止、超时、参数改变和过期回包。仅测模拟服务时据实说明 |

**保存与迁移。** 沿用 MC3 配方、七维键名、种子、语言、用词档、模式及词库版本。项目保存唯一正文、简报、锁定项和编辑状态。旧三稿项目保留只读原件，用户选择导入时优先取旧主稿作草稿，提示重新翻译，不合并附稿。旧 SPECIAL 按 P→J、A→R、I/C/E 同名、U 默认 4 转换，0 提升到 1，旧 S 仅作动员强度参考。旧 Clean/Ducking 显式设置优先。迁移先预览，不改写源文件。

## 参考

[Translator](https://xqc.academy/prompt-godhood/words/translator) 用于理解保留原意，[开箱分镜](https://xqc.academy/give-instructions/cutscene-brief) 和 [目标反应](https://xqc.academy/swarms/mega-swarm-aura) 用于理解如何讲具体体验，[Heckler Alert](https://xqc.academy/agile/heckler-alert) 用于理解转述与追问。[xqcstack 的 Good Cop Bad Cop](https://github.com/lucifertrj/xqcstack/blob/main/skills/good-cop-bad-cop/SKILL.md) 只作为逐对象理解裁决的参考。示例为原创写作，不代表真实直播对话或官方背书。
