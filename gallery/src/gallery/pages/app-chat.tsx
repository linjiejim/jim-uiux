import { DocPage, Example, Rules, Spec } from "../doc"
import { t } from "../i18n"
import { AsPage, Phones } from "../phone/frame"
import { DemoPhone } from "../phone/demo"
import { OsSwitch, useOs } from "../phone/platform"

const chat = "chat" as const

export function AppChatPage() {
  const ios = useOs() === "ios"
  return (
    <DocPage
      title={t("手机 · 对话", "Mobile · Chat")}
      lead={t("App 里和助手说话的那一页。每台手机都能操作，从图里的样子开始，往下是整个 App。", "The page where you talk to an assistant in an app. Every phone works: each starts as the example needs it, and goes on as the whole app.")}
      info={t(
        <p>做法、理由、坑和 Expo / React Native 的写法都在文档里。收自四个私有的手机应用，几个应用写法不一样的地方，决策记录写了选哪一个、为什么。</p>,
        <p>How, why, pitfalls and the Expo / React Native side are in the doc. Taken from four private phone apps; where they disagreed, the decision record says which way won and why.</p>,
      )}
      source="references/mobile/chat.md"
    >
      <OsSwitch />
      <Example
        title={t("消息排版", "Laying out messages")}
        note={t("自己说的是右边的浅底气泡，助手的回答是铺满一栏的正文。只有等你处理的东西带框。", "Your words sit in a quiet bubble on the right; the answer is plain text across the column. Only what waits for you gets a frame.")}
      >
        <Phones shot="chat-layout">
          {[false, true].map((dark) => (
            <DemoPhone key={String(dark)} dark={dark} preset={{ home: chat }} label={t("一段对话：右边是自己的问题，下面是助手的回答和一张等确认的提议卡", "A conversation: your question on the right, then the answer and a proposal waiting for a yes")} caption={dark ? t("深色", "Dark") : <AsPage light={t("浅色", "Light")} dark={t("跟着页面", "As the page")} />} />
          ))}
        </Phones>
      </Example>

      <Example
        title={t("等待和到达", "Waiting, then the answer")}
        note={t("不逐字往外蹦。等的时候只有一行「正在回复」，答完整条出现，从你的问题那一行开始读。点前两台，看它答完。", "Nothing types itself out. While you wait there is one line; then the whole answer appears, and you read it from your question down. Press either of the first two to see it land.")}
      >
        <Phones shot="chat-waiting">
          <DemoPhone preset={{ home: chat, thread: "waiting" }} label={t("刚发出去，下面一行正在回复", "Just sent, one line says it is replying")} caption={t("刚发出去", "Just sent")} />
          <DemoPhone preset={{ home: chat, thread: "waited", draft: t("能骑车的优先", "Cycling first, please") }} label={t("等了两分钟，写明在查什么；输入框里已经写了下一句", "Two minutes in, it says what it is looking up; the next line is already typed")} caption={t("满一分钟：说等了多久、在做什么。下一句可以先写", "After a minute: how long, and doing what. You can write the next line meanwhile")} />
          <DemoPhone preset={{ home: chat, thread: "landed", draft: t("能骑车的优先", "Cycling first, please") }} label={t("回答到了，问题停在屏幕最上面，长回答从头开始读", "The answer is in: the question sits at the top and a long answer reads from its start")} caption={t("到了：问题停在顶上，长回答从头读，不跳到末尾", "It's in: your question at the top, a long answer from its first line")} />
        </Phones>
      </Example>

      <Example
        title={t("回到最新，回到自己那句", "Back to the latest, back to your line")}
        note={t("往上翻时右下角是 ↓，带期间来的条数；自己最后那句被长回答顶出屏幕时，上面多一个 ↑。长按一条是小菜单。", "Reading further up, ↓ shows what came since; when a long answer pushes your last line off the screen, ↑ joins it. Long-press a message for its menu.")}
      >
        <Phones shot="chat-jump">
          <DemoPhone preset={{ home: chat, thread: "reading", readingAt: 140 }} label={t("看历史时右下角有向上和向下两个按钮", "Two round buttons at the lower right while reading history")} caption={t("↑ 到我最后那句，↓ 到最新", "↑ to my last line, ↓ to the latest")} />
          <DemoPhone preset={{ home: chat, thread: "asked", open: "held" }} label={t("长按一条消息弹出复制、引用、回到开头", "A long press opens copy, quote and go to its start")} caption={t("长按：菜单从手指旁边出来", "Long press: the menu opens by the finger")} />
        </Phones>
      </Example>

      <Example title={t("卡片", "Cards")} note={t("助手只说摆哪张卡，数字由 App 自己算。它的提议点了头才生效，处理完收成一行，留在原处。", "The assistant names the card; the app works out the numbers. A proposal takes effect on your yes, then folds to one line where it was.")}>
        <Phones shot="chat-cards">
          <DemoPhone height={600} preset={{ home: chat, thread: "chart" }} label={t("App 自己画的数据卡", "A data card drawn by the app")} caption={t("数据卡：App 从自己的数据里画", "Data: drawn by the app from its own records")} />
          <DemoPhone height={600} preset={{ home: chat, thread: "offer" }} label={t("提议卡，两个按钮等你决定", "A proposal with two buttons")} caption={t("提议：点了头才生效，能撤销", "Proposal: nothing before your yes, and it can be undone")} />
          <DemoPhone height={600} dark preset={{ home: chat, thread: "done" }} label={t("处理完的卡收成一行；另一张卡出错，只在原处说一声", "The decided card folds; another one failed and says so in place")} caption={t("处理完收成一行。一张卡画不出来，只坏它自己", "Decided: folded. A card that can't be drawn breaks only itself")} />
        </Phones>
      </Example>

      <Example title={t("图片", "Pictures")} note={t("一张按原比例；多张排成一行左右滑，划到气泡外的屏幕边缘。点开全屏，左右翻，往下拉收起，双击放大。", "One keeps its shape; several share a line that scrolls to the screen's edge. Tap for full screen: swipe through, pull down to put away, double-tap to come closer.")}>
        <Phones shot="chat-images">
          <DemoPhone preset={{ home: chat, thread: "one" }} label={t("单张图片按原比例显示", "One picture at its own shape")} caption={t("一张：按原比例，最大 220", "One: its own shape, 220 at most")} />
          <DemoPhone preset={{ home: chat, thread: "many" }} label={t("多张图片排成一行，右边露出半张", "Several pictures in one line, the next one half visible")} caption={t("多张：一行，高 200，右边露出下一张", "Several: one line, 200 tall, the next one peeking in")} />
          <DemoPhone preset={{ home: chat, thread: "many" }} start={{ covers: [{ name: "viewer", props: { pics: ["sea", "hill", "town", "camp", "dusk"], at: 1, dark: true } }] }} label={t("全屏看图，第 2 张", "Full screen, the second picture")} caption={t("看大图：往下拉，对话渐渐露出来", "Full screen: pull down and the conversation shows through")} />
        </Phones>
      </Example>

      <Example title={t("输入框和键盘", "The message box and the keyboard")} note={t("一行起，写多了长高，发出去回到一行。背景铺到屏幕底，键盘起来时贴着键盘走。点别的地方收键盘。", "One line to start; it grows as you write and shrinks once sent. Its ground reaches the bottom edge, and it rides on the keyboard. Press anywhere else to put the keyboard away.")}>
        <Phones shot="chat-composer">
          <DemoPhone
            preset={{ home: chat, thread: "earlier", typing: true, quote: t("周六上午出发，中午到；下午沿海边走…", "Saturday: leave in the morning, arrive by noon…"), draft: t("改成下午出发可以吗？上午还有点事，十二点以后都行", "Could we leave in the afternoon? I'm busy until noon") }}
            label={t("键盘弹起，输入框写了两行，带着引用", "Keyboard up, two lines typed, a quote attached")}
            caption={t("回车是换行，用按钮发", "Return makes a new line; the button sends")}
          />
          <DemoPhone preset={{ home: chat, thread: "earlier", open: "attach" }} label={t("加号菜单从按钮旁边弹出：拍照、相册、文件", "The plus menu opens beside its button: camera, photos, files")} caption={t("＋ 里收着不常用的，菜单从按钮旁边出来", "+ keeps the rarer things; its menu opens beside it")} />
        </Phones>
      </Example>

      <Example title={t("附件和分享进来的东西", "Attachments and what other apps share")} note={t("选好就开始传，传着的、没传上的都看得见，去掉坏的才能发。别的 App 分享来的先放进输入框，不自己发。", "Uploading starts as you pick. What's on its way and what failed is visible, and a failed one must go before sending. What another app shares waits in the box; it never sends itself.")}>
        <Phones shot="chat-attachments">
          <DemoPhone height={600} preset={{ home: chat, thread: "earlier", draft: t("看看这几张", "Have a look at these"), tray: [{ of: "camp" }, { of: "town", state: "up" }, { of: "hill", state: "bad" }] }} label={t("三个附件，一个在上传，一个失败", "Three attachments, one uploading, one failed")} caption={t("失败的描红，说清怎么办", "A failed one is outlined, with what to do")} />
          <DemoPhone height={600} preset={{ home: chat, thread: "earlier", draft: t("按这个时间排", "Plan around these times"), tray: [{ name: t("渡轮时刻表.pdf", "ferry-times.pdf") }, { of: "sea" }] }} label={t("从别的应用分享来的文件，停在输入框里等你补一句", "A file shared from another app, waiting in the box for a line from you")} caption={t("分享进来的：等你补一句再发", "Shared in: waits for a word from you")} />
        </Phones>
      </Example>

      <Example title={t("发出去以后", "After sending")} note={t("自己那句马上出现，位置一直不变。状态只写在最后一句下面；没答出来，就地给重试。", "Your line shows at once and stays put. Its state is written under the last one only; when no answer comes, the retry is right there.")}>
        <Phones shot="chat-status">
          <DemoPhone height={600} preset={{ home: chat, thread: "sending" }} label={t("发送中和已读", "Sending, then read")} caption={t("发送中 → 已读", "Sending → Read")} />
          <DemoPhone height={600} preset={{ home: chat, thread: "stopped" }} label={t("停下来的回答留着已经写出的部分", "A stopped answer keeps what was written")} caption={t("停下：留着写出来的，说明是停的", "Stopped: what was written stays, and says so")} />
          <DemoPhone height={600} preset={{ home: chat, thread: "failed" }} label={t("没有答出来，就地写明并给重试", "No answer: said in place, with a retry")} caption={t("没答出来：就地说，一键重问", "No answer: said in place, ask again with one tap")} />
        </Phones>
      </Example>

      <Example title={t("从哪一页都能问", "Ask from any page")} note={t("右下角一个按钮，点了在当前页上弹出同一个对话，带着「关于：这一页」。带的东西看得见，也去得掉。", "One button at the lower right opens the same conversation over the page, carrying what the page is about. You can see what it carries, and drop it.")}>
        <Phones shot="chat-summon">
          <DemoPhone start={{ pages: [{ name: "trip", props: { id: "sea" } }] }} label={t("详情页右下角的助手按钮", "The assistant's button on a detail page")} caption={t("每页同一个位置；键盘起来时让开", "Same place on every page; it steps aside for the keyboard")} />
          <DemoPhone start={{ pages: [{ name: "trip", props: { id: "sea" } }], sheet: { name: "chat", props: { about: t("海边两天", "Two days by the sea") }, at: 0.5, grows: true } }} label={t("从底部弹出的对话，带着关于海边两天和两个问题", "The conversation in a sheet, about this trip, with two questions to pick")} caption={t("弹层里：带着这一页，最多两个现成的问题", "In a sheet: about this page, with two ready questions at most")} />
        </Phones>
      </Example>

      <Example title={t("打开时，和以前的对话", "Opening it, and earlier conversations")} note={t("先显示上次的内容，标题旁写「加载中」，不给白屏。要分开的对话，历史从底部弹出：能搜，按天分段，长按改名、删除。", "It opens on what was there last time, with “loading” by the title, never on a blank page. Where conversations are separate, history comes up from below: searchable, by day, long-press to rename or delete.")}>
        <Phones shot="chat-history">
          <DemoPhone preset={{ home: chat, thread: "earlier", stale: true }} label={t("刚打开：上次的对话已经在，标题旁写加载中", "Just opened: last time's conversation is there, the title says loading")} caption={t("刚打开：上次的内容 + 「加载中」", "Just opened: last time's, and “loading”")} />
          <DemoPhone preset={{ home: chat, thread: "earlier" }} start={{ sheet: { name: "history", at: 0.66, grows: true } }} label={t("历史对话弹层：搜索、新对话、按天分段", "History in a sheet: search, a new one, sections by day")} caption={t("历史：长按一行改名、删除", "History: long-press a line to rename or delete")} />
        </Phones>
      </Example>

      <Example title={t("尺寸", "Sizes")}>
        <Spec
          rows={[
            [t("正文", "Body"), ios ? t("17 / 25，铺满一栏，左右边距 16", "17 / 25, across the column, 16 at the edges") : t("16 / 24，铺满一栏，左右边距 16", "16 / 24, across the column, 16 at the edges")],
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
