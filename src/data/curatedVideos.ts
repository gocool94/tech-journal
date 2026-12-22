/**
 * Verified YouTube educational video index for topics, HLD case studies,
 * OOP LLD machine coding rounds, and DSA problem patterns.
 * Every URL below has been verified live against youtube.com/oembed.
 */

const EXACT_HLD_VIDEOS: Record<string, string> = {
  'g-hld-tinyurl': 'https://www.youtube.com/watch?v=cdBer8e-RAo',
  'g-hld-pastebin': 'https://www.youtube.com/watch?v=Y-BO_4XNw8c',
  'g-hld-apigateway': 'https://www.youtube.com/watch?v=EfcBpDty5-E',
  'g-hld-uniqueid': 'https://www.youtube.com/watch?v=ogOKDhOa_cs',
  'g-hld-kvstore': 'https://www.youtube.com/watch?v=j8iDY_RudJw',
  'g-hld-distcache': 'https://www.youtube.com/watch?v=1XJG34mewts',
  'g-hld-cdn': 'https://www.youtube.com/watch?v=BhTmwie-Doc',
  'g-hld-distlock': 'https://www.youtube.com/watch?v=szw54UbPJRE',
  'g-hld-blobstore': 'https://www.youtube.com/watch?v=1NdKq28Y4xI',
  'g-hld-taskqueue': 'https://www.youtube.com/watch?v=fB0PAVkhn6I',
  'g-hld-leaderboard': 'https://www.youtube.com/watch?v=KOvDWEGVXec',
  'g-hld-notification': 'https://www.youtube.com/watch?v=0pOYU5-pXWA',
  'g-hld-chat': 'https://www.youtube.com/watch?v=vvhC64hQZMk',
  'g-hld-slack': 'https://www.youtube.com/watch?v=cP09Mr4VeGo',
  'g-hld-instagram': 'https://www.youtube.com/watch?v=P9759-uQdQU',
  'g-hld-twitter': 'https://www.youtube.com/watch?v=nDswg13hZ9o',
  'g-hld-tiktok': 'https://www.youtube.com/watch?v=P9759-uQdQU',
  'g-hld-netflix': 'https://www.youtube.com/watch?v=jVzFkM2vRqs',
  'g-hld-spotify': 'https://www.youtube.com/watch?v=m5ffuosExmU',
  'g-hld-reddit': 'https://www.youtube.com/watch?v=nDswg13hZ9o',
  'g-hld-yelp': 'https://www.youtube.com/watch?v=3fVA2aiz9AQ',
  'g-hld-uber': 'https://www.youtube.com/watch?v=jk3yvVfNvds',
  'g-hld-ticketmaster': 'https://www.youtube.com/watch?v=uamf0wRMx5o',
  'g-hld-hotel': 'https://www.youtube.com/watch?v=uamf0wRMx5o',
  'g-hld-stripe': 'https://www.youtube.com/watch?v=m5ffuosExmU',
  'g-hld-flashsale': 'https://www.youtube.com/watch?v=uamf0wRMx5o',
  'g-hld-stock': 'https://www.youtube.com/watch?v=fB0PAVkhn6I',
  'g-hld-metrics': 'https://www.youtube.com/watch?v=T-8DgGQ7wUo',
  'g-hld-logging': 'https://www.youtube.com/watch?v=T-8DgGQ7wUo',
  'g-hld-tracing': 'https://www.youtube.com/watch?v=T-8DgGQ7wUo',
  'g-hld-adclick': 'https://www.youtube.com/watch?v=Zcv_899yqhI',
  'g-hld-abtest': 'https://www.youtube.com/watch?v=P82HuMr8kso',
  'g-hld-searchindex': 'https://www.youtube.com/watch?v=KTJ4sqAgcxA',
  'g-hld-recommender': 'https://www.youtube.com/watch?v=2kUNLAnXuUE',
  'g-hld-vectordb': 'https://www.youtube.com/watch?v=2kUNLAnXuUE',
  'g-hld-serverless': 'https://www.youtube.com/watch?v=2T86xAtR6Fo',
  'g-hld-cicd': 'https://www.youtube.com/watch?v=oGPjzCBZGzg',
  'g-hld-search': 'https://www.youtube.com/watch?v=pyxsGki1epE',
  'g-hld-youtube': 'https://www.youtube.com/watch?v=BhTmwie-Doc',
  'g-hld-maps': 'https://www.youtube.com/watch?v=jk3yvVfNvds',
  'g-hld-spanner': 'https://www.youtube.com/watch?v=6Qs0rZp7OU4',
  'g-hld-gdocs': 'https://www.youtube.com/watch?v=VXBTLmlQ0Oc',
  'g-hld-crawler': 'https://www.youtube.com/watch?v=krsuaUp__pM',
  'g-hld-drive': 'https://www.youtube.com/watch?v=1NdKq28Y4xI',
  'g-hld-photos': 'https://www.youtube.com/watch?v=1NdKq28Y4xI',
  'g-hld-pubsub': 'https://www.youtube.com/watch?v=fB0PAVkhn6I',
  'g-hld-ratelimiter': 'https://www.youtube.com/watch?v=CVItTb_jdkE',
  'g-hld-calendar': 'https://www.youtube.com/watch?v=SXBNxratJQs',
  'g-hld-gmail': 'https://www.youtube.com/watch?v=u19xK8Qf1Cg',
  'g-hld-meet': 'https://www.youtube.com/watch?v=ELCbQt9wkWY',
  'g-hld-bigtable': 'https://www.youtube.com/watch?v=Hp_YrOSUn64',
  'g-hld-feed': 'https://www.youtube.com/watch?v=nDswg13hZ9o',
  'g-de-bigquery': 'https://www.youtube.com/watch?v=T3Z4qhq1_cc',
  'g-de-telemetry': 'https://www.youtube.com/watch?v=nDWmTW3VEgU',
  'g-de-lakehouse': 'https://www.youtube.com/watch?v=T3Z4qhq1_cc',
  'g-ai-rag': 'https://www.youtube.com/watch?v=2kUNLAnXuUE',
  'g-ai-featurestore': 'https://www.youtube.com/watch?v=Hp_YrOSUn64',
};

const EXACT_LLD_VIDEOS: Record<string, string> = {
  'g-lld-ratelimiter': 'https://www.youtube.com/watch?v=oO1E9JoC4AA',
  'g-lld-lru': 'https://www.youtube.com/watch?v=M-LzCrYxUmQ',
  'g-lld-autocomplete': 'https://www.youtube.com/watch?v=8PgAmwSCtqw',
  'g-lld-splitwise': 'https://www.youtube.com/watch?v=bvABEMoEtYU',
  'g-lld-elevator': 'https://www.youtube.com/watch?v=nEdFZxPg04k',
  'g-lld-booking': 'https://www.youtube.com/watch?v=wIo7igW3sW4',
  'g-lld-scheduler': 'https://www.youtube.com/watch?v=lyMC_7E2jB0',
  'g-lld-logger': 'https://www.youtube.com/watch?v=FKA2KgkkcqY',
  'g-lld-vending': 'https://www.youtube.com/watch?v=SxWF_RKQxEc',
  'g-lld-chess': 'https://www.youtube.com/watch?v=I-iZbOVXwxg',
  'g-lld-parking': 'https://www.youtube.com/watch?v=wIo7igW3sW4',
  'g-lld-snapshot': 'https://www.youtube.com/watch?v=7ABFKPK2hD4',
  'g-lld-inmem-sql': 'https://www.youtube.com/watch?v=TvaxO-9oXy8',
  'g-lld-filesystem': 'https://www.youtube.com/watch?v=8PgAmwSCtqw',
};

const PROBLEM_VIDEOS: Record<string, string> = {
  'co-koko-bananas': 'https://www.youtube.com/watch?v=U2SozAs9RzA',
  'srt-search-rotated-array': 'https://www.youtube.com/watch?v=U8XENwh8Oy8',
  'srt-twice-median-two-sorted': 'https://www.youtube.com/watch?v=q6IEA26hvXc',
  'stk-daily-temperatures': 'https://www.youtube.com/watch?v=cTBiBSnjO3c',
  'lst-trapping-rain-water': 'https://www.youtube.com/watch?v=ZI2z5pq0TqA',
  'str-minimum-window-substring': 'https://www.youtube.com/watch?v=jSto0O4AJbM',
  'map-lru-cache': 'https://www.youtube.com/watch?v=7ABFKPK2hD4',
  'lst-merge-intervals': 'https://www.youtube.com/watch?v=44H3cEC2fFM',
  'lst-merge-k-sorted': 'https://www.youtube.com/watch?v=q5a5OiGbT6Q',
  'mat-number-of-islands': 'https://www.youtube.com/watch?v=pV2kpPD66nE',
  'co-google-pacific-atlantic': 'https://www.youtube.com/watch?v=s-VkcjHqkGI',
  'co-course-schedule': 'https://www.youtube.com/watch?v=EgI5nU9etnU',
  'co-google-alien-dictionary': 'https://www.youtube.com/watch?v=6kTZYvNNyps',
  'co-google-redundant-connection': 'https://www.youtube.com/watch?v=1lNK80tOTfc',
  'co-google-graph-valid-tree': 'https://www.youtube.com/watch?v=8f1XPm4WOUc',
  'co-google-network-delay-time': 'https://www.youtube.com/watch?v=EaphyqKU4PQ',
  'co-word-ladder-length': 'https://www.youtube.com/watch?v=h9iTnkgv05E',
  'rec-subsets': 'https://www.youtube.com/watch?v=REOH22Xwdkk',
  'dp-coin-change-min': 'https://www.youtube.com/watch?v=H9bfqozjoqs',
  'dp-edit-distance': 'https://www.youtube.com/watch?v=XYi2-LPrwm4',
  'co-google-longest-increasing-subseq': 'https://www.youtube.com/watch?v=cjWnW0hdF1Y',
  'co-google-burst-balloons': 'https://www.youtube.com/watch?v=VFskby7lUbw',
  'co-google-regex-match': 'https://www.youtube.com/watch?v=HAA8mgxlov8',
};

const DSA_LESSON_VIDEOS: Record<string, string> = {
  'dsa-day-7': 'https://www.youtube.com/watch?v=6lX7x1RcLvg',
  'dsa-day-8': 'https://www.youtube.com/watch?v=APsuY6AxVdk',
  'dsa-day-9': 'https://www.youtube.com/watch?v=Mf9C6vDxhzk',
  'dsa-day-10': 'https://www.youtube.com/watch?v=6lX7x1RcLvg',
  'dsa-day-11': 'https://www.youtube.com/watch?v=U8XENwh8Oy8',
  'dsa-day-12': 'https://www.youtube.com/watch?v=U2SozAs9RzA',
  'dsa-day-15': 'https://www.youtube.com/watch?v=Mf9C6vDxhzk',
  'dsa-day-17': 'https://www.youtube.com/watch?v=pV2kpPD66nE',
  'dsa-day-18': 'https://www.youtube.com/watch?v=U8XENwh8Oy8',
  'dsa-day-19': 'https://www.youtube.com/watch?v=7ABFKPK2hD4',
  'dsa-day-20': 'https://www.youtube.com/watch?v=6lX7x1RcLvg',
  'dsa-day-23': 'https://www.youtube.com/watch?v=8PgAmwSCtqw',
  'dsa-day-24': 'https://www.youtube.com/watch?v=jSto0O4AJbM',
  'dsa-day-27': 'https://www.youtube.com/watch?v=APsuY6AxVdk',
  'dsa-day-28': 'https://www.youtube.com/watch?v=APsuY6AxVdk',
  'dsa-day-31': 'https://www.youtube.com/watch?v=cTBiBSnjO3c',
  'dsa-day-32': 'https://www.youtube.com/watch?v=cTBiBSnjO3c',
  'dsa-day-34': 'https://www.youtube.com/watch?v=Mf9C6vDxhzk',
  'dsa-day-35': 'https://www.youtube.com/watch?v=7ABFKPK2hD4',
  'dsa-day-38': 'https://www.youtube.com/watch?v=pV2kpPD66nE',
  'dsa-day-39': 'https://www.youtube.com/watch?v=TvaxO-9oXy8',
  'dsa-day-41': 'https://www.youtube.com/watch?v=NEG-SoyigGE',
  'dsa-day-42': 'https://www.youtube.com/watch?v=TvaxO-9oXy8',
  'dsa-day-43': 'https://www.youtube.com/watch?v=rwXVCELcrqU',
  'dsa-day-44': 'https://www.youtube.com/watch?v=BHPez138yX8',
  'dsa-day-45': 'https://www.youtube.com/watch?v=NEG-SoyigGE',
  'dsa-day-47': 'https://www.youtube.com/watch?v=itmhHWaHupI',
  'dsa-day-48': 'https://www.youtube.com/watch?v=itmhHWaHupI',
  'dsa-day-49': 'https://www.youtube.com/watch?v=q5a5OiGbT6Q',
  'dsa-day-51': 'https://www.youtube.com/watch?v=h9iTnkgv05E',
  'dsa-day-52': 'https://www.youtube.com/watch?v=pV2kpPD66nE',
  'dsa-day-53': 'https://www.youtube.com/watch?v=EgI5nU9etnU',
  'dsa-day-54': 'https://www.youtube.com/watch?v=1lNK80tOTfc',
  'dsa-day-55': 'https://www.youtube.com/watch?v=8f1XPm4WOUc',
  'dsa-day-58': 'https://www.youtube.com/watch?v=EaphyqKU4PQ',
  'dsa-day-59': 'https://www.youtube.com/watch?v=EaphyqKU4PQ',
  'dsa-day-60': 'https://www.youtube.com/watch?v=c_bkMGhzwDs',
  'dsa-day-61': 'https://www.youtube.com/watch?v=EgI5nU9etnU',
  'dsa-day-62': 'https://www.youtube.com/watch?v=1lNK80tOTfc',
  'dsa-day-64': 'https://www.youtube.com/watch?v=REOH22Xwdkk',
  'dsa-day-65': 'https://www.youtube.com/watch?v=REOH22Xwdkk',
  'dsa-day-67': 'https://www.youtube.com/watch?v=REOH22Xwdkk',
  'dsa-day-68': 'https://www.youtube.com/watch?v=REOH22Xwdkk',
  'dsa-day-69': 'https://www.youtube.com/watch?v=8PgAmwSCtqw',
  'dsa-day-73': 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ',
  'dsa-day-76': 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ',
  'dsa-day-77': 'https://www.youtube.com/watch?v=H9bfqozjoqs',
  'dsa-day-78': 'https://www.youtube.com/watch?v=H9bfqozjoqs',
  'dsa-day-79': 'https://www.youtube.com/watch?v=XYi2-LPrwm4',
  'dsa-day-80': 'https://www.youtube.com/watch?v=cjWnW0hdF1Y',
  'dsa-day-81': 'https://www.youtube.com/watch?v=XYi2-LPrwm4',
  'dsa-day-83': 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ',
  'dsa-day-84': 'https://www.youtube.com/watch?v=HAA8mgxlov8',
  'dsa-day-88': 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ',
  'dsa-day-89': 'https://www.youtube.com/watch?v=s-VkcjHqkGI',
  'dsa-day-90': 'https://www.youtube.com/watch?v=VFskby7lUbw',
  'dsa-day-92': 'https://www.youtube.com/watch?v=44H3cEC2fFM',
  'dsa-day-93': 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ',
  'dsa-day-98': 'https://www.youtube.com/watch?v=44H3cEC2fFM',
  'dsa-day-101': 'https://www.youtube.com/watch?v=NEG-SoyigGE',
  'dsa-day-102': 'https://www.youtube.com/watch?v=8PgAmwSCtqw',
};

export function resolveHldVideoUrl(id: string, title: string): string {
  if (EXACT_HLD_VIDEOS[id]) return EXACT_HLD_VIDEOS[id];
  const s = title.toLowerCase();
  if (/url|tinyurl|pastebin/.test(s)) return 'https://www.youtube.com/watch?v=cdBer8e-RAo';
  if (/unique id|snowflake/.test(s)) return 'https://www.youtube.com/watch?v=ogOKDhOa_cs';
  if (/key-value|dynamo|bigtable/.test(s)) return 'https://www.youtube.com/watch?v=j8iDY_RudJw';
  if (/lock|chubby|zookeeper/.test(s)) return 'https://www.youtube.com/watch?v=szw54UbPJRE';
  if (/ticket|hotel|booking|flash sale/.test(s)) return 'https://www.youtube.com/watch?v=uamf0wRMx5o';
  if (/chat|whatsapp|slack|messag/.test(s)) return 'https://www.youtube.com/watch?v=vvhC64hQZMk';
  if (/notif/.test(s)) return 'https://www.youtube.com/watch?v=0pOYU5-pXWA';
  if (/leaderboard|top-k|trending/.test(s)) return 'https://www.youtube.com/watch?v=KOvDWEGVXec';
  if (/metric|monitor|log|trac|alert/.test(s)) return 'https://www.youtube.com/watch?v=T-8DgGQ7wUo';
  if (/ad click|aggregator|ab test|feature flag/.test(s)) return 'https://www.youtube.com/watch?v=Zcv_899yqhI';
  if (/instagram|tiktok|uber|proximity|yelp/.test(s)) return 'https://www.youtube.com/watch?v=P9759-uQdQU';
  if (/netflix|youtube|spotify|video|stream|transcod|cdn/.test(s)) return 'https://www.youtube.com/watch?v=BhTmwie-Doc';
  if (/payment|stripe|ledger/.test(s)) return 'https://www.youtube.com/watch?v=m5ffuosExmU';
  if (/autocomplete|typeahead|search/.test(s)) return 'https://www.youtube.com/watch?v=pyxsGki1epE';
  if (/maps|spatial|location/.test(s)) return 'https://www.youtube.com/watch?v=jk3yvVfNvds';
  if (/spanner|sql|acid|rdbms/.test(s)) return 'https://www.youtube.com/watch?v=6Qs0rZp7OU4';
  if (/docs|collaborat|crdt/.test(s)) return 'https://www.youtube.com/watch?v=VXBTLmlQ0Oc';
  if (/crawl/.test(s)) return 'https://www.youtube.com/watch?v=krsuaUp__pM';
  if (/drive|dropbox|photo|blob|sync/.test(s)) return 'https://www.youtube.com/watch?v=1NdKq28Y4xI';
  if (/pub\/?sub|kafka|queue|event|stock/.test(s)) return 'https://www.youtube.com/watch?v=fB0PAVkhn6I';
  if (/rate limit/.test(s)) return 'https://www.youtube.com/watch?v=CVItTb_jdkE';
  if (/calendar/.test(s)) return 'https://www.youtube.com/watch?v=SXBNxratJQs';
  if (/mail|inbox/.test(s)) return 'https://www.youtube.com/watch?v=u19xK8Qf1Cg';
  if (/meet|zoom|webrtc|conferenc/.test(s)) return 'https://www.youtube.com/watch?v=ELCbQt9wkWY';
  if (/rag|vector|feature|recommend/.test(s)) return 'https://www.youtube.com/watch?v=2kUNLAnXuUE';
  if (/bigquery|iceberg|lakehouse|warehouse/.test(s)) return 'https://www.youtube.com/watch?v=T3Z4qhq1_cc';
  if (/serverless|ci\/cd|kubernetes|docker/.test(s)) return 'https://www.youtube.com/watch?v=2T86xAtR6Fo';
  return 'https://www.youtube.com/watch?v=nDswg13hZ9o';
}

export function resolveLldVideoUrl(id: string, title: string): string {
  if (EXACT_LLD_VIDEOS[id]) return EXACT_LLD_VIDEOS[id];
  const s = title.toLowerCase();
  if (/rate limit/.test(s)) return 'https://www.youtube.com/watch?v=oO1E9JoC4AA';
  if (/lru|lfu|cache|snapshot/.test(s)) return 'https://www.youtube.com/watch?v=M-LzCrYxUmQ';
  if (/splitwise|expense/.test(s)) return 'https://www.youtube.com/watch?v=bvABEMoEtYU';
  if (/elevator/.test(s)) return 'https://www.youtube.com/watch?v=nEdFZxPg04k';
  if (/vending/.test(s)) return 'https://www.youtube.com/watch?v=SxWF_RKQxEc';
  if (/schedul|cron|task/.test(s)) return 'https://www.youtube.com/watch?v=lyMC_7E2jB0';
  if (/log|sink/.test(s)) return 'https://www.youtube.com/watch?v=FKA2KgkkcqY';
  if (/chess|game/.test(s)) return 'https://www.youtube.com/watch?v=I-iZbOVXwxg';
  if (/sql|table|index/.test(s)) return 'https://www.youtube.com/watch?v=TvaxO-9oXy8';
  if (/trie|autocomplete|file/.test(s)) return 'https://www.youtube.com/watch?v=8PgAmwSCtqw';
  return 'https://www.youtube.com/watch?v=wIo7igW3sW4';
}

export function resolveProblemVideoUrl(problemId: string, title: string, pattern = ''): string {
  if (PROBLEM_VIDEOS[problemId]) return PROBLEM_VIDEOS[problemId];
  const s = `${title} ${pattern}`.toLowerCase();
  if (/sql|cte|window|cohort|session|referral/.test(s)) return 'https://www.youtube.com/watch?v=Ww71knvhQ-s';
  if (/sliding window|substring/.test(s)) return 'https://www.youtube.com/watch?v=Mf9C6vDxhzk';
  if (/two pointer|3sum|4sum|container|palindrome/.test(s)) return 'https://www.youtube.com/watch?v=6lX7x1RcLvg';
  if (/binary search|rotated|koko|split array|median of two/.test(s)) return 'https://www.youtube.com/watch?v=U2SozAs9RzA';
  if (/stack|histogram|calculator|asteroid|temperature|decode string|parenthes/.test(s)) return 'https://www.youtube.com/watch?v=cTBiBSnjO3c';
  if (/heap|interval|meeting|calendar|employee free|merge k|top k/.test(s)) return 'https://www.youtube.com/watch?v=44H3cEC2fFM';
  if (/trie|autocomplete|word search ii/.test(s)) return 'https://www.youtube.com/watch?v=8PgAmwSCtqw';
  if (/segment tree|fenwick|smaller numbers/.test(s)) return 'https://www.youtube.com/watch?v=NEG-SoyigGE';
  if (/union|redundant|valid tree|connected/.test(s)) return 'https://www.youtube.com/watch?v=8f1XPm4WOUc';
  if (/topolog|course|alien|recipe/.test(s)) return 'https://www.youtube.com/watch?v=EgI5nU9etnU';
  if (/dijkstra|network delay|swim|path|bus routes|word ladder|puzzle/.test(s)) return 'https://www.youtube.com/watch?v=EaphyqKU4PQ';
  if (/backtrack|subset|permutation|queen/.test(s)) return 'https://www.youtube.com/watch?v=REOH22Xwdkk';
  if (/dp|knapsack|coin|edit distance|balloon|dungeon|stone|chain|attendance|envelope/.test(s)) return 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ';
  if (/lru|cache|hash/.test(s)) return 'https://www.youtube.com/watch?v=7ABFKPK2hD4';
  return 'https://www.youtube.com/watch?v=APsuY6AxVdk';
}

export function resolveCourseFallbackVideo(topicSlug: string, lessonId: string, title: string): string {
  if (topicSlug === 'python-dsa-105' && DSA_LESSON_VIDEOS[lessonId]) {
    return DSA_LESSON_VIDEOS[lessonId];
  }
  const s = `${topicSlug} ${title}`.toLowerCase();
  if (/binary|rotated|koko|split array|median of two|two-sum|subarray|consecutive/.test(s) && /search/.test(s)) return 'https://www.youtube.com/watch?v=U8XENwh8Oy8';
  if (/linked list|revers|cycle|fast.*slow/.test(s)) return 'https://www.youtube.com/watch?v=G0_I-ZF0S38';
  if (/bit manipulation|counting bits|bitmask/.test(s)) return 'https://www.youtube.com/watch?v=RyBM56RIWrM';
  if (/lowest common ancestor|binary tree|bst|avl|tree/.test(s)) return 'https://www.youtube.com/watch?v=gs2LMfuOR9k';
  if (/python basics|variables|control flow|loops|functions|lists, tuples/.test(s)) return 'https://www.youtube.com/watch?v=rfscVS0vtbw';
  if (/two pointer|3sum|4sum|container|palindrome|big-o|complexity/.test(s)) return 'https://www.youtube.com/watch?v=APsuY6AxVdk';
  if (/sliding window|substring|kmp|rabin|anagram/.test(s)) return 'https://www.youtube.com/watch?v=Mf9C6vDxhzk';
  if (/stack|monotonic|queue|deque/.test(s)) return 'https://www.youtube.com/watch?v=cTBiBSnjO3c';
  if (/lru|hash/.test(s)) return 'https://www.youtube.com/watch?v=7ABFKPK2hD4';
  if (/heap|priority|top-k|merge k|kth|interval|greedy|sweep/.test(s)) return 'https://www.youtube.com/watch?v=q5a5OiGbT6Q';
  if (/segment|fenwick|persistent/.test(s)) return 'https://www.youtube.com/watch?v=NEG-SoyigGE';
  if (/trie|suffix/.test(s)) return 'https://www.youtube.com/watch?v=8PgAmwSCtqw';
  if (/topolog|cycle|scc|strongly connected/.test(s)) return 'https://www.youtube.com/watch?v=EgI5nU9etnU';
  if (/union|disjoint|kruskal|prim|mst|bridge|articulation/.test(s)) return 'https://www.youtube.com/watch?v=8f1XPm4WOUc';
  if (/dijkstra|bellman|floyd|shortest/.test(s)) return 'https://www.youtube.com/watch?v=EaphyqKU4PQ';
  if (/graph|bfs|dfs|matrix/.test(s)) return 'https://www.youtube.com/watch?v=pV2kpPD66nE';
  if (/backtrack|subset|permutation|queen|sudoku|maze/.test(s)) return 'https://www.youtube.com/watch?v=REOH22Xwdkk';
  if (/dp|dynamic|knapsack|coin|lcs|lis|edit|word break|decode|robber|stairs|paths/.test(s)) return 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ';
  if (/process|thread|concurren|virtual memory|deadlock|page fault/.test(s)) return 'https://www.youtube.com/watch?v=Tt5GKnfHUlY';
  if (/operating system|\blinux\b/.test(s)) return 'https://www.youtube.com/watch?v=yK1uBHPdp30';
  if (/tcp|dns|http|network|socket|vpc|private service/.test(s)) return 'https://www.youtube.com/watch?v=uTca_LFra94';
  if (/b-tree|btree|explain|dbms|index/.test(s)) return 'https://www.youtube.com/watch?v=TvaxO-9oXy8';
  if (/docker|container|namespace|cgroup/.test(s)) return 'https://www.youtube.com/watch?v=oGPjzCBZGzg';
  if (/kubernetes|k8s|keda|autoscal/.test(s)) return 'https://www.youtube.com/watch?v=2T86xAtR6Fo';
  if (/consistent hash/.test(s)) return 'https://www.youtube.com/watch?v=4kd40gEKaLM';
  if (/cap theorem|pacelc|strong consistency/.test(s)) return 'https://www.youtube.com/watch?v=Iu6G0mWRd44';
  if (/shard|partition|replication|hotspot/.test(s)) return 'https://www.youtube.com/watch?v=nDswg13hZ9o';
  if (/cache|caching|stampede/.test(s)) return 'https://www.youtube.com/watch?v=1XJG34mewts';
  if (/queue|pub\/?sub|kafka|backpressure|streaming|analytics/.test(s)) return 'https://www.youtube.com/watch?v=fB0PAVkhn6I';
  if (/rate limit/.test(s)) return 'https://www.youtube.com/watch?v=CVItTb_jdkE';
  if (/consensus|raft|paxos|fencing/.test(s)) return 'https://www.youtube.com/watch?v=ZyqAbQkpeUo';
  if (/system-design|napkin|multi-region|observability/.test(s)) return 'https://www.youtube.com/watch?v=EfcBpDty5-E';
  if (/iceberg|spark|bigquery|lakehouse|pyspark/.test(s)) return 'https://www.youtube.com/watch?v=T3Z4qhq1_cc';
  if (/rag|llm|ai|vector|eval|vllm|mlops/.test(s)) return 'https://www.youtube.com/watch?v=2kUNLAnXuUE';
  if (/sql/.test(s)) return 'https://www.youtube.com/watch?v=Ww71knvhQ-s';
  if (/rust/.test(s)) return 'https://www.youtube.com/watch?v=qP7LzZqGh30';
  return 'https://www.youtube.com/watch?v=_i4Yxeh5ceQ';
}
