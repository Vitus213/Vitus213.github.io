// Fence meta after the language: ```c++ {1,3-5} showLineNumbers
const labels = {
  cpp: "C++", asm: "Assembly", js: "JavaScript", ts: "TypeScript", powershell: "PowerShell",
  css: "CSS", json: "JSON", sql: "SQL", yaml: "YAML", sh: "Shell", py: "Python",
};

// Astro passes the meta string as options.meta.__raw; the token stream stays untouched.
export function code() {
  return {
    name: "fence",
    pre(node) {
      const meta = this.options.meta?.__raw ?? "";
      const lang = node.properties.dataLanguage;
      node.properties.dataLang = labels[lang] ?? lang[0].toUpperCase() + lang.slice(1);
      if (/\bshowLineNumbers\b/.test(meta)) node.properties.dataLines = "";
      const ranges = /\{([\d, -]+)\}/.exec(meta)?.[1];
      if (!ranges) return;
      for (const part of ranges.split(",")) {
        const [from, to = from] = part.split("-").map(Number);
        for (let n = Math.max(1, from); n <= Math.min(to, this.lines.length); n++) {
          this.addClassToHast(this.lines[n - 1], "highlighted");
        }
      }
    },
  };
}
