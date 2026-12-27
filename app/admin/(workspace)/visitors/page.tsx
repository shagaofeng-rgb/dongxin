import {formatDate} from "@/lib/admin";
import {AdminPageHeader,MetricCard} from "@/components/admin/admin-shell";
import {DateRangeControl} from "@/components/admin/date-range-control";
import {VisitorTable} from "@/components/admin/visitor-table";
import {formatDuration,formatNumber} from "@/lib/admin";
import {getDashboardData} from "@/lib/admin-data";

export default async function VisitorsPage({searchParams}:{searchParams:Promise<{preset?:string;from?:string;to?:string}>}){
  const params=await searchParams;
  const {range,data}=await getDashboardData(params);
  return <>
    <AdminPageHeader title="访客记录" description={`统计时间：${range.label} · 中国时间 · ${data.lastRecordAt?"最近记录 "+formatDate(data.lastRecordAt):"暂无采集记录"}`} actions={<DateRangeControl/>}/>
    <div className="admin-metrics-grid">
      <MetricCard label="独立访客" value={formatNumber(data.metrics.visitors)} detail="按匿名浏览器标识去重"/>
      <MetricCard label="访问次数" value={formatNumber(data.metrics.sessions)} detail="时段内有浏览记录的会话数" tone="slate"/>
      <MetricCard label="页面浏览量" value={formatNumber(data.metrics.pageViews)} detail="已记录的页面浏览事件" tone="orange"/>
      <MetricCard label="平均页面停留" value={data.metrics.durationSamples?formatDuration(data.metrics.averageDuration):"—"} detail="按页面离开事件计算"/>
    </div>
    <div className="admin-summary-strip">列表按会话开始时间筛选，包含仅记录了离开或联系操作的会话。记录时长按首末事件的时间差计算。</div>
    <VisitorTable key={`${range.from}-${range.to}`} range={range}/>
  </>;
}
