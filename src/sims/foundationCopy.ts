const foundationCopy: Readonly<Record<string, string>> = {
  "原稿": "Original draft",
  "修改稿": "Revised draft",
  "文档在持久存储里。先打开它。": "The document is in persistent storage. Open it first.",
  "模拟断电重启：RAM 和缓存清空，持久存储保留。": "Simulated power loss and restart: RAM and cache were cleared, and persistent storage was retained.",
  "从持久存储加载到 RAM。": "Loaded from persistent storage into RAM.",
  "请先打开文档，RAM 里还没有工作副本。": "Open the document first. RAM does not yet hold a working copy.",
  "只修改了 RAM 工作副本；缓存失效，持久存储尚未改变。": "Only the RAM working copy changed. The cache was invalidated, and persistent storage stayed the same.",
  "保存：RAM 的内容复制到持久存储。": "Saved: The RAM contents were copied to persistent storage.",
  "缓存命中：这次直接读取缓存，不再访问 RAM。": "Cache hit: The read used the cache without accessing RAM.",
  "缓存未命中：从 RAM 读取，并填入缓存。": "Cache miss: Read from RAM and filled the cache.",
  "将修改稿保存到持久存储": "Save the revised draft to persistent storage.",
  "保存后断电重启，再打开修改稿": "After saving, power off and restart, then reopen the revised draft.",
  "连续读取，观察至少一次缓存命中": "Read the working copy repeatedly and observe at least one cache hit.",
  "原文": "Original text",
  "受保护配置": "Protected configuration",
  "新笔记": "New notes",
  "两个进程就绪，CPU 暂时空闲。": "Two processes are ready. The CPU is idle.",
  "只有正在运行的进程完成了一单位工作。": "Only the running process completed one unit of work.",
  "CPU 空闲，没有进程获得工作量。": "The CPU is idle. No process advanced.",
  "编辑器需要先获得 CPU 才能发出写入请求。": "Dispatch the editor to the CPU before requesting a write.",
  "权限拒绝：系统配置只读，原内容未被修改。": "Permission denied: The system configuration is read-only. Its contents did not change.",
  "权限允许：学习笔记已保存。": "Permission granted: The study notes were saved.",
  "只能调度就绪进程；等待中的进程需先收到 I/O 回应。": "Only ready processes can be dispatched. Complete I/O before dispatching a waiting process.",
  "只有运行中的进程可以发出本模型的 I/O 请求。": "In this model, only a running process can request I/O.",
  "这个进程没有等待 I/O。": "This process is not waiting for I/O.",
  "I/O 完成：进程回到就绪队列，不会自动抢占 CPU。": "I/O completed. The process returns to the ready queue without preempting the CPU.",
  "进程状态已更新；最多一个进程占用 CPU。": "Process states updated. At most one process is using the CPU.",
  "让浏览器等待 I/O": "Put the browser process into its I/O wait state.",
  "让编辑器获得 CPU 并推进工作": "Dispatch the editor and advance its work.",
  "保存可写笔记": "Save the writable notes.",
  "观察只读配置写入被拒绝且内容不变": "Observe a denied write to the read-only configuration and confirm that it stays unchanged.",
  "建立 /home/nico/practice 目录": "Create the /home/nico/practice directory.",
  "将 README.txt 复制为 practice/note.txt": "Copy README.txt to practice/note.txt.",
  "进入 practice 并用 cat 查看 note.txt": "Enter practice and read note.txt with cat.",
};

export const foundationText = (source: string) => Object.hasOwn(foundationCopy, source) ? foundationCopy[source]! : source;

const terminalCopy: Readonly<Record<string, string>> = {
  "输入 help 查看支持的命令。这里只操作虚拟文件。": "Enter help to list supported commands. Commands affect only virtual files.",
  "欢迎来到 Nico 命令行。先确认位置，再操作文件。": "Welcome to the Nico command line. Check where you are before working with files.",
  "命令过长，请限制在 240 字符以内。": "The command exceeds the 240-character limit.",
  "引号未闭合，或使用了未支持的管道、重定向、组合命令。请一次输入一条命令。": "Close all quotes and run one command at a time. Pipes, redirection, and combined commands are unsupported.",
  "请输入命令。": "Enter a command.",
  "目录不存在或目标不是目录；用 ls 检查路径。": "The directory does not exist or the target is not a directory. Use ls to check the path.",
  "文件不存在或目标是目录；用 ls 检查文件名。": "The file does not exist or the target is a directory. Use ls to check the filename.",
  "目录不存在或目标不是目录。": "The directory does not exist or the target is not a directory.",
  "（空文件）": "(Empty file)",
  "（空目录）": "(Empty directory)",
  "源文件不存在或是目录；本模型只复制文件。": "The source does not exist or is a directory. This model copies files only.",
  "虚拟权限拒绝：只能在 /home/nico 内创建或复制文件。": "Permission denied in the simulation: You can create or copy files only inside /home/nico.",
  "父目录不存在；先用 mkdir 创建目录。": "The parent directory does not exist. Use mkdir to create it first.",
  "文件已存在，内容保持不变。": "The file already exists. Its contents are unchanged.",
  "目标已存在；本练习不覆盖已有内容，请换一个名字。": "The destination already exists. Choose a different name. This exercise does not overwrite existing content.",
  "虚拟文件数量已达上限，请重置实验后再试。": "The virtual filesystem is full. Reset the experiment to try again.",
  "pwd：当前位置\nls [目录]：列出内容\ncd 路径：进入目录\nmkdir 目录：新建目录\ntouch 文件：新建空文件\ncat 文件：查看内容\ncp 源文件 目标路径：复制文件\n支持引号包住带空格的路径；不支持通配符、管道、重定向或真实系统命令。": [
    "pwd: Show the working directory", "ls [directory]: List contents", "cd path: Change directory",
    "mkdir directory: Create a directory", "touch file: Create an empty file", "cat file: Read contents",
    "cp source destination: Copy a file", "Quote paths containing spaces. Wildcards, pipes, redirection, and host-system commands are unsupported.",
  ].join("\n"),
};

const usage: Readonly<Record<string, string>> = {
  "cd 路径": "cd path", "cp 源文件 目标路径": "cp source destination", "mkdir 目录": "mkdir directory",
  "touch 文件": "touch file", "cat 文件": "cat file", "ls [目录]": "ls [directory]",
};

export function terminalText(source: string) {
  const known = Object.hasOwn(terminalCopy, source) ? terminalCopy[source] : undefined;
  if (known) return known;
  return source
    .replace(/^不支持命令 (.+)。输入 help 查看本练习支持的命令。$/, "$1 is not supported. Enter help to list supported commands.")
    .replace(/^参数不正确。用法：(.+)$/, (_, command) => "Invalid arguments. Usage: " + (Object.hasOwn(usage, command) ? usage[command] : command))
    .replace(/^当前目录：(.+)$/, "Working directory: $1")
    .replace(/^已创建：(.+)$/, "Created: $1");
}
