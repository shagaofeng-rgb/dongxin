import {logDataFailure} from "@/lib/public-input";
import {getDateRange,type DateRange} from "@/lib/admin";
import {createAdminSupabaseClient} from "@/lib/supabase/server";

type EventRecord={event_type:string;pathname:string;visitor_id:string;session_id:string;occurred_at:string;duration_ms:number|null;referrer:string|null;country:string|null;metadata:Record<string,unknown>|null};
export type TrendPoint={date:string;visits:number;inquiries:number;whatsapp:number};
export type DashboardData={metrics:{pageViews:number;visitors:number;sessions:number;inquiries:number;whatsapp:number;whatsappSessions:number;averageDuration:number;durationSamples:number};trend:TrendPoint[];topPages:{path:string;views:number}[];sources:{name:string;count:number}[];countries:{code:string;count:number}[];lastRecordAt:string|null};

const batchSize=1000;
function database(){
  const client=createAdminSupabaseClient();
  if(!client)throw new Error("数据服务未配置");
  return client;
}

type SourceGroup = { kind: "utm" | "legacy_utm" | "host" | "unknown"; value: string; count: number };
type DashboardSummary = Omit<DashboardData, "sources"> & { sources: SourceGroup[] };

function sourceLabel({ kind, value }: Pick<SourceGroup, "kind" | "value">) {
  if (kind === "utm") return "UTM: " + value;
  if (kind === "legacy_utm") {
    const source = new URLSearchParams("utm_source=" + value).get("utm_source")?.trim();
    return source ? "UTM: " + source : "来源未知";
  }
  if (kind !== "host") return "来源未知";
  if (["qzdxrv.com", "www.qzdxrv.com", "dongxin.vercel.app"].includes(value)) return "站内跳转";
  return value;
}

function rangeEnd(range: DateRange) {
  return new Date(Date.parse(range.to) + 1).toISOString();
}

export async function getDashboardData(rangeInput?: Partial<{ preset: string; from: string; to: string }>) {
  const range = getDateRange(rangeInput);
  const { data, error } = await database().rpc("website_dashboard_v2", {
    p_from: range.from,
    p_until: rangeEnd(range),
  });
  if (error || !data) {
    logDataFailure("read_dashboard", error ?? {});
    throw new Error("统计数据暂时无法读取");
  }
  const summary = data as DashboardSummary;
  const sources = new Map<string, number>();
  for (const group of summary.sources) {
    const label = sourceLabel(group);
    sources.set(label, (sources.get(label) ?? 0) + group.count);
  }
  return {
    range,
    data: {
      ...summary,
      sources: [...sources].map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 5),
    },
  };
}


export type InquirySummary={id:string;created_at:string;name:string|null;email:string|null;company:string|null;country:string|null;status:string;form_type:string;visitor_id:string|null};
const safePageSize=(value:number)=>[20,50,100].includes(value)?value:20;
const safePage=(value:number)=>Number.isFinite(value)?Math.max(1,Math.min(100000,Math.floor(value))):1;
const safeSearch=(value:string)=>value.trim().slice(0,100).replace(/[%,()"*\\]/g,"");

export async function getInquiryPage({page=1,pageSize=20,status="",country="",query="",rangeInput}:{page?:number;pageSize?:number;status?:string;country?:string;query?:string;rangeInput?:Partial<{preset:string;from:string;to:string}>}){
  const range=getDateRange(rangeInput);const supabase=database();const size=safePageSize(pageSize);const current=safePage(page);
  let request=supabase.from("inquiries").select("id,created_at,name,email,company,country,status,form_type,visitor_id",{count:"exact"}).gte("created_at",range.from).lt("created_at",rangeEnd(range)).order("created_at",{ascending:false}).order("id",{ascending:false}).range((current-1)*size,current*size-1);
  if(status)request=request.eq("status",status);if(country)request=request.eq("country",country);
  const search=safeSearch(query);if (search) {
    const pattern = JSON.stringify("%" + search + "%");
    request = request.or(["name", "email", "company"].map(field => field + ".ilike." + pattern).join(","));
  }
  const {data,count,error}=await request;
  if(error)throw new Error("询盘列表查询失败");
  const total=count||0;return {range,items:(data||[]) as InquirySummary[],total,page:current,pageSize:size,totalPages:Math.max(1,Math.ceil(total/size))};
}

export async function getInquiryDetail(id:string){
  const supabase=database();
  const {data:inquiry,error}=await supabase.from("inquiries").select("*").eq("id",id).maybeSingle();
  if(error)throw new Error("询盘详情查询失败");
  if(!inquiry)return null;
  const events:Omit<EventRecord,"visitor_id"|"session_id"|"referrer"|"country">[]=[];
  if(inquiry.session_id){
    for(let offset=0;;){
      const {data,count,error:eventError}=await supabase.from("analytics_events").select("event_type,pathname,occurred_at,duration_ms,metadata",{count:"exact"}).eq("session_id",inquiry.session_id).order("occurred_at",{ascending:true}).order("id",{ascending:true}).range(offset,offset+batchSize-1);
      if(eventError)throw new Error("关联轨迹查询失败");
      if(count===null||(!data?.length&&offset<count))throw new Error("关联轨迹读取不完整");
      events.push(...(data||[]));offset+=data?.length||0;if(offset>=count)break;
    }
  }
  return {inquiry,events:events.map(event=>event.event_type==="page_exit"?event:{...event,duration_ms:null})};
}

export type VisitorSession = {
  id: string;
  visitor_id: string;
  started_at: string;
  last_seen_at: string;
  ended_at: string | null;
  landing_path: string;
  referrer: string | null;
  country: string | null;
  device_type: string | null;
};

type VisitorEntry = Omit<VisitorSession, "referrer"> & {
  utm_source: string | null;
  legacy_utm: string | null;
  source_host: string | null;
};

function visitorWithSource({ utm_source, legacy_utm, source_host, ...session }: VisitorEntry): VisitorSession {
  let referrer = null;
  if (utm_source) referrer = sourceLabel({ kind: "utm", value: utm_source });
  else if (legacy_utm) referrer = sourceLabel({ kind: "legacy_utm", value: legacy_utm });
  else if (source_host) referrer = sourceLabel({ kind: "host", value: source_host });
  return { ...session, referrer };
}

const visitorFields = "id,visitor_id,started_at,last_seen_at,ended_at,landing_path,country,device_type,utm_source,legacy_utm,source_host";

export async function getVisitorSessionPage({ page = 1, pageSize = 20, device = "", query = "", rangeInput }: {
  page?: number;
  pageSize?: number;
  device?: string;
  query?: string;
  rangeInput?: Partial<{ preset: string; from: string; to: string }>;
}) {
  const range = getDateRange(rangeInput);
  const size = safePageSize(pageSize);
  const current = safePage(page);
  let request = database().from("website_visitor_sessions_v2")
    .select(visitorFields, { count: "exact" })
    .gte("started_at", range.from).lt("started_at", rangeEnd(range))
    .order("started_at", { ascending: false }).order("id", { ascending: false })
    .range((current - 1) * size, current * size - 1);
  if (["desktop", "mobile", "tablet"].includes(device)) request = request.eq("device_type", device);
  const search = safeSearch(query);
  if (search) request = request.ilike("landing_path", "%" + search + "%");
  const { data, count, error } = await request;
  if (error) {
    logDataFailure("read_visitors", error);
    throw new Error("访客记录查询失败");
  }
  const items = (data ?? []).map(visitorWithSource);
  const total = count ?? 0;
  return { range, items, total, page: current, pageSize: size, totalPages: Math.max(1, Math.ceil(total / size)) };
}

export async function getVisitorDetail(id: string) {
  const supabase = database();
  const { data: session, error } = await supabase.from("website_visitor_sessions_v2")
    .select(visitorFields).eq("id", id).maybeSingle();
  if(error)throw new Error("访客详情查询失败");
  if(!session)return null;
  const events:Omit<EventRecord,"visitor_id"|"session_id"|"referrer"|"country">[]=[];
  for(let offset=0;;){
    const {data,count,error:eventError}=await supabase.from("analytics_events").select("event_type,pathname,occurred_at,duration_ms,metadata",{count:"exact"}).eq("session_id",id).order("occurred_at",{ascending:true}).order("id",{ascending:true}).range(offset,offset+batchSize-1);
    if(eventError)throw new Error("访问轨迹查询失败");
    if(count===null||(!data?.length&&offset<count))throw new Error("访问轨迹读取不完整");
    events.push(...(data||[]));offset+=data?.length||0;if(offset>=count)break;
  }
  const {data:inquiries,error:inquiryError}=await supabase.from("inquiries").select("id,created_at,form_type").eq("session_id",id).order("created_at",{ascending:false});
  if(inquiryError)throw new Error("关联询盘查询失败");
  return {
    session: visitorWithSource(session),
    events: events.map(event => event.event_type === "page_exit" ? event : { ...event, duration_ms: null }),
    inquiries: inquiries ?? [],
  };
}
