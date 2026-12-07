var knowledgeOffline=(()=>{var qr=Object.defineProperty;var ns=Object.getOwnPropertyDescriptor;var rs=Object.getOwnPropertyNames;var is=Object.prototype.hasOwnProperty;var as=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var Ti=(e,t)=>{for(var n in t)qr(e,n,{get:t[n],enumerable:!0})},os=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of rs(t))!is.call(e,i)&&i!==n&&qr(e,i,{get:()=>t[i],enumerable:!(r=ns(t,i))||r.enumerable});return e};var ss=e=>os(qr({},"__esModule",{value:!0}),e);var Po={};Ti(Po,{default:()=>ed});function Th(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",l=t.concat(/\batomic_/,t.either("bool","char","schar","uchar","short","ushort","int","uint","long","ulong","llong","ullong","char16_t","char32_t","wchar_t","int_least8_t","uint_least8_t","int_least16_t","uint_least16_t","int_least32_t","uint_least32_t","int_least64_t","uint_least64_t","int_fast8_t","uint_fast8_t","int_fast16_t","uint_fast16_t","int_fast32_t","uint_fast32_t","int_fast64_t","uint_fast64_t","intptr_t","uintptr_t","size_t","ptrdiff_t","intmax_t","uintmax_t"),/\b/),o={className:"type",variants:[{begin:"\\b[a-z\\d_]*_t\\b"},{match:l}]},s={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},u={className:"number",variants:[{match:/\b(0b[01']+)/},{match:/(-?)\b([\d']+(\.[\d']*)?|\.[\d']+)((ll|LL|l|L)(u|U)?|(u|U)(ll|LL|l|L)?|f|F|b|B)/},{match:/(-?)\b(0[xX][a-fA-F0-9]+(?:'[a-fA-F0-9]+)*(?:\.[a-fA-F0-9]*(?:'[a-fA-F0-9]*)*)?(?:[pP][-+]?[0-9]+)?(l|L)?(u|U)?)/},{match:/(-?)\b\d+(?:'\d+)*(?:\.\d*(?:'\d*)*)?(?:[eE][-+]?\d+)?/}],relevance:0},h={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},s,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},d={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef elifdef elifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(s,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},_=[h,d],g={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},p=t.optional(i)+e.IDENT_RE+"\\s*\\(",M=12,x={keyword:["asm","auto","break","case","continue","default","do","else","enum","extern","for","fortran","goto","if","inline","register","restrict","return","sizeof","typeof","typeof_unqual","struct","switch","typedef","union","volatile","while","_Alignas","_Alignof","_Atomic","_Generic","_Noreturn","_Static_assert","_Thread_local","alignas","alignof","noreturn","static_assert","thread_local","_Pragma"],type:["float","double","signed","unsigned","int","short","long","char","void","_Bool","_BitInt","_Complex","_Imaginary","_Decimal32","_Decimal64","_Decimal96","_Decimal128","_Decimal64x","_Decimal128x","_Float16","_Float32","_Float64","_Float128","_Float32x","_Float64x","_Float128x","const","static","constexpr","complex","bool","imaginary"],literal:"true false NULL",built_in:"std string wstring cin cout cerr clog stdin stdout stderr stringstream istringstream ostringstream auto_ptr deque list queue stack vector map set pair bitset multiset multimap unordered_set unordered_map unordered_multiset unordered_multimap priority_queue make_pair array shared_ptr abort terminate abs acos asin atan2 atan calloc ceil cosh cos exit exp fabs floor fmod fprintf fputs free frexp fscanf future isalnum isalpha iscntrl isdigit isgraph islower isprint ispunct isspace isupper isxdigit tolower toupper labs ldexp log10 log malloc realloc memchr memcmp memcpy memset modf pow printf putchar puts scanf sinh sin snprintf sprintf sqrt sscanf strcat strchr strcmp strcpy strcspn strlen strncat strncmp strncpy strpbrk strrchr strspn strstr tanh tan vfprintf vprintf vsprintf endl initializer_list unique_ptr"},R=[..._,o,n,e.C_BLOCK_COMMENT_MODE,u,s],D={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:x,contains:R.concat([{begin:/\(/,end:/\)/,keywords:x,contains:R.concat(["self"]),relevance:0}]),relevance:0},w={begin:"("+a+"[\\*&\\s]+){1,"+M+"}"+p,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:x,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:x,relevance:0},{begin:p,returnBegin:!0,contains:[e.inherit(g,{className:"title.function"})],relevance:0},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:x,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,s,u,o,{begin:/\(/,end:/\)/,keywords:x,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,s,u,o]}]},o,n,e.C_BLOCK_COMMENT_MODE,..._]};return{name:"C",aliases:["h"],keywords:x,disableAutodetect:!0,illegal:"</",contains:[].concat(D,w,R,[..._,{begin:e.IDENT_RE+"::",keywords:x},{className:"class",beginKeywords:"enum class struct union",end:/[{;:<>=]/,contains:[{beginKeywords:"final class struct"},e.TITLE_MODE]}]),exports:{preprocessor:d,strings:s,keywords:x}}}function Mh(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="(?!struct)("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",l={className:"type",begin:"\\b[a-z\\d_]*_t\\b"},o={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},s={className:"number",variants:[{begin:"[+-]?(?:(?:\\b[0-9](?:'?[0-9])*\\.(?:[0-9](?:'?[0-9])*)?|\\.[0-9](?:'?[0-9])*)(?:[Ee][+-]?[0-9](?:'?[0-9])*)?|\\b[0-9](?:'?[0-9])*[Ee][+-]?[0-9](?:'?[0-9])*|\\b0[Xx](?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*(?:\\.(?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)?)?|\\.[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)[Pp][+-]?[0-9](?:'?[0-9])*)(?:[Ff](?:16|32|64|128)?|(BF|bf)16|[Ll]|)"},{begin:"[+-]?\\b(?:0[Bb][01](?:'?[01])*|0[Xx][0-9A-Fa-f](?:'?[0-9A-Fa-f])*|0(?:'?[0-7])*|[1-9](?:'?[0-9])*)(?:[Uu](?:LL?|ll?)|[Uu][Zz]?|(?:LL?|ll?)[Uu]?|[Zz][Uu]|)"}],relevance:0},u={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},o,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},h={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(o,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},d=[u,h],_={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},g=t.optional(i)+e.IDENT_RE+"\\s*\\(",p=12,M=["alignas","alignof","and","and_eq","asm","atomic_cancel","atomic_commit","atomic_noexcept","auto","bitand","bitor","break","case","catch","class","co_await","co_return","co_yield","compl","concept","const_cast|10","consteval","constexpr","constinit","continue","decltype","default","delete","do","dynamic_cast|10","else","enum","explicit","export","extern","false","final","for","friend","goto","if","import","inline","module","mutable","namespace","new","noexcept","not","not_eq","nullptr","operator","or","or_eq","override","private","protected","public","reflexpr","register","reinterpret_cast|10","requires","return","sizeof","static_assert","static_cast|10","struct","switch","synchronized","template","this","thread_local","throw","transaction_safe","transaction_safe_dynamic","true","try","typedef","typeid","typename","union","using","virtual","volatile","while","xor","xor_eq"],x=["bool","char","char16_t","char32_t","char8_t","double","float","int","long","short","void","wchar_t","unsigned","signed","const","static"],R=["any","auto_ptr","barrier","binary_semaphore","bitset","complex","condition_variable","condition_variable_any","counting_semaphore","deque","false_type","flat_map","flat_set","future","imaginary","initializer_list","istringstream","jthread","latch","lock_guard","multimap","multiset","mutex","optional","ostringstream","packaged_task","pair","promise","priority_queue","queue","recursive_mutex","recursive_timed_mutex","scoped_lock","set","shared_future","shared_lock","shared_mutex","shared_timed_mutex","shared_ptr","stack","string_view","stringstream","timed_mutex","thread","true_type","tuple","unique_lock","unique_ptr","unordered_map","unordered_multimap","unordered_multiset","unordered_set","variant","vector","weak_ptr","wstring","wstring_view"],D=["abort","abs","acos","apply","as_const","asin","atan","atan2","calloc","ceil","cerr","cin","clog","cos","cosh","cout","declval","endl","exchange","exit","exp","fabs","floor","fmod","forward","fprintf","fputs","free","frexp","fscanf","future","invoke","isalnum","isalpha","iscntrl","isdigit","isgraph","islower","isprint","ispunct","isspace","isupper","isxdigit","labs","launder","ldexp","log","log10","make_pair","make_shared","make_shared_for_overwrite","make_tuple","make_unique","malloc","memchr","memcmp","memcpy","memset","modf","move","pow","printf","putchar","puts","realloc","scanf","sin","sinh","snprintf","sprintf","sqrt","sscanf","std","stderr","stdin","stdout","strcat","strchr","strcmp","strcpy","strcspn","strlen","strncat","strncmp","strncpy","strpbrk","strrchr","strspn","strstr","swap","tan","tanh","terminate","to_underlying","tolower","toupper","vfprintf","visit","vprintf","vsprintf"],w={type:x,keyword:M,literal:["NULL","false","nullopt","nullptr","true"],built_in:["_Pragma"],_type_hints:R},C={className:"function.dispatch",relevance:0,keywords:{_hint:D},begin:t.concat(/\b/,`(?!${M.join("|")})`,e.IDENT_RE,t.lookahead(/(<[^<>]+>|)\s*\(/))},v=[C,...d,l,n,e.C_BLOCK_COMMENT_MODE,s,o],S={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:w,contains:v.concat([{begin:/\(/,end:/\)/,keywords:w,contains:v.concat(["self"]),relevance:0}]),relevance:0},I={className:"function",begin:"("+a+"[\\*&\\s]+){1,"+p+"}"+g,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:w,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:w,relevance:0},{begin:g,returnBegin:!0,contains:[_],relevance:0},{begin:/::/,relevance:0},{begin:/:/,endsWithParent:!0,contains:[o,s]},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:w,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,o,s,l,{begin:/\(/,end:/\)/,keywords:w,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,o,s,l]}]},l,n,e.C_BLOCK_COMMENT_MODE,...d]};return{name:"C++",aliases:["cc","c++","h++","hpp","hh","hxx","cxx"],keywords:w,illegal:"</",classNameAliases:{"function.dispatch":"built_in"},contains:[].concat(S,I,C,v,[...d,{begin:"\\b(deque|list|queue|priority_queue|pair|stack|vector|map|set|bitset|multiset|multimap|unordered_map|unordered_set|unordered_multiset|unordered_multimap|array|tuple|optional|variant|function|flat_map|flat_set)\\s*<(?!<)",end:">",keywords:w,contains:["self",l]},{begin:e.IDENT_RE+"::",keywords:w},{match:[/\b(?:enum(?:\s+(?:class|struct))?|class|struct|union)/,/\s+/,/\w+/],className:{1:"keyword",3:"title.class"}}])}}function jh(e){let t=e.regex,n=(le,{after:Re})=>{let Y="</"+le[0].slice(1);return le.input.indexOf(Y,Re)!==-1},r=Mo,i={begin:"<>",end:"</>"},a=/<[A-Za-z0-9\\._:-]+\s*\/>/,l={begin:/<[A-Za-z0-9\\._:-]+/,end:/\/[A-Za-z0-9\\._:-]+>|\/>/,isTrulyOpeningTag:(le,Re)=>{let Y=le[0].length+le.index,De=le.input[Y];if(De==="<"||De===","){Re.ignoreMatch();return}De===">"&&(n(le,{after:Y})||Re.ignoreMatch());let oe,pe=le.input.substring(Y);if(oe=pe.match(/^\s*=/)){Re.ignoreMatch();return}if((oe=pe.match(/^\s+extends\s+/))&&oe.index===0){Re.ignoreMatch();return}}},o={$pattern:Mo,keyword:Nh,literal:Ih,built_in:Lh,"variable.language":Bh},s="[0-9](_?[0-9])*",u=`\\.(${s})`,h="0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*",d={className:"number",variants:[{begin:`(\\b(${h})((${u})|\\.)?|(${u}))[eE][+-]?(${s})\\b`},{begin:`\\b(${h})\\b((${u})\\b|\\.)?|(${u})\\b`},{begin:"\\b(0|[1-9](_?[0-9])*)n\\b"},{begin:"\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b"},{begin:"\\b0[bB][0-1](_?[0-1])*n?\\b"},{begin:"\\b0[oO][0-7](_?[0-7])*n?\\b"},{begin:"\\b0[0-7]+n?\\b"}],relevance:0},_={className:"subst",begin:"\\$\\{",end:"\\}",keywords:o,contains:[]},g={begin:".?html`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"xml"}},p={begin:".?css`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"css"}},M={begin:".?gql`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"graphql"}},x={className:"string",begin:"`",end:"`",contains:[e.BACKSLASH_ESCAPE,_]},R={className:"comment",variants:[e.COMMENT(/\/\*\*(?!\/)/,"\\*/",{relevance:0,contains:[{begin:"(?=@[A-Za-z]+)",relevance:0,contains:[{className:"doctag",begin:"@[A-Za-z]+"},{className:"type",begin:"\\{",end:"\\}",excludeEnd:!0,excludeBegin:!0,relevance:0},{className:"variable",begin:r+"(?=\\s*(-)|$)",endsParent:!0,relevance:0},{begin:/(?=[^\n])\s/,relevance:0}]}]}),e.C_BLOCK_COMMENT_MODE,e.C_LINE_COMMENT_MODE]},D=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,g,p,M,x,{match:/\$\d+/},d];_.contains=D.concat({begin:/\{/,end:/\}/,keywords:o,contains:["self"].concat(D)});let w=[].concat(R,_.contains),C=w.concat([{begin:/(\s*)\(/,end:/\)/,keywords:o,contains:["self"].concat(w)}]),v={className:"params",begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:C},S={variants:[{match:[/class/,/\s+/,r,/\s+/,/extends/,/\s+/,t.concat(r,"(",t.concat(/\./,r),")*")],scope:{1:"keyword",3:"title.class",5:"keyword",7:"title.class.inherited"}},{match:[/class/,/\s+/,r],scope:{1:"keyword",3:"title.class"}}]},I={relevance:0,match:t.either(/\bJSON/,/\b[A-Z][a-z]+([A-Z][a-z]*|\d)*/,/\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,/\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/),className:"title.class",keywords:{_:[...Lo,...jo]}},m={label:"use_strict",className:"meta",relevance:10,begin:/^\s*['"]use (strict|asm)['"]/},b={variants:[{match:[/function/,/\s+/,r,/(?=\s*\()/]},{match:[/function/,/\s*(?=\()/]}],className:{1:"keyword",3:"title.function"},label:"func.def",contains:[v],illegal:/%/},A={relevance:0,match:/\b[A-Z][A-Z_0-9]+\b/,className:"variable.constant"};function P(le){return t.concat("(?!",le.join("|"),")")}let $={match:t.concat(/\b/,P([...zo,"super","import","await"].map(le=>`${le}\\s*\\(`)),r,t.lookahead(/\s*\(/)),className:"title.function",relevance:0},W={begin:t.concat(/\./,t.lookahead(t.concat(r,/(?![0-9A-Za-z$_(])/))),end:r,excludeBegin:!0,keywords:"prototype",className:"property",relevance:0},me={match:[/get|set/,/\s+/,r,/(?=\()/],className:{1:"keyword",3:"title.function"},contains:[{begin:/\(\)/},v]},ve="(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|"+e.UNDERSCORE_IDENT_RE+")\\s*=>",Fe={match:[/const|var|let/,/\s+/,r,/\s*/,/=\s*/,/(async\s*)?/,t.lookahead(ve)],keywords:"async",className:{1:"keyword",3:"title.function"},contains:[v]};return{name:"JavaScript",aliases:["js","jsx","mjs","cjs"],keywords:o,exports:{PARAMS_CONTAINS:C,CLASS_REFERENCE:I},illegal:/#(?![$_A-Za-z])/,contains:[e.SHEBANG({label:"shebang",binary:"node",relevance:5}),m,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,g,p,M,x,R,{match:/\$\d+/},d,I,{scope:"attr",match:r+t.lookahead(":"),relevance:0},Fe,{begin:"("+e.RE_STARTERS_RE+"|\\b(case|return|throw)\\b)\\s*",keywords:"return throw case",relevance:0,contains:[R,e.REGEXP_MODE,{className:"function",begin:ve,returnBegin:!0,end:"\\s*=>",contains:[{className:"params",variants:[{begin:e.UNDERSCORE_IDENT_RE,relevance:0},{className:null,begin:/\(\s*\)/,skip:!0},{begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:C}]}]},{begin:/,/,relevance:0},{match:/\s+/,relevance:0},{variants:[{begin:i.begin,end:i.end},{match:a},{begin:l.begin,"on:begin":l.isTrulyOpeningTag,end:l.end}],subLanguage:"xml",contains:[{begin:l.begin,end:l.end,skip:!0,contains:["self"]}]}]},b,{beginKeywords:"while if switch catch for"},{begin:"\\b(?!function)"+e.UNDERSCORE_IDENT_RE+"\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",returnBegin:!0,label:"func.def",contains:[v,e.inherit(e.TITLE_MODE,{begin:r,className:"title.function"})]},{match:/\.\.\./,relevance:0},W,{match:"\\$"+r,relevance:0},{match:[/\bconstructor(?=\s*\()/],className:{1:"title.function"},contains:[v]},$,A,S,me,{match:/\$[(.]/}]}}function zh(e){let t=e.regex,n=/[\p{XID_Start}_]\p{XID_Continue}*/u,r=["and","as","assert","async","await","break","case","class","continue","def","del","elif","else","except","finally","for","from","global","if","import","in","is","lambda","lazy","match","nonlocal|10","not","or","pass","raise","return","try","while","with","yield"],i={$pattern:/[A-Za-z]\w+|__\w+__/,keyword:r,built_in:["__import__","abs","aiter","all","anext","any","ascii","bin","bool","breakpoint","bytearray","bytes","callable","chr","classmethod","compile","complex","delattr","dict","dir","divmod","enumerate","eval","exec","filter","float","format","frozendict","frozenset","getattr","globals","hasattr","hash","help","hex","id","input","int","isinstance","issubclass","iter","len","list","locals","map","max","memoryview","min","next","object","oct","open","ord","pow","print","property","range","repr","reversed","round","sentinel","set","setattr","slice","sorted","staticmethod","str","sum","super","tuple","type","vars","zip"],literal:["__debug__","Ellipsis","False","None","NotImplemented","True"],type:["Any","Callable","Coroutine","Dict","List","Literal","Generic","Optional","Sequence","Set","Tuple","Type","Union"]},a={className:"meta",begin:/^(>>>|\.\.\.) /},l={className:"subst",begin:/\{/,end:/\}/,keywords:i,illegal:/#/},o={begin:/\{\{/,relevance:0},s={className:"string",contains:[e.BACKSLASH_ESCAPE],variants:[{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a,o,l]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a,o,l]},{begin:/([uU]|[rR])'/,end:/'/,relevance:10},{begin:/([uU]|[rR])"/,end:/"/,relevance:10},{begin:/([bB]|[bB][rR]|[rR][bB])'/,end:/'/},{begin:/([bB]|[bB][rR]|[rR][bB])"/,end:/"/},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'/,end:/'/,contains:[e.BACKSLASH_ESCAPE,o,l]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"/,end:/"/,contains:[e.BACKSLASH_ESCAPE,o,l]},e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},u="[0-9](_?[0-9])*",h=`(\\b(${u}))?\\.(${u})|\\b(${u})\\.`,d=`\\b|${r.join("|")}`,_={className:"number",relevance:0,variants:[{begin:`(\\b(${u})|(${h}))[eE][+-]?(${u})[jJ]?(?=${d})`},{begin:`(${h})[jJ]?`},{begin:`\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${d})`},{begin:`\\b0[bB](_?[01])+[lL]?(?=${d})`},{begin:`\\b0[oO](_?[0-7])+[lL]?(?=${d})`},{begin:`\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${d})`},{begin:`\\b(${u})[jJ](?=${d})`}]},g={className:"comment",begin:t.lookahead(/# type:/),end:/$/,keywords:i,contains:[{begin:/# type:/},{begin:/#/,end:/\b\B/,endsWithParent:!0}]},p={className:"params",variants:[{className:"",begin:/\(\s*\)/,skip:!0},{begin:/\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:i,contains:["self",a,_,s,e.HASH_COMMENT_MODE]}]};return l.contains=[s,_,a],{name:"Python",aliases:["py","gyp","ipython"],unicodeRegex:!0,keywords:i,illegal:/(<\/|\?)|=>/,contains:[a,_,{scope:"variable.language",match:/\bself\b/},{beginKeywords:"if",relevance:0},{match:/\bor\b/,scope:"keyword"},s,g,e.HASH_COMMENT_MODE,{match:[/\bdef/,/\s+/,n],scope:{1:"keyword",3:"title.function"},contains:[p]},{variants:[{match:[/\bclass/,/\s+/,n,/\s*/,/\(\s*/,n,/\s*\)/]},{match:[/\bclass/,/\s+/,n]}],scope:{1:"keyword",3:"title.class",6:"title.class.inherited"}},{className:"meta",begin:/^[\t ]*@/,end:/(?=#)|$/,contains:[_,p,s]}]}}function $h(e){let t={className:"attr",begin:/(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,relevance:1.01},n={match:/[{}[\],:]/,className:"punctuation",relevance:0},r=["true","false","null"],i={scope:"literal",beginKeywords:r.join(" ")};return{name:"JSON",aliases:["jsonc","json5"],keywords:{literal:r},contains:[t,n,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,i,Uh,e.C_LINE_COMMENT_MODE,e.C_BLOCK_COMMENT_MODE],illegal:"\\S"}}function qh(e){let t=e.regex,n=e.COMMENT("--","$"),r={scope:"string",variants:[{begin:/'/,end:/'/,contains:[{match:/''/}]}]},i={begin:/"/,end:/"/,contains:[{match:/""/}]},a=["true","false","unknown"],l=["double precision","large object","with timezone","without timezone"],o=["bigint","binary","blob","boolean","char","character","clob","date","dec","decfloat","decimal","float","int","integer","interval","nchar","nclob","national","numeric","real","row","smallint","time","timestamp","varchar","varying","varbinary"],s=["add","asc","collation","desc","final","first","last","view"],u=["abs","acos","all","allocate","alter","and","any","are","array","array_agg","array_max_cardinality","as","asensitive","asin","asymmetric","at","atan","atomic","authorization","avg","begin","begin_frame","begin_partition","between","bigint","binary","blob","boolean","both","by","call","called","cardinality","cascaded","case","cast","ceil","ceiling","char","char_length","character","character_length","check","classifier","clob","close","coalesce","collate","collect","column","commit","condition","connect","constraint","contains","convert","copy","corr","corresponding","cos","cosh","count","covar_pop","covar_samp","create","cross","cube","cume_dist","current","current_catalog","current_date","current_default_transform_group","current_path","current_role","current_row","current_schema","current_time","current_timestamp","current_path","current_role","current_transform_group_for_type","current_user","cursor","cycle","date","day","deallocate","dec","decimal","decfloat","declare","default","define","delete","dense_rank","deref","describe","deterministic","disconnect","distinct","double","drop","dynamic","each","element","else","empty","end","end_frame","end_partition","end-exec","equals","escape","every","except","exec","execute","exists","exp","external","extract","false","fetch","filter","first_value","float","floor","for","foreign","frame_row","free","from","full","function","fusion","get","global","grant","group","grouping","groups","having","hold","hour","identity","in","indicator","initial","inner","inout","insensitive","insert","int","integer","intersect","intersection","interval","into","is","join","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","language","large","last_value","lateral","lead","leading","left","like","like_regex","listagg","ln","local","localtime","localtimestamp","log","log10","lower","match","match_number","match_recognize","matches","max","member","merge","method","min","minute","mod","modifies","module","month","multiset","national","natural","nchar","nclob","new","no","none","normalize","not","nth_value","ntile","null","nullif","numeric","octet_length","occurrences_regex","of","offset","old","omit","on","one","only","open","or","order","out","outer","over","overlaps","overlay","parameter","partition","pattern","per","percent","percent_rank","percentile_cont","percentile_disc","period","portion","position","position_regex","power","precedes","precision","prepare","primary","procedure","ptf","range","rank","reads","real","recursive","ref","references","referencing","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","release","result","return","returns","revoke","right","rollback","rollup","row","row_number","rows","running","savepoint","scope","scroll","search","second","seek","select","sensitive","session_user","set","show","similar","sin","sinh","skip","smallint","some","specific","specifictype","sql","sqlexception","sqlstate","sqlwarning","sqrt","start","static","stddev_pop","stddev_samp","submultiset","subset","substring","substring_regex","succeeds","sum","symmetric","system","system_time","system_user","table","tablesample","tan","tanh","then","time","timestamp","timezone_hour","timezone_minute","to","trailing","translate","translate_regex","translation","treat","trigger","trim","trim_array","true","truncate","uescape","union","unique","unknown","unnest","update","upper","user","using","value","values","value_of","var_pop","var_samp","varbinary","varchar","varying","versioning","when","whenever","where","width_bucket","window","with","within","without","year"],h=["abs","acos","array_agg","asin","atan","avg","cast","ceil","ceiling","coalesce","corr","cos","cosh","count","covar_pop","covar_samp","cume_dist","dense_rank","deref","element","exp","extract","first_value","floor","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","last_value","lead","listagg","ln","log","log10","lower","max","min","mod","nth_value","ntile","nullif","percent_rank","percentile_cont","percentile_disc","position","position_regex","power","rank","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","row_number","sin","sinh","sqrt","stddev_pop","stddev_samp","substring","substring_regex","sum","tan","tanh","translate","translate_regex","treat","trim","trim_array","unnest","upper","value_of","var_pop","var_samp","width_bucket"],d=["current_catalog","current_date","current_default_transform_group","current_path","current_role","current_schema","current_transform_group_for_type","current_user","session_user","system_time","system_user","current_time","localtime","current_timestamp","localtimestamp"],_=["create table","insert into","primary key","foreign key","not null","alter table","add constraint","grouping sets","on overflow","character set","respect nulls","ignore nulls","nulls first","nulls last","depth first","breadth first"],g=h,p=[...u,...s].filter(v=>!h.includes(v)),M={scope:"variable",match:/@[a-z0-9][a-z0-9_]*/},x={scope:"operator",match:/[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,relevance:0},R={match:t.concat(/\b/,t.either(...g),/\s*\(/),relevance:0,keywords:{built_in:g}};function D(v){return t.concat(/\b/,t.either(...v.map(S=>S.replace(/\s+/,"\\s+"))),/\b/)}let w={scope:"keyword",match:D(_),relevance:0};function C(v,{exceptions:S,when:I}={}){let m=I;return S=S||[],v.map(b=>b.match(/\|\d+$/)||S.includes(b)?b:m(b)?`${b}|0`:b)}return{name:"SQL",case_insensitive:!0,illegal:/[{}]|<\//,keywords:{$pattern:/\b[\w\.]+/,keyword:C(p,{when:v=>v.length<3}),literal:a,type:o,built_in:d},contains:[{scope:"type",match:D(l)},w,R,M,r,i,e.C_NUMBER_MODE,e.C_BLOCK_COMMENT_MODE,n,x]}}function Jh(e){let t=e.regex,n=t.concat(/[\p{L}_]/u,t.optional(/[\p{L}0-9_.-]*:/u),/[\p{L}0-9_.-]*/u),r=/[\p{L}0-9._:-]+/u,i={className:"symbol",begin:/&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/},a={begin:/\s/,contains:[{className:"keyword",begin:/#?[a-z_][a-z1-9_-]+/,illegal:/\n/}]},l=e.inherit(a,{begin:/\(/,end:/\)/}),o=e.inherit(e.APOS_STRING_MODE,{className:"string"}),s=e.inherit(e.QUOTE_STRING_MODE,{className:"string"}),u={endsWithParent:!0,illegal:/</,relevance:0,contains:[{className:"attr",begin:r,relevance:0},{begin:/=\s*/,relevance:0,contains:[{className:"string",endsParent:!0,variants:[{begin:/"/,end:/"/,contains:[i]},{begin:/'/,end:/'/,contains:[i]},{begin:/[^\s"'=<>`]+/}]}]}]};return{name:"HTML, XML",aliases:["html","xhtml","rss","atom","xjb","xsd","xsl","plist","wsf","svg"],case_insensitive:!0,unicodeRegex:!0,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,relevance:10,contains:[a,s,o,l,{begin:/\[/,end:/\]/,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,contains:[a,l,s,o]}]}]},e.COMMENT(/<!--/,/-->/,{relevance:10}),{begin:/<!\[CDATA\[/,end:/\]\]>/,relevance:10},i,{className:"meta",end:/\?>/,variants:[{begin:/<\?xml/,relevance:10,contains:[s]},{begin:/<\?[a-z][a-z0-9]+/}]},{className:"tag",begin:/<style(?=\s|>)/,end:/>/,keywords:{name:"style"},contains:[u],starts:{end:/<\/style>/,returnEnd:!0,subLanguage:"css"}},{className:"tag",begin:/<script(?=\s|>)/,end:/>/,keywords:{name:"script"},contains:[u],starts:{end:/<\/script>/,returnEnd:!0,subLanguage:"javascript"}},{className:"tag",begin:/<>|<\/>/},{className:"tag",begin:t.concat(/</,t.lookahead(t.concat(n,t.either(/\/>/,/>/,/\s/)))),end:/\/?>/,contains:[{className:"name",begin:n,relevance:0,starts:u}]},{className:"tag",begin:t.concat(/<\//,t.lookahead(t.concat(n,/>/))),contains:[{className:"name",begin:n,relevance:0},{begin:/>/,relevance:0,endsParent:!0}]}]}}function Qh(e){let t=e.regex,n=Wh(e),r={begin:/-(webkit|moz|ms|o)-(?=[a-z])/},i="and or not only",a=/@-?\w[\w]*(-\w+)*/,l="[a-zA-Z-][a-zA-Z0-9_-]*",o=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE];return{name:"CSS",case_insensitive:!0,illegal:/[=|'\$]/,keywords:{keyframePosition:"from to"},classNameAliases:{keyframePosition:"selector-tag"},contains:[n.BLOCK_COMMENT,r,n.CSS_NUMBER_MODE,{className:"selector-id",begin:/#[A-Za-z0-9_-]+/,relevance:0},{className:"selector-class",begin:"\\."+l,relevance:0},n.ATTRIBUTE_SELECTOR_MODE,{className:"selector-pseudo",variants:[{begin:":("+Xh.join("|")+")"},{begin:":(:)?("+Gh.join("|")+")"}]},n.CSS_VARIABLE,{className:"attribute",begin:"\\b("+Vh.join("|")+")\\b"},{begin:/:/,end:/[;}{]/,contains:[n.BLOCK_COMMENT,n.HEXCOLOR,n.IMPORTANT,n.CSS_NUMBER_MODE,n.UNICODE_RANGE,...o,{begin:/(url|data-uri)\(/,end:/\)/,relevance:0,keywords:{built_in:"url data-uri"},contains:[...o,{className:"string",begin:/[^)]/,endsWithParent:!0,excludeEnd:!0}]},n.FUNCTION_DISPATCH]},{begin:t.lookahead(/@/),end:"[{;]",relevance:0,illegal:/:/,contains:[{className:"keyword",begin:a},{begin:/\s/,endsWithParent:!0,excludeEnd:!0,relevance:0,keywords:{$pattern:/[a-z-]+/,keyword:i,attribute:Yh.join(" ")},contains:[{begin:/[a-z-]+(?=:)/,className:"attribute"},...o,n.CSS_NUMBER_MODE]}]},{className:"selector-tag",begin:"\\b("+Hh.join("|")+")\\b"}]}}var vh,No,wh,Eh,Ah,Ch,Rh,Dh,Sh,Oh,Fh,Bo,Mo,Nh,Ih,Lo,jo,zo,Bh,Lh,Ph,Uh,Wh,Zh,Kh,Hh,Yh,Xh,Gh,Vh,ed,Uo=as(()=>{vh=Object.create,No=Object.defineProperty,wh=Object.getOwnPropertyDescriptor,Eh=Object.getOwnPropertyNames,Ah=Object.getPrototypeOf,Ch=Object.prototype.hasOwnProperty,Rh=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},Dh=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Eh(t))!Ch.call(e,i)&&i!==n&&No(e,i,{get:()=>t[i],enumerable:!(r=wh(t,i))||r.enumerable});return e},Sh=(e,t,n)=>(n=e!=null?vh(Ah(e)):{},Dh(t||!e||!e.__esModule?No(n,"default",{value:e,enumerable:!0}):n,e)),Oh=Rh((e,t)=>{function n(f){return f instanceof Map?f.clear=f.delete=f.set=function(){throw new Error("map is read-only")}:f instanceof Set&&(f.add=f.clear=f.delete=function(){throw new Error("set is read-only")}),Object.freeze(f),Object.getOwnPropertyNames(f).forEach(N=>{let J=f[N],ue=typeof J;(ue==="object"||ue==="function")&&!Object.isFrozen(J)&&n(J)}),f}var r=class{constructor(f){f.data===void 0&&(f.data={}),this.data=f.data,this.isMatchIgnored=!1}ignoreMatch(){this.isMatchIgnored=!0}};function i(f){return f.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;")}function a(f,...N){let J=Object.create(null);for(let ue in f)J[ue]=f[ue];return N.forEach(function(ue){for(let Ze in ue)J[Ze]=ue[Ze]}),J}var l="</span>",o=f=>!!f.scope,s=(f,{prefix:N})=>{if(f.startsWith("language:"))return f.replace("language:","language-");if(f.includes(".")){let J=f.split(".");return[`${N}${J.shift()}`,...J.map((ue,Ze)=>`${ue}${"_".repeat(Ze+1)}`)].join(" ")}return`${N}${f}`},u=class{constructor(f,N){this.buffer="",this.classPrefix=N.classPrefix,f.walk(this)}addText(f){this.buffer+=i(f)}openNode(f){if(!o(f))return;let N=s(f.scope,{prefix:this.classPrefix});this.span(N)}closeNode(f){o(f)&&(this.buffer+=l)}value(){return this.buffer}span(f){this.buffer+=`<span class="${f}">`}},h=(f={})=>{let N={children:[]};return Object.assign(N,f),N},d=class Io{constructor(){this.rootNode=h(),this.stack=[this.rootNode]}get top(){return this.stack[this.stack.length-1]}get root(){return this.rootNode}add(N){this.top.children.push(N)}openNode(N){let J=h({scope:N});this.add(J),this.stack.push(J)}closeNode(){if(this.stack.length>1)return this.stack.pop()}closeAllNodes(){for(;this.closeNode(););}toJSON(){return JSON.stringify(this.rootNode,null,4)}walk(N){return this.constructor._walk(N,this.rootNode)}static _walk(N,J){return typeof J=="string"?N.addText(J):J.children&&(N.openNode(J),J.children.forEach(ue=>this._walk(N,ue)),N.closeNode(J)),N}static _collapse(N){typeof N!="string"&&N.children&&(N.children.every(J=>typeof J=="string")?N.children=[N.children.join("")]:N.children.forEach(J=>{Io._collapse(J)}))}},_=class extends d{constructor(f){super(),this.options=f}addText(f){f!==""&&this.add(f)}startScope(f){this.openNode(f)}endScope(){this.closeNode()}__addSublanguage(f,N){let J=f.root;N&&(J.scope=`language:${N}`),this.add(J)}toHTML(){return new u(this,this.options).value()}finalize(){return this.closeAllNodes(),!0}};function g(f){return f?typeof f=="string"?f:f.source:null}function p(f){return R("(?=",f,")")}function M(f){return R("(?:",f,")*")}function x(f){return R("(?:",f,")?")}function R(...f){return f.map(N=>g(N)).join("")}function D(f){let N=f[f.length-1];return typeof N=="object"&&N.constructor===Object?(f.splice(f.length-1,1),N):{}}function w(...f){return"("+(D(f).capture?"":"?:")+f.map(N=>g(N)).join("|")+")"}function C(f){return new RegExp(f.toString()+"|").exec("").length-1}function v(f,N){let J=f&&f.exec(N);return J&&J.index===0}var S=new RegExp(w(/\[(?:[^\\\]]|\\.)*\]/,/\(\?<(?![=!])[^>]+>/,/\(\?'[^']+'/,/\(\??/,/\\([1-9][0-9]*)/,/\\./));function I(f,{joinWith:N}){let J=0;return f.map(ue=>{J+=1;let Ze=J,Ke=g(ue),V="";for(;Ke.length>0;){let Z=S.exec(Ke);if(!Z){V+=Ke;break}V+=Ke.substring(0,Z.index),Ke=Ke.substring(Z.index+Z[0].length),Z[0][0]==="\\"&&Z[1]?V+="\\"+String(Number(Z[1])+Ze):(V+=Z[0],(Z[0]==="("||/^\(\?[<']/.test(Z[0]))&&J++)}return V}).map(ue=>`(${ue})`).join(N)}var m=/\b\B/,b="[a-zA-Z]\\w*",A="[a-zA-Z_]\\w*",P="\\b\\d+(\\.\\d+)?",$="(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)",W="\\b(0b[01]+)",me="!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~",ve=(f={})=>{let N=/^#![ ]*\//;return f.binary&&(f.begin=R(N,/.*\b/,f.binary,/\b.*/)),a({scope:"meta",begin:N,end:/$/,relevance:0,"on:begin":(J,ue)=>{J.index!==0&&ue.ignoreMatch()}},f)},Fe={begin:"\\\\[\\s\\S]",relevance:0},le={scope:"string",begin:"'",end:"'",illegal:"\\n",contains:[Fe]},Re={scope:"string",begin:'"',end:'"',illegal:"\\n",contains:[Fe]},Y={begin:/\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/},De=function(f,N,J={}){let ue=a({scope:"comment",begin:f,end:N,contains:[]},J);ue.contains.push({scope:"doctag",begin:"[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",end:/(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,excludeBegin:!0,relevance:0});let Ze=w("I","a","is","so","us","to","at","if","in","it","on",/[A-Za-z]+['](d|ve|re|ll|t|s|n)/,/[A-Za-z]+[-][a-z]+/,/[A-Za-z][a-z]{2,}/);return ue.contains.push({begin:R(/[ ]+/,"(",Ze,/[.]?[:]?([.][ ]|[ ])/,"){3}")}),ue},oe=De("//","$"),pe=De("/\\*","\\*/"),X=De("#","$"),Me={scope:"number",begin:P,relevance:0},we={scope:"number",begin:$,relevance:0},Se={scope:"number",begin:W,relevance:0},st={scope:"regexp",begin:/\/(?=[^/\n]*\/)/,end:/\/[gimuy]*/,contains:[Fe,{begin:/\[/,end:/\]/,relevance:0,contains:[Fe]}]},be={scope:"title",begin:b,relevance:0},G={scope:"title",begin:A,relevance:0},Ie={begin:"\\.\\s*"+A,relevance:0},ce=function(f){return Object.assign(f,{"on:begin":(N,J)=>{J.data._beginMatch=N[1]},"on:end":(N,J)=>{J.data._beginMatch!==N[1]&&J.ignoreMatch()}})},fe=Object.freeze({__proto__:null,APOS_STRING_MODE:le,BACKSLASH_ESCAPE:Fe,BINARY_NUMBER_MODE:Se,BINARY_NUMBER_RE:W,COMMENT:De,C_BLOCK_COMMENT_MODE:pe,C_LINE_COMMENT_MODE:oe,C_NUMBER_MODE:we,C_NUMBER_RE:$,END_SAME_AS_BEGIN:ce,HASH_COMMENT_MODE:X,IDENT_RE:b,MATCH_NOTHING_RE:m,METHOD_GUARD:Ie,NUMBER_MODE:Me,NUMBER_RE:P,PHRASAL_WORDS_MODE:Y,QUOTE_STRING_MODE:Re,REGEXP_MODE:st,RE_STARTERS_RE:me,SHEBANG:ve,TITLE_MODE:be,UNDERSCORE_IDENT_RE:A,UNDERSCORE_TITLE_MODE:G});function $e(f,N){f.input[f.index-1]==="."&&N.ignoreMatch()}function E(f,N){f.className!==void 0&&(f.scope=f.className,delete f.className)}function U(f,N){N&&f.beginKeywords&&(f.begin="\\b("+f.beginKeywords.split(" ").join("|")+")(?!\\.)(?=\\b|\\s)",f.__beforeBegin=$e,f.keywords=f.keywords||f.beginKeywords,delete f.beginKeywords,f.relevance===void 0&&(f.relevance=0))}function T(f,N){Array.isArray(f.illegal)&&(f.illegal=w(...f.illegal))}function z(f,N){if(f.match){if(f.begin||f.end)throw new Error("begin & end are not supported with match");f.begin=f.match,delete f.match}}function B(f,N){f.relevance===void 0&&(f.relevance=1)}var L=(f,N)=>{if(!f.beforeMatch)return;if(f.starts)throw new Error("beforeMatch cannot be used with starts");let J=Object.assign({},f);Object.keys(f).forEach(ue=>{delete f[ue]}),f.keywords=J.keywords,f.begin=R(J.beforeMatch,p(J.begin)),f.starts={relevance:0,contains:[Object.assign(J,{endsParent:!0})]},f.relevance=0,delete J.beforeMatch},ne=["of","and","for","in","not","or","if","then","parent","list","value"],Q="keyword";function Ee(f,N,J=Q){let ue=Object.create(null);return typeof f=="string"?Ze(J,f.split(" ")):Array.isArray(f)?Ze(J,f):Object.keys(f).forEach(function(Ke){Object.assign(ue,Ee(f[Ke],N,Ke))}),ue;function Ze(Ke,V){N&&(V=V.map(Z=>Z.toLowerCase())),V.forEach(function(Z){let se=Z.split("|");ue[se[0]]=[Ke,Be(se[0],se[1])]})}}function Be(f,N){return N?Number(N):Ae(f)?0:1}function Ae(f){return ne.includes(f.toLowerCase())}var Oe={},ge=f=>{console.error(f)},Ce=(f,...N)=>{console.log(`WARN: ${f}`,...N)},Qe=(f,N)=>{Oe[`${f}/${N}`]||(console.log(`Deprecated as of ${f}. ${N}`),Oe[`${f}/${N}`]=!0)},Rt=new Error;function Pt(f,N,{key:J}){let ue=0,Ze=f[J],Ke={},V={};for(let Z=1;Z<=N.length;Z++)V[Z+ue]=Ze[Z],Ke[Z+ue]=!0,ue+=C(N[Z-1]);f[J]=V,f[J]._emit=Ke,f[J]._multi=!0}function lt(f){if(Array.isArray(f.begin)){if(f.skip||f.excludeBegin||f.returnBegin)throw ge("skip, excludeBegin, returnBegin not compatible with beginScope: {}"),Rt;if(typeof f.beginScope!="object"||f.beginScope===null)throw ge("beginScope must be object"),Rt;Pt(f,f.begin,{key:"beginScope"}),f.begin=I(f.begin,{joinWith:""})}}function et(f){if(Array.isArray(f.end)){if(f.skip||f.excludeEnd||f.returnEnd)throw ge("skip, excludeEnd, returnEnd not compatible with endScope: {}"),Rt;if(typeof f.endScope!="object"||f.endScope===null)throw ge("endScope must be object"),Rt;Pt(f,f.end,{key:"endScope"}),f.end=I(f.end,{joinWith:""})}}function yt(f){f.scope&&typeof f.scope=="object"&&f.scope!==null&&(f.beginScope=f.scope,delete f.scope)}function Ut(f){yt(f),typeof f.beginScope=="string"&&(f.beginScope={_wrap:f.beginScope}),typeof f.endScope=="string"&&(f.endScope={_wrap:f.endScope}),lt(f),et(f)}function mn(f){function N(V,Z){return new RegExp(g(V),"m"+(f.case_insensitive?"i":"")+(f.unicodeRegex?"u":"")+(Z?"g":""))}class J{constructor(){this.matchIndexes={},this.regexes=[],this.matchAt=1,this.position=0}addRule(Z,se){se.position=this.position++,this.matchIndexes[this.matchAt]=se,this.regexes.push([se,Z]),this.matchAt+=C(Z)+1}compile(){this.regexes.length===0&&(this.exec=()=>null);let Z=this.regexes.map(se=>se[1]);this.matcherRe=N(I(Z,{joinWith:"|"}),!0),this.lastIndex=0}exec(Z){this.matcherRe.lastIndex=this.lastIndex;let se=this.matcherRe.exec(Z);if(!se)return null;let He=se.findIndex((ht,Tt)=>Tt>0&&ht!==void 0),qe=this.matchIndexes[He];return se.splice(0,He),Object.assign(se,qe)}}class ue{constructor(){this.rules=[],this.multiRegexes=[],this.count=0,this.lastIndex=0,this.regexIndex=0}getMatcher(Z){if(this.multiRegexes[Z])return this.multiRegexes[Z];let se=new J;return this.rules.slice(Z).forEach(([He,qe])=>se.addRule(He,qe)),se.compile(),this.multiRegexes[Z]=se,se}resumingScanAtSamePosition(){return this.regexIndex!==0}considerAll(){this.regexIndex=0}addRule(Z,se){this.rules.push([Z,se]),se.type==="begin"&&this.count++}exec(Z){let se=this.getMatcher(this.regexIndex);se.lastIndex=this.lastIndex;let He=se.exec(Z);if(this.resumingScanAtSamePosition()&&!(He&&He.index===this.lastIndex)){let qe=this.getMatcher(0);qe.lastIndex=this.lastIndex+1,He=qe.exec(Z)}return He&&(this.regexIndex+=He.position+1,this.regexIndex===this.count&&this.considerAll()),He}}function Ze(V){let Z=new ue;return V.contains.forEach(se=>Z.addRule(se.begin,{rule:se,type:"begin"})),V.terminatorEnd&&Z.addRule(V.terminatorEnd,{type:"end"}),V.illegal&&Z.addRule(V.illegal,{type:"illegal"}),Z}function Ke(V,Z){let se=V;if(V.isCompiled)return se;[E,z,Ut,L].forEach(qe=>qe(V,Z)),f.compilerExtensions.forEach(qe=>qe(V,Z)),V.__beforeBegin=null,[U,T,B].forEach(qe=>qe(V,Z)),V.isCompiled=!0;let He=null;return typeof V.keywords=="object"&&V.keywords.$pattern&&(V.keywords=Object.assign({},V.keywords),He=V.keywords.$pattern,delete V.keywords.$pattern),He=He||/\w+/,V.keywords&&(V.keywords=Ee(V.keywords,f.case_insensitive)),se.keywordPatternRe=N(He,!0),Z&&(V.begin||(V.begin=/\B|\b/),se.beginRe=N(se.begin),!V.end&&!V.endsWithParent&&(V.end=/\B|\b/),V.end&&(se.endRe=N(se.end)),se.terminatorEnd=g(se.end)||"",V.endsWithParent&&Z.terminatorEnd&&(se.terminatorEnd+=(V.end?"|":"")+Z.terminatorEnd)),V.illegal&&(se.illegalRe=N(V.illegal)),V.contains||(V.contains=[]),V.contains=[].concat(...V.contains.map(function(qe){return Fn(qe==="self"?V:qe)})),V.contains.forEach(function(qe){Ke(qe,se)}),V.starts&&Ke(V.starts,Z),se.matcher=Ze(se),se}if(f.compilerExtensions||(f.compilerExtensions=[]),f.contains&&f.contains.includes("self"))throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");return f.classNameAliases=a(f.classNameAliases||{}),Ke(f)}function on(f){return f?f.endsWithParent||on(f.starts):!1}function Fn(f){return f.variants&&!f.cachedVariants&&(f.cachedVariants=f.variants.map(function(N){return a(f,{variants:null},N)})),f.cachedVariants?f.cachedVariants:on(f)?a(f,{starts:f.starts?a(f.starts):null}):Object.isFrozen(f)?a(f):f}var Kt="11.12.0",bn=class extends Error{constructor(f,N){super(f),this.name="HTMLInjectionError",this.html=N}},sn=i,Tn=a,Mn=Symbol("nomatch"),rr=7,_n=function(f){let N=Object.create(null),J=Object.create(null),ue=[],Ze=!0,Ke="Could not find the language '{}', did you forget to load/include a language module?",V={disableAutodetect:!0,name:"Plain text",contains:[]},Z={ignoreUnescapedHTML:!1,throwUnescapedHTML:!1,noHighlightRe:/^(no-?highlight)$/i,languageDetectRe:/\blang(?:uage)?-([\w-]+)\b/i,classPrefix:"hljs-",cssSelector:"pre code",languages:null,__emitter:_};function se(j){return Z.noHighlightRe.test(j)}function He(j){let re=j.className+" ";re+=j.parentNode?j.parentNode.className:"";let ye=Z.languageDetectRe.exec(re);if(ye){let Ne=Mt(ye[1]);return Ne||(Ce(Ke.replace("{}",ye[1])),Ce("Falling back to no-highlight mode for this block.",j)),Ne?ye[1]:"no-highlight"}return re.split(/\s+/).find(Ne=>se(Ne)||Mt(Ne))}function qe(j,re,ye){let Ne="",Xe="";typeof re=="object"?(Ne=j,ye=re.ignoreIllegals,Xe=re.language):(Qe("10.7.0","highlight(lang, code, ...args) has been deprecated."),Qe("10.7.0",`Please use highlight(code, options) instead.
https://github.com/highlightjs/highlight.js/issues/2277`),Xe=j,Ne=re),ye===void 0&&(ye=!0);let ct={code:Ne,language:Xe};$t("before:highlight",ct);let Dt=ct.result?ct.result:ht(ct.language,ct.code,ye);return Dt.code=ct.code,$t("after:highlight",Dt),Dt}function ht(j,re,ye,Ne){let Xe=Object.create(null);function ct(q,te){return q.keywords[te]}function Dt(){if(!he.keywords){it.addText(Te);return}let q=0;he.keywordPatternRe.lastIndex=0;let te=he.keywordPatternRe.exec(Te),_e="";for(;te;){_e+=Te.substring(q,te.index);let ke=vt.case_insensitive?te[0].toLowerCase():te[0],at=ct(he,ke);if(at){let[gt,un]=at;if(it.addText(_e),_e="",Xe[ke]=(Xe[ke]||0)+1,Xe[ke]<=rr&&(qt+=un),gt.startsWith("_"))_e+=te[0];else{let Et=vt.classNameAliases[gt]||gt;xt(te[0],Et)}}else _e+=te[0];q=he.keywordPatternRe.lastIndex,te=he.keywordPatternRe.exec(Te)}_e+=Te.substring(q),it.addText(_e)}function vn(){if(Te==="")return;let q=null;if(typeof he.subLanguage=="string"){if(!N[he.subLanguage]){it.addText(Te);return}q=ht(he.subLanguage,Te,!0,jn[he.subLanguage]),jn[he.subLanguage]=q._top}else q=ln(Te,he.subLanguage.length?he.subLanguage:null);he.relevance>0&&(qt+=q.relevance),it.__addSublanguage(q._emitter,q.language)}function tt(){he.subLanguage!=null?vn():Dt(),Te=""}function xt(q,te){q!==""&&(it.startScope(te),it.addText(q),it.endScope())}function wn(q,te){let _e=1,ke=te.length-1;for(;_e<=ke;){if(!q._emit[_e]){_e++;continue}let at=vt.classNameAliases[q[_e]]||q[_e],gt=te[_e];at?xt(gt,at):(Te=gt,Dt(),Te=""),_e++}}function Xt(q,te){return q.scope&&typeof q.scope=="string"&&it.openNode(vt.classNameAliases[q.scope]||q.scope),q.beginScope&&(q.beginScope._wrap?(xt(Te,vt.classNameAliases[q.beginScope._wrap]||q.beginScope._wrap),Te=""):q.beginScope._multi&&(wn(q.beginScope,te),Te="")),he=Object.create(q,{parent:{value:he}}),he}function En(q,te,_e){let ke=v(q.endRe,_e);if(ke){if(q["on:end"]){let at=new r(q);q["on:end"](te,at),at.isMatchIgnored&&(ke=!1)}if(ke){for(;q.endsParent&&q.parent;)q=q.parent;return q}}if(q.endsWithParent)return En(q.parent,te,_e)}function Br(q){return he.matcher.regexIndex===0?(Te+=q[0],1):(zn=!0,0)}function Lr(q){let te=q[0],_e=q.rule,ke=new r(_e),at=[_e.__beforeBegin,_e["on:begin"]];for(let gt of at)if(gt&&(gt(q,ke),ke.isMatchIgnored))return Br(te);return _e.skip?Te+=te:(_e.excludeBegin&&(Te+=te),tt(),!_e.returnBegin&&!_e.excludeBegin&&(Te=te)),Xt(_e,q),_e.returnBegin?0:te.length}function jr(q){let te=q[0],_e=re.substring(q.index),ke=En(he,q,_e);if(!ke)return Mn;let at=he;he.endScope&&he.endScope._wrap?(tt(),xt(te,he.endScope._wrap)):he.endScope&&he.endScope._multi?(tt(),wn(he.endScope,q)):at.skip?Te+=te:(at.returnEnd||at.excludeEnd||(Te+=te),tt(),at.excludeEnd&&(Te=te));do he.scope&&it.closeNode(),!he.skip&&!he.subLanguage&&(qt+=he.relevance),he=he.parent;while(he!==ke.parent);return ke.starts&&Xt(ke.starts,q),at.returnEnd?0:te.length}function sr(){let q=[];for(let te=he;te!==vt;te=te.parent)te.scope&&q.unshift(te.scope);q.forEach(te=>it.openNode(te))}let Gt={};function Bn(q,te){let _e=te&&te[0];if(Te+=q,_e==null)return tt(),0;if(Gt.type==="begin"&&te.type==="end"&&Gt.index===te.index&&_e===""){if(Te+=re.slice(te.index,te.index+1),!Ze){let ke=new Error(`0 width match regex (${j})`);throw ke.languageName=j,ke.badRule=Gt.rule,ke}return 1}if(Gt=te,te.type==="begin")return Lr(te);if(te.type==="illegal"&&!ye){let ke=new Error('Illegal lexeme "'+_e+'" for mode "'+(he.scope||"<unnamed>")+'"');throw ke.mode=he,ke}else if(te.type==="end"){let ke=jr(te);if(ke!==Mn)return ke}if(te.type==="illegal"&&_e==="")return te.index===re.length||(Te+=`
`),1;if(cn>1e5&&cn>te.index*3)throw new Error("potential infinite loop, way more iterations than matches");return Te+=_e,_e.length}let vt=Mt(j);if(!vt)throw ge(Ke.replace("{}",j)),new Error('Unknown language: "'+j+'"');let zr=mn(vt),Ln="",he=Ne||zr,jn={},it=new Z.__emitter(Z);sr();let Te="",qt=0,wt=0,cn=0,zn=!1;try{if(vt.__emitTokens)vt.__emitTokens(re,it);else{for(he.matcher.considerAll();;){cn++,zn?zn=!1:he.matcher.considerAll(),he.matcher.lastIndex=wt;let q=he.matcher.exec(re);if(!q)break;let te=re.substring(wt,q.index),_e=Bn(te,q);wt=q.index+_e}Bn(re.substring(wt))}return it.finalize(),Ln=it.toHTML(),{language:j,value:Ln,relevance:qt,illegal:!1,_emitter:it,_top:he}}catch(q){if(q.message&&q.message.includes("Illegal"))return{language:j,value:sn(re),illegal:!0,relevance:0,_illegalBy:{message:q.message,index:wt,context:re.slice(wt-100,wt+100),mode:q.mode,resultSoFar:Ln},_emitter:it};if(Ze)return{language:j,value:sn(re),illegal:!1,relevance:0,errorRaised:q,_emitter:it,_top:he};throw q}}function Tt(j){let re={value:sn(j),illegal:!1,relevance:0,_top:V,_emitter:new Z.__emitter(Z)};return re._emitter.addText(j),re}function ln(j,re){re=re||Z.languages||Object.keys(N);let ye=Tt(j),Ne=re.filter(Mt).filter(Yt).map(tt=>ht(tt,j,!1));Ne.unshift(ye);let Xe=Ne.sort((tt,xt)=>{if(tt.relevance!==xt.relevance)return xt.relevance-tt.relevance;if(tt.language&&xt.language){if(Mt(tt.language).supersetOf===xt.language)return 1;if(Mt(xt.language).supersetOf===tt.language)return-1}return 0}),[ct,Dt]=Xe,vn=ct;return vn.secondBest=Dt,vn}function ir(j,re,ye){let Ne=re&&J[re]||ye;j.classList.add("hljs"),j.classList.add(`language-${Ne}`)}function Nn(j){let re=null,ye=He(j);if(se(ye))return;if($t("before:highlightElement",{el:j,language:ye}),j.dataset.highlighted){console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.",j);return}if(j.children.length>0&&(Z.ignoreUnescapedHTML||(console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk."),console.warn("https://github.com/highlightjs/highlight.js/wiki/security"),console.warn("The element with unescaped HTML:"),console.warn(j)),Z.throwUnescapedHTML))throw new bn("One of your code blocks includes unescaped HTML.",j.innerHTML);re=j;let Ne=re.textContent,Xe=ye?qe(Ne,{language:ye,ignoreIllegals:!0}):ln(Ne);j.innerHTML=Xe.value,j.dataset.highlighted="yes",ir(j,ye,Xe.language),j.result={language:Xe.language,re:Xe.relevance,relevance:Xe.relevance},Xe.secondBest&&(j.secondBest={language:Xe.secondBest.language,relevance:Xe.secondBest.relevance}),$t("after:highlightElement",{el:j,result:Xe,text:Ne})}function Fr(j){Z=Tn(Z,j)}let In=()=>{kn(),Qe("10.6.0","initHighlighting() deprecated.  Use highlightAll() now.")};function Tr(){kn(),Qe("10.6.0","initHighlightingOnLoad() deprecated.  Use highlightAll() now.")}let yn=!1;function kn(){function j(){kn()}if(document.readyState==="loading"){yn||window.addEventListener("DOMContentLoaded",j,!1),yn=!0;return}document.querySelectorAll(Z.cssSelector).forEach(Nn)}function Mr(j,re){let ye=null;try{ye=re(f)}catch(Ne){if(ge("Language definition for '{}' could not be registered.".replace("{}",j)),Ze)ge(Ne);else throw Ne;ye=V}ye.name||(ye.name=j),N[j]=ye,ye.rawDefinition=re.bind(null,f),ye.aliases&&Je(ye.aliases,{languageName:j})}function Ht(j){delete N[j];for(let re of Object.keys(J))J[re]===j&&delete J[re]}function Nr(){return Object.keys(N)}function Mt(j){return j=(j||"").toLowerCase(),N[j]||N[J[j]]}function Je(j,{languageName:re}){typeof j=="string"&&(j=[j]),j.forEach(ye=>{J[ye.toLowerCase()]=re})}function Yt(j){let re=Mt(j);return re&&!re.disableAutodetect}function xn(j){j["before:highlightBlock"]&&!j["before:highlightElement"]&&(j["before:highlightElement"]=re=>{j["before:highlightBlock"](Object.assign({block:re.el},re))}),j["after:highlightBlock"]&&!j["after:highlightElement"]&&(j["after:highlightElement"]=re=>{j["after:highlightBlock"](Object.assign({block:re.el},re))})}function Ir(j){xn(j),ue.push(j)}function ar(j){let re=ue.indexOf(j);re!==-1&&ue.splice(re,1)}function $t(j,re){let ye=j;ue.forEach(function(Ne){Ne[ye]&&Ne[ye](re)})}function or(j){return Qe("10.7.0","highlightBlock will be removed entirely in v12.0"),Qe("10.7.0","Please use highlightElement now."),Nn(j)}Object.assign(f,{highlight:qe,highlightAuto:ln,highlightAll:kn,highlightElement:Nn,highlightBlock:or,configure:Fr,initHighlighting:In,initHighlightingOnLoad:Tr,registerLanguage:Mr,unregisterLanguage:Ht,listLanguages:Nr,getLanguage:Mt,registerAliases:Je,autoDetection:Yt,inherit:Tn,addPlugin:Ir,removePlugin:ar}),f.debugMode=function(){Ze=!1},f.safeMode=function(){Ze=!0},f.versionString=Kt,f.regex={concat:R,lookahead:p,either:w,optional:x,anyNumberOfTimes:M};for(let j in fe)typeof fe[j]=="object"&&n(fe[j]);return Object.assign(f,fe),f},Ft=_n({});Ft.newInstance=()=>_n({}),t.exports=Ft,Ft.HighlightJS=Ft,Ft.default=Ft}),Fh=Sh(Oh(),1),Bo=Fh.default;Mo="[A-Za-z$_][0-9A-Za-z$_]*",Nh=["as","in","of","if","for","while","finally","var","new","function","do","return","void","else","break","catch","instanceof","with","throw","case","default","try","switch","continue","typeof","delete","let","yield","const","class","debugger","async","await","static","import","from","export","extends","using"],Ih=["true","false","null","undefined","NaN","Infinity"],Lo=["Object","Function","Boolean","Symbol","Math","Date","Number","BigInt","String","RegExp","Array","Float32Array","Float64Array","Int8Array","Uint8Array","Uint8ClampedArray","Int16Array","Int32Array","Uint16Array","Uint32Array","BigInt64Array","BigUint64Array","Set","Map","WeakSet","WeakMap","ArrayBuffer","SharedArrayBuffer","Atomics","DataView","JSON","Promise","Generator","GeneratorFunction","AsyncFunction","Reflect","Proxy","Intl","WebAssembly"],jo=["Error","EvalError","InternalError","RangeError","ReferenceError","SyntaxError","TypeError","URIError"],zo=["setInterval","setTimeout","clearInterval","clearTimeout","require","exports","eval","isFinite","isNaN","parseFloat","parseInt","decodeURI","decodeURIComponent","encodeURI","encodeURIComponent","escape","unescape"],Bh=["arguments","this","super","console","window","document","localStorage","sessionStorage","module","self","global"],Lh=[].concat(zo,Lo,jo);Ph="([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity",Uh={scope:"number",match:Ph,relevance:0};Wh=e=>({IMPORTANT:{scope:"meta",begin:"!important"},BLOCK_COMMENT:e.C_BLOCK_COMMENT_MODE,HEXCOLOR:{scope:"number",begin:/#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/},UNICODE_RANGE:{scope:"number",begin:/\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/},FUNCTION_DISPATCH:{className:"built_in",begin:/[\w-]+(?=\()/},ATTRIBUTE_SELECTOR_MODE:{scope:"selector-attr",begin:/\[/,end:/\]/,illegal:"$",contains:[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},CSS_NUMBER_MODE:{scope:"number",begin:e.NUMBER_RE+"(%|em|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|px|deg|grad|rad|turn|s|ms|Hz|kHz|dpi|dpcm|dppx)?",relevance:0},CSS_VARIABLE:{className:"attr",begin:/--[A-Za-z_][A-Za-z0-9_-]*/}}),Zh=["a","abbr","address","article","aside","audio","b","blockquote","body","button","canvas","caption","cite","code","dd","del","details","dfn","div","dl","dt","em","fieldset","figcaption","figure","footer","form","h1","h2","h3","h4","h5","h6","header","hgroup","html","i","iframe","img","input","ins","kbd","label","legend","li","main","mark","menu","nav","object","ol","optgroup","option","p","picture","q","quote","samp","section","select","source","span","strong","summary","sup","table","tbody","td","textarea","tfoot","th","thead","time","tr","ul","var","video"],Kh=["defs","g","marker","mask","pattern","svg","switch","symbol","feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feFlood","feGaussianBlur","feImage","feMerge","feMorphology","feOffset","feSpecularLighting","feTile","feTurbulence","linearGradient","radialGradient","stop","circle","ellipse","image","line","path","polygon","polyline","rect","text","use","textPath","tspan","foreignObject","clipPath"],Hh=[...Zh,...Kh],Yh=["any-hover","any-pointer","aspect-ratio","color","color-gamut","color-index","device-aspect-ratio","device-height","device-width","display-mode","forced-colors","grid","height","hover","inverted-colors","monochrome","orientation","overflow-block","overflow-inline","pointer","prefers-color-scheme","prefers-contrast","prefers-reduced-motion","prefers-reduced-transparency","resolution","scan","scripting","update","width","min-width","max-width","min-height","max-height"].sort().reverse(),Xh=["active","any-link","blank","checked","current","default","defined","dir","disabled","drop","empty","enabled","first","first-child","first-of-type","fullscreen","future","focus","focus-visible","focus-within","has","host","host-context","hover","indeterminate","in-range","invalid","is","lang","last-child","last-of-type","left","link","local-link","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","only-child","only-of-type","optional","out-of-range","past","placeholder-shown","read-only","read-write","required","right","root","scope","target","target-within","user-invalid","valid","visited","where"].sort().reverse(),Gh=["after","backdrop","before","cue","cue-region","first-letter","first-line","grammar-error","marker","part","placeholder","selection","slotted","spelling-error"].sort().reverse(),Vh=["accent-color","align-content","align-items","align-self","alignment-baseline","all","anchor-name","animation","animation-composition","animation-delay","animation-direction","animation-duration","animation-fill-mode","animation-iteration-count","animation-name","animation-play-state","animation-range","animation-range-end","animation-range-start","animation-timeline","animation-timing-function","appearance","aspect-ratio","backdrop-filter","backface-visibility","background","background-attachment","background-blend-mode","background-clip","background-color","background-image","background-origin","background-position","background-position-x","background-position-y","background-repeat","background-size","baseline-shift","block-size","border","border-block","border-block-color","border-block-end","border-block-end-color","border-block-end-style","border-block-end-width","border-block-start","border-block-start-color","border-block-start-style","border-block-start-width","border-block-style","border-block-width","border-bottom","border-bottom-color","border-bottom-left-radius","border-bottom-right-radius","border-bottom-style","border-bottom-width","border-collapse","border-color","border-end-end-radius","border-end-start-radius","border-image","border-image-outset","border-image-repeat","border-image-slice","border-image-source","border-image-width","border-inline","border-inline-color","border-inline-end","border-inline-end-color","border-inline-end-style","border-inline-end-width","border-inline-start","border-inline-start-color","border-inline-start-style","border-inline-start-width","border-inline-style","border-inline-width","border-left","border-left-color","border-left-style","border-left-width","border-radius","border-right","border-right-color","border-right-style","border-right-width","border-spacing","border-start-end-radius","border-start-start-radius","border-style","border-top","border-top-color","border-top-left-radius","border-top-right-radius","border-top-style","border-top-width","border-width","bottom","box-align","box-decoration-break","box-direction","box-flex","box-flex-group","box-lines","box-ordinal-group","box-orient","box-pack","box-shadow","box-sizing","break-after","break-before","break-inside","caption-side","caret-color","clear","clip","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","color-scheme","column-count","column-fill","column-gap","column-rule","column-rule-color","column-rule-style","column-rule-width","column-span","column-width","columns","contain","contain-intrinsic-block-size","contain-intrinsic-height","contain-intrinsic-inline-size","contain-intrinsic-size","contain-intrinsic-width","container","container-name","container-type","content","content-visibility","corner-bottom-left-shape","corner-bottom-right-shape","corner-shape","corner-top-left-shape","corner-top-right-shape","counter-increment","counter-reset","counter-set","cue","cue-after","cue-before","cursor","cx","cy","direction","display","dominant-baseline","empty-cells","enable-background","field-sizing","fill","fill-opacity","fill-rule","filter","flex","flex-basis","flex-direction","flex-flow","flex-grow","flex-shrink","flex-wrap","float","flood-color","flood-opacity","flow","font","font-display","font-family","font-feature-settings","font-kerning","font-language-override","font-optical-sizing","font-palette","font-size","font-size-adjust","font-smooth","font-smoothing","font-stretch","font-style","font-synthesis","font-synthesis-position","font-synthesis-small-caps","font-synthesis-style","font-synthesis-weight","font-variant","font-variant-alternates","font-variant-caps","font-variant-east-asian","font-variant-emoji","font-variant-ligatures","font-variant-numeric","font-variant-position","font-variation-settings","font-weight","forced-color-adjust","gap","glyph-orientation-horizontal","glyph-orientation-vertical","grid","grid-area","grid-auto-columns","grid-auto-flow","grid-auto-rows","grid-column","grid-column-end","grid-column-start","grid-gap","grid-row","grid-row-end","grid-row-start","grid-template","grid-template-areas","grid-template-columns","grid-template-rows","hanging-punctuation","height","hyphenate-character","hyphenate-limit-chars","hyphens","icon","image-orientation","image-rendering","image-resolution","ime-mode","initial-letter","initial-letter-align","inline-size","inset","inset-area","inset-block","inset-block-end","inset-block-start","inset-inline","inset-inline-end","inset-inline-start","isolation","justify-content","justify-items","justify-self","kerning","left","letter-spacing","lighting-color","line-break","line-height","line-height-step","list-style","list-style-image","list-style-position","list-style-type","margin","margin-block","margin-block-end","margin-block-start","margin-bottom","margin-inline","margin-inline-end","margin-inline-start","margin-left","margin-right","margin-top","margin-trim","marker","marker-end","marker-mid","marker-start","marks","mask","mask-border","mask-border-mode","mask-border-outset","mask-border-repeat","mask-border-slice","mask-border-source","mask-border-width","mask-clip","mask-composite","mask-image","mask-mode","mask-origin","mask-position","mask-repeat","mask-size","mask-type","masonry-auto-flow","math-depth","math-shift","math-style","max-block-size","max-height","max-inline-size","max-width","min-block-size","min-height","min-inline-size","min-width","mix-blend-mode","nav-down","nav-index","nav-left","nav-right","nav-up","none","normal","object-fit","object-position","offset","offset-anchor","offset-distance","offset-path","offset-position","offset-rotate","opacity","order","orphans","outline","outline-color","outline-offset","outline-style","outline-width","overflow","overflow-anchor","overflow-block","overflow-clip-margin","overflow-inline","overflow-wrap","overflow-x","overflow-y","overlay","overscroll-behavior","overscroll-behavior-block","overscroll-behavior-inline","overscroll-behavior-x","overscroll-behavior-y","padding","padding-block","padding-block-end","padding-block-start","padding-bottom","padding-inline","padding-inline-end","padding-inline-start","padding-left","padding-right","padding-top","page","page-break-after","page-break-before","page-break-inside","paint-order","pause","pause-after","pause-before","perspective","perspective-origin","place-content","place-items","place-self","pointer-events","position","position-anchor","position-visibility","print-color-adjust","quotes","r","resize","rest","rest-after","rest-before","right","rotate","row-gap","ruby-align","ruby-position","scale","scroll-behavior","scroll-margin","scroll-margin-block","scroll-margin-block-end","scroll-margin-block-start","scroll-margin-bottom","scroll-margin-inline","scroll-margin-inline-end","scroll-margin-inline-start","scroll-margin-left","scroll-margin-right","scroll-margin-top","scroll-padding","scroll-padding-block","scroll-padding-block-end","scroll-padding-block-start","scroll-padding-bottom","scroll-padding-inline","scroll-padding-inline-end","scroll-padding-inline-start","scroll-padding-left","scroll-padding-right","scroll-padding-top","scroll-snap-align","scroll-snap-stop","scroll-snap-type","scroll-timeline","scroll-timeline-axis","scroll-timeline-name","scrollbar-color","scrollbar-gutter","scrollbar-width","shape-image-threshold","shape-margin","shape-outside","shape-rendering","speak","speak-as","src","stop-color","stop-opacity","stroke","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","table-layout","text-align","text-align-all","text-align-last","text-anchor","text-combine-upright","text-decoration","text-decoration-color","text-decoration-line","text-decoration-skip","text-decoration-skip-ink","text-decoration-style","text-decoration-thickness","text-emphasis","text-emphasis-color","text-emphasis-position","text-emphasis-style","text-indent","text-justify","text-orientation","text-overflow","text-rendering","text-shadow","text-size-adjust","text-transform","text-underline-offset","text-underline-position","text-wrap","text-wrap-mode","text-wrap-style","timeline-scope","top","touch-action","transform","transform-box","transform-origin","transform-style","transition","transition-behavior","transition-delay","transition-duration","transition-property","transition-timing-function","translate","unicode-bidi","unicode-range","user-modify","user-select","vector-effect","vertical-align","view-timeline","view-timeline-axis","view-timeline-inset","view-timeline-name","view-transition-name","visibility","voice-balance","voice-duration","voice-family","voice-pitch","voice-range","voice-rate","voice-stress","voice-volume","white-space","white-space-collapse","widows","width","will-change","word-break","word-spacing","word-wrap","writing-mode","x","y","z-index","zoom"].sort().reverse();for(let[e,t]of Object.entries({c:Th,cpp:Mh,javascript:jh,python:zh,json:$h,sql:qh,xml:Jh,css:Qh}))Bo.registerLanguage(e,t);ed=Bo});var rd={};Ti(rd,{canRender:()=>Zo,dispose:()=>Ri,render:()=>nd});var de={type:"string",maxLength:65536},ot={type:"number"},ls={type:"boolean"},Mi={},$n={type:"array",items:de,maxItems:512},Ge=(e,t=256)=>({type:"array",items:e,maxItems:t}),Le=(e,t=[])=>({type:"object",properties:e,required:t}),An=(...e)=>({enum:e}),cr=Le({source:de},["source"]),qn={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_]{0,31}$"},Jr={type:["string","number","boolean","null"]},Qt={type:["number","string"]},cs=Le({key:qn,label:de,kind:An("range","number","text","switch","select","radio","multi","segment","button"),min:ot,max:ot,step:ot,value:Mi,options:$n},["key","label","kind","value"]),us=Le({kind:An("line","circle","text","rect","polyline","arrow"),x:Qt,y:Qt,x2:Qt,y2:Qt,r:Qt,w:Qt,h:Qt,text:de,points:Ge(Ge(Qt,2)),color:de,when:de,dragX:qn,dragY:qn},["kind"]),hs=Ge(cs,24),ds=Le({label:de,expr:de,xExpr:de,from:ot,to:ot,color:de,fill:ls},["expr"]),Ni=Le({kind:An("bar","line","area","pie","scatter","radar","heatmap","histogram","boxplot","graph","sankey","metric"),labels:$n,series:Ge(Le({name:de,values:Ge(Mi,2e3)},["name","values"]),32),links:Ge(Le({source:de,target:de,value:ot},["source","target"])),source:de,xLabel:de,yLabel:de},["kind","series"]),Wr=Le({columns:$n,rows:Ge(Ge(Jr,64),2e3),source:de},["columns","rows"]),ur={type:"integer",minimum:0,maximum:63},ps=Le({...Wr.properties,leftColumn:ur,rightColumn:ur},["columns","rows","leftColumn","rightColumn"]),fs=Le({groupColumn:ur,operation:An("count","sum"),valueColumn:ur},["groupColumn","operation"]),gs=Le({domain:Ge(ot,4),controls:hs,derived:{type:"object",additionalProperties:de},curves:Ge(ds,12),marks:Ge(us,128),outputs:Ge(Le({label:de,expr:de},["label","expr"]),32),svg:de,bindings:Ge(Le({id:de,attribute:de,expr:de},["id","attribute","expr"]),64),onSelect:Le({key:qn}),table:Le({...Wr.properties,filter:de,join:ps},["columns","rows"]),chart:Le({...Ni.properties,aggregate:fs},["kind","series"]),clock:Le({key:qn,min:ot,max:ot,step:ot,ms:ot},["key","max","step"])}),ms=Le({title:de,text:de,line:{type:"integer",minimum:1},variables:{type:"object",additionalProperties:Jr},array:Ge(Jr,256),active:Ge({type:"integer",minimum:0},256),bars:Ge(ot,256),svg:de},["title"]),bs=Le({source:de,language:de,steps:Ge(ms,256)},["steps"]),_s=Le({questions:Ge(Le({kind:An("single","multiple","boolean","text"),prompt:de,choices:$n,answer:{type:["array","string","boolean"]},explanation:de,hints:$n,svg:de},["kind","prompt","answer"]),32)},["questions"]),ys=Le({items:Ge(Le({title:de,blocks:Ge({type:"object"},64)},["title","blocks"]),24)},["items"]),ks=Le({width:ot,height:ot,background:de,shapes:Ge(Le({id:de,kind:An("rect","circle","line","arrow","text"),x:ot,y:ot,w:ot,h:ot,angle:ot,text:de,fill:de,stroke:de,group:de,from:de,to:de},["id","kind","x","y","w","h"]),256),backdrop:de},["shapes"]),xs={key:"a",label:"\u7CFB\u6570 a",kind:"range",min:-3,max:3,step:.1,value:1},vs={domain:[-5,5,-5,5],controls:[xs],derived:{},curves:[{label:"y = ax",expr:"a*x"}],marks:[],outputs:[{label:"\u5F53\u524D\u7CFB\u6570",expr:"a"}]},ws={steps:[{title:"\u7B2C\u4E00\u6B65",text:"\u8BF4\u660E\u672C\u6B65\u89C2\u5BDF\u5230\u7684\u53D8\u5316\u3002"}]},Es={items:[{title:"\u7B2C\u4E00\u90E8\u5206",blocks:[]}]},As=[["markdown","\u6B63\u6587",cr,{source:""},"\u6587\u6863\u94FE\u63A5\u3001\u516C\u5F0F\u3001\u8868\u683C\u4E0E\u811A\u6CE8"],["svg","SVG \u56FE\u5F62",cr,{source:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="steelblue"/></svg>'},"\u7F29\u653E\u3001\u5168\u5C4F\u4E0E\u5BFC\u51FA"],["mermaid","\u7ED3\u6784\u56FE",cr,{source:`flowchart LR
  A[\u5F00\u59CB] --> B[\u7ED3\u675F]`},"\u6E90\u7801\u3001\u7F29\u653E\u4E0E\u5BFC\u51FA"],["math","\u6570\u5B66\u516C\u5F0F",cr,{source:"y=ax^2+bx+c"},"\u653E\u5927\u516C\u5F0F"],["code","\u4EE3\u7801",Le({source:de,language:de},["source"]),{language:"text",source:""},"\u884C\u53F7\u3001\u8BED\u6CD5\u9AD8\u4EAE\u3001\u590D\u5236"],["chart","\u6570\u636E\u56FE\u8868",Ni,{kind:"bar",labels:["\u7532","\u4E59"],series:[{name:"\u6B21\u6570",values:[1,2]}]},"\u56FE\u4F8B\u3001\u7F29\u653E\u3001\u67E5\u770B\u6570\u636E\u3001\u4E0B\u8F7D"],["data-table","\u6570\u636E\u8868\u683C",Wr,{columns:["\u9879\u76EE","\u6570\u91CF"],rows:[["\u7532",1],["\u4E59",2]]},"\u641C\u7D22\u3001\u6392\u5E8F\u3001CSV \u5BFC\u51FA"],...[["function","\u51FD\u6570\u5B9E\u9A8C"],["geometry","\u51E0\u4F55\u5B9E\u9A8C"],["interactive","\u4EA4\u4E92\u5B9E\u9A8C"],["controls","\u53C2\u6570\u63A7\u5236\u5668"]].map(([e,t])=>[e,t,gs,vs,"\u53C2\u6570\u3001\u66F2\u7EBF\u3001\u56FE\u5143\u3001\u6570\u636E\u3001\u91CD\u7F6E"]),...[["steps","\u5206\u6B65\u8BB2\u89E3"],["animation","\u52A8\u753B\u6F14\u793A"],["code-trace","\u4EE3\u7801\u8FFD\u8E2A"]].map(([e,t])=>[e,t,bs,ws,"\u6B65\u8FDB\u3001\u56DE\u653E\u3001\u901F\u5EA6"]),["quiz","\u81EA\u6D4B",_s,{questions:[{kind:"single",prompt:"\u8BF7\u9009\u62E9\u7B54\u6848",choices:["\u9009\u9879\u4E00","\u9009\u9879\u4E8C"],answer:"\u9009\u9879\u4E00",hints:[],explanation:""}]},"\u4F5C\u7B54\u3001\u63D0\u793A\u3001\u89E3\u6790\u3001\u91CD\u8BD5"],...[["tabs","\u6807\u7B7E\u9875"],["collapse","\u6298\u53E0"],["comparison","\u5BF9\u6BD4"],["columns","\u591A\u5217"],["cards","\u5361\u7247\u7EC4\u5408"],["callout","\u63D0\u793A\u8BF4\u660E"]].map(([e,t])=>[e,t,ys,Es,"\u5D4C\u5957\u7EC4\u4EF6"]),["drawing","\u81EA\u7531\u7ED8\u56FE",ks,{width:640,height:360,shapes:[]},"\u56FE\u5143\u7F16\u8F91\u4E0E SVG \u5BFC\u51FA"],["sandbox","\u9AD8\u7EA7\u5B9E\u9A8C\u9759\u6001\u8BF4\u660E",Le({source:de}),{source:""},"\u9759\u6001\u964D\u7EA7"]],Cn=Object.freeze(Object.fromEntries(As.map(([e,t,n,r,i])=>[e,{type:e,label:t,schema:n,defaults:r,interaction:i,version:1,editor:e==="drawing"?"drawing":"properties",reader:e,theme:"inherit",security:e==="sandbox"?"disabled":"declarative",fallback:"text",export:"static"}])));var Cs=Object.create,kr=Object.defineProperty,Rs=Object.getOwnPropertyDescriptor,Ds=Object.getOwnPropertyNames,Ss=Object.getPrototypeOf,Os=Object.prototype.hasOwnProperty,Fs=(e,t,n)=>t in e?kr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ts=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},Aa=(e,t)=>{for(var n in t)kr(e,n,{get:t[n],enumerable:!0})},Ms=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Ds(t))!Os.call(e,i)&&i!==n&&kr(e,i,{get:()=>t[i],enumerable:!(r=Rs(t,i))||r.enumerable});return e},Ns=(e,t,n)=>(n=e!=null?Cs(Ss(e)):{},Ms(t||!e||!e.__esModule?kr(n,"default",{value:e,enumerable:!0}):n,e)),dt=(e,t,n)=>Fs(e,typeof t!="symbol"?t+"":t,n),Is=Ts((e,t)=>{((n,r)=>{typeof define=="function"&&define.amd?define([],r):typeof t=="object"&&typeof e<"u"?t.exports=r():n.Papa=r()})(e,function n(){var r=typeof self<"u"?self:typeof window<"u"?window:r!==void 0?r:{},i=!r.document&&!!r.postMessage,a=r.IS_PAPA_WORKER||!1,l={},o=0,s={};function u(m){return m.charCodeAt(0)===65279?m.slice(1):m}function h(m){this._handle=null,this._finished=!1,this._completed=!1,this._halted=!1,this._input=null,this._baseIndex=0,this._partialLine="",this._rowCount=0,this._start=0,this._nextChunk=null,this.isFirstChunk=!0,this._completeResults={data:[],errors:[],meta:{}},function(b){var A=v(b);A.chunkSize=parseInt(A.chunkSize),b.step||b.chunk||(A.chunkSize=null),this._handle=new M(A),(this._handle.streamer=this)._config=A}.call(this,m),this.parseChunk=function(b,A){var P=parseInt(this._config.skipFirstNLines)||0;if(this.isFirstChunk&&0<P){let W=this._config.newline;W||($=this._config.quoteChar||'"',W=this._handle.guessLineEndings(b,$)),b=[...b.split(W).slice(P)].join(W)}this.isFirstChunk&&I(this._config.beforeFirstChunk)&&($=this._config.beforeFirstChunk(b))!==void 0&&(b=$),this.isFirstChunk=!1,this._halted=!1;var P=this._partialLine+b,$=(this._partialLine="",this._handle.parse(P,this._baseIndex,!this._finished));if(!this._handle.paused()&&!this._handle.aborted()){if(b=$.meta.cursor,P=(this._finished||(this._partialLine=P.substring(b-this._baseIndex),this._baseIndex=b),$&&$.data&&(this._rowCount+=$.data.length),this._finished||this._config.preview&&this._rowCount>=this._config.preview),a)r.postMessage({results:$,workerId:s.WORKER_ID,finished:P});else if(I(this._config.chunk)&&!A){if(this._config.chunk($,this._handle),this._handle.paused()||this._handle.aborted())return void(this._halted=!0);this._completeResults=$=void 0}return this._config.step||this._config.chunk||(this._completeResults.data=this._completeResults.data.concat($.data),this._completeResults.errors=this._completeResults.errors.concat($.errors),this._completeResults.meta=$.meta),this._completed||!P||!I(this._config.complete)||$&&$.meta.aborted||(this._config.complete(this._completeResults,this._input),this._completed=!0),P||$&&$.meta.paused||this._nextChunk(),$}this._halted=!0},this._sendError=function(b){I(this._config.error)?this._config.error(b):a&&this._config.error&&r.postMessage({workerId:s.WORKER_ID,error:b,finished:!1})}}function d(m){var b;(m=m||{}).chunkSize||(m.chunkSize=s.RemoteChunkSize),h.call(this,m),this._nextChunk=i?function(){this._readChunk(),this._chunkLoaded()}:function(){this._readChunk()},this.stream=function(A){this._input=A,this._nextChunk()},this._readChunk=function(){if(this._finished)this._chunkLoaded();else{if(b=new XMLHttpRequest,this._config.withCredentials&&(b.withCredentials=this._config.withCredentials),i||(b.onload=S(this._chunkLoaded,this),b.onerror=S(this._chunkError,this)),b.ontimeout=S(this._chunkTimeout,this),b.open(this._config.downloadRequestBody?"POST":"GET",this._input,!i),this._config.downloadTimeout&&!i&&(b.timeout=this._config.downloadTimeout),this._config.downloadRequestHeaders){var A,P=this._config.downloadRequestHeaders;for(A in P)b.setRequestHeader(A,P[A])}var $;this._config.chunkSize&&($=this._start+this._config.chunkSize-1,b.setRequestHeader("Range","bytes="+this._start+"-"+$));try{b.send(this._config.downloadRequestBody)}catch(W){this._chunkError(W.message)}i&&b.status===0&&this._chunkError()}},this._chunkLoaded=function(){b.readyState===4&&(b.status<200||400<=b.status?this._chunkError():(this._start+=this._config.chunkSize||b.responseText.length,this._finished=!this._config.chunkSize||this._start>=(A=>(A=A.getResponseHeader("Content-Range"))!==null?parseInt(A.substring(A.lastIndexOf("/")+1)):-1)(b),this.parseChunk(b.responseText)))},this._chunkError=function(A){A=b.statusText||A,this._sendError(new Error(A))},this._chunkTimeout=function(){this._chunkError("Request timed out after "+this._config.downloadTimeout+"ms")}}function _(m){(m=m||{}).chunkSize||(m.chunkSize=s.LocalChunkSize),h.call(this,m);var b,A,P=typeof FileReader<"u";this.stream=function($){this._input=$,A=$.slice||$.webkitSlice||$.mozSlice,P?((b=new FileReader).onload=S(this._chunkLoaded,this),b.onerror=S(this._chunkError,this)):b=new FileReaderSync,this._nextChunk()},this._nextChunk=function(){this._finished||this._config.preview&&!(this._rowCount<this._config.preview)||this._readChunk()},this._readChunk=function(){var $=this._input,W=(this._config.chunkSize&&(W=Math.min(this._start+this._config.chunkSize,this._input.size),$=A.call($,this._start,W)),b.readAsText($,this._config.encoding));P||this._chunkLoaded({target:{result:W}})},this._chunkLoaded=function($){this._start+=this._config.chunkSize,this._finished=!this._config.chunkSize||this._start>=this._input.size,this.parseChunk($.target.result)},this._chunkError=function(){this._sendError(b.error)}}function g(m){var b;h.call(this,m=m||{}),this.stream=function(A){return b=A,this._nextChunk()},this._nextChunk=function(){var A,P;if(!this._finished)return A=this._config.chunkSize,b=A?(P=b.substring(0,A),b.substring(A)):(P=b,""),this._finished=!b,this.parseChunk(P)}}function p(m){h.call(this,m=m||{});var b=[],A=!0,P=!1;this.pause=function(){h.prototype.pause.apply(this,arguments),this._input.pause()},this.resume=function(){h.prototype.resume.apply(this,arguments),this._input.resume()},this.stream=function($){this._input=$,this._input.on("data",this._streamData),this._input.on("end",this._streamEnd),this._input.on("error",this._streamError)},this._checkIsFinished=function(){P&&b.length===1&&(this._finished=!0)},this._nextChunk=function(){this._checkIsFinished(),b.length?this.parseChunk(b.shift()):A=!0},this._streamData=S(function($){try{b.push(typeof $=="string"?$:$.toString(this._config.encoding)),A&&(A=!1,this._checkIsFinished(),this.parseChunk(b.shift()))}catch(W){this._streamError(W)}},this),this._streamError=S(function($){this._streamCleanUp(),this._sendError($)},this),this._streamEnd=S(function(){this._streamCleanUp(),P=!0,this._streamData("")},this),this._streamCleanUp=S(function(){this._input.removeListener("data",this._streamData),this._input.removeListener("end",this._streamEnd),this._input.removeListener("error",this._streamError)},this)}function M(m){var b,A,P,$,W=Math.pow(2,53),me=-W,ve=/^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/,Fe=/^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/,le=this,Re=0,Y=0,De=!1,oe=!1,pe=[],X={data:[],errors:[],meta:{}};function Me(be){return m.skipEmptyLines==="greedy"?be.join("").trim()==="":be.length===1&&be[0].length===0}function we(){if(X&&P&&(st("Delimiter","UndetectableDelimiter","Unable to auto-detect delimiting character; defaulted to '"+s.DefaultDelimiter+"'"),P=!1),m.skipEmptyLines&&(X.data=X.data.filter(function(fe){return!Me(fe)})),Se()){let fe=function($e){pe.push($e)};var be=fe;if(X)if(Array.isArray(X.data[0])){for(var G=0;Se()&&G<X.data.length;G++)X.data[G].forEach(fe);X.data.splice(0,1)}else X.data.forEach(fe)}function Ie(fe,$e){for(var E=m.header?{}:[],U=0;U<fe.length;U++){var T=U,z=fe[U],z=((B,L)=>(ne=>(m.dynamicTypingFunction&&m.dynamicTyping[ne]===void 0&&(m.dynamicTyping[ne]=m.dynamicTypingFunction(ne)),(m.dynamicTyping[ne]||m.dynamicTyping)===!0))(B)?L==="true"||L==="TRUE"||L!=="false"&&L!=="FALSE"&&((ne=>{if(ve.test(ne)&&(ne=parseFloat(ne),me<ne&&ne<W))return 1})(L)?parseFloat(L):Fe.test(L)?new Date(L):L===""?null:L):L)(T=m.header?U>=pe.length?"__parsed_extra":pe[U]:T,z=m.transform?m.transform(z,T):z);T==="__parsed_extra"?(E[T]=E[T]||[],E[T].push(z)):E[T]=z}return m.header&&(U>pe.length?st("FieldMismatch","TooManyFields","Too many fields: expected "+pe.length+" fields but parsed "+U,Y+$e):U<pe.length&&st("FieldMismatch","TooFewFields","Too few fields: expected "+pe.length+" fields but parsed "+U,Y+$e)),E}var ce;X&&(m.header||m.dynamicTyping||m.transform)&&(ce=1,!X.data.length||Array.isArray(X.data[0])?(X.data=X.data.map(Ie),ce=X.data.length):X.data=Ie(X.data,0),m.header&&X.meta&&(X.meta.fields=pe),Y+=ce)}function Se(){return m.header&&pe.length===0}function st(be,G,Ie,ce){be={type:be,code:G,message:Ie},ce!==void 0&&(be.row=ce),X.errors.push(be)}I(m.step)&&($=m.step,m.step=function(be){X=be,Se()?we():(we(),X.data.length!==0&&(Re+=be.data.length,m.preview&&Re>m.preview?A.abort():(X.data=X.data[0],$(X,le))))}),this.parse=function(be,G,Ie){var ce=m.quoteChar||'"',ce=(m.newline||(m.newline=this.guessLineEndings(be,ce)),P=!1,m.delimiter?I(m.delimiter)&&(m.delimiter=m.delimiter(be),X.meta.delimiter=m.delimiter):((ce=((fe,$e,E,U,T)=>{var z,B,L,ne;T=T||[",","	","|",";",s.RECORD_SEP,s.UNIT_SEP];for(var Q=0;Q<T.length;Q++){for(var Ee,Be=T[Q],Ae=0,Oe=0,ge=0,Ce=(L=void 0,new R({comments:U,delimiter:Be,newline:$e,preview:10}).parse(fe)),Qe=0;Qe<Ce.data.length;Qe++)E&&Me(Ce.data[Qe])?ge++:(Ee=Ce.data[Qe].length,Oe+=Ee,L===void 0?L=Ee:0<Ee&&(Ae+=Math.abs(Ee-L),L=Ee));0<Ce.data.length&&(Oe/=Ce.data.length-ge),1.99<Oe&&(B===void 0||Ae<B||Ae===B&&ne<Oe)&&(B=Ae,z=Be,ne=Oe)}return{successful:!!(m.delimiter=z),bestDelimiter:z}})(be,m.newline,m.skipEmptyLines,m.comments,m.delimitersToGuess)).successful?m.delimiter=ce.bestDelimiter:(P=!0,m.delimiter=s.DefaultDelimiter),X.meta.delimiter=m.delimiter),v(m));return ce.header=Se(),m.preview&&m.header&&ce.preview++,b=be,A=new R(ce),X=A.parse(b,G,Ie),we(),De?{meta:{paused:!0}}:X||{meta:{paused:!1}}},this.paused=function(){return De},this.pause=function(){De=!0,A.abort(),b=I(m.chunk)?"":b.substring(A.getCharIndex())},this.resume=function(){le.streamer._halted?(De=!1,le.streamer.parseChunk(b,!0)):setTimeout(le.resume,3)},this.aborted=function(){return oe},this.abort=function(){oe=!0,A.abort(),X.meta.aborted=!0,I(m.complete)&&m.complete(X),b=""},this.guessLineEndings=function(fe,ce){fe=fe.substring(0,1048576);var ce=new RegExp(x(ce)+"([^]*?)"+x(ce),"gm"),Ie=(fe=fe.replace(ce,"")).split("\r"),ce=fe.split(`
`),fe=1<ce.length&&ce[0].length<Ie[0].length;if(Ie.length===1||fe)return`
`;for(var $e=0,E=0;E<Ie.length;E++)Ie[E][0]===`
`&&$e++;return $e>=Ie.length/2?`\r
`:"\r"}}function x(m){return m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function R(m){var b=(m=m||{}).delimiter,A=m.newline,P=m.comments,$=m.step,W=m.preview,me=m.fastMode,ve=null,Fe=!1,le=m.quoteChar==null?'"':m.quoteChar,Re=le;if(m.escapeChar!==void 0&&(Re=m.escapeChar),(typeof b!="string"||-1<s.BAD_DELIMITERS.indexOf(b))&&(b=","),P===b)throw new Error("Comment character same as delimiter");P===!0?P="#":(typeof P!="string"||-1<s.BAD_DELIMITERS.indexOf(P))&&(P=!1),A!==`
`&&A!=="\r"&&A!==`\r
`&&(A=`
`);var Y=0,De=!1;this.parse=function(oe,pe,X){if(typeof oe!="string")throw new Error("Input must be a string");var Me=oe.length,we=b.length,Se=A.length,st=P.length,be=I($),G=[],Ie=[],ce=[],fe=Y=0;if(!oe)return Ae();if(me||me!==!1&&oe.indexOf(le)===-1){for(var $e=oe.split(A),E=0;E<$e.length;E++){if(ce=$e[E],Y+=ce.length,E!==$e.length-1)Y+=A.length;else if(X)return Ae();if(!P||ce.substring(0,st)!==P){if(be){if(G=[],ne(ce.split(b)),Oe(),De)return Ae()}else ne(ce.split(b));if(W&&W<=E)return G=G.slice(0,W),Ae(!0)}}return Ae()}for(var U=oe.indexOf(b,Y),T=oe.indexOf(A,Y),z=new RegExp(x(Re)+x(le),"g"),B=oe.indexOf(le,Y);;)if(oe[Y]===le)for(B=Y,Y++;;){if((B=oe.indexOf(le,B+1))===-1)return X||Ie.push({type:"Quotes",code:"MissingQuotes",message:"Quoted field unterminated",row:G.length,index:Y}),Ee();if(B===Me-1)return Ee(oe.substring(Y,B).replace(z,le));if(le===Re&&oe[B+1]===Re)B++;else if(le===Re||B===0||oe[B-1]!==Re){U!==-1&&U<B+1&&(U=oe.indexOf(b,B+1));var L=Q((T=T!==-1&&T<B+1?oe.indexOf(A,B+1):T)===-1?U:Math.min(U,T));if(oe.substr(B+1+L,we)===b){ce.push(oe.substring(Y,B).replace(z,le)),oe[Y=B+1+L+we]!==le&&(B=oe.indexOf(le,Y)),U!==-1&&U<Y&&(U=oe.indexOf(b,Y)),T!==-1&&T<Y&&(T=oe.indexOf(A,Y));break}if(L=Q(T),oe.substring(B+1+L,B+1+L+Se)===A){if(ce.push(oe.substring(Y,B).replace(z,le)),Be(B+1+L+Se),U!==-1&&U<Y&&(U=oe.indexOf(b,Y)),B=oe.indexOf(le,Y),be&&(Oe(),De))return Ae();if(W&&G.length>=W)return Ae(!0);break}Ie.push({type:"Quotes",code:"InvalidQuotes",message:"Trailing quote on quoted field is malformed",row:G.length,index:Y}),B++}}else if(P&&ce.length===0&&oe.substring(Y,Y+st)===P){if(T===-1)return Ae();Y=T+Se,T=oe.indexOf(A,Y),U!==-1&&U<Y&&(U=oe.indexOf(b,Y))}else if(U!==-1&&(U<T||T===-1))ce.push(oe.substring(Y,U)),Y=U+we,U=oe.indexOf(b,Y);else{if(T===-1)break;if(ce.push(oe.substring(Y,T)),Be(T+Se),be&&(Oe(),De))return Ae();if(W&&G.length>=W)return Ae(!0)}return Ee();function ne(ge){G.push(ge),fe=Y}function Q(ge){var Ce=0;return Ce=ge!==-1&&(ge=oe.substring(B+1,ge))&&ge.trim()===""?ge.length:Ce}function Ee(ge){return X||(ge===void 0&&(ge=oe.substring(Y)),ce.push(ge),Y=Me,ne(ce),be&&Oe()),Ae()}function Be(ge){Y=ge,ne(ce),ce=[],T=oe.indexOf(A,Y)}function Ae(ge){if(m.header&&!pe&&G.length&&!Fe){var Ce=G[0],Qe=Object.create(null),Rt=new Set(Ce);let Pt=!1;for(let lt=0;lt<Ce.length;lt++){let et=u(Ce[lt]);if(Qe[et=I(m.transformHeader)?m.transformHeader(et,lt):et]){let yt,Ut=Qe[et];for(;yt=et+"_"+Ut,Ut++,Rt.has(yt););Rt.add(yt),Ce[lt]=yt,Qe[et]++,Pt=!0,(ve=ve===null?{}:ve)[yt]=et}else Qe[et]=1,Ce[lt]=et;Rt.add(et)}Pt&&console.warn("Duplicate headers found and renamed."),Fe=!0}return{data:G,errors:Ie,meta:{delimiter:b,linebreak:A,aborted:De,truncated:!!ge,cursor:fe+(pe||0),renamedHeaders:ve}}}function Oe(){$(Ae()),G=[],Ie=[]}},this.abort=function(){De=!0},this.getCharIndex=function(){return Y}}function D(m){var b=m.data,A=l[b.workerId],P=!1;if(b.error)A.userError(b.error,b.file);else if(b.results&&b.results.data){var $={abort:function(){P=!0,w(b.workerId,{data:[],errors:[],meta:{aborted:!0}})},pause:C,resume:C};if(I(A.userStep)){for(var W=0;W<b.results.data.length&&(A.userStep({data:b.results.data[W],errors:b.results.errors,meta:b.results.meta},$),!P);W++);delete b.results}else I(A.userChunk)&&(A.userChunk(b.results,$,b.file),delete b.results)}b.finished&&!P&&w(b.workerId,b.results)}function w(m,b){var A=l[m];I(A.userComplete)&&A.userComplete(b),A.terminate(),delete l[m]}function C(){throw new Error("Not implemented.")}function v(m){if(typeof m!="object"||m===null)return m;var b,A=Array.isArray(m)?[]:{};for(b in m)A[b]=v(m[b]);return A}function S(m,b){return function(){m.apply(b,arguments)}}function I(m){return typeof m=="function"}return s.parse=function(m,b){var A=(b=b||{}).dynamicTyping||!1;if(I(A)&&(b.dynamicTypingFunction=A,A={}),b.dynamicTyping=A,b.transform=!!I(b.transform)&&b.transform,b.downloadTimeout!==void 0){var A=parseInt(b.downloadTimeout);if(isNaN(A))throw new Error("Config downloadTimeout value ("+b.downloadTimeout+") not parsable by parseInt(val).");b.downloadTimeout=A}if(!b.worker||!s.WORKERS_SUPPORTED)return A=null,s.NODE_STREAM_INPUT,typeof m=="string"?(m=u(m),A=new(b.download?d:g)(b)):m.readable===!0&&I(m.read)&&I(m.on)?A=new p(b):(r.File&&m instanceof File||m instanceof Object)&&(A=new _(b)),A.stream(m);(A=(()=>{var P;return!!s.WORKERS_SUPPORTED&&(P=(()=>{var $=r.URL||r.webkitURL||null,W=n.toString();return s.BLOB_URL||(s.BLOB_URL=$.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ","(",W,")();"],{type:"text/javascript"})))})(),(P=new r.Worker(P)).onmessage=D,P.id=o++,l[P.id]=P)})()).userStep=b.step,A.userChunk=b.chunk,A.userComplete=b.complete,A.userError=b.error,b.step=I(b.step),b.chunk=I(b.chunk),b.complete=I(b.complete),b.error=I(b.error),delete b.worker,A.postMessage({input:m,config:b,workerId:A.id})},s.unparse=function(m,b){var A=!1,P=!0,$=",",W=`\r
`,me='"',ve=me+me,Fe=!1,le=null,Re=!1,Y=((()=>{if(typeof b=="object"){if(typeof b.delimiter!="string"||s.BAD_DELIMITERS.filter(function(pe){return b.delimiter.indexOf(pe)!==-1}).length||($=b.delimiter),typeof b.quotes!="boolean"&&typeof b.quotes!="function"&&!Array.isArray(b.quotes)||(A=b.quotes),typeof b.skipEmptyLines!="boolean"&&typeof b.skipEmptyLines!="string"||(Fe=b.skipEmptyLines),typeof b.newline=="string"&&(W=b.newline),typeof b.quoteChar=="string"&&(me=b.quoteChar,ve=me+me),typeof b.header=="boolean"&&(P=b.header),Array.isArray(b.columns)){if(b.columns.length===0)throw new Error("Option columns is empty");le=b.columns}b.escapeChar!==void 0&&(ve=b.escapeChar+me),b.escapeFormulae instanceof RegExp?Re=b.escapeFormulae:typeof b.escapeFormulae=="boolean"&&b.escapeFormulae&&(Re=/^[=+\-@\t\r].*$/)}})(),new RegExp(x(me),"g"));if(typeof m=="string"&&(m=JSON.parse(m)),Array.isArray(m)){if(!m.length)return De(le,m,Fe);if(Array.isArray(m[0]))return De(null,m,Fe);if(typeof m[0]=="object")return De(le||Object.keys(m[0]),m,Fe)}else if(typeof m=="object")return typeof m.data=="string"&&(m.data=JSON.parse(m.data)),Array.isArray(m.data)&&(m.fields||(m.fields=m.meta&&m.meta.fields||le),m.fields||(m.fields=Array.isArray(m.data[0])?m.fields:typeof m.data[0]=="object"?Object.keys(m.data[0]):[]),Array.isArray(m.data[0])||typeof m.data[0]=="object"||(m.data=[m.data])),De(m.fields||[],m.data||[],Fe);throw new Error("Unable to serialize unrecognized input");function De(pe,X,Me){var we="",Se=(typeof pe=="string"&&(pe=JSON.parse(pe)),typeof X=="string"&&(X=JSON.parse(X)),Array.isArray(pe)&&0<pe.length),st=!Array.isArray(X[0]);if(Se&&P){for(var be=0;be<pe.length;be++)0<be&&(we+=$),we+=oe(pe[be],be);0<X.length&&(we+=W)}for(var G=0;G<X.length;G++){var Ie=(Se?pe:X[G]).length,ce=!1,fe=Se?Object.keys(X[G]).length===0:X[G].length===0;if(Me&&!Se&&(ce=Me==="greedy"?X[G].join("").trim()==="":X[G].length===1&&(X[G][0]==null||X[G][0].length===0)),Me==="greedy"&&Se){for(var $e=[],E=0;E<Ie;E++){var U=st?pe[E]:E;$e.push(X[G][U])}ce=$e.join("").trim()===""}if(!ce){for(var T=0;T<Ie;T++){0<T&&!fe&&(we+=$);var z=Se&&st?pe[T]:T;we+=oe(X[G][z],T)}G<X.length-1&&(!Me||0<Ie&&!fe)&&(we+=W)}}return we}function oe(pe,X){var Me,we,Se;return pe==null?"":pe.constructor===Date?isNaN(pe.getTime())?"":pe.toISOString():(Se=!1,Me=pe.toString(),Re&&typeof pe!="number"&&typeof pe!="bigint"&&typeof pe!="boolean"&&Re.test(Me)&&(pe=Me="'"+Me,Se=!0),we=Me.replace(Y,ve),(Se=Se||A===!0||typeof A=="function"&&A(pe,X)||Array.isArray(A)&&A[X]||((st,be)=>{for(var G=0;G<be.length;G++)if(-1<st.indexOf(be[G]))return!0;return!1})(we,s.BAD_DELIMITERS)||-1<we.indexOf($)||-1<Me.indexOf(me)||we.charAt(0)===" "||we.charAt(we.length-1)===" ")?me+we+me:we)}},s.RECORD_SEP="",s.UNIT_SEP="",s.BYTE_ORDER_MARK="\uFEFF",s.BAD_DELIMITERS=["\r",`
`,'"',s.BYTE_ORDER_MARK],s.WORKERS_SUPPORTED=!i&&!!r.Worker,s.NODE_STREAM_INPUT=1,s.LocalChunkSize=10485760,s.RemoteChunkSize=5242880,s.DefaultDelimiter=",",s.Parser=R,s.ParserHandle=M,s.NetworkStreamer=d,s.FileStreamer=_,s.StringStreamer=g,s.ReadableStreamStreamer=p,a&&(r.onmessage=function(m){m=m.data,s.WORKER_ID===void 0&&m&&(s.WORKER_ID=m.workerId),typeof m.input=="string"?r.postMessage({workerId:s.WORKER_ID,results:s.parse(m.input,m.config),finished:!0}):(r.File&&m.input instanceof File||m.input instanceof Object)&&(m=s.parse(m.input,m.config))&&r.postMessage({workerId:s.WORKER_ID,results:m,finished:!0})}),(d.prototype=Object.create(h.prototype)).constructor=d,(_.prototype=Object.create(h.prototype)).constructor=_,(g.prototype=Object.create(g.prototype)).constructor=g,(p.prototype=Object.create(h.prototype)).constructor=p,s})}),Ca={};Aa(Ca,{decode:()=>ui,encode:()=>Rn,format:()=>hi,parse:()=>di});var Ii={};function Bs(e){let t=Ii[e];if(t)return t;t=Ii[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);t.push(r)}for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);t[r]="%"+("0"+r.toString(16).toUpperCase()).slice(-2)}return t}function xr(e,t){typeof t!="string"&&(t=xr.defaultChars);let n=Bs(t);return e.replace(/(%[a-f0-9]{2})+/gi,function(r){let i="";for(let a=0,l=r.length;a<l;a+=3){let o=parseInt(r.slice(a+1,a+3),16);if(o<128){i+=n[o];continue}if((o&224)===192&&a+3<l){let s=parseInt(r.slice(a+4,a+6),16);if((s&192)===128){let u=o<<6&1984|s&63;u<128?i+="\uFFFD\uFFFD":i+=String.fromCharCode(u),a+=3;continue}}if((o&240)===224&&a+6<l){let s=parseInt(r.slice(a+4,a+6),16),u=parseInt(r.slice(a+7,a+9),16);if((s&192)===128&&(u&192)===128){let h=o<<12&61440|s<<6&4032|u&63;h<2048||h>=55296&&h<=57343?i+="\uFFFD\uFFFD\uFFFD":i+=String.fromCharCode(h),a+=6;continue}}if((o&248)===240&&a+9<l){let s=parseInt(r.slice(a+4,a+6),16),u=parseInt(r.slice(a+7,a+9),16),h=parseInt(r.slice(a+10,a+12),16);if((s&192)===128&&(u&192)===128&&(h&192)===128){let d=o<<18&1835008|s<<12&258048|u<<6&4032|h&63;d<65536||d>1114111?i+="\uFFFD\uFFFD\uFFFD\uFFFD":(d-=65536,i+=String.fromCharCode(55296+(d>>10),56320+(d&1023))),a+=9;continue}}i+="\uFFFD"}return i})}xr.defaultChars=";/?:@&=+$,#";xr.componentChars="";var ui=xr,Bi={};function Ls(e){let t=Bi[e];if(t)return t;t=Bi[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);/^[0-9a-z]$/i.test(r)?t.push(r):t.push("%"+("0"+n.toString(16).toUpperCase()).slice(-2))}for(let n=0;n<e.length;n++)t[e.charCodeAt(n)]=e[n];return t}function vr(e,t,n){typeof t!="string"&&(n=t,t=vr.defaultChars),typeof n>"u"&&(n=!0);let r=Ls(t),i="";for(let a=0,l=e.length;a<l;a++){let o=e.charCodeAt(a);if(n&&o===37&&a+2<l&&/^[0-9a-f]{2}$/i.test(e.slice(a+1,a+3))){i+=e.slice(a,a+3),a+=2;continue}if(o<128){i+=r[o];continue}if(o>=55296&&o<=57343){if(o>=55296&&o<=56319&&a+1<l){let s=e.charCodeAt(a+1);if(s>=56320&&s<=57343){i+=encodeURIComponent(e[a]+e[a+1]),a++;continue}}i+="%EF%BF%BD";continue}i+=encodeURIComponent(e[a])}return i}vr.defaultChars=";/?:@&=+$,-_.!~*'()#";vr.componentChars="-_.!~*'()";var Rn=vr;function hi(e){let t="";return t+=e.protocol||"",t+=e.slashes?"//":"",t+=e.auth?e.auth+"@":"",e.hostname&&e.hostname.indexOf(":")!==-1?t+="["+e.hostname+"]":t+=e.hostname||"",t+=e.port?":"+e.port:"",t+=e.pathname||"",t+=e.search||"",t+=e.hash||"",t}function mr(){this.protocol=null,this.slashes=null,this.auth=null,this.port=null,this.hostname=null,this.hash=null,this.search=null,this.pathname=null}var js=/^([a-z0-9.+-]+:)/i,zs=/:[0-9]*$/,Ps=/^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/,Us=["<",">",'"',"`"," ","\r",`
`,"	"],$s=["{","}","|","\\","^","`"].concat(Us),qs=["'"].concat($s),Li=["%","/","?",";","#"].concat(qs),ji=["/","?","#"],Js=255,zi=/^[+a-z0-9A-Z_-]{0,63}$/,Ws=/^([+a-z0-9A-Z_-]{0,63})(.*)$/,Pi={javascript:!0,"javascript:":!0},Ui={http:!0,https:!0,ftp:!0,gopher:!0,file:!0,"http:":!0,"https:":!0,"ftp:":!0,"gopher:":!0,"file:":!0};function Zs(e,t){if(e&&e instanceof mr)return e;let n=new mr;return n.parse(e,t),n}mr.prototype.parse=function(e,t){let n,r,i,a=e;if(a=a.trim(),!t&&e.split("#").length===1){let u=Ps.exec(a);if(u)return this.pathname=u[1],u[2]&&(this.search=u[2]),this}let l=js.exec(a);if(l&&(l=l[0],n=l.toLowerCase(),this.protocol=l,a=a.substr(l.length)),(t||l||a.match(/^\/\/[^@\/]+@[^@\/]+/))&&(i=a.substr(0,2)==="//",i&&!(l&&Pi[l])&&(a=a.substr(2),this.slashes=!0)),!Pi[l]&&(i||l&&!Ui[l])){let u=-1;for(let p=0;p<ji.length;p++)r=a.indexOf(ji[p]),r!==-1&&(u===-1||r<u)&&(u=r);let h,d;u===-1?d=a.lastIndexOf("@"):d=a.lastIndexOf("@",u),d!==-1&&(h=a.slice(0,d),a=a.slice(d+1),this.auth=h),u=-1;for(let p=0;p<Li.length;p++)r=a.indexOf(Li[p]),r!==-1&&(u===-1||r<u)&&(u=r);u===-1&&(u=a.length),a[u-1]===":"&&u--;let _=a.slice(0,u);a=a.slice(u),this.parseHost(_),this.hostname=this.hostname||"";let g=this.hostname[0]==="["&&this.hostname[this.hostname.length-1]==="]";if(!g){let p=this.hostname.split(/\./);for(let M=0,x=p.length;M<x;M++){let R=p[M];if(R&&!R.match(zi)){let D="";for(let w=0,C=R.length;w<C;w++)R.charCodeAt(w)>127?D+="x":D+=R[w];if(!D.match(zi)){let w=p.slice(0,M),C=p.slice(M+1),v=R.match(Ws);v&&(w.push(v[1]),C.unshift(v[2])),C.length&&(a=C.join(".")+a),this.hostname=w.join(".");break}}}}this.hostname.length>Js&&(this.hostname=""),g&&(this.hostname=this.hostname.substr(1,this.hostname.length-2))}let o=a.indexOf("#");o!==-1&&(this.hash=a.substr(o),a=a.slice(0,o));let s=a.indexOf("?");return s!==-1&&(this.search=a.substr(s),a=a.slice(0,s)),a&&(this.pathname=a),Ui[n]&&this.hostname&&!this.pathname&&(this.pathname=""),this};mr.prototype.parseHost=function(e){let t=zs.exec(e);t&&(t=t[0],t!==":"&&(this.port=t.substr(1)),e=e.substr(0,e.length-t.length)),e&&(this.hostname=e)};var di=Zs,Ra={};Aa(Ra,{Any:()=>Da,Cc:()=>Sa,Cf:()=>Ks,P:()=>gi,S:()=>Oa,Z:()=>Fa});var Da=/[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,Sa=/[\0-\x1F\x7F-\x9F]/,Ks=/[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/,gi=/[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/,Oa=/[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/,Fa=/[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/,Hs=[8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376];function Ys(e){return e===0||e>=55296&&e<=57343||e>1114111}function Xs(e){return Ys(e)?65533:e>=128&&e<=159&&Hs[e-128]||e}function Gs(e){return e-1>>>0<127||e-160>>>0<55136?String.fromCharCode(e):String.fromCodePoint(Xs(e))}var St=(()=>{let e=new Uint8Array(127),t=0;for(let n=33;n<=126;n++)n!==34&&n!==36&&n!==92&&(e[n]=t++);return e})();function Vs(e,t,n,r,i,a){let l=e.length,o=a*90,s=0,u=()=>{let m=St[e.charCodeAt(s++)];return m<a?m:m*91-o+St[e.charCodeAt(s++)]},h=n-r,d=n+i,_=new Int32Array(d);_.fill(-1,r,a),_.fill(-1,a+h,d);let g=new Int32Array(d),p=new Int32Array(d);function M(m,b){let A=0,P=b,$=b+m;for(;P<$;){let W=St[e.charCodeAt(s++)];if(W<89)A+=W,_[P++]=A;else if(W===89){let me=St[e.charCodeAt(s++)]+2;for(;me--;)_[P++]=++A}else{let me=St[e.charCodeAt(s++)];A+=89+(me<90?me*91+St[e.charCodeAt(s++)]:St[e.charCodeAt(s++)]*8281+St[e.charCodeAt(s++)]*91+St[e.charCodeAt(s++)]),_[P++]=A}}}M(r,0),M(h,a);let x=new Int32Array(i*2),R=0,D=0;function w(m,b){for(let A=0;A<m;A++){let P=b+A,$=u(),W=u();x[D*2]=$,x[D*2+1]=W,D+=1,g[P]=R;let me=(_[$]<0?p[$]:1)+(_[W]<0?p[W]:1);p[P]=me,R+=me}}w(i-a+r,a+h),w(a-r,r);let C=new Uint16Array(R),v=0;for(let m=0;m<D;m++)for(let b=0;b<2;b++){let A=x[m*2+b],P=_[A];if(P<0){let $=g[A],W=$+p[A];for(;$<W;)C[v++]=C[$++]}else C[v++]=P}let S=new Uint16Array(t),I=0;for(;s<l;){let m=St[e.charCodeAt(s++)];m>=a&&(m=m*91-o+St[e.charCodeAt(s++)]);let b=_[m];if(b<0){let A=g[m],P=A+p[m];for(;A<P;)S[I++]=C[A++]}else S[I++]=b}return S}var Qs=Vs("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P",13494,2713,49,25,61),nt;(function(e){e[e.VALUE_LENGTH=49152]="VALUE_LENGTH",e[e.FLAG13=8192]="FLAG13",e[e.BRANCH_LENGTH=8064]="BRANCH_LENGTH",e[e.JUMP_TABLE=127]="JUMP_TABLE",e[e.VALUE_MASK=8191]="VALUE_MASK"})(nt||(nt={}));var pt;(function(e){e[e.AMP=38]="AMP",e[e.NUM=35]="NUM",e[e.SEMI=59]="SEMI",e[e.EQUALS=61]="EQUALS",e[e.ZERO=48]="ZERO",e[e.NINE=57]="NINE",e[e.LOWER_A=97]="LOWER_A",e[e.LOWER_X=120]="LOWER_X"})(pt||(pt={}));var br=32,Ta=21,el=2097151,pi=2047,Ma=0;function tl(e){let t=e>>>Ta;return t===pi?Ma:t}function Na(e){return e-pt.ZERO>>>0<=9}function nl(e){return(e|br)-pt.LOWER_A>>>0<=5}function Ia(e){return(e|br)-pt.LOWER_A>>>0<=25}function rl(e){return e===pt.EQUALS||Ia(e)||Na(e)}var $i;(function(e){e[e.EntityStart=0]="EntityStart",e[e.NumericStart=1]="NumericStart",e[e.NumericDecimal=2]="NumericDecimal",e[e.NumericHex=3]="NumericHex",e[e.NamedEntity=4]="NamedEntity"})($i||($i={}));var qi;(function(e){e[e.Legacy=0]="Legacy",e[e.Strict=1]="Strict",e[e.Attribute=2]="Attribute"})(qi||(qi={}));function il(e,t,n,r){let i=(t&nt.BRANCH_LENGTH)>>7,a=t&nt.JUMP_TABLE;if(a){if(i===0)return r===a?n:-1;let s=r-a;if(s>>>0>=i)return-1;let u=e[n+s];return u===0?-1:n+i+u-1&65535}if(i===0)return-1;let l=i+1>>1,o=n+l+i;for(let s=0;s<i;s++){let u=e[n+(s>>1)]>>((s&1)<<3)&255;if(u===r){let h=n+l+s;return o+e[h]&65535}if(u>r)return-1}return-1}function Ji(e,t,n){return n===1?String.fromCharCode(e[t]&nt.VALUE_MASK):n===2?String.fromCharCode(e[t+1]):String.fromCharCode(e[t+1],e[t+2])}function al(e,t,n){let r=t+1,i=0,a=r;if(r<n&&(e.charCodeAt(r)|br)===pt.LOWER_X)for(r+=1,a=r;r<n;){let o=e.charCodeAt(r);if(Na(o))i=i*16+(o-pt.ZERO);else if(nl(o))i=i*16+((o|br)-pt.LOWER_A+10);else break;r+=1}else for(;r<n;){let o=e.charCodeAt(r)-pt.ZERO;if(o>>>0>9)break;i=i*10+o,r+=1}if(r===a)return 0;r<n&&e.charCodeAt(r)===pt.SEMI&&(r+=1),i>1114111&&(i=1114112);let l=r-t;return l>=pi&&(Ma=l,l=pi),l<<Ta|i}function ol(e,t,n){let r=Qs,i=e.indexOf("&");if(i<0)return e;let a=e.length,l=0,o="",s=r[0],u=s&nt.JUMP_TABLE,h=(s&nt.BRANCH_LENGTH)>>7;do{let d=i+1,_=e.charCodeAt(d),g,p;if(_===pt.NUM){let M=al(e,d,a);g=tl(M),t&&g>0&&e.charCodeAt(d+g-1)!==pt.SEMI&&(g=0),p=g===0?"":Gs(M&el)}else if(Ia(_)){g=0,p="";let M=_-u,x;if(M>>>0<h){let v=r[1+M];x=v===0?-1:h+v&65535}else x=-1;let R=0,D=0,w=x<0?0:r[x],C=d+1;e:for(;C<a;){for(;(w&(nt.VALUE_LENGTH|nt.FLAG13))===0&&(w&nt.JUMP_TABLE)!==0;){let m=w&nt.JUMP_TABLE,b=(w&nt.BRANCH_LENGTH)>>7;if(b===0){if(e.charCodeAt(C)!==m)break e;x+=1}else{let A=e.charCodeAt(C)-m;if(A>>>0>=b)break e;let P=r[x+1+A];if(P===0)break e;x=x+b+P&65535}if(w=r[x],C+=1,C>=a)break e}if((w&(nt.VALUE_LENGTH|nt.FLAG13))===nt.FLAG13){let m=(w&nt.BRANCH_LENGTH)>>7;if(e.charCodeAt(C)!==(w&nt.JUMP_TABLE))break;C+=1;let b=m-1,A=x+1,P=0;for(;P+1<b;P+=2){let $=r[A];if(e.charCodeAt(C)!==($&255)||(C+=1,e.charCodeAt(C)!==($>>8&255)))break e;C+=1,A+=1}if(P<b){if(e.charCodeAt(C)!==(r[A]&255))break;C+=1}x+=1+(m>>1),w=r[x];continue}let v=w>>>14,S=e.charCodeAt(C);if(v!==0){if(S===pt.SEMI){g=C-d+1,p=v===1?String.fromCharCode(w&nt.VALUE_MASK):Ji(r,x,v);break}if(!t&&(w&nt.FLAG13)===0&&(g=C-d,R=x,D=v),v===1)break}let I=il(r,w,x+(v||1),S);if(I<0)break;x=I,w=r[x],C+=1}if(p===""){let v=w>>>14;v!==0&&!t&&(w&nt.FLAG13)===0&&(g=C-d,R=x,D=v),g>0&&(p=Ji(r,R,D))}}else g=0,p="";g===0||n&&_!==pt.NUM&&e.charCodeAt(d+g-1)!==pt.SEMI&&d+g<a&&rl(e.charCodeAt(d+g))?i=d:(l<i&&(o+=e.slice(l,i)),o+=p,i=l=d+g),e.charCodeAt(i)!==pt.AMP&&(i=e.indexOf("&",i))}while(i>=0);return o+e.slice(l)}function Ba(e){return ol(e,!0,!1)}var Wi;(function(e){e[e.XML=0]="XML",e[e.HTML=1]="HTML"})(Wi||(Wi={}));var Zi;(function(e){e[e.UTF8=0]="UTF8",e[e.ASCII=1]="ASCII",e[e.Extensive=2]="Extensive",e[e.Attribute=3]="Attribute",e[e.Text=4]="Text"})(Zi||(Zi={}));var sl=class{constructor(e={}){dt(this,"src_Any",Da.source),dt(this,"src_Cc",Sa.source),dt(this,"src_Z",Fa.source),dt(this,"src_P",gi.source),dt(this,"src_ZPCc",[this.src_Z,this.src_P,this.src_Cc].join("|")),dt(this,"src_ZCc",[this.src_Z,this.src_Cc].join("|")),dt(this,"cache",{}),dt(this,"opts",{maxLength:1e4,urlAuth:!1,schema_names:[]}),this.opts={...this.opts,...e}}set(e={}){return this.opts={...this.opts,...e},this.cache={},this}escapeRE(e){return e.replace(/[.?*+^$[\]\\(){}|-]/g,"\\$&")}nestedPairRE(e,t,n=4){let r=this.escapeRE(e),i=this.escapeRE(t),a=`(?:(?!${this.src_ZCc}|${r}|${i}).)`,l=`${r}${a}{0,1000}${i}`;for(let o=2;o<=n;o++)l=`${r}(?:${a}|${l}){0,1000}${i}`;return l}get_text_separators(){var e;return(e=this.cache).text_separators??(e.text_separators=/[><\uff5c]/)}get_pseudo_letter(){var e;return(e=this.cache).src_pseudo_letter??(e.src_pseudo_letter=new RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`))}get_ipv4_addr(){var e;return(e=this.cache).src_ip4??(e.src_ip4=new RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])"))}get_ipv6_addr(){var e;let t="[0-9A-Fa-f]{1,4}",n=`(?:(?:${t}:${t})|${this.get_ipv4_addr().source})`;return(e=this.cache).src_ip6_addr??(e.src_ip6_addr=new RegExp(`(?:(?:${t}:){6}${n}|::(?:${t}:){5}${n}|(?:${t})?::(?:${t}:){4}${n}|(?:(?:${t}:){0,1}${t})?::(?:${t}:){3}${n}|(?:(?:${t}:){0,2}${t})?::(?:${t}:){2}${n}|(?:(?:${t}:){0,3}${t})?::${t}:${n}|(?:(?:${t}:){0,4}${t})?::${n}|(?:(?:${t}:){0,5}${t})?::${t}|(?:(?:${t}:){0,6}${t})?::)`))}get_ipv6_url_host(){var e;return(e=this.cache).src_ip6_host??(e.src_ip6_host=new RegExp(`\\[${this.get_ipv6_addr().source}\\]`))}get_ipv6_mail_host(){var e;return(e=this.cache).src_ipv6_mail_host??(e.src_ipv6_mail_host=new RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`))}get_auth(){var e;return(e=this.cache).src_auth??(e.src_auth=new RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`))}get_port(){var e;return(e=this.cache).src_port??(e.src_port=new RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?"))}get_host_terminator(){var e;return(e=this.cache).src_host_terminator??(e.src_host_terminator=new RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"]?"-(?!--)|":"-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`))}get_path_terminator(){var e;return(e=this.cache).src_path_terminator??(e.src_path_terminator=new RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`))}get_path(){var e;return(e=this.cache).src_path??(e.src_path=new RegExp(`(?:[/?#](?:${this.nestedPairRE("[","]")}|${this.nestedPairRE("(",")")}|${this.nestedPairRE("{","}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|`+(this.opts["---"]?"\\-(?!--(?:[^-]|$))(?:-{0,19})|":"\\-{1,20}|")+`,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|`+this.get_path_extra().source+`[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`))}get_mail_name(){var e;return(e=this.cache).src_mail_name??(e.src_mail_name=new RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}"))}get_xn(){var e;return(e=this.cache).src_xn??(e.src_xn=new RegExp("xn--[a-z0-9\\-]{1,59}"))}get_tld(){if(this.cache.tld)return this.cache.tld;let e=[...new Set(this.opts.tlds||[])].sort().reverse().join("|");return this.cache.tld=new RegExp(`${e||"$#none#$"}|${this.get_xn().source}`),this.cache.tld}get_domain_root(){var e;return(e=this.cache).src_domain_root??(e.src_domain_root=new RegExp("(?:"+this.get_xn().source+`|${this.get_pseudo_letter().source}{1,63})`))}get_domain(){var e;return(e=this.cache).src_domain??(e.src_domain=new RegExp("(?:"+this.get_xn().source+`|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`))}get_url_host_port(){var e;return(e=this.cache).url_host_port??(e.url_host_port=new RegExp("(?:"+this.get_ipv6_url_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))`+this.get_port().source+this.get_host_terminator().source))}get_fuzzy_url_host_port(){var e;return(e=this.cache).fuzzy_url_host_port??(e.fuzzy_url_host_port=new RegExp("(?:"+(this.opts.fuzzyIP?this.get_ipv4_addr().source+"|":"")+`(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))`+this.get_host_terminator().source))}get_mail_host(){var e;return(e=this.cache).src_mail_host??(e.src_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))`+this.get_host_terminator().source))}get_fuzzy_mail_host(){var e;return(e=this.cache).src_fuzzy_mail_host??(e.src_fuzzy_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))`+this.get_host_terminator().source))}get_path_extra(){var e;return(e=this.cache).src_path_extra??(e.src_path_extra=new RegExp(""))}get_fuzzy_mail_host_search(){var e;return(e=this.cache).mail_fuzzy_host_search??(e.mail_fuzzy_host_search=new RegExp(`@${this.get_fuzzy_mail_host().source}`,"ig"))}get_fuzzy_link_search(){var e;return(e=this.cache).link_fuzzy_search??(e.link_fuzzy_search=new RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uFF5C])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`,"ig"))}get_http_validator(){var e;return(e=this.cache).http_validator??(e.http_validator=new RegExp("\\/\\/"+(this.opts.urlAuth?this.get_auth().source:"")+this.get_url_host_port().source+this.get_path().source,"iy"))}get_relative_proto_validator(){var e;return(e=this.cache).relative_proto_validator??(e.relative_proto_validator=new RegExp((this.opts.urlAuth?this.get_auth().source:"")+`(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})`+this.get_port().source+this.get_host_terminator().source+this.get_path().source,"iy"))}get_mail_name_validator(){var e;return(e=this.cache).mail_name_validator??(e.mail_name_validator=new RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`))}get_mailto_validator(){var e;return(e=this.cache).mailto_validator??(e.mailto_validator=new RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`,"iy"))}get_schema_names(){var e;return(e=this.cache).schema_names??(e.schema_names=new RegExp((this.opts.schema_names||[]).map(t=>this.escapeRE(t)).join("|")))}get_schema_search(){var e;return(e=this.cache).schema_search??(e.schema_search=new RegExp(`(^|(?!_)(?:[><\uFF5C]|${this.src_ZPCc}))(${this.get_schema_names().source})`,"ig"))}get_schema_at_start(){var e;return(e=this.cache).schema_at_start??(e.schema_at_start=new RegExp(`^${this.get_schema_search().source}`,"i"))}},Zr={validate:(e,t,n)=>{let r=n.re.get_http_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)},ll={"http:":Zr,"https:":Zr,"ftp:":Zr,"//":{validate:function(e,t,n){let r=n.re.get_relative_proto_validator();r.lastIndex=t;let i=r.exec(e);return i?t>=3&&e[t-3]===":"||t>=3&&e[t-3]==="/"?0:i[0].length:0},normalize:(e,t)=>t.normalize(e)},"mailto:":{validate:function(e,t,n){let r=n.re.get_mailto_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)}},cl="a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw",ul="biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444";function hl(){let e=ul.split("|");return cl.split("|").forEach(t=>{let n=t.indexOf(":"),r=t.slice(0,n);for(let i of t.slice(n+1))e.push(r+i)}),e}var dl={fuzzyLink:!1,fuzzyEmail:!0,fuzzyIP:!1,"---":!1,tlds:hl(),urlAuth:!1,maxLength:1e4},Ki=class{constructor(e,t,n,r){dt(this,"schema"),dt(this,"index"),dt(this,"lastIndex"),dt(this,"raw"),dt(this,"text"),dt(this,"url");let i=e.slice(n,r);this.schema=t.toLowerCase(),this.index=n,this.lastIndex=r,this.raw=i,this.text=i,this.url=i}},pl=class{constructor(e={}){dt(this,"__opts__"),dt(this,"__schemas__"),dt(this,"re");let{rebuilder:t,...n}=e;this.__opts__={...dl,...n},this.__schemas__={...ll},this.re=t||new sl,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)})}add(e,t=null){if(!t)delete this.__schemas__[e];else{let n={normalize:(r,i)=>i.normalize(r),...t};this.__schemas__[e]=n}return this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}set(e={}){return this.__opts__={...this.__opts__,...e},this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}test(e){if(!e.length)return!1;let t,n;for(n=this.re.get_schema_search(),n.lastIndex=0;(t=n.exec(e))!==null;)if(this.testSchemaAt(e,t[2],n.lastIndex))return!0;if(this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(n=this.re.get_fuzzy_link_search(),n.lastIndex=0,n.exec(e)!==null))return!0;if(this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&e.indexOf("@")>=0){let r=this.re.get_fuzzy_mail_host_search(),i=this.re.get_mail_name_validator();for(r.lastIndex=0;(t=r.exec(e))!==null;){let a=e.slice(Math.max(0,t.index-65),t.index);if(i.test(a))return!0}}return!1}testSchemaAt(e,t,n){return this.__schemas__[t.toLowerCase()]?this.__schemas__[t.toLowerCase()].validate(e.slice(0,n+this.__opts__.maxLength),n,this):0}match(e){let t=[],n=this.re.get_schema_search(),r,i,a,l,o,s,u=!1,h=!1,d=!1,_=0;if(!e.length)return null;for(n.lastIndex=0,this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(r=this.re.get_fuzzy_link_search(),r.lastIndex=0),this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&(i=this.re.get_fuzzy_mail_host_search(),i.lastIndex=0,a=this.re.get_mail_name_validator());;){let g=Math.max(_-1,0);if(i&&a&&!d&&(!o||o.index<_))for(i.lastIndex<g&&(i.lastIndex=g);;){let D=i.exec(e);if(!D){d=!0,o=void 0;break}let w=a.exec(e.slice(Math.max(0,D.index-65),D.index));if(w){if(o={schema:"mailto:",index:D.index-w[1].length,lastIndex:D.index+D[0].length},o.index>=_)break;i.lastIndex<g&&(i.lastIndex=g)}}if(r&&!h&&(!l||l.index<_))for(r.lastIndex<g&&(r.lastIndex=g);;){let D=r.exec(e);if(!D){h=!0,l=void 0;break}if(l={schema:"",index:D.index+D[1].length,lastIndex:D.index+D[0].length},l.index>=_)break;r.lastIndex<g&&(r.lastIndex=g)}let p=o;(!p||l&&(l.index<p.index||l.index===p.index&&l.lastIndex>p.lastIndex))&&(p=l);let M;if(!u)for(;;){if(!s){n.lastIndex<g&&(n.lastIndex=g);let C=n.exec(e);if(!C){u=!0;break}s={schema:C[2],index:C.index+C[1].length,lastIndex:C.index+C[0].length}}if(s.index<_){s=void 0;continue}if(p&&s.index>p.index)break;let D=s;s=void 0;let w=this.testSchemaAt(e,D.schema,D.lastIndex);if(w){M={schema:D.schema,index:D.index,lastIndex:D.lastIndex+w};break}}let x=M;if((!x||o&&(o.index<x.index||o.index===x.index&&o.lastIndex>x.lastIndex))&&(x=o),(!x||l&&(l.index<x.index||l.index===x.index&&l.lastIndex>x.lastIndex))&&(x=l),!x)break;x===o?o=void 0:x===l&&(l=void 0);let R=new Ki(e,x.schema,x.index,x.lastIndex);R.schema?this.__schemas__[R.schema].normalize(R,this):this.normalize(R),t.push(R),_=x.lastIndex}return t.length?t:null}matchAtStart(e){if(!e.length)return null;let t=this.re.get_schema_at_start().exec(e);if(!t)return null;let n=this.testSchemaAt(e,t[2],t[0].length);if(!n)return null;let r=new Ki(e,t[2],t.index+t[1].length,t.index+t[0].length+n);return this.__schemas__[r.schema].normalize(r,this),r}tlds(e,t=!1){return e=Array.isArray(e)?e:[e],t?this.__opts__.tlds=this.__opts__.tlds.concat(e):this.__opts__.tlds=e,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}normalize(e){e.schema||(e.url=`http://${e.url}`),e.schema==="mailto:"&&!/^mailto:/i.test(e.url)&&(e.url=`mailto:${e.url}`)}},fl=/^xn--/,gl=/[^\0-\x7F]/,ml=/[\x2E\u3002\uFF0E\uFF61]/g,bl={overflow:"Overflow: input needs wider integers to process","not-basic":"Illegal input >= 0x80 (not a basic code point)","invalid-input":"Invalid input"},Kr=35,Lt=Math.floor,Hr=String.fromCharCode;function tn(e){throw new RangeError(bl[e])}function _l(e,t){let n=[],r=e.length;for(;r--;)n[r]=t(e[r]);return n}function La(e,t){let n=e.split("@"),r="";n.length>1&&(r=n[0]+"@",e=n[1]),e=e.replace(ml,".");let i=e.split("."),a=_l(i,t).join(".");return r+a}function ja(e){let t=[],n=0,r=e.length;for(;n<r;){let i=e.charCodeAt(n++);if(i>=55296&&i<=56319&&n<r){let a=e.charCodeAt(n++);(a&64512)==56320?t.push(((i&1023)<<10)+(a&1023)+65536):(t.push(i),n--)}else t.push(i)}return t}var yl=e=>String.fromCodePoint(...e),kl=function(e){return e>=48&&e<58?26+(e-48):e>=65&&e<91?e-65:e>=97&&e<123?e-97:36},Hi=function(e,t){return e+22+75*(e<26)-((t!=0)<<5)},za=function(e,t,n){let r=0;for(e=n?Lt(e/700):e>>1,e+=Lt(e/t);e>Kr*26>>1;r+=36)e=Lt(e/Kr);return Lt(r+(Kr+1)*e/(e+38))},Pa=function(e){let t=[],n=e.length,r=0,i=128,a=72,l=e.lastIndexOf("-");l<0&&(l=0);for(let o=0;o<l;++o)e.charCodeAt(o)>=128&&tn("not-basic"),t.push(e.charCodeAt(o));for(let o=l>0?l+1:0;o<n;){let s=r;for(let h=1,d=36;;d+=36){o>=n&&tn("invalid-input");let _=kl(e.charCodeAt(o++));_>=36&&tn("invalid-input"),_>Lt((2147483647-r)/h)&&tn("overflow"),r+=_*h;let g=d<=a?1:d>=a+26?26:d-a;if(_<g)break;let p=36-g;h>Lt(2147483647/p)&&tn("overflow"),h*=p}let u=t.length+1;a=za(r-s,u,s==0),Lt(r/u)>2147483647-i&&tn("overflow"),i+=Lt(r/u),r%=u,t.splice(r++,0,i)}return String.fromCodePoint(...t)},Ua=function(e){let t=[];e=ja(e);let n=e.length,r=128,i=0,a=72;for(let s of e)s<128&&t.push(Hr(s));let l=t.length,o=l;for(l&&t.push("-");o<n;){let s=2147483647;for(let h of e)h>=r&&h<s&&(s=h);let u=o+1;s-r>Lt((2147483647-i)/u)&&tn("overflow"),i+=(s-r)*u,r=s;for(let h of e)if(h<r&&++i>2147483647&&tn("overflow"),h===r){let d=i;for(let _=36;;_+=36){let g=_<=a?1:_>=a+26?26:_-a;if(d<g)break;let p=d-g,M=36-g;t.push(Hr(Hi(g+p%M,0))),d=Lt(p/M)}t.push(Hr(Hi(d,0))),a=za(i,u,o===l),i=0,++o}++i,++r}return t.join("")},xl=function(e){return La(e,function(t){return fl.test(t)?Pa(t.slice(4).toLowerCase()):t})},vl=function(e){return La(e,function(t){return gl.test(t)?"xn--"+Ua(t):t})},wl={version:"2.3.1",ucs2:{decode:ja,encode:yl},decode:Pa,encode:Ua,toASCII:vl,toUnicode:xl},Yi=wl,Xi=Object.defineProperty,$a=(e,t)=>{let n={};for(var r in e)Xi(n,r,{get:e[r],enumerable:!0});return t||Xi(n,Symbol.toStringTag,{value:"Module"}),n},El=$a({arrayReplaceAt:()=>Al,asciiTrim:()=>Er,callable:()=>qa,escapeHtml:()=>rn,escapeRE:()=>Il,fromCodePoint:()=>Xn,isMdAsciiPunct:()=>Qn,isPunctChar:()=>Wa,isPunctCharCode:()=>Vn,isSpace:()=>Pe,isValidEntityCode:()=>mi,isWhiteSpace:()=>Gn,lib:()=>Bl,normalizeReference:()=>wr,unescapeAll:()=>Sn,unescapeMd:()=>Sl});function qa(e){let t=function(...n){return Reflect.construct(e,n,new.target&&new.target!==t?new.target:e)};return Object.defineProperty(t,"name",{value:e.name}),Object.setPrototypeOf(t,e),t.prototype=e.prototype,t}function Al(e,t,n){return[].concat(e.slice(0,t),n,e.slice(t+1))}function mi(e){return!(e>=55296&&e<=57343||e>=64976&&e<=65007||(e&65535)===65535||(e&65535)===65534||e>=0&&e<=8||e===11||e>=14&&e<=31||e>=127&&e<=159||e>1114111)}function Xn(e){if(e>65535){e-=65536;let t=55296+(e>>10),n=56320+(e&1023);return String.fromCharCode(t,n)}return String.fromCharCode(e)}var Ja=/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,Cl=new RegExp(`${Ja.source}|${/&([a-z#][a-z0-9]{1,31});/gi.source}`,"gi"),Rl=/^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;function Dl(e,t){if(t.charCodeAt(0)===35&&Rl.test(t)){let r=t[1].toLowerCase()==="x"?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return mi(r)?Xn(r):e}let n=Ba(e);return n!==e?n:e}function Sl(e){return e.indexOf("\\")<0?e:e.replace(Ja,"$1")}function Sn(e){return e.indexOf("\\")<0&&e.indexOf("&")<0?e:e.replace(Cl,function(t,n,r){return n||Dl(t,r)})}var Ol=/[&<>"]/,Fl=/[&<>"]/g,Tl={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"};function Ml(e){return Tl[e]}function rn(e){return Ol.test(e)?e.replace(Fl,Ml):e}var Nl=/[.?*+^$[\]\\(){}|-]/g;function Il(e){return e.replace(Nl,"\\$&")}function Pe(e){switch(e){case 9:case 32:return!0}return!1}function Gn(e){if(e>=8192&&e<=8202)return!0;switch(e){case 9:case 10:case 11:case 12:case 13:case 32:case 160:case 5760:case 8239:case 8287:case 12288:return!0}return!1}function Wa(e){return gi.test(e)||Oa.test(e)}function Vn(e){return Wa(Xn(e))}function Qn(e){switch(e){case 33:case 34:case 35:case 36:case 37:case 38:case 39:case 40:case 41:case 42:case 43:case 44:case 45:case 46:case 47:case 58:case 59:case 60:case 61:case 62:case 63:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 124:case 125:case 126:return!0;default:return!1}}function wr(e){return e=e.trim().replace(/\s+/g," "),e.toLowerCase().toUpperCase()}function Gi(e){return e===32||e===9||e===10||e===13}function Er(e){let t=0;for(;t<e.length&&Gi(e.charCodeAt(t));t++);let n=e.length-1;for(;n>=t&&Gi(e.charCodeAt(n));n--);return e.slice(t,n+1)}var Bl={mdurl:Ca,ucmicro:Ra};function Ll(e,t,n){let r,i,a,l,o=e.posMax,s=e.pos;for(e.pos=t+1,r=1;e.pos<o;){if(a=e.src.charCodeAt(e.pos),a===93&&(r--,r===0)){i=!0;break}if(l=e.pos,e.md.inline.skipToken(e),a===91){if(l===e.pos-1)r++;else if(n)return e.pos=s,-1}}let u=-1;return i&&(u=e.pos),e.pos=s,u}function jl(e,t,n){let r,i=t,a={ok:!1,pos:0,str:""};if(e.charCodeAt(i)===60){for(i++;i<n;){if(r=e.charCodeAt(i),r===10||r===60)return a;if(r===62)return a.pos=i+1,a.str=Sn(e.slice(t+1,i)),a.ok=!0,a;if(r===92&&i+1<n){i+=2;continue}i++}return a}let l=0;for(;i<n&&(r=e.charCodeAt(i),!(r===32||r<32||r===127));){if(r===92&&i+1<n){if(e.charCodeAt(i+1)===32){i++;continue}i+=2;continue}if(r===40&&(l++,l>32))return a;if(r===41){if(l===0)break;l--}i++}return t===i||l!==0||(a.str=Sn(e.slice(t,i)),a.pos=i,a.ok=!0),a}function zl(e,t,n,r){let i,a=t,l={ok:!1,can_continue:!1,pos:0,str:"",marker:0};if(r)l.str=r.str,l.marker=r.marker;else{if(a>=n)return l;let o=e.charCodeAt(a);if(o!==34&&o!==39&&o!==40)return l;t++,a++,o===40&&(o=41),l.marker=o}for(;a<n;){if(i=e.charCodeAt(a),i===l.marker)return l.pos=a+1,l.str+=Sn(e.slice(t,a)),l.ok=!0,l;if(i===40&&l.marker===41)return l;i===92&&a+1<n&&a++,a++}return l.can_continue=!0,l.str+=Sn(e.slice(t,a)),l}var Pl=$a({parseLinkDestination:()=>jl,parseLinkLabel:()=>Ll,parseLinkTitle:()=>zl});function er(e){"@babel/helpers - typeof";return er=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},er(e)}function Ul(e,t){if(er(e)!="object"||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||"default");if(er(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function $l(e){var t=Ul(e,"string");return er(t)=="symbol"?t:t+""}function ee(e,t,n){return(t=$l(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var pn=class{constructor(e,t,n){ee(this,"map",null),ee(this,"level",0),ee(this,"children",null),ee(this,"content",""),ee(this,"markup",""),ee(this,"info",""),ee(this,"block",!1),ee(this,"hidden",!1),this.type=e,this.tag=t,this.attrs=null,this.nesting=n,this.meta=null}attrIndex(e){if(!this.attrs)return-1;let t=this.attrs;for(let n=0,r=t.length;n<r;n++)if(t[n][0]===e)return n;return-1}attrPush(e){this.attrs?this.attrs.push(e):this.attrs=[e]}attrSet(e,t){let n=this.attrIndex(e),r=[e,t];n<0?this.attrPush(r):this.attrs[n]=r}attrGet(e){let t=this.attrIndex(e),n=null;return t>=0&&(n=this.attrs[t][1]),n}attrJoin(e,t){let n=this.attrIndex(e);n<0?this.attrPush([e,t]):this.attrs[n][1]=`${this.attrs[n][1]} ${t}`}},tr=class{constructor(){ee(this,"__rules__",[]),ee(this,"__cache__",null)}__find__(e){for(let t=0;t<this.__rules__.length;t++)if(this.__rules__[t].name===e)return t;return-1}__compile__(){let e=new Set;this.__rules__.forEach(t=>{t.enabled&&t.alt.forEach(n=>{n&&e.add(n)})}),this.__cache__=Object.create(null),this.__cache__[""]=[],this.__rules__.forEach(t=>{t.enabled&&this.__cache__[""].push(t.fn)}),e.forEach(t=>{this.__cache__[t]=[],this.__rules__.forEach(n=>{n.enabled&&n.alt.indexOf(t)>=0&&this.__cache__[t].push(n.fn)})})}at(e,t,n={}){let r=this.__find__(e);if(r===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__[r].fn=t,this.__rules__[r].alt=n.alt||[],this.__cache__=null}before(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}after(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i+1,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}push(e,t,n={}){this.__rules__.push({name:e,enabled:!0,fn:t,alt:n.alt||[]}),this.__cache__=null}enable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!0,n.push(r)}),this.__cache__=null,n}enableOnly(e,t=!1){Array.isArray(e)||(e=[e]),this.__rules__.forEach(n=>{n.enabled=!1}),this.enable(e,t)}disable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!1,n.push(r)}),this.__cache__=null,n}getRules(e){return this.__cache__||this.__compile__(),this.__cache__[e]||[]}},jt={};jt.code_inline=function(e,t,n,r,i){let a=e[t];return`<code${i.renderAttrs(a)}>${rn(a.content)}</code>`};jt.code_block=function(e,t,n,r,i){let a=e[t];return`<pre${i.renderAttrs(a)}><code>${rn(e[t].content)}</code></pre>
`};jt.fence=function(e,t,n,r,i){let a=e[t],l=a.info?Sn(a.info).trim():"",o="",s="";if(l){let h=l.split(/(\s+)/g);o=h[0],s=h.slice(2).join("")}let u;if(n.highlight?u=n.highlight(a.content,o,s)||rn(a.content):u=rn(a.content),u.indexOf("<pre")===0)return u+`
`;if(l){let h=a.attrIndex("class"),d=a.attrs?a.attrs.slice():[];h<0?d.push(["class",`${n.langPrefix}${o}`]):(d[h]=[d[h][0],d[h][1]],d[h][1]+=` ${n.langPrefix}${o}`);let _={attrs:d};return`<pre><code${i.renderAttrs(_)}>${u}</code></pre>
`}return`<pre><code${i.renderAttrs(a)}>${u}</code></pre>
`};jt.image=function(e,t,n,r,i){let a=e[t];return a.attrs[a.attrIndex("alt")][1]=i.renderInlineAsText(a.children,n,r),i.renderToken(e,t,n)};jt.hardbreak=function(e,t,n){return n.xhtmlOut?`<br />
`:`<br>
`};jt.softbreak=function(e,t,n){return n.breaks?n.xhtmlOut?`<br />
`:`<br>
`:`
`};jt.text=function(e,t){return rn(e[t].content)};jt.html_block=function(e,t){return e[t].content};jt.html_inline=function(e,t){return e[t].content};var Za=class{constructor(){ee(this,"rules",Object.assign({},jt))}renderAttrs(e){let t,n,r;if(!e.attrs)return"";for(r="",t=0,n=e.attrs.length;t<n;t++)r+=` ${rn(e.attrs[t][0])}="${rn(String(e.attrs[t][1]))}"`;return r}renderToken(e,t,n){let r=e[t],i="";if(r.hidden)return"";let a=t-1;for(;a>=0&&e[a].hidden&&e[a].nesting===0;)a--;r.block&&r.nesting!==-1&&a>=0&&e[a].hidden&&e[a].nesting===-1&&(i+=`
`),i+=(r.nesting===-1?"</":"<")+r.tag,i+=this.renderAttrs(r),r.nesting===0&&n.xhtmlOut&&(i+=" /");let l=!1;if(r.block&&(l=!0,r.nesting===1)){let o=t+1;for(;o<e.length&&e[o].hidden&&e[o].nesting===0;)o++;if(o<e.length){let s=e[o];(s.type==="inline"||s.hidden||s.nesting===-1&&s.tag===r.tag)&&(l=!1)}}return i+=l?`>
`:">",i}renderInline(e,t,n){let r="",i=this.rules;for(let a=0,l=e.length;a<l;a++){let o=e[a].type;typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}renderInlineAsText(e,t,n){let r="";for(let i=0,a=e.length;i<a;i++)switch(e[i].type){case"text":case"code_inline":r+=e[i].content;break;case"image":r+=this.renderInlineAsText(e[i].children,t,n);break;case"html_inline":case"html_block":r+=e[i].content;break;case"softbreak":case"hardbreak":r+=`
`}return r}render(e,t,n){let r="",i=this.rules;for(let a=0,l=e.length;a<l;a++){let o=e[a].type;o==="inline"?r+=this.renderInline(e[a].children,t,n):typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}},Ka=class{constructor(e,t,n){ee(this,"tokens",[]),ee(this,"inlineMode",!1),ee(this,"Token",pn),this.src=e,this.env=n,this.md=t}},ql=/\r\n?/g,Jl=/\0/g;function Wl(e){let t;t=e.src.replace(ql,`
`),t=t.replace(Jl,"\uFFFD"),e.src=t}function Zl(e){let t;e.inlineMode?(t=new e.Token("inline","",0),t.content=e.src,t.map=[0,1],t.children=[],e.tokens.push(t)):e.md.block.parse(e.src,e.md,e.env,e.tokens)}function Kl(e){let t=e.tokens,n=0;for(let r=0;r<t.length;r++)t[r].type!=="reference_definition"&&(r!==n&&(t[n]=t[r]),n++);t.length!==n&&(t.length=n)}function Hl(e){let t=e.tokens;for(let n=0,r=t.length;n<r;n++){let i=t[n];i.type==="inline"&&e.md.inline.parse(i.content,e.md,e.env,i.children)}}function Yl(e){return/^<a[>\s]/i.test(e)}function Xl(e){return/^<\/a\s*>/i.test(e)}function Gl(e){let t=e.tokens;if(e.md.options.linkify)for(let n=0,r=t.length;n<r;n++){if(t[n].type!=="inline"||!e.md.linkify.test(t[n].content))continue;let i=t[n].children,a=[],l=0;for(let o=i.length-1;o>=0;o--){let s=i[o];if(s.type==="link_close"){for(o--;i[o].level!==s.level&&i[o].type!=="link_open";)o--;continue}if(s.type==="html_inline"&&(Yl(s.content)&&l>0&&l--,Xl(s.content)&&l++),!(l>0)&&s.type==="text"&&e.md.linkify.test(s.content)){let u=s.content,h=e.md.linkify.match(u),d=[],_=s.level,g=0;h.length>0&&h[0].index===0&&o>0&&i[o-1].type==="text_special"&&(h=h.slice(1));for(let p=0;p<h.length;p++){let M=h[p].url,x=e.md.normalizeLink(M);if(!e.md.validateLink(x))continue;let R=h[p].text;h[p].schema?h[p].schema==="mailto:"&&!/^mailto:/i.test(R)?R=e.md.normalizeLinkText(`mailto:${R}`).replace(/^mailto:/,""):R=e.md.normalizeLinkText(R):R=e.md.normalizeLinkText(`http://${R}`).replace(/^http:\/\//,"");let D=h[p].index;if(D>g){let S=new e.Token("text","",0);S.content=u.slice(g,D),S.level=_,d.push(S)}let w=new e.Token("link_open","a",1);w.attrs=[["href",x]],w.level=_++,w.markup="linkify",w.info="auto",d.push(w);let C=new e.Token("text","",0);C.content=R,C.level=_,d.push(C);let v=new e.Token("link_close","a",-1);v.level=--_,v.markup="linkify",v.info="auto",d.push(v),g=h[p].lastIndex}if(g<u.length){let p=new e.Token("text","",0);p.content=u.slice(g),p.level=_,d.push(p)}a.push({index:o,nodes:d})}}if(a.length>0){let o=i.length;for(let d of a)o+=d.nodes.length-1;let s=new Array(o),u=0,h=0;a.reverse();for(let d=0;d<i.length;d++){let _=a[u];if(_?.index===d){for(let g of _.nodes)s[h++]=g;u++}else s[h++]=i[d]}t[n].children=s}}}var Ha=/\+-|\.\.|\?\?\?\?|!!!!|,,|--/,Vl=/\((c|tm|r)\)/i,Ql=/\((c|tm|r)\)/gi,ec={c:"\xA9",r:"\xAE",tm:"\u2122"};function tc(e,t){return ec[t.toLowerCase()]}function nc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&(r.content=r.content.replace(Ql,tc)),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function rc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&Ha.test(r.content)&&(r.content=r.content.replace(/\+-/g,"\xB1").replace(/\.{2,}/g,"\u2026").replace(/([?!])…/g,"$1..").replace(/([?!]){4,}/g,"$1$1$1").replace(/,{2,}/g,",").replace(/(^|[^-])---(?=[^-]|$)/gm,"$1\u2014").replace(/(^|\s)--(?=\s|$)/gm,"$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm,"$1\u2013")),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function ic(e){let t;if(e.md.options.typographer)for(t=e.tokens.length-1;t>=0;t--)e.tokens[t].type==="inline"&&(Vl.test(e.tokens[t].content)&&nc(e.tokens[t].children),Ha.test(e.tokens[t].content)&&rc(e.tokens[t].children))}var ac=/['"]/,Vi=/['"]/g,Qi="\u2019",oc=1e3;function ea(e,t,n){for(;e.length>n;){let r=e.pop();r.isSingleQuote?t.single=r.prevSameQuoteIdx:t.double=r.prevSameQuoteIdx}}function hr(e,t,n,r){e[t]||(e[t]=[]),e[t].push({pos:n,ch:r})}function sc(e,t){let n="",r=0;t.sort((i,a)=>i.pos-a.pos);for(let i=0;i<t.length;i++){let a=t[i];n+=e.slice(r,a.pos)+a.ch,r=a.pos+1}return n+e.slice(r)}function lc(e,t){let n,r=[],i={single:-1,double:-1},a={};for(let l=0;l<e.length;l++){let o=e[l],s=e[l].level;for(n=r.length-1;n>=0&&!(r[n].level<=s);n--);if(ea(r,i,n+1),o.type!=="text")continue;let u=o.content,h=0,d=u.length;e:for(;h<d;){Vi.lastIndex=h;let _=Vi.exec(u);if(!_)break;let g=!0,p=!0;h=_.index+1;let M=_[0]==="'",x=32;if(_.index-1>=0)x=u.charCodeAt(_.index-1);else for(n=l-1;n>=0&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n--)if(e[n].content){x=e[n].content.charCodeAt(e[n].content.length-1);break}let R=32;if(h<d)R=u.charCodeAt(h);else for(n=l+1;n<e.length&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n++)if(e[n].content){R=e[n].content.charCodeAt(0);break}let D=Qn(x)||Vn(x),w=Qn(R)||Vn(R),C=Gn(x),v=Gn(R);if(v?g=!1:w&&(C||D||(g=!1)),C?p=!1:D&&(v||w||(p=!1)),R===34&&_[0]==='"'&&x>=48&&x<=57&&(p=g=!1),g&&p&&(g=D,p=w),!g&&!p){M&&hr(a,l,_.index,Qi);continue}if(p&&(n=M?i.single:i.double,n>=0&&r[n].level===s)){let S=r[n],I,m;M?(I=t.md.options.quotes[2],m=t.md.options.quotes[3]):(I=t.md.options.quotes[0],m=t.md.options.quotes[1]),hr(a,l,_.index,m),hr(a,S.tokenIdx,S.contentPos,I),ea(r,i,n);continue e}if(g){if(r.length>=oc)return;r.push({tokenIdx:l,contentPos:_.index,isSingleQuote:M,level:s,prevSameQuoteIdx:M?i.single:i.double}),M?i.single=r.length-1:i.double=r.length-1}else p&&M&&hr(a,l,_.index,Qi)}}Object.keys(a).forEach(function(l){let o=Number(l);e[o].content=sc(e[o].content,a[l])})}function cc(e){if(e.md.options.typographer)for(let t=e.tokens.length-1;t>=0;t--)e.tokens[t].type!=="inline"||!ac.test(e.tokens[t].content)||lc(e.tokens[t].children,e)}function uc(e){let t,n,r=e.length;for(t=0;t<r;t++)e[t].type==="text_special"&&(e[t].type="text");for(t=n=0;t<r;t++)e[t].type==="text"&&t+1<r&&e[t+1].type==="text"?e[t+1].content=e[t].content+e[t+1].content:(t!==n&&(e[n]=e[t]),n++);t!==n&&(e.length=n)}function hc(e){let t,n,r=e.tokens,i=r.length;for(let a=0;a<i;a++){if(r[a].type!=="inline")continue;let l=r[a].children,o=l.length;for(t=0;t<o;t++)l[t].type==="text_special"&&(l[t].type="text"),l[t].children&&uc(l[t].children);for(t=n=0;t<o;t++)l[t].type==="text"&&t+1<o&&l[t+1].type==="text"?l[t+1].content=l[t].content+l[t+1].content:(t!==n&&(l[n]=l[t]),n++);t!==n&&(l.length=n)}}var Yr=[["normalize",Wl],["block",Zl],["strip_references",Kl],["inline",Hl],["linkify",Gl],["replacements",ic],["smartquotes",cc],["text_join",hc]],Ya=class{constructor(){ee(this,"ruler",new tr),ee(this,"State",Ka);for(let e=0;e<Yr.length;e++)this.ruler.push(Yr[e][0],Yr[e][1])}process(e){let t=this.ruler.getRules("");for(let n=0,r=t.length;n<r;n++)t[n](e)}},Xa=class{constructor(e,t,n,r){ee(this,"bMarks",[]),ee(this,"eMarks",[]),ee(this,"tShift",[]),ee(this,"sCount",[]),ee(this,"bsCount",[]),ee(this,"blkIndent",0),ee(this,"line",0),ee(this,"lineMax",0),ee(this,"tight",!1),ee(this,"listIndent",-1),ee(this,"parentType","root"),ee(this,"level",0),ee(this,"Token",pn),this.src=e,this.md=t,this.env=n,this.tokens=r;let i=this.src;for(let a=0,l=0,o=0,s=0,u=i.length,h=!1;l<u;l++){let d=i.charCodeAt(l);if(!h)if(Pe(d)){o++,d===9?s+=4-s%4:s++;continue}else h=!0;(d===10||l===u-1)&&(d!==10&&l++,this.bMarks.push(a),this.eMarks.push(l),this.tShift.push(o),this.sCount.push(s),this.bsCount.push(0),h=!1,o=0,s=0,a=l+1)}this.bMarks.push(i.length),this.eMarks.push(i.length),this.tShift.push(0),this.sCount.push(0),this.bsCount.push(0),this.lineMax=this.bMarks.length-1}push(e,t,n){let r=new pn(e,t,n);return r.block=!0,n<0&&this.level--,r.level=this.level,n>0&&this.level++,this.tokens.push(r),r}isEmpty(e){return this.bMarks[e]+this.tShift[e]>=this.eMarks[e]}skipEmptyLines(e){for(let t=this.lineMax;e<t&&!(this.bMarks[e]+this.tShift[e]<this.eMarks[e]);e++);return e}skipSpaces(e){for(let t=this.src.length;e<t&&Pe(this.src.charCodeAt(e));e++);return e}skipSpacesBack(e,t){if(e<=t)return e;for(;e>t;)if(!Pe(this.src.charCodeAt(--e)))return e+1;return e}skipChars(e,t){for(let n=this.src.length;e<n&&this.src.charCodeAt(e)===t;e++);return e}skipCharsBack(e,t,n){if(e<=n)return e;for(;e>n;)if(t!==this.src.charCodeAt(--e))return e+1;return e}getLines(e,t,n,r){if(e>=t)return"";let i=new Array(t-e);for(let a=0,l=e;l<t;l++,a++){let o=0,s=this.bMarks[l],u=s,h;for(l+1<t||r?h=this.eMarks[l]+1:h=this.eMarks[l];u<h&&o<n;){let d=this.src.charCodeAt(u);if(Pe(d))d===9?o+=4-(o+this.bsCount[l])%4:o++;else if(u-s<this.tShift[l])o++;else break;u++}o>n?i[a]=new Array(o-n+1).join(" ")+this.src.slice(u,h):i[a]=this.src.slice(u,h)}return i.join("")}},dc=65536;function Xr(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t];return e.src.slice(n,r)}function ta(e){let t=[],n=e.length,r=0,i=e.charCodeAt(r),a=!1,l=0,o="";for(;r<n;)i===124&&(a?(o+=e.substring(l,r-1),l=r):(t.push(o+e.substring(l,r)),o="",l=r+1)),a=i===92,r++,i=e.charCodeAt(r);return t.push(o+e.substring(l)),t}function pc(e,t,n,r){if(t+2>n)return!1;let i=t+1;if(e.sCount[i]<e.blkIndent||e.sCount[i]-e.blkIndent>=4)return!1;let a=e.bMarks[i]+e.tShift[i];if(a>=e.eMarks[i])return!1;let l=e.src.charCodeAt(a++);if(l!==124&&l!==45&&l!==58||a>=e.eMarks[i])return!1;let o=e.src.charCodeAt(a++);if(o!==124&&o!==45&&o!==58&&!Pe(o)||l===45&&Pe(o))return!1;for(;a<e.eMarks[i];){let C=e.src.charCodeAt(a);if(C!==124&&C!==45&&C!==58&&!Pe(C))return!1;a++}let s=Xr(e,t+1),u=s.split("|"),h=[];for(let C=0;C<u.length;C++){let v=u[C].trim();if(!v){if(C===0||C===u.length-1)continue;return!1}if(!/^:?-+:?$/.test(v))return!1;v.charCodeAt(v.length-1)===58?h.push(v.charCodeAt(0)===58?"center":"right"):v.charCodeAt(0)===58?h.push("left"):h.push("")}if(s=Xr(e,t).trim(),s.indexOf("|")===-1||e.sCount[t]-e.blkIndent>=4)return!1;u=ta(s),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop();let d=u.length;if(d===0||d!==h.length)return!1;if(r)return!0;let _=e.parentType;e.parentType="table";let g=e.md.block.ruler.getRules("blockquote"),p=e.push("table_open","table",1),M=[t,0];p.map=M;let x=e.push("thead_open","thead",1);x.map=[t,t+1];let R=e.push("tr_open","tr",1);R.map=[t,t+1];for(let C=0;C<u.length;C++){let v=e.push("th_open","th",1);h[C]&&(v.attrs=[["style",`text-align:${h[C]}`]]);let S=e.push("inline","",0);S.content=u[C].trim(),S.children=[],e.push("th_close","th",-1)}e.push("tr_close","tr",-1),e.push("thead_close","thead",-1);let D,w=0;for(i=t+2;i<n&&!(e.sCount[i]<e.blkIndent);i++){let C=!1;for(let S=0,I=g.length;S<I;S++)if(g[S](e,i,n,!0)){C=!0;break}if(C||(s=Xr(e,i).trim(),!s)||e.sCount[i]-e.blkIndent>=4||(u=ta(s),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop(),w+=d-u.length,w>dc))break;if(i===t+2){let S=e.push("tbody_open","tbody",1);S.map=D=[t+2,0]}let v=e.push("tr_open","tr",1);v.map=[i,i+1];for(let S=0;S<d;S++){let I=e.push("td_open","td",1);h[S]&&(I.attrs=[["style",`text-align:${h[S]}`]]);let m=e.push("inline","",0);m.content=u[S]?u[S].trim():"",m.children=[],e.push("td_close","td",-1)}e.push("tr_close","tr",-1)}return D&&(e.push("tbody_close","tbody",-1),D[1]=i),e.push("table_close","table",-1),M[1]=i,e.parentType=_,e.line=i,!0}function fc(e,t,n){if(e.sCount[t]-e.blkIndent<4)return!1;let r=t+1,i=r;for(;r<n;){if(e.isEmpty(r)){r++;continue}if(e.sCount[r]-e.blkIndent>=4){r++,i=r;continue}break}e.line=i;let a=e.push("code_block","code",0);return a.content=e.getLines(t,i,4+e.blkIndent,!1)+`
`,a.map=[t,e.line],!0}function gc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||i+3>a)return!1;let l=e.src.charCodeAt(i);if(l!==126&&l!==96)return!1;let o=i;i=e.skipChars(i,l);let s=i-o;if(s<3)return!1;let u=e.src.slice(o,i),h=e.src.slice(i,a);if(l===96&&h.indexOf(String.fromCharCode(l))>=0)return!1;if(r)return!0;let d=t,_=!1;for(;d++,!(d>=n||(i=o=e.bMarks[d]+e.tShift[d],a=e.eMarks[d],i<a&&e.sCount[d]<e.blkIndent));)if(e.src.charCodeAt(i)===l&&!(e.sCount[d]-e.blkIndent>=4)&&(i=e.skipChars(i,l),!(i-o<s)&&(i=e.skipSpaces(i),!(i<a)))){_=!0;break}s=e.sCount[t],e.line=d+(_?1:0);let g=e.push("fence","code",0);return g.info=h,g.content=e.getLines(t+1,d,s,!0),g.markup=u,g.map=[t,e.line],!0}function mc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t],l=e.lineMax;if(e.sCount[t]-e.blkIndent>=4||e.src.charCodeAt(i)!==62)return!1;if(r)return!0;let o=[],s=[],u=[],h=[],d=e.md.block.ruler.getRules("blockquote"),_=e.parentType;e.parentType="blockquote";let g=!1,p;for(p=t;p<n;p++){let w=e.sCount[p]<e.blkIndent;if(i=e.bMarks[p]+e.tShift[p],a=e.eMarks[p],i>=a)break;if(e.src.charCodeAt(i++)===62&&!w){let v=e.sCount[p]+1,S,I;e.src.charCodeAt(i)===32?(i++,v++,I=!1,S=!0):e.src.charCodeAt(i)===9?(S=!0,(e.bsCount[p]+v)%4===3?(i++,v++,I=!1):I=!0):S=!1;let m=v;for(o.push(e.bMarks[p]),e.bMarks[p]=i;i<a;){let b=e.src.charCodeAt(i);if(Pe(b))b===9?m+=4-(m+e.bsCount[p]+(I?1:0))%4:m++;else break;i++}g=i>=a,s.push(e.bsCount[p]),e.bsCount[p]=e.sCount[p]+1+(S?1:0),u.push(e.sCount[p]),e.sCount[p]=m-v,h.push(e.tShift[p]),e.tShift[p]=i-e.bMarks[p];continue}if(g)break;let C=!1;for(let v=0,S=d.length;v<S;v++)if(d[v](e,p,n,!0)){C=!0;break}if(C){e.lineMax=p,e.blkIndent!==0&&(o.push(e.bMarks[p]),s.push(e.bsCount[p]),h.push(e.tShift[p]),u.push(e.sCount[p]),e.sCount[p]-=e.blkIndent);break}o.push(e.bMarks[p]),s.push(e.bsCount[p]),h.push(e.tShift[p]),u.push(e.sCount[p]),e.sCount[p]=-1}let M=e.blkIndent;e.blkIndent=0;let x=e.push("blockquote_open","blockquote",1);x.markup=">";let R=[t,0];x.map=R,e.md.block.tokenize(e,t,p);let D=e.push("blockquote_close","blockquote",-1);D.markup=">",e.lineMax=l,e.parentType=_,R[1]=e.line;for(let w=0;w<h.length;w++)e.bMarks[w+t]=o[w],e.tShift[w+t]=h[w],e.sCount[w+t]=u[w],e.bsCount[w+t]=s[w];return e.blkIndent=M,!0}function bc(e,t,n,r){let i=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let a=e.bMarks[t]+e.tShift[t],l=e.src.charCodeAt(a++);if(l!==42&&l!==45&&l!==95)return!1;let o=1;for(;a<i;){let u=e.src.charCodeAt(a++);if(u!==l&&!Pe(u))return!1;u===l&&o++}if(o<3)return!1;if(r)return!0;e.line=t+1;let s=e.push("hr","hr",0);return s.map=[t,e.line],s.markup=Array(o+1).join(String.fromCharCode(l)),!0}function na(e,t){let n=e.eMarks[t],r=e.bMarks[t]+e.tShift[t],i=e.src.charCodeAt(r++);return i!==42&&i!==45&&i!==43||r<n&&!Pe(e.src.charCodeAt(r))?-1:r}function ra(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t],i=n;if(i+1>=r)return-1;let a=e.src.charCodeAt(i++);if(a<48||a>57)return-1;for(;;){if(i>=r)return-1;if(a=e.src.charCodeAt(i++),a>=48&&a<=57){if(i-n>=10)return-1;continue}if(a===41||a===46)break;return-1}return i<r&&(a=e.src.charCodeAt(i),!Pe(a))?-1:i}function _c(e,t){let n=e.level+2;for(let r=t+2,i=e.tokens.length-2;r<i;r++)e.tokens[r].level===n&&e.tokens[r].type==="paragraph_open"&&(e.tokens[r+2].hidden=!0,e.tokens[r].hidden=!0,r+=2)}function yc(e,t,n,r){let i,a,l,o,s=t,u=!0;if(e.sCount[s]-e.blkIndent>=4||e.listIndent>=0&&e.sCount[s]-e.listIndent>=4&&e.sCount[s]<e.blkIndent)return!1;let h=!1;r&&e.parentType==="paragraph"&&e.sCount[s]>=e.blkIndent&&(h=!0);let d,_,g;if((g=ra(e,s))>=0){if(d=!0,l=e.bMarks[s]+e.tShift[s],_=Number(e.src.slice(l,g-1)),h&&_!==1)return!1}else if((g=na(e,s))>=0)d=!1;else return!1;if(h&&e.skipSpaces(g)>=e.eMarks[s])return!1;if(r)return!0;let p=e.src.charCodeAt(g-1),M=e.tokens.length;d?(o=e.push("ordered_list_open","ol",1),_!==1&&(o.attrs=[["start",_]])):o=e.push("bullet_list_open","ul",1);let x=[s,0];o.map=x,o.markup=String.fromCharCode(p);let R=!1,D=e.md.block.ruler.getRules("list"),w=e.parentType;for(e.parentType="list";s<n;){a=g,i=e.eMarks[s];let C=e.sCount[s]+g-(e.bMarks[s]+e.tShift[s]),v=C;for(;a<i;){let ve=e.src.charCodeAt(a);if(ve===9)v+=4-(v+e.bsCount[s])%4;else if(ve===32)v++;else break;a++}let S=a,I;S>=i?I=1:I=v-C,I>4&&(I=1);let m=C+I;o=e.push("list_item_open","li",1),o.markup=String.fromCharCode(p);let b=[s,0];o.map=b,d&&(o.info=e.src.slice(l,g-1));let A=e.tight,P=e.tShift[s],$=e.sCount[s],W=e.listIndent;if(e.listIndent=e.blkIndent,e.blkIndent=m,e.tight=!0,e.tShift[s]=S-e.bMarks[s],e.sCount[s]=v,S>=i&&e.isEmpty(s+1)?e.line=Math.min(e.line+2,n):e.md.block.tokenize(e,s,n),(!e.tight||R)&&(u=!1),R=e.line-s>1&&e.isEmpty(e.line-1),e.blkIndent=e.listIndent,e.listIndent=W,e.tShift[s]=P,e.sCount[s]=$,e.tight=A,o=e.push("list_item_close","li",-1),o.markup=String.fromCharCode(p),s=e.line,b[1]=s,s>=n||e.sCount[s]<e.blkIndent||e.sCount[s]-e.blkIndent>=4)break;let me=!1;for(let ve=0,Fe=D.length;ve<Fe;ve++)if(D[ve](e,s,n,!0)){me=!0;break}if(me)break;if(d){if(g=ra(e,s),g<0)break;l=e.bMarks[s]+e.tShift[s]}else if(g=na(e,s),g<0)break;if(p!==e.src.charCodeAt(g-1))break}return d?o=e.push("ordered_list_close","ol",-1):o=e.push("bullet_list_close","ul",-1),o.markup=String.fromCharCode(p),x[1]=s,e.line=s,e.parentType=w,u&&_c(e,M),!0}var Gr=999;function kc(e){let t=e.length;for(let n=0;n<e.length-1;n++){let r=e.charCodeAt(n);if(r<55296||r>56319)continue;let i=e.charCodeAt(n+1);i>=56320&&i<=57343&&(t--,n++)}return t}function Jn(e,t){return Math.min(e.eMarks[t]+1,e.src.length)}function dr(e,t){let n=e.lineMax;if(t>=n||e.isEmpty(t))return-1;let r=!1;if(e.sCount[t]-e.blkIndent>3&&(r=!0),e.sCount[t]<0&&(r=!0),!r){let i=e.md.block.ruler.getRules("reference"),a=e.parentType;e.parentType="reference";let l=!1;for(let o=0,s=i.length;o<s;o++)if(i[o](e,t,n,!0)){l=!0;break}if(e.parentType=a,l)return-1}return e.bMarks[t]+e.tShift[t]}function xc(e,t,n,r){let i=e.src,a=e.bMarks[t]+e.tShift[t],l=t+1;if(e.sCount[t]-e.blkIndent>=4||i.charCodeAt(a)!==91)return!1;let o=Jn(e,t),s="",u=-1,h=++a;for(;a<o;){if(s.length+a-h>Gr*2)return!1;let S=i.charCodeAt(a);if(S===91)return!1;if(S===93){u=a;break}if(S===92&&(S=i.charCodeAt(++a)),S===10&&a<o){let I=dr(e,l);if(I<0)return!1;s+=i.slice(h,o),a=h=I,o=Jn(e,l++);continue}a++}if(u<0||i.charCodeAt(u+1)!==58||(s+=i.slice(h,u),s.length>Gr&&kc(s)>Gr))return!1;for(a=u+2;a<o;){let S=i.charCodeAt(a);if(S===10){let I=dr(e,l);if(I<0)break;a=I,o=Jn(e,l++)}else if(Pe(S))a++;else break}let d=e.md.helpers.parseLinkDestination(i,a,o);if(!d.ok)return!1;let _=e.md.normalizeLink(d.str);if(!e.md.validateLink(_))return!1;a=d.pos;let g=a,p=o,M=l;for(;a<o;){let S=i.charCodeAt(a);if(S===10){let I=dr(e,l);if(I<0)break;a=I,o=Jn(e,l++)}else if(Pe(S))a++;else break}let x=a,R=e.md.helpers.parseLinkTitle(i,a,o);for(;R.can_continue;){let S=dr(e,l);if(S<0)break;a=S,o=Jn(e,l++),R=e.md.helpers.parseLinkTitle(i,a,o,R)}let D;for(x!==g&&R.ok?(D=R.str,a=R.pos):(D="",a=g,o=p,l=M);a<o&&Pe(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10&&D)for(D="",a=g,o=p,l=M;a<o&&Pe(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10)return!1;let w=wr(s);if(!w)return!1;if(r)return!0;typeof e.env.references>"u"&&(e.env.references={}),typeof e.env.references[w]>"u"&&(e.env.references[w]={title:D,href:_});let C=e.push("reference_definition","",0);C.map=[t,l],C.hidden=!0;let v=Object.create(null);return v.label=w,C.meta=v,e.line=l,!0}var vc=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],Ga=`<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^"'=<>\`\\x00-\\x20]+|'[^']*'|"[^"]*"))?)*\\s*\\/?>`,Va="<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";new RegExp(`^(?:${Ga}|${Va}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);var Qa=new RegExp(`^(?:${Ga}|${Va})`),dn=[[/^<(script|pre|style|textarea)(?=(\s|>|$))/i,/<\/(script|pre|style|textarea)>/i,!0],[/^<!--/,/-->/,!0],[/^<\?/,/\?>/,!0],[/^<![A-Za-z]/,/>/,!0],[/^<!\[CDATA\[/,/\]\]>/,!0],[new RegExp(`^</?(${vc.join("|")})(?=(\\s|/?>|$))`,"i"),/^$/,!0],[new RegExp(`${Qa.source}\\s*$`),/^$/,!1]];function wc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||!e.md.options.html||e.src.charCodeAt(i)!==60)return!1;let l=e.src.slice(i,a),o=0;for(;o<dn.length&&!dn[o][0].test(l);o++);if(o===dn.length)return!1;if(r)return dn[o][2];let s=t+1,u=dn[o][1].test("");if(!dn[o][1].test(l)){for(;s<n&&!(e.sCount[s]<e.blkIndent&&(u||!e.isEmpty(s)));s++)if(i=e.bMarks[s]+e.tShift[s],a=e.eMarks[s],l=e.src.slice(i,a),dn[o][1].test(l)){l.length!==0&&s++;break}}e.line=s;let h=e.push("html_block","",0);return h.map=[t,s],h.content=e.getLines(t,s,e.blkIndent,!0),!0}function Ec(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let l=e.src.charCodeAt(i);if(l!==35||i>=a)return!1;let o=1;for(l=e.src.charCodeAt(++i);l===35&&i<a&&o<=6;)o++,l=e.src.charCodeAt(++i);if(o>6||i<a&&!Pe(l))return!1;if(r)return!0;a=e.skipSpacesBack(a,i);let s=e.skipCharsBack(a,35,i);s>i&&Pe(e.src.charCodeAt(s-1))&&(a=s),e.line=t+1;let u=e.push("heading_open",`h${o}`,1);u.markup="########".slice(0,o),u.map=[t,e.line];let h=e.push("inline","",0);h.content=Er(e.src.slice(i,a)),h.map=[t,e.line],h.children=[];let d=e.push("heading_close",`h${o}`,-1);return d.markup="########".slice(0,o),!0}function Ac(e,t,n){let r=e.md.block.ruler.getRules("paragraph");if(e.sCount[t]-e.blkIndent>=4)return!1;let i=e.parentType;e.parentType="paragraph";let a=0,l,o=t+1;for(;o<n&&!e.isEmpty(o);o++){if(e.sCount[o]-e.blkIndent>3)continue;if(e.sCount[o]>=e.blkIndent){let g=e.bMarks[o]+e.tShift[o],p=e.eMarks[o];if(g<p&&(l=e.src.charCodeAt(g),(l===45||l===61)&&(g=e.skipChars(g,l),g=e.skipSpaces(g),g>=p))){a=l===61?1:2;break}}if(e.sCount[o]<0)continue;let _=!1;for(let g=0,p=r.length;g<p;g++)if(r[g](e,o,n,!0)){_=!0;break}if(_)break}if(!a)return e.parentType=i,!1;let s=Er(e.getLines(t,o,e.blkIndent,!1));e.line=o+1;let u=e.push("heading_open",`h${a}`,1);u.markup=String.fromCharCode(l),u.map=[t,e.line];let h=e.push("inline","",0);h.content=s,h.map=[t,e.line-1],h.children=[];let d=e.push("heading_close",`h${a}`,-1);return d.markup=String.fromCharCode(l),e.parentType=i,!0}function Cc(e,t,n){let r=e.md.block.ruler.getRules("paragraph"),i=e.parentType,a=t+1;for(e.parentType="paragraph";a<n&&!e.isEmpty(a);a++){if(e.sCount[a]-e.blkIndent>3||e.sCount[a]<0)continue;let u=!1;for(let h=0,d=r.length;h<d;h++)if(r[h](e,a,n,!0)){u=!0;break}if(u)break}let l=Er(e.getLines(t,a,e.blkIndent,!1));e.line=a;let o=e.push("paragraph_open","p",1);o.map=[t,e.line];let s=e.push("inline","",0);return s.content=l,s.map=[t,e.line],s.children=[],e.push("paragraph_close","p",-1),e.parentType=i,!0}var pr=[["table",pc,["paragraph","reference"]],["code",fc],["fence",gc,["paragraph","reference","blockquote","list"]],["blockquote",mc,["paragraph","reference","blockquote","list"]],["hr",bc,["paragraph","reference","blockquote","list"]],["list",yc,["paragraph","reference","blockquote"]],["reference",xc],["html_block",wc,["paragraph","reference","blockquote"]],["heading",Ec,["paragraph","reference","blockquote"]],["lheading",Ac],["paragraph",Cc]],eo=class{constructor(){ee(this,"ruler",new tr),ee(this,"State",Xa);for(let e=0;e<pr.length;e++)this.ruler.push(pr[e][0],pr[e][1],{alt:(pr[e][2]||[]).slice()})}tokenize(e,t,n){let r=this.ruler.getRules(""),i=r.length,a=e.md.options.maxNesting,l=t,o=!1;for(;l<n&&(e.line=l=e.skipEmptyLines(l),!(l>=n||e.sCount[l]<e.blkIndent));){if(e.level>=a){e.line=n;break}let s=e.line,u=!1;for(let h=0;h<i;h++)if(u=r[h](e,l,n,!1),u){if(s>=e.line)throw new Error("block rule didn't increment state.line");break}if(!u)throw new Error("none of the block rules matched");e.tight=!o,e.isEmpty(e.line-1)&&(o=!0),l=e.line,l<n&&e.isEmpty(l)&&(o=!0,l++,e.line=l)}}parse(e,t,n,r){if(!e)return;let i=new this.State(e,t,n,r);this.tokenize(i,i.line,i.lineMax)}},to=class{constructor(e,t,n,r){ee(this,"pos",0),ee(this,"level",0),ee(this,"pending",""),ee(this,"pendingLevel",0),ee(this,"cache",{}),ee(this,"backticks",{}),ee(this,"backticksScanned",!1),ee(this,"skipHtmlSpecial",!1),ee(this,"linkLevel",0),ee(this,"delimiters",[]),ee(this,"_prev_delimiters",[]),ee(this,"Token",pn),this.src=e,this.env=n,this.md=t,this.tokens=r,this.tokens_meta=Array(r.length),this.posMax=this.src.length}pushPending(){let e=new pn("text","",0);return e.content=this.pending,e.level=this.pendingLevel,this.tokens.push(e),this.pending="",e}push(e,t,n){this.pending&&this.pushPending();let r=new pn(e,t,n),i;return n<0&&(this.level--,this.delimiters=this._prev_delimiters.pop()),r.level=this.level,n>0&&(this.level++,this._prev_delimiters.push(this.delimiters),this.delimiters=[],i={delimiters:this.delimiters}),this.pendingLevel=this.level,this.tokens.push(r),this.tokens_meta.push(i),r}scanDelims(e,t){let n=this.posMax,r=this.src.charCodeAt(e),i;if(e===0)i=32;else if(e===1)i=this.src.charCodeAt(0),(i&63488)===55296&&(i=65533);else if(i=this.src.charCodeAt(e-1),(i&64512)===56320){let p=this.src.charCodeAt(e-2);i=(p&64512)===55296?65536+(p-55296<<10)+(i-56320):65533}else(i&64512)===55296&&(i=65533);let a=e;for(;a<n&&this.src.charCodeAt(a)===r;)a++;let l=a-e,o=a<n?this.src.charCodeAt(a):32;if((o&64512)===55296){let p=this.src.charCodeAt(a+1);o=(p&64512)===56320?65536+(o-55296<<10)+(p-56320):65533}else(o&64512)===56320&&(o=65533);let s=Qn(i)||Vn(i),u=Qn(o)||Vn(o),h=Gn(i),d=Gn(o),_=!d&&(!u||h||s),g=!h&&(!s||d||u);return{can_open:_&&(t||!g||s),can_close:g&&(t||!_||u),length:l}}};function Rc(e){switch(e){case 10:case 33:case 35:case 36:case 37:case 38:case 42:case 43:case 45:case 58:case 60:case 61:case 62:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 125:case 126:return!0;default:return!1}}function Dc(e,t){let n=e.pos;for(;n<e.posMax&&!Rc(e.src.charCodeAt(n));)n++;return n===e.pos?!1:(t||(e.pending+=e.src.slice(e.pos,n)),e.pos=n,!0)}function Sc(e){return e>=65&&e<=90||e>=97&&e<=122}function Oc(e){return e>=65&&e<=90||e>=97&&e<=122||e>=48&&e<=57||e===43||e===45||e===46}function Fc(e,t){if(!e.md.options.linkify||e.linkLevel>0)return!1;let n=e.pos,r=e.posMax;if(n+3>r||e.src.charCodeAt(n)!==58||e.src.charCodeAt(n+1)!==47||e.src.charCodeAt(n+2)!==47)return!1;let i=n-Math.min(10,e.pending.length,n),a=n;for(;a>i&&Oc(e.src.charCodeAt(a-1));)a--;if(a===n||!Sc(e.src.charCodeAt(a)))return!1;let l=n-a,o=e.md.linkify.matchAtStart(e.src.slice(a));if(!o)return!1;let s=o.url;if(s.length<=l)return!1;let u=s.length;for(;u>0&&s.charCodeAt(u-1)===42;)u--;u!==s.length&&(s=s.slice(0,u));let h=e.md.normalizeLink(s);if(!e.md.validateLink(h))return!1;if(!t){e.pending=e.pending.slice(0,-l);let d=e.push("link_open","a",1);d.attrs=[["href",h]],d.markup="linkify",d.info="auto";let _=e.push("text","",0);_.content=e.md.normalizeLinkText(s);let g=e.push("link_close","a",-1);g.markup="linkify",g.info="auto"}return e.pos+=s.length-l,!0}function Tc(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==10)return!1;let r=e.pending.length-1,i=e.posMax;if(!t)if(r>=0&&e.pending.charCodeAt(r)===32)if(r>=1&&e.pending.charCodeAt(r-1)===32){let a=r-1;for(;a>=1&&e.pending.charCodeAt(a-1)===32;)a--;e.pending=e.pending.slice(0,a),e.push("hardbreak","br",0)}else e.pending=e.pending.slice(0,-1),e.push("softbreak","br",0);else e.push("softbreak","br",0);for(n++;n<i&&Pe(e.src.charCodeAt(n));)n++;return e.pos=n,!0}var bi=[];for(let e=0;e<256;e++)bi.push(0);"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(e){bi[e.charCodeAt(0)]=1});function Mc(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==92||(n++,n>=r))return!1;let i=e.src.charCodeAt(n);if(i===10){for(t||e.push("hardbreak","br",0),n++;n<r&&(i=e.src.charCodeAt(n),!!Pe(i));)n++;return e.pos=n,!0}if(i===32){if(!t){let o=e.push("text_special","",0);o.content="\\",o.markup="\\",o.info="escape"}return e.pos=n,!0}let a=e.src[n];if(i>=55296&&i<=56319&&n+1<r){let o=e.src.charCodeAt(n+1);o>=56320&&o<=57343&&(a+=e.src[n+1],n++)}let l="\\"+a;if(!t){let o=e.push("text_special","",0);i<256&&bi[i]!==0?o.content=a:o.content=l,o.markup=l,o.info="escape"}return e.pos=n+1,!0}function Nc(e){let t={},n=0;for(;(n=e.indexOf("`",n))!==-1;){let r=n;for(;e.charCodeAt(++n)===96;);t[n-r]=r}return t}function Ic(e,t){var n;let r=e.pos;if(e.src.charCodeAt(r)!==96)return!1;let i=e.posMax,a=r+1;for(;a<i&&e.src.charCodeAt(a)===96;)a++;let l=e.src.slice(r,a),o=l.length;if(e.backticksScanned||(e.backticks=Nc(e.src),e.backticksScanned=!0),((n=e.backticks[o])!==null&&n!==void 0?n:-1)>=a){let s=a,u;for(;(u=e.src.indexOf("`",s))!==-1&&u<i;){for(s=u+1;e.src.charCodeAt(s)===96;)s++;if(s>i)break;if(s-u===o){if(!t){let h=e.push("code_inline","code",0);h.markup=l;let d=e.src.slice(a,u).replace(/\n/g," ");d.startsWith(" ")&&d.endsWith(" ")&&/[^ ]/.test(d)&&(d=d.slice(1,-1)),h.content=d}return e.pos=s,!0}}}return t||(e.pending+=l),e.pos=a,!0}function Bc(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==126)return!1;let i=e.scanDelims(e.pos,!0),a=i.length,l=String.fromCharCode(r);if(a<2)return!1;let o;a%2&&(o=e.push("text","",0),o.content=l,a--);for(let s=0;s<a;s+=2)o=e.push("text","",0),o.content=l+l,e.delimiters.push({marker:r,length:0,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close});return e.pos+=i.length,!0}function ia(e,t){let n,r=[],i=t.length;for(let a=0;a<i;a++){let l=t[a];if(l.marker!==126||l.end===-1)continue;let o=t[l.end];n=e.tokens[l.token],n.type="s_open",n.tag="s",n.nesting=1,n.markup="~~",n.content="",n=e.tokens[o.token],n.type="s_close",n.tag="s",n.nesting=-1,n.markup="~~",n.content="",e.tokens[o.token-1].type==="text"&&e.tokens[o.token-1].content==="~"&&r.push(o.token-1)}for(;r.length;){let a=r.pop(),l=a+1;for(;l<e.tokens.length&&e.tokens[l].type==="s_close";)l++;l--,a!==l&&(n=e.tokens[l],e.tokens[l]=e.tokens[a],e.tokens[a]=n)}}function Lc(e){let t=e.tokens_meta,n=e.tokens_meta.length;ia(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&ia(e,a)}}var no={tokenize:Bc,postProcess:Lc};function jc(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==95&&r!==42)return!1;let i=e.scanDelims(e.pos,r===42);for(let a=0;a<i.length;a++){let l=e.push("text","",0);l.content=String.fromCharCode(r),e.delimiters.push({marker:r,length:i.length,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close})}return e.pos+=i.length,!0}function aa(e,t){let n=t.length;for(let r=n-1;r>=0;r--){let i=t[r];if(i.marker!==95&&i.marker!==42||i.end===-1)continue;let a=t[i.end],l=r>0&&t[r-1].end===i.end+1&&t[r-1].marker===i.marker&&t[r-1].token===i.token-1&&t[i.end+1].token===a.token+1,o=String.fromCharCode(i.marker),s=e.tokens[i.token];s.type=l?"strong_open":"em_open",s.tag=l?"strong":"em",s.nesting=1,s.markup=l?o+o:o,s.content="";let u=e.tokens[a.token];u.type=l?"strong_close":"em_close",u.tag=l?"strong":"em",u.nesting=-1,u.markup=l?o+o:o,u.content="",l&&(e.tokens[t[r-1].token].content="",e.tokens[t[i.end+1].token].content="",r--)}}function zc(e){let t=e.tokens_meta,n=e.tokens_meta.length;aa(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&aa(e,a)}}var ro={tokenize:jc,postProcess:zc};function Pc(e,t){let n,r,i,a,l="",o="",s=e.pos,u=!0;if(e.src.charCodeAt(e.pos)!==91)return!1;let h=e.pos,d=e.posMax,_=e.pos+1,g=e.md.helpers.parseLinkLabel(e,e.pos,!0);if(g<0)return!1;let p=g+1;if(p<d&&e.src.charCodeAt(p)===40){for(u=!1,p++;p<d&&(n=e.src.charCodeAt(p),!(!Pe(n)&&n!==10));p++);if(p>=d)return!1;if(s=p,i=e.md.helpers.parseLinkDestination(e.src,p,e.posMax),i.ok){for(l=e.md.normalizeLink(i.str),e.md.validateLink(l)?p=i.pos:l="",s=p;p<d&&(n=e.src.charCodeAt(p),!(!Pe(n)&&n!==10));p++);if(i=e.md.helpers.parseLinkTitle(e.src,p,e.posMax),p<d&&s!==p&&i.ok)for(o=i.str,p=i.pos;p<d&&(n=e.src.charCodeAt(p),!(!Pe(n)&&n!==10));p++);}(p>=d||e.src.charCodeAt(p)!==41)&&(u=!0),p++}if(u){if(typeof e.env.references>"u")return!1;if(p<d&&e.src.charCodeAt(p)===91?(s=p+1,p=e.md.helpers.parseLinkLabel(e,p),p>=0?r=e.src.slice(s,p++):p=g+1):p=g+1,r||(r=e.src.slice(_,g)),r=wr(r),a=e.env.references[r],!a)return e.pos=h,!1;l=a.href,o=a.title}if(!t){e.pos=_,e.posMax=g;let M=e.push("link_open","a",1),x=[["href",l]];if(M.attrs=x,o&&x.push(["title",o]),r){let R=Object.create(null);R.label=r,M.meta=R}e.linkLevel++,e.md.inline.tokenize(e),e.linkLevel--,e.push("link_close","a",-1)}return e.pos=p,e.posMax=d,!0}function Uc(e,t){let n,r,i,a,l,o,s,u,h="",d=e.pos,_=e.posMax;if(e.src.charCodeAt(e.pos)!==33||e.src.charCodeAt(e.pos+1)!==91)return!1;let g=e.pos+2,p=e.md.helpers.parseLinkLabel(e,e.pos+1,!1);if(p<0)return!1;if(a=p+1,a<_&&e.src.charCodeAt(a)===40){for(a++;a<_&&(n=e.src.charCodeAt(a),!(!Pe(n)&&n!==10));a++);if(a>=_)return!1;for(u=a,o=e.md.helpers.parseLinkDestination(e.src,a,e.posMax),o.ok&&(h=e.md.normalizeLink(o.str),e.md.validateLink(h)?a=o.pos:h=""),u=a;a<_&&(n=e.src.charCodeAt(a),!(!Pe(n)&&n!==10));a++);if(o=e.md.helpers.parseLinkTitle(e.src,a,e.posMax),a<_&&u!==a&&o.ok)for(s=o.str,a=o.pos;a<_&&(n=e.src.charCodeAt(a),!(!Pe(n)&&n!==10));a++);else s="";if(a>=_||e.src.charCodeAt(a)!==41)return e.pos=d,!1;a++}else{if(typeof e.env.references>"u")return!1;if(a<_&&e.src.charCodeAt(a)===91?(u=a+1,a=e.md.helpers.parseLinkLabel(e,a),a>=0?i=e.src.slice(u,a++):a=p+1):a=p+1,i||(i=e.src.slice(g,p)),i=wr(i),l=e.env.references[i],!l)return e.pos=d,!1;h=l.href,s=l.title}if(!t){r=e.src.slice(g,p);let M=[];e.md.inline.parse(r,e.md,e.env,M);let x=e.push("image","img",0),R=[["src",h],["alt",""]];if(x.attrs=R,x.children=M,x.content=r,s&&R.push(["title",s]),i){let D=Object.create(null);D.label=i,x.meta=D}}return e.pos=a,e.posMax=_,!0}var $c=/^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/,qc=/^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;function Jc(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==60)return!1;let r=e.pos,i=e.posMax;for(;;){if(++n>=i)return!1;let l=e.src.charCodeAt(n);if(l===60)return!1;if(l===62)break}let a=e.src.slice(r+1,n);if(qc.test(a)){let l=e.md.normalizeLink(a);if(!e.md.validateLink(l))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",l]],o.markup="autolink",o.info="auto";let s=e.push("text","",0);s.content=e.md.normalizeLinkText(a);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=a.length+2,!0}if($c.test(a)){let l=e.md.normalizeLink(`mailto:${a}`);if(!e.md.validateLink(l))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",l]],o.markup="autolink",o.info="auto";let s=e.push("text","",0);s.content=e.md.normalizeLinkText(a);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=a.length+2,!0}return!1}function Wc(e){return/^<a[>\s]/i.test(e)}function Zc(e){return/^<\/a\s*>/i.test(e)}function io(e){let t=e|32;return t>=97&&t<=122}function Kc(e,t){let n=e.src,r,i;if(n.startsWith("<!--",t)){if(n.startsWith(">",t+4))return t+5;if(n.startsWith("->",t+4))return t+6;r=t+4,i="-->"}else if(n.startsWith("<![CDATA[",t))r=t+9,i="]]>";else if(n.charCodeAt(t+1)===63)r=t+2,i="?>";else if(io(n.charCodeAt(t+2)))r=t+3,i=">";else return-1;if(e.skipHtmlSpecial)return-1;let a=n.indexOf(i,r);return a<0?(e.skipHtmlSpecial=!0,-1):a+i.length}function Hc(e,t){if(!e.md.options.html)return!1;let n=e.posMax,r=e.pos;if(e.src.charCodeAt(r)!==60||r+2>=n)return!1;let i,a=e.src.charCodeAt(r+1);if(a===33||a===63)i=Kc(e,r);else if(a===47||io(a)){let l=e.src.slice(r).match(Qa);i=l?r+l[0].length:-1}else return!1;if(i<0)return!1;if(!t){let l=e.push("html_inline","",0);l.content=e.src.slice(r,i),Wc(l.content)&&e.linkLevel++,Zc(l.content)&&e.linkLevel--}return e.pos=i,!0}var Yc=/^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i,Xc=/^&([a-z][a-z0-9]{1,31});/i;function Gc(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==38||n+1>=r)return!1;if(e.src.charCodeAt(n+1)===35){let i=e.src.slice(n).match(Yc);if(i){if(!t){let a=i[1][0].toLowerCase()==="x"?parseInt(i[1].slice(1),16):parseInt(i[1],10),l=e.push("text_special","",0);l.content=mi(a)?Xn(a):Xn(65533),l.markup=i[0],l.info="entity"}return e.pos+=i[0].length,!0}}else{let i=e.src.slice(n).match(Xc);if(i){let a=Ba(i[0]);if(a!==i[0]){if(!t){let l=e.push("text_special","",0);l.content=a,l.markup=i[0],l.info="entity"}return e.pos+=i[0].length,!0}}}return!1}function oa(e){let t={},n=e.length;if(!n)return;let r=0,i=-2,a=[];for(let l=0;l<n;l++){let o=e[l];if(a.push(0),(e[r].marker!==o.marker||i!==o.token-1)&&(r=l),i=o.token,o.length=o.length||0,!o.close)continue;t.hasOwnProperty(o.marker)||(t[o.marker]=[-1,-1,-1,-1,-1,-1]);let s=t[o.marker][(o.open?3:0)+o.length%3],u=r-a[r]-1,h=u;for(;u>s;u-=a[u]+1){let d=e[u];if(d.marker===o.marker&&d.open&&d.end<0){let _=!1;if((d.close||o.open)&&(d.length+o.length)%3===0&&(d.length%3!==0||o.length%3!==0)&&(_=!0),!_){let g=u>0&&!e[u-1].open?a[u-1]+1:0;a[l]=l-u+g,a[u]=g,o.open=!1,d.end=l,d.close=!1,h=-1,i=-2;break}}}h!==-1&&(t[o.marker][(o.open?3:0)+(o.length||0)%3]=h)}}function Vc(e){let t=e.tokens_meta,n=e.tokens_meta.length;oa(e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&oa(a)}}function Qc(e){let t,n,r=0,i=e.tokens,a=e.tokens.length;for(t=n=0;t<a;t++)i[t].nesting<0&&r--,i[t].level=r,i[t].nesting>0&&r++,i[t].type==="text"&&t+1<a&&i[t+1].type==="text"?i[t+1].content=i[t].content+i[t+1].content:(t!==n&&(i[n]=i[t]),n++);t!==n&&(i.length=n)}var Vr=[["text",Dc],["linkify",Fc],["newline",Tc],["escape",Mc],["backticks",Ic],["strikethrough",no.tokenize],["emphasis",ro.tokenize],["link",Pc],["image",Uc],["autolink",Jc],["html_inline",Hc],["entity",Gc]],Qr=[["balance_pairs",Vc],["strikethrough",no.postProcess],["emphasis",ro.postProcess],["fragments_join",Qc]],ao=class{constructor(){ee(this,"ruler",new tr),ee(this,"ruler2",new tr),ee(this,"State",to);for(let e=0;e<Vr.length;e++)this.ruler.push(Vr[e][0],Vr[e][1]);for(let e=0;e<Qr.length;e++)this.ruler2.push(Qr[e][0],Qr[e][1])}skipToken(e){let t=e.pos,n=this.ruler.getRules(""),r=n.length,i=e.md.options.maxNesting,a=e.cache;if(typeof a[t]<"u"){e.pos=a[t];return}let l=!1;if(e.level<i){for(let o=0;o<r;o++)if(e.level++,l=n[o](e,!0),e.level--,l){if(t>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}else e.pos=e.posMax;l||e.pos++,a[t]=e.pos}tokenize(e){let t=this.ruler.getRules(""),n=t.length,r=e.posMax,i=e.md.options.maxNesting;for(;e.pos<r;){let a=e.pos,l=!1;if(e.level<i){for(let o=0;o<n;o++)if(l=t[o](e,!1),l){if(a>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}if(l){if(e.pos>=r)break;continue}e.pending+=e.src[e.pos++]}e.pending&&e.pushPending()}parse(e,t,n,r){let i=new this.State(e,t,n,r);this.tokenize(i);let a=this.ruler2.getRules(""),l=a.length;for(let o=0;o<l;o++)a[o](i)}},eu={default:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:100},components:{core:{},block:{},inline:{}}},zero:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["paragraph"]},inline:{rules:["text"],rules2:["balance_pairs","fragments_join"]}}},commonmark:{options:{html:!0,xhtmlOut:!0,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["blockquote","code","fence","heading","hr","html_block","lheading","list","reference","paragraph"]},inline:{rules:["autolink","backticks","emphasis","entity","escape","html_inline","image","link","newline","text"],rules2:["balance_pairs","emphasis","fragments_join"]}}}},tu=/^(vbscript|javascript|file|data):/,nu=/^data:image\/(gif|png|jpeg|webp);/,sa=["http:","https:","mailto:"],zt=class{validateLink(e){let t=e.trim().toLowerCase();return tu.test(t)?nu.test(t):!0}normalizeLink(e){let t=di(e,!0);if(t.hostname&&(!t.protocol||sa.indexOf(t.protocol)>=0))try{t.hostname=Yi.toASCII(t.hostname)}catch{}return t.auth&&(t.auth=Rn(t.auth)),t.hostname&&(t.hostname=Rn(t.hostname)),t.pathname&&(t.pathname=Rn(t.pathname)),t.search&&(t.search=Rn(t.search)),t.hash&&(t.hash=Rn(t.hash)),hi(t)}normalizeLinkText(e){let t=di(e,!0);if(t.hostname&&(!t.protocol||sa.indexOf(t.protocol)>=0))try{t.hostname=Yi.toUnicode(t.hostname)}catch{}return ui(hi(t),ui.defaultChars+"%")}constructor(...e){ee(this,"inline",new ao),ee(this,"block",new eo),ee(this,"core",new Ya),ee(this,"renderer",new Za),ee(this,"linkify",new pl),ee(this,"utils",El),ee(this,"helpers",Object.assign({},Pl));let[t,n]=e;typeof t=="string"?(this.configure(t),n&&this.set(n)):(this.configure("default"),this.set(t||{}))}set(e){return Object.assign(this.options,e),this}configure(e){let t;if(typeof e=="string"){let i=e;if(t=eu[i],!t)throw new Error(`Wrong 'markdown-it' preset "${i}", check name`)}else t=e;if(!t)throw new Error("Wrong `markdown-it` preset, can't be empty");t.options&&(this.options={...t.options});let n=t.components;if(n){var r;["core","block","inline"].forEach(a=>{var l;let o=(l=n[a])===null||l===void 0?void 0:l.rules;o&&this[a].ruler.enableOnly(o)});let i=(r=n.inline)===null||r===void 0?void 0:r.rules2;i&&this.inline.ruler2.enableOnly(i)}return this}enable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.enable(e,!0))}),n=n.concat(this.inline.ruler2.enable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to enable unknown rule(s): ${r}`);return this}disable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.disable(e,!0))}),n=n.concat(this.inline.ruler2.disable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to disable unknown rule(s): ${r}`);return this}use(e,...t){return e.apply(e,[this,...t]),this}parse(e,t){if(typeof e!="string")throw new Error("Input data should be a String");let n=new this.core.State(e,this,t);return this.core.process(n),n.tokens}render(e,t={}){return this.renderer.render(this.parse(e,t),this.options,t)}parseInline(e,t){let n=new this.core.State(e,this,t);return n.inlineMode=!0,this.core.process(n),n.tokens}renderInline(e,t={}){return this.renderer.render(this.parseInline(e,t),this.options,t)}};ee(zt,"Token",pn);ee(zt,"Ruler",tr);ee(zt,"Renderer",Za);ee(zt,"ParserCore",Ya);ee(zt,"StateCore",Ka);ee(zt,"ParserBlock",eo);ee(zt,"StateBlock",Xa);ee(zt,"ParserInline",ao);ee(zt,"StateInline",to);var ru=qa(zt);function iu(e,t,n,r){let i=Number(e[t].meta.id+1).toString(),a="";return typeof r.docId=="string"&&(a=`-${r.docId}-`),a+i}function au(e,t){let n=Number(e[t].meta.id+1).toString();return e[t].meta.subId>0&&(n+=`:${e[t].meta.subId}`),`[${n}]`}function ou(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i),l=i.rules.footnote_caption(e,t,n,r,i),o=a;return e[t].meta.subId>0&&(o+=`:${e[t].meta.subId}`),`<sup class="footnote-ref"><a href="#fn${a}" id="fnref${o}">${l}</a></sup>`}function su(e,t,n){return(n.xhtmlOut?`<hr class="footnotes-sep" />
`:`<hr class="footnotes-sep">
`)+`<section class="footnotes">
<ol class="footnotes-list">
`}function lu(){return`</ol>
</section>
`}function cu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),`<li id="fn${a}" class="footnote-item">`}function uu(){return`</li>
`}function hu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),` <a href="#fnref${a}" class="footnote-backref">\u21A9\uFE0E</a>`}function du(e){let t=e.helpers.parseLinkLabel,n=e.utils.isSpace;e.renderer.rules.footnote_ref=ou,e.renderer.rules.footnote_block_open=su,e.renderer.rules.footnote_block_close=lu,e.renderer.rules.footnote_open=cu,e.renderer.rules.footnote_close=uu,e.renderer.rules.footnote_anchor=hu,e.renderer.rules.footnote_caption=au,e.renderer.rules.footnote_anchor_name=iu;function r(o,s,u,h){let d=o.bMarks[s]+o.tShift[s],_=o.eMarks[s];if(d+4>_||o.src.charCodeAt(d)!==91||o.src.charCodeAt(d+1)!==94)return!1;let g;for(g=d+2;g<_;g++){if(o.src.charCodeAt(g)===32)return!1;if(o.src.charCodeAt(g)===93)break}if(g===d+2||g+1>=_||o.src.charCodeAt(++g)!==58)return!1;if(h)return!0;g++,o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.refs||(o.env.footnotes.refs={});let p=o.src.slice(d+2,g-2);o.env.footnotes.refs[`:${p}`]=-1;let M=new o.Token("footnote_reference_open","",1);M.meta={label:p},M.level=o.level++,o.tokens.push(M);let x=o.bMarks[s],R=o.tShift[s],D=o.sCount[s],w=o.parentType,C=g,v=o.sCount[s]+g-(o.bMarks[s]+o.tShift[s]),S=v;for(;g<_;){let m=o.src.charCodeAt(g);if(n(m))m===9?S+=4-S%4:S++;else break;g++}o.tShift[s]=g-C,o.sCount[s]=S-v,o.bMarks[s]=C,o.blkIndent+=4,o.parentType="footnote",o.sCount[s]<o.blkIndent&&(o.sCount[s]+=o.blkIndent),o.md.block.tokenize(o,s,u,!0),o.parentType=w,o.blkIndent-=4,o.tShift[s]=R,o.sCount[s]=D,o.bMarks[s]=x;let I=new o.Token("footnote_reference_close","",-1);return I.level=--o.level,o.tokens.push(I),!0}function i(o,s){let u=o.posMax,h=o.pos;if(h+2>=u||o.src.charCodeAt(h)!==94||o.src.charCodeAt(h+1)!==91)return!1;let d=h+2,_=t(o,h+1);if(_<0)return!1;if(!s){o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.list||(o.env.footnotes.list=[]);let g=o.env.footnotes.list.length,p=[];o.md.inline.parse(o.src.slice(d,_),o.md,o.env,p);let M=o.push("footnote_ref","",0);M.meta={id:g},o.env.footnotes.list[g]={content:o.src.slice(d,_),tokens:p}}return o.pos=_+1,o.posMax=u,!0}function a(o,s){let u=o.posMax,h=o.pos;if(h+3>u||!o.env.footnotes||!o.env.footnotes.refs||o.src.charCodeAt(h)!==91||o.src.charCodeAt(h+1)!==94)return!1;let d;for(d=h+2;d<u;d++){if(o.src.charCodeAt(d)===32||o.src.charCodeAt(d)===10)return!1;if(o.src.charCodeAt(d)===93)break}if(d===h+2||d>=u)return!1;d++;let _=o.src.slice(h+2,d-1);if(typeof o.env.footnotes.refs[`:${_}`]>"u")return!1;if(!s){o.env.footnotes.list||(o.env.footnotes.list=[]);let g;o.env.footnotes.refs[`:${_}`]<0?(g=o.env.footnotes.list.length,o.env.footnotes.list[g]={label:_,count:0},o.env.footnotes.refs[`:${_}`]=g):g=o.env.footnotes.refs[`:${_}`];let p=o.env.footnotes.list[g].count;o.env.footnotes.list[g].count++;let M=o.push("footnote_ref","",0);M.meta={id:g,subId:p,label:_}}return o.pos=d,o.posMax=u,!0}function l(o){let s,u,h,d=!1,_={};if(!o.env.footnotes||(o.tokens=o.tokens.filter(function(p){return p.type==="footnote_reference_open"?(d=!0,u=[],h=p.meta.label,!1):p.type==="footnote_reference_close"?(d=!1,_[":"+h]=u,!1):(d&&u.push(p),!d)}),!o.env.footnotes.list))return;let g=o.env.footnotes.list;o.tokens.push(new o.Token("footnote_block_open","",1));for(let p=0,M=g.length;p<M;p++){let x=new o.Token("footnote_open","",1);if(x.meta={id:p,label:g[p].label},o.tokens.push(x),g[p].tokens){s=[];let w=new o.Token("paragraph_open","p",1);w.block=!0,s.push(w);let C=new o.Token("inline","",0);C.children=g[p].tokens,C.content=g[p].content,s.push(C);let v=new o.Token("paragraph_close","p",-1);v.block=!0,s.push(v)}else g[p].label&&(s=_[`:${g[p].label}`]);s&&(o.tokens=o.tokens.concat(s));let R;o.tokens[o.tokens.length-1].type==="paragraph_close"?R=o.tokens.pop():R=null;let D=g[p].count>0?g[p].count:1;for(let w=0;w<D;w++){let C=new o.Token("footnote_anchor","",0);C.meta={id:p,subId:w,label:g[p].label},o.tokens.push(C)}R&&o.tokens.push(R),o.tokens.push(new o.Token("footnote_close","",-1))}o.tokens.push(new o.Token("footnote_block_close","",-1))}e.block.ruler.before("reference","footnote_def",r,{alt:["paragraph","reference"]}),e.inline.ruler.after("image","footnote_inline",i),e.inline.ruler.after("footnote_inline","footnote_ref",a),e.core.ruler.after("inline","footnote_tail",l)}function pu(e,t){this.v=e,this.k=t}function la(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function fu(e,t){var n=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<"u"&&[][Symbol.iterator])||n===[]["@@iterator"]))return e;if(n!=null){var r,i,a,l,o=[],s=!0,u=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;s=!1}else for(;!(s=(r=a.call(n)).done)&&(o.push(r.value),o.length!==t);s=!0);}catch(h){u=!0,i=h}finally{try{if(!s&&n.return!=null&&(l=n.return(),Object(l)!==l))return}finally{if(u)throw i}}return o}}function gu(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function mu(e,t){return fu(e,t)||bu(e,t)||gu()}function bu(e,t){if(e){if(typeof e=="string")return la(e,t);var n={}.toString.call(e).slice(8,-1);return n==="Object"&&e.constructor&&(n=e.constructor.name),n==="Map"||n==="Set"?Array.from(e):n==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?la(e,t):void 0}}function fr(e){var t,n;function r(a,l){try{var o=e[a](l),s=o.value,u=s instanceof pu;Promise.resolve(u?s.v:s).then(function(h){if(u){var d=a==="return"&&s.k?a:"next";if(!s.k||h.done)return r(d,h);h=e[d](h).value}i(!!o.done,h)},function(h){r("throw",h)})}catch(h){i(2,h)}}function i(a,l){a===2?t.reject(l):t.resolve({value:l,done:a}),(t=t.next)?r(t.key,t.arg):n=null}this._invoke=function(a,l){return new Promise(function(o,s){var u={key:a,arg:l,resolve:o,reject:s,next:null};n?n=n.next=u:(t=n=u,r(a,l))})},typeof e.return!="function"&&(this.return=void 0)}fr.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},fr.prototype.next=function(e){return this._invoke("next",e)},fr.prototype.throw=function(e){return this._invoke("throw",e)},fr.prototype.return=function(e){return this._invoke("return",e)};var oo=Object.entries,_u=Object.keys,ca=Object.setPrototypeOf,yu=Object.isFrozen,so=Object.getPrototypeOf,lo=Object.getOwnPropertyDescriptor,rt=Object.freeze,Ye=Object.seal,nn=Object.create,co=typeof Reflect<"u"&&Reflect,_r=co.apply,fi=co.construct;rt||(rt=function(e){return e});Ye||(Ye=function(e){return e});_r||(_r=function(e,t){for(var n=arguments.length,r=new Array(n>2?n-2:0),i=2;i<n;i++)r[i-2]=arguments[i];return e.apply(t,r)});fi||(fi=function(e){for(var t=arguments.length,n=new Array(t>1?t-1:0),r=1;r<t;r++)n[r-1]=arguments[r];return new e(...n)});var kt=Ue(Array.prototype.forEach),ku=Ue(Array.prototype.lastIndexOf),ua=Ue(Array.prototype.pop),Wn=Ue(Array.prototype.push),ha=Ue(Array.prototype.slice),xu=Ue(Array.prototype.splice),Dn=Array.isArray,ei=_i(Set),ti=Ue(Set.prototype.add),Zn=Ue(Set.prototype.has),vu=Ue(Set.prototype.delete),wu=_i(Map),da=Ue(Map.prototype.get),pa=Ue(Map.prototype.set),Jt=Ue(String.prototype.toLowerCase),ni=Ue(String.prototype.toString),Eu=Ue(String.prototype.match),Kn=Ue(String.prototype.replace),ri=Ue(String.prototype.indexOf),Au=Ue(String.prototype.trim),Cu=Ue(Number.prototype.toString),Ru=Ue(Boolean.prototype.toString),fa=typeof BigInt>"u"?null:Ue(BigInt.prototype.toString),ga=typeof Symbol>"u"?null:Ue(Symbol.prototype.toString),bt=Ue(Object.prototype.hasOwnProperty),Hn=Ue(Object.prototype.toString),Du=RegExp.prototype.test,Ve=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),_r(Du,e,[t])},Bt=_i(TypeError);function Ue(e){return function(t){for(var n=arguments.length,r=new Array(n>1?n-1:0),i=1;i<n;i++)r[i-1]=arguments[i];return _r(e,t,r)}}function _i(e){return function(){for(var t=arguments.length,n=new Array(t),r=0;r<t;r++)n[r]=arguments[r];return fi(e,n)}}function xe(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Jt;if(ca&&ca(e,null),!Dn(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i=="string"){let a=n(i);a!==i&&(yu(t)||(t[r]=a),i=a)}e[i]=!0}return e}function Su(e){for(let t=0;t<e.length;t++)bt(e,t)||(e[t]=null);return e}function yr(e){let t=nn(null);for(let r of oo(e)){var n=mu(r,2);let i=n[0],a=n[1];bt(e,i)&&(Dn(a)?t[i]=Su(a):a&&typeof a=="object"&&a.constructor===Object?t[i]=yr(a):t[i]=a)}return t}function Yn(e){let t=nn(null),n=_u(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function Ou(e){switch(typeof e){case"string":return e;case"number":return Cu(e);case"boolean":return Ru(e);case"bigint":return fa?fa(e):"0";case"symbol":return ga?ga(e):"Symbol()";case"undefined":return Hn(e);case"function":case"object":{if(e===null)return Hn(e);let t=e,n=At(t,"toString");if(typeof n=="function"){let r=n(t);return typeof r=="string"?r:Hn(r)}return Hn(e)}default:return Hn(e)}}function At(e,t){for(;e!==null;){let r=lo(e,t);if(r){if(r.get)return Ue(r.get);if(typeof r.value=="function")return Ue(r.value)}e=so(e)}function n(){return null}return n}function Fu(e,t){for(;e!==null;){let n=lo(e,t);if(n)return n.get?Ue(n.get):null;e=so(e)}return null}function Tu(e){if(!e)return!1;try{return Ve(e,""),!0}catch{return!1}}var ma=rt(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),ii=rt(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),ai=rt(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),Mu=rt(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),oi=rt(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),Nu=rt(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),ba=rt(["#text"]),_a=rt(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),si=rt(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),ya=rt(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),gr=rt(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),Iu=Ye(/{{[\w\W]*|^[\w\W]*}}/g),Bu=Ye(/<%[\w\W]*|^[\w\W]*%>/g),Lu=Ye(/\${[\w\W]*/g),ka=Ye(/{{|}}|\${|<%|%>/),ju=Ye(/[^\t\n\f\r ]/),xa=Ye(/\u0000/g),zu=Ye(/^data-[\-\w.\u00B7-\uFFFF]+$/),Pu=Ye(/^aria-[\-\w]+$/),va=Ye(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),Uu=Ye(/^(?:\w+script|data):/i),$u=Ye(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),qu=Ye(/^html$/i),Ju=Ye(/^[a-z][.\w]*(-[.\w]+)+$/i),li=Ye(/<[/\w!]/g),Wu=Ye(/<[/\w]/g),Zu=Ye(/<[/\w]|^-?>|--!?>|<!-$/g),Ku=Ye(/<\/no(script|embed|frames)/i),wa=Ye(/\/>/i),Hu=Ye(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),Yu=Ye(/^[\r\n\t ]+/),ze={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},Xu=rt(xe({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),Gu=rt(xe({},["textarea","title"])),Vu=rt(xe({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),Qu=function(){return typeof window>"u"?null:window},eh=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let n=null,r="data-tt-policy-suffix";t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i="dompurify"+(n?"#"+n:"");try{return e.createPolicy(i,{createHTML(a){return a},createScriptURL(a){return a}})}catch{return console.warn("TrustedTypes policy "+i+" could not be created."),null}},Ea=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},en=function(e,t,n,r){return bt(e,t)&&Dn(e[t])?xe(r.base?Yn(r.base):{},e[t],r.transform):n},ci=function(e,t,n){let r=bt(e,t)?e[t]:void 0;return r&&typeof r=="object"?yr(r):n};function uo(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:Qu(),t=c=>uo(c);if(t.version="3.5.1",t.removed=[],!e||!e.document||e.document.nodeType!==ze.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,l=e.Node,o=e.Element,s=e.NodeFilter,u=e.DOMParser,h=e.MutationObserver,d=e.trustedTypes,_=o.prototype,g=At(_,"remove"),p=At(_,"removeChild"),M=At(_,"removeAttributeNode"),x=At(_,"nextSibling"),R=At(_,"childNodes"),D=At(_,"parentNode"),w=At(_,"shadowRoot"),C=At(_,"attributes"),v=l&&l.prototype?At(l.prototype,"nodeType"):null,S=l&&l.prototype?At(l.prototype,"nodeName"):null,I=l&&l.prototype?At(l.prototype,"ownerDocument"):null,m=function(c){return v?v(c):c.nodeType},b=function(c){return S?S(c):c.nodeName},A=Fu(_,"namespaceURI"),P=function(c){return A?A(c):c.namespaceURI},$=function(c){return m(c)===ze.element?C(c):null};if(typeof a=="function"){let c=n.createElement("template");c.content&&c.content.ownerDocument&&(n=c.content.ownerDocument)}let W,me="",ve,Fe=!1,le=0,Re=function(){if(le>0)throw Bt('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},Y=function(c){Re(),le++;try{return W.createHTML(c)}finally{le--}},De=function(c){return W&&sn?Y(c):c},oe=function(c){Re(),le++;try{return W.createScriptURL(c)}finally{le--}},pe=function(){return Fe||(ve=eh(d,i),Fe=!0),ve},X=n,Me=X.implementation,we=X.createNodeIterator,Se=X.createDocumentFragment,st=X.getElementsByTagName,be=r.importNode,G=Ea();t.isSupported=typeof oo=="function"&&typeof D=="function"&&Me&&Me.createHTMLDocument!==void 0;let Ie=Iu,ce=Bu,fe=Lu,$e=zu,E=Pu,U=Uu,T=$u,z=Ju,B=va,L=null,ne=xe({},[...ma,...ii,...ai,...oi,...ba]),Q=null,Ee=xe({},[..._a,...si,...ya,...gr]),Be=null,Ae=null,Oe=null,ge=Object.seal(nn(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Ce=!0,Qe=!0,Rt=!1,Pt=!0,lt=!1,et=!0,yt=!1,Ut=!1,mn=null,on=null,Fn=!1,Kt=!1,bn=!1,sn=!1,Tn=!0,Mn=!1,rr="user-content-",_n=!0,Ft=!1,f=null,N=null,J=!1,ue=null,Ze=xe({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),Ke=null,V=xe({},["audio","video","img","source","image","track"]),Z=null,se=xe({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),He="http://www.w3.org/1998/Math/MathML",qe="http://www.w3.org/2000/svg",ht="http://www.w3.org/1999/xhtml",Tt=ht,ln=!1,ir=null,Nn=xe({},[He,qe,ht],ni),Fr=rt(xe({},["mi","mo","mn","ms","mtext"])),In=null,Tr=rt(xe({},["annotation-xml"])),yn=null,kn=rt(nn(null)),Mr=xe({},["title","style","font","a","script"]),Ht=null,Nr=["application/xhtml+xml","text/html"],Mt="text/html",Je=null,Yt=null,xn=null,Ir=n.createElement("form"),ar=function(c){return c instanceof RegExp||c instanceof Function},$t=function(){let c=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!c||typeof c!="object")&&(c={}),c=yr(c),Ht=Nr.indexOf(c.PARSER_MEDIA_TYPE)===-1?Mt:c.PARSER_MEDIA_TYPE,Je=Ht==="application/xhtml+xml"?ni:Jt,L=en(c,"ALLOWED_TAGS",ne,{transform:Je}),Q=en(c,"ALLOWED_ATTR",Ee,{transform:Je}),ir=en(c,"ALLOWED_NAMESPACES",Nn,{transform:ni}),Z=en(c,"ADD_URI_SAFE_ATTR",se,{transform:Je,base:se}),Ke=en(c,"ADD_DATA_URI_TAGS",V,{transform:Je,base:V}),ue=en(c,"FORBID_CONTENTS",Ze,{transform:Je}),Ae=en(c,"FORBID_TAGS",nn(null),{transform:Je}),Oe=en(c,"FORBID_ATTR",nn(null),{transform:Je}),J=bt(c,"USE_PROFILES")?c.USE_PROFILES&&typeof c.USE_PROFILES=="object"?yr(c.USE_PROFILES):c.USE_PROFILES:!1,Ce=c.ALLOW_ARIA_ATTR!==!1,Qe=c.ALLOW_DATA_ATTR!==!1,Rt=c.ALLOW_UNKNOWN_PROTOCOLS||!1,Pt=c.ALLOW_SELF_CLOSE_IN_ATTR!==!1,lt=c.SAFE_FOR_TEMPLATES||!1,et=c.SAFE_FOR_XML!==!1,yt=c.WHOLE_DOCUMENT||!1,Kt=c.RETURN_DOM||!1,bn=c.RETURN_DOM_FRAGMENT||!1,sn=c.RETURN_TRUSTED_TYPE||!1,Fn=c.FORCE_BODY||!1,Tn=c.SANITIZE_DOM!==!1,Mn=c.SANITIZE_NAMED_PROPS||!1,_n=c.KEEP_CONTENT!==!1,Ft=c.IN_PLACE||!1,B=Tu(c.ALLOWED_URI_REGEXP)?c.ALLOWED_URI_REGEXP:va,Tt=typeof c.NAMESPACE=="string"?c.NAMESPACE:ht,In=ci(c,"MATHML_TEXT_INTEGRATION_POINTS",Fr),yn=ci(c,"HTML_INTEGRATION_POINTS",Tr);let y=ci(c,"CUSTOM_ELEMENT_HANDLING",kn);if(Be=nn(null),bt(y,"tagNameCheck")&&ar(y.tagNameCheck)&&(Be.tagNameCheck=y.tagNameCheck),bt(y,"attributeNameCheck")&&ar(y.attributeNameCheck)&&(Be.attributeNameCheck=y.attributeNameCheck),bt(y,"allowCustomizedBuiltInElements")&&typeof y.allowCustomizedBuiltInElements=="boolean"&&(Be.allowCustomizedBuiltInElements=y.allowCustomizedBuiltInElements),Ye(Be),lt&&(Qe=!1),bn&&(Kt=!0),J&&((bt(c,"ALLOWED_TAGS")||bt(c,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),L=xe({},ba),Q=nn(null),J.html===!0&&(xe(L,ma),xe(Q,_a)),J.svg===!0&&(xe(L,ii),xe(Q,si),xe(Q,gr)),J.svgFilters===!0&&(xe(L,ai),xe(Q,si),xe(Q,gr)),J.mathMl===!0&&(xe(L,oi),xe(Q,ya),xe(Q,gr))),ge.tagCheck=null,ge.attributeCheck=null,bt(c,"ADD_TAGS")&&(typeof c.ADD_TAGS=="function"?ge.tagCheck=c.ADD_TAGS:Dn(c.ADD_TAGS)&&(L===ne&&(L=Yn(L)),xe(L,c.ADD_TAGS,Je))),bt(c,"ADD_ATTR")&&(typeof c.ADD_ATTR=="function"?ge.attributeCheck=c.ADD_ATTR:Dn(c.ADD_ATTR)&&(Q===Ee&&(Q=Yn(Q)),xe(Q,c.ADD_ATTR,Je))),bt(c,"ADD_FORBID_CONTENTS")&&Dn(c.ADD_FORBID_CONTENTS)&&(ue===Ze&&(ue=Yn(ue)),xe(ue,c.ADD_FORBID_CONTENTS,Je)),_n&&(L["#text"]=!0),yt&&xe(L,["html","head","body"]),L.table&&(L.tbody=!0,delete Ae.tbody),c.TRUSTED_TYPES_POLICY){if(typeof c.TRUSTED_TYPES_POLICY.createHTML!="function")throw Bt('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof c.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw Bt('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let k=W;W=c.TRUSTED_TYPES_POLICY;try{me=Y("")}catch(F){throw W=k,F}}else c.TRUSTED_TYPES_POLICY===null?(W=void 0,me=""):(W===void 0&&(W=pe()),W&&typeof me=="string"&&(me=Y("")));Yt=rt(c)},or=xe({},[...ii,...ai,...Mu]),j=xe({},[...oi,...Nu]),re=function(c,y,k){return y===ht?c==="svg":y===He?c==="svg"&&(k==="annotation-xml"||In[k]):!!or[c]},ye=function(c,y,k){return y===ht?c==="math":y===qe?c==="math"&&yn[k]:!!j[c]},Ne=function(c,y,k){return y===qe&&!yn[k]||y===He&&!In[k]?!1:!j[c]&&(Mr[c]||!or[c])},Xe=function(c){let y=P(c),k=Jt(b(c)),F=D(c),K=Tt,ie="template";return F&&m(F)===ze.element&&(K=P(F),ie=Jt(b(F))),ir[y]?y===qe?re(k,K,ie):y===He?ye(k,K,ie):y===ht?Ne(k,K,ie):Ht==="application/xhtml+xml":!1},ct=function(c){Wn(t.removed,{element:c}),he(c);try{D(c).removeChild(c)}catch{if(g(c),!D(c))throw Bt("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place")}},Dt=function(c,y,k){try{M(c,y)}catch{try{c.removeAttribute(k)}catch{}}},vn=function(c){Xt(c);let y=R(c);y&&kt(ha(y),k=>{try{p(c,k)}catch{}}),m(c)===ze.element&&xt(c,!1)},tt=function(c,y,k){if(!k)try{k=y.getAttributeNode(c)}catch{k=null}if(Wn(t.removed,{attribute:k||null,from:y}),k)Dt(y,k,c);else try{y.removeAttribute(c)}catch{}if(c==="is")if(Kt||bn)try{ct(y)}catch{}else try{y.setAttribute(c,"")}catch{}},xt=function(c,y){let k=C(c);if(k)for(let F=k.length-1;F>=0;--F){let K=k[F],ie=K&&K.name;typeof ie=="string"&&!(y&&Q[Je(ie)])&&Dt(c,K,ie)}},wn=function(c,y){let k=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,F=[c];for(;F.length>0;){let K=F.pop();if(y(K)===!1)continue;if(k&&m(K)===ze.element){let ae=w(K);gt(ae)&&F.push(ae)}let ie=R(K);if(ie)for(let ae=ie.length-1;ae>=0;--ae)F.push(ie[ae])}},Xt=function(c){wn(c,y=>{m(y)===ze.element&&xt(y,!0)})},En=function(c){let y=[];return wn(c,k=>{y.push(k)},!0),y},Br=function(c){let y=null;return h&&kt(c,k=>{m(k)===ze.element&&Je(b(k))==="selectedcontent"&&(y=y||new h(()=>{}),y.observe(k,{childList:!0}))}),y},Lr=function(c){kt(c.takeRecords(),y=>{kt(y.addedNodes,Xt),kt(y.removedNodes,Xt)}),c.disconnect()},jr=function(c,y){let k=ei();kt(En(c),F=>{m(F)===ze.element&&ti(k,F)}),kt(y,F=>{m(F)===ze.element&&!Zn(k,F)&&xt(F,!0)})},sr=function(c,y){let k=!1;return kt(t.removed,F=>{F.element&&(k=k||F.element===c,Xt(F.element))}),jr(c,y),k},Gt=function(c,y){vn(c),sr(c,y)},Bn=8,vt=function(c,y){let k=f,F=null,K=()=>(F||(F=ei(),kt(y,ie=>{ti(F,ie)})),F);for(let ie=0;;ie++){let ae=En(c),je=[c],Vt=!1;if(kt(ae,Nt=>{m(Nt)===ze.documentFragment?Wn(je,Nt):!Vt&&!Zn(k,Nt)&&(Vt=Zn(K(),Nt))}),!Vt)return;if(ie>=Bn)throw Bt("the tree kept changing during in-place sanitization; refusing to return it");kt(je,(Nt,It)=>{zr(Nt,It>0,c,K())})}},zr=function(c,y,k,F){let K=qt(c),ie;for(;ie=K.nextNode();)!Zn(F,ie)||Zn(f,ie)||(y&&Et(G.uponSanitizeShadowNode,ie,null),Pr(ie,k))},Ln=function(c){if(!f)return;ti(f,c);let y=da(N,c);if(y!==void 0){if(y>=Bn)throw Bt("the tree kept changing during in-place sanitization; refusing to return it");pa(N,c,y+1)}},he=function(c){f&&(vu(f,c),da(N,c)===void 0&&pa(N,c,0))},jn=function(c,y){return et?c==="patchsrc"?!0:c==="for"&&y!=="label"&&y!=="output":!1},it=function(c){et&&wn(c,y=>{let k=m(y);if(k===ze.processingInstruction||k===ze.comment&&Ve(Wu,y.data)){try{g(y)}catch{}return!1}if(k===ze.element){let F=y,K=Je(b(y));try{F.hasAttribute&&F.hasAttribute("patchsrc")&&F.removeAttribute("patchsrc"),F.hasAttribute&&F.hasAttribute("for")&&jn("for",K)&&F.removeAttribute("for")}catch{}}return!0})},Te=function(c){let y=null,k=null;if(Fn)c="<remove></remove>"+c;else{let ie=Eu(c,Yu);k=ie&&ie[0]}Ht==="application/xhtml+xml"&&Tt===ht&&(c='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+c+"</body></html>");let F=W?Y(c):c;if(Tt===ht)try{y=new u().parseFromString(F,Ht)}catch{}if(!y||!y.documentElement){y=Me.createDocument(Tt,"template",null);try{y.documentElement.innerHTML=ln?me:F}catch{}}let K=y.body||y.documentElement;return c&&k&&K.insertBefore(n.createTextNode(k),K.childNodes[0]||null),Tt===ht?st.call(y,yt?"html":"body")[0]:yt?y.documentElement:K},qt=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,k=I?I(c):c.ownerDocument;return we.call(k||c,c,(y?0:s.SHOW_ELEMENT)|s.SHOW_COMMENT|s.SHOW_TEXT|s.SHOW_PROCESSING_INSTRUCTION|s.SHOW_CDATA_SECTION,null)},wt=function(c){return c=Kn(c,Ie," "),c=Kn(c,ce," "),c=Kn(c,fe," "),c},cn=function(c){var y;_e(c);let k=(y=c.querySelectorAll)===null||y===void 0?void 0:y.call(c,"template");k&&kt(k,F=>{gt(F.content)&&cn(F.content)})},zn="table,tbody,thead,tfoot,tr,colgroup",q=xe({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),te=function(c){var y;if(Ht==="application/xhtml+xml")return;let k=(y=c.querySelectorAll)===null||y===void 0?void 0:y.call(c,zn);!k||k.length===0||kt(k,F=>{kt(ha(R(F)),K=>{let ie=m(K);if(!(ie===ze.text?Ve(ju,K.data):ie===ze.element&&!q[Jt(b(K))]))return;let ae=F;for(;ae&&Jt(b(ae))!=="table";)ae=ae===c?null:D(ae);let je=ae&&ae!==c?D(ae):null;if(je)try{je.insertBefore(K,ae)}catch{}})})},_e=function(c){te(c),c.normalize();let y=qt(c,!0),k=null,F=y.nextNode();for(;F;){let K=F.data;if(Ve(xa,K)&&(K=Kn(K,xa,""),F.data=K),Ve(ka,K)&&(K=wt(K),F.data=K),K&&m(F)===ze.text){if(k){let ie=k.data,ae=ie[ie.length-1]+K[0];Ve(ka,ae)&&(k.data=wt(ie+K[0]))}k=F}F=y.nextNode()}},ke=function(c){let y=S?S(c):null;return typeof y!="string"||Je(y)!=="form"?!1:typeof c.nodeName!="string"||typeof c.textContent!="string"||typeof c.removeChild!="function"||c.attributes!==C(c)||typeof c.removeAttribute!="function"||typeof c.removeAttributeNode!="function"||typeof c.getAttributeNode!="function"||typeof c.setAttribute!="function"||typeof c.namespaceURI!="string"||typeof c.insertBefore!="function"||typeof c.hasChildNodes!="function"||c.nodeType!==v(c)||c.childNodes!==R(c)},at=function(c){if(!v||typeof c!="object"||c===null)return null;try{let y=v(c);return typeof y=="number"?y:null}catch{return null}},gt=function(c){return at(c)===ze.documentFragment},un=function(c){return at(c)!==null};function Et(c,y,k){c.length!==0&&kt(c,F=>{F.call(t,y,k,Yt)})}let Ko=function(c,y){let k=!!Vu[y],F=!!Xu[y];return!k&&!F&&!Gu[y]||P(c)!==ht?!1:k?c.hasChildNodes():un(c.firstElementChild)?!0:F&&typeof c.textContent=="string"&&Ve(li,c.textContent)},Ho=function(c,y,k,F){return!!(et&&k===ze.element&&!(y==="body"&&D(c)===F)&&c.hasChildNodes()&&!un(c.firstElementChild)&&Ve(li,c.textContent)&&Ve(li,c.innerHTML)||et&&k===ze.element&&Ko(c,y)||k===ze.processingInstruction||et&&k===ze.comment&&Ve(Zu,c.data))},lr=function(c,y){if(c instanceof RegExp)return Ve(c,y);if(c instanceof Function){for(var k=arguments.length,F=new Array(k>2?k-2:0),K=2;K<k;K++)F[K-2]=arguments[K];return!!c(y,...F)}return!1},Yo=function(c,y,k){if(!Ae[y]&&Oi(y)&&lr(Be.tagNameCheck,y))return!1;if(_n&&!ue[y]&&!ue[Jt(y)]){let F=D(c),K=R(c);if(K&&F&&c!==k){let ie=K.length;for(let ae=ie-1;ae>=0;--ae)F.insertBefore(K[ae],x(c))}}return ct(c),!0},Di=function(c,y,k,F){return c.length===0?y:y===k||y===F?Yn(y):y},Pn=function(c,y){return c===y||D(c)!==null?!1:(Ft&&Xt(c),he(c),!0)},Xo=function(c,y){if(Ln(c),Et(G.beforeSanitizeElements,c,null),Pn(c,y))return!0;if(ke(c))return ct(c),!0;let k=Je(b(c)),F=m(c);if(L=Di(G.uponSanitizeElement,L,ne,mn),Et(G.uponSanitizeElement,c,{tagName:k,allowedTags:L}),Pn(c,y))return!0;if(Ho(c,k,F,y))return ct(c),!0;if((Ae[k]||!(ge.tagCheck instanceof Function&&ge.tagCheck(k))&&!L[k])&&Yo(c,k,y))return!0;if(F===ze.element&&!Xe(c)||(k==="noscript"||k==="noembed"||k==="noframes")&&Ve(Ku,c.innerHTML))return ct(c),!0;if(lt&&F===ze.text){let K=c.textContent,ie=wt(K);K!==ie&&(Wn(t.removed,{element:c.cloneNode()}),c.textContent=ie)}return Et(G.afterSanitizeElements,c,null),Pn(c,y)},Si=function(c,y,k){if(Oe[y]||jn(y,c)||Tn&&(y==="id"||y==="name")&&(k in n||k in Ir))return!1;let F=Q[y]||ge.attributeCheck instanceof Function&&ge.attributeCheck(y,c);if(Qe&&Ve($e,y)||Ce&&Ve(E,y))return!0;if(!F)return Oi(c)&&lr(Be.tagNameCheck,c)&&lr(Be.attributeNameCheck,y,c)||y==="is"&&Be.allowCustomizedBuiltInElements&&lr(Be.tagNameCheck,k);if(Z[y])return!0;let K=Kn(k,T,"");return Ve(B,K)||(y==="src"||y==="xlink:href"||y==="href")&&c!=="script"&&ri(k,"data:")===0&&Ke[c]||Rt&&!Ve(U,K)?!0:!k},Go=xe({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),Oi=function(c){return!Go[Jt(c)]&&Ve(z,c)},Vo=function(c,y,k,F){if(W&&typeof d=="object"&&typeof d.getAttributeType=="function"&&!k)switch(d.getAttributeType(c,y)){case"TrustedHTML":return Y(F);case"TrustedScriptURL":return oe(F)}return F},Qo=function(c,y,k,F){try{return k?c.setAttributeNS(k,y,F):c.setAttribute(y,F),ke(c)?(ct(c),!1):!0}catch{return tt(y,c),!1}},Fi=function(c,y){return et&&Ve(Hu,y)?!0:Jt(c)==="attributename"&&ri(y,"href")!==-1},es=function(c,y){if(Et(G.beforeSanitizeAttributes,c,null),Pn(c,y))return;let k=$(c);if(!k||ke(c))return;Q=Di(G.uponSanitizeAttribute,Q,Ee,on);let F={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:Q,forceKeepAttr:void 0},K=k.length,ie=Je(b(c));for(;K--;){let ae=k[K];if(!ae)continue;let je=ae.name,Vt=ae.namespaceURI,Nt=ae.value,It=Je(je),hn=Nt,ut=je==="value"?hn:Au(hn),mt=!1;if(F.attrName=It,F.attrValue=ut,F.keepAttr=!0,F.forceKeepAttr=void 0,Et(G.uponSanitizeAttribute,c,F),ut=F.attrValue,Mn&&(It==="id"||It==="name")&&ri(ut,rr)!==0&&(tt(je,c,ae),ut=rr+ut,mt=!0),Fi(je,ut)){tt(je,c,ae);continue}if(!F.forceKeepAttr){if(!F.keepAttr){tt(je,c,ae);continue}if(!Pt&&Ve(wa,ut)){tt(je,c,ae);continue}if(lt&&(ut=wt(ut)),!Si(ie,It,ut)){tt(je,c,ae);continue}ut=Vo(ie,It,Vt,ut),ut!==hn&&Qo(c,je,Vt,ut)&&mt&&ua(t.removed)}}Et(G.afterSanitizeAttributes,c,null),Pn(c,y)},Pr=function(c,y){Xo(c,y),es(c,y),gt(c.content)&&Ur(c.content)},Ur=function(c){let y=null,k=qt(c);for(Et(G.beforeSanitizeShadowDOM,c,null);y=k.nextNode();)if(Et(G.uponSanitizeShadowNode,y,null),Pr(y,c),m(y)===ze.element){let F=w(y);gt(F)&&($r(F),Ur(F))}lt&&_e(c),Et(G.afterSanitizeShadowDOM,c,null)},$r=function(c){let y=[{node:c,shadow:null}];for(;y.length>0;){let k=y.pop();if(k.shadow){Ur(k.shadow);continue}let F=k.node,K=m(F)===ze.element,ie=R(F);if(ie)for(let ae=ie.length-1;ae>=0;--ae)y.push({node:ie[ae],shadow:null});if(K){let ae=S?S(F):null;if(typeof ae=="string"&&Je(ae)==="template"){let je=F.content;gt(je)&&y.push({node:je,shadow:null})}}if(K){let ae=w(F);gt(ae)&&y.push({node:null,shadow:ae},{node:ae,shadow:null})}}},ts=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},k=null,F=null,K=null,ie=null;if(ln=!c,ln&&(c="<!-->"),typeof c!="string"&&!un(c)&&(c=Ou(c),typeof c!="string"))throw Bt("dirty is not a string, aborting");if(!t.isSupported)return c;Ut?(L=mn,Q=on):$t(y),xn=Yt,t.removed=[];let ae=Ft&&typeof c!="string"&&un(c),je=[],Vt=f,Nt=N;if(ae){it(c),je=En(c);let mt=b(c);if(typeof mt=="string"){let Un=Je(mt);if(!L[Un]||Ae[Un])throw Gt(c,je),Bt("root node is forbidden and cannot be sanitized in-place")}if(ke(c))throw Gt(c,je),Bt("root node is clobbered and cannot be sanitized in-place");f=ei(),N=wu()}else if(un(c)){k=Te("<!---->");let mt=k.ownerDocument;F=mt.importNode(c,!0);let Un=F.nodeType===ze.element&&P(F)===ht;Un&&mt.body&&F.nodeName==="BODY"?(mt.documentElement.replaceChild(F,mt.body),k=F):Un&&F.nodeName==="HTML"?(mt.replaceChild(F,mt.documentElement),k=F):k.appendChild(F),$r(k)}else{if(!Kt&&!lt&&!yt&&c.indexOf("<")===-1)return De(c);if(k=Te(c),!k)return Kt?null:sn?me:""}k&&Fn&&ct(k.firstChild);let It=ae?c:k,hn=null;try{ae&&(hn=Br(je),$r(c));let mt=qt(It);for(;K=mt.nextNode();)Pr(K,It);ae&&vt(c,je)}catch(mt){throw ae&&Gt(c,je),mt}finally{hn&&Lr(hn),f=Vt,N=Nt}if(ae){if(sr(c,je))throw Bt("a node selected for removal could not be safely returned; refusing to sanitize in place");return lt&&cn(c),c}if(Kt){if(lt&&cn(k),bn)for(ie=Se.call(k.ownerDocument);k.firstChild;)ie.appendChild(k.firstChild);else ie=k;return(Q.shadowroot||Q.shadowrootmode)&&(ie=be.call(r,ie,!0)),ie}lt&&_e(k);let ut=yt?k.outerHTML:k.innerHTML;return yt&&L["!doctype"]&&k.ownerDocument&&k.ownerDocument.doctype&&k.ownerDocument.doctype.name&&Ve(qu,k.ownerDocument.doctype.name)&&(ut="<!DOCTYPE "+k.ownerDocument.doctype.name+`>
`+ut),De(ut)};return t.sanitize=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},k=xn,F=L,K=Q,ie=t.removed;xn=null;try{return ts(c,y)}finally{xn=k,k&&(Ut||$t(k),L=F,Q=K,t.removed=ie)}},t.setConfig=function(){let c=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};$t(c),Ut=!0,mn=L,on=Q},t.clearConfig=function(){Yt=null,Ut=!1,mn=null,on=null,W=ve,me=""},t.isValidAttribute=function(c,y,k){Yt||$t({});let F=Je(c),K=Je(y);return typeof k=="string"&&(Fi(y,k)||!Pt&&Ve(wa,k))?!1:Si(F,K,k)},t.addHook=function(c,y){typeof y=="function"&&bt(G,c)&&Wn(G[c],y)},t.removeHook=function(c,y){if(bt(G,c)){if(y!==void 0){let k=ku(G[c],y);return k===-1?void 0:xu(G[c],k,1)[0]}return ua(G[c])}},t.removeHooks=function(c){bt(G,c)&&(G[c]=[])},t.removeAllHooks=function(){G=Ea()},t}var yi=uo(),th=Ns(Is(),1),nh=class{add(e,t,n){if(typeof arguments[0]!="string")for(let r in arguments[0])this.add(r,arguments[0][r],arguments[1]);else(Array.isArray(e)?e:[e]).forEach(function(r){this[r]=this[r]||[],t&&this[r][n?"unshift":"push"](t)},this)}run(e,t){this[e]=this[e]||[],this[e].forEach(function(n){n.call(t&&t.context?t.context:t,t)})}},rh=class{constructor(e){this.jsep=e,this.registered={}}register(...e){e.forEach(t=>{if(typeof t!="object"||!t.name||!t.init)throw new Error("Invalid JSEP plugin format");this.registered[t.name]||(t.init(this.jsep),this.registered[t.name]=t)})}},Ct=class O{static get version(){return"1.6.0"}static toString(){return"JavaScript Expression Parser (JSEP) v"+O.version}static addUnaryOp(t){return O.max_unop_len=Math.max(t.length,O.max_unop_len),O.unary_ops[t]=1,O}static addBinaryOp(t,n,r){return O.max_binop_len=Math.max(t.length,O.max_binop_len),O.binary_ops[t]=n,r?O.right_associative.add(t):O.right_associative.delete(t),O}static addIdentifierChar(t){return O.additional_identifier_chars.add(t),O}static addLiteral(t,n){return O.literals[t]=n,O}static removeUnaryOp(t){return delete O.unary_ops[t],t.length===O.max_unop_len&&(O.max_unop_len=O.getMaxKeyLen(O.unary_ops)),O}static removeAllUnaryOps(){return O.unary_ops={},O.max_unop_len=0,O}static removeIdentifierChar(t){return O.additional_identifier_chars.delete(t),O}static removeBinaryOp(t){return delete O.binary_ops[t],t.length===O.max_binop_len&&(O.max_binop_len=O.getMaxKeyLen(O.binary_ops)),O.right_associative.delete(t),O}static removeAllBinaryOps(){return O.binary_ops={},O.max_binop_len=0,O}static removeLiteral(t){return delete O.literals[t],O}static removeAllLiterals(){return O.literals={},O}get char(){return this.expr.charAt(this.index)}get code(){return this.expr.charCodeAt(this.index)}constructor(t){this.expr=t,this.index=0}static parse(t){return new O(t).parse()}static getMaxKeyLen(t){return Math.max(0,...Object.keys(t).map(n=>n.length))}static isDecimalDigit(t){return t>=48&&t<=57}static binaryPrecedence(t){return O.binary_ops[t]||0}static isIdentifierStart(t){return t>=65&&t<=90||t>=97&&t<=122||t>=128&&!O.binary_ops[String.fromCharCode(t)]||O.additional_identifier_chars.has(String.fromCharCode(t))}static isIdentifierPart(t){return O.isIdentifierStart(t)||O.isDecimalDigit(t)}throwError(t){let n=new Error(t+" at character "+this.index);throw n.index=this.index,n.description=t,n}runHook(t,n){if(O.hooks[t]){let r={context:this,node:n};return O.hooks.run(t,r),r.node}return n}searchHook(t){if(O.hooks[t]){let n={context:this};return O.hooks[t].find(function(r){return r.call(n.context,n),n.node}),n.node}}gobbleSpaces(){let t=this.code;for(;t===O.SPACE_CODE||t===O.TAB_CODE||t===O.LF_CODE||t===O.CR_CODE;)t=this.expr.charCodeAt(++this.index);this.runHook("gobble-spaces")}parse(){this.runHook("before-all");let t=this.gobbleExpressions(),n=t.length===1?t[0]:{type:O.COMPOUND,body:t};return this.runHook("after-all",n)}gobbleExpressions(t){let n=[],r,i;for(;this.index<this.expr.length;)if(r=this.code,r===O.SEMCOL_CODE||r===O.COMMA_CODE)this.index++;else if(i=this.gobbleExpression())n.push(i);else if(this.index<this.expr.length){if(r===t)break;this.throwError('Unexpected "'+this.char+'"')}return n}gobbleExpression(){let t=this.searchHook("gobble-expression")||this.gobbleBinaryExpression();return this.gobbleSpaces(),this.runHook("after-expression",t)}gobbleBinaryOp(){this.gobbleSpaces();let t=this.expr.substr(this.index,O.max_binop_len),n=t.length;for(;n>0;){if(O.binary_ops.hasOwnProperty(t)&&(!O.isIdentifierStart(this.code)||this.index+t.length<this.expr.length&&!O.isIdentifierPart(this.expr.charCodeAt(this.index+t.length))))return this.index+=n,t;t=t.substr(0,--n)}return!1}gobbleBinaryExpression(){let t,n,r,i,a,l,o,s,u;if(l=this.gobbleToken(),!l||(n=this.gobbleBinaryOp(),!n))return l;for(a={value:n,prec:O.binaryPrecedence(n),right_a:O.right_associative.has(n)},o=this.gobbleToken(),o||this.throwError("Expected expression after "+n),i=[l,a,o];n=this.gobbleBinaryOp();){if(r=O.binaryPrecedence(n),r===0){this.index-=n.length;break}a={value:n,prec:r,right_a:O.right_associative.has(n)},u=n;let h=d=>a.right_a&&d.right_a?r>d.prec:r<=d.prec;for(;i.length>2&&h(i[i.length-2]);)o=i.pop(),n=i.pop().value,l=i.pop(),t={type:O.BINARY_EXP,operator:n,left:l,right:o},i.push(t);t=this.gobbleToken(),t||this.throwError("Expected expression after "+u),i.push(a,t)}for(s=i.length-1,t=i[s];s>1;)t={type:O.BINARY_EXP,operator:i[s-1].value,left:i[s-2],right:t},s-=2;return t}gobbleToken(){let t,n,r,i;if(this.gobbleSpaces(),i=this.searchHook("gobble-token"),i)return this.runHook("after-token",i);if(t=this.code,O.isDecimalDigit(t)||t===O.PERIOD_CODE)return this.gobbleNumericLiteral();if(t===O.SQUOTE_CODE||t===O.DQUOTE_CODE)i=this.gobbleStringLiteral();else if(t===O.OBRACK_CODE)i=this.gobbleArray();else{for(n=this.expr.substr(this.index,O.max_unop_len),r=n.length;r>0;){if(O.unary_ops.hasOwnProperty(n)&&(!O.isIdentifierStart(this.code)||this.index+n.length<this.expr.length&&!O.isIdentifierPart(this.expr.charCodeAt(this.index+n.length)))){this.index+=r;let a=this.gobbleToken();return a||this.throwError("missing unaryOp argument"),this.runHook("after-token",{type:O.UNARY_EXP,operator:n,argument:a,prefix:!0})}n=n.substr(0,--r)}O.isIdentifierStart(t)?(i=this.gobbleIdentifier(),O.literals.hasOwnProperty(i.name)?i={type:O.LITERAL,value:O.literals[i.name],raw:i.name}:i.name===O.this_str&&(i={type:O.THIS_EXP})):t===O.OPAREN_CODE&&(i=this.gobbleGroup())}return i?(i=this.gobbleTokenProperty(i),this.runHook("after-token",i)):this.runHook("after-token",!1)}gobbleTokenProperty(t){this.gobbleSpaces();let n=this.code;for(;n===O.PERIOD_CODE||n===O.OBRACK_CODE||n===O.OPAREN_CODE||n===O.QUMARK_CODE;){let r;if(n===O.QUMARK_CODE){if(this.expr.charCodeAt(this.index+1)!==O.PERIOD_CODE)break;r=!0,this.index+=2,this.gobbleSpaces(),n=this.code}this.index++,n===O.OBRACK_CODE?(t={type:O.MEMBER_EXP,computed:!0,object:t,property:this.gobbleExpression()},t.property||this.throwError('Unexpected "'+this.char+'"'),this.gobbleSpaces(),n=this.code,n!==O.CBRACK_CODE&&this.throwError("Unclosed ["),this.index++):n===O.OPAREN_CODE?t={type:O.CALL_EXP,arguments:this.gobbleArguments(O.CPAREN_CODE),callee:t}:(n===O.PERIOD_CODE||r)&&(r&&this.index--,this.gobbleSpaces(),t={type:O.MEMBER_EXP,computed:!1,object:t,property:this.gobbleIdentifier()}),r&&(t.optional=!0),this.gobbleSpaces(),n=this.code}return t}gobbleNumericLiteral(){let t="",n,r;for(;O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(this.code===O.PERIOD_CODE)for(t+=this.expr.charAt(this.index++);O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(n=this.char,n==="e"||n==="E"){for(t+=this.expr.charAt(this.index++),n=this.char,(n==="+"||n==="-")&&(t+=this.expr.charAt(this.index++));O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);O.isDecimalDigit(this.expr.charCodeAt(this.index-1))||this.throwError("Expected exponent ("+t+this.char+")")}return r=this.code,O.isIdentifierStart(r)?this.throwError("Variable names cannot start with a number ("+t+this.char+")"):(r===O.PERIOD_CODE||t.length===1&&t.charCodeAt(0)===O.PERIOD_CODE)&&this.throwError("Unexpected period"),{type:O.LITERAL,value:parseFloat(t),raw:t}}gobbleStringLiteral(){let t="",n=this.index,r=this.expr.charAt(this.index++),i=!1;for(;this.index<this.expr.length;){let a=this.expr.charAt(this.index++);if(a===r){i=!0;break}else if(a==="\\")switch(a=this.expr.charAt(this.index++),a){case"n":t+=`
`;break;case"r":t+="\r";break;case"t":t+="	";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;default:t+=a}else t+=a}return i||this.throwError('Unclosed quote after "'+t+'"'),{type:O.LITERAL,value:t,raw:this.expr.substring(n,this.index)}}gobbleIdentifier(){let t=this.code,n=this.index;for(O.isIdentifierStart(t)?this.index++:this.throwError("Unexpected "+this.char);this.index<this.expr.length&&(t=this.code,O.isIdentifierPart(t));)this.index++;return{type:O.IDENTIFIER,name:this.expr.slice(n,this.index)}}gobbleArguments(t){let n=[],r=!1,i=0;for(;this.index<this.expr.length;){this.gobbleSpaces();let a=this.code;if(a===t){r=!0,this.index++,t===O.CPAREN_CODE&&i&&i>=n.length&&this.throwError("Unexpected token "+String.fromCharCode(t));break}else if(a===O.COMMA_CODE){if(this.index++,i++,i!==n.length){if(t===O.CPAREN_CODE)this.throwError("Unexpected token ,");else if(t===O.CBRACK_CODE)for(let l=n.length;l<i;l++)n.push(null)}}else if(n.length!==i&&i!==0)this.throwError("Expected comma");else{let l=this.gobbleExpression();(!l||l.type===O.COMPOUND)&&this.throwError("Expected comma"),n.push(l)}}return r||this.throwError("Expected "+String.fromCharCode(t)),n}gobbleGroup(){this.index++;let t=this.gobbleExpressions(O.CPAREN_CODE);if(this.code===O.CPAREN_CODE)return this.index++,t.length===1?t[0]:t.length?{type:O.SEQUENCE_EXP,expressions:t}:!1;this.throwError("Unclosed (")}gobbleArray(){return this.index++,{type:O.ARRAY_EXP,elements:this.gobbleArguments(O.CBRACK_CODE)}}},ih=new nh;Object.assign(Ct,{hooks:ih,plugins:new rh(Ct),COMPOUND:"Compound",SEQUENCE_EXP:"SequenceExpression",IDENTIFIER:"Identifier",MEMBER_EXP:"MemberExpression",LITERAL:"Literal",THIS_EXP:"ThisExpression",CALL_EXP:"CallExpression",UNARY_EXP:"UnaryExpression",BINARY_EXP:"BinaryExpression",ARRAY_EXP:"ArrayExpression",TAB_CODE:9,LF_CODE:10,CR_CODE:13,SPACE_CODE:32,PERIOD_CODE:46,COMMA_CODE:44,SQUOTE_CODE:39,DQUOTE_CODE:34,OPAREN_CODE:40,CPAREN_CODE:41,OBRACK_CODE:91,CBRACK_CODE:93,QUMARK_CODE:63,SEMCOL_CODE:59,COLON_CODE:58,unary_ops:{"-":1,"!":1,"~":1,"+":1},binary_ops:{"||":1,"??":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"===":6,"!==":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,">>>":8,"+":9,"-":9,"*":10,"/":10,"%":10,"**":11},right_associative:new Set(["**"]),additional_identifier_chars:new Set(["$","_"]),literals:{true:!0,false:!1,null:null},this_str:"this"});Ct.max_unop_len=Ct.getMaxKeyLen(Ct.unary_ops);Ct.max_binop_len=Ct.getMaxKeyLen(Ct.binary_ops);var fn=e=>new Ct(e).parse(),ah=Object.getOwnPropertyNames(class{});Object.getOwnPropertyNames(Ct).filter(e=>!ah.includes(e)&&fn[e]===void 0).forEach(e=>{fn[e]=Ct[e]});fn.Jsep=Ct;var oh="ConditionalExpression",sh={name:"ternary",init(e){e.hooks.add("after-expression",function(t){if(t.node&&this.code===e.QUMARK_CODE){this.index++;let n=t.node,r=this.gobbleExpression();if(r||this.throwError("Expected expression"),this.gobbleSpaces(),this.code===e.COLON_CODE){this.index++;let i=this.gobbleExpression();if(i||this.throwError("Expected expression"),t.node={type:oh,test:n,consequent:r,alternate:i},n.operator&&e.binary_ops[n.operator]<=.9){let a=n;for(;a.right.operator&&e.binary_ops[a.right.operator]<=.9;)a=a.right;t.node.test=a.right,a.right=t.node,t.node=n}}else this.throwError("Expected :")}})}};fn.plugins.register(sh);var an=new ru({html:!1,breaks:!1,linkify:!1,typographer:!1,maxNesting:20}).use(du);an.inline.ruler.before("escape","kmd_math",(e,t)=>{let n=e.pos;if(e.src[n]!=="$"||/\s/.test(e.src[n+1]??" "))return!1;let r=e.src[n+1]==="$",i=r?"$$":"$",a=e.src.indexOf(i,n+i.length);if(a<n+i.length+1||a-n>4096||e.src[a-1]==="\\")return!1;if(!t){let l=e.push("kmd_math","",0);l.content=e.src.slice(n+i.length,a),l.meta={display:r}}return e.pos=a+i.length,!0});an.renderer.rules.kmd_math=(e,t)=>'<span class="ks-math-inline" data-display="'+(e[t].meta.display?"1":"0")+'">'+an.utils.escapeHtml(e[t].content)+"</span>";function ho(e){let t=yi.sanitize(e,{RETURN_DOM:!0,ALLOWED_TAGS:["p","br","h1","h2","h3","h4","h5","h6","strong","b","em","i","li","ol","ul","blockquote","pre","code","a","table","tr","td","th","thead","tbody","section","article"],ALLOWED_ATTR:["href"]});function n(r){if(r.nodeType===3)return r.textContent;let i=[...r.childNodes].map(n).join("");switch(r.localName){case"br":return`
`;case"p":case"section":case"article":return`

`+i+`

`;case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return`

`+"#".repeat(Number(r.localName[1]))+" "+i+`

`;case"strong":case"b":return"**"+i+"**";case"em":case"i":return"*"+i+"*";case"li":return`
`+(r.parentElement?.localName==="ol"?"1. ":"- ")+i;case"blockquote":return`
> `+i.trim().replace(/\n/g,`
> `)+`
`;case"a":return/^https?:\/\//i.test(r.getAttribute("href")??"")?"["+i+"]("+encodeURI(r.href).replace(/[()]/g,encodeURIComponent)+")":i;case"pre":{let a="~".repeat(Math.max(3,...(i.match(/~+/g)??[]).map(l=>l.length+1)));return`
`+a+`
`+i+`
`+a+`
`}case"tr":return[...r.children].map(a=>a.textContent).join(" | ")+`
`;default:return i}}return n(t).replace(/\n{3,}/g,`

`).trim()}var Ar=th.default;var lh=new TextEncoder,ki=e=>lh.encode(e).byteLength,ch=new Set(["image/png","image/jpeg","image/webp","image/svg+xml"]);function po(e,t){let{exchangeAssets:n,...r}=e,i=(s,u,h="error")=>t.push({path:s,message:u,severity:h});if(ki(JSON.stringify(r))>1024*1024&&i("document","\u6587\u7AE0\u5185\u5BB9\u8D85\u8FC7 1 MiB\uFF0C\u8BF7\u62C6\u5206\u6216\u5355\u72EC\u4E0A\u4F20\u56FE\u7247"),e.minRendererVersion!==void 0&&(!Number.isInteger(e.minRendererVersion)||e.minRendererVersion<1)&&i("minRendererVersion","\u6700\u4F4E\u9605\u8BFB\u5668\u7248\u672C\u987B\u4E3A\u6B63\u6574\u6570"),e.minRendererVersion>1&&i("minRendererVersion","\u5F53\u524D\u9605\u8BFB\u5668\u5C06\u663E\u793A\u964D\u7EA7\u5185\u5BB9","warning"),n===void 0)return;if(!Array.isArray(n)||n.length>64){i("exchangeAssets","\u4EA4\u6362\u56FE\u7247\u6700\u591A 64 \u9879");return}let a=new Set(Array.isArray(e.assets)?e.assets.map(s=>typeof s=="string"?s:s?.id):[]),l=new Set,o=0;n.forEach((s,u)=>{let h="exchangeAssets["+u+"]";if(!s||typeof s!="object"){i(h,"\u56FE\u7247\u6761\u76EE\u9700\u8981\u5BF9\u8C61");return}if((typeof s.id!="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(s.id)||l.has(s.id)||!a.has(s.id))&&i(h+".id","\u56FE\u7247 ID \u91CD\u590D\u3001\u65E0\u6548\u6216\u672A\u767B\u8BB0"),l.add(s.id),(typeof s.name!="string"||!s.name.trim()||s.name.length>140)&&i(h+".name","\u8BF7\u63D0\u4F9B 1\u2013140 \u5B57\u7B26\u7684\u6587\u4EF6\u540D"),ch.has(s.mime)||i(h+".mime","\u4EC5\u5141\u8BB8 PNG\u3001JPEG\u3001WebP \u548C SVG \u56FE\u7247"),typeof s.data!="string"||!s.data.length||s.data.length>3*1024*1024||s.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(s.data)){i(h+".data","\u56FE\u7247\u987B\u4E3A\u6709\u6548\u7684 Base64\uFF0C\u6700\u957F 3 MiB");return}o+=s.data.length/4*3-(s.data.endsWith("==")?2:s.data.endsWith("=")?1:0)}),o>2250*1024&&i("exchangeAssets","\u56FE\u7247\u4EA4\u6362\u5305\u8D85\u8FC7 2250 KiB\uFF0C\u8BF7\u538B\u7F29\u6216\u5355\u72EC\u4E0A\u4F20")}var bo=()=>globalThis.crypto?.randomUUID?.()??"k-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12),uh=e=>JSON.parse(JSON.stringify(e));function hh(){let e=new Date().toISOString();return{protocolVersion:1,id:bo(),title:"",summary:"",cover:"",author:"",category:"",tags:[],collection:"",blocks:[],assets:[],metadata:{},references:[],releaseVersion:0,createdAt:e,updatedAt:e,minRendererVersion:1}}function nr(e="markdown"){let t=Object.hasOwn(Cn,e)?Cn[e]:null;return{id:bo(),type:e,version:1,props:uh(t?.defaults??{}),layout:{},theme:{},alt:"",fallback:"",assets:[]}}var go=new Set(["markdown","svg","mermaid","math","code","sandbox"]),Wt=e=>e!==null&&typeof e=="object"&&!Array.isArray(e);function xi(e,t,n,r){if(!e)return;let i=Array.isArray(t)?"array":t===null?"null":typeof t,a=[e.type].flat();if(e.type&&!a.includes(i)&&!(a.includes("integer")&&Number.isInteger(t))){r(n,"\u7C7B\u578B\u5E94\u4E3A "+a.join("/"));return}if(e.enum&&!e.enum.includes(t)&&r(n,"\u5141\u8BB8\u503C\uFF1A"+e.enum.join(" / ")),i==="string"&&(t.length>(e.maxLength??1e5)||e.pattern&&!new RegExp(e.pattern).test(t))&&r(n,"\u6587\u5B57\u957F\u5EA6\u6216\u683C\u5F0F\u4E0D\u7B26\u5408\u8981\u6C42"),i==="number"&&(!Number.isFinite(t)||t<(e.minimum??-1/0))&&r(n,"\u6570\u503C\u8D85\u51FA\u8303\u56F4"),i==="array"){if(t.length>(e.maxItems??2048)){r(n,"\u9879\u76EE\u6570\u91CF\u8D85\u9650");return}t.forEach((l,o)=>xi(e.items,l,n+"["+o+"]",r))}if(i==="object"){for(let l of e.required??[])Object.hasOwn(t,l)||r(n+"."+l,"\u7F3A\u5C11\u5B57\u6BB5");for(let[l,o]of Object.entries(t)){let s=Object.hasOwn(e.properties??{},l)?e.properties[l]:e.additionalProperties;s&&typeof s=="object"&&xi(s,o,n+"."+l,r)}}}function mo(e,t){po(e,t);let n=new Set,r=0;function i(a,l,o){if(o>8||!Array.isArray(a)||a.length>512){t.push({path:l,message:"\u5185\u5BB9\u5757\u6DF1\u5EA6\u6216\u6570\u91CF\u8D85\u9650",severity:"error"});return}a.forEach((s,u)=>{let h=l+"["+u+"]",d=(_,g,p="error")=>t.push({path:_,message:g,severity:p,blockId:s?.id});if(++r>512){r===513&&d(h,"\u6587\u7AE0\u6700\u591A 512 \u4E2A\u5185\u5BB9\u5757");return}if(!Wt(s)||typeof s.type!="string"||!Wt(s.props)){d(h,"\u9700\u8981 type \u548C props \u5BF9\u8C61");return}if((typeof s.id!="string"||!s.id||n.has(s.id))&&d(h+".id","\u5185\u5BB9\u5757\u6807\u8BC6\u7F3A\u5931\u6216\u91CD\u590D"),n.add(s.id),!Object.hasOwn(Cn,s.type)||s.version!==1){d(h,"\u5F53\u524D\u9605\u8BFB\u5668\u4F7F\u7528\u8BE5\u7EC4\u4EF6\u7684\u964D\u7EA7\u8BF4\u660E","warning");return}xi(Cn[s.type].schema,s.props,h+".props",d),s.type==="mermaid"&&!dh(s.props.source)&&d(h+".props.source","\u4E0D\u5141\u8BB8\u56FE\u8868\u914D\u7F6E\u3001\u5916\u90E8\u94FE\u63A5\u6216\u4EA4\u4E92\u6307\u4EE4"),["tabs","comparison","collapse","columns","cards","callout"].includes(s.type)&&Array.isArray(s.props.items)&&s.props.items.forEach((_,g)=>i(_?.blocks,h+".props.items["+g+"].blocks",o+1))})}i(e.blocks,"blocks",0)}function dh(e){return typeof e=="string"&&e.length<=2e4&&e.split(`
`).length<=350&&!/(?:%%\s*\{|^\s*---|^\s*(?:click|linkStyle\b.*url\s*\()|https?:\/\/|javascript\s*:|<\s*(?:iframe|img|script|style|a)\b|@\{\s*img\s*:)/im.test(e)}function ph(e){let t=/^\s*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\1\s*$/.exec(e);if(!t)return null;let n=t[2].trim().split(/\s+/)[0].toLowerCase();return["json","kmd","markdown","md"].includes(n)||!n&&t[3].trimStart().startsWith("{")?t[3]:null}function _o(e,t=""){let n=String(e??"").replace(/^\uFEFF/,""),r=ph(n)??n,i=r.trim(),a=hh(),l=[],o=(h,d=1,_="source",g="error")=>l.push({line:d,path:_,message:h,severity:g}),s=(h,d)=>{let _=nr(h);return _.props=d,a.blocks.push(_),_};function u(h,d,_,g=!1){try{let p=JSON.parse(d);if(!Wt(p))throw Error("\u9700\u8981 JSON \u5BF9\u8C61");if(g){if(!Wt(p.props)||!p.type)throw Error("\u9700\u8981\u7EC4\u4EF6\u7C7B\u578B\u548C props");a.blocks.push(p)}else s(h,p)}catch(p){o(p.message+"\uFF1B\u6E90\u6587\u672C\u5DF2\u4FDD\u7559",_,h),s("code",{language:"json",source:d})}}try{if(r.length>4194304||ki(r)>4194304)throw Error("\u8F93\u5165\u6587\u4EF6\u6700\u591A 4 MiB");if(/\.json$/i.test(t)||i.startsWith("{")){let h=JSON.parse(i);if(Array.isArray(h.blocks))a={...a,...h},(!Object.hasOwn(h,"protocolVersion")||h.protocolVersion===0)&&(a.protocolVersion=1,a.blocks=h.blocks.map(d=>({...nr(d.type??"markdown"),...d,props:d.props??{source:d.source??d.text??""}})),o("\u5DF2\u5C06\u65E7\u7248\u5185\u5BB9\u8FC1\u79FB\u81F3 KMD 1",1,"protocolVersion","warning"));else if(h.type&&Wt(h.props))a.blocks.push({...nr(h.type),...h});else if(Array.isArray(h.columns)&&Array.isArray(h.rows))s("data-table",h);else if(Array.isArray(h.series))s("chart",h);else throw Error("JSON \u9700\u5305\u542B blocks\u3001\u7EC4\u4EF6 props\u3001\u56FE\u8868 series \u6216\u6570\u636E\u8868\u5217\u548C\u884C")}else if(/\.svg$/i.test(t)||/^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(i))s("svg",{source:i});else if(/\.csv$/i.test(t)){let h=Ar.parse(i,{skipEmptyLines:!0});h.errors.length&&o(h.errors[0].message,(h.errors[0].row??0)+1),s("data-table",{columns:h.data[0]??[],rows:h.data.slice(1)})}else if(/\.html?$/i.test(t)||/^(?:<!doctype\b|<html\b|<article\b|<p[\s>])/i.test(i))s("markdown",{source:ho(i)});else if(/^(?:flowchart|sequenceDiagram|graph\s|stateDiagram|classDiagram|erDiagram|mindmap|gantt|architecture-beta)\b/.test(i))s("mermaid",{source:i});else{let h=r.split(/\r?\n/),d=an.parse(r,{}),_=0,g=new Map,p=null,M=x=>{let R=h.slice(_,x).join(`
`).trim();if(R){let D=s("markdown",{source:R});g.set(D.id,_+1)}};for(let x of d){if(x.type!=="fence"||x.level!==0)continue;let R=x.info.trim(),D=R.startsWith("kmd:")?R.slice(4):R;if(!Object.hasOwn(Cn,D)&&!["kmd-document","kmd-block","kmd-header"].includes(R)&&!R.startsWith("kmd:"))continue;M(x.map[0]);let w=x.map[0]+1,C=x.content.replace(/\n$/,"");if(R==="kmd-document"){let v=JSON.parse(C);if(!Wt(v)||Object.hasOwn(v,"blocks"))throw Error("\u6587\u6863\u5934\u683C\u5F0F\u9519\u8BEF");a={...a,...v,blocks:a.blocks}}else if(R==="kmd-header")try{let v=JSON.parse(C);if(!Wt(v)||typeof v.type!="string"||!Wt(v.props))throw Error("\u7EC4\u4EF6\u5934\u9700\u542B type \u548C props");p&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",p.line,"kmd-header"),p={block:v,line:w}}catch(v){o(v.message,w+1,"kmd-header"),s("code",{language:"json",source:C})}else if(p&&R==="kmd:"+p.block.type){let v=p.block;p=null;try{let S=go.has(D)?{...v.props,source:C}:JSON.parse(C);if(!Wt(S))throw Error("\u9700\u8981 JSON \u53C2\u6570");a.blocks.push({...v,props:S})}catch(S){o(S.message,w+1,D),s("code",{language:"json",source:C})}}else R==="kmd-block"?u(D,C,w+1,!0):go.has(D)?s(D,{source:C}):u(D,C,w+1);a.blocks.length&&g.set(a.blocks.at(-1).id,w),_=x.map[1]}if(M(h.length),p&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",p.line,"kmd-header"),!a.title){let x=d.findIndex(R=>R.type==="heading_open"&&R.tag==="h1");x>=0&&(a.title=d[x+1].content)}return mo(a,l),l.forEach(x=>{!x.line&&g.has(x.blockId)&&(x.line=g.get(x.blockId))}),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning"),{document:a,issues:l}}mo(a,l),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning")}catch(h){o(h.message),!a.blocks.length&&r.length<=1048576&&s("code",{language:"text",source:r})}return{document:a,issues:l}}var vi="http://www.w3.org/2000/svg";function H(e,t,n){let r=document.createElement(e);return t!==void 0&&(r.textContent=String(t)),n&&(r.className=n),r}function _t(e,t={}){let n=document.createElementNS(vi,e);for(let[r,i]of Object.entries(t))i!==void 0&&n.setAttribute(r,String(i));return n}function We(e,t){let n=H("button",e);return n.type="button",n.addEventListener("click",t),n}var yo=new WeakMap;function Rr(e,t,n){return document.createComment("offline")}function Dr(e,t,n){let r=URL.createObjectURL(e instanceof Blob?e:new Blob([e],{type:n})),i=H("a");i.href=r,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}var fh=e=>new XMLSerializer().serializeToString(e);function xo(e,t){let n=t.layout||{},r=t.theme||{};["reading","full"].includes(n.width)&&(e.dataset.width=n.width),["start","center","end"].includes(n.align)&&(e.dataset.align=n.align),["compact","normal","spacious"].includes(n.spacing)&&(e.dataset.spacing=n.spacing),["text","accent","muted","danger"].includes(r.diagramInk)&&(e.dataset.ink=r.diagramInk),r.diagramBackground==="surface"&&(e.dataset.diagramBackground="surface")}var gh=new Set("svg g defs title desc path rect circle ellipse line polyline polygon text tspan marker linearGradient radialGradient stop clipPath".split(" ")),mh=new Set("viewBox width height x y x1 y1 x2 y2 cx cy r rx ry fx fy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color font-size font-family font-weight text-anchor dominant-baseline dx dy offset stop-color stop-opacity gradientUnits gradientTransform markerWidth markerHeight refX refY orient marker-start marker-end marker-mid clip-path preserveAspectRatio id".split(" ")),bh=new Set(["fill","stroke","color","stop-color"]),_h=new Set(["marker-start","marker-end","marker-mid","clip-path"]),ko=/^url\(#[A-Za-z_][\w.-]{0,63}\)$/;function Zt(e,t="currentColor"){return typeof e=="string"&&/^(?:#[0-9a-f]{3,8}|[a-z]{1,24}|(?:rgb|hsl)a?\([0-9., %+-]{1,70}\))$/i.test(e)?e:t}function wi(e){if(typeof e!="string"||e.length>65536||/<!DOCTYPE|<!ENTITY/i.test(e))throw Error("SVG \u8FC7\u5927\u6216\u6587\u6863\u58F0\u660E\u4E0D\u53D7\u652F\u6301");let t=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(t.localName!=="svg"||t.namespaceURI&&t.namespaceURI!==vi)throw Error("SVG XML \u683C\u5F0F\u9519\u8BEF");let n=0;function r(a,l){if(++n>1e3||l>24)throw Error("SVG \u56FE\u5143\u6570\u91CF\u6216\u5D4C\u5957\u8D85\u9650");if(a.nodeType===3)return document.createTextNode(a.textContent);if(a.nodeType!==1||!gh.has(a.localName)||a.namespaceURI&&a.namespaceURI!==vi)return null;let o=_t(a.localName);for(let s of a.attributes){let u=s.name,h=s.value.trim();if(!(!mh.has(u)||h.length>(u==="d"||u==="points"?12e3:256))){if(bh.has(u)){(Zt(h,"")||ko.test(h))&&o.setAttribute(u,h);continue}if(_h.has(u)){ko.test(h)&&o.setAttribute(u,h);continue}if(u==="id"){/^[A-Za-z_][\w.-]{0,63}$/.test(h)&&o.setAttribute(u,h);continue}!/^[\w .,()%+\-]*$/.test(h)||/url|expression|var\(/i.test(h)||o.setAttribute(u,h)}}for(let s of a.childNodes){let u=r(s,l+1);u&&o.append(u)}return o}let i=r(t,0);if(!i.hasAttribute("viewBox")){let a=parseFloat(i.getAttribute("width")),l=parseFloat(i.getAttribute("height"));i.setAttribute("viewBox","0 0 "+(a>0?Math.min(8192,a):640)+" "+(l>0?Math.min(8192,l):360))}return i}function yh(e,t){let n=H("img");return n.alt=t||"\u77E5\u8BC6\u56FE\u5F62",n.loading="lazy",n.decoding="async",n.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(e),n}async function kh(e){let t=yh(e,"");t.loading="eager",await t.decode();let n=Math.min(2,4096/Math.max(t.naturalWidth,t.naturalHeight,1)),r=H("canvas");r.width=Math.max(1,Math.round(t.naturalWidth*n)),r.height=Math.max(1,Math.round(t.naturalHeight*n)),r.getContext("2d").drawImage(t,0,0,r.width,r.height),r.toBlob(i=>{i&&Dr(i,"\u77E5\u8BC6\u56FE\u5F62.png")})}function Ei(e,t,n,{sanitized:r=!1}={}){let i=r?null:wi(t),a=H("div",void 0,"ks-figure"),l=H("div",void 0,"ks-pan"),o=H("img");o.alt=n||"\u77E5\u8BC6\u56FE\u5F62",o.loading="lazy",o.decoding="async";let s;function u(){if(r)s=t;else{let p=i.cloneNode(!0),M=getComputedStyle(e),x=Zt(M.getPropertyValue("--ks-diagram-ink").trim(),Zt(M.color,"#29342f"));if(p.hasAttribute("color")||p.setAttribute("color",x),p.hasAttribute("fill")||p.setAttribute("fill","currentColor"),e.closest('[data-diagram-background="surface"]')){let R=p.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number);if(R.length===4&&R.every(Number.isFinite)){let[D,w,C,v]=R;p.prepend(_t("rect",{x:D,y:w,width:C,height:v,fill:Zt(M.getPropertyValue("--surface").trim(),"white")}))}}s=fh(p)}o.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}r||(o.className="ks-themed-diagram",o.addEventListener("ks-theme",u)),u();let h=H("div",void 0,"ks-figure-tools"),d=1;function _(p){d=Math.max(.5,Math.min(d*p,4)),o.style.width=100*d+"%"}h.append(We("\u2212",()=>_(.8)),We("\uFF0B",()=>_(1.25)),We("\u5168\u5C4F",()=>{document.fullscreenElement?document.exitFullscreen():a.requestFullscreen?.().catch(()=>{})}),Rr(e,"SVG",()=>Dr(s,"\u77E5\u8BC6\u56FE\u5F62.svg","image/svg+xml")),Rr(e,"PNG",()=>kh(s))),h.children[0].setAttribute("aria-label","\u7F29\u5C0F\u56FE\u5F62"),h.children[1].setAttribute("aria-label","\u653E\u5927\u56FE\u5F62");let g=H("output");l.append(o),a.append(l,h,g),e.append(a)}function vo(e){return yi.sanitize(e,{RETURN_DOM_FRAGMENT:!0,ALLOWED_TAGS:["p","h1","h2","h3","h4","h5","h6","strong","em","s","blockquote","hr","ul","ol","li","table","thead","tbody","tr","th","td","pre","code","a","sup","br","span","section","img"],ALLOWED_ATTR:["href","class","alt","title","id","data-display","start"],ADD_DATA_URI_TAGS:[],ALLOW_DATA_ATTR:!1,SANITIZE_NAMED_PROPS:!0})}async function Ai(e,t){throw Error("\u79BB\u7EBF\u73AF\u5883\u4E0D\u52A0\u8F7D\u5916\u90E8\u811A\u672C")}var Cr=new Map;function wo(){let e=[];return{closed:!1,add(t){this.closed?t():e.push(t)},close(){this.closed=!0,e.reverse().forEach(t=>{try{t()}catch{}})}}}fn.addBinaryOp("^",11,!0);var Eo={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,sqrt:Math.sqrt,abs:Math.abs,min:Math.min,max:Math.max,round:Math.round,floor:Math.floor,ceil:Math.ceil,exp:Math.exp,log:Math.log,pow:Math.pow},Ao={"+":(e,t)=>e+t,"-":(e,t)=>e-t,"*":(e,t)=>e*t,"/":(e,t)=>e/t,"%":(e,t)=>e%t,"^":(e,t)=>e**t,"**":(e,t)=>e**t,"<":(e,t)=>e<t,">":(e,t)=>e>t,"<=":(e,t)=>e<=t,">=":(e,t)=>e>=t,"==":(e,t)=>e===t,"!=":(e,t)=>e!==t,"===":(e,t)=>e===t,"!==":(e,t)=>e!==t},Co={"-":e=>-e,"+":e=>+e,"!":e=>!e};function Ro(e){if(typeof e=="number"||typeof e=="boolean")return()=>e;if(typeof e!="string"||e.length>512)throw Error("\u8868\u8FBE\u5F0F\u6700\u591A 512 \u5B57\u7B26");let t=0;function n(r,i){if(i>24||++t>128)throw Error("\u8868\u8FBE\u5F0F\u8FC7\u4E8E\u590D\u6742");let a=l=>n(l,i+1);switch(r.type){case"Literal":if(typeof r.value=="object")break;return()=>r.value;case"Identifier":return l=>{if(Object.hasOwn(l,r.name))return l[r.name];if(r.name==="pi")return Math.PI;if(r.name==="e")return Math.E;throw Error("\u672A\u5B9A\u4E49\u53C2\u6570 "+r.name)};case"UnaryExpression":{if(!Object.hasOwn(Co,r.operator))break;let l=a(r.argument);return o=>Co[r.operator](l(o))}case"BinaryExpression":{let l=a(r.left),o=a(r.right);if(r.operator==="&&")return s=>l(s)&&o(s);if(r.operator==="||")return s=>l(s)||o(s);if(!Object.hasOwn(Ao,r.operator))break;return s=>{let u=Ao[r.operator](l(s),o(s));if(typeof u=="string"&&u.length>2048)throw Error("\u8868\u8FBE\u5F0F\u7ED3\u679C\u8FC7\u957F");return u}}case"ConditionalExpression":{let l=a(r.test),o=a(r.consequent),s=a(r.alternate);return u=>l(u)?o(u):s(u)}case"CallExpression":{if(r.callee.type!=="Identifier"||!Object.hasOwn(Eo,r.callee.name)||r.arguments.length>8)break;let l=r.arguments.map(a);return o=>Eo[r.callee.name](...l.map(s=>s(o)))}}throw Error("\u4E0D\u652F\u6301\u7684\u8868\u8FBE\u5F0F\u8FD0\u7B97")}return n(fn(e),0)}function Do(e,t){let n=H("div",void 0,"ks-toolbar"),r=H("input");r.type="search",r.placeholder="\u7B5B\u9009\u6570\u636E",r.setAttribute("aria-label","\u7B5B\u9009\u6570\u636E");let i=H("div",void 0,"ks-table-wrap"),a=H("table"),l=a.createTHead().insertRow(),o=a.createTBody(),s=-1,u=!0,h=[],d=0,_=t.columns.slice(0,64),g=t.rows.slice(0,2e3),p=H("div",void 0,"ks-toolbar"),M=H("output"),x=We("\u4E0A\u4E00\u9875",()=>{d--,D()}),R=We("\u4E0B\u4E00\u9875",()=>{d++,D()});p.append(x,M,R);function D(){let C=Math.max(1,Math.ceil(h.length/50));d=Math.max(0,Math.min(C-1,d)),x.disabled=!d,R.disabled=d>=C-1,M.textContent=d+1+" / "+C+" \xB7 "+h.length+" \u884C",p.hidden=C===1,o.replaceChildren();for(let v of h.slice(d*50,d*50+50)){let S=o.insertRow();for(let I=0;I<_.length;I++)S.append(H("td",v[I]??""))}}function w(){let C=r.value.trim().toLowerCase();h=g.filter(v=>v.some(S=>String(S).toLowerCase().includes(C))),s>=0&&h.sort((v,S)=>String(v[s]??"").localeCompare(String(S[s]??""),"zh",{numeric:!0})*(u?1:-1)),d=0,D()}return _.forEach((C,v)=>{let S=H("th");S.scope="col",S.append(We(C,()=>{u=s===v?!u:!0,s=v;for(let I of l.cells)I.removeAttribute("aria-sort");S.setAttribute("aria-sort",u?"ascending":"descending"),w()})),l.append(S)}),r.oninput=w,n.append(r,Rr(e,"\u4E0B\u8F7D CSV",()=>Dr("\uFEFF"+Ar.unparse([_,...h],{escapeFormulae:!0}),"\u6570\u636E.csv","text/csv;charset=utf-8"))),i.append(a),e.append(n,i,p),t.source&&e.append(H("small",t.source)),w(),{setRows(C){g=C.slice(0,2e3),w()}}}var Ci=e=>Number.isFinite(Number(e))?Number(e):null,xh=e=>e.slice(0,2e3).map(t=>Array.isArray(t)?t.slice(0,6).map(Ci):Ci(t));function So(e,t){let n=getComputedStyle(t),r=n.color,i=(e.labels??[]).slice(0,512).map(String),a={animation:!1,textStyle:{color:r,fontFamily:n.fontFamily},aria:{enabled:!0},tooltip:{trigger:"item",renderMode:"richText"},legend:{type:"scroll",top:0,textStyle:{color:r}},grid:{left:48,right:20,top:50,bottom:58,containLabel:!0},series:[]},l={type:"category",data:i,name:e.xLabel??"",axisLabel:{color:r}},o={type:"value",name:e.yLabel??"",axisLabel:{color:r}},s=e.series.slice(0,32).map(h=>({name:String(h.name),values:xh(h.values)})),u=(e.links??[]).slice(0,512).map(h=>({source:String(h.source),target:String(h.target),value:Ci(h.value)??1}));if(e.kind==="radar")a.radar={indicator:i.map((h,d)=>({name:h,max:Math.max(1,...s.map(_=>Number(_.values[d])||0))*1.1})),axisName:{color:r}},a.series=[{type:"radar",data:s.map(h=>({name:h.name,value:h.values}))}];else if(e.kind==="graph"||e.kind==="sankey")a.series=[{type:e.kind,layout:e.kind==="graph"?"circular":void 0,roam:e.kind==="graph",data:i.map(h=>({name:h})),links:u,label:{show:!0,color:r}}];else if(e.kind==="pie")a.series=s.slice(0,1).map(h=>({type:"pie",name:h.name,radius:["20%","65%"],data:h.values.map((d,_)=>({name:i[_]??String(_+1),value:d})),label:{color:r}}));else if(e.kind==="heatmap"){let h=s[0]?.values??[];a.xAxis=l,a.yAxis={type:"category",data:s.map(d=>d.name),axisLabel:{color:r}},a.visualMap={min:0,max:Math.max(1,...h.map(d=>Array.isArray(d)?d[2]:d)),calculable:!0,orient:"horizontal",bottom:0,textStyle:{color:r}},a.series=[{type:"heatmap",data:h.every(Array.isArray)?h:s.flatMap((d,_)=>d.values.map((g,p)=>[p,_,g]))}]}else if(a.xAxis=e.kind==="scatter"?{...o,name:e.xLabel??""}:l,a.yAxis=o,a.dataZoom=[{type:"inside",filterMode:"none",zoomOnMouseWheel:"ctrl",moveOnMouseMove:"shift"},{type:"slider",height:14,bottom:4}],a.series=s.map(h=>({type:{area:"line",histogram:"bar"}[e.kind]??e.kind,name:h.name,data:h.values,...e.kind==="area"?{areaStyle:{}}:{}})),e.kind==="histogram"){let h=s.flatMap(M=>M.values).filter(Number.isFinite),d=h.length?Math.min(...h):0,_=h.length?Math.max(...h):1,g=Math.min(32,Math.max(1,Math.ceil(Math.sqrt(h.length)))),p=(_-d||1)/g;l.data=Array.from({length:g},(M,x)=>(d+x*p).toFixed(2)),a.series=s.map(M=>{let x=Array(g).fill(0);for(let R of M.values)Number.isFinite(R)&&x[Math.min(g-1,Math.floor((R-d)/p))]++;return{name:M.name,type:"bar",data:x,barGap:"0%",barCategoryGap:"0%"}})}return a}function Sr(e,t,n){if(!Number.isInteger(e)||e<0||e>=t.length)throw Error(n+" \u8D85\u51FA\u6559\u5B66\u8868\u683C\u7684\u5217\u8303\u56F4");return e}function Oo(e){if(!e?.join)return e;let t=e.join,n=Sr(t.leftColumn,e.columns,"\u5DE6\u8868\u8FDE\u63A5\u5217"),r=Sr(t.rightColumn,t.columns,"\u53F3\u8868\u8FDE\u63A5\u5217"),i=[...e.columns,...t.columns.filter((o,s)=>s!==r)];if(i.length>64)throw Error("\u8FDE\u63A5\u540E\u7684\u8868\u683C\u6700\u591A 64 \u5217");let a=new Map;for(let o of t.rows){let s=o[r];s!=null&&(a.has(s)||a.set(s,[]),a.get(s).push(t.columns.flatMap((u,h)=>h===r?[]:[o[h]??null])))}let l=[];for(let o of e.rows){let s=o[n];if(s!=null)for(let u of a.get(s)??[]){if(l.length===2e3)throw Error("\u8FDE\u63A5\u7ED3\u679C\u8D85\u8FC7 2000 \u884C\uFF0C\u8BF7\u7F29\u5C0F\u6570\u636E\u96C6");l.push([...e.columns.map((h,d)=>o[d]??null),...u])}}return{...e,columns:i,rows:l}}function Fo(e,t,n){if(!t)throw Error("\u7EDF\u8BA1\u56FE\u9700\u8981\u5B9E\u9A8C\u5185\u7684\u6570\u636E\u8868");let{groupColumn:r,operation:i,valueColumn:a}=e.aggregate,l=Sr(r,t.columns,"\u5206\u7EC4\u5217");if(i!=="count"&&i!=="sum")throw Error("\u7EDF\u8BA1\u652F\u6301 count \u6216 sum");i==="sum"&&Sr(a,t.columns,"\u6C42\u548C\u5217");let o=new Map;for(let s of n){let u=s[l]??null,h=i==="count"?1:s[a]??0;if(typeof h!="number"||!Number.isFinite(h))throw Error("\u6C42\u548C\u5217\u9700\u8981\u6709\u9650\u6570\u503C");o.set(u,(o.get(u)??0)+h)}if(o.size>512)throw Error("\u7EDF\u8BA1\u5206\u7EC4\u6700\u591A 512 \u9879");return{...e,labels:[...o.keys()].map(s=>s===null?"\u7A7A\u503C":String(s)),series:[{name:e.series?.[0]?.name??(i==="count"?"\u8BA1\u6570":"\u603B\u548C"),values:[...o.values()]}]}}var On=e=>typeof e=="string"&&/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(e),gn=600,Ot=320,ft=28;async function To(e,t,n){let r=Oo(t.table),i=Object.create(null),a=[],l=Object.create(null),o=new Map,s=H("output",void 0,"ks-error"),u=(E,U=i)=>(o.has(E)||o.set(E,Ro(E)),o.get(E)(U)),h=t.domain??[-5,5,-5,5],[d,_,g,p]=h;if(!(_>d&&p>g))throw Error("\u5750\u6807\u8303\u56F4\u9700\u8981\u6B63\u8DE8\u5EA6");let M=E=>ft+(Number(E)-d)/(_-d)*(gn-2*ft),x=E=>Ot-ft-(Number(E)-g)/(p-g)*(Ot-2*ft),R=H("div",void 0,"ks-controls"),D=_t("svg",{viewBox:"0 0 "+gn+" "+Ot,role:"img","aria-label":"\u53C2\u6570\u5B9E\u9A8C\u5750\u6807\u56FE"}),w=_t("g"),C=_t("g"),v=_t("g");D.classList.add("ks-coordinate"),D.append(w,C,v);let S=H("dl",void 0,"ks-outputs"),I=H("div"),m=H("div",void 0,"ks-chart"),b="arrow-"+crypto.randomUUID(),A=_t("defs"),P=_t("marker",{id:b,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});P.append(_t("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"context-stroke"})),A.append(P),D.prepend(A);let $=(t.marks??[]).slice(0,128).map(E=>({m:E,node:_t({arrow:"line"}[E.kind]??E.kind)}));for(let E of $)E.m.kind==="arrow"&&E.node.setAttribute("marker-end","url(#"+b+")"),v.append(E.node);let W=(t.curves??[]).slice(0,12).map(E=>({c:E,node:_t("path",{fill:"none","stroke-width":2})}));for(let E of W)C.append(E.node);let me=0,ve=0,Fe=null,le=null,Re=null,Y=()=>{me||(me=requestAnimationFrame(()=>{me=0,$e()}))};n.add(()=>{cancelAnimationFrame(me),clearInterval(ve),Fe?.dispose()});let De=new IntersectionObserver(E=>{E[0].isIntersecting||Se()});De.observe(e),n.add(()=>De.disconnect());for(let E of(t.controls??[]).slice(0,24)){if(!On(E.key))throw Error("\u63A7\u4EF6\u53C2\u6570\u540D\u65E0\u6548");if(l[E.key]=structuredClone(E.value),i[E.key]=structuredClone(E.value),["radio","multi","segment"].includes(E.kind)){let ne=H("fieldset"),Q=H("legend",E.label),Ee=[],Be=crypto.randomUUID();ne.append(Q),E.kind==="segment"&&ne.classList.add("ks-segment");for(let Oe of E.options??[]){let ge=H("label"),Ce=H("input");Ce.type=E.kind==="multi"?"checkbox":"radio",Ce.name=Be,Ce.value=Oe,Ee.push(Ce),ge.append(Ce,document.createTextNode(Oe)),ne.append(ge)}let Ae=()=>Ee.forEach(Oe=>Oe.checked=Array.isArray(i[E.key])?i[E.key].includes(Oe.value):i[E.key]===Oe.value);ne.oninput=()=>{let Oe=Ee.filter(ge=>ge.checked).map(ge=>ge.value);i[E.key]=E.kind==="multi"?Oe:Oe[0],Y()},Ae(),a.push(Ae),R.append(ne);continue}let U=H("label"),T=H("span",E.label);U.append(T);let z,B,L;if(E.kind==="button")z=We(E.label,()=>{i[E.key]=(Number(i[E.key])||0)+1,Y()}),T.hidden=!0,L=()=>{};else if(E.kind==="select"){z=H("select");for(let ne of E.options??[]){let Q=H("option",ne);Q.value=ne,z.append(Q)}B=()=>z.value,L=ne=>z.value=String(ne)}else z=H("input"),z.type={range:"range",switch:"checkbox",number:"number",text:"text"}[E.kind]??"number",(z.type==="number"||z.type==="range")&&(z.min=Number.isFinite(E.min)?E.min:-100,z.max=Number.isFinite(E.max)?E.max:100,z.step=E.step>0?E.step:.1),B=()=>z.type==="checkbox"?z.checked:z.type==="text"?z.value.slice(0,256):Number.isFinite(z.valueAsNumber)?Math.min(+z.max,Math.max(+z.min,z.valueAsNumber)):i[E.key],L=ne=>{z.type==="checkbox"?z.checked=!!ne:z.value=String(ne)};L(i[E.key]),B&&(z.oninput=()=>{i[E.key]=B(),Y()}),a.push(()=>L(i[E.key])),U.append(z),R.append(U)}let oe=(t.outputs??[]).map(E=>{let U=H("dd");return S.append(H("dt",E.label),U),[E,U]});function pe(){Se(),Object.keys(i).forEach(E=>delete i[E]),Object.assign(i,structuredClone(l)),[d,_,g,p]=h,a.forEach(E=>E()),$e()}function X(E){let U=(d+_)/2,T=(g+p)/2,z=(_-d)*E/2,B=(p-g)*E/2;z<1e-8||z>1e8||([d,_,g,p]=[U-z,U+z,T-B,T+B],$e())}let Me=H("div",void 0,"ks-toolbar"),we=We("\u64AD\u653E",()=>{if(ve){Se();return}if(!On(t.clock?.key))return;let E=t.clock;i[E.key]=Number(i[E.key])||E.min||0,i[E.key]>=E.max&&(i[E.key]=Number(E.min)||0),we.textContent="\u6682\u505C",ve=setInterval(()=>{i[E.key]+=Number(E.step)||1,i[E.key]>E.max&&(Se(),i[E.key]=E.max),a.forEach(U=>U()),Y()},Math.max(40,Math.min(3e3,E.ms||100)))});function Se(){clearInterval(ve),ve=0,we.textContent="\u64AD\u653E"}t.clock&&Me.append(we),Me.append(We("\u91CD\u7F6E",pe));let st=W.length||$.length;if(st&&Me.append(We("\u653E\u5927\u5750\u6807\u7CFB",()=>X(.8)),We("\u7F29\u5C0F\u5750\u6807\u7CFB",()=>X(1.25))),e.append(R),st&&e.append(D),W.length){let E=H("div",void 0,"ks-toolbar");for(let[U,{c:T,node:z}]of W.entries()){let B=We(T.label||T.expr,()=>{let L=z.style.display!=="none";z.style.display=L?"none":"",B.setAttribute("aria-pressed",String(!L))});B.style.borderInlineStart="4px "+(U%2?"dashed":"solid")+" "+Zt(T.color,U%2?"#b15926":"#3978a4"),B.setAttribute("aria-pressed","true"),U%2&&z.setAttribute("stroke-dasharray","6 3"),E.append(B)}e.append(E)}let be,G=[];if(t.svg){be=wi(t.svg),be.hasAttribute("fill")||be.setAttribute("fill","currentColor"),be.classList.add("ks-bound-svg");let E=[be,...be.querySelectorAll("*")],U=new Map(E.filter(B=>B.id).map(B=>[B.id,B])),T="ks-svg-"+crypto.randomUUID()+"-";for(let B of E){B.id&&(B.id=T+B.id);for(let L of[...B.attributes]){let ne=/^url\(#([\w.-]+)\)$/.exec(L.value);ne&&(U.has(ne[1])?B.setAttribute(L.name,"url(#"+T+ne[1]+")"):B.removeAttribute(L.name))}}e.append(be);let z=new Set(["x","y","x1","x2","y1","y2","cx","cy","r","width","height","opacity","fill","stroke","text"]);for(let B of t.bindings??[])U.has(B.id)&&z.has(B.attribute)&&G.push([U.get(B.id),B.attribute,B.expr]);if(On(t.onSelect?.key))for(let[B,L]of U){let ne=()=>{i[t.onSelect.key]=B;for(let Q of U.values())Q.classList.toggle("ks-selected",Q===L);Y()};L.setAttribute("tabindex","0"),L.setAttribute("role","button"),L.setAttribute("aria-label",B),L.addEventListener("click",ne),L.addEventListener("keydown",Q=>{(Q.key==="Enter"||Q.key===" ")&&(Q.preventDefault(),ne())})}}if(e.append(S,Me,s),t.table&&e.append(I),t.chart){if(m.style.height="280px",e.append(m),le=await Ai("echarts.js","echarts"),n.closed)return;Fe=le.init(m,null,{renderer:"svg"});let E=new ResizeObserver(()=>{m.clientWidth&&Fe.resize()});E.observe(m),n.add(()=>E.disconnect())}function Ie(){w.replaceChildren();for(let E=0;E<=4;E++){let U=d+(_-d)*E/4,T=g+(p-g)*E/4,z=_t("text",{x:M(U),y:Ot-3,"text-anchor":"middle"});z.textContent=Number(U.toPrecision(3));let B=_t("text",{x:2,y:x(T)});B.textContent=Number(T.toPrecision(3)),w.append(z,B,_t("line",{x1:M(U),x2:M(U),y1:ft,y2:Ot-ft}),_t("line",{x1:ft,x2:gn-ft,y1:x(T),y2:x(T)}))}}let ce="";D.style.touchAction="pan-y";let fe=null;D.onpointerdown=E=>{if(E.target.closest("[style*='pointer'], [style*='grab']"))return;let U=new DOMPoint(E.clientX,E.clientY).matrixTransform(D.getScreenCTM().inverse());fe={x:U.x,y:U.y,xmin:d,xmax:_,ymin:g,ymax:p},D.setPointerCapture(E.pointerId)},D.onpointermove=E=>{if(!fe||!D.hasPointerCapture(E.pointerId))return;let U=new DOMPoint(E.clientX,E.clientY).matrixTransform(D.getScreenCTM().inverse()),T=(fe.x-U.x)*(fe.xmax-fe.xmin)/(gn-2*ft),z=(U.y-fe.y)*(fe.ymax-fe.ymin)/(Ot-2*ft);d=fe.xmin+T,_=fe.xmax+T,g=fe.ymin+z,p=fe.ymax+z,Y()},D.onpointerup=D.onpointercancel=()=>fe=null;function $e(){try{for(let[T,z]of Object.entries(t.derived??{})){if(!On(T))throw Error("\u6D3E\u751F\u53C2\u6570\u540D\u65E0\u6548");i[T]=u(z)}let E=[d,_,g,p].join();E!==ce&&(Ie(),ce=E),W.forEach(({c:T,node:z},B)=>{let L="",ne=!1,Q=Object.assign(Object.create(null),i),Ee=T.from??d,Be=T.to??_;for(let Oe=0;Oe<=200;Oe++){Q.x=Q.t=Ee+(Be-Ee)*Oe/200;let ge=M(T.xExpr?u(T.xExpr,Q):Q.x),Ce=x(u(T.expr,Q));if(!Number.isFinite(ge)||!Number.isFinite(Ce)||Ce<-Ot*2||Ce>Ot*3){ne=!1;continue}L+=(ne?"L":"M")+ge.toFixed(2)+" "+Ce.toFixed(2),ne=!0}T.fill&&ne&&(L+="L"+M(Be)+" "+x(0)+" L"+M(Ee)+" "+x(0)+" Z");let Ae=Zt(T.color,B%2?"#b15926":"#3978a4");z.setAttribute("stroke",Ae),z.setAttribute("fill",T.fill?Ae:"none"),z.setAttribute("fill-opacity",".2"),z.setAttribute("d",L)});for(let{m:T,node:z}of $){z.style.display=T.when&&!u(T.when)?"none":"";let B=M(u(T.x??0)),L=x(u(T.y??0)),ne=Zt(T.color,"currentColor"),Q={fill:ne};T.kind==="circle"&&Object.assign(Q,{cx:B,cy:L,r:Math.abs(u(T.r??.12)*(gn-2*ft)/(_-d))}),T.kind==="rect"&&Object.assign(Q,{x:B,y:L,width:Math.abs(u(T.w??1)*(gn-2*ft)/(_-d)),height:Math.abs(u(T.h??1)*(Ot-2*ft)/(p-g))}),(T.kind==="line"||T.kind==="arrow")&&Object.assign(Q,{x1:B,y1:L,x2:M(u(T.x2??0)),y2:x(u(T.y2??0)),stroke:ne,"stroke-width":2}),T.kind==="text"&&(Object.assign(Q,{x:B,y:L}),z.textContent=T.text??""),T.kind==="polyline"&&Object.assign(Q,{fill:"none",stroke:ne,points:(T.points??[]).map(([Ee,Be])=>M(u(Ee))+","+x(u(Be))).join(" ")});for(let[Ee,Be]of Object.entries(Q))z.setAttribute(Ee,String(Be))}for(let[T,z,B]of G){let L=u(B);z==="text"?T.textContent=String(L):["stroke","fill"].includes(z)?T.setAttribute(z,Zt(L)):Number.isFinite(Number(L))&&T.setAttribute(z,String(L))}for(let[T,z]of oe){let B=u(T.expr);z.textContent=Number.isFinite(B)?String(Number(B.toPrecision(7))):String(B)}let U;if(r){let T=r;U=T.filter?T.rows.filter(z=>{let B=Object.assign(Object.create(null),i);return z.forEach((L,ne)=>B["c"+ne]=L),u(T.filter,B)}):T.rows,Re?Re.setRows(U):Re=Do(I,{...T,rows:U})}if(Fe){let T=t.chart.aggregate?Fo(t.chart,r,U):{...t.chart,series:t.chart.series.map(z=>({...z,values:z.values.map(B=>typeof B=="string"?u(B):B)}))};Fe.setOption(So(T,e),!0)}s.textContent=""}catch(E){s.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+E.message}}$.forEach(({m:E,node:U})=>{!On(E.dragX)&&!On(E.dragY)||(U.style.touchAction="none",U.style.cursor="grab",U.onpointerdown=T=>U.setPointerCapture(T.pointerId),U.onpointermove=T=>{if(!U.hasPointerCapture(T.pointerId))return;let z=new DOMPoint(T.clientX,T.clientY).matrixTransform(D.getScreenCTM().inverse()),B=(L,ne)=>{let Q=(t.controls??[]).find(Ee=>Ee.key===L);Q&&(i[L]=Math.min(Q.max??1/0,Math.max(Q.min??-1/0,ne)))};B(E.dragX,d+(z.x-ft)/(gn-2*ft)*(_-d)),B(E.dragY,g+(Ot-ft-z.y)/(Ot-2*ft)*(p-g)),a.forEach(L=>L()),Y()})}),$e()}async function td(e,t,n){let r=H("pre",void 0,"ks-code"),i=H("code");r.append(i),e.append(We("\u590D\u5236\u4EE3\u7801",async o=>{try{await navigator.clipboard.writeText(t.source),o.target.textContent="\u5DF2\u590D\u5236"}catch{o.target.textContent="\u8BF7\u9009\u4E2D\u4EE3\u7801\u590D\u5236"}}),r);let{default:a}=await Promise.resolve().then(()=>(Uo(),Po));if(n.closed)return;let l=typeof t.language=="string"&&a.getLanguage(t.language)?t.language:null;for(let[o,s]of String(t.source??"").split(`
`).slice(0,2048).entries()){let u=H("span",void 0,"ks-code-line");u.dataset.line=o+1,l?u.append(vo(a.highlight(s,{language:l,ignoreIllegals:!0}).value)):u.textContent=s,i.append(u)}}an.renderer.rules.image=(e,t)=>{let n=e[t],r=n.attrGet("src")??"",i=an.utils.escapeHtml(n.content??"");return/^asset:[a-zA-Z0-9_-]{1,128}$/.test(r)?'<span class="ks-asset">'+r.slice(6)+"|"+i+"</span>":"<span>"+i+"\uFF08\u56FE\u7247\u9700\u5BFC\u5165\u8D44\u6E90\u5E93\uFF09</span>"};function $o(e,t){let n=0,r=H("output");e.append(r);let i=t.questions.slice(0,32);function a(){r.textContent="\u5DF2\u7B54\u5BF9 "+n+" / "+i.length}for(let[l,o]of i.entries()){let s=H("fieldset"),u=H("legend",l+1+". "+o.prompt);s.append(u),o.svg&&Ei(s,o.svg,o.prompt);let h=H("output"),d=H("p"),_=H("div",void 0,"ks-choice"),g=H("div",void 0,"ks-toolbar"),p=crypto.randomUUID(),M=!1,x=0,R=[];if(o.kind==="text"){let v=H("input");v.type="text",v.setAttribute("aria-label",o.prompt),_.append(v),R.push(v)}else for(let v of o.choices??["\u6B63\u786E","\u9519\u8BEF"]){let S=H("label"),I=H("input");I.type=o.kind==="multiple"?"checkbox":"radio",I.name=p,I.value=v,R.push(I),S.append(I,document.createTextNode(v)),_.append(S)}let D=v=>String(v).trim().normalize("NFKC").toLocaleLowerCase(),w=Array.isArray(o.answer)?o.answer.map(D).sort():[D(o.kind==="boolean"&&typeof o.answer=="boolean"?o.answer?"\u6B63\u786E":"\u9519\u8BEF":o.answer)],C=()=>{let v=o.kind==="text"?[D(R[0].value)]:R.filter(I=>I.checked).map(I=>D(I.value)).sort(),S=JSON.stringify(v)===JSON.stringify(w);S!==M&&(n+=S?1:-1,M=S),h.textContent=(S?"\u7B54\u5BF9\u4E86\u3002":"\u518D\u60F3\u4E00\u60F3\u3002")+(o.explanation??""),a()};g.append(We("\u68C0\u67E5\u7B54\u6848",C)),o.hints?.length&&g.append(We("\u63D0\u793A",()=>{x=Math.min(x+1,o.hints.length),d.textContent=o.hints.slice(0,x).join(" \xB7 ")})),g.append(We("\u63ED\u6653\u7B54\u6848",()=>{h.textContent="\u7B54\u6848\uFF1A"+(Array.isArray(o.answer)?o.answer.join("\u3001"):o.answer)+"\u3002"+(o.explanation??"")}),We("\u91CD\u65B0\u4F5C\u7B54",()=>{M&&n--,M=!1,x=0;for(let v of R)v.checked=!1,v.type==="text"&&(v.value="");h.textContent=d.textContent="",a()})),h.setAttribute("aria-live","polite"),s.append(_,g,d,h),e.append(s)}a()}async function qo(e,t,n,r){if(!t.steps?.length)throw Error("\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u6F14\u793A\u6B65\u9AA4");let i=t.steps.slice(0,256),a=H("div"),l=H("div",void 0,"ks-toolbar"),o=H("select");o.setAttribute("aria-label","\u64AD\u653E\u901F\u5EA6");for(let D of[.5,1,2,4]){let w=H("option",D+"\xD7");w.value=D,w.selected=D===1,o.append(w)}let s=0,u=0,h=We("\u64AD\u653E",()=>u?g():p()),d=We("\u4E0A\u4E00\u6B65",()=>x(s-1)),_=We("\u4E0B\u4E00\u6B65",()=>x(s+1));function g(){clearInterval(u),u=0,h.textContent="\u64AD\u653E"}function p(){s===i.length-1&&x(0),h.textContent="\u6682\u505C",u=setInterval(()=>{s===i.length-1?g():x(s+1)},900/Number(o.value))}o.onchange=()=>{u&&(g(),p())},l.append(d,_,h,o,We("\u91CD\u7F6E",()=>{g(),x(0)})),e.append(l);let M=[];if(t.source){e.append(H("small",r==="code-trace"?"\u6A21\u62DF\u6267\u884C \xB7 \u6309\u4F5C\u8005\u7ED9\u5B9A\u6B65\u9AA4\u56DE\u653E":"\u793A\u610F\u4EE3\u7801"));let D=H("div");e.append(D),await td(D,t,n),M=[...D.querySelectorAll(".ks-code-line")]}e.append(a);function x(D){s=Math.min(i.length-1,Math.max(0,D));let w=i[s];if(a.replaceChildren(H("h4",s+1+" / "+i.length+" \xB7 "+w.title),H("p",w.text??"")),M.forEach((v,S)=>v.classList.toggle("ks-current-line",S+1===w.line)),d.disabled=s===0,_.disabled=s===i.length-1,w.variables){let v=H("dl",void 0,"ks-outputs");for(let[S,I]of Object.entries(w.variables))v.append(H("dt",S),H("dd",I));a.append(v)}let C=w.bars??w.array;if(C?.length){let v=H("ol",void 0,w.bars?"ks-bars":"ks-array"),S=Math.max(1,...C.map(I=>Number(I)||0));for(let[I,m]of C.entries()){let b=H("li",m);w.bars&&(b.style.height=Math.max(18,(Number(m)||0)/S*110)+"px"),w.active?.includes(I)&&(b.classList.add("ks-active"),b.setAttribute("aria-label","\u5F53\u524D\u5143\u7D20 "+m)),v.append(b)}a.append(v)}w.svg&&Ei(a,w.svg,w.title)}let R=new IntersectionObserver(D=>{D[0].isIntersecting||g()});R.observe(e),n.add(()=>{g(),R.disconnect()}),x(0)}var Jo=new Set(["function","geometry","controls","interactive"]),Wo=new Set(["steps","code-trace","animation"]),Or=new WeakMap;function Zo(e){return!e||e.version!==1||!e.props||typeof e.props!="object"?!1:Jo.has(e.type)&&!e.props.chart||Wo.has(e.type)||e.type==="quiz"}function Ri(e){Or.get(e)?.close(),Or.delete(e)}async function nd(e,t){if(!(e instanceof Element)||!Zo(t))return!1;let n;try{let r={...nr(t.type),...t},i=JSON.stringify(r);if(i.length>1048576||_o(i,"block.json").issues.some(o=>o.severity==="error"))return!1;Ri(e),n=wo(),Or.set(e,n);let l=H("section",void 0,"ks-reader ks-block");return l.dataset.type=t.type,xo(l,t),l.setAttribute("aria-label",t.alt||"\u79BB\u7EBF\u77E5\u8BC6\u5B9E\u9A8C"),Jo.has(t.type)?await To(l,t.props,n):Wo.has(t.type)?await qo(l,t.props,n,t.type):$o(l,t.props),n.closed?!1:(e.replaceChildren(l),!0)}catch{return Or.get(e)===n&&Ri(e),!1}}return ss(rd);})();
/*! Bundled license information:

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.7.1
  https://github.com/mholt/PapaParse
  License: MIT
  *)

markdown-it/dist/markdown-it.mjs:
  (*! markdown-it 15.0.3 https://github.com/markdown-it/markdown-it @license MIT *)

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)
*/
/*
Unmodified third-party JavaScript and font assets.
DOMPurify is used under Apache-2.0. elkjs is available under EPL-2.0.
elkjs corresponding source: https://github.com/kieler/elkjs/tree/4ef2a1def157aab8a5ba6ae0807f888c982f8f7d


## @antfu/install-pkg 2.1.0 (MIT)


LICENSE
MIT License

Copyright (c) 2021 Anthony Fu <https://github.com/antfu>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## @braintree/sanitize-url 7.1.2 (MIT)


LICENSE
MIT License

Copyright (c) 2017 Braintree

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## @chevrotain/cst-dts-gen 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/gast 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/regexp-to-ast 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/types 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/utils 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @iconify/types 2.0.0 (MIT)


license.txt
MIT License

Copyright (c) 2021 - 2022 Vjacheslav Trushkin / Iconify OÜ

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## @iconify/utils 3.1.7 (MIT)


license.txt
MIT License

Copyright (c) 2021-PRESENT Vjacheslav Trushkin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## @mermaid-js/parser 2.0.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2023 Yokozuna59

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## @types/d3 7.4.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-array 3.2.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-axis 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-brush 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-chord 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-color 3.1.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-contour 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-delaunay 6.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-dispatch 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-drag 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-dsv 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-ease 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-fetch 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-force 3.0.10 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-format 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-geo 3.1.1 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-hierarchy 3.1.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-interpolate 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-path 3.1.1 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-polygon 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-quadtree 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-random 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-scale 4.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-scale-chromatic 3.1.0 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-selection 3.0.13 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-shape 3.2.0 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-time 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-time-format 4.0.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-timer 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-transition 3.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/d3-zoom 3.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @types/geojson 7946.0.16 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE


## @upsetjs/venn.js 2.0.0 (MIT)


LICENSE
MIT License

Copyright (c) 2013 Ben Frederickson
Copyright (c) 2021 Samuel Gratzl

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## argparse 3.0.4 (PSF-2.0)


LICENSE
PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2

1. This LICENSE AGREEMENT is between the Python Software Foundation
("PSF"), and the Individual or Organization ("Licensee") accessing and
otherwise using this software ("Python") in source or binary form and
its associated documentation.

2. Subject to the terms and conditions of this License Agreement, PSF hereby
grants Licensee a nonexclusive, royalty-free, world-wide license to reproduce,
analyze, test, perform and/or display publicly, prepare derivative works,
distribute, and otherwise use Python alone or in any derivative version,
provided, however, that PSF's License Agreement and PSF's notice of copyright,
i.e., "Copyright (c) 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010,
2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019 Python Software Foundation;
All Rights Reserved" are retained in Python alone or in any derivative version
prepared by Licensee.

3. In the event Licensee prepares a derivative work that is based on
or incorporates Python or any part thereof, and wants to make
the derivative work available to others as provided herein, then
Licensee hereby agrees to include in any such work a brief summary of
the changes made to Python.

4. PSF is making Python available to Licensee on an "AS IS"
basis.  PSF MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, PSF MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF PYTHON WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

5. PSF SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF PYTHON
FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS AS
A RESULT OF MODIFYING, DISTRIBUTING, OR OTHERWISE USING PYTHON,
OR ANY DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

6. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

7. Nothing in this License Agreement shall be deemed to create any
relationship of agency, partnership, or joint venture between PSF and
Licensee.  This License Agreement does not grant permission to use PSF
trademarks or trade name in a trademark sense to endorse or promote
products or services of Licensee, or any third party.

8. By copying, installing or otherwise using Python, Licensee
agrees to be bound by the terms and conditions of this License
Agreement.


## chevrotain 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## commander 15.1.0 (MIT)


LICENSE
(The MIT License)

Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## cose-base 1.0.3 (MIT)


LICENSE
MIT License

Copyright (c) 2019 - present, iVis@Bilkent.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## cytoscape 3.35.0 (MIT)


LICENSE
Copyright (c) 2016-2026, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

license-update.mjs
import fs from 'fs';
import path from 'path';

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const year = (new Date()).getFullYear();

const license = `Copyright (c) 2016-${year}, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

fs.writeFileSync(path.join(__dirname, 'LICENSE'), license);


## cytoscape-cose-bilkent 4.1.0 (MIT)


LICENSE


Copyright (c) 2016-2018, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## cytoscape-fcose 2.2.0 (MIT)


LICENSE
Copyright (c) 2018 - present, iVis-at-Bilkent.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## cose-base 2.2.0 (MIT)


LICENSE
MIT License

Copyright (c) 2019 - present, iVis@Bilkent.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## layout-base 2.0.1 (MIT)


LICENSE
MIT License

Copyright (c) 2019 iVis@Bilkent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## d3 7.9.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-array 3.2.5 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-axis 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-brush 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-chord 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-color 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-contour 4.0.3 (ISC)


LICENSE
Copyright 2012-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-delaunay 6.0.6 (ISC)


LICENSE
Copyright 2018-2026 Observable, Inc.
Copyright 2021 Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-dispatch 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-drag 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-dsv 3.0.2 (ISC)


LICENSE
Copyright 2013-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## commander 7.2.0 (MIT)


LICENSE
(The MIT License)

Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## d3-ease 3.0.2 (BSD-3-Clause)


LICENSE
Copyright 2010-2026 Mike Bostock
Copyright 2001 Robert Penner
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-fetch 3.0.2 (ISC)


LICENSE
Copyright 2016-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-force 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-format 3.1.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-geo 3.1.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

This license applies to GeographicLib, versions 1.12 and later.

Copyright 2008-2012 Charles Karney

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## d3-hierarchy 3.1.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-interpolate 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-path 3.1.1 (ISC)


LICENSE
Copyright 2015-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-polygon 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-quadtree 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-random 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-sankey 0.12.3 (BSD-3-Clause)


LICENSE
Copyright 2015, Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-array 2.12.1 (BSD-3-Clause)


LICENSE
Copyright 2010-2020 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-path 1.0.9 (BSD-3-Clause)


LICENSE
Copyright 2015-2016 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-shape 1.3.7 (BSD-3-Clause)


LICENSE
Copyright 2010-2015 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## internmap 1.0.1 (ISC)


LICENSE
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-scale 4.0.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-scale-chromatic 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Apache-Style Software License for ColorBrewer software and ColorBrewer Color Schemes

Copyright 2002 Cynthia Brewer, Mark Harrower, and The Pennsylvania State University

Licensed under the Apache License, Version 2.0 (the "License"); you may not use
this file except in compliance with the License. You may obtain a copy of the
License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed
under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
CONDITIONS OF ANY KIND, either express or implied. See the License for the
specific language governing permissions and limitations under the License.


## d3-selection 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-shape 3.2.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-time 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-time-format 4.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-timer 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-transition 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-zoom 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## dagre-d3-es 7.0.14 (MIT)


LICENSE.md
Original dagre-d3 copyright: Copyright (c) 2013 Chris Pettitt
Original dagre copyright: Copyright (c) 2012-2014 Chris Pettitt
Original graphlib copyright: Copyright (c) 2012-2014 Chris Pettitt

Copyright (c) 2022-2024 Thibaut Lassalle, David Newell, Alois Klink, Sidharth Vinod and dagre-es contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


## dayjs 1.11.23 (MIT)


LICENSE
MIT License

Copyright (c) 2018-present, iamkun

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## delaunator 5.1.0 (ISC)


LICENSE
ISC License

Copyright (c) 2026, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## dompurify 3.5.1 ((MPL-2.0 OR Apache-2.0))


LICENSE

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


LICENSE-MPL
Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
    means each individual or legal entity that creates, contributes to
    the creation of, or owns Covered Software.

1.2. "Contributor Version"
    means the combination of the Contributions of others (if any) used
    by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
    means Covered Software of a particular Contributor.

1.4. "Covered Software"
    means Source Code Form to which the initial Contributor has attached
    the notice in Exhibit A, the Executable Form of such Source Code
    Form, and Modifications of such Source Code Form, in each case
    including portions thereof.

1.5. "Incompatible With Secondary Licenses"
    means

    (a) that the initial Contributor has attached the notice described
        in Exhibit B to the Covered Software; or

    (b) that the Covered Software was made available under the terms of
        version 1.1 or earlier of the License, but not also under the
        terms of a Secondary License.

1.6. "Executable Form"
    means any form of the work other than Source Code Form.

1.7. "Larger Work"
    means a work that combines Covered Software with other material, in 
    a separate file or files, that is not Covered Software.

1.8. "License"
    means this document.

1.9. "Licensable"
    means having the right to grant, to the maximum extent possible,
    whether at the time of the initial grant or subsequently, any and
    all of the rights conveyed by this License.

1.10. "Modifications"
    means any of the following:

    (a) any file in Source Code Form that results from an addition to,
        deletion from, or modification of the contents of Covered
        Software; or

    (b) any new file in Source Code Form that contains any Covered
        Software.

1.11. "Patent Claims" of a Contributor
    means any patent claim(s), including without limitation, method,
    process, and apparatus claims, in any patent Licensable by such
    Contributor that would be infringed, but for the grant of the
    License, by the making, using, selling, offering for sale, having
    made, import, or transfer of either its Contributions or its
    Contributor Version.

1.12. "Secondary License"
    means either the GNU General Public License, Version 2.0, the GNU
    Lesser General Public License, Version 2.1, the GNU Affero General
    Public License, Version 3.0, or any later versions of those
    licenses.

1.13. "Source Code Form"
    means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
    means an individual or a legal entity exercising rights under this
    License. For legal entities, "You" includes any entity that
    controls, is controlled by, or is under common control with You. For
    purposes of this definition, "control" means (a) the power, direct
    or indirect, to cause the direction or management of such entity,
    whether by contract or otherwise, or (b) ownership of more than
    fifty percent (50%) of the outstanding shares or beneficial
    ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
    Licensable by such Contributor to use, reproduce, make available,
    modify, display, perform, distribute, and otherwise exploit its
    Contributions, either on an unmodified basis, with Modifications, or
    as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
    for sale, have made, import, and otherwise transfer either its
    Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
    or

(b) for infringements caused by: (i) Your and any other third party's
    modifications of Covered Software, or (ii) the combination of its
    Contributions with other software (except as part of its Contributor
    Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
    its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
    Form, as described in Section 3.1, and You must inform recipients of
    the Executable Form how they can obtain a copy of such Source Code
    Form by reasonable means in a timely manner, at a charge no more
    than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
    License, or sublicense it under different terms, provided that the
    license for the Executable Form does not attempt to limit or alter
    the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.

************************************************************************
*                                                                      *
*  6. Disclaimer of Warranty                                           *
*  -------------------------                                           *
*                                                                      *
*  Covered Software is provided under this License on an "as is"       *
*  basis, without warranty of any kind, either expressed, implied, or  *
*  statutory, including, without limitation, warranties that the       *
*  Covered Software is free of defects, merchantable, fit for a        *
*  particular purpose or non-infringing. The entire risk as to the     *
*  quality and performance of the Covered Software is with You.        *
*  Should any Covered Software prove defective in any respect, You     *
*  (not any Contributor) assume the cost of any necessary servicing,   *
*  repair, or correction. This disclaimer of warranty constitutes an   *
*  essential part of this License. No use of any Covered Software is   *
*  authorized under this License except under this disclaimer.         *
*                                                                      *
************************************************************************

************************************************************************
*                                                                      *
*  7. Limitation of Liability                                          *
*  --------------------------                                          *
*                                                                      *
*  Under no circumstances and under no legal theory, whether tort      *
*  (including negligence), contract, or otherwise, shall any           *
*  Contributor, or anyone who distributes Covered Software as          *
*  permitted above, be liable to You for any direct, indirect,         *
*  special, incidental, or consequential damages of any character      *
*  including, without limitation, damages for lost profits, loss of    *
*  goodwill, work stoppage, computer failure or malfunction, or any    *
*  and all other commercial damages or losses, even if such party      *
*  shall have been informed of the possibility of such damages. This   *
*  limitation of liability shall not apply to liability for death or   *
*  personal injury resulting from such party's negligence to the       *
*  extent applicable law prohibits such limitation. Some               *
*  jurisdictions do not allow the exclusion or limitation of           *
*  incidental or consequential damages, so this exclusion and          *
*  limitation may not apply to You.                                    *
*                                                                      *
************************************************************************

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

  This Source Code Form is "Incompatible With Secondary Licenses", as
  defined by the Mozilla Public License, v. 2.0.


## echarts 6.1.0 (Apache-2.0)


LICENSE

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.





========================================================================
Apache ECharts Subcomponents:

The Apache ECharts project contains subcomponents with separate copyright
notices and license terms. Your use of the source code for these
subcomponents is also subject to the terms and conditions of the following
licenses.

BSD 3-Clause (d3.js):
The following files embed [d3.js](https://github.com/d3/d3) BSD 3-Clause:
    `/src/chart/treemap/treemapLayout.ts`,
    `/src/chart/tree/layoutHelper.ts`,
    `/src/chart/graph/forceHelper.ts`,
    `/src/util/number.ts`
See `/licenses/LICENSE-d3` for details of the license.


NOTICE
Apache ECharts
Copyright 2017-2026 The Apache Software Foundation

This product includes software developed at
The Apache Software Foundation (https://www.apache.org/).

## elkjs 0.12.2 (EPL-2.0 OR GPL-3.0-or-later)


LICENSE.md
# Eclipse Public License - v 2.0

THE ACCOMPANYING PROGRAM IS PROVIDED UNDER THE TERMS OF THIS ECLIPSE
PUBLIC LICENSE (“AGREEMENT”). ANY USE, REPRODUCTION OR DISTRIBUTION OF
THE PROGRAM CONSTITUTES RECIPIENT'S ACCEPTANCE OF THIS AGREEMENT.

## 1. DEFINITIONS

“Contribution” means:

-   a\) in the case of the initial Contributor, the initial content
    Distributed under this Agreement, and
-   b\) in the case of each subsequent Contributor:
    -   i\) changes to the Program, and
    -   ii\) additions to the Program;

    where such changes and/or additions to the Program originate from
    and are Distributed by that particular Contributor. A Contribution
    “originates” from a Contributor if it was added to the Program by
    such Contributor itself or anyone acting on such Contributor's
    behalf. Contributions do not include changes or additions to the
    Program that are not Modified Works.

“Contributor” means any person or entity that Distributes the Program.

“Licensed Patents” mean patent claims licensable by a Contributor which
are necessarily infringed by the use or sale of its Contribution alone
or when combined with the Program.

“Program” means the Contributions Distributed in accordance with this
Agreement.

“Recipient” means anyone who receives the Program under this Agreement
or any Secondary License (as applicable), including Contributors.

“Derivative Works” shall mean any work, whether in Source Code or other
form, that is based on (or derived from) the Program and for which the
editorial revisions, annotations, elaborations, or other modifications
represent, as a whole, an original work of authorship.

“Modified Works” shall mean any work in Source Code or other form that
results from an addition to, deletion from, or modification of the
contents of the Program, including, for purposes of clarity any new file
in Source Code form that contains any contents of the Program. Modified
Works shall not include works that contain only declarations,
interfaces, types, classes, structures, or files of the Program solely
in each case in order to link to, bind by name, or subclass the Program
or Modified Works thereof.

“Distribute” means the acts of a) distributing or b) making available in
any manner that enables the transfer of a copy.

“Source Code” means the form of a Program preferred for making
modifications, including but not limited to software source code,
documentation source, and configuration files.

“Secondary License” means either the GNU General Public License, Version
2.0, or any later versions of that license, including any exceptions or
additional permissions as identified by the initial Contributor.

## 2. GRANT OF RIGHTS

-   a\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free copyright
    license to reproduce, prepare Derivative Works of, publicly display,
    publicly perform, Distribute and sublicense the Contribution of such
    Contributor, if any, and such Derivative Works.
-   b\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free patent license
    under Licensed Patents to make, use, sell, offer to sell, import and
    otherwise transfer the Contribution of such Contributor, if any, in
    Source Code or other form. This patent license shall apply to the
    combination of the Contribution and the Program if, at the time the
    Contribution is added by the Contributor, such addition of the
    Contribution causes such combination to be covered by the
    Licensed Patents. The patent license shall not apply to any other
    combinations which include the Contribution. No hardware per se is
    licensed hereunder.
-   c\) Recipient understands that although each Contributor grants the
    licenses to its Contributions set forth herein, no assurances are
    provided by any Contributor that the Program does not infringe the
    patent or other intellectual property rights of any other entity. Each
    Contributor disclaims any liability to Recipient for claims brought by
    any other entity based on infringement of intellectual property rights
    or otherwise. As a condition to exercising the rights and licenses
    granted hereunder, each Recipient hereby assumes sole responsibility to
    secure any other intellectual property rights needed, if any. For
    example, if a third party patent license is required to allow Recipient
    to Distribute the Program, it is Recipient's responsibility to acquire
    that license before distributing the Program.
-   d\) Each Contributor represents that to its knowledge it has sufficient
    copyright rights in its Contribution, if any, to grant the copyright
    license set forth in this Agreement.
-   e\) Notwithstanding the terms of any Secondary License, no Contributor
    makes additional grants to any Recipient (other than those set forth in
    this Agreement) as a result of such Recipient's receipt of the Program
    under the terms of a Secondary License (if permitted under the terms of
    Section 3).

## 3. REQUIREMENTS

3.1 If a Contributor Distributes the Program in any form, then:

-   a\) the Program must also be made available as Source Code, in accordance
    with section 3.2, and the Contributor must accompany the Program with a
    statement that the Source Code for the Program is available under this
    Agreement, and informs Recipients how to obtain it in a reasonable
    manner on or through a medium customarily used for software exchange;
    and
-   b\) the Contributor may Distribute the Program under a license different
    than this Agreement, provided that such license:
    -   i\) effectively disclaims on behalf of all other Contributors all
        warranties and conditions, express and implied, including warranties or
        conditions of title and non-infringement, and implied warranties or
        conditions of merchantability and fitness for a particular purpose;
    -   ii\) effectively excludes on behalf of all other Contributors all
        liability for damages, including direct, indirect, special, incidental
        and consequential damages, such as lost profits;
    -   iii\) does not attempt to limit or alter the recipients' rights in the
        Source Code under section 3.2; and
    -   iv\) requires any subsequent distribution of the Program by any party to
        be under a license that satisfies the requirements of this section 3.

3.2 When the Program is Distributed as Source Code:

-   a\) it must be made available under this Agreement, or if the Program (i)
    is combined with other material in a separate file or files made
    available under a Secondary License, and (ii) the initial Contributor
    attached to the Source Code the notice described in Exhibit A of this
    Agreement, then the Program may be made available under the terms of
    such Secondary Licenses, and
-   b\) a copy of this Agreement must be included with each copy of
    the Program.

3.3 Contributors may not remove or alter any copyright, patent,
trademark, attribution notices, disclaimers of warranty, or limitations
of liability (‘notices’) contained within the Program from any copy of
the Program which they Distribute, provided that Contributors may add
their own appropriate notices.

## 4. COMMERCIAL DISTRIBUTION

Commercial distributors of software may accept certain responsibilities
with respect to end users, business partners and the like. While this
license is intended to facilitate the commercial use of the Program, the
Contributor who includes the Program in a commercial product offering
should do so in a manner which does not create potential liability for
other Contributors. Therefore, if a Contributor includes the Program in
a commercial product offering, such Contributor (“Commercial
Contributor”) hereby agrees to defend and indemnify every other
Contributor (“Indemnified Contributor”) against any losses, damages and
costs (collectively “Losses”) arising from claims, lawsuits and other
legal actions brought by a third party against the Indemnified
Contributor to the extent caused by the acts or omissions of such
Commercial Contributor in connection with its distribution of the
Program in a commercial product offering. The obligations in this
section do not apply to any claims or Losses relating to any actual or
alleged intellectual property infringement. In order to qualify, an
Indemnified Contributor must: a) promptly notify the Commercial
Contributor in writing of such claim, and b) allow the Commercial
Contributor to control, and cooperate with the Commercial Contributor
in, the defense and any related settlement negotiations. The Indemnified
Contributor may participate in any such claim at its own expense.

For example, a Contributor might include the Program in a commercial
product offering, Product X. That Contributor is then a Commercial
Contributor. If that Commercial Contributor then makes performance
claims, or offers warranties related to Product X, those performance
claims and warranties are such Commercial Contributor's responsibility
alone. Under this section, the Commercial Contributor would have to
defend claims against the other Contributors related to those
performance claims and warranties, and if a court requires any other
Contributor to pay any damages as a result, the Commercial Contributor
must pay those damages.

## 5. NO WARRANTY {#warranty}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, THE PROGRAM IS PROVIDED ON AN “AS IS”
BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, EITHER EXPRESS OR
IMPLIED INCLUDING, WITHOUT LIMITATION, ANY WARRANTIES OR CONDITIONS OF
TITLE, NON-INFRINGEMENT, MERCHANTABILITY OR FITNESS FOR A PARTICULAR
PURPOSE. Each Recipient is solely responsible for determining the
appropriateness of using and distributing the Program and assumes all
risks associated with its exercise of rights under this Agreement,
including but not limited to the risks and costs of program errors,
compliance with applicable laws, damage to or loss of data, programs or
equipment, and unavailability or interruption of operations.

## 6. DISCLAIMER OF LIABILITY {#disclaimer}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, NEITHER RECIPIENT NOR ANY CONTRIBUTORS
SHALL HAVE ANY LIABILITY FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING WITHOUT LIMITATION LOST
PROFITS), HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OR DISTRIBUTION OF THE PROGRAM OR THE
EXERCISE OF ANY RIGHTS GRANTED HEREUNDER, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGES.

## 7. GENERAL

If any provision of this Agreement is invalid or unenforceable under
applicable law, it shall not affect the validity or enforceability of
the remainder of the terms of this Agreement, and without further action
by the parties hereto, such provision shall be reformed to the minimum
extent necessary to make such provision valid and enforceable.

If Recipient institutes patent litigation against any entity (including
a cross-claim or counterclaim in a lawsuit) alleging that the Program
itself (excluding combinations of the Program with other software or
hardware) infringes such Recipient's patent(s), then such Recipient's
rights granted under Section 2(b) shall terminate as of the date such
litigation is filed.

All Recipient's rights under this Agreement shall terminate if it fails
to comply with any of the material terms or conditions of this Agreement
and does not cure such failure in a reasonable period of time after
becoming aware of such noncompliance. If all Recipient's rights under
this Agreement terminate, Recipient agrees to cease use and distribution
of the Program as soon as reasonably practicable. However, Recipient's
obligations under this Agreement and any licenses granted by Recipient
relating to the Program shall continue and survive.

Everyone is permitted to copy and distribute copies of this Agreement,
but in order to avoid inconsistency the Agreement is copyrighted and may
only be modified in the following manner. The Agreement Steward reserves
the right to publish new versions (including revisions) of this
Agreement from time to time. No one other than the Agreement Steward has
the right to modify this Agreement. The Eclipse Foundation is the
initial Agreement Steward. The Eclipse Foundation may assign the
responsibility to serve as the Agreement Steward to a suitable separate
entity. Each new version of the Agreement will be given a distinguishing
version number. The Program (including Contributions) may always be
Distributed subject to the version of the Agreement under which it was
received. In addition, after a new version of the Agreement is
published, Contributor may elect to Distribute the Program (including
its Contributions) under the new version.

Except as expressly stated in Sections 2(a) and 2(b) above, Recipient
receives no rights or licenses to the intellectual property of any
Contributor under this Agreement, whether expressly, by implication,
estoppel or otherwise. All rights in the Program not expressly granted
under this Agreement are reserved. Nothing in this Agreement is intended
to be enforceable by any entity that is not a Contributor or Recipient.
No third-party beneficiary rights are created under this Agreement.

## Exhibit A – Form of Secondary Licenses Notice {#exhibit-a}

“This Source Code may also be made available under the following
Secondary Licenses when the conditions for such availability set forth
in the Eclipse Public License, v. 2.0 are satisfied: GNU General Public License v3.0 or later”

> Simply including a copy of this Agreement, including this Exhibit A is
> not sufficient to license the Source Code under Secondary Licenses.
>
> If it is not possible or desirable to put the notice in a particular
> file, then You may include the notice in a location (such as a LICENSE
> file in a relevant directory) where a recipient would be likely to
> look for such a notice.
>
> You may add additional accurate notices of copyright ownership.


## entities 8.1.0 (BSD-2-Clause)


LICENSE
Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## es-toolkit 1.53.2 (MIT)


LICENSE
MIT License

Copyright (c) 2024 Viva Republica, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


NOTICE
es-toolkit

Parts of the test suite and compatibility layer in es-toolkit/compat are
derived from Lodash (https://github.com/lodash/lodash).

Lodash copyright notice and MIT permission notice:

Copyright OpenJS Foundation and other contributors <https://openjsf.org/>

Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## hachure-fill 0.5.2 (MIT)


LICENSE
MIT License

Copyright (c) 2023 Preet Shihn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## highlight.js 11.12.0 (BSD-3-Clause)


LICENSE
BSD 3-Clause License

Copyright (c) 2006, Ivan Sagalaev.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## iconv-lite 0.6.3 (MIT)


LICENSE
Copyright (c) 2011 Alexander Shtuchkin

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.



## import-meta-resolve 4.2.0 (MIT)


license
(The MIT License)

Copyright (c) Titus Wormer <mailto:tituswormer@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

This is a derivative work based on:
<https://github.com/nodejs/node>.
Which is licensed:

"""
Copyright Node.js contributors. All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
"""

This license applies to parts of Node.js originating from the
https://github.com/joyent/node repository:

"""
Copyright Joyent, Inc. and other Node contributors. All rights reserved.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
"""


## internmap 2.0.3 (ISC)


LICENSE
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## jsep 1.6.0 (MIT)


LICENSE
Copyright (c) 2013 Stephen Oney, https://ericsmekens.github.io/jsep/

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## katex 0.19.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## khroma 2.1.0 (undefined)


license
The MIT License (MIT)

Copyright (c) 2019-present Fabio Spampinato, Andrew Maney

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.


## layout-base 1.0.2 (MIT)


LICENSE
MIT License

Copyright (c) 2019 iVis@Bilkent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## linkify-it 6.1.0 (MIT)


LICENSE
Copyright (c) 2015 Vitaly Puzrin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## lodash-es 4.18.1 (MIT)


LICENSE
Copyright OpenJS Foundation and other contributors <https://openjsf.org/>

Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

====

Copyright and related rights for sample code are waived via CC0. Sample
code is defined as all source code displayed within the prose of the
documentation.

CC0: http://creativecommons.org/publicdomain/zero/1.0/

====

Files located in the node_modules and vendor directories are externally
maintained libraries used by this software which have their own
licenses; we recommend you read them, as their terms may differ from the
terms above.


## markdown-it 15.0.3 (MIT)


LICENSE
Copyright (c) 2014 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## markdown-it-footnote 4.0.0 (MIT)


LICENSE
Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## marked 16.4.2 (MIT)


LICENSE.md
# License information

## Contribution License Agreement

If you contribute code to this project, you are implicitly allowing your code
to be distributed under the MIT license. You are also implicitly verifying that
all code is your original work. `</legalese>`

## Marked

Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/)
Copyright (c) 2011-2018, Christopher Jeffrey (https://github.com/chjj/)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## Markdown

Copyright © 2004, John Gruber
http://daringfireball.net/
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
* Neither the name “Markdown” nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

This software is provided by the copyright holders and contributors “as is” and any express or implied warranties, including, but not limited to, the implied warranties of merchantability and fitness for a particular purpose are disclaimed. In no event shall the copyright owner or contributors be liable for any direct, indirect, incidental, special, exemplary, or consequential damages (including, but not limited to, procurement of substitute goods or services; loss of use, data, or profits; or business interruption) however caused and on any theory of liability, whether in contract, strict liability, or tort (including negligence or otherwise) arising in any way out of the use of this software, even if advised of the possibility of such damage.


## mdurl 2.1.0 (MIT)


LICENSE
Copyright (c) 2015 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

--------------------------------------------------------------------------------

.parse() is based on Joyent's node.js `url` code:

Copyright Joyent, Inc. and other Node contributors. All rights reserved.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.


## mermaid 12.4.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2014 - 2022 Knut Sveidqvist

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


THIRD_PARTY_NOTICES
Third-party notices for mermaid
===============================

Pele
----

The `layered` layout engine in src/rendering-util/layout-algorithms/layered/ and its edge path
builder in src/rendering-util/rendering-elements/ are ported from mermaid-v13
(packages/core/src/layout/ and packages/diagram-flowchart/src/render/edges.ts), which ported them
from, or based them on, Pele (https://github.com/obsidianmd/pele). Each file's header says where
it came from. Pele is used under the MIT License:

  src/rendering-util/layout-algorithms/layered/compound.ts
  src/rendering-util/layout-algorithms/layered/index.ts
  src/rendering-util/layout-algorithms/layered/layered.ts
  src/rendering-util/layout-algorithms/layered/types.ts
  src/rendering-util/rendering-elements/routeGeometry.ts
  src/rendering-util/rendering-elements/routePath.ts

and, in the source repository only, the test files in layered/ (*.spec.ts, layered.fixtures.ts
and validate.test-support.ts).

The @mermaid-js/tiny package and the bundled builds include this code too; this notice ships
with both packages.

MIT License

Copyright (c) 2026 kepano

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## katex 0.18.10 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## package-manager-detector 1.10.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020-PRESENT Anthony Fu <https://github.com/antfu>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## papaparse 5.7.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2015 Matthew Holt

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## path-data-parser 0.1.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet Shihn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## points-on-curve 0.2.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet Shihn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## points-on-path 0.2.1 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## punycode.js 2.3.1 (MIT)


LICENSE-MIT.txt
Copyright Mathias Bynens <https://mathiasbynens.be/>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## robust-predicates 3.0.3 (Unlicense)


LICENSE
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org>


## roughjs 4.6.6 (MIT)


LICENSE
MIT License

Copyright (c) 2019 Preet Shihn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## rw 1.3.3 (BSD-3-Clause)


LICENSE
Copyright (c) 2014-2016, Michael Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* The name Michael Bostock may not be used to endorse or promote products
  derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL MICHAEL BOSTOCK BE LIABLE FOR ANY DIRECT,
INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING,
BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY
OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## safer-buffer 2.1.2 (MIT)


LICENSE
MIT License

Copyright (c) 2018 Nikita Skovoroda <chalkerx@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## stylis 4.4.0 (MIT)


LICENSE
MIT License

Copyright (c) 2016-present Sultan Tarimo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## tinyexec 1.4.0 (MIT)


LICENSE
MIT License

Copyright (c) 2024 Tinylibs

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## ts-dedent 2.3.0 (MIT)


LICENSE
MIT License

Copyright (c) 2018 Tamino Martinius

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## tslib 2.3.0 (0BSD)


LICENSE.txt
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.

## uc.micro 3.0.0 (MIT)


LICENSE.txt
Copyright Mathias Bynens <https://mathiasbynens.be/>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## zrender 6.1.0 (BSD-3-Clause)


LICENSE
BSD 3-Clause License

Copyright (c) 2017, Baidu Inc.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

KaTeX-fonts-OFL.txt
KaTeX_AMS-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_AMS.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Caligraphic-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Caligraphic.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Caligraphic-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Caligraphic.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Fraktur-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Fraktur.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Fraktur-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Fraktur.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-BoldItalic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Math-BoldItalic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Math.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Math-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Math.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Script-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Script.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size1-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size1.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size2-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size2.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size3-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size3.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size4-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size4.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Typewriter-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Typewriter.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
