var knowledgeOffline=(()=>{var ti=Object.defineProperty;var ys=Object.getOwnPropertyDescriptor;var ks=Object.getOwnPropertyNames;var xs=Object.prototype.hasOwnProperty;var vs=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var Ki=(e,t)=>{for(var n in t)ti(e,n,{get:t[n],enumerable:!0})},ws=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of ks(t))!xs.call(e,i)&&i!==n&&ti(e,i,{get:()=>t[i],enumerable:!(r=ys(t,i))||r.enumerable});return e};var Es=e=>ws(ti({},"__esModule",{value:!0}),e);var es={};Ki(es,{default:()=>bh});function Yd(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",s=t.concat(/\batomic_/,t.either("bool","char","schar","uchar","short","ushort","int","uint","long","ulong","llong","ullong","char16_t","char32_t","wchar_t","int_least8_t","uint_least8_t","int_least16_t","uint_least16_t","int_least32_t","uint_least32_t","int_least64_t","uint_least64_t","int_fast8_t","uint_fast8_t","int_fast16_t","uint_fast16_t","int_fast32_t","uint_fast32_t","int_fast64_t","uint_fast64_t","intptr_t","uintptr_t","size_t","ptrdiff_t","intmax_t","uintmax_t"),/\b/),o={className:"type",variants:[{begin:"\\b[a-z\\d_]*_t\\b"},{match:s}]},l={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},u={className:"number",variants:[{match:/\b(0b[01']+)/},{match:/(-?)\b([\d']+(\.[\d']*)?|\.[\d']+)((ll|LL|l|L)(u|U)?|(u|U)(ll|LL|l|L)?|f|F|b|B)/},{match:/(-?)\b(0[xX][a-fA-F0-9]+(?:'[a-fA-F0-9]+)*(?:\.[a-fA-F0-9]*(?:'[a-fA-F0-9]*)*)?(?:[pP][-+]?[0-9]+)?(l|L)?(u|U)?)/},{match:/(-?)\b\d+(?:'\d+)*(?:\.\d*(?:'\d*)*)?(?:[eE][-+]?\d+)?/}],relevance:0},d={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},l,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},p={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef elifdef elifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(l,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},_=[d,p],f={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},h=t.optional(i)+e.IDENT_RE+"\\s*\\(",O=12,k={keyword:["asm","auto","break","case","continue","default","do","else","enum","extern","for","fortran","goto","if","inline","register","restrict","return","sizeof","typeof","typeof_unqual","struct","switch","typedef","union","volatile","while","_Alignas","_Alignof","_Atomic","_Generic","_Noreturn","_Static_assert","_Thread_local","alignas","alignof","noreturn","static_assert","thread_local","_Pragma"],type:["float","double","signed","unsigned","int","short","long","char","void","_Bool","_BitInt","_Complex","_Imaginary","_Decimal32","_Decimal64","_Decimal96","_Decimal128","_Decimal64x","_Decimal128x","_Float16","_Float32","_Float64","_Float128","_Float32x","_Float64x","_Float128x","const","static","constexpr","complex","bool","imaginary"],literal:"true false NULL",built_in:"std string wstring cin cout cerr clog stdin stdout stderr stringstream istringstream ostringstream auto_ptr deque list queue stack vector map set pair bitset multiset multimap unordered_set unordered_map unordered_multiset unordered_multimap priority_queue make_pair array shared_ptr abort terminate abs acos asin atan2 atan calloc ceil cosh cos exit exp fabs floor fmod fprintf fputs free frexp fscanf future isalnum isalpha iscntrl isdigit isgraph islower isprint ispunct isspace isupper isxdigit tolower toupper labs ldexp log10 log malloc realloc memchr memcmp memcpy memset modf pow printf putchar puts scanf sinh sin snprintf sprintf sqrt sscanf strcat strchr strcmp strcpy strcspn strlen strncat strncmp strncpy strpbrk strrchr strspn strstr tanh tan vfprintf vprintf vsprintf endl initializer_list unique_ptr"},x=[..._,o,n,e.C_BLOCK_COMMENT_MODE,u,l],E={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:k,contains:x.concat([{begin:/\(/,end:/\)/,keywords:k,contains:x.concat(["self"]),relevance:0}]),relevance:0},v={begin:"("+a+"[\\*&\\s]+){1,"+O+"}"+h,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:k,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:k,relevance:0},{begin:h,returnBegin:!0,contains:[e.inherit(f,{className:"title.function"})],relevance:0},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:k,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,l,u,o,{begin:/\(/,end:/\)/,keywords:k,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,l,u,o]}]},o,n,e.C_BLOCK_COMMENT_MODE,..._]};return{name:"C",aliases:["h"],keywords:k,disableAutodetect:!0,illegal:"</",contains:[].concat(E,v,x,[..._,{begin:e.IDENT_RE+"::",keywords:k},{className:"class",beginKeywords:"enum class struct union",end:/[{;:<>=]/,contains:[{beginKeywords:"final class struct"},e.TITLE_MODE]}]),exports:{preprocessor:p,strings:l,keywords:k}}}function Gd(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="(?!struct)("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",s={className:"type",begin:"\\b[a-z\\d_]*_t\\b"},o={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},l={className:"number",variants:[{begin:"[+-]?(?:(?:\\b[0-9](?:'?[0-9])*\\.(?:[0-9](?:'?[0-9])*)?|\\.[0-9](?:'?[0-9])*)(?:[Ee][+-]?[0-9](?:'?[0-9])*)?|\\b[0-9](?:'?[0-9])*[Ee][+-]?[0-9](?:'?[0-9])*|\\b0[Xx](?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*(?:\\.(?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)?)?|\\.[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)[Pp][+-]?[0-9](?:'?[0-9])*)(?:[Ff](?:16|32|64|128)?|(BF|bf)16|[Ll]|)"},{begin:"[+-]?\\b(?:0[Bb][01](?:'?[01])*|0[Xx][0-9A-Fa-f](?:'?[0-9A-Fa-f])*|0(?:'?[0-7])*|[1-9](?:'?[0-9])*)(?:[Uu](?:LL?|ll?)|[Uu][Zz]?|(?:LL?|ll?)[Uu]?|[Zz][Uu]|)"}],relevance:0},u={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},o,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},d={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(o,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},p=[u,d],_={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},f=t.optional(i)+e.IDENT_RE+"\\s*\\(",h=12,O=["alignas","alignof","and","and_eq","asm","atomic_cancel","atomic_commit","atomic_noexcept","auto","bitand","bitor","break","case","catch","class","co_await","co_return","co_yield","compl","concept","const_cast|10","consteval","constexpr","constinit","continue","decltype","default","delete","do","dynamic_cast|10","else","enum","explicit","export","extern","false","final","for","friend","goto","if","import","inline","module","mutable","namespace","new","noexcept","not","not_eq","nullptr","operator","or","or_eq","override","private","protected","public","reflexpr","register","reinterpret_cast|10","requires","return","sizeof","static_assert","static_cast|10","struct","switch","synchronized","template","this","thread_local","throw","transaction_safe","transaction_safe_dynamic","true","try","typedef","typeid","typename","union","using","virtual","volatile","while","xor","xor_eq"],k=["bool","char","char16_t","char32_t","char8_t","double","float","int","long","short","void","wchar_t","unsigned","signed","const","static"],x=["any","auto_ptr","barrier","binary_semaphore","bitset","complex","condition_variable","condition_variable_any","counting_semaphore","deque","false_type","flat_map","flat_set","future","imaginary","initializer_list","istringstream","jthread","latch","lock_guard","multimap","multiset","mutex","optional","ostringstream","packaged_task","pair","promise","priority_queue","queue","recursive_mutex","recursive_timed_mutex","scoped_lock","set","shared_future","shared_lock","shared_mutex","shared_timed_mutex","shared_ptr","stack","string_view","stringstream","timed_mutex","thread","true_type","tuple","unique_lock","unique_ptr","unordered_map","unordered_multimap","unordered_multiset","unordered_set","variant","vector","weak_ptr","wstring","wstring_view"],E=["abort","abs","acos","apply","as_const","asin","atan","atan2","calloc","ceil","cerr","cin","clog","cos","cosh","cout","declval","endl","exchange","exit","exp","fabs","floor","fmod","forward","fprintf","fputs","free","frexp","fscanf","future","invoke","isalnum","isalpha","iscntrl","isdigit","isgraph","islower","isprint","ispunct","isspace","isupper","isxdigit","labs","launder","ldexp","log","log10","make_pair","make_shared","make_shared_for_overwrite","make_tuple","make_unique","malloc","memchr","memcmp","memcpy","memset","modf","move","pow","printf","putchar","puts","realloc","scanf","sin","sinh","snprintf","sprintf","sqrt","sscanf","std","stderr","stdin","stdout","strcat","strchr","strcmp","strcpy","strcspn","strlen","strncat","strncmp","strncpy","strpbrk","strrchr","strspn","strstr","swap","tan","tanh","terminate","to_underlying","tolower","toupper","vfprintf","visit","vprintf","vsprintf"],v={type:k,keyword:O,literal:["NULL","false","nullopt","nullptr","true"],built_in:["_Pragma"],_type_hints:x},R={className:"function.dispatch",relevance:0,keywords:{_hint:E},begin:t.concat(/\b/,`(?!${O.join("|")})`,e.IDENT_RE,t.lookahead(/(<[^<>]+>|)\s*\(/))},w=[R,...p,s,n,e.C_BLOCK_COMMENT_MODE,l,o],A={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:v,contains:w.concat([{begin:/\(/,end:/\)/,keywords:v,contains:w.concat(["self"]),relevance:0}]),relevance:0},M={className:"function",begin:"("+a+"[\\*&\\s]+){1,"+h+"}"+f,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:v,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:v,relevance:0},{begin:f,returnBegin:!0,contains:[_],relevance:0},{begin:/::/,relevance:0},{begin:/:/,endsWithParent:!0,contains:[o,l]},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:v,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,o,l,s,{begin:/\(/,end:/\)/,keywords:v,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,o,l,s]}]},s,n,e.C_BLOCK_COMMENT_MODE,...p]};return{name:"C++",aliases:["cc","c++","h++","hpp","hh","hxx","cxx"],keywords:v,illegal:"</",classNameAliases:{"function.dispatch":"built_in"},contains:[].concat(A,M,R,w,[...p,{begin:"\\b(deque|list|queue|priority_queue|pair|stack|vector|map|set|bitset|multiset|multimap|unordered_map|unordered_set|unordered_multiset|unordered_multimap|array|tuple|optional|variant|function|flat_map|flat_set)\\s*<(?!<)",end:">",keywords:v,contains:["self",s]},{begin:e.IDENT_RE+"::",keywords:v},{match:[/\b(?:enum(?:\s+(?:class|struct))?|class|struct|union)/,/\s+/,/\w+/],className:{1:"keyword",3:"title.class"}}])}}function th(e){let t=e.regex,n=(le,{after:Re})=>{let G="</"+le[0].slice(1);return le.input.indexOf(G,Re)!==-1},r=Ko,i={begin:"<>",end:"</>"},a=/<[A-Za-z0-9\\._:-]+\s*\/>/,s={begin:/<[A-Za-z0-9\\._:-]+/,end:/\/[A-Za-z0-9\\._:-]+>|\/>/,isTrulyOpeningTag:(le,Re)=>{let G=le[0].length+le.index,De=le.input[G];if(De==="<"||De===","){Re.ignoreMatch();return}De===">"&&(n(le,{after:G})||Re.ignoreMatch());let oe,fe=le.input.substring(G);if(oe=fe.match(/^\s*=/)){Re.ignoreMatch();return}if((oe=fe.match(/^\s+extends\s+/))&&oe.index===0){Re.ignoreMatch();return}}},o={$pattern:Ko,keyword:Xd,literal:Vd,built_in:eh,"variable.language":Qd},l="[0-9](_?[0-9])*",u=`\\.(${l})`,d="0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*",p={className:"number",variants:[{begin:`(\\b(${d})((${u})|\\.)?|(${u}))[eE][+-]?(${l})\\b`},{begin:`\\b(${d})\\b((${u})\\b|\\.)?|(${u})\\b`},{begin:"\\b(0|[1-9](_?[0-9])*)n\\b"},{begin:"\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b"},{begin:"\\b0[bB][0-1](_?[0-1])*n?\\b"},{begin:"\\b0[oO][0-7](_?[0-7])*n?\\b"},{begin:"\\b0[0-7]+n?\\b"}],relevance:0},_={className:"subst",begin:"\\$\\{",end:"\\}",keywords:o,contains:[]},f={begin:".?html`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"xml"}},h={begin:".?css`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"css"}},O={begin:".?gql`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,_],subLanguage:"graphql"}},k={className:"string",begin:"`",end:"`",contains:[e.BACKSLASH_ESCAPE,_]},x={className:"comment",variants:[e.COMMENT(/\/\*\*(?!\/)/,"\\*/",{relevance:0,contains:[{begin:"(?=@[A-Za-z]+)",relevance:0,contains:[{className:"doctag",begin:"@[A-Za-z]+"},{className:"type",begin:"\\{",end:"\\}",excludeEnd:!0,excludeBegin:!0,relevance:0},{className:"variable",begin:r+"(?=\\s*(-)|$)",endsParent:!0,relevance:0},{begin:/(?=[^\n])\s/,relevance:0}]}]}),e.C_BLOCK_COMMENT_MODE,e.C_LINE_COMMENT_MODE]},E=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,f,h,O,k,{match:/\$\d+/},p];_.contains=E.concat({begin:/\{/,end:/\}/,keywords:o,contains:["self"].concat(E)});let v=[].concat(x,_.contains),R=v.concat([{begin:/(\s*)\(/,end:/\)/,keywords:o,contains:["self"].concat(v)}]),w={className:"params",begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:R},A={variants:[{match:[/class/,/\s+/,r,/\s+/,/extends/,/\s+/,t.concat(r,"(",t.concat(/\./,r),")*")],scope:{1:"keyword",3:"title.class",5:"keyword",7:"title.class.inherited"}},{match:[/class/,/\s+/,r],scope:{1:"keyword",3:"title.class"}}]},M={relevance:0,match:t.either(/\bJSON/,/\b[A-Z][a-z]+([A-Z][a-z]*|\d)*/,/\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,/\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/),className:"title.class",keywords:{_:[...Xo,...Vo]}},b={label:"use_strict",className:"meta",relevance:10,begin:/^\s*['"]use (strict|asm)['"]/},g={variants:[{match:[/function/,/\s+/,r,/(?=\s*\()/]},{match:[/function/,/\s*(?=\()/]}],className:{1:"keyword",3:"title.function"},label:"func.def",contains:[w],illegal:/%/},D={relevance:0,match:/\b[A-Z][A-Z_0-9]+\b/,className:"variable.constant"};function B(le){return t.concat("(?!",le.join("|"),")")}let $={match:t.concat(/\b/,B([...Qo,"super","import","await"].map(le=>`${le}\\s*\\(`)),r,t.lookahead(/\s*\(/)),className:"title.function",relevance:0},K={begin:t.concat(/\./,t.lookahead(t.concat(r,/(?![0-9A-Za-z$_(])/))),end:r,excludeBegin:!0,keywords:"prototype",className:"property",relevance:0},ge={match:[/get|set/,/\s+/,r,/(?=\()/],className:{1:"keyword",3:"title.function"},contains:[{begin:/\(\)/},w]},ve="(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|"+e.UNDERSCORE_IDENT_RE+")\\s*=>",Fe={match:[/const|var|let/,/\s+/,r,/\s*/,/=\s*/,/(async\s*)?/,t.lookahead(ve)],keywords:"async",className:{1:"keyword",3:"title.function"},contains:[w]};return{name:"JavaScript",aliases:["js","jsx","mjs","cjs"],keywords:o,exports:{PARAMS_CONTAINS:R,CLASS_REFERENCE:M},illegal:/#(?![$_A-Za-z])/,contains:[e.SHEBANG({label:"shebang",binary:"node",relevance:5}),b,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,f,h,O,k,x,{match:/\$\d+/},p,M,{scope:"attr",match:r+t.lookahead(":"),relevance:0},Fe,{begin:"("+e.RE_STARTERS_RE+"|\\b(case|return|throw)\\b)\\s*",keywords:"return throw case",relevance:0,contains:[x,e.REGEXP_MODE,{className:"function",begin:ve,returnBegin:!0,end:"\\s*=>",contains:[{className:"params",variants:[{begin:e.UNDERSCORE_IDENT_RE,relevance:0},{className:null,begin:/\(\s*\)/,skip:!0},{begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:R}]}]},{begin:/,/,relevance:0},{match:/\s+/,relevance:0},{variants:[{begin:i.begin,end:i.end},{match:a},{begin:s.begin,"on:begin":s.isTrulyOpeningTag,end:s.end}],subLanguage:"xml",contains:[{begin:s.begin,end:s.end,skip:!0,contains:["self"]}]}]},g,{beginKeywords:"while if switch catch for"},{begin:"\\b(?!function)"+e.UNDERSCORE_IDENT_RE+"\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",returnBegin:!0,label:"func.def",contains:[w,e.inherit(e.TITLE_MODE,{begin:r,className:"title.function"})]},{match:/\.\.\./,relevance:0},K,{match:"\\$"+r,relevance:0},{match:[/\bconstructor(?=\s*\()/],className:{1:"title.function"},contains:[w]},$,D,A,ge,{match:/\$[(.]/}]}}function nh(e){let t=e.regex,n=/[\p{XID_Start}_]\p{XID_Continue}*/u,r=["and","as","assert","async","await","break","case","class","continue","def","del","elif","else","except","finally","for","from","global","if","import","in","is","lambda","lazy","match","nonlocal|10","not","or","pass","raise","return","try","while","with","yield"],i={$pattern:/[A-Za-z]\w+|__\w+__/,keyword:r,built_in:["__import__","abs","aiter","all","anext","any","ascii","bin","bool","breakpoint","bytearray","bytes","callable","chr","classmethod","compile","complex","delattr","dict","dir","divmod","enumerate","eval","exec","filter","float","format","frozendict","frozenset","getattr","globals","hasattr","hash","help","hex","id","input","int","isinstance","issubclass","iter","len","list","locals","map","max","memoryview","min","next","object","oct","open","ord","pow","print","property","range","repr","reversed","round","sentinel","set","setattr","slice","sorted","staticmethod","str","sum","super","tuple","type","vars","zip"],literal:["__debug__","Ellipsis","False","None","NotImplemented","True"],type:["Any","Callable","Coroutine","Dict","List","Literal","Generic","Optional","Sequence","Set","Tuple","Type","Union"]},a={className:"meta",begin:/^(>>>|\.\.\.) /},s={className:"subst",begin:/\{/,end:/\}/,keywords:i,illegal:/#/},o={begin:/\{\{/,relevance:0},l={className:"string",contains:[e.BACKSLASH_ESCAPE],variants:[{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a,o,s]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a,o,s]},{begin:/([uU]|[rR])'/,end:/'/,relevance:10},{begin:/([uU]|[rR])"/,end:/"/,relevance:10},{begin:/([bB]|[bB][rR]|[rR][bB])'/,end:/'/},{begin:/([bB]|[bB][rR]|[rR][bB])"/,end:/"/},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'/,end:/'/,contains:[e.BACKSLASH_ESCAPE,o,s]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"/,end:/"/,contains:[e.BACKSLASH_ESCAPE,o,s]},e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},u="[0-9](_?[0-9])*",d=`(\\b(${u}))?\\.(${u})|\\b(${u})\\.`,p=`\\b|${r.join("|")}`,_={className:"number",relevance:0,variants:[{begin:`(\\b(${u})|(${d}))[eE][+-]?(${u})[jJ]?(?=${p})`},{begin:`(${d})[jJ]?`},{begin:`\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${p})`},{begin:`\\b0[bB](_?[01])+[lL]?(?=${p})`},{begin:`\\b0[oO](_?[0-7])+[lL]?(?=${p})`},{begin:`\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${p})`},{begin:`\\b(${u})[jJ](?=${p})`}]},f={className:"comment",begin:t.lookahead(/# type:/),end:/$/,keywords:i,contains:[{begin:/# type:/},{begin:/#/,end:/\b\B/,endsWithParent:!0}]},h={className:"params",variants:[{className:"",begin:/\(\s*\)/,skip:!0},{begin:/\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:i,contains:["self",a,_,l,e.HASH_COMMENT_MODE]}]};return s.contains=[l,_,a],{name:"Python",aliases:["py","gyp","ipython"],unicodeRegex:!0,keywords:i,illegal:/(<\/|\?)|=>/,contains:[a,_,{scope:"variable.language",match:/\bself\b/},{beginKeywords:"if",relevance:0},{match:/\bor\b/,scope:"keyword"},l,f,e.HASH_COMMENT_MODE,{match:[/\bdef/,/\s+/,n],scope:{1:"keyword",3:"title.function"},contains:[h]},{variants:[{match:[/\bclass/,/\s+/,n,/\s*/,/\(\s*/,n,/\s*\)/]},{match:[/\bclass/,/\s+/,n]}],scope:{1:"keyword",3:"title.class",6:"title.class.inherited"}},{className:"meta",begin:/^[\t ]*@/,end:/(?=#)|$/,contains:[_,h,l]}]}}function ah(e){let t={className:"attr",begin:/(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,relevance:1.01},n={match:/[{}[\],:]/,className:"punctuation",relevance:0},r=["true","false","null"],i={scope:"literal",beginKeywords:r.join(" ")};return{name:"JSON",aliases:["jsonc","json5"],keywords:{literal:r},contains:[t,n,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,i,ih,e.C_LINE_COMMENT_MODE,e.C_BLOCK_COMMENT_MODE],illegal:"\\S"}}function oh(e){let t=e.regex,n=e.COMMENT("--","$"),r={scope:"string",variants:[{begin:/'/,end:/'/,contains:[{match:/''/}]}]},i={begin:/"/,end:/"/,contains:[{match:/""/}]},a=["true","false","unknown"],s=["double precision","large object","with timezone","without timezone"],o=["bigint","binary","blob","boolean","char","character","clob","date","dec","decfloat","decimal","float","int","integer","interval","nchar","nclob","national","numeric","real","row","smallint","time","timestamp","varchar","varying","varbinary"],l=["add","asc","collation","desc","final","first","last","view"],u=["abs","acos","all","allocate","alter","and","any","are","array","array_agg","array_max_cardinality","as","asensitive","asin","asymmetric","at","atan","atomic","authorization","avg","begin","begin_frame","begin_partition","between","bigint","binary","blob","boolean","both","by","call","called","cardinality","cascaded","case","cast","ceil","ceiling","char","char_length","character","character_length","check","classifier","clob","close","coalesce","collate","collect","column","commit","condition","connect","constraint","contains","convert","copy","corr","corresponding","cos","cosh","count","covar_pop","covar_samp","create","cross","cube","cume_dist","current","current_catalog","current_date","current_default_transform_group","current_path","current_role","current_row","current_schema","current_time","current_timestamp","current_path","current_role","current_transform_group_for_type","current_user","cursor","cycle","date","day","deallocate","dec","decimal","decfloat","declare","default","define","delete","dense_rank","deref","describe","deterministic","disconnect","distinct","double","drop","dynamic","each","element","else","empty","end","end_frame","end_partition","end-exec","equals","escape","every","except","exec","execute","exists","exp","external","extract","false","fetch","filter","first_value","float","floor","for","foreign","frame_row","free","from","full","function","fusion","get","global","grant","group","grouping","groups","having","hold","hour","identity","in","indicator","initial","inner","inout","insensitive","insert","int","integer","intersect","intersection","interval","into","is","join","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","language","large","last_value","lateral","lead","leading","left","like","like_regex","listagg","ln","local","localtime","localtimestamp","log","log10","lower","match","match_number","match_recognize","matches","max","member","merge","method","min","minute","mod","modifies","module","month","multiset","national","natural","nchar","nclob","new","no","none","normalize","not","nth_value","ntile","null","nullif","numeric","octet_length","occurrences_regex","of","offset","old","omit","on","one","only","open","or","order","out","outer","over","overlaps","overlay","parameter","partition","pattern","per","percent","percent_rank","percentile_cont","percentile_disc","period","portion","position","position_regex","power","precedes","precision","prepare","primary","procedure","ptf","range","rank","reads","real","recursive","ref","references","referencing","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","release","result","return","returns","revoke","right","rollback","rollup","row","row_number","rows","running","savepoint","scope","scroll","search","second","seek","select","sensitive","session_user","set","show","similar","sin","sinh","skip","smallint","some","specific","specifictype","sql","sqlexception","sqlstate","sqlwarning","sqrt","start","static","stddev_pop","stddev_samp","submultiset","subset","substring","substring_regex","succeeds","sum","symmetric","system","system_time","system_user","table","tablesample","tan","tanh","then","time","timestamp","timezone_hour","timezone_minute","to","trailing","translate","translate_regex","translation","treat","trigger","trim","trim_array","true","truncate","uescape","union","unique","unknown","unnest","update","upper","user","using","value","values","value_of","var_pop","var_samp","varbinary","varchar","varying","versioning","when","whenever","where","width_bucket","window","with","within","without","year"],d=["abs","acos","array_agg","asin","atan","avg","cast","ceil","ceiling","coalesce","corr","cos","cosh","count","covar_pop","covar_samp","cume_dist","dense_rank","deref","element","exp","extract","first_value","floor","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","last_value","lead","listagg","ln","log","log10","lower","max","min","mod","nth_value","ntile","nullif","percent_rank","percentile_cont","percentile_disc","position","position_regex","power","rank","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","row_number","sin","sinh","sqrt","stddev_pop","stddev_samp","substring","substring_regex","sum","tan","tanh","translate","translate_regex","treat","trim","trim_array","unnest","upper","value_of","var_pop","var_samp","width_bucket"],p=["current_catalog","current_date","current_default_transform_group","current_path","current_role","current_schema","current_transform_group_for_type","current_user","session_user","system_time","system_user","current_time","localtime","current_timestamp","localtimestamp"],_=["create table","insert into","primary key","foreign key","not null","alter table","add constraint","grouping sets","on overflow","character set","respect nulls","ignore nulls","nulls first","nulls last","depth first","breadth first"],f=d,h=[...u,...l].filter(w=>!d.includes(w)),O={scope:"variable",match:/@[a-z0-9][a-z0-9_]*/},k={scope:"operator",match:/[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,relevance:0},x={match:t.concat(/\b/,t.either(...f),/\s*\(/),relevance:0,keywords:{built_in:f}};function E(w){return t.concat(/\b/,t.either(...w.map(A=>A.replace(/\s+/,"\\s+"))),/\b/)}let v={scope:"keyword",match:E(_),relevance:0};function R(w,{exceptions:A,when:M}={}){let b=M;return A=A||[],w.map(g=>g.match(/\|\d+$/)||A.includes(g)?g:b(g)?`${g}|0`:g)}return{name:"SQL",case_insensitive:!0,illegal:/[{}]|<\//,keywords:{$pattern:/\b[\w\.]+/,keyword:R(h,{when:w=>w.length<3}),literal:a,type:o,built_in:p},contains:[{scope:"type",match:E(s)},v,x,O,r,i,e.C_NUMBER_MODE,e.C_BLOCK_COMMENT_MODE,n,k]}}function sh(e){let t=e.regex,n=t.concat(/[\p{L}_]/u,t.optional(/[\p{L}0-9_.-]*:/u),/[\p{L}0-9_.-]*/u),r=/[\p{L}0-9._:-]+/u,i={className:"symbol",begin:/&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/},a={begin:/\s/,contains:[{className:"keyword",begin:/#?[a-z_][a-z1-9_-]+/,illegal:/\n/}]},s=e.inherit(a,{begin:/\(/,end:/\)/}),o=e.inherit(e.APOS_STRING_MODE,{className:"string"}),l=e.inherit(e.QUOTE_STRING_MODE,{className:"string"}),u={endsWithParent:!0,illegal:/</,relevance:0,contains:[{className:"attr",begin:r,relevance:0},{begin:/=\s*/,relevance:0,contains:[{className:"string",endsParent:!0,variants:[{begin:/"/,end:/"/,contains:[i]},{begin:/'/,end:/'/,contains:[i]},{begin:/[^\s"'=<>`]+/}]}]}]};return{name:"HTML, XML",aliases:["html","xhtml","rss","atom","xjb","xsd","xsl","plist","wsf","svg"],case_insensitive:!0,unicodeRegex:!0,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,relevance:10,contains:[a,l,o,s,{begin:/\[/,end:/\]/,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,contains:[a,s,l,o]}]}]},e.COMMENT(/<!--/,/-->/,{relevance:10}),{begin:/<!\[CDATA\[/,end:/\]\]>/,relevance:10},i,{className:"meta",end:/\?>/,variants:[{begin:/<\?xml/,relevance:10,contains:[l]},{begin:/<\?[a-z][a-z0-9]+/}]},{className:"tag",begin:/<style(?=\s|>)/,end:/>/,keywords:{name:"style"},contains:[u],starts:{end:/<\/style>/,returnEnd:!0,subLanguage:"css"}},{className:"tag",begin:/<script(?=\s|>)/,end:/>/,keywords:{name:"script"},contains:[u],starts:{end:/<\/script>/,returnEnd:!0,subLanguage:"javascript"}},{className:"tag",begin:/<>|<\/>/},{className:"tag",begin:t.concat(/</,t.lookahead(t.concat(n,t.either(/\/>/,/>/,/\s/)))),end:/\/?>/,contains:[{className:"name",begin:n,relevance:0,starts:u}]},{className:"tag",begin:t.concat(/<\//,t.lookahead(t.concat(n,/>/))),contains:[{className:"name",begin:n,relevance:0},{begin:/>/,relevance:0,endsParent:!0}]}]}}function gh(e){let t=e.regex,n=lh(e),r={begin:/-(webkit|moz|ms|o)-(?=[a-z])/},i="and or not only",a=/@-?\w[\w]*(-\w+)*/,s="[a-zA-Z-][a-zA-Z0-9_-]*",o=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE];return{name:"CSS",case_insensitive:!0,illegal:/[=|'\$]/,keywords:{keyframePosition:"from to"},classNameAliases:{keyframePosition:"selector-tag"},contains:[n.BLOCK_COMMENT,r,n.CSS_NUMBER_MODE,{className:"selector-id",begin:/#[A-Za-z0-9_-]+/,relevance:0},{className:"selector-class",begin:"\\."+s,relevance:0},n.ATTRIBUTE_SELECTOR_MODE,{className:"selector-pseudo",variants:[{begin:":("+ph.join("|")+")"},{begin:":(:)?("+fh.join("|")+")"}]},n.CSS_VARIABLE,{className:"attribute",begin:"\\b("+mh.join("|")+")\\b"},{begin:/:/,end:/[;}{]/,contains:[n.BLOCK_COMMENT,n.HEXCOLOR,n.IMPORTANT,n.CSS_NUMBER_MODE,n.UNICODE_RANGE,...o,{begin:/(url|data-uri)\(/,end:/\)/,relevance:0,keywords:{built_in:"url data-uri"},contains:[...o,{className:"string",begin:/[^)]/,endsWithParent:!0,excludeEnd:!0}]},n.FUNCTION_DISPATCH]},{begin:t.lookahead(/@/),end:"[{;]",relevance:0,illegal:/:/,contains:[{className:"keyword",begin:a},{begin:/\s/,endsWithParent:!0,excludeEnd:!0,relevance:0,keywords:{$pattern:/[a-z-]+/,keyword:i,attribute:hh.join(" ")},contains:[{begin:/[a-z-]+(?=:)/,className:"attribute"},...o,n.CSS_NUMBER_MODE]}]},{className:"selector-tag",begin:"\\b("+dh.join("|")+")\\b"}]}}var zd,Ho,Pd,Ud,$d,qd,Jd,Wd,Zd,Kd,Hd,Go,Ko,Xd,Vd,Xo,Vo,Qo,Qd,eh,rh,ih,lh,ch,uh,dh,hh,ph,fh,mh,bh,ts=vs(()=>{zd=Object.create,Ho=Object.defineProperty,Pd=Object.getOwnPropertyDescriptor,Ud=Object.getOwnPropertyNames,$d=Object.getPrototypeOf,qd=Object.prototype.hasOwnProperty,Jd=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},Wd=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Ud(t))!qd.call(e,i)&&i!==n&&Ho(e,i,{get:()=>t[i],enumerable:!(r=Pd(t,i))||r.enumerable});return e},Zd=(e,t,n)=>(n=e!=null?zd($d(e)):{},Wd(t||!e||!e.__esModule?Ho(n,"default",{value:e,enumerable:!0}):n,e)),Kd=Jd((e,t)=>{function n(m){return m instanceof Map?m.clear=m.delete=m.set=function(){throw new Error("map is read-only")}:m instanceof Set&&(m.add=m.clear=m.delete=function(){throw new Error("set is read-only")}),Object.freeze(m),Object.getOwnPropertyNames(m).forEach(L=>{let W=m[L],de=typeof W;(de==="object"||de==="function")&&!Object.isFrozen(W)&&n(W)}),m}var r=class{constructor(m){m.data===void 0&&(m.data={}),this.data=m.data,this.isMatchIgnored=!1}ignoreMatch(){this.isMatchIgnored=!0}};function i(m){return m.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;")}function a(m,...L){let W=Object.create(null);for(let de in m)W[de]=m[de];return L.forEach(function(de){for(let Ze in de)W[Ze]=de[Ze]}),W}var s="</span>",o=m=>!!m.scope,l=(m,{prefix:L})=>{if(m.startsWith("language:"))return m.replace("language:","language-");if(m.includes(".")){let W=m.split(".");return[`${L}${W.shift()}`,...W.map((de,Ze)=>`${de}${"_".repeat(Ze+1)}`)].join(" ")}return`${L}${m}`},u=class{constructor(m,L){this.buffer="",this.classPrefix=L.classPrefix,m.walk(this)}addText(m){this.buffer+=i(m)}openNode(m){if(!o(m))return;let L=l(m.scope,{prefix:this.classPrefix});this.span(L)}closeNode(m){o(m)&&(this.buffer+=s)}value(){return this.buffer}span(m){this.buffer+=`<span class="${m}">`}},d=(m={})=>{let L={children:[]};return Object.assign(L,m),L},p=class Yo{constructor(){this.rootNode=d(),this.stack=[this.rootNode]}get top(){return this.stack[this.stack.length-1]}get root(){return this.rootNode}add(L){this.top.children.push(L)}openNode(L){let W=d({scope:L});this.add(W),this.stack.push(W)}closeNode(){if(this.stack.length>1)return this.stack.pop()}closeAllNodes(){for(;this.closeNode(););}toJSON(){return JSON.stringify(this.rootNode,null,4)}walk(L){return this.constructor._walk(L,this.rootNode)}static _walk(L,W){return typeof W=="string"?L.addText(W):W.children&&(L.openNode(W),W.children.forEach(de=>this._walk(L,de)),L.closeNode(W)),L}static _collapse(L){typeof L!="string"&&L.children&&(L.children.every(W=>typeof W=="string")?L.children=[L.children.join("")]:L.children.forEach(W=>{Yo._collapse(W)}))}},_=class extends p{constructor(m){super(),this.options=m}addText(m){m!==""&&this.add(m)}startScope(m){this.openNode(m)}endScope(){this.closeNode()}__addSublanguage(m,L){let W=m.root;L&&(W.scope=`language:${L}`),this.add(W)}toHTML(){return new u(this,this.options).value()}finalize(){return this.closeAllNodes(),!0}};function f(m){return m?typeof m=="string"?m:m.source:null}function h(m){return x("(?=",m,")")}function O(m){return x("(?:",m,")*")}function k(m){return x("(?:",m,")?")}function x(...m){return m.map(L=>f(L)).join("")}function E(m){let L=m[m.length-1];return typeof L=="object"&&L.constructor===Object?(m.splice(m.length-1,1),L):{}}function v(...m){return"("+(E(m).capture?"":"?:")+m.map(L=>f(L)).join("|")+")"}function R(m){return new RegExp(m.toString()+"|").exec("").length-1}function w(m,L){let W=m&&m.exec(L);return W&&W.index===0}var A=new RegExp(v(/\[(?:[^\\\]]|\\.)*\]/,/\(\?<(?![=!])[^>]+>/,/\(\?'[^']+'/,/\(\??/,/\\([1-9][0-9]*)/,/\\./));function M(m,{joinWith:L}){let W=0;return m.map(de=>{W+=1;let Ze=W,Ke=f(de),Q="";for(;Ke.length>0;){let H=A.exec(Ke);if(!H){Q+=Ke;break}Q+=Ke.substring(0,H.index),Ke=Ke.substring(H.index+H[0].length),H[0][0]==="\\"&&H[1]?Q+="\\"+String(Number(H[1])+Ze):(Q+=H[0],(H[0]==="("||/^\(\?[<']/.test(H[0]))&&W++)}return Q}).map(de=>`(${de})`).join(L)}var b=/\b\B/,g="[a-zA-Z]\\w*",D="[a-zA-Z_]\\w*",B="\\b\\d+(\\.\\d+)?",$="(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)",K="\\b(0b[01]+)",ge="!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~",ve=(m={})=>{let L=/^#![ ]*\//;return m.binary&&(m.begin=x(L,/.*\b/,m.binary,/\b.*/)),a({scope:"meta",begin:L,end:/$/,relevance:0,"on:begin":(W,de)=>{W.index!==0&&de.ignoreMatch()}},m)},Fe={begin:"\\\\[\\s\\S]",relevance:0},le={scope:"string",begin:"'",end:"'",illegal:"\\n",contains:[Fe]},Re={scope:"string",begin:'"',end:'"',illegal:"\\n",contains:[Fe]},G={begin:/\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/},De=function(m,L,W={}){let de=a({scope:"comment",begin:m,end:L,contains:[]},W);de.contains.push({scope:"doctag",begin:"[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",end:/(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,excludeBegin:!0,relevance:0});let Ze=v("I","a","is","so","us","to","at","if","in","it","on",/[A-Za-z]+['](d|ve|re|ll|t|s|n)/,/[A-Za-z]+[-][a-z]+/,/[A-Za-z][a-z]{2,}/);return de.contains.push({begin:x(/[ ]+/,"(",Ze,/[.]?[:]?([.][ ]|[ ])/,"){3}")}),de},oe=De("//","$"),fe=De("/\\*","\\*/"),X=De("#","$"),Me={scope:"number",begin:B,relevance:0},we={scope:"number",begin:$,relevance:0},Se={scope:"number",begin:K,relevance:0},st={scope:"regexp",begin:/\/(?=[^/\n]*\/)/,end:/\/[gimuy]*/,contains:[Fe,{begin:/\[/,end:/\]/,relevance:0,contains:[Fe]}]},be={scope:"title",begin:g,relevance:0},V={scope:"title",begin:D,relevance:0},Ie={begin:"\\.\\s*"+D,relevance:0},ce=function(m){return Object.assign(m,{"on:begin":(L,W)=>{W.data._beginMatch=L[1]},"on:end":(L,W)=>{W.data._beginMatch!==L[1]&&W.ignoreMatch()}})},me=Object.freeze({__proto__:null,APOS_STRING_MODE:le,BACKSLASH_ESCAPE:Fe,BINARY_NUMBER_MODE:Se,BINARY_NUMBER_RE:K,COMMENT:De,C_BLOCK_COMMENT_MODE:fe,C_LINE_COMMENT_MODE:oe,C_NUMBER_MODE:we,C_NUMBER_RE:$,END_SAME_AS_BEGIN:ce,HASH_COMMENT_MODE:X,IDENT_RE:g,MATCH_NOTHING_RE:b,METHOD_GUARD:Ie,NUMBER_MODE:Me,NUMBER_RE:B,PHRASAL_WORDS_MODE:G,QUOTE_STRING_MODE:Re,REGEXP_MODE:st,RE_STARTERS_RE:ge,SHEBANG:ve,TITLE_MODE:be,UNDERSCORE_IDENT_RE:D,UNDERSCORE_TITLE_MODE:V});function qe(m,L){m.input[m.index-1]==="."&&L.ignoreMatch()}function S(m,L){m.className!==void 0&&(m.scope=m.className,delete m.className)}function q(m,L){L&&m.beginKeywords&&(m.begin="\\b("+m.beginKeywords.split(" ").join("|")+")(?!\\.)(?=\\b|\\s)",m.__beforeBegin=qe,m.keywords=m.keywords||m.beginKeywords,delete m.beginKeywords,m.relevance===void 0&&(m.relevance=0))}function N(m,L){Array.isArray(m.illegal)&&(m.illegal=v(...m.illegal))}function j(m,L){if(m.match){if(m.begin||m.end)throw new Error("begin & end are not supported with match");m.begin=m.match,delete m.match}}function I(m,L){m.relevance===void 0&&(m.relevance=1)}var z=(m,L)=>{if(!m.beforeMatch)return;if(m.starts)throw new Error("beforeMatch cannot be used with starts");let W=Object.assign({},m);Object.keys(m).forEach(de=>{delete m[de]}),m.keywords=W.keywords,m.begin=x(W.beforeMatch,h(W.begin)),m.starts={relevance:0,contains:[Object.assign(W,{endsParent:!0})]},m.relevance=0,delete W.beforeMatch},ie=["of","and","for","in","not","or","if","then","parent","list","value"],Z="keyword";function Ee(m,L,W=Z){let de=Object.create(null);return typeof m=="string"?Ze(W,m.split(" ")):Array.isArray(m)?Ze(W,m):Object.keys(m).forEach(function(Ke){Object.assign(de,Ee(m[Ke],L,Ke))}),de;function Ze(Ke,Q){L&&(Q=Q.map(H=>H.toLowerCase())),Q.forEach(function(H){let se=H.split("|");de[se[0]]=[Ke,Te(se[0],se[1])]})}}function Te(m,L){return L?Number(L):Oe(m)?0:1}function Oe(m){return ie.includes(m.toLowerCase())}var He={},ue=m=>{console.error(m)},Ae=(m,...L)=>{console.log(`WARN: ${m}`,...L)},je=(m,L)=>{He[`${m}/${L}`]||(console.log(`Deprecated as of ${m}. ${L}`),He[`${m}/${L}`]=!0)},Ot=new Error;function Jt(m,L,{key:W}){let de=0,Ze=m[W],Ke={},Q={};for(let H=1;H<=L.length;H++)Q[H+de]=Ze[H],Ke[H+de]=!0,de+=R(L[H-1]);m[W]=Q,m[W]._emit=Ke,m[W]._multi=!0}function lt(m){if(Array.isArray(m.begin)){if(m.skip||m.excludeBegin||m.returnBegin)throw ue("skip, excludeBegin, returnBegin not compatible with beginScope: {}"),Ot;if(typeof m.beginScope!="object"||m.beginScope===null)throw ue("beginScope must be object"),Ot;Jt(m,m.begin,{key:"beginScope"}),m.begin=M(m.begin,{joinWith:""})}}function et(m){if(Array.isArray(m.end)){if(m.skip||m.excludeEnd||m.returnEnd)throw ue("skip, excludeEnd, returnEnd not compatible with endScope: {}"),Ot;if(typeof m.endScope!="object"||m.endScope===null)throw ue("endScope must be object"),Ot;Jt(m,m.end,{key:"endScope"}),m.end=M(m.end,{joinWith:""})}}function kt(m){m.scope&&typeof m.scope=="object"&&m.scope!==null&&(m.beginScope=m.scope,delete m.scope)}function Wt(m){kt(m),typeof m.beginScope=="string"&&(m.beginScope={_wrap:m.beginScope}),typeof m.endScope=="string"&&(m.endScope={_wrap:m.endScope}),lt(m),et(m)}function En(m){function L(Q,H){return new RegExp(f(Q),"m"+(m.case_insensitive?"i":"")+(m.unicodeRegex?"u":"")+(H?"g":""))}class W{constructor(){this.matchIndexes={},this.regexes=[],this.matchAt=1,this.position=0}addRule(H,se){se.position=this.position++,this.matchIndexes[this.matchAt]=se,this.regexes.push([se,H]),this.matchAt+=R(H)+1}compile(){this.regexes.length===0&&(this.exec=()=>null);let H=this.regexes.map(se=>se[1]);this.matcherRe=L(M(H,{joinWith:"|"}),!0),this.lastIndex=0}exec(H){this.matcherRe.lastIndex=this.lastIndex;let se=this.matcherRe.exec(H);if(!se)return null;let Ye=se.findIndex((ht,Lt)=>Lt>0&&ht!==void 0),Je=this.matchIndexes[Ye];return se.splice(0,Ye),Object.assign(se,Je)}}class de{constructor(){this.rules=[],this.multiRegexes=[],this.count=0,this.lastIndex=0,this.regexIndex=0}getMatcher(H){if(this.multiRegexes[H])return this.multiRegexes[H];let se=new W;return this.rules.slice(H).forEach(([Ye,Je])=>se.addRule(Ye,Je)),se.compile(),this.multiRegexes[H]=se,se}resumingScanAtSamePosition(){return this.regexIndex!==0}considerAll(){this.regexIndex=0}addRule(H,se){this.rules.push([H,se]),se.type==="begin"&&this.count++}exec(H){let se=this.getMatcher(this.regexIndex);se.lastIndex=this.lastIndex;let Ye=se.exec(H);if(this.resumingScanAtSamePosition()&&!(Ye&&Ye.index===this.lastIndex)){let Je=this.getMatcher(0);Je.lastIndex=this.lastIndex+1,Ye=Je.exec(H)}return Ye&&(this.regexIndex+=Ye.position+1,this.regexIndex===this.count&&this.considerAll()),Ye}}function Ze(Q){let H=new de;return Q.contains.forEach(se=>H.addRule(se.begin,{rule:se,type:"begin"})),Q.terminatorEnd&&H.addRule(Q.terminatorEnd,{type:"end"}),Q.illegal&&H.addRule(Q.illegal,{type:"illegal"}),H}function Ke(Q,H){let se=Q;if(Q.isCompiled)return se;[S,j,Wt,z].forEach(Je=>Je(Q,H)),m.compilerExtensions.forEach(Je=>Je(Q,H)),Q.__beforeBegin=null,[q,N,I].forEach(Je=>Je(Q,H)),Q.isCompiled=!0;let Ye=null;return typeof Q.keywords=="object"&&Q.keywords.$pattern&&(Q.keywords=Object.assign({},Q.keywords),Ye=Q.keywords.$pattern,delete Q.keywords.$pattern),Ye=Ye||/\w+/,Q.keywords&&(Q.keywords=Ee(Q.keywords,m.case_insensitive)),se.keywordPatternRe=L(Ye,!0),H&&(Q.begin||(Q.begin=/\B|\b/),se.beginRe=L(se.begin),!Q.end&&!Q.endsWithParent&&(Q.end=/\B|\b/),Q.end&&(se.endRe=L(se.end)),se.terminatorEnd=f(se.end)||"",Q.endsWithParent&&H.terminatorEnd&&(se.terminatorEnd+=(Q.end?"|":"")+H.terminatorEnd)),Q.illegal&&(se.illegalRe=L(Q.illegal)),Q.contains||(Q.contains=[]),Q.contains=[].concat(...Q.contains.map(function(Je){return Un(Je==="self"?Q:Je)})),Q.contains.forEach(function(Je){Ke(Je,se)}),Q.starts&&Ke(Q.starts,H),se.matcher=Ze(se),se}if(m.compilerExtensions||(m.compilerExtensions=[]),m.contains&&m.contains.includes("self"))throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");return m.classNameAliases=a(m.classNameAliases||{}),Ke(m)}function pn(m){return m?m.endsWithParent||pn(m.starts):!1}function Un(m){return m.variants&&!m.cachedVariants&&(m.cachedVariants=m.variants.map(function(L){return a(m,{variants:null},L)})),m.cachedVariants?m.cachedVariants:pn(m)?a(m,{starts:m.starts?a(m.starts):null}):Object.isFrozen(m)?a(m):m}var Xt="11.12.0",An=class extends Error{constructor(m,L){super(m),this.name="HTMLInjectionError",this.html=L}},fn=i,$n=a,qn=Symbol("nomatch"),fr=7,Cn=function(m){let L=Object.create(null),W=Object.create(null),de=[],Ze=!0,Ke="Could not find the language '{}', did you forget to load/include a language module?",Q={disableAutodetect:!0,name:"Plain text",contains:[]},H={ignoreUnescapedHTML:!1,throwUnescapedHTML:!1,noHighlightRe:/^(no-?highlight)$/i,languageDetectRe:/\blang(?:uage)?-([\w-]+)\b/i,classPrefix:"hljs-",cssSelector:"pre code",languages:null,__emitter:_};function se(P){return H.noHighlightRe.test(P)}function Ye(P){let ne=P.className+" ";ne+=P.parentNode?P.parentNode.className:"";let ye=H.languageDetectRe.exec(ne);if(ye){let Le=It(ye[1]);return Le||(Ae(Ke.replace("{}",ye[1])),Ae("Falling back to no-highlight mode for this block.",P)),Le?ye[1]:"no-highlight"}return ne.split(/\s+/).find(Le=>se(Le)||It(Le))}function Je(P,ne,ye){let Le="",Xe="";typeof ne=="object"?(Le=P,ye=ne.ignoreIllegals,Xe=ne.language):(je("10.7.0","highlight(lang, code, ...args) has been deprecated."),je("10.7.0",`Please use highlight(code, options) instead.
https://github.com/highlightjs/highlight.js/issues/2277`),Xe=P,Le=ne),ye===void 0&&(ye=!0);let ct={code:Le,language:Xe};Zt("before:highlight",ct);let Ft=ct.result?ct.result:ht(ct.language,ct.code,ye);return Ft.code=ct.code,Zt("after:highlight",Ft),Ft}function ht(P,ne,ye,Le){let Xe=Object.create(null);function ct(J,te){return J.keywords[te]}function Ft(){if(!he.keywords){it.addText(Ne);return}let J=0;he.keywordPatternRe.lastIndex=0;let te=he.keywordPatternRe.exec(Ne),_e="";for(;te;){_e+=Ne.substring(J,te.index);let ke=Et.case_insensitive?te[0].toLowerCase():te[0],at=ct(he,ke);if(at){let[gt,bn]=at;if(it.addText(_e),_e="",Xe[ke]=(Xe[ke]||0)+1,Xe[ke]<=fr&&(Kt+=bn),gt.startsWith("_"))_e+=te[0];else{let Ct=Et.classNameAliases[gt]||gt;wt(te[0],Ct)}}else _e+=te[0];J=he.keywordPatternRe.lastIndex,te=he.keywordPatternRe.exec(Ne)}_e+=Ne.substring(J),it.addText(_e)}function On(){if(Ne==="")return;let J=null;if(typeof he.subLanguage=="string"){if(!L[he.subLanguage]){it.addText(Ne);return}J=ht(he.subLanguage,Ne,!0,Hn[he.subLanguage]),Hn[he.subLanguage]=J._top}else J=mn(Ne,he.subLanguage.length?he.subLanguage:null);he.relevance>0&&(Kt+=J.relevance),it.__addSublanguage(J._emitter,J.language)}function tt(){he.subLanguage!=null?On():Ft(),Ne=""}function wt(J,te){J!==""&&(it.startScope(te),it.addText(J),it.endScope())}function Fn(J,te){let _e=1,ke=te.length-1;for(;_e<=ke;){if(!J._emit[_e]){_e++;continue}let at=Et.classNameAliases[J[_e]]||J[_e],gt=te[_e];at?wt(gt,at):(Ne=gt,Ft(),Ne=""),_e++}}function en(J,te){return J.scope&&typeof J.scope=="string"&&it.openNode(Et.classNameAliases[J.scope]||J.scope),J.beginScope&&(J.beginScope._wrap?(wt(Ne,Et.classNameAliases[J.beginScope._wrap]||J.beginScope._wrap),Ne=""):J.beginScope._multi&&(Fn(J.beginScope,te),Ne="")),he=Object.create(J,{parent:{value:he}}),he}function Tn(J,te,_e){let ke=w(J.endRe,_e);if(ke){if(J["on:end"]){let at=new r(J);J["on:end"](te,at),at.isMatchIgnored&&(ke=!1)}if(ke){for(;J.endsParent&&J.parent;)J=J.parent;return J}}if(J.endsWithParent)return Tn(J.parent,te,_e)}function Hr(J){return he.matcher.regexIndex===0?(Ne+=J[0],1):(Yn=!0,0)}function Yr(J){let te=J[0],_e=J.rule,ke=new r(_e),at=[_e.__beforeBegin,_e["on:begin"]];for(let gt of at)if(gt&&(gt(J,ke),ke.isMatchIgnored))return Hr(te);return _e.skip?Ne+=te:(_e.excludeBegin&&(Ne+=te),tt(),!_e.returnBegin&&!_e.excludeBegin&&(Ne=te)),en(_e,J),_e.returnBegin?0:te.length}function Gr(J){let te=J[0],_e=ne.substring(J.index),ke=Tn(he,J,_e);if(!ke)return qn;let at=he;he.endScope&&he.endScope._wrap?(tt(),wt(te,he.endScope._wrap)):he.endScope&&he.endScope._multi?(tt(),Fn(he.endScope,J)):at.skip?Ne+=te:(at.returnEnd||at.excludeEnd||(Ne+=te),tt(),at.excludeEnd&&(Ne=te));do he.scope&&it.closeNode(),!he.skip&&!he.subLanguage&&(Kt+=he.relevance),he=he.parent;while(he!==ke.parent);return ke.starts&&en(ke.starts,J),at.returnEnd?0:te.length}function _r(){let J=[];for(let te=he;te!==Et;te=te.parent)te.scope&&J.unshift(te.scope);J.forEach(te=>it.openNode(te))}let tn={};function Zn(J,te){let _e=te&&te[0];if(Ne+=J,_e==null)return tt(),0;if(tn.type==="begin"&&te.type==="end"&&tn.index===te.index&&_e===""){if(Ne+=ne.slice(te.index,te.index+1),!Ze){let ke=new Error(`0 width match regex (${P})`);throw ke.languageName=P,ke.badRule=tn.rule,ke}return 1}if(tn=te,te.type==="begin")return Yr(te);if(te.type==="illegal"&&!ye){let ke=new Error('Illegal lexeme "'+_e+'" for mode "'+(he.scope||"<unnamed>")+'"');throw ke.mode=he,ke}else if(te.type==="end"){let ke=Gr(te);if(ke!==qn)return ke}if(te.type==="illegal"&&_e==="")return te.index===ne.length||(Ne+=`
`),1;if(gn>1e5&&gn>te.index*3)throw new Error("potential infinite loop, way more iterations than matches");return Ne+=_e,_e.length}let Et=It(P);if(!Et)throw ue(Ke.replace("{}",P)),new Error('Unknown language: "'+P+'"');let Xr=En(Et),Kn="",he=Le||Xr,Hn={},it=new H.__emitter(H);_r();let Ne="",Kt=0,At=0,gn=0,Yn=!1;try{if(Et.__emitTokens)Et.__emitTokens(ne,it);else{for(he.matcher.considerAll();;){gn++,Yn?Yn=!1:he.matcher.considerAll(),he.matcher.lastIndex=At;let J=he.matcher.exec(ne);if(!J)break;let te=ne.substring(At,J.index),_e=Zn(te,J);At=J.index+_e}Zn(ne.substring(At))}return it.finalize(),Kn=it.toHTML(),{language:P,value:Kn,relevance:Kt,illegal:!1,_emitter:it,_top:he}}catch(J){if(J.message&&J.message.includes("Illegal"))return{language:P,value:fn(ne),illegal:!0,relevance:0,_illegalBy:{message:J.message,index:At,context:ne.slice(At-100,At+100),mode:J.mode,resultSoFar:Kn},_emitter:it};if(Ze)return{language:P,value:fn(ne),illegal:!1,relevance:0,errorRaised:J,_emitter:it,_top:he};throw J}}function Lt(P){let ne={value:fn(P),illegal:!1,relevance:0,_top:Q,_emitter:new H.__emitter(H)};return ne._emitter.addText(P),ne}function mn(P,ne){ne=ne||H.languages||Object.keys(L);let ye=Lt(P),Le=ne.filter(It).filter(Qt).map(tt=>ht(tt,P,!1));Le.unshift(ye);let Xe=Le.sort((tt,wt)=>{if(tt.relevance!==wt.relevance)return wt.relevance-tt.relevance;if(tt.language&&wt.language){if(It(tt.language).supersetOf===wt.language)return 1;if(It(wt.language).supersetOf===tt.language)return-1}return 0}),[ct,Ft]=Xe,On=ct;return On.secondBest=Ft,On}function mr(P,ne,ye){let Le=ne&&W[ne]||ye;P.classList.add("hljs"),P.classList.add(`language-${Le}`)}function Jn(P){let ne=null,ye=Ye(P);if(se(ye))return;if(Zt("before:highlightElement",{el:P,language:ye}),P.dataset.highlighted){console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.",P);return}if(P.children.length>0&&(H.ignoreUnescapedHTML||(console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk."),console.warn("https://github.com/highlightjs/highlight.js/wiki/security"),console.warn("The element with unescaped HTML:"),console.warn(P)),H.throwUnescapedHTML))throw new An("One of your code blocks includes unescaped HTML.",P.innerHTML);ne=P;let Le=ne.textContent,Xe=ye?Je(Le,{language:ye,ignoreIllegals:!0}):mn(Le);P.innerHTML=Xe.value,P.dataset.highlighted="yes",mr(P,ye,Xe.language),P.result={language:Xe.language,re:Xe.relevance,relevance:Xe.relevance},Xe.secondBest&&(P.secondBest={language:Xe.secondBest.language,relevance:Xe.secondBest.relevance}),Zt("after:highlightElement",{el:P,result:Xe,text:Le})}function qr(P){H=$n(H,P)}let Wn=()=>{Dn(),je("10.6.0","initHighlighting() deprecated.  Use highlightAll() now.")};function Jr(){Dn(),je("10.6.0","initHighlightingOnLoad() deprecated.  Use highlightAll() now.")}let Rn=!1;function Dn(){function P(){Dn()}if(document.readyState==="loading"){Rn||window.addEventListener("DOMContentLoaded",P,!1),Rn=!0;return}document.querySelectorAll(H.cssSelector).forEach(Jn)}function Wr(P,ne){let ye=null;try{ye=ne(m)}catch(Le){if(ue("Language definition for '{}' could not be registered.".replace("{}",P)),Ze)ue(Le);else throw Le;ye=Q}ye.name||(ye.name=P),L[P]=ye,ye.rawDefinition=ne.bind(null,m),ye.aliases&&We(ye.aliases,{languageName:P})}function Vt(P){delete L[P];for(let ne of Object.keys(W))W[ne]===P&&delete W[ne]}function Zr(){return Object.keys(L)}function It(P){return P=(P||"").toLowerCase(),L[P]||L[W[P]]}function We(P,{languageName:ne}){typeof P=="string"&&(P=[P]),P.forEach(ye=>{W[ye.toLowerCase()]=ne})}function Qt(P){let ne=It(P);return ne&&!ne.disableAutodetect}function Sn(P){P["before:highlightBlock"]&&!P["before:highlightElement"]&&(P["before:highlightElement"]=ne=>{P["before:highlightBlock"](Object.assign({block:ne.el},ne))}),P["after:highlightBlock"]&&!P["after:highlightElement"]&&(P["after:highlightElement"]=ne=>{P["after:highlightBlock"](Object.assign({block:ne.el},ne))})}function Kr(P){Sn(P),de.push(P)}function gr(P){let ne=de.indexOf(P);ne!==-1&&de.splice(ne,1)}function Zt(P,ne){let ye=P;de.forEach(function(Le){Le[ye]&&Le[ye](ne)})}function br(P){return je("10.7.0","highlightBlock will be removed entirely in v12.0"),je("10.7.0","Please use highlightElement now."),Jn(P)}Object.assign(m,{highlight:Je,highlightAuto:mn,highlightAll:Dn,highlightElement:Jn,highlightBlock:br,configure:qr,initHighlighting:Wn,initHighlightingOnLoad:Jr,registerLanguage:Wr,unregisterLanguage:Vt,listLanguages:Zr,getLanguage:It,registerAliases:We,autoDetection:Qt,inherit:$n,addPlugin:Kr,removePlugin:gr}),m.debugMode=function(){Ze=!1},m.safeMode=function(){Ze=!0},m.versionString=Xt,m.regex={concat:x,lookahead:h,either:v,optional:k,anyNumberOfTimes:O};for(let P in me)typeof me[P]=="object"&&n(me[P]);return Object.assign(m,me),m},Mt=Cn({});Mt.newInstance=()=>Cn({}),t.exports=Mt,Mt.HighlightJS=Mt,Mt.default=Mt}),Hd=Zd(Kd(),1),Go=Hd.default;Ko="[A-Za-z$_][0-9A-Za-z$_]*",Xd=["as","in","of","if","for","while","finally","var","new","function","do","return","void","else","break","catch","instanceof","with","throw","case","default","try","switch","continue","typeof","delete","let","yield","const","class","debugger","async","await","static","import","from","export","extends","using"],Vd=["true","false","null","undefined","NaN","Infinity"],Xo=["Object","Function","Boolean","Symbol","Math","Date","Number","BigInt","String","RegExp","Array","Float32Array","Float64Array","Int8Array","Uint8Array","Uint8ClampedArray","Int16Array","Int32Array","Uint16Array","Uint32Array","BigInt64Array","BigUint64Array","Set","Map","WeakSet","WeakMap","ArrayBuffer","SharedArrayBuffer","Atomics","DataView","JSON","Promise","Generator","GeneratorFunction","AsyncFunction","Reflect","Proxy","Intl","WebAssembly"],Vo=["Error","EvalError","InternalError","RangeError","ReferenceError","SyntaxError","TypeError","URIError"],Qo=["setInterval","setTimeout","clearInterval","clearTimeout","require","exports","eval","isFinite","isNaN","parseFloat","parseInt","decodeURI","decodeURIComponent","encodeURI","encodeURIComponent","escape","unescape"],Qd=["arguments","this","super","console","window","document","localStorage","sessionStorage","module","self","global"],eh=[].concat(Qo,Xo,Vo);rh="([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity",ih={scope:"number",match:rh,relevance:0};lh=e=>({IMPORTANT:{scope:"meta",begin:"!important"},BLOCK_COMMENT:e.C_BLOCK_COMMENT_MODE,HEXCOLOR:{scope:"number",begin:/#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/},UNICODE_RANGE:{scope:"number",begin:/\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/},FUNCTION_DISPATCH:{className:"built_in",begin:/[\w-]+(?=\()/},ATTRIBUTE_SELECTOR_MODE:{scope:"selector-attr",begin:/\[/,end:/\]/,illegal:"$",contains:[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},CSS_NUMBER_MODE:{scope:"number",begin:e.NUMBER_RE+"(%|em|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|px|deg|grad|rad|turn|s|ms|Hz|kHz|dpi|dpcm|dppx)?",relevance:0},CSS_VARIABLE:{className:"attr",begin:/--[A-Za-z_][A-Za-z0-9_-]*/}}),ch=["a","abbr","address","article","aside","audio","b","blockquote","body","button","canvas","caption","cite","code","dd","del","details","dfn","div","dl","dt","em","fieldset","figcaption","figure","footer","form","h1","h2","h3","h4","h5","h6","header","hgroup","html","i","iframe","img","input","ins","kbd","label","legend","li","main","mark","menu","nav","object","ol","optgroup","option","p","picture","q","quote","samp","section","select","source","span","strong","summary","sup","table","tbody","td","textarea","tfoot","th","thead","time","tr","ul","var","video"],uh=["defs","g","marker","mask","pattern","svg","switch","symbol","feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feFlood","feGaussianBlur","feImage","feMerge","feMorphology","feOffset","feSpecularLighting","feTile","feTurbulence","linearGradient","radialGradient","stop","circle","ellipse","image","line","path","polygon","polyline","rect","text","use","textPath","tspan","foreignObject","clipPath"],dh=[...ch,...uh],hh=["any-hover","any-pointer","aspect-ratio","color","color-gamut","color-index","device-aspect-ratio","device-height","device-width","display-mode","forced-colors","grid","height","hover","inverted-colors","monochrome","orientation","overflow-block","overflow-inline","pointer","prefers-color-scheme","prefers-contrast","prefers-reduced-motion","prefers-reduced-transparency","resolution","scan","scripting","update","width","min-width","max-width","min-height","max-height"].sort().reverse(),ph=["active","any-link","blank","checked","current","default","defined","dir","disabled","drop","empty","enabled","first","first-child","first-of-type","fullscreen","future","focus","focus-visible","focus-within","has","host","host-context","hover","indeterminate","in-range","invalid","is","lang","last-child","last-of-type","left","link","local-link","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","only-child","only-of-type","optional","out-of-range","past","placeholder-shown","read-only","read-write","required","right","root","scope","target","target-within","user-invalid","valid","visited","where"].sort().reverse(),fh=["after","backdrop","before","cue","cue-region","first-letter","first-line","grammar-error","marker","part","placeholder","selection","slotted","spelling-error"].sort().reverse(),mh=["accent-color","align-content","align-items","align-self","alignment-baseline","all","anchor-name","animation","animation-composition","animation-delay","animation-direction","animation-duration","animation-fill-mode","animation-iteration-count","animation-name","animation-play-state","animation-range","animation-range-end","animation-range-start","animation-timeline","animation-timing-function","appearance","aspect-ratio","backdrop-filter","backface-visibility","background","background-attachment","background-blend-mode","background-clip","background-color","background-image","background-origin","background-position","background-position-x","background-position-y","background-repeat","background-size","baseline-shift","block-size","border","border-block","border-block-color","border-block-end","border-block-end-color","border-block-end-style","border-block-end-width","border-block-start","border-block-start-color","border-block-start-style","border-block-start-width","border-block-style","border-block-width","border-bottom","border-bottom-color","border-bottom-left-radius","border-bottom-right-radius","border-bottom-style","border-bottom-width","border-collapse","border-color","border-end-end-radius","border-end-start-radius","border-image","border-image-outset","border-image-repeat","border-image-slice","border-image-source","border-image-width","border-inline","border-inline-color","border-inline-end","border-inline-end-color","border-inline-end-style","border-inline-end-width","border-inline-start","border-inline-start-color","border-inline-start-style","border-inline-start-width","border-inline-style","border-inline-width","border-left","border-left-color","border-left-style","border-left-width","border-radius","border-right","border-right-color","border-right-style","border-right-width","border-spacing","border-start-end-radius","border-start-start-radius","border-style","border-top","border-top-color","border-top-left-radius","border-top-right-radius","border-top-style","border-top-width","border-width","bottom","box-align","box-decoration-break","box-direction","box-flex","box-flex-group","box-lines","box-ordinal-group","box-orient","box-pack","box-shadow","box-sizing","break-after","break-before","break-inside","caption-side","caret-color","clear","clip","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","color-scheme","column-count","column-fill","column-gap","column-rule","column-rule-color","column-rule-style","column-rule-width","column-span","column-width","columns","contain","contain-intrinsic-block-size","contain-intrinsic-height","contain-intrinsic-inline-size","contain-intrinsic-size","contain-intrinsic-width","container","container-name","container-type","content","content-visibility","corner-bottom-left-shape","corner-bottom-right-shape","corner-shape","corner-top-left-shape","corner-top-right-shape","counter-increment","counter-reset","counter-set","cue","cue-after","cue-before","cursor","cx","cy","direction","display","dominant-baseline","empty-cells","enable-background","field-sizing","fill","fill-opacity","fill-rule","filter","flex","flex-basis","flex-direction","flex-flow","flex-grow","flex-shrink","flex-wrap","float","flood-color","flood-opacity","flow","font","font-display","font-family","font-feature-settings","font-kerning","font-language-override","font-optical-sizing","font-palette","font-size","font-size-adjust","font-smooth","font-smoothing","font-stretch","font-style","font-synthesis","font-synthesis-position","font-synthesis-small-caps","font-synthesis-style","font-synthesis-weight","font-variant","font-variant-alternates","font-variant-caps","font-variant-east-asian","font-variant-emoji","font-variant-ligatures","font-variant-numeric","font-variant-position","font-variation-settings","font-weight","forced-color-adjust","gap","glyph-orientation-horizontal","glyph-orientation-vertical","grid","grid-area","grid-auto-columns","grid-auto-flow","grid-auto-rows","grid-column","grid-column-end","grid-column-start","grid-gap","grid-row","grid-row-end","grid-row-start","grid-template","grid-template-areas","grid-template-columns","grid-template-rows","hanging-punctuation","height","hyphenate-character","hyphenate-limit-chars","hyphens","icon","image-orientation","image-rendering","image-resolution","ime-mode","initial-letter","initial-letter-align","inline-size","inset","inset-area","inset-block","inset-block-end","inset-block-start","inset-inline","inset-inline-end","inset-inline-start","isolation","justify-content","justify-items","justify-self","kerning","left","letter-spacing","lighting-color","line-break","line-height","line-height-step","list-style","list-style-image","list-style-position","list-style-type","margin","margin-block","margin-block-end","margin-block-start","margin-bottom","margin-inline","margin-inline-end","margin-inline-start","margin-left","margin-right","margin-top","margin-trim","marker","marker-end","marker-mid","marker-start","marks","mask","mask-border","mask-border-mode","mask-border-outset","mask-border-repeat","mask-border-slice","mask-border-source","mask-border-width","mask-clip","mask-composite","mask-image","mask-mode","mask-origin","mask-position","mask-repeat","mask-size","mask-type","masonry-auto-flow","math-depth","math-shift","math-style","max-block-size","max-height","max-inline-size","max-width","min-block-size","min-height","min-inline-size","min-width","mix-blend-mode","nav-down","nav-index","nav-left","nav-right","nav-up","none","normal","object-fit","object-position","offset","offset-anchor","offset-distance","offset-path","offset-position","offset-rotate","opacity","order","orphans","outline","outline-color","outline-offset","outline-style","outline-width","overflow","overflow-anchor","overflow-block","overflow-clip-margin","overflow-inline","overflow-wrap","overflow-x","overflow-y","overlay","overscroll-behavior","overscroll-behavior-block","overscroll-behavior-inline","overscroll-behavior-x","overscroll-behavior-y","padding","padding-block","padding-block-end","padding-block-start","padding-bottom","padding-inline","padding-inline-end","padding-inline-start","padding-left","padding-right","padding-top","page","page-break-after","page-break-before","page-break-inside","paint-order","pause","pause-after","pause-before","perspective","perspective-origin","place-content","place-items","place-self","pointer-events","position","position-anchor","position-visibility","print-color-adjust","quotes","r","resize","rest","rest-after","rest-before","right","rotate","row-gap","ruby-align","ruby-position","scale","scroll-behavior","scroll-margin","scroll-margin-block","scroll-margin-block-end","scroll-margin-block-start","scroll-margin-bottom","scroll-margin-inline","scroll-margin-inline-end","scroll-margin-inline-start","scroll-margin-left","scroll-margin-right","scroll-margin-top","scroll-padding","scroll-padding-block","scroll-padding-block-end","scroll-padding-block-start","scroll-padding-bottom","scroll-padding-inline","scroll-padding-inline-end","scroll-padding-inline-start","scroll-padding-left","scroll-padding-right","scroll-padding-top","scroll-snap-align","scroll-snap-stop","scroll-snap-type","scroll-timeline","scroll-timeline-axis","scroll-timeline-name","scrollbar-color","scrollbar-gutter","scrollbar-width","shape-image-threshold","shape-margin","shape-outside","shape-rendering","speak","speak-as","src","stop-color","stop-opacity","stroke","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","table-layout","text-align","text-align-all","text-align-last","text-anchor","text-combine-upright","text-decoration","text-decoration-color","text-decoration-line","text-decoration-skip","text-decoration-skip-ink","text-decoration-style","text-decoration-thickness","text-emphasis","text-emphasis-color","text-emphasis-position","text-emphasis-style","text-indent","text-justify","text-orientation","text-overflow","text-rendering","text-shadow","text-size-adjust","text-transform","text-underline-offset","text-underline-position","text-wrap","text-wrap-mode","text-wrap-style","timeline-scope","top","touch-action","transform","transform-box","transform-origin","transform-style","transition","transition-behavior","transition-delay","transition-duration","transition-property","transition-timing-function","translate","unicode-bidi","unicode-range","user-modify","user-select","vector-effect","vertical-align","view-timeline","view-timeline-axis","view-timeline-inset","view-timeline-name","view-transition-name","visibility","voice-balance","voice-duration","voice-family","voice-pitch","voice-range","voice-rate","voice-stress","voice-volume","white-space","white-space-collapse","widows","width","will-change","word-break","word-spacing","word-wrap","writing-mode","x","y","z-index","zoom"].sort().reverse();for(let[e,t]of Object.entries({c:Yd,cpp:Gd,javascript:th,python:nh,json:ah,sql:oh,xml:sh,css:gh}))Go.registerLanguage(e,t);bh=Go});var xh={};Ki(xh,{canRender:()=>cs,dispose:()=>$i,render:()=>kh});var dt={type:"string",minLength:1,maxLength:1200},Vn={type:"number",minimum:-1e12,maximum:1e12},ni={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_-]{0,39}$"},xt=e=>({type:"object",properties:e,required:Object.keys(e),additionalProperties:!1}),rn=(e,t=1,n=48)=>({type:"array",items:e,minItems:t,maxItems:n}),Nn={length:{mm:[.001,0],cm:[.01,0],m:[1,0],km:[1e3,0]},mass:{mg:[1e-6,0],g:[.001,0],kg:[1,0]},time:{s:[1,0],min:[60,0],h:[3600,0]},temperature:{"\xB0C":[1,273.15],K:[1,0],"\xB0F":[5/9,255.3722222222222]}},Hi={enum:Object.values(Nn).flatMap(Object.keys)},kr=[["flashcards","\u8BB0\u5FC6\u5361",xt({cards:rn(xt({front:dt,back:dt}))}),{cards:[{front:"\u901F\u5EA6\u7684\u56FD\u9645\u5355\u4F4D\u662F\u4EC0\u4E48\uFF1F",back:"\u7C73\u6BCF\u79D2\uFF0C\u8BB0\u4F5C m/s\u3002"},{front:"\u5300\u901F\u8FD0\u52A8\u4E2D\uFF0C\u600E\u6837\u6C42\u8DEF\u7A0B\uFF1F",back:"\u8DEF\u7A0B\u7B49\u4E8E\u901F\u5EA6\u4E58\u65F6\u95F4\u3002"}]},"\u6BCF\u5F20\u5361\u53EA\u95EE\u4E00\u4E2A\u53EF\u56DE\u5FC6\u7684\u95EE\u9898\uFF0C\u80CC\u9762\u7ED9\u51FA\u7B54\u6848\u548C\u7B80\u77ED\u89E3\u91CA\u3002"],["glossary","\u672F\u8BED\u8868",xt({entries:rn(xt({term:dt,definition:dt}))}),{entries:[{term:"\u659C\u7387",definition:"\u6A2A\u5750\u6807\u6BCF\u589E\u52A0\u4E00\u4E2A\u5355\u4F4D\u65F6\uFF0C\u76F4\u7EBF\u4E0A\u7EB5\u5750\u6807\u7684\u6539\u53D8\u91CF\u3002"}]},"\u672F\u8BED\u53EF\u68C0\u7D22\uFF0C\u6BCF\u6761\u5B9A\u4E49\u5E94\u80FD\u72EC\u7ACB\u9605\u8BFB\u3002"],["source-card","\u8D44\u6599\u6765\u6E90",xt({sources:rn(xt({title:dt,publisher:dt,url:{type:"string",maxLength:2048,pattern:"^https?://"},note:dt}),1,24)}),{sources:[{title:"\u56FD\u9645\u5355\u4F4D\u5236",publisher:"\u56FD\u9645\u8BA1\u91CF\u5C40",url:"https://www.bipm.org/en/measurement-units",note:"\u7528\u4E8E\u6838\u5BF9\u5355\u4F4D\u540D\u79F0\u3001\u7B26\u53F7\u548C\u91CF\u7EB2\u3002"}]},"\u8BF4\u660E\u6BCF\u6761\u6765\u6E90\u652F\u6301\u54EA\u4E2A\u7ED3\u8BBA\uFF0C\u586B\u5199\u53EF\u6838\u9A8C\u7684\u8D44\u6599\u540D\u3001\u53D1\u5E03\u65B9\u548C HTTP(S) \u5730\u5740\u3002"],["order-practice","\u6392\u5E8F\u7EC3\u4E60",xt({prompt:dt,steps:rn(dt,2,20)}),{prompt:"\u6309\u6D4B\u91CF\u6D41\u7A0B\u6392\u5217\u64CD\u4F5C",steps:["\u68C0\u67E5\u96F6\u70B9","\u8FDB\u884C\u6D4B\u91CF","\u8BB0\u5F55\u8BFB\u6570\u4E0E\u5355\u4F4D"]},"steps \u6309\u6B63\u786E\u987A\u5E8F\u5199\u5165\uFF0C\u9605\u8BFB\u5668\u6253\u4E71\u5C55\u793A\u3002\u6BCF\u4E00\u6B65\u987B\u53EF\u533A\u5206\u3002"],["branching","\u5206\u652F\u63A8\u6F14",xt({start:ni,nodes:rn(xt({id:ni,text:dt,choices:rn(xt({label:dt,to:ni}),0,8)}),1,32)}),{start:"start",nodes:[{id:"start",text:"\u4E24\u7EC4\u6D4B\u91CF\u76F8\u5DEE\u8F83\u5927\uFF0C\u53EF\u4EE5\u5148\u68C0\u67E5\u4EC0\u4E48\uFF1F",choices:[{label:"\u91CF\u7A0B\u548C\u5355\u4F4D",to:"units"},{label:"\u6D4B\u91CF\u6761\u4EF6",to:"condition"}]},{id:"units",text:"\u7EDF\u4E00\u91CF\u7A0B\u4E0E\u5355\u4F4D\u540E\u518D\u6BD4\u8F83\u8BFB\u6570\u3002",choices:[]},{id:"condition",text:"\u8BB0\u5F55\u73AF\u5883\u4E0E\u64CD\u4F5C\u5DEE\u5F02\uFF0C\u63A7\u5236\u6761\u4EF6\u540E\u91CD\u590D\u6D4B\u91CF\u3002",choices:[]}]},"\u8282\u70B9 id \u552F\u4E00\uFF0C\u6240\u6709\u5206\u652F\u4ECE start \u53EF\u8FBE\u5E76\u5230\u8FBE\u7EC8\u70B9\u3002\u7EC8\u70B9 choices \u4E3A\u7A7A\u3002"],["parameter-sweep","\u53C2\u6570\u626B\u63CF",xt({expression:{...dt,maxLength:256},from:Vn,to:Vn,samples:{type:"integer",minimum:2,maximum:64},xLabel:dt,yLabel:dt}),{expression:"x^2",from:-2,to:2,samples:5,xLabel:"x",yLabel:"x\xB2"},"\u53EA\u4F7F\u7528\u767D\u540D\u5355\u6570\u5B66\u8868\u8FBE\u5F0F\u548C\u81EA\u53D8\u91CF x\u3002\u8BF4\u660E\u8F93\u5165\u3001\u8F93\u51FA\u548C\u5355\u4F4D\uFF0C\u533A\u95F4\u542B\u4E24\u4E2A\u7AEF\u70B9\u3002"],["linear-fit","\u7EBF\u6027\u62DF\u5408",xt({xLabel:dt,yLabel:dt,points:rn(xt({x:Vn,y:Vn}),2,64)}),{xLabel:"\u65F6\u95F4 (s)",yLabel:"\u8DEF\u7A0B (m)",points:[{x:0,y:.1},{x:1,y:2},{x:2,y:4.1}]},"\u5199\u660E\u5750\u6807\u5355\u4F4D\uFF0C\u81F3\u5C11\u4F7F\u7528\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807\u3002\u68C0\u67E5\u659C\u7387\u3001\u622A\u8DDD\u3001\u6B8B\u5DEE\u4E0E\u51B3\u5B9A\u7CFB\u6570\u3002"],["unit-converter","\u5355\u4F4D\u6362\u7B97",xt({dimension:{enum:Object.keys(Nn)},from:Hi,to:Hi,value:Vn}),{dimension:"length",from:"cm",to:"m",value:125},"\u4EC5\u6BD4\u8F83\u540C\u4E00\u91CF\u7EB2\u7684\u5355\u4F4D\u3002\u6E29\u5EA6\u91C7\u7528\u542B\u504F\u79FB\u91CF\u7684\u6362\u7B97\u3002"],["lab-notebook","\u5B9E\u9A8C\u8BB0\u5F55",xt({prompt:dt,prompts:rn(dt,1,8)}),{prompt:"\u8BB0\u5F55\u5C0F\u8F66\u8FD0\u52A8\u5B9E\u9A8C",prompts:["\u5199\u4E0B\u5B9E\u9A8C\u5047\u8BBE\u548C\u5355\u4F4D\u3002","\u8BB0\u5F55\u4E00\u6B21\u6D4B\u91CF\u548C\u53EF\u80FD\u7684\u8BEF\u5DEE\u3002","\u6BD4\u8F83\u89C2\u5BDF\u7ED3\u679C\u4E0E\u9884\u6D4B\u3002"]},"\u53EA\u5199\u5B9E\u9A8C\u8981\u6C42\u548C\u8BB0\u5F55\u63D0\u7EB2\u3002\u6210\u5458\u7684\u4F5C\u7B54\u4FDD\u5B58\u5728\u4E2A\u4EBA\u5B9E\u9A8C\u8BB0\u5F55\u4E2D\u3002"]],Rt=Object.create(null);for(let[e,t]of kr)Rt[e]=t;function an(e,t){switch(e){case"flashcards":return t.cards.map(n=>n.front+" \u2014 "+n.back);case"glossary":return t.entries.map(n=>n.term+" \xB7 "+n.definition);case"source-card":return t.sources.map(n=>n.title+"\uFF08"+n.publisher+"\uFF09 "+n.note+" "+n.url);case"order-practice":return[t.prompt,...t.steps.map((n,r)=>r+1+". "+n)];case"branching":return t.nodes.map(n=>n.text+(n.choices.length?" \u2192 "+n.choices.map(r=>r.label).join(" / "):""));case"parameter-sweep":return[t.yLabel+" = "+t.expression,t.xLabel+" \u2208 ["+t.from+", "+t.to+"]"];case"linear-fit":return[t.xLabel+" / "+t.yLabel,...t.points.map(n=>n.x+", "+n.y)];case"unit-converter":return[t.value+" "+t.from+" \u2192 "+t.to];case"lab-notebook":return[t.prompt,...t.prompts];default:return[]}}var pe={type:"string",maxLength:65536},ot={type:"number"},As={type:"boolean"},Yi={},Qn={type:"array",items:pe,maxItems:512},Ve=(e,t=256)=>({type:"array",items:e,maxItems:t}),Be=(e,t=[])=>({type:"object",properties:e,required:t}),Mn=(...e)=>({enum:e}),xr=Be({source:pe},["source"]),er={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_]{0,31}$"},ri={type:["string","number","boolean","null"]},on={type:["number","string"]},Cs=Be({key:er,label:pe,kind:Mn("range","number","text","switch","select","radio","multi","segment","button"),min:ot,max:ot,step:ot,value:Yi,options:Qn},["key","label","kind","value"]),Rs=Be({kind:Mn("line","circle","text","rect","polyline","arrow"),x:on,y:on,x2:on,y2:on,r:on,w:on,h:on,text:pe,points:Ve(Ve(on,2)),color:pe,when:pe,dragX:er,dragY:er},["kind"]),Ds=Ve(Cs,24),Ss=Be({label:pe,expr:pe,xExpr:pe,from:ot,to:ot,color:pe,fill:As},["expr"]),Gi=Be({kind:Mn("bar","line","area","pie","scatter","radar","heatmap","histogram","boxplot","graph","sankey","metric"),labels:Qn,series:Ve(Be({name:pe,values:Ve(Yi,2e3)},["name","values"]),32),links:Ve(Be({source:pe,target:pe,value:ot},["source","target"])),source:pe,xLabel:pe,yLabel:pe},["kind","series"]),ii=Be({columns:Qn,rows:Ve(Ve(ri,64),2e3),source:pe},["columns","rows"]),vr={type:"integer",minimum:0,maximum:63},Os=Be({...ii.properties,leftColumn:vr,rightColumn:vr},["columns","rows","leftColumn","rightColumn"]),Fs=Be({groupColumn:vr,operation:Mn("count","sum"),valueColumn:vr},["groupColumn","operation"]),Ts=Be({domain:Ve(ot,4),controls:Ds,derived:{type:"object",additionalProperties:pe},curves:Ve(Ss,12),marks:Ve(Rs,128),outputs:Ve(Be({label:pe,expr:pe},["label","expr"]),32),svg:pe,bindings:Ve(Be({id:pe,attribute:pe,expr:pe},["id","attribute","expr"]),64),onSelect:Be({key:er}),table:Be({...ii.properties,filter:pe,join:Os},["columns","rows"]),chart:Be({...Gi.properties,aggregate:Fs},["kind","series"]),clock:Be({key:er,min:ot,max:ot,step:ot,ms:ot},["key","max","step"])}),Ns=Be({title:pe,text:pe,line:{type:"integer",minimum:1},variables:{type:"object",additionalProperties:ri},array:Ve(ri,256),active:Ve({type:"integer",minimum:0},256),bars:Ve(ot,256),svg:pe},["title"]),Ms=Be({source:pe,language:pe,steps:Ve(Ns,256)},["steps"]),Ls=Be({questions:Ve(Be({kind:Mn("single","multiple","boolean","text"),prompt:pe,choices:Qn,answer:{type:["array","string","boolean"]},explanation:pe,hints:Qn,svg:pe},["kind","prompt","answer"]),32)},["questions"]),Is=Be({items:Ve(Be({title:pe,blocks:Ve({type:"object"},64)},["title","blocks"]),24)},["items"]),Bs=Be({width:ot,height:ot,background:pe,shapes:Ve(Be({id:pe,kind:Mn("rect","circle","line","arrow","text"),x:ot,y:ot,w:ot,h:ot,angle:ot,text:pe,fill:pe,stroke:pe,group:pe,from:pe,to:pe},["id","kind","x","y","w","h"]),256),backdrop:pe},["shapes"]),js={key:"a",label:"\u7CFB\u6570 a",kind:"range",min:-3,max:3,step:.1,value:1},zs={domain:[-5,5,-5,5],controls:[js],derived:{},curves:[{label:"y = ax",expr:"a*x"}],marks:[],outputs:[{label:"\u5F53\u524D\u7CFB\u6570",expr:"a"}]},Ps={steps:[{title:"\u7B2C\u4E00\u6B65",text:"\u8BF4\u660E\u672C\u6B65\u89C2\u5BDF\u5230\u7684\u53D8\u5316\u3002"}]},Us={items:[{title:"\u7B2C\u4E00\u90E8\u5206",blocks:[]}]},$s=[...kr,["markdown","\u6B63\u6587",xr,{source:""},"\u6587\u6863\u94FE\u63A5\u3001\u516C\u5F0F\u3001\u8868\u683C\u4E0E\u811A\u6CE8"],["svg","SVG \u56FE\u5F62",xr,{source:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="steelblue"/></svg>'},"\u7F29\u653E\u3001\u5168\u5C4F\u4E0E\u5BFC\u51FA"],["mermaid","\u7ED3\u6784\u56FE",xr,{source:`flowchart LR
  A[\u5F00\u59CB] --> B[\u7ED3\u675F]`},"\u6E90\u7801\u3001\u7F29\u653E\u4E0E\u5BFC\u51FA"],["math","\u6570\u5B66\u516C\u5F0F",xr,{source:"y=ax^2+bx+c"},"\u653E\u5927\u516C\u5F0F"],["code","\u4EE3\u7801",Be({source:pe,language:pe},["source"]),{language:"text",source:""},"\u884C\u53F7\u3001\u8BED\u6CD5\u9AD8\u4EAE\u3001\u590D\u5236"],["chart","\u6570\u636E\u56FE\u8868",Gi,{kind:"bar",labels:["\u7532","\u4E59"],series:[{name:"\u6B21\u6570",values:[1,2]}]},"\u56FE\u4F8B\u3001\u7F29\u653E\u3001\u67E5\u770B\u6570\u636E\u3001\u4E0B\u8F7D"],["data-table","\u6570\u636E\u8868\u683C",ii,{columns:["\u9879\u76EE","\u6570\u91CF"],rows:[["\u7532",1],["\u4E59",2]]},"\u641C\u7D22\u3001\u6392\u5E8F\u3001CSV \u5BFC\u51FA"],...[["function","\u51FD\u6570\u5B9E\u9A8C"],["geometry","\u51E0\u4F55\u5B9E\u9A8C"],["interactive","\u4EA4\u4E92\u5B9E\u9A8C"],["controls","\u53C2\u6570\u63A7\u5236\u5668"]].map(([e,t])=>[e,t,Ts,zs,"\u53C2\u6570\u3001\u66F2\u7EBF\u3001\u56FE\u5143\u3001\u6570\u636E\u3001\u91CD\u7F6E"]),...[["steps","\u5206\u6B65\u8BB2\u89E3"],["animation","\u52A8\u753B\u6F14\u793A"],["code-trace","\u4EE3\u7801\u8FFD\u8E2A"]].map(([e,t])=>[e,t,Ms,Ps,"\u6B65\u8FDB\u3001\u56DE\u653E\u3001\u901F\u5EA6"]),["quiz","\u81EA\u6D4B",Ls,{questions:[{kind:"single",prompt:"\u8BF7\u9009\u62E9\u7B54\u6848",choices:["\u9009\u9879\u4E00","\u9009\u9879\u4E8C"],answer:"\u9009\u9879\u4E00",hints:[],explanation:""}]},"\u4F5C\u7B54\u3001\u63D0\u793A\u3001\u89E3\u6790\u3001\u91CD\u8BD5"],...[["tabs","\u6807\u7B7E\u9875"],["collapse","\u6298\u53E0"],["comparison","\u5BF9\u6BD4"],["columns","\u591A\u5217"],["cards","\u5361\u7247\u7EC4\u5408"],["callout","\u63D0\u793A\u8BF4\u660E"]].map(([e,t])=>[e,t,Is,Us,"\u5D4C\u5957\u7EC4\u4EF6"]),["drawing","\u81EA\u7531\u7ED8\u56FE",Bs,{width:640,height:360,shapes:[]},"\u56FE\u5143\u7F16\u8F91\u4E0E SVG \u5BFC\u51FA"],["sandbox","\u9AD8\u7EA7\u5B9E\u9A8C\u9759\u6001\u8BF4\u660E",Be({source:pe}),{source:""},"\u9759\u6001\u964D\u7EA7"]],yn=Object.freeze(Object.fromEntries($s.map(([e,t,n,r,i])=>[e,{type:e,label:t,schema:n,defaults:r,interaction:i,version:1,editor:kr.some(([a])=>a===e)?"learning":e==="drawing"?"drawing":"properties",reader:e,theme:"inherit",security:e==="sandbox"?"disabled":"declarative",fallback:"text",export:"static"}])));var qs=Object.create,Tr=Object.defineProperty,Js=Object.getOwnPropertyDescriptor,Ws=Object.getOwnPropertyNames,Zs=Object.getPrototypeOf,Ks=Object.prototype.hasOwnProperty,Hs=(e,t,n)=>t in e?Tr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ys=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},Ua=(e,t)=>{for(var n in t)Tr(e,n,{get:t[n],enumerable:!0})},Gs=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Ws(t))!Ks.call(e,i)&&i!==n&&Tr(e,i,{get:()=>t[i],enumerable:!(r=Js(t,i))||r.enumerable});return e},Xs=(e,t,n)=>(n=e!=null?qs(Zs(e)):{},Gs(t||!e||!e.__esModule?Tr(n,"default",{value:e,enumerable:!0}):n,e)),pt=(e,t,n)=>Hs(e,typeof t!="symbol"?t+"":t,n),Vs=Ys((e,t)=>{((n,r)=>{typeof define=="function"&&define.amd?define([],r):typeof t=="object"&&typeof e<"u"?t.exports=r():n.Papa=r()})(e,function n(){var r=typeof self<"u"?self:typeof window<"u"?window:r!==void 0?r:{},i=!r.document&&!!r.postMessage,a=r.IS_PAPA_WORKER||!1,s={},o=0,l={};function u(b){return b.charCodeAt(0)===65279?b.slice(1):b}function d(b){this._handle=null,this._finished=!1,this._completed=!1,this._halted=!1,this._input=null,this._baseIndex=0,this._partialLine="",this._rowCount=0,this._start=0,this._nextChunk=null,this.isFirstChunk=!0,this._completeResults={data:[],errors:[],meta:{}},function(g){var D=w(g);D.chunkSize=parseInt(D.chunkSize),g.step||g.chunk||(D.chunkSize=null),this._handle=new O(D),(this._handle.streamer=this)._config=D}.call(this,b),this.parseChunk=function(g,D){var B=parseInt(this._config.skipFirstNLines)||0;if(this.isFirstChunk&&0<B){let K=this._config.newline;K||($=this._config.quoteChar||'"',K=this._handle.guessLineEndings(g,$)),g=[...g.split(K).slice(B)].join(K)}this.isFirstChunk&&M(this._config.beforeFirstChunk)&&($=this._config.beforeFirstChunk(g))!==void 0&&(g=$),this.isFirstChunk=!1,this._halted=!1;var B=this._partialLine+g,$=(this._partialLine="",this._handle.parse(B,this._baseIndex,!this._finished));if(!this._handle.paused()&&!this._handle.aborted()){if(g=$.meta.cursor,B=(this._finished||(this._partialLine=B.substring(g-this._baseIndex),this._baseIndex=g),$&&$.data&&(this._rowCount+=$.data.length),this._finished||this._config.preview&&this._rowCount>=this._config.preview),a)r.postMessage({results:$,workerId:l.WORKER_ID,finished:B});else if(M(this._config.chunk)&&!D){if(this._config.chunk($,this._handle),this._handle.paused()||this._handle.aborted())return void(this._halted=!0);this._completeResults=$=void 0}return this._config.step||this._config.chunk||(this._completeResults.data=this._completeResults.data.concat($.data),this._completeResults.errors=this._completeResults.errors.concat($.errors),this._completeResults.meta=$.meta),this._completed||!B||!M(this._config.complete)||$&&$.meta.aborted||(this._config.complete(this._completeResults,this._input),this._completed=!0),B||$&&$.meta.paused||this._nextChunk(),$}this._halted=!0},this._sendError=function(g){M(this._config.error)?this._config.error(g):a&&this._config.error&&r.postMessage({workerId:l.WORKER_ID,error:g,finished:!1})}}function p(b){var g;(b=b||{}).chunkSize||(b.chunkSize=l.RemoteChunkSize),d.call(this,b),this._nextChunk=i?function(){this._readChunk(),this._chunkLoaded()}:function(){this._readChunk()},this.stream=function(D){this._input=D,this._nextChunk()},this._readChunk=function(){if(this._finished)this._chunkLoaded();else{if(g=new XMLHttpRequest,this._config.withCredentials&&(g.withCredentials=this._config.withCredentials),i||(g.onload=A(this._chunkLoaded,this),g.onerror=A(this._chunkError,this)),g.ontimeout=A(this._chunkTimeout,this),g.open(this._config.downloadRequestBody?"POST":"GET",this._input,!i),this._config.downloadTimeout&&!i&&(g.timeout=this._config.downloadTimeout),this._config.downloadRequestHeaders){var D,B=this._config.downloadRequestHeaders;for(D in B)g.setRequestHeader(D,B[D])}var $;this._config.chunkSize&&($=this._start+this._config.chunkSize-1,g.setRequestHeader("Range","bytes="+this._start+"-"+$));try{g.send(this._config.downloadRequestBody)}catch(K){this._chunkError(K.message)}i&&g.status===0&&this._chunkError()}},this._chunkLoaded=function(){g.readyState===4&&(g.status<200||400<=g.status?this._chunkError():(this._start+=this._config.chunkSize||g.responseText.length,this._finished=!this._config.chunkSize||this._start>=(D=>(D=D.getResponseHeader("Content-Range"))!==null?parseInt(D.substring(D.lastIndexOf("/")+1)):-1)(g),this.parseChunk(g.responseText)))},this._chunkError=function(D){D=g.statusText||D,this._sendError(new Error(D))},this._chunkTimeout=function(){this._chunkError("Request timed out after "+this._config.downloadTimeout+"ms")}}function _(b){(b=b||{}).chunkSize||(b.chunkSize=l.LocalChunkSize),d.call(this,b);var g,D,B=typeof FileReader<"u";this.stream=function($){this._input=$,D=$.slice||$.webkitSlice||$.mozSlice,B?((g=new FileReader).onload=A(this._chunkLoaded,this),g.onerror=A(this._chunkError,this)):g=new FileReaderSync,this._nextChunk()},this._nextChunk=function(){this._finished||this._config.preview&&!(this._rowCount<this._config.preview)||this._readChunk()},this._readChunk=function(){var $=this._input,K=(this._config.chunkSize&&(K=Math.min(this._start+this._config.chunkSize,this._input.size),$=D.call($,this._start,K)),g.readAsText($,this._config.encoding));B||this._chunkLoaded({target:{result:K}})},this._chunkLoaded=function($){this._start+=this._config.chunkSize,this._finished=!this._config.chunkSize||this._start>=this._input.size,this.parseChunk($.target.result)},this._chunkError=function(){this._sendError(g.error)}}function f(b){var g;d.call(this,b=b||{}),this.stream=function(D){return g=D,this._nextChunk()},this._nextChunk=function(){var D,B;if(!this._finished)return D=this._config.chunkSize,g=D?(B=g.substring(0,D),g.substring(D)):(B=g,""),this._finished=!g,this.parseChunk(B)}}function h(b){d.call(this,b=b||{});var g=[],D=!0,B=!1;this.pause=function(){d.prototype.pause.apply(this,arguments),this._input.pause()},this.resume=function(){d.prototype.resume.apply(this,arguments),this._input.resume()},this.stream=function($){this._input=$,this._input.on("data",this._streamData),this._input.on("end",this._streamEnd),this._input.on("error",this._streamError)},this._checkIsFinished=function(){B&&g.length===1&&(this._finished=!0)},this._nextChunk=function(){this._checkIsFinished(),g.length?this.parseChunk(g.shift()):D=!0},this._streamData=A(function($){try{g.push(typeof $=="string"?$:$.toString(this._config.encoding)),D&&(D=!1,this._checkIsFinished(),this.parseChunk(g.shift()))}catch(K){this._streamError(K)}},this),this._streamError=A(function($){this._streamCleanUp(),this._sendError($)},this),this._streamEnd=A(function(){this._streamCleanUp(),B=!0,this._streamData("")},this),this._streamCleanUp=A(function(){this._input.removeListener("data",this._streamData),this._input.removeListener("end",this._streamEnd),this._input.removeListener("error",this._streamError)},this)}function O(b){var g,D,B,$,K=Math.pow(2,53),ge=-K,ve=/^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/,Fe=/^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/,le=this,Re=0,G=0,De=!1,oe=!1,fe=[],X={data:[],errors:[],meta:{}};function Me(be){return b.skipEmptyLines==="greedy"?be.join("").trim()==="":be.length===1&&be[0].length===0}function we(){if(X&&B&&(st("Delimiter","UndetectableDelimiter","Unable to auto-detect delimiting character; defaulted to '"+l.DefaultDelimiter+"'"),B=!1),b.skipEmptyLines&&(X.data=X.data.filter(function(me){return!Me(me)})),Se()){let me=function(qe){fe.push(qe)};var be=me;if(X)if(Array.isArray(X.data[0])){for(var V=0;Se()&&V<X.data.length;V++)X.data[V].forEach(me);X.data.splice(0,1)}else X.data.forEach(me)}function Ie(me,qe){for(var S=b.header?{}:[],q=0;q<me.length;q++){var N=q,j=me[q],j=((I,z)=>(ie=>(b.dynamicTypingFunction&&b.dynamicTyping[ie]===void 0&&(b.dynamicTyping[ie]=b.dynamicTypingFunction(ie)),(b.dynamicTyping[ie]||b.dynamicTyping)===!0))(I)?z==="true"||z==="TRUE"||z!=="false"&&z!=="FALSE"&&((ie=>{if(ve.test(ie)&&(ie=parseFloat(ie),ge<ie&&ie<K))return 1})(z)?parseFloat(z):Fe.test(z)?new Date(z):z===""?null:z):z)(N=b.header?q>=fe.length?"__parsed_extra":fe[q]:N,j=b.transform?b.transform(j,N):j);N==="__parsed_extra"?(S[N]=S[N]||[],S[N].push(j)):S[N]=j}return b.header&&(q>fe.length?st("FieldMismatch","TooManyFields","Too many fields: expected "+fe.length+" fields but parsed "+q,G+qe):q<fe.length&&st("FieldMismatch","TooFewFields","Too few fields: expected "+fe.length+" fields but parsed "+q,G+qe)),S}var ce;X&&(b.header||b.dynamicTyping||b.transform)&&(ce=1,!X.data.length||Array.isArray(X.data[0])?(X.data=X.data.map(Ie),ce=X.data.length):X.data=Ie(X.data,0),b.header&&X.meta&&(X.meta.fields=fe),G+=ce)}function Se(){return b.header&&fe.length===0}function st(be,V,Ie,ce){be={type:be,code:V,message:Ie},ce!==void 0&&(be.row=ce),X.errors.push(be)}M(b.step)&&($=b.step,b.step=function(be){X=be,Se()?we():(we(),X.data.length!==0&&(Re+=be.data.length,b.preview&&Re>b.preview?D.abort():(X.data=X.data[0],$(X,le))))}),this.parse=function(be,V,Ie){var ce=b.quoteChar||'"',ce=(b.newline||(b.newline=this.guessLineEndings(be,ce)),B=!1,b.delimiter?M(b.delimiter)&&(b.delimiter=b.delimiter(be),X.meta.delimiter=b.delimiter):((ce=((me,qe,S,q,N)=>{var j,I,z,ie;N=N||[",","	","|",";",l.RECORD_SEP,l.UNIT_SEP];for(var Z=0;Z<N.length;Z++){for(var Ee,Te=N[Z],Oe=0,He=0,ue=0,Ae=(z=void 0,new x({comments:q,delimiter:Te,newline:qe,preview:10}).parse(me)),je=0;je<Ae.data.length;je++)S&&Me(Ae.data[je])?ue++:(Ee=Ae.data[je].length,He+=Ee,z===void 0?z=Ee:0<Ee&&(Oe+=Math.abs(Ee-z),z=Ee));0<Ae.data.length&&(He/=Ae.data.length-ue),1.99<He&&(I===void 0||Oe<I||Oe===I&&ie<He)&&(I=Oe,j=Te,ie=He)}return{successful:!!(b.delimiter=j),bestDelimiter:j}})(be,b.newline,b.skipEmptyLines,b.comments,b.delimitersToGuess)).successful?b.delimiter=ce.bestDelimiter:(B=!0,b.delimiter=l.DefaultDelimiter),X.meta.delimiter=b.delimiter),w(b));return ce.header=Se(),b.preview&&b.header&&ce.preview++,g=be,D=new x(ce),X=D.parse(g,V,Ie),we(),De?{meta:{paused:!0}}:X||{meta:{paused:!1}}},this.paused=function(){return De},this.pause=function(){De=!0,D.abort(),g=M(b.chunk)?"":g.substring(D.getCharIndex())},this.resume=function(){le.streamer._halted?(De=!1,le.streamer.parseChunk(g,!0)):setTimeout(le.resume,3)},this.aborted=function(){return oe},this.abort=function(){oe=!0,D.abort(),X.meta.aborted=!0,M(b.complete)&&b.complete(X),g=""},this.guessLineEndings=function(me,ce){me=me.substring(0,1048576);var ce=new RegExp(k(ce)+"([^]*?)"+k(ce),"gm"),Ie=(me=me.replace(ce,"")).split("\r"),ce=me.split(`
`),me=1<ce.length&&ce[0].length<Ie[0].length;if(Ie.length===1||me)return`
`;for(var qe=0,S=0;S<Ie.length;S++)Ie[S][0]===`
`&&qe++;return qe>=Ie.length/2?`\r
`:"\r"}}function k(b){return b.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function x(b){var g=(b=b||{}).delimiter,D=b.newline,B=b.comments,$=b.step,K=b.preview,ge=b.fastMode,ve=null,Fe=!1,le=b.quoteChar==null?'"':b.quoteChar,Re=le;if(b.escapeChar!==void 0&&(Re=b.escapeChar),(typeof g!="string"||-1<l.BAD_DELIMITERS.indexOf(g))&&(g=","),B===g)throw new Error("Comment character same as delimiter");B===!0?B="#":(typeof B!="string"||-1<l.BAD_DELIMITERS.indexOf(B))&&(B=!1),D!==`
`&&D!=="\r"&&D!==`\r
`&&(D=`
`);var G=0,De=!1;this.parse=function(oe,fe,X){if(typeof oe!="string")throw new Error("Input must be a string");var Me=oe.length,we=g.length,Se=D.length,st=B.length,be=M($),V=[],Ie=[],ce=[],me=G=0;if(!oe)return Oe();if(ge||ge!==!1&&oe.indexOf(le)===-1){for(var qe=oe.split(D),S=0;S<qe.length;S++){if(ce=qe[S],G+=ce.length,S!==qe.length-1)G+=D.length;else if(X)return Oe();if(!B||ce.substring(0,st)!==B){if(be){if(V=[],ie(ce.split(g)),He(),De)return Oe()}else ie(ce.split(g));if(K&&K<=S)return V=V.slice(0,K),Oe(!0)}}return Oe()}for(var q=oe.indexOf(g,G),N=oe.indexOf(D,G),j=new RegExp(k(Re)+k(le),"g"),I=oe.indexOf(le,G);;)if(oe[G]===le)for(I=G,G++;;){if((I=oe.indexOf(le,I+1))===-1)return X||Ie.push({type:"Quotes",code:"MissingQuotes",message:"Quoted field unterminated",row:V.length,index:G}),Ee();if(I===Me-1)return Ee(oe.substring(G,I).replace(j,le));if(le===Re&&oe[I+1]===Re)I++;else if(le===Re||I===0||oe[I-1]!==Re){q!==-1&&q<I+1&&(q=oe.indexOf(g,I+1));var z=Z((N=N!==-1&&N<I+1?oe.indexOf(D,I+1):N)===-1?q:Math.min(q,N));if(oe.substr(I+1+z,we)===g){ce.push(oe.substring(G,I).replace(j,le)),oe[G=I+1+z+we]!==le&&(I=oe.indexOf(le,G)),q!==-1&&q<G&&(q=oe.indexOf(g,G)),N!==-1&&N<G&&(N=oe.indexOf(D,G));break}if(z=Z(N),oe.substring(I+1+z,I+1+z+Se)===D){if(ce.push(oe.substring(G,I).replace(j,le)),Te(I+1+z+Se),q!==-1&&q<G&&(q=oe.indexOf(g,G)),I=oe.indexOf(le,G),be&&(He(),De))return Oe();if(K&&V.length>=K)return Oe(!0);break}Ie.push({type:"Quotes",code:"InvalidQuotes",message:"Trailing quote on quoted field is malformed",row:V.length,index:G}),I++}}else if(B&&ce.length===0&&oe.substring(G,G+st)===B){if(N===-1)return Oe();G=N+Se,N=oe.indexOf(D,G),q!==-1&&q<G&&(q=oe.indexOf(g,G))}else if(q!==-1&&(q<N||N===-1))ce.push(oe.substring(G,q)),G=q+we,q=oe.indexOf(g,G);else{if(N===-1)break;if(ce.push(oe.substring(G,N)),Te(N+Se),be&&(He(),De))return Oe();if(K&&V.length>=K)return Oe(!0)}return Ee();function ie(ue){V.push(ue),me=G}function Z(ue){var Ae=0;return Ae=ue!==-1&&(ue=oe.substring(I+1,ue))&&ue.trim()===""?ue.length:Ae}function Ee(ue){return X||(ue===void 0&&(ue=oe.substring(G)),ce.push(ue),G=Me,ie(ce),be&&He()),Oe()}function Te(ue){G=ue,ie(ce),ce=[],N=oe.indexOf(D,G)}function Oe(ue){if(b.header&&!fe&&V.length&&!Fe){var Ae=V[0],je=Object.create(null),Ot=new Set(Ae);let Jt=!1;for(let lt=0;lt<Ae.length;lt++){let et=u(Ae[lt]);if(je[et=M(b.transformHeader)?b.transformHeader(et,lt):et]){let kt,Wt=je[et];for(;kt=et+"_"+Wt,Wt++,Ot.has(kt););Ot.add(kt),Ae[lt]=kt,je[et]++,Jt=!0,(ve=ve===null?{}:ve)[kt]=et}else je[et]=1,Ae[lt]=et;Ot.add(et)}Jt&&console.warn("Duplicate headers found and renamed."),Fe=!0}return{data:V,errors:Ie,meta:{delimiter:g,linebreak:D,aborted:De,truncated:!!ue,cursor:me+(fe||0),renamedHeaders:ve}}}function He(){$(Oe()),V=[],Ie=[]}},this.abort=function(){De=!0},this.getCharIndex=function(){return G}}function E(b){var g=b.data,D=s[g.workerId],B=!1;if(g.error)D.userError(g.error,g.file);else if(g.results&&g.results.data){var $={abort:function(){B=!0,v(g.workerId,{data:[],errors:[],meta:{aborted:!0}})},pause:R,resume:R};if(M(D.userStep)){for(var K=0;K<g.results.data.length&&(D.userStep({data:g.results.data[K],errors:g.results.errors,meta:g.results.meta},$),!B);K++);delete g.results}else M(D.userChunk)&&(D.userChunk(g.results,$,g.file),delete g.results)}g.finished&&!B&&v(g.workerId,g.results)}function v(b,g){var D=s[b];M(D.userComplete)&&D.userComplete(g),D.terminate(),delete s[b]}function R(){throw new Error("Not implemented.")}function w(b){if(typeof b!="object"||b===null)return b;var g,D=Array.isArray(b)?[]:{};for(g in b)D[g]=w(b[g]);return D}function A(b,g){return function(){b.apply(g,arguments)}}function M(b){return typeof b=="function"}return l.parse=function(b,g){var D=(g=g||{}).dynamicTyping||!1;if(M(D)&&(g.dynamicTypingFunction=D,D={}),g.dynamicTyping=D,g.transform=!!M(g.transform)&&g.transform,g.downloadTimeout!==void 0){var D=parseInt(g.downloadTimeout);if(isNaN(D))throw new Error("Config downloadTimeout value ("+g.downloadTimeout+") not parsable by parseInt(val).");g.downloadTimeout=D}if(!g.worker||!l.WORKERS_SUPPORTED)return D=null,l.NODE_STREAM_INPUT,typeof b=="string"?(b=u(b),D=new(g.download?p:f)(g)):b.readable===!0&&M(b.read)&&M(b.on)?D=new h(g):(r.File&&b instanceof File||b instanceof Object)&&(D=new _(g)),D.stream(b);(D=(()=>{var B;return!!l.WORKERS_SUPPORTED&&(B=(()=>{var $=r.URL||r.webkitURL||null,K=n.toString();return l.BLOB_URL||(l.BLOB_URL=$.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ","(",K,")();"],{type:"text/javascript"})))})(),(B=new r.Worker(B)).onmessage=E,B.id=o++,s[B.id]=B)})()).userStep=g.step,D.userChunk=g.chunk,D.userComplete=g.complete,D.userError=g.error,g.step=M(g.step),g.chunk=M(g.chunk),g.complete=M(g.complete),g.error=M(g.error),delete g.worker,D.postMessage({input:b,config:g,workerId:D.id})},l.unparse=function(b,g){var D=!1,B=!0,$=",",K=`\r
`,ge='"',ve=ge+ge,Fe=!1,le=null,Re=!1,G=((()=>{if(typeof g=="object"){if(typeof g.delimiter!="string"||l.BAD_DELIMITERS.filter(function(fe){return g.delimiter.indexOf(fe)!==-1}).length||($=g.delimiter),typeof g.quotes!="boolean"&&typeof g.quotes!="function"&&!Array.isArray(g.quotes)||(D=g.quotes),typeof g.skipEmptyLines!="boolean"&&typeof g.skipEmptyLines!="string"||(Fe=g.skipEmptyLines),typeof g.newline=="string"&&(K=g.newline),typeof g.quoteChar=="string"&&(ge=g.quoteChar,ve=ge+ge),typeof g.header=="boolean"&&(B=g.header),Array.isArray(g.columns)){if(g.columns.length===0)throw new Error("Option columns is empty");le=g.columns}g.escapeChar!==void 0&&(ve=g.escapeChar+ge),g.escapeFormulae instanceof RegExp?Re=g.escapeFormulae:typeof g.escapeFormulae=="boolean"&&g.escapeFormulae&&(Re=/^[=+\-@\t\r].*$/)}})(),new RegExp(k(ge),"g"));if(typeof b=="string"&&(b=JSON.parse(b)),Array.isArray(b)){if(!b.length)return De(le,b,Fe);if(Array.isArray(b[0]))return De(null,b,Fe);if(typeof b[0]=="object")return De(le||Object.keys(b[0]),b,Fe)}else if(typeof b=="object")return typeof b.data=="string"&&(b.data=JSON.parse(b.data)),Array.isArray(b.data)&&(b.fields||(b.fields=b.meta&&b.meta.fields||le),b.fields||(b.fields=Array.isArray(b.data[0])?b.fields:typeof b.data[0]=="object"?Object.keys(b.data[0]):[]),Array.isArray(b.data[0])||typeof b.data[0]=="object"||(b.data=[b.data])),De(b.fields||[],b.data||[],Fe);throw new Error("Unable to serialize unrecognized input");function De(fe,X,Me){var we="",Se=(typeof fe=="string"&&(fe=JSON.parse(fe)),typeof X=="string"&&(X=JSON.parse(X)),Array.isArray(fe)&&0<fe.length),st=!Array.isArray(X[0]);if(Se&&B){for(var be=0;be<fe.length;be++)0<be&&(we+=$),we+=oe(fe[be],be);0<X.length&&(we+=K)}for(var V=0;V<X.length;V++){var Ie=(Se?fe:X[V]).length,ce=!1,me=Se?Object.keys(X[V]).length===0:X[V].length===0;if(Me&&!Se&&(ce=Me==="greedy"?X[V].join("").trim()==="":X[V].length===1&&(X[V][0]==null||X[V][0].length===0)),Me==="greedy"&&Se){for(var qe=[],S=0;S<Ie;S++){var q=st?fe[S]:S;qe.push(X[V][q])}ce=qe.join("").trim()===""}if(!ce){for(var N=0;N<Ie;N++){0<N&&!me&&(we+=$);var j=Se&&st?fe[N]:N;we+=oe(X[V][j],N)}V<X.length-1&&(!Me||0<Ie&&!me)&&(we+=K)}}return we}function oe(fe,X){var Me,we,Se;return fe==null?"":fe.constructor===Date?isNaN(fe.getTime())?"":fe.toISOString():(Se=!1,Me=fe.toString(),Re&&typeof fe!="number"&&typeof fe!="bigint"&&typeof fe!="boolean"&&Re.test(Me)&&(fe=Me="'"+Me,Se=!0),we=Me.replace(G,ve),(Se=Se||D===!0||typeof D=="function"&&D(fe,X)||Array.isArray(D)&&D[X]||((st,be)=>{for(var V=0;V<be.length;V++)if(-1<st.indexOf(be[V]))return!0;return!1})(we,l.BAD_DELIMITERS)||-1<we.indexOf($)||-1<Me.indexOf(ge)||we.charAt(0)===" "||we.charAt(we.length-1)===" ")?ge+we+ge:we)}},l.RECORD_SEP="",l.UNIT_SEP="",l.BYTE_ORDER_MARK="\uFEFF",l.BAD_DELIMITERS=["\r",`
`,'"',l.BYTE_ORDER_MARK],l.WORKERS_SUPPORTED=!i&&!!r.Worker,l.NODE_STREAM_INPUT=1,l.LocalChunkSize=10485760,l.RemoteChunkSize=5242880,l.DefaultDelimiter=",",l.Parser=x,l.ParserHandle=O,l.NetworkStreamer=p,l.FileStreamer=_,l.StringStreamer=f,l.ReadableStreamStreamer=h,a&&(r.onmessage=function(b){b=b.data,l.WORKER_ID===void 0&&b&&(l.WORKER_ID=b.workerId),typeof b.input=="string"?r.postMessage({workerId:l.WORKER_ID,results:l.parse(b.input,b.config),finished:!0}):(r.File&&b.input instanceof File||b.input instanceof Object)&&(b=l.parse(b.input,b.config))&&r.postMessage({workerId:l.WORKER_ID,results:b,finished:!0})}),(p.prototype=Object.create(d.prototype)).constructor=p,(_.prototype=Object.create(d.prototype)).constructor=_,(f.prototype=Object.create(f.prototype)).constructor=f,(h.prototype=Object.create(d.prototype)).constructor=h,l})}),$a={};Ua($a,{decode:()=>wi,encode:()=>Ln,format:()=>Ei,parse:()=>Ai});var Xi={};function Qs(e){let t=Xi[e];if(t)return t;t=Xi[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);t.push(r)}for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);t[r]="%"+("0"+r.toString(16).toUpperCase()).slice(-2)}return t}function Nr(e,t){typeof t!="string"&&(t=Nr.defaultChars);let n=Qs(t);return e.replace(/(%[a-f0-9]{2})+/gi,function(r){let i="";for(let a=0,s=r.length;a<s;a+=3){let o=parseInt(r.slice(a+1,a+3),16);if(o<128){i+=n[o];continue}if((o&224)===192&&a+3<s){let l=parseInt(r.slice(a+4,a+6),16);if((l&192)===128){let u=o<<6&1984|l&63;u<128?i+="\uFFFD\uFFFD":i+=String.fromCharCode(u),a+=3;continue}}if((o&240)===224&&a+6<s){let l=parseInt(r.slice(a+4,a+6),16),u=parseInt(r.slice(a+7,a+9),16);if((l&192)===128&&(u&192)===128){let d=o<<12&61440|l<<6&4032|u&63;d<2048||d>=55296&&d<=57343?i+="\uFFFD\uFFFD\uFFFD":i+=String.fromCharCode(d),a+=6;continue}}if((o&248)===240&&a+9<s){let l=parseInt(r.slice(a+4,a+6),16),u=parseInt(r.slice(a+7,a+9),16),d=parseInt(r.slice(a+10,a+12),16);if((l&192)===128&&(u&192)===128&&(d&192)===128){let p=o<<18&1835008|l<<12&258048|u<<6&4032|d&63;p<65536||p>1114111?i+="\uFFFD\uFFFD\uFFFD\uFFFD":(p-=65536,i+=String.fromCharCode(55296+(p>>10),56320+(p&1023))),a+=9;continue}}i+="\uFFFD"}return i})}Nr.defaultChars=";/?:@&=+$,#";Nr.componentChars="";var wi=Nr,Vi={};function el(e){let t=Vi[e];if(t)return t;t=Vi[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);/^[0-9a-z]$/i.test(r)?t.push(r):t.push("%"+("0"+n.toString(16).toUpperCase()).slice(-2))}for(let n=0;n<e.length;n++)t[e.charCodeAt(n)]=e[n];return t}function Mr(e,t,n){typeof t!="string"&&(n=t,t=Mr.defaultChars),typeof n>"u"&&(n=!0);let r=el(t),i="";for(let a=0,s=e.length;a<s;a++){let o=e.charCodeAt(a);if(n&&o===37&&a+2<s&&/^[0-9a-f]{2}$/i.test(e.slice(a+1,a+3))){i+=e.slice(a,a+3),a+=2;continue}if(o<128){i+=r[o];continue}if(o>=55296&&o<=57343){if(o>=55296&&o<=56319&&a+1<s){let l=e.charCodeAt(a+1);if(l>=56320&&l<=57343){i+=encodeURIComponent(e[a]+e[a+1]),a++;continue}}i+="%EF%BF%BD";continue}i+=encodeURIComponent(e[a])}return i}Mr.defaultChars=";/?:@&=+$,-_.!~*'()#";Mr.componentChars="-_.!~*'()";var Ln=Mr;function Ei(e){let t="";return t+=e.protocol||"",t+=e.slashes?"//":"",t+=e.auth?e.auth+"@":"",e.hostname&&e.hostname.indexOf(":")!==-1?t+="["+e.hostname+"]":t+=e.hostname||"",t+=e.port?":"+e.port:"",t+=e.pathname||"",t+=e.search||"",t+=e.hash||"",t}function Dr(){this.protocol=null,this.slashes=null,this.auth=null,this.port=null,this.hostname=null,this.hash=null,this.search=null,this.pathname=null}var tl=/^([a-z0-9.+-]+:)/i,nl=/:[0-9]*$/,rl=/^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/,il=["<",">",'"',"`"," ","\r",`
`,"	"],al=["{","}","|","\\","^","`"].concat(il),ol=["'"].concat(al),Qi=["%","/","?",";","#"].concat(ol),ea=["/","?","#"],sl=255,ta=/^[+a-z0-9A-Z_-]{0,63}$/,ll=/^([+a-z0-9A-Z_-]{0,63})(.*)$/,na={javascript:!0,"javascript:":!0},ra={http:!0,https:!0,ftp:!0,gopher:!0,file:!0,"http:":!0,"https:":!0,"ftp:":!0,"gopher:":!0,"file:":!0};function cl(e,t){if(e&&e instanceof Dr)return e;let n=new Dr;return n.parse(e,t),n}Dr.prototype.parse=function(e,t){let n,r,i,a=e;if(a=a.trim(),!t&&e.split("#").length===1){let u=rl.exec(a);if(u)return this.pathname=u[1],u[2]&&(this.search=u[2]),this}let s=tl.exec(a);if(s&&(s=s[0],n=s.toLowerCase(),this.protocol=s,a=a.substr(s.length)),(t||s||a.match(/^\/\/[^@\/]+@[^@\/]+/))&&(i=a.substr(0,2)==="//",i&&!(s&&na[s])&&(a=a.substr(2),this.slashes=!0)),!na[s]&&(i||s&&!ra[s])){let u=-1;for(let h=0;h<ea.length;h++)r=a.indexOf(ea[h]),r!==-1&&(u===-1||r<u)&&(u=r);let d,p;u===-1?p=a.lastIndexOf("@"):p=a.lastIndexOf("@",u),p!==-1&&(d=a.slice(0,p),a=a.slice(p+1),this.auth=d),u=-1;for(let h=0;h<Qi.length;h++)r=a.indexOf(Qi[h]),r!==-1&&(u===-1||r<u)&&(u=r);u===-1&&(u=a.length),a[u-1]===":"&&u--;let _=a.slice(0,u);a=a.slice(u),this.parseHost(_),this.hostname=this.hostname||"";let f=this.hostname[0]==="["&&this.hostname[this.hostname.length-1]==="]";if(!f){let h=this.hostname.split(/\./);for(let O=0,k=h.length;O<k;O++){let x=h[O];if(x&&!x.match(ta)){let E="";for(let v=0,R=x.length;v<R;v++)x.charCodeAt(v)>127?E+="x":E+=x[v];if(!E.match(ta)){let v=h.slice(0,O),R=h.slice(O+1),w=x.match(ll);w&&(v.push(w[1]),R.unshift(w[2])),R.length&&(a=R.join(".")+a),this.hostname=v.join(".");break}}}}this.hostname.length>sl&&(this.hostname=""),f&&(this.hostname=this.hostname.substr(1,this.hostname.length-2))}let o=a.indexOf("#");o!==-1&&(this.hash=a.substr(o),a=a.slice(0,o));let l=a.indexOf("?");return l!==-1&&(this.search=a.substr(l),a=a.slice(0,l)),a&&(this.pathname=a),ra[n]&&this.hostname&&!this.pathname&&(this.pathname=""),this};Dr.prototype.parseHost=function(e){let t=nl.exec(e);t&&(t=t[0],t!==":"&&(this.port=t.substr(1)),e=e.substr(0,e.length-t.length)),e&&(this.hostname=e)};var Ai=cl,qa={};Ua(qa,{Any:()=>Ja,Cc:()=>Wa,Cf:()=>ul,P:()=>Di,S:()=>Za,Z:()=>Ka});var Ja=/[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,Wa=/[\0-\x1F\x7F-\x9F]/,ul=/[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/,Di=/[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/,Za=/[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/,Ka=/[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/,dl=[8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376];function hl(e){return e===0||e>=55296&&e<=57343||e>1114111}function pl(e){return hl(e)?65533:e>=128&&e<=159&&dl[e-128]||e}function fl(e){return e-1>>>0<127||e-160>>>0<55136?String.fromCharCode(e):String.fromCodePoint(pl(e))}var Tt=(()=>{let e=new Uint8Array(127),t=0;for(let n=33;n<=126;n++)n!==34&&n!==36&&n!==92&&(e[n]=t++);return e})();function ml(e,t,n,r,i,a){let s=e.length,o=a*90,l=0,u=()=>{let b=Tt[e.charCodeAt(l++)];return b<a?b:b*91-o+Tt[e.charCodeAt(l++)]},d=n-r,p=n+i,_=new Int32Array(p);_.fill(-1,r,a),_.fill(-1,a+d,p);let f=new Int32Array(p),h=new Int32Array(p);function O(b,g){let D=0,B=g,$=g+b;for(;B<$;){let K=Tt[e.charCodeAt(l++)];if(K<89)D+=K,_[B++]=D;else if(K===89){let ge=Tt[e.charCodeAt(l++)]+2;for(;ge--;)_[B++]=++D}else{let ge=Tt[e.charCodeAt(l++)];D+=89+(ge<90?ge*91+Tt[e.charCodeAt(l++)]:Tt[e.charCodeAt(l++)]*8281+Tt[e.charCodeAt(l++)]*91+Tt[e.charCodeAt(l++)]),_[B++]=D}}}O(r,0),O(d,a);let k=new Int32Array(i*2),x=0,E=0;function v(b,g){for(let D=0;D<b;D++){let B=g+D,$=u(),K=u();k[E*2]=$,k[E*2+1]=K,E+=1,f[B]=x;let ge=(_[$]<0?h[$]:1)+(_[K]<0?h[K]:1);h[B]=ge,x+=ge}}v(i-a+r,a+d),v(a-r,r);let R=new Uint16Array(x),w=0;for(let b=0;b<E;b++)for(let g=0;g<2;g++){let D=k[b*2+g],B=_[D];if(B<0){let $=f[D],K=$+h[D];for(;$<K;)R[w++]=R[$++]}else R[w++]=B}let A=new Uint16Array(t),M=0;for(;l<s;){let b=Tt[e.charCodeAt(l++)];b>=a&&(b=b*91-o+Tt[e.charCodeAt(l++)]);let g=_[b];if(g<0){let D=f[b],B=D+h[b];for(;D<B;)A[M++]=R[D++]}else A[M++]=g}return A}var gl=ml("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P",13494,2713,49,25,61),nt;(function(e){e[e.VALUE_LENGTH=49152]="VALUE_LENGTH",e[e.FLAG13=8192]="FLAG13",e[e.BRANCH_LENGTH=8064]="BRANCH_LENGTH",e[e.JUMP_TABLE=127]="JUMP_TABLE",e[e.VALUE_MASK=8191]="VALUE_MASK"})(nt||(nt={}));var ft;(function(e){e[e.AMP=38]="AMP",e[e.NUM=35]="NUM",e[e.SEMI=59]="SEMI",e[e.EQUALS=61]="EQUALS",e[e.ZERO=48]="ZERO",e[e.NINE=57]="NINE",e[e.LOWER_A=97]="LOWER_A",e[e.LOWER_X=120]="LOWER_X"})(ft||(ft={}));var Sr=32,Ha=21,bl=2097151,Ci=2047,Ya=0;function _l(e){let t=e>>>Ha;return t===Ci?Ya:t}function Ga(e){return e-ft.ZERO>>>0<=9}function yl(e){return(e|Sr)-ft.LOWER_A>>>0<=5}function Xa(e){return(e|Sr)-ft.LOWER_A>>>0<=25}function kl(e){return e===ft.EQUALS||Xa(e)||Ga(e)}var ia;(function(e){e[e.EntityStart=0]="EntityStart",e[e.NumericStart=1]="NumericStart",e[e.NumericDecimal=2]="NumericDecimal",e[e.NumericHex=3]="NumericHex",e[e.NamedEntity=4]="NamedEntity"})(ia||(ia={}));var aa;(function(e){e[e.Legacy=0]="Legacy",e[e.Strict=1]="Strict",e[e.Attribute=2]="Attribute"})(aa||(aa={}));function xl(e,t,n,r){let i=(t&nt.BRANCH_LENGTH)>>7,a=t&nt.JUMP_TABLE;if(a){if(i===0)return r===a?n:-1;let l=r-a;if(l>>>0>=i)return-1;let u=e[n+l];return u===0?-1:n+i+u-1&65535}if(i===0)return-1;let s=i+1>>1,o=n+s+i;for(let l=0;l<i;l++){let u=e[n+(l>>1)]>>((l&1)<<3)&255;if(u===r){let d=n+s+l;return o+e[d]&65535}if(u>r)return-1}return-1}function oa(e,t,n){return n===1?String.fromCharCode(e[t]&nt.VALUE_MASK):n===2?String.fromCharCode(e[t+1]):String.fromCharCode(e[t+1],e[t+2])}function vl(e,t,n){let r=t+1,i=0,a=r;if(r<n&&(e.charCodeAt(r)|Sr)===ft.LOWER_X)for(r+=1,a=r;r<n;){let o=e.charCodeAt(r);if(Ga(o))i=i*16+(o-ft.ZERO);else if(yl(o))i=i*16+((o|Sr)-ft.LOWER_A+10);else break;r+=1}else for(;r<n;){let o=e.charCodeAt(r)-ft.ZERO;if(o>>>0>9)break;i=i*10+o,r+=1}if(r===a)return 0;r<n&&e.charCodeAt(r)===ft.SEMI&&(r+=1),i>1114111&&(i=1114112);let s=r-t;return s>=Ci&&(Ya=s,s=Ci),s<<Ha|i}function wl(e,t,n){let r=gl,i=e.indexOf("&");if(i<0)return e;let a=e.length,s=0,o="",l=r[0],u=l&nt.JUMP_TABLE,d=(l&nt.BRANCH_LENGTH)>>7;do{let p=i+1,_=e.charCodeAt(p),f,h;if(_===ft.NUM){let O=vl(e,p,a);f=_l(O),t&&f>0&&e.charCodeAt(p+f-1)!==ft.SEMI&&(f=0),h=f===0?"":fl(O&bl)}else if(Xa(_)){f=0,h="";let O=_-u,k;if(O>>>0<d){let w=r[1+O];k=w===0?-1:d+w&65535}else k=-1;let x=0,E=0,v=k<0?0:r[k],R=p+1;e:for(;R<a;){for(;(v&(nt.VALUE_LENGTH|nt.FLAG13))===0&&(v&nt.JUMP_TABLE)!==0;){let b=v&nt.JUMP_TABLE,g=(v&nt.BRANCH_LENGTH)>>7;if(g===0){if(e.charCodeAt(R)!==b)break e;k+=1}else{let D=e.charCodeAt(R)-b;if(D>>>0>=g)break e;let B=r[k+1+D];if(B===0)break e;k=k+g+B&65535}if(v=r[k],R+=1,R>=a)break e}if((v&(nt.VALUE_LENGTH|nt.FLAG13))===nt.FLAG13){let b=(v&nt.BRANCH_LENGTH)>>7;if(e.charCodeAt(R)!==(v&nt.JUMP_TABLE))break;R+=1;let g=b-1,D=k+1,B=0;for(;B+1<g;B+=2){let $=r[D];if(e.charCodeAt(R)!==($&255)||(R+=1,e.charCodeAt(R)!==($>>8&255)))break e;R+=1,D+=1}if(B<g){if(e.charCodeAt(R)!==(r[D]&255))break;R+=1}k+=1+(b>>1),v=r[k];continue}let w=v>>>14,A=e.charCodeAt(R);if(w!==0){if(A===ft.SEMI){f=R-p+1,h=w===1?String.fromCharCode(v&nt.VALUE_MASK):oa(r,k,w);break}if(!t&&(v&nt.FLAG13)===0&&(f=R-p,x=k,E=w),w===1)break}let M=xl(r,v,k+(w||1),A);if(M<0)break;k=M,v=r[k],R+=1}if(h===""){let w=v>>>14;w!==0&&!t&&(v&nt.FLAG13)===0&&(f=R-p,x=k,E=w),f>0&&(h=oa(r,x,E))}}else f=0,h="";f===0||n&&_!==ft.NUM&&e.charCodeAt(p+f-1)!==ft.SEMI&&p+f<a&&kl(e.charCodeAt(p+f))?i=p:(s<i&&(o+=e.slice(s,i)),o+=h,i=s=p+f),e.charCodeAt(i)!==ft.AMP&&(i=e.indexOf("&",i))}while(i>=0);return o+e.slice(s)}function Va(e){return wl(e,!0,!1)}var sa;(function(e){e[e.XML=0]="XML",e[e.HTML=1]="HTML"})(sa||(sa={}));var la;(function(e){e[e.UTF8=0]="UTF8",e[e.ASCII=1]="ASCII",e[e.Extensive=2]="Extensive",e[e.Attribute=3]="Attribute",e[e.Text=4]="Text"})(la||(la={}));var El=class{constructor(e={}){pt(this,"src_Any",Ja.source),pt(this,"src_Cc",Wa.source),pt(this,"src_Z",Ka.source),pt(this,"src_P",Di.source),pt(this,"src_ZPCc",[this.src_Z,this.src_P,this.src_Cc].join("|")),pt(this,"src_ZCc",[this.src_Z,this.src_Cc].join("|")),pt(this,"cache",{}),pt(this,"opts",{maxLength:1e4,urlAuth:!1,schema_names:[]}),this.opts={...this.opts,...e}}set(e={}){return this.opts={...this.opts,...e},this.cache={},this}escapeRE(e){return e.replace(/[.?*+^$[\]\\(){}|-]/g,"\\$&")}nestedPairRE(e,t,n=4){let r=this.escapeRE(e),i=this.escapeRE(t),a=`(?:(?!${this.src_ZCc}|${r}|${i}).)`,s=`${r}${a}{0,1000}${i}`;for(let o=2;o<=n;o++)s=`${r}(?:${a}|${s}){0,1000}${i}`;return s}get_text_separators(){var e;return(e=this.cache).text_separators??(e.text_separators=/[><\uff5c]/)}get_pseudo_letter(){var e;return(e=this.cache).src_pseudo_letter??(e.src_pseudo_letter=new RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`))}get_ipv4_addr(){var e;return(e=this.cache).src_ip4??(e.src_ip4=new RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])"))}get_ipv6_addr(){var e;let t="[0-9A-Fa-f]{1,4}",n=`(?:(?:${t}:${t})|${this.get_ipv4_addr().source})`;return(e=this.cache).src_ip6_addr??(e.src_ip6_addr=new RegExp(`(?:(?:${t}:){6}${n}|::(?:${t}:){5}${n}|(?:${t})?::(?:${t}:){4}${n}|(?:(?:${t}:){0,1}${t})?::(?:${t}:){3}${n}|(?:(?:${t}:){0,2}${t})?::(?:${t}:){2}${n}|(?:(?:${t}:){0,3}${t})?::${t}:${n}|(?:(?:${t}:){0,4}${t})?::${n}|(?:(?:${t}:){0,5}${t})?::${t}|(?:(?:${t}:){0,6}${t})?::)`))}get_ipv6_url_host(){var e;return(e=this.cache).src_ip6_host??(e.src_ip6_host=new RegExp(`\\[${this.get_ipv6_addr().source}\\]`))}get_ipv6_mail_host(){var e;return(e=this.cache).src_ipv6_mail_host??(e.src_ipv6_mail_host=new RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`))}get_auth(){var e;return(e=this.cache).src_auth??(e.src_auth=new RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`))}get_port(){var e;return(e=this.cache).src_port??(e.src_port=new RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?"))}get_host_terminator(){var e;return(e=this.cache).src_host_terminator??(e.src_host_terminator=new RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"]?"-(?!--)|":"-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`))}get_path_terminator(){var e;return(e=this.cache).src_path_terminator??(e.src_path_terminator=new RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`))}get_path(){var e;return(e=this.cache).src_path??(e.src_path=new RegExp(`(?:[/?#](?:${this.nestedPairRE("[","]")}|${this.nestedPairRE("(",")")}|${this.nestedPairRE("{","}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|`+(this.opts["---"]?"\\-(?!--(?:[^-]|$))(?:-{0,19})|":"\\-{1,20}|")+`,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|`+this.get_path_extra().source+`[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`))}get_mail_name(){var e;return(e=this.cache).src_mail_name??(e.src_mail_name=new RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}"))}get_xn(){var e;return(e=this.cache).src_xn??(e.src_xn=new RegExp("xn--[a-z0-9\\-]{1,59}"))}get_tld(){if(this.cache.tld)return this.cache.tld;let e=[...new Set(this.opts.tlds||[])].sort().reverse().join("|");return this.cache.tld=new RegExp(`${e||"$#none#$"}|${this.get_xn().source}`),this.cache.tld}get_domain_root(){var e;return(e=this.cache).src_domain_root??(e.src_domain_root=new RegExp("(?:"+this.get_xn().source+`|${this.get_pseudo_letter().source}{1,63})`))}get_domain(){var e;return(e=this.cache).src_domain??(e.src_domain=new RegExp("(?:"+this.get_xn().source+`|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`))}get_url_host_port(){var e;return(e=this.cache).url_host_port??(e.url_host_port=new RegExp("(?:"+this.get_ipv6_url_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))`+this.get_port().source+this.get_host_terminator().source))}get_fuzzy_url_host_port(){var e;return(e=this.cache).fuzzy_url_host_port??(e.fuzzy_url_host_port=new RegExp("(?:"+(this.opts.fuzzyIP?this.get_ipv4_addr().source+"|":"")+`(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))`+this.get_host_terminator().source))}get_mail_host(){var e;return(e=this.cache).src_mail_host??(e.src_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))`+this.get_host_terminator().source))}get_fuzzy_mail_host(){var e;return(e=this.cache).src_fuzzy_mail_host??(e.src_fuzzy_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))`+this.get_host_terminator().source))}get_path_extra(){var e;return(e=this.cache).src_path_extra??(e.src_path_extra=new RegExp(""))}get_fuzzy_mail_host_search(){var e;return(e=this.cache).mail_fuzzy_host_search??(e.mail_fuzzy_host_search=new RegExp(`@${this.get_fuzzy_mail_host().source}`,"ig"))}get_fuzzy_link_search(){var e;return(e=this.cache).link_fuzzy_search??(e.link_fuzzy_search=new RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uFF5C])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`,"ig"))}get_http_validator(){var e;return(e=this.cache).http_validator??(e.http_validator=new RegExp("\\/\\/"+(this.opts.urlAuth?this.get_auth().source:"")+this.get_url_host_port().source+this.get_path().source,"iy"))}get_relative_proto_validator(){var e;return(e=this.cache).relative_proto_validator??(e.relative_proto_validator=new RegExp((this.opts.urlAuth?this.get_auth().source:"")+`(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})`+this.get_port().source+this.get_host_terminator().source+this.get_path().source,"iy"))}get_mail_name_validator(){var e;return(e=this.cache).mail_name_validator??(e.mail_name_validator=new RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`))}get_mailto_validator(){var e;return(e=this.cache).mailto_validator??(e.mailto_validator=new RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`,"iy"))}get_schema_names(){var e;return(e=this.cache).schema_names??(e.schema_names=new RegExp((this.opts.schema_names||[]).map(t=>this.escapeRE(t)).join("|")))}get_schema_search(){var e;return(e=this.cache).schema_search??(e.schema_search=new RegExp(`(^|(?!_)(?:[><\uFF5C]|${this.src_ZPCc}))(${this.get_schema_names().source})`,"ig"))}get_schema_at_start(){var e;return(e=this.cache).schema_at_start??(e.schema_at_start=new RegExp(`^${this.get_schema_search().source}`,"i"))}},ai={validate:(e,t,n)=>{let r=n.re.get_http_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)},Al={"http:":ai,"https:":ai,"ftp:":ai,"//":{validate:function(e,t,n){let r=n.re.get_relative_proto_validator();r.lastIndex=t;let i=r.exec(e);return i?t>=3&&e[t-3]===":"||t>=3&&e[t-3]==="/"?0:i[0].length:0},normalize:(e,t)=>t.normalize(e)},"mailto:":{validate:function(e,t,n){let r=n.re.get_mailto_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)}},Cl="a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw",Rl="biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444";function Dl(){let e=Rl.split("|");return Cl.split("|").forEach(t=>{let n=t.indexOf(":"),r=t.slice(0,n);for(let i of t.slice(n+1))e.push(r+i)}),e}var Sl={fuzzyLink:!1,fuzzyEmail:!0,fuzzyIP:!1,"---":!1,tlds:Dl(),urlAuth:!1,maxLength:1e4},ca=class{constructor(e,t,n,r){pt(this,"schema"),pt(this,"index"),pt(this,"lastIndex"),pt(this,"raw"),pt(this,"text"),pt(this,"url");let i=e.slice(n,r);this.schema=t.toLowerCase(),this.index=n,this.lastIndex=r,this.raw=i,this.text=i,this.url=i}},Ol=class{constructor(e={}){pt(this,"__opts__"),pt(this,"__schemas__"),pt(this,"re");let{rebuilder:t,...n}=e;this.__opts__={...Sl,...n},this.__schemas__={...Al},this.re=t||new El,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)})}add(e,t=null){if(!t)delete this.__schemas__[e];else{let n={normalize:(r,i)=>i.normalize(r),...t};this.__schemas__[e]=n}return this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}set(e={}){return this.__opts__={...this.__opts__,...e},this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}test(e){if(!e.length)return!1;let t,n;for(n=this.re.get_schema_search(),n.lastIndex=0;(t=n.exec(e))!==null;)if(this.testSchemaAt(e,t[2],n.lastIndex))return!0;if(this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(n=this.re.get_fuzzy_link_search(),n.lastIndex=0,n.exec(e)!==null))return!0;if(this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&e.indexOf("@")>=0){let r=this.re.get_fuzzy_mail_host_search(),i=this.re.get_mail_name_validator();for(r.lastIndex=0;(t=r.exec(e))!==null;){let a=e.slice(Math.max(0,t.index-65),t.index);if(i.test(a))return!0}}return!1}testSchemaAt(e,t,n){return this.__schemas__[t.toLowerCase()]?this.__schemas__[t.toLowerCase()].validate(e.slice(0,n+this.__opts__.maxLength),n,this):0}match(e){let t=[],n=this.re.get_schema_search(),r,i,a,s,o,l,u=!1,d=!1,p=!1,_=0;if(!e.length)return null;for(n.lastIndex=0,this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(r=this.re.get_fuzzy_link_search(),r.lastIndex=0),this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&(i=this.re.get_fuzzy_mail_host_search(),i.lastIndex=0,a=this.re.get_mail_name_validator());;){let f=Math.max(_-1,0);if(i&&a&&!p&&(!o||o.index<_))for(i.lastIndex<f&&(i.lastIndex=f);;){let E=i.exec(e);if(!E){p=!0,o=void 0;break}let v=a.exec(e.slice(Math.max(0,E.index-65),E.index));if(v){if(o={schema:"mailto:",index:E.index-v[1].length,lastIndex:E.index+E[0].length},o.index>=_)break;i.lastIndex<f&&(i.lastIndex=f)}}if(r&&!d&&(!s||s.index<_))for(r.lastIndex<f&&(r.lastIndex=f);;){let E=r.exec(e);if(!E){d=!0,s=void 0;break}if(s={schema:"",index:E.index+E[1].length,lastIndex:E.index+E[0].length},s.index>=_)break;r.lastIndex<f&&(r.lastIndex=f)}let h=o;(!h||s&&(s.index<h.index||s.index===h.index&&s.lastIndex>h.lastIndex))&&(h=s);let O;if(!u)for(;;){if(!l){n.lastIndex<f&&(n.lastIndex=f);let R=n.exec(e);if(!R){u=!0;break}l={schema:R[2],index:R.index+R[1].length,lastIndex:R.index+R[0].length}}if(l.index<_){l=void 0;continue}if(h&&l.index>h.index)break;let E=l;l=void 0;let v=this.testSchemaAt(e,E.schema,E.lastIndex);if(v){O={schema:E.schema,index:E.index,lastIndex:E.lastIndex+v};break}}let k=O;if((!k||o&&(o.index<k.index||o.index===k.index&&o.lastIndex>k.lastIndex))&&(k=o),(!k||s&&(s.index<k.index||s.index===k.index&&s.lastIndex>k.lastIndex))&&(k=s),!k)break;k===o?o=void 0:k===s&&(s=void 0);let x=new ca(e,k.schema,k.index,k.lastIndex);x.schema?this.__schemas__[x.schema].normalize(x,this):this.normalize(x),t.push(x),_=k.lastIndex}return t.length?t:null}matchAtStart(e){if(!e.length)return null;let t=this.re.get_schema_at_start().exec(e);if(!t)return null;let n=this.testSchemaAt(e,t[2],t[0].length);if(!n)return null;let r=new ca(e,t[2],t.index+t[1].length,t.index+t[0].length+n);return this.__schemas__[r.schema].normalize(r,this),r}tlds(e,t=!1){return e=Array.isArray(e)?e:[e],t?this.__opts__.tlds=this.__opts__.tlds.concat(e):this.__opts__.tlds=e,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}normalize(e){e.schema||(e.url=`http://${e.url}`),e.schema==="mailto:"&&!/^mailto:/i.test(e.url)&&(e.url=`mailto:${e.url}`)}},Fl=/^xn--/,Tl=/[^\0-\x7F]/,Nl=/[\x2E\u3002\uFF0E\uFF61]/g,Ml={overflow:"Overflow: input needs wider integers to process","not-basic":"Illegal input >= 0x80 (not a basic code point)","invalid-input":"Invalid input"},oi=35,Pt=Math.floor,si=String.fromCharCode;function ln(e){throw new RangeError(Ml[e])}function Ll(e,t){let n=[],r=e.length;for(;r--;)n[r]=t(e[r]);return n}function Qa(e,t){let n=e.split("@"),r="";n.length>1&&(r=n[0]+"@",e=n[1]),e=e.replace(Nl,".");let i=e.split("."),a=Ll(i,t).join(".");return r+a}function eo(e){let t=[],n=0,r=e.length;for(;n<r;){let i=e.charCodeAt(n++);if(i>=55296&&i<=56319&&n<r){let a=e.charCodeAt(n++);(a&64512)==56320?t.push(((i&1023)<<10)+(a&1023)+65536):(t.push(i),n--)}else t.push(i)}return t}var Il=e=>String.fromCodePoint(...e),Bl=function(e){return e>=48&&e<58?26+(e-48):e>=65&&e<91?e-65:e>=97&&e<123?e-97:36},ua=function(e,t){return e+22+75*(e<26)-((t!=0)<<5)},to=function(e,t,n){let r=0;for(e=n?Pt(e/700):e>>1,e+=Pt(e/t);e>oi*26>>1;r+=36)e=Pt(e/oi);return Pt(r+(oi+1)*e/(e+38))},no=function(e){let t=[],n=e.length,r=0,i=128,a=72,s=e.lastIndexOf("-");s<0&&(s=0);for(let o=0;o<s;++o)e.charCodeAt(o)>=128&&ln("not-basic"),t.push(e.charCodeAt(o));for(let o=s>0?s+1:0;o<n;){let l=r;for(let d=1,p=36;;p+=36){o>=n&&ln("invalid-input");let _=Bl(e.charCodeAt(o++));_>=36&&ln("invalid-input"),_>Pt((2147483647-r)/d)&&ln("overflow"),r+=_*d;let f=p<=a?1:p>=a+26?26:p-a;if(_<f)break;let h=36-f;d>Pt(2147483647/h)&&ln("overflow"),d*=h}let u=t.length+1;a=to(r-l,u,l==0),Pt(r/u)>2147483647-i&&ln("overflow"),i+=Pt(r/u),r%=u,t.splice(r++,0,i)}return String.fromCodePoint(...t)},ro=function(e){let t=[];e=eo(e);let n=e.length,r=128,i=0,a=72;for(let l of e)l<128&&t.push(si(l));let s=t.length,o=s;for(s&&t.push("-");o<n;){let l=2147483647;for(let d of e)d>=r&&d<l&&(l=d);let u=o+1;l-r>Pt((2147483647-i)/u)&&ln("overflow"),i+=(l-r)*u,r=l;for(let d of e)if(d<r&&++i>2147483647&&ln("overflow"),d===r){let p=i;for(let _=36;;_+=36){let f=_<=a?1:_>=a+26?26:_-a;if(p<f)break;let h=p-f,O=36-f;t.push(si(ua(f+h%O,0))),p=Pt(h/O)}t.push(si(ua(p,0))),a=to(i,u,o===s),i=0,++o}++i,++r}return t.join("")},jl=function(e){return Qa(e,function(t){return Fl.test(t)?no(t.slice(4).toLowerCase()):t})},zl=function(e){return Qa(e,function(t){return Tl.test(t)?"xn--"+ro(t):t})},Pl={version:"2.3.1",ucs2:{decode:eo,encode:Il},decode:no,encode:ro,toASCII:zl,toUnicode:jl},da=Pl,ha=Object.defineProperty,io=(e,t)=>{let n={};for(var r in e)ha(n,r,{get:e[r],enumerable:!0});return t||ha(n,Symbol.toStringTag,{value:"Module"}),n},Ul=io({arrayReplaceAt:()=>$l,asciiTrim:()=>Ir,callable:()=>ao,escapeHtml:()=>un,escapeRE:()=>Vl,fromCodePoint:()=>sr,isMdAsciiPunct:()=>ur,isPunctChar:()=>so,isPunctCharCode:()=>cr,isSpace:()=>Ue,isValidEntityCode:()=>Si,isWhiteSpace:()=>lr,lib:()=>Ql,normalizeReference:()=>Lr,unescapeAll:()=>Bn,unescapeMd:()=>Zl});function ao(e){let t=function(...n){return Reflect.construct(e,n,new.target&&new.target!==t?new.target:e)};return Object.defineProperty(t,"name",{value:e.name}),Object.setPrototypeOf(t,e),t.prototype=e.prototype,t}function $l(e,t,n){return[].concat(e.slice(0,t),n,e.slice(t+1))}function Si(e){return!(e>=55296&&e<=57343||e>=64976&&e<=65007||(e&65535)===65535||(e&65535)===65534||e>=0&&e<=8||e===11||e>=14&&e<=31||e>=127&&e<=159||e>1114111)}function sr(e){if(e>65535){e-=65536;let t=55296+(e>>10),n=56320+(e&1023);return String.fromCharCode(t,n)}return String.fromCharCode(e)}var oo=/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,ql=new RegExp(`${oo.source}|${/&([a-z#][a-z0-9]{1,31});/gi.source}`,"gi"),Jl=/^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;function Wl(e,t){if(t.charCodeAt(0)===35&&Jl.test(t)){let r=t[1].toLowerCase()==="x"?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return Si(r)?sr(r):e}let n=Va(e);return n!==e?n:e}function Zl(e){return e.indexOf("\\")<0?e:e.replace(oo,"$1")}function Bn(e){return e.indexOf("\\")<0&&e.indexOf("&")<0?e:e.replace(ql,function(t,n,r){return n||Wl(t,r)})}var Kl=/[&<>"]/,Hl=/[&<>"]/g,Yl={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"};function Gl(e){return Yl[e]}function un(e){return Kl.test(e)?e.replace(Hl,Gl):e}var Xl=/[.?*+^$[\]\\(){}|-]/g;function Vl(e){return e.replace(Xl,"\\$&")}function Ue(e){switch(e){case 9:case 32:return!0}return!1}function lr(e){if(e>=8192&&e<=8202)return!0;switch(e){case 9:case 10:case 11:case 12:case 13:case 32:case 160:case 5760:case 8239:case 8287:case 12288:return!0}return!1}function so(e){return Di.test(e)||Za.test(e)}function cr(e){return so(sr(e))}function ur(e){switch(e){case 33:case 34:case 35:case 36:case 37:case 38:case 39:case 40:case 41:case 42:case 43:case 44:case 45:case 46:case 47:case 58:case 59:case 60:case 61:case 62:case 63:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 124:case 125:case 126:return!0;default:return!1}}function Lr(e){return e=e.trim().replace(/\s+/g," "),e.toLowerCase().toUpperCase()}function pa(e){return e===32||e===9||e===10||e===13}function Ir(e){let t=0;for(;t<e.length&&pa(e.charCodeAt(t));t++);let n=e.length-1;for(;n>=t&&pa(e.charCodeAt(n));n--);return e.slice(t,n+1)}var Ql={mdurl:$a,ucmicro:qa};function ec(e,t,n){let r,i,a,s,o=e.posMax,l=e.pos;for(e.pos=t+1,r=1;e.pos<o;){if(a=e.src.charCodeAt(e.pos),a===93&&(r--,r===0)){i=!0;break}if(s=e.pos,e.md.inline.skipToken(e),a===91){if(s===e.pos-1)r++;else if(n)return e.pos=l,-1}}let u=-1;return i&&(u=e.pos),e.pos=l,u}function tc(e,t,n){let r,i=t,a={ok:!1,pos:0,str:""};if(e.charCodeAt(i)===60){for(i++;i<n;){if(r=e.charCodeAt(i),r===10||r===60)return a;if(r===62)return a.pos=i+1,a.str=Bn(e.slice(t+1,i)),a.ok=!0,a;if(r===92&&i+1<n){i+=2;continue}i++}return a}let s=0;for(;i<n&&(r=e.charCodeAt(i),!(r===32||r<32||r===127));){if(r===92&&i+1<n){if(e.charCodeAt(i+1)===32){i++;continue}i+=2;continue}if(r===40&&(s++,s>32))return a;if(r===41){if(s===0)break;s--}i++}return t===i||s!==0||(a.str=Bn(e.slice(t,i)),a.pos=i,a.ok=!0),a}function nc(e,t,n,r){let i,a=t,s={ok:!1,can_continue:!1,pos:0,str:"",marker:0};if(r)s.str=r.str,s.marker=r.marker;else{if(a>=n)return s;let o=e.charCodeAt(a);if(o!==34&&o!==39&&o!==40)return s;t++,a++,o===40&&(o=41),s.marker=o}for(;a<n;){if(i=e.charCodeAt(a),i===s.marker)return s.pos=a+1,s.str+=Bn(e.slice(t,a)),s.ok=!0,s;if(i===40&&s.marker===41)return s;i===92&&a+1<n&&a++,a++}return s.can_continue=!0,s.str+=Bn(e.slice(t,a)),s}var rc=io({parseLinkDestination:()=>tc,parseLinkLabel:()=>ec,parseLinkTitle:()=>nc});function dr(e){"@babel/helpers - typeof";return dr=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},dr(e)}function ic(e,t){if(dr(e)!="object"||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||"default");if(dr(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function ac(e){var t=ic(e,"string");return dr(t)=="symbol"?t:t+""}function ee(e,t,n){return(t=ac(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var xn=class{constructor(e,t,n){ee(this,"map",null),ee(this,"level",0),ee(this,"children",null),ee(this,"content",""),ee(this,"markup",""),ee(this,"info",""),ee(this,"block",!1),ee(this,"hidden",!1),this.type=e,this.tag=t,this.attrs=null,this.nesting=n,this.meta=null}attrIndex(e){if(!this.attrs)return-1;let t=this.attrs;for(let n=0,r=t.length;n<r;n++)if(t[n][0]===e)return n;return-1}attrPush(e){this.attrs?this.attrs.push(e):this.attrs=[e]}attrSet(e,t){let n=this.attrIndex(e),r=[e,t];n<0?this.attrPush(r):this.attrs[n]=r}attrGet(e){let t=this.attrIndex(e),n=null;return t>=0&&(n=this.attrs[t][1]),n}attrJoin(e,t){let n=this.attrIndex(e);n<0?this.attrPush([e,t]):this.attrs[n][1]=`${this.attrs[n][1]} ${t}`}},hr=class{constructor(){ee(this,"__rules__",[]),ee(this,"__cache__",null)}__find__(e){for(let t=0;t<this.__rules__.length;t++)if(this.__rules__[t].name===e)return t;return-1}__compile__(){let e=new Set;this.__rules__.forEach(t=>{t.enabled&&t.alt.forEach(n=>{n&&e.add(n)})}),this.__cache__=Object.create(null),this.__cache__[""]=[],this.__rules__.forEach(t=>{t.enabled&&this.__cache__[""].push(t.fn)}),e.forEach(t=>{this.__cache__[t]=[],this.__rules__.forEach(n=>{n.enabled&&n.alt.indexOf(t)>=0&&this.__cache__[t].push(n.fn)})})}at(e,t,n={}){let r=this.__find__(e);if(r===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__[r].fn=t,this.__rules__[r].alt=n.alt||[],this.__cache__=null}before(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}after(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i+1,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}push(e,t,n={}){this.__rules__.push({name:e,enabled:!0,fn:t,alt:n.alt||[]}),this.__cache__=null}enable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!0,n.push(r)}),this.__cache__=null,n}enableOnly(e,t=!1){Array.isArray(e)||(e=[e]),this.__rules__.forEach(n=>{n.enabled=!1}),this.enable(e,t)}disable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!1,n.push(r)}),this.__cache__=null,n}getRules(e){return this.__cache__||this.__compile__(),this.__cache__[e]||[]}},Ut={};Ut.code_inline=function(e,t,n,r,i){let a=e[t];return`<code${i.renderAttrs(a)}>${un(a.content)}</code>`};Ut.code_block=function(e,t,n,r,i){let a=e[t];return`<pre${i.renderAttrs(a)}><code>${un(e[t].content)}</code></pre>
`};Ut.fence=function(e,t,n,r,i){let a=e[t],s=a.info?Bn(a.info).trim():"",o="",l="";if(s){let d=s.split(/(\s+)/g);o=d[0],l=d.slice(2).join("")}let u;if(n.highlight?u=n.highlight(a.content,o,l)||un(a.content):u=un(a.content),u.indexOf("<pre")===0)return u+`
`;if(s){let d=a.attrIndex("class"),p=a.attrs?a.attrs.slice():[];d<0?p.push(["class",`${n.langPrefix}${o}`]):(p[d]=[p[d][0],p[d][1]],p[d][1]+=` ${n.langPrefix}${o}`);let _={attrs:p};return`<pre><code${i.renderAttrs(_)}>${u}</code></pre>
`}return`<pre><code${i.renderAttrs(a)}>${u}</code></pre>
`};Ut.image=function(e,t,n,r,i){let a=e[t];return a.attrs[a.attrIndex("alt")][1]=i.renderInlineAsText(a.children,n,r),i.renderToken(e,t,n)};Ut.hardbreak=function(e,t,n){return n.xhtmlOut?`<br />
`:`<br>
`};Ut.softbreak=function(e,t,n){return n.breaks?n.xhtmlOut?`<br />
`:`<br>
`:`
`};Ut.text=function(e,t){return un(e[t].content)};Ut.html_block=function(e,t){return e[t].content};Ut.html_inline=function(e,t){return e[t].content};var lo=class{constructor(){ee(this,"rules",Object.assign({},Ut))}renderAttrs(e){let t,n,r;if(!e.attrs)return"";for(r="",t=0,n=e.attrs.length;t<n;t++)r+=` ${un(e.attrs[t][0])}="${un(String(e.attrs[t][1]))}"`;return r}renderToken(e,t,n){let r=e[t],i="";if(r.hidden)return"";let a=t-1;for(;a>=0&&e[a].hidden&&e[a].nesting===0;)a--;r.block&&r.nesting!==-1&&a>=0&&e[a].hidden&&e[a].nesting===-1&&(i+=`
`),i+=(r.nesting===-1?"</":"<")+r.tag,i+=this.renderAttrs(r),r.nesting===0&&n.xhtmlOut&&(i+=" /");let s=!1;if(r.block&&(s=!0,r.nesting===1)){let o=t+1;for(;o<e.length&&e[o].hidden&&e[o].nesting===0;)o++;if(o<e.length){let l=e[o];(l.type==="inline"||l.hidden||l.nesting===-1&&l.tag===r.tag)&&(s=!1)}}return i+=s?`>
`:">",i}renderInline(e,t,n){let r="",i=this.rules;for(let a=0,s=e.length;a<s;a++){let o=e[a].type;typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}renderInlineAsText(e,t,n){let r="";for(let i=0,a=e.length;i<a;i++)switch(e[i].type){case"text":case"code_inline":r+=e[i].content;break;case"image":r+=this.renderInlineAsText(e[i].children,t,n);break;case"html_inline":case"html_block":r+=e[i].content;break;case"softbreak":case"hardbreak":r+=`
`}return r}render(e,t,n){let r="",i=this.rules;for(let a=0,s=e.length;a<s;a++){let o=e[a].type;o==="inline"?r+=this.renderInline(e[a].children,t,n):typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}},co=class{constructor(e,t,n){ee(this,"tokens",[]),ee(this,"inlineMode",!1),ee(this,"Token",xn),this.src=e,this.env=n,this.md=t}},oc=/\r\n?/g,sc=/\0/g;function lc(e){let t;t=e.src.replace(oc,`
`),t=t.replace(sc,"\uFFFD"),e.src=t}function cc(e){let t;e.inlineMode?(t=new e.Token("inline","",0),t.content=e.src,t.map=[0,1],t.children=[],e.tokens.push(t)):e.md.block.parse(e.src,e.md,e.env,e.tokens)}function uc(e){let t=e.tokens,n=0;for(let r=0;r<t.length;r++)t[r].type!=="reference_definition"&&(r!==n&&(t[n]=t[r]),n++);t.length!==n&&(t.length=n)}function dc(e){let t=e.tokens;for(let n=0,r=t.length;n<r;n++){let i=t[n];i.type==="inline"&&e.md.inline.parse(i.content,e.md,e.env,i.children)}}function hc(e){return/^<a[>\s]/i.test(e)}function pc(e){return/^<\/a\s*>/i.test(e)}function fc(e){let t=e.tokens;if(e.md.options.linkify)for(let n=0,r=t.length;n<r;n++){if(t[n].type!=="inline"||!e.md.linkify.test(t[n].content))continue;let i=t[n].children,a=[],s=0;for(let o=i.length-1;o>=0;o--){let l=i[o];if(l.type==="link_close"){for(o--;i[o].level!==l.level&&i[o].type!=="link_open";)o--;continue}if(l.type==="html_inline"&&(hc(l.content)&&s>0&&s--,pc(l.content)&&s++),!(s>0)&&l.type==="text"&&e.md.linkify.test(l.content)){let u=l.content,d=e.md.linkify.match(u),p=[],_=l.level,f=0;d.length>0&&d[0].index===0&&o>0&&i[o-1].type==="text_special"&&(d=d.slice(1));for(let h=0;h<d.length;h++){let O=d[h].url,k=e.md.normalizeLink(O);if(!e.md.validateLink(k))continue;let x=d[h].text;d[h].schema?d[h].schema==="mailto:"&&!/^mailto:/i.test(x)?x=e.md.normalizeLinkText(`mailto:${x}`).replace(/^mailto:/,""):x=e.md.normalizeLinkText(x):x=e.md.normalizeLinkText(`http://${x}`).replace(/^http:\/\//,"");let E=d[h].index;if(E>f){let A=new e.Token("text","",0);A.content=u.slice(f,E),A.level=_,p.push(A)}let v=new e.Token("link_open","a",1);v.attrs=[["href",k]],v.level=_++,v.markup="linkify",v.info="auto",p.push(v);let R=new e.Token("text","",0);R.content=x,R.level=_,p.push(R);let w=new e.Token("link_close","a",-1);w.level=--_,w.markup="linkify",w.info="auto",p.push(w),f=d[h].lastIndex}if(f<u.length){let h=new e.Token("text","",0);h.content=u.slice(f),h.level=_,p.push(h)}a.push({index:o,nodes:p})}}if(a.length>0){let o=i.length;for(let p of a)o+=p.nodes.length-1;let l=new Array(o),u=0,d=0;a.reverse();for(let p=0;p<i.length;p++){let _=a[u];if(_?.index===p){for(let f of _.nodes)l[d++]=f;u++}else l[d++]=i[p]}t[n].children=l}}}var uo=/\+-|\.\.|\?\?\?\?|!!!!|,,|--/,mc=/\((c|tm|r)\)/i,gc=/\((c|tm|r)\)/gi,bc={c:"\xA9",r:"\xAE",tm:"\u2122"};function _c(e,t){return bc[t.toLowerCase()]}function yc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&(r.content=r.content.replace(gc,_c)),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function kc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&uo.test(r.content)&&(r.content=r.content.replace(/\+-/g,"\xB1").replace(/\.{2,}/g,"\u2026").replace(/([?!])…/g,"$1..").replace(/([?!]){4,}/g,"$1$1$1").replace(/,{2,}/g,",").replace(/(^|[^-])---(?=[^-]|$)/gm,"$1\u2014").replace(/(^|\s)--(?=\s|$)/gm,"$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm,"$1\u2013")),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function xc(e){let t;if(e.md.options.typographer)for(t=e.tokens.length-1;t>=0;t--)e.tokens[t].type==="inline"&&(mc.test(e.tokens[t].content)&&yc(e.tokens[t].children),uo.test(e.tokens[t].content)&&kc(e.tokens[t].children))}var vc=/['"]/,fa=/['"]/g,ma="\u2019",wc=1e3;function ga(e,t,n){for(;e.length>n;){let r=e.pop();r.isSingleQuote?t.single=r.prevSameQuoteIdx:t.double=r.prevSameQuoteIdx}}function wr(e,t,n,r){e[t]||(e[t]=[]),e[t].push({pos:n,ch:r})}function Ec(e,t){let n="",r=0;t.sort((i,a)=>i.pos-a.pos);for(let i=0;i<t.length;i++){let a=t[i];n+=e.slice(r,a.pos)+a.ch,r=a.pos+1}return n+e.slice(r)}function Ac(e,t){let n,r=[],i={single:-1,double:-1},a={};for(let s=0;s<e.length;s++){let o=e[s],l=e[s].level;for(n=r.length-1;n>=0&&!(r[n].level<=l);n--);if(ga(r,i,n+1),o.type!=="text")continue;let u=o.content,d=0,p=u.length;e:for(;d<p;){fa.lastIndex=d;let _=fa.exec(u);if(!_)break;let f=!0,h=!0;d=_.index+1;let O=_[0]==="'",k=32;if(_.index-1>=0)k=u.charCodeAt(_.index-1);else for(n=s-1;n>=0&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n--)if(e[n].content){k=e[n].content.charCodeAt(e[n].content.length-1);break}let x=32;if(d<p)x=u.charCodeAt(d);else for(n=s+1;n<e.length&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n++)if(e[n].content){x=e[n].content.charCodeAt(0);break}let E=ur(k)||cr(k),v=ur(x)||cr(x),R=lr(k),w=lr(x);if(w?f=!1:v&&(R||E||(f=!1)),R?h=!1:E&&(w||v||(h=!1)),x===34&&_[0]==='"'&&k>=48&&k<=57&&(h=f=!1),f&&h&&(f=E,h=v),!f&&!h){O&&wr(a,s,_.index,ma);continue}if(h&&(n=O?i.single:i.double,n>=0&&r[n].level===l)){let A=r[n],M,b;O?(M=t.md.options.quotes[2],b=t.md.options.quotes[3]):(M=t.md.options.quotes[0],b=t.md.options.quotes[1]),wr(a,s,_.index,b),wr(a,A.tokenIdx,A.contentPos,M),ga(r,i,n);continue e}if(f){if(r.length>=wc)return;r.push({tokenIdx:s,contentPos:_.index,isSingleQuote:O,level:l,prevSameQuoteIdx:O?i.single:i.double}),O?i.single=r.length-1:i.double=r.length-1}else h&&O&&wr(a,s,_.index,ma)}}Object.keys(a).forEach(function(s){let o=Number(s);e[o].content=Ec(e[o].content,a[s])})}function Cc(e){if(e.md.options.typographer)for(let t=e.tokens.length-1;t>=0;t--)e.tokens[t].type!=="inline"||!vc.test(e.tokens[t].content)||Ac(e.tokens[t].children,e)}function Rc(e){let t,n,r=e.length;for(t=0;t<r;t++)e[t].type==="text_special"&&(e[t].type="text");for(t=n=0;t<r;t++)e[t].type==="text"&&t+1<r&&e[t+1].type==="text"?e[t+1].content=e[t].content+e[t+1].content:(t!==n&&(e[n]=e[t]),n++);t!==n&&(e.length=n)}function Dc(e){let t,n,r=e.tokens,i=r.length;for(let a=0;a<i;a++){if(r[a].type!=="inline")continue;let s=r[a].children,o=s.length;for(t=0;t<o;t++)s[t].type==="text_special"&&(s[t].type="text"),s[t].children&&Rc(s[t].children);for(t=n=0;t<o;t++)s[t].type==="text"&&t+1<o&&s[t+1].type==="text"?s[t+1].content=s[t].content+s[t+1].content:(t!==n&&(s[n]=s[t]),n++);t!==n&&(s.length=n)}}var li=[["normalize",lc],["block",cc],["strip_references",uc],["inline",dc],["linkify",fc],["replacements",xc],["smartquotes",Cc],["text_join",Dc]],ho=class{constructor(){ee(this,"ruler",new hr),ee(this,"State",co);for(let e=0;e<li.length;e++)this.ruler.push(li[e][0],li[e][1])}process(e){let t=this.ruler.getRules("");for(let n=0,r=t.length;n<r;n++)t[n](e)}},po=class{constructor(e,t,n,r){ee(this,"bMarks",[]),ee(this,"eMarks",[]),ee(this,"tShift",[]),ee(this,"sCount",[]),ee(this,"bsCount",[]),ee(this,"blkIndent",0),ee(this,"line",0),ee(this,"lineMax",0),ee(this,"tight",!1),ee(this,"listIndent",-1),ee(this,"parentType","root"),ee(this,"level",0),ee(this,"Token",xn),this.src=e,this.md=t,this.env=n,this.tokens=r;let i=this.src;for(let a=0,s=0,o=0,l=0,u=i.length,d=!1;s<u;s++){let p=i.charCodeAt(s);if(!d)if(Ue(p)){o++,p===9?l+=4-l%4:l++;continue}else d=!0;(p===10||s===u-1)&&(p!==10&&s++,this.bMarks.push(a),this.eMarks.push(s),this.tShift.push(o),this.sCount.push(l),this.bsCount.push(0),d=!1,o=0,l=0,a=s+1)}this.bMarks.push(i.length),this.eMarks.push(i.length),this.tShift.push(0),this.sCount.push(0),this.bsCount.push(0),this.lineMax=this.bMarks.length-1}push(e,t,n){let r=new xn(e,t,n);return r.block=!0,n<0&&this.level--,r.level=this.level,n>0&&this.level++,this.tokens.push(r),r}isEmpty(e){return this.bMarks[e]+this.tShift[e]>=this.eMarks[e]}skipEmptyLines(e){for(let t=this.lineMax;e<t&&!(this.bMarks[e]+this.tShift[e]<this.eMarks[e]);e++);return e}skipSpaces(e){for(let t=this.src.length;e<t&&Ue(this.src.charCodeAt(e));e++);return e}skipSpacesBack(e,t){if(e<=t)return e;for(;e>t;)if(!Ue(this.src.charCodeAt(--e)))return e+1;return e}skipChars(e,t){for(let n=this.src.length;e<n&&this.src.charCodeAt(e)===t;e++);return e}skipCharsBack(e,t,n){if(e<=n)return e;for(;e>n;)if(t!==this.src.charCodeAt(--e))return e+1;return e}getLines(e,t,n,r){if(e>=t)return"";let i=new Array(t-e);for(let a=0,s=e;s<t;s++,a++){let o=0,l=this.bMarks[s],u=l,d;for(s+1<t||r?d=this.eMarks[s]+1:d=this.eMarks[s];u<d&&o<n;){let p=this.src.charCodeAt(u);if(Ue(p))p===9?o+=4-(o+this.bsCount[s])%4:o++;else if(u-l<this.tShift[s])o++;else break;u++}o>n?i[a]=new Array(o-n+1).join(" ")+this.src.slice(u,d):i[a]=this.src.slice(u,d)}return i.join("")}},Sc=65536;function ci(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t];return e.src.slice(n,r)}function ba(e){let t=[],n=e.length,r=0,i=e.charCodeAt(r),a=!1,s=0,o="";for(;r<n;)i===124&&(a?(o+=e.substring(s,r-1),s=r):(t.push(o+e.substring(s,r)),o="",s=r+1)),a=i===92,r++,i=e.charCodeAt(r);return t.push(o+e.substring(s)),t}function Oc(e,t,n,r){if(t+2>n)return!1;let i=t+1;if(e.sCount[i]<e.blkIndent||e.sCount[i]-e.blkIndent>=4)return!1;let a=e.bMarks[i]+e.tShift[i];if(a>=e.eMarks[i])return!1;let s=e.src.charCodeAt(a++);if(s!==124&&s!==45&&s!==58||a>=e.eMarks[i])return!1;let o=e.src.charCodeAt(a++);if(o!==124&&o!==45&&o!==58&&!Ue(o)||s===45&&Ue(o))return!1;for(;a<e.eMarks[i];){let R=e.src.charCodeAt(a);if(R!==124&&R!==45&&R!==58&&!Ue(R))return!1;a++}let l=ci(e,t+1),u=l.split("|"),d=[];for(let R=0;R<u.length;R++){let w=u[R].trim();if(!w){if(R===0||R===u.length-1)continue;return!1}if(!/^:?-+:?$/.test(w))return!1;w.charCodeAt(w.length-1)===58?d.push(w.charCodeAt(0)===58?"center":"right"):w.charCodeAt(0)===58?d.push("left"):d.push("")}if(l=ci(e,t).trim(),l.indexOf("|")===-1||e.sCount[t]-e.blkIndent>=4)return!1;u=ba(l),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop();let p=u.length;if(p===0||p!==d.length)return!1;if(r)return!0;let _=e.parentType;e.parentType="table";let f=e.md.block.ruler.getRules("blockquote"),h=e.push("table_open","table",1),O=[t,0];h.map=O;let k=e.push("thead_open","thead",1);k.map=[t,t+1];let x=e.push("tr_open","tr",1);x.map=[t,t+1];for(let R=0;R<u.length;R++){let w=e.push("th_open","th",1);d[R]&&(w.attrs=[["style",`text-align:${d[R]}`]]);let A=e.push("inline","",0);A.content=u[R].trim(),A.children=[],e.push("th_close","th",-1)}e.push("tr_close","tr",-1),e.push("thead_close","thead",-1);let E,v=0;for(i=t+2;i<n&&!(e.sCount[i]<e.blkIndent);i++){let R=!1;for(let A=0,M=f.length;A<M;A++)if(f[A](e,i,n,!0)){R=!0;break}if(R||(l=ci(e,i).trim(),!l)||e.sCount[i]-e.blkIndent>=4||(u=ba(l),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop(),v+=p-u.length,v>Sc))break;if(i===t+2){let A=e.push("tbody_open","tbody",1);A.map=E=[t+2,0]}let w=e.push("tr_open","tr",1);w.map=[i,i+1];for(let A=0;A<p;A++){let M=e.push("td_open","td",1);d[A]&&(M.attrs=[["style",`text-align:${d[A]}`]]);let b=e.push("inline","",0);b.content=u[A]?u[A].trim():"",b.children=[],e.push("td_close","td",-1)}e.push("tr_close","tr",-1)}return E&&(e.push("tbody_close","tbody",-1),E[1]=i),e.push("table_close","table",-1),O[1]=i,e.parentType=_,e.line=i,!0}function Fc(e,t,n){if(e.sCount[t]-e.blkIndent<4)return!1;let r=t+1,i=r;for(;r<n;){if(e.isEmpty(r)){r++;continue}if(e.sCount[r]-e.blkIndent>=4){r++,i=r;continue}break}e.line=i;let a=e.push("code_block","code",0);return a.content=e.getLines(t,i,4+e.blkIndent,!1)+`
`,a.map=[t,e.line],!0}function Tc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||i+3>a)return!1;let s=e.src.charCodeAt(i);if(s!==126&&s!==96)return!1;let o=i;i=e.skipChars(i,s);let l=i-o;if(l<3)return!1;let u=e.src.slice(o,i),d=e.src.slice(i,a);if(s===96&&d.indexOf(String.fromCharCode(s))>=0)return!1;if(r)return!0;let p=t,_=!1;for(;p++,!(p>=n||(i=o=e.bMarks[p]+e.tShift[p],a=e.eMarks[p],i<a&&e.sCount[p]<e.blkIndent));)if(e.src.charCodeAt(i)===s&&!(e.sCount[p]-e.blkIndent>=4)&&(i=e.skipChars(i,s),!(i-o<l)&&(i=e.skipSpaces(i),!(i<a)))){_=!0;break}l=e.sCount[t],e.line=p+(_?1:0);let f=e.push("fence","code",0);return f.info=d,f.content=e.getLines(t+1,p,l,!0),f.markup=u,f.map=[t,e.line],!0}function Nc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t],s=e.lineMax;if(e.sCount[t]-e.blkIndent>=4||e.src.charCodeAt(i)!==62)return!1;if(r)return!0;let o=[],l=[],u=[],d=[],p=e.md.block.ruler.getRules("blockquote"),_=e.parentType;e.parentType="blockquote";let f=!1,h;for(h=t;h<n;h++){let v=e.sCount[h]<e.blkIndent;if(i=e.bMarks[h]+e.tShift[h],a=e.eMarks[h],i>=a)break;if(e.src.charCodeAt(i++)===62&&!v){let w=e.sCount[h]+1,A,M;e.src.charCodeAt(i)===32?(i++,w++,M=!1,A=!0):e.src.charCodeAt(i)===9?(A=!0,(e.bsCount[h]+w)%4===3?(i++,w++,M=!1):M=!0):A=!1;let b=w;for(o.push(e.bMarks[h]),e.bMarks[h]=i;i<a;){let g=e.src.charCodeAt(i);if(Ue(g))g===9?b+=4-(b+e.bsCount[h]+(M?1:0))%4:b++;else break;i++}f=i>=a,l.push(e.bsCount[h]),e.bsCount[h]=e.sCount[h]+1+(A?1:0),u.push(e.sCount[h]),e.sCount[h]=b-w,d.push(e.tShift[h]),e.tShift[h]=i-e.bMarks[h];continue}if(f)break;let R=!1;for(let w=0,A=p.length;w<A;w++)if(p[w](e,h,n,!0)){R=!0;break}if(R){e.lineMax=h,e.blkIndent!==0&&(o.push(e.bMarks[h]),l.push(e.bsCount[h]),d.push(e.tShift[h]),u.push(e.sCount[h]),e.sCount[h]-=e.blkIndent);break}o.push(e.bMarks[h]),l.push(e.bsCount[h]),d.push(e.tShift[h]),u.push(e.sCount[h]),e.sCount[h]=-1}let O=e.blkIndent;e.blkIndent=0;let k=e.push("blockquote_open","blockquote",1);k.markup=">";let x=[t,0];k.map=x,e.md.block.tokenize(e,t,h);let E=e.push("blockquote_close","blockquote",-1);E.markup=">",e.lineMax=s,e.parentType=_,x[1]=e.line;for(let v=0;v<d.length;v++)e.bMarks[v+t]=o[v],e.tShift[v+t]=d[v],e.sCount[v+t]=u[v],e.bsCount[v+t]=l[v];return e.blkIndent=O,!0}function Mc(e,t,n,r){let i=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let a=e.bMarks[t]+e.tShift[t],s=e.src.charCodeAt(a++);if(s!==42&&s!==45&&s!==95)return!1;let o=1;for(;a<i;){let u=e.src.charCodeAt(a++);if(u!==s&&!Ue(u))return!1;u===s&&o++}if(o<3)return!1;if(r)return!0;e.line=t+1;let l=e.push("hr","hr",0);return l.map=[t,e.line],l.markup=Array(o+1).join(String.fromCharCode(s)),!0}function _a(e,t){let n=e.eMarks[t],r=e.bMarks[t]+e.tShift[t],i=e.src.charCodeAt(r++);return i!==42&&i!==45&&i!==43||r<n&&!Ue(e.src.charCodeAt(r))?-1:r}function ya(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t],i=n;if(i+1>=r)return-1;let a=e.src.charCodeAt(i++);if(a<48||a>57)return-1;for(;;){if(i>=r)return-1;if(a=e.src.charCodeAt(i++),a>=48&&a<=57){if(i-n>=10)return-1;continue}if(a===41||a===46)break;return-1}return i<r&&(a=e.src.charCodeAt(i),!Ue(a))?-1:i}function Lc(e,t){let n=e.level+2;for(let r=t+2,i=e.tokens.length-2;r<i;r++)e.tokens[r].level===n&&e.tokens[r].type==="paragraph_open"&&(e.tokens[r+2].hidden=!0,e.tokens[r].hidden=!0,r+=2)}function Ic(e,t,n,r){let i,a,s,o,l=t,u=!0;if(e.sCount[l]-e.blkIndent>=4||e.listIndent>=0&&e.sCount[l]-e.listIndent>=4&&e.sCount[l]<e.blkIndent)return!1;let d=!1;r&&e.parentType==="paragraph"&&e.sCount[l]>=e.blkIndent&&(d=!0);let p,_,f;if((f=ya(e,l))>=0){if(p=!0,s=e.bMarks[l]+e.tShift[l],_=Number(e.src.slice(s,f-1)),d&&_!==1)return!1}else if((f=_a(e,l))>=0)p=!1;else return!1;if(d&&e.skipSpaces(f)>=e.eMarks[l])return!1;if(r)return!0;let h=e.src.charCodeAt(f-1),O=e.tokens.length;p?(o=e.push("ordered_list_open","ol",1),_!==1&&(o.attrs=[["start",_]])):o=e.push("bullet_list_open","ul",1);let k=[l,0];o.map=k,o.markup=String.fromCharCode(h);let x=!1,E=e.md.block.ruler.getRules("list"),v=e.parentType;for(e.parentType="list";l<n;){a=f,i=e.eMarks[l];let R=e.sCount[l]+f-(e.bMarks[l]+e.tShift[l]),w=R;for(;a<i;){let ve=e.src.charCodeAt(a);if(ve===9)w+=4-(w+e.bsCount[l])%4;else if(ve===32)w++;else break;a++}let A=a,M;A>=i?M=1:M=w-R,M>4&&(M=1);let b=R+M;o=e.push("list_item_open","li",1),o.markup=String.fromCharCode(h);let g=[l,0];o.map=g,p&&(o.info=e.src.slice(s,f-1));let D=e.tight,B=e.tShift[l],$=e.sCount[l],K=e.listIndent;if(e.listIndent=e.blkIndent,e.blkIndent=b,e.tight=!0,e.tShift[l]=A-e.bMarks[l],e.sCount[l]=w,A>=i&&e.isEmpty(l+1)?e.line=Math.min(e.line+2,n):e.md.block.tokenize(e,l,n),(!e.tight||x)&&(u=!1),x=e.line-l>1&&e.isEmpty(e.line-1),e.blkIndent=e.listIndent,e.listIndent=K,e.tShift[l]=B,e.sCount[l]=$,e.tight=D,o=e.push("list_item_close","li",-1),o.markup=String.fromCharCode(h),l=e.line,g[1]=l,l>=n||e.sCount[l]<e.blkIndent||e.sCount[l]-e.blkIndent>=4)break;let ge=!1;for(let ve=0,Fe=E.length;ve<Fe;ve++)if(E[ve](e,l,n,!0)){ge=!0;break}if(ge)break;if(p){if(f=ya(e,l),f<0)break;s=e.bMarks[l]+e.tShift[l]}else if(f=_a(e,l),f<0)break;if(h!==e.src.charCodeAt(f-1))break}return p?o=e.push("ordered_list_close","ol",-1):o=e.push("bullet_list_close","ul",-1),o.markup=String.fromCharCode(h),k[1]=l,e.line=l,e.parentType=v,u&&Lc(e,O),!0}var ui=999;function Bc(e){let t=e.length;for(let n=0;n<e.length-1;n++){let r=e.charCodeAt(n);if(r<55296||r>56319)continue;let i=e.charCodeAt(n+1);i>=56320&&i<=57343&&(t--,n++)}return t}function tr(e,t){return Math.min(e.eMarks[t]+1,e.src.length)}function Er(e,t){let n=e.lineMax;if(t>=n||e.isEmpty(t))return-1;let r=!1;if(e.sCount[t]-e.blkIndent>3&&(r=!0),e.sCount[t]<0&&(r=!0),!r){let i=e.md.block.ruler.getRules("reference"),a=e.parentType;e.parentType="reference";let s=!1;for(let o=0,l=i.length;o<l;o++)if(i[o](e,t,n,!0)){s=!0;break}if(e.parentType=a,s)return-1}return e.bMarks[t]+e.tShift[t]}function jc(e,t,n,r){let i=e.src,a=e.bMarks[t]+e.tShift[t],s=t+1;if(e.sCount[t]-e.blkIndent>=4||i.charCodeAt(a)!==91)return!1;let o=tr(e,t),l="",u=-1,d=++a;for(;a<o;){if(l.length+a-d>ui*2)return!1;let A=i.charCodeAt(a);if(A===91)return!1;if(A===93){u=a;break}if(A===92&&(A=i.charCodeAt(++a)),A===10&&a<o){let M=Er(e,s);if(M<0)return!1;l+=i.slice(d,o),a=d=M,o=tr(e,s++);continue}a++}if(u<0||i.charCodeAt(u+1)!==58||(l+=i.slice(d,u),l.length>ui&&Bc(l)>ui))return!1;for(a=u+2;a<o;){let A=i.charCodeAt(a);if(A===10){let M=Er(e,s);if(M<0)break;a=M,o=tr(e,s++)}else if(Ue(A))a++;else break}let p=e.md.helpers.parseLinkDestination(i,a,o);if(!p.ok)return!1;let _=e.md.normalizeLink(p.str);if(!e.md.validateLink(_))return!1;a=p.pos;let f=a,h=o,O=s;for(;a<o;){let A=i.charCodeAt(a);if(A===10){let M=Er(e,s);if(M<0)break;a=M,o=tr(e,s++)}else if(Ue(A))a++;else break}let k=a,x=e.md.helpers.parseLinkTitle(i,a,o);for(;x.can_continue;){let A=Er(e,s);if(A<0)break;a=A,o=tr(e,s++),x=e.md.helpers.parseLinkTitle(i,a,o,x)}let E;for(k!==f&&x.ok?(E=x.str,a=x.pos):(E="",a=f,o=h,s=O);a<o&&Ue(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10&&E)for(E="",a=f,o=h,s=O;a<o&&Ue(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10)return!1;let v=Lr(l);if(!v)return!1;if(r)return!0;typeof e.env.references>"u"&&(e.env.references={}),typeof e.env.references[v]>"u"&&(e.env.references[v]={title:E,href:_});let R=e.push("reference_definition","",0);R.map=[t,s],R.hidden=!0;let w=Object.create(null);return w.label=v,R.meta=w,e.line=s,!0}var zc=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],fo=`<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^"'=<>\`\\x00-\\x20]+|'[^']*'|"[^"]*"))?)*\\s*\\/?>`,mo="<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";new RegExp(`^(?:${fo}|${mo}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);var go=new RegExp(`^(?:${fo}|${mo})`),kn=[[/^<(script|pre|style|textarea)(?=(\s|>|$))/i,/<\/(script|pre|style|textarea)>/i,!0],[/^<!--/,/-->/,!0],[/^<\?/,/\?>/,!0],[/^<![A-Za-z]/,/>/,!0],[/^<!\[CDATA\[/,/\]\]>/,!0],[new RegExp(`^</?(${zc.join("|")})(?=(\\s|/?>|$))`,"i"),/^$/,!0],[new RegExp(`${go.source}\\s*$`),/^$/,!1]];function Pc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||!e.md.options.html||e.src.charCodeAt(i)!==60)return!1;let s=e.src.slice(i,a),o=0;for(;o<kn.length&&!kn[o][0].test(s);o++);if(o===kn.length)return!1;if(r)return kn[o][2];let l=t+1,u=kn[o][1].test("");if(!kn[o][1].test(s)){for(;l<n&&!(e.sCount[l]<e.blkIndent&&(u||!e.isEmpty(l)));l++)if(i=e.bMarks[l]+e.tShift[l],a=e.eMarks[l],s=e.src.slice(i,a),kn[o][1].test(s)){s.length!==0&&l++;break}}e.line=l;let d=e.push("html_block","",0);return d.map=[t,l],d.content=e.getLines(t,l,e.blkIndent,!0),!0}function Uc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let s=e.src.charCodeAt(i);if(s!==35||i>=a)return!1;let o=1;for(s=e.src.charCodeAt(++i);s===35&&i<a&&o<=6;)o++,s=e.src.charCodeAt(++i);if(o>6||i<a&&!Ue(s))return!1;if(r)return!0;a=e.skipSpacesBack(a,i);let l=e.skipCharsBack(a,35,i);l>i&&Ue(e.src.charCodeAt(l-1))&&(a=l),e.line=t+1;let u=e.push("heading_open",`h${o}`,1);u.markup="########".slice(0,o),u.map=[t,e.line];let d=e.push("inline","",0);d.content=Ir(e.src.slice(i,a)),d.map=[t,e.line],d.children=[];let p=e.push("heading_close",`h${o}`,-1);return p.markup="########".slice(0,o),!0}function $c(e,t,n){let r=e.md.block.ruler.getRules("paragraph");if(e.sCount[t]-e.blkIndent>=4)return!1;let i=e.parentType;e.parentType="paragraph";let a=0,s,o=t+1;for(;o<n&&!e.isEmpty(o);o++){if(e.sCount[o]-e.blkIndent>3)continue;if(e.sCount[o]>=e.blkIndent){let f=e.bMarks[o]+e.tShift[o],h=e.eMarks[o];if(f<h&&(s=e.src.charCodeAt(f),(s===45||s===61)&&(f=e.skipChars(f,s),f=e.skipSpaces(f),f>=h))){a=s===61?1:2;break}}if(e.sCount[o]<0)continue;let _=!1;for(let f=0,h=r.length;f<h;f++)if(r[f](e,o,n,!0)){_=!0;break}if(_)break}if(!a)return e.parentType=i,!1;let l=Ir(e.getLines(t,o,e.blkIndent,!1));e.line=o+1;let u=e.push("heading_open",`h${a}`,1);u.markup=String.fromCharCode(s),u.map=[t,e.line];let d=e.push("inline","",0);d.content=l,d.map=[t,e.line-1],d.children=[];let p=e.push("heading_close",`h${a}`,-1);return p.markup=String.fromCharCode(s),e.parentType=i,!0}function qc(e,t,n){let r=e.md.block.ruler.getRules("paragraph"),i=e.parentType,a=t+1;for(e.parentType="paragraph";a<n&&!e.isEmpty(a);a++){if(e.sCount[a]-e.blkIndent>3||e.sCount[a]<0)continue;let u=!1;for(let d=0,p=r.length;d<p;d++)if(r[d](e,a,n,!0)){u=!0;break}if(u)break}let s=Ir(e.getLines(t,a,e.blkIndent,!1));e.line=a;let o=e.push("paragraph_open","p",1);o.map=[t,e.line];let l=e.push("inline","",0);return l.content=s,l.map=[t,e.line],l.children=[],e.push("paragraph_close","p",-1),e.parentType=i,!0}var Ar=[["table",Oc,["paragraph","reference"]],["code",Fc],["fence",Tc,["paragraph","reference","blockquote","list"]],["blockquote",Nc,["paragraph","reference","blockquote","list"]],["hr",Mc,["paragraph","reference","blockquote","list"]],["list",Ic,["paragraph","reference","blockquote"]],["reference",jc],["html_block",Pc,["paragraph","reference","blockquote"]],["heading",Uc,["paragraph","reference","blockquote"]],["lheading",$c],["paragraph",qc]],bo=class{constructor(){ee(this,"ruler",new hr),ee(this,"State",po);for(let e=0;e<Ar.length;e++)this.ruler.push(Ar[e][0],Ar[e][1],{alt:(Ar[e][2]||[]).slice()})}tokenize(e,t,n){let r=this.ruler.getRules(""),i=r.length,a=e.md.options.maxNesting,s=t,o=!1;for(;s<n&&(e.line=s=e.skipEmptyLines(s),!(s>=n||e.sCount[s]<e.blkIndent));){if(e.level>=a){e.line=n;break}let l=e.line,u=!1;for(let d=0;d<i;d++)if(u=r[d](e,s,n,!1),u){if(l>=e.line)throw new Error("block rule didn't increment state.line");break}if(!u)throw new Error("none of the block rules matched");e.tight=!o,e.isEmpty(e.line-1)&&(o=!0),s=e.line,s<n&&e.isEmpty(s)&&(o=!0,s++,e.line=s)}}parse(e,t,n,r){if(!e)return;let i=new this.State(e,t,n,r);this.tokenize(i,i.line,i.lineMax)}},_o=class{constructor(e,t,n,r){ee(this,"pos",0),ee(this,"level",0),ee(this,"pending",""),ee(this,"pendingLevel",0),ee(this,"cache",{}),ee(this,"backticks",{}),ee(this,"backticksScanned",!1),ee(this,"skipHtmlSpecial",!1),ee(this,"linkLevel",0),ee(this,"delimiters",[]),ee(this,"_prev_delimiters",[]),ee(this,"Token",xn),this.src=e,this.env=n,this.md=t,this.tokens=r,this.tokens_meta=Array(r.length),this.posMax=this.src.length}pushPending(){let e=new xn("text","",0);return e.content=this.pending,e.level=this.pendingLevel,this.tokens.push(e),this.pending="",e}push(e,t,n){this.pending&&this.pushPending();let r=new xn(e,t,n),i;return n<0&&(this.level--,this.delimiters=this._prev_delimiters.pop()),r.level=this.level,n>0&&(this.level++,this._prev_delimiters.push(this.delimiters),this.delimiters=[],i={delimiters:this.delimiters}),this.pendingLevel=this.level,this.tokens.push(r),this.tokens_meta.push(i),r}scanDelims(e,t){let n=this.posMax,r=this.src.charCodeAt(e),i;if(e===0)i=32;else if(e===1)i=this.src.charCodeAt(0),(i&63488)===55296&&(i=65533);else if(i=this.src.charCodeAt(e-1),(i&64512)===56320){let h=this.src.charCodeAt(e-2);i=(h&64512)===55296?65536+(h-55296<<10)+(i-56320):65533}else(i&64512)===55296&&(i=65533);let a=e;for(;a<n&&this.src.charCodeAt(a)===r;)a++;let s=a-e,o=a<n?this.src.charCodeAt(a):32;if((o&64512)===55296){let h=this.src.charCodeAt(a+1);o=(h&64512)===56320?65536+(o-55296<<10)+(h-56320):65533}else(o&64512)===56320&&(o=65533);let l=ur(i)||cr(i),u=ur(o)||cr(o),d=lr(i),p=lr(o),_=!p&&(!u||d||l),f=!d&&(!l||p||u);return{can_open:_&&(t||!f||l),can_close:f&&(t||!_||u),length:s}}};function Jc(e){switch(e){case 10:case 33:case 35:case 36:case 37:case 38:case 42:case 43:case 45:case 58:case 60:case 61:case 62:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 125:case 126:return!0;default:return!1}}function Wc(e,t){let n=e.pos;for(;n<e.posMax&&!Jc(e.src.charCodeAt(n));)n++;return n===e.pos?!1:(t||(e.pending+=e.src.slice(e.pos,n)),e.pos=n,!0)}function Zc(e){return e>=65&&e<=90||e>=97&&e<=122}function Kc(e){return e>=65&&e<=90||e>=97&&e<=122||e>=48&&e<=57||e===43||e===45||e===46}function Hc(e,t){if(!e.md.options.linkify||e.linkLevel>0)return!1;let n=e.pos,r=e.posMax;if(n+3>r||e.src.charCodeAt(n)!==58||e.src.charCodeAt(n+1)!==47||e.src.charCodeAt(n+2)!==47)return!1;let i=n-Math.min(10,e.pending.length,n),a=n;for(;a>i&&Kc(e.src.charCodeAt(a-1));)a--;if(a===n||!Zc(e.src.charCodeAt(a)))return!1;let s=n-a,o=e.md.linkify.matchAtStart(e.src.slice(a));if(!o)return!1;let l=o.url;if(l.length<=s)return!1;let u=l.length;for(;u>0&&l.charCodeAt(u-1)===42;)u--;u!==l.length&&(l=l.slice(0,u));let d=e.md.normalizeLink(l);if(!e.md.validateLink(d))return!1;if(!t){e.pending=e.pending.slice(0,-s);let p=e.push("link_open","a",1);p.attrs=[["href",d]],p.markup="linkify",p.info="auto";let _=e.push("text","",0);_.content=e.md.normalizeLinkText(l);let f=e.push("link_close","a",-1);f.markup="linkify",f.info="auto"}return e.pos+=l.length-s,!0}function Yc(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==10)return!1;let r=e.pending.length-1,i=e.posMax;if(!t)if(r>=0&&e.pending.charCodeAt(r)===32)if(r>=1&&e.pending.charCodeAt(r-1)===32){let a=r-1;for(;a>=1&&e.pending.charCodeAt(a-1)===32;)a--;e.pending=e.pending.slice(0,a),e.push("hardbreak","br",0)}else e.pending=e.pending.slice(0,-1),e.push("softbreak","br",0);else e.push("softbreak","br",0);for(n++;n<i&&Ue(e.src.charCodeAt(n));)n++;return e.pos=n,!0}var Oi=[];for(let e=0;e<256;e++)Oi.push(0);"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(e){Oi[e.charCodeAt(0)]=1});function Gc(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==92||(n++,n>=r))return!1;let i=e.src.charCodeAt(n);if(i===10){for(t||e.push("hardbreak","br",0),n++;n<r&&(i=e.src.charCodeAt(n),!!Ue(i));)n++;return e.pos=n,!0}if(i===32){if(!t){let o=e.push("text_special","",0);o.content="\\",o.markup="\\",o.info="escape"}return e.pos=n,!0}let a=e.src[n];if(i>=55296&&i<=56319&&n+1<r){let o=e.src.charCodeAt(n+1);o>=56320&&o<=57343&&(a+=e.src[n+1],n++)}let s="\\"+a;if(!t){let o=e.push("text_special","",0);i<256&&Oi[i]!==0?o.content=a:o.content=s,o.markup=s,o.info="escape"}return e.pos=n+1,!0}function Xc(e){let t={},n=0;for(;(n=e.indexOf("`",n))!==-1;){let r=n;for(;e.charCodeAt(++n)===96;);t[n-r]=r}return t}function Vc(e,t){var n;let r=e.pos;if(e.src.charCodeAt(r)!==96)return!1;let i=e.posMax,a=r+1;for(;a<i&&e.src.charCodeAt(a)===96;)a++;let s=e.src.slice(r,a),o=s.length;if(e.backticksScanned||(e.backticks=Xc(e.src),e.backticksScanned=!0),((n=e.backticks[o])!==null&&n!==void 0?n:-1)>=a){let l=a,u;for(;(u=e.src.indexOf("`",l))!==-1&&u<i;){for(l=u+1;e.src.charCodeAt(l)===96;)l++;if(l>i)break;if(l-u===o){if(!t){let d=e.push("code_inline","code",0);d.markup=s;let p=e.src.slice(a,u).replace(/\n/g," ");p.startsWith(" ")&&p.endsWith(" ")&&/[^ ]/.test(p)&&(p=p.slice(1,-1)),d.content=p}return e.pos=l,!0}}}return t||(e.pending+=s),e.pos=a,!0}function Qc(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==126)return!1;let i=e.scanDelims(e.pos,!0),a=i.length,s=String.fromCharCode(r);if(a<2)return!1;let o;a%2&&(o=e.push("text","",0),o.content=s,a--);for(let l=0;l<a;l+=2)o=e.push("text","",0),o.content=s+s,e.delimiters.push({marker:r,length:0,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close});return e.pos+=i.length,!0}function ka(e,t){let n,r=[],i=t.length;for(let a=0;a<i;a++){let s=t[a];if(s.marker!==126||s.end===-1)continue;let o=t[s.end];n=e.tokens[s.token],n.type="s_open",n.tag="s",n.nesting=1,n.markup="~~",n.content="",n=e.tokens[o.token],n.type="s_close",n.tag="s",n.nesting=-1,n.markup="~~",n.content="",e.tokens[o.token-1].type==="text"&&e.tokens[o.token-1].content==="~"&&r.push(o.token-1)}for(;r.length;){let a=r.pop(),s=a+1;for(;s<e.tokens.length&&e.tokens[s].type==="s_close";)s++;s--,a!==s&&(n=e.tokens[s],e.tokens[s]=e.tokens[a],e.tokens[a]=n)}}function eu(e){let t=e.tokens_meta,n=e.tokens_meta.length;ka(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&ka(e,a)}}var yo={tokenize:Qc,postProcess:eu};function tu(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==95&&r!==42)return!1;let i=e.scanDelims(e.pos,r===42);for(let a=0;a<i.length;a++){let s=e.push("text","",0);s.content=String.fromCharCode(r),e.delimiters.push({marker:r,length:i.length,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close})}return e.pos+=i.length,!0}function xa(e,t){let n=t.length;for(let r=n-1;r>=0;r--){let i=t[r];if(i.marker!==95&&i.marker!==42||i.end===-1)continue;let a=t[i.end],s=r>0&&t[r-1].end===i.end+1&&t[r-1].marker===i.marker&&t[r-1].token===i.token-1&&t[i.end+1].token===a.token+1,o=String.fromCharCode(i.marker),l=e.tokens[i.token];l.type=s?"strong_open":"em_open",l.tag=s?"strong":"em",l.nesting=1,l.markup=s?o+o:o,l.content="";let u=e.tokens[a.token];u.type=s?"strong_close":"em_close",u.tag=s?"strong":"em",u.nesting=-1,u.markup=s?o+o:o,u.content="",s&&(e.tokens[t[r-1].token].content="",e.tokens[t[i.end+1].token].content="",r--)}}function nu(e){let t=e.tokens_meta,n=e.tokens_meta.length;xa(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&xa(e,a)}}var ko={tokenize:tu,postProcess:nu};function ru(e,t){let n,r,i,a,s="",o="",l=e.pos,u=!0;if(e.src.charCodeAt(e.pos)!==91)return!1;let d=e.pos,p=e.posMax,_=e.pos+1,f=e.md.helpers.parseLinkLabel(e,e.pos,!0);if(f<0)return!1;let h=f+1;if(h<p&&e.src.charCodeAt(h)===40){for(u=!1,h++;h<p&&(n=e.src.charCodeAt(h),!(!Ue(n)&&n!==10));h++);if(h>=p)return!1;if(l=h,i=e.md.helpers.parseLinkDestination(e.src,h,e.posMax),i.ok){for(s=e.md.normalizeLink(i.str),e.md.validateLink(s)?h=i.pos:s="",l=h;h<p&&(n=e.src.charCodeAt(h),!(!Ue(n)&&n!==10));h++);if(i=e.md.helpers.parseLinkTitle(e.src,h,e.posMax),h<p&&l!==h&&i.ok)for(o=i.str,h=i.pos;h<p&&(n=e.src.charCodeAt(h),!(!Ue(n)&&n!==10));h++);}(h>=p||e.src.charCodeAt(h)!==41)&&(u=!0),h++}if(u){if(typeof e.env.references>"u")return!1;if(h<p&&e.src.charCodeAt(h)===91?(l=h+1,h=e.md.helpers.parseLinkLabel(e,h),h>=0?r=e.src.slice(l,h++):h=f+1):h=f+1,r||(r=e.src.slice(_,f)),r=Lr(r),a=e.env.references[r],!a)return e.pos=d,!1;s=a.href,o=a.title}if(!t){e.pos=_,e.posMax=f;let O=e.push("link_open","a",1),k=[["href",s]];if(O.attrs=k,o&&k.push(["title",o]),r){let x=Object.create(null);x.label=r,O.meta=x}e.linkLevel++,e.md.inline.tokenize(e),e.linkLevel--,e.push("link_close","a",-1)}return e.pos=h,e.posMax=p,!0}function iu(e,t){let n,r,i,a,s,o,l,u,d="",p=e.pos,_=e.posMax;if(e.src.charCodeAt(e.pos)!==33||e.src.charCodeAt(e.pos+1)!==91)return!1;let f=e.pos+2,h=e.md.helpers.parseLinkLabel(e,e.pos+1,!1);if(h<0)return!1;if(a=h+1,a<_&&e.src.charCodeAt(a)===40){for(a++;a<_&&(n=e.src.charCodeAt(a),!(!Ue(n)&&n!==10));a++);if(a>=_)return!1;for(u=a,o=e.md.helpers.parseLinkDestination(e.src,a,e.posMax),o.ok&&(d=e.md.normalizeLink(o.str),e.md.validateLink(d)?a=o.pos:d=""),u=a;a<_&&(n=e.src.charCodeAt(a),!(!Ue(n)&&n!==10));a++);if(o=e.md.helpers.parseLinkTitle(e.src,a,e.posMax),a<_&&u!==a&&o.ok)for(l=o.str,a=o.pos;a<_&&(n=e.src.charCodeAt(a),!(!Ue(n)&&n!==10));a++);else l="";if(a>=_||e.src.charCodeAt(a)!==41)return e.pos=p,!1;a++}else{if(typeof e.env.references>"u")return!1;if(a<_&&e.src.charCodeAt(a)===91?(u=a+1,a=e.md.helpers.parseLinkLabel(e,a),a>=0?i=e.src.slice(u,a++):a=h+1):a=h+1,i||(i=e.src.slice(f,h)),i=Lr(i),s=e.env.references[i],!s)return e.pos=p,!1;d=s.href,l=s.title}if(!t){r=e.src.slice(f,h);let O=[];e.md.inline.parse(r,e.md,e.env,O);let k=e.push("image","img",0),x=[["src",d],["alt",""]];if(k.attrs=x,k.children=O,k.content=r,l&&x.push(["title",l]),i){let E=Object.create(null);E.label=i,k.meta=E}}return e.pos=a,e.posMax=_,!0}var au=/^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/,ou=/^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;function su(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==60)return!1;let r=e.pos,i=e.posMax;for(;;){if(++n>=i)return!1;let s=e.src.charCodeAt(n);if(s===60)return!1;if(s===62)break}let a=e.src.slice(r+1,n);if(ou.test(a)){let s=e.md.normalizeLink(a);if(!e.md.validateLink(s))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",s]],o.markup="autolink",o.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(a);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=a.length+2,!0}if(au.test(a)){let s=e.md.normalizeLink(`mailto:${a}`);if(!e.md.validateLink(s))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",s]],o.markup="autolink",o.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(a);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=a.length+2,!0}return!1}function lu(e){return/^<a[>\s]/i.test(e)}function cu(e){return/^<\/a\s*>/i.test(e)}function xo(e){let t=e|32;return t>=97&&t<=122}function uu(e,t){let n=e.src,r,i;if(n.startsWith("<!--",t)){if(n.startsWith(">",t+4))return t+5;if(n.startsWith("->",t+4))return t+6;r=t+4,i="-->"}else if(n.startsWith("<![CDATA[",t))r=t+9,i="]]>";else if(n.charCodeAt(t+1)===63)r=t+2,i="?>";else if(xo(n.charCodeAt(t+2)))r=t+3,i=">";else return-1;if(e.skipHtmlSpecial)return-1;let a=n.indexOf(i,r);return a<0?(e.skipHtmlSpecial=!0,-1):a+i.length}function du(e,t){if(!e.md.options.html)return!1;let n=e.posMax,r=e.pos;if(e.src.charCodeAt(r)!==60||r+2>=n)return!1;let i,a=e.src.charCodeAt(r+1);if(a===33||a===63)i=uu(e,r);else if(a===47||xo(a)){let s=e.src.slice(r).match(go);i=s?r+s[0].length:-1}else return!1;if(i<0)return!1;if(!t){let s=e.push("html_inline","",0);s.content=e.src.slice(r,i),lu(s.content)&&e.linkLevel++,cu(s.content)&&e.linkLevel--}return e.pos=i,!0}var hu=/^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i,pu=/^&([a-z][a-z0-9]{1,31});/i;function fu(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==38||n+1>=r)return!1;if(e.src.charCodeAt(n+1)===35){let i=e.src.slice(n).match(hu);if(i){if(!t){let a=i[1][0].toLowerCase()==="x"?parseInt(i[1].slice(1),16):parseInt(i[1],10),s=e.push("text_special","",0);s.content=Si(a)?sr(a):sr(65533),s.markup=i[0],s.info="entity"}return e.pos+=i[0].length,!0}}else{let i=e.src.slice(n).match(pu);if(i){let a=Va(i[0]);if(a!==i[0]){if(!t){let s=e.push("text_special","",0);s.content=a,s.markup=i[0],s.info="entity"}return e.pos+=i[0].length,!0}}}return!1}function va(e){let t={},n=e.length;if(!n)return;let r=0,i=-2,a=[];for(let s=0;s<n;s++){let o=e[s];if(a.push(0),(e[r].marker!==o.marker||i!==o.token-1)&&(r=s),i=o.token,o.length=o.length||0,!o.close)continue;t.hasOwnProperty(o.marker)||(t[o.marker]=[-1,-1,-1,-1,-1,-1]);let l=t[o.marker][(o.open?3:0)+o.length%3],u=r-a[r]-1,d=u;for(;u>l;u-=a[u]+1){let p=e[u];if(p.marker===o.marker&&p.open&&p.end<0){let _=!1;if((p.close||o.open)&&(p.length+o.length)%3===0&&(p.length%3!==0||o.length%3!==0)&&(_=!0),!_){let f=u>0&&!e[u-1].open?a[u-1]+1:0;a[s]=s-u+f,a[u]=f,o.open=!1,p.end=s,p.close=!1,d=-1,i=-2;break}}}d!==-1&&(t[o.marker][(o.open?3:0)+(o.length||0)%3]=d)}}function mu(e){let t=e.tokens_meta,n=e.tokens_meta.length;va(e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&va(a)}}function gu(e){let t,n,r=0,i=e.tokens,a=e.tokens.length;for(t=n=0;t<a;t++)i[t].nesting<0&&r--,i[t].level=r,i[t].nesting>0&&r++,i[t].type==="text"&&t+1<a&&i[t+1].type==="text"?i[t+1].content=i[t].content+i[t+1].content:(t!==n&&(i[n]=i[t]),n++);t!==n&&(i.length=n)}var di=[["text",Wc],["linkify",Hc],["newline",Yc],["escape",Gc],["backticks",Vc],["strikethrough",yo.tokenize],["emphasis",ko.tokenize],["link",ru],["image",iu],["autolink",su],["html_inline",du],["entity",fu]],hi=[["balance_pairs",mu],["strikethrough",yo.postProcess],["emphasis",ko.postProcess],["fragments_join",gu]],vo=class{constructor(){ee(this,"ruler",new hr),ee(this,"ruler2",new hr),ee(this,"State",_o);for(let e=0;e<di.length;e++)this.ruler.push(di[e][0],di[e][1]);for(let e=0;e<hi.length;e++)this.ruler2.push(hi[e][0],hi[e][1])}skipToken(e){let t=e.pos,n=this.ruler.getRules(""),r=n.length,i=e.md.options.maxNesting,a=e.cache;if(typeof a[t]<"u"){e.pos=a[t];return}let s=!1;if(e.level<i){for(let o=0;o<r;o++)if(e.level++,s=n[o](e,!0),e.level--,s){if(t>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}else e.pos=e.posMax;s||e.pos++,a[t]=e.pos}tokenize(e){let t=this.ruler.getRules(""),n=t.length,r=e.posMax,i=e.md.options.maxNesting;for(;e.pos<r;){let a=e.pos,s=!1;if(e.level<i){for(let o=0;o<n;o++)if(s=t[o](e,!1),s){if(a>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}if(s){if(e.pos>=r)break;continue}e.pending+=e.src[e.pos++]}e.pending&&e.pushPending()}parse(e,t,n,r){let i=new this.State(e,t,n,r);this.tokenize(i);let a=this.ruler2.getRules(""),s=a.length;for(let o=0;o<s;o++)a[o](i)}},bu={default:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:100},components:{core:{},block:{},inline:{}}},zero:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["paragraph"]},inline:{rules:["text"],rules2:["balance_pairs","fragments_join"]}}},commonmark:{options:{html:!0,xhtmlOut:!0,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["blockquote","code","fence","heading","hr","html_block","lheading","list","reference","paragraph"]},inline:{rules:["autolink","backticks","emphasis","entity","escape","html_inline","image","link","newline","text"],rules2:["balance_pairs","emphasis","fragments_join"]}}}},_u=/^(vbscript|javascript|file|data):/,yu=/^data:image\/(gif|png|jpeg|webp);/,wa=["http:","https:","mailto:"],$t=class{validateLink(e){let t=e.trim().toLowerCase();return _u.test(t)?yu.test(t):!0}normalizeLink(e){let t=Ai(e,!0);if(t.hostname&&(!t.protocol||wa.indexOf(t.protocol)>=0))try{t.hostname=da.toASCII(t.hostname)}catch{}return t.auth&&(t.auth=Ln(t.auth)),t.hostname&&(t.hostname=Ln(t.hostname)),t.pathname&&(t.pathname=Ln(t.pathname)),t.search&&(t.search=Ln(t.search)),t.hash&&(t.hash=Ln(t.hash)),Ei(t)}normalizeLinkText(e){let t=Ai(e,!0);if(t.hostname&&(!t.protocol||wa.indexOf(t.protocol)>=0))try{t.hostname=da.toUnicode(t.hostname)}catch{}return wi(Ei(t),wi.defaultChars+"%")}constructor(...e){ee(this,"inline",new vo),ee(this,"block",new bo),ee(this,"core",new ho),ee(this,"renderer",new lo),ee(this,"linkify",new Ol),ee(this,"utils",Ul),ee(this,"helpers",Object.assign({},rc));let[t,n]=e;typeof t=="string"?(this.configure(t),n&&this.set(n)):(this.configure("default"),this.set(t||{}))}set(e){return Object.assign(this.options,e),this}configure(e){let t;if(typeof e=="string"){let i=e;if(t=bu[i],!t)throw new Error(`Wrong 'markdown-it' preset "${i}", check name`)}else t=e;if(!t)throw new Error("Wrong `markdown-it` preset, can't be empty");t.options&&(this.options={...t.options});let n=t.components;if(n){var r;["core","block","inline"].forEach(a=>{var s;let o=(s=n[a])===null||s===void 0?void 0:s.rules;o&&this[a].ruler.enableOnly(o)});let i=(r=n.inline)===null||r===void 0?void 0:r.rules2;i&&this.inline.ruler2.enableOnly(i)}return this}enable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.enable(e,!0))}),n=n.concat(this.inline.ruler2.enable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to enable unknown rule(s): ${r}`);return this}disable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.disable(e,!0))}),n=n.concat(this.inline.ruler2.disable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to disable unknown rule(s): ${r}`);return this}use(e,...t){return e.apply(e,[this,...t]),this}parse(e,t){if(typeof e!="string")throw new Error("Input data should be a String");let n=new this.core.State(e,this,t);return this.core.process(n),n.tokens}render(e,t={}){return this.renderer.render(this.parse(e,t),this.options,t)}parseInline(e,t){let n=new this.core.State(e,this,t);return n.inlineMode=!0,this.core.process(n),n.tokens}renderInline(e,t={}){return this.renderer.render(this.parseInline(e,t),this.options,t)}};ee($t,"Token",xn);ee($t,"Ruler",hr);ee($t,"Renderer",lo);ee($t,"ParserCore",ho);ee($t,"StateCore",co);ee($t,"ParserBlock",bo);ee($t,"StateBlock",po);ee($t,"ParserInline",vo);ee($t,"StateInline",_o);var ku=ao($t);function xu(e,t,n,r){let i=Number(e[t].meta.id+1).toString(),a="";return typeof r.docId=="string"&&(a=`-${r.docId}-`),a+i}function vu(e,t){let n=Number(e[t].meta.id+1).toString();return e[t].meta.subId>0&&(n+=`:${e[t].meta.subId}`),`[${n}]`}function wu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i),s=i.rules.footnote_caption(e,t,n,r,i),o=a;return e[t].meta.subId>0&&(o+=`:${e[t].meta.subId}`),`<sup class="footnote-ref"><a href="#fn${a}" id="fnref${o}">${s}</a></sup>`}function Eu(e,t,n){return(n.xhtmlOut?`<hr class="footnotes-sep" />
`:`<hr class="footnotes-sep">
`)+`<section class="footnotes">
<ol class="footnotes-list">
`}function Au(){return`</ol>
</section>
`}function Cu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),`<li id="fn${a}" class="footnote-item">`}function Ru(){return`</li>
`}function Du(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),` <a href="#fnref${a}" class="footnote-backref">\u21A9\uFE0E</a>`}function Su(e){let t=e.helpers.parseLinkLabel,n=e.utils.isSpace;e.renderer.rules.footnote_ref=wu,e.renderer.rules.footnote_block_open=Eu,e.renderer.rules.footnote_block_close=Au,e.renderer.rules.footnote_open=Cu,e.renderer.rules.footnote_close=Ru,e.renderer.rules.footnote_anchor=Du,e.renderer.rules.footnote_caption=vu,e.renderer.rules.footnote_anchor_name=xu;function r(o,l,u,d){let p=o.bMarks[l]+o.tShift[l],_=o.eMarks[l];if(p+4>_||o.src.charCodeAt(p)!==91||o.src.charCodeAt(p+1)!==94)return!1;let f;for(f=p+2;f<_;f++){if(o.src.charCodeAt(f)===32)return!1;if(o.src.charCodeAt(f)===93)break}if(f===p+2||f+1>=_||o.src.charCodeAt(++f)!==58)return!1;if(d)return!0;f++,o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.refs||(o.env.footnotes.refs={});let h=o.src.slice(p+2,f-2);o.env.footnotes.refs[`:${h}`]=-1;let O=new o.Token("footnote_reference_open","",1);O.meta={label:h},O.level=o.level++,o.tokens.push(O);let k=o.bMarks[l],x=o.tShift[l],E=o.sCount[l],v=o.parentType,R=f,w=o.sCount[l]+f-(o.bMarks[l]+o.tShift[l]),A=w;for(;f<_;){let b=o.src.charCodeAt(f);if(n(b))b===9?A+=4-A%4:A++;else break;f++}o.tShift[l]=f-R,o.sCount[l]=A-w,o.bMarks[l]=R,o.blkIndent+=4,o.parentType="footnote",o.sCount[l]<o.blkIndent&&(o.sCount[l]+=o.blkIndent),o.md.block.tokenize(o,l,u,!0),o.parentType=v,o.blkIndent-=4,o.tShift[l]=x,o.sCount[l]=E,o.bMarks[l]=k;let M=new o.Token("footnote_reference_close","",-1);return M.level=--o.level,o.tokens.push(M),!0}function i(o,l){let u=o.posMax,d=o.pos;if(d+2>=u||o.src.charCodeAt(d)!==94||o.src.charCodeAt(d+1)!==91)return!1;let p=d+2,_=t(o,d+1);if(_<0)return!1;if(!l){o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.list||(o.env.footnotes.list=[]);let f=o.env.footnotes.list.length,h=[];o.md.inline.parse(o.src.slice(p,_),o.md,o.env,h);let O=o.push("footnote_ref","",0);O.meta={id:f},o.env.footnotes.list[f]={content:o.src.slice(p,_),tokens:h}}return o.pos=_+1,o.posMax=u,!0}function a(o,l){let u=o.posMax,d=o.pos;if(d+3>u||!o.env.footnotes||!o.env.footnotes.refs||o.src.charCodeAt(d)!==91||o.src.charCodeAt(d+1)!==94)return!1;let p;for(p=d+2;p<u;p++){if(o.src.charCodeAt(p)===32||o.src.charCodeAt(p)===10)return!1;if(o.src.charCodeAt(p)===93)break}if(p===d+2||p>=u)return!1;p++;let _=o.src.slice(d+2,p-1);if(typeof o.env.footnotes.refs[`:${_}`]>"u")return!1;if(!l){o.env.footnotes.list||(o.env.footnotes.list=[]);let f;o.env.footnotes.refs[`:${_}`]<0?(f=o.env.footnotes.list.length,o.env.footnotes.list[f]={label:_,count:0},o.env.footnotes.refs[`:${_}`]=f):f=o.env.footnotes.refs[`:${_}`];let h=o.env.footnotes.list[f].count;o.env.footnotes.list[f].count++;let O=o.push("footnote_ref","",0);O.meta={id:f,subId:h,label:_}}return o.pos=p,o.posMax=u,!0}function s(o){let l,u,d,p=!1,_={};if(!o.env.footnotes||(o.tokens=o.tokens.filter(function(h){return h.type==="footnote_reference_open"?(p=!0,u=[],d=h.meta.label,!1):h.type==="footnote_reference_close"?(p=!1,_[":"+d]=u,!1):(p&&u.push(h),!p)}),!o.env.footnotes.list))return;let f=o.env.footnotes.list;o.tokens.push(new o.Token("footnote_block_open","",1));for(let h=0,O=f.length;h<O;h++){let k=new o.Token("footnote_open","",1);if(k.meta={id:h,label:f[h].label},o.tokens.push(k),f[h].tokens){l=[];let v=new o.Token("paragraph_open","p",1);v.block=!0,l.push(v);let R=new o.Token("inline","",0);R.children=f[h].tokens,R.content=f[h].content,l.push(R);let w=new o.Token("paragraph_close","p",-1);w.block=!0,l.push(w)}else f[h].label&&(l=_[`:${f[h].label}`]);l&&(o.tokens=o.tokens.concat(l));let x;o.tokens[o.tokens.length-1].type==="paragraph_close"?x=o.tokens.pop():x=null;let E=f[h].count>0?f[h].count:1;for(let v=0;v<E;v++){let R=new o.Token("footnote_anchor","",0);R.meta={id:h,subId:v,label:f[h].label},o.tokens.push(R)}x&&o.tokens.push(x),o.tokens.push(new o.Token("footnote_close","",-1))}o.tokens.push(new o.Token("footnote_block_close","",-1))}e.block.ruler.before("reference","footnote_def",r,{alt:["paragraph","reference"]}),e.inline.ruler.after("image","footnote_inline",i),e.inline.ruler.after("footnote_inline","footnote_ref",a),e.core.ruler.after("inline","footnote_tail",s)}function Ou(e,t){this.v=e,this.k=t}function Ea(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function Fu(e,t){var n=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<"u"&&[][Symbol.iterator])||n===[]["@@iterator"]))return e;if(n!=null){var r,i,a,s,o=[],l=!0,u=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;l=!1}else for(;!(l=(r=a.call(n)).done)&&(o.push(r.value),o.length!==t);l=!0);}catch(d){u=!0,i=d}finally{try{if(!l&&n.return!=null&&(s=n.return(),Object(s)!==s))return}finally{if(u)throw i}}return o}}function Tu(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Nu(e,t){return Fu(e,t)||Mu(e,t)||Tu()}function Mu(e,t){if(e){if(typeof e=="string")return Ea(e,t);var n={}.toString.call(e).slice(8,-1);return n==="Object"&&e.constructor&&(n=e.constructor.name),n==="Map"||n==="Set"?Array.from(e):n==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Ea(e,t):void 0}}function Cr(e){var t,n;function r(a,s){try{var o=e[a](s),l=o.value,u=l instanceof Ou;Promise.resolve(u?l.v:l).then(function(d){if(u){var p=a==="return"&&l.k?a:"next";if(!l.k||d.done)return r(p,d);d=e[p](d).value}i(!!o.done,d)},function(d){r("throw",d)})}catch(d){i(2,d)}}function i(a,s){a===2?t.reject(s):t.resolve({value:s,done:a}),(t=t.next)?r(t.key,t.arg):n=null}this._invoke=function(a,s){return new Promise(function(o,l){var u={key:a,arg:s,resolve:o,reject:l,next:null};n?n=n.next=u:(t=n=u,r(a,s))})},typeof e.return!="function"&&(this.return=void 0)}Cr.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},Cr.prototype.next=function(e){return this._invoke("next",e)},Cr.prototype.throw=function(e){return this._invoke("throw",e)},Cr.prototype.return=function(e){return this._invoke("return",e)};var wo=Object.entries,Lu=Object.keys,Aa=Object.setPrototypeOf,Iu=Object.isFrozen,Eo=Object.getPrototypeOf,Ao=Object.getOwnPropertyDescriptor,rt=Object.freeze,Ge=Object.seal,cn=Object.create,Co=typeof Reflect<"u"&&Reflect,Or=Co.apply,Ri=Co.construct;rt||(rt=function(e){return e});Ge||(Ge=function(e){return e});Or||(Or=function(e,t){for(var n=arguments.length,r=new Array(n>2?n-2:0),i=2;i<n;i++)r[i-2]=arguments[i];return e.apply(t,r)});Ri||(Ri=function(e){for(var t=arguments.length,n=new Array(t>1?t-1:0),r=1;r<t;r++)n[r-1]=arguments[r];return new e(...n)});var vt=$e(Array.prototype.forEach),Bu=$e(Array.prototype.lastIndexOf),Ca=$e(Array.prototype.pop),nr=$e(Array.prototype.push),Ra=$e(Array.prototype.slice),ju=$e(Array.prototype.splice),In=Array.isArray,pi=Fi(Set),fi=$e(Set.prototype.add),rr=$e(Set.prototype.has),zu=$e(Set.prototype.delete),Pu=Fi(Map),Da=$e(Map.prototype.get),Sa=$e(Map.prototype.set),Ht=$e(String.prototype.toLowerCase),mi=$e(String.prototype.toString),Uu=$e(String.prototype.match),ir=$e(String.prototype.replace),gi=$e(String.prototype.indexOf),$u=$e(String.prototype.trim),qu=$e(Number.prototype.toString),Ju=$e(Boolean.prototype.toString),Oa=typeof BigInt>"u"?null:$e(BigInt.prototype.toString),Fa=typeof Symbol>"u"?null:$e(Symbol.prototype.toString),_t=$e(Object.prototype.hasOwnProperty),ar=$e(Object.prototype.toString),Wu=RegExp.prototype.test,Qe=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),Or(Wu,e,[t])},zt=Fi(TypeError);function $e(e){return function(t){for(var n=arguments.length,r=new Array(n>1?n-1:0),i=1;i<n;i++)r[i-1]=arguments[i];return Or(e,t,r)}}function Fi(e){return function(){for(var t=arguments.length,n=new Array(t),r=0;r<t;r++)n[r]=arguments[r];return Ri(e,n)}}function xe(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Ht;if(Aa&&Aa(e,null),!In(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i=="string"){let a=n(i);a!==i&&(Iu(t)||(t[r]=a),i=a)}e[i]=!0}return e}function Zu(e){for(let t=0;t<e.length;t++)_t(e,t)||(e[t]=null);return e}function Fr(e){let t=cn(null);for(let r of wo(e)){var n=Nu(r,2);let i=n[0],a=n[1];_t(e,i)&&(In(a)?t[i]=Zu(a):a&&typeof a=="object"&&a.constructor===Object?t[i]=Fr(a):t[i]=a)}return t}function or(e){let t=cn(null),n=Lu(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function Ku(e){switch(typeof e){case"string":return e;case"number":return qu(e);case"boolean":return Ju(e);case"bigint":return Oa?Oa(e):"0";case"symbol":return Fa?Fa(e):"Symbol()";case"undefined":return ar(e);case"function":case"object":{if(e===null)return ar(e);let t=e,n=Dt(t,"toString");if(typeof n=="function"){let r=n(t);return typeof r=="string"?r:ar(r)}return ar(e)}default:return ar(e)}}function Dt(e,t){for(;e!==null;){let r=Ao(e,t);if(r){if(r.get)return $e(r.get);if(typeof r.value=="function")return $e(r.value)}e=Eo(e)}function n(){return null}return n}function Hu(e,t){for(;e!==null;){let n=Ao(e,t);if(n)return n.get?$e(n.get):null;e=Eo(e)}return null}function Yu(e){if(!e)return!1;try{return Qe(e,""),!0}catch{return!1}}var Ta=rt(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),bi=rt(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),_i=rt(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),Gu=rt(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),yi=rt(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),Xu=rt(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),Na=rt(["#text"]),Ma=rt(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),ki=rt(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),La=rt(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Rr=rt(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),Vu=Ge(/{{[\w\W]*|^[\w\W]*}}/g),Qu=Ge(/<%[\w\W]*|^[\w\W]*%>/g),ed=Ge(/\${[\w\W]*/g),Ia=Ge(/{{|}}|\${|<%|%>/),td=Ge(/[^\t\n\f\r ]/),Ba=Ge(/\u0000/g),nd=Ge(/^data-[\-\w.\u00B7-\uFFFF]+$/),rd=Ge(/^aria-[\-\w]+$/),ja=Ge(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),id=Ge(/^(?:\w+script|data):/i),ad=Ge(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),od=Ge(/^html$/i),sd=Ge(/^[a-z][.\w]*(-[.\w]+)+$/i),xi=Ge(/<[/\w!]/g),ld=Ge(/<[/\w]/g),cd=Ge(/<[/\w]|^-?>|--!?>|<!-$/g),ud=Ge(/<\/no(script|embed|frames)/i),za=Ge(/\/>/i),dd=Ge(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),hd=Ge(/^[\r\n\t ]+/),Pe={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},pd=rt(xe({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),fd=rt(xe({},["textarea","title"])),md=rt(xe({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),gd=function(){return typeof window>"u"?null:window},bd=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let n=null,r="data-tt-policy-suffix";t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i="dompurify"+(n?"#"+n:"");try{return e.createPolicy(i,{createHTML(a){return a},createScriptURL(a){return a}})}catch{return console.warn("TrustedTypes policy "+i+" could not be created."),null}},Pa=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},sn=function(e,t,n,r){return _t(e,t)&&In(e[t])?xe(r.base?or(r.base):{},e[t],r.transform):n},vi=function(e,t,n){let r=_t(e,t)?e[t]:void 0;return r&&typeof r=="object"?Fr(r):n};function Ro(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:gd(),t=c=>Ro(c);if(t.version="3.5.1",t.removed=[],!e||!e.document||e.document.nodeType!==Pe.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,s=e.Node,o=e.Element,l=e.NodeFilter,u=e.DOMParser,d=e.MutationObserver,p=e.trustedTypes,_=o.prototype,f=Dt(_,"remove"),h=Dt(_,"removeChild"),O=Dt(_,"removeAttributeNode"),k=Dt(_,"nextSibling"),x=Dt(_,"childNodes"),E=Dt(_,"parentNode"),v=Dt(_,"shadowRoot"),R=Dt(_,"attributes"),w=s&&s.prototype?Dt(s.prototype,"nodeType"):null,A=s&&s.prototype?Dt(s.prototype,"nodeName"):null,M=s&&s.prototype?Dt(s.prototype,"ownerDocument"):null,b=function(c){return w?w(c):c.nodeType},g=function(c){return A?A(c):c.nodeName},D=Hu(_,"namespaceURI"),B=function(c){return D?D(c):c.namespaceURI},$=function(c){return b(c)===Pe.element?R(c):null};if(typeof a=="function"){let c=n.createElement("template");c.content&&c.content.ownerDocument&&(n=c.content.ownerDocument)}let K,ge="",ve,Fe=!1,le=0,Re=function(){if(le>0)throw zt('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},G=function(c){Re(),le++;try{return K.createHTML(c)}finally{le--}},De=function(c){return K&&fn?G(c):c},oe=function(c){Re(),le++;try{return K.createScriptURL(c)}finally{le--}},fe=function(){return Fe||(ve=bd(p,i),Fe=!0),ve},X=n,Me=X.implementation,we=X.createNodeIterator,Se=X.createDocumentFragment,st=X.getElementsByTagName,be=r.importNode,V=Pa();t.isSupported=typeof wo=="function"&&typeof E=="function"&&Me&&Me.createHTMLDocument!==void 0;let Ie=Vu,ce=Qu,me=ed,qe=nd,S=rd,q=id,N=ad,j=sd,I=ja,z=null,ie=xe({},[...Ta,...bi,..._i,...yi,...Na]),Z=null,Ee=xe({},[...Ma,...ki,...La,...Rr]),Te=null,Oe=null,He=null,ue=Object.seal(cn(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Ae=!0,je=!0,Ot=!1,Jt=!0,lt=!1,et=!0,kt=!1,Wt=!1,En=null,pn=null,Un=!1,Xt=!1,An=!1,fn=!1,$n=!0,qn=!1,fr="user-content-",Cn=!0,Mt=!1,m=null,L=null,W=!1,de=null,Ze=xe({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),Ke=null,Q=xe({},["audio","video","img","source","image","track"]),H=null,se=xe({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),Ye="http://www.w3.org/1998/Math/MathML",Je="http://www.w3.org/2000/svg",ht="http://www.w3.org/1999/xhtml",Lt=ht,mn=!1,mr=null,Jn=xe({},[Ye,Je,ht],mi),qr=rt(xe({},["mi","mo","mn","ms","mtext"])),Wn=null,Jr=rt(xe({},["annotation-xml"])),Rn=null,Dn=rt(cn(null)),Wr=xe({},["title","style","font","a","script"]),Vt=null,Zr=["application/xhtml+xml","text/html"],It="text/html",We=null,Qt=null,Sn=null,Kr=n.createElement("form"),gr=function(c){return c instanceof RegExp||c instanceof Function},Zt=function(){let c=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!c||typeof c!="object")&&(c={}),c=Fr(c),Vt=Zr.indexOf(c.PARSER_MEDIA_TYPE)===-1?It:c.PARSER_MEDIA_TYPE,We=Vt==="application/xhtml+xml"?mi:Ht,z=sn(c,"ALLOWED_TAGS",ie,{transform:We}),Z=sn(c,"ALLOWED_ATTR",Ee,{transform:We}),mr=sn(c,"ALLOWED_NAMESPACES",Jn,{transform:mi}),H=sn(c,"ADD_URI_SAFE_ATTR",se,{transform:We,base:se}),Ke=sn(c,"ADD_DATA_URI_TAGS",Q,{transform:We,base:Q}),de=sn(c,"FORBID_CONTENTS",Ze,{transform:We}),Oe=sn(c,"FORBID_TAGS",cn(null),{transform:We}),He=sn(c,"FORBID_ATTR",cn(null),{transform:We}),W=_t(c,"USE_PROFILES")?c.USE_PROFILES&&typeof c.USE_PROFILES=="object"?Fr(c.USE_PROFILES):c.USE_PROFILES:!1,Ae=c.ALLOW_ARIA_ATTR!==!1,je=c.ALLOW_DATA_ATTR!==!1,Ot=c.ALLOW_UNKNOWN_PROTOCOLS||!1,Jt=c.ALLOW_SELF_CLOSE_IN_ATTR!==!1,lt=c.SAFE_FOR_TEMPLATES||!1,et=c.SAFE_FOR_XML!==!1,kt=c.WHOLE_DOCUMENT||!1,Xt=c.RETURN_DOM||!1,An=c.RETURN_DOM_FRAGMENT||!1,fn=c.RETURN_TRUSTED_TYPE||!1,Un=c.FORCE_BODY||!1,$n=c.SANITIZE_DOM!==!1,qn=c.SANITIZE_NAMED_PROPS||!1,Cn=c.KEEP_CONTENT!==!1,Mt=c.IN_PLACE||!1,I=Yu(c.ALLOWED_URI_REGEXP)?c.ALLOWED_URI_REGEXP:ja,Lt=typeof c.NAMESPACE=="string"?c.NAMESPACE:ht,Wn=vi(c,"MATHML_TEXT_INTEGRATION_POINTS",qr),Rn=vi(c,"HTML_INTEGRATION_POINTS",Jr);let y=vi(c,"CUSTOM_ELEMENT_HANDLING",Dn);if(Te=cn(null),_t(y,"tagNameCheck")&&gr(y.tagNameCheck)&&(Te.tagNameCheck=y.tagNameCheck),_t(y,"attributeNameCheck")&&gr(y.attributeNameCheck)&&(Te.attributeNameCheck=y.attributeNameCheck),_t(y,"allowCustomizedBuiltInElements")&&typeof y.allowCustomizedBuiltInElements=="boolean"&&(Te.allowCustomizedBuiltInElements=y.allowCustomizedBuiltInElements),Ge(Te),lt&&(je=!1),An&&(Xt=!0),W&&((_t(c,"ALLOWED_TAGS")||_t(c,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),z=xe({},Na),Z=cn(null),W.html===!0&&(xe(z,Ta),xe(Z,Ma)),W.svg===!0&&(xe(z,bi),xe(Z,ki),xe(Z,Rr)),W.svgFilters===!0&&(xe(z,_i),xe(Z,ki),xe(Z,Rr)),W.mathMl===!0&&(xe(z,yi),xe(Z,La),xe(Z,Rr))),ue.tagCheck=null,ue.attributeCheck=null,_t(c,"ADD_TAGS")&&(typeof c.ADD_TAGS=="function"?ue.tagCheck=c.ADD_TAGS:In(c.ADD_TAGS)&&(z===ie&&(z=or(z)),xe(z,c.ADD_TAGS,We))),_t(c,"ADD_ATTR")&&(typeof c.ADD_ATTR=="function"?ue.attributeCheck=c.ADD_ATTR:In(c.ADD_ATTR)&&(Z===Ee&&(Z=or(Z)),xe(Z,c.ADD_ATTR,We))),_t(c,"ADD_FORBID_CONTENTS")&&In(c.ADD_FORBID_CONTENTS)&&(de===Ze&&(de=or(de)),xe(de,c.ADD_FORBID_CONTENTS,We)),Cn&&(z["#text"]=!0),kt&&xe(z,["html","head","body"]),z.table&&(z.tbody=!0,delete Oe.tbody),c.TRUSTED_TYPES_POLICY){if(typeof c.TRUSTED_TYPES_POLICY.createHTML!="function")throw zt('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof c.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw zt('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let C=K;K=c.TRUSTED_TYPES_POLICY;try{ge=G("")}catch(T){throw K=C,T}}else c.TRUSTED_TYPES_POLICY===null?(K=void 0,ge=""):(K===void 0&&(K=fe()),K&&typeof ge=="string"&&(ge=G("")));Qt=rt(c)},br=xe({},[...bi,..._i,...Gu]),P=xe({},[...yi,...Xu]),ne=function(c,y,C){return y===ht?c==="svg":y===Ye?c==="svg"&&(C==="annotation-xml"||Wn[C]):!!br[c]},ye=function(c,y,C){return y===ht?c==="math":y===Je?c==="math"&&Rn[C]:!!P[c]},Le=function(c,y,C){return y===Je&&!Rn[C]||y===Ye&&!Wn[C]?!1:!P[c]&&(Wr[c]||!br[c])},Xe=function(c){let y=B(c),C=Ht(g(c)),T=E(c),Y=Lt,re="template";return T&&b(T)===Pe.element&&(Y=B(T),re=Ht(g(T))),mr[y]?y===Je?ne(C,Y,re):y===Ye?ye(C,Y,re):y===ht?Le(C,Y,re):Vt==="application/xhtml+xml":!1},ct=function(c){nr(t.removed,{element:c}),he(c);try{E(c).removeChild(c)}catch{if(f(c),!E(c))throw zt("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place")}},Ft=function(c,y,C){try{O(c,y)}catch{try{c.removeAttribute(C)}catch{}}},On=function(c){en(c);let y=x(c);y&&vt(Ra(y),C=>{try{h(c,C)}catch{}}),b(c)===Pe.element&&wt(c,!1)},tt=function(c,y,C){if(!C)try{C=y.getAttributeNode(c)}catch{C=null}if(nr(t.removed,{attribute:C||null,from:y}),C)Ft(y,C,c);else try{y.removeAttribute(c)}catch{}if(c==="is")if(Xt||An)try{ct(y)}catch{}else try{y.setAttribute(c,"")}catch{}},wt=function(c,y){let C=R(c);if(C)for(let T=C.length-1;T>=0;--T){let Y=C[T],re=Y&&Y.name;typeof re=="string"&&!(y&&Z[We(re)])&&Ft(c,Y,re)}},Fn=function(c,y){let C=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,T=[c];for(;T.length>0;){let Y=T.pop();if(y(Y)===!1)continue;if(C&&b(Y)===Pe.element){let ae=v(Y);gt(ae)&&T.push(ae)}let re=x(Y);if(re)for(let ae=re.length-1;ae>=0;--ae)T.push(re[ae])}},en=function(c){Fn(c,y=>{b(y)===Pe.element&&wt(y,!0)})},Tn=function(c){let y=[];return Fn(c,C=>{y.push(C)},!0),y},Hr=function(c){let y=null;return d&&vt(c,C=>{b(C)===Pe.element&&We(g(C))==="selectedcontent"&&(y=y||new d(()=>{}),y.observe(C,{childList:!0}))}),y},Yr=function(c){vt(c.takeRecords(),y=>{vt(y.addedNodes,en),vt(y.removedNodes,en)}),c.disconnect()},Gr=function(c,y){let C=pi();vt(Tn(c),T=>{b(T)===Pe.element&&fi(C,T)}),vt(y,T=>{b(T)===Pe.element&&!rr(C,T)&&wt(T,!0)})},_r=function(c,y){let C=!1;return vt(t.removed,T=>{T.element&&(C=C||T.element===c,en(T.element))}),Gr(c,y),C},tn=function(c,y){On(c),_r(c,y)},Zn=8,Et=function(c,y){let C=m,T=null,Y=()=>(T||(T=pi(),vt(y,re=>{fi(T,re)})),T);for(let re=0;;re++){let ae=Tn(c),ze=[c],nn=!1;if(vt(ae,Bt=>{b(Bt)===Pe.documentFragment?nr(ze,Bt):!nn&&!rr(C,Bt)&&(nn=rr(Y(),Bt))}),!nn)return;if(re>=Zn)throw zt("the tree kept changing during in-place sanitization; refusing to return it");vt(ze,(Bt,jt)=>{Xr(Bt,jt>0,c,Y())})}},Xr=function(c,y,C,T){let Y=Kt(c),re;for(;re=Y.nextNode();)!rr(T,re)||rr(m,re)||(y&&Ct(V.uponSanitizeShadowNode,re,null),Vr(re,C))},Kn=function(c){if(!m)return;fi(m,c);let y=Da(L,c);if(y!==void 0){if(y>=Zn)throw zt("the tree kept changing during in-place sanitization; refusing to return it");Sa(L,c,y+1)}},he=function(c){m&&(zu(m,c),Da(L,c)===void 0&&Sa(L,c,0))},Hn=function(c,y){return et?c==="patchsrc"?!0:c==="for"&&y!=="label"&&y!=="output":!1},it=function(c){et&&Fn(c,y=>{let C=b(y);if(C===Pe.processingInstruction||C===Pe.comment&&Qe(ld,y.data)){try{f(y)}catch{}return!1}if(C===Pe.element){let T=y,Y=We(g(y));try{T.hasAttribute&&T.hasAttribute("patchsrc")&&T.removeAttribute("patchsrc"),T.hasAttribute&&T.hasAttribute("for")&&Hn("for",Y)&&T.removeAttribute("for")}catch{}}return!0})},Ne=function(c){let y=null,C=null;if(Un)c="<remove></remove>"+c;else{let re=Uu(c,hd);C=re&&re[0]}Vt==="application/xhtml+xml"&&Lt===ht&&(c='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+c+"</body></html>");let T=K?G(c):c;if(Lt===ht)try{y=new u().parseFromString(T,Vt)}catch{}if(!y||!y.documentElement){y=Me.createDocument(Lt,"template",null);try{y.documentElement.innerHTML=mn?ge:T}catch{}}let Y=y.body||y.documentElement;return c&&C&&Y.insertBefore(n.createTextNode(C),Y.childNodes[0]||null),Lt===ht?st.call(y,kt?"html":"body")[0]:kt?y.documentElement:Y},Kt=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,C=M?M(c):c.ownerDocument;return we.call(C||c,c,(y?0:l.SHOW_ELEMENT)|l.SHOW_COMMENT|l.SHOW_TEXT|l.SHOW_PROCESSING_INSTRUCTION|l.SHOW_CDATA_SECTION,null)},At=function(c){return c=ir(c,Ie," "),c=ir(c,ce," "),c=ir(c,me," "),c},gn=function(c){var y;_e(c);let C=(y=c.querySelectorAll)===null||y===void 0?void 0:y.call(c,"template");C&&vt(C,T=>{gt(T.content)&&gn(T.content)})},Yn="table,tbody,thead,tfoot,tr,colgroup",J=xe({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),te=function(c){var y;if(Vt==="application/xhtml+xml")return;let C=(y=c.querySelectorAll)===null||y===void 0?void 0:y.call(c,Yn);!C||C.length===0||vt(C,T=>{vt(Ra(x(T)),Y=>{let re=b(Y);if(!(re===Pe.text?Qe(td,Y.data):re===Pe.element&&!J[Ht(g(Y))]))return;let ae=T;for(;ae&&Ht(g(ae))!=="table";)ae=ae===c?null:E(ae);let ze=ae&&ae!==c?E(ae):null;if(ze)try{ze.insertBefore(Y,ae)}catch{}})})},_e=function(c){te(c),c.normalize();let y=Kt(c,!0),C=null,T=y.nextNode();for(;T;){let Y=T.data;if(Qe(Ba,Y)&&(Y=ir(Y,Ba,""),T.data=Y),Qe(Ia,Y)&&(Y=At(Y),T.data=Y),Y&&b(T)===Pe.text){if(C){let re=C.data,ae=re[re.length-1]+Y[0];Qe(Ia,ae)&&(C.data=At(re+Y[0]))}C=T}T=y.nextNode()}},ke=function(c){let y=A?A(c):null;return typeof y!="string"||We(y)!=="form"?!1:typeof c.nodeName!="string"||typeof c.textContent!="string"||typeof c.removeChild!="function"||c.attributes!==R(c)||typeof c.removeAttribute!="function"||typeof c.removeAttributeNode!="function"||typeof c.getAttributeNode!="function"||typeof c.setAttribute!="function"||typeof c.namespaceURI!="string"||typeof c.insertBefore!="function"||typeof c.hasChildNodes!="function"||c.nodeType!==w(c)||c.childNodes!==x(c)},at=function(c){if(!w||typeof c!="object"||c===null)return null;try{let y=w(c);return typeof y=="number"?y:null}catch{return null}},gt=function(c){return at(c)===Pe.documentFragment},bn=function(c){return at(c)!==null};function Ct(c,y,C){c.length!==0&&vt(c,T=>{T.call(t,y,C,Qt)})}let us=function(c,y){let C=!!md[y],T=!!pd[y];return!C&&!T&&!fd[y]||B(c)!==ht?!1:C?c.hasChildNodes():bn(c.firstElementChild)?!0:T&&typeof c.textContent=="string"&&Qe(xi,c.textContent)},ds=function(c,y,C,T){return!!(et&&C===Pe.element&&!(y==="body"&&E(c)===T)&&c.hasChildNodes()&&!bn(c.firstElementChild)&&Qe(xi,c.textContent)&&Qe(xi,c.innerHTML)||et&&C===Pe.element&&us(c,y)||C===Pe.processingInstruction||et&&C===Pe.comment&&Qe(cd,c.data))},yr=function(c,y){if(c instanceof RegExp)return Qe(c,y);if(c instanceof Function){for(var C=arguments.length,T=new Array(C>2?C-2:0),Y=2;Y<C;Y++)T[Y-2]=arguments[Y];return!!c(y,...T)}return!1},hs=function(c,y,C){if(!Oe[y]&&Wi(y)&&yr(Te.tagNameCheck,y))return!1;if(Cn&&!de[y]&&!de[Ht(y)]){let T=E(c),Y=x(c);if(Y&&T&&c!==C){let re=Y.length;for(let ae=re-1;ae>=0;--ae)T.insertBefore(Y[ae],k(c))}}return ct(c),!0},qi=function(c,y,C,T){return c.length===0?y:y===C||y===T?or(y):y},Gn=function(c,y){return c===y||E(c)!==null?!1:(Mt&&en(c),he(c),!0)},ps=function(c,y){if(Kn(c),Ct(V.beforeSanitizeElements,c,null),Gn(c,y))return!0;if(ke(c))return ct(c),!0;let C=We(g(c)),T=b(c);if(z=qi(V.uponSanitizeElement,z,ie,En),Ct(V.uponSanitizeElement,c,{tagName:C,allowedTags:z}),Gn(c,y))return!0;if(ds(c,C,T,y))return ct(c),!0;if((Oe[C]||!(ue.tagCheck instanceof Function&&ue.tagCheck(C))&&!z[C])&&hs(c,C,y))return!0;if(T===Pe.element&&!Xe(c)||(C==="noscript"||C==="noembed"||C==="noframes")&&Qe(ud,c.innerHTML))return ct(c),!0;if(lt&&T===Pe.text){let Y=c.textContent,re=At(Y);Y!==re&&(nr(t.removed,{element:c.cloneNode()}),c.textContent=re)}return Ct(V.afterSanitizeElements,c,null),Gn(c,y)},Ji=function(c,y,C){if(He[y]||Hn(y,c)||$n&&(y==="id"||y==="name")&&(C in n||C in Kr))return!1;let T=Z[y]||ue.attributeCheck instanceof Function&&ue.attributeCheck(y,c);if(je&&Qe(qe,y)||Ae&&Qe(S,y))return!0;if(!T)return Wi(c)&&yr(Te.tagNameCheck,c)&&yr(Te.attributeNameCheck,y,c)||y==="is"&&Te.allowCustomizedBuiltInElements&&yr(Te.tagNameCheck,C);if(H[y])return!0;let Y=ir(C,N,"");return Qe(I,Y)||(y==="src"||y==="xlink:href"||y==="href")&&c!=="script"&&gi(C,"data:")===0&&Ke[c]||Ot&&!Qe(q,Y)?!0:!C},fs=xe({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),Wi=function(c){return!fs[Ht(c)]&&Qe(j,c)},ms=function(c,y,C,T){if(K&&typeof p=="object"&&typeof p.getAttributeType=="function"&&!C)switch(p.getAttributeType(c,y)){case"TrustedHTML":return G(T);case"TrustedScriptURL":return oe(T)}return T},gs=function(c,y,C,T){try{return C?c.setAttributeNS(C,y,T):c.setAttribute(y,T),ke(c)?(ct(c),!1):!0}catch{return tt(y,c),!1}},Zi=function(c,y){return et&&Qe(dd,y)?!0:Ht(c)==="attributename"&&gi(y,"href")!==-1},bs=function(c,y){if(Ct(V.beforeSanitizeAttributes,c,null),Gn(c,y))return;let C=$(c);if(!C||ke(c))return;Z=qi(V.uponSanitizeAttribute,Z,Ee,pn);let T={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:Z,forceKeepAttr:void 0},Y=C.length,re=We(g(c));for(;Y--;){let ae=C[Y];if(!ae)continue;let ze=ae.name,nn=ae.namespaceURI,Bt=ae.value,jt=We(ze),_n=Bt,ut=ze==="value"?_n:$u(_n),bt=!1;if(T.attrName=jt,T.attrValue=ut,T.keepAttr=!0,T.forceKeepAttr=void 0,Ct(V.uponSanitizeAttribute,c,T),ut=T.attrValue,qn&&(jt==="id"||jt==="name")&&gi(ut,fr)!==0&&(tt(ze,c,ae),ut=fr+ut,bt=!0),Zi(ze,ut)){tt(ze,c,ae);continue}if(!T.forceKeepAttr){if(!T.keepAttr){tt(ze,c,ae);continue}if(!Jt&&Qe(za,ut)){tt(ze,c,ae);continue}if(lt&&(ut=At(ut)),!Ji(re,jt,ut)){tt(ze,c,ae);continue}ut=ms(re,jt,nn,ut),ut!==_n&&gs(c,ze,nn,ut)&&bt&&Ca(t.removed)}}Ct(V.afterSanitizeAttributes,c,null),Gn(c,y)},Vr=function(c,y){ps(c,y),bs(c,y),gt(c.content)&&Qr(c.content)},Qr=function(c){let y=null,C=Kt(c);for(Ct(V.beforeSanitizeShadowDOM,c,null);y=C.nextNode();)if(Ct(V.uponSanitizeShadowNode,y,null),Vr(y,c),b(y)===Pe.element){let T=v(y);gt(T)&&(ei(T),Qr(T))}lt&&_e(c),Ct(V.afterSanitizeShadowDOM,c,null)},ei=function(c){let y=[{node:c,shadow:null}];for(;y.length>0;){let C=y.pop();if(C.shadow){Qr(C.shadow);continue}let T=C.node,Y=b(T)===Pe.element,re=x(T);if(re)for(let ae=re.length-1;ae>=0;--ae)y.push({node:re[ae],shadow:null});if(Y){let ae=A?A(T):null;if(typeof ae=="string"&&We(ae)==="template"){let ze=T.content;gt(ze)&&y.push({node:ze,shadow:null})}}if(Y){let ae=v(T);gt(ae)&&y.push({node:null,shadow:ae},{node:ae,shadow:null})}}},_s=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},C=null,T=null,Y=null,re=null;if(mn=!c,mn&&(c="<!-->"),typeof c!="string"&&!bn(c)&&(c=Ku(c),typeof c!="string"))throw zt("dirty is not a string, aborting");if(!t.isSupported)return c;Wt?(z=En,Z=pn):Zt(y),Sn=Qt,t.removed=[];let ae=Mt&&typeof c!="string"&&bn(c),ze=[],nn=m,Bt=L;if(ae){it(c),ze=Tn(c);let bt=g(c);if(typeof bt=="string"){let Xn=We(bt);if(!z[Xn]||Oe[Xn])throw tn(c,ze),zt("root node is forbidden and cannot be sanitized in-place")}if(ke(c))throw tn(c,ze),zt("root node is clobbered and cannot be sanitized in-place");m=pi(),L=Pu()}else if(bn(c)){C=Ne("<!---->");let bt=C.ownerDocument;T=bt.importNode(c,!0);let Xn=T.nodeType===Pe.element&&B(T)===ht;Xn&&bt.body&&T.nodeName==="BODY"?(bt.documentElement.replaceChild(T,bt.body),C=T):Xn&&T.nodeName==="HTML"?(bt.replaceChild(T,bt.documentElement),C=T):C.appendChild(T),ei(C)}else{if(!Xt&&!lt&&!kt&&c.indexOf("<")===-1)return De(c);if(C=Ne(c),!C)return Xt?null:fn?ge:""}C&&Un&&ct(C.firstChild);let jt=ae?c:C,_n=null;try{ae&&(_n=Hr(ze),ei(c));let bt=Kt(jt);for(;Y=bt.nextNode();)Vr(Y,jt);ae&&Et(c,ze)}catch(bt){throw ae&&tn(c,ze),bt}finally{_n&&Yr(_n),m=nn,L=Bt}if(ae){if(_r(c,ze))throw zt("a node selected for removal could not be safely returned; refusing to sanitize in place");return lt&&gn(c),c}if(Xt){if(lt&&gn(C),An)for(re=Se.call(C.ownerDocument);C.firstChild;)re.appendChild(C.firstChild);else re=C;return(Z.shadowroot||Z.shadowrootmode)&&(re=be.call(r,re,!0)),re}lt&&_e(C);let ut=kt?C.outerHTML:C.innerHTML;return kt&&z["!doctype"]&&C.ownerDocument&&C.ownerDocument.doctype&&C.ownerDocument.doctype.name&&Qe(od,C.ownerDocument.doctype.name)&&(ut="<!DOCTYPE "+C.ownerDocument.doctype.name+`>
`+ut),De(ut)};return t.sanitize=function(c){let y=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},C=Sn,T=z,Y=Z,re=t.removed;Sn=null;try{return _s(c,y)}finally{Sn=C,C&&(Wt||Zt(C),z=T,Z=Y,t.removed=re)}},t.setConfig=function(){let c=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};Zt(c),Wt=!0,En=z,pn=Z},t.clearConfig=function(){Qt=null,Wt=!1,En=null,pn=null,K=ve,ge=""},t.isValidAttribute=function(c,y,C){Qt||Zt({});let T=We(c),Y=We(y);return typeof C=="string"&&(Zi(y,C)||!Jt&&Qe(za,C))?!1:Ji(T,Y,C)},t.addHook=function(c,y){typeof y=="function"&&_t(V,c)&&nr(V[c],y)},t.removeHook=function(c,y){if(_t(V,c)){if(y!==void 0){let C=Bu(V[c],y);return C===-1?void 0:ju(V[c],C,1)[0]}return Ca(V[c])}},t.removeHooks=function(c){_t(V,c)&&(V[c]=[])},t.removeAllHooks=function(){V=Pa()},t}var Ti=Ro(),_d=Xs(Vs(),1),yd=class{add(e,t,n){if(typeof arguments[0]!="string")for(let r in arguments[0])this.add(r,arguments[0][r],arguments[1]);else(Array.isArray(e)?e:[e]).forEach(function(r){this[r]=this[r]||[],t&&this[r][n?"unshift":"push"](t)},this)}run(e,t){this[e]=this[e]||[],this[e].forEach(function(n){n.call(t&&t.context?t.context:t,t)})}},kd=class{constructor(e){this.jsep=e,this.registered={}}register(...e){e.forEach(t=>{if(typeof t!="object"||!t.name||!t.init)throw new Error("Invalid JSEP plugin format");this.registered[t.name]||(t.init(this.jsep),this.registered[t.name]=t)})}},St=class F{static get version(){return"1.6.0"}static toString(){return"JavaScript Expression Parser (JSEP) v"+F.version}static addUnaryOp(t){return F.max_unop_len=Math.max(t.length,F.max_unop_len),F.unary_ops[t]=1,F}static addBinaryOp(t,n,r){return F.max_binop_len=Math.max(t.length,F.max_binop_len),F.binary_ops[t]=n,r?F.right_associative.add(t):F.right_associative.delete(t),F}static addIdentifierChar(t){return F.additional_identifier_chars.add(t),F}static addLiteral(t,n){return F.literals[t]=n,F}static removeUnaryOp(t){return delete F.unary_ops[t],t.length===F.max_unop_len&&(F.max_unop_len=F.getMaxKeyLen(F.unary_ops)),F}static removeAllUnaryOps(){return F.unary_ops={},F.max_unop_len=0,F}static removeIdentifierChar(t){return F.additional_identifier_chars.delete(t),F}static removeBinaryOp(t){return delete F.binary_ops[t],t.length===F.max_binop_len&&(F.max_binop_len=F.getMaxKeyLen(F.binary_ops)),F.right_associative.delete(t),F}static removeAllBinaryOps(){return F.binary_ops={},F.max_binop_len=0,F}static removeLiteral(t){return delete F.literals[t],F}static removeAllLiterals(){return F.literals={},F}get char(){return this.expr.charAt(this.index)}get code(){return this.expr.charCodeAt(this.index)}constructor(t){this.expr=t,this.index=0}static parse(t){return new F(t).parse()}static getMaxKeyLen(t){return Math.max(0,...Object.keys(t).map(n=>n.length))}static isDecimalDigit(t){return t>=48&&t<=57}static binaryPrecedence(t){return F.binary_ops[t]||0}static isIdentifierStart(t){return t>=65&&t<=90||t>=97&&t<=122||t>=128&&!F.binary_ops[String.fromCharCode(t)]||F.additional_identifier_chars.has(String.fromCharCode(t))}static isIdentifierPart(t){return F.isIdentifierStart(t)||F.isDecimalDigit(t)}throwError(t){let n=new Error(t+" at character "+this.index);throw n.index=this.index,n.description=t,n}runHook(t,n){if(F.hooks[t]){let r={context:this,node:n};return F.hooks.run(t,r),r.node}return n}searchHook(t){if(F.hooks[t]){let n={context:this};return F.hooks[t].find(function(r){return r.call(n.context,n),n.node}),n.node}}gobbleSpaces(){let t=this.code;for(;t===F.SPACE_CODE||t===F.TAB_CODE||t===F.LF_CODE||t===F.CR_CODE;)t=this.expr.charCodeAt(++this.index);this.runHook("gobble-spaces")}parse(){this.runHook("before-all");let t=this.gobbleExpressions(),n=t.length===1?t[0]:{type:F.COMPOUND,body:t};return this.runHook("after-all",n)}gobbleExpressions(t){let n=[],r,i;for(;this.index<this.expr.length;)if(r=this.code,r===F.SEMCOL_CODE||r===F.COMMA_CODE)this.index++;else if(i=this.gobbleExpression())n.push(i);else if(this.index<this.expr.length){if(r===t)break;this.throwError('Unexpected "'+this.char+'"')}return n}gobbleExpression(){let t=this.searchHook("gobble-expression")||this.gobbleBinaryExpression();return this.gobbleSpaces(),this.runHook("after-expression",t)}gobbleBinaryOp(){this.gobbleSpaces();let t=this.expr.substr(this.index,F.max_binop_len),n=t.length;for(;n>0;){if(F.binary_ops.hasOwnProperty(t)&&(!F.isIdentifierStart(this.code)||this.index+t.length<this.expr.length&&!F.isIdentifierPart(this.expr.charCodeAt(this.index+t.length))))return this.index+=n,t;t=t.substr(0,--n)}return!1}gobbleBinaryExpression(){let t,n,r,i,a,s,o,l,u;if(s=this.gobbleToken(),!s||(n=this.gobbleBinaryOp(),!n))return s;for(a={value:n,prec:F.binaryPrecedence(n),right_a:F.right_associative.has(n)},o=this.gobbleToken(),o||this.throwError("Expected expression after "+n),i=[s,a,o];n=this.gobbleBinaryOp();){if(r=F.binaryPrecedence(n),r===0){this.index-=n.length;break}a={value:n,prec:r,right_a:F.right_associative.has(n)},u=n;let d=p=>a.right_a&&p.right_a?r>p.prec:r<=p.prec;for(;i.length>2&&d(i[i.length-2]);)o=i.pop(),n=i.pop().value,s=i.pop(),t={type:F.BINARY_EXP,operator:n,left:s,right:o},i.push(t);t=this.gobbleToken(),t||this.throwError("Expected expression after "+u),i.push(a,t)}for(l=i.length-1,t=i[l];l>1;)t={type:F.BINARY_EXP,operator:i[l-1].value,left:i[l-2],right:t},l-=2;return t}gobbleToken(){let t,n,r,i;if(this.gobbleSpaces(),i=this.searchHook("gobble-token"),i)return this.runHook("after-token",i);if(t=this.code,F.isDecimalDigit(t)||t===F.PERIOD_CODE)return this.gobbleNumericLiteral();if(t===F.SQUOTE_CODE||t===F.DQUOTE_CODE)i=this.gobbleStringLiteral();else if(t===F.OBRACK_CODE)i=this.gobbleArray();else{for(n=this.expr.substr(this.index,F.max_unop_len),r=n.length;r>0;){if(F.unary_ops.hasOwnProperty(n)&&(!F.isIdentifierStart(this.code)||this.index+n.length<this.expr.length&&!F.isIdentifierPart(this.expr.charCodeAt(this.index+n.length)))){this.index+=r;let a=this.gobbleToken();return a||this.throwError("missing unaryOp argument"),this.runHook("after-token",{type:F.UNARY_EXP,operator:n,argument:a,prefix:!0})}n=n.substr(0,--r)}F.isIdentifierStart(t)?(i=this.gobbleIdentifier(),F.literals.hasOwnProperty(i.name)?i={type:F.LITERAL,value:F.literals[i.name],raw:i.name}:i.name===F.this_str&&(i={type:F.THIS_EXP})):t===F.OPAREN_CODE&&(i=this.gobbleGroup())}return i?(i=this.gobbleTokenProperty(i),this.runHook("after-token",i)):this.runHook("after-token",!1)}gobbleTokenProperty(t){this.gobbleSpaces();let n=this.code;for(;n===F.PERIOD_CODE||n===F.OBRACK_CODE||n===F.OPAREN_CODE||n===F.QUMARK_CODE;){let r;if(n===F.QUMARK_CODE){if(this.expr.charCodeAt(this.index+1)!==F.PERIOD_CODE)break;r=!0,this.index+=2,this.gobbleSpaces(),n=this.code}this.index++,n===F.OBRACK_CODE?(t={type:F.MEMBER_EXP,computed:!0,object:t,property:this.gobbleExpression()},t.property||this.throwError('Unexpected "'+this.char+'"'),this.gobbleSpaces(),n=this.code,n!==F.CBRACK_CODE&&this.throwError("Unclosed ["),this.index++):n===F.OPAREN_CODE?t={type:F.CALL_EXP,arguments:this.gobbleArguments(F.CPAREN_CODE),callee:t}:(n===F.PERIOD_CODE||r)&&(r&&this.index--,this.gobbleSpaces(),t={type:F.MEMBER_EXP,computed:!1,object:t,property:this.gobbleIdentifier()}),r&&(t.optional=!0),this.gobbleSpaces(),n=this.code}return t}gobbleNumericLiteral(){let t="",n,r;for(;F.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(this.code===F.PERIOD_CODE)for(t+=this.expr.charAt(this.index++);F.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(n=this.char,n==="e"||n==="E"){for(t+=this.expr.charAt(this.index++),n=this.char,(n==="+"||n==="-")&&(t+=this.expr.charAt(this.index++));F.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);F.isDecimalDigit(this.expr.charCodeAt(this.index-1))||this.throwError("Expected exponent ("+t+this.char+")")}return r=this.code,F.isIdentifierStart(r)?this.throwError("Variable names cannot start with a number ("+t+this.char+")"):(r===F.PERIOD_CODE||t.length===1&&t.charCodeAt(0)===F.PERIOD_CODE)&&this.throwError("Unexpected period"),{type:F.LITERAL,value:parseFloat(t),raw:t}}gobbleStringLiteral(){let t="",n=this.index,r=this.expr.charAt(this.index++),i=!1;for(;this.index<this.expr.length;){let a=this.expr.charAt(this.index++);if(a===r){i=!0;break}else if(a==="\\")switch(a=this.expr.charAt(this.index++),a){case"n":t+=`
`;break;case"r":t+="\r";break;case"t":t+="	";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;default:t+=a}else t+=a}return i||this.throwError('Unclosed quote after "'+t+'"'),{type:F.LITERAL,value:t,raw:this.expr.substring(n,this.index)}}gobbleIdentifier(){let t=this.code,n=this.index;for(F.isIdentifierStart(t)?this.index++:this.throwError("Unexpected "+this.char);this.index<this.expr.length&&(t=this.code,F.isIdentifierPart(t));)this.index++;return{type:F.IDENTIFIER,name:this.expr.slice(n,this.index)}}gobbleArguments(t){let n=[],r=!1,i=0;for(;this.index<this.expr.length;){this.gobbleSpaces();let a=this.code;if(a===t){r=!0,this.index++,t===F.CPAREN_CODE&&i&&i>=n.length&&this.throwError("Unexpected token "+String.fromCharCode(t));break}else if(a===F.COMMA_CODE){if(this.index++,i++,i!==n.length){if(t===F.CPAREN_CODE)this.throwError("Unexpected token ,");else if(t===F.CBRACK_CODE)for(let s=n.length;s<i;s++)n.push(null)}}else if(n.length!==i&&i!==0)this.throwError("Expected comma");else{let s=this.gobbleExpression();(!s||s.type===F.COMPOUND)&&this.throwError("Expected comma"),n.push(s)}}return r||this.throwError("Expected "+String.fromCharCode(t)),n}gobbleGroup(){this.index++;let t=this.gobbleExpressions(F.CPAREN_CODE);if(this.code===F.CPAREN_CODE)return this.index++,t.length===1?t[0]:t.length?{type:F.SEQUENCE_EXP,expressions:t}:!1;this.throwError("Unclosed (")}gobbleArray(){return this.index++,{type:F.ARRAY_EXP,elements:this.gobbleArguments(F.CBRACK_CODE)}}},xd=new yd;Object.assign(St,{hooks:xd,plugins:new kd(St),COMPOUND:"Compound",SEQUENCE_EXP:"SequenceExpression",IDENTIFIER:"Identifier",MEMBER_EXP:"MemberExpression",LITERAL:"Literal",THIS_EXP:"ThisExpression",CALL_EXP:"CallExpression",UNARY_EXP:"UnaryExpression",BINARY_EXP:"BinaryExpression",ARRAY_EXP:"ArrayExpression",TAB_CODE:9,LF_CODE:10,CR_CODE:13,SPACE_CODE:32,PERIOD_CODE:46,COMMA_CODE:44,SQUOTE_CODE:39,DQUOTE_CODE:34,OPAREN_CODE:40,CPAREN_CODE:41,OBRACK_CODE:91,CBRACK_CODE:93,QUMARK_CODE:63,SEMCOL_CODE:59,COLON_CODE:58,unary_ops:{"-":1,"!":1,"~":1,"+":1},binary_ops:{"||":1,"??":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"===":6,"!==":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,">>>":8,"+":9,"-":9,"*":10,"/":10,"%":10,"**":11},right_associative:new Set(["**"]),additional_identifier_chars:new Set(["$","_"]),literals:{true:!0,false:!1,null:null},this_str:"this"});St.max_unop_len=St.getMaxKeyLen(St.unary_ops);St.max_binop_len=St.getMaxKeyLen(St.binary_ops);var vn=e=>new St(e).parse(),vd=Object.getOwnPropertyNames(class{});Object.getOwnPropertyNames(St).filter(e=>!vd.includes(e)&&vn[e]===void 0).forEach(e=>{vn[e]=St[e]});vn.Jsep=St;var wd="ConditionalExpression",Ed={name:"ternary",init(e){e.hooks.add("after-expression",function(t){if(t.node&&this.code===e.QUMARK_CODE){this.index++;let n=t.node,r=this.gobbleExpression();if(r||this.throwError("Expected expression"),this.gobbleSpaces(),this.code===e.COLON_CODE){this.index++;let i=this.gobbleExpression();if(i||this.throwError("Expected expression"),t.node={type:wd,test:n,consequent:r,alternate:i},n.operator&&e.binary_ops[n.operator]<=.9){let a=n;for(;a.right.operator&&e.binary_ops[a.right.operator]<=.9;)a=a.right;t.node.test=a.right,a.right=t.node,t.node=n}}else this.throwError("Expected :")}})}};vn.plugins.register(Ed);var dn=new ku({html:!1,breaks:!1,linkify:!1,typographer:!1,maxNesting:20}).use(Su);dn.inline.ruler.before("escape","kmd_math",(e,t)=>{let n=e.pos;if(e.src[n]!=="$"||/\s/.test(e.src[n+1]??" "))return!1;let r=e.src[n+1]==="$",i=r?"$$":"$",a=e.src.indexOf(i,n+i.length);if(a<n+i.length+1||a-n>4096||e.src[a-1]==="\\")return!1;if(!t){let s=e.push("kmd_math","",0);s.content=e.src.slice(n+i.length,a),s.meta={display:r}}return e.pos=a+i.length,!0});dn.renderer.rules.kmd_math=(e,t)=>'<span class="ks-math-inline" data-display="'+(e[t].meta.display?"1":"0")+'">'+dn.utils.escapeHtml(e[t].content)+"</span>";function Do(e){let t=Ti.sanitize(e,{RETURN_DOM:!0,ALLOWED_TAGS:["p","br","h1","h2","h3","h4","h5","h6","strong","b","em","i","li","ol","ul","blockquote","pre","code","a","table","tr","td","th","thead","tbody","section","article"],ALLOWED_ATTR:["href"]});function n(r){if(r.nodeType===3)return r.textContent;let i=[...r.childNodes].map(n).join("");switch(r.localName){case"br":return`
`;case"p":case"section":case"article":return`

`+i+`

`;case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return`

`+"#".repeat(Number(r.localName[1]))+" "+i+`

`;case"strong":case"b":return"**"+i+"**";case"em":case"i":return"*"+i+"*";case"li":return`
`+(r.parentElement?.localName==="ol"?"1. ":"- ")+i;case"blockquote":return`
> `+i.trim().replace(/\n/g,`
> `)+`
`;case"a":return/^https?:\/\//i.test(r.getAttribute("href")??"")?"["+i+"]("+encodeURI(r.href).replace(/[()]/g,encodeURIComponent)+")":i;case"pre":{let a="~".repeat(Math.max(3,...(i.match(/~+/g)??[]).map(s=>s.length+1)));return`
`+a+`
`+i+`
`+a+`
`}case"tr":return[...r.children].map(a=>a.textContent).join(" | ")+`
`;default:return i}}return n(t).replace(/\n{3,}/g,`

`).trim()}var Br=_d.default;var Ad=new TextEncoder,Ni=e=>Ad.encode(e).byteLength,Cd=new Set(["image/png","image/jpeg","image/webp","image/svg+xml"]);function So(e,t){let{exchangeAssets:n,...r}=e,i=(l,u,d="error")=>t.push({path:l,message:u,severity:d});if(Ni(JSON.stringify(r))>1024*1024&&i("document","\u6587\u7AE0\u5185\u5BB9\u8D85\u8FC7 1 MiB\uFF0C\u8BF7\u62C6\u5206\u6216\u5355\u72EC\u4E0A\u4F20\u56FE\u7247"),e.minRendererVersion!==void 0&&(!Number.isInteger(e.minRendererVersion)||e.minRendererVersion<1)&&i("minRendererVersion","\u6700\u4F4E\u9605\u8BFB\u5668\u7248\u672C\u987B\u4E3A\u6B63\u6574\u6570"),e.minRendererVersion>1&&i("minRendererVersion","\u5F53\u524D\u9605\u8BFB\u5668\u5C06\u663E\u793A\u964D\u7EA7\u5185\u5BB9","warning"),n===void 0)return;if(!Array.isArray(n)||n.length>64){i("exchangeAssets","\u4EA4\u6362\u56FE\u7247\u6700\u591A 64 \u9879");return}let a=new Set(Array.isArray(e.assets)?e.assets.map(l=>typeof l=="string"?l:l?.id):[]),s=new Set,o=0;n.forEach((l,u)=>{let d="exchangeAssets["+u+"]";if(!l||typeof l!="object"){i(d,"\u56FE\u7247\u6761\u76EE\u9700\u8981\u5BF9\u8C61");return}if((typeof l.id!="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(l.id)||s.has(l.id)||!a.has(l.id))&&i(d+".id","\u56FE\u7247 ID \u91CD\u590D\u3001\u65E0\u6548\u6216\u672A\u767B\u8BB0"),s.add(l.id),(typeof l.name!="string"||!l.name.trim()||l.name.length>140)&&i(d+".name","\u8BF7\u63D0\u4F9B 1\u2013140 \u5B57\u7B26\u7684\u6587\u4EF6\u540D"),Cd.has(l.mime)||i(d+".mime","\u4EC5\u5141\u8BB8 PNG\u3001JPEG\u3001WebP \u548C SVG \u56FE\u7247"),typeof l.data!="string"||!l.data.length||l.data.length>3*1024*1024||l.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(l.data)){i(d+".data","\u56FE\u7247\u987B\u4E3A\u6709\u6548\u7684 Base64\uFF0C\u6700\u957F 3 MiB");return}o+=l.data.length/4*3-(l.data.endsWith("==")?2:l.data.endsWith("=")?1:0)}),o>2250*1024&&i("exchangeAssets","\u56FE\u7247\u4EA4\u6362\u5305\u8D85\u8FC7 2250 KiB\uFF0C\u8BF7\u538B\u7F29\u6216\u5355\u72EC\u4E0A\u4F20")}vn.addBinaryOp("^",11,!0);var Oo={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,sqrt:Math.sqrt,abs:Math.abs,min:Math.min,max:Math.max,round:Math.round,floor:Math.floor,ceil:Math.ceil,exp:Math.exp,log:Math.log,pow:Math.pow},Fo={"+":(e,t)=>e+t,"-":(e,t)=>e-t,"*":(e,t)=>e*t,"/":(e,t)=>e/t,"%":(e,t)=>e%t,"^":(e,t)=>e**t,"**":(e,t)=>e**t,"<":(e,t)=>e<t,">":(e,t)=>e>t,"<=":(e,t)=>e<=t,">=":(e,t)=>e>=t,"==":(e,t)=>e===t,"!=":(e,t)=>e!==t,"===":(e,t)=>e===t,"!==":(e,t)=>e!==t},To={"-":e=>-e,"+":e=>+e,"!":e=>!e};function jn(e){if(typeof e=="number"||typeof e=="boolean")return()=>e;if(typeof e!="string"||e.length>512)throw Error("\u8868\u8FBE\u5F0F\u6700\u591A 512 \u5B57\u7B26");let t=0;function n(r,i){if(i>24||++t>128)throw Error("\u8868\u8FBE\u5F0F\u8FC7\u4E8E\u590D\u6742");let a=s=>n(s,i+1);switch(r.type){case"Literal":if(typeof r.value=="object")break;return()=>r.value;case"Identifier":return s=>{if(Object.hasOwn(s,r.name))return s[r.name];if(r.name==="pi")return Math.PI;if(r.name==="e")return Math.E;throw Error("\u672A\u5B9A\u4E49\u53C2\u6570 "+r.name)};case"UnaryExpression":{if(!Object.hasOwn(To,r.operator))break;let s=a(r.argument);return o=>To[r.operator](s(o))}case"BinaryExpression":{let s=a(r.left),o=a(r.right);if(r.operator==="&&")return l=>s(l)&&o(l);if(r.operator==="||")return l=>s(l)||o(l);if(!Object.hasOwn(Fo,r.operator))break;return l=>{let u=Fo[r.operator](s(l),o(l));if(typeof u=="string"&&u.length>2048)throw Error("\u8868\u8FBE\u5F0F\u7ED3\u679C\u8FC7\u957F");return u}}case"ConditionalExpression":{let s=a(r.test),o=a(r.consequent),l=a(r.alternate);return u=>s(u)?o(u):l(u)}case"CallExpression":{if(r.callee.type!=="Identifier"||!Object.hasOwn(Oo,r.callee.name)||r.arguments.length>8)break;let s=r.arguments.map(a);return o=>Oo[r.callee.name](...s.map(l=>l(o)))}}throw Error("\u4E0D\u652F\u6301\u7684\u8868\u8FBE\u5F0F\u8FD0\u7B97")}return n(vn(e),0)}var Io=()=>globalThis.crypto?.randomUUID?.()??"k-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12),Rd=e=>JSON.parse(JSON.stringify(e));function Dd(){let e=new Date().toISOString();return{protocolVersion:1,id:Io(),title:"",summary:"",cover:"",author:"",category:"",tags:[],collection:"",blocks:[],assets:[],metadata:{},references:[],releaseVersion:0,createdAt:e,updatedAt:e,minRendererVersion:1}}function pr(e="markdown"){let t=Object.hasOwn(yn,e)?yn[e]:null;return{id:Io(),type:e,version:1,props:Rd(t?.defaults??{}),layout:{},theme:{},alt:Rt[e]||"",fallback:Rt[e]?an(e,t.defaults).join(`
`):"",assets:[]}}var Mo=new Set(["markdown","svg","mermaid","math","code","sandbox"]),Yt=e=>e!==null&&typeof e=="object"&&!Array.isArray(e);function Mi(e,t,n,r){if(!e)return;let i=Array.isArray(t)?"array":t===null?"null":typeof t,a=[e.type].flat();if(e.type&&!a.includes(i)&&!(a.includes("integer")&&Number.isInteger(t))){r(n,"\u7C7B\u578B\u5E94\u4E3A "+a.join("/"));return}if(e.enum&&!e.enum.includes(t)&&r(n,"\u5141\u8BB8\u503C\uFF1A"+e.enum.join(" / ")),i==="string"&&(t.length<(e.minLength??0)||t.length>(e.maxLength??1e5)||e.pattern&&!new RegExp(e.pattern).test(t))&&r(n,"\u6587\u5B57\u957F\u5EA6\u6216\u683C\u5F0F\u4E0D\u7B26\u5408\u8981\u6C42"),i==="number"&&(!Number.isFinite(t)||t<(e.minimum??-1/0)||t>(e.maximum??1/0))&&r(n,"\u6570\u503C\u8D85\u51FA\u8303\u56F4"),i==="array"){if(t.length<(e.minItems??0)&&r(n,"\u9879\u76EE\u6570\u91CF\u4E0D\u8DB3"),t.length>(e.maxItems??2048)){r(n,"\u9879\u76EE\u6570\u91CF\u8D85\u9650");return}t.forEach((s,o)=>Mi(e.items,s,n+"["+o+"]",r))}if(i==="object"){for(let s of e.required??[])Object.hasOwn(t,s)||r(n+"."+s,"\u7F3A\u5C11\u5B57\u6BB5");for(let[s,o]of Object.entries(t)){let l=Object.hasOwn(e.properties??{},s)?e.properties[s]:e.additionalProperties;l===!1&&r(n+"."+s,"\u672A\u77E5\u5B57\u6BB5"),l&&typeof l=="object"&&Mi(l,o,n+"."+s,r)}}}function Lo(e,t){So(e,t);let n=new Set,r=0;function i(a,s,o){if(o>8||!Array.isArray(a)||a.length>512){t.push({path:s,message:"\u5185\u5BB9\u5757\u6DF1\u5EA6\u6216\u6570\u91CF\u8D85\u9650",severity:"error"});return}a.forEach((l,u)=>{let d=s+"["+u+"]",p=(f,h,O="error")=>t.push({path:f,message:h,severity:O,blockId:l?.id});if(++r>512){r===513&&p(d,"\u6587\u7AE0\u6700\u591A 512 \u4E2A\u5185\u5BB9\u5757");return}if(!Yt(l)||typeof l.type!="string"||!Yt(l.props)){p(d,"\u9700\u8981 type \u548C props \u5BF9\u8C61");return}if((typeof l.id!="string"||!l.id||n.has(l.id))&&p(d+".id","\u5185\u5BB9\u5757\u6807\u8BC6\u7F3A\u5931\u6216\u91CD\u590D"),n.add(l.id),!Object.hasOwn(yn,l.type)||l.version!==1){p(d,"\u5F53\u524D\u9605\u8BFB\u5668\u4F7F\u7528\u8BE5\u7EC4\u4EF6\u7684\u964D\u7EA7\u8BF4\u660E","warning");return}let _=t.length;if(Mi(yn[l.type].schema,l.props,d+".props",p),Rt[l.type]&&_===t.length&&(!l.fallback||l.fallback===an(l.type,yn[l.type].defaults).join(`
`))&&(l.fallback=an(l.type,l.props).join(`
`).slice(0,1e4)),Rt[l.type]&&_===t.length){let f=l.props;if(l.type==="branching"){let k=function(x,E){if(E.has(x)||!h.has(x))return!1;if(O.has(x))return!0;let v=new Set(E);return v.add(x),h.get(x).choices.every(R=>k(R.to,v))?(O.add(x),!0):!1},h=new Map(f.nodes.map(x=>[x.id,x])),O=new Set;(!k(f.start,new Set)||h.size!==f.nodes.length||O.size!==h.size)&&p(d+".props.nodes","\u5206\u652F\u76EE\u6807\u65E0\u6548\u3001\u5FAA\u73AF\u6216\u4E0D\u53EF\u8FBE")}if(l.type==="unit-converter"&&![f.from,f.to].every(h=>Object.hasOwn(Nn[f.dimension],h))&&p(d+".props","\u5355\u4F4D\u5FC5\u987B\u5C5E\u4E8E\u540C\u4E00\u91CF\u7EB2"),l.type==="order-practice"&&new Set(f.steps).size!==f.steps.length&&p(d+".props.steps","\u6392\u5E8F\u6B65\u9AA4\u9700\u53EF\u533A\u5206"),l.type==="linear-fit"&&new Set(f.points.map(h=>h.x)).size<2&&p(d+".props.points","\u81F3\u5C11\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807"),l.type==="parameter-sweep")try{if(f.from===f.to||!/^[\da-z+*/^%().,\s-]+$/i.test(f.expression))throw Error();jn(f.expression)({x:f.from})}catch{p(d+".props.expression","\u8BF7\u68C0\u67E5\u6570\u5B66\u8868\u8FBE\u5F0F\u3001\u81EA\u53D8\u91CF x \u4E0E\u626B\u63CF\u533A\u95F4")}}l.type==="mermaid"&&!Sd(l.props.source)&&p(d+".props.source","\u4E0D\u5141\u8BB8\u56FE\u8868\u914D\u7F6E\u3001\u5916\u90E8\u94FE\u63A5\u6216\u4EA4\u4E92\u6307\u4EE4"),["tabs","comparison","collapse","columns","cards","callout"].includes(l.type)&&Array.isArray(l.props.items)&&l.props.items.forEach((f,h)=>i(f?.blocks,d+".props.items["+h+"].blocks",o+1))})}i(e.blocks,"blocks",0)}function Sd(e){return typeof e=="string"&&e.length<=2e4&&e.split(`
`).length<=350&&!/(?:%%\s*\{|^\s*---|^\s*(?:click|classDef|style|linkStyle)\b|https?:\/\/|javascript\s*:|<\s*(?:iframe|img|script|style|a)\b|@\{\s*img\s*:)/im.test(e)}function Od(e){let t=/^\s*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\1\s*$/.exec(e);if(!t)return null;let n=t[2].trim().split(/\s+/)[0].toLowerCase();return["json","kmd","markdown","md"].includes(n)||!n&&t[3].trimStart().startsWith("{")?t[3]:null}function Bo(e,t=""){let n=String(e??"").replace(/^\uFEFF/,""),r=Od(n)??n,i=r.trim(),a=Dd(),s=[],o=(d,p=1,_="source",f="error")=>s.push({line:p,path:_,message:d,severity:f}),l=(d,p)=>{let _=pr(d);return _.props=p,Rt[d]&&(_.fallback=""),a.blocks.push(_),_};function u(d,p,_,f=!1){try{let h=JSON.parse(p);if(!Yt(h))throw Error("\u9700\u8981 JSON \u5BF9\u8C61");if(f){if(!Yt(h.props)||!h.type)throw Error("\u9700\u8981\u7EC4\u4EF6\u7C7B\u578B\u548C props");a.blocks.push(h)}else l(d,h)}catch(h){o(h.message+"\uFF1B\u6E90\u6587\u672C\u5DF2\u4FDD\u7559",_,d),l("code",{language:"json",source:p})}}try{if(r.length>4194304||Ni(r)>4194304)throw Error("\u8F93\u5165\u6587\u4EF6\u6700\u591A 4 MiB");if(/\.json$/i.test(t)||i.startsWith("{")){let d=JSON.parse(i);if(Array.isArray(d.blocks))a={...a,...d},(!Object.hasOwn(d,"protocolVersion")||d.protocolVersion===0)&&(a.protocolVersion=1,a.blocks=d.blocks.map(p=>({...pr(p.type??"markdown"),...p,props:p.props??{source:p.source??p.text??""}})),o("\u5DF2\u5C06\u65E7\u7248\u5185\u5BB9\u8FC1\u79FB\u81F3 KMD 1",1,"protocolVersion","warning"));else if(d.type&&Yt(d.props))a.blocks.push({...pr(d.type),...d});else if(Array.isArray(d.columns)&&Array.isArray(d.rows))l("data-table",d);else if(Array.isArray(d.series))l("chart",d);else throw Error("JSON \u9700\u5305\u542B blocks\u3001\u7EC4\u4EF6 props\u3001\u56FE\u8868 series \u6216\u6570\u636E\u8868\u5217\u548C\u884C")}else if(/\.svg$/i.test(t)||/^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(i))l("svg",{source:i});else if(/\.csv$/i.test(t)){let d=Br.parse(i,{skipEmptyLines:!0});d.errors.length&&o(d.errors[0].message,(d.errors[0].row??0)+1),l("data-table",{columns:d.data[0]??[],rows:d.data.slice(1)})}else if(/\.html?$/i.test(t)||/^(?:<!doctype\b|<html\b|<article\b|<p[\s>])/i.test(i))l("markdown",{source:Do(i)});else if(/^(?:flowchart|sequenceDiagram|graph\s|stateDiagram|classDiagram|erDiagram|mindmap|gantt|architecture-beta)\b/.test(i))l("mermaid",{source:i});else{let d=r.split(/\r?\n/),p=dn.parse(r,{}),_=0,f=new Map,h=null,O=k=>{let x=d.slice(_,k).join(`
`).trim();if(x){let E=l("markdown",{source:x});f.set(E.id,_+1)}};for(let k of p){if(k.type!=="fence"||k.level!==0)continue;let x=k.info.trim(),E=x.startsWith("kmd:")?x.slice(4):x;if(!Object.hasOwn(yn,E)&&!["kmd-document","kmd-block","kmd-header"].includes(x)&&!x.startsWith("kmd:"))continue;O(k.map[0]);let v=k.map[0]+1,R=k.content.replace(/\n$/,"");if(x==="kmd-document"){let w=JSON.parse(R);if(!Yt(w)||Object.hasOwn(w,"blocks"))throw Error("\u6587\u6863\u5934\u683C\u5F0F\u9519\u8BEF");a={...a,...w,blocks:a.blocks}}else if(x==="kmd-header")try{let w=JSON.parse(R);if(!Yt(w)||typeof w.type!="string"||!Yt(w.props))throw Error("\u7EC4\u4EF6\u5934\u9700\u542B type \u548C props");h&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",h.line,"kmd-header"),h={block:w,line:v}}catch(w){o(w.message,v+1,"kmd-header"),l("code",{language:"json",source:R})}else if(h&&x==="kmd:"+h.block.type){let w=h.block;h=null;try{let A=Mo.has(E)?{...w.props,source:R}:JSON.parse(R);if(!Yt(A))throw Error("\u9700\u8981 JSON \u53C2\u6570");a.blocks.push({...w,props:A})}catch(A){o(A.message,v+1,E),l("code",{language:"json",source:R})}}else x==="kmd-block"?u(E,R,v+1,!0):Mo.has(E)?l(E,{source:R}):u(E,R,v+1);a.blocks.length&&f.set(a.blocks.at(-1).id,v),_=k.map[1]}if(O(d.length),h&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",h.line,"kmd-header"),!a.title){let k=p.findIndex(x=>x.type==="heading_open"&&x.tag==="h1");k>=0&&(a.title=p[k+1].content)}return Lo(a,s),s.forEach(k=>{!k.line&&f.has(k.blockId)&&(k.line=f.get(k.blockId))}),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning"),{document:a,issues:s}}Lo(a,s),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning")}catch(d){o(d.message),!a.blocks.length&&r.length<=1048576&&l("code",{language:"text",source:r})}return{document:a,issues:s}}var Li="http://www.w3.org/2000/svg";function U(e,t,n){let r=document.createElement(e);return t!==void 0&&(r.textContent=String(t)),n&&(r.className=n),r}function yt(e,t={}){let n=document.createElementNS(Li,e);for(let[r,i]of Object.entries(t))i!==void 0&&n.setAttribute(r,String(i));return n}function Ce(e,t){let n=U("button",e);return n.type="button",n.addEventListener("click",t),n}var jo=new WeakMap;function zr(e,t,n){return document.createComment("offline")}function Pr(e,t,n){let r=URL.createObjectURL(e instanceof Blob?e:new Blob([e],{type:n})),i=U("a");i.href=r,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}var Fd=e=>new XMLSerializer().serializeToString(e);function Po(e,t){let n=t.layout||{},r=t.theme||{};["reading","full"].includes(n.width)&&(e.dataset.width=n.width),["start","center","end"].includes(n.align)&&(e.dataset.align=n.align),["compact","normal","spacious"].includes(n.spacing)&&(e.dataset.spacing=n.spacing),["text","accent","muted","danger"].includes(r.diagramInk)&&(e.dataset.ink=r.diagramInk),r.diagramBackground==="surface"&&(e.dataset.diagramBackground="surface")}var Td=new Set("svg g defs title desc path rect circle ellipse line polyline polygon text tspan marker linearGradient radialGradient stop clipPath".split(" ")),Nd=new Set("viewBox width height x y x1 y1 x2 y2 cx cy r rx ry fx fy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color font-size font-family font-weight text-anchor dominant-baseline dx dy offset stop-color stop-opacity gradientUnits gradientTransform markerWidth markerHeight refX refY orient marker-start marker-end marker-mid clip-path preserveAspectRatio id".split(" ")),Md=new Set(["fill","stroke","color","stop-color"]),Ld=new Set(["marker-start","marker-end","marker-mid","clip-path"]),zo=/^url\(#[A-Za-z_][\w.-]{0,63}\)$/;function Gt(e,t="currentColor"){return typeof e=="string"&&/^(?:#[0-9a-f]{3,8}|[a-z]{1,24}|(?:rgb|hsl)a?\([0-9., %+-]{1,70}\))$/i.test(e)?e:t}function Ii(e){if(typeof e!="string"||e.length>65536||/<!DOCTYPE|<!ENTITY/i.test(e))throw Error("SVG \u8FC7\u5927\u6216\u6587\u6863\u58F0\u660E\u4E0D\u53D7\u652F\u6301");let t=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(t.localName!=="svg"||t.namespaceURI&&t.namespaceURI!==Li)throw Error("SVG XML \u683C\u5F0F\u9519\u8BEF");let n=0;function r(a,s){if(++n>1e3||s>24)throw Error("SVG \u56FE\u5143\u6570\u91CF\u6216\u5D4C\u5957\u8D85\u9650");if(a.nodeType===3)return document.createTextNode(a.textContent);if(a.nodeType!==1||!Td.has(a.localName)||a.namespaceURI&&a.namespaceURI!==Li)return null;let o=yt(a.localName);for(let l of a.attributes){let u=l.name,d=l.value.trim();if(!(!Nd.has(u)||d.length>(u==="d"||u==="points"?12e3:256))){if(Md.has(u)){(Gt(d,"")||zo.test(d))&&o.setAttribute(u,d);continue}if(Ld.has(u)){zo.test(d)&&o.setAttribute(u,d);continue}if(u==="id"){/^[A-Za-z_][\w.-]{0,63}$/.test(d)&&o.setAttribute(u,d);continue}!/^[\w .,()%+\-]*$/.test(d)||/url|expression|var\(/i.test(d)||o.setAttribute(u,d)}}for(let l of a.childNodes){let u=r(l,s+1);u&&o.append(u)}return o}let i=r(t,0);if(!i.hasAttribute("viewBox")){let a=parseFloat(i.getAttribute("width")),s=parseFloat(i.getAttribute("height"));i.setAttribute("viewBox","0 0 "+(a>0?Math.min(8192,a):640)+" "+(s>0?Math.min(8192,s):360))}return i}function Id(e,t){let n=U("img");return n.alt=t||"\u77E5\u8BC6\u56FE\u5F62",n.loading="lazy",n.decoding="async",n.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(e),n}async function Bd(e){let t=Id(e,"");t.loading="eager",await t.decode();let n=Math.min(2,4096/Math.max(t.naturalWidth,t.naturalHeight,1)),r=U("canvas");r.width=Math.max(1,Math.round(t.naturalWidth*n)),r.height=Math.max(1,Math.round(t.naturalHeight*n)),r.getContext("2d").drawImage(t,0,0,r.width,r.height),r.toBlob(i=>{i&&Pr(i,"\u77E5\u8BC6\u56FE\u5F62.png")})}function Bi(e,t,n,{sanitized:r=!1}={}){let i=r?null:Ii(t),a=U("div",void 0,"ks-figure"),s=U("div",void 0,"ks-pan"),o=U("img");o.alt=n||"\u77E5\u8BC6\u56FE\u5F62",o.loading="lazy",o.decoding="async";let l;function u(){if(r)l=t;else{let h=i.cloneNode(!0),O=getComputedStyle(e),k=Gt(O.getPropertyValue("--ks-diagram-ink").trim(),Gt(O.color,"#29342f"));if(h.hasAttribute("color")||h.setAttribute("color",k),h.hasAttribute("fill")||h.setAttribute("fill","currentColor"),e.closest('[data-diagram-background="surface"]')){let x=h.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number);if(x.length===4&&x.every(Number.isFinite)){let[E,v,R,w]=x;h.prepend(yt("rect",{x:E,y:v,width:R,height:w,fill:Gt(O.getPropertyValue("--surface").trim(),"white")}))}}l=Fd(h)}o.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(l)}r||(o.className="ks-themed-diagram",o.addEventListener("ks-theme",u)),u();let d=U("div",void 0,"ks-figure-tools"),p=1;function _(h){p=Math.max(.5,Math.min(p*h,4)),o.style.width=100*p+"%"}d.append(Ce("\u2212",()=>_(.8)),Ce("\uFF0B",()=>_(1.25)),Ce("\u5168\u5C4F",()=>{document.fullscreenElement?document.exitFullscreen():a.requestFullscreen?.().catch(()=>{})}),zr(e,"SVG",()=>Pr(l,"\u77E5\u8BC6\u56FE\u5F62.svg","image/svg+xml")),zr(e,"PNG",()=>Bd(l))),d.children[0].setAttribute("aria-label","\u7F29\u5C0F\u56FE\u5F62"),d.children[1].setAttribute("aria-label","\u653E\u5927\u56FE\u5F62");let f=U("output");s.append(o),a.append(s,d,f),e.append(a)}function ji(e){return Ti.sanitize(e,{RETURN_DOM_FRAGMENT:!0,ALLOWED_TAGS:["p","h1","h2","h3","h4","h5","h6","strong","em","s","blockquote","hr","ul","ol","li","table","thead","tbody","tr","th","td","pre","code","a","sup","br","span","section","img"],ALLOWED_ATTR:["href","class","alt","title","id","data-display","start"],ADD_DATA_URI_TAGS:[],ALLOW_DATA_ATTR:!1,SANITIZE_NAMED_PROPS:!0})}async function zi(e,t){throw Error("\u79BB\u7EBF\u73AF\u5883\u4E0D\u52A0\u8F7D\u5916\u90E8\u811A\u672C")}var jr=new Map;function Uo(){let e=[];return{closed:!1,add(t){this.closed?t():e.push(t)},close(){this.closed=!0,e.reverse().forEach(t=>{try{t()}catch{}})}}}function $o(e,t){let n=U("div",void 0,"ks-toolbar"),r=U("input");r.type="search",r.placeholder="\u7B5B\u9009\u6570\u636E",r.setAttribute("aria-label","\u7B5B\u9009\u6570\u636E");let i=U("div",void 0,"ks-table-wrap"),a=U("table"),s=a.createTHead().insertRow(),o=a.createTBody(),l=-1,u=!0,d=[],p=0,_=t.columns.slice(0,64),f=t.rows.slice(0,2e3),h=U("div",void 0,"ks-toolbar"),O=U("output"),k=Ce("\u4E0A\u4E00\u9875",()=>{p--,E()}),x=Ce("\u4E0B\u4E00\u9875",()=>{p++,E()});h.append(k,O,x);function E(){let R=Math.max(1,Math.ceil(d.length/50));p=Math.max(0,Math.min(R-1,p)),k.disabled=!p,x.disabled=p>=R-1,O.textContent=p+1+" / "+R+" \xB7 "+d.length+" \u884C",h.hidden=R===1,o.replaceChildren();for(let w of d.slice(p*50,p*50+50)){let A=o.insertRow();for(let M=0;M<_.length;M++)A.append(U("td",w[M]??""))}}function v(){let R=r.value.trim().toLowerCase();d=f.filter(w=>w.some(A=>String(A).toLowerCase().includes(R))),l>=0&&d.sort((w,A)=>String(w[l]??"").localeCompare(String(A[l]??""),"zh",{numeric:!0})*(u?1:-1)),p=0,E()}return _.forEach((R,w)=>{let A=U("th");A.scope="col",A.append(Ce(R,()=>{u=l===w?!u:!0,l=w;for(let M of s.cells)M.removeAttribute("aria-sort");A.setAttribute("aria-sort",u?"ascending":"descending"),v()})),s.append(A)}),r.oninput=v,n.append(r,zr(e,"\u4E0B\u8F7D CSV",()=>Pr("\uFEFF"+Br.unparse([_,...d],{escapeFormulae:!0}),"\u6570\u636E.csv","text/csv;charset=utf-8"))),i.append(a),e.append(n,i,h),t.source&&e.append(U("small",t.source)),v(),{setRows(R){f=R.slice(0,2e3),v()}}}var Pi=e=>Number.isFinite(Number(e))?Number(e):null,jd=e=>e.slice(0,2e3).map(t=>Array.isArray(t)?t.slice(0,6).map(Pi):Pi(t));function qo(e,t){let n=getComputedStyle(t),r=n.color,i=n.getPropertyValue("--surface").trim()||"#fff",a=(e.labels??[]).slice(0,512).map(String),s=["#2f6b4f","#b86b3d","#4e7fa8","#8b6aa8","#c39b3a","#4a8c8c","#a95656","#6b7f45"],o=!["radar","graph","sankey","pie","heatmap"].includes(e.kind),l=document.documentElement.dataset.theme==="dark",u={animation:!1,color:s,textStyle:{color:r,fontFamily:n.fontFamily},aria:{enabled:!0},tooltip:{trigger:o?"axis":"item",renderMode:"richText",confine:!0,borderWidth:1,borderColor:l?"rgba(190,215,199,.28)":"rgba(31,100,72,.18)",backgroundColor:l?"rgba(20,30,24,.97)":"rgba(255,252,246,.97)",textStyle:{color:l?"#eef5ef":"#1c2629",fontFamily:n.fontFamily},axisPointer:{type:o?"shadow":"line",lineStyle:{color:r,opacity:.35}}},legend:{show:["radar","graph","sankey"].includes(e.kind),type:"scroll",top:0,textStyle:{color:r}},grid:{left:46,right:20,top:34,bottom:o&&a.length>12?64:38,containLabel:!0},series:[]},d={type:"category",data:a,name:e.xLabel??"",axisLabel:{color:r,hideOverlap:!0,interval:"auto",width:110,overflow:"truncate"},axisLine:{lineStyle:{color:r,opacity:.35}},axisTick:{show:!1}},p={type:"value",name:e.yLabel??"",axisLabel:{color:r},splitLine:{lineStyle:{color:r,opacity:.1}}},_=e.series.slice(0,32).map(h=>({name:String(h.name),values:jd(h.values)})),f=(e.links??[]).slice(0,512).map(h=>({source:String(h.source),target:String(h.target),value:Pi(h.value)??1}));if(e.kind==="radar")u.radar={indicator:a.map((h,O)=>({name:h,max:Math.max(1,..._.map(k=>Number(k.values[O])||0))*1.1})),axisName:{color:r},splitLine:{lineStyle:{color:r,opacity:.18}},splitArea:{areaStyle:{color:["transparent","rgba(47,107,79,.035)"]}}},u.series=[{type:"radar",data:_.map(h=>({name:h.name,value:h.values})),lineStyle:{width:2},areaStyle:{opacity:.12}}];else if(e.kind==="graph"||e.kind==="sankey")u.series=[{type:e.kind,layout:e.kind==="graph"?"circular":void 0,roam:e.kind==="graph",data:a.map(h=>({name:h})),links:f,label:{show:!0,color:r},lineStyle:{color:"source",curveness:.12,opacity:.45},emphasis:{focus:"adjacency"}}];else if(e.kind==="pie")u.series=_.slice(0,1).map(h=>({type:"pie",name:h.name,radius:["26%","68%"],center:["50%","47%"],avoidLabelOverlap:!0,itemStyle:{borderColor:i,borderWidth:2,borderRadius:4},data:h.values.map((O,k)=>({name:a[k]??String(k+1),value:O})),label:{color:r,formatter:`{b}
{d}%`},labelLine:{lineStyle:{color:r,opacity:.35}}}));else if(e.kind==="heatmap"){let h=_[0]?.values??[];u.xAxis=d,u.yAxis={type:"category",data:_.map(O=>O.name),axisLabel:{color:r}},u.visualMap={min:0,max:Math.max(1,...h.map(O=>Array.isArray(O)?O[2]:O)),calculable:!0,orient:"horizontal",bottom:0,textStyle:{color:r},inRange:{color:["#eef5ef","#9cc6a8","#2f6b4f"]}},u.series=[{type:"heatmap",data:h.every(Array.isArray)?h:_.flatMap((O,k)=>O.values.map((x,E)=>[E,k,x])),itemStyle:{borderColor:i,borderWidth:2},emphasis:{itemStyle:{shadowBlur:8,shadowColor:"rgba(27,52,37,.25)"}}}]}else if(u.xAxis=e.kind==="scatter"?{...p,name:e.xLabel??""}:d,u.yAxis=p,a.length>12&&(u.dataZoom=[{type:"inside",filterMode:"none",zoomOnMouseWheel:"ctrl",moveOnMouseMove:"shift"},{type:"slider",height:14,bottom:4,borderColor:"transparent"}]),u.series=_.map((h,O)=>{let k={area:"line",histogram:"bar"}[e.kind]??e.kind,x=s[O%s.length];return{type:k,name:h.name,data:h.values,itemStyle:{color:x,borderRadius:k==="bar"?[6,6,0,0]:0},lineStyle:{width:2.5,color:x},symbol:"circle",symbolSize:7,showSymbol:a.length<=18,emphasis:{focus:"series",itemStyle:{shadowBlur:10,shadowColor:"rgba(27,52,37,.22)"}},...k==="bar"?{barMaxWidth:42,barCategoryGap:"28%"}:{},...e.kind==="area"?{areaStyle:{color:x,opacity:.12}}:{}}}),e.kind==="histogram"){let h=_.flatMap(v=>v.values).filter(Number.isFinite),O=h.length?Math.min(...h):0,k=h.length?Math.max(...h):1,x=Math.min(32,Math.max(1,Math.ceil(Math.sqrt(h.length)))),E=(k-O||1)/x;d.data=Array.from({length:x},(v,R)=>(O+R*E).toFixed(2)),u.series=_.map(v=>{let R=Array(x).fill(0);for(let w of v.values)Number.isFinite(w)&&R[Math.min(x-1,Math.floor((w-O)/E))]++;return{name:v.name,type:"bar",data:R,barGap:"0%",barCategoryGap:"0%"}})}return u}function Ur(e,t,n){if(!Number.isInteger(e)||e<0||e>=t.length)throw Error(n+" \u8D85\u51FA\u6559\u5B66\u8868\u683C\u7684\u5217\u8303\u56F4");return e}function Jo(e){if(!e?.join)return e;let t=e.join,n=Ur(t.leftColumn,e.columns,"\u5DE6\u8868\u8FDE\u63A5\u5217"),r=Ur(t.rightColumn,t.columns,"\u53F3\u8868\u8FDE\u63A5\u5217"),i=[...e.columns,...t.columns.filter((o,l)=>l!==r)];if(i.length>64)throw Error("\u8FDE\u63A5\u540E\u7684\u8868\u683C\u6700\u591A 64 \u5217");let a=new Map;for(let o of t.rows){let l=o[r];l!=null&&(a.has(l)||a.set(l,[]),a.get(l).push(t.columns.flatMap((u,d)=>d===r?[]:[o[d]??null])))}let s=[];for(let o of e.rows){let l=o[n];if(l!=null)for(let u of a.get(l)??[]){if(s.length===2e3)throw Error("\u8FDE\u63A5\u7ED3\u679C\u8D85\u8FC7 2000 \u884C\uFF0C\u8BF7\u7F29\u5C0F\u6570\u636E\u96C6");s.push([...e.columns.map((d,p)=>o[p]??null),...u])}}return{...e,columns:i,rows:s}}function Wo(e,t,n){if(!t)throw Error("\u7EDF\u8BA1\u56FE\u9700\u8981\u5B9E\u9A8C\u5185\u7684\u6570\u636E\u8868");let{groupColumn:r,operation:i,valueColumn:a}=e.aggregate,s=Ur(r,t.columns,"\u5206\u7EC4\u5217");if(i!=="count"&&i!=="sum")throw Error("\u7EDF\u8BA1\u652F\u6301 count \u6216 sum");i==="sum"&&Ur(a,t.columns,"\u6C42\u548C\u5217");let o=new Map;for(let l of n){let u=l[s]??null,d=i==="count"?1:l[a]??0;if(typeof d!="number"||!Number.isFinite(d))throw Error("\u6C42\u548C\u5217\u9700\u8981\u6709\u9650\u6570\u503C");o.set(u,(o.get(u)??0)+d)}if(o.size>512)throw Error("\u7EDF\u8BA1\u5206\u7EC4\u6700\u591A 512 \u9879");return{...e,labels:[...o.keys()].map(l=>l===null?"\u7A7A\u503C":String(l)),series:[{name:e.series?.[0]?.name??(i==="count"?"\u8BA1\u6570":"\u603B\u548C"),values:[...o.values()]}]}}var zn=e=>typeof e=="string"&&/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(e),wn=600,Nt=320,mt=28;async function Zo(e,t,n){let r=Jo(t.table),i=Object.create(null),a=[],s=Object.create(null),o=new Map,l=U("output",void 0,"ks-error"),u=(S,q=i)=>(o.has(S)||o.set(S,jn(S)),o.get(S)(q)),d=t.domain??[-5,5,-5,5],[p,_,f,h]=d;if(!(_>p&&h>f))throw Error("\u5750\u6807\u8303\u56F4\u9700\u8981\u6B63\u8DE8\u5EA6");let O=S=>mt+(Number(S)-p)/(_-p)*(wn-2*mt),k=S=>Nt-mt-(Number(S)-f)/(h-f)*(Nt-2*mt),x=U("div",void 0,"ks-controls"),E=yt("svg",{viewBox:"0 0 "+wn+" "+Nt,role:"img","aria-label":"\u53C2\u6570\u5B9E\u9A8C\u5750\u6807\u56FE"}),v=yt("g"),R=yt("g"),w=yt("g");E.classList.add("ks-coordinate"),E.append(v,R,w);let A=U("dl",void 0,"ks-outputs"),M=U("div"),b=U("div",void 0,"ks-chart"),g="arrow-"+crypto.randomUUID(),D=yt("defs"),B=yt("marker",{id:g,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});B.append(yt("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"context-stroke"})),D.append(B),E.prepend(D);let $=(t.marks??[]).slice(0,128).map(S=>({m:S,node:yt({arrow:"line"}[S.kind]??S.kind)}));for(let S of $)S.m.kind==="arrow"&&S.node.setAttribute("marker-end","url(#"+g+")"),w.append(S.node);let K=(t.curves??[]).slice(0,12).map(S=>({c:S,node:yt("path",{fill:"none","stroke-width":2})}));for(let S of K)R.append(S.node);let ge=0,ve=0,Fe=null,le=null,Re=null,G=()=>{ge||(ge=requestAnimationFrame(()=>{ge=0,qe()}))};n.add(()=>{cancelAnimationFrame(ge),clearInterval(ve),Fe?.dispose()});let De=new IntersectionObserver(S=>{S[0].isIntersecting||Se()});De.observe(e),n.add(()=>De.disconnect());for(let S of(t.controls??[]).slice(0,24)){if(!zn(S.key))throw Error("\u63A7\u4EF6\u53C2\u6570\u540D\u65E0\u6548");if(s[S.key]=structuredClone(S.value),i[S.key]=structuredClone(S.value),["radio","multi","segment"].includes(S.kind)){let Z=U("fieldset"),Ee=U("legend",S.label),Te=[],Oe=crypto.randomUUID();Z.append(Ee),S.kind==="segment"&&Z.classList.add("ks-segment");for(let ue of S.options??[]){let Ae=U("label"),je=U("input");je.type=S.kind==="multi"?"checkbox":"radio",je.name=Oe,je.value=ue,Te.push(je),Ae.append(je,document.createTextNode(ue)),Z.append(Ae)}let He=()=>Te.forEach(ue=>ue.checked=Array.isArray(i[S.key])?i[S.key].includes(ue.value):i[S.key]===ue.value);Z.oninput=()=>{let ue=Te.filter(Ae=>Ae.checked).map(Ae=>Ae.value);i[S.key]=S.kind==="multi"?ue:ue[0],G()},He(),a.push(He),x.append(Z);continue}let q=U("label"),N=U("span",S.label);q.append(N);let j,I,z,ie;if(S.kind==="button")j=Ce(S.label,()=>{i[S.key]=(Number(i[S.key])||0)+1,G()}),N.hidden=!0,z=()=>{};else if(S.kind==="select"){j=U("select");for(let Z of S.options??[]){let Ee=U("option",Z);Ee.value=Z,j.append(Ee)}I=()=>j.value,z=Z=>j.value=String(Z)}else j=U("input"),j.type={range:"range",switch:"checkbox",number:"number",text:"text"}[S.kind]??"number",(j.type==="number"||j.type==="range")&&(j.min=Number.isFinite(S.min)?S.min:-100,j.max=Number.isFinite(S.max)?S.max:100,j.step=S.step>0?S.step:.1),j.type==="range"&&(ie=U("output",void 0,"ks-value")),I=()=>j.type==="checkbox"?j.checked:j.type==="text"?j.value.slice(0,256):Number.isFinite(j.valueAsNumber)?Math.min(+j.max,Math.max(+j.min,j.valueAsNumber)):i[S.key],z=Z=>{j.type==="checkbox"?j.checked=!!Z:j.value=String(Z),ie&&(ie.textContent=j.value)};z(i[S.key]),I&&(j.oninput=()=>{i[S.key]=I(),ie&&(ie.textContent=j.value),G()}),a.push(()=>z(i[S.key])),q.append(j),ie&&q.append(ie),x.append(q)}let oe=(t.outputs??[]).map(S=>{let q=U("dd");return A.append(U("dt",S.label),q),[S,q]});function fe(){Se(),Object.keys(i).forEach(S=>delete i[S]),Object.assign(i,structuredClone(s)),[p,_,f,h]=d,a.forEach(S=>S()),qe()}function X(S){let q=(p+_)/2,N=(f+h)/2,j=(_-p)*S/2,I=(h-f)*S/2;j<1e-8||j>1e8||([p,_,f,h]=[q-j,q+j,N-I,N+I],qe())}let Me=U("div",void 0,"ks-toolbar"),we=Ce("\u64AD\u653E",()=>{if(ve){Se();return}if(!zn(t.clock?.key))return;let S=t.clock;i[S.key]=Number(i[S.key])||S.min||0,i[S.key]>=S.max&&(i[S.key]=Number(S.min)||0),we.textContent="\u6682\u505C",ve=setInterval(()=>{i[S.key]+=Number(S.step)||1,i[S.key]>S.max&&(Se(),i[S.key]=S.max),a.forEach(q=>q()),G()},Math.max(40,Math.min(3e3,S.ms||100)))});function Se(){clearInterval(ve),ve=0,we.textContent="\u64AD\u653E"}t.clock&&Me.append(we),Me.append(Ce("\u91CD\u7F6E",fe));let st=K.length||$.length;if(st&&Me.append(Ce("\u653E\u5927\u5750\u6807\u7CFB",()=>X(.8)),Ce("\u7F29\u5C0F\u5750\u6807\u7CFB",()=>X(1.25))),e.append(x),st&&e.append(E),K.length){let S=U("div",void 0,"ks-toolbar");for(let[q,{c:N,node:j}]of K.entries()){let I=Ce(N.label||N.expr,()=>{let z=j.style.display!=="none";j.style.display=z?"none":"",I.setAttribute("aria-pressed",String(!z))});I.style.borderInlineStart="4px "+(q%2?"dashed":"solid")+" "+Gt(N.color,q%2?"#b15926":"#3978a4"),I.setAttribute("aria-pressed","true"),q%2&&j.setAttribute("stroke-dasharray","6 3"),S.append(I)}e.append(S)}let be,V=[];if(t.svg){be=Ii(t.svg),be.hasAttribute("fill")||be.setAttribute("fill","currentColor"),be.classList.add("ks-bound-svg");let S=[be,...be.querySelectorAll("*")],q=new Map(S.filter(I=>I.id).map(I=>[I.id,I])),N="ks-svg-"+crypto.randomUUID()+"-";for(let I of S){I.id&&(I.id=N+I.id);for(let z of[...I.attributes]){let ie=/^url\(#([\w.-]+)\)$/.exec(z.value);ie&&(q.has(ie[1])?I.setAttribute(z.name,"url(#"+N+ie[1]+")"):I.removeAttribute(z.name))}}e.append(be);let j=new Set(["x","y","x1","x2","y1","y2","cx","cy","r","width","height","opacity","fill","stroke","text"]);for(let I of t.bindings??[])q.has(I.id)&&j.has(I.attribute)&&V.push([q.get(I.id),I.attribute,I.expr]);if(zn(t.onSelect?.key))for(let[I,z]of q){let ie=()=>{i[t.onSelect.key]=I;for(let Z of q.values())Z.classList.toggle("ks-selected",Z===z);G()};z.setAttribute("tabindex","0"),z.setAttribute("role","button"),z.setAttribute("aria-label",I),z.addEventListener("click",ie),z.addEventListener("keydown",Z=>{(Z.key==="Enter"||Z.key===" ")&&(Z.preventDefault(),ie())})}}if(e.append(A,Me,l),t.table&&e.append(M),t.chart){if(b.style.height="280px",e.append(b),le=await zi("echarts.js","echarts"),n.closed)return;Fe=le.init(b,null,{renderer:"svg"});let S=new ResizeObserver(()=>{b.clientWidth&&Fe.resize()});S.observe(b),n.add(()=>S.disconnect())}function Ie(){v.replaceChildren();for(let S=0;S<=4;S++){let q=p+(_-p)*S/4,N=f+(h-f)*S/4,j=yt("text",{x:O(q),y:Nt-3,"text-anchor":"middle"});j.textContent=Number(q.toPrecision(3));let I=yt("text",{x:2,y:k(N)});I.textContent=Number(N.toPrecision(3)),v.append(j,I,yt("line",{x1:O(q),x2:O(q),y1:mt,y2:Nt-mt}),yt("line",{x1:mt,x2:wn-mt,y1:k(N),y2:k(N)}))}}let ce="";E.style.touchAction="pan-y";let me=null;E.onpointerdown=S=>{if(S.target.closest("[style*='pointer'], [style*='grab']"))return;let q=new DOMPoint(S.clientX,S.clientY).matrixTransform(E.getScreenCTM().inverse());me={x:q.x,y:q.y,xmin:p,xmax:_,ymin:f,ymax:h},E.setPointerCapture(S.pointerId)},E.onpointermove=S=>{if(!me||!E.hasPointerCapture(S.pointerId))return;let q=new DOMPoint(S.clientX,S.clientY).matrixTransform(E.getScreenCTM().inverse()),N=(me.x-q.x)*(me.xmax-me.xmin)/(wn-2*mt),j=(q.y-me.y)*(me.ymax-me.ymin)/(Nt-2*mt);p=me.xmin+N,_=me.xmax+N,f=me.ymin+j,h=me.ymax+j,G()},E.onpointerup=E.onpointercancel=()=>me=null;function qe(){try{for(let[N,j]of Object.entries(t.derived??{})){if(!zn(N))throw Error("\u6D3E\u751F\u53C2\u6570\u540D\u65E0\u6548");i[N]=u(j)}let S=[p,_,f,h].join();S!==ce&&(Ie(),ce=S),K.forEach(({c:N,node:j},I)=>{let z="",ie=!1,Z=Object.assign(Object.create(null),i),Ee=N.from??p,Te=N.to??_;for(let He=0;He<=200;He++){Z.x=Z.t=Ee+(Te-Ee)*He/200;let ue=O(N.xExpr?u(N.xExpr,Z):Z.x),Ae=k(u(N.expr,Z));if(!Number.isFinite(ue)||!Number.isFinite(Ae)||Ae<-Nt*2||Ae>Nt*3){ie=!1;continue}z+=(ie?"L":"M")+ue.toFixed(2)+" "+Ae.toFixed(2),ie=!0}N.fill&&ie&&(z+="L"+O(Te)+" "+k(0)+" L"+O(Ee)+" "+k(0)+" Z");let Oe=Gt(N.color,I%2?"#b15926":"#3978a4");j.setAttribute("stroke",Oe),j.setAttribute("fill",N.fill?Oe:"none"),j.setAttribute("fill-opacity",".2"),j.setAttribute("d",z)});for(let{m:N,node:j}of $){j.style.display=N.when&&!u(N.when)?"none":"";let I=O(u(N.x??0)),z=k(u(N.y??0)),ie=Gt(N.color,"currentColor"),Z={fill:ie};N.kind==="circle"&&Object.assign(Z,{cx:I,cy:z,r:Math.abs(u(N.r??.12)*(wn-2*mt)/(_-p))}),N.kind==="rect"&&Object.assign(Z,{x:I,y:z,width:Math.abs(u(N.w??1)*(wn-2*mt)/(_-p)),height:Math.abs(u(N.h??1)*(Nt-2*mt)/(h-f))}),(N.kind==="line"||N.kind==="arrow")&&Object.assign(Z,{x1:I,y1:z,x2:O(u(N.x2??0)),y2:k(u(N.y2??0)),stroke:ie,"stroke-width":2}),N.kind==="text"&&(Object.assign(Z,{x:I,y:z}),j.textContent=N.text??""),N.kind==="polyline"&&Object.assign(Z,{fill:"none",stroke:ie,points:(N.points??[]).map(([Ee,Te])=>O(u(Ee))+","+k(u(Te))).join(" ")});for(let[Ee,Te]of Object.entries(Z))j.setAttribute(Ee,String(Te))}for(let[N,j,I]of V){let z=u(I);j==="text"?N.textContent=String(z):["stroke","fill"].includes(j)?N.setAttribute(j,Gt(z)):Number.isFinite(Number(z))&&N.setAttribute(j,String(z))}for(let[N,j]of oe){let I=u(N.expr);j.textContent=Number.isFinite(I)?String(Number(I.toPrecision(7))):String(I)}let q;if(r){let N=r;q=N.filter?N.rows.filter(j=>{let I=Object.assign(Object.create(null),i);return j.forEach((z,ie)=>I["c"+ie]=z),u(N.filter,I)}):N.rows,Re?Re.setRows(q):Re=$o(M,{...N,rows:q})}if(Fe){let N=t.chart.aggregate?Wo(t.chart,r,q):{...t.chart,series:t.chart.series.map(j=>({...j,values:j.values.map(I=>typeof I=="string"?u(I):I)}))};Fe.setOption(qo(N,e),!0)}l.textContent=""}catch(S){l.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+S.message}}$.forEach(({m:S,node:q})=>{!zn(S.dragX)&&!zn(S.dragY)||(q.style.touchAction="none",q.style.cursor="grab",q.onpointerdown=N=>q.setPointerCapture(N.pointerId),q.onpointermove=N=>{if(!q.hasPointerCapture(N.pointerId))return;let j=new DOMPoint(N.clientX,N.clientY).matrixTransform(E.getScreenCTM().inverse()),I=(z,ie)=>{let Z=(t.controls??[]).find(Ee=>Ee.key===z);Z&&(i[z]=Math.min(Z.max??1/0,Math.max(Z.min??-1/0,ie)))};I(S.dragX,p+(j.x-mt)/(wn-2*mt)*(_-p)),I(S.dragY,f+(Nt-mt-j.y)/(Nt-2*mt)*(h-f)),a.forEach(z=>z()),G()})}),qe()}async function _h(e,t,n){let r=U("pre",void 0,"ks-code"),i=U("code");r.append(i);let a=U("div",void 0,"ks-code-tools"),s=U("div",void 0,"ks-code-preview");s.hidden=!0;let o=U("pre",void 0,"ks-code-output"),l=null,u=0,d=null;function p(){clearTimeout(u),u=0,d&&window.removeEventListener("message",d),d=null,l&&l.remove(),l=null,s.hidden=!0,s.replaceChildren()}function _(x){if(p(),s.hidden=!1,x){let w=U("div",void 0,"ks-code-rendered");w.append(ji(String(t.source??""))),s.append(w),s.dataset.kind="render";return}s.dataset.kind="run",o.textContent="\u8FD0\u884C\u4E2D\u2026",s.append(o);let E=document.createElement("iframe");E.className="ks-code-runner",E.title="JavaScript \u6267\u884C\u9884\u89C8",E.setAttribute("sandbox","allow-scripts"),E.setAttribute("aria-hidden","true"),E.src="./code-preview.html";let v=crypto.randomUUID(),R=w=>{clearTimeout(u),u=0,o.textContent=w};d=w=>{let A=w.data;if(w.source!==E.contentWindow||!A||A.source!=="ct-code-preview"||A.id!==v)return;if(A.type==="runtime-error"){R("\u8FD0\u884C\u9519\u8BEF\uFF1A"+(A.error||"\u672A\u77E5\u9519\u8BEF"));return}if(A.type!=="result")return;let M=Array.isArray(A.logs)?A.logs:[];R(A.ok?M.length?M.join(`
`):"\u6267\u884C\u5B8C\u6210\uFF08\u65E0\u8F93\u51FA\uFF09":"\u8FD0\u884C\u9519\u8BEF\uFF1A"+(A.error||"\u672A\u77E5\u9519\u8BEF")+(M.length?`
`+M.join(`
`):""))},window.addEventListener("message",d),E.addEventListener("load",()=>{E.contentWindow?.postMessage({source:"ct-code-host",type:"run",id:v,code:t.source},"*")}),u=setTimeout(()=>{R("\u6267\u884C\u8D85\u65F6\u3002\u8BF7\u68C0\u67E5\u662F\u5426\u5B58\u5728\u65E0\u9650\u5FAA\u73AF\u3002"),E.remove(),l===E&&(l=null)},2500),s.append(E),l=E}let f=Ce("\u590D\u5236\u4EE3\u7801",async x=>{try{await navigator.clipboard.writeText(t.source),x.target.textContent="\u5DF2\u590D\u5236"}catch{x.target.textContent="\u8BF7\u9009\u4E2D\u4EE3\u7801\u590D\u5236"}});a.append(f);let h=String(t.language||"").replace(/^\./,"").toLowerCase();location.protocol!=="file:"&&["js","javascript","mjs"].includes(h)?a.append(Ce("\u8FD0\u884C\u9884\u89C8",()=>_(!1),"","play")):location.protocol!=="file:"&&["html","svg"].includes(h)&&a.append(Ce("\u6E32\u67D3\u9884\u89C8",()=>_(!0),"","preview")),n.add(p),e.append(a,r,s);let{default:O}=await Promise.resolve().then(()=>(ts(),es));if(n.closed)return;let k=typeof t.language=="string"&&O.getLanguage(t.language)?t.language:null;for(let[x,E]of String(t.source??"").split(`
`).slice(0,2048).entries()){let v=U("span",void 0,"ks-code-line");v.dataset.line=x+1,k?v.append(ji(O.highlight(E,{language:k,ignoreIllegals:!0}).value)):v.textContent=E,i.append(v)}}dn.renderer.rules.image=(e,t)=>{let n=e[t],r=n.attrGet("src")??"",i=dn.utils.escapeHtml(n.content??"");return/^asset:[a-zA-Z0-9_-]{1,128}$/.test(r)?'<span class="ks-asset">'+r.slice(6)+"|"+i+"</span>":"<span>"+i+"\uFF08\u56FE\u7247\u9700\u5BFC\u5165\u8D44\u6E90\u5E93\uFF09</span>"};function ns(e,t){let n=0,r=U("output");e.append(r);let i=t.questions.slice(0,32);function a(){r.textContent="\u5DF2\u7B54\u5BF9 "+n+" / "+i.length}for(let[s,o]of i.entries()){let l=U("fieldset"),u=U("legend",s+1+". "+o.prompt);l.append(u),o.svg&&Bi(l,o.svg,o.prompt);let d=U("output"),p=U("p"),_=U("div",void 0,"ks-choice"),f=U("div",void 0,"ks-toolbar"),h=crypto.randomUUID(),O=!1,k=0,x=[];if(o.kind==="text"){let w=U("input");w.type="text",w.setAttribute("aria-label",o.prompt),_.append(w),x.push(w)}else for(let w of o.choices??["\u6B63\u786E","\u9519\u8BEF"]){let A=U("label"),M=U("input");M.type=o.kind==="multiple"?"checkbox":"radio",M.name=h,M.value=w,x.push(M),A.append(M,document.createTextNode(w)),_.append(A)}let E=w=>String(w).trim().normalize("NFKC").toLocaleLowerCase(),v=Array.isArray(o.answer)?o.answer.map(E).sort():[E(o.kind==="boolean"&&typeof o.answer=="boolean"?o.answer?"\u6B63\u786E":"\u9519\u8BEF":o.answer)],R=()=>{let w=o.kind==="text"?[E(x[0].value)]:x.filter(M=>M.checked).map(M=>E(M.value)).sort(),A=JSON.stringify(w)===JSON.stringify(v);A!==O&&(n+=A?1:-1,O=A),d.textContent=(A?"\u7B54\u5BF9\u4E86\u3002":"\u518D\u60F3\u4E00\u60F3\u3002")+(o.explanation??""),a()};f.append(Ce("\u68C0\u67E5\u7B54\u6848",R)),o.hints?.length&&f.append(Ce("\u63D0\u793A",()=>{k=Math.min(k+1,o.hints.length),p.textContent=o.hints.slice(0,k).join(" \xB7 ")})),f.append(Ce("\u63ED\u6653\u7B54\u6848",()=>{d.textContent="\u7B54\u6848\uFF1A"+(Array.isArray(o.answer)?o.answer.join("\u3001"):o.answer)+"\u3002"+(o.explanation??"")}),Ce("\u91CD\u65B0\u4F5C\u7B54",()=>{O&&n--,O=!1,k=0;for(let w of x)w.checked=!1,w.type==="text"&&(w.value="");d.textContent=p.textContent="",a()})),d.setAttribute("aria-live","polite"),l.append(_,f,p,d),e.append(l)}a()}async function rs(e,t,n,r){if(!t.steps?.length)throw Error("\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u6F14\u793A\u6B65\u9AA4");let i=t.steps.slice(0,256),a=U("div"),s=U("div",void 0,"ks-toolbar"),o=U("select");o.setAttribute("aria-label","\u64AD\u653E\u901F\u5EA6");for(let E of[.5,1,2,4]){let v=U("option",E+"\xD7");v.value=E,v.selected=E===1,o.append(v)}let l=0,u=0,d=Ce("\u64AD\u653E",()=>u?f():h()),p=Ce("\u4E0A\u4E00\u6B65",()=>k(l-1)),_=Ce("\u4E0B\u4E00\u6B65",()=>k(l+1));function f(){clearInterval(u),u=0,d.textContent="\u64AD\u653E"}function h(){l===i.length-1&&k(0),d.textContent="\u6682\u505C",u=setInterval(()=>{l===i.length-1?f():k(l+1)},900/Number(o.value))}o.onchange=()=>{u&&(f(),h())},s.append(p,_,d,o,Ce("\u91CD\u7F6E",()=>{f(),k(0)})),e.append(s);let O=[];if(t.source){e.append(U("small",r==="code-trace"?"\u6A21\u62DF\u6267\u884C \xB7 \u6309\u4F5C\u8005\u7ED9\u5B9A\u6B65\u9AA4\u56DE\u653E":"\u793A\u610F\u4EE3\u7801"));let E=U("div");e.append(E),await _h(E,t,n),O=[...E.querySelectorAll(".ks-code-line")]}e.append(a);function k(E){l=Math.min(i.length-1,Math.max(0,E));let v=i[l];if(a.replaceChildren(U("h4",l+1+" / "+i.length+" \xB7 "+v.title),U("p",v.text??"")),O.forEach((w,A)=>w.classList.toggle("ks-current-line",A+1===v.line)),p.disabled=l===0,_.disabled=l===i.length-1,v.variables){let w=U("dl",void 0,"ks-outputs");for(let[A,M]of Object.entries(v.variables))w.append(U("dt",A),U("dd",M));a.append(w)}let R=v.bars??v.array;if(R?.length){let w=U("ol",void 0,v.bars?"ks-bars":"ks-array"),A=Math.max(1,...R.map(M=>Number(M)||0));for(let[M,b]of R.entries()){let g=U("li",b);v.bars&&(g.style.height=Math.max(18,(Number(b)||0)/A*110)+"px"),v.active?.includes(M)&&(g.classList.add("ks-active"),g.setAttribute("aria-label","\u5F53\u524D\u5143\u7D20 "+b)),w.append(g)}a.append(w)}v.svg&&Bi(a,v.svg,v.title)}let x=new IntersectionObserver(E=>{E[0].isIntersecting||f()});x.observe(e),n.add(()=>{f(),x.disconnect()}),k(0)}var qt=e=>Number.isFinite(e)?String(Number(e.toPrecision(8))):"\u65E0\u5B9A\u4E49",hn=(e,t)=>({key:e,label:t}),Pn=(e,t,n,r)=>({key:e,label:t,value:String(n),options:r||[]});function Ui(e,t){switch(e){case"flashcards":return{at:0,flipped:!1};case"glossary":return{search:""};case"order-practice":return{order:t.steps.map((n,r)=>(r+1)%t.steps.length),checked:!1};case"branching":return{path:[t.start]};case"parameter-sweep":return{from:String(t.from),to:String(t.to)};case"linear-fit":return{excluded:[]};case"unit-converter":return{from:t.from,to:t.to,value:String(t.value)};default:return{}}}function is(e,t,n,r,i){if(r==="reset")return Ui(e,t);if(e==="flashcards")return r==="flip"?{...n,flipped:!n.flipped}:{...n,at:(n.at+(r==="prev"?-1:1)+t.cards.length)%t.cards.length,flipped:!1};if(e==="order-practice"){if(r==="check")return{...n,checked:!0};let a=Number(r.slice(3)),s=n.order.slice();return r.startsWith("up:")&&a>0&&a<s.length&&([s[a-1],s[a]]=[s[a],s[a-1]]),{order:s,checked:!1}}if(e==="branching")return r==="back"&&n.path.length>1?{path:n.path.slice(0,-1)}:t.nodes.find(s=>s.id===n.path[n.path.length-1])?.choices.some(s=>"go:"+s.to===r)&&n.path.length<32?{path:[...n.path,r.slice(3)]}:n;if(e==="linear-fit"&&r.startsWith("point:")){let a=Number(r.slice(6));return{excluded:n.excluded.includes(a)?n.excluded.filter(s=>s!==a):[...n.excluded,a]}}return Object.prototype.hasOwnProperty.call(n,r)?{...n,[r]:i}:n}function yh(e){if(e.length<2)return null;let t=d=>e.reduce((p,_)=>p+_[d],0)/e.length,n=t("x"),r=t("y"),i=0,a=0,s=0;for(let{x:d,y:p}of e)i+=(d-n)**2,a+=(d-n)*(p-r),s+=(p-r)**2;if(!i)return null;let o=a/i,l=r-o*n,u=e.map(d=>d.y-(r+o*(d.x-n)));return{slope:o,intercept:l,r2:s?1-u.reduce((d,p)=>d+p*p,0)/s:null,residuals:u}}function as(e,t,n){let r={title:Rt[e],lines:[],actions:[],fields:[],links:[]};switch(e){case"flashcards":{let i=t.cards[n.at];r.lines=[n.at+1+" / "+t.cards.length,i.front,...n.flipped?[i.back]:[]],r.actions=[hn("prev","\u4E0A\u4E00\u5F20"),hn("flip",n.flipped?"\u6536\u8D77\u7B54\u6848":"\u67E5\u770B\u7B54\u6848"),hn("next","\u4E0B\u4E00\u5F20")];break}case"glossary":r.fields=[Pn("search","\u67E5\u627E\u672F\u8BED",n.search)],r.lines=t.entries.filter(i=>(i.term+" "+i.definition).toLowerCase().includes(n.search.trim().toLowerCase())).map(i=>i.term+" \xB7 "+i.definition),r.lines.length||(r.lines=["\u6CA1\u6709\u5339\u914D\u7684\u672F\u8BED"]);break;case"source-card":r.links=t.sources.filter(i=>/^https?:\/\//i.test(i.url)).map(i=>({label:i.title,url:i.url,detail:i.publisher+" \xB7 "+i.note}));break;case"order-practice":r.lines=[t.prompt,...n.order.map((i,a)=>a+1+". "+t.steps[i])],r.actions=[...n.order.slice(1).map((i,a)=>hn("up:"+(a+1),"\u4E0A\u79FB\u300C"+t.steps[i]+"\u300D")),hn("check","\u68C0\u67E5\u987A\u5E8F")],n.checked&&r.lines.push(n.order.every((i,a)=>i===a)?"\u987A\u5E8F\u6B63\u786E":"\u8BF7\u518D\u8C03\u6574\u987A\u5E8F");break;case"branching":{let i=t.nodes.find(a=>a.id===n.path[n.path.length-1]);if(!i){r.lines=["\u672A\u627E\u5230\u8BE5\u5206\u652F"];break}r.lines=[i.text],r.actions=i.choices.map(a=>hn("go:"+a.to,a.label)),n.path.length>1&&r.actions.push(hn("back","\u8FD4\u56DE\u4E0A\u4E00\u6B65"));break}case"parameter-sweep":{r.fields=[Pn("from","\u8D77\u70B9",n.from),Pn("to","\u7EC8\u70B9",n.to)],r.lines=[t.yLabel+" = "+t.expression,t.xLabel+" \u2192 "+t.yLabel];try{let i=jn(t.expression),a=Number(n.from),s=Number(n.to);if(!n.from.trim()||!n.to.trim()||!Number.isFinite(a)||!Number.isFinite(s)||a===s)throw Error();for(let o=0;o<t.samples;o++){let l=a+(s-a)*o/(t.samples-1);r.lines.push(qt(l)+" \u2192 "+qt(i({x:l})))}}catch{r.lines.push("\u8BF7\u68C0\u67E5\u8868\u8FBE\u5F0F\u4E0E\u626B\u63CF\u533A\u95F4")}break}case"linear-fit":{let i=t.points.filter((s,o)=>!n.excluded.includes(o)),a=yh(i);r.lines=[t.xLabel+" / "+t.yLabel],a?r.lines.push("\u659C\u7387 "+qt(a.slope)+" \xB7 \u622A\u8DDD "+qt(a.intercept)+" \xB7 R\xB2 "+(a.r2==null?"\u65E0\u5B9A\u4E49":qt(a.r2)),...i.map((s,o)=>qt(s.x)+", "+qt(s.y)+" \xB7 \u6B8B\u5DEE "+qt(a.residuals[o]))):r.lines.push("\u8BF7\u81F3\u5C11\u9009\u4E2D\u4E24\u4E2A\u6A2A\u5750\u6807\u4E0D\u540C\u7684\u70B9"),r.actions=t.points.map((s,o)=>hn("point:"+o,(n.excluded.includes(o)?"\u52A0\u5165":"\u6392\u9664")+"\u70B9 "+(o+1)));break}case"unit-converter":{let i=Nn[t.dimension],a=Object.keys(i);r.fields=[Pn("value","\u6570\u503C",n.value),Pn("from","\u6E90\u5355\u4F4D",n.from,a),Pn("to","\u76EE\u6807\u5355\u4F4D",n.to,a)];let s=i[n.from],o=i[n.to],l=Number(n.value);r.lines=[s&&o&&n.value.trim()&&Number.isFinite(l)?qt(l)+" "+n.from+" = "+qt((l*s[0]+s[1]-o[1])/o[0])+" "+n.to:"\u8BF7\u8F93\u5165\u6709\u6548\u6570\u503C\u5E76\u9009\u62E9\u540C\u91CF\u7EB2\u5355\u4F4D"];break}case"lab-notebook":r.lines=an(e,t);break}return r}function os(e,t,n,r){let{type:i,props:a}=t,s=Ui(i,a),o=U("div",void 0,"ks-learning"),l=U("h3"),u=U("div",void 0,"ks-learning-fields"),d=U("div"),p=U("div",void 0,"ks-toolbar");d.setAttribute("aria-live","polite"),o.append(l,u,d,p),e.append(o);function _(A,M){s=is(i,a,s,A,M),f()}function f(){let A=as(i,a,s);l.textContent=A.title;let M=n.staticLearning&&["flashcards","branching","order-practice"].includes(i)?an(i,a):A.lines;d.replaceChildren(...M.map(g=>U("p",g)));for(let g of A.links){let D=U("a",g.label);D.href=g.url,D.target="_blank",D.rel="noopener noreferrer",d.append(D,U("p",g.detail+(n.staticLearning?" "+g.url:"")))}if(n.staticLearning)return;if(!u.childElementCount)for(let g of A.fields){let D=U("label",g.label),B=U(g.options.length?"select":"input");if(g.options.length)for(let $ of g.options)B.append(U("option",$));B.value=g.value,B.addEventListener(g.options.length?"change":"input",()=>_(g.key,B.value)),D.append(B),u.append(D)}let b=p.contains(document.activeElement)&&document.activeElement.dataset.key;p.replaceChildren(...A.actions.map(g=>{let D=Ce(g.label,()=>_(g.key));return D.dataset.key=g.key,D})),b&&[...p.children].find(g=>g.dataset.key===b)?.focus({preventScroll:!0})}if(f(),i!=="lab-notebook"||n.staticLearning||!n.notes)return;let h=n.notes(t.id),O=U("textarea"),k=U("output");O.rows=5,O.maxLength=12e3,O.setAttribute("aria-label","\u6211\u7684\u5B9E\u9A8C\u8BB0\u5F55"),k.setAttribute("role","status");let x=0,E=!1,v=U("pre"),R=Ce("\u8F7D\u5165\u5176\u4ED6\u8BBE\u5907\u7684\u7248\u672C",async()=>{try{let A=await h.get();if(r.closed)return;x=A.revision,O.disabled?(O.value=A.text,O.disabled=w.disabled=!1,k.textContent=""):(v.textContent=A.text,k.textContent="\u5DF2\u8F7D\u5165\u53E6\u4E00\u7248\u672C\uFF0C\u53EF\u5BF9\u7167\u5408\u5E76\u540E\u4FDD\u5B58\u3002"),R.hidden=!0}catch(A){k.textContent=A.message}});R.hidden=!0;let w=Ce("\u4FDD\u5B58\u6211\u7684\u8BB0\u5F55",async()=>{if(!E){E=!0;try{let A=await h.save(O.value,x);if(r.closed)return;x=A.revision,k.textContent="\u5DF2\u4FDD\u5B58",v.textContent="",R.hidden=!0}catch(A){k.textContent=A.message,R.hidden=A.status!==409}finally{E=!1}}});O.disabled=w.disabled=!0,o.append(O,w,k,v,R),h.get().then(A=>{r.closed||(x=A.revision,O.value=A.text,O.disabled=w.disabled=!1)}).catch(A=>{r.closed||(k.textContent=A.message,R.hidden=!1)})}var ss=new Set(["function","geometry","controls","interactive"]),ls=new Set(["steps","code-trace","animation"]),$r=new WeakMap;function cs(e){return!e||e.version!==1||!e.props||typeof e.props!="object"?!1:ss.has(e.type)&&!e.props.chart||ls.has(e.type)||e.type==="quiz"||Object.hasOwn(Rt,e.type)&&e.type!=="lab-notebook"}function $i(e){$r.get(e)?.close(),$r.delete(e)}async function kh(e,t){if(!(e instanceof Element)||!cs(t))return!1;let n;try{let r={...pr(t.type),...t},i=JSON.stringify(r);if(i.length>1048576||Bo(i,"block.json").issues.some(o=>o.severity==="error"))return!1;$i(e),n=Uo(),$r.set(e,n);let s=U("section",void 0,"ks-reader ks-block");return s.dataset.type=t.type,Po(s,t),s.setAttribute("aria-label",t.alt||"\u79BB\u7EBF\u77E5\u8BC6\u5B9E\u9A8C"),ss.has(t.type)?await Zo(s,t.props,n):ls.has(t.type)?await rs(s,t.props,n,t.type):Object.hasOwn(Rt,t.type)?os(s,t,{},n):ns(s,t.props),n.closed?!1:(e.replaceChildren(s),!0)}catch{return $r.get(e)===n&&$i(e),!1}}return Es(xh);})();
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
