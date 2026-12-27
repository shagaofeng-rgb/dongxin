import {formatDate} from "@/lib/admin";
import Link from "next/link";
import {AdminPageHeader,EmptyData,MetricCard,MiniTrend} from "@/components/admin/admin-shell";
import {DateRangeControl} from "@/components/admin/date-range-control";
import {formatNumber} from "@/lib/admin";
import {getDashboardData} from "@/lib/admin-data";
import {displaySource} from "@/lib/admin-locale";

export default async function AdminOverview({searchParams}:{searchParams:Promise<{preset?:string;from?:string;to?:string}>}){const params=await searchParams;const {range,data}=await getDashboardData(params);
  const filter = new URLSearchParams({preset:range.preset});
  if (range.preset === "custom" && params.from && params.to) {
    filter.set("from", params.from);
    filter.set("to", params.to);
  }
  return <><AdminPageHeader title="网站数据概览" description={`统计时间：${range.label} · 中国时间 · ${data.lastRecordAt?"最近记录 "+formatDate(data.lastRecordAt):"暂无采集记录"}`} actions={<DateRangeControl/>}/><div className="admin-metrics-grid"><MetricCard label="页面浏览量" value={formatNumber(data.metrics.pageViews)} detail="已记录的页面浏览事件"/><MetricCard label="独立访客" value={formatNumber(data.metrics.visitors)} detail="按匿名浏览器标识去重" tone="slate"/><MetricCard label="客户询盘" value={formatNumber(data.metrics.inquiries)} detail="网站表单的成功提交" tone="orange"/><MetricCard label="WhatsApp 点击" value={formatNumber(data.metrics.whatsapp)} detail="网站联系入口点击事件"/></div><div className="admin-layout-grid"><section className="admin-panel admin-panel-wide"><div className="admin-panel-heading"><div><h2>访客活动分析</h2></div><Link href={"/admin/analytics?" + filter.toString()}>查看完整分析 →</Link></div>{data.metrics.pageViews?<MiniTrend points={data.trend} label="页面浏览量"/>:<EmptyData title="当前时间范围暂无浏览数据"/>}</section><section className="admin-panel"><div className="admin-panel-heading"><div><h2>客户询盘</h2></div><Link href={"/admin/inquiries?" + filter.toString()}>查看询盘 →</Link></div>{data.metrics.inquiries?<div className="admin-conversion"><span>成功提交<b>{formatNumber(data.metrics.inquiries)}</b></span><span>WhatsApp 点击<b>{formatNumber(data.metrics.whatsapp)}</b></span></div>:<EmptyData title="暂无询盘记录" description="有新的客户表单提交后会在此显示。"/>}</section></div><div className="admin-layout-grid admin-layout-bottom"><section className="admin-panel"><div className="admin-panel-heading"><div><h2>浏览量最高的页面</h2></div></div>{data.topPages.length?<ol className="admin-ranked-list">{data.topPages.map((page,index)=><li key={page.path}><span>{String(index+1).padStart(2,"0")}</span><b>{page.path}</b><strong>{formatNumber(page.views)}</strong></li>)}</ol>:<EmptyData/>}</section><section className="admin-panel"><div className="admin-panel-heading"><div><h2>页面来路</h2></div></div>{data.sources.length?<ol className="admin-ranked-list">{data.sources.map((source,index)=><li key={source.name}><span>{String(index+1).padStart(2,"0")}</span><b>{displaySource(source.name)}</b><strong>{formatNumber(source.count)}</strong></li>)}</ol>:<EmptyData/>}</section></div></>}
