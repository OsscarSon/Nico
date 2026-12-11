import type { TcpKind } from "../grading/tcp";

const messages: Readonly<Record<string, string>> = {
  "同一 LAN：从 A 送达 B，不经过路由器": "Deliver from A to B on the same LAN without using the router.",
  "跨 LAN：从 A 送达 C": "Deliver from A to C across LANs.",
  "冷 MAC 表：从 B 送达 A，观察未知单播泛洪": "Deliver from B to A with an empty MAC table and observe unknown unicast flooding.",
  "远端目标：从 D 经默认网关送达 B": "Deliver from D to B through the default gateway.",
  "选择发送端和目标端，再开始发送。MAC 表只从收到帧的源地址学习。": "Choose a sender and destination, then start sending. The switch learns from each incoming frame’s source MAC address.",
  "当前传输尚未结束，请先逐跳处理完通道。": "This transmission is still in progress. Forward the rest of the frames first.",
  "请选择两个不同的有效端点。": "Choose two different valid endpoints.",
  "通道已空，可以检查送达结果或发起新传输。": "The channel is empty. Check delivery or start another transmission.",
  "路由器丢弃：TTL 已耗尽。": "The router drops the packet because its TTL has expired.",
  "路由器没有匹配的出口路由，丢弃数据包。": "The router found no matching outgoing route and dropped the packet.",
  "还没有完成指定端点的送达。检查发送端、目标端、首跳 MAC，再处理完通道。": "Delivery to the requested endpoints is incomplete. Check the sender, destination, and first-hop MAC, then process the remaining frames.",
  "实际帧地址、IP 或转发路径不符合任务。": "The frame addresses, IP addresses, or forwarding path do not match the task.",
  "送达路径不满足任务：请核对同/跨网段、冷 MAC 表泛洪或默认网关。": "The delivery path differs from the task. Verify the subnet, the empty MAC table, or the default gateway, as applicable.",
  "种子须为 0 到 4294967295 的整数。": "Enter an integer seed between 0 and 4294967295.",
  "请输入 1–36 个 Unicode 码点的非空消息。": "Enter a nonblank message of 1–36 Unicode code points.",
  "每块字符数须为 2–8 的整数。": "Enter an integer from 2 to 8 for the chunk size.",
  "编号重复或数量不符，不能完整重组。": "Reassembly needs the expected number of chunks, each with a unique sequence number.",
  "片段齐了，但顺序不对。按编号用上移/下移排列，再尝试重组。": "All chunks arrived, but their order is wrong. Use Move up or Move down to sort them by sequence number, then retry.",
  "片段内容与发送内容不符，不能输出正确原文。": "The received chunks differ from the sent chunks. The original message cannot be recovered.",
  "编号连续、内容完整，已由收到的片段恢复消息。": "The received chunks are complete and in sequence. The message was recovered.",
  "尚未用完整、正确排序的实际片段重组出消息。": "Reassemble the message from the complete set of received chunks in order.",
  "请实际完成一次乱序到达，再依据编号重排。": "Deliver the chunks out of order, then sort them by sequence number.",
  "本任务还需要先观察丢块导致重组失败，再重发缺块恢复。": "Observe the failed reassembly with a missing chunk, then resend it and recover the message.",
  "已观察缺块失败，并靠重发与排序完整恢复。": "You observed the missing-chunk failure and recovered the message by resending and ordering the chunks.",
  "已将实际乱序到达的片段排好并恢复原文。": "You ordered the chunks that arrived out of sequence and recovered the original message.",
  "服务器监听中。先由客户端启动握手。": "The server is listening. Start the handshake from the client.",
  "通道已满，请先处理现有报文。": "The channel is full. Process the queued packets first.",
  "当前会话已启动；重置实验才能开启新会话。": "A session is already running. Reset the lab to start a new one.",
  "客户端发送 SYN seq=100；SYN 消耗一个序号，等待 SYN-ACK。": "The client sends SYN seq=100. SYN consumes one sequence number. The client awaits SYN-ACK.",
  "双方尚未建立连接，先完成三次握手。": "Complete the three-way handshake before sending data.",
  "停等模型：上一段尚未确认，不能发送下一段。": "In this stop-and-wait model, the next segment must wait until the previous one is acknowledged.",
  "全部数据已确认，无需再次发送。": "All data has been acknowledged.",
  "该报文已不在通道中。": "That packet is no longer in the channel.",
  "服务器收到 SYN，发送 SYN-ACK seq=500 ack=101，等待最后的 ACK。": "The server receives SYN, sends SYN-ACK seq=500 ack=101, and waits for the final ACK.",
  "客户端确认服务器 SYN，进入 ESTABLISHED 并发送 ACK seq=101 ack=501。服务器此时仍等待这个 ACK。": "The client acknowledges the server’s SYN, enters ESTABLISHED, and sends ACK seq=101 ack=501. The server still awaits that ACK.",
  "收到重复 SYN-ACK，再次发送最终 ACK；不重新创建连接。": "A duplicate SYN-ACK prompts another final ACK without creating a new connection.",
  "服务器收到最终 ACK，双方连接建立。纯 ACK 不消耗序号。": "The server receives the final ACK. Both endpoints are established. A pure ACK consumes no sequence number.",
  "报文与当前状态、方向或序列号不符，忽略；不推进接收与确认状态。": "The packet does not match the current state, direction, or sequence number. The receiver and acknowledgment state stay as they are.",
  "推进一个逻辑时刻，不自动投递或重传。": "Advanced the logical clock by one tick. Delivery and retransmission remain manual.",
  "尚无到期的待确认报文；不要把重传当成发送新数据。": "No outstanding packet has reached its timeout. Retransmission repeats an earlier packet.",
  "尚未完成双方建连、原文按序交付和发送端确认。请检查状态、通道与待确认报文。": "Establish both endpoints, deliver the payload in order, and acknowledge it at the sender. Check the channel and outstanding packets.",
  "正常任务要求无丢包，重置当前任务后完成正常建立与传输。": "This task requires loss-free transmission. Reset and complete the handshake and transfer without dropping a packet.",
  "还需要实际丢弃一次握手报文，并通过超时重传恢复连接。": "Drop a handshake packet and recover the connection through timeout retransmission.",
  "还需要实际丢弃数据或数据 ACK，并重传原数据段完成确认。": "Drop a data segment or data ACK, then retransmit the original segment and acknowledge it.",
  "请输入 1–12 个可打印 ASCII 字符；本模型每字符恰为 1 字节。": "Enter 1–12 printable ASCII characters. This model assigns exactly one byte to each character.",
};

export const tcpPacketName: Record<TcpKind, string> = {
  SYN: "SYN", "SYN-ACK": "SYN-ACK", ACK: "ACK (handshake)", DATA: "Data segment (ACK flag)", "DATA-ACK": "ACK (data)",
};
const modelPacket: Readonly<Record<string, string>> = {
  "SYN": tcpPacketName.SYN, "SYN-ACK": tcpPacketName["SYN-ACK"], "ACK（握手确认）": tcpPacketName.ACK,
  "数据段（ACK 标志）": tcpPacketName.DATA, "ACK（数据确认）": tcpPacketName["DATA-ACK"],
};

export function networkLabText(source: string): string {
  if (Object.hasOwn(messages, source)) return messages[source]!;
  const missing = /^无法完整重组：缺少 (#.+)。请等待或重发缺块，不猜测内容。$/.exec(source);
  if (missing) return `Cannot reassemble. Missing ${missing[1]!.replaceAll("、", ", ")}. Wait for those chunks or resend them.`;
  const send = /^(.+)：IP (.+) 保持端到端；首帧目标 MAC 为(默认网关|目标电脑) (\S+)。ARP 映射由已知表直接提供。$/.exec(source);
  if (send) return `${send[1]}: IP ${send[2]} remains end to end. The first frame uses the ${send[3] === "默认网关" ? "default gateway" : "destination host"} MAC ${send[4]}. This model supplies the ARP mapping.`;
  const learn = /^(\S+) 学习源 (\S+) → 端口 (\S+)；(已知单播|未知单播泛洪) → ([^。]+)。$/.exec(source);
  if (learn) {
    const targets = learn[5]!.replaceAll("、", ", ").replace("过滤同入口帧", "filtered on the ingress port")
      .replace("（不回入口，帧目标 MAC 没变）", " (excluding ingress, destination MAC unchanged)");
    return `${learn[1]} learns source ${learn[2]} → port ${learn[3]}. ${learn[4] === "已知单播" ? "Known unicast" : "Unknown unicast flooding"} → ${targets}.`;
  }
  const discarded = /^(\S+) 丢弃：帧目标 MAC 不是本接口，泛洪副本不会被路由出去。$/.exec(source);
  if (discarded) return `${discarded[1]} drops this flooded copy because its destination MAC is not on this interface.`;
  const statusPatterns: [RegExp, string][] = [
    [/^(\S+) 忽略不是发给自己的帧。$/, "$1 ignores frames addressed elsewhere."],
    [/^(\S+) 收到正确的帧与 IP 数据包；路径 (.+)。$/, "$1 receives the correct frame and IP packet. Path: $2."],
    [/^R 按目标 IP (\S+) 匹配直连 \/24 路由 → LAN (\d+)；重新封装：源 MAC (\S+)、目标 MAC (\S+)；IP 不变，TTL 减 1。$/, "The router matches IP $1 to its connected /24 route → LAN $2. It sets source MAC $3 and destination MAC $4, keeps the IP addresses, and decrements the TTL."],
    [/^实际送达 (.+)，路径 (.+)；IP 保持，逐跳 MAC 正确。$/, "Delivered $1 along $2. IP addresses stayed the same, and the MAC addresses were correct at each hop."],
    [/^发送数据段 seq=(\d+)，载荷「(.*)」(\d+) 字节，期待 ACK=(\d+)。$/, "Sent segment seq=$1 with payload “$2” ($3 bytes). Expected ACK=$4."],
    [/^报文被延迟到 t=(\d+)，请先推进逻辑时钟。$/, "The packet is delayed until t=$1. Advance the logical clock."],
    [/^服务器按序接收「(.*)」，ACK=(\d+) 表示下一个期待的字节；应用累计「(.*)」。$/, "The server receives “$1” in order. ACK=$2 is the next expected byte. The application has received “$3”."],
    [/^收到重复数据 seq=(\d+)：不重复交付应用，重发 ACK=(\d+)。$/, "Received duplicate data seq=$1. The application receives no duplicate. The server resends ACK=$2."],
    [/^数据不在期望位置，暂不交付，仍确认下一个期待字节 ACK=(\d+)。本模型不缓存乱序段。$/, "An out-of-order segment arrives. The server still acknowledges the next expected byte with ACK=$1. This model does not buffer the segment."],
    [/^客户端收到有效 ACK=(\d+)，已确认 (\d+) 字节，可以发送下一段。$/, "The client receives ACK=$1. It has $2 acknowledged bytes and can send the next segment."],
    [/^报文 #(\d+) 延迟两个逻辑时刻；延迟不等于丢失。$/, "Packet #$1 is delayed by two ticks and remains in the channel."],
    [/^双方连接成立，原文「(.*)」仅交付一次，(\d+) 字节已确认；恢复证据符合任务。$/, "The connection is established. The application received “$1” once, and $2 bytes were acknowledged. The task’s recovery requirements are met."],
  ];
  for (const [pattern, english] of statusPatterns) if (pattern.test(source)) return source.replace(pattern, english);
  const drop = /^网络丢弃 (.+) #(\d+)；发送端不会立即知道丢包，需要等待确认或超时。$/.exec(source);
  if (drop) return `The network drops ${modelPacket[drop[1]!] ?? drop[1]} #${drop[2]}. The sender waits for acknowledgment or a timeout.`;
  const retry = /^(客户端|服务器)超时重传 (.+)，保持原 seq=(\d+) 和载荷。$/.exec(source);
  if (retry) return `The ${retry[1] === "客户端" ? "client" : "server"} retransmits ${modelPacket[retry[2]!] ?? retry[2]} after timeout, with the same seq=${retry[3]} and payload.`;
  return source;
}
