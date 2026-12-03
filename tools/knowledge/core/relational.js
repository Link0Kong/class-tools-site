// Operates exclusively on literal rows in the article. Column references are zero-based.
function column(index, columns, field) {
  if (!Number.isInteger(index) || index < 0 || index >= columns.length)
    throw Error(field + " 超出教学表格的列范围");
  return index;
}
export function joinTable(table) {
  if (!table?.join) return table;
  const right = table.join,
    leftKey = column(right.leftColumn, table.columns, "左表连接列"),
    rightKey = column(right.rightColumn, right.columns, "右表连接列");
  const columns = [...table.columns, ...right.columns.filter((_, i) => i !== rightKey)];
  if (columns.length > 64) throw Error("连接后的表格最多 64 列");
  const lookup = new Map();
  for (const row of right.rows) {
    const key = row[rightKey];
    if (key == null) continue;
    if (!lookup.has(key)) lookup.set(key, []);
    lookup.get(key).push(right.columns.flatMap((_, i) => (i === rightKey ? [] : [row[i] ?? null])));
  }
  const rows = [];
  for (const left of table.rows) {
    const key = left[leftKey];
    if (key == null) continue;
    for (const cells of lookup.get(key) ?? []) {
      if (rows.length === 2000) throw Error("连接结果超过 2000 行，请缩小数据集");
      rows.push([...table.columns.map((_, i) => left[i] ?? null), ...cells]);
    }
  }
  return { ...table, columns, rows };
}
export function aggregateChart(chart, table, rows) {
  if (!table) throw Error("统计图需要实验内的数据表");
  const { groupColumn, operation, valueColumn } = chart.aggregate;
  const group = column(groupColumn, table.columns, "分组列");
  if (operation !== "count" && operation !== "sum") throw Error("统计支持 count 或 sum");
  if (operation === "sum") column(valueColumn, table.columns, "求和列");
  const groups = new Map();
  for (const row of rows) {
    const key = row[group] ?? null;
    const amount = operation === "count" ? 1 : (row[valueColumn] ?? 0);
    if (typeof amount !== "number" || !Number.isFinite(amount)) throw Error("求和列需要有限数值");
    groups.set(key, (groups.get(key) ?? 0) + amount);
  }
  if (groups.size > 512) throw Error("统计分组最多 512 项");
  return {
    ...chart,
    labels: [...groups.keys()].map((k) => (k === null ? "空值" : String(k))),
    series: [
      {
        name: chart.series?.[0]?.name ?? (operation === "count" ? "计数" : "总和"),
        values: [...groups.values()],
      },
    ],
  };
}
