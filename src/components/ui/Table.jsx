export function Table({
  columns = [],
  data = [],
  renderRow,
  renderMobileCard,
  emptyMessage = 'No records found.',
}) {
  return (
    <>
      {renderMobileCard && (
        <div className="space-y-3 md:hidden">
          {data.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
              {emptyMessage}
            </div>
          ) : (
            data.map((item, idx) => renderMobileCard(item, idx))
          )}
        </div>
      )}

      <div
        className={`${renderMobileCard ? 'hidden md:block' : 'block'
          } overflow-x-auto rounded-xl border border-slate-200 bg-white`}
      >
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, idx) => renderRow(item, idx))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
