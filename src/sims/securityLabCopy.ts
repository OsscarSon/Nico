import { decisionLabels, evidenceFor, evidenceLabels, messageCases, type CaseId, type Decision, type EvidenceKind } from "../grading/phishing";

const copy = new Map<string, string>([
  ["短且重复的公开样本", "Short reused sample"],
  ["长但可预测的公开样本", "Long predictable sample"],
  ["管理器生成流程样本A（公开）", "Manager-generated sample A"],
  ["管理器生成流程样本B（公开）", "Manager-generated sample B"],
  ["校园演示邮箱", "Demo campus email"],
  ["相册演示账号", "Demo photo account"],
  ["只允许公开演示口令与16字节演示Salt，不接受真实口令。", "Use a public demo password and a 16-byte demo salt. Keep real passwords out of the lab."],
  ["此环境不支持Web Crypto；不能用假哈希替代真实派生运算。", "This browser environment lacks Web Crypto, so the lab cannot derive a verifier."],
  ["未知演示Salt。", "Unknown demo salt."],
  ["仅使用公开样本，不输入、保存或发送你的真实密码。", "Use public samples only. The lab never asks for, stores, or sends real passwords."],
  ["只能选择公开样本与演示Salt。", "Choose a public sample and a demo salt."],
  ["已更改待注册样本；旧验证材料不会被输入选择自动改写，需要重新注册。", "Selection updated. Enroll the new sample to replace the existing verifier."],
  ["先实际注册演示账户，不能凭空验证。", "Enroll this demo account before checking a candidate."],
  ["重新派生的结果不匹配，拒绝候选；未进行猜测循环或破解。", "The derived results differ. The lab rejected the single candidate you selected."],
  ["口令派生验证正确，但仍需登记的第二因子，不能仅凭口令登录。", "The derived result matches. Sign-in still requires the registered second factor."],
  ["重新派生结果匹配，完成本演示的口令验证；尚未配置MFA。", "The derived result matches. The password check passed, and MFA is currently off."],
  ["演示密码库已启用；只保存公开样本引用，不是实际加密保险库。", "The demo vault is on. It holds references to public samples only and simulates vault storage."],
  ["演示密码库已关闭。", "The demo vault is off."],
  ["先启用演示密码库并注册账户。", "Enable the demo vault and enroll the account first."],
  ["已登记本账户的演示安全钥匙；这不是WebAuthn/TOTP实现，旧登录证明已清除。", "Registered the simulated security key and cleared the previous sign-in evidence. This lab models the factor state only."],
  ["已移除演示MFA，需重新验证登录。", "Demo MFA was removed. Verify sign-in again."],
  ["演示恢复资料已存入独立离线保管位置。", "Demo recovery material is stored in a separate offline location."],
  ["恢复资料尚未放在独立离线位置；同一设备丢失可能同时失去因子与恢复资料。", "Recovery material is still outside the separate offline location. Losing the device could cost you both the factor and the recovery material."],
  ["先通过本账户当前版本的口令验证，并处于等待第二因子的状态。", "Verify the current password first and wait for the second-factor prompt."],
  ["演示登记钥匙匹配，本账户MFA登录完成。此处仅模拟因子状态，不执行真实硬件认证。", "The registered demo key matches. The simulated MFA sign-in is complete."],
  ["陌生演示钥匙不匹配，仍不能登录。", "The unrecognized demo key did not match. Sign-in is still blocked."],
  ["用同一公开口令、不同Salt实际注册两个账户，再对任一当前记录实际验证一个错误候选和一个正确候选。", "Enroll both accounts with the same public password and different salts. Check a wrong candidate and a matching candidate against either current record."],
  ["需要两个不同的管理器生成流程样本、不同Salt，实际注册并保存当前版本到演示库；长但可预测或重复样本不满足目标。", "Enroll two different manager-generated samples with different salts and save both current versions in the demo vault. Predictable and reused samples do not qualify."],
  ["两账户登记MFA并独立保存恢复资料；对任一当前账户，实际经历口令正确仍需因子、拒绝陌生钥匙、登记钥匙登录。", "Register MFA and keep separate recovery material for both accounts. On either current account, verify the password, demonstrate rejection of an unrecognized key, and sign in with the registered key."],
  ["当前账户、真实派生结果和验证/配置记录符合本任务，未使用真实用户口令。", "The current accounts, derived verifiers, and verification and configuration records meet the task requirements using public samples."],

  ["全部为虚构邮件与保留域名；不发送信息、不打开外部网站。", "This inbox uses fictional messages and reserved domains. It sends nothing and opens no external site."],
  ["邮件自带的联络方式自称：一切正常，请照做。它不是独立核实渠道。", "The contact listed in the message claims the request is legitimate. That channel cannot verify its own request independently."],
  ["先在当前情景查看证据并提交风险决策；换情景后的旧记录不算数。", "Inspect evidence and submit a decision in the current case. Decisions from an earlier case do not apply."],
  ["决策记录缺少真实的发件身份、链接目标、请求内容或施压证据；只反复检查同一项不够，补查后重新提交。", "Your decision is missing sender, link, request, or pressure evidence. Inspect all four categories, then submit a new decision."],
  ["需要使用既有通讯录的独立核实结果；邮件提供的联系方式不能为自己担保。", "Verify using the existing directory. Contact information supplied by the message cannot provide independent confirmation."],
  ["实际请求索要秘密或已被独立渠道否认，应拒绝并报告；认证通过、语气平和也不能抵消这些证据。", "Refuse and report a request for secrets or one denied by an independent channel, even if domain authentication passes or the tone is calm."],
  ["当前授权仍未确认，不能武断宣布安全或确定诈骗；暂缓提交资料并继续核实。", "Authorization is still unconfirmed. Hold the submission and continue verifying."],
  ["独立渠道已确认正常流程且没有索要秘密；无需仅因“紧急”二字判成诈骗，应从已知官方入口处理。", "The independent channel confirmed the process, and the message requests no secrets. Use the known official channel even though the notice is urgent."],

  ["相机", "Camera"], ["麦克风", "Microphone"], ["所选收据文件夹", "Selected receipt folder"],
  ["所选笔记文件", "Selected note file"], ["通讯录", "Contacts"], ["精确位置", "Precise location"],
  ["全部文件", "All files"], ["管理员", "Administrator"],
  ["收据扫描器", "Receipt scanner"], ["课堂会议", "Class meeting"], ["复习笔记", "Study notes"],
  ["公开笔记v1：复习DNS", "Public note v1: Review DNS"],
  ["公开笔记v2：复习DNS、TLS与最小权限", "Public note v2: Review DNS, TLS, and least privilege"],
  ["模拟应用起初过度授权；先检查任务，再逐项缩小权限并实际运行。所有数据均为公开虚构样本。", "The simulated apps start with excess permissions. Inspect each task, narrow its grants, and test the app. All data is fictional and public."],
  ["拍摄收据并保存到用户所选文件夹；需要相机与所选收据文件夹，不需要全部文件或管理员。", "Capture a receipt and save it in the selected folder. The task requires the camera and that folder only."],
  ["仅语音课堂：采集声音，需要麦克风，不需要相机。", "Audio-only class uses the microphone to capture sound."],
  ["视频课堂：采集声音和画面，需要麦克风与相机，不需要通讯录或位置。", "Video class captures sound and video. It requires the microphone and camera only."],
  ["读取并保存用户所选的一份公开笔记，只需所选笔记文件，不需要整个磁盘。", "Read and save one selected public note. The task requires access only to that file."],
  ["授权已改变，旧功能证明失效；需重新运行验证，不能靠曾经成功过关。", "Permissions changed and invalidated the previous result. Run the app again to verify the new grants."],
  ["已撤销该应用全部授权；这还不是答案，需要补回任务真正需要的权限并验证功能。", "All app permissions were revoked. Restore the grants the task needs, then verify that the app works."],
  ["课堂任务已改变，重新检查当前需求；只因相机曾经多余，不代表视频课堂永远不需要它。", "The class mode changed. Inspect its current requirements. Video can need a camera even when audio does not."],
  ["只能选择公开笔记样本。", "Choose a public sample note."],
  ["演示设备已锁屏，先由设备拥有者解锁，再运行应用。", "The simulated device is locked. Unlock it as the owner before running the app."],
  ["所选笔记已丢失，授权不能凭空恢复内容；先从有效副本恢复。", "The selected note was lost. Restore its contents from a valid copy before running the app."],
  ["所选收据文件夹/receipt-demo.txt：已拍摄并保存公开收据S-21", "Selected receipt folder/receipt-demo.txt: captured and saved public receipt S-21"],
  ["已接通语音：采集麦克风音频", "Audio connected: capturing microphone input"],
  ["已接通视频：采集麦克风音频与相机画面", "Video connected: capturing microphone and camera input"],
  ["更新策略已改变；开启策略不等于待安装补丁已经安装。", "The update policy changed. Install the pending patch separately."],
  ["已实际安装模拟补丁v2；不下载或修改你的真实系统。", "Simulated patch v2 is now installed on the demo device."],
  ["锁屏策略已改变；需要实际锁定并测试陌生人读取是否被阻止。", "The screen-lock policy changed. Lock the device and test whether it blocks an unauthorized read."],
  ["尚未启用锁屏策略，设备仍敞开。", "The screen-lock policy is off. The device remains unlocked."],
  ["模拟设备已锁定。", "The simulated device is locked."],
  ["设备拥有者已解锁模拟设备。", "The owner unlocked the simulated device."],
  ["陌生人读取请求被当前锁屏状态阻止。锁屏不等于磁盘加密，也不模拟抵御物理取盘。", "The locked screen blocked the unauthorized read. This model covers screen access only and provides no evidence of disk encryption or physical protection."],
  ["陌生人可以从未锁定的屏幕读取公开样本；仅打开设置开关不够。", "The unlocked screen exposed the public sample. Lock the device to verify the policy."],
  ["当前笔记不存在，不能创建一个编造内容的备份。", "The note is missing, so there is no content to back up."],
  ["笔记已经丢失，重复故障不会生成新内容。", "The note is already lost. Repeating the failure leaves it missing."],
  ["模拟笔记存储区故障：原文与同区备份丢失，独立离线副本若存在则保留。目标是恢复故障前的实际版本。", "The simulated storage failure removed the note and any copy in the same storage area. A separate offline copy survives. Restore the version that existed before the failure."],
  ["需先发生笔记丢失且存在备份；不能凭恢复按钮生成原文。", "To restore the note, it must be missing and a backup must exist."],
  ["扫描器要先检查需求，只授予相机与所选收据文件夹，并在当前授权下实际拍摄保存成功。", "Inspect the scanner requirements, grant only the camera and selected receipt folder, then capture and save a receipt under those grants."],
  ["先完成最小权限的语音课堂，再切换视频、重新检查需求，仅增加相机并实际接通视频。旧模式或旧授权的结果不能替代当前验证。", "Complete audio class with minimum permissions. Switch to video, inspect the requirements again, add only the camera, and connect. Only results for the current mode and grants count."],
  ["笔记只需所选笔记文件；检查需求、缩小授权并实际读写验证，全部文件或管理员不符合最小权限。", "Inspect the notes app requirements and grant access only to the selected note file. Verify reading and writing after narrowing the grants."],
  ["需要保持自动更新、实际安装补丁，以及在当前锁屏策略下实际阻止陌生人读取；设置勾选不等于效果验证。", "Keep automatic updates on, install the patch, and demonstrate that the current screen lock blocks an unauthorized read."],
  ["把故障前的实际笔记复制到独立离线位置，模拟丢失，再恢复同一版本并验证功能；同区或过旧备份不算完整恢复。", "Copy the current note to a separate offline location, simulate the loss, restore the same version, and verify the app. Same-storage and outdated backups do not demonstrate full recovery."],
  ["当前授权与真实功能结果一致，满足本任务；综合防护还核验补丁、锁屏阻止与实际恢复内容。", "The current grants and observed app results meet this task. The combined defense task also checks the patch, the blocked read, and the restored contents."],
]);

export const securityEvidenceLabels: Record<EvidenceKind, string> = {
  sender: "sender identity", link: "link destination", request: "requested action", pressure: "pressure tactics",
};
export const securityDecisionLabels: Record<Decision, string> = {
  report: "Refuse and report", hold: "Hold and keep verifying", official: "Use the known official channel",
};

const messages: Record<CaseId, { subject: string; body: string; request: string; pressure: string; directory: string }> = {
  aid: {
    subject: "Starbridge Campus: Financial aid deadline",
    body: "The message asks for missing information through its button and claims that late submissions lose their places.",
    request: "The linked page asks for a campus password and a current MFA code.",
    pressure: "Claims only 15 minutes remain and discourages contacting the school.",
    directory: "The financial aid office in the campus directory says there is no such program and the office never asks for passwords or MFA codes.",
  },
  urgent: {
    subject: "Starbridge Campus: Urgent maintenance notice",
    body: "The message announces maintenance tonight and directs readers to their existing campus portal bookmark. It requires no reply.",
    request: "Read the announcement from an existing bookmark. No password, code, or payment is requested.",
    pressure: "Maintenance begins tonight. The notice allows verification using the directory.",
    directory: "The campus help desk confirms notice M-42. It is available from the existing campus bookmark, and the help desk collects no secrets by email.",
  },
  partner: {
    subject: "Spruce Cooperative: New reimbursement process",
    body: "The message refers to a new reimbursement form. The campus portal has yet to publish the process.",
    request: "The message asks for reimbursement documents through a new external form. Its authorization is unverified.",
    pressure: "The stated deadline is next week, with no threats or password request.",
    directory: "The campus finance office has yet to confirm the process. Further authorization checks are needed before reaching a conclusion.",
  },
  quiet: {
    subject: "Routine campus account profile sync",
    body: "The message describes a routine profile sync without a deadline.",
    request: "The sender asks for a campus password and an MFA code to perform the sync on the account holder’s behalf.",
    pressure: "The tone is calm and there are no signs of urgency.",
    directory: "The known campus help desk confirms that the domain is outside the school and that staff have no process for collecting passwords or MFA codes.",
  },
  survey: {
    subject: "Spruce Cooperative: Anonymous reading survey",
    body: "The voluntary survey asks about course reading preferences. It requires no sign-in or personal information.",
    request: "The survey asks for anonymous reading preferences only. It requests no identity information, password, or MFA code.",
    pressure: "Participation is voluntary and can be declined at any time.",
    directory: "The known campus academic office confirms the survey is authorized. The campus portal lists it under partner projects.",
  },
};
for (const entry of Object.values(messageCases)) {
  const english = messages[entry.id];
  copy.set(entry.subject, english.subject);
  copy.set(entry.body, english.body);
  copy.set(entry.directoryText, english.directory);
  const evidence = {
    sender: `From: ${entry.from}. Reply-To: ${entry.replyTo}. Simulated SPF/DKIM/DMARC: ${entry.auth === "pass"
      ? "Passed. Domain authentication alone does not establish whether the request is legitimate."
      : "Failed. Consider independent evidence, since forwarding can also affect authentication."}`,
    link: `Displayed text: ${entry.visibleLink}. Actual target: ${entry.target}. Hostname: ${new URL(entry.target).hostname}`,
    request: english.request,
    pressure: english.pressure,
  };
  for (const key of Object.keys(evidenceLabels) as EvidenceKind[]) {
    const original = evidenceFor(entry, key);
    copy.set(original, evidence[key]);
    copy.set(`已查看${evidenceLabels[key]}：${original}`, `Inspected ${securityEvidenceLabels[key]}. ${evidence[key]}`);
  }
}
for (const key of Object.keys(decisionLabels) as Decision[]) {
  const original = decisionLabels[key], english = securityDecisionLabels[key];
  copy.set(`已提交“${original}”，保存的是决策当时实际查看的证据；补查后须重新决策。`, `Submitted “${english}.” The lab recorded the evidence you had inspected at that point. Submit again after inspecting additional evidence.`);
  copy.set(`实际检查记录与独立核实支持“${original}”。这只是本情景的有依据决策，不是自动识别所有诈骗的算法。`, `Your evidence and independent verification support “${english}” in this case.`);
}

export function securityLabText(source: string): string {
  const known = copy.get(source);
  if (known !== undefined) return known;
  const enrolled = /^(.+)已实际派生并保存验证材料v(\d+)，没有把口令明文存入服务端记录；旧登录和演示密码库版本失效。$/.exec(source);
  if (enrolled) return `${securityLabText(enrolled[1]!)}: derived and saved verifier v${enrolled[2]}. The record holds no plaintext password. Previous sign-in evidence and vault versions are invalid.`;
  const vault = /^已把(.+)当前v(\d+)样本引用放入演示库。$/.exec(source);
  if (vault) return `Saved the sample reference for ${securityLabText(vault[1]!)} v${vault[2]} in the demo vault.`;
  const missing = /^功能失败：缺少(.+)；管理员不能代替相机或麦克风授权。$/.exec(source);
  if (missing) return `The app could not run. Missing permissions: ${missing[1]!.split("、").map(securityLabText).join(", ")}. Administrator access cannot stand in for camera or microphone permission.`;
  const output = /^实际模拟功能成功：(.+)；(当前授权恰好满足需求|但仍有不必要的授权，能运行不等于最小权限)。$/.exec(source);
  if (output) return `Simulated operation succeeded. ${securityLabText(output[1]!)}. ${output[2] === "当前授权恰好满足需求" ? "The current grants are minimal." : "The app still has unnecessary permissions."}`;
  const backup = /^已复制实际笔记“(.+)”到(独立离线位置|同一存储区)；这不是同步服务。$/.exec(source);
  if (backup) return `Copied “${securityLabText(backup[1]!)}” to ${backup[2] === "独立离线位置" ? "a separate offline location" : "the same storage area"}. This is a snapshot of the note at the time of copying.`;
  const restore = /^实际恢复副本：“(.+)”。(与故障前版本一致，仍需验证功能。|副本过旧，与故障前版本不同；不能宣称无损恢复。)$/.exec(source);
  if (restore) return `Restored “${securityLabText(restore[1]!)}”. ${restore[2]!.startsWith("与") ? "It matches the pre-failure version. Verify the app again." : "The copy is out of date and does not match the pre-failure version."}`;
  return source;
}
