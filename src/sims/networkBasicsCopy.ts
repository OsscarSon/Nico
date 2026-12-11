import type { Role } from "../grading/dns";
import type { LayerId } from "../grading/layers";

export const layerTitle: Record<LayerId, string> = {
  app: "Application layer", transport: "Transport layer", network: "Network layer", link: "Link layer",
};
export const translatedHeader: Record<Exclude<LayerId, "app">, string> = {
  transport: "TCP header: source port 52000 → destination port 443",
  network: "IP header: source 192.0.2.10 → destination 203.0.113.10",
  link: "Ethernet header: source interface → next-hop interface",
};
export const layerCopy: Readonly<Record<string, string>> = {
  "应用层：浏览器生成要发送的内容（演示里是 100 字节）。": "Application: The browser creates 100 bytes of content for this demonstration.",
  "传输层：加上 TCP 头，写明交给对方的哪个程序（端口号）。": "Transport: Add the TCP header. The destination port identifies the receiving service.",
  "网络层：再加上 IP 头，写明从哪台设备到哪台设备（IP 地址）。": "Network: Add the IP header with the source and destination IP addresses.",
  "链路层：再加上以太网头，只管这一段线路的下一站。到这里变成比特发出去。": "Link: Add the Ethernet header for the next hop on this link. The frame is sent as bits.",
  "接收方的链路层：确认是给自己的，拆掉以太网头，交给上一层。": "Receiving link layer: Check the frame destination, remove the Ethernet header, and pass the packet up.",
  "接收方的网络层：确认目标 IP 是自己，拆掉 IP 头。": "Receiving network layer: Recognize the local destination IP and remove the IP header.",
  "接收方的传输层：按端口号找到对应的程序，拆掉 TCP 头，把内容交给应用层。": "Receiving transport layer: Use transport endpoint information to deliver the application data.",
  "HTTP、DNS": "HTTP, DNS", "TCP、UDP（端口号）": "TCP, UDP (ports)", "IP（IP 地址）": "IP (IP addresses)", "以太网、Wi-Fi": "Ethernet, Wi-Fi",
  "浏览器决定向网站请求 /index.html 这个页面。": "A browser requests /index.html from a website.",
  "“要什么内容”是程序之间交换的信息，属于应用层（这里是 HTTP）。": "HTTP defines which resource the programs request and exchange. That is an application-layer responsibility.",
  "传输层只管把数据交给对方的哪个程序、要不要保证送到，不关心数据的内容是什么。": "The transport layer handles endpoints and delivery properties without interpreting the requested content.",
  "网络层只管送到哪台设备，不关心里面是一个网页请求还是别的东西。": "The network layer forwards packets toward the destination without interpreting the web request.",
  "链路层只管这一段线路上怎么传，完全不懂内容。": "The link layer handles delivery on this link without interpreting the application content.",
  "在数据前面写上目标端口号 443，让数据交给对方的浏览器程序，而不是别的程序。": "Put destination port 443 in the transport header so the data reaches the intended receiving service.",
  "端口号用来区分同一台设备上的不同程序，由传输层（TCP / UDP）负责。": "Transport protocols such as TCP and UDP use ports to distinguish endpoints on the same host.",
  "应用层决定内容。端口号是用来把数据交给哪个程序的，这是传输层的工作。": "Application protocols define content. Transport protocols use port numbers to distinguish endpoints.",
  "网络层只认设备的 IP 地址，到了设备之后找哪个程序，是上面一层的事。": "IP identifies the host. The layer above IP uses the port to distinguish the endpoint.",
  "链路层只管相邻两台设备之间怎么传，不涉及程序。": "The link layer delivers frames across the local link without selecting a destination application.",
  "根据目标 IP 地址，决定这个数据包下一步往哪个方向转发。": "Choose where to forward a packet based on the destination IP address.",
  "IP 地址和“往哪个方向走”（路由）是网络层的工作。": "IP addressing and routing are network-layer responsibilities.",
  "应用层不管数据怎么走，只管内容。": "The application layer defines content and requests. Forwarding packets belongs to the network layer.",
  "传输层关心的是端口和是否可靠，不决定走哪条路。": "The transport layer handles ports and delivery properties. Routing belongs to the network layer.",
  "链路层只管相邻的下一台设备，不看整条路线，也不看 IP 地址。": "The link layer delivers the frame to the next hop selected by the network layer.",
  "把数据变成 Wi-Fi 的无线电信号，在这一段无线链路上发出去。": "Send a Wi-Fi frame across the current wireless link.",
  "在一段具体的线路（网线、Wi-Fi）上怎么传，属于链路层。": "Sending frames over a specific link, such as Ethernet or Wi-Fi, is a link-layer responsibility in this four-layer model.",
  "应用层离线路很远，它不关心数据是用 Wi-Fi 还是网线传的。": "The application layer does not choose how to transmit frames across a link.",
  "传输层同样不关心底下是什么线路，所以换成网线也不用改它。": "Transport protocol behavior can remain the same when the underlying link changes.",
  "网络层管整条路径上的地址和方向，具体某一段用什么技术传，是链路层的事。": "The network layer handles addressing and routing. The link layer carries the frame across the current link.",
  "TCP 发现有一块数据没有收到，要求对方重新发送。": "TCP detects missing data and retransmits it.",
  "保证数据可靠送到（确认、重传）是 TCP 的功能，属于传输层。": "TCP uses acknowledgments and retransmission to provide reliable transport.",
  "应用层只负责内容。可靠与否是传输层的功能，应用层不用操心。": "In this example TCP handles reliable delivery below the application protocol.",
  "IP 只负责尽力转发，不保证送到，也不会重发。重传是 TCP 做的。": "IP provides best-effort delivery. TCP handles end-to-end retransmission in this example.",
  "链路层只负责一段线路，不知道整条通信是不是丢了数据。": "The link layer covers one hop. TCP tracks end-to-end delivery across the whole path.",
};
export function layerText(source: string) {
  const match = /^(对了，是|不是)(应用层|传输层|网络层|链路层)。(.*)$/.exec(source);
  if (!match) return source;
  const [, outcome, layer, explanation] = match;
  const names: Readonly<Record<string, string>> = { "应用层": layerTitle.app, "传输层": layerTitle.transport, "网络层": layerTitle.network, "链路层": layerTitle.link };
  return `${outcome === "对了，是" ? "Correct:" : "Try again. The answer is not the"} ${names[layer!]?.toLowerCase()}. ${layerCopy[explanation!] ?? explanation}`;
}

export function subnetText(source: string) {
  return source
    .replace(/^对了。/, "Correct. ").replace(/^不对。/, "Try again. ")
    .replace(/\/(\d+) 时，([\d.]+) 的网络地址是 ([\d.]+)，([\d.]+) 的网络地址是 ([\d.]+)。/, "With /$1, $2 has network address $3, and $4 has network address $5. ")
    .replace(/网络地址相同，[所以其实]+在?同一网段。/, "Their network addresses match, so they share a subnet.")
    .replace(/网络地址不同，[所以其实]+不在同一网段。/, "Their network addresses differ, so they are on different subnets.");
}

export const dnsRole: Record<Role, string> = {
  "你": "You", "解析器": "Resolver", "根服务器": "Root server", "TLD 服务器": "TLD server", "权威服务器": "Authoritative server",
};

export function dnsText(source: string) {
  const rules: [RegExp, string][] = [
    [/^先看自己的缓存$/, "Check the resolver cache"],
    [/^把结果带回来$/, "Return the result"],
    [/^([^ ]+) 的 IP 地址是什么？$/, "What is the IP address for $1?"],
    [/^缓存里有 ([^ ]+) 的答案：([^。]+)。不用问任何服务器，直接回答你。$/, "The cached address for $1 is $2. No external queries are needed."],
    [/^谁管 (.+)？$/, "Which server is responsible for $1?"],
    [/^我不知道 ([^ ]+) 在哪，但 ([^ ]+) 归 ([^ ]+) 服务器管，去问它。$/, "Ask the $3 TLD server about $1."],
    [/^我不直接存 ([^ ]+) 的地址，但 ([^ ]+) 由它自己的权威服务器管，去问那一台。$/, "Ask the authoritative server for $2 about $1."],
    [/^([^ ]+) 的地址是 (.+)。$/, "The address for $1 is $2."],
    [/^([^ ]+) 里没有 ([^ ]+) 这个名字。$/, "$1 has no record for $2."],
    [/^([^ ]+) 的 IP 地址是 ([\d.]+)。解析器把答案和“该问谁”都存进缓存。$/, "The IP address for $1 is $2. The resolver caches the answer and the referrals."],
    [/^没有找到 ([^ ]+)。$/, "No result for $1."],
  ];
  for (const [pattern, english] of rules) if (pattern.test(source)) return source.replace(pattern, english);
  return source;
}
