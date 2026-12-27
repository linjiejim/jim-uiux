import * as React from "react"
import { Backpack, Bell, ChevronDown, ChevronUp, CircleAlert, Clock3, Copy, CornerUpLeft, Ellipsis, ArrowUpToLine, MapPin, MessageCircle, RotateCw, Search, SquarePen, X, Image as ImageIcon, FileText, Camera } from "lucide-react"
import { cn } from "@/lib/utils"
import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { AsPage, Count, Glass, Keyboard, Phone, Phones, Sheet, TopBar } from "../ios/phone"
import { Answer, Bullets, Card, Composer, Day, Decide, Done, FileCard, ListRow, Menu, Mine, Picture, PlainButton, Rows, Thread, Waiting } from "../ios/parts"
import { LiveChat } from "../ios/live-chat"

const ASSISTANT = t("助手", "Assistant")
const ASK = t("周末去海边两天，帮我排一下", "Two days by the sea this weekend. Can you plan it?")

const Head = ({ note }: { note?: React.ReactNode }) => (
  <TopBar
    large
    title={ASSISTANT}
    note={note}
    actions={
      <>
        <Glass>
          <Bell />
          <Count n={2} />
        </Glass>
        <Glass>
          <Clock3 />
        </Glass>
      </>
    }
  />
)

const plan = () => (
  <Answer>
    <p>{t("两天别排太满：", "Two days, so keep it light:")}</p>
    <Bullets
      items={[
        t("周六上午出发，中午到；下午沿海边走，等日落。", "Saturday: leave in the morning, arrive by noon, walk the shore and wait for sunset."),
        t("周日早起赶海，吃完午饭往回走。", "Sunday: tide pools early, head back after lunch."),
      ]}
    />
  </Answer>
)

const proposal = (done?: boolean) => (
  <Card kind={t("提议：加进行程", "Proposal: add to trips")} done={done ? <Done>{t("已加进行程", "Added")}</Done> : undefined}>
    <div className="flex items-center gap-3">
      <Picture of="sea" className="size-12 rounded-[10px]" />
      <div className="flex min-w-0 flex-col">
        <span className="ios-headline">{t("海边两天", "Two days by the sea")}</span>
        <span className="ios-foot text-muted-foreground">{t("周六 09:00 出发 · 2 人", "Leaves Sat 09:00 · 2 people")}</span>
      </div>
    </div>
    {!done && <Decide no={t("不要", "No thanks")} yes={t("加进行程", "Add to trips")} />}
  </Card>
)

const Jump = ({ children }: { children: React.ReactNode }) => <div className="absolute right-4 bottom-[112px] z-[6] flex flex-col gap-2.5">{children}</div>

const LONG = () => [
  t("三个方向，路程都在两小时内。", "Three directions, each within two hours."),
  t("往东是礁石海岸，退潮时能赶海，早上去最好；中午太晒，没有树荫。", "East is a rocky shore. At low tide there are pools to explore; go early, since there's no shade by noon."),
  t("往南是长沙滩，路平，适合骑车。傍晚人少，日落在海上。", "South is a long flat beach, good for cycling. It empties by evening, and the sun sets over the water."),
  t("往北要爬一段山路，看得最远，但下雨就别去了，石阶很滑。", "North means a climb and the widest view. Skip it in rain: the steps get slippery."),
  t("如果只选一个，我会选南边：两天里天气最稳，回程也不堵。", "If you pick one, I'd go south: the steadiest weather of the two days and an easy way back."),
  t("骑车的话，北口有一家租车的小店，九点开门，傍晚五点半收车。", "For bikes, there's a rental shop at the north gate. It opens at nine and wants them back by half past five."),
  t("午饭在沙滩中段解决，两头都没有店。带一瓶水，路上补给少。", "Have lunch halfway along the beach; there's nothing at either end. Bring water, there's little on the way."),
]

export function IosChatPage() {
  return (
    <DocPage
      title={t("iOS · 对话", "iOS · Chat")}
      lead={t("App 里和助手说话的那一页。手机是网页画的示意图，颜色跟着左下角的主题走。", "The page where you talk to an assistant in an app. The phones are drawings in HTML; their colours follow the theme.")}
      info={t(
        <p>做法、理由、坑和 Expo / React Native 的写法都在文档里，这里只看样子。收自四个私有的手机应用，几个应用写法不一样的地方，文档写了选哪一个、为什么。</p>,
        <p>How, why, pitfalls and the Expo / React Native side are in the doc; this page shows the result. Taken from four private phone apps. Where they disagreed, the doc says which way won and why.</p>,
      )}
      source="references/ios/chat.md"
    >
      <Example
        title={t("消息排版", "Laying out messages")}
        note={t("自己说的是右边的浅底气泡，助手的回答是铺满一栏的正文。只有等你处理的东西带框。", "Your words sit in a quiet bubble on the right; the answer is plain text across the column. Only what waits for you gets a frame.")}
      >
        <Phones shot="chat-layout">
          {[false, true].map((dark) => (
            <Phone key={String(dark)} dark={dark} label={t("一段对话：右边是自己的问题，下面是助手的回答和一张等确认的提议卡", "A conversation: your question on the right, then the answer and a proposal waiting for a yes")} caption={dark ? t("深色", "Dark") : <AsPage light={t("浅色", "Light")} dark={t("跟着页面", "As the page")} />}>
              <Head />
              <Thread>
                <Day>{t("今天 09:20", "Today 09:20")}</Day>
                <Mine>{ASK}</Mine>
                {plan()}
                {proposal()}
              </Thread>
              <Composer />
            </Phone>
          ))}
        </Phones>
      </Example>

      <Example
        title={t("等待和到达", "Waiting, then the answer")}
        note={t("不逐字往外蹦。等的时候只有一行「正在回复」，答完整条出现，从你的问题那一行开始读。", "Nothing types itself out. While you wait there is one line; then the whole answer appears, and you read it from your question down.")}
      >
        <Phones shot="chat-waiting">
          <Phone label={t("刚发出去，下面一行正在回复", "Just sent, one line says it is replying")} caption={t("刚发出去", "Just sent")}>
            <Head />
            <Thread>
              <Mine>{ASK}</Mine>
              {plan()}
              {proposal(true)}
              <Mine>{t("附近还有哪几个方向能去？", "Which other directions are nearby?")}</Mine>
              <Waiting>{t("正在回复…", "Replying…")}</Waiting>
            </Thread>
            <Composer busy />
          </Phone>
          <Phone label={t("等了两分钟，写明在查什么；输入框里已经写了下一句", "Two minutes in, it says what it is looking up; the next line is already typed")} caption={t("满一分钟：说等了多久、在做什么。下一句可以先写", "After a minute: how long, and doing what. You can write the next line meanwhile")}>
            <Head />
            <Thread>
              <Mine>{ASK}</Mine>
              {plan()}
              {proposal(true)}
              <Mine>{t("附近还有哪几个方向能去？", "Which other directions are nearby?")}</Mine>
              <Waiting>{t("正在回复，已 2 分钟 · 查天气", "Replying, 2 min · checking weather")}</Waiting>
            </Thread>
            <Composer busy value={t("能骑车的优先", "Cycling first, please")} />
          </Phone>
          <Phone label={t("回答到了，问题停在屏幕最上面，长回答从头开始读", "The answer is in: the question sits at the top and a long answer reads from its start")} caption={t("到了：问题停在顶上，长回答从头读，不跳到末尾", "It's in: your question at the top, a long answer from its first line")}>
            <Head />
            <Thread>
              <Mine>{t("附近还有哪几个方向能去？", "Which other directions are nearby?")}</Mine>
              <Answer>
                {LONG().map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </Answer>
            </Thread>
            <Jump>
              <Glass>
                <ChevronDown />
              </Glass>
            </Jump>
            <Composer value={t("能骑车的优先", "Cycling first, please")} />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("点一下试试", "Try it")} note={t("发一句，等两秒，看它从哪里开始读。等的时候往上翻，到了以后位置不动。", "Send a line, wait two seconds, and see where reading starts. Scroll up while you wait, and your place is kept.")}>
        <LiveChat />
      </Example>

      <Example
        title={t("回到最新，回到自己那句", "Back to the latest, back to your line")}
        note={t("往上翻时右下角是 ↓，带期间来的条数；自己最后那句被长回答顶出屏幕时，上面多一个 ↑。长按一条是小菜单。", "Reading further up, ↓ shows what came since; when a long answer pushes your last line off the screen, ↑ joins it. Long-press a message for its menu.")}
      >
        <Phones shot="chat-jump">
          <Phone label={t("看历史时右下角有向上和向下两个按钮", "Two round buttons at the lower right while reading history")} caption={t("↑ 到我最后那句，↓ 到最新", "↑ to my last line, ↓ to the latest")}>
            <Head />
            <Thread>
              <Answer>
                {LONG().slice(1).map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </Answer>
              {proposal(true)}
            </Thread>
            <Jump>
              <Glass>
                <ChevronUp />
              </Glass>
              <Glass>
                <ChevronDown />
                <Count n={3} />
              </Glass>
            </Jump>
            <Composer />
          </Phone>
          <Phone label={t("长按一条消息弹出复制、引用、回到开头", "A long press opens copy, quote and go to its start")} caption={t("长按：菜单从手指旁边出来", "Long press: the menu opens by the finger")}>
            <Head />
            <Thread>
              <Mine>{ASK}</Mine>
              <div className="rounded-[20px] bg-muted p-3 -mx-3">{plan()}</div>
            </Thread>
            <Menu
              className="top-[318px] left-[72px]"
              items={[
                { icon: <Copy />, label: t("复制", "Copy") },
                { icon: <CornerUpLeft />, label: t("引用", "Quote") },
                { icon: <ArrowUpToLine />, label: t("回到这条开头", "Go to its start") },
              ]}
            />
            <Composer />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("卡片", "Cards")} note={t("助手只说摆哪张卡，数字由 App 自己算。它的提议点了头才生效，处理完收成一行，留在原处。", "The assistant names the card; the app works out the numbers. A proposal takes effect on your yes, then folds to one line where it was.")}>
        <Phones shot="chat-cards">
          <Phone height={430} cut="bottom" label={t("App 自己画的数据卡", "A data card drawn by the app")} caption={t("数据卡：App 从自己的数据里画", "Data: drawn by the app from its own records")}>
            <Thread top={74} bottom={0}>
              <Mine>{t("今年出去过几次？", "How often did I get away this year?")}</Mine>
              <Card>
                <span className="ios-foot text-muted-foreground">{t("今年的行程", "Trips this year")}</span>
                <span className="ios-title2 tabular">{t("9 次", "9 trips")}</span>
                <div className="mt-1 flex h-[72px] items-end gap-1.5">
                  {[1, 0, 1, 2, 1, 0, 1, 0, 2, 1, 0, 0].map((n, i) => (
                    <span key={i} style={{ height: `${8 + n * 44}%` }} className={cn("flex-1 rounded-[4px]", n ? "bg-primary" : "bg-muted")} />
                  ))}
                </div>
                <div className="ios-caption flex justify-between text-faint-foreground">
                  <span>{t("1 月", "Jan")}</span>
                  <span>{t("12 月", "Dec")}</span>
                </div>
              </Card>
              <Answer>{t("比去年多 3 次，多在春秋两季。", "Three more than last year, mostly in spring and autumn.")}</Answer>
            </Thread>
          </Phone>
          <Phone height={430} cut="bottom" label={t("提议卡，两个按钮等你决定", "A proposal with two buttons")} caption={t("提议：点了头才生效", "Proposal: nothing happens before your yes")}>
            <Thread top={74} bottom={0}>
              <Mine>{t("就按这个来", "Let's go with that")}</Mine>
              <Answer>{t("好，确认一下就加进去：", "Good. Confirm and it goes in:")}</Answer>
              {proposal()}
            </Thread>
          </Phone>
          <Phone height={430} cut="bottom" dark label={t("处理完的卡收成一行；另一张卡出错，只在原处说一声", "The decided card folds; another one failed and says so in place")} caption={t("处理完收成一行。一张卡画不出来，只坏它自己", "Decided: folded. A card that can't be drawn breaks only itself")}>
            <Thread top={74} bottom={0}>
              <Mine>{t("就按这个来", "Let's go with that")}</Mine>
              {proposal(true)}
              <div className="ios-sub flex items-center gap-2 rounded-[14px] bg-muted px-3.5 py-3 text-muted-foreground">
                <CircleAlert className="size-[18px] shrink-0" />
                {t("这张卡片显示不出来", "This card can't be shown")}
              </div>
              <Answer>{t("加好了。出发前一天晚上我提醒你收拾东西。", "Added. I'll remind you to pack the night before.")}</Answer>
            </Thread>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("图片", "Pictures")} note={t("一张按原比例；多张排成一行左右滑，划到气泡外的屏幕边缘。点开全屏，左右翻，往下拉收起。", "One keeps its shape; several share a line that scrolls to the screen's edge. Tap for full screen: swipe through, pull down to put away.")}>
        <Phones shot="chat-images">
          <Phone height={560} cut="bottom" label={t("单张图片按原比例显示", "One picture at its own shape")} caption={t("一张：按原比例，最大 220", "One: its own shape, 220 at most")}>
            <Thread top={74} bottom={0}>
              <Mine>{t("那边日落什么样？", "What's the sunset like there?")}</Mine>
              <Picture of="dusk" style={{ width: 220, height: 165 }} />
              <Answer>{t("正好落在海面上。上周的，六点零五分。", "Right over the water. Last week, five past six.")}</Answer>
            </Thread>
          </Phone>
          <Phone height={560} cut="bottom" label={t("多张图片排成一行，右边露出半张", "Several pictures in one line, the next one half visible")} caption={t("多张：一行，高 200，右边露出下一张", "Several: one line, 200 tall, the next one peeking in")}>
            <Thread top={74} bottom={0}>
              <Mine>{t("三个方向各来几张", "A few from each direction")}</Mine>
              <div className="-mx-4 flex gap-1.5 px-4">
                <Picture of="sea" style={{ width: 150, height: 200 }} />
                <Picture of="hill" style={{ width: 150, height: 200 }} />
                <Picture of="town" style={{ width: 200, height: 200 }} />
              </div>
              <Answer>{t("从左到右是东、北、南。", "Left to right: east, north, south.")}</Answer>
              <FileCard name={t("海边两天.pdf", "sea-weekend.pdf")} meta={t("1.2 MB · 打开文件", "1.2 MB · Open")} />
            </Thread>
          </Phone>
          <Phone height={560} cut="bottom" dark label={t("全屏看图，正往下拉，后面的对话露出来", "Full screen, pulled down, the conversation showing behind it")} caption={t("看大图：往下拉，对话渐渐露出来", "Full screen: pull down and the conversation shows through")}>
            <Thread top={74} bottom={0} className="opacity-30">
              <Mine>{t("三个方向各来几张", "A few from each direction")}</Mine>
              {plan()}
            </Thread>
            <div className="absolute inset-0 bg-background/70" />
            <Picture of="hill" className="absolute top-[150px] left-[31px] rounded-[18px]" style={{ width: 340, height: 330 }} />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("输入框和键盘", "The message box and the keyboard")} note={t("一行起，写多了长高，发出去回到一行。背景铺到屏幕底，键盘起来时贴着键盘走。", "One line to start; it grows as you write and shrinks once sent. Its ground reaches the bottom edge, and it rides on the keyboard.")}>
        <Phones shot="chat-composer">
          <Phone cut="top" height={560} label={t("键盘弹起，输入框写了三行，带着关于和引用", "Keyboard up, three lines typed, a subject and a quote attached")} caption={t("换行键就是换行，用按钮发", "Return makes a new line; the button sends")}>
            <Thread top={14} bottom={4} className="justify-end">{plan()}</Thread>
            <Composer
              floating={false}
              quote={{ who: t("回复助手", "Replying to Assistant"), text: t("周六上午出发，中午到；下午沿海边走…", "Saturday: leave in the morning, arrive by noon…") }}
              value={t("改成下午出发可以吗？上午还有点事，十二点以后都行", "Could we leave in the afternoon? I'm busy until noon")}
              keyboard={<Keyboard returnKey={t("换行", "return")} />}
            />
          </Phone>
          <Phone cut="top" height={560} label={t("加号菜单从按钮旁边弹出：拍照、相册、文件", "The plus menu opens beside its button: camera, photos, files")} caption={t("＋ 里收着不常用的，菜单从按钮旁边出来", "+ keeps the rarer things; its menu opens beside it")}>
            <Thread top={14}>
              {plan()}
              {proposal(true)}
            </Thread>
            <Menu
              className="bottom-[96px] left-3"
              items={[
                { icon: <Camera />, label: t("拍照", "Take a photo") },
                { icon: <ImageIcon />, label: t("从相册选", "Choose photos") },
                { icon: <FileText />, label: t("选文件", "Choose a file") },
              ]}
            />
            <Composer />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("附件和分享进来的东西", "Attachments and what other apps share")} note={t("选好就开始传，传着的、没传上的都看得见，去掉坏的才能发。别的 App 分享来的先放进输入框，不自己发。", "Uploading starts as you pick. What's on its way and what failed is visible, and a failed one must go before sending. What another app shares waits in the box; it never sends itself.")}>
        <Phones shot="chat-attachments">
          <Phone cut="top" height={360} label={t("三个附件，一个在上传，一个失败", "Three attachments, one uploading, one failed")} caption={t("失败的描红，说清怎么办", "A failed one is outlined, with what to do")}>
            <Thread top={14}>{plan()}</Thread>
            <Composer value={t("看看这几张", "Have a look at these")} tray={[{ of: "camp" }, { of: "town", state: "up" }, { of: "hill", state: "bad" }]} note={t("有文件没传上去，去掉它再发", "One file didn't upload. Remove it to send")} />
          </Phone>
          <Phone cut="top" height={360} label={t("从别的应用分享来的文件，停在输入框里等你补一句", "A file shared from another app, waiting in the box for a line from you")} caption={t("分享进来的：等你补一句再发", "Shared in: waits for a word from you")}>
            <Thread top={14}>{plan()}</Thread>
            <Composer tray={[{ name: t("渡轮时刻表.pdf", "ferry-times.pdf") }, { of: "sea" }]} value={t("按这个时间排", "Plan around these times")} />
          </Phone>
        </Phones>
      </Example>

      <Example title={t("发出去以后", "After sending")} note={t("自己那句马上出现，位置一直不变。状态只写在最后一句下面；没发出去的，字还给输入框。", "Your line shows at once and stays put. Its state is written under the last one only; when it fails, the words go back in the box.")}>
        <Phones shot="chat-status">
          <Phone height={330} cut="bottom" label={t("发送中和已读", "Sending, then read")} caption={t("发送中 → 已发送 → 已读", "Sending → Sent → Read")}>
            <Thread top={74} bottom={0}>
              <Mine under={t("已读", "Read")}>{ASK}</Mine>
              <Waiting>{t("正在回复…", "Replying…")}</Waiting>
              <Mine sending under={t("发送中", "Sending")}>
                {t("两个人，不开车", "Two of us, no car")}
              </Mine>
            </Thread>
          </Phone>
          <Phone height={330} cut="bottom" label={t("停下来的回答留着已经写出的部分", "A stopped answer keeps what was written")} caption={t("停下：留着写出来的，说明是停的", "Stopped: what was written stays, and says so")}>
            <Thread top={74} bottom={0}>
              <Mine>{ASK}</Mine>
              <Answer>
                <p>{t("两天别排太满：周六上午出发，中午到。", "Two days, so keep it light: leave Saturday morning, arrive by noon.")}</p>
                <span className="ios-foot text-muted-foreground">{t("已停止", "Stopped")}</span>
              </Answer>
            </Thread>
          </Phone>
          <Phone height={330} cut="bottom" label={t("没有答出来，就地写明并给重试", "No answer: said in place, with a retry")} caption={t("没答出来：就地说，一键重问", "No answer: said in place, ask again with one tap")}>
            <Thread top={74} bottom={0}>
              <Mine>{ASK}</Mine>
              <div className="flex items-center gap-3">
                <span className="ios-sub flex-1 text-destructive">{t("这次没有回答出来", "No answer came back this time")}</span>
                <PlainButton small>
                  <span className="flex items-center gap-1.5">
                    <RotateCw className="size-4" />
                    {t("再问一次", "Ask again")}
                  </span>
                </PlainButton>
              </div>
            </Thread>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("从哪一页都能问", "Ask from any page")} note={t("右下角一个按钮，点了在当前页上弹出同一个对话，带着「关于：这一页」。带的东西看得见，也去得掉。", "One button at the lower right opens the same conversation over the page, carrying what the page is about. You can see what it carries, and drop it.")}>
        <Phones shot="chat-summon">
          <Phone label={t("详情页右下角的助手按钮", "The assistant's button on a detail page")} caption={t("每页同一个位置；键盘起来时让开", "Same place on every page; it steps aside for the keyboard")}>
            <TripPage />
            <Glass className="absolute right-4 bottom-[34px] z-[6] size-[54px] [&_svg]:size-6">
              <MessageCircle />
            </Glass>
          </Phone>
          <Phone label={t("从底部弹出的对话，带着关于海边两天和两个问题", "The conversation in a sheet, about this trip, with two questions to pick")} caption={t("弹层里：带着这一页，最多两个现成的问题", "In a sheet: about this page, with two ready questions at most")}>
            <TripPage />
            <Sheet at={0.5} title={ASSISTANT} actions={<Close />}>
              <div className="flex flex-1 flex-col justify-end gap-2 px-4">
                {[t("这两天会下雨吗？", "Will it rain on those days?"), t("帮我列要带的东西", "Make me a packing list")].map((q) => (
                  <span key={q} className="ios-body flex min-h-12 items-center rounded-[14px] border px-3.5">
                    {q}
                  </span>
                ))}
              </div>
              <Composer floating={false} about={t("关于：海边两天", "About: Two days by the sea")} />
            </Sheet>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("打开时，和以前的对话", "Opening it, and earlier conversations")} note={t("先显示上次的内容，标题旁写「加载中」，不给白屏。要分开的对话，历史从底部弹出：能搜，按天分段。", "It opens on what was there last time, with “loading” by the title, never on a blank page. Where conversations are separate, history comes up from below: searchable, by day.")}>
        <Phones shot="chat-history">
          <Phone label={t("刚打开：上次的对话已经在，标题旁写加载中", "Just opened: last time's conversation is there, the title says loading")} caption={t("刚打开：上次的内容 + 「加载中」", "Just opened: last time's, and “loading”")}>
            <Head note={<span className="ios-foot text-muted-foreground">{t("加载中", "Loading")}</span>} />
            <Thread>
              <Day>{t("昨天 21:04", "Yesterday 21:04")}</Day>
              <Mine>{ASK}</Mine>
              {plan()}
              {proposal(true)}
            </Thread>
            <Composer />
          </Phone>
          <Phone label={t("历史对话弹层：搜索、新对话、按天分段", "History in a sheet: search, a new one, sections by day")} caption={t("历史：长按一行改名、删除", "History: long-press a line to rename or delete")}>
            <Head />
            <Thread>
              <Mine>{ASK}</Mine>
              {plan()}
            </Thread>
            <Sheet
              at={0.66}
              title={t("历史对话", "History")}
              actions={
                <Glass>
                  <SquarePen />
                </Glass>
              }
            >
              <span className="ios-body mx-4 mb-2 flex h-11 shrink-0 items-center gap-2 rounded-full bg-muted px-4 text-faint-foreground">
                <Search className="size-[18px]" />
                {t("搜索对话", "Search")}
              </span>
              {[
                { day: t("今天", "Today"), rows: [[t("海边两天怎么排", "Two days by the sea"), "09:20"]] },
                { day: t("上周", "Last week"), rows: [[t("露营的炉子怎么选", "Which camping stove"), t("周四", "Thu")], [t("四个人的睡袋", "Sleeping bags for four"), t("周二", "Tue")]] },
              ].map((s) => (
                <div key={s.day}>
                  <span className="ios-foot block px-4 pt-3 pb-1 font-medium text-muted-foreground">{s.day}</span>
                  {s.rows.map(([title, when], i) => (
                    <ListRow key={title} title={title} end={when} last={i === s.rows.length - 1} />
                  ))}
                </div>
              ))}
            </Sheet>
          </Phone>
        </Phones>
      </Example>

      <Example title={t("尺寸", "Sizes")}>
        <Spec
          rows={[
            [t("正文", "Body"), t("17 / 25，铺满一栏，左右边距 16", "17 / 25, across the column, 16 at the edges")],
            [t("自己的气泡", "Your bubble"), t("最宽 84%，圆角 20，内边距 14 × 8，muted 底", "At most 84% wide, radius 20, padding 14 × 8, on muted")],
            [t("输入框", "Message box"), t("一行 40，最高 140，之后在框里滚；外框圆角 26", "One line 40, up to 140, then it scrolls inside; outer radius 26")],
            [t("↑ ↓ 按钮", "↑ ↓ buttons"), t("44，离输入框 12；离底部 120 以上才出现", "44, 12 above the box; shown from 120 off the bottom")],
            [t("多张图", "Several pictures"), t("高 200，宽按比例，92–260，间距 6", "200 tall, width by shape within 92–260, gap 6")],
            [t("等待", "Waiting"), t("60 秒后写分钟数和在做什么", "Minutes and what it's doing after 60 s")],
          ]}
        />
      </Example>

      <Example title={t("要和不要", "Do and don't")} canvas="none">
        <Rules
          dos={[
            t("回答整条出现，从问题那一行读起", "Show the answer whole and read it from the question"),
            t("只在用户自己拖动列表时，才改「跟不跟最新」", "Change “follow the latest” only when the person drags the list"),
            t("推送来了，对话就在眼前时不弹", "Skip the banner when the conversation is already on screen"),
          ]}
          donts={[
            t("倒置列表：在系统抽屉里往上一推，抽屉就关了", "An inverted list: in a system sheet, a push up closes the sheet"),
            t("助手自己动数据：先出提议卡，点头才算", "An assistant that changes data itself: it proposes, you decide"),
            t("进对话页就弹键盘：多半是来看的", "The keyboard on every visit: most visits are to read"),
          ]}
        />
      </Example>
    </DocPage>
  )
}

const Close = () => (
  <Glass>
    <X />
  </Glass>
)

export function TripPage() {
  return (
    <>
      <TopBar
        back={
          <Glass>
            <ChevronUp className="-rotate-90" />
          </Glass>
        }
        actions={
          <Glass>
            <Ellipsis />
          </Glass>
        }
      />
      <div className="flex flex-1 flex-col gap-4 px-4 pt-[116px]">
        <span className="ios-large-title">{t("海边两天", "Two days by the sea")}</span>
        <Picture of="sea" className="w-full rounded-[20px]" style={{ height: 190 }} />
        <Rows className="-mx-0 border">
          <ListRow icon={<Clock3 />} title={t("周六 09:00 出发", "Leaves Sat 09:00")} sub={t("周日傍晚回来", "Back Sunday evening")} />
          <ListRow icon={<MapPin />} title={t("南边的长沙滩", "The long beach, south")} sub={t("一小时四十分", "1 h 40 min")} />
          <ListRow icon={<Backpack />} title={t("要带的东西", "Packing")} end="4 / 9" last />
        </Rows>
      </div>
    </>
  )
}
