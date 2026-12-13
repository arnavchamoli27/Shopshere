const STYLES = {
  Pending: 'bg-signal/25 text-[#7a5600]',
  Processing: 'bg-cobalt-soft text-cobalt-dark',
  Shipped: 'bg-[#DDF1FA] text-[#0B5E80]',
  Delivered: 'bg-ok/15 text-ok',
  Cancelled: 'bg-bad/10 text-bad',
};

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${STYLES[status] || ''}`}>{status}</span>;
}
