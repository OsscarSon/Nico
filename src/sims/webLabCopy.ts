import type { Role } from "../grading/dns";
import type { CertificateCase } from "../grading/tls";
import { dnsRole, dnsText } from "./networkBasicsCopy";
import { networkLabText } from "./networkLabCopy";

export const certificateCaseName: Record<CertificateCase, string> = {
  valid: "Valid",
  "wrong-name": "Wrong name",
  untrusted: "Untrusted",
  expired: "Expired",
  tampered: "Altered proof",
};

const messages: Readonly<Record<string, string>> = {
  "每个位置须为0–99整数，用英文逗号分隔。": "Enter integer positions from 0 to 99, separated by commas.",
  "请输入三个0–99的整数位置。": "Enter exactly three integer positions from 0 to 99.",
  "发送三个独立的位置快照；UDP本身不等待确认或重传。": "Send three independent position snapshots. UDP does not wait for acknowledgments or retransmit them.",
  "应用启用编号/时间戳策略：旧序号或超过3逻辑时刻截止期的更新不显示；UDP交付规则没有改变。": "The application uses sequence numbers and timestamps. It ignores older updates and those at least 3 ticks old. UDP delivery still follows the same rules.",
  "应用按到达顺序直接显示，旧位置可能覆盖新位置。": "The application displays updates in arrival order. An older position can overwrite a newer one.",
  "当前三个快照均已发送；重置可开始新实验。": "All three snapshots have been sent. Reset to start another experiment.",
  "该数据报已不在通道中。": "That datagram is no longer in the channel.",
  "数据报仍在延迟中，先推进逻辑时钟。": "The datagram is still delayed. Advance the clock first.",
  "推进1个逻辑时刻；没有任何UDP自动重传。": "Advanced one tick. UDP does not retransmit automatically.",
  "没有可重发的缺失记录，或通道已满。": "There is no missing record to resend, or the channel is full.",
  "TCP对照需要传输与本实验相同的三个位置文本。": "The TCP comparison needs the same three position records as the UDP experiment.",
  "请发送三个实际快照，并处理完当前通道中的数据报。": "Send all three snapshots and process the remaining datagrams in the channel.",
  "按到达直接显示：丢弃中间编号2，先投递3再投递1，观察实际显示倒退；不能只点检查。": "Use arrival-order display. Drop update 2 and deliver update 3 before update 1 to observe the position move backward.",
  "启用新鲜更新策略，先显示3；让旧编号被应用拒绝，再让一个被延迟的数据报超过截止期实际到达。": "Enable the freshness filter and display update 3 first. Deliver an older update for the application to reject, then deliver a datagram after its deadline.",
  "实际丢失与乱序让位置倒退，记录显示UDP没有自动补齐或排序。": "Loss and out-of-order delivery made the displayed position move backward. The log shows that UDP neither filled the gap nor reordered the updates.",
  "UDP仍交付数据报，应用按实际编号和年龄拒绝旧/过期更新，保留最新位置。": "UDP delivered the datagrams. The application used the sequence numbers and ages to reject older or expired updates and keep the newest position.",
  "请输入不含路径、空格或端口的教学主机名。": "Enter a hostname without a path, spaces, or a port.",
  "尚未开始TLS；先要有可用的TCP连接。": "TLS has not started. Establish a TCP connection first.",
  "TCP尚未建立，TLS握手不能凭空完成。": "Establish TCP before attempting the TLS handshake.",
  "收到服务器握手flight：ServerHello、证书/签名与Finished；模拟协商出密钥，尚未核验身份和握手完整性，不能发送HTTP应用数据。": "The client receives the server flight: ServerHello, certificate, signature, and Finished. The model derives keys. HTTP data must wait until the client verifies the server identity and the integrity of the handshake.",
  "证书域名不匹配": "Certificate hostname mismatch",
  "证书链不受信任": "Untrusted certificate chain",
  "证书已过期": "The certificate has expired",
  "证书握手签名或服务器Finished完整性核验失败": "Verification of the handshake signature or server Finished failed",
  "域名、信任链、有效期、握手签名与服务器Finished均核验通过；还需客户端Finished。": "The hostname, trust chain, dates, handshake signature, and server Finished passed verification. The client still needs to send Finished.",
  "客户端发送Finished，服务器核验通过；本教学TLS会话建立，可以传输受保护的HTTP应用记录。": "The client sent Finished and the server verified it. This simulated TLS session can now carry protected HTTP application records.",
  "当前握手状态不允许这项操作；失败的会话需要重新建立，不能跳过核验。": "This operation is unavailable in the current handshake state. Restart the failed session and complete verification.",
  "本实验支持GET、HEAD、POST、DELETE。": "This experiment supports GET, HEAD, POST, and DELETE.",
  "路径需以单个/开头，不含空格、片段#或控制字符，最多200字符。": "Start the path with a single slash and use at most 200 characters. Exclude spaces, fragments (#), and control characters.",
  "Headers与请求体各最多1000字符。": "The headers and request body each allow up to 1,000 characters.",
  "本实验最多12个Header字段。": "This experiment allows up to 12 header fields.",
  "Header值不允许控制字符。": "Header values cannot contain control characters.",
  "Header须逐行写成名称: 值，不允许控制字符。": "Write each header on a separate line as Name: Value. Exclude control characters.",
  "本教学解析器不接受重复Header字段。": "This teaching parser rejects duplicate header fields.",
  "编辑请求；发送后还要让服务器处理，并接收响应。": "Edit and send the request. Then let the server process it and receive the response.",
  "TCP连接尚未建立，不能发送HTTP请求。": "Establish TCP before sending the HTTP request.",
  "HTTPS需要已核验并完成Finished的TLS会话，不能只切换https名称就发送。": "HTTPS requires a verified TLS session with Finished completed. Selecting HTTPS alone does not establish it.",
  "当前请求尚未接收响应，先处理本次交换。": "Finish the current exchange before sending another request.",
  "没有待处理的新请求；不会重复执行POST。": "No new request awaits processing. The server will not run the previous POST again.",
  "还没有可接收的服务器响应。": "There is no server response ready to receive.",
  "还没有完成一次实际请求、服务器处理和响应接收。": "Send a request, let the server process it, and receive the response.",
  "先实际观察404，再修正为GET /lesson并接收200页面。": "Observe a 404 first. Then send GET /lesson and receive a 200 response.",
  "先观察错误媒体类型415，再用application/json与有效note实际创建记录并接收201。": "Observe a 415 first. Then send application/json with a valid note, create a record, and receive a 201 response.",
  "需要实际拒绝错误身份，重建正确TLS，再通过该会话接收GET /lesson的200响应。": "Reject the invalid identity, establish a valid TLS session, then receive a 200 for GET /lesson over that session.",
  "实际请求与服务器响应符合任务，故障证据和修复结果均已记录。": "The request and response meet the task requirements. The simulator recorded both the failure and the recovery.",
  "旧DNS答案：先观察错误目标连接失败，清除答案或等TTL到期，再访问正确页面": "Stale DNS answer: observe a connection fail at the wrong address. Clear the answer or let its TTL expire, then visit the correct page.",
  "握手丢包：丢弃任一握手报文，到期重传恢复，再完成HTTPS访问": "Handshake loss: drop a handshake packet, recover by retransmitting after timeout, then finish the HTTPS visit.",
  "404：先接收并显示错误页，再修正网址路径，显示正确页面": "404: receive and display the error page first. Then correct the URL path and display the requested page.",
  "网址最多240字符。": "The URL can contain up to 240 characters.",
  "请输入完整http://或https://网址。": "Enter a full URL starting with http:// or https://.",
  "本模型只支持HTTP/HTTPS默认端口，不接受凭据或自定义端口。": "This model uses the default ports for HTTP and HTTPS. Remove credentials and custom ports from the URL.",
  "本实验输入完整域名，不使用单标签主机名、IP字面量或IPv6网址。": "Enter a full domain name. This simulation excludes single-label hostnames and URLs with IP literals, including IPv6.",
  "输入网址后开始访问；每个协议阶段都有自己的完成条件。": "Enter a URL and start the visit. Complete each protocol stage in turn.",
  "当前没有待处理DNS步骤。": "No DNS step is waiting to be processed.",
  "DNS步骤已经结束。": "The DNS steps are complete.",
  "已清除DNS答案缓存，保留区指引。已选定的地址和现有连接不会被魔法改写，请重新访问网址触发查询。": "Cleared cached DNS answers and kept zone referrals. The selected address and existing connection remain in place. Start a new visit to look up the address again.",
  "推进一个教学逻辑时刻：DNS答案会到期，未确认握手报文可能达到重传阈值；不自动投递。": "Advanced one simulation tick. Cached DNS answers may expire, and an outstanding handshake packet may reach its timeout. Packet delivery remains manual.",
  "先取得DNS地址，且只能在连接阶段操作握手。": "Resolve the address first, then use the handshake controls during the connection stage.",
  "本课数据阶段使用完整HTTP消息抽象；TCP数据分段/重传见A14和A15。": "This lab exchanges whole HTTP messages. A14 and A15 demonstrate TCP data segments and retransmission.",
  "先完成双方TCP建立，才能继续本次TLS握手。": "Establish both TCP endpoints before continuing the TLS handshake.",
  "先建立本次HTTPS的TCP连接。": "Establish the TCP connection for this HTTPS visit first.",
  "重新建立本次TLS会话，旧握手状态不会沿用。": "Started a fresh TLS session and discarded the previous handshake state.",
  "DNS目标、TCP或TLS阶段尚未完成，不能跳到HTTP请求。": "Complete DNS, TCP, and any required TLS steps before sending the HTTP request.",
  "尚未进入HTTP阶段。": "The HTTP stage has not started.",
  "必须先接收本次实际响应，不能提前显示预制页面。": "Receive the response for this visit before displaying the page.",
  "HEAD/304没有响应体；本实验不提供HTTP缓存副本，不能凭空生成页面。": "HEAD and 304 responses have no body. This model supplies no cached copy to display.",
  "从实际收到的响应体显示内容，不是播放预制访问动画。": "Displayed content from the received response body.",
  "尚未用正确DNS地址、双方TCP连接、已核验TLS和实际GET /lesson响应显示200页面。": "Use the correct DNS address, establish both TCP endpoints, verify TLS, then display the 200 response to GET /lesson.",
  "需要先实际尝试旧缓存地址并失败，再使答案失效并重新查询成功；不能绕过故障直接完成。": "Observe the failed connection using the cached address. Then invalidate that answer and complete a fresh lookup.",
  "本次成功连接还缺少实际握手丢失与到期重传恢复的证据。": "This connection still needs a lost handshake packet and recovery by retransmission after timeout.",
  "需要先实际接收并显示404，再修改网址路径重新访问成功。": "Receive and display the 404 before correcting the URL path and visiting again.",
  "实际DNS→TCP→TLS→HTTP→响应→页面链路完成，且本情景故障与修复证据成立。": "You completed DNS, TCP, TLS, and the HTTP exchange, then displayed the page. The simulator recorded the required failure and recovery.",
};

const dynamicMessages: [RegExp, string][] = [
  [/^发送独立UDP数据报 #(\d+)，应用编号(\d+)，位置(\d+)；不等待之前数据报的ACK。$/, "Sent UDP datagram #$1 with application sequence $2 and position $3 without waiting for earlier acknowledgments."],
  [/^UDP已交付编号(\d+)到应用；应用显示位置(\d+)。$/, "UDP delivered update $1. The application displayed position $2."],
  [/^UDP已交付编号(\d+)到应用；应用丢弃旧编号，保留较新的位置。$/, "UDP delivered update $1. The application rejected the older sequence number and kept the newer position."],
  [/^UDP已交付编号(\d+)到应用；应用丢弃超过截止期的更新。$/, "UDP delivered update $1. The application rejected it because its deadline had passed."],
  [/^控制台丢弃UDP数据报 #(\d+)；UDP不会自动确认或重传。真实端点不会立即知道这次丢失。$/, "The console dropped UDP datagram #$1. UDP provides no automatic acknowledgment or retransmission. Real endpoints do not learn of the loss immediately."],
  [/^数据报 #(\d+) 延迟2个逻辑时刻，不会自动投递。$/, "Datagram #$1 was delayed by 2 ticks. It still needs manual delivery."],
  [/^应用重发编号(\d+)，原测量时间不变；这需要应用自行设计反馈\/超时，本控制台代替该机制，不是UDP自带可靠性。$/, "The application resent update $1 with its original measurement time. The console stands in for application feedback or a timer. UDP itself provides no such recovery."],
  [/^客户端发送ClientHello，声明目标(.+)与协商参数。$/, "The client sent ClientHello with target $1 and parameters for negotiation."],
  [/^已发送(.+)，请求快照固定；HTTP内容在受保护TLS应用记录中（教学模型，不生成密文）。$/, "Sent $1 and saved its request snapshot. The model marks the application records as TLS-protected without generating ciphertext."],
  [/^已发送(.+)，请求快照固定；本次HTTP请求内容可被被动观察者读取。$/, "Sent $1 and saved its request snapshot. A passive observer can read the HTTP request."],
  [/^服务器按实际请求生成(.+)；浏览器还未接收。$/, "The server generated $1 for this request. The browser has yet to receive it."],
  [/^浏览器收到(\d+)；现在才有实际响应体。$/, "The browser received $1 and can now inspect the response body."],
  [/^浏览器收到(\d+)；响应体为空（HEAD\/304不会带回表示正文）。$/, "The browser received $1 with no response body. HEAD and 304 do not carry the representation body."],
  [/^访问(.+)；片段#不会发送给HTTP服务器。先完成DNS，尚无可用地址或连接。$/, "Visiting $1. The browser does not send URL fragments to the HTTP server. Complete DNS to obtain the address before connecting."],
  [/^访问(.+)；片段#不会发送给HTTP服务器。已剔除到期DNS答案。先完成DNS，尚无可用地址或连接。$/, "Visiting $1. The browser does not send URL fragments to the HTTP server. Expired DNS answers were removed. Complete DNS to obtain the address before connecting."],
  [/^SYN到达(.+)，该地址没有本站教学服务，收不到SYN-ACK。DNS有答复不等于地址仍正确；清除答案或等到期后重新访问。$/, "SYN reached $1, where this simulated service is unavailable. No SYN-ACK arrived. Clear the stale DNS answer or let it expire, then start a new visit."],
  [/^显示真实(\d+)错误页；连接与TLS成功不保证资源路径存在。$/, "Displayed the received $1 error page. TCP and TLS can succeed even when the requested resource is missing."],
];

export function webLabText(source: string): string {
  if (Object.hasOwn(messages, source)) return messages[source]!;
  const clock = /^(\[t=\d+\] )(.+)$/.exec(source);
  if (clock) return clock[1]! + webLabText(clock[2]!);
  const dns = /^DNS (.+?) → ([^：]+)：(.*)$/.exec(source);
  if (dns && Object.hasOwn(dnsRole, dns[1]!) && Object.hasOwn(dnsRole, dns[2]!)) {
    return `DNS ${dnsRole[dns[1] as Role]} → ${dnsRole[dns[2] as Role]}: ${dnsText(dns[3]!)}`;
  }
  const rejectedTls = /^(.+)；拒绝此TLS会话，不允许忽略验证后继续。$/.exec(source);
  if (rejectedTls) return `${webLabText(rejectedTls[1]!)}. The client rejected this TLS session. Verification must pass before continuing.`;
  for (const [pattern, english] of dynamicMessages) {
    if (pattern.test(source)) return source.replace(pattern, english);
  }
  return networkLabText(source);
}

const pageText: Readonly<Record<string, string>> = {
  "Nico Academy 从真正收到的HTTP响应显示这门网络实验页面。": "Nico Academy · The network lab page comes from the received HTTP response.",
  "Nico Home 这是虚构教学站点的首页。": "Nico Home · This is the fictional teaching site's homepage.",
  "400 Bad Request HTTP/1.1需要与本站默认端口匹配的Host字段。": "400 Bad Request · HTTP/1.1 requires a Host header that matches this site's hostname and, if supplied, its default port.",
  "404 Not Found 服务器已回应，但这个资源路径不存在。": "404 Not Found · The server responded, and the requested path has no resource.",
  "405 Method Not Allowed 资源不接受该方法。": "405 Method Not Allowed · This resource does not support the request method.",
  "415 Unsupported Media Type 此接口接收application/json，请修改Content-Type。": "415 Unsupported Media Type · The endpoint accepts application/json. Update the Content-Type header.",
  "400 Bad Request 请求体不是合法JSON。": "400 Bad Request · The request body contains invalid JSON.",
  "400 Bad Request JSON需有1–80码点的非空note字符串。": "400 Bad Request · JSON must include a nonblank note string of 1–80 code points.",
  "400 Bad Request 本实验最多32条记录，重置实验后再试。": "400 Bad Request · This experiment allows up to 32 records. Reset the lab and try again.",
  "404 Not Found 该记录不存在。": "404 Not Found · The requested record does not exist.",
};

export function translatedWebPage(source: string) {
  return Object.hasOwn(pageText, source) ? pageText[source] : undefined;
}
