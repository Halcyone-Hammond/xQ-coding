# 从直播文字到一条 prompt

v0.10 的模型指令、额外四份字幕、分段、动员占比和实测见[拼接与实测](BLOCKS.md)。以下保留早期片段和 v0.9.1 的编排说明。新版已去掉补标题的步骤。

这份笔记读了 Academy 的[第一册字幕字段](https://xqc.academy/curriculum.js)和[第二册字幕字段](https://xqc.academy/curriculum-2.js)。下面保留了课程的片段编号、可定位的极短字幕和我的归纳，没有播放或下载视频。第一册说明使用 Whisper 并做过轻微清理。第二册含嘉宾，字幕没有逐句可靠的说话人标记。课程 notes 是编写的讲解，不能当作逐字引语。片段编号是课程文件名的一部分，不是时间码。

| 课堂片段 | 字幕线索 | 翻译器怎样用 |
|---|---|---|
| [03 开箱](https://xqc.academy/give-instructions/cutscene-brief) | “looking at the camera” | 从开箱条件讲到视角移动，最后物体也回望镜头。用动作把镜头接起来。 |
| [05 车辆](https://xqc.academy/swarms/mass-swarm) | “sports cars, some sedans” | 一口气喊人后马上列举想看到的差异。保留目标，人数和工具交给接收方。 |
| [23 气场](https://xqc.academy/swarms/mega-swarm-aura) | “Free to be in the garage.” | 一个 free 出口就被他自己听出了歧义，随即补上活动边界。之后从拥有者切到其他玩家眼里。 |
| [14 稀有度](https://xqc.academy/astra/tell-from-afar) | “tell from afar” | 换了环境还认得出才算稀有。把抽象形容词变成远处旁观者的检验。 |
| [18 催进度](https://xqc.academy/standups/show-me-something) | “I haven’t seen anything.” | 把不满收窄到想看到的具体进展。只有原文催进度时才用。 |
| [28 插话](https://xqc.academy/agile/heckler-alert) | “Agile methodology?” | 观众抛术语，主播复读并追问。术语的来源与采纳分开。 |
| [10 看成品](https://xqc.academy/review/fired) | “this lighting is terrible” | 先是卡顿，接着注意到桥和照明。把评价绑到眼下看的对象，不能扩大否定。 |
| [11 缩范围](https://xqc.academy/review/zone-by-zone) | “zone by zone” | 边说边发现规模才是问题。最近一次明确改口约束同一对象。 |
| [PG 05 Zerg](https://xqc.academy/prompt-godhood/zerg-it/zerg-it) | “swarming it times ten” | 说话人现场为动员造了更强一级的词。S10 表达力度，不设置并发或预算。 |
| [PG 08 分不分得开](https://xqc.academy/prompt-godhood/zerg-it/dont-swarm-everything) | “it’s parallelizable” | 这段对话讨论了沟通成本和原型可分性。求教或暂停时压住动员。 |
| [PG 14 翻译器](https://xqc.academy/prompt-godhood/words/translator) | “keeps your idea intact” | 说不出行话时，先讲想要什么，让接收者听懂缺失的那个词。 |

[xqcstack](https://github.com/lucifertrj/xqcstack) 是二手整理。[Good Cop Bad Cop](https://github.com/lucifertrj/xqcstack/blob/main/skills/good-cop-bad-cop/SKILL.md) 提供了有用的逐项裁决思路。按图、版本和部位记下留、调、重做或删，改口只覆盖对应项。没有安装或执行任何站外技能。

## 历史记录 · v0.9.1 怎样编排一条神谕

[本地场景识别](src/scenes.js)参考 [xQcify 的对象和情境分离](https://github.com/wishlessable/xQcify-for-Codex/blob/main/Scenes.cs)。先分句、排除已撤回的决定和他人建议，再找用户自己描述的动作、对象、限制和具体症状。通用的 23 类情境与走廊、播放器、词汇生成器等专门演法共用同一份原意。下笔时只取命中的情境。

[语料库](src/lines.js) 将 Juice 按开麦、抢话、改口、质疑和收尾分组。Swarm 的英文短句中，23、PG05 等标注指向上表的公开字幕。PG05 节选省略了前后文。第一册的两处字幕还可用 “swarm hard” 和 “super swarm” 定位。中文、未标注台词和十个特殊事件均为译写或原创，不作主播原话。动员保留整句，先选一句有出处的口号或本地台词，再让模型按当前任务补一条即兴动员。

[J6 至 J10 的五条完整试读](preview/JUICE.md)使用同一条原文、同一颗种子。J6 保留聊天时找词的停顿。J7 Juiced 抢着跟人分享一个发现，J8 说得太快，转头就补正刚才那个细节。J9 Nuclear 已经有点过载，说到半个词先把自己打断，再强调一个词。J10 THE JUICE 像和自己抢麦，前半句连着几个动作，后半句拿自己刚说的话反呛自己，爆发后突然慢下来。夸张来自当前情境。简报短到只剩一行，就拿还在闪的光标开玩笑。按钮会跑，就抱怨自己在跟按钮玩追逐战。

[分段与投骰](src/show.js)先按 E 留出插话位置。R 决定每处是否有弹幕抢话，谁争到麦，有没有机会读第二条，以及主播是顺口念出来还是被打断。多人同时命中时按 Heckler、Backseater、Viewer 排序。第一个直接读，第二个需要另过一关。读到了才决定回不回。三人全中有 60% 概率触发事件，两人命中也有较低概率，每稿最多一次。读过的身份本稿退出，未读到的可以再试。详见[各档参数和复核](RADIO.md)。

### 模型如何从简报展开一个想法

[模型提示](src/style.js)按输入意图选择写法。对于开放创作（I≥2、E≥4），[创作指令](src/pitch.js)只给出讲述方式、媒介和段落要求，题材由原文决定，程序不提供示范故事。I2–4 贴近已有要求，I5 起允许模型自己提出点子，I10 允许围绕一个大胆想法演出连锁反应。C 控制视角和揭晓方式。E 控制篇幅与进展，E10 留出起因、反应、转折、结果和回扣。游戏从玩家动作出发，图片在同一幅画中展开，音乐由听感推进。

每次 COOK 只发送一次请求。本地先确定哪些人插话、谁得到回复、在哪一段说话。模型照这个顺序写，能在后面的段落接住前面的质疑。S8–10 在 E≥5 时分开写分工和加码。S10 再点名一个刚出现的小细节，专门叫人去做。程序保留模型写的台词，补入本地口号、接话短语和特殊事件。缺失的即兴对白直接跳过。不会把对输入长短的评论补进这一段。

一句话、求教、改错、锁段、明确要求照原文或已有特定演法的输入仍走原有流程。这些场景的模型稿缺少完整对白时会从[场景对白](src/chat.js)选择一对。离线模式保留现有演法。回包含有无效格式时，界面会保护已有的锁段和手改稿，并在可用时标明「离线备用稿」。

回读时只比对当前字段的写作指令，清理复述出来的段首提示，并保护原文中已有的说法。简短、同语言的创作请求如果丢失主题，会在开头补回完整原句。模型已经写得很亢奋时保留原节奏，平铺直叙时再由[口语处理](src/cadence.js)加入抢话、重音和起句。最后的回扣单独保留。高 S 的分队和加码可由叙述句转为直接喊话。可对照[本机 9B 的原始字段](preview/v091-9b-933539-raw.json)和[同一次调用的最终成稿](preview/v091-9b-933539.txt)。

[旧版节奏对照](RHYTHM.md)列出长版直播字幕与课程字幕的差别、可定位片段和复现方法。

[旧版 9B 示例](preview/LOCAL-DIRECT.md) 记录的是 v0.6，旧版的请求格式与当前不同。新稿可在「切换模型 → 调试台」查看将发给模型的完整请求。

试读时把开头和结尾遮掉。中间还能猜出任务吗？观众打断之前，已经有能让他误解的词了吗？把他的建议拿走，主播的反应还成立吗？最后回来的词，含义变了吗？
