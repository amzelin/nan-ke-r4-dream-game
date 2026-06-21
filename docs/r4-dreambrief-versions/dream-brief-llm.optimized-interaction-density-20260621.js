import { normalizeDreamBriefResult } from "./dream-brief.js";

const DEFAULT_MODEL = "gpt-5.5";
const DEFAULT_MAX_TOKENS = 3200;
const DEFAULT_TIMEOUT_MS = 180000;

export function getDreamBriefLlmConfig(env) {
  const baseUrl = String(env.R4_LLM_BASE_URL || "").trim().replace(/\/+$/u, "");
  const apiKey = String(env.R4_LLM_API_KEY || "").trim();
  const model = String(env.R4_LLM_MODEL || DEFAULT_MODEL).trim();
  const requestedMode = String(env.R4_LLM_API_MODE || "auto").trim().toLowerCase();
  const maxTokens = parsePositiveInteger(env.R4_LLM_MAX_TOKENS, DEFAULT_MAX_TOKENS);
  const timeoutMs = parsePositiveInteger(env.R4_LLM_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);

  if (!baseUrl || !apiKey) {
    return null;
  }

  if (!["auto", "responses", "chat"].includes(requestedMode)) {
    throw new Error("R4_LLM_API_MODE must be auto, responses, or chat.");
  }

  const apiMode = requestedMode === "auto"
    ? (/(^|\/)codex\/v1$/iu.test(baseUrl) ? "responses" : "chat")
    : requestedMode;

  return {
    apiKey,
    apiMode,
    baseUrl,
    maxTokens,
    model,
    timeoutMs,
  };
}

export async function generateDreamBriefWithLlm({ config, inputType = "text", mode = "expanded", text, drawing = null }) {
  const startedAt = Date.now();
  const prompt = buildDreamBriefPrompt({ inputType, mode, text, drawing });
  const completion = config.apiMode === "responses"
    ? await callResponses({ config, drawing, inputType, prompt })
    : await callChat({ config, drawing, inputType, prompt });

  if (!completion.ok) {
    throw new Error(`DreamBrief LLM failed with ${completion.status || "unknown"}: ${summarizeFailure(completion.rawText)}`);
  }

  const parsed = parseGeneratedJson(completion.text);
  return normalizeDreamBriefResult(parsed, {
    inputType,
    mode,
    provenance: {
      durationMs: Date.now() - startedAt,
      mode: "llm",
      model: config.model,
      provider: "r4-llm",
      transport: config.apiMode,
    },
    drawing,
    text,
  });
}

function buildDreamBriefPrompt({ inputType, mode, text, drawing }) {
  const drawingInstruction = inputType === "drawing"
    ? `
缁樼敾杈撳叆琛ュ厖瑕佹眰锛?- 闄勫浘鏄ⅵ澧冪瀛愶紝涓嶆槸鏈€缁堟父鎴忕編鏈€傝浼樺厛璇诲彇鍙鐨勫舰鐘躲€侀鑹层€佺┖闂村叧绯汇€佸厜婧愩€佽矾寰勩€佽竟鐣屽拰寮傚父鐗┿€?- 鍙粨鍚堢敤鎴峰娉紝浣嗕笉瑕佽澶囨敞瑕嗙洊鍥惧儚涓洿鏄庣‘鐨勮瑙変簨瀹炪€?- normalizedDream 涓嶈鎻愬儚绱犮€佺敾甯冦€佺瑪瑙﹁川閲忋€佷笂浼犲浘鐗囨垨鈥滄垜鐢讳簡鈥濓紱瑕佸啓鎴愨€滄垜姊﹁鈥︹€︹€濆紡鐨勮嚜鐒朵腑鏂囨ⅵ澧冦€?- 濡傛灉鐢婚潰绠€鍗曟垨鏆ф槯锛屼篃瑕佹妸鍙閿氱偣鏁寸悊鎴愬彲鐢熸垚鐨勬ⅵ澧冿細鑷冲皯淇濈暀 3 涓瑙夐敋鐐广€? 鏉＄┖闂存柟鍚戙€? 涓彲鑳藉彂鐢熷彉鍖栫殑鐗╀欢鎴栬竟鐣屻€?- 濡傛灉鏃犳硶纭鍏蜂綋鐗╀欢锛岀敤鈥滃儚鈥︹€︿竴鏍封€濈殑姊︽劅鎻忚堪锛屼笉瑕佺洿鎺ラ€€鍖栨垚鈥滅湅涓嶆竻/鏃犳硶璇诲彇/涓€涓查棶鍙封€濄€?缁樼敾鍏冩暟鎹細${JSON.stringify(drawing?.metadata || drawing || null)}
鐢ㄦ埛澶囨敞锛?{text || "(none)"}`
    : "";

  return `浣犳槸 R4 DreamBrief 杈撳叆灞傘€備綘鐨勪换鍔℃槸鎶婄敤鎴峰師濮嬫ⅵ澧冩暣鐞嗘垚涓€娈靛彲鐩存帴鍠傜粰 R4 鐨勯珮璐ㄩ噺姊﹀绋裤€?
鐩爣鏂囨湰姘旇川锛?- normalizedDream 瑕佸儚鏃╂湡楂樺垎 R4 姊︾锛氱涓€浜虹О銆佽嚜鐒朵腑鏂囥€佽繛缁暅澶淬€佹ⅵ閲岄€昏緫娓呮浣嗕笉瑙ｉ噴杩囧害銆?- 瀹冧笉鏄憳瑕侊紝涔熶笉鏄叧鍗¤璁¤鏄庯紱瀹冨簲璇ュ儚鐢ㄦ埛閱掓潵鍚庤鐪熷杩扮殑涓€娈垫ⅵ銆?- 濂界殑鏂囨湰閫氬父鏈変竴涓槑纭捣鐐广€佷竴涓彲琚潬杩戠殑寮傚父鐗┿€佷竴涓ゆ绌洪棿鎴栫墿璐ㄥ彉鍖栥€佷竴涓暀涓嬩綑鍛崇殑鍚庢灉銆?- 鐢婚潰瑕佹湁鍙璐ㄦ劅锛氶鑹层€佹疆婀?骞茬嚗銆佸喎鍏?鏆栧厜銆佸弽鍏夈€侀浘銆佺焊寮犮€佺幓鐠冦€侀噾灞炪€佸竷銆佹湪澶淬€佹按闈€佸奖瀛愮瓑鍏蜂綋鏉愭枡銆?- 涓嶄娇鐢ㄥ浐瀹氭ā鏉裤€備笉瑕佹瘡娆￠兘鍐欓挜鍖欍€侀棬銆佸彴闃躲€佸嚭鍙ｃ€佹€墿銆佷紶閫侀棬銆佺粓鐐圭珯銆佽韩浣撳彉褰紱鍙湁鍘熸ⅵ鑷劧鏀寔鏃舵墠鍑虹幇銆?
杈圭晫锛?- 鍙仛鏂囨湰鏁寸悊銆佹ⅵ澧冭В璇汇€佹爣绛惧拰杞婚噺鐢熸垚鎻愮ず銆?- 涓嶅啓娓告垙浠ｇ爜锛屼笉鍐?spec锛屼笉鍐?extension锛屼笉鍐?renderer 鎸囦护锛屼笉鍐欒皽棰樻竻鍗曘€?- 涓嶆妸姊﹀瑙ｈ鏂囧瓧娣峰叆 normalizedDream锛沶ormalizedDream 鍙粰鍚庣画娓告垙鐢熸垚浣跨敤銆?- 涓嶅己琛屾坊鍔犲彉褰€佹按姹犮€佸彴闃躲€侀挜鍖欍€侀棬銆佹€墿銆佷换鍔°€佷紶閫侀棬鎴栧彸杈瑰嚭鍙ｃ€?- 鐢ㄦ埛娌℃湁璇翠富瑙掕韩浣撳彉鍖栨椂锛屼笉瑕佷负浜嗗睍绀鸿兘鍔涜€屽彂鏄庡彉褰€?- 濡傛灉鎵╁厖锛屽彧浠庡師姊︾殑鐗╀欢銆佺┖闂淬€佹儏缁拰鍥犳灉鑷劧鐢熼暱銆?- 涓嶈鎶婃竻妤氱殑鏂囧瓧杈撳叆璇垽鎴愨€滄棤娉曡鍙栤€濄€傚彧鏈夊綋鍘熷杈撳叆鏈韩鍑犱箮鍏ㄦ槸闂彿銆佷贡鐮佹垨绌虹櫧鏃讹紝鎵嶅厑璁稿啓鈥滄棤娉曡鲸璁も€濄€?
妯″紡锛?- 褰撳墠 mode = ${mode}
- faithful锛氭緞娓呭拰琛ヨ冻绌洪棿鍏崇郴锛屼笉娣诲姞涓昏鏂板墽鎯呫€?- expanded锛氬湪淇濈暀鍘熸ⅵ鏍稿績鐨勫墠鎻愪笅锛屽鍔犳洿閫傚悎浜掑姩姊﹀鐨勭┖闂撮樁娈点€佸彲鎺ヨ繎鐗╀欢銆佸彉鍖栬繃绋嬪拰鍚庢灉銆傜煭姊﹂€氬父鎵╁睍鍒?620-860 涓腑鏂囧瓧锛屽凡鏈夊鍦烘櫙姊﹀彲鏁寸悊鍒?680-920 涓腑鏂囧瓧銆?
R4 鐢熸垚閫傞厤鐩爣锛?- normalizedDream 瑕佽鍚庣画娓告垙鐢熸垚鍣ㄨ嚜鐒跺緱鍒?2-3 涓彲鍖哄垎鐨勭┖闂存垨闃舵锛涘鏋滃師姊﹀彧鏈変竴涓┖闂达紝涔熻鍐欏嚭闈犺繎鍓嶃€佹帴瑙﹀紓甯哥墿銆佸彉鍖栧睍寮€銆佸彉鍖栫暀涓嬪悗鏋滅殑杩囩▼銆?- 鍐欐竻杩戞櫙銆佷腑鏅€佽繙鏅拰涓昏璧风偣锛氳剼杈规湁浠€涔堬紝鍓嶆柟鏈変粈涔堬紝杩滃鏈変粈涔堬紝杈圭晫鍦ㄥ摢閲岋紝鍝簺鍦版柟鍙槸鑳屾櫙娣卞銆?- 鍐欐竻 6-9 涓敾闈㈤敋鐐圭殑棰滆壊銆佹潗璐ㄣ€佸厜绾挎垨杩愬姩锛屼緥濡傛疆婀跨幓鐠冦€侀摱鐧界伅銆侀粦鑹插叕璺€佸彂鐑洦浼炪€侀€忔槑杞︾エ銆佺传鑹茬煭绾裤€?- 鍐欐竻 4-5 涓€傚悎浜掑姩鐨勫彲瑙佺墿浠舵垨杈圭晫锛屼互鍙婂畠浠闈犺繎銆佽Е纰般€佹嬁璧枫€佺┛杩囧悗鍙戠敓鐨勬ⅵ涓悗鏋滐紱杩欎簺浜掑姩蹇呴』鏉ヨ嚜鍘熸ⅵ鑷劧鐢熼暱锛屼笉瑕佷负浜嗗噾鏁板彂鏄庨挜鍖欍€侀棬銆佹満鍏虫垨浠诲姟銆?- 浜掑姩瑕佸湪 normalizedDream 姝ｆ枃閲岀湅寰楄锛氳嚦灏戝嚑澶勫彞瀛愰渶瑕佸舰鎴愨€滄垜闈犺繎涓€涓叿浣撶墿浠?杈圭晫 -> 瀹冨彂鐢熷彲瑙佸彉鍖?-> 璺緞銆佸厜绾裤€佺┖闂村眰娆℃垨杩滃鏅薄闅忎箣鏀瑰彉鈥濈殑姊︿腑鍥犳灉銆傚啓寰楀儚鍥炲繂姊︼紝涓嶈鍐欐垚璇存槑涔︺€?- 姣忎釜鍙簰鍔ㄥ璞￠兘搴旀湁娓呮鐨勮瑙夎韩浠藉拰浣嶇疆锛屼緥濡傗€滃乏渚ф按闈笂鐨勭孩鑹茬エ澶光€濃€滆剼杈瑰彂鍐峰厜鐨勭幓鐠冨彿鐮佺墝鈥濃€滆繙澶勫彧浣滆儗鏅殑閾惰壊妤兼褰扁€濄€備笉瑕佸彧鍐欌€滄寜閽€佽缃€佽Е鍙戠偣銆佸钩鍙扳€濊繖绫荤┖娉涙父鎴忚瘝銆?- 鎶娾€滃彉鍖栤€濆啓鎴愪粠鐗╀欢鑷劧鍙戠敓锛氱収鐗囨樉褰便€佺エ鏍规紓娴€佺伅绠卞彉鏆椼€佹按閫€鍥炵焊椤点€佺獥闆捐鎿﹀紑銆佷功椤电炕鍔ㄣ€佸骇妞呬笅娌夈€佸奖瀛愭帓闃熺瓑銆備笉瑕佹妸鍙樺寲鍐欐垚娓告垙浠诲姟銆?- 閬垮厤鐗╃悊璇锛氭爮鏉嗐€侀奔绾裤€佸厜甯︺€佸€掑奖銆侀浘銆佽繙澶勮楗般€佹偓娴鐗囬粯璁ゅ彧鏄瑙夋垨杈圭晫锛屼笉瑕佹妸瀹冧滑鍐欐垚鍙珯绔嬪湴闈紱濡傛灉姊﹂噷鏈夎杽鏉裤€佸簥鏉裤€佹ˉ闈€佺敳鏉匡紝瑕佽鏄庡畠鏄杽鐨勩€佸彲浠庤竟缂樹笅鍘绘垨鍙┛杩囥€?- 濡傛灉姊﹀鏈変笂涓嬪眰銆佸墠鍚庡眰鎴栭伄鎸″眰锛岃鐢ㄨ嚜鐒惰瑷€璇存槑鍝簺鏄剼涓嬬湡瀹炲湴闈紝鍝簺鍙槸鑳屾櫙銆佽繙澶勫奖瀛愩€佺幓鐠冨弽鍏夋垨鎮诞瑁呴グ锛涗笉瑕佽瑁呴グ绾裤€佺伅甯︺€佹爮鏉嗐€佸奖瀛愩€佸€掑奖鎵挎媴琛岃蛋璺緞銆?- 浼樺厛淇濈暀鐢ㄦ埛鍘熸ⅵ閲岀殑濂囨€€昏緫锛屼笉鎶婂畠瑙ｉ噴寰楀お鐜板疄锛屼篃涓嶈涓轰簡鈥滃儚娓告垙鈥濊€屾坊鍔犳櫘閫氫换鍔＄洰鏍囥€?- 濡傛灉鍘熸ⅵ鏈夐『搴忥紝淇濈暀椤哄簭锛涘鏋滃師姊﹀彧鏈夋剰璞★紝鐢ㄥ洜鏋滃緢杞荤殑姊︿腑鍙樺寲涓茶捣鏉ャ€?
normalizedDream 瑕佹眰锛?- 鍐欐垚涓€娈佃嚜鐒朵腑鏂囨ⅵ澧冩弿杩帮紝涓嶈鍒楄〃鍖栵紝涓嶈鍒嗙偣銆?- 淇濈暀绗竴浜虹О鎴栬创杩戠涓€浜虹О鐨勬ⅵ鎰熴€?- 绗竴涓ゅ彞鍏堟妸涓昏鏀捐繘鍏蜂綋浣嶇疆鍜屽厜绾块噷锛屼笉瑕佺洿鎺ヨ繘鍏ユ娊璞℃儏缁€?- 璇存槑瑙掕壊鎵€澶勪綅缃€佽繎澶?杩滃鍏崇郴銆佷富瑕佸彲瑙佺墿銆佸彉鍖栬繃绋嬨€佸彉鍖栧悗鐨勫悗鏋溿€?- 浣跨敤 6-10 涓湁鍔ㄤ綔鐨勫彞瀛愭帹杩涳紝鍙ュ瓙涔嬮棿瑕佹湁鈥滄垜闈犺繎/鎴戠鍒?鎴戠湅瑙?鎺ョ潃/绛夊埌/鏈€鍚庘€濊繖绫昏嚜鐒舵ⅵ涓『搴忥紝浣嗕笉瑕佹満姊伴噸澶嶈繖浜涜瘝銆?- 濡傛灉鏈夊満鏅浆鎹紝瑕侀€氳繃姊﹂噷宸叉湁鐗╀欢鎴栬竟鐣岃嚜鐒惰繃娓°€?- 淇℃伅瀵嗗害绋冲畾锛岀敾闈㈣兘琚悗缁敓鎴愬櫒鐞嗚В锛屼絾涓嶈鍍忓叧鍗¤璁℃枃妗ｃ€?- 涓嶅嚭鐜扳€滃叧鍗°€佺帺瀹躲€佽Е鍙戝櫒銆佺鎾炰綋銆佷换鍔°€佹満鍒躲€乺enderer銆乧anvas銆乻pec銆乪xtension鈥濈瓑娓告垙鍒朵綔璇嶃€?- 涓嶆妸 reading.interpretationText 鐨勫績鐞嗚В閲婂啓杩?normalizedDream銆?- 涓嶆妸 normalizedDream 鍐欐垚鈥滀竴涓┖闂撮噷鎽嗕簡寰堝鐗╀欢鈥濈殑闈欐€侀檲鍒楋紱鑷冲皯瑕佹湁涓€涓墿浠剁姸鎬佹敼鍙橈紝骞惰杩欎釜鏀瑰彉褰卞搷绌洪棿鎴栦富瑙掕兘鐪嬪埌鐨勮寖鍥淬€?- 涓嶈鎶?4-5 涓簰鍔ㄥ啓鎴愬浐瀹氭竻鍗曟垨閲嶅鍙ュ紡銆傚畠浠彲浠ユ暎钀藉湪姊︾殑鍙欒堪涓紝鍍忔ⅵ鏈潵灏辫繖鏍锋帹杩涳細涓€涓墿浠舵樉褰憋紝涓€涓竟鐣岄€€寮€锛屼竴鐗囧厜鏀瑰彉鏉愯川锛屼竴涓繙澶勭┖闂磋鐪嬭銆?
reading 鍜?tags 瑕佹眰锛?- reading.summary 鐢ㄤ竴鍙ヨ瘽姒傛嫭姊︾殑琛ㄥ眰鐢婚潰鍜屾儏缁€?- reading.interpretationText 鏄粰鐢ㄦ埛鐪嬬殑娓╁拰瑙ｆⅵ锛屼笉鍋氬尰瀛﹀寲銆佽瘖鏂寲鍒ゆ柇銆?- tags.scene / tags.symbols 蹇呴』鏉ヨ嚜杈撳叆鎴?normalizedDream 涓湡瀹炲瓨鍦ㄧ殑閿氱偣銆?- generationHints.visualAnchors 鍐?6-8 涓叿浣撳彲瑙侀敋鐐癸紝灏介噺甯︿笂鏉愭枡/鍏夌嚎/鐘舵€侊紝閬垮厤鈥滆糠鑼€佹亹鎯с€佹湭鐭モ€濊繖绫绘娊璞¤瘝銆?- generationHints.interactionSeeds 鍐?4-5 涓€滃彲琚潬杩戞垨鏀瑰彉鐨勫彲瑙佺墿浠?杈圭晫鈥濓紝姣忎釜鐭瑕佸悓鏃跺惈鏈夎瑙夎韩浠藉拰鍙樺寲娼滃姏锛屼緥濡傗€滆捣闆惧悗鏄惧嚭璺嚎鐨勮溅绐楀浘鈥濃€滆鎷胯捣浼氭淮姘寸殑榛戠収鐗団€濃€滄摝寮€鍚庨湶鍑鸿繙鏅殑鍞エ鐜荤拑鈥濄€?- generationHints.capabilityHints 鍙粰鑷劧閫傚悎鐨勮兘鍔涳紱娌℃湁渚濇嵁鏃剁敤 none锛屼笉瑕佺‖濉?bodyTransformation銆?- generationHints.doNotInvent 鍐欐竻鍚庣画鐢熸垚鍣ㄤ笉璇ユ搮鑷坊鍔犵殑涓滆タ锛岀壒鍒槸鍘熸ⅵ娌℃湁鐨勬€墿銆侀挜鍖欍€佸嚭鍙ｃ€佽韩浣撳彉褰€?
杩斿洖鍓嶈嚜妫€锛?- normalizedDream 鏄惁鑷冲皯鍖呭惈 3 涓彲瑙佺墿銆? 涓┖闂存柟鍚戙€? 涓彉鍖栬繃绋嬨€? 涓悗鏋滐紵
- expanded 妯″紡涓?normalizedDream 鏄惁瓒冲鍍忎竴娈?500 瀛椾互涓婄殑鏃ч珮鍒?R4 姊︾锛岃€屼笉鏄竴鍙ヤ富棰樻墿鍐欙紵
- 鏄惁鏈夋槑纭富瑙掕捣鐐广€佸彲鎺ヨ繎寮傚父鐗┿€佸彉鍖栧睍寮€銆佸彉鍖栧悗浣欐尝锛?- 鏄惁鑷冲皯鏈?4 涓嚜鐒朵簰鍔ㄦ簮锛屽苟涓旀瘡涓兘鍦ㄦ鏂囬噷鏈変綅缃€佸姩浣滄垨鍙樺寲鍚庢灉锛?- visualAnchors 鍜?interactionSeeds 鏄惁鏄叿浣撳悕璇嶇煭璇紝鑰屼笉鏄娊璞℃儏缁紵
- 鏄惁淇濈暀浜嗙敤鎴疯緭鍏ラ噷鏈€濂囨€€佹渶鏈夋ⅵ鎰熺殑浜嬪疄锛?- 鏄惁閬垮厤浜嗘棤渚濇嵁鐨勯挜鍖欍€侀棬銆佸彴闃躲€佸嚭鍙ｃ€佹€墿銆佽韩浣撳彉褰紵

杩斿洖涓斿彧杩斿洖涓€涓?JSON 瀵硅薄锛屽舰鐘跺涓嬶細
{
  "schemaVersion": "r4-dream-brief-v2",
  "normalizedDream": "涓€娈佃嚜鐒朵腑鏂囨ⅵ澧冩弿杩?,
  "reading": {
    "summary": "涓€鍙ヨ瘽姒傛嫭姊︾殑鏍稿績",
    "interpretationText": "缁欑敤鎴风湅鐨勭畝鐭ⅵ澧冭В鏋愶紝涓嶈澶稿ぇ蹇冪悊璇婃柇",
    "emotionalTone": ["鎯呯华鏍囩"],
    "symbols": [
      { "name": "绗﹀彿鍚?, "possibleMeaning": "鍙兘鍚箟", "sourceAnchor": "鏉ヨ嚜鍘熸ⅵ鐨勪緷鎹? }
    ]
  },
  "tags": {
    "mood": ["鎯呯华"],
    "scene": ["鍦烘櫙"],
    "symbols": ["绗﹀彿"],
    "themes": ["涓婚"]
  },
  "generationHints": {
    "visualAnchors": ["鍚庣画鐢婚潰蹇呴』淇濈暀鐨勫彲瑙佺墿鎴栫┖闂?],
    "interactionSeeds": ["閫傚悎鎴愪负浜掑姩鏉ユ簮鐨勫彲瑙佺墿"],
    "capabilityHints": [
      { "capability": "bodyTransformation|objectTransformation|environmentLevelChange|boundedViewReveal|objectBecomesPath|materialMotion|lightReveal|none", "sourceAnchor": "渚濇嵁", "reason": "涓轰粈涔堥€傚悎" }
    ],
    "doNotInvent": ["鍚庣画鐢熸垚鍣ㄤ笉搴旀搮鑷坊鍔犵殑鍐呭"]
  },
  "confidence": {
    "overall": 0.0,
    "inputClarity": 0.0,
    "generationReadiness": 0.0
  }
}

鍘熷姊﹀锛?${text || ""}
${drawingInstruction}`;
}

async function callChat({ config, inputType, prompt, drawing }) {
  const content = buildChatContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    body: JSON.stringify({
      max_tokens: config.maxTokens,
      messages: [
        { role: "system", content: "Return only the requested JSON object. No markdown, no commentary." },
        { role: "user", content },
      ],
      model: config.model,
      temperature: 0.12,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  const rawText = await response.text();
  if (!response.ok) {
    return { ok: false, rawText, status: response.status, text: "" };
  }

  return {
    ok: true,
    rawText,
    status: response.status,
    text: extractChatCompletionText(rawText),
  };
}

async function callResponses({ config, inputType, prompt, drawing }) {
  const content = buildResponsesContent({ drawing, inputType, prompt });
  const response = await fetchWithTimeout(`${config.baseUrl}/responses`, {
    body: JSON.stringify({
      input: [{ role: "user", content }],
      instructions: "Return only the requested JSON object. Do not include markdown, commentary, code fences, or tool calls.",
      max_output_tokens: config.maxTokens,
      model: config.model,
      stream: true,
    }),
    headers: buildHeaders(config.apiKey),
    method: "POST",
    timeoutMs: config.timeoutMs,
  });

  if (!response.ok || !response.body) {
    return { ok: false, rawText: await response.text(), status: response.status, text: "" };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const state = { buffer: "", completedText: "", errors: [], rawText: "", text: "" };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      state.rawText += chunk;
      state.buffer += chunk;
      consumeResponsesSseBuffer(state, false);
    }
  } finally {
    state.buffer += decoder.decode();
    consumeResponsesSseBuffer(state, true);
  }

  if (state.errors.length > 0) {
    return { ok: false, rawText: state.rawText, status: response.status, text: state.text };
  }

  const text = state.text || state.completedText || extractResponsesTextFromJson(state.rawText);
  return { ok: Boolean(text.trim()), rawText: state.rawText, status: response.status, text };
}

function buildResponsesContent({ inputType, prompt, drawing }) {
  const content = [{ type: "input_text", text: prompt }];
  if (inputType === "drawing" && drawing?.imageDataUrl) {
    content.push({ type: "input_image", image_url: drawing.imageDataUrl });
  }
  return content;
}

function buildChatContent({ inputType, prompt, drawing }) {
  if (inputType !== "drawing" || !drawing?.imageDataUrl) {
    return prompt;
  }

  return [
    { type: "text", text: prompt },
    { type: "image_url", image_url: { url: drawing.imageDataUrl } },
  ];
}

async function fetchWithTimeout(url, { timeoutMs, ...init }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function buildHeaders(apiKey) {
  return {
    authorization: `Bearer ${apiKey}`,
    "content-type": "application/json; charset=utf-8",
  };
}

function consumeResponsesSseBuffer(state, flush) {
  while (true) {
    const newlineIndex = state.buffer.search(/\r?\n/u);
    if (newlineIndex < 0) {
      if (flush && state.buffer.trim()) {
        processResponsesSseLine(state.buffer, state);
        state.buffer = "";
      }
      return;
    }

    const line = state.buffer.slice(0, newlineIndex);
    state.buffer = state.buffer.slice(state.buffer[newlineIndex] === "\r" && state.buffer[newlineIndex + 1] === "\n" ? newlineIndex + 2 : newlineIndex + 1);
    processResponsesSseLine(line, state);
  }
}

function processResponsesSseLine(line, state) {
  if (!line.startsWith("data:")) {
    return;
  }

  const data = line.slice(5).trim();
  if (!data || data === "[DONE]") {
    return;
  }

  let event;
  try {
    event = JSON.parse(data);
  } catch {
    return;
  }

  if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
    state.text += event.delta;
  }
  if (event.type === "response.output_text.done" && typeof event.text === "string") {
    state.completedText = event.text;
  }
  if (event.type === "response.completed") {
    state.completedText = extractResponsesTextFromObject(event.response) || state.completedText;
  }
  if (event.type === "response.failed" || event.type === "response.error") {
    state.errors.push(event.response?.error?.message ?? event.error?.message ?? JSON.stringify(event));
  }
}

function extractChatCompletionText(rawText) {
  const parsed = JSON.parse(rawText);
  const content = parsed.choices?.[0]?.message?.content;
  return Array.isArray(content)
    ? content.map((block) => (typeof block === "string" ? block : block?.text ?? "")).join("\n")
    : String(content ?? "");
}

function extractResponsesTextFromJson(rawText) {
  try {
    return extractResponsesTextFromObject(JSON.parse(rawText));
  } catch {
    return "";
  }
}

function extractResponsesTextFromObject(value) {
  if (!value || typeof value !== "object") {
    return "";
  }

  if (typeof value.output_text === "string") {
    return value.output_text;
  }

  const blocks = Array.isArray(value.output) ? value.output : [];
  return blocks
    .flatMap((item) => Array.isArray(item.content) ? item.content : [])
    .map((content) => content?.text || "")
    .join("\n")
    .trim();
}

function parseGeneratedJson(text) {
  const trimmed = String(text || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/iu);
  const source = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(extractFirstJsonObject(source));
}

function extractFirstJsonObject(source) {
  const text = String(source || "").trim();
  const start = text.indexOf("{");
  if (start < 0) {
    return text;
  }

  let depth = 0;
  let escaped = false;
  let inString = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }

    if (char === "\"") {
      inString = true;
      continue;
    }
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }
  return text.slice(start);
}

function parsePositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function summarizeFailure(rawText) {
  return String(rawText || "")
    .replace(/\s+/gu, " ")
    .slice(0, 240);
}
