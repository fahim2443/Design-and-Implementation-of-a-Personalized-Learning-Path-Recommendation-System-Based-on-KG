// Source: docs/strict_output.txt (300 simulated students per target, strong graph as fixed judge)
export const bentoProps = {
  currency: "",
  credit: false,
  revenue: {
    label: "Study time saved (%)",
    value: 71,
    delta: "vs slide order",
    note: "Strong graph, mean of 4 targets",
    caption: "Hadoop, Task scheduling, OpenStack, Spark",
    series: [
      { label: "Hadoop", value: 55 },
      { label: "Task scheduling", value: 69 },
      { label: "OpenStack", value: 76 },
      { label: "Spark", value: 83 },
    ],
  },
  sessions: {
    label: "Minutes to reach target",
    value: 2881,
    delta: "75% less",
    note: "Strong graph total, 4 targets",
    desktop: [[1278, 2233, 3501, 4721]],
    mobile: [[571, 688, 829, 793]],
    labels: { desktop: "Slide order", mobile: "Strong graph", prior: "Prior", current: "strict test" },
  },
  categories: {
    title: "Minutes by target",
    groups: [
      { id: "hadoop", name: "Hadoop", color: "#7CFF5B", ink: "dark" },
      { id: "task", name: "Task scheduling", color: "#8B3DFF", ink: "light" },
      { id: "openstack", name: "OpenStack", color: "#FFB800", ink: "dark" },
      { id: "spark", name: "Spark", color: "#FF5A1F", ink: "dark" },
    ],
    periods: [
      { label: "Slide order", total: 11733, delta: "0%", compare: "baseline" },
      { label: "Strong graph", total: 2881, delta: "75%", compare: "less time, ~same success" },
      { label: "Reviewed v2", total: 1591, delta: "86%", compare: "less time, but over-prunes" },
    ],
    items: [
      { name: "Hadoop", group: "hadoop", values: [1278, 571, 481] },
      { name: "Task scheduling", group: "task", values: [2233, 688, 263] },
      { name: "OpenStack", group: "openstack", values: [3501, 829, 274] },
      { name: "Spark", group: "spark", values: [4721, 793, 573] },
    ],
    table: {
      columns: ["Reached target", "Slide order", "Strong", "Reviewed v2"],
      rows: [
        { label: "Hadoop", values: ["100%", "99.7%", "69.7%"] },
        { label: "Task scheduling", values: ["99.7%", "100%", "90.7%"] },
        { label: "OpenStack", values: ["100%", "99.3%", "91.7%"] },
        { label: "Spark", values: ["99.3%", "99.7%", "77.7%"] },
      ],
    },
  },
  seasonality: {
    title: "Success rate by graph",
    axis: ["Hadoop", "Tasks", "OpenStack", "Spark"],
    years: [
      {
        label: "Strong",
        values: [99.7, 100, 99.3, 99.7],
        stats: [
          { label: "Mean reached %", value: 100, delta: "0.4", note: "items skipped" },
          { label: "Time saved %", value: 71, delta: "vs slide", note: "4 targets" },
        ],
        rows: [{ label: "Hadoop", value: "99.7%" }, { label: "OpenStack", value: "99.3%" }, { label: "Spark", value: "99.7%" }],
      },
      {
        label: "Reviewed",
        values: [69.7, 90.7, 91.7, 77.7],
        stats: [
          { label: "Mean reached %", value: 82, delta: "12.5", note: "items skipped" },
          { label: "Time saved %", value: 86, delta: "vs slide", note: "4 targets" },
        ],
        rows: [{ label: "Hadoop", value: "69.7%" }, { label: "OpenStack", value: "91.7%" }, { label: "Spark", value: "77.7%" }],
      },
    ],
  },
};
